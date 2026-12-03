const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const menu = document.getElementById('site-nav');
if (header && 'ResizeObserver' in window) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }).observe(header);
}

function setMenu(open) {
  menu.toggleAttribute('data-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  if (!open) closeNavigationDropdowns();
}

if (header && menuToggle && menu) {
  header.dataset.menuReady = '';
  menuToggle.hidden = false;
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (menu.hasAttribute('data-open') && !header.contains(event.target)) setMenu(false);
  });

  matchMedia('(min-width: 60rem)').addEventListener('change', () => setMenu(false));
}

const navItems = [...document.querySelectorAll('[data-nav-item]')];
const desktopDropdowns = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 60rem)');
let navCloseTimer;

function closeNavigationDropdowns(except = null) {
  clearTimeout(navCloseTimer);
  for (const item of navItems) {
    if (item === except) continue;
    item.querySelector('[data-nav-trigger]').setAttribute('aria-expanded', 'false');
    item.querySelector('[data-nav-dropdown]').hidden = true;
  }
}

for (const item of navItems) {
  const trigger = item.querySelector('[data-nav-trigger]');
  const dropdown = item.querySelector('[data-nav-dropdown]');
  let openedByHover = false;
  const open = (hover = false) => {
    closeNavigationDropdowns(item);
    openedByHover = hover;
    dropdown.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  };
  trigger.addEventListener('click', () => {
    if (trigger.getAttribute('aria-expanded') === 'true' && openedByHover) openedByHover = false;
    else if (trigger.getAttribute('aria-expanded') === 'true') closeNavigationDropdowns();
    else open();
  });
  item.addEventListener('pointerenter', event => {
    if (desktopDropdowns.matches && event.pointerType === 'mouse') open(true);
  });
  item.addEventListener('pointerleave', () => {
    if (desktopDropdowns.matches) navCloseTimer = setTimeout(closeNavigationDropdowns, 160);
  });
  item.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!item.contains(document.activeElement)) {
        trigger.setAttribute('aria-expanded', 'false');
        dropdown.hidden = true;
      }
    }, 0);
  });
  item.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && event.target === trigger) {
      event.preventDefault();
      open();
      dropdown.querySelector('a').focus();
    }
    if (event.key === 'Escape' && !dropdown.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeNavigationDropdowns();
      trigger.focus();
    }
  });
}
document.addEventListener('click', event => {
  if (!navItems.some(item => item.contains(event.target))) closeNavigationDropdowns();
});
desktopDropdowns.addEventListener('change', () => closeNavigationDropdowns());

const brandIntro = document.querySelector('[data-brand-intro]');
const page = document.documentElement;
if (brandIntro && page.classList.contains('brand-intro')) {
  const introEvents = new AbortController();
  const { signal } = introEvents;
  const introLogo = brandIntro.querySelector('svg');
  const headerLogo = header?.querySelector('.wordmark img');

  function alignIntroLogo() {
    const backdrop = brandIntro.getBoundingClientRect();
    const destination = headerLogo.getBoundingClientRect();
    const logoWidth = parseFloat(getComputedStyle(introLogo).width);
    if (!logoWidth || !destination.width) return;

    const x = destination.left + destination.width / 2 - (backdrop.left + backdrop.width / 2);
    const y = destination.top + destination.height / 2 - (backdrop.top + backdrop.height / 2);
    brandIntro.style.setProperty('--intro-x', `${x}px`);
    brandIntro.style.setProperty('--intro-y', `${y}px`);
    brandIntro.style.setProperty('--intro-scale', destination.width / logoWidth);
    page.classList.add('brand-intro-dock');
  }

  function dismissIntro() {
    page.classList.remove('brand-intro', 'brand-intro-dock');
    introEvents.abort();
  }

  if (introLogo && headerLogo) {
    alignIntroLogo();
    window.addEventListener('resize', alignIntroLogo, { signal });
    window.addEventListener('scroll', alignIntroLogo, { passive: true, signal });
  }

  brandIntro.addEventListener('animationend', (event) => {
    if (event.animationName === 'logo-intro-dock' || event.animationName === 'logo-intro-hide') dismissIntro();
  }, { signal });
  brandIntro.addEventListener('pointerdown', dismissIntro, { signal });
  document.addEventListener('focusin', dismissIntro, { signal });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dismissIntro();
  }, { signal });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', dismissIntro, { signal });
}

