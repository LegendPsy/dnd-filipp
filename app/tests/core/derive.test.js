// Счёт листа (A4): четыре бумажных героя дают ровно те цифры, что посчитаны руками по правилам 2014
// (tests/format/paper/expected.js), и правила меняют цифры так, как сказано в книге:
// доспех, щит, эффекты на себе, состояния, истощение, облик зверя, правка мастера.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive, diceText, tierOf, abMod } from '../../engine/core/derive.js';
import { rollInfo, attackedInfo } from '../../engine/core/rolls.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { expected } from '../format/paper/expected.js';

const rules = makeRules(paperRules());
/** @param {'A'|'B'|'C'|'D'} key @param {(h:any) => void} [change] */
const sheetOf = (key, change) => {
  const h = paperHeroes()[key];
  if (change) change(h);
  return derive(h, rules);
};
/** @param {any} s */
const saveNums = (s) => Object.fromEntries(Object.entries(s.saves).map(([a, v]) => [a, /** @type {any} */ (v).v]));
/** @param {any} s */
const skillNums = (s) => Object.fromEntries(Object.entries(s.skills).map(([a, v]) => [a, /** @type {any} */ (v).v]));
/** @param {any} s @param {string} id */
const atk = (s, id) => s.attacks.find((/** @type {any} */ a) => a.with === id);
/** @param {string[]} a */
const sorted = (a) => [...a].sort();

// ——— четыре героя, посчитанные руками ———

for (const key of /** @type {const} */ (['A', 'B', 'C', 'D'])) {
  const want = /** @type {any} */ (expected)[key];
  test(`${key} (${want.name}): лист как посчитано руками`, () => {
    // герой D записан в облике медведя: здесь его своё тело, облик — отдельной проверкой ниже
    const s = sheetOf(key, (h) => { if (h.state.form) h.state.form = null; });
    assert.deepEqual(s.problems, [], 'всё посчиталось без ошибок');
    assert.deepEqual(s.scores, want.scores, 'характеристики');
    assert.deepEqual(s.mod, want.mods, 'модификаторы');
    assert.equal(s.pb, want.pb, 'бонус мастерства');
    assert.equal(s.hp.max, want.hpMax, 'максимум хитов');
    assert.equal(s.ac, want.ac, 'Класс Доспеха');
    assert.equal(s.init, want.init, 'инициатива');
    assert.deepEqual(s.speed, want.speed, 'скорость');
    assert.deepEqual(s.senses, want.senses ?? {}, 'чувства');
    assert.deepEqual(s.defense.res, want.res ?? [], 'сопротивления');
    assert.deepEqual(sorted(s.langs), sorted(want.langs), 'языки');
    assert.deepEqual(saveNums(s), want.saves, 'спасброски');
    assert.deepEqual(skillNums(s), want.skills, 'навыки');
    assert.equal(s.passive.perception, want.passive.perception, 'пассивное Восприятие');
    for (const [id, max] of Object.entries(want.res_max)) assert.equal(s.res[id]?.max, max, `ресурс ${id}`);
    for (const a of want.attacks) {
      const got = atk(s, a.with);
      assert.ok(got, `атака ${a.with} есть`);
      if (a.hit !== undefined) assert.equal(got.hit, a.hit, `${a.with}: бонус атаки`);
      if (a.dc !== undefined) assert.equal(got.dc, a.dc, `${a.with}: Сл`);
      assert.equal(got.dmg, a.dmg, `${a.with}: урон`);
      assert.deepEqual(got.t, a.t, `${a.with}: вид урона`);
    }
    if (want.spell) {
      const c = s.spellcasting[0];
      assert.equal(c.ab, want.spell.ab);
      assert.equal(c.dc, want.spell.dc, 'Сл заклинаний');
      assert.equal(c.atk, want.spell.atk, 'атака заклинаниями');
      assert.deepEqual(s.slots.map((/** @type {any} */ x) => x.max), want.spell.slots, 'ячейки');
      assert.equal(c.cantrips.max, want.spell.cantrips, 'заговоров');
      if (want.spell.known !== undefined) assert.equal(c.known.max, want.spell.known, 'известных');
      if (want.spell.prep !== undefined) assert.equal(c.prep.max, want.spell.prep, 'подготовленных');
    } else assert.deepEqual(s.spellcasting, []);
  });
}

