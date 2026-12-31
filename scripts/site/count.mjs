// count.mjs: puts the counter on the pages, and takes it off the ones that must not have it.
//   node scripts/site/count.mjs [--check]
//
// The counter is sg-obs v1.6.4 of SovereignWebsite/Site__Template__Observability, byte for byte, with the public config
// that cl-1.observability made for this site (scripts/site/count/site.json, byte for byte). Three things are added to the
// config here: enabled, the version of this site, and the address of the privacy page. To switch counting off: ON = false,
// run this file, and change privacy.html in the same commit (tests/site/test_count.mjs holds the two together).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ON = true;
export const CLIENT = '0ef4920145d375fda6552ba9a49c862bb0d7a6a53b08624373e1deadb1003f09';
export const CONFIG = '51e1028a34855b29212731f38c47a6b9ca76a50050635fd0cec89dcfba9b6e5a';
export const SINCE = '1.41.32';          // the release from which this site counts: privacy.html carries its day

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site');
const sha = (b) => createHash('sha256').update(b).digest('hex');

// Folders that no visitor reads as a page of the site.
export const NOT_IN = ['admin', 'archive', 'assets', 'vaults'];
// Single pages without the counter, and why.
export const WITHOUT = {
  'contact.html': 'somebody writes to us here, perhaps with their name: a note at the same minute could join that name to the random code',
  'early-access.html': 'the same as contact.html',
  'agent-behaviour-policy-next.html': 'a form that asks for a name and a mail address',
  'after-payment.html': 'somebody who bought something: we do not join that to the random code',
  'paid-t1.html': 'the same as after-payment.html',
  'interview-founder-marketing.html': 'the page promises that it sends nothing anywhere',
  'article-who-owns-what-in-ai.html': 'the page promises that it sends nothing',
  'see-inside.html': 'people bring their own files there, and the page promises that it calls nobody',
  '404.html': 'an address that somebody typed wrong can hold anything',
};
export const LINE = '<!-- count --><script defer src="/assets/count/config.js"></script><script defer src="/assets/count/sg-obs-1.6.4.js"></script><script defer src="/assets/count/steps.js"></script><!-- /count -->\n';
const OLD = /<!-- count -->[\s\S]*?<!-- \/count -->\n?/g;

export function counted(file, html) {
  if (NOT_IN.includes(file.split('/')[0]) || Object.hasOwn(WITHOUT, file)) return false;
  return !/<meta http-equiv="refresh"/i.test(html) && !/<meta name="robots" content="noindex/i.test(html) && html.includes('</head>');
}
/** For a builder: the page as it stands on disk, with or without the counter. */
export const withCount = (file, html) => { const s = html.replace(OLD, ''); return ON && counted(file, s) ? s.replace('</head>', () => LINE + '</head>') : s; };

/** The day of the release from which this site counts, as the record has it: written into privacy.html, so a release on another day needs no other change. */
export const day = () => { const r = JSON.parse(readFileSync(join(SITE, 'versions/index.json'), 'utf8')).releases.find((x) => x.version === SINCE); return new Date(`${r.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };

export function config() {
  const raw = readFileSync(join(ROOT, 'scripts/site/count/site.json'));
  if (sha(raw) !== CONFIG) throw new Error('scripts/site/count/site.json is not the config that was given');
  const { about, ...c } = JSON.parse(raw), version = JSON.parse(readFileSync(join(SITE, 'versions/index.json'), 'utf8')).latest;
  return `/* The public config of the counter, made by scripts/site/count.mjs. Public on purpose: a token here can only add to a box, and the key can only encrypt. */\nwindow.SG_OBS_CONFIG = ${JSON.stringify({ ...c, enabled: ON, version, privacy_url: '/privacy.html' }, null, 1)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check'), stale = []; let n = 0;
  if (sha(readFileSync(join(SITE, 'assets/count/sg-obs-1.6.4.js'))) !== CLIENT) { console.error('assets/count/sg-obs-1.6.4.js is not sg-obs v1.6.4'); process.exit(1); }
  const put = (p, now) => { let was = ''; try { was = readFileSync(join(SITE, p), 'utf8'); } catch {} if (was !== now) { stale.push(p); if (!check) writeFileSync(join(SITE, p), now); } };
  put('assets/count/config.js', config());
  for (const f of readdirSync(SITE, { recursive: true }).map(String).filter((f) => f.endsWith('.html')).sort()) {
    if (NOT_IN.includes(f.split('/')[0])) continue;
    const was = readFileSync(join(SITE, f), 'utf8'), now = withCount(f, f === 'privacy.html' ? was.replace(/(<span data-since>)[^<]*/g, (m, a) => a + day()) : was); if (now.includes('<!-- count -->')) n++;
    put(f, now);
  }
  if (check && stale.length) { console.error(`the counter is stale on: ${stale.join(', ')}\n  run: node scripts/site/count.mjs`); process.exit(1); }
  console.log(`  the counter is ${ON ? 'on' : 'off'}: ${n} pages have it${check ? '' : `, ${stale.length} files written`}`);
}
