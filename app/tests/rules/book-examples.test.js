// D5. Проверка чародея по правилам: примеры, посчитанные ВРУЧНУЮ по «Книге игрока» 2014 (сверено с dnd.su),
// проходят в приложении через настоящее ядро (derive и apply) на настоящих данных rules/2014.
// У каждого примера: номер, где в книге, ход счёта в комментарии. Числа писались до запуска, не подгонялись под ответ.
//
// Проверочный герой — чародей из walk(): покупка 8/14/14/10/10/15, тифлинг (+2 Хар, +1 Инт) → Хар 17 (+3) весь путь;
// «Увеличения» на 4, 8, 12, 16, 19 уровнях идут по +1 в Ловкость и Телосложение: Лов и Тел 15, 16, 17, 18, 19.
// Тел 14 (+2) до 3 ур., 15 (+2) 4–7, 16 (+3) 8–11, 17 (+3) 12–15, 18 (+4) 16–18, 19 (+4) с 19.
// Бонус мастерства: +2 (1–4), +3 (5–8), +4 (9–12), +5 (13–16), +6 (17–20).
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

/** Кубик по списку (числа как на гранях). @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/** Прогнать команды; отказ — ошибка; все кубики должны быть брошены. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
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

/** Отказ без изменений. @param {any} hero @param {any} cmd @param {number[]} [vals] */
function refused(hero, cmd, vals = []) {
  const r = apply(hero, cmd, rules, { src: seq(vals) });
  assert.ok(r.no, `${cmd.t} ${cmd.act ?? cmd.spell ?? ''}: ждал отказ`);
  assert.equal(r.hero, hero, 'герой не изменился');
  return r.no;
}

/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);
/** Последний бросок. @param {any[]} events */
const lastRoll = (events) => ev(events, 'roll').at(-1);

/** Прогоны 1–20 по происхождениям (дорого — один раз на происхождение). @type {Record<string, any>} */
const WALKED = {};

/**
 * Чародей происхождения sub на уровне lvl, полные хиты. meta — метамагия по выборам 3, 10, 17 уровней.
 * learn — заклинания вместо учебных: [номер уровня, id]. state — добавка к state.
 * @param {string} sub @param {number} lvl
 * @param {{meta?: string[][], learn?: [number, string][], picks?: Record<string, any>, state?: any}} [o]
 */
function sorc(sub, lvl, o = {}) {
  WALKED[sub] ??= walk(sub, bundle, () => {});
  /** @type {any} */
  const hero = structuredClone(WALKED[sub]);
  hero.build.lv = hero.build.lv.slice(0, lvl);
  Object.assign(hero.build.lv[0].picks, o.picks || {});
  if (o.meta) {
    [3, 10, 17].forEach((at, i) => { if (o.meta?.[i] && hero.build.lv[at - 1]) hero.build.lv[at - 1].picks.metamagic = o.meta[i]; });
  }
  for (const [at, id] of o.learn || []) {
    const p = hero.build.lv[at - 1].picks;
    const key = Object.keys(p).find((k) => /-spells$/.test(k) && Array.isArray(p[k]) && p[k].some((/** @type {string} */ s) => /^tst-[1-9]/.test(s)));
    assert.ok(key, `на ${at} уровне нечего заменить`);
    p[key][p[key].findIndex((/** @type {string} */ s) => /^tst-[1-9]/.test(s))] = id;
  }
  hero.state = { hp: { cur: derive(hero, rules).hp.max, temp: 0 }, res: {}, ...(o.state || {}) };
  assert.deepEqual(derive(hero, rules).problems, [], `${sub} ${lvl}: герой собран правильно`);
  return hero;
}

/** В бою, свой ход. @param {any} h */
const inFight = (h) => run(h, [{ t: 'fight.start' }, { t: 'turn.start' }]).hero;
const WILD = 'wild-magic';

/** @type {{id: string, book: string, title: string, fn: () => void}[]} */
const EXAMPLES = [];
/** Пример к проверке: номер, место в книге, что считаем. @param {string} id @param {string} book @param {string} title @param {() => void} fn */
const example = (id, book, title, fn) => EXAMPLES.push({ id, book, title, fn });

// ═══ 1. Лист: что считается без боя ═══

example('П01', 'Чародей, Использование заклинаний', 'Сл заклинаний = 8 + бонус мастерства + Харизма', () => {
  // Хар +3. ур. 1: 8+2+3 = 13; ур. 5: 8+3+3 = 14; ур. 9: 8+4+3 = 15; ур. 13: 8+5+3 = 16; ур. 17: 8+6+3 = 17
  for (const [lvl, dc] of [[1, 13], [5, 14], [9, 15], [13, 16], [17, 17]]) {
    assert.equal(derive(sorc(WILD, lvl), rules).spellcasting[0].dc, dc, `ур. ${lvl}`);
  }
});

