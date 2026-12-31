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

test('the starter page is on the site and on the home page, and not in the menu', () => {
  // The lead's decision of 30 December 2026, and of 31 December 2026 for the home page: drawing A, with the third card.
  const entry = JSON.parse(readFileSync(join(ROOT, 'site/pages.json'), 'utf8')).pages.find((p) => p.file === PAGE);
  assert.ok(entry?.unlisted && !entry.private, 'the starter page is not public and unlisted');
  const home = readFileSync(join(ROOT, 'site/index.html'), 'utf8'); for (const f of ['claude.html', 'chatgpt.html', PAGE]) assert.ok(home.slice(0, home.indexOf('id="teams"')).includes(`href="/${f}"`), `the top of the home page does not lead to ${f}`);
});
