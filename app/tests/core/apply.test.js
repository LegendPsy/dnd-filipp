// Действия ядра (A5): сценарии по правилам 2014 на четырёх бумажных героях (tests/format/paper/).
// Кубики подставлены заранее (seq), поэтому каждое число посчитано руками по книге.
// В каждом сценарии: каждое событие проходит проверку словаря (checkEvent), герой после — проверку записи (checkHero).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { attackedInfo } from '../../engine/core/rolls.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());

/** Кубик по списку: каждое значение — что выпадет на очередном кубике. @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  const src = () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
  src.left = () => vals.length - i;
  return src;
};

/**
 * Прогнать команды подряд. Отказ в середине — ошибка теста.
 * @param {any} hero @param {any[]} cmds @param {number[]} [vals] @param {any} [rs]
 */
function run(hero, cmds, vals = [], rs = rules) {
  const src = seq(vals);
  let h = hero;
  /** @type {any[]} */
  const events = [];
  /** @type {any} */
  let out = {};
  for (const cmd of cmds) {
    const r = apply(h, cmd, rs, { src });
    assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
    for (const ev of r.events) assert.deepEqual(checkEvent(ev), [], `событие ${ev.t}`);
    events.push(...r.events);
    out = r.out;
    h = r.hero;
  }
  assert.deepEqual(checkHero(h, rs), [], 'герой после команд записан правильно');
  assert.equal(src.left(), 0, 'все подставленные кубики брошены');
  return { hero: h, events, out, sheet: derive(h, rs) };
}

/** Отказ команды: код и герой не изменился. @param {any} hero @param {any} cmd @param {number[]} [vals] */
function refused(hero, cmd, vals = []) {
  const r = apply(hero, cmd, rules, { src: seq(vals) });
  assert.ok(r.no, `${cmd.t}: ждал отказ`);
  assert.equal(r.hero, hero, 'герой не изменился');
  assert.deepEqual(r.events, []);
  assert.ok(r.no.n.length > 5, 'отказ говорит, что сделать');
  return r.no;
}

/** @param {any[]} events @param {string} t */
const ev = (events, t) => events.filter((e) => e.t === t);
const H = () => paperHeroes();

test('все бумажные герои записаны правильно (точка отсчёта)', () => {
  for (const h of Object.values(H())) assert.deepEqual(checkHero(h, rules), []);
});

// ——— «меня ранили», концентрация ———

test('ранили: урон, проверка концентрации Сл 10 с преимуществом (Боевой заклинатель), держится', () => {
  // Сайрекс 58/72, держит «Ускорение»; спасбросок Тел +7, Боевой заклинатель — преимущество
  const { hero, events, out } = run(H().B, [{ t: 'hp.damage', n: 13, type: 'slash' }], [4, 2]);
  assert.equal(hero.state.hp.cur, 45);
  assert.deepEqual(ev(events, 'hp.hit')[0], { t: 'hp.hit', n: 13, type: 'slash' });
  const roll = ev(events, 'roll')[0];
  assert.equal(roll.kind, 'conc');
  assert.equal(roll.adv, 1, 'Боевой заклинатель: преимущество');
  assert.equal(roll.total, 11); // 4 + 7
  assert.deepEqual(ev(events, 'conc.check')[0], { t: 'conc.check', dc: 10, ok: true });
  assert.equal(hero.state.conc.id, 'haste');
  assert.deepEqual(out.conc, { dc: 10, ok: true, roll: roll.id });
});

test('ранили огнём: сопротивление красного дракона вдвое, провал концентрации снимает «Ускорение»', () => {
  const { hero, events } = run(H().B, [{ t: 'hp.damage', n: 31, type: 'fire' }], [1, 2]);
  assert.equal(ev(events, 'hp.hit')[0].n, 15); // 31 / 2 вниз
  assert.equal(ev(events, 'hp.hit')[0].res, 'res');
  assert.equal(hero.state.hp.cur, 43);
  assert.deepEqual(ev(events, 'conc.check')[0], { t: 'conc.check', dc: 10, ok: false }); // 2 + 7 = 9
  assert.equal(hero.state.conc, null);
  assert.deepEqual(hero.state.act, []);
  assert.deepEqual(ev(events, 'conc.break')[0], { t: 'conc.break', id: 'haste' });
});

test('большой урон: Сл концентрации — половина урона', () => {
  const { events } = run(H().B, [{ t: 'hp.damage', n: 40 }], [15, 3]);
  assert.equal(ev(events, 'conc.check')[0].dc, 20);
  assert.equal(ev(events, 'conc.check')[0].ok, true); // 15 + 7 = 22
});

