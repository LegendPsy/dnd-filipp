// Заклинание знает свой конец (тестировщики 2026-12-27: ПМ-1, ПМ-2, ПМ-12, ПВ-4, ЛМ-12). Две связи:
// 1) своё накладывание на себя берёт эффект цели (поле on) целиком, вместе с концом, как пришедшее от другого;
// 2) чьё это дело: eff.end — того, на ком заклинание, eff.endBy — заклинателя (промах, другое действие, 0 хитов).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { mayBeSelf } from '../../engine/core/actions.js';
import { rollActs } from '../../engine/core/gather.js';
import { allSpellsSorcerer } from './meta-helpers.js';
import { hero as anyHero, rules as kitRules } from './final-kit.js';

const { rules, hero } = allSpellsSorcerer();
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }], NEXT = [{ t: 'turn.end' }, { t: 'turn.start' }];
const cast = (/** @type {string} */ spell, /** @type {number} */ slot = 0, /** @type {any} */ opts = undefined) => ({ t: 'cast', spell, ...(slot ? { slot } : {}), ...(opts ? { opts } : {}) });
const said = (/** @type {string} */ id, /** @type {string} */ mode) => ({ t: 'attack', with: id, mode });
const use = (/** @type {string} */ act) => ({ t: 'use', act });

