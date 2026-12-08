(() => {
  const header = document.querySelector('.site-header');
  const pill = header ? header.querySelector('.header-inner') : null;

  /* Switch floating header pill to 100% opaque black whenever it sits over a light surface */
  if (header && pill) {
    const darkSections = Array.from(document.querySelectorAll('.hero, .section--black'));
    let ticking = false;

    const updateHeaderSurface = () => {
      ticking = false;
      const pillRect = pill.getBoundingClientRect();
      const topEdge = pillRect.top + 4;
      const bottomEdge = pillRect.bottom - 4;

      const overDark = darkSections.some((section) => {
        const r = section.getBoundingClientRect();
        return r.top <= topEdge && r.bottom >= bottomEdge;
      });

      header.classList.toggle('is-on-light', !overDark);
    };

    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeaderSurface);
    };

    updateHeaderSurface();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('load', updateHeaderSurface);
  }

  const button = document.querySelector('.menu-toggle');
  if (!button) return;

  const nav = document.getElementById(button.getAttribute('aria-controls'));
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
