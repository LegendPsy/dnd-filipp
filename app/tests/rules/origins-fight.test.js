// Умения всех восьми происхождений чародея в бою (тред D1, часть 2): каждое — через ядро действий A5
// (команды use, cast, mode.set, hp.damage), кубики подставлены (seq), числа посчитаны руками по книгам 2014.
//
// Герой — чародей из walk(): покупка 8/14/14/10/10/15, тифлинг (+2 Хар, +1 Инт), повышения характеристик идут
// в Ловкость и Телосложение. Значит Харизма 17 (+3) на всех уровнях, Ловкость 14 (+2) до 4 уровня.
// Известные заклинания — учебные заглушки; нужное заклинание подставляется вместо одной из них (learn).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from './helpers.js';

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
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: отказ «${r.no?.n}»`);
    for (const e of r.events) assert.deepEqual(checkEvent(e), [], `событие ${e.t}`);
    events.push(...r.events);
    out = r.out;
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rules), [], 'герой после команд записан правильно');
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, events, out, sheet: derive(h, rules) };
}

/** Отказ: герой не изменился, отказ говорит, что сделать. @param {any} hero @param {any} cmd @param {number[]} [vals] */
function refused(hero, cmd, vals = []) {
  const r = apply(hero, cmd, rules, { src: seq(vals) });
  assert.ok(r.no, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: ждал отказ`);
  assert.equal(r.hero, hero);
  return r.no;
}

/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);
/** Бросок из журнала по номеру. @param {any} hero @param {string} id */
const logRoll = (hero, id) => hero.log.find((/** @type {any} */ x) => x.id === id);

/** Полные прогоны 1–20 по происхождениям (дорого — один раз). @type {Record<string, any>} */
const WALKED = {};

/**
 * Чародей происхождения sub на уровне lvl в бою, в свой ход, с полными хитами.
 * learn — заклинания вместо учебных: [номер уровня 1.., id] (выбор того уровня, где круг уже доступен).
 * @param {string} sub @param {number} lvl @param {{learn?: [number, string][], picks?: Record<string, any>, state?: any}} [o]
 */
function sorc(sub, lvl, o = {}) {
  WALKED[sub] ??= walk(sub, bundle, () => {});
  /** @type {any} */
  const hero = structuredClone(WALKED[sub]);
  hero.build.lv = hero.build.lv.slice(0, lvl);
  Object.assign(hero.build.lv[0].picks, o.picks || {});
  for (const [at, id] of o.learn || []) {
    const p = hero.build.lv[at - 1].picks;
    const key = Object.keys(p).find((k) => /-spells$/.test(k) && Array.isArray(p[k]) && p[k].some((/** @type {string} */ s) => /^tst-[1-9]/.test(s)));
    assert.ok(key, `на ${at} уровне нечего заменить`);
    p[key][p[key].findIndex((/** @type {string} */ s) => /^tst-[1-9]/.test(s))] = id;
  }
  hero.state = { hp: { cur: derive(hero, rules).hp.max, temp: 0 }, res: {}, ...(o.state || {}) };
  assert.deepEqual(derive(hero, rules).problems, [], `${sub} ${lvl}: герой собран правильно`);
  return run(hero, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
}

/** Следующий свой ход. @param {any} h */
const nextTurn = (h) => run(h, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;

// ——— Наследие драконьей крови ———

test('Драконья кровь 1: хиты +1 за уровень, КД без доспеха 13 + Ловкость', () => {
  const sh = derive(sorc('draconic-bloodline', 1), rules);
  assert.equal(sh.hp.max, 9, 'к6 максимум 6 + Тел 2 + 1');
  assert.equal(sh.ac, 15, '13 + Лов 2');
});

test('Драконья кровь 6, красный предок: Огненный шар + Харизма к урону один раз; за 1 единицу — сопротивление огню на час', () => {
  const h = sorc('draconic-bloodline', 6, { learn: [[5, 'fireball'], [1, 'magic-missile']], picks: { 'draconic-ancestor': 'red' } });
  // 8к6: 1+2+3+4+5+6+1+2 = 24, + Хар 3 = 27
  const r = run(h, [{ t: 'cast', spell: 'fireball', slot: 3, opts: { with: ['elemental-affinity-res'] } }], [1, 2, 3, 4, 5, 6, 1, 2]);
  const dmg = ev(r.events, 'roll').find((e) => e.of === 'fireball');
  assert.equal(dmg.total, 27);
  assert.equal(r.sheet.res['sorcery-points'].left, 5, '6 − 1');
  assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'elemental-affinity-res' && a.left === '1 h'));
  // не огненное заклинание — к нему нельзя
  assert.equal(refused(h, { t: 'cast', spell: 'magic-missile', slot: 1, opts: { with: ['elemental-affinity-res'] } }).code, 'with-if');
});

