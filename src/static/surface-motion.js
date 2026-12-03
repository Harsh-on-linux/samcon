(() => {
  const surfaces = [...document.querySelectorAll('[data-motion-surface]')];
  if (!surfaces.length) return;

  const toggle = document.querySelector('[data-surface-motion-toggle]');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Map();
  let userPaused = false;
  let pageSuspended = false;
  let frame = 0;

  function measureVisibility() {
    for (const surface of surfaces) {
      const bounds = surface.getBoundingClientRect();
      visible.set(surface, bounds.bottom > 0 && bounds.top < window.innerHeight
        && bounds.right > 0 && bounds.left < window.innerWidth);
    }
  }

  function syncMotion() {
    const allowed = !userPaused && !preference.matches && !document.hidden && !pageSuspended;
    for (const surface of surfaces) {
      surface.toggleAttribute('data-motion-active', allowed && Boolean(visible.get(surface)));
    }
    if (toggle) {
      toggle.hidden = preference.matches;
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.textContent = userPaused ? 'Resume background' : 'Pause background';
    }
  }

  function refresh() {
    frame = 0;
    measureVisibility();
    syncMotion();
  }

  function scheduleRefresh() {
    if (!frame && !document.hidden && !pageSuspended) frame = requestAnimationFrame(refresh);
  }

  function cancelRefresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    syncMotion();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        // An intersecting entry can have a rounded zero ratio at the viewport
        // edge. With threshold zero, waiting for another positive-ratio entry
        // can leave a surface paused throughout its next visible stretch.
        visible.set(entry.target, entry.isIntersecting);
      }
      syncMotion();
    }, { threshold: 0 });
    surfaces.forEach(surface => observer.observe(surface));
  } else {
    window.addEventListener('scroll', scheduleRefresh, { passive: true });
  }

  window.addEventListener('resize', scheduleRefresh, { passive: true });
  window.addEventListener('load', scheduleRefresh);
  document.fonts?.ready.then(scheduleRefresh);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleRefresh);
    surfaces.forEach(surface => observer.observe(surface));
  }
  window.addEventListener('pagehide', () => {
    pageSuspended = true;
    cancelRefresh();
    syncMotion();
  });
  window.addEventListener('pageshow', () => {
    pageSuspended = false;
    cancelRefresh();
    refresh();
  });
  document.addEventListener('visibilitychange', () => {
    cancelRefresh();
    if (!document.hidden) measureVisibility();
    syncMotion();
  });
  preference.addEventListener('change', () => {
    cancelRefresh();
    refresh();
  });

  refresh();
})();
