// Цели боя и отметки на них (тред Б3, карта механик К2 и К3): Сглаз, Метка охотника, Клятва вражды,
// Предпочтительный противник, Проклятие Ведьмовского клинка.
// Герои поднимаются по настоящим правилам rules/2014 (подставной набор tests/rules/helpers.js); кубики подставлены,
// числа посчитаны руками по «Книге игрока» 2014 (гл. 11: Сглаз, Метка охотника — +1к6 при каждом попадании по цели,
// концентрация до часа, ячейкой 3–4 круга до 8 часов, 5+ — до суток; если у цели 0 хитов — бонусным действием
// в один из следующих ходов перенести на новую), гл. 3 (Клятва вражды: преимущество по цели минуту, кончается при 0 хитов),
// «Руководство Занатара» (Проклятие Ведьмовского клинка: + бонус мастерства к урону по проклятому, крит с 19).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { offers } from '../../engine/core/offers.js';
import { standInBundle, walk } from '../rules/helpers.js';
import { testSorcerer } from '../rules/test-sorcerer.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/** @param {string} cls @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(cls, sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls, prefer);
  return out;
}

/** Заменить подставное заклинание 1 круга из выбора 1 уровня на настоящее. @param {any} hero @param {string} key @param {string} id */
function learn(hero, key, id) {
  const h = structuredClone(hero);
  const lv = h.build.lv.find((/** @type {any} */ e) => Array.isArray(e.picks?.[key]) && e.picks[key].includes('tst-1-1'));
  assert.ok(lv, `в выборе ${key} есть подставное заклинание`);
  lv.picks[key] = lv.picks[key].map((/** @type {string} */ x) => (x === 'tst-1-1' ? id : x));
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Дать в руки оружие. @param {any} hero @param {string} id */
function arm(hero, id) {
  const h = structuredClone(hero);
  h.bag.items = [...h.bag.items.filter((/** @type {any} */ x) => x.eq !== 'main' && x.eq !== 'both'), { uid: `w-${id}`, id, eq: 'main' }];
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

/** Кубики по очереди (что выпадет). @param {number[]} vals */
function dice(vals) {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  return { src, left: () => vals.length - i };
}

/** Команды подряд; отказ — ошибка. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  const d = dice(vals);
  let h = hero;
  /** @type {any} */
  let r = null;
  /** @type {any[]} */
  const events = [];
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src: d.src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const ev of r.events) assert.deepEqual(checkEvent(ev), [], `событие ${ev.t}`);
    events.push(...r.events);
    h = r.hero;
  }
  assert.equal(d.left(), 0, 'все подставленные кубики брошены');
  assert.deepEqual(checkHero(h, rules), []);
  return { hero: h, out: r.out, events };
}

/** Одна команда, которая должна отказать. @param {any} hero @param {any} cmd */
const refuse = (hero, cmd) => {
  const r = apply(hero, cmd, rules, { src: () => 0 });
  assert.ok(r.no, `${cmd.t} должна отказать`);
  return r.no;
};

/** Число после костей в строке урона: '1d8 + 3' → 3, '1d8 - 1' → -1. @param {string} d */
const flat = (d) => {
  const m = /([+-]) (\d+)$/.exec(d);
  return m ? (m[1] === '-' ? -1 : 1) * Number(m[2]) : 0;
};

/** @param {any} res @param {string} id */
const find = (res, id) => res.list.find((/** @type {any} */ o) => o.id === id);

/** Колдун-Ведьмовской клинок 5 уровня со Сглазом и длинным мечом. */
const hexblade = () => arm(learn(at('warlock', 'hexblade', 5), 'warlock-spells', 'hex'), 'longsword');

// ——— цели боя ———

