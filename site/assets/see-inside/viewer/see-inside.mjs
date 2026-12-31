/* see-inside.mjs: what a picture carries besides the drawing: the files of a ZIP, the notes in its data, and the bytes after its end. No page in it, no library, no address, no storage, no log.
 * After the first version by cl-1.rm.evidence@dinis (Site__Agent__Dev, see-inside/index.html, cb6c96a).
 *
 *   const seen = await look(blob)                 what is there; see the end of look() for its form
 *   const file = await openFile(blob, seen.zip.files[0])        one file of the ZIP, unpacked only now
 *
 * It gives codes and numbers, and no sentences: each site has its own words. Every text and name comes from the picture, so from a stranger: show it with textContent, and run nothing.
 * Nothing that a file says about itself is believed: each place is looked at before it is used, sizes have limits, and what is unpacked stops at a limit, whatever the ZIP promises.
 * It does not find a message in the colours, it is no virus scanner, and it does not look into the packed picture itself: see BLIND. */
export const LIMITS = { file: 50 * 1024 * 1024, files: 2000, notes: 200, text: 64 * 1024, open: 2 * 1024 * 1024, name: 200 }
/** What it can never tell. A page has to say these. */
export const BLIND = ['colours', 'virus', 'packed']
/** code: 'large' (over LIMITS.file), 'read' (the browser cannot read it), and from openFile 'password', 'method', 'damaged', 'names' (the file has another name than in the list), 'browser'. */
export class SeeFault extends Error { constructor(code) { super(`see-inside: ${code}`); this.name = 'SeeFault'; this.code = code } }
const no = code => { throw new SeeFault(code) }