example('П02', 'Чародей, Использование заклинаний', 'бонус атаки заклинанием = бонус мастерства + Харизма', () => {
  // ур. 1: 2+3 = 5; ур. 5: 3+3 = 6; ур. 9: 4+3 = 7; ур. 13: 5+3 = 8; ур. 17: 6+3 = 9
  for (const [lvl, atk] of [[1, 5], [5, 6], [9, 7], [13, 8], [17, 9]]) {
    assert.equal(derive(sorc(WILD, lvl), rules).spellcasting[0].atk, atk, `ур. ${lvl}`);
  }
});

example('П03', 'Чародей, таблица «Ячейки заклинаний»', 'ячейки заклинаний по уровням', () => {
  /** @type {Record<number, number[]>} */
  const book = {
    1: [2], 3: [4, 2], 5: [4, 3, 2], 9: [4, 3, 3, 3, 1], 11: [4, 3, 3, 3, 2, 1], 13: [4, 3, 3, 3, 2, 1, 1],
    17: [4, 3, 3, 3, 2, 1, 1, 1, 1], 20: [4, 3, 3, 3, 3, 2, 2, 1, 1],
  };
  for (const [lvl, slots] of Object.entries(book)) {
    assert.deepEqual(derive(sorc(WILD, Number(lvl)), rules).slots.map((/** @type {any} */ s) => s.max), slots, `ур. ${lvl}`);
  }
});

example('П04', 'Чародей, «Хиты»', 'хиты: 6 + Тел на 1 уровне, дальше +4 (среднее к6) + Тел за уровень', () => {
  // ур. 1: 6+2 = 8. ур. 3: 8 + 2×(4+2) = 20. ур. 5 (Тел 15, +2): 8 + 4×6 = 32.
  // ур. 8 (Тел 16, +3; модификатор задним числом): 6 + 7×4 + 8×3 = 58. ур. 20 (Тел 19, +4): 6 + 19×4 + 20×4 = 162.
  for (const [lvl, hp] of [[1, 8], [3, 20], [5, 32], [8, 58], [20, 162]]) {
    assert.equal(derive(sorc(WILD, lvl), rules).hp.max, hp, `ур. ${lvl}`);
  }
});

example('П05', 'Гл. 1, «Хиты»; Чародей', 'кости хитов к6, их столько же, сколько уровней', () => {
  const sh = derive(sorc(WILD, 7), rules);
  assert.deepEqual(sh.hd, { 6: { max: 7, used: 0 } });
});

example('П06', 'Гл. 7, «Инициатива»; Гл. 5, «Класс Доспеха»', 'инициатива = Ловкость; КД без доспеха = 10 + Ловкость', () => {
  // ур. 1: Лов 14 (+2): +2 и 12. ур. 8: Лов 16 (+3): +3 и 13.
  const a = derive(sorc(WILD, 1), rules);
  assert.equal(a.init, 2);
  assert.equal(a.ac, 12);
  const b = derive(sorc(WILD, 8), rules);
  assert.equal(b.init, 3);
  assert.equal(b.ac, 13);
});

example('П07', 'Чародей, «Владение»', 'спасброски: владеет Телосложением и Харизмой', () => {
  // ур. 5: Тел +2 + 3 = +5; Хар +3 + 3 = +6; Лов +2 (без владения); Мдр 0.
  const sh = derive(sorc(WILD, 5), rules);
  assert.equal(sh.saves.con.v, 5);
  assert.equal(sh.saves.cha.v, 6);
  assert.equal(sh.saves.dex.v, 2);
  assert.equal(sh.saves.wis.v, 0);
});

example('П08', 'Чародей, «Единицы чародейства»', 'единицы чародейства: со 2 уровня, столько же, сколько уровней', () => {
  for (const [lvl, pts] of [[1, 0], [2, 2], [5, 5], [10, 10], [20, 20]]) {
    assert.equal(derive(sorc(WILD, lvl), rules).res['sorcery-points']?.max ?? 0, pts, `ур. ${lvl}`);
  }
});

example('П09', 'Чародей, таблица', 'заговоры и известные заклинания по уровням', () => {
  // ур. 1: 4 и 2; ур. 4: 5 и 5; ур. 10: 6 и 11; ур. 17: 6 и 15
  for (const [lvl, can, known] of [[1, 4, 2], [4, 5, 5], [10, 6, 11], [17, 6, 15]]) {
    const sc = derive(sorc(WILD, lvl), rules).spellcasting[0];
    assert.equal(sc.cantrips.max, can, `заговоры ур. ${lvl}`);
    assert.equal(sc.known.max, known, `заклинания ур. ${lvl}`);
  }
});

