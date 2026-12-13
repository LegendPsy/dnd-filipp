// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/res.js
export function resKind(id = '') {
    if (id === 'sorcery-points')
        return 'sorc';
    if (id === 'tides-of-chaos')
        return 'chaos';
    if (id === 'insp')
        return 'insp';
    if (/^hd\d*$/.test(id))
        return 'hd';
    return 'pool';
}
export const resClass = (kind) => `rs rs-${kind}`;