const homeHero = document.querySelector('.home-page .landing');
if (homeHero?.hasAttribute('data-overlay-header') && header) {
  function updateHeroHeader() {
    header.toggleAttribute('data-over-hero', homeHero.getBoundingClientRect().bottom > header.offsetHeight + 16);
  }
  window.addEventListener('scroll', updateHeroHeader, { passive: true });
  window.addEventListener('resize', updateHeroHeader, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(updateHeroHeader).observe(homeHero);
  updateHeroHeader();
}

const productFigure = document.querySelector('[data-source-image]');
const directory = document.querySelector('.panel-browser details');
if (directory) {
  document.addEventListener('click', event => {
    if (!directory.contains(event.target)) directory.open = false;
  });
  directory.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !directory.open) return;
    directory.open = false;
    directory.querySelector('summary').focus();
  });
}
if (productFigure) {
  const viewer = document.querySelector('.image-view');
  const open = productFigure.querySelector('[data-image-open]');
  if (typeof viewer.showModal === 'function') {
    open.hidden = false;
    open.addEventListener('click', () => {
      const original = productFigure.querySelector('div img');
      const enlarged = viewer.querySelector('img');
      enlarged.src = original.currentSrc || original.src;
      enlarged.alt = original.alt;
      viewer.querySelector('p').textContent = productFigure.querySelector('figcaption span').textContent;
      viewer.showModal();
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => open.focus({ preventScroll: true }));
  }
  const photo = new Image();
  photo.alt = document.querySelector('.product-copy h1').textContent + ', photographed by Samcon';
  photo.addEventListener('load', () => {
    productFigure.querySelector('div img').replaceWith(photo);
    productFigure.querySelector('figcaption span').textContent = 'Manufacturer photograph';
  }, { once: true });
  photo.src = productFigure.dataset.sourceImage;
}

const filterControls = document.querySelector('[data-filters]');
const filterStatus = document.querySelector('[data-filter-status]');
const productGroups = [...document.querySelectorAll('[data-group]')];

if (filterControls && filterStatus) {
  const filterButtons = [...filterControls.querySelectorAll('[data-filter]')];

  function applyFilter(requested, updateUrl) {
    const valid = filterButtons.some(({ dataset }) => dataset.filter === requested);
    const selection = valid ? requested : 'all';

    for (const section of productGroups) {
      section.hidden = selection !== 'all' && section.dataset.group !== selection;
    }

    for (const button of filterButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === selection));
    }

    const visibleCount = productGroups.reduce((count, section) => count + (section.hidden ? 0 : section.querySelectorAll('.product-card').length), 0);
    filterStatus.textContent = `${visibleCount} products shown.`;

    if (updateUrl) {
      const next = new URL(location.href);
      if (selection === 'all') next.searchParams.delete('group');
      else next.searchParams.set('group', selection);
      if (next.href !== location.href) history.pushState(null, '', next);
    }
  }

  applyFilter(new URLSearchParams(location.search).get('group'), false);
  window.addEventListener('popstate', () => applyFilter(new URLSearchParams(location.search).get('group'), false));
  filterControls.hidden = false;
  for (const button of filterButtons) {
    button.addEventListener('click', () => applyFilter(button.dataset.filter, true));
  }
}

const textMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const siteFooter = document.querySelector('.site-footer');
const footerRevealTrigger = document.querySelector('[data-footer-trigger]');
const siteContent = document.querySelector('[data-site-content]');

