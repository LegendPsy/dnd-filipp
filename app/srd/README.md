# Дословная база правил (SRD)

Здесь лежат официальные открытые правила D&D слово в слово, по-английски. Это основа, по которой
приложение проверяет свои правила: каждая цифра и каждое условие «можно / нельзя» в данных
`app/rules/<год>/` должны находиться здесь (поле `srd` с якорем, поле `quote` с точной фразой).
План двух наборов правил: `/mnt/project-files/движок/ПЛАН-ДВУХ-НАБОРОВ.md`.

| Папка | Документ | Правила | Статус |
|---|---|---|---|
| `5.2.1/` | System Reference Document 5.2.1 | 2024 года | лежит, сверено с официальным PDF 2026-12-19 |
| `5.1/` | System Reference Document 5.1 (CC-BY) | 2014 года | лежит, переведено из официального PDF и сверено с ним 2026-12-19 |

На телефон база не скачивается (`tools/files.js`, папка `srd` в `SKIP_DIRS`): это справочник для
сборки и проверок.

## Файлы версии

- `*.md` — главы документа, текст байт в байт из источника (`SOURCE.json`, поле `text_from`).
- `index.json` — якоря: `"spells#fireball": {file, title, level, path, start, end}`. Строки с 1,
  раздел идёт до следующего заголовка того же или более высокого уровня. Собирается инструментом,
  руками не правится.
- `SOURCE.json` — откуда текст, адрес и сумма официального PDF, полные суммы SHA-256 каждого файла,
  итог сверки с PDF и список найденных отличий (`pdf_check.differences`).

## Правила

1. Текст `*.md` руками не правится никогда, даже опечатка. Правка только заменой файла из источника
   с новой суммой в `SOURCE.json` и новой сверкой с PDF. Проверка `tests/rules/srd-base.test.js`
   краснеет, если сумма файла не совпадает.
2. Отличие от PDF не исправляется в тексте, а записывается в `pdf_check.differences` с якорем.
   Условие из такого места не считается подтверждённым PDF.
3. Платные книги сюда не кладутся: репозиторий открытый.

## Якоря

`файл#заголовок`, оба строчными в виде slug: `spells#fireball`, `rules-glossary#grappled-condition`,
`classes#level-1-rage`. Если заголовок в файле не один, перед ним ставятся родители, пока ключ
не станет единственным: `monsters-a-z#imp/imp` (блок существа «Imp» в группе «Imp»).

```js
import { sectionText, hasQuote } from '../tools/srd-index.js';
sectionText('5.2.1', 'spells#fireball');               // текст раздела
hasQuote('5.2.1', 'start burning.', 'spells#fireball'); // фраза есть в разделе слово в слово
```

`hasQuote` не смотрит на разметку (`*`, `_`, html), вид кавычек и пробелы, а слова и знаки сверяет точно.

## Как обновить или добавить версию

```sh
# 1. положить главы *.md в app/srd/<версия>/ байт в байт из источника
node tools/srd-index.js <версия> --sums      # 2. суммы -> SOURCE.json, поле files
node tools/srd-index.js <версия>             # 3. index.json
pdftotext <официальный.pdf> /tmp/srd.txt     # 4. сверка с PDF
python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/<версия>
python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/<версия> --case
node tools/srd-index.js <версия> --check     # 5. всё сходится
```

Кандидатов из шага 4 смотреть глазами в PDF: почти все это разрывы колонок и таблиц. Настоящие
отличия записать в `SOURCE.json`. Инструмент понимает заголовки только вида `# Заголовок`.

## Для 5.1 (правила 2014)

Готовых markdown-версий, совпадающих с официальным PDF версии CC-BY (2023), нет: `BTMorton/dnd-5e-srd`
сделан по старой версии 2016 года (OGL: ссылки на главы, списки подклассов, описания существ, которых
в версии CC нет), `gabrielrega/cc-srd5` правлен автором (замены названий, добавленные ссылки и списки
классов у заклинаний). Поэтому 5.1 переведён из самого PDF своим инструментом:

```sh
# PDF: /mnt/project-files/движок/srd/SRD_CC_v5.1.pdf (адрес и сумма в 5.1/SOURCE.json)
python3 -I tools/srd-pdf-to-md.py SRD_CC_v5.1.pdf srd/5.1     # нужен pdfplumber
node tools/srd-index.js 5.1 --sums                             # суммы -> SOURCE.json
node tools/srd-index.js 5.1
pdftotext -x 0 -y 0 -W 612 -H 740 SRD_CC_v5.1.pdf /tmp/srd.txt  # без колонтитула
python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/5.1
python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/5.1 --case
python3 -I tools/srd-pdf-check.py /tmp/srd.txt srd/5.1 --reverse --keep-numbers
```

Как устроены главы 5.1: 18 файлов по главам PDF (`races.md`, `classes.md`, `spellcasting.md`,
`spells.md`, `conditions.md`, `monsters-A-Z.md` и др.). Уровень заголовка взят из шрифта PDF, поэтому
у заклинаний и существ это `####`, у «Actions» существа `#####`. Свойства существа идут абзацами
`**Armor Class** 17 (natural armor)`, характеристики таблицей `| STR | DEX | … |`, умения и действия
`***Name.*** текст`. Что в 5.1 оформлено иначе, чем в PDF, записано в `5.1/SOURCE.json`
(`pdf_check.differences`).

Важно для правил: тексты заклинаний в 5.1 с маленькой буквы в названиях внутри текста
(_fireball_), урон строчными (`8d6 fire damage`), а в 5.2.1 с большой (`8d6 Fire damage`).

## Атрибуция

This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of
the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The
SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at
https://creativecommons.org/licenses/by/4.0/legalcode.

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the
Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative
Commons Attribution 4.0 International License, available at
https://creativecommons.org/licenses/by/4.0/legalcode.

Текст 5.2.1 в markdown: https://github.com/downfallx/dnd-5e-srd-markdown (CC-BY-4.0), коммит 1b4b99d,
перенесён без изменений; после переноса сверен с официальным PDF издателя.
