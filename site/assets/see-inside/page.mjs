// The page around the viewer of cl-1.send.tools: a headline that follows the file, and our own pictures to look into. Nothing is sent. Apache 2.0.
import { seeInside } from './viewer/viewer.mjs'
import { words } from './viewer/words.mjs'
const $ = i => document.getElementById(i), n = (x, one, many) => x === 1 ? one : many
const CHAT = { 'START-HERE.md': 'What your agent reads first', 'POLICY.md': 'What is open, and what stays closed', 'HOW-WE-WORK.md': 'How the two of you work together', 'CARDS.md': 'The two cards that it shows you', 'WHAT-WE-PROTECT.md': 'What we protect, and why', 'CHECK-YOUR-ENVIRONMENT.md': 'How it looks at its own tools', 'SWITCHES.md': 'The real switches in the app, for you', 'TRY-IT.md': 'Tests that you can do', 'SHORT.txt': 'The same, short, for a settings field', 'policy.json': 'The same, for a program', 'LICENCE.txt': 'You may use and change it' }
const OURS = [
    { file: '/assets/just-a-chat/just-a-chat__claude.png', thumb: '/assets/just-a-chat/claude-top.webp', title: 'Just a chat, for Claude', line: 'Asks it to keep everything closed that a talk does not need.' },
    { file: '/assets/just-a-chat/just-a-chat__chatgpt.png', thumb: '/assets/just-a-chat/chatgpt-top.webp', title: 'Just a chat, for ChatGPT', line: 'The same, with the tools and the switches of ChatGPT.' },
    { file: '/assets/starter/riskmandate-starter.png', thumb: '/assets/see-inside/starter-top.webp', title: 'What can your agent do?', line: 'Your agent asks you what you want, one thing at a time.' },
]
/** The words of the headline for a result of the viewer. It says what was found, and never that a picture is clean. */
export function headline(r) {
    const files = r.files.length + (r.more ?? 0), looked = ['png', 'jpeg', 'webp'].includes(r.kind)
    if (r.fault) return ['We could not read this file.', r.fault === 'large' ? 'It is larger than 50 MB.' : 'That does not say that nothing is in it.']
    if (files) return [`Your agent gets ${files} ${n(files, 'file', 'files')}.`, 'Read them below, before you give the saved picture to an agent.']
    if (r.from === 'paste') return ['Pasted, nothing came along.', 'A picture that is pasted has mostly lost what was behind it. That says nothing about the saved file: choose that one, and look again.']
    if (r.cut) return ['It is cut, or damaged.', 'So we can not say what was behind it.']
    if (!looked) return ['We found no files in it.', 'In a file of this kind we only look for a ZIP.']
    if (r.notes || r.after) return ['We found no files, but something else.', 'Notes, or data after the end of the picture. Look below.']
    return ['We found nothing behind it.', 'No files, no notes, and nothing after its end. A message that is hidden in the colours is not found here.']
}
const first = [$('get').textContent, $('lead').textContent], name = x => x.file.split('/').pop()
const get = x => async () => { const r = await fetch(x.file); if (!r.ok) throw new Error('not there'); return r.blob() }
const show = r => { const [a, b] = r ? headline(r) : first; $('get').textContent = a; $('lead').textContent = b }
// Inside somebody else's page it does not start: nothing listens for a drop or a paste there (cl-1.security.semgrep, 30 December 2026)
if (window.top !== window.self) {
    const a = document.createElement('a'); a.href = location.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open this page on its own'
    $('see').replaceChildren(a)
} else seeInside($('see'), { words: words.en, about: CHAT, on: show, examples: OURS.map(x => ({ name: name(x), title: x.title, line: x.line, thumb: x.thumb, get: get(x) })) })
