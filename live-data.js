(function () {
  "use strict";

  const base = new URL(".", document.currentScript.src);
  const dateFormat = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  });

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function formatDate(value) {
    if (!value) return "Data não informada";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Data não informada"
      : dateFormat.format(date);
  }

  function safeExternalLink(url, title) {
    try {
      const parsed = new URL(url);
      if (!["https:", "http:"].includes(parsed.protocol)) return null;
      const a = element("a", "text-link", title);
      a.href = parsed.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      return a;
    } catch (_) {
      return null;
    }
  }

  async function loadJSON(file) {
    const url = new URL("data/" + file, base);
    url.searchParams.set("_", String(Date.now()));
    const response = await fetch(url.href, { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  }

  function showStatus(id, message) {
    const node = document.getElementById(id);
    if (node) node.textContent = message;
  }

  function renderNews(data) {
    const list = document.getElementById("live-news-list");
    if (!list) return;
    list.replaceChildren();

    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) {
      list.append(element("p", "notice",
        "As notícias ainda não estão disponíveis. Tente novamente mais tarde."));
      return;
    }

    items.slice(0, 15).forEach(item => {
      const card = element("article", "article-card searchable");
      card.dataset.search = [
        item.title, item.source, "notícias futebol"
      ].join(" ");

      const number = element("div", "article-number", "⚽");
      const body = element("div");
      body.append(element("span", "card-tag", item.source || "NOTÍCIA"));
      body.append(element("h3", "", item.title || "Notícia de futebol"));
      body.append(element("p", "", formatDate(item.published)));

      const link = safeExternalLink(item.url, "Ler matéria original →");
      if (link) body.append(link);

      card.append(number, body);
      list.append(card);
    });

    showStatus("news-status",
      "Notícias carregadas" +
      (data.updatedAt ? " · dados atualizados em " + formatDate(data.updatedAt) : "") +
      ". Os links levam às fontes originais.");
  }

  function renderMatches(data) {
    const list = document.getElementById("live-matches-list");
    if (!list) return;
    list.replaceChildren();

    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) {
      list.append(element("p", "notice",
        data.message || "Os jogos ainda não estão disponíveis. Configure a API e atualize os dados pelo GitHub."));
      return;
    }

    items.slice(0, 30).forEach(match => {
      const card = element("article", "content-card searchable");
      card.dataset.search = [
        match.home, match.away, match.competition, "jogos futebol partidas"
      ].join(" ");

      card.append(element("span", "card-tag",
        match.competition || "FUTEBOL"));
      card.append(element("h3", "",
        (match.home || "Mandante") + " × " + (match.away || "Visitante")));

      const statusNames = {
        SCHEDULED: "Agendado",
        TIMED: "Com horário definido",
        IN_PLAY: "Em andamento",
        PAUSED: "Intervalo",
        FINISHED: "Encerrado",
        POSTPONED: "Adiado",
        SUSPENDED: "Suspenso",
        CANCELLED: "Cancelado"
      };
      const status = statusNames[match.status] || match.status || "Status indisponível";

      if (match.homeScore !== null && match.homeScore !== undefined &&
          match.awayScore !== null && match.awayScore !== undefined) {
        card.append(element("p", "", "Placar: " +
          match.homeScore + " × " + match.awayScore));
      }

      card.append(element("p", "", status + " · " + formatDate(match.utcDate)));
      list.append(card);
    });

    showStatus("matches-status",
      "Jogos carregados" +
      (data.updatedAt ? " · dados atualizados em " + formatDate(data.updatedAt) : "") +
      ". A disponibilidade de placares depende da fonte e do plano da API.");
  }

  async function refresh() {
    showStatus("news-status", "Buscando a cópia mais recente das notícias…");
    showStatus("matches-status", "Buscando a cópia mais recente dos jogos…");

    const results = await Promise.allSettled([
      loadJSON("news.json"),
      loadJSON("matches.json")
    ]);

    if (results[0].status === "fulfilled") {
      renderNews(results[0].value);
    } else {
      showStatus("news-status",
        "Não foi possível consultar as notícias agora. Tente recarregar a página.");
    }

    if (results[1].status === "fulfilled") {
      renderMatches(results[1].value);
    } else {
      showStatus("matches-status",
        "Não foi possível consultar os jogos agora. Tente recarregar a página.");
    }

    // Atualiza o índice da pesquisa depois da criação dos cards.
    document.dispatchEvent(new Event("football-data-loaded"));
  }

  document.addEventListener("DOMContentLoaded", refresh);
})();
