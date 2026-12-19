"""Официальный PDF SRD 5.1 (CC-BY, 2023) -> главы markdown в app/srd/5.1, слово в слово.

Нужны Python 3 и pdfplumber. PDF в репозиторий не кладётся (путь и сумма в SOURCE.json).

    python3 -I tools/srd-pdf-to-md.py SRD_CC_v5.1.pdf srd/5.1

Как читается PDF:
- страница в две колонки: сначала левая, потом правая; таблица во всю ширину (её строки
  залиты цветом поперёк середины страницы) идёт отдельной полосой по своему месту;
- уровень заголовка по шрифту: GillSans 25.9 -> #, 18 -> ##, 13.9 -> ###, 12 -> ####;
  Calibri-Bold 12 -> имя существа #### (если под ним строка «размер, тип») или название
  таблицы **жирным**; Calibri-Bold 10.8 («Actions») -> #####;
- жирный, курсив, жирный курсив внутри текста -> **…**, _…_, ***…***;
- абзац кончается, если первое слово следующей строки влезло бы в конец этой строки,
  если следующая строка с красной строки (кроме висячего отступа), или если строка
  начинается жирным словом;
- таблица: строки шрифтом Calibri мельче 9.5 с заливкой строк или с промежутками между
  ячейками; колонки по краям заливки (или по пустым полосам между словами), строки по
  заливке и по первой колонке; продолжение таблицы в следующей колонке или странице
  склеивается с ней. Таблицы пишутся html, как в 5.2.1.
Слова не правятся. Знаки: составной дефис PDF («-\\xad‐‑») -> «-», черта таблиц «̶» -> «—»,
«ʼ» -> «’», пробельные знаки -> пробел, лигатуры -> буквы.
"""
import html
import os
import re
import sys
from collections import defaultdict

import pdfplumber

TAN = (0.933, 0.925, 0.882)
GRAY = (0.949, 0.949, 0.949)
MID = 306.0
MARGIN = {0: 57.6, 1: 328.56}
RIGHT = {0: 281.5, 1: 554.5}  # где Word переносил строку (по самому PDF)
FOOTER_TOP = 740.0

CHAR_MAP = {'-\xad‐‑': '-', '-\xad‐': '-', '̶': '—', 'ʼ': '’', '\ufb00': 'ff', '\ufb01': 'fi',
            '\ufb02': 'fl', '\ufb03': 'ffi', '\ufb04': 'ffl'}

# Где начинается новый файл: (уровень, заголовок) -> имя файла
FILES = [
    (1, 'Legal Information', 'legal.md'),
    (1, 'Races', 'races.md'),
    (1, 'Barbarian', 'classes.md'),
    (1, 'Beyond 1st Level', 'beyond-1st-level.md'),
    (1, 'Equipment', 'equipment.md'),
    (1, 'Feats', 'feats.md'),
    (1, 'Using Ability Scores', 'using-ability-scores.md'),
    (1, 'Spellcasting', 'spellcasting.md'),
    (2, 'Spell Descriptions', 'spells.md'),
    (2, 'Traps', 'gameplay-toolbox.md'),
    (1, 'Magic Items', 'magic-items.md'),
    (1, 'Monsters', 'monsters.md'),
    (2, 'Monsters (A)', 'monsters-A-Z.md'),
    (1, 'Appendix PH-A: Conditions', 'conditions.md'),
    (1, 'Appendix PH-B: Fantasy-Historical Pantheons', 'pantheons.md'),
    (1, 'Appendix PH-C: The Planes of Existence', 'planes.md'),
    (1, 'Appendix MM-A: Miscellaneous Creatures', 'creatures.md'),
    (1, 'Appendix MM-B: Nonplayer Characters', 'npcs.md'),
]
SKIP_PAGES = {2}  # «(This page intentionally left blank)»
ONE_COLUMN = {1}  # страница в одну колонку (правовая)


# ---------------------------------------------------------------- знаки и слова

