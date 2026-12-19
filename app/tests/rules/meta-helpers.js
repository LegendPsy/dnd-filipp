// Чародей для проверок «что к чему применимо»: 20 уровень, знает ВСЕ заклинания набора и все варианты метамагии.
// Так проверка проходит по каждому заклинанию, а не по тем, что случайно оказались у стендового героя.
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { walk } from './helpers.js';

/** @returns {{bundle: any, rules: any, hero: any}} */
export function allSpellsSorcerer() {
  const bundle = rules2014();
  const sorc = bundle.classes.find((/** @type {any} */ c) => c.id === 'sorcerer');
  const f = sorc.feats.find((/** @type {any} */ x) => x.id === 'metamagic');
  f.choose[0].count = { 3: 10 };
  f.spells = bundle.spells.map((/** @type {any} */ s) => ({ id: s.id, how: 'known' }));
  const rules = makeRules(bundle);
  /** @type {any} */
  let hero;
  walk('wild-magic', bundle, (/** @type {number} */ l, /** @type {any} */ h) => { if (l === 20) hero = structuredClone(h); });
  return { bundle, rules, hero };
}

/**
 * Пробное накладывание: на вопросы ядра («каким кругом?», «какой вид урона?») отвечает первым вариантом.
 * @param {any} rules @param {any} hero @param {any} cmd
 * @returns {{ok?: true, no?: string, n?: string}} ok — наложено; no — код отказа
 */
export function tryCast(rules, hero, cmd) {
  /** @type {any} */
  const c = { ...cmd, opts: { ...(cmd.opts || {}) } };
  for (let i = 0; i < 8; i++) {
    const r = apply(hero, c, rules, { src: () => 9 });
    if (!r.no) return { ok: true };
    const need = r.no.need;
    if (r.no.code !== 'need' || !need) return { no: r.no.code, n: r.no.n };
    if (!need.from?.length) return { no: `need:${need.field}`, n: r.no.n };
    if (need.field === 'slot') c.slot = need.from[0]; else c.opts[need.field] = need.from[0];
  }
  return { no: 'loop' };
}
