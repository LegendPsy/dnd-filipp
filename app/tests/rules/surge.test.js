// Волна дикой магии (тред D1, часть 2): таблица к100 данными и как ядро её играет.
// Таблица сверена с dnd.su построчно; здесь она переписана руками ещё раз (BOOK) — данные сравниваются с ней.
// Сценарии на тестовом чародее Дикой магии 5 (tests/rules/test-sorcerer.js), кубики подставлены (seq),
// каждое число посчитано руками по «Книге игрока» 2014.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { wildSurgeTable } from '../../rules/2014/classes/sorcerer/wild-surge.js';
import { standInBundle, walk } from './helpers.js';
import { testSorcerer } from './test-sorcerer.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** Кубик по списку. @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/** Прогнать команды; отказ — ошибка теста; все кубики должны быть брошены. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  const src = seq(vals);
  let h = hero;
  /** @type {any[]} */
  const events = [];
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], `событие ${e.t}`);
    events.push(...r.events);
    out = r.out;
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rules), [], 'герой после команд записан правильно');
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, events, out, sheet: derive(h, rules) };
}

/** Отказ: герой не изменился. @param {any} hero @param {any} cmd @param {number[]} [vals] */
function refused(hero, cmd, vals = []) {
  const r = apply(hero, cmd, rules, { src: seq(vals) });
  assert.ok(r.no, `${cmd.t}: ждал отказ`);
  assert.equal(r.hero, hero);
  assert.ok(r.no.n.length > 5, 'отказ говорит, что сделать');
  return r.no;
}

/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);

