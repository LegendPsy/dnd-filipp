// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/drake.js
import { DRAKE_N_MAX } from '../format/dict.js';
export const DRAKE = 'drake-companion';
export const isDrake = (s) => (s === null || s === void 0 ? void 0 : s.via) === DRAKE && String(s.id).startsWith(DRAKE);
export function essenceOf(rules, s) {
    var _a, _b, _c, _e, _f, _g;
    const ch = (_b = (_a = rules.creatures.get(s.id)) === null || _a === void 0 ? void 0 : _a.choose) === null || _b === void 0 ? void 0 : _b[0];
    return (_g = (_f = (_e = (_c = ch === null || ch === void 0 ? void 0 : ch.from) === null || _c === void 0 ? void 0 : _c.opts) === null || _e === void 0 ? void 0 : _e.find((o) => { var _a; return o.id === ((_a = s.pick) === null || _a === void 0 ? void 0 : _a[ch.id]); })) === null || _f === void 0 ? void 0 : _f.data) === null || _g === void 0 ? void 0 : _g.t;
}
export function drakeStrike(c) {
    var _a;
    const s = (c.st.sum || []).find(isDrake);
    if (!s)
        c.no('none', 'Дрейка рядом нет. Сначала призовите его', { go: 'act:' + DRAKE });
    if (c.fight && ((_a = s.used) === null || _a === void 0 ? void 0 : _a.reaction))
        c.no('no-reaction', 'Реакция дрейка уже потрачена. Она вернётся в начале его хода');
    if ((s.cond || []).some((k) => ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious'].includes(k)))
        c.no('incapacitated', 'Дрейк сейчас не может действовать. Снимите состояние, когда оно закончится', { go: 'summon.cond' });
    return { s, type: essenceOf(c.rules, s) };
}
export function drakeName(c, cmd) {
    var _a;
    const n = String((_a = cmd.n) !== null && _a !== void 0 ? _a : '').trim();
    if (n.length > DRAKE_N_MAX)
        c.no('long', `Сократите имя до ${DRAKE_N_MAX} знаков`);
    const { drake: _d, ...rest } = c.h.prefs || {};
    c.h.prefs = n ? { ...rest, drake: n } : rest;
    c.emit('drake.name', { n });
}