test('Драконья кровь 14: крылья бонусным действием — полёт со скоростью ходьбы', () => {
  const r = run(sorc('draconic-bloodline', 14), [{ t: 'use', act: 'dragon-wings' }]);
  assert.equal(r.sheet.speed.fly, 30);
  assert.equal(r.hero.state.turn.used.bonus, 1);
});

test('Драконья кровь 18: Образ дракона — 5 единиц, действие, концентрация минуту', () => {
  const r = run(sorc('draconic-bloodline', 18), [{ t: 'use', act: 'draconic-presence-fear' }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 13, '18 − 5');
  assert.equal(r.hero.state.conc.id, 'draconic-presence-fear');
  assert.equal(r.hero.state.turn.used.action, 1);
});

// ——— Дикая магия ———

test('Дикая магия 1: Поток хаоса — преимущество один раз, потом только волной или отдыхом', () => {
  const h = sorc('wild-magic', 1);
  const r = run(h, [{ t: 'use', act: 'tides-of-chaos' }, { t: 'roll.save', ab: 'dex' }], [4, 17]);
  assert.equal(ev(r.events, 'roll').at(-1).total, 19, 'взят больший из двух к20: 17 + Лов 2');
  const no = refused(r.hero, { t: 'use', act: 'tides-of-chaos' });
  assert.equal(no.code, 'used');
});

test('Дикая магия 6: Подчинение удачи — реакция, 2 единицы, 1к4 к чужому броску (или вычесть)', () => {
  const r = run(sorc('wild-magic', 6), [{ t: 'use', act: 'bend-luck', opts: { sign: -1 } }], [3]);
  assert.equal(ev(r.events, 'roll').at(-1).total, 3);
  assert.equal(r.sheet.res['sorcery-points'].left, 4);
  assert.equal(r.hero.state.turn.used.reaction, 1);
});

test('Дикая магия 18: Разрушительные заклинания — на кости максимум, ещё одна такая кость; раз в ход', () => {
  const h = sorc('wild-magic', 18, { learn: [[5, 'fireball']] });
  const c = run(h, [{ t: 'cast', spell: 'fireball', slot: 3 }], [6, 2, 2, 2, 2, 2, 2, 2]);
  const id = ev(c.events, 'roll').find((e) => e.of === 'fireball').id;
  assert.equal(logRoll(c.hero, id).total, 20);
  const r = run(c.hero, [{ t: 'use', act: 'spell-bombardment', opts: { roll: id } }], [5]);
  assert.equal(logRoll(r.hero, id).total, 25, '20 + ещё к6 = 5');
  // без максимума — не срабатывает
  const low = run(h, [{ t: 'cast', spell: 'fireball', slot: 3 }], [5, 2, 2, 2, 2, 2, 2, 2]);
  const id2 = ev(low.events, 'roll').find((e) => e.of === 'fireball').id;
  assert.equal(refused(low.hero, { t: 'use', act: 'spell-bombardment', opts: { roll: id2 } }).code, 'no-max');
});

// ——— Божественная душа ———

test('Божественная душа 1: Любимчик богов — 2к4 к проваленному спасброску; раз до отдыха', () => {
  const h = sorc('divine-soul', 1, { picks: { 'divine-affinity': 'good' } });
  const s = run(h, [{ t: 'roll.save', ab: 'wis', dc: 14 }], [11]);
  const id = ev(s.events, 'roll').at(-1).id;
  assert.equal(logRoll(s.hero, id).total, 11, 'Мдр 0, без владения');
  const r = run(s.hero, [{ t: 'use', act: 'favored-by-the-gods', opts: { roll: id } }], [2, 3]);
  assert.equal(logRoll(r.hero, id).total, 16);
  // ещё один провал — умение уже потрачено до отдыха
  const s2 = run(r.hero, [{ t: 'roll.save', ab: 'wis', dc: 14 }], [5]);
  const no = refused(s2.hero, { t: 'use', act: 'favored-by-the-gods', opts: { roll: ev(s2.events, 'roll').at(-1).id } });
  assert.equal(no.code, 'used');
  assert.match(no.n, /отдых/);
});

test('Божественная душа 6: Усиленное лечение — 1 единица, перебросить кости лечения', () => {
  const h = sorc('divine-soul', 6, { picks: { 'divine-affinity': 'good' } });
  const c = run(h, [{ t: 'cast', spell: 'cure-wounds', slot: 1, opts: { self: true } }], [1]);
  const id = ev(c.events, 'roll').find((e) => e.kind === 'heal').id;
  assert.equal(logRoll(c.hero, id).total, 4, '1к8 = 1 + Хар 3');
  const r = run(c.hero, [{ t: 'use', act: 'empowered-healing', opts: { roll: id } }], [7]);
  assert.equal(logRoll(r.hero, id).total, 10, '7 + 3');
  assert.equal(r.sheet.res['sorcery-points'].left, 5);
});

test('Божественная душа 14 и 18: крылья 30 футов; Неземное восстановление — только когда хитов меньше половины', () => {
  const w = run(sorc('divine-soul', 14, { picks: { 'divine-affinity': 'law' } }), [{ t: 'use', act: 'otherworldly-wings' }]);
  assert.equal(w.sheet.speed.fly, 30);
  const h = sorc('divine-soul', 18, { picks: { 'divine-affinity': 'law' } });
  const max = derive(h, rules).hp.max;
  const no = refused(h, { t: 'use', act: 'unearthly-recovery' });
  assert.equal(no.code, 'if');
  assert.match(no.n, /меньше половины/);
  const hurt = run(h, [{ t: 'hp.damage', n: max - 10, type: 'slash' }]).hero;
  const r = run(hurt, [{ t: 'use', act: 'unearthly-recovery' }]);
  assert.equal(r.hero.state.hp.cur, 10 + Math.floor(max / 2));
});

// ——— Теневая магия ———

test('Теневая магия 3: Тьма за 2 единицы вместо ячейки', () => {
  const h = sorc('shadow-magic', 3);
  const r = run(h, [{ t: 'cast', spell: 'darkness', via: 'alt' }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 1, '3 − 2');
  assert.deepEqual(r.hero.state.slots?.used ?? {}, {}, 'ячейки целы');
  assert.ok(r.out.cast.alter.some((/** @type {any} */ a) => a.k === 'caster.sees'));
  // ячейкой — как обычно, и сквозь тьму не видно
  const s = run(h, [{ t: 'cast', spell: 'darkness', slot: 2 }]);
  assert.deepEqual(s.hero.state.slots.used, { 2: 1 });
});

test('Теневая магия 6: Гончая дурного знамения — 3 единицы, лютый волк с временными хитами = половина уровня', () => {
  const r = run(sorc('shadow-magic', 6), [{ t: 'use', act: 'hound-of-ill-omen' }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 3);
  const wolf = r.hero.state.sum.find((/** @type {any} */ s) => s.id === 'dire-wolf');
  assert.equal(wolf.hp.temp, 3);
});

test('Теневая магия 1: Сила могилы — урон до 0, спасбросок Харизмы Сл 5 + урон, успех — 1 хит', () => {
  const h = sorc('shadow-magic', 1, { state: { hp: { cur: 5, temp: 0 } } });
  // 8 рубящего: Сл 13; к20 = 9 + Хар 3 + владение 2 = 14 — успех
  const r = run(h, [{ t: 'hp.damage', n: 8, type: 'slash', crit: false }], [9]);
  assert.equal(r.hero.state.hp.cur, 1);
  // излучение — не срабатывает
  const rad = run(h, [{ t: 'hp.damage', n: 8, type: 'rad' }]);
  assert.equal(rad.hero.state.hp.cur, 0);
});

test('Теневая магия 18: Мрачная форма — 6 единиц, сопротивление всему, кроме силового поля и излучения', () => {
  const r = run(sorc('shadow-magic', 18), [{ t: 'use', act: 'umbral-form' }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 12);
  const max = r.hero.state.hp.cur;
  assert.equal(run(r.hero, [{ t: 'hp.damage', n: 10, type: 'slash' }]).hero.state.hp.cur, max - 5);
  assert.equal(run(r.hero, [{ t: 'hp.damage', n: 10, type: 'force' }]).hero.state.hp.cur, max - 10);
});

// ——— Штормовое колдовство ———

test('Штормовое колдовство 6: Волна грома — Сердце шторма само бьёт на половину уровня; Бурная магия бонусным', () => {
  const h = sorc('storm-sorcery', 6, { learn: [[1, 'thunderwave'], [1, 'magic-missile']] });
  // Волна грома 1 круга: 2к8 = 3 + 5; Сердце шторма: 6 / 2 = 3 звуком
  const r = run(h, [{ t: 'cast', spell: 'thunderwave', slot: 1 }, { t: 'use', act: 'tempestuous-magic' }], [3, 5]);
  const rolls = ev(r.events, 'roll');
  assert.equal(rolls.find((e) => e.of === 'thunderwave').total, 8);
  assert.equal(rolls.find((e) => e.of === 'heart-of-the-storm').total, 3);
  assert.deepEqual(r.out.use.act, 'tempestuous-magic');
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.ok(r.sheet.defense.res.includes('snd') && r.sheet.defense.res.includes('elec'));
  // заговор — Сердце шторма молчит, Бурная магия не подходит
  const fb = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  assert.ok(!ev(fb.events, 'roll').some((e) => e.of === 'heart-of-the-storm'), 'силовое поле — не звук и не электричество');
});

test('Штормовое колдовство 14 и 18: Ярость шторма — реакцией 14 электричеством; Душа ветра — иммунитет и полёт 60', () => {
  const r = run(sorc('storm-sorcery', 14), [{ t: 'use', act: 'storms-fury' }]);
  assert.equal(ev(r.events, 'roll').at(-1).total, 14);
  assert.equal(r.hero.state.turn.used.reaction, 1);
  const w = run(sorc('storm-sorcery', 18), [{ t: 'use', act: 'wind-soul' }]);
  assert.ok(w.sheet.defense.imm.includes('snd') && w.sheet.defense.imm.includes('elec'));
  assert.equal(derive(sorc('storm-sorcery', 18), rules).speed.fly, 60);
  assert.equal(w.sheet.speed.fly, 30, 'отдал полёт другим: у самого на час 30 футов (XGE)');
  assert.equal(refused(nextTurn(w.hero), { t: 'use', act: 'wind-soul' }).code, 'used');
});

// ——— Аберрантный разум ———

test('Аберрантный разум 6: псионика — Руки Хадара за 1 единицу, без ячейки и без голоса', () => {
  const h = sorc('aberrant-mind', 6);
  const r = run(h, [{ t: 'cast', spell: 'arms-of-hadar', via: 'alt', slot: 1 }], [2, 5]);
  assert.equal(r.sheet.res['sorcery-points'].left, 5);
  assert.deepEqual(r.hero.state.slots?.used ?? {}, {});
  assert.ok(r.out.cast.alter.some((/** @type {any} */ a) => a.k === 'comp' && a.v === 'VSM'));
  // до 6 уровня так платить нельзя
  assert.equal(refused(sorc('aberrant-mind', 5), { t: 'cast', spell: 'arms-of-hadar', via: 'alt', slot: 1 }).code, 'alt-later');
});

test('Аберрантный разум 14: Откровение во плоти — два преимущества одним бонусным действием, по 1 единице', () => {
  const r = run(sorc('aberrant-mind', 14), [{ t: 'use', act: 'revelation-fly', opts: { also: ['revelation-sight'] } }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 12);
  assert.equal(r.sheet.speed.fly, 30);
  assert.equal(r.hero.state.turn.used.bonus, 1);
});

test('Аберрантный разум 18: Искажающий взрыв — раз до отдыха, потом за 5 единиц', () => {
  const h = sorc('aberrant-mind', 18);
  const a = run(h, [{ t: 'use', act: 'warping-implosion' }], [1, 2, 3]);
  assert.equal(ev(a.events, 'roll').at(-1).total, 6);
  const next = nextTurn(a.hero);
  const no = refused(next, { t: 'use', act: 'warping-implosion' });
  assert.equal(no.code, 'need', 'раз потрачен: ядро предлагает заплатить');
  assert.equal(no.need.field, 'alt');
  assert.match(no.need.words.true, /5 ед\. чародейства/);
  const b = run(next, [{ t: 'use', act: 'warping-implosion', opts: { alt: true } }], [10, 10, 10]);
  assert.equal(b.sheet.res['sorcery-points'].left, 13);
});

// ——— Заводная душа ———

test('Заводная душа 1: Восстановление баланса — реакция, раз за бонус мастерства до отдыха', () => {
  let h = sorc('clockwork-soul', 1);
  for (let i = 0; i < 2; i++) h = nextTurn(run(h, [{ t: 'use', act: 'restore-balance' }]).hero);
  assert.equal(derive(h, rules).res['restore-balance'].left, 0, 'бонус мастерства 1 уровня = 2');
  assert.equal(refused(h, { t: 'use', act: 'restore-balance' }).code, 'used');
});

test('Заводная душа 6: Бастион закона — 3 единицы = 3к8 щита; потратить 2 кости, осталась 1', () => {
  const h = sorc('clockwork-soul', 6);
  const b = run(h, [{ t: 'use', act: 'bastion-of-law', opts: { n: 3, self: true } }]);
  assert.equal(b.sheet.res['sorcery-points'].left, 3);
  const next = nextTurn(b.hero);
  const r = run(next, [{ t: 'use', act: 'bastion-of-law-ward', opts: { n: 2 } }], [4, 7]);
  assert.equal(ev(r.events, 'roll').at(-1).total, 11);
  assert.equal(r.out.left, 1);
  const last = run(r.hero, [{ t: 'use', act: 'bastion-of-law-ward', opts: { n: 1 } }], [8]);
  assert.ok(!last.hero.state.act.some((/** @type {any} */ a) => a.id === 'bastion-of-law'), 'кости кончились — щита нет');
});

test('Заводная душа 14 и 18: Медитация порядка — минимум 10 на к20; Кавалькада — раз до отдыха или 7 единиц', () => {
  const t = run(sorc('clockwork-soul', 14), [{ t: 'use', act: 'trance-of-order' }, { t: 'roll.save', ab: 'str' }], [3]);
  assert.equal(ev(t.events, 'roll').at(-1).total, 9, 'выпало 3 — считается 10, Сил −1');
  const c = run(sorc('clockwork-soul', 18), [{ t: 'use', act: 'clockwork-cavalcade', opts: { self: false } }]);
  assert.equal(c.out.use.act, 'clockwork-cavalcade');
  const again = run(nextTurn(c.hero), [{ t: 'use', act: 'clockwork-cavalcade', opts: { alt: true, self: false } }]);
  assert.equal(again.sheet.res['sorcery-points'].left, 11);
});

// ——— Лунное чародейство ———

test('Лунное чародейство 1: фаза луны — первый выбор свободный; Щит без ячейки раз за отдых в Полнолуние', () => {
  const h = sorc('lunar-sorcery', 1);
  const m = run(h, [{ t: 'mode.set', mode: 'lunar-phase', opt: 'full' }]);
  const r = run(m.hero, [{ t: 'cast', spell: 'shield', via: 'res' }]);
  assert.deepEqual(r.hero.state.slots?.used ?? {}, {});
  // до 6 уровня фазу в бою не сменить
  assert.ok(refused(m.hero, { t: 'mode.set', mode: 'lunar-phase', opt: 'new' }));
});

test('Лунное чародейство 18: сменить фазу за 1 единицу и тем же бонусным действием — Лунный феномен', () => {
  const h = run(sorc('lunar-sorcery', 18, { learn: [[1, 'magic-missile']] }), [{ t: 'mode.set', mode: 'lunar-phase', opt: 'full' }]).hero;
  const no = refused(h, { t: 'use', act: 'lunar-phenomenon-new' });
  assert.equal(no.code, 'if');
  assert.equal(no.go, 'mode.set');
  // смена фазы бонусным (1 единица) + феномен Новолуния тем же бонусным: 3к10 некротической
  const r = run(h, [{ t: 'mode.set', mode: 'lunar-phase', opt: 'new' }, { t: 'use', act: 'lunar-phenomenon-new' }], [1, 2, 3]);
  assert.equal(r.sheet.res['sorcery-points'].left, 17);
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.ok(r.sheet.cond.includes('invisible'));
  // вуаль кончается на атаке или заклинании
  const c = run(r.hero, [{ t: 'cast', spell: 'magic-missile', slot: 1 }], [1, 1, 1]);
  assert.ok(!c.sheet.cond.includes('invisible'));
});

test('Лунное чародейство 6: Лунные дары — метамагия на 1 единицу дешевле для школы фазы', () => {
  const picks = { metamagic: ['careful', 'distant'] };
  const h = sorc('lunar-sorcery', 6, { learn: [[3, 'charm-person']] });
  h.build.lv[2].picks.metamagic = picks.metamagic;
  const full = run(h, [{ t: 'mode.set', mode: 'lunar-phase', opt: 'new' }]).hero;
  // Очарование личности (очарование) в Новолуние: «Дальнобойное» 1 единица − 1 = 0
  const r = run(full, [{ t: 'cast', spell: 'charm-person', slot: 1, meta: ['distant'], opts: { with: ['lunar-boons-new'] } }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 6);
  assert.equal(r.sheet.res['lunar-boons'].left, 2, 'бонус мастерства 3 − 1');
});

test('Лунное чародейство 14: в Полумесяц сопротивление некротической и излучению', () => {
  const h = run(sorc('lunar-sorcery', 14), [{ t: 'mode.set', mode: 'lunar-phase', opt: 'crescent' }]);
  assert.ok(h.sheet.defense.res.includes('necro') && h.sheet.defense.res.includes('rad'));
});
