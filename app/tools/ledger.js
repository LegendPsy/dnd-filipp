// Ведомость последней сверки правил 2014 года: строка на каждую запись приложения, пять отметок у каждой.
//   Е — есть всё, что в книге; Ч — числа верны; У — условия применимости учтены; Т — описание верно; Р — работает нажатием.
//
//   node tools/ledger.js status                         сколько проверено и сколько подозрительных по разделам
//   node tools/ledger.js list <раздел> [--sus] [--book tce] [--all]   что ещё не проверено
//   node tools/ledger.js show <запись…> --src <папка>    рядом: текст книги, данные и описание приложения, метки
//   node tools/ledger.js ok <запись…> [--marks ЕЧУТР] [--note "…"]    отметить проверенной (запоминает отпечаток)
//   node tools/ledger.js undo <запись…>                  снять отметку
//   node tools/ledger.js miss "<имя>" add|no|ask ["почему"]   решение о записи, которой в приложении нет
//   node tools/ledger.js close <раздел>                  закрыть раздел: дальше непроверенных строк в нём быть не может
//   node tools/ledger.js sync                            записи добавились или исчезли: подправить строки (без книг)
//   node tools/ledger.js scan --src <папка>              сравнить всё с книгами заново; отметки остаются
//
// <папка> — местная копия справочника: git clone --depth 1 https://github.com/5etools-mirror-3/5etools-src
// Книжный текст печатается только на экран. В репозиторий его класть нельзя.
import { rules2014 } from '../rules/2014/index.js';
import { appRows, print, flat, SECTIONS, MARKS } from './ledger/app.js';
import { bookRows } from './ledger/books.js';
import { pair } from './ledger/pair.js';
import { compare } from './ledger/compare.js';
import { fateOf } from './ledger/fate.js';
import { readLedger, writeLedger, readMissing, writeMissing, readClosed, writeClosed } from './ledger/store.js';

/** @typedef {import('./ledger/store.js').Row} Row */

