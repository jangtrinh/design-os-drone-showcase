import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openPage } from './fake-page.mjs';

const PHONE = '(max-width: 860px)';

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
