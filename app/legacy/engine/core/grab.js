// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/grab.js
export const grabDc = (sh) => 8 + sh.mod.str + sh.pb;
export const grabKind = (id) => (/shove/.test(id) ? 'shove' : 'grapple');
const failWords = (id, how) => (grabKind(id) === 'grapple' ? (/pin/.test(id) ? 'прижата' : 'схвачена')
    : how === 'prone' ? 'сбита с ног' : how === 'push' ? 'отлетает от вас' : 'сбита с ног или отлетает от вас, как вы выбрали');
export const grabSave = (sh, id, how) => ({ ab: ['str', 'dex'], dc: grabDc(sh), fail: failWords(id, how) });
