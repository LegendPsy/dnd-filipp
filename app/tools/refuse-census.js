// Перепись отказов ядра (2026-12-19): `node tools/refuse-census.js [out.json]`.
// Нажимает каждое умение и заклинание каждого подкласса на 1, 6, 11, 20 уровне в состояниях «покой», «мой ход»,
// «чужой ход», «0 хитов», «второй раз подряд» и собирает отказы: код, слова, куда ведёт кнопка (go).
import { writeFileSync } from 'node:fs';
import { makeRules } from '../engine/format/check.js';
import { derive } from '../engine/core/derive.js';
import { apply } from '../engine/core/apply.js';
import { rules2014 } from '../rules/2014/index.js';
import { walk } from '../tests/rules/helpers.js';

const bundle = rules2014();
const rules = makeRules(bundle);
/** @type {Map<string, any>} */
const seen = new Map();
const shape = (/** @type {string} */ n) => n.replace(/«[^»]*»/g, '«…»').replace(/\d+/g, '#');
/** @param {any} h @param {any} cmd @param {string} tag @param {string} state */
function tryIt(h, cmd, tag, state) {
  let r;
  try { r = apply(h, cmd, rules, { src: () => 9 }); } catch { return null; }
  if (r.no && !r.no.need && r.no.code !== 'need') {
    const k = `${r.no.code}|${shape(r.no.n)}|${r.no.go || ''}`;
    const e = seen.get(k) || { code: r.no.code, n: r.no.n, go: r.no.go, count: 0, states: new Set(), ex: tag };
    e.count++; e.states.add(state);
    seen.set(k, e);
  }
  return r;
}
/** @param {any} h @param {string} tag @param {string} state @param {boolean} [twice] */
function pressAll(h, tag, state, twice) {
  const sh = derive(h, rules);
  for (const a of sh.acts) {
    const r = tryIt(h, { t: 'use', act: a.id }, `${tag} use ${a.id}`, state);
    if (twice && r && !r.no) tryIt(r.hero, { t: 'use', act: a.id }, `${tag} use ${a.id} x2`, state + '2');
  }
  for (const s of sh.spells) {
    const rec = rules.spells.get(s.id);
    const slot = rec.lvl ? (sh.slots.find((/** @type {any} */ x) => x.lvl >= rec.lvl && x.max > 0)?.lvl ?? (sh.pact?.lvl >= rec.lvl ? sh.pact.lvl : undefined)) : undefined;
    const r = tryIt(h, { t: 'cast', spell: s.id, ...(slot ? { slot } : {}) }, `${tag} cast ${s.id}`, state);
    if (twice && r && !r.no) tryIt(r.hero, { t: 'cast', spell: s.id, ...(slot ? { slot } : {}) }, `${tag} cast ${s.id} x2`, state + '2');
  }
}
const step = (/** @type {any} */ h, /** @type {any} */ cmd) => { try { const r = apply(h, cmd, rules, { src: () => 9 }); return r.no ? h : r.hero; } catch { return h; } };
for (const cls of bundle.classes) {
  for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
    /** @type {Array<[number, any]>} */
    const snaps = [];
    walk(sub.id, bundle, (lvl, hero) => { if ([1, 6, 11, 20].includes(lvl)) snaps.push([lvl, structuredClone(hero)]); }, cls.id);
    for (const [lvl, h0] of snaps) {
      const tag = `${cls.id}/${sub.id}@${lvl}`;
      pressAll(h0, tag, 'idle');
      const mine = step(h0, { t: 'turn.start' });
      pressAll(mine, tag, 'turn', true);
      pressAll(step(mine, { t: 'turn.end' }), tag, 'other');
      pressAll(step(mine, { t: 'hp.damage', n: 999 }), tag, 'zero');
    }
  }
}
const list = [...seen.values()].map((e) => ({ ...e, states: [...e.states].join(',') })).sort((a, b) => (a.go ? 1 : 0) - (b.go ? 1 : 0) || b.count - a.count);
const out = process.argv[2] || '/tmp/refusals.json';
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(`Видов отказов: ${list.length}, без кнопки (go): ${list.filter((e) => !e.go).length}`);