def font_info(name):
    base = name.split('+', 1)[-1]
    if base.startswith('GillSans'):
        fam = 'G'
    elif base.startswith('Symbol'):
        fam = 'Sym'
    elif base.startswith('Calibri') or base.startswith('HiraKaku') or base.startswith('Scala'):
        fam = 'Ca'
    else:
        fam = 'Cm'
    bold = 'Bold' in base
    ital = 'Italic' in base or 'Ita' in base.split('-')[-1]
    style = ('b' if bold else '') + ('i' if ital else '')
    if fam == 'G':
        style = ''
    return fam, style, base


class Word:
    __slots__ = ('segs', 'x0', 'x1', 'top', 'bottom', 'size', 'fam', 'base', 'gap', 'nb')

    def __init__(self, c):
        self.segs = []
        self.x0, self.x1, self.top, self.bottom = c['x0'], c['x1'], c['top'], c['bottom']
        self.size = round(c['size'], 1)
        self.fam, _, self.base = font_info(c['fontname'])
        self.gap = 0.0  # расстояние от прошлого слова строки
        self.nb = False  # за словом неразрывный пробел

    @property
    def text(self):
        return ''.join(t for t, _ in self.segs)

    def add(self, t, style, c):
        if self.segs and self.segs[-1][1] == style:
            self.segs[-1] = (self.segs[-1][0] + t, style)
        else:
            self.segs.append((t, style))
        self.x1 = max(self.x1, c['x1'])
        self.top = min(self.top, c['top'])
        self.bottom = max(self.bottom, c['bottom'])


class Line:
    def __init__(self, words, col, page):
        self.words = words
        self.col = col
        self.page = page
        self.x0 = words[0].x0
        self.x1 = words[-1].x1
        self.top = min(w.top for w in words)
        self.bottom = max(w.bottom for w in words)
        self.tan = False
        self.gray = False
        self.margin = MARGIN.get(col, 0.0)

    @property
    def text(self):
        return ' '.join(w.text for w in self.words)

    def font(self):
        w = next((w for w in self.words if w.fam != 'Sym'), self.words[0])
        return w.fam, w.size, w.base

    def max_gap(self):
        return max([w.gap for w in self.words[1:]] or [0])


def norm(t):
    if t in CHAR_MAP:
        return CHAR_MAP[t]
    if t.strip() == '' or t == '\u2028':
        return ' '
    return t


def words_of(chars):
    """Знаки одной строки -> слова. Пробел PDF или большой промежуток разрывают слово."""
    chars = sorted(chars, key=lambda c: c['x0'])
    out = []
    cur = None
    last_x1 = None
    for c in chars:
        t = norm(c['text'])
        if t == ' ':
            # пробел, лежащий поверх буквы (отступ строки), слово не рвёт
            if last_x1 is None or c['x0'] >= last_x1 - 0.5:
                if cur is not None and c['text'] == '\xa0':
                    cur.nb = True
                cur = None
            continue
        gap = c['x0'] - last_x1 if last_x1 is not None else 0
        if cur is not None and gap > 0.1 * c['size']:
            cur = None
        if cur is None:
            cur = Word(c)
            cur.gap = gap if out else 0
            if out:
                cur.gap = c['x0'] - out[-1].x1
            out.append(cur)
        _, style, _ = font_info(c['fontname'])
        cur.add(t, style, c)
        last_x1 = c['x1']
    return out


def cluster_lines(chars):
    """Знаки -> строки по высоте (середина знака)."""
    chars = sorted(chars, key=lambda c: (c['top'] + c['bottom']) / 2)
    groups = []
    for c in chars:
        m = (c['top'] + c['bottom']) / 2
        if groups and m - groups[-1][0] <= 3.0:
            groups[-1][1].append(c)
        else:
            groups.append([m, [c]])
    return [g[1] for g in groups]


def color(r):
    c = r.get('non_stroking_color')
    if isinstance(c, (list, tuple)) and len(c) == 3:
        return tuple(round(v, 3) for v in c)
    return None


