// Компонент заклинания с ценой (Алексей 2026-12-23: окно предлагало всю сумку): что из сумки подходит, решает ядро.
// И общий сторож: ни один вопрос ядра не вываливает длинный список, для которого у экрана нет своего окошка.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { COMMANDS } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { compFor } from '../../engine/core/comp.js';
import { isLongNum, isLongWords } from '../../engine/ui/asks.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from '../rules/helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);
const book = makeRules(rules2014());
const spell = (/** @type {string} */ id) => /** @type {any} */ (book.spells.get(id));

test('подходит своё, такое же для другого заклинания и вещь с тем же именем; посохи и дешёвое — нет', () => {
  const items = [
    { uid: 'staff', id: 'staff-of-power' }, { uid: 'gem', id: 'diamond' }, { uid: 'own', name: 'Алмаз', comp: 'raise-dead' },
    { uid: 'cheap', name: 'Алмаз', comp: 'chromatic-orb' }, { uid: 'pot', id: 'potion-of-healing' }, { uid: 'worn', name: 'Алмаз', eq: 'neck' },
    { uid: 'big', name: 'Алмаз', comp: 'resurrection' },
  ];
  const r = compFor(spell('raise-dead'), items, book);
  assert.deepEqual(r.fit, ['own', 'big', 'gem']);
  assert.deepEqual(r.rest, ['staff', 'cheap', 'pot']);
});

test('у каждого компонента с ценой есть имя: окошку есть что назвать', () => {
  const no = [...book.spells.values()].filter((/** @type {any} */ s) => s.mat?.gp >= 1 && !s.mat.what).map((s) => s.id);
  assert.deepEqual(no, []);
});

/** @param {any} cmd @param {string} f @param {any} v */
function put(cmd, f, v) {
  const [a, b] = f.split('.');
  if (b) return { ...cmd, opts: { ...(cmd.opts || {}), [a]: { ...(cmd.opts?.[a] || {}), [b]: v } } };
  return /** @type {any} */ (COMMANDS)[cmd.t]?.f?.[f] !== undefined ? { ...cmd, [f]: v } : { ...cmd, opts: { ...(cmd.opts || {}), [f]: v } };
}

test('вопросы всех заклинаний и умений у героев всех подклассов с набитой сумкой: больше двенадцати кнопок подряд нет', () => {
  const items = [...rules.items.values()].filter((_, i) => i % 60 === 0).slice(0, 30).map((x, i) => ({ uid: 'q' + i, id: x.id }));
  const seen = new Set();
  /** @type {string[]} */
  const bad = [];
  let asked = 0;
  for (const sc of bundle.subclasses) {
    /** @type {any} */
    let hero = null;
    walk(sc.id, bundle, (l, h) => { if (l === 20) hero = structuredClone(h); }, sc.cls);
    if (!hero) continue;
    hero.bag = { ...(hero.bag || {}), items: [...(hero.bag?.items || []), ...structuredClone(items)] };
    const s = derive(hero, rules);
    const cmds = /** @type {any[]} */ ([...(s.spells || []).map((/** @type {any} */ x) => ({ t: 'cast', spell: x.id, ...(x.lvl ? { via: 'slot' } : {}) })), ...(s.acts || []).map((/** @type {any} */ a) => ({ t: 'use', act: a.id }))]);
    for (const first of cmds) {
      const k = first.spell || first.act;
      if (seen.has(k)) continue;
      seen.add(k);
      /** @type {any} */
      let cmd = first;
      for (let i = 0; i < 8; i++) {
        const need = apply(hero, cmd, rules, { src: () => 0 }).no?.need;
        if (!need?.from?.length) break;
        asked += 1;
        if (need.from.length > 12 && need.field !== 'creature' && !isLongNum(need) && !isLongWords(need)) bad.push(`${k}: ${need.field} ${need.from.length}`);
        if (need.field === 'comp') assert.ok(need.from.length <= 3 && need.from.includes('gm'), `${k}: в вопросе о компоненте чужие вещи`);
        cmd = put(cmd, need.field, need.from[0]);
      }
    }
  }
  assert.ok(asked > 50, `вопросов ${asked}`);
  assert.deepEqual(bad, []);
});