example('П10', 'Чародей, «Метамагия»', 'варианты метамагии: 2 на 3, 3 на 10, 4 на 17 уровне', () => {
  for (const [lvl, n] of [[2, 0], [3, 2], [9, 2], [10, 3], [17, 4]]) {
    const acts = derive(sorc(WILD, lvl), rules).acts.filter((/** @type {any} */ a) => a.id.startsWith('mm-'));
    assert.equal(acts.length, n, `ур. ${lvl}`);
  }
});

// ═══ 2. Заговоры: ступени урона (книга: «Повышение уровня заговора» на 5, 11 и 17 уровнях) ═══

/** Огненный снаряд: бросок атаки, потом урон. @param {number} lvl @param {number[]} attack @param {number[]} dice @param {'dmg'|'crit'} [mode] */
function fireBolt(lvl, attack, dice, mode = 'dmg') {
  const h = inFight(sorc(WILD, lvl, { picks: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'minor-illusion'] } }));
  const a = run(h, [{ t: 'cast', spell: 'fire-bolt' }], attack);
  const d = run(a.hero, [{ t: 'attack', with: 'fire-bolt', mode }], dice);
  return { atk: ev(a.events, 'roll')[0], dmg: lastRoll(d.events) };
}

example('П11', 'Огненный снаряд (PHB 242)', 'ур. 1: попадание к20 + 5, урон 1к10 без модификатора', () => {
  // к20 = 12 → 12 + 5 = 17; урон 1к10 = 6 (модификатор Харизмы к урону заговора не прибавляется)
  const r = fireBolt(1, [12], [6]);
  assert.equal(r.atk.total, 17);
  assert.equal(r.dmg.total, 6);
});

example('П12', 'Огненный снаряд', 'ур. 5: урон 2к10', () => {
  // 4 + 7 = 11; атака 9 + 6 = 15
  const r = fireBolt(5, [9], [4, 7]);
  assert.equal(r.atk.total, 15);
  assert.equal(r.dmg.total, 11);
});

example('П13', 'Огненный снаряд', 'ур. 11: урон 3к10', () => {
  assert.equal(fireBolt(11, [10], [3, 3, 3]).dmg.total, 9);
});

example('П14', 'Огненный снаряд', 'ур. 17: урон 4к10', () => {
  assert.equal(fireBolt(17, [10], [1, 2, 3, 4]).dmg.total, 10);
});

example('П15', 'Гл. 9, «Критическое попадание»', 'крит: кости урона удваиваются, модификатор нет', () => {
  // ур. 5: 2к10 → 4к10: 4+7+2+1 = 14; к20 = 20 — это крит, атака 20 + 6 = 26
  const r = fireBolt(5, [20], [4, 7, 2, 1], 'crit');
  assert.equal(r.atk.crit, true);
  assert.equal(r.atk.total, 26);
  assert.equal(r.dmg.total, 14);
});

example('П16', 'Гл. 7, «Преимущество и помеха»', 'отравлен: помеха на атаку — берётся меньший из двух к20', () => {
  // к20: 18 и 5 → меньший 5, + 6 (ур. 5) = 11
  const h = inFight(sorc(WILD, 5, { picks: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'minor-illusion'] } }));
  const p = run(h, [{ t: 'cond.on', id: 'poisoned' }]).hero;
  const r = run(p, [{ t: 'cast', spell: 'fire-bolt' }], [18, 5]);
  assert.equal(ev(r.events, 'roll')[0].total, 11);
  assert.equal(ev(r.events, 'roll')[0].adv, -1);
});

// ═══ 3. Заклинания: урон и ячейки ═══

example('П17', 'Волшебная стрела (PHB 257)', 'ячейка 1 круга: три дротика по 1к4 + 1', () => {
  // [2, 4, 1] → 3, 5, 2; всего 10; тратится ячейка 1 круга
  const h = inFight(sorc(WILD, 1, { learn: [[1, 'magic-missile']] }));
  const r = run(h, [{ t: 'cast', spell: 'magic-missile' }], [2, 4, 1]);
  assert.deepEqual(ev(r.events, 'roll').map((e) => e.total), [3, 5, 2]);
  assert.equal(r.hero.state.slots.used[1], 1);
});

example('П18', 'Волшебная стрела', 'ячейка 3 круга: на два дротика больше за круг выше — пять дротиков', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[1, 'magic-missile']] }));
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 3 }], [4, 4, 4, 4, 4]);
  assert.deepEqual(ev(r.events, 'roll').map((e) => e.total), [5, 5, 5, 5, 5]);
  assert.equal(r.hero.state.slots.used[3], 1);
});