test('цель боя одним нажатием: «Враг 1», «Враг 2»; своё имя, повтор имени получает номер; переименовать', () => {
  const w = hexblade();
  const { hero, events } = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'foe.add', n: 'Гоблин' }, { t: 'foe.add', n: 'Гоблин' }]);
  assert.deepEqual(hero.state.foes, [{ id: 'f1', n: 'Враг 1' }, { id: 'f2', n: 'Враг 2' }, { id: 'f3', n: 'Гоблин' }, { id: 'f4', n: 'Гоблин 2' }]);
  assert.equal(events.filter((e) => e.t === 'foe.add').length, 4);
  const named = run(hero, [{ t: 'foe.name', foe: 'f1', n: 'Вожак' }]).hero;
  assert.equal(named.state.foes[0].n, 'Вожак');
  assert.equal(refuse(named, { t: 'foe.name', foe: 'f2', n: 'Вожак' }).code, 'taken');
  assert.equal(refuse(named, { t: 'foe.name', foe: 'f9', n: 'Кто' }).go, 'foe.add');
  // цель ушла из боя; конец боя убирает цели без отметок
  const off = run(named, [{ t: 'foe.off', foe: 'f2' }]).hero;
  assert.deepEqual(off.state.foes.map((/** @type {any} */ x) => x.id), ['f1', 'f3', 'f4']);
  assert.equal(run(off, [{ t: 'fight.end' }]).hero.state.foes, undefined);
});

test('запись героя: отметка только на цель из списка, id целей по форме', () => {
  const w = hexblade();
  const bad = structuredClone(w);
  bad.state.act = [{ id: 'hexblades-curse', src: 'act', left: '1 min', opts: { foe: 'f1' } }];
  assert.ok(checkHero(bad, rules).some((e) => /state\.act\[0\]\.opts\.foe/.test(e)));
  bad.state.foes = [{ id: 'f1', n: 'Враг 1' }];
  assert.deepEqual(checkHero(bad, rules), []);
  bad.state.foes = [{ id: 'x', n: '' }];
  assert.ok(checkHero(bad, rules).length >= 2);
});

// ——— Сглаз ———

test('Сглаз: целей нет — цель появляется сама; несколько — команда спрашивает на кого', () => {
  const w = hexblade();
  // ни одной цели: одно нажатие — и Сглаз уже на «Враг 1»
  const one = run(w, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'hex', opts: { way: 'str' } }]);
  assert.deepEqual(one.hero.state.foes, [{ id: 'f1', n: 'Враг 1' }]);
  const hex = one.hero.state.act.find((/** @type {any} */ a) => a.id === 'hex');
  assert.equal(hex.opts.foe, 'f1');
  assert.equal(hex.conc, true);
  assert.deepEqual(one.hero.state.conc, { id: 'hex', slot: 3 });
  assert.ok(one.events.some((e) => e.t === 'mark' && e.id === 'hex' && e.foe === 'f1'));
  // ячейка договора 3 круга (колдун 5 уровня): до 8 часов
  assert.equal(hex.left, '8 h');
  // две цели — спросит, «новая» тоже в списке
  const two = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }]).hero;
  const no = refuse(two, { t: 'cast', spell: 'hex', opts: { way: 'str' } });
  assert.equal(no.code, 'need');
  assert.deepEqual(no.need.from, ['f1', 'f2', 'new']);
  const onNew = run(two, [{ t: 'cast', spell: 'hex', opts: { foe: 'new', way: 'str' } }]).hero;
  assert.equal(onNew.state.act.find((/** @type {any} */ a) => a.id === 'hex').opts.foe, 'f3');
});