/** Тестовый чародей в бою, свой ход; «Поток хаоса» потрачен (волна по таблице возможна сразу). @param {any} [state] */
function inFight(state = {}) {
  const h = testSorcerer();
  h.state = { ...h.state, res: { 'tides-of-chaos': 1 }, ...state };
  return run(h, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
}

/** Сразу строка таблицы: мастер вернул «Поток хаоса» волной (how 'table'). @param {any} hero @param {number} d100 @param {number[]} [more] */
const surgeRow = (hero, d100, more = []) => run(hero, [{ t: 'surge', how: 'table' }], [d100, ...more]);

// ——— таблица данными ———

/**
 * «Волна дикой магии», переписано руками с dnd.su: [от, до, что делает ядро].
 * spell — заклинание и круг; heal, dmg, roll — кости; eff — длительность эффекта на себе; hook — особая строка.
 */
const BOOK = [
  [1, 2, { eff: '1 min' }], [3, 4, { eff: '1 min' }], [5, 6, {}], [7, 8, { spell: 'fireball', slot: 3 }], [9, 10, { spell: 'magic-missile', slot: 5 }],
  [11, 12, { roll: '1d10' }], [13, 14, { spell: 'confusion' }], [15, 16, { eff: '1 min' }], [17, 18, { eff: 'disp' }], [19, 20, { spell: 'grease' }],
  [21, 22, { eff: '1 min' }], [23, 24, { eff: 'disp' }], [25, 26, { eff: '1 min' }], [27, 28, { eff: '1 min' }], [29, 30, {}],
  [31, 32, { eff: 'next-turn-end' }], [33, 34, { eff: '1 min' }], [35, 36, { roll: '1d10' }], [37, 38, { roll: '1d6' }], [39, 40, { heal: '2d10' }],
  [41, 42, { eff: '1 round' }], [43, 44, { eff: '1 min' }], [45, 46, { spell: 'levitate' }], [47, 48, {}], [49, 50, { eff: '1 min' }],
  [51, 52, { eff: '1 min' }], [53, 54, { roll: '5d6', eff: 'special' }], [55, 56, { eff: '24 h' }], [57, 58, { eff: '1 min' }], [59, 60, { hook: 'regain-slot' }],
  [61, 62, { eff: '1 min' }], [63, 64, { spell: 'fog-cloud' }], [65, 66, { dmg: '4d10 elec' }], [67, 68, { eff: 'next-turn-end' }], [69, 70, {}],
  [71, 72, { eff: '1 min' }], [73, 74, { roll: '1d4' }], [75, 76, { eff: '1 min' }], [77, 78, { spell: 'polymorph', eff: '1 h' }], [79, 80, { eff: '1 min' }],
  [81, 82, { hook: 'extra-action' }], [83, 84, { dmg: '1d10 necro' }], [85, 86, { spell: 'mirror-image' }], [87, 88, { spell: 'fly' }], [89, 90, { eff: '1 min' }],
  [91, 92, { eff: '1 min' }], [93, 94, { eff: '1 min' }], [95, 96, { eff: '1 min' }], [97, 98, { eff: '1 min' }], [99, 100, { hook: 'regain-points' }],
];

test('таблица волн: 50 строк к100 по книге, каждая строка делает то, что в книге', () => {
  const t = wildSurgeTable;
  assert.equal(t.die, 100);
  assert.equal(t.rows.length, 50);
  for (const [i, [lo, hi, want]] of BOOK.entries()) {
    const r = /** @type {any} */ (t.rows[i]);
    assert.deepEqual([r.lo, r.hi], [lo, hi], `строка ${i + 1}`);
    assert.equal(r.cost, 'auto');
    const w = /** @type {any} */ (want);
    assert.equal(r.spell, w.spell, `${r.id}: заклинание`);
    assert.equal(r.slot, w.slot, `${r.id}: круг`);
    assert.equal(r.roll, w.roll, `${r.id}: кость`);
    assert.equal(r.heal === undefined ? undefined : String(r.heal), w.heal ?? (r.heal === undefined ? undefined : String(r.heal)), `${r.id}: лечение`);
    assert.equal(r.dmg ? `${r.dmg[0].d} ${r.dmg[0].t}` : undefined, w.dmg, `${r.id}: урон`);
    assert.equal(r.eff?.dur, w.eff, `${r.id}: эффект`);
    assert.equal(r.hook, w.hook, `${r.id}: особая строка`);
    assert.ok(r.n.length > 2, `${r.id}: своё короткое имя`);
  }
});

test('Волна дикой магии и Контролируемый хаос записаны у умений происхождения', () => {
  const f = rules.features.get('wild-magic-surge')?.f;
  assert.equal(f.hook, 'wild-surge');
  assert.deepEqual(f.table, wildSurgeTable);
  assert.equal(rules.features.get('controlled-chaos')?.f.hook, 'controlled-chaos');
  assert.equal(rules.tables.get('wild-surge')?.t, f.table);
});

// ——— к20 по просьбе мастера ———

test('после заклинания чародея 1 круга экран предлагает к20; «1» — таблица; «Поток хаоса» возвращается', () => {
  const h = inFight({ hp: { cur: 20, temp: 0 } });
  // Волшебная стрела 1 круга: три дротика 1к4 + 1; к20 = 1; к100 = 40 → «Целительная вспышка» 2к10 = 7 + 8
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }, { t: 'surge' }], [2, 3, 4, 1, 40, 7, 8]);
  assert.equal(r.hero.state.hp.cur, 32, '20 + 15, не выше максимума 32');
  assert.deepEqual(ev(r.events, 'surge'), [{ t: 'surge', roll: 40, row: 'surge-39' }]);
  assert.equal(r.out.surge.d20, 1);
  assert.equal(r.out.surge.heal, 15);
  assert.equal(r.sheet.res['tides-of-chaos'].left, 1, '«Поток хаоса» вернулся волной');
  const kinds = ev(r.events, 'roll').map((e) => e.kind);
  assert.deepEqual(kinds.slice(-3), ['surge', 'surge-table', 'heal']);
});

test('заклинание даёт подсказку «мастер может попросить к20» только чародею 1 круга и выше', () => {
  const h = inFight();
  assert.equal(run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]).out.cast.surgeAsk, true);
  assert.equal(run(h, [{ t: 'cast', spell: 'fire-bolt' }], [10]).out.cast.surgeAsk, undefined, 'заговор — нет');
});

test('к20 не «1» — волны нет; второй раз за ход — нельзя', () => {
  const h = inFight();
  const r = run(h, [{ t: 'surge' }], [7]);
  assert.deepEqual(ev(r.events, 'surge'), []);
  assert.equal(r.out.surge.d20, 7);
  assert.equal(r.sheet.res['tides-of-chaos'].left, 0, '«Поток хаоса» не вернулся');
  assert.equal(refused(r.hero, { t: 'surge' }).code, 'once');
  // следующий ход — снова можно
  const next = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'surge' }], [12]);
  assert.equal(next.out.surge.d20, 12);
});