test('временные хиты гасят урон первыми и не складываются', () => {
  const h = H().A; // Искра 11/14
  const r1 = run(h, [{ t: 'hp.temp', n: 5 }, { t: 'hp.temp', n: 3 }, { t: 'hp.damage', n: 7 }]);
  assert.deepEqual(r1.hero.state.hp, { cur: 9, temp: 0 });
  assert.equal(ev(r1.events, 'hp.temp').length, 1, 'меньшие временные хиты не заменяют больших');
});

// ——— 0 хитов и спасброски от смерти ———

test('0 хитов: без сознания, спасброски от смерти: успех, удар крит — два провала, единица — смерть', () => {
  const A = H().A;
  const r = run(A, [
    { t: 'hp.damage', n: 12 }, // 11 → 0, лишнее 1 меньше максимума 14
    { t: 'roll.death' }, // 15 — успех
    { t: 'hp.damage', n: 2, crit: true }, // по лежащему критом: два провала
    { t: 'roll.death' }, // 1 — ещё два провала → смерть
  ], [15, 1]);
  assert.equal(r.hero.state.hp.cur, 0);
  assert.deepEqual(r.hero.state.death, { ok: 1, fail: 3, dead: true });
  assert.ok(r.sheet.cond.includes('unconscious'));
  assert.deepEqual(ev(r.events, 'death.save').map((e) => e.ok), [true, false, false]);
  assert.equal(ev(r.events, 'hp.zero').length, 1);
  assert.equal(ev(r.events, 'death.dead').length, 1);
  refused(r.hero, { t: 'hp.heal', n: 5 });
  refused(r.hero, { t: 'cast', spell: 'fire-bolt' });
});

test('спасбросок от смерти 20: 1 хит и в сознании; три успеха — стабилен', () => {
  const down = run(H().A, [{ t: 'hp.damage', n: 11 }]).hero;
  const up = run(down, [{ t: 'roll.death' }], [20]);
  assert.equal(up.hero.state.hp.cur, 1);
  assert.deepEqual(up.hero.state.death, { ok: 0, fail: 0 });
  assert.ok(!up.sheet.cond.includes('unconscious'));
  const st = run(down, [{ t: 'roll.death' }, { t: 'roll.death' }, { t: 'roll.death' }], [10, 12, 19]);
  // SRD 5.1: «The number of both is reset to zero when you regain any hit points or become stable»
  assert.deepEqual(st.hero.state.death, { ok: 0, fail: 0, stable: true });
  assert.equal(ev(st.events, 'death.stable').length, 1);
  refused(st.hero, { t: 'roll.death' });
});

test('мгновенная смерть: лишний урон не меньше максимума хитов', () => {
  const r = run(H().A, [{ t: 'hp.damage', n: 25 }]); // 11 хитов, лишние 14 = максимум 14
  assert.equal(r.hero.state.death.dead, true);
  assert.equal(r.out.dead, 'massive');
});

test('«Меня воскресил мастер»: смерть снята, спасброски сброшены, хитов 1 или сколько сказал мастер', () => {
  const dead = run(H().A, [{ t: 'hp.damage', n: 25 }]).hero;
  const one = run(dead, [{ t: 'death.revive' }]);
  assert.equal(one.hero.state.hp.cur, 1);
  assert.deepEqual(one.hero.state.death, { ok: 0, fail: 0 });
  assert.ok(!one.sheet.cond.includes('unconscious'));
  const nine = run(dead, [{ t: 'death.revive', n: 9 }]);
  assert.equal(nine.hero.state.hp.cur, 9);
  assert.equal(run(dead, [{ t: 'death.revive', n: 99 }]).hero.state.hp.cur, 14, 'не выше максимума');
  refused(dead, { t: 'death.revive', n: 0 });
  refused(H().A, { t: 'death.revive' }); // живого воскрешать не нужно
  run(one.hero, [{ t: 'hp.damage', n: 1 }]); // и снова можно ранить
});

test('лечение с 0: очнулся, спасброски сброшены; выше максимума нельзя', () => {
  const down = run(H().A, [{ t: 'hp.damage', n: 11 }, { t: 'roll.death' }], [5]).hero;
  const r = run(down, [{ t: 'hp.heal', n: 5 }]);
  assert.equal(r.hero.state.hp.cur, 5);
  assert.deepEqual(r.hero.state.death, { ok: 0, fail: 0 });
  assert.ok(!r.sheet.cond.includes('unconscious'));
  assert.deepEqual(ev(r.events, 'cond.off'), [{ t: 'cond.off', id: 'unconscious' }]);
  const full = run(H().A, [{ t: 'hp.heal', n: 10 }]);
  assert.equal(full.hero.state.hp.cur, 14);
  assert.deepEqual(ev(full.events, 'hp.heal'), [{ t: 'hp.heal', n: 3 }]);
});

