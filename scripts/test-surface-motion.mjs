import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/static/surface-motion.js', import.meta.url), 'utf8');

class Target {
  listeners = new Map();
  attributes = new Map();
  hidden = false;
  textContent = '';
  addEventListener(name, listener, options) {
    const listeners = this.listeners.get(name) ?? [];
    listeners.push({ listener, options });
    this.listeners.set(name, listeners);
  }
  dispatch(name) { for (const { listener } of this.listeners.get(name) ?? []) listener(); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); }
  hasAttribute(name) { return this.attributes.has(name); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  toggleAttribute(name, force) {
    if (force ?? !this.attributes.has(name)) this.attributes.set(name, '');
    else this.attributes.delete(name);
  }
}

function createBrowser({ observer = true, reduced = false, control = true } = {}) {
  const window = new Target();
  window.innerWidth = 1360;
  window.innerHeight = 900;
  const document = new Target();
  document.hidden = false;
  const toggle = new Target();
  toggle.hidden = true;
  const preference = new Target();
  preference.matches = reduced;
  const hero = new Target();
  const products = new Target();
  const geometry = new Map([
    [hero, { top: 0, bottom: 760, left: 0, right: 1360 }],
    [products, { top: 1800, bottom: 2350, left: 0, right: 1360 }],
  ]);
  const surfaces = [hero, products];
  for (const element of surfaces) element.getBoundingClientRect = () => ({ ...geometry.get(element) });
  document.querySelectorAll = selector => selector === '[data-motion-surface]' ? surfaces : [];
  document.querySelector = selector => selector === '[data-surface-motion-toggle]' && control ? toggle : null;
  let resolveFonts;
  document.fonts = { ready: new Promise(resolve => { resolveFonts = resolve; }) };
  let id = 0;
  const frames = new Map();
  const intersections = [];
  const observed = [];
  const resizeCallbacks = [];
  class ResizeObserver {
    constructor(callback) { resizeCallbacks.push(callback); }
    observe() {}
  }
  class IntersectionObserver {
    constructor(callback) { intersections.push(callback); }
    observe(element) { observed.push(element); }
    disconnect() {}
  }
  const context = {
    document, window,
    matchMedia: () => preference,
    requestAnimationFrame(callback) { const next = ++id; frames.set(next, callback); return next; },
    cancelAnimationFrame(frame) { frames.delete(frame); },
    ResizeObserver,
    ...(observer ? { IntersectionObserver } : {}),
  };
  window.ResizeObserver = ResizeObserver;
  if (observer) window.IntersectionObserver = IntersectionObserver;
  vm.runInNewContext(source, context);
  const flush = () => {
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback();
  };
  flush();
  return {
    window, document, toggle, preference, hero, products, geometry, surfaces,
    frames, observed, flush, resolveFonts,
    resizeSurfaces() { resizeCallbacks.forEach(callback => callback()); },
    active: element => element.hasAttribute('data-motion-active'),
    intersect(element, visible, ratio = visible ? 1 : 0) {
      const entry = { target: element, isIntersecting: visible, intersectionRatio: ratio, boundingClientRect: element.getBoundingClientRect() };
      for (const callback of intersections) callback([entry]);
      flush();
    },
  };
}

test('starts only visible surfaces and follows observed viewport entry and exit', () => {
  const browser = createBrowser();
  assert.equal(browser.active(browser.hero), true);
  assert.equal(browser.active(browser.products), false);
  assert.equal(browser.observed.length, 2);
  assert.ok(browser.observed.includes(browser.hero));
  assert.ok(browser.observed.includes(browser.products));
  browser.intersect(browser.hero, false);
  browser.intersect(browser.products, true);
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), true);
  browser.intersect(browser.products, false);
  assert.equal(browser.active(browser.products), false);
  assert.equal(browser.frames.size, 0);
});

test('autoplays without a visible pause control while retaining preference and visibility pauses', () => {
  const browser = createBrowser({ control: false });
  assert.equal(browser.active(browser.hero), true);
  assert.equal(browser.active(browser.products), false);
  assert.equal(browser.toggle.listeners.size, 0);
  browser.preference.matches = true;
  browser.preference.dispatch('change'); browser.flush();
  assert.equal(browser.active(browser.hero), false);
  browser.preference.matches = false;
  browser.preference.dispatch('change'); browser.flush();
  assert.equal(browser.active(browser.hero), true);
  browser.document.hidden = true;
  browser.document.dispatch('visibilitychange'); browser.flush();
  assert.equal(browser.active(browser.hero), false);
});

