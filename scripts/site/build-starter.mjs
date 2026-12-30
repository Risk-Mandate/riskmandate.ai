// build-starter.mjs — what-can-your-agent-do.html says what the starter picture says.
//
//   node scripts/site/build-starter.mjs           write the derived regions of the page
//   node scripts/site/build-starter.mjs --check   fail if the page and the picture disagree
//
// site/assets/starter/riskmandate-starter.png is a picture and a ZIP in one file. It is the only
// source for three things on the page: the keys with what could happen and how to stop it, the
// four questions of the short talk, and the SHA-256 and size of the file. A new picture is one
// change: put it at that path with its SHA-256 in EXPECTED below, run this, then generate.mjs. Any
// other file at that path stops the build. The rest of the page is hand-written.

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash }                  from 'node:crypto';
import { inflateRawSync }              from 'node:zlib';
import { dirname, join, resolve }      from 'node:path';
import { fileURLToPath }               from 'node:url';

const SITE     = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'site');
const PICTURE  = join(SITE, 'assets/starter/riskmandate-starter.png');
const PAGE     = join(SITE, 'what-can-your-agent-do.html');
const EXPECTED = 'c7a1b119f8e705b1e10e6a8181fa7bf79d3270b87eb4bee5aa582696471554a5';
const TALK     = ['mail.read', 'mail.send', 'files.share', 'later.schedule'];
const FIRST    = 'mail';   // the key that is open when the page loads

// One file out of the ZIP at the end of the picture, found through its central directory. The
// directory's offsets may or may not count the picture in front of the ZIP, so work out by how much.
function unzip(buf, name) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 0) throw new Error('no ZIP in the picture: was it saved again as a photo?');
  const size = buf.readUInt32LE(end + 12), shift = end - size - buf.readUInt32LE(end + 16);
  for (let at = end - size; at < end && buf.readUInt32LE(at) === 0x02014b50;) {
    const n = buf.readUInt16LE(at + 28), more = buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
    if (buf.toString('utf8', at + 46, at + 46 + n) === name) {
      const local = buf.readUInt32LE(at + 42) + shift;
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data  = buf.subarray(start, start + buf.readUInt32LE(at + 20));
      return (buf.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    at += 46 + n + more;
  }
  throw new Error(`${name} is not in the picture`);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = '<svg viewBox="0 0 20 38" aria-hidden="true"><path d="M10 2a7 7 0 1 0 .01 0M10 16v20M10 28h6M10 34h6"/></svg>';

const keys = (sets) => sets.map((s) => `
      <div class="wa-key">
        <h3><button type="button" id="key-${esc(s.id)}" aria-controls="what-${esc(s.id)}"${s.id === FIRST ? ' data-first' : ''}>${KEY}<span>${esc(s.name)}</span></button></h3>
        <div class="wa-what" id="what-${esc(s.id)}" role="region" aria-labelledby="key-${esc(s.id)}" data-name="${esc(s.name)}">${s.rows.map((r) => `
          <p class="can"><b>${esc(r.can)}</b></p>
          <p>What could happen: ${esc(r.could_happen)}</p>
          <p>To stop it: ${esc(r.to_stop_it)}</p>`).join('')}
        </div>
      </div>`).join('') + '\n      ';

function build(page) {
  const png  = readFileSync(PICTURE);
  const sha  = createHash('sha256').update(png).digest('hex');
  if (sha !== EXPECTED) throw new Error(`another picture: ${sha}, and not ${EXPECTED}`);
  const sets = JSON.parse(unzip(png, 'templates/tool-sets.json')).sets;
  const rows = new Map(sets.flatMap((s) => s.rows).map((r) => [r.id, r]));
  const talk = TALK.map((id) => {
    const r = rows.get(id);
    if (!r) throw new Error(`the talk asks about ${id}, which is not in the picture`);
    return { id, can: r.can, could_happen: r.could_happen, to_stop_it: r.to_stop_it };
  });
  const put = (s, a, b, text) => {
    const i = s.indexOf(a), j = s.indexOf(b);
    if (i < 0 || j < i) throw new Error(`the page has no ${a}`);
    return s.slice(0, i + a.length) + text + s.slice(j);
  };
  page = put(page, '<!-- starter:keys -->', '<!-- /starter:keys -->', keys(sets));
  page = put(page, '<!-- starter:file -->', '<!-- /starter:file -->',
             `<code>${sha}</code> (PNG, ${Math.round(png.length / 1024)} KB)`);
  return put(page, '/* starter:talk */', '/* /starter:talk */',
             `RM.data.talk=${JSON.stringify(talk).replace(/</g, '\\u003c')};`);
}

const was = readFileSync(PAGE, 'utf8'), now = build(was);
if (process.argv.includes('--check')) {
  if (was !== now) { console.error('what-can-your-agent-do.html is not what the starter picture says: run build-starter.mjs'); process.exit(1); }
  console.log('  the starter page says what its picture says');
} else {
  if (was !== now) writeFileSync(PAGE, now);
  console.log(`  what-can-your-agent-do.html: ${was === now ? 'up to date' : 'written from the starter picture'}`);
}