test('Непоколебимая стойкость полуорка: вместо 0 остаётся 1, раз до продолжительного отдыха', () => {
  const r = run(H().C, [{ t: 'cond.off', id: 'prone' }, { t: 'hp.damage', n: 35 }]); // 30 хитов, лишние 5 < 48
  assert.equal(r.hero.state.hp.cur, 1);
  assert.equal(r.hero.state.res['relentless-endurance'], 1);
  assert.deepEqual(ev(r.events, 'use'), [{ t: 'use', act: 'relentless-endurance' }]);
  const r2 = run(r.hero, [{ t: 'hp.damage', n: 3 }]);
  assert.equal(r2.hero.state.hp.cur, 0, 'второй раз не срабатывает');
  assert.equal(ev(r2.events, 'hp.zero').length, 1);
});

test('облик зверя: урон зверю, лишнее — друиду, концентрация от всего урона', () => {
  // Ольха в облике бурого медведя 30/34, держит «Лунный луч»; Тел спасбросок свой +2
  const r = run(H().D, [{ t: 'hp.damage', n: 35, type: 'slash' }], [15]);
  assert.equal(r.hero.state.form, null);
  assert.deepEqual(ev(r.events, 'form.out'), [{ t: 'form.out', over: 5 }]);
  assert.equal(r.hero.state.hp.cur, 33); // 38 − 5
  assert.deepEqual(ev(r.events, 'conc.check')[0], { t: 'conc.check', dc: 17, ok: true }); // 35 / 2 = 17; 15 + 2
});

test('урон в облике зверя: Тел спасбросок концентрации — зверя', () => {
  const r = run(H().D, [{ t: 'hp.damage', n: 4 }], [8]);
  assert.equal(r.hero.state.form.hp.cur, 26);
  const roll = ev(r.events, 'roll')[0];
  assert.equal(roll.total, 8 + 3, 'бурый медведь: Тел 16, +3');
});

test('истощение 6 — смерть; состояния: иммунитет, «недееспособен» снимает концентрацию', () => {
  const r = run(H().A, [{ t: 'exh.set', n: 6 }]);
  assert.equal(r.hero.state.death.dead, true);
  const b = run(H().B, [{ t: 'cond.on', id: 'stunned', dur: '1 round' }]);
  assert.equal(b.hero.state.conc, null);
  assert.equal(ev(b.events, 'conc.break').length, 1);
  assert.deepEqual(b.hero.state.cond, [{ id: 'stunned', left: '1 round' }]);
});

// ——— заклинания ———

test('Огненный шар 3 круга: 8к6 + Хар (Родство со стихией), ячейка тратится, Сл 16', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'fireball' }], [1, 2, 3, 4, 5, 6, 1, 2]);
  assert.equal(r.hero.state.slots.used[3], 2);
  assert.deepEqual(ev(r.events, 'slot.spend'), [{ t: 'slot.spend', lvl: 3 }]);
  assert.deepEqual(ev(r.events, 'cast'), [{ t: 'cast', spell: 'fireball', slot: 3, school: 'evocation', type: 'fire' }]);
  const dmg = ev(r.events, 'roll')[0];
  assert.equal(dmg.total, 28); // 24 + 4
  assert.deepEqual(dmg.tags, ['fire']);
  assert.equal(r.out.cast.dc, 16);
  assert.equal(r.out.cast.save, 'dex');
});

test('Огненный шар ячейкой 5 круга: 10к6; ячеек круга нет — подсказка взять выше', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'fireball', slot: 5 }], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(ev(r.events, 'roll')[0].total, 14); // 10 + 4
  const empty = run(H().B, [{ t: 'slot.set', lvl: 3, used: 3 }]).hero;
  const no = refused(empty, { t: 'cast', spell: 'fireball' });
  assert.equal(no.code, 'no-slot');
  assert.match(no.n, /4 круга/);
});

test('кости хитов вручную: hd.set тратит и возвращает, больше чем есть нельзя', () => {
  const h = H().B;
  const die = Number(Object.keys(derive(h, rules).hd)[0]);
  const max = derive(h, rules).hd[die].max;
  const a = run(h, [{ t: 'hd.set', die, used: 2 }]).hero;
  assert.equal(derive(a, rules).hd[die].used, 2);
  const b = run(a, [{ t: 'hd.set', die, used: 0 }]).hero;
  assert.equal(derive(b, rules).hd[die].used, 0);
  assert.equal(b.state.hd[die], undefined, 'нулей в записи не остаётся');
  assert.equal(refused(h, { t: 'hd.set', die, used: max + 1 }).code, 'bad');
  assert.equal(refused(h, { t: 'hd.set', die: 20, used: 1 }).code, 'none');
});

