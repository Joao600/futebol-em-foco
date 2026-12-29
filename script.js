document.addEventListener('DOMContentLoaded', function () {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      });
    });
  }

  const form = document.getElementById('search-form');
  const input = document.getElementById('site-search');
  const status = document.getElementById('search-status');
  if (form && input) {
    function search() {
      const cards = Array.from(document.querySelectorAll('.searchable'));
      const query = input.value.trim().toLocaleLowerCase('pt-BR');
      let shown = 0;
      cards.forEach(function (card) {
        const text = (card.innerText + ' ' + (card.dataset.search || '')).toLocaleLowerCase('pt-BR');
        const match = !query || text.includes(query);
        card.hidden = !match;
        if (match) shown++;
      });
      if (status) {
        status.textContent = !query
          ? 'Pesquise nos conteúdos disponíveis nesta página.'
          : shown
            ? shown + (shown === 1 ? ' resultado encontrado.' : ' resultados encontrados.')
            : 'Nenhum resultado encontrado. Tente outro termo.';
      }
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      search();
      document.getElementById('jogos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    input.addEventListener('input', search);
    document.addEventListener('football-data-loaded', search);
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const message = document.getElementById('contact-message').value.trim();
      const subject = encodeURIComponent('Contato pelo site Futebol em Foco');
      const body = encodeURIComponent('Nome: ' + name + '\nE-mail: ' + email + '\n\nMensagem:\n' + message);
      window.location.href = 'mailto:joaosilva07193@gmail.com?subject=' + subject + '&body=' + body;
    });
  }
});