test('A: что уже потрачено и сколько осталось', () => {
  const s = sheetOf('A');
  assert.deepEqual(s.hp, { max: 14, cur: 11, temp: 0 });
  assert.deepEqual(s.slots[0], { lvl: 1, max: 3, extra: 0, used: 1, left: 2 });
  assert.equal(s.res['sorcery-points'].left, 1);
  assert.equal(s.res['tides-of-chaos'].left, 0);
  assert.equal(atk(s, 'magic-missile').rep, 3, 'Волшебная стрела 1 круга: три дротика');
  assert.equal(atk(s, 'unarmed').dmg, '0', 'безоружный удар: 1 + Сила (−1)');
});

test('A на 3 уровне: «Адское возмездие» тифлинга появляется с 3 уровня персонажа, раз в день', () => {
  const h = paperHeroes().A;
  assert.ok(!derive(h, rules).spells.some((/** @type {any} */ x) => x.id === 'hellish-rebuke'), 'на 2 уровне ещё нет');
  h.build.lv.push({ cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['thunderwave'], metamagic: ['quickened', 'subtle'] } });
  assert.deepEqual(checkHero(h, rules), []);
  const s = derive(h, rules);
  const hr = s.spells.find((/** @type {any} */ x) => x.id === 'hellish-rebuke');
  assert.ok(hr, 'есть');
  assert.equal(hr.how, 'innate');
  assert.equal(hr.dc, 13, 'Сл от Харизмы: 8 + 2 + 3');
  assert.equal(s.res['hellish-rebuke'].max, 1);
  assert.equal(s.hp.max, 20, '14 + 4 + 2');
  assert.deepEqual(s.slots.map((/** @type {any} */ x) => x.max), [4, 2]);
});

test('B: Родство со стихией прибавляет Харизму к огню, но к каждому лучу «Палящего луча» — нет', () => {
  const s = sheetOf('B');
  assert.equal(atk(s, 'scorching-ray').dmg, '2d6', 'раз за заклинание, а лучей три');
  assert.equal(atk(s, 'scorching-ray').rep, 3);
  assert.equal(atk(s, 'wall-of-fire').dmg, '5d8 + 4');
  assert.equal(atk(s, 'mind-sliver').dmg, '2d6', 'психическая энергия — не огонь');
});

test('B: оружие дыхания, единицы чародейства, кольцо, концентрация с Боевым заклинателем', () => {
  const s = sheetOf('B');
  const br = s.acts.find((/** @type {any} */ a) => a.id === 'breath-weapon');
  assert.deepEqual({ dc: br.save.dc, dmg: br.dmg[0].d, t: br.dmg[0].t, area: br.area }, expected.B.breath);
  assert.equal(br.save.ab, 'dex', 'красный дракон: спасбросок Ловкости');
  assert.equal(s.res['sorcery-points'].left, 6);
  assert.equal(s.res['breath-weapon'].left, 0);
  assert.equal(s.charges.b12.left, 5, 'палочка: 7 зарядов, потрачено 2');
  const conc = rollInfo(s, { kind: 'conc' });
  assert.equal(conc.adv, 1, 'Боевой заклинатель: преимущество на концентрацию');
  assert.equal(conc.mod, 7);
  assert.equal(s.hints.length, 1, 'Драконий предок с драконами — только подсказка');
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'persuasion' }).hints.length, 1);
  assert.equal(s.skills.persuasion.v, 8, 'подсказка не применена молча');
});