test('Волшебная стрела 1 круга: три дротика по 1к4 + 1, силовое поле', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'magic-missile' }], [1, 2, 3]);
  assert.deepEqual(ev(r.events, 'roll').map((e) => e.total), [2, 3, 4]);
  assert.ok(ev(r.events, 'roll').every((e) => e.tags[0] === 'force'));
});

test('Огненный снаряд: бросок атаки +8, урон отдельной командой; крит удваивает кости', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'fire-bolt' }], [20]);
  const hit = ev(r.events, 'roll')[0];
  assert.equal(hit.kind, 'attack');
  assert.equal(hit.total, 28);
  assert.equal(hit.crit, true);
  const d = run(r.hero, [{ t: 'attack', with: 'fire-bolt', mode: 'crit' }], [10, 10, 10, 10]);
  assert.equal(ev(d.events, 'roll')[0].total, 44); // 2к10 крит → 4к10 = 40, + Хар 4
});

test('Щит реакцией: КД +5 до начала своего хода, вторая реакция — нельзя', () => {
  const r = run(H().B, [{ t: 'fight.start' }, { t: 'cast', spell: 'shield' }]);
  assert.equal(r.sheet.ac, 20);
  assert.equal(r.hero.state.turn.used.reaction, 1);
  assert.deepEqual(ev(r.events, 'cost'), [{ t: 'cost', what: 'reaction' }]);
  assert.equal(refused(r.hero, { t: 'cast', spell: 'shield' }).code, 'no-reaction');
  const next = run(r.hero, [{ t: 'turn.start' }]);
  assert.equal(next.sheet.ac, 15);
  assert.deepEqual(ev(next.events, 'act.off'), [{ t: 'act.off', id: 'shield' }]);
});

test('бонусное заклинание: в этот ход — только заговор действием', () => {
  const r = run(H().B, [{ t: 'turn.start' }, { t: 'cast', spell: 'misty-step' }]);
  assert.equal(refused(r.hero, { t: 'cast', spell: 'fireball' }).code, 'bonus-spell');
  assert.equal(refused(r.hero, { t: 'cast', spell: 'shield' }).code, 'bonus-spell');
  const ok = run(r.hero, [{ t: 'cast', spell: 'fire-bolt' }], [7]);
  assert.equal(ev(ok.events, 'roll')[0].total, 15);
  assert.equal(refused(ok.hero, { t: 'cast', spell: 'fire-bolt' }).code, 'no-action');
  const other = run(H().B, [{ t: 'turn.start' }, { t: 'cast', spell: 'fireball' }], [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.equal(refused(other.hero, { t: 'cast', spell: 'misty-step' }).code, 'bonus-spell');
});

test('в чужой ход действие нельзя, подсказка — дождаться своего хода', () => {
  const r = run(H().B, [{ t: 'fight.start' }]);
  const no = refused(r.hero, { t: 'cast', spell: 'fireball' });
  assert.equal(no.code, 'not-my-turn');
  assert.equal(no.go, 'turn.start');
});

test('новое заклинание с концентрацией прерывает прежнее', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'greater-invisibility', opts: { self: true } }]);
  assert.deepEqual(r.hero.state.conc, { id: 'greater-invisibility', slot: 4 });
  assert.deepEqual(r.events.map((e) => e.t), ['slot.spend', 'cast', 'conc.break', 'act.off', 'conc.start', 'act.on']);
  assert.ok(r.sheet.cond.includes('invisible'));
});

test('Ускорение на себя: КД 17, скорость 60; через 10 раундов кончается', () => {
  const steps = [{ t: 'turn.start' }, { t: 'cast', spell: 'haste', opts: { self: true } }];
  for (let i = 0; i < 9; i++) steps.push({ t: 'turn.end' }, { t: 'turn.start' });
  const r = run(H().B, steps);
  assert.equal(r.sheet.ac, 17);
  assert.equal(r.sheet.speed.walk, 60);
  assert.equal(r.hero.state.act[0].left, '1 round');
  const end = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(end.hero.state.conc, null);
  // PHB: когда заклинание кончилось, цель до конца своего следующего хода не перемещается и не действует
  assert.deepEqual(end.hero.state.act.map((x) => x.gift), ['haste-tail']);
  assert.equal(end.sheet.speed.walk, 0);
  assert.equal(end.sheet.ac, 15);
  assert.equal(end.hero.state.turn.round, 11);
  assert.deepEqual(run(end.hero, [{ t: 'turn.end' }]).hero.state.act, []);
});

