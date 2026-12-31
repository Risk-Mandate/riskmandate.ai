// build-pictures.mjs: pictures.html, all our pictures in one place, to copy and to try (Dinis Cruz, 31 December 2026).
//   node scripts/site/build-pictures.mjs [--check]
// One picture is one entry of scripts/site/pictures/pictures.json, held to its SHA-256. "Just a chat" is not copied here: its two pages begin with
// the real switch, so the cards lead there. The page sends nothing. A picture taken is counted, under the names in assets/count/steps.js.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), SITE = join(ROOT, 'site'), SRC = join(ROOT, 'scripts/site/pictures'), CHECK = process.argv.includes('--check'), FILE = 'pictures.html';
const fail = (m) => { console.error('pictures: ' + m); process.exit(1); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const D = JSON.parse(readFileSync(join(SRC, 'pictures.json'), 'utf8')), SHARE = 'https://riskmandate.ai/assets/pictures/pictures-share.jpg';
const H1 = 'Pick a picture. Give it to your AI.', TITLE = 'Pick a picture, and give it to your AI. RiskMandate';
const DESC = 'Our pictures, in one place. Copy one, paste it in a new chat, and your AI asks what you want it to do, and what not.';
const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const card = (x) => `
    <li class="pp-card" id="${x.id}">
      <p class="pp-for">${esc(x.for)}</p>
      <h3>${esc(x.title)}</h3>
      <p>${esc(x.about)}</p>
      <button type="button" class="pp-im" data-src="${x.file}" data-event="policy.taken" data-value="${x.count}"><img src="/assets/pictures/${x.id}-top.webp" width="720" height="673" alt="Copy the picture: ${esc(x.title)}"><span class="pp-tip">Copy the picture</span></button>
      <p class="pp-then">Paste it in a new chat. Then say:</p>
      <blockquote>${esc(x.say)}</blockquote>
      <button type="button" class="pp-b" data-copy>Copy the words</button>
      <p class="pp-said" role="status"></p>
      <p class="pp-tried"><b>How far we tried it.</b> ${esc(x.tried)}</p>
      <p class="pp-small"><a href="${x.file}" download data-event="policy.taken" data-value="${x.count}">Save the file</a> &middot; <a href="${x.file}" target="_blank" rel="noopener">See the whole picture</a> &middot; <a href="/see-inside.html">See what is inside</a>${x.more ? ` &middot; <a href="${x.more[0]}">${esc(x.more[1])}</a>` : ''}</p>${x.switch ? `
      <p class="pp-small"><b>The real switch.</b> ${esc(x.switch.text)} The maker says: &ldquo;${esc(x.switch.quote)}&rdquo; <a href="${esc(x.switch.page)}" target="_blank" rel="noopener">${esc(x.switch.maker)}&rsquo;s page</a>, read on ${day(x.switch.read)}.</p>` : ''}
    </li>`;
const chat = (app) => `<a class="pp-chat pp-${app.toLowerCase()}" href="/${app.toLowerCase()}.html"><img src="/assets/just-a-chat/${app.toLowerCase()}-scene.webp" width="872" height="320" alt=""><span><b>Just a chat, for ${app}</b><small>The real switch, the picture, and one sentence.</small></span></a>`;

const BODY = `<main class="pp" style="--pp:${D.colour};--pp-pale:${D.pale}">

<section class="wrap pp-hero">
  <p class="pp-k">Pictures to try. A beta</p>
  <h1>Pick a picture. <span>Give it to your AI.</span></h1>
  <p class="pp-lead">Your AI may be able to do more than you think. Each picture asks it to show you, and to ask you what you want. The answer is a behaviour policy: what it may do, what it must ask first, and what you never want.</p>
  <h2>Just want to chat?</h2>
  <p>This one asks your AI to leave your mail, your files and the web alone, until you say so. This version has not been seen in the apps yet. The one before it gave its two cards in both, and we have seen no long talks.</p>
  <div class="pp-chats">${chat('Claude')}${chat('ChatGPT')}</div>
</section>

<section class="pp-s"><div class="wrap">
  <h2>Or let it ask you</h2>
  <p>Copy a picture, paste it in a new chat, and say the words below it. Take the picture first: a second copy takes the place of the first.</p>
  <ul class="pp-cards">${D.pictures.map(card).join('')}
  </ul>
  <p class="pp-small">A picture that you copy brings its front, and that is enough to begin. The saved file also has small files inside, for your agent. If pasting does not work, as on some phones, save the file and add it to the chat.</p>
</div></section>

<section class="pp-s alt"><div class="wrap pp-two">
  <div><h2>These are words, and not a lock</h2>
  <ul class="pp-list"><li>A picture switches nothing off. Your AI can forget it, or be tricked.</li><li>What your AI says about itself can miss something.</li><li>The real switches are in the settings of your app.</li></ul></div>
  <div><h2>At the end, ask what you got</h2>
  <p>Paste this in the same chat. It is for yourself. Read the answer before you show it to anybody.</p>
  <div class="pp-ask"><blockquote class="pp-de">${esc(D.debrief)}</blockquote><button type="button" class="pp-b" data-copy>Copy the question</button><p class="pp-said" role="status"></p></div></div>
</div></section>

<section class="pp-s"><div class="wrap">
  <h2>Did you try one? Tell us</h2>
  <p>Which picture, in which app? What did you think that you got, and where did you stop? <b>Everybody can read that page.</b> So leave out names, mail addresses, pictures of your account, and what your agent can reach. The second card of Just a chat names the services that you connected: leave it out too.</p>
  <p><a class="pp-b" href="https://github.com/SovereignWebsite/Issues__RiskMandate/issues/102" target="_blank" rel="noopener">Tell us on GitHub</a></p>
  <p class="pp-small">Free to use and to change: CC BY 4.0. Made by RiskMandate. Not made by, and not checked by, Anthropic or OpenAI. The names of products belong to their owners.</p>
</div></section>

</main>
<script>
${readFileSync(join(SRC, 'copy.js'), 'utf8')}</script>`;

const donor = readFileSync(join(SITE, 'pricing.html'), 'utf8'), abs = (html) => html.replace(/\b(href|src)="(?!(?:https?:|mailto:|data:|#|\/))([^"]+)"/g, '$1="/$2"');
function page() {
  let head = donor.slice(0, donor.indexOf('<body'));
  const put = (re, to) => { if (!re.test(head)) fail(`the head of pricing.html has no ${re}`); head = head.replace(re, to); };
  put(/<title>.*?<\/title>/s, `<title>${esc(TITLE)}</title>`);
  put(/(<meta name="description" content=")[^"]*(")/, `$1${esc(DESC)}$2`);
  put(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(H1)}$2`);
  put(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(DESC)}$2`);
  put(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${SHARE}">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(H1)}">`);
  put(/<meta name="twitter:card" content="[^"]*">/, `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(H1)}">\n<meta name="twitter:description" content="${esc(DESC)}">\n<meta name="twitter:image" content="${SHARE}">`);
  head = head.split('https://riskmandate.ai/pricing.html').join(`https://riskmandate.ai/${FILE}`).split('href="pricing.md"').join('href="/pictures.md"');
  if (/pricing\.(html|md)/.test(head)) fail("the donor's own address is still in the head");
  head = abs(head).replace('</style>', () => readFileSync(join(SRC, 'page.css'), 'utf8') + '</style>');
  const at = donor.indexOf('<body'), scriptAt = donor.indexOf('<script>', at), chrome = donor.slice(at, scriptAt);
  const hdr = abs(chrome.match(/<header class="top">.*?<\/header>/s)[0]), foot = abs(chrome.match(/<footer class="foot">.*?<\/footer>/s)[0]).replace('href="/contact.html">Contact<', 'href="mailto:agent@riskmandate.ai">Contact<');
  return head + '<body id="top">\n\n' + hdr + '\n\n' + BODY + '\n\n' + foot + '\n\n' + donor.slice(scriptAt).replace('RM.data.currentPage="pricing"', 'RM.data.base="/";RM.data.currentPage="pictures"');
}
for (const x of D.pictures) {
  if (createHash('sha256').update(readFileSync(join(SITE, x.file))).digest('hex') !== x.sha256) fail(`${x.file} is not the picture that its data names`);
  if (!existsSync(join(SITE, `assets/pictures/${x.id}-top.webp`))) fail(`${x.id}-top.webp is missing`);
}
const p = join(SITE, FILE), want = page(), have = existsSync(p) ? readFileSync(p, 'utf8') : null;
if (have !== want) { if (CHECK) fail(`${FILE} is stale: run build-pictures.mjs`); writeFileSync(p, want); }
console.log(`pictures: ${FILE} ${have === want ? 'up to date' : 'written'}`);
