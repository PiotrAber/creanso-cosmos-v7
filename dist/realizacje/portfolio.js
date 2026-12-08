const portfolioFilters = document.querySelector('.portfolio-filters');
const projectCards = Array.from(document.querySelectorAll('[data-project-category]'));
const filterButtons = Array.from(portfolioFilters.querySelectorAll('button[data-filter]'));
const resultStatus = document.querySelector('.portfolio-results');

portfolioFilters.hidden = false;
portfolioFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;

  const filter = button.dataset.filter;
  let visibleCount = 0;

  for (const card of projectCards) {
    const matches = filter === 'all' || card.dataset.projectCategory === filter;
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  }

  for (const filterButton of filterButtons) {
    filterButton.setAttribute('aria-pressed', String(filterButton === button));
  }

  resultStatus.hidden = false;
  resultStatus.textContent = `Liczba realizacji: ${visibleCount}`;
});