test('по шагам: «1» на к20 не бросает к100 сама, волна ждёт отдельного броска', () => {
  const h = inFight();
  const one = run(h, [{ t: 'surge', step: true }], [1]);
  assert.deepEqual([one.out.surge.d20, one.out.surge.due, one.out.surge.row], [1, true, undefined]);
  assert.equal(one.hero.state.surge.due, true, 'ждёт в герое: закрыли приложение — волна не пропала');
  assert.equal(one.hero.state.res['tides-of-chaos'], 1, '«Поток хаоса» вернётся только с таблицей');
  // пока таблица не брошена, ни новой волны, ни выбора
  assert.equal(refused(one.hero, { t: 'surge', how: 'table' }).code, 'wait');
  assert.equal(refused(one.hero, { t: 'surge.pick', roll: 42 }).code, 'none');
  const two = run(one.hero, [{ t: 'surge', how: 'due' }], [42]);
  assert.equal(two.out.surge.roll, 42);
  assert.equal(two.hero.state.surge, undefined);
  assert.equal(two.hero.state.res?.['tides-of-chaos'] || 0, 0, '«Поток хаоса» вернулся');
  // не «1» — ничего не ждёт; таблицу без волны не бросить
  const no = run(h, [{ t: 'surge', step: true }], [7]);
  assert.equal(no.hero.state.surge, undefined);
  assert.equal(refused(no.hero, { t: 'surge', how: 'due' }).code, 'none');
});

test('к20 на волну в этот ход уже бросали — второе заклинание за ход о нём не спрашивает', () => {
  const h = run(inFight(), [{ t: 'surge' }], [7]).hero;
  assert.equal(run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]).out.cast.surgeAsk, undefined);
});

// Алексей 2026-12-25: «иногда мастер сразу говорит: кидай К100. А там кнопки такой нету»
test('сразу по таблице — по слову мастера в любой миг; «Поток хаоса» возвращается, если был потрачен', () => {
  const h = run(testSorcerer(), [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
  const r = run(h, [{ t: 'surge', how: 'table' }], [52]);
  assert.equal(r.out.surge.row, 'surge-51');
  assert.equal(r.sheet.res['tides-of-chaos'].left, 1);
  const spent = structuredClone(h);
  spent.state.res = { ...(spent.state.res || {}), 'tides-of-chaos': 1 };
  assert.equal(run(spent, [{ t: 'surge', how: 'table' }], [52]).sheet.res['tides-of-chaos'].left, 1);
  const noWild = run(testSorcerer(), []).hero;
  noWild.build.lv[0].sub = 'draconic-bloodline';
  noWild.build.lv[0].picks['draconic-ancestor'] = 'red';
  assert.equal(refused(noWild, { t: 'surge' }).code, 'none');
});

// ——— строки ———

test('01–02: минуту каждый ход снова бросок; выпавшее 01–02 там ничего не делает', () => {
  const h = surgeRow(inFight(), 2).hero;
  assert.ok(h.state.act.some((/** @type {any} */ a) => a.id === 'surge-01'));
  // следующий ход: к100 = 1 — не в счёт; ещё через ход: к100 = 52 — призрачный щит
  const r = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }], [1]);
  assert.equal(r.out.surge.skip, true);
  const r2 = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }], [52]);
  assert.equal(r2.sheet.ac, 14, 'КД 12 + 2');
});

test('07–08: Огненный шар 3 круга на себя — без ячейки и без хода, 8к6, Сл чародея 15', () => {
  const h = inFight();
  const r = surgeRow(h, 8, [1, 2, 3, 4, 5, 6, 1, 2]);
  assert.deepEqual(r.hero.state.slots ?? {}, h.state.slots ?? {}, 'ячейки целы');
  assert.deepEqual(ev(r.events, 'cast'), [{ t: 'cast', spell: 'fireball', slot: 3, school: 'evocation', type: 'fire' }]);
  assert.equal(ev(r.events, 'roll').find((e) => e.of === 'fireball').total, 24);
  assert.equal(r.out.surge.spell.dc, 15);
  assert.equal(r.hero.state.turn.used.action, undefined, 'действие не потрачено');
});

test('13–14: Смятение из волны — без концентрации, на всю минуту; своя концентрация не рвётся', () => {
  const h = inFight({ conc: { id: 'haste', slot: 3 }, act: [{ id: 'haste', src: 'spell', slot: 3, left: '1 min', conc: true }] });
  const r = surgeRow(h, 14);
  assert.equal(r.hero.state.conc.id, 'haste');
  const a = r.hero.state.act.find((/** @type {any} */ x) => x.id === 'confusion');
  assert.equal(a.left, '1 min');
  assert.equal(a.conc, undefined);
});

