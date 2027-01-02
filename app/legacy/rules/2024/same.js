// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/same.js
const general = (page) => (r) => ({ ...r, book: 'phb', page, cat: 'general', pre: { lvl: 4, ...r.pre } });
const at = (page) => ({ opt: _opt, ...r }) => ({ ...r, book: 'phb', page });
export const SAME24 = {
    feat: {
        tough: (r) => ({ ...r, page: 202, cat: 'origin' }),
        chef: general(202), crusher: general(203), 'fey-touched': general(204), piercer: general(206), resilient: general(206), 'shadow-touched': general(207),
        'skill-expert': general(207), slasher: general(208), telekinetic: general(208), telepathic: general(208),
    },
    opt: {
        archery: at(209), defense: at(209), dueling: at(209), 'blind-fighting': at(209), interception: at(209), 'two-weapon-fighting': at(210), 'unarmed-fighting': at(210),
        'blessed-warrior': at(110), 'druidic-warrior': at(120),
    },
};
