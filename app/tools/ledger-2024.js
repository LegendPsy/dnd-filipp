// Ведомость правил 2024: чем книги 2024 года отличаются от 2014. Список лежит в rules/2024/ledger.json, строка на запись.
//
//   node tools/ledger-2024.js list [вид] [--state changed] [--book phb] [--left]   строки списка
//   node tools/ledger-2024.js left                     сколько ещё внести, по видам
//   node tools/ledger-2024.js done <вид:id…>           запись внесена в набор 2024
//   node tools/ledger-2024.js undo <вид:id…>           снять отметку
//   node tools/ledger-2024.js words                    слова экрана «Правила стола» из поля diff: texts/ru/table.js
//   node tools/ledger-2024.js check --src <папка>      всё ли из оглавлений книг есть в списке (папка та же, что у ledger.js)
//
// kind — вид, как в ключах tools/ledger.js (spell, feat, class, sub, race, bg, option, item, cond), и rule — общее правило.
// id — тот же, что в наборе 2014: вещь с новым именем заведена один раз, новое имя в n24. У новых вещей id свой.
// state — same: играется так же; changed: изменилось; new: появилось; gone: в книге 2014 есть, в 2024 нет.
// diff — чем отличается, словами игрока, до 90 знаков. more — у классов: что на каком уровне. also — прежние издания той же расы.
// srd — место в открытых правилах (app/srd/5.2.1); book и page — книга 2024 года; en — имя в ней (чужой марки тут не пишем).
// done — запись внесена; у same и gone вносить нечего, там сразу true.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

/**
 * @typedef {{kind: string, id: string, n: string, n24?: string, state: 'same'|'changed'|'new'|'gone', diff?: string, more?: string[],
 *   also?: string[], srd?: string, srd2?: string, book?: string, page?: number, en?: string, done: boolean}} Row2024
 */

export const KINDS = ['rule', 'cond', 'class', 'sub', 'option', 'race', 'bg', 'feat', 'spell', 'item'];
export const STATES = ['same', 'changed', 'new', 'gone'];
const FILE = fileURLToPath(new URL('../rules/2024/ledger.json', import.meta.url));

/** @returns {Row2024[]} */
export const read2024 = () => JSON.parse(readFileSync(FILE, 'utf8'));
/** По строке на запись: правка одной записи видна в сравнении одной строкой. @param {Row2024[]} rows */
export const text2024 = (rows) => `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`;
/** @param {Row2024} r */
export const key2024 = (r) => `${r.kind}:${r.id}`;

/** Книги 2024 года: как зовутся в справочнике и у нас. */
const BOOKS = /** @type {Record<string, string>} */ ({ XPHB: 'phb', XDMG: 'dmg', EFA: 'efa', FRHoF: 'frhof', RHW: 'rhw', AU: 'au' });
/** Чего в списке нет нарочно: вторые строки тех же боеприпасов (штукой и набором), оружие из умения, награды Домов, протез из двух книг сразу. */
const NOT_HERE = new Set(['Iron Spike', 'Bolt', 'Firearm Bullet', 'Psychic Blade', 'Favored in House', 'Recognized in House', 'Celebrated in House',
  'Preeminent in House', 'Prosthetic Limb', 'Arrows (20)', 'Needles (50)', 'Sling Bullets (20)']);

/** Оглавления книг 2024 года. @param {string} src @returns {{kind: string, name: string, book: string, page: number}[]} */
function contents(src) {
  const load = (/** @type {string} */ f) => JSON.parse(readFileSync(join(src, 'data', f), 'utf8'));
  /** @type {{kind: string, name: string, book: string, page: number}[]} */ const out = [];
  const put = (/** @type {string} */ kind, /** @type {any[]} */ list) => {
    for (const x of list || []) {
      const book = BOOKS[x.source || x.inherits?.source];
      if (book && !NOT_HERE.has(x.name)) out.push({ kind, name: x.name, book, page: x.page || x.inherits?.page });
    }
  };
  for (const [s, f] of Object.entries(load('spells/index.json'))) if (BOOKS[s]) put('spell', load(`spells/${f}`).spell);
  for (const f of Object.values(load('class/index.json'))) {
    const c = load(`class/${f}`);
    put('class', c.class);
    put('sub', (c.subclass || []).filter((/** @type {any} */ x) => BOOKS[x.classSource] && !x._copy));
  }
  put('feat', load('feats.json').feat.filter((/** @type {any} */ x) => !String(x.category).startsWith('FS')));
  put('bg', load('backgrounds.json').background);
  put('race', load('races.json').race);
  put('cond', load('conditionsdiseases.json').condition);
  put('option', load('optionalfeatures.json').optionalfeature);
  put('item', load('items.json').item);
  put('item', load('items-base.json').baseitem);
  put('item', load('magicvariants.json').magicvariant);
  return out;
}

