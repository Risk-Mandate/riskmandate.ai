/* viewer.mjs: draws what see-inside.mjs finds: the picture on one side, what is in it on the other. For any site, in its own look (viewer.css, --si-…) and its own words (words.mjs).
 * The drawing is by cl-1.send.design@dinis (Issues__Send 977). It asks nothing of any address, keeps nothing, and runs nothing: every word of a file is text.
 *
 *   const v = seeInside(element, {
 *     words: words.en,
 *     examples: [{ name: 'policy.png', title: 'A policy for a chat', line: '11 files behind it', thumb: './small.jpg', get: async () => blob }],       the site fetches, never the viewer
 *     about: { 'POLICY.md': 'What is open and what is closed' },        a line under the name of a file, only for an example
 *     line: node,                                                       one line of the site, under both halves
 *     above: async (blob, seen) => node or null,                        what only the site knows of this file, above the list: "This is a picture of Send"
 *     photo: (blob, name) => {}, photoWords: 'See what it says, or take it out',    a button with the notes of a camera, a program (XMP) or an agency (IPTC). name: of the file, the word of a stranger
 *     on: result => {},                                                 null when it goes back to its start, and after each look: { from, name, size, kind, files: [{ name, size }], more, notes, after, cut, fault }
 *     keys: true })                                                     listens for paste and drop on the whole page
 *   v.look(blob, { name, from: 'page', open: 0 });  v.reset();  v.end()
 *
 * The page needs in its policy: script-src and style-src of its own address, and img-src blob:. */
import { look, openFile, onlyZip, plain, LIMITS, SeeFault } from './see-inside.mjs'
import { markdown } from './markdown.mjs'
const PICTURES = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' }, DOTS = 60e6, SHOWN = 20 * 1024 * 1024
const fits = s => s.width * s.height > 0 && s.width * s.height <= DOTS          // else the browser could be made to draw a picture that fills its memory
const PERSONAL = ['exif', 'xmp', 'iptc']          // the notes in which a place, a time or a name of the photographer can stand: the button of `photo` is there
let count = 0