function updateFooterReveal() {
  const fitsViewport = siteFooter && siteFooter.offsetHeight <= innerHeight + 1;
  document.body.classList.toggle('has-footer-reveal', Boolean(siteContent && footerRevealTrigger && fitsViewport && !textMotionPreference.matches));
}

if (siteFooter && 'ResizeObserver' in window) new ResizeObserver(updateFooterReveal).observe(siteFooter);
window.addEventListener('resize', updateFooterReveal, { passive: true });
textMotionPreference.addEventListener('change', updateFooterReveal);
updateFooterReveal();

let footerHashPending = false;
let footerHashLayoutReady = !document.fonts;

function applyFooterHashNavigation() {
  if (!footerHashPending || !footerHashLayoutReady || location.hash !== '#footer' || page.classList.contains('brand-intro')) return;
  footerHashPending = false;
  updateFooterReveal();
  const coverEnd = scrollY + siteContent.getBoundingClientRect().bottom;
  window.scrollTo({ left: scrollX, top: Math.max(0, coverEnd), behavior: 'instant' });
}

function requestFooterHashNavigation() {
  footerHashPending = Boolean(siteFooter && siteContent && footerRevealTrigger && location.hash === '#footer');
  if (footerHashPending) setTimeout(applyFooterHashNavigation, 0);
}

if (document.fonts) {
  document.fonts.ready.then(() => {
    footerHashLayoutReady = true;
    applyFooterHashNavigation();
  });
}
if (page.classList.contains('brand-intro')) {
  const footerHashIntroObserver = new MutationObserver(() => {
    if (page.classList.contains('brand-intro')) return;
    footerHashIntroObserver.disconnect();
    applyFooterHashNavigation();
  });
  footerHashIntroObserver.observe(page, { attributes: true, attributeFilter: ['class'] });
}
window.addEventListener('hashchange', requestFooterHashNavigation);
window.addEventListener('pageshow', requestFooterHashNavigation);
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.hash !== '#footer') return;
  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  if (link.href === location.href) {
    event.preventDefault();
    requestFooterHashNavigation();
  }
});
requestFooterHashNavigation();

const typewriterSections = [...document.querySelectorAll('main h1[data-typewriter], .site-footer p, .site-footer a, .site-footer .footer-bottom > span')]
  .filter(section => section.dataset.typewriter !== 'off' && !section.closest('[data-typewriter="off"]'));
const footerTypingSections = new Set(typewriterSections.filter(section => siteFooter?.contains(section)));

