// Кости «потрачу сам» (тред «Давать игроку самому тратить наложенные кубики», 2026-12-19): по книге (SRD 5.1, PHB)
// Вдохновение барда, Указание, Сопротивление и подобные игрок прибавляет к броску, который выберет сам, — до или после
// к20, пока мастер не объявил итог. Лист их сам не включает: предлагает в лотке («Добавить») и под броском.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent, checkCommand } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { offers } from '../../engine/core/offers.js';
import { play } from '../../engine/core/journal.js';
import { GIFTS } from '../../engine/format/dict.js';
import { boostModel } from '../../engine/ui/tray-boost.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({
  ...real,
  races: join(FIXTURE.races, real.races || []),
  backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
  items: join(real.items || [], FIXTURE.items),
});
const hero = () => structuredClone(FIXTURE.hero);
/** @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  return () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
};
/** @param {any} h @param {any} cmd @param {number[]} [vals] */
const ok = (h, cmd, vals) => {
  assert.deepEqual(checkCommand(cmd), [], cmd.t);
  const r = apply(h, cmd, rules, vals ? { src: seq(vals) } : undefined);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  for (const e of r.events) assert.deepEqual(checkEvent(e), [], e.t);
  assert.deepEqual(checkHero(r.hero, rules), []);
  return r;
};
/** @param {any} h @param {string} id */
const has = (h, id) => (h.state.act || []).some((/** @type {any} */ a) => a.id === id);
/** @param {any} r */
const last = (r) => r.hero.log.at(-1);

// По книге: игрок выбирает бросок сам (и может после броска). Новое такое — добавить сюда и пометить eff.spend / spend.
const BY_CHOICE = {
  gifts: ['bardic-inspiration', 'combat-inspiration', 'cutting-words', 'emboldening-bond', 'flash-of-genius', 'war-gods-blessing'],
  spells: ['guidance', 'resistance'],
  acts: ['potion-of-advantage-use', 'gloves-of-soul-catching-v1'],
};
// А эти по книге срабатывают сами на ближайшем броске — их не трогаем (Тревожные слова: «следующий спасбросок»,
// Серебряные колкости: «следующая атака, проверка или спасбросок», Помощь: «следующая проверка или первая атака»)
const NEXT_ROLL = { gifts: ['unsettling-words', 'help', 'master-of-tactics', 'bolstering-magic', 'elixir-boldness', 'aura-of-protection'] };

test('проверка: всё, что по книге тратят по выбору, помечено «потрачу сам»; «на следующий бросок» — нет', () => {
  for (const id of BY_CHOICE.gifts) assert.equal(/** @type {any} */ (GIFTS)[id]?.spend, true, `дар ${id}`);
  for (const id of BY_CHOICE.spells) assert.equal(rules.spells.get(id)?.eff?.spend, true, `заклинание ${id}`);
  for (const id of BY_CHOICE.acts) assert.equal(rules.acts.get(id)?.a?.eff?.spend, true, `действие ${id}`);
  for (const id of NEXT_ROLL.gifts) assert.notEqual(/** @type {any} */ (GIFTS)[id]?.spend, true, `дар ${id} срабатывает сам`);
  // кость дара с выбором — без «потрачу сам» лист снова начнёт тратить её на первый же бросок
  for (const [id, g] of Object.entries(GIFTS)) {
    const x = /** @type {any} */ (g);
    if (x.spend) assert.ok(x.dice || x.nums || x.mods, `${id}: тратить нечего`);
  }
});

test('каждый дар «потрачу сам» сам в бросок не встаёт, под броском предлагается и после траты делает своё', () => {
  for (const id of BY_CHOICE.gifts) {
    const g = /** @type {any} */ (GIFTS)[id];
    const h = ok(hero(), { t: 'eff.add', gift: id, ...(g.dice ? { die: g.dice.at(-1) } : {}), ...(g.nums ? { num: g.nums[0] } : {}) }).hero;
    const kind = (g.keys || g.mods.map((/** @type {any} */ m) => m.k)).includes('save.all') ? 'save' : (g.keys || g.mods.map((/** @type {any} */ m) => m.k)).includes('check.all') ? 'check' : 'attack';
    const cmd = kind === 'save' ? { t: 'roll.save', ab: 'dex' } : kind === 'check' ? { t: 'roll.check', ab: 'wis' } : { t: 'attack', with: 'dagger' };
    // к20 задан: выпавшая сама 1 у атаки — всегда мимо, прибавку к ней верно не предлагают, и проверка падала раз в 20
    const r = ok(h, cmd, [10]);
    const e = r.hero.log.find((/** @type {any} */ x) => x.nat !== undefined);
    assert.ok(e, `${id}: бросок к20`);
    assert.equal((e.plus || []).length, 0, `${id}: само не прибавилось`);
    assert.ok(has(r.hero, `o-${id}`), `${id}: ждёт`);
    const ev = kind === 'attack' ? { t: 'attack', with: 'dagger', roll: e.id } : { t: kind === 'save' ? 'fail-save' : 'fail-check', roll: e.id };
    const o = offers(r.hero, ev, rules).list.find((/** @type {any} */ x) => x.kind === 'spend' && x.id === `o-${id}`);
    assert.ok(o?.can, `${id}: предложено под броском`);
    const s = ok(r.hero, o.cmd);
    const e2 = s.hero.log.find((/** @type {any} */ x) => x.id === e.id);
    assert.notEqual(e2.total, e.total, `${id}: итог изменился`);
    assert.equal(has(s.hero, `o-${id}`), g.once === false, `${id}: ${g.once === false ? 'повторяемое остаётся' : 'одноразовое уходит'}`);
  }
});

