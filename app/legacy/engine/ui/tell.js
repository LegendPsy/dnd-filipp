// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tell.js
import { DAMAGE } from '../format/dict.js';
import { plural, roman, span } from './words.js';
const ft = (n) => `${n} ${plural(n, 'фут', 'фута', 'футов')}`;
const beings = (n) => plural(n, 'существа', 'существ', 'существ');
const hits = (n, thp) => (thp ? plural(n, 'временный хит', 'временных хита', 'временных хитов') : plural(n, 'хит', 'хита', 'хитов'));
function farther(r, k) {
    if (r === 'touch')
        return 'Дальность 30 футов вместо касания.';
    if (typeof r === 'number')
        return `Дальность ${ft(r * k)} вместо ${r}.`;
    const mi = /^(\d+) mi$/.exec(String(r));
    if (!mi)
        return '';
    const n = Number(mi[1]) * k;
    return `Дальность ${n} ${plural(n, 'миля', 'мили', 'миль')} вместо ${mi[1]}.`;
}
function noComp(v) {
    const l = [v.includes('V') ? 'слов' : '', v.includes('S') ? 'жестов' : '', v.includes('M') ? 'материального компонента' : ''].filter(Boolean);
    return l.length ? `Без ${l.length > 1 ? `${l.slice(0, -1).join(', ')} и ${l.at(-1)}` : l[0]}.` : '';
}
export const SAID = {
    'save.dis': { hold: true, say: (x) => (x.v === 'all' ? 'Волна дикой магии: все бросают спасбросок от этого заклинания с помехой, скажите мастеру.' : 'Скажите мастеру: одна цель на ваш выбор бросает первый спасбросок с помехой.') },
    protect: { hold: true, say: (x) => { var _a; return `Скажите мастеру: до ${x.v} ${beings(x.v)} на ваш выбор сами проходят спасбросок${(((_a = x.cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || []).includes('sculpt-spells') ? ' и не получают урона' : ''}.`; } },
    range: { say: (x) => { var _a; return farther((_a = x.far) !== null && _a !== void 0 ? _a : x.rec.range, Number(x.v) || 2); } },
    target: { hold: true, say: (x) => (x.cast.twin && x.rec.atk ? '' : x.rec.heal !== undefined ? 'Целей две: каждая получает столько же, назовите обе мастеру.' : 'Целей две: назовите обе мастеру.') },
    time: { say: (x) => ({ bonus: 'Накладывается бонусным действием.', reaction: 'Накладывается реакцией.', action: 'Накладывается действием.' }[(x.v)] || '') },
    dur: { say: (x) => `Длится вдвое дольше: ${span(String(x.v))}.` },
    comp: { say: (x) => noComp(String(x.v)) },
    'slot.as': { hold: true, say: (x) => `Действует как заклинание ${roman(x.v)} круга.` },
    'tgt.near': { hold: true, say: (x) => `Можно взять и вторую цель не дальше ${x.v} футов от первой.` },
    'caster.sees': { say: () => 'Вы видите сквозь эту тьму, остальные нет.' },
    bead: { hold: true, say: (x) => `Заклинание ещё не сработало: оно в бусине на 1 час (КД 15, 1 хит). Кто держит бусину, выпустит его действием с вашей Сл и вашей атакой.` },
    'no-conc': { say: (x) => `Концентрация не нужна, длится ${span(String(x.v))}.` },
};
export const CORE_READS = ['dmg.reroll', 'atk.reroll', 'dmg.type', 'cost.down', 'heal.reroll', 'dmg.max'];
export const twoWords = (n) => `${n}: можно взять и вторую цель не дальше 5 футов от первой.`;
export function tellOf(ctx, r, cmd = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
    const lines = [];
    let hold = false;
    const put = (t, h = false) => { if (t && !lines.includes(t)) {
        lines.push(t);
        hold || (hold = h);
    } };
    const cast = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast;
    const rec = cast && ctx.rules.spells.get(cast.spell);
    if (rec) {
        const list = [...(cast.alter || []), ...(cast.time ? [{ k: 'time', v: cast.time }] : []), ...(cast.dur ? [{ k: 'dur', v: cast.dur }] : [])];
        const far = (_c = (_b = ctx.sheet.attacks) === null || _b === void 0 ? void 0 : _b.find((a) => a.with === rec.id)) === null || _c === void 0 ? void 0 : _c.far;
        for (const a of list) {
            const s = SAID[a.k];
            if (s)
                put(s.say({ v: a.v, rec, cast, cmd, far }), s.hold);
        }
        if (cast.inner)
            put(`«${(_d = ctx.rules.spells.get(cast.inner.spell)) === null || _d === void 0 ? void 0 : _d.n}» ждёт условия: ${cast.inner.when}. На него ушла ячейка ${roman(cast.inner.slot)} круга. Скажите условие мастеру; когда оно случится, нажмите «Выпустить» в «Действует сейчас».`, true);
        if (cast.two && !cast.twin)
            put(twoWords(cast.two));
    }
    const full = (_e = r.out) === null || _e === void 0 ? void 0 : _e.healFull;
    if (full)
        put(`Если лечите того, ${full.who.join(' или ')}, он получает сразу ${full.n} ${hits(full.n, false)}: кубики для него не считаются.`, true);
    for (const x of ((_f = r.out) === null || _f === void 0 ? void 0 : _f.say) || [])
        put(`${x.n}: ${x.v || `сопротивление этот урон не уменьшает (${String(DAMAGE[(x.res)]).toLowerCase()})`}.`, !((_g = cast === null || cast === void 0 ? void 0 : cast.rolls) === null || _g === void 0 ? void 0 : _g.length) && !((_h = r.out) === null || _h === void 0 ? void 0 : _h.dmg));
    for (const x of ((_j = r.out) === null || _j === void 0 ? void 0 : _j.kin) || [])
        put(`${x.name}: +${x.n} ${hits(x.n, false)}.`, true);
    const share = (_k = r.out) === null || _k === void 0 ? void 0 : _k.share;
    if (share) {
        const w = (n) => `${n} ${hits(n, share.thp)}`;
        put(`${share.mine ? `Вам ${w(share.mine)}. ` : ''}${share.left ? `Осталось раздать другим: ${w(share.left)}. Скажите мастеру, кому сколько.` : 'Весь запас роздан.'}`, share.left > 0);
    }
    const def = rec || ((_o = ctx.rules.acts.get((_m = (_l = r.out) === null || _l === void 0 ? void 0 : _l.use) === null || _m === void 0 ? void 0 : _m.act)) === null || _o === void 0 ? void 0 : _o.a);
    if (def && !share && ((_p = cmd.opts) === null || _p === void 0 ? void 0 : _p.self) === false && (def.heal !== undefined || def.thp !== undefined)) {
        const rolls = [...((cast === null || cast === void 0 ? void 0 : cast.rolls) || []), ...(((_r = (_q = r.out) === null || _q === void 0 ? void 0 : _q.use) === null || _r === void 0 ? void 0 : _r.rolls) || [])].map((id) => (ctx.hero.log || []).find((e) => e.id === id)).filter((e) => e && (e.kind === 'heal' || e.kind === 'thp'));
        if (def.healAll)
            put('Цель получает все свои хиты, скажите мастеру.', true);
        else if (rolls.length)
            put('Себе вы ничего не взяли: назовите мастеру, кому эти хиты.', rolls.every((e) => { var _a; return !((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); }));
    }
    const flat = [...((cast === null || cast === void 0 ? void 0 : cast.rolls) || []), ...(((_t = (_s = r.out) === null || _s === void 0 ? void 0 : _s.use) === null || _t === void 0 ? void 0 : _t.rolls) || [])].map((id) => (ctx.hero.log || []).find((e) => e.id === id)).filter((e) => { var _a; return (e === null || e === void 0 ? void 0 : e.kind) === 'dmg' && !e.me && !((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) && e.total > 0; });
    if (flat.length && !((_u = r.out) === null || _u === void 0 ? void 0 : _u.foes))
        put(`Назовите урон мастеру: ${flat.map((e) => { var _a; return `${e.total}${((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) in DAMAGE ? ` (${DAMAGE[(e.tags[0])].toLowerCase()})` : ''}`; }).join(', ')}.`, true);
    return { lines, hold };
}