/** Разновидность одной вещи («… (Level 3)», «Aquatic …») закрывает строка самой вещи. @param {string} name @param {string} en */
const covers = (name, en) => name === en || name.replace(/ \([^)]*\)$/, '') === en || name.replace(/ \([^)]*\)$/, '').endsWith(` ${en}`)
  || name.startsWith(`${en} (`) || en.replace(/ \([^)]*\)$/, '') === name;

/** @param {Row2024[]} rows @param {string} src */
function check(rows, src) {
  let bad = 0;
  for (const kind of KINDS.slice(1)) {
    const book = contents(src).filter((b) => b.kind === kind);
    const mine = rows.filter((r) => r.kind === kind && r.state !== 'gone');
    const lost = book.filter((b) => !mine.some((r) => (r.en ? covers(b.name, r.en) : r.book === b.book && r.page === b.page)));
    bad += lost.length;
    console.log(`${kind}: в оглавлениях ${book.length}, не нашлось ${lost.length}${lost.length ? `: ${lost.map((b) => `${b.name} (${b.book} ${b.page})`).join('; ')}` : ''}`);
  }
  if (bad) process.exitCode = 1;
}

/** Вид вещи в ведомости → вид в ключах «Правил стола» (rules/table.js). */
const AS = /** @type {Record<string, string>} */ ({ class: 'cls', option: 'opt', cond: 'rule' });
/** Ключ строки в «Правилах стола»: у варианта группа в ключ не входит. @param {Row2024} r */
const keyAt = (r) => `${AS[r.kind] || r.kind}:${r.kind === 'option' ? r.id.split('/').pop() : r.id}`;
const WORDS = fileURLToPath(new URL('../texts/ru/table.js', import.meta.url));

/**
 * Файл слов экрана: имя и отличие у каждой вещи, которая есть в двух версиях. Сама ведомость на телефон не едет.
 * @param {string[]} keys ключи вещей с двумя версиями (makeTables().list().years) @param {Row2024[]} [rows]
 */
export function tableWords(keys, rows = read2024()) {
  // правило, которого раньше не было (мастерство оружия), тоже выбирают: в прежней версии его просто нет
  const by = new Map(rows.filter((r) => r.state === 'changed' || (r.state === 'new' && r.kind === 'rule')).map((r) => [keyAt(r), r]));
  const line = (/** @type {string} */ k) => {
    const r = by.get(k);
    if (!r?.diff) throw new Error(`У ${k} есть запись 2024 года, а в ведомости нет слов, чем она отличается (diff)`);
    return `  '${k}': { n: ${JSON.stringify(r.n)}, diff: ${JSON.stringify(r.diff)} },`;
  };
  return `// Чем вещь другого года отличается, словами игрока: экран «Правила стола» (engine/ui/table.js).
// Файл собран из ведомости rules/2024/ledger.json: node tools/ledger-2024.js words. Руками не править.
/** @type {Record<string, {n: string, diff: string}>} */
export const TABLE_WORDS = {
${keys.map(line).join('\n')}
};
`;
}

async function main() {
  const args = process.argv.slice(2);
  /** @param {string} name */
  const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const left = args.includes('--left');
  const state = opt('state'), book = opt('book'), src = opt('src');
  const [cmd, ...rest] = args.filter((a) => a !== '--left');
  const rows = read2024();
  if (cmd === 'list') {
    const some = rows.filter((r) => (!rest[0] || r.kind === rest[0]) && (!state || r.state === state) && (!book || r.book === book) && (!left || !r.done));
    for (const r of some) console.log([r.done ? '✓' : '·', key2024(r), r.state, r.n + (r.n24 ? ` → ${r.n24}` : ''), r.diff || '', r.srd || `${r.book || ''} ${r.page || ''}`].join(' | '));
    console.log(`Строк: ${some.length}`);
  } else if (cmd === 'left') {
    for (const k of KINDS) {
      const all = rows.filter((r) => r.kind === k), n = (/** @type {string} */ s) => all.filter((r) => r.state === s).length;
      console.log(`${k}: всего ${all.length} (то же ${n('same')}, изменилось ${n('changed')}, новое ${n('new')}, исчезло ${n('gone')}), осталось внести ${all.filter((r) => !r.done).length}`);
    }
  } else if ((cmd === 'done' || cmd === 'undo') && rest.length) {
    for (const k of rest) {
      const r = rows.find((x) => key2024(x) === k);
      if (!r) throw new Error(`Нет такой строки: ${k}`);
      if (r.state === 'same' || r.state === 'gone') throw new Error(`Тут вносить нечего (${r.state}): ${k}`);
      r.done = cmd === 'done';
    }
    writeFileSync(FILE, text2024(rows));
  } else if (cmd === 'check' && src) check(rows, src);
  else if (cmd === 'words') {
    const { makeTables } = await import('../rules/table.js');
    writeFileSync(WORDS, tableWords(makeTables().list().years));
  } else console.log('Команды: list, left, done, undo, words, check --src <папка>. Подробно в начале файла.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