test('компонент с ценой: нужен в сумке, золото не списывается; расходуемый — пропадает', () => {
  const B = H().B;
  const no = refused(B, { t: 'cast', spell: 'summon-draconic-spirit', opts: { pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } });
  assert.equal(no.need.field, 'comp');
  const withGem = run(B, [{ t: 'item.add', name: 'Самоцвет за 500 зм' }]);
  const uid = withGem.out.uid;
  const r = run(withGem.hero, [{ t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: uid, pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } }]);
  assert.deepEqual(r.hero.bag.money, { gp: 340, sp: 12 });
  assert.ok(r.hero.bag.items.some((x) => x.uid === uid));
  // тот же компонент, если бы заклинание его расходовало
  const eat = paperRules();
  eat.spells.find((s) => s.id === 'summon-draconic-spirit').mat.eat = true;
  const er = makeRules(eat);
  const r2 = run(withGem.hero, [{ t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: uid, pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } }], [], er);
  assert.ok(!r2.hero.bag.items.some((x) => x.uid === uid));
  assert.deepEqual(ev(r2.events, 'item.spend'), [{ t: 'item.spend', uid, n: 1 }]);
  // посторонняя вещь — отдельным списком, а не среди подходящего; мастер разрешил без компонента — ничего не пропало
  const ask = refused(withGem.hero, { t: 'cast', spell: 'summon-draconic-spirit', opts: { pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } });
  assert.deepEqual(ask.need.from, ['gm']);
  assert.ok(ask.need.rest.includes(uid));
  const r3 = run(withGem.hero, [{ t: 'cast', spell: 'summon-draconic-spirit', opts: { comp: 'gm', pick: { 'spirit-family': 'gem', 'spirit-share': 'force' } } }], [], er);
  assert.ok(r3.hero.bag.items.some((x) => x.uid === uid));
  assert.deepEqual(ev(r3.events, 'item.spend'), []);
});

test('готовящий заклинатель: неподготовленное — подготовь после отдыха; в облике зверя — верни облик', () => {
  const D = H().D;
  assert.equal(refused(D, { t: 'cast', spell: 'healing-word' }).code, 'form');
  const me = run(D, [{ t: 'fight.end' }, { t: 'form.leave' }]);
  const no = refused(me.hero, { t: 'cast', spell: 'thunderwave' });
  assert.equal(no.code, 'not-prepared');
  assert.equal(no.go, 'rest.long');
  const r = run(me.hero, [{ t: 'cast', spell: 'healing-word', opts: { self: true } }], [3]);
  assert.equal(ev(r.events, 'roll')[0].total, 7); // 1к4 + Мдр 4
  assert.equal(r.hero.state.hp.cur, 38);
});

test('выбор вида урона у заклинания: ядро спрашивает', () => {
  const r = run(H().B, [{ t: 'cast', spell: 'scorching-ray' }], [12, 3, 18]);
  assert.equal(ev(r.events, 'roll').length, 3, 'три луча — три атаки');
  const dmg = run(r.hero, [{ t: 'attack', with: 'scorching-ray', mode: 'dmg', slot: 2 }], [6, 6]);
  assert.equal(ev(dmg.events, 'roll')[0].total, 16); // 2к6 + Хар 4 (огонь)
});

// ——— атаки и ход ———

test('воин 5: две атаки за действие, третья — после Всплеска действий; крит со Свирепыми атаками', () => {
  const C = run(H().C, [{ t: 'cond.off', id: 'prone' }, { t: 'turn.start' }]).hero;
  const r = run(C, [{ t: 'attack', with: 'longsword' }, { t: 'attack', with: 'longsword' }], [15, 10]);
  assert.deepEqual(ev(r.events, 'roll').map((e) => e.total), [22, 17]);
  assert.deepEqual(ev(r.events, 'cost'), [{ t: 'cost', what: 'action' }]);
  assert.equal(refused(r.hero, { t: 'attack', with: 'longsword' }).code, 'no-action');
  const s = run(r.hero, [{ t: 'use', act: 'action-surge' }, { t: 'attack', with: 'longsword' }], [20]);
  assert.equal(ev(s.events, 'roll')[0].crit, true);
  assert.equal(refused(s.hero, { t: 'use', act: 'action-surge' }).code, 'once');
  const d = run(s.hero, [{ t: 'attack', with: 'longsword', mode: 'crit' }], [8, 8, 8]);
  assert.equal(ev(d.events, 'roll')[0].total, 28); // 1к8 крит → 2к8 + 1к8 (Свирепые атаки) + 4
});

test('сбитый с ног: атака с помехой', () => {
  const r = run(H().C, [{ t: 'attack', with: 'longsword' }], [15, 3]);
  const roll = ev(r.events, 'roll')[0];
  assert.equal(roll.adv, -1);
  assert.equal(roll.total, 10);
});