test('«ты попал» по цели Сглаза: +1к6 некротикой само; по другой цели — нет; цель не названа — вопросом', () => {
  const w = hexblade();
  const h = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }, { t: 'cast', spell: 'hex', opts: { foe: 'f1', way: 'str' } }]).hero;
  const hit1 = find(offers(h, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules), 'hex-hit');
  assert.ok(hit1, 'по отмеченной цели добавка есть');
  assert.equal(hit1.auto, true);
  assert.equal(hit1.ask, undefined, 'ничего не спрашивает: цель названа');
  assert.deepEqual(hit1.dmg, [{ d: '1d6', t: 'necro' }]);
  assert.equal(find(offers(h, { t: 'my-hit', with: 'longsword', foe: 'f2' }, rules), 'hex-hit'), undefined, 'по другой цели — нет');
  const unknown = find(offers(h, { t: 'my-hit', with: 'longsword' }, rules), 'hex-hit');
  assert.deepEqual(unknown.ask, ['цель — та, на ком «Сглаз»']);

  // урон одним шагом: меч 1к8 + Сила, Сглаз 1к6 некротикой сам. Колдун ещё не проклял — без прибавок клинка.
  const sw = derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === 'longsword');
  const k = flat(sw.dmg);
  const { out } = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f1' }], [6, 4]);
  assert.deepEqual(out.sum, { total: 6 + k + 4, by: { slash: 6 + k, necro: 4 } });
  assert.deepEqual(out.adds, [{ act: 'hex-hit', rolls: [out.dmg[1]], auto: true }]);
  // по другой цели — только меч
  const other = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f2' }], [6]).out;
  assert.deepEqual(other.sum, { total: 6 + k, by: { slash: 6 + k } });
  // крит удваивает и кость Сглаза
  const crit = run(h, [{ t: 'attack', with: 'longsword', mode: 'crit', foe: 'f1' }], [6, 5, 4, 3]).out;
  assert.deepEqual(crit.sum, { total: 6 + 5 + k + 4 + 3, by: { slash: 11 + k, necro: 7 } });
  // неизвестная цель — отказ с подсказкой
  assert.equal(refuse(h, { t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f7' }).code, 'no-foe');
});

test('перенос Сглаза: только когда у цели 0 хитов, в следующий свой ход, бонусным действием', () => {
  const w = hexblade();
  const h = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }, { t: 'cast', spell: 'hex', opts: { foe: 'f1', way: 'str' } }]).hero;
  // цель жива — переносить рано, ведёт к «цель упала»
  const early = refuse(h, { t: 'mark.move', id: 'hex', foe: 'f2' });
  assert.equal(early.code, 'foe-up');
  assert.equal(early.go, 'foe.down');
  const down = run(h, [{ t: 'foe.down', foe: 'f1' }]);
  assert.deepEqual(down.out.down, { foe: 'f1', move: ['hex'] });
  assert.equal(down.hero.state.foes[0].down, true);
  // в тот же ход, когда наложен, — нельзя
  assert.equal(refuse(down.hero, { t: 'mark.move', id: 'hex', foe: 'f2' }).code, 'same-turn');
  // упавшую цель второй раз не отмечают
  assert.equal(refuse(down.hero, { t: 'foe.down', foe: 'f1' }).code, 'already');
  const next = run(down.hero, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'mark.move', id: 'hex', foe: 'f2' }]);
  const hex = next.hero.state.act.find((/** @type {any} */ a) => a.id === 'hex');
  assert.equal(hex.opts.foe, 'f2');
  assert.ok(next.hero.state.turn.used.bonus, 'бонусное действие потрачено');
  assert.deepEqual(next.out.mark, { id: 'hex', foe: 'f2' });
  assert.deepEqual(next.hero.state.conc, { id: 'hex', slot: 3 }, 'концентрация та же');
  // теперь по f2 — добавка есть, по f1 — нет
  assert.ok(find(offers(next.hero, { t: 'my-hit', with: 'longsword', foe: 'f2' }, rules), 'hex-hit'));
  assert.equal(find(offers(next.hero, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules), 'hex-hit'), undefined);
  // перенесена в этот ход — снова только в следующий
  const f3 = run(next.hero, [{ t: 'foe.add' }, { t: 'foe.down', foe: 'f2' }]).hero;
  assert.equal(refuse(f3, { t: 'mark.move', id: 'hex', foe: 'f3' }).code, 'same-turn');
  // пока на цели метка, убрать цель нельзя
  assert.equal(refuse(next.hero, { t: 'foe.off', foe: 'f2' }).code, 'marked');
});

