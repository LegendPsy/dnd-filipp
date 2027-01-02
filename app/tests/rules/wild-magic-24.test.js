// Дикая магия 2024 года (rules/2024/wild-magic.js) на столе «основа 2014, дикая магия 2024»: таблица и числа переписаны
// руками с английского оригинала (Книга игрока 2024, с. 149–150), кубики подставлены, каждое число посчитано руками.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHero } from '../../engine/format/hero.js';
import { rowsOf } from '../../engine/format/check.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { rollMeaning } from '../../engine/ui/roll-meaning.js';
import { makeTables } from '../../rules/table.js';
import { SURGE_ROWS } from '../../rules/2014/classes/sorcerer/wild-surge.js';
import { leveler } from '../../engine/create/levelup.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';

const T = makeTables(), R = T.of({}), L = leveler(R);
const KEY = 'sub:wild-magic';
const N = T.of({ house: { mix: { [KEY]: '2024' } } });

/** Кубики по порядку. @param {number[]} vals */
const seq = (vals) => { let i = 0; const f = () => { if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`); return vals[i++] - 1; }; f.left = () => vals.length - i; return f; };
/** Чародей «Дикой магии» 2014 года уровня lv. @param {number} lv @returns {any} */
function sorc(lv) {
  const s = R.subclasses.get('wild-magic');
  let h = newHero('sorcerer', { sub: 'wild-magic' });
  while (h.build.lv.length < lv) { const r = apply(h, { t: 'level.up', entry: nextLevel(L, h, s).entry }, R); assert.ok(!r.no, r.no?.n); h = r.hero; }
  return h;
}
const H5 = sorc(5), H14 = sorc(14), H18 = sorc(18);
/** Стол 2024 у дикой магии, свой ход боя. @param {any} h @param {any} [state] */
function at24(h, state = {}) {
  const x = run({ ...h, state: { ...h.state, ...state } }, [{ t: 'table.set', k: KEY, v: '2024' }]).hero;
  return run(x, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
}
/** Команды подряд: отказов нет, все кубики брошены, герой верен. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  const src = seq(vals);
  let h = hero, out = /** @type {any} */ ({});
  /** @type {any[]} */
  const events = [];
  for (const cmd of cmds) {
    const r = apply(h, cmd, R, { src });
    assert.ok(!r.no, `${JSON.stringify(cmd)}: ${r.no?.n}`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
    events.push(...r.events);
    out = r.out; h = r.hero;
  }
  assert.deepEqual(checkHero(h, R), []);
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, out, events, sheet: derive(h, R) };
}
const no = (/** @type {any} */ h, /** @type {any} */ cmd) => { const r = apply(h, cmd, R, { src: seq([]) }); assert.ok(r.no, `${cmd.t}: ждал отказ`); return r.no; };
const acts = (/** @type {any} */ h) => (h.state.act || []).map((/** @type {any} */ a) => a.id);
const TIDES = { res: { 'tides-of-chaos': 1 } };
const row = (/** @type {any} */ h, /** @type {number} */ v, /** @type {number[]} */ more = []) => run(h, [{ t: 'surge', how: 'table' }], [v, ...more]);

/** Таблица, переписанная с оригинала: что делает строка. sub — исходы второго броска по порядку. @type {any[]} */
const BOOK = [
  [1, { eff: '1 min', turn: 'wild-surge' }], [5, { die: 4, sub: [{}, {}, {}, {}] }], [9, { eff: '1 min', turnHeal: 5 }], [13, { eff: '1 min', end: 'cast-save' }],
  [17, { die: 8, sub: [{ eff: '1 min' }, { eff: '1 min', mods: ['size'] }, { eff: 'disp' }, { eff: '1 min' }, { eff: '1 min' }, { eff: '1 min', mods: ['adv.skill-perception'] }, { eff: '1 min', mods: [] }, { eff: '24 h' }] }],
  [21, { eff: '1 min' }], [25, { eff: 'next-turn-end' }], [29, { eff: '1 min', end: 'cast-dmg' }], [33, { eff: '1 min', mods: ['res.all'] }],
  [37, { eff: '1 round', cond: 'incapacitated', mods: ['vuln.all'] }], [41, { eff: '1 min' }], [45, { eff: '1 min', cond: 'invisible', end: 'attack,my-dmg,cast' }],
  [49, { eff: '1 min', mods: ['ac', 'immune.magic-missile'] }], [53, { hook: 'extra-action' }],
  [57, { die: 10, sub: [{ spell: 'confusion' }, { spell: 'fireball', slot: 3 }, { spell: 'fog-cloud' }, { spell: 'fly' }, { spell: 'grease' }, { spell: 'levitate' }, { spell: 'magic-missile', slot: 5 }, { spell: 'mirror-image' }, { spell: 'polymorph', save: 'wis', eff: '1 h' }, { spell: 'see-invisibility' }] }],
  [61, { eff: '1 min' }], [65, { eff: '1 h' }], [69, { eff: 'next-turn-end', cond: 'frightened' }], [73, {}], [77, { roll: '1d4' }], [81, { eff: '1 min' }],
  [85, { dmg: '1d10 necro', heal: 'dmg * n', upTo: 3 }], [89, { dmg: '4d10 elec' }], [93, { eff: '1 min', mods: ['vuln.pierce'] }],
  [97, { die: 6, sub: [{ heal: '2d10' }, { roll: '2d10' }, { hook: 'regain-slot' }, {}, { hook: 'regain-points' }, { every: 'surge-quirk' }] }],
];

test('таблица 2024 года: 25 строк по четыре числа, каждая делает то, что в книге', () => {
  const t = N.tables.get('wild-surge')?.t;
  assert.deepEqual([t.die, t.at, t.slot, t.auto, t.rows.length], [100, 20, true, 'tides-of-chaos', 25]);
  /** @param {any} r @param {any} w */
  const same = (r, w) => {
    const list = (/** @type {any} */ x) => (x === undefined ? undefined : [].concat(x).join(','));
    assert.equal(r.eff?.dur, w.eff, `${r.id}: срок`);
    assert.equal(list(r.eff?.end), w.end ?? (r.id === 'surge-41' ? 'turn-start,zero' : undefined), `${r.id}: когда кончится`);
    assert.equal(list(r.eff?.cond), w.cond, `${r.id}: состояние`);
    if (w.mods) assert.deepEqual((r.eff?.mods || []).map((/** @type {any} */ m) => m.k), w.mods, `${r.id}: что меняет`);
    assert.equal(r.eff?.turn?.heal, w.turnHeal, r.id);
    assert.equal(r.eff?.turn?.hook, w.turn, r.id);
    for (const k of ['spell', 'slot', 'roll', 'heal', 'hook', 'every']) assert.equal(r[k], w[k], `${r.id}: ${k}`);
    assert.equal(r.dmg ? `${r.dmg[0].d} ${r.dmg[0].t}` : undefined, w.dmg, `${r.id}: урон`);
    assert.equal(r.save?.ab, w.save, r.id);
    assert.equal(r.upTo?.n, w.upTo, r.id);
    assert.ok(r.n.length > 2);
  };
  for (const [i, [lo, w]] of BOOK.entries()) {
    const r = t.rows[i];
    assert.deepEqual([r.lo, r.hi], [lo, lo + 3]);
    assert.equal(r.sub?.die, w.die, r.id);
    if (!w.sub) same(r, w);
    for (const [j, x] of (w.sub || []).entries()) { assert.deepEqual([r.sub.rows[j].lo, r.sub.rows[j].hi], [j + 1, j + 1]); same(r.sub.rows[j], x); }
  }
  const ids = rowsOf(t).map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  // строки 2014 года остались собой: правка делает новую запись, а не меняет прежнюю
  assert.equal(SURGE_ROWS.find((r) => r.id === 'surge-91')?.eff.dur, '1 min');
});

test('окно броска называет число волны этого стола, а журнал помнит время броска (СМ-9)', () => {
  // приложение бросает со временем нажатия (now): время и число волны не занимают место друг друга
  const now = Date.UTC(2027, 0, 2, 5, 48);
  const say = (/** @type {any} */ h, /** @type {number} */ v) => {
    const c = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]).hero;
    const r = /** @type {any} */ (apply(c, { t: 'surge', step: true }, R, { src: seq([v]), now }));
    assert.ok(!r.no, r.no?.n);
    assert.equal(r.hero.log.at(-1).at, now);
    const e = r.events.find((/** @type {any} */ x) => x.t === 'roll');
    assert.deepEqual(checkEvent(e), []);
    return rollMeaning(e, r.events);
  };
  const h14 = run(H5, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero, h24 = at24(H5);
  assert.deepEqual([say(h14, 1), say(h14, 12)], ['Единица: волна дикой магии', 'Волны нет: она только на единице']);
  assert.deepEqual([say(h24, 20), say(h24, 12), say(h24, 1)], ['20: волна дикой магии', 'Волны нет: она только на 20', 'Волны нет: она только на 20']);
});

test('волна только на «20», только после заклинания с ячейкой, раз в ход', () => {
  const h = at24(H5);
  const mm = { t: 'cast', spell: 'magic-missile', slot: 1 };
  const c = run(h, [mm], [1, 1, 1]);
  assert.equal(c.out.cast.surgeAsk, true);
  assert.equal(c.hero.state.surge, undefined, '«Поток хаоса» цел: сама волна не приходит');
  const one = run(c.hero, [{ t: 'surge', step: true }], [1]);
  assert.equal(one.hero.state.surge, undefined, 'единица теперь ничего не значит');
  assert.equal(one.events.find((e) => e.t === 'roll').wave, 20, 'экран узнаёт число волны от броска');
  assert.equal(no(one.hero, { t: 'surge' }).code, 'once');
  const twenty = run(c.hero, [{ t: 'surge', step: true }], [20]);
  assert.equal(twenty.hero.state.surge.due, true);
  // 50 → щит: КД +2
  const w = run(twenty.hero, [{ t: 'surge', how: 'due' }], [50]);
  assert.equal(w.out.surge.row, 'surge-51');
  assert.deepEqual(w.out.surge.diff.map((/** @type {any} */ d) => [d.k, d.now - d.was]), [['ac', 2]]);
});

test('«Поток хаоса»: заклинание с ячейкой возвращает его, и волна приходит сама, без к20', () => {
  const h = at24(H5, TIDES);
  assert.equal(derive(h, R).res['tides-of-chaos'].left, 0);
  // заговор ничего не возвращает
  const bolt = run(h, [{ t: 'cast', spell: 'ray-of-frost' }], [10]);
  assert.equal(bolt.sheet.res['tides-of-chaos'].left, 0);
  assert.equal(bolt.hero.state.surge, undefined);
  const c = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  assert.equal(c.sheet.res['tides-of-chaos'].left, 1);
  assert.deepEqual(c.hero.state.surge, { table: 'wild-surge', rolls: [], due: true, auto: true });
  assert.equal(no(c.hero, { t: 'surge' }).code, 'wait');
  // 36 → сопротивление всему
  const w = run(c.hero, [{ t: 'surge', how: 'due' }], [36]);
  assert.ok(acts(w.hero).includes('surge-71'));
  // к20 за этот ход ещё не бросали: он не потрачен
  assert.equal(w.hero.state.turn.used?.surge, undefined);
  // по правилам 2014 года то же заклинание волну само не приводит
  const old = run(run({ ...H5, state: { ...H5.state, ...TIDES } }, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  assert.equal(old.hero.state.surge, undefined);
  assert.equal(old.sheet.res['tides-of-chaos'].left, 0);
});

test('второй бросок: гость, причуда, случайное заклинание, подарок', () => {
  const h = at24(H5, { hp: { cur: 10, temp: 0 }, slots: { used: { 1: 2, 2: 1 } } });
  const h1 = derive(h, R), g = row(h, 6, [4]);
  assert.deepEqual([g.out.surge.up, g.out.surge.die2, g.out.surge.row], ['surge-guest', 4, 'surge-47']);
  assert.deepEqual(g.events.filter((e) => e.t === 'surge'), [{ t: 'surge', roll: 6, row: 'surge-47' }]);
  // глаз: преимущество в любом Восприятии; пузыри говорить не мешают
  const eye = row(h, 18, [6]);
  assert.equal(rollInfo(eye.sheet, { kind: 'skill', skill: 'perception' }).adv, 1);
  assert.equal(rollInfo(h1, { kind: 'skill', skill: 'perception' }).adv, 0);
  assert.equal(run(row(h, 17, [7]).hero, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]).out.cast.spell, 'magic-missile');
  assert.equal(row(h, 20, [8]).hero.state.act.at(-1).left, '24 h');
  // Огненный шар 3 круга: 8к6, ячейка цела
  const f = row(h, 57, [2, 1, 2, 3, 4, 5, 6, 1, 2]);
  assert.equal(f.out.surge.spell.id, 'fireball');
  assert.deepEqual(f.hero.state.slots, h.state.slots);
  // Видение невидимого на себя, без концентрации, час
  const see = row(h, 60, [10]);
  assert.equal(see.hero.state.act.find((/** @type {any} */ a) => a.id === 'see-invisibility').left, '1 h');
  assert.equal(see.hero.state.conc, undefined);
  // козёл: провал спасброска Мудрости
  const goat = row(h, 59, [9, 1]);
  assert.equal(goat.out.surge.saved, false);
  const g2 = run(goat.hero, [{ t: 'use', act: 'surge-77-goat' }]);
  assert.equal(g2.hero.state.form.id, 'goat');
  assert.deepEqual(acts(row(h, 59, [9, 20]).hero), [], 'устоял — ничего');
  // подарки: себе 2к10; другу 2к10 (ваши хиты прежние); младшая ячейка; единицы
  assert.equal(row(h, 97, [1, 4, 5]).hero.state.hp.cur, 19);
  const ally = row(h, 98, [2, 4, 5]);
  assert.deepEqual([ally.out.surge.die, ally.hero.state.hp.cur], [9, 10]);
  assert.deepEqual(row(h, 99, [3]).hero.state.slots.used, { 1: 1, 2: 1 });
  assert.equal(row(h, 100, [4]).out.surge.row, 'surge-ally-slot');
  const sp = row(at24(H5, { res: { 'sorcery-points': 3 } }), 97, [5]);
  assert.equal(sp.sheet.res['sorcery-points'].left, 5);
  // шестёрка: все восемь причуд сразу
  const all = row(h, 97, [6]);
  assert.deepEqual(acts(all.hero).sort(), ['surge-17', 'surge-23', 'surge-25', 'surge-49', 'surge-61', 'surge-79', 'surge-93', 'surge-97']);
});

test('строки, где 2024 год поменял числа: невидимость, страх, час второго шанса, до трёх существ', () => {
  const h = at24(H5, { hp: { cur: 10, temp: 0 } });
  const inv = row(h, 46);
  assert.ok(inv.sheet.cond.includes('invisible'));
  assert.ok(!run(inv.hero, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]).sheet.cond.includes('invisible'), 'наложил заклинание — виден');
  assert.ok(row(h, 70).sheet.cond.includes('frightened'));
  assert.equal(row(h, 66).hero.state.act[0].left, '1 h');
  // 85–88: урон 7, существ не больше трёх
  const w = run(h, [{ t: 'surge', how: 'table' }], [86]);
  assert.deepEqual(no(w.hero, { t: 'surge.pick', roll: 86, opts: { n: 4 } }).need.from, [0, 1, 2, 3]);
  assert.equal(run(w.hero, [{ t: 'surge.pick', roll: 86, opts: { n: 3 } }], [7]).hero.state.hp.cur, Math.min(10 + 21, w.sheet.hp.max));
  // первая строка: в начале хода бросок сам, повтор 01–04 не в счёт
  const again = run(row(h, 3).hero, [{ t: 'turn.end' }, { t: 'turn.start' }], [4]);
  assert.equal(again.out.surge.skip, true);
});

test('«Подчинение удачи» — 1 единица; 14 уровень — два броска; 18 — исход выбирают', () => {
  const h = at24(H14);
  const left = derive(h, R).res['sorcery-points'].left;
  const b = run(h, [{ t: 'use', act: 'bend-luck', opts: { sign: 1 } }], [3]);
  assert.equal(b.sheet.res['sorcery-points'].left, left - 1);
  const two = run(h, [{ t: 'surge', how: 'table' }], [18, 51]);
  assert.deepEqual(two.hero.state.surge.rolls, [18, 51]);
  assert.equal(run(two.hero, [{ t: 'surge.pick', roll: 18 }], [2]).out.surge.row, 'surge-93', 'второй бросок — после выбора');

  const k = at24(H18, TIDES);
  assert.ok(!derive(k, R).acts.some((/** @type {any} */ a) => a.id === 'spell-bombardment'), '«Разрушительных заклинаний» в 2024 году нет');
  assert.ok(no(k, { t: 'use', act: 'tamed-surge' }).need.from.length === 24, 'любой исход, кроме последнего');
  assert.ok(no(k, { t: 'use', act: 'tamed-surge', opts: { row: 'surge-gift' } }).need);
  // волна уже ждёт броска («Поток хаоса»): вместо него выбирают исход
  const due = run(k, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  const t = run(due.hero, [{ t: 'use', act: 'tamed-surge', opts: { row: 'surge-51' } }]);
  assert.equal(t.hero.state.surge, undefined);
  assert.equal(t.out.surge.row, 'surge-51');
  assert.equal(t.sheet.res['tamed-surge'].left, 0);
  assert.ok(acts(t.hero).includes('surge-51'));
  assert.equal(no(t.hero, { t: 'use', act: 'tamed-surge', opts: { row: 'surge-71' } }).code, 'used');
  // у выбранного исхода кости свои: причуду решает к8
  assert.equal(run(due.hero, [{ t: 'use', act: 'tamed-surge', opts: { row: 'surge-quirk' } }], [1]).out.surge.row, 'surge-97');
  // сколько существ — тоже вопрос
  assert.equal(no(due.hero, { t: 'use', act: 'tamed-surge', opts: { row: 'surge-83' } }).need.field, 'n');
});

test('решение стола посреди игры: идущий исход и потраченное не ломают героя, «Отменить» возвращает всё', () => {
  // исход «Невидимое видно» есть только в таблице 2014 года
  const was = run(H18, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
  const on = run(was, [{ t: 'surge', how: 'table' }], [3, 9]).hero;
  const see = run(on, [{ t: 'surge.pick', roll: 3 }]).hero;
  assert.deepEqual(acts(see), ['surge-03']);
  const j = play(journal(see), { t: 'table.set', k: KEY, v: '2024' }, R);
  assert.ok(!j.no, j.no?.n);
  assert.deepEqual(checkHero(j.journal.hero, R), []);
  assert.deepEqual(acts(j.journal.hero), [], 'такого исхода в таблице 2024 года нет: он кончился вместе со старой таблицей');
  const back = play(j.journal, { t: 'undo' }, R);
  assert.deepEqual(back.journal.hero.state, see.state);
  assert.equal(back.journal.hero.house, see.house);
  // волна, что ждёт выбора из двух, при смене стола ждёт дальше: выпавшее то же, исход — по новой таблице
  const w = run(on, [{ t: 'table.set', k: KEY, v: '2024' }]).hero;
  assert.equal(run(w, [{ t: 'surge.pick', roll: 9 }]).out.surge.row, 'surge-15');
});
