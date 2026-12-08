(() => {
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
   * 1. SILKY APPLE SCROLL REVEAL
   * ====================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ========================================================================
   * 2. STICKY SEGMENTED BAR ACTIVE AREA TRACKING
   * ====================================================================== */
  const segBar = document.querySelector('.segmented-bar');
  const segLinks = Array.from(document.querySelectorAll('.seg-link'));
  const chapters = ['praca-biura', 'sprzedaz', 'marketing', 'obsluga-i-operacje']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveSeg(href) {
    segLinks.forEach((a) => {
      const active = a.getAttribute('href') === href;
      a.classList.toggle('is-active', active);
      if (active && segBar && segBar.scrollWidth > segBar.clientWidth) {
        const targetLeft = a.offsetLeft - (segBar.clientWidth - a.offsetWidth) / 2;
        segBar.scrollTo({ left: Math.max(0, targetLeft), behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  }

  segLinks.forEach((a) => {
    a.addEventListener('click', () => setActiveSeg(a.getAttribute('href')));
  });

  if (segLinks.length && chapters.length && 'IntersectionObserver' in window) {
    const chapIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSeg(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px' },
    );
    chapters.forEach((c) => chapIo.observe(c));
  }
})();
