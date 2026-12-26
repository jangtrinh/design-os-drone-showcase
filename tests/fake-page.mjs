// Just enough of a browser to run the page's own scripts under `node --test`.
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const site = new URL('../site/', import.meta.url);

export class FakeElement {
  constructor(tag = 'div') {
    this.tagName = tag;
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.rect = { top: 0, left: 0, width: 1440, height: 900 };
    this.html = '';
    const names = new Set();
    this.classList = {
      add: (n) => names.add(n),
      remove: (n) => names.delete(n),
      contains: (n) => names.has(n),
      toggle: (n, on = !names.has(n)) => (on ? names.add(n) : names.delete(n)),
    };
    this.names = names;
    const props = {};
    this.style = { setProperty: (k, v) => (props[k] = v), getPropertyValue: (k) => props[k] ?? '', removeProperty: (k) => delete props[k] };
  }
  set className(value) { value.split(/\s+/).filter(Boolean).forEach((n) => this.names.add(n)); }
  get className() { return [...this.names].join(' '); }
  set innerHTML(value) { this.html = value; this.children = []; }
  get innerHTML() { return this.html; }
  get offsetWidth() { return this.rect.width; }
  removeAttribute(k) { delete this.attributes[k]; }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return this.attributes[k] ?? null; }
  addEventListener() {}
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  removeChild(child) { this.children = this.children.filter((c) => c !== child); child.parentNode = null; }
  getContext() { return { drawImage() {} }; }
  getBoundingClientRect() {
    const { top, left, width, height } = this.rect;
    return { top, left, width, height, right: left + width, bottom: top + height };
  }
  /** Finds a descendant by `.class`; markup set through innerHTML yields a stand-in. */
  querySelector(selector) {
    const name = selector.slice(1);
    for (const child of this.children) {
      if (child.names.has(name)) return child;
      const deeper = child.querySelector(selector);
      if (deeper) return deeper;
    }
    if (!this.html.includes(name)) return null;
    const child = new FakeElement('span');
    child.className = name;
    return this.appendChild(child);
  }
}

/** A window running the real scroll engine and page.js, with a hand-cranked clock and scroll. */
export function openPage({ phone = false, reduced = false, slowImages = false } = {}) {
  const queries = {
    '(max-width: 860px)': { matches: phone, listeners: [] },
    '(prefers-reduced-motion: reduce)': { matches: reduced, listeners: [] },
  };
  const scenes = Object.fromEntries(['hero', 'anatomy', 'modes'].map((id) => [id, new FakeElement('section')]));
  const observers = [];
  let frames = [];
  const loading = [];
  const root = new FakeElement('html');

  const window = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: (fn) => frames.push(fn),
    cancelAnimationFrame: () => (frames = []),
    setTimeout: () => 0,
    clearTimeout() {},
    getComputedStyle: (el) => el.style,
    matchMedia: (query) => ({
      get matches() { return queries[query].matches; },
      addEventListener: (_type, fn) => queries[query].listeners.push(fn),
    }),
    Image: class {
      set src(value) { this.url = value; if (slowImages) loading.push(this); else this.onload?.(); }
      get src() { return this.url; }
    },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; observers.push(this); }
      observe() { this.callback([{ isIntersecting: true }]); }
      disconnect() {}
    },
    document: {
      documentElement: root,
      scrollingElement: root,
      createElement: (tag) => new FakeElement(tag),
      querySelector: (selector) => scenes[/data-scrub="(\w+)"/.exec(selector)?.[1]] ?? null,
    },
  };
  window.window = window;
  const context = createContext(window);
  const run = (file) => runInContext(readFileSync(new URL(file, site), 'utf8'), context, { filename: file });
  run('scrub-section.js');
  run('page.js');

  const tick = () => { const due = frames; frames = []; due.forEach((fn) => fn()); };
  return {
    scenes,
    window,
    tick,
    /** With slowImages: every image asked for so far arrives. */
    finishLoading() { loading.splice(0).forEach((img) => img.onload?.()); },
    poster: (id) => scenes[id].querySelector('.scrub__poster').src,
    /** Scrolls so that scene `id` is `progress` of the way through. */
    scrollTo(id, progress) {
      scenes[id].rect = { top: -progress * 1800, left: 0, width: 1440, height: 2700 };
      tick();
    },
    setQuery(query, matches) {
      queries[query].matches = matches;
      queries[query].listeners.forEach((fn) => fn());
    },
  };
}
