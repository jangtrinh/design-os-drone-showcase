// Runs motion.js against a recording gsap and an IntersectionObserver that, like
// the real one, only reports when a threshold is crossed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

function openList({ listHeight, viewHeight }) {
  const list = { querySelectorAll: () => ['row'] };
  let state = 'waiting';
  let from = null;
  let observer = null;
  let cleanUp = null;
  let watching = true;
  const timeline = {
    from: (_rows, vars) => (from = vars),
    play: () => (state = 'shown'),
    reverse: () => (state = state === 'waiting' ? 'waiting' : 'hidden'),
  };
  const context = {
    document: { documentElement: {}, querySelectorAll: (s) => (s === '.row-list' ? [list] : []) },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    gsap: {
      matchMedia: () => ({ add: (query, fn) => query.includes('no-preference') && (cleanUp = fn()) }),
      timeline: () => timeline,
      set() {},
    },
    IntersectionObserver: class {
      constructor(callback, options) {
        this.callback = callback;
        this.thresholds = [].concat(options.threshold);
        observer = this;
      }
      observe() {}
      disconnect() { watching = false; }
    },
  };
  context.window = context;
  context.innerHeight = viewHeight;
  runInNewContext(readFileSync(new URL('../site/motion.js', import.meta.url), 'utf8'), context);

  const rootHeight = viewHeight * 0.9; // rootMargin: -10% at the bottom
  let crossed = 0;
  return {
    from: () => from,
    turnMotionOff() { cleanUp?.(); return watching; },
    /** Moves the list so its top edge is at `top` px from the top of the screen. */
    moveTo(top) {
      const height = Math.max(0, Math.min(top + listHeight, rootHeight) - Math.max(top, 0));
      const now = observer.thresholds.filter((t) => height > 0 && height / listHeight >= t).length;
      if (now !== crossed) {
        observer.callback([{
          target: list,
          isIntersecting: now > 0,
          intersectionRatio: height / listHeight,
          intersectionRect: { height },
          boundingClientRect: { top, height: listHeight },
          rootBounds: { top: 0, height: rootHeight },
        }]);
      }
      crossed = now;
      return state;
    },
    /** Scrolls from `start` to `end` in 1 px steps, the way a reader does. */
    scroll(start, end) {
      const step = Math.sign(end - start);
      for (let top = start; top !== end + step; top += step) this.moveTo(top);
      return state;
    },
  };
}

test('rows stay on screen until the reader has scrolled past them', () => {
  const list = openList({ listHeight: 1151, viewHeight: 700 });
  assert.equal(list.scroll(700, -1000), 'shown'); // 151 px of the last row still on screen
  assert.equal(list.scroll(-1000, -1300), 'shown');
});

test('rows show up on a screen too small for a quarter of the list', () => {
  const list = openList({ listHeight: 1537, viewHeight: 256 });
  assert.equal(list.scroll(256, 0), 'shown');
});

test('on a laptop rows still wait for a quarter of the list, and leave again on the way back up', () => {
  const list = openList({ listHeight: 727, viewHeight: 900 });
  assert.equal(list.scroll(900, 640), 'waiting'); // 170 px in, a quarter is 182 px
  assert.equal(list.scroll(640, 620), 'shown');
  assert.equal(list.scroll(620, 630), 'hidden'); // 180 px in, just under a quarter again
});

test('waiting rows are transparent, not removed from search and screen readers', () => {
  const from = openList({ listHeight: 727, viewHeight: 900 }).from();
  assert.equal(from.opacity, 0);
  assert.equal('autoAlpha' in from, false);
});

test('turning motion off stops watching the page', () => {
  assert.equal(openList({ listHeight: 727, viewHeight: 900 }).turnMotionOff(), false);
});
