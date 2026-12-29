import json
import os
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)

FEEDS = [
    ("ge", "https://pox.globo.com/rss/ge/"),
    ("UOL Esporte", "https://rss.uol.com.br/feed/esporte.xml"),
    ("Gazeta Esportiva", "https://www.gazetaesportiva.com/feed/"),
]

def save_json(name, payload):
    (DATA / name).write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

def request(url, headers=None, timeout=20):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "FutebolEmFoco/1.0 (site de notícias)",
            **(headers or {})
        }
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()

def parse_date(value):
    if not value:
        return ""
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat()
    except Exception:
        return value

def update_news():
    articles = []
    errors = []

    for source, url in FEEDS:
        try:
            root = ET.fromstring(request(url))
            entries = root.findall(".//item")

            # Também aceita feeds Atom.
            if not entries:
                entries = root.findall(
                    ".//{http://www.w3.org/2005/Atom}entry"
                )

            for entry in entries:
                def child_text(*names):
                    for name in names:
                        el = entry.find(name)
                        if el is not None and el.text:
                            return el.text.strip()
                    return ""

                title = child_text("title", "{http://www.w3.org/2005/Atom}title")
                link = child_text("link")
                if not link:
                    atom_link = entry.find(
                        "{http://www.w3.org/2005/Atom}link"
                    )
                    if atom_link is not None:
                        link = atom_link.attrib.get("href", "")

                if not title or not link:
                    continue

                # Aceita apenas links HTTP/HTTPS.
                if not link.startswith(("https://", "http://")):
                    continue

                pub = child_text(
                    "pubDate", "published", "updated",
                    "{http://www.w3.org/2005/Atom}published",
                    "{http://www.w3.org/2005/Atom}updated"
                )

                articles.append({
                    "title": unescape(title),
                    "source": source,
                    "url": link,
                    "published": parse_date(pub)
                })

        except Exception as exc:
            errors.append(source + ": " + str(exc))
            print("Falha no feed", source, exc)

    # Ordena por data quando a data é reconhecida.
    def sort_key(item):
        try:
            return datetime.fromisoformat(
                item["published"].replace("Z", "+00:00")
            ).timestamp()
        except Exception:
            return 0

    articles.sort(key=sort_key, reverse=True)

    # Só substitui o arquivo se pelo menos uma fonte respondeu.
    if articles:
        save_json("news.json", {
            "updatedAt": datetime.now(timezone.utc).isoformat(),
            "items": articles[:60]
        })
        print("Notícias salvas:", min(len(articles), 60))
    else:
        print("Nenhum feed trouxe notícias; preservando dados anteriores.")
        if not (DATA / "news.json").exists():
            save_json("news.json", {
                "updatedAt": "",
                "items": [],
                "message": "As notícias ainda não foram carregadas."
            })

    if errors:
        print("Feeds com falha:", len(errors))

def update_matches():
    token = os.environ.get("FOOTBALL_DATA_TOKEN", "").strip()
    path = DATA / "matches.json"

    if not token:
        print("FOOTBALL_DATA_TOKEN não configurado.")
        if not path.exists():
            save_json("matches.json", {
                "updatedAt": "",
                "items": [],
                "message": "Configure a chave da API no GitHub."
            })
        return

    today = datetime.now(timezone.utc).date()
    date_from = today - timedelta(days=1)
    date_to = today + timedelta(days=7)

    params = urllib.parse.urlencode({
        "dateFrom": date_from.isoformat(),
        "dateTo": date_to.isoformat()
    })
    url = "https://api.football-data.org/v4/matches?" + params

    try:
        raw = request(url, {"X-Auth-Token": token})
        result = json.loads(raw.decode("utf-8"))
        matches = []

        for match in result.get("matches", []):
            home = match.get("homeTeam") or {}
            away = match.get("awayTeam") or {}
            score = match.get("score") or {}
            full = score.get("fullTime") or {}

            matches.append({
                "competition": (match.get("competition") or {}).get("name", "Futebol"),
                "home": home.get("name", "Mandante"),
                "away": away.get("name", "Visitante"),
                "utcDate": match.get("utcDate", ""),
                "status": match.get("status", "SCHEDULED"),
                "homeScore": full.get("home"),
                "awayScore": full.get("away")
            })

        save_json("matches.json", {
            "updatedAt": datetime.now(timezone.utc).isoformat(),
            "items": matches,
            "message": ""
        })
        print("Jogos salvos:", len(matches))

    except Exception as exc:
        print("Falha ao consultar jogos:", exc)
        if not path.exists():
            save_json("matches.json", {
                "updatedAt": "",
                "items": [],
                "message": "Não foi possível carregar os jogos."
            })
        # Não apaga o último arquivo válido.

if __name__ == "__main__":
    update_news()
    update_matches()
