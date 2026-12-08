(() => {
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
   * 1. SILKY APPLE SCROLL REVEAL & 3D HERO SCULPTURE MOTION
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

  // Restrained, weighted 3D rotation & tilt of the transparent hero sculpture
  // Desktop: cursor-driven micro-tilt + subtle reactive refraction glow (never overlapping CTA above)
  // Mobile/touch: smooth scroll-driven axial rotation & sculptural tilt
  const heroSection = document.getElementById('start');
  const heroMedia = document.getElementById('hero-media');
  const heroVisual = document.getElementById('hero-visual-img');

  if (heroSection && heroMedia && heroVisual && !prefersReduced) {
    const finePointer = matchMedia('(pointer: fine) and (hover: hover)');
    const current = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, s: 1, gx: 38, gy: 44 };
    const target = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, s: 1, gx: 38, gy: 44 };
    let pointerActive = false;
    let pointerNx = 0;
    let pointerNy = 0;
    let rafId = null;

    function computeTargets() {
      const heroRect = heroSection.getBoundingClientRect();
      const maxScroll = Math.max(heroRect.height * 0.85, 420);
      const scrollP = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      if (finePointer.matches) {
        const pRx = pointerActive ? -pointerNy * 8 : 0;
        const pRy = pointerActive ? pointerNx * 11 : 0;
        const pRz = pointerActive ? pointerNx * 5.5 : 0;
        const pTx = pointerActive ? pointerNx * 10 : 0;

        target.rx = pRx - scrollP * 5;
        target.ry = pRy + Math.sin(scrollP * Math.PI) * 6;
        target.rz = pRz + scrollP * 14;
        target.tx = pTx;
        target.ty = Math.max(0, scrollP * 14);
        target.s = 1 + (pointerActive ? 0.02 : 0) + scrollP * 0.02;
        target.gx = 38 + (pointerActive ? pointerNx * 18 : 0);
        target.gy = 44 + (pointerActive ? pointerNy * 16 : 0);
      } else {
        target.rx = Math.sin(scrollP * Math.PI) * -7;
        target.ry = Math.sin(scrollP * Math.PI * 1.2) * 12;
        target.rz = scrollP * 22;
        target.tx = 0;
        target.ty = scrollP * 10;
        target.s = 1 + scrollP * 0.04;
        target.gx = 38 + Math.sin(scrollP * Math.PI) * 16;
        target.gy = 44 + scrollP * 14;
      }
      startLoop();
    }

    function step() {
      const ease = 0.08;
      let moving = false;
      for (const k of ['rx', 'ry', 'rz', 'tx', 'ty', 's', 'gx', 'gy']) {
        const diff = target[k] - current[k];
        if (Math.abs(diff) > 0.004) {
          current[k] += diff * ease;
          moving = true;
        } else {
          current[k] = target[k];
        }
      }

      heroVisual.style.transform =
        `translate3d(${current.tx.toFixed(2)}px, ${current.ty.toFixed(2)}px, 0) ` +
        `rotateX(${current.rx.toFixed(2)}deg) ` +
        `rotateY(${current.ry.toFixed(2)}deg) ` +
        `rotateZ(${current.rz.toFixed(2)}deg) ` +
        `scale(${current.s.toFixed(4)})`;

      heroMedia.style.setProperty('--glow-x', `${current.gx.toFixed(1)}%`);
      heroMedia.style.setProperty('--glow-y', `${current.gy.toFixed(1)}%`);

      if (moving) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (rafId === null) rafId = requestAnimationFrame(step);
    }

    heroSection.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = heroSection.getBoundingClientRect();
      pointerNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      pointerNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerActive = true;
      computeTargets();
    });

    heroSection.addEventListener('pointerleave', () => {
      pointerActive = false;
      pointerNx = 0;
      pointerNy = 0;
      computeTargets();
    });

    window.addEventListener('scroll', computeTargets, { passive: true });
    window.addEventListener('resize', computeTargets, { passive: true });
    computeTargets();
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