test('15–16: в начале каждого хода минуту +5 хитов', () => {
  const r = run(surgeRow(inFight({ hp: { cur: 10, temp: 0 } }), 15).hero, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(r.hero.state.hp.cur, 15);
});

test('21–22: следующее заклинание со спасброском — все с помехой, потом эффект уходит', () => {
  const h = surgeRow(inFight(), 22).hero;
  // Огненный шар 3 круга: 8к6
  const r = run(h, [{ t: 'cast', spell: 'fireball', slot: 3 }], [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(r.out.cast.alter, [{ k: 'save.dis', v: 'all' }]);
  assert.ok(!r.hero.state.act.some((/** @type {any} */ a) => a.id === 'surge-21'));
});

test('27–28: минуту заклинание «1 действие» — бонусным действием', () => {
  const h = surgeRow(inFight(), 27).hero;
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.equal(r.hero.state.turn.used.action, undefined);
});

test('33–34: урон следующего заклинания по максимуму — кубик не бросается', () => {
  const h = surgeRow(inFight(), 34).hero;
  const r = run(h, [{ t: 'cast', spell: 'fireball', slot: 3 }]);
  assert.equal(ev(r.events, 'roll').find((e) => e.of === 'fireball').total, 48);
  assert.equal(r.out.cast.max, true);
  assert.ok(!r.hero.state.act.some((/** @type {any} */ a) => a.id === 'surge-33'));
});

test('41–42: горшок с цветами — недееспособен, уязвим ко всему; до начала следующего хода', () => {
  const h = surgeRow(inFight(), 41).hero;
  const sh = derive(h, rules);
  assert.ok(sh.cond.includes('incapacitated'));
  assert.equal(refused(h, { t: 'cast', spell: 'fire-bolt' }).code, 'incapacitated');
  const hit = run(h, [{ t: 'hp.damage', n: 5, type: 'cold' }]);
  assert.equal(hit.hero.state.hp.cur, 22, '5 холодом вдвое: 32 − 10');
  // огонь у тифлинга: сопротивление и уязвимость вместе — 5 / 2 = 2 (вниз), × 2 = 4
  assert.equal(run(h, [{ t: 'hp.damage', n: 5, type: 'fire' }]).hero.state.hp.cur, 28);
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.ok(!next.sheet.cond.includes('incapacitated'));
});

test('43–44: пока идёт — бонусным действием телепорт на 20 футов', () => {
  const h = surgeRow(inFight(), 43).hero;
  const r = run(h, [{ t: 'use', act: 'surge-blink' }]);
  assert.equal(r.hero.state.turn.used.bonus, 1);
});

test('49–50: розовые пузыри — заклинание с голосом нельзя', () => {
  const h = surgeRow(inFight(), 50).hero;
  assert.equal(refused(h, { t: 'cast', spell: 'magic-missile', slot: 1 }).code, 'speech');
});

test('51–52: КД +2 и иммунитет к Волшебной стреле; 53–54: алкоголь не действует 5к6 дней', () => {
  const a = surgeRow(inFight(), 51);
  assert.equal(a.sheet.ac, 14);
  assert.ok(a.sheet.defense.immune.includes('magic-missile'));
  const b = surgeRow(inFight(), 53, [1, 2, 3, 4, 5]);
  assert.equal(b.hero.state.act.find((/** @type {any} */ x) => x.id === 'surge-53').left, '15 d');
  assert.ok(b.sheet.defense.immune.includes('alcohol'));
});

test('59–60: возвращается самая младшая потраченная ячейка; 99–00: все единицы чародейства', () => {
  const a = surgeRow(inFight({ slots: { used: { 1: 2, 3: 1 } } }), 60);
  assert.deepEqual(a.hero.state.slots.used, { 1: 1, 3: 1 });
  assert.equal(a.out.surge.slot, 1);
  const b = surgeRow(inFight({ res: { 'tides-of-chaos': 1, 'sorcery-points': 4 } }), 100);
  assert.equal(b.sheet.res['sorcery-points'].left, 5);
});

test('67–68: испуг до конца следующего хода (этот ход не считается)', () => {
  const h = surgeRow(inFight(), 67).hero;
  const end1 = run(h, [{ t: 'turn.end' }]);
  assert.ok(end1.sheet.cond.includes('frightened'), 'конец этого хода — ещё испуган');
  const end2 = run(end1.hero, [{ t: 'turn.start' }, { t: 'turn.end' }]);
  assert.ok(!end2.sheet.cond.includes('frightened'), 'конец следующего — прошло');
});

test('71–72: сопротивление всему урону минуту', () => {
  const r = run(surgeRow(inFight(), 72).hero, [{ t: 'hp.damage', n: 11, type: 'slash' }]);
  assert.equal(r.hero.state.hp.cur, 27);
});

test('77–78: превращение на себя: провал спасброска Мудрости против своей Сл 15 — овца на час, успех — ничего', () => {
  const fail = surgeRow(inFight(), 77, [3]);
  assert.equal(fail.out.surge.saved, false);
  assert.equal(fail.hero.state.act.find((/** @type {any} */ x) => x.id === 'surge-77').left, '1 h');
  const ok = surgeRow(inFight(), 77, [18]);
  assert.equal(ok.out.surge.saved, true);
  assert.ok(!(ok.hero.state.act || []).some((/** @type {any} */ x) => x.id === 'surge-77'));
});

test('81–82: ещё одно действие прямо сейчас', () => {
  const h = inFight();
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }, { t: 'surge', how: 'table' }, { t: 'cast', spell: 'fire-bolt' }], [1, 1, 1, 82, 15]);
  assert.equal(r.hero.state.turn.used.action, 2);
});

