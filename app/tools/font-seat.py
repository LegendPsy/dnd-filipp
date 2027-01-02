#!/usr/bin/env python3
"""Цифры ровно посередине своей строки: python3 tools/font-seat.py skins/classes/fonts/ИМЯ-*.woff2 (нужны fonttools и brotli).

У каждого шрифта цифры стоят в строке по-своему: у одного на 9 % ниже середины, у другого на 9 % выше. Кнопка ставит посередине
СТРОКУ, поэтому на 24 точках число съезжало на 2, а у всех скинов по-разному. Здесь в самом файле сдвигается строка вокруг букв:
высота строки прежняя, рисунок букв не тронут. В стилях этого не сделать: ascent-override айфон не понимает.
Файлы одного шрифта (кириллица и латиница) давать вместе: строка у них обязана быть одна. Держит tests/ui/text-seat.test.js.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen

fonts = [(f, TTFont(f)) for f in sys.argv[1:]]


def high(t):
    """Высота цифр (нет цифр: заглавной) в долях шрифта."""
    cmap, glyphs = t.getBestCmap(), t.getGlyphSet()
    for ch in '0Н':
        if ord(ch) in cmap:
            pen = BoundsPen(glyphs)
            glyphs[cmap[ord(ch)]].draw(pen)
            return (pen.bounds[1] + pen.bounds[3]) / t['head'].unitsPerEm, ch
    return None, None


mid = next((m for m, ch in map(high, (t for _, t in fonts)) if ch == '0'), None)
if mid is None:
    sys.exit('среди файлов нет ни одного с цифрами')
for f, t in fonts:
    u, h, o = t['head'].unitsPerEm, t['hhea'], t['OS/2']
    tall = h.ascent - h.descent
    up = round((tall + mid * u) / 2)
    h.ascent = o.sTypoAscender = up
    h.descent = o.sTypoDescender = up - tall
    o.usWinAscent, o.usWinDescent = up, tall - up
    t.flavor = 'woff2'
    t.save(f)
    print(f, f'строка +{up / u:.3f} −{(tall - up) / u:.3f}')
