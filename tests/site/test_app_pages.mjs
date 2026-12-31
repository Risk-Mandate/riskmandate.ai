// The page of each app: the picture is the one that the data names, a fact has the words of its maker, and nothing is promised that we do not know.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site'), APPS = join(ROOT, 'scripts/site/apps');
const apps = readdirSync(APPS).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(APPS, f), 'utf8')));
const plain = (s) => s.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');

test('the picture to copy, the file to save and the preview are there', () => {
  assert.ok(apps.length >= 2);
  for (const a of apps) {
    const s = readFileSync(join(SITE, a.file), 'utf8'), name = a.file.replace('.html', ''), png = readFileSync(join(SITE, 'assets/just-a-chat', a.picture.file));
    assert.equal(createHash('sha256').update(png).digest('hex'), a.picture.sha256, a.file);
    assert.match(s, new RegExp(`data-src="/assets/just-a-chat/${a.picture.file}"`)); assert.match(s, new RegExp(`href="/assets/just-a-chat/${a.picture.file}" download`));
    assert.match(s, new RegExp(`<meta property="og:image" content="https://riskmandate.ai/assets/just-a-chat/${name}-share.jpg">`));
    assert.ok(statSync(join(SITE, `assets/just-a-chat/${name}-share.jpg`)).size < 300_000, 'the preview is too large for some chats');
    const [x] = plain(s).match(/Use this as our licence for this chat\. Show me the two cards, and then let us talk\./) ?? []; assert.ok(x, `${a.file}: the words of the picture`);
  }
});

test('a fact about a product has its source and its day, and we promise nothing that we do not know', () => {
  for (const a of apps) {
    const s = readFileSync(join(SITE, a.file), 'utf8'), main = plain(s.match(/<main[\s\S]*<\/main>/)[0]);
    assert.match(a.read, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(a.first.quote, `${a.file}: the first switch needs its source`); assert.ok(main.indexOf(a.first.title) > 0 && main.indexOf(a.first.title) < main.indexOf('Copy the picture, and paste it there'), 'the real switch comes before the picture');
    for (const x of [a.first, ...a.best, a.stays]) if (x.quote) { assert.match(x.page, /^https:\/\//); assert.ok(s.includes(`href="${x.page}"`), x.page); }
    assert.ok(a.stays.quote, `${a.file}: what stays on needs a source`);
    assert.doesNotMatch(main, /\b(safe|safer|secure|protected|guarantee[ds]?|compliant)\b/i, `${a.file} promises too much`);
    assert.match(main, /words, and not a lock/); assert.match(main, /Everybody can read that page/);
    assert.doesNotMatch(s.match(/<main[\s\S]*<\/main>/)[0], /contact\.html|mailto:/, 'feedback goes to the open page');
  }
});