test('Уклонение: атаки по герою с помехой до начала его следующего хода', () => {
  const r = run(H().A, [{ t: 'turn.start' }, { t: 'use', act: 'dodge' }]);
  assert.equal(attackedInfo(r.sheet).adv, -1);
  const next = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.equal(attackedInfo(next.sheet).adv, 0);
});

test('Второе дыхание: использовано — вернётся после короткого отдыха; отдых: кость хитов', () => {
  const C = H().C;
  const no = refused(C, { t: 'use', act: 'second-wind' });
  assert.equal(no.code, 'used');
  assert.equal(no.go, 'rest.short');
  const rest = run(C, [{ t: 'rest.short', hd: 1 }], [7]);
  assert.equal(rest.hero.state.hp.cur, 40); // 30 + 7 + Тел 3
  assert.deepEqual(rest.hero.state.hd, { 10: 2 });
  assert.equal(rest.hero.state.res['second-wind'], undefined);
  assert.equal(rest.hero.state.res['superiority-dice'], undefined, 'кости превосходства — короткий отдых');
  const r = run(rest.hero, [{ t: 'use', act: 'second-wind' }], [6]);
  assert.equal(r.hero.state.hp.cur, 48); // 40 + 1к10 (6) + 5 = 51, но не выше максимума 48
  assert.deepEqual(ev(r.events, 'hp.heal'), [{ t: 'hp.heal', n: 8 }]);
});

test('продолжительный отдых: хиты, ячейки, ресурсы, половина костей хитов, истощение −1', () => {
  const A = run(H().A, [{ t: 'exh.set', n: 2 }]).hero;
  const r = run(A, [{ t: 'rest.long' }]);
  const s = r.hero.state;
  assert.deepEqual(s.hp, { cur: 14, temp: 0 });
  assert.deepEqual(s.slots, {});
  assert.equal(s.res['sorcery-points'], undefined);
  assert.equal(s.res['tides-of-chaos'], undefined);
  assert.equal(s.exh, 1);
  const C = run(run(H().C, [{ t: 'rest.short', hd: 3 }], [1, 1, 1]).hero, [{ t: 'rest.long' }]).hero;
  assert.deepEqual(C.state.hd, { 10: 2 }, '4 потрачено, вернулось 2 (половина от 5)');
  assert.equal(refused(run(H().A, [{ t: 'hp.damage', n: 11 }]).hero, { t: 'rest.long' }).code, 'zero');
  assert.equal(refused(run(H().A, [{ t: 'fight.start' }]).hero, { t: 'rest.short' }).code, 'fight');
});

test('Поток хаоса: преимущество на один бросок и гаснет сразу после', () => {
  const A = run(H().A, [{ t: 'rest.long' }]).hero;
  const r = run(A, [{ t: 'use', act: 'tides-of-chaos' }, { t: 'roll.check', ab: 'cha', skill: 'persuasion' }, { t: 'roll.check', ab: 'cha' }], [4, 17, 9]);
  const rolls = ev(r.events, 'roll');
  assert.equal(rolls[0].adv, 1);
  assert.equal(rolls[0].total, 22); // 17 + 5
  assert.equal(rolls[1].adv, undefined, 'второй бросок обычный');
  assert.deepEqual(r.hero.state.act ?? [], []);
});

// ——— вдохновение и переброс ———

test('вдохновение по правилу мастера: переброс любого кубика, новое берётся', () => {
  const B = H().B;
  B.house.rules.insp_any = true;
  const r = run(B, [{ t: 'roll.save', ab: 'dex', dc: 15 }], [5]);
  const id = r.out.roll;
  assert.equal(ev(r.events, 'roll')[0].ok, false); // 5 + 2
  const re = run(r.hero, [{ t: 'reroll', roll: id, via: 'insp' }], [14]);
  const roll = ev(re.events, 'roll')[0];
  assert.equal(roll.re, true);
  assert.equal(roll.total, 16);
  assert.equal(roll.ok, true);
  assert.equal(re.hero.state.insp, 0);
  assert.equal(refused(re.hero, { t: 'reroll', roll: id, via: 'insp' }).code, 'no-insp');
  // кубик урона тоже
  const f = run(re.hero, [{ t: 'insp.set', n: 1 }, { t: 'cast', spell: 'fireball' }], [1, 2, 3, 4, 5, 6, 1, 2]);
  const fid = f.out.cast.rolls[0];
  const fr = run(f.hero, [{ t: 'reroll', roll: fid, die: 0, via: 'insp' }], [6]);
  assert.equal(ev(fr.events, 'roll')[0].total, 33); // 28 − 1 + 6
});