const args = process.argv.slice(2);
/** @param {string} name */
const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
/** @param {string} name */
const flag = (name) => { const i = args.indexOf(`--${name}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const src = opt('src'), note = opt('note'), marks = opt('marks') || MARKS, book = opt('book');
const all = flag('all'), sus = flag('sus');
const [cmd, ...rest] = args;

const app = appRows(rules2014());
const byKey = new Map(app.map((r) => [r.key, r]));
const led = readLedger();
/** @param {string} text @returns {never} */
const fail = (text) => { console.error(text); process.exit(1); };
const needSrc = () => src || fail('Нужна папка справочника: --src <папка>');

/** Строка есть у каждой записи и ни у одной лишней; порядок как в приложении. @param {(k: string, old: Row|undefined) => Row} make */
const rebuild = (make) => {
  const old = new Map([...led.values()].flat().map((r) => [r.k, r]));
  for (const s of SECTIONS) led.set(s, app.filter((r) => r.sec === s).map((r) => make(r.key, old.get(r.key))));
};
/** @param {string[]} keys @returns {Row[]} */
const pick = (keys) => keys.map((k) => [...led.values()].flat().find((r) => r.k === k) || fail(`Нет такой записи: ${k}`));

switch (cmd) {
  case 'scan': {
    const books = bookRows(needSrc());
    const { pairs, inner, extra } = pair(app, books);
    rebuild((key, old) => {
      const r = /** @type {import('./ledger/app.js').AppRow} */ (byKey.get(key));
      const got = pairs.get(key);
      const c = got ? compare(r, got[0], inner.get(key)) : { s: [], w: [] };
      const alt = [...new Set((got || []).slice(1).map((b) => b.src.toLowerCase()))].filter((b) => b !== r.book && !fateOf.secret(b));
      return {
        k: key, ...(r.book ? { b: r.book } : {}), ...(r.page || got?.[0].page ? { p: r.page || got?.[0].page } : {}),
        ...(alt.length ? { alt } : {}), ...(got ? {} : { pair: 0 }),
        ...(c.s.length ? { s: c.s } : {}), ...(c.w.length ? { w: c.w } : {}),
        ...(old?.ok ? { ok: old.ok, m: old.m } : {}), ...(old?.n ? { n: old.n } : {}),
      };
    });
    const was = new Map(readMissing().map((m) => [`${m.kind}|${m.en}|${m.b}`, m]));
    /** @type {import('./ledger/store.js').Missing[]} */ const miss = [];
    for (const b of extra) {
      const fate = fateOf(b);
      if (!fate) continue;
      const en = [b.sub || b.race || (b.kind === 'classFeature' ? b.cls : ''), b.name].filter(Boolean).join(': ') + (b.lvl ? ` (${b.lvl})` : '');
      const one = { kind: b.kind, en, b: b.src.toLowerCase(), ...(b.page ? { p: b.page } : {}), ...fate };
      if (!miss.some((m) => m.kind === one.kind && m.en === en && m.b === one.b)) miss.push(was.get(`${one.kind}|${en}|${one.b}`) || one);
    }
    writeMissing(miss.sort((x, y) => x.st.localeCompare(y.st) || x.kind.localeCompare(y.kind) || x.b.localeCompare(y.b) || x.en.localeCompare(y.en)));
    writeLedger(led);
    status();
    break;
  }
  case 'sync': rebuild((k, old) => old || { k, ...(byKey.get(k)?.book ? { b: byKey.get(k)?.book } : {}), pair: 0 }); writeLedger(led); status(); break;
  case 'ok':
    for (const r of pick(rest)) {
      r.ok = print(/** @type {any} */ (byKey.get(r.k)));
      r.m = [...MARKS].filter((m) => marks.includes(m)).join('');
      if (note) r.n = note;
    }
    writeLedger(led);
    break;
  case 'undo': for (const r of pick(rest)) { delete r.ok; delete r.m; } writeLedger(led); break;
  case 'miss': {
    const list = readMissing();
    const hit = list.filter((m) => m.en === rest[0]);
    if (!hit.length || !['add', 'no', 'ask'].includes(rest[1])) fail('miss "<имя>" add|no|ask ["почему"]');
    for (const m of hit) { m.st = /** @type {any} */ (rest[1]); if (rest[2]) m.why = rest[2]; }
    writeMissing(list);
    break;
  }
  case 'close': {
    const rows = led.get(rest[0]) || fail(`Разделы: ${SECTIONS.join(', ')}`);
    const open = rows.filter((r) => !done(r));
    if (open.length) fail(`Рано: не проверено ${open.length}, например ${open.slice(0, 5).map((r) => r.k).join(', ')}`);
    writeClosed([...new Set([...readClosed(), rest[0]])]);
    break;
  }
  case 'list':
    for (const r of led.get(rest[0]) || fail(`Разделы: ${SECTIONS.join(', ')}`)) {
      if ((!all && done(r)) || (book && r.b !== book) || (sus && !r.s)) continue;
      console.log(r.k, r.b || '', r.p ? `с. ${r.p}` : '', [...(r.s || []), ...(r.w || []).map((x) => `(${x})`)].join('; '));
    }
    break;
  case 'show': {
    const books = bookRows(needSrc());
    const { pairs, inner } = pair(app, books);
    for (const r of pick(rest)) {
      const a = /** @type {any} */ (byKey.get(r.k));
      console.log(`\n════ ${r.k} · ${r.b} с. ${r.p ?? '?'}${done(r) ? ' · проверено' : ''}`);
      for (const b of [...(pairs.get(r.k) || []).slice(0, all ? undefined : 1), ...(inner.get(r.k) || [])]) {
        const { entries, entriesHigherLevel, trait, action, reaction, bonus, _lists, hasToken, soundClip, environment, hasFluff, hasFluffImages, referenceSources, reprintedAs, lootTables, inherits, subclassFeatures, classFeatures, classTableGroups, ...f } = b.raw;
        console.log(`── книга: ${b.name} (${b.src} ${b.page ?? ''})\n${JSON.stringify(f)}\n${b.text}`);
      }
      console.log(`── приложение\n${JSON.stringify(a.rec)}\n── описание\n${flat(a.text)}`);
      if (r.s || r.w) console.log(`── метки: ${[...(r.s || []), ...(r.w || []).map((x) => `(${x})`)].join('; ')}`);
    }
    break;
  }
  case 'status': case undefined: status(); break;
  default: fail(`Нет такой команды: ${cmd}. Как пользоваться, написано в начале tools/ledger.js`);
}

/** Проверена целиком и с тех пор не менялась. @param {Row} r */
function done(r) { const a = byKey.get(r.k); return !!a && r.m === MARKS && r.ok === print(a); }

function status() {
  /** @type {Record<string, any>} */ const t = {};
  const sum = { всего: 0, проверено: 0, подозрительных: 0, 'есть мелочи': 0, 'без пары': 0 };
  for (const [s, rows] of led) {
    const open = rows.filter((r) => !done(r));
    const one = { всего: rows.length, проверено: rows.length - open.length, подозрительных: open.filter((r) => r.s).length, 'есть мелочи': open.filter((r) => !r.s && r.w).length, 'без пары': open.filter((r) => r.pair === 0).length };
    for (const k of /** @type {(keyof typeof sum)[]} */ (Object.keys(sum))) sum[k] += one[k];
    t[s] = { ...one, закрыт: readClosed().includes(s) ? 'да' : '' };
  }
  console.table({ ...t, ИТОГО: sum });
  const m = readMissing();
  console.log(`Нет в приложении: внести ${m.filter((x) => x.st === 'add').length}, решить ${m.filter((x) => x.st === 'ask').length}, не вносим ${m.filter((x) => x.st === 'no').length}`);
}