def page_lines(page, pn):
    """Строки страницы в порядке чтения."""
    chars = [c for c in page.chars if c['top'] < FOOTER_TOP]
    rects = page.rects
    tan = [r for r in rects if color(r) == TAN]
    gray = [r for r in rects if color(r) == GRAY]

    # полосы во всю ширину: ряд залитых ячеек таблицы идёт поперёк середины страницы
    rows = defaultdict(list)
    for r in tan:
        rows[round(r['top'])].append(r)
    wide = []
    for top, rs in rows.items():
        rs.sort(key=lambda r: r['x0'])
        chain = [rs[0]['x0'], rs[0]['x1']]
        for r in rs[1:] + [None]:
            if r is not None and r['x0'] <= chain[1] + 2:
                chain[1] = max(chain[1], r['x1'])
                continue
            if chain[0] < MID - 6 and chain[1] > MID + 6:
                wide.append((min(x['top'] for x in rs), max(x['bottom'] for x in rs)))
            if r is not None:
                chain = [r['x0'], r['x1']]
    full = []
    for t, b in sorted(wide):
        if full and t <= full[-1][1] + 14:
            full[-1][1] = max(full[-1][1], b)
        else:
            full.append([t, b])

    def is_table_font(cs):
        return all(font_info(c['fontname'])[0] == 'Ca' and c['size'] < 12.5 for c in cs if norm(c['text']) != ' ')

    if full:
        allines = cluster_lines(chars)
        for b in full:
            # вверх: заголовок таблицы и строка названий колонок
            above = [g for g in allines if (g[0]['top'] + g[0]['bottom']) / 2 < b[0]]
            for g in reversed(above):
                m = min(c['top'] for c in g)
                if b[0] - max(c['bottom'] for c in g) > 22 or not is_table_font(g):
                    break
                b[0] = m - 0.5
            below = [g for g in allines if (g[0]['top'] + g[0]['bottom']) / 2 > b[1]]
            for g in below:
                if min(c['top'] for c in g) - b[1] > 6 or not is_table_font(g):
                    break
                if any(c['size'] > 9.5 for c in g):
                    break
                b[1] = max(c['bottom'] for c in g) + 0.5

    def in_full(c):
        m = (c['top'] + c['bottom']) / 2
        for i, b in enumerate(full):
            if b[0] <= m <= b[1]:
                return i
        return None

    regions = defaultdict(list)  # (ключ порядка) -> знаки
    for c in chars:
        i = in_full(c)
        m = (c['top'] + c['bottom']) / 2
        if pn in ONE_COLUMN:
            regions[(0, 1, 2)].append(c)
            continue
        if i is not None:
            regions[(i, 1, 2)].append(c)
        else:
            k = sum(1 for b in full if b[1] < m)
            col = 0 if (c['x0'] + c['x1']) / 2 < MID else 1
            regions[(k, 0, col)].append(c)
    out = []
    for key in sorted(regions):
        col = key[2]
        first = len(out)
        for g in cluster_lines(regions[key]):
            ws = words_of(g)
            if not ws:
                continue
            ln = Line(ws, col, pn)
            mid = (ln.top + ln.bottom) / 2
            ln.tan = any(r['top'] - 1 <= mid <= r['bottom'] + 1 and r['x0'] - 2 <= ln.x0 <= r['x1'] for r in tan)
            ln.gray = any(r['top'] - 1 <= mid <= r['bottom'] + 1 and r['x0'] - 2 <= ln.x0 <= r['x1'] for r in gray)
            out.append(ln)
        if col == 2 and out[first:]:
            m = min(l.x0 for l in out[first:])
            for l in out[first:]:
                l.margin = m
    return out, tan


# ---------------------------------------------------------------- разметка текста

def esc(t):
    return t.replace('\\', '\\\\').replace('*', '\\*').replace('_', '\\_').replace('<', '&lt;')


def runs_of(words):
    """Слова -> [(текст, стиль)] со склеенными пробелами."""
    runs = []
    for i, w in enumerate(words):
        for j, (t, s) in enumerate(w.segs):
            if j == 0 and i > 0:
                sep = ' '
                if runs:
                    pt, ps = runs[-1]
                    runs[-1] = (pt + sep, ps) if ps == s or s == '' else (pt, ps)
                    if not (ps == s or s == ''):
                        runs.append((sep, ''))
            if runs and runs[-1][1] == s:
                runs[-1] = (runs[-1][0] + t, s)
            else:
                runs.append((t, s))
    return runs


