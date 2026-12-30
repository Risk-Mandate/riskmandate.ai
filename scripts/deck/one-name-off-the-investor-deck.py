# one-name-off-the-investor-deck.py: the investor deck without a person who has left the team.
#
#   python3 scripts/deck/one-name-off-the-investor-deck.py <deck-of-18.pdf> <out.pdf>
#
# Every glyph of the deck is an outlined path (see relabel-investor-deck-footer.py). On the first and the last
# slide the paths of the first name are taken out of the file, and the ones after it move left. The slide about
# the team is taken out whole. Nothing else is touched. Written 30 December 2026 for v1.41.27; the counts that it
# asserts are the ones of the v3 deck with 18 slides, so it stops on any other file.
import re, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject
SRC, OUT = sys.argv[1], sys.argv[2]
code = open(__file__.replace('one-name-off-the-investor-deck', 'relabel-investor-deck-footer')).read()
exec(code[code.index('def fills'):code.index('# source glyphs')])
r = PdfReader(SRC); assert len(r.pages) == 18, len(r.pages)
w = PdfWriter()
for pi, page in enumerate(r.pages):
    if pi == 15: continue                                    # the team
    w.add_page(page); p = w.pages[-1]
    if pi not in (0, 17): continue
    toks = p.get_contents().get_data().decode('latin1').split()
    line = sorted((g for g in fills(toks) if 122 < g['y0'] < 135 and g['y1'] < 139), key=lambda g: g['s'])
    total, gone = ((62, 27), (21, 12))[pi == 17]
    assert len(line) == total, (pi, len(line))
    assert [g['x0'] for g in line] == sorted(g['x0'] for g in line), pi
    first, keep, last = line[0], line[gone], line[-1]
    dx = keep['x0'] - first['x0']
    head, tail = toks[:first['s']], toks[last['e'] + 1:]
    data = ' '.join(head + ['q', '1', '0', '0', '1', f'{-dx:.4f}', '0', 'cm'] + toks[keep['s']:last['e'] + 1] + ['Q'] + tail)
    s = DecodedStreamObject(); s.set_data(data.encode('latin1'))
    p[NameObject('/Contents')] = w._add_object(s.flate_encode())
w.add_metadata({k: v for k, v in (r.metadata or {}).items() if isinstance(v, str)})
w.compress_identical_objects(remove_identicals=True, remove_orphans=True)
w.write(OUT); print(len(w.pages), 'slides')
