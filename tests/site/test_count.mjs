// The counter: the privacy page says what the code does, and the code does no more. The real counter runs here in a made-up
// browser with a made-up lane: nothing leaves this machine, and the real box is never written to.
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { CLIENT, CONFIG, LINE, NOT_IN, ON, SINCE, WITHOUT, config, counted } from '../../scripts/site/count.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site');
const read = (f) => readFileSync(join(SITE, f), 'utf8'), sha = (b) => createHash('sha256').update(b).digest('hex');
const privacy = read('privacy.html');
const real = () => { const w = {}; runInNewContext(read('assets/count/config.js'), { window: w }); return JSON.parse(JSON.stringify(w.SG_OBS_CONFIG)); };
const steps = () => { const w = {}; runInNewContext(read('assets/count/steps.js'), { window: w, document: { addEventListener() {} } }); return JSON.parse(JSON.stringify(w.RMCount.steps)); };

/** The counter of the site, in a browser that does not exist. Gives the notes that it made, and the calls that it tried. */
function visit({ nav = {}, store = {}, during = () => {}, change = {} } = {}) {
  const on = {}, calls = [], listen = (t, f) => (on[t] ??= []).push(f), fire = (t, e = {}) => (on[t] ?? []).slice().forEach((f) => f(e));
  const localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const document = { getElementById: () => null, readyState: 'loading', visibilityState: 'visible', referrer: 'https://www.example.com/a/b?c=d', addEventListener: listen, dispatchEvent() {}, querySelectorAll: () => [], documentElement: { scrollHeight: 2000, scrollTop: 0 } };
  const location = { host: 'riskmandate.ai', pathname: '/what-can-your-agent-do.html', search: '?via=letter-1&secret=never', href: '' };
  const window = { SG_OBS_CONFIG: { ...real(), endpoint: 'https://lane.example', vault_id: 'madeup00', ...change }, addEventListener: listen, removeEventListener() {}, innerWidth: 390, innerHeight: 800, scrollY: 0, crypto: webcrypto, fetch: 1 };
  const fetch = (url, o) => { calls.push({ url, o }); return Promise.resolve({ ok: true, status: 200 }); };
  const box = { window, document, location, localStorage, navigator: { userAgent: 'made up', webdriver: false, ...nav }, crypto: webcrypto, fetch, performance, URL, URLSearchParams, CustomEvent: class {}, TextEncoder, btoa, atob, setTimeout, Intl };
  runInNewContext(read('assets/count/sg-obs-1.6.4.js'), box);
  runInNewContext(read('assets/count/steps.js'), box);
  fire('load'); during({ fire, window }); fire('pagehide');
  return { notes: JSON.parse(JSON.stringify(window.SGObs.sent())), calls, store };
}
const press = (value, trusted = true, name = 'policy.taken') => ({ fire }) => fire('click', { isTrusted: trusted, target: { closest: () => ({ getAttribute: (k) => (k === 'data-event' ? name : value) }) } });

test('the counter and its config are the files that were given, byte for byte', () => {
  assert.equal(sha(readFileSync(join(SITE, 'assets/count/sg-obs-1.6.4.js'))), CLIENT);
  assert.equal(sha(readFileSync(join(ROOT, 'scripts/site/count/site.json'))), CONFIG);
  assert.equal(read('assets/count/config.js'), config());
  const { about, ...given } = JSON.parse(readFileSync(join(ROOT, 'scripts/site/count/site.json'), 'utf8')), { version, privacy_url, ...now } = real();
  assert.deepEqual(now, { ...given, enabled: ON }, 'the config differs from the given one in more than enabled, version and privacy_url');
  assert.equal(`v${version}`, `v${JSON.parse(read('versions/index.json')).latest}`);
  assert.equal(now.identity, 'off'); assert.equal(now.country, false); assert.equal(now.visitor_days, 30);
});

test('the privacy page lists each kind of note and each step, and no other', () => {
  const said = [...privacy.matchAll(/<li data-note="([^"]+)"(?: data-values="([^"]+)")?>/g)].map(([, n, v]) => [n, v ? v.split(' ') : null]);
  assert.deepEqual(said.slice(0, 2), [['view', null], ['read', null]]);
  assert.deepEqual(Object.fromEntries(said.slice(2)), steps());
  for (const v of Object.values(steps()).flat()) assert.match(v, /^[a-z0-9_.-]{1,24}$/, `${v}: the counter refuses it without a word`);
});

test('the privacy page names every field that a note can carry, and no other', () => {
  const said = [...privacy.matchAll(/<li data-fields="([^"]+)">/g)].flatMap((m) => m[1].split(' ')).sort();
  const { notes } = visit({ nav: { webdriver: true }, during: press('starter') });
  assert.deepEqual(notes.map((n) => n.note.type), ['view', 'event', 'read']);
  assert.deepEqual([...new Set(notes.flatMap((n) => Object.keys(n.note)))].sort(), said);
  assert.equal(notes[0].note.ref, 'www.example.com'); assert.equal(notes[0].note.via, 'letter-1');
  assert.doesNotMatch(JSON.stringify(notes), /never|\/a\/b/);
});

