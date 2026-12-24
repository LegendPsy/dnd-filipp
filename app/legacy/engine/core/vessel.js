// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/vessel.js
import { VESSEL_LOOKS } from '../format/dict.js';
export const VESSEL = 'bottled-respite';
export function vesselOf(hero, sheet, rules) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    if (!(sheet.acts || []).some((a) => a.id === VESSEL))
        return null;
    const g = (_c = (_b = (_a = rules.acts.get(VESSEL)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.guests;
    const deep = !!g && (sheet.feats || []).some((f) => f.id === g.feat);
    const now = (((_d = hero.state) === null || _d === void 0 ? void 0 : _d.act) || []).find((a) => a.id === VESSEL);
    const pb = sheet.pb;
    return {
        look: ((_e = hero.prefs) === null || _e === void 0 ? void 0 : _e.vessel) in VESSEL_LOOKS ? hero.prefs.vessel : 'lamp',
        ac: (_g = (_f = (sheet.spellcasting || []).find((c) => c.cls === 'warlock')) === null || _f === void 0 ? void 0 : _f.dc) !== null && _g !== void 0 ? _g : 0, hp: (((_h = sheet.levels) === null || _h === void 0 ? void 0 : _h.warlock) || 0) + pb, hours: pb * 2,
        seats: deep ? g.n : 0, heal: deep ? pb : 0, inside: !!now, who: ((_j = now === null || now === void 0 ? void 0 : now.opts) === null || _j === void 0 ? void 0 : _j.who) || [],
    };
}
export function vesselLook(c, cmd) {
    if (!(cmd.id in VESSEL_LOOKS))
        c.no('bad', 'Выберите облик сосуда из списка');
    c.h.prefs = { ...(c.h.prefs || {}), vessel: cmd.id };
    c.emit('vessel.look', { id: cmd.id });
}
