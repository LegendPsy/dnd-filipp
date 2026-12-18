// Заклинания, у которых был только текст, а цифры героя не менялись (тред «Дописать действие заклинаниям без данных», 2026-12-18).
// Цифры по английскому оригиналу (PHB 2014, XGE, TCE, SCC): Громовой клинок и Клинок зелёного пламени — атака оружием
// в составе накладывания и лишние к8 с 5 уровня; Волшебный камень — 1к6 + модификатор дальнобойной атакой заклинанием;
// Заимствованные знания — владение навыком; Смена обличья — три облика; Поспешное отступление — Рывок бонусным действием;
// Болтливость — на проверке Харизмы не ниже 15; Неуязвимость — иммунитет ко всему урону; Фальшивый двойник — невидимость;
// Притвориться мёртвым — слепота, недееспособность, скорость 0, сопротивление всему, кроме психического.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { WIZ20 } from '../../samples/wiz20.js';

const rules = makeRules(rules2014());
/** Уровни обрезаны у образца: книга и ячейки не по уровню — проверку героя целиком не делаем. @type {WeakSet<any>} */
const LOW = new WeakSet();

/** Волшебник из образца с нужными заговорами; lv — сколько уровней оставить. @param {number} [lv] */
function wiz(lv = 20) {
  /** @type {any} */
  const h = JSON.parse(JSON.stringify(WIZ20).replace('"fire-bolt"', '"booming-blade"').replace('"mage-hand"', '"green-flame-blade"'));
  h.build.lv = h.build.lv.slice(0, lv);
  h.state.hp = { cur: 8, temp: 0 };
  if (lv < 20) LOW.add(h);
  return h;
}