def md_runs(runs):
    out = []
    for k, (t, s) in enumerate(runs):
        if not s:
            out.append(esc(t))
            continue
        lead = t[:len(t) - len(t.lstrip(' '))]
        trail = t[len(t.rstrip(' ')):]
        core = t.strip(' ')
        if not core:
            out.append(t)
            continue
        mark = {'b': '**', 'i': '_', 'bi': '***'}[s]
        prev = (out[-1][-1:] if out else '') if not lead else ' '
        nxt = runs[k + 1][0][:1] if k + 1 < len(runs) and not trail else ' '
        if mark == '_' and (prev.isalnum() or nxt.isalnum()):
            mark = '*'
        if mark == '***' and (prev.isalnum() or nxt.isalnum()):
            mark = '***'
        out.append(lead + mark + esc(core) + mark + trail)
    s = ''.join(out)
    return re.sub(r' {2,}', ' ', s).strip()


def join_words(lines):
    """Строки абзаца -> одна цепочка слов; перенос после дефиса или тире склеивается без пробела."""
    words = []
    for ln in lines:
        ws = list(ln.words)
        if words and ws:
            a = words[-1].text
            b = ws[0].text
            if a.endswith('-') or a.endswith('—') or b.startswith('—'):
                last = words.pop()
                first = ws.pop(0)
                merged = Word.__new__(Word)
                merged.segs = list(last.segs)
                if a.endswith('-') and soft_hyphen(a, b):
                    t, st = merged.segs[-1]
                    merged.segs[-1] = (t[:-1], st)
                for t, s in first.segs:
                    if merged.segs and merged.segs[-1][1] == s:
                        merged.segs[-1] = (merged.segs[-1][0] + t, s)
                    else:
                        merged.segs.append((t, s))
                for a_ in ('x0', 'x1', 'top', 'bottom', 'size', 'fam', 'base', 'gap'):
                    setattr(merged, a_, getattr(last, a_))
                words.append(merged)
        words.extend(ws)
    return words


VOCAB = {}  # слова, встреченные внутри строки (не на переносе), строчными


def bare(t):
    return re.sub(r'[^\w-]', '', t.lower())


def soft_hyphen(a, b):
    """Дефис на конце строки только перенос, если слитное слово в документе встречается
    внутри строки, а с дефисом нет («thunder-» + «wave» -> thunderwave)."""
    left = re.sub(r'^.*?([\w-]+)$', r'\1', a)
    right = re.match(r'^[\w-]*', b).group(0)
    joined, hyph = bare(left[:-1] + right), bare(left + right)
    if not right or not left[:-1]:
        return False
    if VOCAB.get(joined, 0) > 0 and VOCAB.get(hyph, 0) == 0:
        SOFT.append(left + right)
        return True
    return False


SOFT = []


def plain(lines):
    return re.sub(r'\s+', ' ', ' '.join(ln.text for ln in lines)).strip()


# ---------------------------------------------------------------- виды строк

def kind(ln):
    fam, size, base = ln.font()
    if ln.words[0].text == '•':
        return 'bullet'
    if all(w.fam == 'G' for w in ln.words):
        return 'head'
    if fam == 'Ca' and base.startswith('Calibri-Bold') and not base.endswith('Italic') and size in (12.0, 10.8) \
            and all(w.base == base for w in ln.words):
        return 'head'
    if base.startswith('FKIMFO') or (fam == 'Ca' and size == 18.0):
        return 'head'
    if [w.text for w in ln.words] == ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']:
        return 'abil'
    if fam == 'Ca' and all(w.fam in ('Ca', 'Sym') for w in ln.words) and max(w.size for w in ln.words) < 9.5:
        return 'small'
    return 'prose'


def head_level(ln, nxt):
    fam, size, base = ln.font()
    if fam == 'G':
        return {25.9: 1, 18.0: 2, 13.9: 3, 12.0: 4}.get(size, 4)
    if size == 18.0:
        return 1
    if size == 10.8:
        return 5
    # Calibri-Bold 12: имя существа, если под ним строка «размер тип, мировоззрение» курсивом
    if nxt is not None and nxt.words[0].segs[0][1] == 'i' and nxt.font()[0] == 'Ca':
        return 4
    return 0  # название таблицы


# ---------------------------------------------------------------- таблицы