if (textMotionPreference.matches || !('IntersectionObserver' in window)) {
  typewriterSections.forEach(section => {
    section.dataset.typewriterState = 'complete';
    section.dataset.typewriterProgress = '0/0';
    section.classList.add('is-typed');
  });
} else {
  const records = new Map();
  const excludedText = 'script, style, noscript, template, svg, canvas, form, input, textarea, select, option, button, [aria-hidden="true"], [aria-live], [role="status"], [role="alert"], [data-no-typewriter], [data-typewriter="off"], .no-typewriter, .visually-hidden, .sr-only';
  const textBlocks = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, th, td, figcaption, address, a';
  const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const characters = text => segmenter ? [...segmenter.segment(text)].map(item => item.segment) : Array.from(text);

  function completeSection(section) {
    const record = records.get(section);
    if (record) {
      if (record.timer !== null) clearTimeout(record.timer);
      if (record.tickTimer !== null) clearTimeout(record.tickTimer);
      record.timer = null;
      record.tickTimer = null;
      for (let index = record.visibleCount; index < record.schedule.length; index++) {
        record.schedule[index].character.classList.add('is-visible');
      }
      record.visibleCount = record.schedule.length;
      section.dataset.typewriterProgress = `${record.visibleCount}/${record.schedule.length}`;
    }
    section.classList.remove('is-typing');
    section.classList.add('is-typed');
    section.dataset.typewriterState = 'complete';
  }

  function playSection(section) {
    if (section.dataset.typewriterState !== 'pending') return;
    if (section.contains(document.activeElement) || textMotionPreference.matches) {
      completeSection(section);
      return;
    }
    section.classList.add('is-typing');
    section.dataset.typewriterState = 'playing';
    const record = records.get(section);
    const started = performance.now();
    function revealCharacters(now) {
      if (section.dataset.typewriterState !== 'playing') return;
      const elapsed = now - started;
      while (record.visibleCount < record.schedule.length && record.schedule[record.visibleCount].delay <= elapsed) {
        record.schedule[record.visibleCount++].character.classList.add('is-visible');
      }
      section.dataset.typewriterProgress = `${record.visibleCount}/${record.schedule.length}`;
      if (record.visibleCount === record.schedule.length) completeSection(section);
      else record.tickTimer = setTimeout(() => revealCharacters(performance.now()), 20);
    }
    // The guard leaves all copy readable if a background tab delays text ticks.
    record.timer = setTimeout(() => completeSection(section), record.duration);
    revealCharacters(started);
  }

  for (const section of typewriterSections) {
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent.trim() || parent.closest(excludedText)) continue;
      const hiddenAncestor = parent.closest('[hidden]');
      if (hiddenAncestor && section.contains(hiddenAncestor)) continue;
      nodes.push(node);
    }

    const blocks = new Map();
    for (const node of nodes) {
      const block = node.parentElement.closest(textBlocks) || section;
      if (!blocks.has(block)) blocks.set(block, []);
      const blockCharacters = blocks.get(block);
      const accessible = document.createElement('span');
      accessible.className = 'visually-hidden typewriter-accessible';
      accessible.textContent = node.textContent;
      const visual = document.createElement('span');
      visual.className = 'typewriter-visual';
      visual.setAttribute('aria-hidden', 'true');
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part || /^\s+$/.test(part)) {
          visual.append(document.createTextNode(part));
          continue;
        }
        const word = document.createElement('span');
        word.className = 'typewriter-word';
        for (const character of characters(part)) {
          const span = document.createElement('span');
          span.className = 'typewriter-char';
          span.textContent = character;
          word.append(span);
          blockCharacters.push(span);
        }
        visual.append(word);
      }
      node.replaceWith(accessible, visual);
    }

    let blockIndex = 0;
    let duration = 0;
    const schedule = [];
    for (const blockCharacters of blocks.values()) {
      const startDelay = Math.min(blockIndex++ * 65, 260);
      const step = Math.min(32, 1150 / Math.max(1, blockCharacters.length));
      blockCharacters.forEach((character, index) => {
        const delay = Math.round(startDelay + index * step);
        character.style.setProperty('--char-delay', `${delay}ms`);
        schedule.push({ character, delay });
      });
      duration = Math.max(duration, startDelay + blockCharacters.length * step + 80);
    }
    schedule.sort((first, second) => first.delay - second.delay);
    records.set(section, { duration, schedule, visibleCount: 0, tickTimer: null, timer: null });
    section.classList.add('typewriter-ready');
    section.dataset.typewriterState = 'pending';
    section.dataset.typewriterProgress = `0/${schedule.length}`;
    if (!nodes.length || section.contains(document.activeElement)) completeSection(section);

    // Keyboard navigation never waits for text to finish appearing.
    section.addEventListener('focusin', () => completeSection(section));
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      playSection(entry.target);
      observer.unobserve(entry.target);
    }
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });

  // Sticky footer text is behind the main cover until its own top edge is uncovered.
  // Check each link separately so typing does not finish before that text can be seen.
  function revealUncoveredFooter() {
    if (!siteFooter || !siteContent || page.classList.contains('brand-intro')) return;
    const visibleTop = Math.max(0, siteContent.getBoundingClientRect().bottom);
    for (const section of footerTypingSections) {
      if (section.dataset.typewriterState !== 'pending') continue;
      const bounds = section.getBoundingClientRect();
      if (bounds.top >= visibleTop - 8 && bounds.top < innerHeight - 8 && bounds.bottom > 0) playSection(section);
    }
  }
  window.addEventListener('scroll', revealUncoveredFooter, { passive: true });
  window.addEventListener('resize', revealUncoveredFooter, { passive: true });
  window.addEventListener('pageshow', () => setTimeout(revealUncoveredFooter, 0));
  window.addEventListener('hashchange', () => setTimeout(revealUncoveredFooter, 0));
  document.fonts?.ready.then(() => requestAnimationFrame(revealUncoveredFooter));

  // Preserve the original logo handoff before starting scroll-triggered text.
  let introObserver;
  function observeSections() {
    if (page.classList.contains('brand-intro')) return;
    introObserver?.disconnect();
    revealUncoveredFooter();
    requestAnimationFrame(() => {
      if (textMotionPreference.matches) return;
      for (const section of typewriterSections) {
        if (section.dataset.typewriterState === 'pending' && !footerTypingSections.has(section)) observer.observe(section);
      }
      revealUncoveredFooter();
    });
  }
  if (page.classList.contains('brand-intro')) {
    introObserver = new MutationObserver(observeSections);
    introObserver.observe(page, { attributes: true, attributeFilter: ['class'] });
  } else {
    observeSections();
  }

  textMotionPreference.addEventListener('change', event => {
    if (!event.matches) return;
    introObserver?.disconnect();
    observer.disconnect();
    typewriterSections.forEach(completeSection);
  });
}