test('B: Ускорение на другом не меняет его лист; на себе — +2 КД, скорость ×2, преимущество Ловкости', () => {
  assert.equal(sheetOf('B').ac, 15);
  const s = sheetOf('B', (h) => { h.state.act[0].opts = { self: true }; });
  assert.equal(s.ac, 17);
  assert.equal(s.speed.walk, 60);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'dex' }).adv, 1);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'str' }).adv, 0);
});

test('КД без доспеха: лучший способ, не сумма (Доспехи мага и Драконья устойчивость)', () => {
  const s = sheetOf('B', (h) => { h.state.act.push({ id: 'mage-armor', src: 'spell', slot: 1, left: '8 h', opts: { self: true } }); });
  assert.equal(s.ac, 15, '13 + Лов 1 + кольцо 1 — Доспехи мага не добавляют сверху');
  const a = sheetOf('A', (h) => { h.state.act = [{ id: 'mage-armor', src: 'spell', slot: 1, left: '8 h', opts: { self: true } }]; });
  assert.equal(a.ac, 15, 'Искра: 13 + Лов 2');
  const sh = sheetOf('A', (h) => { h.state.act = [{ id: 'shield', src: 'spell', slot: 1, left: '1 round' }]; });
  assert.equal(sh.ac, 17, 'заклинание «Щит»: +5');
  assert.ok(sh.defense.immune.includes('magic-missile'));
});

test('кольцо без настройки не работает', () => {
  const s = sheetOf('B', (h) => { h.bag.items.find((/** @type {any} */ x) => x.uid === 'b11').att = false; });
  assert.equal(s.ac, 14);
  assert.equal(s.saves.cha.v, 8);
});

test('C: кольчуга и щит, Оборона, помеха Скрытности, сбит с ног', () => {
  const s = sheetOf('C');
  assert.deepEqual(sorted(s.prof.tools), sorted(expected.C.tools));
  assert.equal(s.attacksPerAction, 2);
  assert.deepEqual({ die: s.x.sup_die, dc: s.x.sup_dc }, expected.C.superiority);
  assert.equal(s.res['superiority-dice'].die, 8);
  assert.equal(s.res['superiority-dice'].left, 3);
  assert.equal(s.acts.find((/** @type {any} */ a) => a.id === 'second-wind').heal, expected.C.secondWind);
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'stealth' }).adv, -1, 'кольчуга: помеха Скрытности');
  const hit = rollInfo(s, { kind: 'attack', attack: atk(s, 'longsword') });
  assert.equal(hit.adv, -1, 'сбит с ног: помеха атакам');
  assert.equal(hit.mod, 7);
  const by = attackedInfo(s, 'melee');
  assert.equal(by.adv, 0, 'по лежащему: зависит от расстояния — ядро не решает само');
  assert.equal(by.hints.length, 2);
  assert.deepEqual(s.warn, []);
  assert.equal(s.passive.perception, 13);
});

test('C: лёгкий режим «в двух руках» — длинный меч без щита бьёт к10', () => {
  const s = sheetOf('C', (h) => {
    h.bag.items = h.bag.items.filter((/** @type {any} */ x) => x.uid !== 'c3');
    h.bag.items.find((/** @type {any} */ x) => x.uid === 'c2').eq = 'both';
  });
  assert.equal(atk(s, 'longsword').dmg, '1d10 + 4');
  assert.equal(s.ac, 17, 'без щита: 16 + Оборона 1');
});

