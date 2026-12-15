// Одно заклинание «раз до отдыха» от двух источников — два разных запаса (Алексей 2026-12-15: «чтобы приложение
// ни в коем случае не запуталось и не посчитало, где ты потратил одно, а улетело два»).
// Пример: Щит без ячейки от Лунного чародейства (Полнолуние) и Щит от расы (как «Щит стража» или гитцераи) —
// по книге это два отдельных раза, у каждого свой счёт до продолжительного отдыха.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
// тифлинг этого героя получает ещё и расовый Щит раз до долгого отдыха (как у гитцераи)
const tief = bundle.races.find((/** @type {any} */ r) => r.id === 'tiefling');
tief.feats = [...tief.feats, { id: 'test-race-shield', n: 'Щит от расы', spells: [{ id: 'shield', how: 'innate', ab: 'cha', use: { n: 1, on: 'long' } }] }];
const rules = makeRules(bundle);

/** @param {any} hero @param {any} cmd */
const ok = (hero, cmd) => {
  const r = apply(hero, cmd, rules, { src: () => 0 });
  assert.equal(r.no, undefined, `${cmd.t}: отказ «${r.no?.n}»`);
  return r.hero;
};

const base = (() => {
  const h = structuredClone(walk('lunar-sorcery', bundle, () => {}));
  h.build.lv = h.build.lv.slice(0, 1);
  return ok(h, { t: 'mode.set', mode: 'lunar-phase', opt: 'full' });
})();

test('Щит от расы и Щит от Лунного чародейства — два запаса, у каждого свой счёт', () => {
  const sh = derive(base, rules);
  const free = sh.spells.filter((/** @type {any} */ s) => s.id === 'shield' && s.how === 'innate' && s.res);
  assert.equal(free.length, 2, 'два источника — две записи заклинания');
  const [a, b] = free.map((/** @type {any} */ s) => s.res);
  assert.notEqual(a, b, 'у источников разные запасы');
  assert.equal(sh.res[a].left, 1);
  assert.equal(sh.res[b].left, 1);

  // тратим второй источник — первый остаётся
  const h1 = ok(base, { t: 'cast', spell: 'shield', via: 'res', res: b });
  const s1 = derive(h1, rules);
  assert.equal(s1.res[a].left, 1, 'первый раз не тронут');
  assert.equal(s1.res[b].left, 0, 'потрачен только выбранный');

  // без выбора — тратится тот, где ещё есть раз
  const h2 = ok(h1, { t: 'cast', spell: 'shield', via: 'res' });
  const s2 = derive(h2, rules);
  assert.equal(s2.res[a].left, 0);
  assert.equal(s2.res[b].left, 0);
  const no = apply(h2, { t: 'cast', spell: 'shield', via: 'res' }, rules, { src: () => 0 }).no;
  assert.ok(no, 'оба раза потрачены — третий нельзя');
});

test('Один источник — простое имя запаса, как раньше (старые сохранения не ломаются)', () => {
  const sh = derive(base, rules);
  assert.ok(sh.res.shield, 'первый источник держит имя «shield»');
  assert.ok(Object.keys(sh.res).some((k) => k.startsWith('shield@')), 'второй — «shield@источник»');
  assert.ok(sh.res['hellish-rebuke'] === undefined || !Object.keys(sh.res).some((k) => k.startsWith('hellish-rebuke@')));
});