example('П19', 'Огненный шар (PHB 242)', 'ячейка 3: 8к6, Сл 14 на 5 уровне, спасбросок Ловкости, ячейка тратится', () => {
  // 1+2+3+4+5+6+1+2 = 24; Сл 8+3+3 = 14
  const h = inFight(sorc(WILD, 5, { learn: [[5, 'fireball']] }));
  const r = run(h, [{ t: 'cast', spell: 'fireball' }], [1, 2, 3, 4, 5, 6, 1, 2]);
  assert.equal(lastRoll(r.events).total, 24);
  assert.equal(r.out.cast.dc, 14);
  assert.equal(r.out.cast.save, 'dex');
  assert.equal(r.hero.state.slots.used[3], 1);
});

example('П20', 'Огненный шар', 'ячейка 5 круга: 10к6 (по 1к6 за круг выше третьего)', () => {
  const h = inFight(sorc(WILD, 9, { learn: [[5, 'fireball']] }));
  const r = run(h, [{ t: 'cast', spell: 'fireball', slot: 5 }], [3, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
  assert.equal(lastRoll(r.events).total, 30);
  assert.equal(r.out.cast.dc, 15, '8 + 4 + 3 на 9 уровне');
});

example('П21', 'Обжигающие руки (PHB 222)', '3к6 ячейкой 1 круга, 5к6 ячейкой 3 круга', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[1, 'burning-hands']] }));
  assert.equal(lastRoll(run(h, [{ t: 'cast', spell: 'burning-hands' }], [6, 6, 6]).events).total, 18);
  assert.equal(lastRoll(run(h, [{ t: 'cast', spell: 'burning-hands', slot: 3 }], [1, 1, 1, 1, 1]).events).total, 5);
});