// ---------------------------------------------------------------------------------------------------------- text of a stranger
/* Signs that one does not see, or that turn the direction of a text: with them "exe.gpj" reads as "jpg.exe", and a text can carry words that only a machine reads. */
const UNSEEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufe00-\ufe0d\ufeff\uffa0\ufff9-\ufffb\u{1bca0}-\u{1bca3}\u{1d173}-\u{1d17a}\u{e0000}-\u{e0fff}]/gu
/* These join or shape letters: emoji, Persian and Mongolian need them, one or two at a time. A long row of them can carry a message. */
const JOINERS = /[\u180b-\u180d\u180f\u200c\u200d\ufe0e\ufe0f]+/g
/** Each unseen sign becomes a mark that one sees. Gives { text, hidden, joiners }: hidden is how many there were, joiners the longest row of joiners, which stay in the text. */
export function plain(text) { let hidden = 0, joiners = 0; text = text.replace(UNSEEN, () => { hidden++; return '\ufffd' }); for (const [row] of text.matchAll(JOINERS)) joiners = Math.max(joiners, row.length); return { text, hidden, joiners } }
function decode(bytes) { try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes) } catch { return new TextDecoder('latin1').decode(bytes) } }
/** Text of at most LIMITS.text bytes. A letter that the limit cuts in two is left out. */
function words(bytes) { const cut = bytes.length > LIMITS.text; let n = cut ? LIMITS.text : bytes.length; if (cut) while (n > LIMITS.text - 4 && (bytes[n] & 0xc0) === 0x80) n--; return { ...plain(decode(bytes.subarray(0, n)).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n')), cut } }
function label(bytes) { const { text, hidden, joiners } = plain(decode(bytes.subarray(0, 4096)).replace(/[\t\r\n]/g, '\ufffd')), all = [...text]; return { name: all.length > LIMITS.name ? [...all.slice(0, LIMITS.name - 21), '…', ...all.slice(-20)].join('') : text, hidden, joiners } }
const looksText = b => { const s = b.subarray(0, 4096); let odd = 0; for (const c of s) { if (!c) return false; if (c < 9 || c > 13 && c < 32) odd++ } return s.length > 0 && odd <= Math.max(1, s.length / 50) }

// ---------------------------------------------------------------------------------------------------------- what kind of bytes
const tag = (b, at, n) => String.fromCharCode(...b.subarray(at, at + n)), starts = (b, ...x) => x.every((v, i) => b[i] === v)
/** 'png', 'jpeg', 'webp', 'gif', 'heic', 'zip', 'pdf', 'gzip', '7z', 'rar', 'mp4', 'program', 'empty' (only zeros), 'text' or 'unknown'. By the first bytes, never by the name. */
export function kindOf(b) {
    if (starts(b, 137, 80, 78, 71, 13, 10, 26, 10)) return 'png'; if (starts(b, 255, 216, 255)) return 'jpeg'; if (/^GIF8[79]a$/.test(tag(b, 0, 6))) return 'gif'; if (tag(b, 0, 4) === 'RIFF' && tag(b, 8, 4) === 'WEBP') return 'webp'
    if (tag(b, 4, 4) === 'ftyp') return /^(hei|hev|mif1|msf1|avif|avis)/.test(tag(b, 8, 4)) ? 'heic' : 'mp4'
    if (starts(b, 80, 75, 3, 4) || starts(b, 80, 75, 5, 6)) return 'zip'; if (tag(b, 0, 5) === '%PDF-') return 'pdf'; if (starts(b, 31, 139)) return 'gzip'; if (starts(b, 55, 122, 188, 175, 39, 28)) return '7z'; if (tag(b, 0, 4) === 'Rar!') return 'rar'
    if (starts(b, 77, 90) || starts(b, 127, 69, 76, 70)) return 'program'
    if (b.length && b.subarray(0, 65536).every(x => x === 0)) return 'empty'; return looksText(b) ? 'text' : 'unknown'
}

// ---------------------------------------------------------------------------------------------------------- unpacking, with an end
/** Unpacks, and stops at `most`. Gives { bytes, cut }. A small piece at a time: a browser unpacks a whole piece before anybody can stop it, up to about 1000 times its size. */
async function inflate(packed, how, most) {
    let machine; try { machine = new DecompressionStream(how) } catch { no('browser') }
    let given = 0, got = 0; const out = [], pieces = new ReadableStream({ pull(to) { if (given >= packed.length) return to.close(); to.enqueue(packed.slice(given, given += 4096)) } }, { highWaterMark: 0 }), reader = pieces.pipeThrough(machine).getReader(), join = () => { const all = new Uint8Array(Math.min(got, most)); let at = 0; for (const p of out) { const q = p.subarray(0, all.length - at); all.set(q, at); at += q.length } return all }
    try { for (let r; !(r = await reader.read()).done;) { out.push(r.value); got += r.value.length; if (got > most) { reader.cancel().catch(() => {}); return { bytes: join(), cut: true } } } } catch { no('damaged') }
    return { bytes: join(), cut: false }
}

// ---------------------------------------------------------------------------------------------------------- the notes in the data of a picture
/** Collects notes up to the limit. kind: 'text', 'exif', 'xmp', 'iptc', 'origin' (Content Credentials, C2PA), 'time', or 'part' (a part that this module does not know). */
function notebook() {
    const notes = [], own = { notes, more: 0, add(kind, where, name, size, body) { if (notes.length >= LIMITS.notes) return void own.more++; const l = label(name instanceof Uint8Array ? name : new TextEncoder().encode(name)), w = body ? words(body) : { text: null, hidden: 0, joiners: 0, cut: false }; notes.push({ kind, where, name: l.name, size, text: w.text, cut: w.cut, hidden: l.hidden + w.hidden, joiners: Math.max(l.joiners, w.joiners) }) } }
    return own
}
const PNG_KNOWN = new Set('IHDR PLTE IDAT IEND tRNS cHRM gAMA iCCP sBIT sRGB bKGD hIST pHYs sPLT acTL fcTL fdAT cICP mDCV cLLI oFFs pCAL sCAL sTER gIFg'.split(' '))
async function png(b, v, book) {
    let at = 8, width = 0, height = 0
    while (at + 12 <= b.length) {
        const n = v.getUint32(at), type = tag(b, at + 4, 4), from = at + 8, d = b.subarray(from, from + n); if (n > b.length - from - 4) break
        at = from + n + 4
        if (type === 'IHDR' && n >= 8) { width = v.getUint32(from); height = v.getUint32(from + 4) } else if (type === 'IEND') return { width, height, end: at }
        else if (book.notes.length < LIMITS.notes && ['tEXt', 'zTXt', 'iTXt'].includes(type)) {
            const z = d.subarray(0, 80).indexOf(0), key = d.subarray(0, z < 0 ? Math.min(n, 80) : z); let body = z < 0 ? new Uint8Array(0) : d.subarray(z + 1), packed = false
            if (type === 'zTXt') { packed = true; body = body.subarray(1) } else if (type === 'iTXt') { packed = body[0] === 1; body = body.subarray(2); for (let k = 0; k < 2; k++) { const e = body.indexOf(0); body = e < 0 ? body.subarray(body.length) : body.subarray(e + 1) } }
            if (packed) try { body = (await inflate(body, 'deflate', LIMITS.text + 8)).bytes } catch { body = null }          // null: it is there, and cannot be read
            book.add(tag(key, 0, 17) === 'XML:com.adobe.xmp' ? 'xmp' : 'text', type, key, n, body)
        } else if (type === 'eXIf') book.add('exif', type, '', n); else if (type === 'caBX') book.add('origin', type, '', n); else if (type === 'tIME') book.add('time', type, '', n, n === 7 ? new TextEncoder().encode(`${v.getUint16(from)}-${[2, 3].map(i => String(d[i]).padStart(2, '0')).join('-')} ${[4, 5, 6].map(i => String(d[i]).padStart(2, '0')).join(':')}`) : null)
        else if (!PNG_KNOWN.has(type)) book.add('part', '', type, n, looksText(d) ? d : null)
    }
    return { width, height, end: null }
}
function jpeg(b, book) {
    let at = 2, width = 0, height = 0
    while (at + 2 <= b.length) {
        if (b[at] !== 255) return { width, height, end: null }; const m = b[at + 1]; if (m === 255) { at++; continue } if (m === 217) return { width, height, end: at + 2 }
        if (m === 1 || m >= 208 && m <= 215) { at += 2; continue }
        const n = b[at + 2] << 8 | b[at + 3]; if (at + 4 > b.length || n < 2 || at + 2 + n > b.length) break; const d = b.subarray(at + 4, at + 2 + n), size = n - 2, app = `APP${m - 224}`
        if (m >= 192 && m <= 207 && ![196, 200, 204].includes(m) && size >= 5) { height = d[1] << 8 | d[2]; width = d[3] << 8 | d[4] }
        else if (m === 254) book.add('text', 'COM', '', size, d)
        else if (m >= 224 && m <= 239) {
            if (m === 225 && tag(d, 0, 5) === 'Exif\0') book.add('exif', app, '', size); else if (m === 225 && tag(d, 0, 28) === 'http://ns.adobe.com/xap/1.0/') book.add('xmp', app, '', size, d.subarray(29)); else if (m === 237 && tag(d, 0, 13) === 'Photoshop 3.0') book.add('iptc', app, '', size)
            else if (m === 235 && tag(d, 0, 2) === 'JP') book.add('origin', app, '', size); else if (!(m === 224 && /^JF(IF|XX)/.test(tag(d, 0, 4)) || m === 226 && /^(ICC_PROFILE|MPF)/.test(tag(d, 0, 11)) || m === 238 && tag(d, 0, 5) === 'Adobe')) book.add('part', '', app, size, looksText(d) ? d : null)
        }
        at += 2 + n; if (m === 218) while (at + 1 < b.length && !(b[at] === 255 && b[at + 1] !== 0 && !(b[at + 1] >= 208 && b[at + 1] <= 215) && b[at + 1] !== 255)) at++          // the packed picture: up to the next real mark
    }
    return { width, height, end: null }
}
function webp(b, v, book) {
    const end = 8 + v.getUint32(4, true); let at = 12, width = 0, height = 0; const u24 = i => b[i] | b[i + 1] << 8 | b[i + 2] << 16
    while (at + 8 <= Math.min(end, b.length)) {
        const type = tag(b, at, 4), n = v.getUint32(at + 4, true), from = at + 8, d = b.subarray(from, from + n); if (n > b.length - from) return { width, height, end: null }
        if (type === 'VP8X' && n >= 10) { width = u24(from + 4) + 1; height = u24(from + 7) + 1 } else if (type === 'VP8 ' && n >= 10 && !width) { width = v.getUint16(from + 6, true) & 16383; height = v.getUint16(from + 8, true) & 16383 } else if (type === 'VP8L' && n >= 5 && !width) { const x = v.getUint32(from + 1, true); width = (x & 16383) + 1; height = (x >>> 14 & 16383) + 1 }
        else if (type === 'EXIF') book.add('exif', type, '', n); else if (type === 'XMP ') book.add('xmp', 'XMP', '', n, d); else if (type === 'C2PA') book.add('origin', type, '', n); else if (!['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP'].includes(type)) book.add('part', '', type, n, looksText(d) ? d : null)
        at = from + n + (n & 1)
    }
    return { width, height, end: end <= b.length ? end : null }
}

// ---------------------------------------------------------------------------------------------------------- a ZIP, wherever it stands
/** Whether the end of a ZIP at e lies in a file that is stored as it is. data: [the head, the first byte, the end] of each, in order. */
function within(data, e) { let lo = 0, hi = data.length; while (lo < hi) { const m = lo + hi >> 1; if (data[m][0] <= e) lo = m + 1; else hi = m } const d = data[lo - 1]; return !!d && d[1] <= e && e + 22 <= d[2] }
/** Finds the ZIP in the bytes, and reads its list. Unpacks nothing. null: there is none. When there are several it is the last one with files in it, as most programs take it,
 *  and `others` counts the rest, up to 100: another program may open another one. A ZIP that is itself a file of this ZIP is no other. emptyAtEnd: an empty ZIP stands after it, and
 *  a program that takes the last one shows nothing. */
function zip(b, v) {
    const u16 = i => v.getUint16(i, true), u32 = i => v.getUint32(i, true); let out = null, spare = null, data = null, empty = false
    for (let e = b.length - 22; e >= 0; e--) {
        if (b[e] !== 80 || b[e + 1] !== 75 || b[e + 2] !== 5 || b[e + 3] !== 6) continue
        const count = u16(e + 10), size = u32(e + 12), off = u32(e + 16), base = { from: null, size: null, files: [], more: 0, folders: 0, whole: true, state: 'read', others: 0, emptyAtEnd: false }
        if ((count === 65535 || size === 0xffffffff || off === 0xffffffff) && e >= 20 && u32(e - 20) === 0x07064b50) { if (out) { if (!within(data, e) && ++out.others >= 100) return out } else if (spare?.state === 'zip64') spare.others = Math.min(100, spare.others + 1); else spare = { ...base, whole: false, state: 'zip64' }; continue }
        const list = e - size, shift = list - off; if (list < 0 || shift < 0) continue          // shift: what stands before the ZIP
        if (!count && !size) { if (!out) empty = true; spare ??= { ...base, from: e, size: Math.min(b.length, e + 22 + u16(e + 20)) - e }; continue }          // an empty one, which could stand there to hide a true one
        if (size < 46 || u32(list) !== 0x02014b50) continue
        if (out) { if (!within(data, e) && ++out.others >= 100) return out; continue }
        out = { ...base, emptyAtEnd: empty, others: spare?.state === 'zip64' ? 1 + spare.others : 0 }; data = []; let p = list, i = 0, first = list          // first: where the first file of it really stands
        for (; i < count && p + 46 <= e && u32(p) === 0x02014b50; i++) {
            const n = u16(p + 28), next = p + 46 + n + u16(p + 30) + u16(p + 32); if (next > e) break
            const raw = b.subarray(p + 46, p + 46 + n), flags = u16(p + 8), how = u16(p + 10), packed = u32(p + 20), at = shift + u32(p + 42); if (at < list && u32(at) === 0x04034b50) { first = Math.min(first, at); const from = at + 30 + u16(at + 26) + u16(at + 28); data.push([at, from, how ? from : Math.min(list, from + packed)]) }
            if (n && (raw[n - 1] === 47 || raw[n - 1] === 92)) out.folders++; else if (out.files.length >= LIMITS.files) out.more++
            else out.files.push({ ...label(raw), size: u32(p + 24), packed, stuck: flags & 0x2041 || how === 99 ? 'password' : how && how !== 8 ? 'method' : '', at, entry: p })
            p = next
        }
        out.from = first; out.size = Math.min(b.length, e + 22 + u16(e + 20)) - first; out.whole = i === count && p === e; data.sort(([a], [b]) => a - b); data.forEach((d, i) => { d[2] = Math.min(d[2], data[i + 1]?.[0] ?? list) })
    }
    return out ?? spare
}
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n })
const crc32 = b => { let c = -1; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0 }

// ---------------------------------------------------------------------------------------------------------- the two doors
async function read(blob) { if (blob.size > LIMITS.file) no('large'); try { return new Uint8Array(await blob.arrayBuffer()) } catch { no('read') } }

/** Looks into a file. Throws a SeeFault: 'large' or 'read'. */
export async function look(blob) {
    const b = await read(blob), v = new DataView(b.buffer), kind = kindOf(b), book = notebook(), walk = kind === 'png' ? await png(b, v, book) : kind === 'jpeg' ? jpeg(b, book) : kind === 'webp' ? webp(b, v, book) : null
    const gif = kind === 'gif' && b.length >= 10 ? [v.getUint16(6, true), v.getUint16(8, true)] : null, z = zip(b, v), rest = walk?.end ? b.subarray(walk.end) : null, first = rest?.length ? kindOf(rest) : null
    return {
        kind,                                                 // see kindOf
        size: b.length, sha256: [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join(''),
        width: walk?.width ?? gif?.[0] ?? 0, height: walk?.height ?? gif?.[1] ?? 0,   // as the file says; 0: not known
        looked: walk ? 'all' : 'zip',                         // 'zip': of this kind only a ZIP is looked for. There may be notes, and bytes after its end, that nobody sees here
        end: walk ? walk.end : null,                          // where the picture ends. null with looked 'all': it has no proper end, it is cut or damaged
        after: rest?.length ? { from: walk.end, size: rest.length, kind: first, ...first === 'text' ? words(rest) : { text: null, hidden: 0, joiners: 0, cut: false } } : null,
        notes: book.notes, moreNotes: book.more,              // { kind, where, name, size, text, cut, hidden, joiners }. text null: it is there, and not shown
        zip: z && { ...z, place: z.from === null ? null : walk?.end ? z.from >= walk.end ? 'after' : 'inside' : z.from === 0 ? 'whole' : 'inside' },          // files: { name, hidden, joiners, size, packed, stuck, at, entry }. size: as the ZIP says
    }
}

/** One file of the ZIP. most: bytes at the most. Gives { bytes, size, cut, kind, text, hidden, joiners, honest }: honest is false when its size or its check is not as the ZIP says; null when it was cut, so nobody knows. text: null when it is no text. */
export async function openFile(blob, { entry }, { most = LIMITS.open } = {}) {
    const b = await read(blob), v = new DataView(b.buffer), u16 = i => v.getUint16(i, true), u32 = i => v.getUint32(i, true), z = zip(b, v), f = z?.files.find(x => x.entry === entry); if (!f) no('damaged'); if (f.stuck) no(f.stuck)
    const at = f.at, n = u16(entry + 28); if (at + 30 > entry || u32(at) !== 0x04034b50) no('damaged'); const from = at + 30 + u16(at + 26) + u16(at + 28); if (from + f.packed > entry) no('damaged')
    if (u16(at + 26) !== n) no('names'); for (let i = 0; i < n; i++) if (b[at + 30 + i] !== b[entry + 46 + i]) no('names')          // two names for one file: one of the two lies
    const inside = b.subarray(from, from + f.packed), how = u16(entry + 10), got = how ? await inflate(inside, 'deflate-raw', most) : { bytes: inside.slice(0, most), cut: inside.length > most }, isText = got.bytes.length === 0 || looksText(got.bytes), w = isText ? words(got.bytes) : { text: null, hidden: 0, joiners: 0, cut: false }
    return { bytes: got.bytes, size: got.bytes.length, cut: got.cut || w.cut, kind: got.bytes.length ? kindOf(got.bytes) : 'text', text: w.text, hidden: w.hidden, joiners: w.joiners, honest: got.cut ? null : got.bytes.length === f.size && crc32(got.bytes) === u32(entry + 16) }
}

/** The ZIP by itself, as a Blob that any program opens: all the files at once. The places in its list are counted from its own beginning then. Only when `whole` is true and `others` is 0. */
export async function onlyZip(blob) {
    const b = await read(blob), v = new DataView(b.buffer), z = zip(b, v); if (!z || z.state !== 'read' || !z.whole || z.others || z.emptyAtEnd || !z.files.length) no('damaged')
    let e = z.from + z.size - 22; while (!(v.getUint32(e, true) === 0x06054b50 && e + 22 + v.getUint16(e + 20, true) === z.from + z.size)) if (--e < z.from) no('damaged')
    const out = b.slice(z.from, z.from + z.size), w = new DataView(out.buffer), size = v.getUint32(e + 12, true), list = e - size, shift = list - v.getUint32(e + 16, true), move = shift - z.from
    for (let p = list - z.from; p + 46 <= e - z.from && w.getUint32(p, true) === 0x02014b50; p += 46 + w.getUint16(p + 28, true) + w.getUint16(p + 30, true) + w.getUint16(p + 32, true)) w.setUint32(p + 42, w.getUint32(p + 42, true) + move, true)
    w.setUint32(e - z.from + 16, list - z.from, true); return new Blob([out], { type: 'application/zip' })
}
