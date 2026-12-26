import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openPage } from './fake-page.mjs';

const PHONE = '(max-width: 860px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

test('turning a phone back and forth does not pile up per-frame work', () => {
  const page = openPage();
  page.tick();
  const atStart = page.window.__scrubTicker.subs.size;
  for (const phone of [true, false, true, false]) {
    page.setQuery(PHONE, phone);
    page.tick();
  }
  assert.equal(page.window.__scrubTicker.subs.size, atStart);
});

test('reduced motion shows the still that belongs to each step of a scene', () => {
  const page = openPage({ reduced: true });
  const stills = (id, steps) => steps.map((p) => (page.scrollTo(id, p), page.poster(id)));
  assert.deepEqual(stills('hero', [0, 0.75]), ['assets/hero/0001.webp', 'assets/hero/0096.webp']);
  assert.deepEqual(stills('anatomy', [0, 0.5, 1]), ['assets/explode/0001.webp', 'assets/explode/0113.webp', 'assets/explode/0151.webp']);
  assert.deepEqual(stills('modes', [0, 0.5, 1]), ['assets/fly/0001.webp', 'assets/fly/0048.webp', 'assets/fly/0096.webp']);
});

test('reduced motion never shows the part callouts over the closed drone', () => {
  const page = openPage({ reduced: true });
  const live = () => page.scenes.anatomy.querySelector('.anno').classList.contains('is-live');
  page.scrollTo('anatomy', 0.5);
  assert.equal(live(), false);
  page.scrollTo('anatomy', 0.95);
  page.tick();
  assert.equal(live(), true);
  assert.equal(page.poster('anatomy'), 'assets/explode/0151.webp');
});

test('a phone with reduced motion gets one still per scene, the exploded one with its callouts', () => {
  const page = openPage({ phone: true, reduced: true });
  page.scrollTo('anatomy', 0);
  page.tick();
  assert.equal(page.poster('anatomy'), 'assets/explode-lq/0151.webp');
  assert.equal(page.scenes.anatomy.querySelector('.anno').classList.contains('is-live'), true);
  page.scrollTo('hero', 1);
  assert.equal(page.poster('hero'), 'assets/hero-lq/0001.webp');
});

test('the scroll film is left alone when motion is allowed', () => {
  const page = openPage();
  page.scrollTo('anatomy', 1);
  assert.equal(page.poster('anatomy'), 'assets/explode-lq/0001.webp');
});

test('switching reduced motion on while the page is open takes effect', () => {
  const page = openPage();
  page.tick();
  page.setQuery(REDUCED, true);
  page.scrollTo('anatomy', 1);
  assert.equal(page.poster('anatomy'), 'assets/explode/0151.webp');
});

test('callouts wait for the still they were placed on', () => {
  for (const phone of [false, true]) {
    const page = openPage({ phone, reduced: true, slowImages: true });
    const live = () => page.scenes.anatomy.querySelector('.anno').classList.contains('is-live');
    page.scrollTo('anatomy', 1);
    page.tick();
    assert.equal(live(), false, 'the closed drone is still showing');
    page.finishLoading();
    page.tick();
    assert.equal(live(), true);
  }
});

test('rebuilding the scenes forgets what the old ones had drawn', () => {
  const page = openPage();
  page.scrollTo('anatomy', 1);
  const scene = page.scenes.anatomy;
  scene.classList.add('is-painted'); // the engine sets this after its first drawn frame, and it hides the still
  page.window.IntersectionObserver.prototype.observe = () => {}; // off screen from here on
  page.setQuery(REDUCED, true);
  assert.equal(scene.classList.contains('is-painted'), false);
  assert.notEqual(scene.getAttribute('data-armed'), 'true');
});