example('П22', 'Гл. 10, «Ячейки заклинаний»', 'нет ячейки — заклинание не наложить, отказ говорит, что сделать', () => {
  // чародей 1 уровня: 2 ячейки; третья Волшебная стрела не выходит
  const h = inFight(sorc(WILD, 1, { learn: [[1, 'magic-missile']] }));
  const two = run(h, [{ t: 'cast', spell: 'magic-missile' }, { t: 'turn.end' }, { t: 'turn.start' }, { t: 'cast', spell: 'magic-missile' }], [1, 1, 1, 1, 1, 1]);
  assert.equal(two.sheet.slots[0].left, 0);
  const no = refused(run(two.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero, { t: 'cast', spell: 'magic-missile' });
  assert.equal(no.code, 'no-slot');
});

example('П23', 'Гл. 10, «Ритуалы»', 'чародей не творит ритуалы: Обнаружение магии только ячейкой', () => {
  const h = sorc(WILD, 5, { learn: [[1, 'detect-magic']] });
  assert.equal(refused(h, { t: 'cast', spell: 'detect-magic', via: 'ritual' }).code.length > 0, true);
});

example('П24', 'Гл. 10, «Бонусное заклинание»', 'если заклинание бонусным действием, больше только заговор действием', () => {
  // Ускоренный Огненный шар (бонусное): вторая ячейка — нельзя; заговор — можно
  const h = inFight(sorc(WILD, 5, { learn: [[5, 'fireball']], meta: [['quickened', 'careful']], picks: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'minor-illusion'] } }));
  const q = run(h, [{ t: 'cast', spell: 'fireball', meta: ['quickened'] }], [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(refused(q.hero, { t: 'cast', spell: 'fireball' }).code, 'bonus-spell');
  run(q.hero, [{ t: 'cast', spell: 'fire-bolt' }], [10]);
});

// ═══ 4. Концентрация и урон (Гл. 10, «Концентрация»; Гл. 9, «Урон и лечение») ═══

/** Чародей 5 уровня, держит Удержание личности. */
const holder = () => run(inFight(sorc(WILD, 5, { learn: [[3, 'hold-person']] })), [{ t: 'cast', spell: 'hold-person' }]).hero;

example('П25', 'Гл. 10, «Концентрация»', 'урон 8: Сл = 10 (не меньше 10); результат 9 — провал, 10 — держится', () => {
  // спасбросок Тел +5 (ур. 5). к20 = 4 → 9 против 10: срыв. к20 = 5 → 10: «равно или больше» — держится
  const lost = run(holder(), [{ t: 'hp.damage', n: 8, type: 'slash' }], [4]);
  assert.equal(ev(lost.events, 'conc.check')[0].dc, 10);
  assert.equal(ev(lost.events, 'conc.check')[0].ok, false);
  assert.equal(ev(lost.events, 'conc.break').length, 1);
  const kept = run(holder(), [{ t: 'hp.damage', n: 8, type: 'slash' }], [5]);
  assert.equal(ev(kept.events, 'conc.check')[0].ok, true);
  assert.equal(ev(kept.events, 'conc.break').length, 0);
});

example('П26', 'Гл. 10, «Концентрация»', 'урон 30: Сл = половина урона = 15', () => {
  // 10 + 5 = 15 держится; 9 + 5 = 14 срыв (хитов 32 − 30 = 2: не 0)
  const kept = run(holder(), [{ t: 'hp.damage', n: 30, type: 'slash' }], [10]);
  assert.equal(ev(kept.events, 'conc.check')[0].dc, 15);
  assert.equal(ev(kept.events, 'conc.check')[0].ok, true);
  const lost = run(holder(), [{ t: 'hp.damage', n: 30, type: 'slash' }], [9]);
  assert.equal(ev(lost.events, 'conc.check')[0].ok, false);
});

example('П27', 'Гл. 10, «Концентрация»', 'урон 31: Сл = половина вниз = 15; урон 9: Сл = 10', () => {
  // половина от 31 = 15,5 → вниз 15; половина от 9 = 4 → не меньше 10
  assert.equal(ev(run(holder(), [{ t: 'hp.damage', n: 31, type: 'slash' }], [20]).events, 'conc.check')[0].dc, 15);
  assert.equal(ev(run(holder(), [{ t: 'hp.damage', n: 9, type: 'slash' }], [20]).events, 'conc.check')[0].dc, 10);
});

example('П28', 'Гл. 10, «Концентрация»', 'второе заклинание с концентрацией обрывает первое', () => {
  const h = sorc(WILD, 5, { learn: [[3, 'hold-person'], [5, 'haste']] });
  const a = run(inFight(h), [{ t: 'cast', spell: 'hold-person' }]).hero;
  assert.equal(a.state.conc.id, 'hold-person');
  const b = run(run(a, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero, [{ t: 'cast', spell: 'haste', opts: { self: false } }]);
  assert.equal(b.hero.state.conc.id, 'haste');
  assert.equal(ev(b.events, 'conc.break')[0].id, 'hold-person');
});

example('П29', 'Гл. 9, «Временные хиты»', 'временные хиты уходят первыми, остаток — по хитам', () => {
  // 5 временных, урон 8: 5 уходят, 3 по хитам: 32 − 3 = 29
  const h = sorc(WILD, 5, { state: { hp: { cur: 32, temp: 5 } } });
  const r = run(h, [{ t: 'hp.damage', n: 8, type: 'slash' }]);
  assert.deepEqual(r.hero.state.hp, { cur: 29, temp: 0 });
});

// ═══ 5. Хиты 0, смерть (Гл. 9, «Падение до 0 хитов») ═══

example('П30', 'Гл. 9, «Мгновенная смерть»', 'лишний урон равен максимуму хитов — смерть; меньше — без сознания', () => {
  // чародей 1 уровня, хитов 8. Урон 16: остаётся 16 − 8 = 8 ≥ 8 → смерть. Урон 15: остаётся 7 < 8 → 0 хитов и без сознания.
  const dead = run(sorc(WILD, 1), [{ t: 'hp.damage', n: 16, type: 'slash' }]);
  assert.equal(ev(dead.events, 'death.dead').length, 1);
  const down = run(sorc(WILD, 1), [{ t: 'hp.damage', n: 15, type: 'slash' }]);
  assert.equal(down.hero.state.hp.cur, 0);
  assert.equal(ev(down.events, 'hp.zero').length, 1);
  assert.equal(ev(down.events, 'death.dead').length, 0);
});

example('П31', 'Гл. 9, «Спасброски от смерти»', '10 и больше — успех, 9 и меньше — провал, «1» — два провала, «20» — 1 хит', () => {
  const zero = () => run(sorc(WILD, 1), [{ t: 'hp.damage', n: 8, type: 'slash' }]).hero;
  const ok = run(zero(), [{ t: 'roll.death' }], [10]);
  assert.equal(ev(ok.events, 'death.save')[0].ok, true);
  assert.equal(ok.hero.state.death?.ok, 1);
  const bad = run(zero(), [{ t: 'roll.death' }], [9]);
  assert.equal(ev(bad.events, 'death.save')[0].ok, false);
  assert.equal(bad.hero.state.death?.fail, 1);
  assert.equal(run(zero(), [{ t: 'roll.death' }], [1]).hero.state.death?.fail, 2);
  const nat20 = run(zero(), [{ t: 'roll.death' }], [20]);
  assert.equal(nat20.hero.state.hp.cur, 1);
});

example('П32', 'Гл. 9, «Лечение»', 'лечение выше максимума хитов не идёт', () => {
  const h = sorc(WILD, 5, { state: { hp: { cur: 30, temp: 0 } } });
  const r = run(h, [{ t: 'hp.heal', n: 20 }]);
  assert.equal(r.hero.state.hp.cur, 32);
});

// ═══ 6. Отдых (Гл. 8, «Отдых») ═══

example('П33', 'Гл. 8, «Короткий отдых»', 'потратить кость хитов: к6 + Телосложение', () => {
  // ур. 5, Тел +2: к6 = 4 → 6 хитов; было 10 → 16
  const h = sorc(WILD, 5, { state: { hp: { cur: 10, temp: 0 } } });
  const r = run(h, [{ t: 'rest.short', hd: 1 }], [4]);
  assert.equal(r.hero.state.hp.cur, 16);
  assert.equal(r.sheet.hd[6].used, 1);
});

example('П34', 'Гл. 8, «Продолжительный отдых»', 'всё лечится, ячейки и единицы возвращаются, кости хитов — половина (вниз)', () => {
  // ур. 5: все 5 костей потрачены на коротких отдыхах; после долгого вернётся 5 / 2 = 2 (вниз)
  // единицы: 5 − потрачено 3 = 2 осталось, ячейка 1 круга → +1 = 3 (потом долгий отдых вернёт все 5)
  let h = sorc(WILD, 5, { state: { hp: { cur: 1, temp: 0 }, res: { 'sorcery-points': 3 } } });
  h = run(h, [{ t: 'rest.short', hd: 5 }], [1, 1, 1, 1, 1]).hero;
  h = run(h, [{ t: 'use', act: 'slot-to-points', opts: { slot: 1 } }]).hero;
  assert.equal(derive(h, rules).slots[0].left, 3);
  const r = run(h, [{ t: 'rest.long' }]);
  assert.equal(r.hero.state.hp.cur, 32);
  assert.deepEqual(r.hero.state.slots ?? {}, {});
  assert.equal(r.sheet.res['sorcery-points'].left, 5);
  assert.equal(r.sheet.hd[6].used, 3, '5 потрачено − 2 вернулось');
});

example('П35', 'Чародей 20, «Чародейское восстановление»', 'на коротком отдыхе возвращает 4 единицы чародейства', () => {
  // 20 единиц, потрачено 10: после короткого отдыха 10 + 4 = 14 доступно, 6 потрачено
  const h = sorc(WILD, 20, { state: { hp: { cur: 162, temp: 0 }, res: { 'sorcery-points': 10 } } });
  const r = run(h, [{ t: 'rest.short' }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 14);
});

// ═══ 7. Источник магии и метамагия (Чародей, «Источник магии», «Метамагия») ═══

example('П36', 'Чародей, «Свободное заклинательство»', 'ячейка → единицы: столько, каков круг ячейки', () => {
  // ур. 5: единиц 5, потратим 3 круга → +3 (но не больше максимума 5), поэтому сначала тратим единицы
  const h = sorc(WILD, 5, { state: { hp: { cur: 32, temp: 0 }, res: { 'sorcery-points': 4 } } });
  const r = run(h, [{ t: 'use', act: 'slot-to-points', opts: { slot: 1 } }]);
  assert.equal(r.sheet.res['sorcery-points'].left, 2, '1 единица была (5 − 4), +1 за ячейку 1 круга');
  assert.equal(r.sheet.slots[0].left, 3);
  const r3 = run(sorc(WILD, 9, { state: { hp: { cur: 65, temp: 0 }, res: { 'sorcery-points': 9 } } }), [{ t: 'use', act: 'slot-to-points', opts: { slot: 3 } }]);
  assert.equal(r3.sheet.res['sorcery-points'].left, 3, 'было 0, +3');
});

example('П37', 'Чародей, «Создание ячеек»', 'единицы → ячейка: 1 круг 2, 2 круг 3, 3 круг 5, 4 круг 6, 5 круг 7; выше 5 нельзя', () => {
  const h = sorc(WILD, 9);
  /** Потратить цену создания. @param {number} lvl @param {number} cost */
  const make = (lvl, cost) => {
    const r = run(h, [{ t: 'use', act: 'points-to-slot', opts: { slot: lvl } }]);
    assert.equal(r.sheet.res['sorcery-points'].left, 9 - cost, `ячейка ${lvl} круга стоит ${cost}`);
    assert.equal(r.hero.state.slots.extra[lvl], 1);
  };
  make(1, 2); make(2, 3); make(3, 5); make(4, 6); make(5, 7);
  assert.ok(refused(h, { t: 'use', act: 'points-to-slot', opts: { slot: 6 } }).n.length > 5);
  // ур. 5 хватает единиц (5) только на круги до 3-го
  assert.ok(refused(sorc(WILD, 5), { t: 'use', act: 'points-to-slot', opts: { slot: 4 } }).n.length > 5);
});

example('П38', 'Чародей, «Ускоренное заклинание»', '2 единицы: заклинание «1 действие» накладывается бонусным действием', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[5, 'fireball']], meta: [['quickened', 'careful']] }));
  const r = run(h, [{ t: 'cast', spell: 'fireball', meta: ['quickened'] }], [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(r.sheet.res['sorcery-points'].left, 3, '5 − 2');
  assert.equal(r.hero.state.turn.used.bonus, 1);
  assert.equal(r.hero.state.turn.used.action ?? 0, 0);
});