const productPreview = document.querySelector('[data-product-preview-card]');
const previewTriggers = [...document.querySelectorAll('.home-page a[data-product-preview]')];

if (productPreview && previewTriggers.length) {
  const images = [...productPreview.querySelectorAll('[data-preview-image]')];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const smallViewport = matchMedia('(max-width: 47.99rem)');
  let activeTrigger = null;
  let closeTimer = null;
  let hideTimer = null;
  let inputMode = 'keyboard';
  let suppressFocus = false;
  let motionFrame = null;
  let currentPosition = null;
  let targetPosition = null;
  let pointerTrail = [];
  let lastFrame = 0;
  let imageRequest = 0;
  let displayedImage = images[0];
  let pointerPosition = null;
  let hoverFrame = null;

  function unlinkPreview(trigger) {
    if (!trigger) return;
    const ids = (trigger.getAttribute('aria-describedby') || '').split(/\s+/)
      .filter(id => id && id !== productPreview.id);
    if (ids.length) trigger.setAttribute('aria-describedby', ids.join(' '));
    else trigger.removeAttribute('aria-describedby');
  }

  function closePreview(restoreFocus = false) {
    clearTimeout(closeTimer);
    const trigger = activeTrigger;
    activeTrigger = null;
    unlinkPreview(trigger);
    productPreview.classList.remove('is-open');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      productPreview.hidden = true;
      cancelAnimationFrame(motionFrame);
      motionFrame = null;
      currentPosition = null;
      pointerTrail = [];
    }, textMotionPreference.matches ? 0 : 280);
    if (restoreFocus && trigger) {
      suppressFocus = true;
      trigger.focus({ preventScroll: true });
      suppressFocus = false;
    }
  }

  function followPointer(now) {
    // Read pointer positions a little late, then ease toward them independently of frame rate.
    while (pointerTrail.length && pointerTrail[0].time <= now - 90) {
      targetPosition = pointerTrail.shift().position;
    }
    const elapsed = Math.min(now - lastFrame || 16, 40);
    lastFrame = now;
    const ease = textMotionPreference.matches ? 1 : 1 - Math.exp(-elapsed / 180);
    const dx = targetPosition.left - currentPosition.left;
    const dy = targetPosition.top - currentPosition.top;
    currentPosition.left += dx * ease;
    currentPosition.top += dy * ease;
    productPreview.style.left = `${currentPosition.left.toFixed(2)}px`;
    productPreview.style.top = `${currentPosition.top.toFixed(2)}px`;
    motionFrame = pointerTrail.length || Math.abs(dx) + Math.abs(dy) > .3
      ? requestAnimationFrame(followPointer) : null;
  }

  function positionPreview(trigger, pointer) {
    const bottom = !finePointer.matches || smallViewport.matches;
    productPreview.classList.toggle('is-bottom', bottom);
    if (bottom) {
      cancelAnimationFrame(motionFrame);
      motionFrame = null;
      currentPosition = null;
      pointerTrail = [];
      productPreview.style.removeProperty('left');
      productPreview.style.removeProperty('top');
      return;
    }
    const margin = 16;
    const gap = 72;
    const bounds = trigger.getBoundingClientRect();
    const width = productPreview.offsetWidth;
    const height = productPreview.offsetHeight;
    const x = pointer ? pointer.clientX : bounds.left + bounds.width / 2;
    const y = pointer ? pointer.clientY : bounds.top;
    let left = x + gap;
    let top = y + 40;
    if (left + width > innerWidth - margin) left = x - width - gap;
    if (top + height > innerHeight - margin) top = y - height - 40;
    const position = {
      left: Math.max(margin, Math.min(left, innerWidth - width - margin)),
      top: Math.max(margin, Math.min(top, innerHeight - height - margin)),
    };
    const now = performance.now();
    if (!currentPosition || !pointer || textMotionPreference.matches) {
      currentPosition = { ...position };
      targetPosition = position;
      pointerTrail = [];
    } else {
      pointerTrail.push({ time: now, position });
    }
    if (!motionFrame) {
      lastFrame = now;
      motionFrame = requestAnimationFrame(followPointer);
    }
  }

  function showPreviewImage(trigger) {
    const request = ++imageRequest;
    if (displayedImage.getAttribute('src') === trigger.dataset.previewImage) return;
    const nextImage = images.find(item => item !== displayedImage);
    nextImage.onload = () => {
      if (request !== imageRequest) return;
      displayedImage.classList.remove('is-current');
      displayedImage.alt = '';
      nextImage.alt = trigger.dataset.previewName;
      nextImage.classList.add('is-current');
      displayedImage = nextImage;
    };
    nextImage.src = trigger.dataset.previewImage;
  }

  function openPreview(trigger, pointer) {
    clearTimeout(closeTimer);
    clearTimeout(hideTimer);
    if (activeTrigger !== trigger) unlinkPreview(activeTrigger);
    activeTrigger = trigger;
    showPreviewImage(trigger);
    productPreview.setAttribute('aria-label', `${trigger.dataset.previewName} product preview`);
    const ids = new Set((trigger.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    ids.add(productPreview.id);
    trigger.setAttribute('aria-describedby', [...ids].join(' '));
    productPreview.hidden = false;
    positionPreview(trigger, pointer);
    requestAnimationFrame(() => {
      if (activeTrigger) productPreview.classList.add('is-open');
    });
  }

  for (const trigger of previewTriggers) {
    trigger.addEventListener('pointerdown', event => { inputMode = event.pointerType; });
    trigger.addEventListener('pointerenter', event => {
      if (finePointer.matches && !smallViewport.matches && event.pointerType === 'mouse') {
        inputMode = 'mouse';
        pointerPosition = { clientX: event.clientX, clientY: event.clientY };
        openPreview(trigger, event);
      }
    });
    trigger.addEventListener('pointermove', event => {
      if (activeTrigger === trigger && finePointer.matches && !smallViewport.matches && event.pointerType === 'mouse') {
        inputMode = 'mouse';
        positionPreview(trigger, event);
      }
    });
    trigger.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || smallViewport.matches) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        if (inputMode !== 'keyboard' && activeTrigger === trigger) closePreview();
      }, 100);
    });
    trigger.addEventListener('focus', () => {
      if (!suppressFocus && inputMode === 'keyboard') openPreview(trigger);
    });
    trigger.addEventListener('blur', () => {
      if (activeTrigger === trigger && inputMode === 'keyboard') closePreview();
    });
    trigger.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const touchClick = event.detail > 0 && (inputMode === 'touch' || inputMode === 'pen' || !finePointer.matches || smallViewport.matches);
      if (touchClick && activeTrigger !== trigger) {
        event.preventDefault();
        openPreview(trigger);
      } else {
        closePreview();
      }
    });
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    inputMode = 'mouse';
    pointerPosition = { clientX: event.clientX, clientY: event.clientY };
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    pointerPosition = null;
    if (inputMode === 'mouse' && activeTrigger) closePreview();
  });
  document.addEventListener('pointerdown', event => {
    inputMode = event.pointerType;
    pointerPosition = event.pointerType === 'mouse'
      ? { clientX: event.clientX, clientY: event.clientY } : null;
    if (activeTrigger && !activeTrigger.contains(event.target)) closePreview();
  });
  document.addEventListener('keydown', event => {
    inputMode = 'keyboard';
    if (event.key === 'Escape' && activeTrigger) {
      event.preventDefault();
      closePreview(true);
    }
  }, { capture: true });
  window.addEventListener('scroll', () => {
    if (hoverFrame !== null) return;
    // Scrolling can move a new product under a stationary pointer without pointerenter.
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = null;
      if (inputMode === 'keyboard' && activeTrigger?.contains(document.activeElement)) {
        positionPreview(activeTrigger);
      } else if (inputMode === 'mouse' && finePointer.matches && !smallViewport.matches && pointerPosition) {
        const trigger = document.elementFromPoint(pointerPosition.clientX, pointerPosition.clientY)
          ?.closest('.home-page a[data-product-preview]');
        if (trigger) {
          clearTimeout(closeTimer);
          if (activeTrigger !== trigger) openPreview(trigger, pointerPosition);
        } else if (activeTrigger) closePreview();
      } else if (activeTrigger) closePreview();
    });
  }, { passive: true });
  window.addEventListener('resize', () => closePreview(), { passive: true });
  finePointer.addEventListener('change', () => closePreview());
}

