// Breaks a copy of the repository one way at a time: the self-check has to notice each one.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('..', import.meta.url));
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function check(breakIt = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), 'showcase-'));
  made.push(dir);
  cpSync(repo, dir, { recursive: true, filter: (path) => basename(path) !== '.git' });
  breakIt(dir);
  const { status, stderr } = spawnSync('python3', ['-B', join(dir, 'scripts/self_check.py')], { encoding: 'utf8' });
  return { status, stderr };
}
const drop = (file) => (dir) => rmSync(join(dir, file));
const swap = (file, from, to) => (dir) => {
  const text = readFileSync(join(dir, file), 'utf8');
  assert.ok(text.includes(from), `${file} no longer contains ${from}`);
  writeFileSync(join(dir, file), text.replace(from, to));
};
const SKILL = 'skills/design-os-drone-showcase/SKILL.md';

test('the repository passes as it is', () => {
  assert.deepEqual(check(), { status: 0, stderr: '' });
});

const breakages = {
  'the page is missing': [drop('site/index.html'), 'site/index.html'],
  'a page script is missing': [drop('site/motion.js'), 'motion.js'],
  'a frame in the middle of a scene is missing': [drop('site/assets/hero/0050.webp'), 'assets/hero/'],
  'a preview frame is missing': [drop('site/assets/fly-lq/0096.webp'), 'assets/fly-lq/'],
  'a font is missing': [drop('site/fonts/be-vietnam-pro-latin-400-normal.woff2'), 'latin-400'],
  'a menu link points nowhere': [swap('site/index.html', 'href="#specs"', 'href="#spec"'), '#spec'],
  'the page states a wrong frame count': [swap('site/index.html', '343 frames', '400 frames'), '400 frames'],
  'the page states a wrong engine size': [(dir) => appendFileSync(join(dir, 'site/scrub-section.js'), '\n// more\n'), '298'],
  'the plugin manifest is missing': [drop('.claude-plugin/plugin.json'), '.claude-plugin/plugin.json'],
  'manifests disagree on the version': [swap('.codex-plugin/plugin.json', '"version": "1.0.0"', '"version": "1.1.0"'), 'version'],
  'a manifest is not an object': [(dir) => writeFileSync(join(dir, '.codex-plugin/plugin.json'), '[]'), '.codex-plugin/plugin.json'],
  'the skill has no description': [(dir) => writeFileSync(join(dir, SKILL), '---\nname: design-os-drone-showcase\n---\n'), 'description'],
  'the README links to a missing file': [drop('docs/cookbook.md'), 'docs/cookbook.md'],
  'the README links to a section of a missing file': [(dir) => appendFileSync(join(dir, 'README.md'), '\n[gone](docs/gone.md#part)\n'), 'docs/gone.md'],
  'the two doctor commands differ': [(dir) => appendFileSync(join(dir, 'prompts/doctor.md'), 'x'), 'doctor'],
};
for (const [name, [breakIt, clue]] of Object.entries(breakages)) {
  test(`goes red when ${name}`, () => {
    const { status, stderr } = check(breakIt);
    assert.equal(status, 1);
    assert.ok(stderr.includes(clue), `expected "${clue}" in:\n${stderr}`);
  });
}
