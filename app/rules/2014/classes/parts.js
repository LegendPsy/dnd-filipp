// Общее для подклассов разных классов.
import { SKILLS } from '../../../engine/format/dict.js';
import { tools } from '../../2014/items/tools.js';

/** Владение одним навыком или инструментом на время: варианты eff.pick (Знание веков, Шёпот мёртвых). Известное герою ядро не предлагает. */
export const PROF_WAYS = [
  ...Object.entries(SKILLS).map(([s, k]) => ({ id: s, n: /** @type {any} */ (k).n, mods: [{ k: `skill.prof.${s}` }] })),
  ...tools.map((/** @type {any} */ t) => ({ id: t.id, n: t.n, mods: [{ k: `prof.tool.${t.id}` }] })),
];

/** Спасбросками Мудрости уже владеете: Интеллект или Харизма на выбор (Элегантный придворный, Железный разум). @param {string} id */
export const otherSave = (id) => ({
  id, n: 'Другой спасбросок вместо Мудрости', have: 'save.wis',
  from: { opts: [
    { id: `${id}-int`, n: 'Интеллект', mods: [{ k: 'save.prof.int' }] },
    { id: `${id}-cha`, n: 'Харизма', mods: [{ k: 'save.prof.cha' }] },
  ] },
});
