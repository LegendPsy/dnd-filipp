// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/parts.js
import { SKILLS } from '../../../engine/format/dict.js';
import { tools } from '../../2014/items/tools.js';
export const PROF_WAYS = [
    ...Object.entries(SKILLS).map(([s, k]) => ({ id: s, n: (k).n, mods: [{ k: `skill.prof.${s}` }] })),
    ...tools.map((t) => ({ id: t.id, n: t.n, mods: [{ k: `prof.tool.${t.id}` }] })),
];
export const otherSave = (id) => ({
    id, n: 'Другой спасбросок вместо Мудрости', have: 'save.wis',
    from: { opts: [
            { id: `${id}-int`, n: 'Интеллект', mods: [{ k: 'save.prof.int' }] },
            { id: `${id}-cha`, n: 'Харизма', mods: [{ k: 'save.prof.cha' }] },
        ] },
});
