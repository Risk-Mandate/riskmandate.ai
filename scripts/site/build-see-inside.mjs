// build-see-inside.mjs: see-inside.html, the page around the viewer "See what is inside a picture" (rm-127 of Issues__RiskMandate).
//   node scripts/site/build-see-inside.mjs [--check]
// The viewer is by cl-1.send.tools: five files of SovereignWebsite/Site__Tool__Images, byte for byte, held to the hashes below. To take a new
// version: copy the five files, change VIEWER and SOURCE, and ask cl-1.security.semgrep first. People bring their own files here, so this page has
// a policy for the browser of its own: nothing from another address, and no script and no style but the ones that are named here by their hash.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site'), CHECK = process.argv.includes('--check'), FILE = 'see-inside.html';
export const SOURCE = 'Site__Tool__Images fd29e51, site/v0.2.1';
export const VIEWER = {
  'markdown.mjs': '549a163cad3037de1499ff54b0f980883ec0ce163a74d8d1018a651a6a1f3c27',
  'see-inside.mjs': 'bc0834cca02b88ba8cc2f1dd9f7956b1237ca02821199cd15b71b53a362d8179',
  'viewer.css': '48d5ef04b827d7dc39454b6ad693964200a617d0eea43fe1d952032322f579ab',
  'viewer.mjs': '36d76acd73feda13201bdcc546fae1b657603255c5a547cbb15bb239541e60bb',
  'words.mjs': 'd2bc723e93f33bf0b20ce04a04aecc3efeb918722ec549489146666ff7ab08cf',
};
const fail = (m) => { console.error('see inside: ' + m); process.exit(1); };
const sha = (b, how = 'hex') => createHash('sha256').update(b).digest(how), esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const [f, h] of Object.entries(VIEWER)) if (sha(readFileSync(join(SITE, 'assets/see-inside/viewer', f))) !== h) fail(`viewer/${f} is not the one of ${SOURCE}`);

const TITLE = 'See what is inside a picture. RiskMandate', DESC = 'A saved picture can carry files that you do not see. Look at them here before you give it to an agent. It is read in your browser, and sent nowhere.';
const BODY = `<main class="sx"><div class="wrap">
  <h1>You see a picture.<br><span id="get">What does your agent get?</span></h1>
  <p class="sx-lead" id="lead" role="status">A saved picture can carry files that you do not see. Look at them before you give it to an agent. It is read in your browser, and sent nowhere.</p>
  <div id="see"><noscript><p>This page reads the picture in your browser, and needs JavaScript for it. Without it, open the saved file with 7-Zip, or write <code>unzip -l picture.png</code> in a terminal.</p></noscript></div>
  <div class="sx-more"><h2>Why do our pictures carry files?</h2>
    <p>The front of a picture has room for a few words. An agent works better with more, and a person should be able to read all of it. So our pictures are also ZIP files, and this page hides nothing that is in them.</p>
    <ul><li><a href="/claude.html">Just a chat, for Claude</a></li><li><a href="/chatgpt.html">Just a chat, for ChatGPT</a></li><li><a href="/what-can-your-agent-do.html">Do you know what your agent can do?</a></li></ul>
  </div>
</div></main>`;

const donor = readFileSync(join(SITE, 'pricing.html'), 'utf8').replace(/<!-- count -->[\s\S]*?<!-- \/count -->\n?/g, ''), abs = (html) => html.replace(/\b(href|src)="(?!(?:https?:|mailto:|data:|#|\/))([^"]+)"/g, '$1="/$2"');
function page() {
  let head = donor.slice(0, donor.indexOf('<body'));
  const put = (re, to) => { if (!re.test(head)) fail(`the head of pricing.html has no ${re}`); head = head.replace(re, to); };
  put(/<title>.*?<\/title>/s, () => `<title>${TITLE}</title>`);
  for (const [k, v] of [['name="description"', DESC], ['property="og:title"', 'You see a picture. What does your agent get?'], ['property="og:description"', DESC]]) put(new RegExp(`(<meta ${k} content=")[^"]*(")`), `$1${esc(v)}$2`);
  head = head.split('https://riskmandate.ai/pricing.html').join(`https://riskmandate.ai/${FILE}`).split('href="pricing.md"').join('href="/see-inside.md"');
  if (/pricing\.(html|md)/.test(head)) fail("the donor's own address is still in the head");
  head = abs(head).replace('</style>', () => readFileSync(join(ROOT, 'scripts/site/see-inside/page.css'), 'utf8') + '</style>');
  const at = donor.indexOf('<body'), scriptAt = donor.indexOf('<script>', at), chrome = donor.slice(at, scriptAt);
  const hdr = abs(chrome.match(/<header class="top">.*?<\/header>/s)[0]), foot = abs(chrome.match(/<footer class="foot">.*?<\/footer>/s)[0]);
  const tail = donor.slice(scriptAt).replace('RM.data.currentPage="pricing"', 'RM.data.base="/";RM.data.currentPage="see-inside"');
  // the policy: the scripts and styles of the site's own menu stand in the page, so each is named by the hash of its text
  const styles = [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]), scripts = [...tail.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const menu = readFileSync(join(ROOT, 'scripts/site/modules/menu.js'), 'utf8').match(/var css\s*=\s*([\s\S]*?);\n/); if (!menu) fail('the style of the menu is not where it was');
  styles.push(runInNewContext(menu[1]));
  const list = (l) => l.map((t) => `'sha256-${sha(t, 'base64')}'`).join(' ');
  const policy = `default-src 'none'; script-src 'self' ${list(scripts)}; style-src 'self' ${list(styles)}; img-src 'self' blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'`;
  if (/<[a-z][^>]* style="/i.test(hdr + BODY + foot)) fail('a style in an attribute: the policy would stop it');
  head = head.replace(/(<meta charset="utf-8">\n?)/i, (m) => `${m.trimEnd()}\n<meta http-equiv="Content-Security-Policy" content="${policy}">\n`)
    .replace('</head>', '<link rel="stylesheet" href="/assets/see-inside/viewer/viewer.css">\n<script type="module" src="/assets/see-inside/page.mjs"></script>\n</head>');
  if (!head.includes('Content-Security-Policy')) fail('no policy in the head');
  return head + '<body id="top">\n\n' + hdr + '\n\n' + BODY + '\n\n' + foot + '\n\n' + tail;
}
const p = join(SITE, FILE), want = page(), have = existsSync(p) ? readFileSync(p, 'utf8') : null;
if (have !== want) { if (CHECK) fail(`${FILE} is stale: run build-see-inside.mjs`); writeFileSync(p, want); }
console.log(`see inside: ${FILE} ${have === want ? 'up to date' : 'written'}`);