test('доспех без владения: помеха Силе и Ловкости, без заклинаний; тяжёлый без Силы — скорость −10', () => {
  const s = sheetOf('A', (h) => { h.bag.items.push({ uid: 'x', id: 'chain-mail', eq: 'armor' }); h.bag.items.find((/** @type {any} */ x) => x.uid === 'a6').eq = undefined; });
  assert.equal(s.ac, 16, 'кольчуга: 16, Ловкость не добавляется');
  assert.equal(s.speed.walk, 20, 'Сила 8 < 13');
  assert.ok(s.warn.some((/** @type {string} */ x) => x.startsWith('no-prof-armor')));
  assert.ok(s.warn.some((/** @type {string} */ x) => x.startsWith('heavy-armor-str')));
  assert.equal(s.no.cast, true);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'dex' }).adv, -1);
  assert.equal(rollInfo(s, { kind: 'check', ab: 'str' }).adv, -1);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'con' }).adv, 0);
  assert.equal(rollInfo(s, { kind: 'attack', attack: atk(s, 'dagger') }).adv, -1, 'атака Ловкостью');
  assert.equal(rollInfo(s, { kind: 'attack', attack: atk(s, 'fire-bolt') }).adv, 0, 'атака заклинанием — не Сила и не Ловкость');
});

test('D: друид в облике бурого медведя — тело зверя, свой ум и свои владения', () => {
  const s = sheetOf('D');
  const f = s.form;
  const want = expected.D.form;
  assert.equal(f.id, want.id);
  assert.equal(f.ac, want.ac);
  assert.equal(f.hp.max, want.hpMax);
  assert.equal(f.hp.cur, want.hpCur);
  assert.deepEqual(f.speed, want.speed);
  assert.deepEqual(f.scores, want.scores);
  assert.equal(f.skills.perception.v, want.perception, 'своё Восприятие +7 лучше медвежьего +3');
  for (const a of want.attacks) {
    const got = f.attacks.find((/** @type {any} */ x) => x.with === a.with);
    assert.equal(got.hit, a.hit);
    assert.equal(got.dmg, a.dmg);
    assert.equal(got.t, a.t);
  }
  assert.equal(f.saves.wis.v, 7, 'владение спасброском Мудрости своё');
  assert.equal(f.saves.str.v, 4, 'Сила медведя');
  assert.equal(s.hp.max, 38, 'свои хиты не меняются');
  // весь лист — лист облика: числа наверху те же, своё ждёт в own
  assert.deepEqual([s.ac, s.speed, s.scores], [f.ac, f.speed, f.scores]);
  assert.deepEqual([s.own.hp.max, s.own.scores.con, s.own.speed.walk], [38, 14, 35]);
  const back = sheetOf('D', (/** @type {any} */ h) => { h.state.form = null; });
  const wild = back.acts.find((/** @type {any} */ a) => a.id === 'wild-shape-bonus').form;
  assert.deepEqual({ cr: wild.cr, swim: wild.swim, fly: wild.fly, hours: wild.hours }, expected.D.wild);
  assert.equal(s.acts.find((/** @type {any} */ a) => a.id === 'moon-heal').heal, '1d8', 'лечение ячейкой: числа для 1 круга');
});

test('D: эльф — преимущество против очарования только подсказкой', () => {
  const s = sheetOf('D');
  const r = rollInfo(s, { kind: 'save', ab: 'wis' });
  assert.equal(r.adv, 0);
  assert.equal(r.hints.length, 1);
  assert.ok(s.defense.immune.includes('sleep-magic'));
});

// ——— состояния и истощение ———

test('отравлен: помеха атакам и проверкам, пассивное Восприятие −5', () => {
  const s = sheetOf('D', (h) => { h.state.cond = [{ id: 'poisoned' }]; });
  assert.equal(rollInfo(s, { kind: 'skill', skill: 'perception' }).adv, -1);
  assert.equal(rollInfo(s, { kind: 'init' }).adv, -1, 'инициатива — проверка Ловкости');
  assert.equal(rollInfo(s, { kind: 'save', ab: 'con' }).adv, 0, 'спасброски не трогает');
  assert.equal(s.passive.perception, 12);
});

