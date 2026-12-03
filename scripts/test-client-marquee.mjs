import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/static/client-marquee.js', import.meta.url), 'utf8');

class Target {
  listeners = new Map();
  attributes = new Map();
  hidden = false;
  addEventListener(name, listener) {
    const list = this.listeners.get(name) ?? [];
    list.push(listener);
    this.listeners.set(name, list);
  }
  dispatch(name, event = {}) {
    for (const listener of this.listeners.get(name) ?? []) listener(event);
  }
  setAttribute(name, value) { this.attributes.set(name, value); }
  getAttribute(name) { return this.attributes.get(name); }
}

async function createBrowser({ resizeObserver = true } = {}) {
  let now = 0;
  let id = 0;
  let animatedWidth = 1000;
  const frames = new Map();
  const region = new Target();
  const toggle = new Target();
  const preference = new Target();
  const document = new Target();
  const window = new Target();
  const original = new Target();
  const duplicate = new Target();
  const classes = new Set();
  const track = { style: { removeProperty(name) { delete this[name]; } } };
  region.classList = {
    toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); },
    contains(name) { return classes.has(name); },
  };
  region.querySelector = selector => ({
    '[data-marquee-track]': track,
    '[data-marquee-toggle]': toggle,
  })[selector];
  region.querySelectorAll = () => [original, duplicate];
  region.contains = element => [region, original, toggle].includes(element);
  original.getBoundingClientRect = () => ({ width: classes.has('marquee-ready') ? animatedWidth : 360 });
  document.querySelectorAll = () => [region];
  document.hidden = false;
  document.activeElement = null;
  document.fonts = { ready: Promise.resolve() };
  window.scrollY = 0;
  preference.matches = false;
  let onIntersection;
  let onResize;
  class IntersectionObserver {
    constructor(callback) { onIntersection = callback; }
    observe() {}
  }
  class ResizeObserver {
    constructor(callback) { onResize = callback; }
    observe() {}
  }
  window.IntersectionObserver = IntersectionObserver;
  if (resizeObserver) window.ResizeObserver = ResizeObserver;
  vm.runInNewContext(source, {
    window, document, IntersectionObserver, ResizeObserver,
    matchMedia: () => preference,
    performance: { now: () => now },
    requestAnimationFrame(callback) { frames.set(++id, callback); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    queueMicrotask,
  });
  await Promise.resolve();
  onIntersection([{ isIntersecting: true }]);

  const phase = () => {
    const match = track.style.transform?.match(/translate3d\((-?[\d.]+)px/);
    return match ? -Number(match[1]) : 0;
  };
  function step(milliseconds = 16) {
    now += milliseconds;
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(now);
    assert.ok(phase() >= 0 && phase() < animatedWidth, 'position remains within a repeat');
  }
  function move(milliseconds, { scrolling = false, frameTime = 16 } = {}) {
    let distance = 0;
    for (let elapsed = 0; elapsed < milliseconds;) {
      const duration = Math.min(frameTime, milliseconds - elapsed);
      const before = phase();
      if (scrolling) {
        window.scrollY += 150;
        window.dispatch('scroll');
      }
      step(duration);
      const delta = phase() - before;
      distance += delta < 0 ? delta + animatedWidth : delta;
      elapsed += duration;
    }
    return distance;
  }
  return {
    region, toggle, duplicate, preference, track, document, window, phase, move,
    pending: () => frames.size,
    intersect(value) { onIntersection([{ isIntersecting: value }]); },
    resize(width) { animatedWidth = width; if (onResize) onResize(); else window.dispatch('resize'); },
  };
}

test('moves slowly, accelerates with scroll, then returns to its quiet pace', async () => {
  const browser = await createBrowser();
  const baseline = browser.move(1000);
  assert.ok(baseline > 20 && baseline < 24, `slow baseline: ${baseline}`);
  const boosted = browser.move(1000, { scrolling: true });
  assert.ok(boosted > baseline * 2, 'scrolling noticeably accelerates the line');
  assert.ok(boosted < 101, 'acceleration stays bounded');
  browser.move(4000);
  const settled = browser.move(1000);
  assert.ok(Math.abs(settled - baseline) < 1, 'returns to baseline after scrolling stops');
});

test('persistent pause/resume exposes the correct control state', async () => {
  const browser = await createBrowser();
  browser.move(1000);
  browser.toggle.dispatch('click');
  assert.equal(browser.toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(browser.toggle.textContent, 'Resume motion');
  assert.equal(browser.pending(), 0);
  assert.equal(browser.move(1000), 0);
  browser.toggle.dispatch('click');
  assert.equal(browser.toggle.getAttribute('aria-pressed'), 'false');
  assert.ok(browser.move(1000) > 20);
});

test('reduced motion stays static and restores the measured animated layout without ResizeObserver', async () => {
  const browser = await createBrowser({ resizeObserver: false });
  browser.preference.matches = true;
  browser.preference.dispatch('change');
  assert.ok(browser.region.classList.contains('is-static'));
  assert.equal(browser.region.classList.contains('marquee-ready'), false);
  assert.equal(browser.track.style.transform, undefined);
  assert.equal(browser.toggle.hidden, true);
  assert.equal(browser.pending(), 0);
  browser.move(2000);
  browser.preference.matches = false;
  browser.preference.dispatch('change');
  assert.equal(browser.toggle.hidden, false);
  assert.ok(browser.region.classList.contains('marquee-ready'));
  // More than a static-layout width of travel must not cause an early wrap.
  browser.move(18000);
  assert.ok(browser.phase() > 380 && browser.phase() < 410);
});

test('offscreen, hidden, hover and keyboard pauses stop frame work', async () => {
  const browser = await createBrowser();
  for (const [pause, resume] of [
    [() => browser.intersect(false), () => browser.intersect(true)],
    [() => { browser.document.hidden = true; browser.document.dispatch('visibilitychange'); },
      () => { browser.document.hidden = false; browser.document.dispatch('visibilitychange'); }],
    [() => browser.region.dispatch('pointerenter', { pointerType: 'mouse' }),
      () => browser.region.dispatch('pointerleave')],
  ]) {
    pause();
    assert.equal(browser.pending(), 0);
    assert.equal(browser.move(500), 0);
    resume();
    assert.ok(browser.move(500) > 0);
  }
  browser.document.activeElement = browser.region;
  browser.region.dispatch('focusin');
  assert.equal(browser.pending(), 0);
  browser.document.activeElement = null;
  browser.region.dispatch('focusout');
  await Promise.resolve();
  assert.ok(browser.move(500) > 0);
});

test('wraps seamlessly, preserves progress through resize and excludes duplicates', async () => {
  const browser = await createBrowser();
  assert.equal(browser.duplicate.getAttribute('aria-hidden'), 'true');
  assert.equal(browser.duplicate.inert, true);
  browser.move(1000);
  const before = browser.phase();
  browser.resize(100);
  assert.ok(Math.abs(browser.phase() - before / 10) < .02, 'resize preserves progress');
  const total = browser.move(12000);
  assert.ok(total > 260 && total < 268, 'crosses multiple repeat boundaries without losing distance');
  assert.ok(browser.phase() < 100);
});

test('travel is consistent at different animation frame rates', async () => {
  const fast = await createBrowser();
  const slow = await createBrowser();
  const fastDistance = fast.move(2000, { frameTime: 8 });
  const slowDistance = slow.move(2000, { frameTime: 32 });
  assert.ok(Math.abs(fastDistance - slowDistance) < 1);
});