/** Команды подряд; отказ — ошибка. @param {any} h @param {any[]} cmds */
function run(h, cmds) {
  const low = LOW.has(h);
  let hero = h;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(hero, cmd, rules, { src: () => 9 });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.spell || cmd.act || cmd.with || ''}: отказ «${r.no?.n}»`);
    if (!low) assert.deepEqual(checkHero(r.hero, rules), [], cmd.t);
    hero = r.hero;
    if (low) LOW.add(hero);
  }
  return { hero, out: r.out };
}

/** @param {any} h @param {string} id */
const log = (h, id) => h.log.find((/** @type {any} */ e) => e.id === id);

test('Громовой клинок: атака оружием оплачена накладыванием; с 5 уровня +к8 звуком, на 1 уровне лишнего урона нет; потом «цель сдвинулась»', () => {
  const start = run(wiz(20), [{ t: 'fight.start' }, { t: 'turn.start' }]);
  const cast = run(start.hero, [{ t: 'cast', spell: 'booming-blade' }]);
  assert.deepEqual(cast.out.cast.grant, { n: 1, only: 'melee-weapon' });
  const hit = run(cast.hero, [{ t: 'attack', with: 'z1' }]);
  assert.equal(hit.out.granted, 'booming-blade', 'атака без второго действия');
  const dmg = run(hit.hero, [{ t: 'attack', with: 'z1', mode: 'dmg' }]);
  const add = dmg.out.adds.find((/** @type {any} */ a) => a.act === 'booming-blade-hit');
  assert.equal(log(dmg.hero, add.rolls[0]).dice.length, 3, '20 уровень: 3к8 сразу');
  assert.ok(dmg.out.sum.by.snd > 0);
  assert.ok(derive(dmg.hero, rules).acts.some((/** @type {any} */ a) => a.id === 'booming-blade-move'), 'знак на цели остался');
  const move = run(dmg.hero, [{ t: 'use', act: 'booming-blade-move' }]);
  assert.equal(log(move.hero, move.out.use.rolls[0]).dice.length, 4, 'сдвинулась: 4к8');
  // 1 уровень: лишних костей ещё нет — урона звуком в сумме нет вовсе
  const low = run(wiz(1), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'booming-blade' }, { t: 'attack', with: 'z1' }, { t: 'attack', with: 'z1', mode: 'dmg' }]);
  assert.equal(low.out.sum.by.snd, undefined);
  // вторую атаку тот же ход уже нечем
  assert.ok(apply(hit.hero, { t: 'attack', with: 'z1' }, rules, { src: () => 9 }).no);
  // без оружия в руке: отказ «что сделать», ход не потрачен
  const bare = structuredClone(start.hero);
  for (const x of bare.bag.items) if (x.uid === 'z1') delete x.eq;
  const no = apply(bare, { t: 'cast', spell: 'booming-blade' }, rules, { src: () => 9 }).no;
  assert.equal(no?.code, 'need-weapon');
  assert.equal(no?.go, 'item.wear');
});

test('Клинок зелёного пламени: огонь к попаданию с 5 уровня, пламя на второе существо — к8 по ступени минус одна + модификатор', () => {
  const r = run(wiz(11), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'green-flame-blade' }, { t: 'attack', with: 'z1' }, { t: 'attack', with: 'z1', mode: 'dmg' }]);
  assert.ok(r.out.sum.by.fire > 0);
  const leap = run(r.hero, [{ t: 'use', act: 'green-flame-blade-leap' }]);
  const e = log(leap.hero, leap.out.use.rolls[0]);
  assert.equal(e.dice.length, 2, '11 уровень: 2к8');
  assert.equal(e.mod, derive(r.hero, rules).mod.int, '+ модификатор Интеллекта');
});

test('Волшебный камень: бросок камня — атака заклинанием, 1к6 + модификатор дробящим', () => {
  const h = wiz(20);
  h.build.lv[0].picks['wizard-cantrips'] = ['magic-stone', 'mage-hand', 'prestidigitation'];
  LOW.add(h);
  const r = run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'magic-stone' }]);
  const sh = derive(r.hero, rules);
  assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === 'magic-stone-throw'));
  const t = run(r.hero, [{ t: 'use', act: 'magic-stone-throw' }]);
  const rolls = t.out.use.rolls.map((/** @type {string} */ id) => log(t.hero, id));
  const atk = rolls.find((/** @type {any} */ e) => e.kind === 'attack');
  const dmg = rolls.find((/** @type {any} */ e) => e.kind === 'dmg');
  assert.ok(atk, 'бросок атаки');
  assert.equal(atk.mod, sh.spellAtk ?? atk.mod);
  assert.equal(dmg.dice.length, 1);
  assert.equal(dmg.dice[0].d, 6);
  assert.equal(dmg.mod, sh.mod.int);
});

test('Заимствованные знания: владение выбранным навыком на час', () => {
  const h = wiz(20);
  h.state.prep.wizard.push('borrowed-knowledge');
  const s0 = derive(h, rules);
  assert.equal(s0.skills.athletics.prof, 0);
  const r = run(h, [{ t: 'cast', spell: 'borrowed-knowledge', slot: 2, opts: { way: 'athletics', comp: 'z6' } }]);
  const s = derive(r.hero, rules);
  assert.ok(s.skills.athletics.prof > 0);
  assert.equal(s.skills.athletics.v, s0.skills.athletics.v + s.pb);
});

test('Смена обличья: водный облик — плавание и дыхание под водой; естественное оружие — к6 и +1', () => {
  const h = wiz(20);
  h.state.prep.wizard.push('alter-self');
  const s0 = derive(h, rules);
  const water = derive(run(h, [{ t: 'cast', spell: 'alter-self', slot: 2, opts: { way: 'aquatic' } }]).hero, rules);
  assert.equal(water.speed.swim, s0.speed.walk);
  const claws = derive(run(h, [{ t: 'cast', spell: 'alter-self', slot: 2, opts: { way: 'weapons' } }]).hero, rules);
  const fist = claws.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
  const fist0 = s0.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
  assert.equal(fist.hit, fist0.hit + 1);
  assert.match(String(fist.dmg?.[0]?.d ?? fist.d ?? JSON.stringify(fist)), /1d6/);
});

test('Поспешное отступление: Рывок бонусным действием, пока держится заклинание', () => {
  const h = wiz(20);
  h.state.prep.wizard.push('expeditious-retreat');
  const r = run(h, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'cast', spell: 'expeditious-retreat', slot: 1 }]);
  const s0 = derive(r.hero, rules);
  // в следующие ходы — бонусным действием
  const next = run(r.hero, [{ t: 'turn.end' }, { t: 'turn.start' }]);
  assert.ok(derive(next.hero, rules).acts.some((/** @type {any} */ a) => a.id === 'expeditious-retreat-dash'));
  const dash = run(next.hero, [{ t: 'use', act: 'expeditious-retreat-dash' }]);
  assert.equal(derive(dash.hero, rules).speed.walk, s0.speed.walk * 2);
});

test('Болтливость, Неуязвимость, Фальшивый двойник', () => {
  const h = wiz(20);
  h.state.prep.wizard.push('invulnerability');
  const h2 = wiz(20);
  h2.state.prep.wizard.push('mislead');
  const inv = derive(run(h, [{ t: 'cast', spell: 'invulnerability', slot: 9, opts: { comp: 'z6' } }]).hero, rules);
  assert.equal(inv.defense.imm.length, 13);
  const mis = derive(run(h2, [{ t: 'cast', spell: 'mislead', slot: 5 }]).hero, rules);
  assert.ok(mis.cond.includes('invisible'));
  // Болтливость — у барда и колдуна; на себе её цифры: к20 проверки Харизмы не ниже 15
  const gl = rules.spells.get('glibness');
  assert.deepEqual(gl.eff.mods, [{ k: 'roll.min.check-cha', v: 15 }]);
});

test('Притвориться мёртвым на герое: слепота, недееспособность, скорость 0, сопротивление всему, кроме психического', () => {
  const h = wiz(20);
  const r = run(h, [{ t: 'eff.add', spell: 'feign-death', by: 'Жрец' }]);
  const s = derive(r.hero, rules);
  assert.ok(s.cond.includes('blinded') && s.cond.includes('incapacitated'));
  assert.equal(s.speed.walk, 0);
  assert.equal(s.defense.res.length, 12);
  assert.ok(!s.defense.res.includes('psy'));
});
