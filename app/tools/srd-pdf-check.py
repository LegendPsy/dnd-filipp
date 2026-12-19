"""Сверка дословной базы app/srd/<версия> с официальным PDF издателя.

Нужны pdftotext (poppler) и Python 3. PDF в репозиторий не кладётся: он лежит в общей папке
проекта (путь в SOURCE.json) или скачивается по адресу оттуда же.

    pdftotext SRD_CC_v5.2.1.pdf /tmp/srd.txt
    python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/5.2.1

Что проверяется:
1. Каждый кусок markdown (абзац, строка, ячейка таблицы), сведённый к строчным буквам и цифрам,
   ищется в тексте PDF, сведённом так же. Так не мешают колонки, разметка и переносы.
2. Кусок, разорванный в PDF колонкой, страницей или таблицей, проверяется тройками слов:
   неверное слово даёт сразу несколько троек, которых нет в PDF.
3. --case: то же с учётом заглавных букв.
4. --reverse: обратно, каждое слово PDF против слов markdown (сколько раз встречается). Ловит
   пропущенные и задвоенные куски. Отчёт: слова, которых в markdown меньше или больше, чем в PDF.
   Для 5.1 PDF читать без колонтитула: pdftotext -x 0 -y 0 -W 612 -H 740 SRD_CC_v5.1.pdf /tmp/srd.txt
В отчёт идут только куски, где не нашлось больше двух троек слов подряд, и строки
«AC .. Initiative ..», которых нет в PDF по частям. Это кандидаты: каждый смотрится глазами
и записывается в SOURCE.json (pdf_check.differences).
"""
import html
import os
import re
import sys
import unicodedata

LIG = {'\ufb00': 'ff', '\ufb01': 'fi', '\ufb02': 'fl', '\ufb03': 'ffi', '\ufb04': 'ffl'}
CASE = '--case' in sys.argv
REVERSE = '--reverse' in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith('--')]


def alnum(s):
    for k, v in LIG.items():
        s = s.replace(k, v)
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    if not CASE:
        s = s.lower()
    return re.sub(r'[^A-Za-z0-9]+', '', s)


def words(s):
    return [w for w in (alnum(x) for x in re.split(r'[\s\u2014\u2013\u2012/-]+', s)) if w]


def md_units(text):
    out = []
    for line in text.lstrip('\ufeff').split('\n'):
        l = line.strip()
        if not l:
            continue
        cells = re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', l)
        if cells:
            out += [html.unescape(re.sub(r'<[^>]+>', ' ', c)) for c in cells]
            continue
        if re.fullmatch(r'</?[a-z]+[^>]*>', l):
            continue
        if l.startswith('|'):
            out += [c for c in l.strip('|').split('|') if not re.fullmatch(r'\s*:?-+:?\s*', c)]
            continue
        l = re.sub(r'^#+\s*', '', l)
        l = re.sub(r'^[-*]\s+', '', l)
        l = re.sub(r'^\d+\.\s+', '', l)
        l = html.unescape(re.sub(r'<[^>]+>', ' ', l))
        out.append(l)
    return out


def reverse(pdf_txt, md_dir):
    from collections import Counter
    raw = open(pdf_txt, encoding='utf-8', newline='').read().replace('\r', ' ')
    lines = [l for l in raw.split('\n')
             if not l.strip().startswith('System Reference Document') and not re.fullmatch(r'\s*\d{1,3}\s*', l)] \
        if '--keep-numbers' not in sys.argv else raw.split('\n')
    pdf = Counter(w for l in lines for w in words(l))
    md = Counter()
    for name in sorted(os.listdir(md_dir)):
        if name.endswith('.md'):
            for u in md_units(open(os.path.join(md_dir, name), encoding='utf-8').read()):
                md.update(words(u))
    miss, extra = pdf - md, md - pdf
    print(f'Слов в PDF {sum(pdf.values())}, в markdown {sum(md.values())}.')
    print(f'В markdown меньше, чем в PDF: {sum(miss.values())}: {miss.most_common(80)}')
    print(f'В markdown больше, чем в PDF: {sum(extra.values())}: {extra.most_common(80)}')


def main():
    pdf_txt, md_dir = args
    if REVERSE:
        reverse(pdf_txt, md_dir)
        return
    # newline='': одиночные \r в тексте PDF не должны превращаться в новые строки
    raw = open(pdf_txt, encoding='utf-8', newline='').read().replace('\r', ' ')
    lines = [l for l in raw.split('\n')
             if not l.strip().startswith('System Reference Document') and not re.fullmatch(r'\s*\d{1,3}\s*', l)]
    pdf = alnum(' '.join(lines))
    total = bad_total = 0
    for name in sorted(os.listdir(md_dir)):
        if not name.endswith('.md'):
            continue
        units = md_units(open(os.path.join(md_dir, name), encoding='utf-8').read())
        bad = []
        for u in units:
            if u.strip() in ('STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'):
                continue  # в PDF капителью
            a = alnum(u)
            if not a or a in pdf:
                continue
            m = re.search(r'AC\*\* (\d+) \*\*Initiative\*\* ([−+-]?\d+) \((\d+)\)', u)
            if m:
                if alnum('AC' + m[1]) not in pdf or alnum('Initiative' + m[2] + m[3]) not in pdf:
                    bad.append((u, ['AC/Initiative']))
                continue
            ws = words(u)
            n = min(3, len(ws))
            miss = [' '.join(ws[i:i + n]) for i in range(len(ws) - n + 1) if ''.join(ws[i:i + n]) not in pdf]
            if len(miss) > 2 or (len(ws) <= 3 and miss):
                bad.append((u, miss))
        total += len(units)
        bad_total += len(bad)
        print(f'{name}: кусков {len(units)}, кандидатов в расхождения {len(bad)}')
        for u, miss in bad:
            print(f'   - {u[:160]}\n     нет в PDF: {miss[:6]}')
    print(f'Итого кусков {total}, кандидатов {bad_total}.')


if __name__ == '__main__':
    main()