const enquiry = document.querySelector('[data-enquiry]');
const draft = document.querySelector('[data-draft]');

if (enquiry && draft) {
  const product = enquiry.elements.namedItem('product');
  const draftHeading = draft.querySelector('h2');
  const emailLink = draft.querySelector('[data-open-email]');
  const copyButton = draft.querySelector('[data-copy-draft]');
  const message = draft.querySelector('[data-draft-message]');
  const status = draft.querySelector('[data-draft-status]');
  const requestedProduct = new URLSearchParams(location.search).get('product');

  if ([...product.options].some(({ value }) => value === requestedProduct)) product.value = requestedProduct;
  enquiry.hidden = false;

  enquiry.addEventListener('input', (event) => {
    event.target.setCustomValidity?.('');
    draft.hidden = true;
  });

  enquiry.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(enquiry);
    const text = (name) => String(data.get(name) ?? '').trim();
    for (const name of ['name', 'company', 'requirement']) {
      if (text(name)) continue;
      const field = enquiry.elements.namedItem(name);
      field.setCustomValidity('Enter a value for this field.');
      field.reportValidity();
      return;
    }

    const selectedProduct = product.value ? product.selectedOptions[0].textContent.trim() : 'To be confirmed';
    const subject = `Samcon project enquiry | ${selectedProduct}`;
    const reply = [
      'Hello Samcon,', '', 'I would like to discuss an electrical panel requirement.', '',
      `Name: ${text('name')}`, `Company: ${text('company')}`, `Work email: ${text('email')}`,
      ...(text('phone') ? [`Phone: ${text('phone')}`] : []),
      `Product: ${selectedProduct}`, '', 'Project requirements', text('requirement'),
    ].join('\r\n');

    message.value = reply;
    emailLink.href = `mailto:${enquiry.dataset.recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(reply)}`;
    status.textContent = '';
    draft.hidden = false;
    draftHeading.focus();
  });

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = 'Message copied.';
    } catch {
      message.closest('details').open = true;
      message.focus();
      message.select();
      status.textContent = 'Your message is selected. Use your copy shortcut to copy it.';
    }
  });
}