test('a step goes only when a person presses, and only when it is in the list', () => {
  const kinds = (during) => visit({ during }).notes.filter((n) => n.note.type === 'event').length;
  assert.equal(kinds(press('starter')), 1);
  assert.equal(kinds(press('starter', false)), 0, 'a script pressed');
  assert.equal(kinds(press('something-else')), 0);
  assert.equal(kinds(press('starter', true, 'toString')), 0);
  const marks = [];
  for (const f of readdirSync(SITE, { recursive: true }).map(String).filter((f) => f.endsWith('.html') && !NOT_IN.includes(f.split('/')[0])))
    for (const [, n, v] of read(f).matchAll(/data-event="([^"]+)" data-value="([^"]+)"/g)) { marks.push(n); assert.ok(steps()[n]?.includes(v), `${f} marks ${n} ${v}, which is not in the list`); }
  for (const n of Object.keys(steps())) assert.ok(marks.includes(n), `no page can send ${n}, and privacy.html says it is sent`);
});

test('Do Not Track, Global Privacy Control and Pause: nothing is sent, and there is no code', async () => {
  for (const how of [{ nav: { doNotTrack: '1' } }, { nav: { globalPrivacyControl: true } }, { store: { 'sg.obs.off': '1' } }]) {
    const store = { ...how.store }, v = visit({ ...how, store, during: press('starter') });
    await new Promise((ok) => setTimeout(ok, 50));
    assert.equal(v.calls.length, 0); assert.equal(store['sg.obs.vid'], undefined);
    assert.ok(v.notes.every((n) => n.status.startsWith('not sent') && !n.note.vid));
  }
});

test('the code is 16 letters, is kept 30 days, and what leaves can not be read', async () => {
  const store = {}, v = visit({ store });
  for (let i = 0; i < 100 && v.calls.length < 2; i++) await new Promise((ok) => setTimeout(ok, 20));
  assert.equal(v.calls.length, 2);
  const { id, made } = JSON.parse(store['sg.obs.vid']); assert.match(id, /^[0-9a-f]{16}$/);
  for (const c of v.calls) { assert.equal(c.url, 'https://lane.example/api/vault/append/write/madeup00'); assert.equal(c.o.credentials, 'omit'); assert.equal(c.o.referrerPolicy, 'no-referrer'); assert.ok(!Buffer.from(Buffer.from(JSON.parse(c.o.body).payload, 'base64').toString(), 'base64').toString().includes(id)); }
  const back = (days) => new Date(Date.parse(made) - days * 86400e3).toISOString().slice(0, 10);
  const same = { 'sg.obs.vid': JSON.stringify({ id, made: back(29) }) }, over = { 'sg.obs.vid': JSON.stringify({ id, made: back(30) }) };
  visit({ store: same }); visit({ store: over });
  assert.equal(JSON.parse(same['sg.obs.vid']).id, id); assert.notEqual(JSON.parse(over['sg.obs.vid']).id, id);
});

test('each page has the counter, or is on the list of the ones without it', () => {
  for (const f of readdirSync(SITE, { recursive: true }).map(String).filter((f) => f.endsWith('.html'))) {
    const s = read(f), n = s.split('<!-- count -->').length - 1;
    assert.equal(n, ON && counted(f, s) ? 1 : 0, `${f}: run count.mjs`); if (n) assert.ok(s.includes(LINE), f);
  }
  // a page where somebody can write a name is not counted: a note beside it could join the two
  for (const f of readdirSync(SITE, { recursive: true }).map(String).filter((f) => f.endsWith('.html') && counted(f, read(f))))
    assert.doesNotMatch(read(f), /<form[\s>]|type="(?:email|tel)"|el\(\s*'form'/, `${f} has a form: put it into WITHOUT in count.mjs, and say so in privacy.html`);
  for (const f of Object.keys(WITHOUT)) assert.doesNotMatch(read(f), /assets\/count\//, f);
});

test('the privacy page is finished: no gap is left, and what it says about keeping is in the config', () => {
  assert.doesNotMatch(privacy, /Not decided yet/);
  assert.equal(real().retain, 'forever', 'privacy.html says that the notes have no end date');
  assert.match(privacy, /for as long as this site runs/); assert.match(privacy, /id="showcode"/); assert.match(privacy, /sg\.obs\.vid/);
});

test('the privacy page has the switch, the list of notes, and the day that counting began', () => {
  assert.match(privacy, /data-sg-obs-switch/); assert.match(privacy, /data-sg-obs-panel/); assert.match(privacy, /Do Not Track or Global Privacy Control/);
  const r = JSON.parse(read('versions/index.json')).releases.find((x) => x.version === SINCE); assert.ok(r, `release ${SINCE} is not in the record`);
  const day = new Date(`${r.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), said = [...privacy.matchAll(/data-since>([^<]+)</g)].map((m) => m[1]);
  assert.ok(said.length >= 2); for (const d of said) assert.equal(d, day);
});
