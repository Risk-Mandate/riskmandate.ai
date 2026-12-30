// The starter page and the starter picture say the same, and the page stays beside the site for now.
import { test }          from 'node:test';
import assert            from 'node:assert/strict';
import { execFileSync }  from 'node:child_process';
import { readFileSync }  from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const PAGE = 'what-can-your-agent-do.html';
const page = readFileSync(join(ROOT, 'site', PAGE), 'utf8');

test('the keys, the talk and the SHA-256 on the starter page are the ones of its picture', () => {
  execFileSync('node', [join(ROOT, 'scripts/site/build-starter.mjs'), '--check'], { stdio: 'pipe' });
});

test('no answer can leave the starter page', () => {
  // The page says that nothing you press is sent. Its own component has no way to send or to keep.
  const own = page.match(/\/\/ components\/starter\.js[\s\S]*?(?='use strict';)/)[0];
  assert.doesNotMatch(own, /fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|innerHTML/);
  assert.doesNotMatch(page.slice(page.indexOf('<main'), page.indexOf('</main>')), /<form\b|<iframe\b/);
});

test('the starter page is on the site, and not in the menu or on the home page yet', () => {
  // The lead's decision of 30 December 2026. When it changes, change this test with it.
  const entry = JSON.parse(readFileSync(join(ROOT, 'site/pages.json'), 'utf8')).pages.find((p) => p.file === PAGE);
  assert.ok(entry?.unlisted && !entry.private, 'the starter page is not public and unlisted');
  assert.ok(!readFileSync(join(ROOT, 'site/index.html'), 'utf8').includes(PAGE), 'the home page names the starter page');
});
