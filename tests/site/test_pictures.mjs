// All our pictures in one place: each is the one that the data names, says how far it was tried, and the page promises and sends nothing.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site');
const D = JSON.parse(readFileSync(join(ROOT, 'scripts/site/pictures/pictures.json'), 'utf8')), html = readFileSync(join(SITE, 'pictures.html'), 'utf8'), main = html.match(/<main[\s\S]*<\/main>/)[0];
const plain = main.replace(/<[^>]+>/g, ' ').replace(/&middot;|&ldquo;|&rdquo;|&rsquo;/g, ' ');

test('each picture can be copied, saved, seen whole, and says how far it was tried', () => {
  assert.ok(D.pictures.length >= 1);
  for (const x of D.pictures) {
    const card = main.match(new RegExp(`<li class="pp-card" id="${x.id}">[\\s\\S]*?</li>`))[0];
    assert.equal(createHash('sha256').update(readFileSync(join(SITE, x.file))).digest('hex'), x.sha256, x.id);
    assert.ok(card.includes(`data-src="${x.file}"`)); assert.ok(card.includes(`href="${x.file}" download`)); assert.ok(card.includes('/see-inside.html'));
    assert.ok(x.tried.length > 20 && card.includes('How far we tried it')); assert.equal(card.split(`data-value="${x.count}"`).length - 1, 2, 'both ways to take it are counted');
    assert.ok(statSync(join(SITE, `assets/pictures/${x.id}-top.webp`)).size < 120_000);
    if (x.switch) { assert.match(x.switch.page, /^https:\/\//); assert.match(x.switch.read, /^\d{4}-\d{2}-\d{2}$/); assert.ok(card.includes(x.switch.page)); }
  }
  assert.ok(statSync(join(SITE, 'assets/pictures/pictures-share.jpg')).size < 300_000);
});

test('"Just a chat" is not taken here: its pages begin with the real switch', () => {
  for (const f of ['claude', 'chatgpt']) assert.ok(main.includes(`href="/${f}.html"`));
  assert.doesNotMatch(main, /just-a-chat__/);
});

test('the page promises nothing that we do not know, and has nothing to send with', () => {
  assert.doesNotMatch(plain, /\b(safe|safer|secure|protected|guarantee[ds]?|compliant)\b/i);
  assert.match(main, /words, and not a lock/); assert.match(main, /Everybody can read that page/);
  assert.doesNotMatch(main, /<form|<input|<textarea|XMLHttpRequest|sendBeacon|contact\.html|mailto:/);
  const own = readFileSync(join(ROOT, 'scripts/site/pictures/copy.js'), 'utf8'); assert.ok(html.includes(own));
  assert.equal(own.split('fetch(').length - 1, 1); assert.match(own, /fetch\(pic\.getAttribute\('data-src'\)\)/, 'the only call is for the picture'); assert.doesNotMatch(own, /XMLHttpRequest|sendBeacon|WebSocket|https?:/);
});