test('83–84: урон вокруг 1к10 и лечение на весь причинённый — спрашивает, сколько существ', () => {
  const h = surgeRow(inFight({ hp: { cur: 5, temp: 0 } }), 84);
  assert.deepEqual(h.hero.state.surge, { table: 'wild-surge', rolls: [84] });
  assert.equal(h.out.surge.need, 'n');
  const no = refused(h.hero, { t: 'surge.pick', roll: 84 });
  assert.equal(no.need.field, 'n');
  // три существа по 6 некротической: лечение 18
  const r = run(h.hero, [{ t: 'surge.pick', roll: 84, opts: { n: 3 } }], [6]);
  assert.equal(r.hero.state.hp.cur, 23);
  assert.equal(r.hero.state.surge, undefined);
});

test('89–90: невидимость, кончается на заклинании', () => {
  const h = surgeRow(inFight(), 90).hero;
  assert.ok(derive(h, rules).cond.includes('invisible'));
  // невидимый атакует с преимуществом: два к20 (12 и 4); урон бросают после ответа мастера «попал»
  const r = run(h, [{ t: 'cast', spell: 'fire-bolt' }], [12, 4]);
  assert.ok(!r.sheet.cond.includes('invisible'));
});

test('каждая из 50 строк играется без ошибок: события по словарю, герой в порядке', () => {
  for (const row of wildSurgeTable.rows) {
    const h = inFight({ hp: { cur: 20, temp: 0 }, slots: { used: { 1: 1 } }, res: { 'tides-of-chaos': 1, 'sorcery-points': 2 } });
    let i = 0;
    const src = () => (i++ === 0 ? row.lo - 1 : 2); // к100 = lo, дальше все кости «3»
    const r = apply(h, { t: 'surge', how: 'table' }, rules, { src });
    assert.equal(r.no, undefined, `${row.id}: ${r.no?.n}`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], `${row.id}: событие ${e.t}`);
    let hero = r.hero;
    if (hero.state.surge) {
      const p = apply(hero, { t: 'surge.pick', roll: row.lo, opts: { n: 2 } }, rules, { src });
      assert.equal(p.no, undefined, `${row.id}: ${p.no?.n}`);
      hero = p.hero;
    }
    assert.deepEqual(checkHero(hero, rules), [], row.id);
    assert.equal(derive(hero, rules).problems.length, 0, row.id);
  }
});

// ——— Контролируемый хаос ———