example('П39', 'Чародей, «Удвоенное заклинание»', 'цена = круг заклинания (заговор — 1)', () => {
  // Удержание личности (2 круг) удвоенное: 2 единицы; ур. 5: 5 − 2 = 3. Огненный снаряд (заговор): 1 единица.
  const h = inFight(sorc(WILD, 5, { learn: [[3, 'hold-person']], meta: [['twinned', 'careful']], picks: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'minor-illusion'] } }));
  const hold = run(h, [{ t: 'cast', spell: 'hold-person', meta: ['twinned'] }]);
  assert.equal(hold.sheet.res['sorcery-points'].left, 3);
  // на 3 круге Удержание личности уже две цели: удвоить нельзя
  assert.equal(refused(h, { t: 'cast', spell: 'hold-person', slot: 3, meta: ['twinned'] }).code, 'meta-if');
  const bolt = run(h, [{ t: 'cast', spell: 'fire-bolt', meta: ['twinned'] }], [10, 12]);
  assert.equal(bolt.sheet.res['sorcery-points'].left, 4);
});

example('П40', 'Чародей, «Непреодолимое заклинание»', '3 единицы; к одному заклинанию — один вариант метамагии', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[5, 'fireball']], meta: [['heightened', 'quickened']] }));
  const r = run(h, [{ t: 'cast', spell: 'fireball', meta: ['heightened'] }], [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(r.sheet.res['sorcery-points'].left, 2, '5 − 3');
  assert.equal(refused(h, { t: 'cast', spell: 'fireball', meta: ['heightened', 'quickened'] }, [1, 1, 1, 1, 1, 1, 1, 1]).code, 'meta-one');
});