test('Боевое вдохновение: кость к урону оружием, который только что бросили; к заклинанию — нет', () => {
  const h = ok(hero(), { t: 'eff.add', gift: 'combat-inspiration', die: 6 }).hero;
  const d = ok(h, { t: 'attack', with: 'dagger', mode: 'dmg' });
  const ids = d.hero.log.filter((/** @type {any} */ x) => x.kind === 'dmg').map((/** @type {any} */ x) => x.id);
  const before = d.hero.log.find((/** @type {any} */ x) => x.kind === 'dmg').total;
  const o = offers(d.hero, { t: 'my-dmg', rolls: ids, with: 'dagger' }, rules).list.find((/** @type {any} */ x) => x.kind === 'spend');
  assert.ok(o?.can, 'под уроном предложено');
  const s = ok(d.hero, o.cmd, [5]);
  assert.equal(s.hero.log.find((/** @type {any} */ x) => x.id === o.cmd.roll).total, before + 5);
  assert.equal(s.out.after.total - s.out.after.was, 5, 'экран узнаёт «было → стало»');
  assert.ok(!has(s.hero, 'o-combat-inspiration'));
  const f = ok(h, { t: 'cast', spell: 'fire-bolt' });
  const fd = f.hero.log.filter((/** @type {any} */ x) => x.kind === 'dmg').map((/** @type {any} */ x) => x.id);
  assert.ok(!offers(f.hero, { t: 'my-dmg', rolls: fd, spell: 'fire-bolt' }, rules).list.some((/** @type {any} */ x) => x.kind === 'spend'), 'к урону заклинанием — нет');
});

test('Ободряющая связь: к4 по нажатию, после броска снова ждёт (раз в ход — следит игрок)', () => {
  const h = ok(hero(), { t: 'eff.add', gift: 'emboldening-bond', die: 4 }).hero;
  const g = ok(h, { t: 'eff.spend', id: 'o-emboldening-bond' });
  assert.equal(rollInfo(derive(g.hero, rules), { kind: 'save', ab: 'con' }).dice.length, 1, 'встала в бросок');
  const s = ok(g.hero, { t: 'roll.save', ab: 'con' }, [10, 3]);
  assert.equal(last(s).plus[0].v, 3);
  const a = s.hero.state.act.find((/** @type {any} */ x) => x.id === 'o-emboldening-bond');
  assert.ok(a && !a.go, 'осталась и снова ждёт нажатия');
  const s2 = ok(s.hero, { t: 'roll.save', ab: 'con' }, [10]);
  assert.equal(last(s2).plus, undefined, 'следующий бросок без неё');
});

test('Зелье преимущества: выпили — преимущество ждёт, в лотке «Добавить» даёт его этому броску', () => {
  const r = ok(hero(), { t: 'item.add', id: 'potion-of-advantage' });
  const u = ok(r.hero, { t: 'use', act: 'potion-of-advantage-use' });
  assert.ok(has(u.hero, 'potion-of-advantage-use'));
  assert.equal(rollInfo(derive(u.hero, rules), { kind: 'save', ab: 'dex' }).adv, 0, 'само не включилось');
  const base = { hero: u.hero, past: [], fut: [] };
  const m = boostModel(rules, { cmd: { t: 'roll.save', ab: 'dex' }, base, on: [] });
  const it = m?.items.find((x) => x.key === 'spend:potion-of-advantage-use');
  assert.ok(it, 'в лотке предложено');
  assert.equal(it.what, 'преимущество');
  let j = base;
  for (const p of it.pre || []) j = /** @type {any} */ (play(j, p, rules, {})).journal;
  const s = ok(j.hero, { t: 'roll.save', ab: 'dex' }, [4, 15]);
  assert.equal(last(s).adv, 1);
  assert.ok(!has(s.hero, 'potion-of-advantage-use'), 'одно преимущество — и всё');
});

test('лоток: Вдохновение барда до броска — «Добавить», кость бросается вместе с к20', () => {
  const h = ok(hero(), { t: 'eff.add', gift: 'bardic-inspiration', die: 8, by: 'Бард' }).hero;
  const base = { hero: h, past: [], fut: [] };
  const m = boostModel(rules, { cmd: { t: 'roll.check', ab: 'wis', skill: 'perception' }, base, on: [] });
  const it = m?.items.find((x) => x.key === 'spend:o-bardic-inspiration');
  assert.ok(it, 'предложено');
  assert.equal(it.n, 'Вдохновение барда');
  assert.equal(it.what, '+к8');
  assert.ok(it.spend);
  const r = play(base, /** @type {any} */ (it.pre)[0], rules, {});
  assert.equal(/** @type {any} */ (r).no, undefined);
  const s = ok(/** @type {any} */ (r).journal.hero, { t: 'roll.check', ab: 'wis', skill: 'perception' }, [9, 6]);
  assert.equal(last(s).plus[0].v, 6);
  assert.ok(!has(s.hero, 'o-bardic-inspiration'));
  // уже применённое в лотке второй раз не предлагается
  const m2 = boostModel(rules, { cmd: { t: 'roll.check', ab: 'wis', skill: 'perception' }, base, on: [it] });
  assert.ok(!m2?.items.some((x) => x.key === it.key));
});
