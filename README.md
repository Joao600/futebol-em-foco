# Futebol em Foco — página inicial

Site estático feito com HTML, CSS e JavaScript, pensado para editar pelo Termux.

## Arquivos
- `index.html`: estrutura e conteúdo da página.
- `style.css`: layout responsivo e visual.
- `script.js`: menu mobile, filtros demonstrativos e data do rodapé.

## Testar no Termux
Entre na pasta do projeto e execute:

```bash
python -m http.server 8080
```

Depois abra o navegador do celular em:
`http://127.0.0.1:8080`

Para parar o servidor, volte ao Termux e pressione `CTRL+C`.

## Editar no Termux
```bash
nano index.html
nano style.css
nano script.js
```

## Inserir anúncios Adsterra
1. Entre na sua conta Adsterra e crie/abra o site e o formato de anúncio desejado.
2. Copie o código oficial gerado no painel.
3. No `index.html`, procure `ADSTERRA:` e substitua o comentário pelo código do bloco correspondente.
4. Use cada código/formato conforme as instruções atuais da Adsterra; não duplique scripts sem necessidade.
5. Teste o site publicado e confira se os anúncios aparecem e se a página continua usável no celular.

Os espaços atuais são apenas placeholders e **não exibem anúncios reais** até você inserir seu código.

## Importante antes de publicar
- Os jogos e equipes dos cards são exemplos de layout, não uma agenda real. Atualize e verifique jogos, horários e estatísticas antes de publicar.
- O site ainda não está ligado a uma API de futebol.
- Crie páginas verdadeiras de Política de Privacidade, contato e informações editoriais.
- Informe anúncios/cookies quando aplicável e siga as políticas da Adsterra, regras de privacidade aplicáveis e direitos autorais.
- Não publique análises automáticas como fatos se não tiver dados confiáveis para sustentá-las.
- O nome “Futebol em Foco” é provisório; verifique disponibilidade de domínio e marca antes de investir nele.

## Publicar
Este projeto precisa ser enviado para uma hospedagem/servidor com domínio ou URL pública para que outras pessoas o acessem e para você configurar sua monetização conforme as regras da rede de anúncios.
