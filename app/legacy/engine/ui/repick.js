// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/repick.js
import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { DAMAGE } from '../format/dict.js';
import { restPicks } from '../core/repick.js';
import { prepPlan } from '../create/prep.js';
import { el } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { infoEl } from './buttons.js';
import { partHead } from './heads.js';
import { freeTile, tileEl, tileOf, dmgTile } from './tile.js';
import { settle } from './picks.js';
import { markPlace } from './place.js';
import { nameTag, descSheet, hasDesc, srcRef, descLink } from './desc.js';
import { askNeed } from './tabs/fight.js';
import { go } from './tabs/own-kit.js';
import { prepSheet } from './prep.js';
import { restDeeds } from './rested.js';
function ownerOf(owned, has) {
    const o = owned.find((x) => has(x.f));
    return o ? { kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n } : null;
}
export function dayPicks(ctx) {
    var _a, _b, _c;
    const st = ctx.hero.state || {};
    const { owned } = walkHero(ctx.hero, ctx.rules, new Report());
    const out = [];
    for (const o of owned)
        for (const m of o.f.modes || []) {
            const now = (_a = st.modes) === null || _a === void 0 ? void 0 : _a[m.id], none = now === undefined;
            out.push({ kind: 'mode', id: m.id, n: m.n, now: none ? [] : [now], names: none ? [] : [(_c = (_b = m.opts.find((x) => x.id === now)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : now],
                open: none || (st.modesOpen || []).includes(m.id), none, need: 1, from: { opts: m.opts }, src: { kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n },
                when: `${m.set === 'short' ? 'после короткого или долгого отдыха' : 'после долгого отдыха'}${m.change ? ` или умением «${m.change.n}»` : ''}`, m });
        }
    const seen = new Set();
    for (const x of restPicks(ctx.hero, ctx.rules)) {
        if (seen.has(x.c))
            continue;
        seen.add(x.c);
        out.push({ kind: 'pick', id: x.c, n: x.n, now: x.now, names: x.names, open: x.open, none: x.kind === 'none', need: x.need, from: x.from,
            src: ownerOf(owned, (f) => { var _a; return ((_a = f.rest) === null || _a === void 0 ? void 0 : _a.swap) === x.c || (f.choose || []).some((c) => c.id === x.c); }), when: 'после долгого отдыха' });
    }
    return out;
}
const openMark = (ctx) => {
    const st = ctx.hero.state || {};
    return [...restDeeds(ctx).map((a) => `do:${a.id}`), st.prepOpen ? 'prep' : '', ...(st.modesOpen || []), ...(st.pickOpen || [])].filter(Boolean).sort().join(' ');
};
const SEEN = 'rest-seen:';
function seenAt(id, v) {
    var _a, _b, _c;
    try {
        if (v === undefined)
            return ((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(SEEN + id)) || '';
        if (v)
            (_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.setItem(SEEN + id, v);
        else
            (_c = globalThis.localStorage) === null || _c === void 0 ? void 0 : _c.removeItem(SEEN + id);
    }
    catch (_d) { }
    return v || '';
}
export const seenPicks = (ctx) => { seenAt(ctx.hero.id, openMark(ctx)); };
export const unseePicks = (ctx) => { seenAt(ctx.hero.id, ''); };
export function pickState(ctx) {
    if (dayPicks(ctx).some((x) => x.none))
        return 'none';
    const open = openMark(ctx).split(' ').filter(Boolean), was = seenAt(ctx.hero.id).split(' ');
    return open.some((x) => !was.includes(x)) ? 'open' : '';
}
export const MORE_PICKS = 'после отдыха остались и другие выборы';
export const morePicks = (ctx, id) => dayPicks(ctx).some((x) => (x.id !== id ? x.open : x.need > 1 && x.none));
function valueRef(ctx, x) {
    const id = x.now[0], f = x.from;
    const own = (f === null || f === void 0 ? void 0 : f.spells) ? 'spell:' + id : (f === null || f === void 0 ? void 0 : f.dmg) || isDmg(x) ? 'dmg:' + id : (f === null || f === void 0 ? void 0 : f.tools) ? 'item:' + id : (f === null || f === void 0 ? void 0 : f.langs) ? 'lang:' + id : (f === null || f === void 0 ? void 0 : f.skills) ? 'skill:' + id : '';
    return [own, 'opt:' + id, 'item:' + id, srcRef(ctx, x.src)].find((r) => r && hasDesc(ctx, r));
}
const isDmg = (x) => { var _a, _b; return !!((_b = (_a = x.from) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.every((o) => o.id in DAMAGE)); };
function valueEl(ctx, x) {
    var _a, _b;
    if (x.now.length > 1) {
        const tags = el('span', 'rp-tags');
        tags.append(...x.names.map((n) => nameTag(n)));
        return tags;
    }
    const id = x.now[0], ref = valueRef(ctx, x);
    const tap = () => { if (ref)
        descSheet(ctx, ref); };
    if (x.none)
        return freeTile('Не выбрано', 'умение ждёт', null);
    if (((_a = x.from) === null || _a === void 0 ? void 0 : _a.dmg) || isDmg(x))
        return dmgTile(id, tap);
    const rec = ((_b = x.from) === null || _b === void 0 ? void 0 : _b.spells) && ctx.rules.spells.get(id);
    if (rec)
        return tileEl(tileOf(ctx, { kind: 'book', rec }), tap, { lit: true });
    return tileEl(tileOf(ctx, { kind: 'opt', id, n: x.names[0] }), tap);
}
function dayRow(ctx, o) {
    var _a;
    const row = markPlace(el('div', 'rest-pick ft-new is-roomy'), 'rest.pick');
    Object.assign(row.dataset, o.data || {});
    const cap = el('p', 'rp-cap');
    if (o.sign)
        cap.append(infoEl({ must: true, in: true }));
    cap.append(el('b', '', o.n));
    if ((_a = o.src) === null || _a === void 0 ? void 0 : _a.n)
        cap.append(' ', descLink(ctx, o.src.n, srcRef(ctx, o.src), 'src-link'));
    row.append(cap, o.value);
    if (o.act)
        row.append(o.act);
    else
        row.classList.add('is-told');
    return settle(row);
}
export function prepRow(ctx, rest, done) {
    const plan = prepPlan(ctx.hero, ctx.rules);
    const tiles = plan.map((p) => {
        const ref = [`cf:${p.cls}:spellcasting`, `cls:${p.cls}`].find((r) => hasDesc(ctx, r)), count = `${p.have.length} из ${p.max}`;
        return tileEl(tileOf(ctx, { kind: 'opt', id: 'prep', n: plan.length > 1 ? `${p.n}: ${count}` : count, gist: 'подготовлено' }), () => { if (ref)
            descSheet(ctx, ref); });
    });
    const value = tiles.length > 1 ? el('div', 'rp-many') : tiles[0];
    if (tiles.length > 1)
        value.append(...tiles);
    const b = softBtn(rest ? 'Отдохнуть и сменить' : 'Сменить', () => prepSheet(ctx, { rest, done }), 'nw-b');
    b.setAttribute('aria-label', `${b.textContent}: заклинания на день`);
    const row = dayRow(ctx, { n: 'Заклинания на день', value, act: b });
    row.classList.add('rest-prep');
    return row;
}
function change(ctx, x, out, again) {
    const o = { again, ...(morePicks(ctx, x.id) ? { stay: again, why: MORE_PICKS } : {}) };
    if (x.kind === 'pick') {
        go(ctx, out, { t: 'pick.set', c: x.id }, o);
        return;
    }
    const left = x.from.opts.filter((y) => y.id !== x.now[0]);
    const need = { field: 'opt', n: x.n, from: left.map((y) => y.id), words: Object.fromEntries(left.map((y) => [y.id, y.n])), ...(isDmg(x) ? { dmg: true } : {}) };
    const cmd = { t: 'mode.set', mode: x.id };
    askNeed(ctx, out, { n: x.n, need }, cmd, (c) => go(ctx, out, c, o));
}
export function dayBlock(ctx, open, again, prep) {
    const list = dayPicks(ctx).filter((x) => x.open === open).sort((a, b) => Number(b.none) - Number(a.none));
    if (!list.length && !prep)
        return null;
    const wrap = el('div', 'rest-kind rest-modes');
    const can = !!prep || list.some((x) => !x.none);
    wrap.append(partHead(!open ? 'Выбрано на день' : can ? 'Можно сменить' : 'Нужно выбрать', open && can ? { sign: infoEl({ must: true, in: true }) } : {}));
    if (open && can) {
        const day = !!prep || list.some((x) => x.kind === 'pick' && !x.none);
        wrap.append(el('p', 'rs-line rp-say', `Если не менять, всё останется как есть.${day ? ' Сменить можно до боя, первой ячейки и короткого отдыха.' : ''}`));
    }
    const common = !open && list.length > 1 ? list.map((x) => x.when).sort((a, b) => list.filter((x) => x.when === b).length - list.filter((x) => x.when === a).length)[0] : '';
    if (common)
        wrap.append(el('p', 'rs-line rp-say', `Сменится ${common}.`));
    const rows = list.map((x) => {
        var _a;
        const out = el('div', 'ft-note');
        let act = null;
        if (x.open) {
            act = softBtn(x.none ? 'Выбрать' : 'Сменить', () => change(ctx, x, out, again), 'nw-b');
            act.setAttribute('aria-label', `${act.textContent}: ${x.n}`);
        }
        else if (x.when !== common)
            act = el('small', 'rp-when', `Сменится ${x.when}`);
        const row = dayRow(ctx, { n: x.n, src: x.src && x.src.n !== x.n ? x.src : null, value: valueEl(ctx, x), act, sign: x.none, data: { pick: x.id } });
        if (x.src && x.src.n === x.n)
            (_a = row.querySelector('.rp-cap > b')) === null || _a === void 0 ? void 0 : _a.replaceWith(descLink(ctx, x.n, srcRef(ctx, x.src), 'src-link rp-own'));
        return [row, out];
    });
    wrap.append(...rows.filter((_, i) => list[i].none).flat(), ...(prep ? [prep] : []), ...rows.filter((_, i) => !list[i].none).flat());
    return wrap;
}