export function seeInside(root, { words: w, examples = [], about = {}, line = null, above = null, photo = null, photoWords = '', on = () => {}, keys = true } = {}) {
    const id = `si${++count}`, gone = new AbortController(); let turn = 0, now = null, urls = []
    const h = (tag, set = {}, ...kids) => { const x = document.createElement(tag); for (const [k, v] of Object.entries(set)) { if (v == null || v === false) continue; if (k === 'on') x.addEventListener('click', v); else if (k === 'text') x.textContent = v; else x.setAttribute(k, v === true ? '' : v) } x.append(...kids.flat(2).filter(k => k != null && k !== false)); return x }
    const button = (text, f, first, set = {}) => h('button', { type: 'button', class: first ? 'si-button si-first' : 'si-button', on: f, text, ...set }), row = (...x) => h('div', { class: 'si-row' }, ...x), warn = (b, text) => h('div', { class: 'si-warn' }, b && h('b', { text: `${b} ` }), text)
    const size = x => x < 1000 ? w.bytes(x) : x < 999500 ? `${(x / 1000).toLocaleString(w.lang, { maximumFractionDigits: x < 99500 ? 1 : 0 })} KB` : `${(x / 1e6).toLocaleString(w.lang, { maximumFractionDigits: 1 })} MB`
    const url = b => { const u = URL.createObjectURL(b); urls.push(u); return u }, free = () => { for (const u of urls.splice(0)) URL.revokeObjectURL(u) }, clear = () => { free(); if (now?.shown) URL.revokeObjectURL(now.shown) }
    const said = h('p', { class: 'si-said', role: 'status' }), body = h('div'), input = h('input', { type: 'file', id: `${id}-file`, hidden: true, tabindex: '-1', 'aria-hidden': 'true' }), say = text => { said.textContent = text }
    input.addEventListener('change', () => { const f = input.files[0]; input.value = ''; if (f) see(f, { name: f.name, from: 'file' }) }); const choose = () => input.click()
    const limits = open => h('details', { class: 'si-limits', open }, h('summary', { text: w.limits }), h('ul', {}, w.limits2.map(x => h('li', { text: x }))))
    root.classList.add('si'); root.replaceChildren(body, h('div', { class: 'si-line' }, line), limits(false), input, said)

    // ---------------------------------------------------------------- nothing chosen yet
    async function paste() { try { for (const c of await navigator.clipboard.read()) { const t = c.types.find(t => t.startsWith('image/')); if (t) return see(await c.getType(t), { name: '', from: 'paste' }) } say(w.pasteFault) } catch { say(w.pasteFault) } }
    function begin(focus) {
        turn++; if (now) { now = null; on(null) } free(); say('')
        const drop = h('div', { class: 'si-drop' }, h('b', { text: w.drop }), h('p', { text: w.drop2 }), row(button(w.choose, choose, true, { 'data-si': 'choose' }), globalThis.navigator?.clipboard?.read && button(w.paste, paste)))
        const ours = examples.length && h('div', {}, h('h2', { text: w.examples }), h('div', { class: 'si-examples' }, examples.map((x, i) => h('button', { type: 'button', on: () => example(i) }, x.thumb && h('img', { src: x.thumb, alt: '' }), h('span', {}, h('b', { text: x.title }), h('small', { text: x.line }))))))
        body.replaceChildren(h('section', { class: ours ? 'si-start si-both' : 'si-start' }, drop, ours)); if (focus) body.querySelector('[data-si=choose]').focus()
    }
    async function example(i, open = null) { const x = examples[i], t = ++turn; say(w.reading); let b; try { b = await x.get() } catch { if (t === turn) say(w.exampleFault); return } if (t === turn) return see(b, { name: x.name, from: 'example', open }) }

    // ---------------------------------------------------------------- one look
    async function see(blob, { name = blob.name ?? '', from = 'page', open = null } = {}) {
        const t = ++turn; say(w.reading); name = plain(String(name).slice(0, 500)).text || w.stage; let seen = null, fault = null, extra = null
        try { seen = await look(blob) } catch (e) { fault = e instanceof SeeFault ? e.code : 'read' }
        if (seen && above) try { extra = await above(blob, seen) } catch { /* the site could not say */ }
        if (t !== turn) return null
        clear(); now = { blob, name, from, seen, fault, extra, raw: false, items: seen ? itemsOf(seen, from) : [], shown: null }; if (seen && PICTURES[seen.kind] && fits(seen)) now.shown = URL.createObjectURL(new Blob([blob], { type: PICTURES[seen.kind] }))
        const z = seen?.zip, result = { from, name, size: blob.size, kind: seen?.kind ?? null, files: z?.files.map(f => ({ name: f.name, size: f.size })) ?? [], more: z?.more ?? 0, notes: seen ? seen.notes.length + seen.moreNotes : 0, after: seen?.after?.size ?? 0, cut: !!seen && seen.looked === 'all' && seen.end === null, fault }
        draw(Number.isInteger(open) && now.items[open] ? open : null); say(w.looked(name)); on(result); return result
    }
    /** All that can be opened, in order: the files, the notes, and what else stands after the end. */
    function itemsOf(s, from) {
        const z = s.zip, odd = x => [x.stuck && w[x.stuck], x.hidden && w.hidden(x.hidden), x.joiners > 3 && w.joiners(x.joiners)].filter(Boolean), out = (z?.files ?? []).map(f => ({ is: 'file', name: f.name, size: f.size, line: from === 'example' && Object.hasOwn(about, f.name) ? about[f.name] : '', odd: odd(f), it: f }))
        for (const n of s.notes) out.push({ is: 'note', name: n.name || w.kinds[n.kind], size: n.size, line: n.name ? w.kinds[n.kind] : '', odd: odd(n), it: n })
        const a = s.after, rest = a ? a.size - (z?.place === 'after' ? z.size : 0) : 0; if (rest > 0) out.push({ is: 'after', name: w.other(size(rest)), size: rest, line: w.afterKind[a.kind] ?? w.unknownBytes, odd: odd(a), it: a })
        return out
    }
    const mark = x => x.is === 'file' ? (/\.([a-z0-9]{1,4})$/i.exec(x.name)?.[1] ?? '?').toUpperCase() : x.is === 'note' ? 'i' : '+'

    // ---------------------------------------------------------------- the picture
    function stage(open) {
        const { seen: s, name, blob, items, shown } = now, files = items.filter(x => x.is === 'file'), some = files.length ? [...new Set([open !== null && items[open].is === 'file' ? open : 0, ...files.keys()])].slice(0, 5).sort((a, b) => b - a) : []
        const sheets = some.map((i, j) => { const far = some.length - j, on = i === open, x = h('div', { class: on ? 'si-sheet si-out' : 'si-sheet', 'aria-hidden': 'true' }, h('span', { text: files[i].name })); x.style.transform = `translateX(${far * 9 + (on ? 26 : 0)}px) rotate(${far * 1.7 + (on ? 3 : 0)}deg)`; return x })
        const none = () => h('div', { class: 'si-none' }, h('b', { text: (s?.kind ?? '?').toUpperCase() }), h('p', { text: w.noShow })); let face = none(); if (shown) { const img = face = h('img', { src: shown, alt: w.alt }); img.addEventListener('error', () => img.replaceWith(none())) }
        const picture = s?.looked === 'all', notes = s ? s.notes.reduce((a, n) => a + n.size, 0) : 0, behind = picture && s.end ? blob.size - s.end : 0, part = behind || (picture ? notes : 0), bar = h('div', { class: 'si-bar', 'aria-hidden': 'true' }, h('i'), part > 0 && h('i', { class: 'si-part' })); bar.firstChild.style.flexGrow = Math.max(1, blob.size - part); if (part) bar.lastChild.style.flexGrow = part
        return h('section', { class: 'si-stage', 'aria-label': w.stage }, h('div', { class: 'si-fan' }, sheets, face), h('h2', { text: name }), bar, h('div', { class: 'si-legend' }, h('span', { text: (picture ? w.size : w.sizeFile)(size(blob.size - part)) }), part > 0 && h('span', { class: 'si-part', text: (behind ? w.behind : w.within)(size(part)) })),
            s && h('details', { class: 'si-number' }, h('summary', { text: w.number }), h('code', { text: `SHA-256 ${s.sha256}` })), row(button(w.another, () => { clear(); begin(true) })))
    }

    // ---------------------------------------------------------------- what is in it
    const top = (number, head, text) => h('div', { class: 'si-sum' }, h('strong', { text: String(number) }), h('div', {}, h('h2', { id: `${id}-head`, tabindex: '-1', text: head }), h('p', { text })))
    const list = items => h('ul', { class: 'si-list' }, items.map(x => h('li', {}, h('button', { type: 'button', 'data-i': now.items.indexOf(x), on: () => draw(now.items.indexOf(x), true) }, h('span', { class: 'si-mark', 'aria-hidden': 'true', text: mark(x) }), h('span', { class: 'si-name' }, h('b', {}, h('bdi', { text: x.name })), x.line && h('small', { text: x.line })), h('small', { text: size(x.size) }), x.odd.map(o => h('span', { class: 'si-odd', text: o }))))))
    function panel() {
        const { seen: s, fault, items, from, blob } = now, box = (...x) => h('section', { class: 'si-panel' }, ...x)
        if (fault) return box(top('?', fault === 'large' ? w.large : w.broken, fault === 'large' ? w.large2 : w.broken2), row(button(w.choose, choose, true)))
        const z = s.zip, of = is => items.filter(x => x.is === is), files = of('file'), notes = of('note'), after = of('after'), picture = s.looked === 'all', cut = picture && s.end === null, broken = !z && s.after?.kind === 'zip', count = notes.length + s.moreNotes + after.length, total = files.length + (z?.more ?? 0)
        const head = total ? top(total, (picture ? w.files : s.kind === 'zip' ? w.inZip : w.inFile)(total), picture ? w.files2 : w.onlyZip) : cut ? top('?', w.cut, w.cut2) : broken ? top('?', w.halfZip, w.halfZip2) : count ? top(count, w.things(count), w.things2) : picture ? top(z?.state === 'zip64' ? '?' : 0, w.none, z?.state === 'zip64' ? w.zip64 : w.none2) : top(z?.state === 'zip64' ? '?' : 0, w.noneFile, w.onlyZip)
        const odd = z ? [z.state === 'zip64' && (total || count || !picture) && w.zip64, z.others && w.others(z.others), z.emptyAtEnd && w.emptyAtEnd, !z.whole && z.state === 'read' && w.notWhole].filter(Boolean) : [], camera = photo && notes.some(x => PERSONAL.includes(x.it.kind)), all = z?.state === 'read' && z.whole && !z.others && !z.emptyAtEnd && files.length > 1
        const also = [!picture ? null : !total && z?.state !== 'zip64' && !cut && !broken && h('li', { text: w.noFiles }), picture && !cut && !notes.length && h('li', { text: w.noNotes }), picture && !cut && !after.length && h('li', { text: w.noAfter }), cut && h('li', { class: 'si-ask', text: w.unknownFiles }), !total && !count && h('li', { class: 'si-ask', text: w.cannot })].filter(Boolean)
        return box(head, now.extra, cut && total > 0 && warn(w.cut + '.', w.cutMore2), odd.map(x => warn('', x)), files.length > 0 && list(files), z && (z.more || z.folders) ? h('p', { class: 'si-soft', text: [z.more && w.moreFiles(z.more), z.folders && w.folders(z.folders)].filter(Boolean).join(' ') }) : null, all && row(button(w.saveAll, async () => { try { save(await onlyZip(blob), `${now.name.replace(/\.[^.]*$/, '')}.zip`) } catch { say(w.saveFault) } })),
            notes.length > 0 && h('div', { class: 'si-group' }, h('h3', { text: w.notes }), list(notes), s.moreNotes ? h('p', { class: 'si-soft', text: w.moreNotes(s.moreNotes) }) : null), camera && row(button(photoWords, () => photo(blob, now.name), !total)), after.length > 0 && h('div', { class: 'si-group' }, h('h3', { text: w.after }), list(after)),
            also.length > 0 && h('div', { class: 'si-group' }, h('h3', { text: also.every(x => x.className === 'si-ask') ? w.unsure : w.also }), h('ul', { class: 'si-also' }, also)), cut && !total && [warn(w.cutMore, w.cutMore2), row(button(w.choose, choose, true))], !cut && !total && from === 'paste' && [warn(w.pasted, w.pasted2), row(button(w.saved, choose, true))], broken && warn('', w.cutMore2), (total > 0 || notes.some(x => x.it.text)) && warn(w.say, w.say2))
    }

    // ---------------------------------------------------------------- one of them, beside the list
    function reader(i) {
        const x = now.items[i], mine = now, place = h('div'), foot = h('div'), back = () => { draw(null, false); body.querySelector(`[data-i="${i}"]`)?.focus() }, still = () => now === mine && place.isConnected
        const text = (t, name) => { const md = /\.(md|markdown)$/i.test(name) && !now.raw ? markdown(t) : null, can = /\.(md|markdown)$/i.test(name); place.append(md ? h('div', { class: 'si-text si-md', tabindex: '0', role: 'region', 'aria-label': w.text }, md) : h('pre', { class: 'si-text', tabindex: '0', role: 'region', 'aria-label': w.text, text: t }), ...(can ? [row(button(now.raw ? w.easy : w.source, e => { now.raw = !now.raw; draw(i); body.querySelector('[data-si=raw]')?.focus() }, false, { 'data-si': 'raw' }))] : [])) }
        const soft = (...t) => place.append(h('p', { class: 'si-soft', text: t.filter(Boolean).join(' ') })), saver = get => foot.prepend(button(w.save, async () => { try { save(await get(), x.is === 'file' ? x.name : x.is === 'note' ? 'note.txt' : 'after.bin') } catch { say(w.saveFault) } }, true)), odd = [...x.odd]; const oddly = h('div', {}, odd.map(o => warn('', o)))
        foot.className = 'si-row'; if (i > 0) foot.append(button(w.before, () => draw(i - 1, true))); if (i < now.items.length - 1) foot.append(button(w.next, () => draw(i + 1, true)))
        if (x.is === 'file' && !x.it.stuck) (async () => {
            try {
                let got = await openFile(mine.blob, x.it); if (PICTURES[got.kind] && got.cut) got = await openFile(mine.blob, x.it, { most: SHOWN }); let drawn = false
                if (PICTURES[got.kind] && !got.cut) { const p = await look(new Blob([got.bytes])).catch(() => null); drawn = !!p && fits(p) }
                if (!still()) return; if (got.honest === false) oddly.append(warn('', w.dishonest)); if (got.hidden && !x.it.hidden) oddly.append(warn('', w.hidden(got.hidden))); if (got.joiners > 3) oddly.append(warn('', w.joiners(got.joiners)))
                if (drawn) { soft(size(x.size) + '.', w.asPicture); const img = h('img', { class: 'si-picture', src: url(new Blob([got.bytes], { type: PICTURES[got.kind] })), alt: x.name }); img.addEventListener('error', () => img.replaceWith(h('p', { text: w.noShow }))); place.append(img) } else if (got.text === null) soft(size(x.size) + '.', w.notText); else if (!got.size) soft(w.emptyFile); else { soft(size(x.size) + '.', w.asText, got.cut && w.cutText); text(got.text, x.name) }
                if (PICTURES[got.kind] || got.kind === 'zip') place.append(row(button(w.inside, async () => { try { const all = await openFile(mine.blob, x.it, { most: LIMITS.file }); see(new Blob([all.bytes]), { name: x.name.split(/[/\\]/).pop(), from: 'page' }) } catch { say(w.saveFault) } })))
                saver(async () => { const all = await openFile(mine.blob, x.it, { most: LIMITS.file }); if (all.honest === null) throw new Error('cut'); return new Blob([all.bytes]) })
            } catch (e) { if (still()) oddly.append(warn('', e instanceof SeeFault && w[e.code] || w.damaged)) }
        })()
        else if (x.is === 'note') { soft(size(x.size) + '.', x.line, x.it.kind === 'exif' && w.exif, x.it.text !== null && w.asText, x.it.cut && w.cutText); if (x.it.text) text(x.it.text, ''); if (PERSONAL.includes(x.it.kind) && photo) place.append(row(button(photoWords, () => photo(mine.blob, mine.name), true))) }
        else if (x.is === 'after') { soft(`${x.line}.`, x.it.text !== null && w.asText, x.it.cut && w.cutText); if (x.it.text) text(x.it.text, ''); saver(async () => mine.blob.slice(x.it.from)) }
        return h('section', { class: 'si-panel si-reader' }, h('div', { class: 'si-title' }, button(`← ${w.all}`, back), h('h2', { id: `${id}-head`, tabindex: '-1' }, h('bdi', { text: x.name }))), oddly, place, foot)
    }
    /** Always as bytes: a browser that opens it does not take it for a page. */
    function save(blob, name) { const a = h('a', { download: plain(name.split(/[/\\]/).pop()).text.replace(/[\ufffd<>:"|?*]/g, '_').replace(/^\.+/, '_').slice(-120) || 'file' }); a.href = URL.createObjectURL(new Blob([blob], { type: 'application/octet-stream' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000) }
    function draw(i, focus = true) {
        free(); body.replaceChildren(h('div', { class: 'si-halves' }, stage(i), i === null ? panel() : reader(i)))
        if (focus) { const p = body.querySelector('.si-panel'); body.querySelector(`#${id}-head`).focus({ preventScroll: true }); if (i !== null && p.getBoundingClientRect().top > 0 && matchMedia('(max-width: 939px)').matches || p.getBoundingClientRect().top < 0) (i === null ? body : p).scrollIntoView({ block: 'start' }) }
    }


    // ---------------------------------------------------------------- the whole page: drop and paste
    if (keys) {
        const o = { signal: gone.signal }, file = e => [...e.dataTransfer?.types ?? []].includes('Files'), over = v => root.classList.toggle('si-over', v)
        addEventListener('dragover', e => { if (file(e)) { e.preventDefault(); over(true) } }, o); addEventListener('dragleave', e => { if (!e.relatedTarget) over(false) }, o)
        addEventListener('drop', e => { if (!file(e)) return; e.preventDefault(); over(false); const f = e.dataTransfer.files[0]; if (f) see(f, { name: f.name, from: 'file' }) }, o); addEventListener('paste', e => { const f = e.clipboardData?.files[0]; if (f) { e.preventDefault(); see(f, { name: f.name, from: 'paste' }) } }, o)
    }
    begin()
    return { look: see, example, reset() { clear(); begin() }, end() { gone.abort(); turn++; clear(); now = null; root.classList.remove('si', 'si-over'); root.replaceChildren() } }
}