test('концентрация: потерял — Сглаз ушёл с цели; вне боя цель без метки уходит, в бою остаётся до конца боя', () => {
  const w = hexblade();
  const h = run(w, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'hex', opts: { way: 'str' } }]).hero;
  const drop = run(h, [{ t: 'conc.drop' }]).hero;
  assert.equal((drop.state.act || []).some((/** @type {any} */ a) => a.id === 'hex'), false);
  assert.deepEqual(drop.state.foes, [{ id: 'f1', n: 'Враг 1' }], 'в бою цель остаётся');
  assert.equal(find(offers(drop, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules), 'hex-hit'), undefined);
  // урон и проваленная проверка концентрации (Сл 10, выпало 2) тоже снимают
  const hurt = run(h, [{ t: 'hp.damage', n: 5, type: 'slash' }], [2]).hero;
  assert.equal((hurt.state.act || []).some((/** @type {any} */ a) => a.id === 'hex'), false);
  // вне боя: Сглаз до боя, потом концентрация прервана — цель уходит сама
  const calm = run(w, [{ t: 'cast', spell: 'hex', opts: { way: 'str' } }]).hero;
  assert.deepEqual(calm.state.foes, [{ id: 'f1', n: 'Враг 1' }]);
  assert.equal(calm.state.act.find((/** @type {any} */ a) => a.id === 'hex').left, '8 h');
  assert.equal(run(calm, [{ t: 'conc.drop' }]).hero.state.foes, undefined);
  // конец боя: цель под действующим Сглазом остаётся (Сглаз живёт часами)
  const kept = run(h, [{ t: 'foe.add' }, { t: 'fight.end' }]).hero;
  assert.deepEqual(kept.state.foes, [{ id: 'f1', n: 'Враг 1' }]);
});

// ——— Проклятие Ведьмовского клинка ———

test('Проклятие Ведьмовского клинка: по проклятому + бонус мастерства к урону и крит с 19; по другому — нет', () => {
  const w = hexblade();
  const h = run(w, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }, { t: 'use', act: 'hexblades-curse', opts: { foe: 'f1' } }]).hero;
  const pb = derive(h, rules).pb;
  assert.equal(pb, 3);
  const res = offers(h, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules);
  assert.deepEqual(res.plus, [{ id: 'hexblades-curse', n: 'Проклятие Ведьмовского клинка', v: 3 }]);
  assert.equal(offers(h, { t: 'my-hit', with: 'longsword', foe: 'f2' }, rules).plus, undefined);
  const sw = derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === 'longsword');
  const k = flat(sw.dmg);
  const { out } = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f1' }], [5]);
  assert.deepEqual(out.sum, { total: 5 + k + 3, by: { slash: 5 + k + 3 } });
  assert.deepEqual(out.plus, [{ from: 'hexblades-curse', n: 3 }]);
  // 19 на к20 по проклятому — критическое, по другому — нет
  const hit = run(h, [{ t: 'attack', with: 'longsword', foe: 'f1' }], [19]).out.attack;
  assert.equal(hit.crit, true);
  const plain = run(h, [{ t: 'attack', with: 'longsword', foe: 'f2' }], [19]).out.attack;
  assert.equal(plain.crit, false);
  // «Проклятый умер» и «Доспех проклятий» — только про проклятого
  assert.ok(find(offers(h, { t: 'kill', foe: 'f1' }, rules), 'hexblades-curse-kill'));
  assert.equal(find(offers(h, { t: 'kill', foe: 'f2' }, rules), 'hexblades-curse-kill'), undefined);
});

// ——— Метка охотника ———

test('Метка охотника: +1к6 к атаке оружием по цели (вид урона — как у оружия); ячейкой 3 круга — 8 часов', () => {
  const r = arm(learn(at('ranger', 'hunter', 9), 'ranger-spells', 'hunters-mark'), 'longsword');
  const h = run(r, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'hunters-mark', slot: 3 }]).hero;
  const mark = h.state.act.find((/** @type {any} */ a) => a.id === 'hunters-mark');
  assert.equal(mark.left, '8 h');
  assert.equal(mark.opts.foe, 'f1');
  const o = find(offers(h, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules), 'hunters-mark-hit');
  assert.deepEqual(o.dmg, [{ d: '1d6', t: 'slash' }]);
  assert.equal(o.auto, true);
  const sw = derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === 'longsword');
  const k = flat(sw.dmg);
  const { out } = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f1' }], [7, 2]);
  assert.deepEqual(out.sum, { total: 7 + k + 2, by: { slash: 7 + k + 2 } });
  // ячейка 5 круга — сутки
  const r17 = arm(learn(at('ranger', 'hunter', 17), 'ranger-spells', 'hunters-mark'), 'longsword');
  assert.equal(run(r17, [{ t: 'cast', spell: 'hunters-mark', slot: 5 }]).hero.state.act.find((/** @type {any} */ a) => a.id === 'hunters-mark').left, '24 h');
});

