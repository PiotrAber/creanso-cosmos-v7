(() => {
  const button = document.querySelector('.menu-toggle');
  if (!button) return;

  const nav = document.getElementById(button.getAttribute('aria-controls'));
  const header = button.closest('header');
  const mobile = matchMedia('(max-width: 860px)');
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const close = () => button.setAttribute('aria-expanded', 'false');

  button.hidden = false;
  button.addEventListener('click', () => button.setAttribute('aria-expanded', String(!isOpen())));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) close();
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && !header.contains(event.relatedTarget)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      close();
      button.focus();
    }
  });
  mobile.addEventListener('change', close);
})();