def table_columns(lines, tan):
    """Левые края колонок таблицы."""
    top = min(l.top for l in lines) - 2
    bot = max(l.bottom for l in lines) + 2
    x0 = min(l.x0 for l in lines) - 8
    x1 = max(l.x1 for l in lines) + 8
    rs = [r for r in tan if r['bottom'] > top and r['top'] < bot and r['x0'] >= x0 - 4 and r['x1'] <= x1 + 40]
    # пустые полосы между словами тела таблицы
    body = [l for l in lines if not all('b' in s for w in l.words for t, s in w.segs if re.search(r'\w', t))] or lines
    spans = sorted((w.x0, w.x1) for l in body for w in l.words)
    river = []
    end = None
    for a, b in spans:
        if end is None or a - end > 5:
            river.append(round(a))
            end = b
        else:
            end = max(end, b)
    edges = sorted({round(r['x0']) for r in rs} | set(river))
    # край колонки годится, только если ни одно слово тела его не пересекает
    bw = [w for l in body for w in l.words]
    edges = [e for e in edges if not any(w.x0 < e - 2 and w.x1 > e + 2 for w in bw)]
    merged = []
    for e in edges:
        if not merged or e - merged[-1] > 4:
            merged.append(e)
    # край без единого слова справа от него до следующего края не нужен
    keep = []
    for k, e in enumerate(merged):
        nxt = merged[k + 1] if k + 1 < len(merged) else 1e9
        if any(e - 2 <= w.x0 < nxt - 2 for w in bw):
            keep.append(e)
    # колонка, где слова есть только в одной строке таблицы, это перенос соседней ячейки
    rowsets = []
    for k, e in enumerate(keep):
        nxt = keep[k + 1] if k + 1 < len(keep) else 1e9
        rowsets.append({round(l.top) for l in body for w in l.words if e - 2 <= w.x0 + 1 < nxt - 2})
    if len(body) >= 3:
        keep = [e for k, e in enumerate(keep) if k == 0 or len(rowsets[k]) > 1]
    # тело таблицы короче шапки (таблица продолжается на следующей странице): колонки по шапке
    head = [l for l in lines if l not in body]
    hedges = sorted({round(ph[0].x0) for l in head for ph in phrases(l)})
    if len(body) <= 1 and len(hedges) > len(keep):
        keep = hedges
    return keep, rs


def col_of(w, cols):
    k = 0
    for i, e in enumerate(cols):
        if w.x0 + 1 >= e - 2:
            k = i
    return k


def extents(body, cols):
    """Ширина каждой колонки по словам тела таблицы."""
    ext = [[1e9, -1e9] for _ in cols]
    for ln in body:
        for w in ln.words:
            k = col_of(w, cols)
            ext[k][0] = min(ext[k][0], w.x0)
            ext[k][1] = max(ext[k][1], w.x1)
    for k, e in enumerate(ext):
        if e[0] > e[1]:
            e[0] = e[1] = cols[k]
    return ext


def head_col(x0, x1, ext):
    """Колонка для слова шапки: больше всего перекрытия, иначе ближайшая."""
    best, score = 0, -1e9
    for k, (a, b) in enumerate(ext):
        ov = min(x1, b) - max(x0, a)
        if ov <= 0:
            ov = -min(abs((x0 + x1) / 2 - (a + b) / 2), 1e6) / 1000
        if ov > score:
            best, score = k, ov
    return best


def cells_of(lines, cols, ext=None):
    cells = [[] for _ in cols]
    for ln in lines:
        per = defaultdict(list)
        for w in ln.words:
            per[head_col(w.x0, w.x1, ext) if ext else col_of(w, cols)].append(w)
        for k, ws in per.items():
            fake = Line(ws, ln.col, ln.page)
            cells[k].append(fake)
    return cells


def cell_md(lines, head=False):
    if not lines:
        return ''
    if head:
        return html.escape(re.sub(r'\s+', ' ', ' '.join(w.text for w in join_words(lines))).strip(), quote=False)
    return md_runs(runs_of(join_words(lines)))


def phrases(ln, gap=8):
    out = []
    for w in ln.words:
        if out and w.x0 - out[-1][-1].x1 < gap:
            out[-1].append(w)
        else:
            out.append([w])
    return out


