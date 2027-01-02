// Проверка механик целиком (ревизия 2026-12-13): `node tools/mech-audit.js [--table 2024]` (чей стол: tools/table-arg.js).
//
// Что делает, без браузера, за полминуты:
//  1. Поднимает каждый подкласс всех 13 классов на уровнях 1, 3, 6, 11, 17, 20 (708 героев) и в бою нажимает
//     каждое умение и накладывает каждое заклинание; спрашивает «что можно сейчас» на все события.
//     Падение ядра (исключение) — ошибка; отказ — это нормально, но в тексте отказа не должно быть
//     служебных слов («(id)», undefined, NaN).
//  2. Кладёт каждую вещь (2036) двум героям, изучает, надевает, настраивается и нажимает её умения.
//  3. Ищет слова «когда срабатывает» (when), о которых экран никогда не спрашивает ядро,
//     и команды ядра, которые экран не посылает нигде.
// Итог — сводка в консоль; код выхода 1, если ядро где-то упало или отказ говорит служебными словами.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMANDS } from '../engine/format/dict.js';
import { derive } from '../engine/core/derive.js';
import { apply } from '../engine/core/apply.js';
import { offers, moments, AROUND } from '../engine/core/offers.js';
import { tableArg } from './table-arg.js';
import { walk } from '../tests/rules/helpers.js';

const APP = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2), { bundle, rules } = tableArg(args);
/** @type {string[]} */ const crashes = [];
/** @type {string[]} */ const words = [];
let heroes = 0, uses = 0, casts = 0, items = 0;
const BAD = /\(id\)|undefined|NaN|\[object/;

/** @param {any} h @param {any} cmd @param {string} tag */
function tryIt(h, cmd, tag) {
  try {
    const r = apply(h, cmd, rules, { src: () => 9 });
    if (r.no && BAD.test(r.no.n)) words.push(`${tag} → ${r.no.n}`);
    if (!r.no && /NaN/.test(JSON.stringify(r.out || {}))) words.push(`${tag}: NaN в итоге`);
    return r;
  } catch (e) {
    crashes.push(`${tag} :: ${/** @type {Error} */ (e).message.split('\n')[0]}`);
    return null;
  }
}

// 1. классы
const EVS = ['hit', 'damage', 'zero', 'attack', 'miss', 'my-hit', 'turn-start', 'turn-end', 'fail-save', 'fail-check', ...AROUND];
for (const cls of bundle.classes) {
  for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
    /** @type {Array<[number, any]>} */
    const snaps = [];
    walk(sub.id, bundle, (lvl, hero) => { if ([1, 3, 6, 11, 17, 20].includes(lvl)) snaps.push([lvl, structuredClone(hero)]); }, cls.id);
    for (const [lvl, h0] of snaps) {
      heroes++;
      const tag = `${cls.id}/${sub.id}@${lvl}`;
      const sh = derive(h0, rules);
      const f = apply(h0, { t: 'turn.start' }, rules, { src: () => 9 });
      const h = f.no ? h0 : f.hero;
      for (const a of sh.acts) { uses++; tryIt(h, { t: 'use', act: a.id }, `${tag} use ${a.id}`); }
      for (const s of sh.spells) {
        const rec = rules.spells.get(s.id);
        casts++;
        const slot = rec.lvl ? (sh.slots.find((/** @type {any} */ x) => x.lvl >= rec.lvl && x.max > 0)?.lvl ?? (sh.pact?.lvl >= rec.lvl ? sh.pact.lvl : undefined)) : undefined;
        tryIt(h, { t: 'cast', spell: s.id, ...(slot ? { slot } : {}) }, `${tag} cast ${s.id}`);
      }
      for (const t of EVS) { try { offers(h, { t }, rules); } catch (e) { crashes.push(`${tag} offers ${t} :: ${/** @type {Error} */ (e).message}`); } }
      try { moments(h, rules); } catch (e) { crashes.push(`${tag} moments :: ${/** @type {Error} */ (e).message}`); }
    }
  }
}

// 2. вещи
/** @type {Record<string, any>} */
const two = {};
walk('school-of-evocation', bundle, (l, x) => { if (l === 11) two.wizard = structuredClone(x); }, 'wizard');
walk('champion', bundle, (l, x) => { if (l === 11) two.fighter = structuredClone(x); }, 'fighter');
for (const [hk, h0] of Object.entries(two)) {
  for (const it of bundle.items) {
    items++;
    let h = structuredClone(h0);
    /** @param {any} cmd @param {string} tag */
    const P = (cmd, tag) => { const r = tryIt(h, cmd, `${hk} ${it.id} ${tag}`); if (r && !r.no) h = r.hero; return r; };
    const r = P({ t: 'item.add', id: it.id }, 'add');
    if (!r || r.no) continue;
    const uid = h.bag.items.at(-1).uid;
    if (it.magic) P({ t: 'item.study', uid, how: 'rest' }, 'study');
    if (it.magic?.attune) P({ t: 'item.attune', uid, on: true }, 'attune');
    const sh = derive(h, rules);
    for (const a of sh.acts.filter((/** @type {any} */ a) => a.item === uid)) { uses++; P({ t: 'use', act: a.id }, `use ${a.id}`); }
  }
}

// 3. слова when, о которых экран не спрашивает; команды, которых экран не посылает
const ASKED = new Set([...AROUND, 'init', 'turn-start', 'turn-end', 'hit', 'hit-melee', 'damage', 'damage-elemental', 'zero', 'attack', 'miss', 'spell-miss',
  'my-hit', 'crit', 'fail-save', 'fail-check', 'check', 'save', 'check-or-save', 'cast', 'cast-dmg', 'cast-save', 'rest-long', 'rest-short',
  // под итогом броска урона или лечения (afterRolls на «Бое»)
  'my-dmg', 'dmg-roll', 'my-heal', 'heal-roll']);
/** @type {Record<string, string[]>} */
const silent = {};
/** @param {any[]} list @param {string} src */
const scan = (list, src) => {
  for (const a of list || []) {
    for (const w of [].concat(a.when ?? []).flatMap((/** @type {string} */ x) => x.split(','))) if (!ASKED.has(w)) (silent[w] ||= []).push(`${src}: ${a.n || a.id}`);
    scan(a.eff?.acts, src);
  }
};
for (const k of ['classes', 'subclasses', 'options', 'races', 'feats', 'items']) for (const o of bundle[k]) { for (const f of o.feats || []) scan(f.acts, o.id); scan(o.acts, o.id); }
/** @param {string} dir @returns {string[]} */
const jsFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? jsFiles(join(dir, d.name)) : d.name.endsWith('.js') ? [join(dir, d.name)] : []);
const ui = jsFiles(join(APP, 'engine/ui')).map((f) => readFileSync(f, 'utf8')).join('\n');
const unsent = Object.keys(COMMANDS).filter((c) => !ui.includes(`'${c}'`));

console.log(`Героев ${heroes}, нажатий умений ${uses}, заклинаний ${casts}, вещей ${items}.`);
console.log(`Падений ядра: ${crashes.length}. Отказов служебными словами: ${words.length}.`);
for (const x of [...crashes, ...words].slice(0, 30)) console.log('  ' + x);
console.log('Слова «когда», о которых экран не спрашивает:');
for (const [w, l] of Object.entries(silent)) console.log(`  ${w} (${l.length}): ${l.slice(0, 6).join('; ')}`);
console.log(`Команды ядра, которых экран не посылает: ${unsent.join(', ') || 'нет'}`);
process.exit(crashes.length || words.length ? 1 : 0);
