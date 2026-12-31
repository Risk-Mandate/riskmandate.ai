// see-inside.html: people bring their own files, so the page may call nobody, and the viewer is the one that was read.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '../../site'), s = readFileSync(join(SITE, 'see-inside.html'), 'utf8'), A = join(SITE, 'assets/see-inside');
const policy = Object.fromEntries((s.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '').split('; ').map((x) => [x.split(' ')[0], x.split(' ').slice(1)]));

test('the policy of the browser: nothing from another address, and nothing inline that is not named', () => {
  assert.deepEqual(policy['default-src'], ["'none'"]); assert.deepEqual(policy['connect-src'], ["'self'"]); assert.deepEqual(policy['img-src'], ["'self'", 'blob:']);
  assert.deepEqual(policy['trusted-types'], ["'none'"]); assert.deepEqual(policy['require-trusted-types-for'], ["'script'"]); assert.deepEqual(policy['form-action'], ["'none'"]);
  for (const k of ['script-src', 'style-src']) for (const v of policy[k]) assert.match(v, /^('self'|'sha256-[A-Za-z0-9+/]{43}=')$/, `${k} ${v}`);
  for (const [, t] of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.ok(policy['script-src'].includes(`'sha256-${createHash('sha256').update(t).digest('base64')}'`), 'an inline script that the policy stops');
  assert.ok(s.indexOf('Content-Security-Policy') < s.search(/<(style|script|link)/), 'the policy stands before all that it rules');
});

test('no code of the page calls, keeps or writes a page out of a file', () => {
  const files = [join(A, 'page.mjs'), ...readdirSync(join(A, 'viewer')).filter((f) => f.endsWith('.mjs')).map((f) => join(A, 'viewer', f))];
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    for (const re of [/innerHTML|outerHTML|insertAdjacentHTML|document\.write/, /XMLHttpRequest|sendBeacon|WebSocket|EventSource/, /localStorage|sessionStorage|indexedDB|document\.cookie/, /https?:\/\/(?!www\.w3\.org|ns\.adobe\.com\/xap\/1\.0\/)/, /\beval\(|new Function/]) assert.doesNotMatch(t, re, f);
    if (!f.endsWith('page.mjs')) assert.doesNotMatch(t, /\bfetch\(/, f);
  }
  assert.equal(readFileSync(join(A, 'page.mjs'), 'utf8').match(/\bfetch\(/g).length, 1);
});

test('inside a frame the viewer does not start', () => {
  assert.match(readFileSync(join(A, 'page.mjs'), 'utf8'), /if \(window\.top !== window\.self\) \{[\s\S]*\} else seeInside\(/);
});

test('it never says that a picture is clean, or that the page is a scanner', () => {
  const words = readFileSync(join(A, 'page.mjs'), 'utf8') + s.match(/<main[\s\S]*<\/main>/)[0];
  assert.doesNotMatch(words.replace(/<[^>]+>/g, ' ').replace(/\/\*\*[\s\S]*?\*\//g, ''), /\b(safe|safer|secure|virus-free|clean)\b/i);
});
