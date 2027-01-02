// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/strike.js
import { CONDITIONS } from '../../format/dict.js';
import { softBtn } from '../kit.js';
import { el } from './parts.js';
import { AB_SAVE } from './fight.js';
const condN = (id) => (CONDITIONS[(id)] || id).toLowerCase();
export function chargeNote(o, own) {
    if (!o)
        return '';
    const cond = o.cond ? condN(([]).concat(o.cond)[0]) : '';
    const bonus = o.bonus ? (own ? 'Если цель сбита с ног, вы можете сразу ударить её ещё раз бонусным действием.' : 'Цель сбита с ног — он может сразу ударить её ещё раз бонусным действием.') : '';
    return [o.save ? `С разбега: цель делает спасбросок ${AB_SAVE[o.save]}, Сл ${o.dc}${cond ? `. Провал: на цели состояние «${cond}»` : ''}.` : '', bonus].filter(Boolean).join(' ');
}
export function strikeLines(r, own) {
    var _a;
    const s = r.out.strike;
    const out = [];
    if (s) {
        const note = String(s.note || '').replace(/^и /, '');
        const save = s.save && !note.includes(`Сл ${s.dc}`) ? `Цель делает спасбросок ${AB_SAVE[s.save]}, Сл ${s.dc}${s.half ? ', успех — половина' : ''}.` : '';
        const cond = !note && ((_a = s.cond) === null || _a === void 0 ? void 0 : _a.length) ? `Цель: ${s.cond.map(condN).join(', ')}.` : '';
        out.push([save, note ? `${note[0].toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : cond].filter(Boolean).join(' '));
    }
    out.push(chargeNote(r.out.charge, own));
    return out.filter(Boolean);
}
export function strikeWays(at, crit, go) {
    const word = crit ? 'Урон крита' : 'Попал';
    return [
        ...(at.charge ? [softBtn(`${word} с разбега ${at.charge} футов`, () => go({ charge: true }))] : []),
        ...(at.hits || []).map((h) => {
            const b = softBtn(`${word} ${h.n}`, () => go({ how: h.id }));
            b.dataset.how = h.id;
            return b;
        }),
    ];
}
export const strikeInto = (flow, r, own) => flow.append(...strikeLines(r, own).map((t) => el('p', 'ft-note', t)));