// ——— Клятва вражды ———

test('Клятва вражды: атака по цели с преимуществом, по другой — без; у цели 0 хитов — клятва кончается', () => {
  const p = arm(at('paladin', 'oath-of-vengeance', 3), 'longsword');
  const h = run(p, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }, { t: 'use', act: 'vow-of-enmity', opts: { foe: 'f1' } }]).hero;
  const adv = run(h, [{ t: 'attack', with: 'longsword', foe: 'f1' }], [4, 15]).out.attack;
  const e1 = run(h, [{ t: 'attack', with: 'longsword', foe: 'f1' }], [4, 15]);
  const roll = e1.events.find((e) => e.t === 'roll' && e.kind === 'attack');
  assert.equal(roll.adv, 1, 'с преимуществом');
  assert.equal(roll.dice.length, 2);
  assert.ok(adv.total >= 15);
  const plain = run(h, [{ t: 'attack', with: 'longsword', foe: 'f2' }], [4]).events.find((e) => e.t === 'roll' && e.kind === 'attack');
  assert.equal(plain.adv ?? 0, 0);
  assert.equal(plain.dice.length, 1);
  // «Душа мщения» (15 уровень) — когда атакует цель клятвы: проверка на 15 уровне ниже не нужна, здесь — конец клятвы
  const down = run(h, [{ t: 'foe.down', foe: 'f1' }]);
  assert.deepEqual(down.out.down, { foe: 'f1', ended: ['vow-of-enmity'] });
  assert.equal((down.hero.state.act || []).some((/** @type {any} */ a) => a.id === 'vow-of-enmity'), false);
  // ошибся — цель снова на ногах (клятва сама не возвращается)
  const up = run(down.hero, [{ t: 'foe.down', foe: 'f1', up: true }]).hero;
  assert.equal(up.state.foes[0].down, undefined);
});

// ——— Предпочтительный противник («Котёл Таши») ———

