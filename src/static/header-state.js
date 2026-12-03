(() => {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const primary = header.hasAttribute('data-cta-scroll')
    ? document.querySelector('[data-primary-enquiry]') : null;
  const footer = document.querySelector('.site-footer');
  const content = document.querySelector('[data-site-content]');
  const controls = [...header.querySelectorAll('[data-header-cta], [data-menu-cta]')];
  header.setAttribute('data-cta-ready', '');
  let frame = 0;
  let lastVisible;

  function update() {
    frame = 0;
    header.toggleAttribute('data-header-scrolled', window.scrollY > 24);

    // The reveal footer is already in the viewport behind the content. Its
    // cover, rather than its own rectangle, tells us when it is actually seen.
    const reveal = document.body.classList.contains('has-footer-reveal');
    const footerVisible = Boolean(footer && (reveal && content
      ? content.getBoundingClientRect().bottom < window.innerHeight
      : footer.getBoundingClientRect().top < window.innerHeight
        && footer.getBoundingClientRect().bottom > 0));
    const primaryPassed = !primary
      || primary.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
    const visible = primaryPassed && !footerVisible;
    if (lastVisible === visible) return;

    // A focused CTA may be hidden by keyboard scrolling. Keep focus on a
    // visible navigation item without scrolling the page back to the top.
    if (!visible && controls.some(control => control.contains(document.activeElement))) {
      header.querySelector('.wordmark')?.focus({ preventScroll: true });
    }
    for (const control of controls) {
      control.inert = !visible;
      control.toggleAttribute('inert', !visible);
      if (visible) control.removeAttribute('aria-hidden');
      else control.setAttribute('aria-hidden', 'true');
    }
    header.toggleAttribute('data-cta-visible', visible);
    lastVisible = visible;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  window.addEventListener('hashchange', schedule);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pagehide', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    for (const element of [header, primary, content, footer]) {
      if (element) observer.observe(element);
    }
  }
  if ('MutationObserver' in window) {
    new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  document.fonts?.ready.then(schedule);
  update();
})();