def build_table(lines, tan):
    """Строки одной таблицы -> (шапка, строки) с текстом ячеек (markdown внутри ячеек)."""
    head = []
    i = 0
    while i < len(lines) and all('b' in s for w in lines[i].words for t, s in w.segs if re.search(r'\w', t)):
        head.append(lines[i])
        i += 1
    body = lines[i:]
    cols, rs = table_columns(lines, tan)
    ext = extents(body or lines, cols)
    # если строки залиты, ширина колонки = ширина залитой ячейки
    for k, e in enumerate(cols):
        nxt = cols[k + 1] if k + 1 < len(cols) else 1e9
        prv = cols[k - 1] if k else -1e9
        cell = [r for r in rs if r['x0'] - 1 <= e + 1 <= r['x1'] and r['x1'] <= nxt + 3 and r['x0'] > prv]
        if cell:
            r = min(cell, key=lambda r: r['x1'] - r['x0'])
            ext[k] = [r['x0'], r['x1']]
    # строки по заливке
    bands = []  # залитые строки: перекрывающиеся куски заливки сливаются в одну строку
    for r in sorted(rs, key=lambda r: r['top']):
        if bands and r['top'] < bands[-1][1] - 1:
            bands[-1][1] = max(bands[-1][1], r['bottom'])
            continue
        bands.append([r['top'], r['bottom']])
    groups = []
    for ln in body:
        mid = (ln.top + ln.bottom) / 2
        bi = next((k for k, b in enumerate(bands) if b[0] - 0.5 <= mid <= b[1] + 0.5), None)
        key = ('band', bi) if bi is not None else ('gap', sum(1 for b in bands if b[1] < mid))
        first_col = any(col_of(w, cols) == 0 for w in ln.words)
        # перенос первой ячейки: строка только в первой колонке и с маленькой буквы
        wrap0 = first_col and all(col_of(w, cols) == 0 for w in ln.words) and ln.words[0].text[:1].islower()
        if groups and groups[-1][0] == key and not (key[0] == 'gap' and first_col and not wrap0):
            groups[-1][1].append(ln)
        else:
            groups.append([key, [ln]])
    rows = []
    for _, ls in groups:
        rows.append([cell_md(c) for c in cells_of(ls, cols)])
    # шапка: строка, где одна фраза накрывает несколько колонок, идёт своей строкой
    hdr = []
    stacked = []
    for ln in head:
        span_row = None
        for ph in phrases(ln):
            a, b = ph[0].x0, ph[-1].x1
            covered = [k for k, (x, y) in enumerate(ext) if min(b, y) - max(a, x) > 2]
            if not covered:
                covered = [head_col(a, b, ext)]
            span_row = span_row or []
            span_row.append((covered[0], len(covered), ' '.join(w.text for w in ph)))
        if span_row and any(sp > 1 for _, sp, _ in span_row):
            hdr.append(('span', span_row, ln))
        else:
            stacked.append(ln)
    if stacked:
        hdr.append(('row', [cell_md(c, True) for c in cells_of(stacked, cols, ext)], None))
    return (hdr or None), rows, len(cols)


def table_html(title, hdr, rows, ncol):
    out = []
    if title:
        out.append(f'**{esc(title)}**')
        out.append('')
    out.append('<table>')
    if hdr:
        out.append('  <thead>')
        for kind_, cells, ln in hdr:
            out.append('    <tr>')
            if kind_ == 'row':
                for c in cells:
                    out.append(f'      <th>{c}</th>')
            else:
                # фраза шапки над несколькими колонками
                pos = 0
                for start, span, text in cells:
                    while pos < start:
                        out.append('      <th></th>')
                        pos += 1
                    attr = f' colspan="{span}"' if span > 1 else ''
                    out.append(f'      <th{attr}>{html.escape(text, quote=False)}</th>')
                    pos += span
                while pos < ncol:
                    out.append('      <th></th>')
                    pos += 1
            out.append('    </tr>')
        out.append('  </thead>')
    out.append('  <tbody>')
    for r in rows:
        out.append('    <tr>')
        for c in r:
            out.append(f'      <td>{c}</td>')
        out.append('    </tr>')
    out.append('  </tbody>')
    out.append('</table>')
    return '\n'.join(out)


# ---------------------------------------------------------------- сборка