test('Предпочтительный противник: отметка ложится на цель попадания сама; потом «Удар по отмеченному врагу» — только по ней', () => {
  const r = arm(at('ranger', 'monster-slayer', 3, { 'ranger-favored-enemy-pick': 'favored-foe' }), 'longsword');
  const h = run(r, [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }]).hero;
  const o = find(offers(h, { t: 'my-hit', with: 'longsword', foe: 'f2' }, rules), 'favored-foe');
  assert.deepEqual(o.cmd, { act: 'favored-foe', opts: { foe: 'f2' } });
  // меч + к4 (следопыт 3 уровня) одной командой; отметка на f2, концентрация
  const sw = derive(h, rules).attacks.find((/** @type {any} */ a) => a.with === 'longsword');
  const k = flat(sw.dmg);
  const { hero, out } = run(h, [{ t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f2', add: [{ act: 'favored-foe' }] }], [8, 3]);
  assert.deepEqual(out.sum, { total: 8 + k + 3, by: { slash: 8 + k + 3 } });
  const ff = hero.state.act.find((/** @type {any} */ a) => a.id === 'favored-foe');
  assert.equal(ff.opts.foe, 'f2');
  assert.deepEqual(hero.state.conc, { id: 'favored-foe' });
  // следующий ход: «Удар по отмеченному врагу» по f2 есть, по f1 — нет
  const next = run(hero, [{ t: 'turn.end' }, { t: 'turn.start' }]).hero;
  assert.ok(find(offers(next, { t: 'my-hit', with: 'longsword', foe: 'f2' }, rules), 'favored-foe-hit'));
  assert.equal(find(offers(next, { t: 'my-hit', with: 'longsword', foe: 'f1' }, rules), 'favored-foe-hit'), undefined);
  // добавить к атаке по другой цели — отказ с подсказкой
  const no = refuse(next, { t: 'attack', with: 'longsword', mode: 'dmg', foe: 'f1', add: [{ act: 'favored-foe-hit' }] });
  assert.equal(no.code, 'not-this');
  assert.match(no.n, /Предпочтительный противник/);
});

// ——— «Удвоенное заклинание» на метке: она лежит на двоих ———

/** Чародей 4 / колдун 1 со Сглазом и «Удвоенным заклинанием». */
function twinHexer() {
  const h = testSorcerer();
  h.build.lv = [...h.build.lv.slice(0, 4), /** @type {any} */ ({ cls: 'warlock', sub: 'fiend', hp: 'avg', picks: { 'warlock-cantrips': ['chill-touch', 'blade-ward'], 'warlock-spells': ['hex', 'armor-of-agathys'] } })];
  /** @type {any} */ (h.house.opt).multi = true;
  h.state.hp.cur = 10;
  assert.deepEqual(checkHero(h, rules), []);
  return h;
}

test('Сглаз с «Удвоенным заклинанием» ложится на двух врагов: урон по обоим, перенос и запись на диске', () => {
  const cast = { t: 'cast', spell: 'hex', slot: 1, meta: ['twinned'], opts: { way: 'str' } };
  const h = run(twinHexer(), [{ t: 'fight.start' }, { t: 'turn.start' }, cast]).hero;
  const hex = h.state.act.find((/** @type {any} */ a) => a.id === 'hex');
  assert.deepEqual([hex.opts.foe, hex.opts.foe2], ['f1', 'f2']);
  assert.equal(h.state.res['sorcery-points'], 1, 'одна единица за 1 круг');
  assert.deepEqual(checkHero(h, rules), []);
  for (const foe of ['f1', 'f2']) assert.ok(find(offers(h, { t: 'my-hit', with: 'dagger', foe }, rules), 'hex-hit'), `${foe}: +1к6`);
  assert.equal(find(offers(run(h, [{ t: 'foe.add' }]).hero, { t: 'my-hit', with: 'dagger', foe: 'f3' }, rules), 'hex-hit'), undefined, 'по третьему — нет');

  // второй упал: на нового переходит его половина, первый остаётся отмечен
  const next = run(h, [{ t: 'turn.end' }, { t: 'turn.start' }, { t: 'mark.move', id: 'hex', from: 'f2', foe: 'new', down: true }]).hero;
  const moved = next.state.act.find((/** @type {any} */ a) => a.id === 'hex');
  assert.deepEqual([moved.opts.foe, moved.opts.foe2], ['f1', 'f3']);
  // оба под меткой: на того же второго перенести нельзя; после боя остаются только отмеченные
  assert.equal(refuse(next, { t: 'mark.move', id: 'hex', from: 'f1', foe: 'f3', down: true }).code, 'same-turn');
  assert.deepEqual(run(next, [{ t: 'fight.end' }]).hero.state.foes.map((/** @type {any} */ f) => f.id), ['f1', 'f3']);
  assert.equal(run(next, [{ t: 'conc.drop' }]).hero.state.act?.some((/** @type {any} */ a) => a.id === 'hex') || false, false);

  // врагов на поле больше двух: ядро спрашивает второго, на одного и того же дважды не кладёт
  const many = run(twinHexer(), [{ t: 'fight.start' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'foe.add' }, { t: 'turn.start' }]).hero;
  assert.equal(refuse(many, { ...cast, opts: { way: 'str', foe: 'f1' } }).need.field, 'foe2');
  assert.equal(refuse(many, { ...cast, opts: { way: 'str', foe: 'f1', foe2: 'f1' } }).code, 'same');
  // без удвоения — один
  const one = run(many, [{ ...cast, meta: undefined, opts: { way: 'str', foe: 'f1' } }]).hero;
  assert.equal(one.state.act.find((/** @type {any} */ a) => a.id === 'hex').opts.foe2, undefined);
});
