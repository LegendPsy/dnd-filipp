// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/rest.js
import { apply } from '../core/apply.js';
import { derive, PACT_RES } from '../core/derive.js';
import { signed, roman, plural } from './words.js';
import { remind } from './remind.js';
import { el } from './tabs/parts.js';
import { stepBtn, deedBtn } from './kit.js';
import { modeSwitch } from './modes.js';
import { noLine } from './tabs/fight.js';
import { endsOf } from './ends.js';
import { itemName } from '../core/item-name.js';
import { dayBlock, prepRow, seenPicks, unseePicks } from './repick.js';
import { restedBlock, restingBlock } from './rested.js';
import { nameNode } from './desc.js';
import { timeBlock } from './fix.js';
import { tileEl } from './tile.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';
import { markPlace } from './place.js';
const RESTS = [
    { kind: 'short', n: 'Короткий отдых', tile: 'Короткий', span: '1 час', go: 'Отдохнуть час' },
    { kind: 'long', n: 'Долгий отдых', tile: 'Долгий', span: '8 часов', go: 'Отдохнуть ночь' },
];
export function longSpan(sheet) {
    var _a;
    const h = Math.min(8, ...(((_a = sheet.changes) === null || _a === void 0 ? void 0 : _a.get('rest.long.h')) || []).map((e) => Number(e.v)));
    return `${h} ${plural(h, 'час', 'часа', 'часов')}`;
}
const ROOT_KIND = (root) => { var _a; return ((_a = (root.querySelector('[data-rest][aria-pressed="true"]'))) === null || _a === void 0 ? void 0 : _a.dataset.rest) || 'long'; };
const STOP = ['fight', 'zero', 'dead'];
function resWord(ctx, id, y) {
    var _a, _b, _c, _d, _e;
    const own = id.split('@')[0];
    const n = y.n || ((_a = ctx.sheet.acts.find((x) => { var _a, _b; return x.id === own || ((_b = (_a = x.pay) === null || _a === void 0 ? void 0 : _a.some) === null || _b === void 0 ? void 0 : _b.call(_a, (p) => p.res === id)); })) === null || _a === void 0 ? void 0 : _a.n)
        || ((_c = (_b = ctx.rules.acts.get(own)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || ((_d = ctx.rules.spells.get(own)) === null || _d === void 0 ? void 0 : _d.n) || ((_e = y.src) === null || _e === void 0 ? void 0 : _e.n);
    return n ? `«${n}»` : 'умения';
}
export function restGain(ctx, kind) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const r = apply(ctx.hero, kind === 'short' ? { t: 'rest.short', far: true } : { t: 'rest.long' }, ctx.rules);
    if (r.no)
        return { no: r.no, back: [], ends: [] };
    const a = ctx.sheet, b = derive(r.hero, ctx.rules);
    const back = [];
    if (b.hp.cur > a.hp.cur)
        back.push(`хиты ${a.hp.cur} → ${b.hp.cur}`);
    const used = (s) => Object.values(s.hd || {}).reduce((k, h) => k + h.used, 0);
    if (used(a) > used(b))
        back.push(`кости хитов +${used(a) - used(b)}`);
    const lv = (b.slots || []).filter((y) => { var _a, _b; return y.left > ((_b = (_a = (a.slots || []).find((x) => x.lvl === y.lvl)) === null || _a === void 0 ? void 0 : _a.left) !== null && _b !== void 0 ? _b : 0); }).map((y) => roman(y.lvl));
    const temp = ((_a = r.hero.state.hp) === null || _a === void 0 ? void 0 : _a.temp) || 0;
    if (temp > (((_c = (_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.hp) === null || _c === void 0 ? void 0 : _c.temp) || 0))
        back.push(`временные хиты ${temp}`);
    if (lv.length)
        back.push(`ячейки ${lv.join(', ')} круга`);
    if (((_e = (_d = b.pact) === null || _d === void 0 ? void 0 : _d.left) !== null && _e !== void 0 ? _e : 0) > ((_g = (_f = a.pact) === null || _f === void 0 ? void 0 : _f.left) !== null && _g !== void 0 ? _g : 0))
        back.push('ячейки договора');
    for (const [id, y] of Object.entries((b.res || {})))
        if (id !== PACT_RES && y.left > ((_k = (_j = (_h = a.res) === null || _h === void 0 ? void 0 : _h[id]) === null || _j === void 0 ? void 0 : _j.left) !== null && _k !== void 0 ? _k : 0))
            back.push(resWord(ctx, id, y));
    if ((a.exh || 0) > (b.exh || 0))
        back.push(`истощение ${a.exh} → ${b.exh || 0}`);
    const full = [];
    for (const [uid, y] of Object.entries((b.charges || {}))) {
        const it = (((_l = ctx.hero.bag) === null || _l === void 0 ? void 0 : _l.items) || []).find((x) => x.uid === uid);
        if (it && y.left > ((_p = (_o = (_m = a.charges) === null || _m === void 0 ? void 0 : _m[uid]) === null || _o === void 0 ? void 0 : _o.left) !== null && _p !== void 0 ? _p : 0))
            full.push(itemName(ctx.rules, it));
    }
    if (full.length)
        back.push(`заряды: ${[...new Set(full)].join(', ')}`);
    return { back: [...new Set(back)], ends: endsOf(ctx, ctx.hero.state || {}, r.hero.state || {}) };
}
function hdPick(ctx) {
    var _a, _b;
    const s = ctx.sheet;
    const left = Object.entries(s.hd || {}).map(([d, h]) => ({ d: Number(d), n: (h).max - (h).used })).filter((x) => x.n > 0).sort((a, b) => b.d - a.d);
    if (!left.length)
        return { node: el('p', 'rs-line rest-hd-no', 'Костей хитов не осталось: вернутся после долгого отдыха.'), cmd: () => ({}) };
    const many = left.length > 1, con = `к каждой ${signed((_b = (_a = s.mod) === null || _a === void 0 ? void 0 : _a.con) !== null && _b !== void 0 ? _b : 0)}`;
    const box = el('div', 'rest-hds');
    const rows = left.map((x) => {
        const row = hdRow(many ? `Кости хитов к${x.d}` : 'Кости хитов', x.n, many ? `есть ${x.n}, ${con}` : `есть ${x.n}к${x.d}, ${con}`);
        box.append(row.node);
        return { d: x.d, n: row.n };
    });
    return {
        node: box,
        cmd: () => {
            const took = rows.filter((x) => x.n());
            if (!took.length)
                return {};
            return many ? { dice: Object.fromEntries(took.map((x) => [x.d, x.n()])) } : { hd: took[0].n() };
        },
    };
}
function hdRow(name, have, w) {
    let n = 0;
    const minus = stepBtn(-1, () => step(-1), { say: `${name}: бросить на одну меньше` });
    const plus = stepBtn(1, () => step(1), { say: `${name}: бросить на одну больше` });
    const num = el('b', 'rest-hd-n');
    num.setAttribute('aria-live', 'polite');
    const mid = el('b');
    mid.append(`${name}: `, num);
    const node = stepRow([minus, plus], mid, { w, cls: 'rest-hd' });
    const step = (d) => {
        n = Math.max(0, Math.min(have, n + d));
        num.textContent = String(n);
        num.setAttribute('aria-label', `${name}, бросить: ${n}`);
        minus.disabled = !n;
        plus.disabled = n >= have;
    };
    step(0);
    return { node, n: () => n };
}
export function restSheet(ctx, note) {
    const again = (kind, no) => restSheet(ctx, { kind, no });
    ctx.drawer.show({
        title: 'Отдых', body: (box) => {
            var _a, _b;
            const root = el('div', 'nw rs');
            root.dataset.stay = '';
            const tiles = markPlace(el('div', 'nw-tiles ft-new is-roomy'), 'rest.kinds');
            const panes = el('div', 'nw-panes');
            const all = [];
            const pick = (kind) => {
                for (const x of all) {
                    const on = x.kind === kind;
                    x.tile.setAttribute('aria-pressed', String(on));
                    x.pane.classList.toggle('is-off', !on);
                    x.pane.inert = !on;
                }
            };
            for (const r of RESTS) {
                const tile = tileEl({ kind: 'sign', id: r.kind, n: r.tile, lvl: 0, cost: '', gist: r.kind === 'long' ? longSpan(ctx.sheet) : r.span, res: null, spent: false, sign: `rest-${r.kind}` }, () => pick(r.kind), { cls: 'nw-tile rs-tile' });
                tile.dataset.rest = r.kind;
                tiles.append(tile);
                const pane = restPane(ctx, r, (note === null || note === void 0 ? void 0 : note.kind) === r.kind ? note.no : undefined, (no) => again(r.kind, no));
                panes.append(pane);
                all.push({ kind: r.kind, tile, pane });
            }
            root.append(tiles, panes);
            box.append(root);
            pick((note === null || note === void 0 ? void 0 : note.kind) || 'long');
            const back = () => restSheet(ctx, note);
            const prep = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) ? prepRow(ctx, false, (res) => { ctx.redraw(); if (res.no)
                again('long', res.no);
            else
                ctx.drawer.hide(); }) : null;
            const now = dayBlock(ctx, true, back, prep), day = dayBlock(ctx, false, back);
            if (now)
                root.prepend(now);
            const deeds = restedBlock(ctx), start = restingBlock(ctx);
            if (deeds)
                root.prepend(deeds);
            if (start)
                root.append(start);
            if (day)
                root.append(day);
            seenPicks(ctx);
            if (!((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.turn))
                timeBlock(ctx, box, note === null || note === void 0 ? void 0 : note.time, (time) => restSheet(ctx, { kind: ROOT_KIND(root), no: undefined, time }));
        },
    });
}
function restPane(ctx, r, no0, again) {
    var _a;
    const pane = el('div', 'nw-pane ft-act rest-kind');
    pane.dataset.rest = r.kind;
    const h = el('div', 'nw-h');
    h.append(partHead(nameNode(r.n)));
    pane.append(h);
    const gain = restGain(ctx, r.kind);
    const no = no0 || gain.no;
    if (no && STOP.includes(no.code)) {
        const out = el('div', 'ft-note rest-no');
        noLine(ctx, out, no, () => again());
        pane.append(out);
        return pane;
    }
    remind(ctx, pane, r.kind === 'long' ? 'rest-long' : 'rest-short');
    const line = (k, v) => {
        const p = el('p', 'rs-line');
        p.append(el('span', 'rs-k', k), ` ${v.join(', ')}`);
        pane.append(p);
    };
    if (gain.back.length)
        line('Вернётся:', gain.back);
    if (gain.ends.length)
        line('Закончится:', gain.ends);
    if (!gain.back.length && !gain.ends.length)
        pane.append(el('p', 'rs-line', 'Умения и ячейки, которые он возвращает, и так полны.'));
    const guard = r.kind === 'short' ? ctx.sheet.restSave : null;
    let far = false;
    if (guard) {
        pane.append(modeSwitch([{ v: false, n: 'Рядом' }, { v: true, n: 'Дальше 10\u00a0миль' }], far, (v) => { far = v; tell(); }, { label: 'От последнего ночлега', key: 'far' }));
        const why = el('p', 'rs-line');
        const tell = () => { why.textContent = far ? `«${guard.n}»: земля здесь не тянет сил, отдых обычный.` : `«${guard.n}»: сначала спасбросок Телосложения, Сл ${guard.dc}. Провал: час прошёл, а отдых ничего не дал.`; };
        tell();
        pane.append(why);
    }
    const hd = r.kind === 'short' ? hdPick(ctx) : null;
    if (hd)
        pane.append(hd.node);
    const after = (res) => {
        ctx.redraw();
        if (res.no) {
            again(res.no);
            return;
        }
        unseePicks(ctx);
        ctx.redraw();
        ctx.drawer.hide();
    };
    if (r.kind === 'long' && !((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) && ctx.sheet.spellcasting.some((x) => x.prep))
        pane.append(prepRow(ctx, true, after));
    const go = deedBtn(r.go, () => {
        var _a, _b;
        if (r.kind !== 'short') {
            after(ctx.play({ t: 'rest.long' }));
            return;
        }
        const res = ctx.play({ t: 'rest.short', ...hd === null || hd === void 0 ? void 0 : hd.cmd(), ...(far ? { far: true } : {}) }, () => ctx.redraw());
        after(res);
        if ((_a = res.out) === null || _a === void 0 ? void 0 : _a.rested)
            (_b = ctx.trayTotal) === null || _b === void 0 ? void 0 : _b.call(ctx, { total: res.out.rested.healed, apart: (res.out.gifts || []).map((g) => `${g.n}: ещё ${g.v}${g.temp ? ' временных' : ''}`) });
    });
    h.append(go);
    if (no) {
        const out = el('div', 'ft-note rest-no');
        noLine(ctx, out, no, () => again());
        pane.append(out);
    }
    return pane;
}
