/* markdown.mjs: Markdown of a stranger as elements. After briefing: website/assets/app/markdown.js of SGit Send, smaller. Every element is made here, with createElement and text: HTML in the file stays text.
 * A link stays words, with its address behind it, and leads nowhere. A picture stays its words, and nothing is loaded. Where the next of each mark stands is looked for once and remembered: a file made to be slow is not slow.
 *   markdown(text)  ->  a DocumentFragment, or null when it is above the limits (then show it as it was written) */
const ELEMENTS = 20000, DEPTH = 6, COLUMNS = 40
export function markdown(text) {
    let count = 0; const made = (tag, ...inside) => { if (++count > ELEMENTS) throw new RangeError('many'); const x = document.createElement(tag); x.append(...inside); return x }
    function inline(s, out, deep = 0) {
        let plain = '', i = 0; const next = new Map(), flush = () => { if (plain) { out.append(plain); plain = '' } }, close = (mark, from) => { let at = next.get(mark); if (at === undefined || at >= 0 && at < from) next.set(mark, at = s.indexOf(mark, from)); return at > from ? at : -1 }
        while (i < s.length) {
            const c = s[i], two = s.slice(i, i + 2); let end
            if (c === '\\' && /[\\`*_[\]()#+\-.!>|~]/.test(s[i + 1] ?? '')) { plain += s[i + 1]; i += 2; continue }
            if (c === '`') { let n = 1; while (s[i + n] === '`' && n < 3) n++; if ((end = close('`'.repeat(n), i + n)) > 0) { flush(); out.append(made('code', s.slice(i + n, end))); i = end + n; continue } }
            if (deep < DEPTH && (two === '**' || two === '__' || two === '~~') && /\S/.test(s[i + 2] ?? '') && (end = close(two, i + 2)) > 0) { flush(); const x = made(two === '~~' ? 'del' : 'strong'); inline(s.slice(i + 2, end), x, deep + 1); out.append(x); i = end + 2; continue }
            if (deep < DEPTH && (c === '*' || c === '_') && /[^\s*_]/.test(s[i + 1] ?? '') && !(c === '_' && /\w/.test(s[i - 1] ?? '')) && (end = close(c, i + 1)) > 0 && s[end - 1] !== ' ') { flush(); const x = made('em'); inline(s.slice(i + 1, end), x, deep + 1); out.append(x); i = end + 1; continue }
            if (c === '[' || two === '![') { const at = i + (c === '!' ? 2 : 1), mid = close('](', at); if (mid > 0 && (end = close(')', mid + 2)) > 0) { const words = s.slice(at, mid), to = s.slice(mid + 2, end).trim(); flush(); const x = made('span'); x.className = 'si-link'; if (deep < DEPTH) inline(words, x, deep + 1); else x.append(words); out.append(x); if (to && to !== words) { const a = made('bdi', ` (${to})`); a.className = 'si-to'; out.append(a) } i = end + 1; continue } }
            plain += c === '\n' ? ' ' : c; i++
        }
        flush()
    }
    const ITEM = /^( {0,12})([-*+]|\d{1,9}[.)])\s+(.*)$/, HEAD = /^ {0,3}(#{1,6})\s+(.*)$/, FENCE = /^ {0,3}(`{3,}|~{3,})/, RULE = line => line.length < 200 && /^ {0,3}([-*_])( *\1){2,} *$/.test(line), LINE = line => line.length < 1000 && line.includes('-') && line.includes('|') && /^[\s|:-]+$/.test(line)
    const cells = row => { let r = row.trim(); if (r.startsWith('|')) r = r.slice(1); if (r.endsWith('|') && !r.endsWith('\\|')) r = r.slice(0, -1); return r.split(/(?<!\\)\|/).slice(0, COLUMNS).map(c => c.trim().replaceAll('\\|', '|')) }
    function blocks(lines, out, depth) {
        for (let i = 0; i < lines.length;) {
            const line = lines[i]; let m; if (!line.trim()) { i++; continue }
            if ((m = FENCE.exec(line))) { const code = []; i++; while (i < lines.length && !lines[i].trimStart().startsWith(m[1])) code.push(lines[i++]); i++; out.append(made('pre', made('code', code.join('\n')))); continue }
            if ((m = HEAD.exec(line))) { const x = made(`h${Math.min(6, m[1].length + 2)}`); inline(m[2].replace(/\s#{1,20}\s*$/, ''), x); out.append(x); i++; continue }
            if (RULE(line)) { out.append(made('hr')); i++; continue }
            if (/^ {0,3}>/.test(line)) { const inner = []; while (i < lines.length && /^ {0,3}>/.test(lines[i])) inner.push(lines[i++].replace(/^ {0,3}> ?/, '')); const x = made('blockquote'); if (depth < DEPTH) blocks(inner, x, depth + 1); else x.append(inner.join('\n')); out.append(x); continue }
            if ((m = ITEM.exec(line))) {
                const deep = m[1].length, ordered = /\d/.test(m[2]), list = made(ordered ? 'ol' : 'ul'); if (ordered && parseInt(m[2], 10) !== 1) list.start = parseInt(m[2], 10)
                while (i < lines.length && (m = ITEM.exec(lines[i])) && m[1].length === deep && /\d/.test(m[2]) === ordered) {
                    const body = [m[3]], pad = /^ */; i++; while (i < lines.length && lines[i].trim() && pad.exec(lines[i])[0].length > deep) body.push(lines[i++])
                    const x = made('li'); inline(body[0], x); if (body.length > 1) { const least = Math.min(...body.slice(1).map(l => pad.exec(l)[0].length)), rest = body.slice(1).map(l => l.slice(least)); if (depth < DEPTH) blocks(rest, x, depth + 1); else x.append(rest.join('\n')) } list.append(x)
                    let k = i; while (k < lines.length && !lines[k].trim()) k++; const next = k > i && ITEM.exec(lines[k] ?? ''); if (next && next[1].length === deep) i = k          // an empty line between two points of one list
                }
                out.append(list); continue
            }
            if (line.includes('|') && LINE(lines[i + 1] ?? '')) {
                const head = cells(line), table = made('table'), row = (c, tag) => { const tr = made('tr'); for (let k = 0; k < head.length; k++) { const x = made(c[k] ? tag : 'td'); inline(c[k] ?? '', x); tr.append(x) } return tr }
                table.append(made('thead', row(head, 'th'))); const body = made('tbody'); i += 2; while (i < lines.length && lines[i].includes('|')) body.append(row(cells(lines[i++]), 'td')); table.append(body); const wrap = made('div', table); wrap.className = 'si-table'; wrap.tabIndex = 0; out.append(wrap); continue
            }
            const para = [line]; i++; while (i < lines.length && lines[i].trim() && !HEAD.test(lines[i]) && !FENCE.test(lines[i]) && !ITEM.test(lines[i]) && !/^ {0,3}>/.test(lines[i]) && !RULE(lines[i]) && !(lines[i].includes('|') && LINE(lines[i + 1] ?? ''))) para.push(lines[i++])
            const x = made('p'); inline(para.join('\n'), x); out.append(x)
        }
    }
    const out = document.createDocumentFragment(); try { blocks(text.split('\n'), out, 0) } catch (e) { if (e instanceof RangeError) return null; throw e } return out
}