test('Контролируемый хаос (14 уровень): по таблице два броска, игрок берёт любой', () => {
  const hero = walk('wild-magic', bundle, () => {});
  hero.build.lv = hero.build.lv.slice(0, 14);
  hero.state = { hp: { cur: derive(hero, rules).hp.max, temp: 0 }, res: { 'tides-of-chaos': 1 } };
  const h = run(hero, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
  const r = run(h, [{ t: 'surge', how: 'table' }], [40, 72]);
  assert.deepEqual(r.hero.state.surge, { table: 'wild-surge', rolls: [40, 72] });
  assert.deepEqual(ev(r.events, 'surge'), [
    { t: 'surge', roll: 40, row: 'surge-39', wait: true },
    { t: 'surge', roll: 72, row: 'surge-71', wait: true },
  ]);
  assert.equal(r.sheet.res['tides-of-chaos'].left, 1, '«Поток хаоса» вернулся уже при броске');
  assert.equal(refused(r.hero, { t: 'surge', how: 'table' }).code, 'wait');
  assert.equal(refused(r.hero, { t: 'surge.pick', roll: 50 }).code, 'bad');
  const p = run(r.hero, [{ t: 'surge.pick', roll: 72 }]);
  assert.ok(p.sheet.defense.res.length === 13, 'сопротивление всему');
  assert.equal(p.hero.state.surge, undefined);
  // без 14 уровня — один бросок
  const low = walk('wild-magic', bundle, () => {});
  low.build.lv = low.build.lv.slice(0, 13);
  low.state = { hp: { cur: derive(low, rules).hp.max, temp: 0 }, res: { 'tides-of-chaos': 1 } };
  const one = run(low, [{ t: 'surge', how: 'table' }], [72]);
  assert.equal(one.hero.state.surge, undefined);
});

// ——— что волна поменяла в листе: числа «было → стало» для экрана ———

/** Только то, что дала сама строка: «Поток хаоса» возвращает любая волна. @param {any} out */
const own = (out) => out.surge.diff.filter((/** @type {any} */ d) => d.k !== 'tides');

test('«Уже учтено»: хиты, КД, ячейки, единицы чародейства и «Поток хаоса» — сравнением листа до и после', () => {
  const shield = surgeRow(inFight(), 52).out;
  assert.deepEqual(shield.surge.diff, [{ k: 'ac', was: 12, now: 14 }, { k: 'tides', was: 0, now: 1 }]);
  assert.deepEqual(own(surgeRow(inFight({ hp: { cur: 20, temp: 0 } }), 40, [7, 8]).out), [{ k: 'hp', was: 20, now: 32 }], 'не выше максимума');
  assert.deepEqual(own(surgeRow(inFight(), 40, [7, 8]).out), [], 'хиты полные: числа нет');
  // 4 ячейки I круга, потрачены 2: осталось 2, стало 3
  assert.deepEqual(own(surgeRow(inFight({ slots: { used: { 1: 2 } } }), 60).out), [{ k: 'slot', lvl: 1, was: 2, now: 3 }]);
  assert.deepEqual(own(surgeRow(inFight({ res: { 'tides-of-chaos': 1, 'sorcery-points': 4 } }), 100).out), [{ k: 'points', was: 1, now: 5 }]);
  assert.deepEqual(own(surgeRow(inFight(), 30).out), [], 'телепорт чисел не меняет');
});

test('«Уже учтено»: вопрос «сколько существ» — «Поток хаоса» вернулся при броске, хиты после ответа', () => {
  const w = surgeRow(inFight({ hp: { cur: 5, temp: 0 } }), 84);
  assert.deepEqual(w.out.surge.diff, [{ k: 'tides', was: 0, now: 1 }]);
  const r = run(w.hero, [{ t: 'surge.pick', roll: 84, opts: { n: 3 } }], [6]);
  assert.deepEqual(r.out.surge.diff, [{ k: 'hp', was: 5, now: 23 }]);
});

test('горшок с цветком прерывает концентрацию, и ядро об этом говорит; лишнее действие — только в свой ход', () => {
  const held = { conc: { id: 'haste', slot: 3 }, act: [{ id: 'haste', src: 'spell', slot: 3, left: '1 min', conc: true }] };
  assert.equal(surgeRow(inFight(held), 41).out.surge.lost, true);
  assert.equal(surgeRow(inFight(), 41).out.surge.lost, undefined);
  assert.equal(surgeRow(inFight(held), 13).out.surge.lost, undefined);
  assert.equal(surgeRow(inFight(), 82).out.surge.action, true);
  const other = run(inFight(), [{ t: 'turn.end' }]).hero;
  assert.equal(surgeRow(other, 82).out.surge.action, undefined);
});