test('преимущество и помеха гасят друг друга', () => {
  const s = sheetOf('C', (h) => { h.state.cond.push({ id: 'invisible' }); });
  const r = rollInfo(s, { kind: 'attack', attack: atk(s, 'longsword') });
  assert.equal(r.adv, 0);
  assert.equal(r.why.adv.length, 1);
  assert.equal(r.why.dis.length, 1);
});

test('бессознательный: недееспособен, лежит, Сила и Ловкость проваливаются сами', () => {
  const s = sheetOf('C', (h) => { h.state.cond = [{ id: 'unconscious' }]; });
  assert.ok(s.cond.includes('incapacitated') && s.cond.includes('prone'));
  assert.equal(s.no.action, true);
  assert.equal(s.no.reaction, true);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'dex' }).fail, true);
  assert.equal(rollInfo(s, { kind: 'save', ab: 'wis' }).fail, false);
  assert.equal(attackedInfo(s).adv, 1);
  assert.equal(s.flags.critTakenNear, true);
});

test('схвачен: скорость 0', () => {
  assert.deepEqual(sheetOf('D', (h) => { h.state.form = null; h.state.cond = [{ id: 'grappled' }]; }).speed, { walk: 0 });
});

test('истощение складывается по ступеням', () => {
  const at = (/** @type {number} */ n) => sheetOf('C', (h) => { h.state.cond = []; h.state.exh = n; });
  assert.equal(rollInfo(at(1), { kind: 'check', ab: 'str' }).adv, -1, '1: помеха проверкам');
  assert.equal(at(1).speed.walk, 30);
  assert.equal(at(2).speed.walk, 15, '2: скорость вдвое');
  assert.equal(rollInfo(at(2), { kind: 'save', ab: 'str' }).adv, 0);
  assert.equal(rollInfo(at(3), { kind: 'save', ab: 'str' }).adv, -1, '3: помеха спасброскам и атакам');
  assert.equal(at(3).hp.max, 48);
  assert.equal(at(4).hp.max, 24, '4: максимум хитов вдвое');
  assert.equal(at(5).speed.walk, 0, '5: скорость 0');
});

// ——— слово мастера, чистота счёта ———

test('правка листа мастера (over) работает как обычное изменение', () => {
  const s = sheetOf('C', (h) => { h.over = [{ k: 'ac', v: 1, note: 'благословение храма' }, { k: 'skill.prof.history' }]; });
  assert.equal(s.ac, 20);
  assert.equal(s.skills.history.v, 2);
});

test('счёт не меняет героя и всегда даёт одно и то же', () => {
  const h = paperHeroes().B;
  const before = structuredClone(h);
  const a = derive(h, rules);
  const b = derive(h, rules);
  assert.deepEqual(h, before, 'герой не тронут');
  const plain = (/** @type {any} */ s) => JSON.stringify({ ...s, changes: undefined, valueOf: undefined, hpOk: undefined });
  assert.equal(plain(a), plain(b));
});

test('derive принимает и набор правил без сборки', () => {
  assert.equal(derive(paperHeroes().A, paperRules()).ac, 12);
});

test('мелочи: модификатор, ступень заговора, кубики строкой', () => {
  assert.deepEqual([1, 8, 9, 10, 11, 20, 30].map(abMod), [-5, -1, -1, 0, 0, 5, 10]);
  assert.deepEqual([1, 4, 5, 10, 11, 16, 17, 20].map(tierOf), [1, 1, 2, 2, 3, 3, 4, 4]);
  assert.equal(diceText({ dice: [{ n: 2, d: 6 }], k: 4 }), '2d6 + 4');
  assert.equal(diceText({ dice: [{ n: 1, d: 4 }], k: -1 }), '1d4 - 1');
  assert.equal(diceText({ dice: [], k: 3 }), '3');
  assert.equal(diceText({ dice: [{ n: 2, d: 8 }, { n: 1, d: 6 }], k: 0 }), '2d8 + 1d6');
});
