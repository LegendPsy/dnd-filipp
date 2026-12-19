// Дословная база правил (app/srd/<версия>/*.md): индекс якорей и контрольные суммы.
//
// База это английский текст открытых правил (SRD) слово в слово. Руками её не правят никогда:
// только заменой файла из источника (см. app/srd/README.md). Этот инструмент строит по ней
//   app/srd/<версия>/index.json   якорь -> файл, заголовок, цепочка родителей, строки
// и сверяет суммы файлов с app/srd/<версия>/SOURCE.json.
//
//   node tools/srd-index.js 5.2.1           пересобрать index.json
//   node tools/srd-index.js 5.2.1 --check   только проверить (index.json свежий, суммы сходятся)
//   node tools/srd-index.js 5.2.1 --sums    напечатать суммы файлов (для SOURCE.json)
//
// Якорь: «файл#заголовок», оба в виде slug (строчные): spells#fireball, rules-glossary#grappled-condition,
// monsters-a-z#imp/imp (группа «Imp» и блок существа «Imp» внутри неё).
// Если такой заголовок в файле не один, перед ним ставятся родители: classes#barbarian/level-1-rage.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Папка app/srd (абсолютный путь). */
export const SRD_DIR = fileURLToPath(new URL('../srd', import.meta.url));

/**
 * slug заголовка: строчные латинские буквы и цифры через дефис.
 * @param {string} s
 */