/** Команды подряд, отказ — ошибка. @param {any} h @param {...any} cmds */
function go(h, ...cmds) {
  for (const cmd of cmds) {
    const r = /** @type {any} */ (apply(h, cmd, rules, { src: () => 14 }));
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.spell || cmd.act || cmd.with || ''}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}
const on = (/** @type {any} */ h, /** @type {string} */ id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
const held = (/** @type {any} */ h, /** @type {string} */ id) => { assert.equal(on(h, id), h.state.conc?.id === id, `${id}: эффект и концентрация вместе`); return on(h, id); };

test('Ведьмин снаряд: «Мимо» отпускает его, а промах, ставший попаданием, возвращает', () => {
  const miss = go(hero, ...FIGHT, cast('witch-bolt', 3), said('witch-bolt', 'miss'));
  assert.ok(!held(miss, 'witch-bolt'));
  const hit = go(miss, said('witch-bolt', 'dmg'));
  assert.ok(held(hit, 'witch-bolt'));
  assert.equal(hit.state.conc.slot, 3);
  assert.equal(hit.state.slip, undefined);
  // вернуть нечего, если уже держат другое; ход кончился — поздно
  assert.equal(go(miss, ...NEXT).state.slip, undefined);
  assert.equal(go(hero, cast('witch-bolt', 1), said('witch-bolt', 'miss'), cast('bless', 1, { self: true })).state.conc.id, 'bless');
});

test('«Мимо» отпускает всё, чему нужно попадание; повторяемые атаки держатся', () => {
  for (const id of ['ray-of-enfeeblement', 'contagion']) assert.ok(!on(go(hero, ...FIGHT, cast(id, rules.spells.get(id).lvl), said(id, 'miss')), id), id);
  assert.ok(held(go(hero, ...FIGHT, cast('vampiric-touch', 3), said('vampiric-touch', 'miss')), 'vampiric-touch'));
  // промах другим заклинанием или оружием чужое не трогает
  assert.ok(held(go(hero, ...FIGHT, cast('witch-bolt', 1), ...NEXT.slice(0, 1), said('fire-bolt', 'miss')), 'witch-bolt'));
});

test('У каждого заклинания с атакой и сроком сказано, что с ним после промаха', () => {
  // атаку повторяют, бьёт призванное, промах решён своей кнопкой или срок только у цели
  const fine = new Set(['vampiric-touch', 'blade-of-disaster', 'produce-flame', 'jims-magic-missile', 'spiritual-weapon', 'mordenkainens-sword', 'melfs-acid-arrow', 'guiding-bolt', 'chill-touch']);
  for (const s of rules.spells.values()) {
    if (!s.atk || (s.dur === 'inst' && !s.eff?.dur) || fine.has(s.id)) continue;
    if (s.eff?.dur === 'inst') continue;
    assert.ok([].concat(s.eff?.endBy ?? []).includes(/** @type {never} */ ('miss')), `«${s.n}» (${s.id}): после «Мимо» оно держится? Впишите eff.endBy: 'miss' или добавьте в список повторяемых`);
  }
});

test('Действие на другое: Ведьмин снаряд и Обессиливание кончаются, свой повтор их держит', () => {
  for (const [id, lvl, more] of /** @type {[string, number, string][]} */ ([['witch-bolt', 1, 'witch-bolt-more'], ['enervation', 5, 'enervation-more']])) {
    const h = go(hero, ...FIGHT, cast(id, lvl), ...NEXT);
    assert.ok(!held(go(h, cast('fire-bolt')), id), `${id}: другое заклинание`);
    assert.ok(!held(go(h, use('dash')), id), `${id}: Рывок`);
    assert.ok(held(go(h, use(more), ...NEXT, use(more)), id), `${id}: свой повтор`);
    assert.ok(held(go(h, { ...cast('healing-word', 1), opts: { self: true } }), id), `${id}: бонусное действие не мешает`);
    assert.ok(held(go(h, cast(id, lvl)), id), `${id}: наложено заново`);
  }
  assert.ok(!held(go(hero, cast('witch-bolt', 1), cast('fire-bolt')), 'witch-bolt'), 'вне боя правило то же');
});

test('Корона безумия: ход без «Удержать власть» её кончает, ход накладывания нет', () => {
  const h = go(hero, ...FIGHT, cast('crown-of-madness', 2), { t: 'turn.end' });
  assert.ok(held(h, 'crown-of-madness'));
  assert.ok(!held(go(h, { t: 'turn.start' }, { t: 'turn.end' }), 'crown-of-madness'));
  assert.ok(held(go(h, { t: 'turn.start' }, use('crown-of-madness-hold'), { t: 'turn.end' }), 'crown-of-madness'));
});

test('Охраняющая связь: кончается, когда упал заклинатель, а не тот, кого она бережёт', () => {
  const down = { t: 'hp.damage', n: hero.state.hp.cur };
  assert.ok(!on(go(hero, cast('warding-bond', 2, { self: false, comp: 'gm' }), down), 'warding-bond'));
  const other = go(hero, { t: 'eff.add', spell: 'warding-bond' });
  const id = other.state.act.at(-1).id;
  assert.ok(on(go(other, { ...down, n: down.n * 2 }), id));
});

test('Защита от смерти на себе: спрашивает, на кого, оставляет 1 хит и уходит', () => {
  const ask = /** @type {any} */ (apply(hero, cast('death-ward', 4), rules, { src: () => 9 }));
  assert.equal(ask.no?.need?.field, 'self');
  const kill = { t: 'hp.damage', n: hero.state.hp.cur + 5 };
  const h = go(hero, cast('death-ward', 4, { self: true }), kill);
  assert.equal(h.state.hp.cur, 1);
  assert.ok(!on(h, 'death-ward'));
  assert.equal(go(h, { t: 'hp.damage', n: 9 }).state.hp.cur, 0, 'второй раз не спасает');
  assert.equal(go(hero, cast('death-ward', 4, { self: false }), kill).state.hp.cur, 0, 'на другом героя не спасает');
});

test('Убежище на себе кончается от атаки, вредного заклинания и урона, но не от безобидного', () => {
  const h = go(hero, ...FIGHT, cast('sanctuary', 1, { self: true }));
  assert.ok(!on(go(h, cast('fire-bolt')), 'sanctuary'));
  assert.ok(!on(go(h, cast('sacred-flame')), 'sanctuary'));
  assert.ok(on(go(h, cast('mage-hand')), 'sanctuary'));
  assert.ok(on(go(hero, ...FIGHT, cast('sanctuary', 1, { self: false }), cast('fire-bolt')), 'sanctuary'), 'на союзнике атака героя его не снимает');
});

test('Чужое тело, чужие дела: Невидимость на союзнике не падает от атаки заклинателя', () => {
  assert.ok(held(go(hero, ...FIGHT, cast('invisibility', 2, { self: false }), ...NEXT, cast('fire-bolt')), 'invisibility'));
  assert.ok(!held(go(hero, ...FIGHT, cast('invisibility', 2, { self: true }), ...NEXT, cast('fire-bolt')), 'invisibility'));
});

test('Заклинание с эффектом цели (on), которое можно на себя, спрашивает, на кого', () => {
  for (const s of rules.spells.values()) {
    if (s.eff || !(s.on?.eff || s.on?.keep) || !s.tgt || s.save || s.atk || s.tgt.self === false || s.on.eff?.pick) continue;
    assert.ok(mayBeSelf(s, true), s.id);
  }
});

test('Искусная острота: преимущество себе лист помнит и тратит на первом броске', () => {
  const h = go(hero, ...FIGHT, { t: 'turn.end' });
  const ask = /** @type {any} */ (apply(h, cast('silvery-barbs', 1), rules, { src: () => 9 }));
  assert.equal(ask.no?.n, 'Кому преимущество?');
  const mine = go(h, cast('silvery-barbs', 1, { self: true }), { t: 'turn.start' }, cast('fire-bolt'));
  assert.equal(mine.log.at(-1).adv, 1);
  assert.ok(!on(mine, 'silvery-barbs'));
  assert.ok(!on(go(h, cast('silvery-barbs', 1, { self: false })), 'silvery-barbs'));
});

test('Реакция на чужое событие перед своим броском не предлагается (Искусная острота)', () => {
  const h = go(hero, ...FIGHT);
  const ids = rollActs(rules, derive(h, rules), h).map((x) => x.spell);
  assert.ok(/** @type {any[]} */ (/** @type {any} */ (derive(h, rules)).spells).some((x) => x.id === 'silvery-barbs'), 'у героя она есть');
  assert.ok(!ids.includes('silvery-barbs'));
});

test('Духовные стражи замедляют врагов, а не самого жреца', () => {
  assert.equal(/** @type {any} */ (derive(go(hero, cast('spirit-guardians', 3, { type: 'rad' })), rules)).speed.walk, /** @type {any} */ (derive(hero, rules)).speed.walk);
});

test('Урон после «Попал» идёт тем кругом, каким наложено: ячейка договора экрану круг не называет', () => {
  const boot = go(hero, cast('witch-bolt', 4));
  assert.equal(go(boot, said('witch-bolt', 'dmg')).log.at(-1).dice.length, 4, 'круг помнит сам бросок');
  assert.equal(go(boot, { ...said('witch-bolt', 'dmg'), slot: 2 }).log.at(-1).dice.length, 2, 'названный круг важнее');
  // колдун 5 уровня: ячейка договора III круга, в команде экрана круга нет
  const lock = anyHero('warlock', 5, 'fiend', { picks: { 'warlock-spells': ['witch-bolt'] } });
  const row = /** @type {any} */ (derive(lock, kitRules)).spells.find((/** @type {any} */ x) => x.id === 'witch-bolt');
  assert.ok(row, 'колдун знает Ведьмин снаряд');
  let h = lock;
  for (const cmd of [{ t: 'cast', spell: 'witch-bolt' }, said('witch-bolt', 'dmg')]) h = /** @type {any} */ (apply(h, cmd, kitRules, { src: () => 9 })).hero;
  assert.equal(h.log.at(-1).dice.length, 3);
});
