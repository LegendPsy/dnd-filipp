// «УДВОЕННОЕ ЗАКЛИНАНИЕ» ДАЁТ ВТОРУЮ ЦЕЛЬ (Алексей 2026-12-27: «я кидал цветной шарик удвоенным, но мне не предложило
// приложение выстрел второй, только один как обычно»). Раньше ядро брало единицы чародейства, а цель оставалась одна.
// «Книга игрока» 2014, «Удвоенное заклинание»: «нацелиться тем же заклинанием на второе существо в пределах дальности».
// Атака — свой бросок попадания и свой урон по каждой цели; спасбросок, лечение и усиление — целей на одну больше.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply } from '../../engine/core/apply.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { allSpellsSorcerer } from '../rules/meta-helpers.js';

const { rules, hero } = allSpellsSorcerer();
/** Кубики по порядку; лишний или недостающий бросок — ошибка. @param {any} h @param {any} cmd @param {number[]} [vals] */
function ok(h, cmd, vals = []) {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => { assert.ok(i < vals.length, `лишний бросок ${i + 1}`); return vals[i++] - 1; } });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  assert.equal(i, vals.length, 'брошены все кубики');
  assert.deepEqual(checkHero(r.hero, rules).filter((/** @type {any} */ x) => !JSON.stringify(x).includes('build.')), []); // герой собран без выбора заклинаний нарочно
  return r;
}
const points = (/** @type {any} */ h) => derive(h, rules).res['sorcery-points'].left;
const ORB = { t: 'cast', spell: 'chromatic-orb', slot: 1, meta: ['twinned'], opts: { comp: 'gm' } };

test('Цветной шарик удвоенным: две атаки, у каждой свой урон, единица и ячейка потрачены один раз', () => {
  const was = points(hero);
  let r = ok(hero, { ...ORB, one: true });
  assert.equal(r.out.cast.rays, 2);
  assert.equal(r.out.cast.twin, true);
  assert.equal(points(r.hero), was - 1);
  r = ok(r.hero, { t: 'attack', with: 'chromatic-orb', slot: 1, ray: true }, [15]);
  const a = ok(r.hero, { t: 'attack', with: 'chromatic-orb', slot: 1, mode: 'dmg', type: 'fire', rays: [false] }, [1, 2, 3]);
  assert.equal(a.out.rays[0].by.fire, a.out.sum.total);
  r = ok(a.hero, { t: 'attack', with: 'chromatic-orb', slot: 1, ray: true }, [20]);
  const b = ok(r.hero, { t: 'attack', with: 'chromatic-orb', slot: 1, mode: 'dmg', type: 'fire', rays: [true], from: 1 }, [8, 8, 8, 8, 8, 8]);
  assert.ok(b.out.sum.total >= 48, 'крит только у второй цели');
  assert.equal(points(b.hero), was - 1);
  assert.equal(apply(b.hero, { t: 'attack', with: 'chromatic-orb', ray: true }, rules, { src: () => 0 }).no?.code, 'no-ray', 'третьей цели нет');
});

test('без «Удвоенного заклинания» цель одна, как раньше', () => {
  const r = ok(hero, { ...ORB, meta: undefined, one: true }, [15]);
  assert.equal(r.out.cast.rolls.length, 1);
  assert.equal(r.out.cast.rays, undefined);
  assert.equal(r.out.cast.twin, undefined);
});

test('брошены сразу: две атаки одним накладыванием', () => {
  assert.equal(ok(hero, ORB, [15, 4]).out.cast.rolls.length, 2);
});

test('спасбросок: удвоенное ложится на двух врагов, без метамагии на двух нельзя, на трёх нельзя никак', () => {
  let h = hero;
  for (let i = 0; i < 3; i++) h = ok(h, { t: 'foe.add' }).hero;
  const ids = h.state.foes.map((/** @type {any} */ f) => f.id);
  const cast = (/** @type {number} */ n, /** @type {any} */ meta) => ({ t: 'cast', spell: 'hold-person', slot: 2, meta, opts: { foes: ids.slice(0, n), saves: Object.fromEntries(ids.map((/** @type {string} */ id) => [id, 'fail'])) } });
  assert.equal(apply(h, cast(2, undefined), rules).no?.code, 'too-many');
  assert.equal(apply(h, cast(3, ['twinned']), rules).no?.code, 'too-many');
  const r = ok(h, cast(2, ['twinned']));
  const held = r.hero.state.act.find((/** @type {any} */ a) => a.id === 'hold-person');
  assert.deepEqual(held.opts.foes, ids.slice(0, 2));
});

test('усиление на союзников: «Ускорение» удвоенным — на себя и ещё на одного', () => {
  let h = hero;
  for (const n of ['Арадия', 'Макс']) h = ok(h, { t: 'ally.add', n }).hero;
  const ids = h.state.allies.map((/** @type {any} */ a) => a.id);
  const cast = (/** @type {string[]} */ allies, /** @type {any} */ meta) => ({ t: 'cast', spell: 'haste', slot: 3, meta, opts: { self: true, allies } });
  assert.equal(ok(h, cast([ids[0]], ['twinned'])).hero.state.act.find((/** @type {any} */ a) => a.id === 'haste').opts.allies.length, 1);
  assert.equal(apply(h, cast(ids, ['twinned']), rules).no?.code, 'too-many');
  const ask = apply(hero, { t: 'cast', spell: 'haste', slot: 3, meta: ['twinned'] }, rules).no;
  assert.equal(ask?.need?.words?.true, 'Вы среди целей');
});
