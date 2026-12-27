// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/hero-card.js
import * as D from '../../format/dict.js';
import { el } from '../tabs/parts.js';
import { numTile } from '../nums.js';
import { signed } from '../words.js';
export function heroCard({ name, sub, sheet, hp }) {
    var _a, _b;
    const card = el('div', 'mk-card');
    card.append(el('h2', 'mk-card-n', name || 'Без имени'), el('p', 'mk-card-s', sub));
    if (!sheet)
        return card;
    const abs = el('div', 'mk-card-abs');
    for (const a of D.ABILITIES) {
        abs.append(numTile({ n: D.ABILITY_NAMES[(a)], v: String(sheet.scores[a]), mod: signed(sheet.mod[a]), ab: true }, null));
    }
    card.append(abs, el('p', 'mk-card-s', `Хиты ${hp !== null && hp !== void 0 ? hp : sheet.hp.max} · Класс доспеха ${sheet.ac} · Скорость ${(_b = (_a = sheet.speed) === null || _a === void 0 ? void 0 : _a.walk) !== null && _b !== void 0 ? _b : 30} футов`));
    return card;
}
