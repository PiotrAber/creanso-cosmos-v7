(() => {
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photos = Array.from(document.querySelectorAll('.live-photo[data-live-photo]'));
  if (!photos.length) return;

  if (prefersReduced) {
    photos.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const finePointer = matchMedia('(pointer: fine) and (hover: hover)');
  const defaultShine = {
    biuro: { x: 22, y: 22 },
    sprzedaz: { x: 24, y: 20 },
    marketing: { x: 20, y: 26 },
    operacje: { x: 22, y: 20 },
  };

  const items = photos.map((el) => {
    const key = el.dataset.livePhoto || 'biuro';
    const base = defaultShine[key] || { x: 22, y: 22 };
    const card = el.closest('.chapter-hero') || el;
    const stage = el.querySelector('.live-photo-stage');

    el.classList.add('is-paused');

    const state = {
      el,
      card,
      stage,
      visible: false,
      hovering: false,
      pointerNx: 0,
      pointerNy: 0,
      baseX: base.x,
      baseY: base.y,
      cur: { tx: 0, ty: 0, s: 1.02, sx: base.x, sy: base.y },
      tgt: { tx: 0, ty: 0, s: 1.02, sx: base.x, sy: base.y },
    };

    card.addEventListener('pointermove', (e) => {
      if (!finePointer.matches) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      state.pointerNx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      state.pointerNy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      state.hovering = true;
      updateTarget(state);
      startLoop();
    });

    card.addEventListener('pointerleave', () => {
      state.hovering = false;
      state.pointerNx = 0;
      state.pointerNy = 0;
      updateTarget(state);
      startLoop();
    });

    return state;
  });

  function updateTarget(state) {
    const rect = state.el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const center = rect.top + rect.height * 0.5;
    // Normalized position in viewport: -1 (entering bottom) .. 0 (center) .. +1 (leaving top)
    const norm = Math.max(-1.2, Math.min(1.2, (vh * 0.5 - center) / (vh * 0.65)));
    const focus = Math.max(0, 1 - Math.abs(norm));

    const scrollTy = norm * 25;
    const scrollScale = 1.0 + focus * 0.052;

    const panX = state.hovering ? -state.pointerNx * 14 : 0;
    const panY = state.hovering ? -state.pointerNy * 9 : 0;
    const hoverScale = state.hovering ? 0.028 : 0;

    state.tgt.tx = panX;
    state.tgt.ty = scrollTy + panY;
    state.tgt.s = scrollScale + hoverScale;
    state.tgt.sx = state.baseX + (state.hovering ? state.pointerNx * 22 : norm * 10);
    state.tgt.sy = state.baseY + (state.hovering ? state.pointerNy * 18 : norm * 8);
  }

  let rafId = null;
  function step() {
    const ease = 0.09;
    let keepGoing = false;

    for (const st of items) {
      if (!st.stage) continue;
      if (!st.visible && !st.hovering) continue;

      let itemMoving = false;
      for (const k of ['tx', 'ty', 's', 'sx', 'sy']) {
        const diff = st.tgt[k] - st.cur[k];
        if (Math.abs(diff) > 0.008) {
          st.cur[k] += diff * ease;
          itemMoving = true;
        } else {
          st.cur[k] = st.tgt[k];
        }
      }

      st.stage.style.transform =
        `translate3d(${st.cur.tx.toFixed(2)}px, ${st.cur.ty.toFixed(2)}px, 0) ` +
        `scale(${st.cur.s.toFixed(4)})`;
      st.el.style.setProperty('--shine-x', `${st.cur.sx.toFixed(1)}%`);
      st.el.style.setProperty('--shine-y', `${st.cur.sy.toFixed(1)}%`);

      if (itemMoving) keepGoing = true;
    }

    if (keepGoing) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId === null) rafId = requestAnimationFrame(step);
  }

  function syncVisible() {
    let anyVisible = false;
    for (const st of items) {
      if (st.visible) {
        updateTarget(st);
        anyVisible = true;
      }
    }
    if (anyVisible) startLoop();
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const st = items.find((item) => item.el === entry.target);
          if (!st) continue;
          st.visible = entry.isIntersecting;
          st.el.classList.toggle('is-paused', !entry.isIntersecting);
          if (entry.isIntersecting) {
            st.el.classList.add('is-revealed');
            updateTarget(st);
            startLoop();
          }
        }
      },
      { rootMargin: '80px 0px 80px 0px', threshold: 0.01 },
    );
    items.forEach((st) => io.observe(st.el));
  } else {
    items.forEach((st) => {
      st.visible = true;
      st.el.classList.remove('is-paused');
      st.el.classList.add('is-revealed');
    });
    syncVisible();
  }

  window.addEventListener('scroll', syncVisible, { passive: true });
  window.addEventListener('resize', syncVisible, { passive: true });
  window.addEventListener('load', syncVisible);
})();
