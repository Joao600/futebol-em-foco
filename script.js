const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menuToggle.textContent = open ? '×' : '☰';
  });

  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu');
      menuToggle.textContent = '☰';
    });
  });
}

// Filtros dos cards demonstrativos.
const filterButtons = document.querySelectorAll('[data-filter]');
const matchCards = document.querySelectorAll('.match-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('selected'));
    button.classList.add('selected');
    const filter = button.dataset.filter;
    matchCards.forEach(card => {
      card.hidden = filter !== 'todos' && card.dataset.region !== filter;
    });
  });
});

// Data local e ano no rodapé.
const now = new Date();
const todayLabel = document.getElementById('todayLabel');
const year = document.getElementById('year');
if (todayLabel) {
  todayLabel.textContent = now.toLocaleDateString('pt-BR', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
  });
}
if (year) year.textContent = now.getFullYear();
