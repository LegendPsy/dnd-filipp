// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/whose.js
import { ABILITY_NAMES } from '../format/dict.js';
import { clsPerks, ownersOf } from '../core/whose.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { modeSwitch } from './modes.js';
import { signed } from './words.js';
const DC_WORDS = /(Сл|сложност[а-яё]*) (ваших )?заклинаний/i;
function takes(ctx, rec) {
    var _a, _b;
    const own = JSON.stringify(rec), all = own + JSON.stringify((((_a = rec.summon) === null || _a === void 0 ? void 0 : _a.creature) && ((_b = ctx.rules.creatures) === null || _b === void 0 ? void 0 : _b.get(rec.summon.creature))) || '');
    return {
        atk: own.includes('"atk":') || all.includes('spell.atk'),
        dc: own.includes('"save":') || own.includes('"saveLater":') || all.includes('spell.dc') || DC_WORDS.test(`${rec.note || ''} ${JSON.stringify((spellTexts)[rec.id] || '')}`),
        mod: all.includes('spell.mod') || own.includes('"skill":"cast"'),
    };
}
function differ(ctx, rec, own) {
    const t = takes(ctx, rec), perks = clsPerks(ctx.sheet, ctx.rules, rec);
    const split = (of) => new Set(own.map(of)).size > 1;
    const atk = t.atk && split((s) => s.atk), dc = t.dc && split((s) => s.dc), mod = (s) => ctx.sheet.mod[s.ab];
    return own.map((s) => {
        const nums = [atk ? `атака ${signed(s.atk)}` : '', dc ? `Сл ${s.dc}` : '', t.mod && !atk && !dc && split(mod) ? `${ABILITY_NAMES[(s.ab)]} ${signed(mod(s))}` : ''].filter(Boolean);
        const more = perks[s.cls] || [];
        if (more.includes('surge'))
            nums.push(nums.length ? 'волна' : 'возможна волна');
        return (nums.length ? nums : more).join(' · ');
    });
}
function pick(ctx, rec) {
    const own = ownersOf(ctx.sheet, rec.id);
    return own.length > 1 && differ(ctx, rec, own).some(Boolean) ? own : [];
}
export function ownSp(ctx, rec, sp) {
    const own = ownersOf(ctx.sheet, rec.id);
    return own.length < 2 ? sp : own.find((s) => s.cls === (sp === null || sp === void 0 ? void 0 : sp.cls)) || own[0];
}
export const clsOf = (ctx, rec, sp) => ((sp === null || sp === void 0 ? void 0 : sp.cls) && pick(ctx, rec).length ? sp.cls : undefined);
export function whoseRow(ctx, rec, sp, mode, set) {
    const own = mode.held || mode.book ? [] : pick(ctx, rec);
    if (!own.length)
        return null;
    const by = differ(ctx, rec, own);
    return modeSwitch(own.map((s, i) => { var _a; return ({ v: s.cls, n: ((_a = ctx.rules.classes.get(s.cls)) === null || _a === void 0 ? void 0 : _a.n) || s.cls, by: by[i] || undefined }); }), sp === null || sp === void 0 ? void 0 : sp.cls, (v) => set(own.find((s) => s.cls === v)), { label: 'Класс', key: 'whose' });
}
export function clsFact(ctx, rec, sp, mode) {
    if (!(sp === null || sp === void 0 ? void 0 : sp.cls) || (ctx.sheet.spellcasting || []).length < 2 || (!mode.held && !mode.book && pick(ctx, rec).length))
        return '';
    const own = mode.held || mode.book ? [sp] : ownersOf(ctx.sheet, rec.id);
    return (own.length ? own : [sp]).map((s) => { var _a; return (_a = ctx.rules.classes.get(s.cls)) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean).join(', ');
}
