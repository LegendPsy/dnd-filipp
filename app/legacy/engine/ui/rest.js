// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/rest.js
import { CONDITIONS } from '../format/dict.js';
import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
import { signed, roman } from './words.js';
import { el, btn } from './tabs/parts.js';
import { actName, noLine } from './tabs/fight.js';
import { modesBlock } from './tabs/character.js';
import { nameNode } from './desc.js';
import { prepPlan } from '../create/prep.js';
import { prepSheet } from './prep.js';
import { timeBlock } from './fix.js';
import { lineIcon } from './icons.js';
const RESTS = [
    { kind: 'short', n: 'Короткий отдых', tile: 'Короткий', span: '1 час', go: 'Отдохнуть час' },
    { kind: 'long', n: 'Долгий отдых', tile: 'Долгий', span: '8 часов', go: 'Отдохнуть ночь' },
];
const STOP = ['fight', 'zero', 'dead'];
function resWord(ctx, id, y) {
    var _a, _b, _c, _d, _e;
    const own = id.split('@')[0];
    const n = y.n || ((_a = ctx.sheet.acts.find((x) => { var _a, _b; return x.id === own || ((_b = (_a = x.pay) === null || _a === void 0 ? void 0 : _a.some) === null || _b === void 0 ? void 0 : _b.call(_a, (p) => p.res === id)); })) === null || _a === void 0 ? void 0 : _a.n)
        || ((_c = (_b = ctx.rules.acts.get(own)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || ((_d = ctx.rules.spells.get(own)) === null || _d === void 0 ? void 0 : _d.n) || ((_e = y.src) === null || _e === void 0 ? void 0 : _e.n);
    return n ? `«${n}»` : 'умения';
}
export function restGain(ctx, kind) {
    var _a, _b, _c, _d, _e, _f, _g;
    const r = apply(ctx.hero, { t: kind === 'short' ? 'rest.short' : 'rest.long' }, ctx.rules);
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
    if (lv.length)
        back.push(`ячейки ${lv.join(', ')} круга`);
    if (((_b = (_a = b.pact) === null || _a === void 0 ? void 0 : _a.left) !== null && _b !== void 0 ? _b : 0) > ((_d = (_c = a.pact) === null || _c === void 0 ? void 0 : _c.left) !== null && _d !== void 0 ? _d : 0))
        back.push('ячейки договора');
    for (const [id, y] of Object.entries((b.res || {})))
        if (y.left > ((_g = (_f = (_e = a.res) === null || _e === void 0 ? void 0 : _e[id]) === null || _f === void 0 ? void 0 : _f.left) !== null && _g !== void 0 ? _g : 0))
            back.push(resWord(ctx, id, y));
    if ((a.exh || 0) > (b.exh || 0))
        back.push(`истощение ${a.exh} → ${b.exh || 0}`);
    const st = ctx.hero.state || {}, st2 = r.hero.state || {};
    const acts = (st.act || []).filter((x) => !(st2.act || []).some((y) => y.id === x.id)).map((x) => `«${actName(ctx, x)}»`);
    const conds = (st.cond || []).filter((x) => !(st2.cond || []).some((y) => y.id === x.id)).map((x) => `«${CONDITIONS[(x.id)]}»`);
    return { back: [...new Set(back)], ends: [...acts, ...conds] };
}
function hdPick(ctx) {
    var _a, _b;
    const s = ctx.sheet;
    const left = Object.entries(s.hd || {}).map(([d, h]) => ({ d: Number(d), n: (h).max - (h).used })).filter((x) => x.n > 0).sort((a, b) => b.d - a.d);
    const have = left.reduce((k, x) => k + x.n, 0);
    let n = 0;
    if (!have)
        return { node: el('p', 'rs-line rest-hd-no', 'Костей хитов не осталось: вернутся после долгого отдыха.'), n: () => 0 };
    const row = el('div', 'fx-row rest-hd');
    const minus = btn('cond-b fx-b', () => step(-1));
    minus.textContent = '−';
    minus.setAttribute('aria-label', 'Бросить на одну кость хитов меньше');
    const plus = btn('cond-b fx-b', () => step(1));
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Бросить на одну кость хитов больше');
    const t = el('span', 'rest-hd-t');
    t.append(el('b', '', 'Кости хитов'), el('small', 'rest-hd-of', `есть ${left.map((x) => `${x.n}к${x.d}`).join(', ')}, к каждой ${signed((_b = (_a = s.mod) === null || _a === void 0 ? void 0 : _a.con) !== null && _b !== void 0 ? _b : 0)}`));
    const num = el('b', 'rest-hd-n');
    num.setAttribute('aria-live', 'polite');
    row.append(t, minus, num, plus);
    const step = (d) => {
        n = Math.max(0, Math.min(have, n + d));
        num.textContent = String(n);
        num.setAttribute('aria-label', `Бросить костей хитов: ${n}`);
        minus.disabled = !n;
        plus.disabled = n >= have;
    };
    step(0);
    return { node: row, n: () => n };
}
export function restSheet(ctx, note) {
    const again = (kind, no) => restSheet(ctx, { kind, no });
    ctx.drawer.show({
        title: 'Отдых', body: (box) => {
            var _a, _b;
            const root = el('div', 'nw rs');
            root.dataset.stay = '';
            const tiles = el('div', 'nw-tiles');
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
                const tile = btn('nw-tile rs-tile', () => pick(r.kind));
                tile.dataset.rest = r.kind;
                const w = el('span', 'nw-t');
                w.append(el('b', 'nw-n', r.tile), el('span', 'nw-g', r.span));
                tile.append(lineIcon(`rest-${r.kind}`, 'nw-ic'), w);
                tiles.append(tile);
                const pane = restPane(ctx, r, (note === null || note === void 0 ? void 0 : note.kind) === r.kind ? note.no : undefined, (no) => again(r.kind, no));
                panes.append(pane);
                all.push({ kind: r.kind, tile, pane });
            }
            root.append(tiles, panes);
            box.append(root);
            pick((note === null || note === void 0 ? void 0 : note.kind) || 'short');
            if ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen)
                root.append(prepRow(ctx, false, (res) => { ctx.redraw(); if (res.no)
                    again('long', res.no);
                else
                    ctx.drawer.hide(); }));
            modesBlock(ctx, box);
            if (!((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.turn))
                timeBlock(ctx, box);
        },
    });
}
function prepRow(ctx, rest, done) {
    const row = el('div', 'fx-row rest-prep');
    const t = el('span', 'rest-hd-t');
    const have = prepPlan(ctx.hero, ctx.rules).map((p) => `${p.have.length} из ${p.max}`).join(', ');
    t.append(el('b', '', 'Заклинания на день'), el('small', 'rest-hd-of', rest ? `останутся прежние, ${have}` : `${have}, сменить можно до боя, первой ячейки и короткого отдыха`));
    const b = btn('nw-b', () => prepSheet(ctx, { rest, done }));
    b.textContent = 'Сменить';
    b.setAttribute('aria-label', 'Сменить заклинания на день');
    row.append(t, b);
    return row;
}
function restPane(ctx, r, no0, again) {
    var _a;
    const pane = el('div', 'nw-pane ft-act rest-kind');
    pane.dataset.rest = r.kind;
    const h = el('div', 'nw-h');
    const name = el('h3', 'rest-h');
    name.append(nameNode(r.n));
    h.append(name);
    pane.append(h);
    const gain = restGain(ctx, r.kind);
    const no = no0 || gain.no;
    if (no && STOP.includes(no.code)) {
        const out = el('div', 'ft-note rest-no');
        noLine(ctx, out, no, () => again());
        pane.append(out);
        return pane;
    }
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
    const hd = r.kind === 'short' ? hdPick(ctx) : null;
    if (hd)
        pane.append(hd.node);
    const after = (res) => {
        ctx.redraw();
        if (res.no) {
            again(res.no);
            return;
        }
        ctx.drawer.hide();
    };
    if (r.kind === 'long' && !((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.prepOpen) && ctx.sheet.spellcasting.some((x) => x.prep))
        pane.append(prepRow(ctx, true, after));
    const go = btn('go', () => {
        var _a, _b;
        if (r.kind !== 'short') {
            after(ctx.play({ t: 'rest.long' }));
            return;
        }
        const n = (hd === null || hd === void 0 ? void 0 : hd.n()) || 0;
        const res = ctx.play({ t: 'rest.short', ...(n ? { hd: n } : {}) }, () => ctx.redraw());
        after(res);
        if ((_a = res.out) === null || _a === void 0 ? void 0 : _a.rested)
            (_b = ctx.trayTotal) === null || _b === void 0 ? void 0 : _b.call(ctx, { total: res.out.rested.healed });
    });
    go.textContent = r.go;
    h.append(go);
    if (no) {
        const out = el('div', 'ft-note rest-no');
        noLine(ctx, out, no, () => again());
        pane.append(out);
    }
    return pane;
}