example('П41', 'Чародей, «Усиленное заклинание»', 'перебросить до Харизмы (3) костей урона, берётся новое; 1 единица', () => {
  // Огненный шар: 8к6 по [1,1,1,1,1,1,1,1] = 8; Усиленное: перебросить 3 кости → [6,5,4]; итог 8 − 3 + 15 = 20
  const h = inFight(sorc(WILD, 5, { learn: [[5, 'fireball']], meta: [['empowered', 'careful']] }));
  const c = run(h, [{ t: 'cast', spell: 'fireball', meta: ['empowered'] }], [1, 1, 1, 1, 1, 1, 1, 1, 6, 5, 4]);
  assert.equal(lastRoll(c.events).total, 20);
  assert.equal(c.sheet.res['sorcery-points'].left, 4);
  assert.equal(c.out.empowered.n, 3);
});

example('П41а', 'Чародей, «Усиленное заклинание»', 'Волшебная стрела: кости всех дротиков — одним запасом; до Харизмы (3), только ниже среднего', () => {
  // ячейка 3: 5 дротиков по 1к4 + 1; выпало [1, 4, 1, 3, 2] → кости ниже 2,5 — это 1, 1, 2 (три штуки, Хар 3);
  // перебрасываем 1, 1 и 2 (меньшие первыми): новые [4, 3, 4]. Итог по костям: 4 + 4 + 3 + 3 + 4 = 18, + 5 по плюсу = 23
  const h = inFight(sorc(WILD, 5, { learn: [[1, 'magic-missile']], meta: [['empowered', 'careful']] }));
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', slot: 3, meta: ['empowered'] }], [1, 4, 1, 3, 2, 4, 3, 4]);
  assert.equal(r.hero.log.filter((/** @type {any} */ e) => e.of === 'magic-missile').reduce((/** @type {number} */ s, /** @type {any} */ e) => s + e.total, 0), 23);
  assert.equal(r.sheet.res['sorcery-points'].left, 4);
});

