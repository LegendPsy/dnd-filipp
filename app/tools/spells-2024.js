// Заклинания 2024 года: сходятся ли записи rules/2024/spells с книгой. Числа сверяет та же машина, что сверяла 2014 (tools/ledger/compare.js).
//
//   node tools/spells-2024.js check --src <папка 5etools> [--lvl 0] [--all] [id…]   чем запись не похожа на книгу; --all — и слабые метки
//   node tools/spells-2024.js show --src <папка 5etools> [--lvl 0] [id…]            прежняя запись и английский текст рядом, чтобы писать правку
//   node tools/spells-2024.js left [--lvl 0]                                        чего ещё нет
//
// Справочник: git clone --depth 1 https://github.com/5etools-mirror-3/5etools-src. Текст книг в репозиторий не кладём: только числа и свои слова.
// Метка — не ошибка, а повод посмотреть глазами; нет меток — текст всё равно прочитать.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compare } from './ledger/compare.js';
import { say } from './ledger/books.js';
import { read2024 } from './ledger-2024.js';
import { tableRules } from '../rules/table.js';
import { spells as R24 } from '../rules/2024/spells/index.js';
import { LISTS } from '../rules/2024/spells/lists.js';
import { rules2014 } from '../rules/2014/index.js';
import { spellTexts } from '../texts/ru/spells/index.js';
import { afterTexts } from '../texts/ru/spells/after.js';

const BOOKS = { XPHB: 'phb', FRHoF: 'frhof', EFA: 'efa', AU: 'au' };
/** Имя в книге 2024 другое, чем у записи. @type {Record<string, string>} */
const OTHER = { 'branding-smite': 'Shining Smite', 'force-viper': 'Viper', 'healing-dweomer': 'dweomer' };
const plain = (/** @type {any} */ x) => String(x || '').toLowerCase().replace(/[^a-z]/g, '');

/** Заклинания книг 2024 года с их списками классов. @param {string} src @returns {any[]} */
function book(src) {
  const load = (/** @type {string} */ f) => JSON.parse(readFileSync(join(src, 'data', f), 'utf8'));
  const files = load('spells/index.json'), lists = load('spells/sources.json');
  return Object.keys(BOOKS).flatMap((b) => load(`spells/${files[b]}`).spell.map((/** @type {any} */ s) => {
    const cls = (lists[s.source]?.[s.name]?.class || []).filter((/** @type {any} */ c) => ['XPHB', 'EFA'].includes(c.source));
    return { ...s, _lists: { class: cls.map((/** @type {any} */ c) => ({ ...c, source: 'PHB' })) } };
  }));
}

/** @param {string[]} args */
function main(args) {
  /** @param {string} n */
  const opt = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const all = args.includes('--all'), src = opt('src'), lvl = opt('lvl');
  const [cmd, ...ids] = args.filter((a) => a !== '--all');
  const now = new Map(tableRules({ edition: '2024' }).spells.map((/** @type {any} */ s) => [s.id, s]));
  const was = new Map(rules2014().spells.map((/** @type {any} */ s) => [s.id, s]));
  const rows = read2024().filter((r) => r.kind === 'spell' && ['changed', 'new'].includes(r.state) && (!ids.length || ids.includes(r.id)));
  if (cmd === 'left') {
    const left = rows.filter((r) => !R24[r.id] && (lvl === undefined || String(was.get(r.id)?.lvl ?? '?') === lvl));
    for (const r of left) console.log(`${was.get(r.id)?.lvl ?? 'новое'} | ${r.id} | ${r.n24 || r.n} | ${r.diff} | ${r.srd || `${r.book} ${r.page}`}`);
    console.log(`Осталось: ${left.length}`);
    return;
  }
  if (!src || !['check', 'show'].includes(cmd)) { console.log('Команды: check, show --src <папка 5etools>; left. Подробно в начале файла.'); return; }
  const list = book(src), by = new Map(list.map((b) => [plain(b.name), b]));
  let n = 0;
  for (const r of rows) {
    const en = plain(OTHER[r.id] || r.en || was.get(r.id)?.en || r.id);
    // имя волшебника в названии мы не пишем: «… Hand», «Holy Star …»
    const b = by.get(en) || by.get(plain(r.id)) || list.find((x) => plain(x.name).endsWith(en) || plain(x.name).startsWith(en) || plain(x.name).includes(en));
    if (!b) { console.log(`${r.id}: в книгах не нашлось`); continue; }
    if (lvl !== undefined && String(b.level) !== lvl) continue;
    const text = [say(b.entries), say(b.entriesHigherLevel)].filter(Boolean).join('\n');
    if (cmd === 'show') {
      const o = was.get(r.id);
      console.log(`\n###### ${r.id} | ${r.n24 || r.n} | ${r.diff} | с. ${b.page} ${BOOKS[/** @type {'XPHB'} */ (b.source)]}`);
      if (o) console.log(`БЫЛО ${JSON.stringify(o)}\nСЛОВА ${JSON.stringify(spellTexts[r.id])}\nПОСЛЕ БРОСКА ${JSON.stringify(afterTexts[r.id])}`);
      console.log(`КНИГА ${JSON.stringify({ level: b.level, school: b.school, time: b.time, range: b.range, components: b.components, duration: b.duration, ritual: b.meta?.ritual })}\n${text}`);
      continue;
    }
    const rec = R24[r.id] && now.get(r.id);
    if (!rec) continue;
    n++;
    const conds = [...new Set([...JSON.stringify(b.entries).matchAll(/\{@condition ([^|}]+)/g)].map((m) => m[1].toLowerCase()))];
    const row = { key: `spell:${r.id}`, sec: 'spells', kind: 'spell', rec: { ...rec, text: undefined }, text: rec.text, en: rec.en, book: rec.book, page: rec.page, lvl: rec.lvl };
    const f = compare(row, { kind: 'spell', name: b.name, src: b.source, page: b.page, raw: b.level ? b : { ...b, entriesHigherLevel: undefined }, conds, text, also: [] });
    const s = [...f.s, ...(rec.page === b.page ? [] : [`страница: у нас ${rec.page}, в книге ${b.page}`]), ...(r.page && r.page !== b.page ? [`страница в ведомости ${r.page}`] : [])];
    if (s.length || (all && f.w.length)) console.log(`${r.id}: ${s.join('; ')}${all && f.w.length ? `  (слабые: ${f.w.join('; ')})` : ''}`);
  }
  if (cmd === 'check') console.log(`Сверено записей: ${n}`);
  for (const id of Object.keys(LISTS)) if (!was.has(id)) console.log(`lists.js: нет заклинания ${id}`);
}
main(process.argv.slice(2));