def fits_on_prev(prev, ln):
    """Первое слово строки ln влезло бы в конец строки prev -> prev была концом абзаца."""
    if prev.col == 2 or ln.col == 2:
        return False
    right = RIGHT[prev.col]
    ws = ln.words[1:] if ln.words[0].text == '•' and len(ln.words) > 1 else ln.words
    w = ws[0]
    k = 0
    while ws[k].nb and k + 1 < len(ws):  # слова через неразрывный пробел переносятся вместе
        k += 1
    width = ws[k].x1 - w.x0
    return prev.x1 + 0.28 * w.size + width < right


def margin(ln):
    return ln.margin


def starts_bold(ln):
    s = ln.words[0].segs[0][1]
    return 'b' in s


def convert(pdf_path, out_dir):
    pdf = pdfplumber.open(pdf_path)
    stream = []
    tans = {}
    for i, page in enumerate(pdf.pages):
        pn = i + 1
        if pn in SKIP_PAGES:
            continue
        ls, tan = page_lines(page, pn)
        tans[pn] = tan
        stream.extend(ls)

    VOCAB.clear()
    for ln in stream:
        for w in ln.words[:-1]:
            for part in [w.text]:
                k_ = bare(part)
                VOCAB[k_] = VOCAB.get(k_, 0) + 1

    blocks = []  # (вид, данные)
    para = []    # строки текущего абзаца
    para_kind = None

    def flush():
        nonlocal para, para_kind
        if para:
            blocks.append((para_kind or 'p', para))
        para, para_kind = [], None

    i = 0
    n = len(stream)
    while i < n:
        ln = stream[i]
        k = kind(ln)
        nxt = stream[i + 1] if i + 1 < n else None
        if k == 'head':
            flush()
            lines = [ln]
            j = i + 1
            while j < n and kind(stream[j]) == 'head' and stream[j].font() == ln.font() \
                    and stream[j].page == lines[-1].page and stream[j].col == lines[-1].col \
                    and stream[j].top - lines[-1].bottom < ln.font()[1] * 0.9:
                lines.append(stream[j])
                j += 1
            lvl = head_level(ln, stream[j] if j < n else None)
            if lvl:
                blocks.append(('h', (lvl, plain(lines))))
            else:
                blocks.append(('title', plain(lines)))
            i = j
            continue
        if k == 'abil':
            flush()
            vals = nxt.text if nxt else ''
            cells = re.findall(r'[−+\-–]?\d+\s*\([−+\-–]?\d+\)', vals)
            blocks.append(('abil', ([w.text for w in ln.words], cells, vals)))
            i += 2
            continue
        if k == 'small' and not ln.gray:
            # таблица? набираем подряд идущие мелкие строки
            j = i
            tl = []
            while j < n and kind(stream[j]) == 'small' and not stream[j].gray:
                cur = stream[j]
                if tl and (cur.page != tl[-1].page or cur.col != tl[-1].col or cur.top - tl[-1].bottom > 9):
                    break
                if cur.words[0].text.startswith(('*', '†')) and cur.max_gap() < 8:
                    break
                tl.append(cur)
                j += 1
            if tl and (any(l.tan for l in tl) or sum(1 for l in tl if l.max_gap() >= 8) >= 2):
                hdr, rows, ncol = build_table(tl, tans[tl[0].page])
                if ncol >= 2:
                    flush()
                    blocks.append(('table', (hdr, rows, ncol, tl[0])))
                    i = j
                    continue
                # одна колонка: это врезка с заливкой, а не таблица
        # абзацы и списки
        if k == 'bullet':
            flush()
            para, para_kind = [ln], 'li'
            i += 1
            continue
        if para:
            prev = para[-1]
            new = False
            # строка с маленькой буквы после строки без точки в конце продолжает абзац
            # (ручной перенос в формулах, перенос пункта списка к левому краю)
            lower_cont = ln.words[0].text[:1].islower() and not re.search(r'[.:!?”)]$', prev.text)
            same_place = prev.page == ln.page and prev.col == ln.col
            ind = ln.x0 - margin(ln)
            if para_kind == 'li':
                item_x = para[0].words[1].x0 if len(para[0].words) > 1 else para[0].x0 + 9
                if fits_on_prev(prev, ln):
                    new = True
                elif ind < 4 and not lower_cont:
                    new = True
                elif abs(ln.x0 - (item_x - margin(para[0]) + margin(ln))) > 4:
                    new = True
            else:
                def rel(l):
                    return l.x0 - margin(l)
                hanging = len(para) >= 2 and rel(para[0]) < rel(para[1]) - 4 and \
                    all(abs(rel(l) - rel(para[1])) < 2 for l in para[1:])
                if fits_on_prev(prev, ln) and not prev.text.endswith('+'):
                    new = True
                elif (prev.col == 2) != (ln.col == 2):
                    new = True
                elif same_place and ln.top - prev.bottom > 4.0:
                    new = True
                elif starts_bold(ln) and not ('b' in prev.words[-1].segs[-1][1]):
                    new = True
                elif rel(ln) > rel(prev) + 4:
                    # отступ больше прошлой строки: висячий отступ (вторая строка абзаца
                    # или дальше такие же) или новый абзац с красной строки
                    if not (len(para) == 1 and rel(para[0]) < 4 or hanging):
                        new = True
                elif rel(ln) < rel(prev) - 4 and hanging:
                    new = True
                if kind(prev) != k and {kind(prev), k} != {'prose', 'small'}:
                    new = True
            if new and (lower_cont or prev.text.endswith(('+', '='))) and k in ('prose', 'small') \
                    and not (same_place and ln.top - prev.bottom > 4.0):
                new = False
            if new:
                flush()
        if not para:
            para, para_kind = [ln], 'p'
        else:
            para.append(ln)
        i += 1
    flush()

    # склейка таблиц, продолжающихся в следующей колонке
    merged = []
    for b in blocks:
        if b[0] == 'table' and merged and merged[-1][0] == 'table':
            hdr, rows, ncol, first = b[1]
            phdr, prows, pncol, pfirst = merged[-1][1]
            if ncol == pncol and (hdr is None or [h[:2] for h in hdr] == [h[:2] for h in (phdr or [])]):
                if rows and not rows[0][0] and prows:
                    prows[-1] = [(a + ' ' + c).strip() if c else a for a, c in zip(prows[-1], rows[0])]
                    rows = rows[1:]
                prows.extend(rows)
                continue
        merged.append(b)
    blocks = merged

    # в текст
    files = []
    cur_name = None
    cur = []
    pending_title = None
    for kind_, data in blocks:
        if kind_ == 'h':
            lvl, text = data
            for flvl, ftext, fname in FILES:
                if lvl == flvl and text == ftext:
                    if cur_name:
                        files.append((cur_name, cur))
                    cur_name, cur = fname, []
            cur.append('#' * lvl + ' ' + text)
            continue
        if kind_ == 'title':
            pending_title = data
            continue
        if kind_ == 'table':
            hdr, rows, ncol, _ = data
            cur.append(table_html(pending_title, hdr, rows, ncol))
            pending_title = None
            continue
        if pending_title:
            cur.append(f'**{esc(pending_title)}**')
            pending_title = None
        if kind_ == 'abil':
            names, cells, raw = data
            if len(cells) == 6:
                cur.append('| ' + ' | '.join(names) + ' |\n|' + '---|' * 6 + '\n| ' + ' | '.join(cells) + ' |')
            else:
                cur.append(' '.join(names) + '\n\n' + raw)
            continue
        lines = data
        text = md_runs(runs_of(join_words(lines)))
        if kind_ == 'li':
            text = re.sub(r'^•\s*', '', text)
            cur.append('- ' + text)
        else:
            cur.append(text)
    if cur_name:
        files.append((cur_name, cur))

    os.makedirs(out_dir, exist_ok=True)
    for name, parts in files:
        out = []
        for p in parts:
            # пункты списка подряд без пустой строки
            if out and p.startswith('- ') and out[-1].startswith('- '):
                out.append(p)
            else:
                if out:
                    out.append('')
                out.append(p)
        with open(os.path.join(out_dir, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write('\n'.join(out) + '\n')
        print(f'{name}: {len(parts)} блоков')
    print(f'переносов по слогам убрано: {len(SOFT)}: ' + ', '.join(sorted(set(SOFT))))


if __name__ == '__main__':
    convert(sys.argv[1], sys.argv[2])