test('an intersecting zero-ratio edge entry does not leave a surface stuck on pause', () => {
  const browser = createBrowser({ control: false });
  browser.intersect(browser.products, true, 0);
  assert.equal(browser.active(browser.products), true);
  browser.intersect(browser.products, false, 0);
  assert.equal(browser.active(browser.products), false);
});

test('font, load and surface-size changes refresh startup geometry without an animation loop', async () => {
  const browser = createBrowser({ control: false });
  browser.geometry.set(browser.hero, { top: -800, bottom: -40, left: 0, right: 1360 });
  browser.geometry.set(browser.products, { top: 150, bottom: 700, left: 0, right: 1360 });
  browser.resolveFonts();
  await Promise.resolve();
  assert.equal(browser.frames.size, 1);
  browser.window.dispatch('load');
  browser.resizeSurfaces();
  assert.equal(browser.frames.size, 1);
  browser.flush();
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), true);
  assert.equal(browser.frames.size, 0);
  browser.geometry.set(browser.products, { top: 1000, bottom: 1600, left: 0, right: 1360 });
  browser.resizeSurfaces(); browser.flush();
  assert.equal(browser.active(browser.products), false);
  assert.equal(browser.frames.size, 0);
});

test('pauses in a hidden tab and restores only the surfaces still in view', () => {
  const browser = createBrowser();
  browser.geometry.set(browser.hero, { top: -800, bottom: -40, left: 0, right: 1360 });
  browser.geometry.set(browser.products, { top: 150, bottom: 700, left: 0, right: 1360 });
  browser.intersect(browser.hero, false);
  browser.intersect(browser.products, true);
  browser.document.hidden = true;
  browser.document.dispatch('visibilitychange'); browser.flush();
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), false);
  browser.document.hidden = false;
  browser.document.dispatch('visibilitychange'); browser.flush();
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), true);
});

test('respects reduced motion dynamically and preserves an explicit user pause', () => {
  const browser = createBrowser({ reduced: true });
  assert.equal(browser.toggle.hidden, true);
  assert.equal(browser.active(browser.hero), false);
  browser.preference.matches = false;
  browser.preference.dispatch('change'); browser.flush();
  assert.equal(browser.toggle.hidden, false);
  assert.equal(browser.active(browser.hero), true);
  browser.toggle.dispatch('click'); browser.flush();
  browser.preference.matches = true;
  browser.preference.dispatch('change'); browser.flush();
  assert.equal(browser.toggle.hidden, true);
  browser.preference.matches = false;
  browser.preference.dispatch('change'); browser.flush();
  assert.equal(browser.toggle.hidden, false);
  assert.equal(browser.toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(browser.toggle.textContent, 'Resume background');
  assert.equal(browser.active(browser.hero), false);
});

test('one pause control affects both surfaces and resumes their current visibility state', () => {
  const browser = createBrowser();
  browser.intersect(browser.products, true);
  assert.equal(browser.active(browser.hero), true);
  assert.equal(browser.active(browser.products), true);
  browser.toggle.dispatch('click'); browser.flush();
  assert.equal(browser.toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(browser.toggle.textContent, 'Resume background');
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), false);
  browser.intersect(browser.products, false);
  browser.toggle.dispatch('click'); browser.flush();
  assert.equal(browser.toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(browser.toggle.textContent, 'Pause background');
  assert.equal(browser.active(browser.hero), true);
  assert.equal(browser.active(browser.products), false);
});

test('the fallback coalesces scroll and resize work without a perpetual frame loop', () => {
  const browser = createBrowser({ observer: false });
  browser.geometry.set(browser.hero, { top: -800, bottom: -40, left: 0, right: 1360 });
  browser.geometry.set(browser.products, { top: 100, bottom: 650, left: 0, right: 1360 });
  for (let i = 0; i < 20; i++) browser.window.dispatch('scroll');
  assert.equal(browser.frames.size, 1);
  browser.flush();
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), true);
  assert.equal(browser.frames.size, 0);
  browser.window.innerHeight = 50;
  browser.window.dispatch('resize'); browser.flush();
  assert.equal(browser.active(browser.products), false);
  assert.equal(browser.frames.size, 0);
  browser.flush();
  assert.equal(browser.frames.size, 0);
});

test('page restoration refreshes geometry rather than retaining old intersection state', () => {
  const browser = createBrowser();
  browser.geometry.set(browser.hero, { top: -800, bottom: -40, left: 0, right: 1360 });
  browser.geometry.set(browser.products, { top: 150, bottom: 700, left: 0, right: 1360 });
  browser.window.dispatch('pageshow'); browser.flush();
  assert.equal(browser.active(browser.hero), false);
  assert.equal(browser.active(browser.products), true);
  assert.equal(browser.frames.size, 0);
});