test('переброс проверки концентрации возвращает «Ускорение»', () => {
  const B = H().B;
  B.house.rules.insp_any = true;
  const r = run(B, [{ t: 'hp.damage', n: 30 }], [3, 4]);
  assert.equal(r.hero.state.conc, null);
  const re = run(r.hero, [{ t: 'reroll', roll: r.out.conc.roll, via: 'insp' }], [12]);
  assert.deepEqual(re.hero.state.conc, { id: 'haste', slot: 3 });
  assert.equal(re.hero.state.act.length, 1);
  assert.deepEqual(ev(re.events, 'conc.check')[0], { t: 'conc.check', dc: 15, ok: true });
});

test('«Аура жизни» держала максимум хитов при истощении: провал концентрации урезает и текущие, переброс возвращает и их (СМ-7)', () => {
  const B = H().B;
  B.house.rules.insp_any = true;
  B.state.conc = { id: 'aura-of-life', slot: 4 };
  B.state.act = B.state.act.map((/** @type {any} */ a) => (a.conc ? { ...a, id: 'aura-of-life', slot: 4, left: '10 min' } : a));
  B.state.exh = 4;
  const r = run(B, [{ t: 'hp.damage', n: 3 }], [1]);
  assert.equal(r.hero.state.conc, null);
  assert.equal(r.hero.state.hp.cur, 36, 'максимум 72 вдвое меньше');
  const re = run(r.hero, [{ t: 'reroll', roll: r.out.conc.roll, via: 'insp' }], [19]);
  assert.equal(re.hero.state.conc?.id, 'aura-of-life');
  assert.equal(re.hero.state.hp.cur, 55, '58 − 3: хиты прежние');
});

test('вдохновение по книге: преимущество до броска; переброс — нельзя', () => {
  const B = H().B;
  const r = run(B, [{ t: 'roll.save', ab: 'wis', insp: true }], [3, 11]);
  assert.equal(ev(r.events, 'roll')[0].adv, 1);
  assert.equal(ev(r.events, 'roll')[0].total, 11);
  assert.equal(r.hero.state.insp, 0);
  const B2 = H().B;
  const s = run(B2, [{ t: 'roll.save', ab: 'wis' }], [3]);
  assert.equal(refused(s.hero, { t: 'reroll', roll: s.out.roll, via: 'insp' }).code, 'book');
});

// ——— умения, облики, вещи ———

test('Свободное заклинательство: ячейка в единицы и единицы в ячейку; созданная ячейка уходит после отдыха', () => {
  const r = run(H().B, [
    { t: 'use', act: 'slot-to-points', opts: { slot: 1 } }, // единиц потрачено 4 → 3
    { t: 'use', act: 'points-to-slot', opts: { slot: 2 } }, // 3 единицы → ячейка 2 круга
  ]);
  assert.equal(r.hero.state.res['sorcery-points'], 6);
  assert.equal(r.hero.state.slots.used[1], 3);
  assert.equal(r.hero.state.slots.extra[2], 1);
  assert.equal(r.sheet.slots[1].left, 4);
  const no = refused(H().A, { t: 'use', act: 'points-to-slot' });
  assert.equal(no.code, 'need');
  const rest = run(r.hero, [{ t: 'rest.long' }], [3]); // палочка: 1к6 + 1 заряда на рассвете
  assert.deepEqual(rest.hero.state.slots, {});
  assert.equal(rest.hero.bag.items.find((x) => x.uid === 'b12').ch, undefined, '2 потрачено, вернулось 4');
});

test('палочка волшебных стрел в руке: заряды на круг ячейки', () => {
  const B = H().B;
  assert.equal(refused(B, { t: 'use', act: 'wand-magic-missile', opts: { n: 2 } }).code, 'none');
  const r = run(B, [{ t: 'item.wear', uid: 'b12', slot: 'off' }, { t: 'use', act: 'wand-magic-missile', opts: { n: 2 } }], [1, 1, 1, 1]);
  assert.equal(r.hero.bag.items.find((x) => x.uid === 'b12').ch, 4);
  assert.equal(r.hero.bag.items.find((x) => x.uid === 'b2').eq, undefined, 'кристалл убран из руки');
  assert.equal(ev(r.events, 'roll').length, 4, '2 круг — четыре дротика');
  assert.deepEqual(r.hero.state.slots.used, { 1: 2, 3: 1 }, 'ячейки героя не тратятся');
});

