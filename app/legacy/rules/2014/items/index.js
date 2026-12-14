// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/index.js
import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';
import { magicItems } from './magic.js';
import { treasure } from './treasure.js';
import { gearMore } from './gear-more.js';
import { USE } from './use.js';
import { CURSE, PROPS } from './special.js';
import { BUTTONS } from './buttons.js';
import { campaignItems } from './campaign.js';
import { MORE } from './more.js';
import { LAST } from './last.js';
import { BOXES } from './boxes.js';
import { withRolls } from './rolls.js';
const withUse = (list) => list.map((it) => {
    if (it.sp && it.acts)
        return it;
    const u = USE[it.id];
    if (u)
        return { ...it, ...u };
    if (it.cat === 'potion' || it.cat === 'scroll' || it.cat === 'ammo') {
        return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Использовать', cost: 'action', pay: [{ item: 1 }], note: 'что вещь делает, сказано в её описании; мастер решает остальное' }] };
    }
    return it;
});
const withMore = (list) => list.map((it) => {
    const m = MORE[it.id];
    if (!m)
        return it;
    const out = { ...it };
    if (m.mods)
        out.mods = [...(it.mods || []), ...m.mods];
    if (m.acts)
        out.acts = [...(it.acts || []), ...m.acts];
    for (const k of (['when', 'base', 'cat', 'weapon']))
        if (m[k] !== undefined)
            out[k] = m[k];
    if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withLast = (list) => list.map((it) => {
    var _a;
    const m = LAST[it.id];
    if (!m)
        return it;
    const out = { ...it };
    if (m.mods)
        out.mods = [...(it.mods || []), ...m.mods];
    if (m.acts)
        out.acts = [...(it.acts || []), ...m.acts];
    for (const k of (['when', 'cat', 'weapon']))
        if (m[k] !== undefined)
            out[k] = m[k];
    if (m.base === null)
        delete out.base;
    else if (m.base !== undefined)
        out.base = m.base;
    if (m.charges)
        out.magic = { ...(it.magic || {}), charges: { ...(((_a = it.magic) === null || _a === void 0 ? void 0 : _a.charges) || {}), ...m.charges } };
    if (!out.when && (out.mods || out.acts))
        out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
});
const withSpecial = (list) => list.map((it) => {
    const cu = CURSE[it.id];
    const pr = PROPS[it.id];
    const bt = BUTTONS[it.id];
    if (!cu && !pr && !bt)
        return it;
    const out = { ...it };
    if (cu) {
        if (!it.curse)
            throw new Error(`special.js: у вещи ${it.id} нет проклятия в базе`);
        out.curse = cu;
        const keys = new Set((cu.mods || []).map((m) => m.k));
        if (it.mods && keys.size) {
            out.mods = it.mods.filter((m) => !keys.has(m.k));
            if (!out.mods.length) {
                delete out.mods;
                if (!out.acts)
                    delete out.when;
            }
        }
    }
    if (pr) {
        out.acts = [...(it.acts || []), ...pr.acts];
        if (!out.when)
            out.when = pr.when || (['staff', 'wand', 'rod', 'weapon'].includes(it.cat) ? 'held' : 'worn');
    }
    if (bt) {
        out.acts = [...(out.acts || []), ...bt.acts];
        if (!out.when)
            out.when = bt.when;
    }
    return out;
});
const withBox = (list) => list.map((it) => (BOXES[it.id] ? { ...it, box: BOXES[it.id] } : it));
export const basicItems = withBox(withUse([...weapons, ...armor, ...gear, ...tools, ...packs]));
export const items = withRolls(withBox(withSpecial(withUse([...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...withLast(withMore(magicItems)), ...campaignItems]))));
