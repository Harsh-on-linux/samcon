import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/static/header-state.js', import.meta.url), 'utf8');

class Target {
  listeners = new Map();
  attributes = new Map();
  children = [];
  inert = false;
  addEventListener(name, listener, options) {
    const listeners = this.listeners.get(name) ?? [];
    listeners.push({ listener, options });
    this.listeners.set(name, listeners);
  }
  dispatch(name) { for (const { listener } of this.listeners.get(name) ?? []) listener(); }
  setAttribute(name, value) { this.attributes.set(name, value); }
  removeAttribute(name) { this.attributes.delete(name); }
  hasAttribute(name) { return this.attributes.has(name); }
  toggleAttribute(name, force) {
    if (force) this.attributes.set(name, '');
    else this.attributes.delete(name);
  }
  contains(element) { return element === this || this.children.includes(element); }
}

function createBrowser({ primary = true, reveal = false, observers = true } = {}) {
  let nextFrame = 0;
  const frames = new Map();
  const window = new Target();
  window.innerHeight = 900;
  window.scrollY = 0;
  const document = new Target();
  const body = new Target();
  const classes = new Set(reveal ? ['has-footer-reveal'] : []);
  body.classList = { contains: name => classes.has(name) };
  document.body = body;
  let resolveFonts;
  document.fonts = { ready: new Promise(resolve => { resolveFonts = resolve; }) };
  const header = new Target();
  if (primary) header.setAttribute('data-cta-scroll', '');
  const trigger = new Target();
  const footer = new Target();
  const content = new Target();
  const desktop = new Target();
  const mobile = new Target();
  const mobileLink = new Target();
  mobile.children.push(mobileLink);
  const logo = new Target();
  let focusOptions;
  logo.focus = options => { document.activeElement = logo; focusOptions = options; };
  header.querySelector = selector => selector === '.wordmark' ? logo : null;
  header.querySelectorAll = () => [desktop, mobile];
  const geometry = { headerBottom: 72, primaryBottom: 600, contentBottom: 4000, footerTop: 4000, footerBottom: 4900 };
  header.getBoundingClientRect = () => ({ bottom: geometry.headerBottom });
  trigger.getBoundingClientRect = () => ({ bottom: geometry.primaryBottom });
  footer.getBoundingClientRect = () => ({ top: geometry.footerTop, bottom: geometry.footerBottom });
  content.getBoundingClientRect = () => ({ bottom: geometry.contentBottom });
  document.querySelector = selector => ({
    '[data-header]': header,
    '[data-primary-enquiry]': primary ? trigger : null,
    '.site-footer': footer,
    '[data-site-content]': content,
  })[selector] ?? null;
  const observerCallbacks = [];
  const observed = [];
  class ResizeObserver {
    constructor(callback) { observerCallbacks.push(callback); }
    observe(element) { observed.push(element); }
  }
  class MutationObserver {
    constructor(callback) { observerCallbacks.push(callback); }
    observe() {}
  }
  if (observers) { window.ResizeObserver = ResizeObserver; window.MutationObserver = MutationObserver; }
  const context = {
    document, window,
    requestAnimationFrame(callback) { const id = ++nextFrame; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    ...(observers ? { ResizeObserver, MutationObserver } : {}),
  };
  vm.runInNewContext(source, context);
  return {
    window, document, header, desktop, mobile, mobileLink, logo, trigger, footer, content,
    geometry, classes, observed, observerCallbacks,
    frames, resolveFonts,
    visible: () => header.hasAttribute('data-cta-visible'),
    flush() { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback()); },
    focusOptions: () => focusOptions,
  };
}

test('home and product CTAs wait until the primary action passes the header, and restore going up', () => {
  const browser = createBrowser();
  assert.equal(browser.header.hasAttribute('data-cta-ready'), true);
  assert.equal(browser.visible(), false);
  assert.equal(browser.desktop.inert, true);
  assert.equal(browser.mobile.inert, true);
  assert.equal(browser.desktop.attributes.get('aria-hidden'), 'true');
  browser.geometry.primaryBottom = 73;
  browser.window.scrollY = 400;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), false);
  browser.geometry.primaryBottom = 72;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), true);
  assert.equal(browser.desktop.inert, false);
  assert.equal(browser.mobile.inert, false);
  assert.equal(browser.desktop.hasAttribute('aria-hidden'), false);
  assert.equal(browser.header.hasAttribute('data-header-scrolled'), true);
  browser.geometry.primaryBottom = 300;
  browser.window.scrollY = 0;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), false);
  assert.equal(browser.header.hasAttribute('data-header-scrolled'), false);
});

test('the reveal footer is hidden behind its cover until the cover actually enters the viewport', () => {
  const browser = createBrowser({ reveal: true });
  browser.geometry.primaryBottom = -100;
  browser.geometry.footerTop = 0;
  browser.geometry.footerBottom = 900;
  browser.geometry.contentBottom = 901;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), true);
  browser.geometry.contentBottom = 899;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), false);
  browser.geometry.contentBottom = 1000;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), true);
});

test('ordinary pages retain their CTA until the natural-flow footer enters, including reverse scroll', () => {
  const browser = createBrowser({ primary: false });
  assert.equal(browser.visible(), true);
  browser.geometry.footerTop = 899;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), false);
  browser.geometry.footerTop = 901;
  browser.window.dispatch('scroll'); browser.flush();
  assert.equal(browser.visible(), true);
});

test('resize, font loading, restoration and reveal mode changes re-evaluate current geometry', async () => {
  const browser = createBrowser();
  browser.geometry.primaryBottom = 60;
  browser.window.dispatch('resize'); browser.flush();
  assert.equal(browser.visible(), true);
  browser.geometry.primaryBottom = 100;
  browser.resolveFonts(); await Promise.resolve(); browser.flush();
  assert.equal(browser.visible(), false);
  browser.geometry.primaryBottom = -1;
  browser.window.dispatch('pageshow'); browser.flush();
  assert.equal(browser.visible(), true);
  browser.classes.add('has-footer-reveal');
  browser.geometry.contentBottom = 800;
  browser.observerCallbacks.forEach(callback => callback()); browser.flush();
  assert.equal(browser.visible(), false);
  assert.equal(browser.observed.length, 4);
});

test('events coalesce into one frame without a continuous animation loop, and work without observers', () => {
  const browser = createBrowser({ observers: false });
  browser.window.dispatch('scroll');
  browser.window.dispatch('scroll');
  browser.window.dispatch('resize');
  assert.equal(browser.frames.size, 1);
  browser.flush();
  assert.equal(browser.frames.size, 0);
  assert.equal(browser.window.listeners.get('scroll')[0].options.passive, true);
  browser.window.dispatch('hashchange');
  assert.equal(browser.frames.size, 1);
  browser.window.dispatch('pagehide');
  assert.equal(browser.frames.size, 0);
});

test('a focused desktop or menu CTA hands focus to the logo without moving the viewport when hidden', () => {
  for (const control of ['desktop', 'mobileLink']) {
    const browser = createBrowser();
    browser.geometry.primaryBottom = -1;
    browser.window.dispatch('scroll'); browser.flush();
    browser.document.activeElement = browser[control];
    browser.geometry.footerTop = 850;
    browser.window.dispatch('scroll'); browser.flush();
    assert.equal(browser.document.activeElement, browser.logo);
    assert.equal(browser.focusOptions().preventScroll, true);
    assert.equal(browser.desktop.hasAttribute('inert'), true);
    assert.equal(browser.mobile.hasAttribute('inert'), true);
  }
});
