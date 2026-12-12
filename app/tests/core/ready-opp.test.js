// Провоцированная атака и Подготовка (PHB 2014, гл. 9 «Бой»: «Подготовка», «Провоцированные атаки»; сверено с dnd.su).
// Провоцированная атака: реакция, одна рукопашная атака по уходящему врагу (не тратит атаки действия Атака).
// Подготовка: действием; срабатывает реакцией до начала следующего хода. Заклинание (время «1 действие»)
// накладывается сразу: ячейка тратится, энергия держится концентрацией; концентрация прервана — заклинание пропало.
// Бумажные герои: B — чародей (Боевой заклинатель, оружие ближнего боя в руках), C — воин.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());

/** Команда без отказа; герой записан правильно. @param {any} h @param {any} cmd @param {number} [v] */
function ok(h, cmd, v = 10) {
  const r = apply(h, cmd, rules, { src: () => v - 1 });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
}
/** @param {any} h @param {any} cmd */
const no = (h, cmd) => apply(h, cmd, rules, { src: () => 9 }).no;

/** Бой идёт, ход героя закончен (ждём врагов). @param {any} h */
const waiting = (h) => ok(ok(ok(h, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero, { t: 'turn.end' }).hero;
/** Бой идёт, ход героя. @param {any} h */
const myTurn = (h) => ok(ok(h, { t: 'fight.start' }).hero, { t: 'turn.start' }).hero;

test('провоцированная атака: реакция в чужой ход, только рукопашная, второй раз — нет', () => {
  const h = waiting(paperHeroes().B);
  assert.equal(no(h, { t: 'attack', with: 'fire-bolt', opp: true })?.code, 'opp-spell', 'заклинанием нельзя');
  const r = ok(h, { t: 'attack', with: 'b1', opp: true });
  assert.equal(r.out.opp, true);
  assert.ok(r.out.attack.total > 0);
  assert.equal(r.hero.state.turn.used.reaction, 1);
  assert.equal(no(r.hero, { t: 'attack', with: 'b1', opp: true })?.code, 'no-reaction');
});

test('провоцированная атака в свой ход не трогает атаки действия Атака', () => {
  const h = myTurn(paperHeroes().C);
  const r = ok(h, { t: 'attack', with: 'unarmed', opp: true });
  assert.equal(r.hero.state.turn.used.reaction, 1);
  assert.equal(r.hero.state.turn.used.action, undefined, 'действие цело');
});

test('общие действия «Подготовка» и «Провоцированная атака» кнопкой use не делаются: подсказка, что сделать', () => {
  const h = myTurn(paperHeroes().C);
  assert.match(no(h, { t: 'use', act: 'ready' })?.n || '', /Подготовка/);
  assert.match(no(h, { t: 'use', act: 'opportunity' })?.n || '', /рукопашную/);
});

test('подготовленная атака: действие сейчас, атака реакцией потом; в начале своего хода пропадает', () => {
  const h = myTurn(paperHeroes().C);
  assert.equal(no(h, { t: 'ready', what: 'attack', when: '  ' })?.code, 'when');
  const r = ok(h, { t: 'ready', what: 'attack', when: 'гоблин выйдет из-за угла' });
  assert.equal(r.hero.state.turn.used.action, 1);
  const act = r.hero.state.act.find((/** @type {any} */ a) => a.id === 'ready');
  assert.deepEqual(act.opts, { k: 'attack', when: 'гоблин выйдет из-за угла' });
  const w = ok(r.hero, { t: 'turn.end' }).hero;
  const hit = ok(w, { t: 'attack', with: 'c2', ready: true });
  assert.equal(hit.out.readyHit, true);
  assert.equal(hit.hero.state.turn.used.reaction, 1);
  assert.equal(hit.hero.state.act.find((/** @type {any} */ a) => a.id === 'ready'), undefined, 'подготовка израсходована');
  // не сработало до своего хода — пропало
  const gone = ok(w, { t: 'turn.start' }).hero;
  assert.equal(gone.state.act.find((/** @type {any} */ a) => a.id === 'ready'), undefined);
  assert.equal(no(gone, { t: 'attack', with: 'c2', ready: true })?.code, 'no-ready');
});

test('подготовленное перемещение срабатывает реакцией (ready.go)', () => {
  const h = myTurn(paperHeroes().C);
  const r = ok(h, { t: 'ready', what: 'move', when: 'если огр подойдёт' });
  const w = ok(r.hero, { t: 'turn.end' }).hero;
  const go = ok(w, { t: 'ready.go' });
  assert.equal(go.out.ready.done, true);
  assert.equal(go.hero.state.turn.used.reaction, 1);
  assert.equal(no(go.hero, { t: 'ready.go' })?.code, 'none');
});

test('подготовка только в бою', () => {
  assert.equal(no(paperHeroes().C, { t: 'ready', what: 'attack', when: 'враг войдёт' })?.code, 'fight');
});

test('подготовленное заклинание: ячейка сразу, концентрация; выпуск реакцией без новой ячейки, урон тогда', () => {
  const h = myTurn(paperHeroes().B);
  const before = Number(derive(h, rules).slots.find((/** @type {any} */ s) => s.lvl === 3)?.left);
  assert.equal(no(h, { t: 'cast', spell: 'misty-step', ready: 'когда враг подойдёт' })?.code, 'ready-time', 'бонусным действием — нельзя');
  const r = ok(h, { t: 'cast', spell: 'fireball', slot: 3, ready: 'когда орки войдут в дверь' });
  assert.equal(r.out.cast.ready, true);
  assert.deepEqual(r.out.cast.rolls, [], 'урона ещё нет');
  assert.equal(derive(r.hero, rules).slots.find((/** @type {any} */ s) => s.lvl === 3)?.left, before - 1, 'ячейка потрачена сразу');
  assert.equal(r.hero.state.conc.id, 'ready');
  assert.equal(r.hero.state.turn.used.action, 1);
  const w = ok(r.hero, { t: 'turn.end' }).hero;
  const go = ok(w, { t: 'cast', spell: 'fireball', held: true });
  assert.equal(go.out.cast.held, true);
  assert.equal(go.out.cast.slot, 3);
  assert.ok(go.out.cast.rolls.length > 0, 'урон брошен при выпуске');
  assert.equal(derive(go.hero, rules).slots.find((/** @type {any} */ s) => s.lvl === 3)?.left, before - 1, 'вторая ячейка не тратится');
  assert.equal(go.hero.state.conc, null);
  assert.equal(go.hero.state.turn.used.reaction, 1);
});

test('подготовленное заклинание пропадает, если концентрация прервана, и в начале своего хода', () => {
  const h = myTurn(paperHeroes().B);
  const r = ok(h, { t: 'cast', spell: 'fireball', slot: 3, ready: 'когда орки войдут' });
  const w = ok(r.hero, { t: 'turn.end' }).hero;
  // урон, концентрация не удержана (1 на кубике)
  const hurt = apply(w, { t: 'hp.damage', n: 10, type: 'fire' }, rules, { src: () => 0 });
  assert.equal(hurt.no, undefined);
  assert.equal(hurt.hero.state.act?.find((/** @type {any} */ a) => a.id === 'ready'), undefined);
  assert.equal(no(hurt.hero, { t: 'cast', spell: 'fireball', held: true })?.code, 'no-ready');
  const next = ok(w, { t: 'turn.start' }).hero;
  assert.equal(next.state.conc, null);
  assert.equal(next.state.act?.find((/** @type {any} */ a) => a.id === 'ready'), undefined);
});

test('подготовленное заклинание с концентрацией после выпуска держит свою', () => {
  const h = myTurn(paperHeroes().B);
  const r = ok(h, { t: 'cast', spell: 'haste', slot: 3, ready: 'когда воин побежит', opts: {} });
  const w = ok(r.hero, { t: 'turn.end' }).hero;
  const go = apply(w, { t: 'cast', spell: 'haste', held: true }, rules, { src: () => 9 });
  if (go.no?.need) {
    const g2 = ok(w, { t: 'cast', spell: 'haste', held: true, opts: { [go.no.need.field]: go.no.need.from?.[0] ?? true } });
    assert.equal(g2.hero.state.conc.id, 'haste');
  } else {
    assert.equal(go.no, undefined);
    assert.equal(go.hero.state.conc.id, 'haste');
  }
});