export function slug(s) {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Полная сумма файла (SHA-256, hex).
 * @param {Buffer|string} bytes
 */
export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/**
 * Файлы базы одной версии, по алфавиту.
 * @param {string} version
 */
export function srdFiles(version) {
  return readdirSync(join(SRD_DIR, version))
    .filter((n) => n.endsWith('.md'))
    .sort();
}

/**
 * @typedef {{ file: string, title: string, level: number, path: string[], start: number, end: number }} SrdAnchor
 */

/**
 * Заголовки одного файла с границами раздела (строки с 1, включительно; раздел идёт
 * до следующего заголовка того же или более высокого уровня).
 * @param {string} text
 * @returns {{ title: string, level: number, line: number, end: number, parents: string[] }[]}
 */
export function headingsOf(text) {
  const lines = text.replace(/^\uFEFF/, '').split('\n');
  /** @type {{ title: string, level: number, line: number, end: number, parents: string[] }[]} */
  const out = [];
  /** @type {{ title: string, level: number }[]} */
  const stack = [];
  let fence = false;
  lines.forEach((raw, i) => {
    const l = raw.replace(/\r$/, '');
    if (/^```/.test(l)) fence = !fence;
    if (fence) return;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l);
    if (!m) return;
    const level = m[1].length;
    const title = m[2].trim();
    while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
    out.push({ title, level, line: i + 1, end: lines.length, parents: stack.map((s) => s.title) });
    stack.push({ title, level });
  });
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      if (out[j].level <= out[i].level) {
        out[i].end = out[j].line - 1;
        break;
      }
    }
    // Хвостовые пустые строки в раздел не входят.
    while (out[i].end > out[i].line && lines[out[i].end - 1].trim() === '') out[i].end--;
  }
  return out;
}

/**
 * Индекс якорей одной версии.
 * @param {string} version
 * @returns {Record<string, SrdAnchor>}
 */
export function buildIndex(version) {
  /** @type {Record<string, SrdAnchor>} */
  const index = {};
  for (const name of srdFiles(version)) {
    const stem = slug(name.replace(/\.md$/, ''));
    const heads = headingsOf(readFileSync(join(SRD_DIR, version, name), 'utf8'));
    /** @type {Record<string, number>} */
    const count = {};
    for (const h of heads) count[slug(h.title)] = (count[slug(h.title)] || 0) + 1;
    /** @type {Set<string>} */
    const used = new Set();
    /** @param {{ title: string, parents: string[] }} h @param {number} d */
    const keyAt = (h, d) => [...h.parents.map(slug).slice(h.parents.length - d), slug(h.title)].join('/');
    for (const h of heads) {
      let key = slug(h.title);
      if (count[key] > 1) {
        // Родители снизу вверх, пока ключ не станет единственным среди одноимённых.
        const twins = heads.filter((o) => slug(o.title) === slug(h.title));
        for (let d = 1; d <= h.parents.length; d++) {
          key = keyAt(h, d);
          if (twins.filter((o) => keyAt(o, d) === key).length === 1) break;
        }
      }
      let id = key;
      for (let n = 2; used.has(id); n++) id = `${key}-${n}`;
      used.add(id);
      index[`${stem}#${id}`] = { file: name, title: h.title, level: h.level, path: h.parents, start: h.line, end: h.end };
    }
  }
  return index;
}

/**
 * Текст раздела по якорю.
 * @param {string} version
 * @param {string} anchor
 * @param {Record<string, SrdAnchor>} [index]
 */
export function sectionText(version, anchor, index) {
  const ix = index || JSON.parse(readFileSync(join(SRD_DIR, version, 'index.json'), 'utf8'));
  const a = ix[anchor];
  if (!a) return null;
  const lines = readFileSync(join(SRD_DIR, version, a.file), 'utf8').replace(/^\uFEFF/, '').split('\n');
  return lines.slice(a.start - 1, a.end).join('\n');
}

/**
 * Текст для поиска цитаты: без разметки markdown и html, кавычки и апострофы прямые, пробелы схлопнуты.
 * @param {string} s
 */
export function plain(s) {
  return s
    .replace(/^\uFEFF/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Есть ли фраза в базе слово в слово (разметка и пробелы не в счёт).
 * С якорем ищется только в его разделе.
 * @param {string} version
 * @param {string} quote
 * @param {string} [anchor]
 */
export function hasQuote(version, quote, anchor) {
  const q = plain(quote);
  if (!q) return false;
  if (anchor) {
    const t = sectionText(version, anchor);
    return t != null && plain(t).includes(q);
  }
  return srdFiles(version).some((n) => plain(readFileSync(join(SRD_DIR, version, n), 'utf8')).includes(q));
}

/**
 * Суммы файлов версии.
 * @param {string} version
 */
export function sumsOf(version) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const name of srdFiles(version)) out[name] = sha256(readFileSync(join(SRD_DIR, version, name)));
  return out;
}

/** @param {Record<string, SrdAnchor>} index */
export function indexJson(index) {
  // Одна запись на строку: файл читается и сравнивается в git построчно.
  const keys = Object.keys(index);
  return '{\n' + keys.map((k, i) => `  ${JSON.stringify(k)}: ${JSON.stringify(index[k])}${i < keys.length - 1 ? ',' : ''}`).join('\n') + '\n}\n';
}

/**
 * Проверка версии: index.json свежий, суммы в SOURCE.json сходятся. Пустой список = всё хорошо.
 * @param {string} version
 */
export function checkVersion(version) {
  /** @type {string[]} */
  const errs = [];
  const dir = join(SRD_DIR, version);
  const ixPath = join(dir, 'index.json');
  if (!existsSync(ixPath)) errs.push(`${version}: нет index.json (node tools/srd-index.js ${version})`);
  else if (readFileSync(ixPath, 'utf8') !== indexJson(buildIndex(version))) errs.push(`${version}: index.json устарел (node tools/srd-index.js ${version})`);
  const srcPath = join(dir, 'SOURCE.json');
  if (!existsSync(srcPath)) errs.push(`${version}: нет SOURCE.json`);
  else {
    const want = JSON.parse(readFileSync(srcPath, 'utf8')).files || {};
    const have = sumsOf(version);
    for (const n of Object.keys(have)) if (want[n] !== have[n]) errs.push(`${version}/${n}: сумма не совпадает с SOURCE.json (файл правили руками?)`);
    for (const n of Object.keys(want)) if (!(n in have)) errs.push(`${version}/${n}: есть в SOURCE.json, но файла нет`);
  }
  return errs;
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const version = process.argv[2];
  if (!version) {
    console.error('Укажи версию: node tools/srd-index.js 5.2.1');
    process.exit(2);
  }
  if (process.argv.includes('--sums')) {
    console.log(JSON.stringify(sumsOf(version), null, 2));
  } else if (process.argv.includes('--check')) {
    const errs = checkVersion(version);
    if (errs.length) {
      console.error(errs.join('\n'));
      process.exit(1);
    }
    console.log(`${version}: база цела, индекс свежий.`);
  } else {
    const index = buildIndex(version);
    writeFileSync(join(SRD_DIR, version, 'index.json'), indexJson(index));
    console.log(`${version}: ${Object.keys(index).length} якорей.`);
  }
}