example('П41б', 'Чародей, «Усиленное заклинание»', 'заговор с атакой: Усиленное — когда бросаешь урон; кость выше среднего не перебрасывается', () => {
  // ур. 5, Огненный снаряд 2к10 (среднее 5,5): выпало [3, 9] → 3 ниже среднего, 9 выше; перебросили одну: новая 8; итог 8 + 9 = 17
  const h = inFight(sorc(WILD, 5, { meta: [['empowered', 'careful']], picks: { 'sorcerer-cantrips': ['fire-bolt', 'light', 'mage-hand', 'minor-illusion'] } }));
  const a = run(h, [{ t: 'cast', spell: 'fire-bolt' }], [14]);
  const d = run(a.hero, [{ t: 'attack', with: 'fire-bolt', mode: 'dmg', meta: ['empowered'] }], [3, 9, 8]);
  assert.equal(lastRoll(d.events).total, 17);
  assert.equal(d.sheet.res['sorcery-points'].left, 4);
  assert.equal(refused(h, { t: 'cast', spell: 'fire-bolt', meta: ['empowered'] }, [14]).code, 'meta-atk');
});

example('П42', 'Чародей, «Неуловимое заклинание»', '1 единица, заклинание без слов и жестов — можно даже немым', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[1, 'magic-missile']], meta: [['subtle', 'careful']] }));
  const r = run(h, [{ t: 'cast', spell: 'magic-missile', meta: ['subtle'] }], [1, 1, 1]);
  assert.equal(r.sheet.res['sorcery-points'].left, 4);
});

// ═══ 8. Защита и состояния ═══

example('П43', 'Доспехи мага; Щит (PHB 258, 275)', 'КД = 13 + Лов; Щит реакцией даёт +5 до начала твоего хода', () => {
  // ур. 1: Лов +2: 13 + 2 = 15; со Щитом +5 = 20
  const h = sorc(WILD, 1, { picks: { 'sorcerer-spells': ['mage-armor', 'shield'] } });
  const m = run(h, [{ t: 'cast', spell: 'mage-armor', opts: { self: true } }]);
  assert.equal(m.sheet.ac, 15);
  const s = run(m.hero, [{ t: 'fight.start' }, { t: 'cast', spell: 'shield' }]);
  assert.equal(s.sheet.ac, 20);
  assert.equal(s.hero.state.turn.used.reaction, 1);
});

example('П44', 'Гл. 1, «Истощение»', 'истощение 2 — скорость вдвое меньше; 4 — максимум хитов вдвое меньше; 5 — скорость 0', () => {
  // скорость тифлинга 30 → 15; ур. 5: максимум 32 → 16
  const base = sorc(WILD, 5);
  assert.equal(derive(base, rules).speed.walk, 30);
  assert.equal(derive(run(base, [{ t: 'exh.set', n: 2 }]).hero, rules).speed.walk, 15);
  assert.equal(derive(run(base, [{ t: 'exh.set', n: 4 }]).hero, rules).hp.max, 16);
  assert.equal(derive(run(base, [{ t: 'exh.set', n: 5 }]).hero, rules).speed.walk, 0);
});

example('П45', 'Гл. 1, «Состояния»: Оглушён', 'оглушённый не может совершать действий: заклинание нельзя', () => {
  const h = inFight(sorc(WILD, 5, { learn: [[1, 'magic-missile']] }));
  const stunned = run(h, [{ t: 'cond.on', id: 'stunned' }]).hero;
  assert.equal(refused(stunned, { t: 'cast', spell: 'magic-missile' }).code, 'incapacitated');
});

example('П46', 'Драконье наследие, Предок (PHB 102)', 'ур. 6, белый дракон: к урону холодом заклинания один раз + Харизма', () => {
  // Холодный луч 2к8 на 6 уровне: [5, 3] = 8, + Хар 3 = 11 (Родство со стихией — к одному броску урона)
  const h = inFight(sorc('draconic-bloodline', 6, { picks: { 'draconic-ancestor': 'white', 'sorcerer-cantrips': ['ray-of-frost', 'light', 'mage-hand', 'minor-illusion'] } }));
  const a = run(h, [{ t: 'cast', spell: 'ray-of-frost' }], [12]);
  const d = run(a.hero, [{ t: 'attack', with: 'ray-of-frost', mode: 'dmg' }], [5, 3]);
  assert.equal(lastRoll(d.events).total, 11);
});

example('П47', 'Драконье наследие, «Драконья устойчивость»', 'КД = 13 + Лов, хиты +1 за каждый уровень', () => {
  // ур. 3: КД 13 + 2 = 15; хиты 20 + 3 = 23
  const sh = derive(sorc('draconic-bloodline', 3), rules);
  assert.equal(sh.ac, 15);
  assert.equal(sh.hp.max, 23);
});

// ═══ запуск ═══

for (const x of EXAMPLES) {
  test(`${x.id} (${x.book}): ${x.title}`, x.fn);
}

test('D5: примеров, посчитанных вручную, не меньше 30, номера разные', () => {
  assert.ok(EXAMPLES.length >= 30, `примеров ${EXAMPLES.length}`);
  assert.equal(new Set(EXAMPLES.map((x) => x.id)).size, EXAMPLES.length);
});