test('Дикий облик: выбрать зверя, ПО не выше 1, ресурс тратится', () => {
  const me = run(H().D, [{ t: 'fight.end' }, { t: 'form.leave' }]).hero;
  const no = refused(me, { t: 'use', act: 'wild-shape-bonus' });
  assert.equal(no.need.field, 'creature');
  assert.ok(no.need.from.includes('wolf'));
  const r = run(me, [{ t: 'form.enter', creature: 'dire-wolf', via: 'wild-shape-bonus' }]);
  assert.equal(r.hero.state.form.id, 'dire-wolf');
  assert.equal(r.hero.state.form.left, '2 h');
  assert.equal(r.hero.state.res['wild-shape'], 2);
  const again = refused(run(r.hero, [{ t: 'form.leave' }]).hero, { t: 'form.enter', creature: 'wolf', via: 'wild-shape-bonus' });
  assert.equal(again.code, 'no-res');
  assert.equal(again.go, 'rest.short', 'Дикий облик возвращается после короткого отдыха');
});

test('вещи: надеть, снять, настройка не больше трёх; деньги не уходят в минус', () => {
  const r = run(H().C, [{ t: 'item.off', uid: 'c3' }]);
  assert.equal(r.sheet.ac, 17);
  assert.equal(refused(run(H().C, [{ t: 'fight.start' }]).hero, { t: 'item.off', uid: 'c1' }).code, 'fight');
  const m = run(H().C, [{ t: 'money.add', gp: -4, sp: 3 }]);
  assert.deepEqual(m.hero.bag.money, { gp: 6, sp: 3 });
  assert.equal(refused(H().C, { t: 'money.add', gp: -11 }).code, 'no-money');
});

test('уровень: новый и отмена, хиты на разницу', () => {
  const r = run(H().A, [{ t: 'level.up', entry: { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['mage-armor'], metamagic: ['quickened', 'twinned'] } } }]);
  assert.equal(r.sheet.lvl, 3);
  assert.equal(r.hero.state.hp.cur, 17); // 11 + 6 (4 + Тел 2)
  const back = run(r.hero, [{ t: 'level.down' }]);
  assert.equal(back.hero.state.hp.cur, 11);
  const bad = refused(H().A, { t: 'level.up', entry: { cls: 'sorcerer', hp: 'avg' } });
  assert.equal(bad.code, 'invalid');
});

// ——— отмена ———

test('отмена: шаг назад, журнал бросков остаётся', () => {
  let j = journal(H().B);
  const src = seq([1, 2, 3, 4, 5, 6, 1, 2]);
  const a = play(j, { t: 'cast', spell: 'fireball' }, rules, { src });
  j = a.journal;
  assert.equal(j.hero.state.slots.used[3], 2);
  const u = play(j, { t: 'undo' }, rules);
  assert.deepEqual(u.events, [{ t: 'undo' }]);
  assert.equal(u.journal.hero.state.slots.used[3], 1);
  assert.equal(u.journal.hero.log.length, 1, 'бросок огненного шара в журнале остался');
  assert.equal(play(u.journal, { t: 'undo' }, rules).no.code, 'empty');
  // join: продолжение того же шага не пишет прошлое
  const b = play(j, { t: 'hp.damage', n: 1 }, rules, { src: seq([20, 20]), join: true });
  assert.equal(b.journal.past.length, 1);
});

test('отмена: бросок без последствий шагом не бывает, «↶» сразу возвращает последнее, что изменило лист', () => {
  let j = journal(H().B);
  const hp = play(j, { t: 'hp.damage', n: 9 }, rules, { src: seq([20, 20]) });
  assert.equal(hp.step, true);
  j = hp.journal;
  const rolls = j.hero.log.length; // спасбросок концентрации от урона
  for (const [ab, skill] of [['cha', 'persuasion'], ['dex', 'stealth'], ['wis', 'perception']]) {
    const r = play(j, { t: 'roll.check', ab, skill }, rules, { src: seq([7]) });
    assert.equal(r.step, false, skill);
    j = r.journal;
  }
  assert.equal(j.past.length, 1);
  assert.equal(j.hero.log.length, rolls + 3, 'сами броски в журнале есть');
  const u = play(j, { t: 'undo' }, rules).journal;
  assert.deepEqual(u.hero.state.hp, H().B.state.hp, 'хиты вернулись с первого нажатия');
  assert.equal(u.hero.log.length, rolls + 3);
  // запись со старыми пустыми шагами: одно нажатие проходит их все
  const { log, ...now } = j.hero;
  const old = { ...j, past: [...j.past, now, now, now] };
  const v = play(old, { t: 'undo' }, rules).journal;
  assert.deepEqual([v.past.length, v.hero.state.hp], [0, H().B.state.hp]);
});

test('плохая команда и неизвестное — отказ без изменений', () => {
  assert.equal(refused(H().A, { t: 'hp.damage' }).code, 'bad');
  assert.equal(refused(H().A, { t: 'cast', spell: 'wish' }).code, 'unknown');
  assert.equal(refused(H().A, { t: 'undo' }).code, 'journal');
});
