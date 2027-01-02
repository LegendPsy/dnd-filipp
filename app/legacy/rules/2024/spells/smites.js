// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/spells/smites.js
export const MELEE = 'atk:melee|throw & atk:weapon';
export const WEAPON = 'atk:weapon & !atk:unarmed';
export const RANGED = 'atk:ranged & !atk:throw & atk:weapon';
export const smite = (id, n, fit, { hit, acts = [], dur, ...eff }) => ({
    when: 'my-hit', if: fit, dur: dur || 'inst',
    eff: {
        dur: dur || 'turn-end', ...eff,
        acts: [...hit.map((h) => { var _a; return ({ id: `${id}-hit${h.way && h.way !== ((_a = eff.pick) === null || _a === void 0 ? void 0 : _a[0].id) ? '-' + h.way : ''}`, n, cost: 'auto', when: 'my-hit', next: true, if: fit, ...h }); }), ...acts],
    },
});
