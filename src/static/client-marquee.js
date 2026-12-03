(() => {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

  for (const region of document.querySelectorAll('[data-client-marquee]')) {
    const track = region.querySelector('[data-marquee-track]');
    const groups = [...region.querySelectorAll('[data-marquee-group]')];
    const toggle = region.querySelector('[data-marquee-toggle]');
    if (!track || groups.length < 2) continue;

    // Only the original group belongs to the accessibility tree and tab order.
    for (const duplicate of groups.slice(1)) {
      duplicate.setAttribute('aria-hidden', 'true');
      duplicate.inert = true;
    }

    const baseSpeed = 22;
    const maxSpeed = 100;
    let groupWidth = 0;
    let offset = 0;
    let speed = baseSpeed;
    let scrollBoost = 0;
    let previousScrollY = window.scrollY;
    let previousScrollTime = performance.now();
    let lastFrame = 0;
    let frame = null;
    let visible = !('IntersectionObserver' in window);
    let userPaused = false;
    let hovered = false;
    let focused = false;

    function canAnimate() {
      return !motionPreference.matches && !document.hidden && visible
        && !userPaused && !hovered && !focused && groupWidth > 0;
    }

    function draw() {
      track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    }

    function animate(now) {
      frame = null;
      if (!canAnimate()) return;
      const elapsed = Math.min(lastFrame ? now - lastFrame : 16, 50);
      lastFrame = now;
      const decayedBoost = scrollBoost * Math.exp(-(now - previousScrollTime) / 240);
      const targetSpeed = baseSpeed + decayedBoost;
      speed += (targetSpeed - speed) * (1 - Math.exp(-elapsed / 260));
      offset = (offset + speed * elapsed / 1000) % groupWidth;
      draw();
      frame = requestAnimationFrame(animate);
    }

    function syncMotion() {
      const reduced = motionPreference.matches;
      region.classList.toggle('marquee-ready', !reduced);
      region.classList.toggle('is-static', reduced);
      if (toggle) {
        toggle.hidden = reduced;
        // Pressed describes the visitor's persistent pause choice; pointer and
        // keyboard pauses are temporary and end when the component is left.
        toggle.setAttribute('aria-pressed', String(userPaused));
        toggle.textContent = userPaused ? 'Resume motion' : 'Pause motion';
      }
      if (!canAnimate()) {
        cancelAnimationFrame(frame);
        frame = null;
        lastFrame = 0;
        speed = baseSpeed;
        if (reduced) {
          offset = 0;
          track.style.removeProperty('transform');
        }
        return;
      }
      if (frame === null) frame = requestAnimationFrame(animate);
    }

    function measure() {
      const nextWidth = groups[0].getBoundingClientRect().width;
      if (nextWidth > 0) {
        offset = groupWidth > 0 ? offset / groupWidth * nextWidth : 0;
        groupWidth = nextWidth;
        if (!motionPreference.matches) draw();
      }
      syncMotion();
    }

    region.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      syncMotion();
    });
    region.addEventListener('pointerleave', () => {
      hovered = false;
      syncMotion();
    });
    region.addEventListener('focusin', () => {
      focused = region.contains(document.activeElement) && document.activeElement !== toggle;
      syncMotion();
    });
    region.addEventListener('focusout', () => {
      queueMicrotask(() => {
        focused = region.contains(document.activeElement) && document.activeElement !== toggle;
        syncMotion();
      });
    });
    toggle?.addEventListener('click', () => {
      userPaused = !userPaused;
      syncMotion();
    });

    window.addEventListener('scroll', () => {
      const now = performance.now();
      const distance = Math.abs(window.scrollY - previousScrollY);
      const elapsed = Math.max(16, Math.min(now - previousScrollTime, 80));
      previousScrollY = window.scrollY;
      previousScrollTime = now;
      scrollBoost = Math.min(maxSpeed - baseSpeed, distance / elapsed * 1000 * .045);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      previousScrollY = window.scrollY;
      scrollBoost = 0;
      syncMotion();
    });
    motionPreference.addEventListener('change', () => {
      // Measure after switching layout, including when ResizeObserver is absent.
      syncMotion();
      measure();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        scrollBoost = 0;
        syncMotion();
      }).observe(region);
    }
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(groups[0]);
    else window.addEventListener('resize', measure, { passive: true });
    document.fonts?.ready.then(measure);
    syncMotion();
    measure();
  }
})();
