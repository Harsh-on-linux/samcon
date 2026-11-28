(() => {
  if (!window.Lenis) return;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMenu = matchMedia('(max-width: 51.99rem)');
  const navigation = document.getElementById('site-nav');
  const dialogs = [...document.querySelectorAll('dialog')];
  let scroller = null;

  function syncScrollMode() {
    if (reducedMotion.matches) {
      scroller?.destroy();
      scroller = null;
      return;
    }
    // Start after the original logo animation has handed off to the header.
    if (root.classList.contains('brand-intro')) {
      scroller?.stop();
      return;
    }
    scroller ||= new window.Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: .075,
      syncTouch: false,
      allowNestedScroll: true,
      anchors: false,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
      prevent: node => node instanceof Element && Boolean(node.closest('dialog, input, textarea, select, [contenteditable="true"], [data-lenis-prevent]')),
    });
    const blocked = dialogs.some(dialog => dialog.open)
      || (mobileMenu.matches && navigation?.hasAttribute('data-open'));
    if (blocked && !scroller.isStopped) scroller.stop();
    else if (!blocked && scroller.isStopped) scroller.start();
  }

  new MutationObserver(syncScrollMode).observe(root, { attributes: true, attributeFilter: ['class'] });
  if (navigation) new MutationObserver(syncScrollMode).observe(navigation, { attributes: true, attributeFilter: ['data-open'] });
  for (const dialog of dialogs) new MutationObserver(syncScrollMode).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  reducedMotion.addEventListener('change', syncScrollMode);
  mobileMenu.addEventListener('change', syncScrollMode);
  syncScrollMode();

  function focusAnchor(target) {
    const temporaryTabIndex = !target.hasAttribute('tabindex') && !target.matches('a[href], button, input, select, textarea');
    if (temporaryTabIndex) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (temporaryTabIndex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }

  // Resolve anchors here so header spacing and the footer's reveal geometry share the same easing.
  document.addEventListener('click', event => {
    if (!scroller || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch { return; }
    if (!target) return;
    event.preventDefault();
    scroller.reset();
    const menuButton = document.querySelector('[data-menu-toggle][aria-expanded="true"]');
    if (menuButton) menuButton.click();
    syncScrollMode();
    scroller.resize();
    const content = document.querySelector('[data-site-content]');
    const footerReveal = target.id === 'footer' && document.body.classList.contains('has-footer-reveal') && content;
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const destination = footerReveal
      ? scrollY + content.getBoundingClientRect().bottom
      : scrollY + target.getBoundingClientRect().top - padding;
    if (url.hash !== location.hash) history.pushState(null, '', url.hash);
    scroller.scrollTo(Math.max(0, destination), {
      duration: 1.15,
      lerp: 0,
      easing: progress => progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2,
      immediate: link.classList.contains('skip-link'),
      onComplete: () => focusAnchor(target),
    });
  }, { capture: true });

  // Direct manipulation always wins over the remaining wheel momentum.
  document.addEventListener('pointerdown', () => scroller?.reset(), { passive: true });
  document.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) scroller?.reset();
  });
  window.addEventListener('pagehide', () => scroller?.reset());
  window.addEventListener('pageshow', () => requestAnimationFrame(() => {
    syncScrollMode();
    scroller?.resize();
    scroller?.reset();
  }));
  document.fonts?.ready.then(() => scroller?.resize());
})();
