// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/panel.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, nowRow, tiles, oldParts, holdParts, can } from './kit.js';
import { OWN, metaOwn, metaWay } from './panel-own.js';
import { HOLDS, PART_AFTER, PART_WAYS } from './parts/index.js';
import { KIN_ACTS, QUIET } from './item-kin.js';
import { kinOf } from './kin-way.js';
import { put, stay } from './stay.js';
import { sceneOf, world, start, ghosts, field } from './holds/index.js';
import { ASTRAL } from '../../core/places.js';
import { kinId } from '../../format/kin.js';
const HEAD = '.m2-gh, .tk-slot';
const PARTS = '.ft-card[data-tile], .m2-gh', AURA = '#9fe3cf';
const acts = (f) => { var _a; return (((_a = f.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((x) => x.src !== 'other'); };
export const holdsLife = (cmd, rules) => { var _a, _b; const s = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' && !!HOLDS[cmd.spell] && rules.spells.get(cmd.spell); return !!s && !!(s.thp || ((_b = (_a = s.eff) === null || _a === void 0 ? void 0 : _a.pick) === null || _b === void 0 ? void 0 : _b.some((x) => { var _a; return x.id === ((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.way) && x.thp; }))); };
export const counts = (cmd, rules) => {
    var _a, _b, _c, _d, _e;
    if (holdsLife(cmd, rules) || ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' && PART_AFTER.has(cmd.spell)))
        return true;
    const id = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' ? cmd.spell : (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' ? cmd.act : '', s = !!PART_WAYS[id] && (cmd.t === 'cast' ? rules.spells.get(id) : (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a);
    if (s && cmd.t === 'cast' && s.dmg && s.time !== 'reaction' && ((s.eff && !s.eff.pick) || ((_b = s.on) === null || _b === void 0 ? void 0 : _b.eff)))
        return true;
    return !!s && !!(s.roll || s.thp || s.hurts || (s.summon && s.dmg) || (s.dmg && ((_c = s.eff) === null || _c === void 0 ? void 0 : _c.dur) === 'inst') || (cmd.t === 'use' && s.eff && s.dmg) || /d\d/.test(((_d = s.use) === null || _d === void 0 ? void 0 : _d.rests) || '') || s.hook === 'contest' || /d\d/.test(((_e = s.give) === null || _e === void 0 ? void 0 : _e.n) || '') || goesOn(s));
};
export const strikes = (cmd, rules) => { var _a; return (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' && PART_AFTER.has(cmd.spell) && !!((_a = rules.spells.get(cmd.spell)) === null || _a === void 0 ? void 0 : _a.atk); };
export const landed = (cmd) => cmd.t === 'attack' && (cmd.mode === 'dmg' || cmd.mode === 'crit');
const goesOn = (s) => !!(s.check || s.grant || bare(s));
const bare = (s) => !!s.atk && ![s.dmg || []].flat().length;
export const lends = (cmd, rules) => { var _a; const a = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && PART_WAYS[cmd.act] && ((_a = rules.acts.get(cmd.act)) === null || _a === void 0 ? void 0 : _a.a); return !!(a && a.grant && !a.eff); };
export const oneBlow = (cmd, rules) => lends(cmd, rules) && !(rules.acts.get(cmd.act).a.grant.n > 1);
export const quit = (cmds, id) => cmds.some((c) => c.t === 'act.end' && c.id === id);
export const waits = (cmd, rules, b, next) => {
    var _a, _b, _c;
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast')
        return !!((_a = rules.spells.get(cmd.spell)) === null || _a === void 0 ? void 0 : _a.rep) && counts(cmd, rules) && acts(b).some((x) => x.id === cmd.spell);
    const a = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && PART_WAYS[cmd.act] && ((_b = rules.acts.get(cmd.act)) === null || _b === void 0 ? void 0 : _b.a);
    return !!a && goesOn(a) && !quit(next, cmd.act) && (!!((_c = a.eff) === null || _c === void 0 ? void 0 : _c.once) || bare(a) || (!!a.check && !a.eff) || lends(cmd, rules) || acts(b).some((x) => x.id === cmd.act));
};
export const spent = (a, b, cmds, id) => !!cmds.length && !quit(cmds, id) && acts(a).some((x) => x.id === id) && !acts(b).some((x) => x.id === id);
const gives = (x) => { var _a; return (((_a = x === null || x === void 0 ? void 0 : x.a.eff) === null || _a === void 0 ? void 0 : _a.acts) || []).map((y) => y.id); };
export const giver = (host, rules, id) => {
    for (const [k, x] of (rules === null || rules === void 0 ? void 0 : rules.acts) || [])
        if (k !== id && gives(x).includes(id) && tileFor(host, k))
            return k;
    for (const [k, a] of (rules === null || rules === void 0 ? void 0 : rules.spells) || [])
        if (gives({ a }).includes(id) && tileFor(host, k))
            return k;
    return '';
};
export const standIn = (host, rules, id, own = id) => {
    var _a;
    if (tileFor(host, own))
        return own;
    return giver(host, rules, id) || gives((_a = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _a === void 0 ? void 0 : _a.get(id)).find((k) => tileFor(host, k)) || own;
};
const poolOf = (host, a, b) => { var _a, _b; const A = ((_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.res) || {}, B = ((_b = b.hero.state) === null || _b === void 0 ? void 0 : _b.res) || {}, all = Object.keys(B).filter((k) => (B[k] || 0) > (A[k] || 0)); return all.find((k) => tileFor(host, k)) || all[0] || ''; };
export const gone = (b, cmd) => { var _a; return cmd.t === 'use' && !!PART_WAYS[cmd.act] && !((_a = b.sheet.acts) === null || _a === void 0 ? void 0 : _a.some((x) => x.id === cmd.act)); };
export const held = (f, id) => {
    var _a, _b;
    const o = (_a = acts(f).find((x) => x.id === id)) === null || _a === void 0 ? void 0 : _a.opts, who = (((_b = f.hero.state) === null || _b === void 0 ? void 0 : _b.sum) || []).filter((x) => x.via === id);
    return who.length ? { ...o, creature: who.map((x) => kinId(x.id)), ...(who[0].as && { as: who[0].as }), ...(who[0].pick && { pick: who[0].pick }) } : o;
};
export const bleeds = (cmd, rules) => {
    var _a;
    const own = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' ? PART_WAYS[cmd.spell] && rules.spells.get(cmd.spell) : (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && PART_WAYS[cmd.act] && ((_a = rules.acts.get(cmd.act)) === null || _a === void 0 ? void 0 : _a.a);
    return !!(own && (own.hurts || own.takes));
};
export const metaIn = (cmd, dice) => { var _a; return ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'cast' && !dice && [...(cmd.meta || []), ...(((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || [])].find((m) => PART_WAYS[`mm-${m}`])) || ''; };
export function deedOf(a, b, cmd, dice = false) {
    var _a, _b;
    if ((_a = cmd === null || cmd === void 0 ? void 0 : cmd.opts) === null || _a === void 0 ? void 0 : _a.creature)
        cmd = { ...cmd, opts: { ...cmd.opts, creature: kinId(cmd.opts.creature) } };
    const d = happened(a, b, cmd);
    if (d && d.kind !== 'hold' && (QUIET.has(d.id) || (cmd.t === 'use' && QUIET.has(cmd.act))))
        return null;
    const meta = d && d.kind !== 'back' ? metaIn(cmd, dice) : '';
    const way = (_b = cmd === null || cmd === void 0 ? void 0 : cmd.opts) === null || _b === void 0 ? void 0 : _b.withWay, kin = d ? kinOf(b.hero, d.id) : undefined;
    return d && meta ? { ...d, meta, ...(way && { opts: { ...d.opts, withWay: way } }) } : d && kin ? { ...d, opts: { ...d.opts, kin } } : d;
}
const fell = (b, cmd) => { var _a, _b; const e = cmd.t === 'use' && ((_a = b.hero.log) === null || _a === void 0 ? void 0 : _a.findLast((x) => x.of === cmd.act && x.kind === 'die')); return e ? { ...cmd.opts, total: e.total, lv: (((_b = b.hero.build) === null || _b === void 0 ? void 0 : _b.lv) || []).map((x) => x.cls) } : cmd.opts; };
function happened(a, b, cmd) {
    var _a, _b, _c, _d, _e;
    const was = ((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.conc) === null || _b === void 0 ? void 0 : _b.id) || '', now = ((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.conc) === null || _d === void 0 ? void 0 : _d.id) || '';
    if (now && now !== was)
        return { kind: 'hold', id: now, from: was, opts: held(b, now) };
    const A = acts(a), B = acts(b), fresh = B.find((x) => !A.some((y) => y.id === x.id) && (!cmd.added || x.id === cmd.act));
    if (fresh)
        return { kind: fresh.left === 'roll' ? 'wait' : 'act', id: fresh.id, opts: cmd.added ? { ...cmd.opts, ...fresh.opts } : cmd.act === fresh.id && ((_e = fell(b, cmd)) === null || _e === void 0 ? void 0 : _e.total) !== undefined ? { total: fell(b, cmd).total, ...held(b, fresh.id) } : held(b, fresh.id) };
    const gone = A.find((x) => x.left === 'roll' && !B.some((y) => y.id === x.id));
    if (gone && cmd.t === 'act.end')
        return { kind: 'back', id: gone.id };
    if (cmd.t === 'cast' || cmd.t === 'use')
        return { kind: 'pay', id: cmd.spell || cmd.act, opts: fell(b, cmd) };
    return null;
}
export const placeOf = (id, at = '') => [id, ...(ASTRAL.includes(id) && id !== ASTRAL[0] ? [ASTRAL[0]] : [])].flatMap((x) => [...['spell', 'act', 'atk'].map((k) => `${at}.ft-card[data-${k}="${CSS.escape(x)}"]`), `${at}.ps-bar[data-act="${CSS.escape(x)}"]`]).join(', ');
export const tileFor = (host, id) => (id ? seen(host, placeOf(id)) || seen(host, `.ft-card[data-does~="${CSS.escape(id)}"]`) : null);
export const named = (host, d, a, b, cmd) => { if (!tileFor(host, d.id) || (cmd.act && tileFor(host, cmd.act)))
    d.pool = cmd.act && tileFor(host, cmd.act) ? cmd.act : poolOf(host, a, b); return tileFor(host, d.pool || d.id); };
export const inView = (host, n) => { var _a, _b; const r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(), v = host.getBoundingClientRect(), low = (_b = (_a = n === null || n === void 0 ? void 0 : n.closest('.mg2-body, .side-body')) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect().bottom) !== null && _b !== void 0 ? _b : v.bottom; return !!r && r.top >= v.top - 4 && r.bottom <= Math.min(v.bottom, low) + 4; };
const cut = (host, n) => { const r = n.getBoundingClientRect(), v = host.getBoundingClientRect(), h = r.height * 2; return !inView(host, n) && r.bottom > v.top - h && r.top < v.bottom + h; };
export function twin(S, n) {
    const pic = n.matches('.ft-card') ? ghosts({ S }, { el: (n), ...S.at(n) })[0] : null;
    if (pic)
        return pic;
    const p = S.at(n), box = document.createElement('div'), c = (n.cloneNode(true));
    box.className = 'live-twin ft-new';
    box.style.cssText = `position:absolute;left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;transform-origin:50% 50%`;
    c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%;margin:0;translate:none;visibility:visible';
    box.append(c);
    S.layer.append(box);
    return box;
}
function paidPip(h, tile) {
    const lit = (l) => (l.flatMap((n) => (n instanceof HTMLElement ? [...(n.matches('.pip') ? [n] : []), ...n.querySelectorAll('.pip')] : [])));
    let own = null;
    for (const x of h.list) {
        const old = lit(x.keep), now = lit(x.mine), i = old.findIndex((p, k) => !p.classList.contains('is-spent') && (!now[k] || now[k].classList.contains('is-spent')));
        if (i < 0 || !old[i].getClientRects().length)
            continue;
        if (x.n.matches(HEAD))
            return old[i];
        if (x.n === tile)
            own = old[i];
    }
    return own || ((tile === null || tile === void 0 ? void 0 : tile.querySelector('.ft-res .pip:not(.is-spent)')) || null);
}
export const jolt = (S, host, c, tile, push = 5) => shove(S, c, { push, far: 90, ms: 260, skip: (x) => x === tile, list: host.matches('.sheet-pane') ? tiles(S.app) : ([...host.querySelectorAll('.ft-card, .m2-gh, .side-lab')]) });
function hoop(g, x, y, r, a, gap, spin, w) {
    for (const [k, col] of ([[2.4, 'rgba(18, 13, 21, .5)'], [1, AURA]])) {
        g.globalAlpha = a;
        g.strokeStyle = col;
        g.lineWidth = w * k;
        g.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
            g.beginPath();
            g.arc(x, y, Math.max(.4, r), spin + i * 2.094 + gap / 3, spin + (i + 1) * 2.094 - gap / 3 + (gap ? 0 : .01));
            g.stroke();
        }
    }
    g.globalAlpha = 1;
}
const markOf = (tile) => ((tile === null || tile === void 0 ? void 0 : tile.querySelector('.ft-conc.is-live, .ft-wait')) || null);
export function hold({ S, g, host, tile, h, d, rules, seat }) {
    const row = h.list.find((x) => x.n === tile), prev = d.from ? tileFor(host, d.from) : null, old = prev && inView(host, prev) ? prev : null;
    const oldMark = old && markOf(old), a = oldMark ? S.at(oldMark) : null, box = S.at(tile), v = S.at(host);
    const lvl = tile.querySelector('.tk-lvl'), pip = lvl ? paidPip(h, tile) : null, from = pip ? S.at(pip) : null;
    const has = (row === null || row === void 0 ? void 0 : row.mine.length) ? (row.mine.flatMap((n) => (n instanceof HTMLElement ? [...n.querySelectorAll('.ft-conc')] : []))[0]) : null;
    const was = (tile.querySelector('.ft-conc')), size = lvl ? 16 : 20, c0 = was ? S.at(was) : { x: box.l + 14, y: box.y };
    const c = seat ? { x: seat.x, y: seat.y } : { x: c0.x, y: c0.y }, k = seat ? 1.7 : size / 24, R = seat ? [15, 10, 4.5] : [8.5 * k, 4.5 * k, 1 * k];
    const home = () => (seat === null || seat === void 0 ? void 0 : seat.n()) || tile, sign = () => { var _a; return (seat ? (((_a = seat.n()) === null || _a === void 0 ? void 0 : _a.querySelector(seat.sign)) || null) : markOf(tile) || has); };
    const GEM = from ? 250 : 0, scene = metaWay(d.meta, sceneOf(d.id, rules));
    const cards = !scene ? [] : seat ? tiles(S.app) : around(host), body = tile.closest('.mg2-body, .side-body');
    const w = scene && world(S, { view: seat ? field(S, tile) : v, page: body && S.at(body), els: cards, from: tile, me: tile, c });
    if (w)
        w.opts = d.opts;
    const play = scene && w ? scene(w) : null;
    const wait = play ? play.ms - 60 : 0;
    const GO = (a ? GEM : Math.max(0, GEM - 110)) + (wait ? wait + (from ? 110 : 0) : 0), LOCK = a ? [GO + 420, GO + 500, GO + 590] : [GO + 330, GO + 420, GO + 530], END = Math.max(LOCK[2] + 330, play && w ? start(w, play, GEM) : 0);
    const fly = pip && twin(S, pip);
    if (fly && from) {
        const to = lvl ? S.at(lvl) : c, dx = to.x - from.x, dy = to.y - from.y, up = -Math.min(26, 10 + Math.abs(dx) * .1);
        S.hide(pip);
        S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .06}px, ${up * .8}px) scale(1.7)`, offset: .3, easing: 'cubic-bezier(.5, 0, 1, .7)' }, { transform: `translate(${dx}px, ${dy}px) scale(1.15) rotate(90deg)` }], { duration: GEM, fill: 'forwards', easing: 'ease-out' });
    }
    let gem = !from, n = 0, left = !a;
    let show = null;
    S.run((t) => {
        var _a;
        if (!gem && t >= GEM) {
            gem = true;
            fly === null || fly === void 0 ? void 0 : fly.remove();
            for (const x of h.list)
                if (x.n.matches(HEAD))
                    x.turn();
            S.move(lvl, [{ filter: 'brightness(3)', transform: 'scale(1.25)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 420, easing: 'ease-out' });
            const p = lvl ? S.at(lvl) : c;
            for (let i = 0; i < 12; i++) {
                const f = rnd(-1.9, 1.9), s = rnd(40, 170);
                S.crumb(p.x, p.y, Math.cos(f) * s, Math.sin(f) * s, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.2, .42) });
            }
        }
        if (a && !left && t >= GO) {
            left = true;
            (_a = h.list.find((x) => x.n === old)) === null || _a === void 0 ? void 0 : _a.turn();
            S.move(old, [{ transform: 'scale(1.03, .94)' }, { transform: 'scale(.99, 1.03)', offset: .5 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
        }
        if (t >= GO && n < 3)
            LOCK.forEach((T, i) => {
                if (a) {
                    const q = part(t, GO + i * 30, T), e = both(q), open = Math.sin(Math.min(1, q * 1.15) * Math.PI);
                    const x = mix(a.x, c.x, e) + Math.sin(e * Math.PI) * (Math.abs(c.x - a.x) < 40 ? 34 : 0), y = mix(a.y, c.y, e) - Math.sin(e * Math.PI) * (Math.abs(c.x - a.x) < 40 ? 0 : 26);
                    hoop(g, x, y, R[i] + open * (15 - i * 4), 1, q < 1 ? open * 1.3 : 0, q * (i % 2 ? -7 : 7), mix(1.6 * k * 2, 1.3, q));
                }
                else {
                    const q = inn(part(t, GO + i * 55, T), 1.7), al = part(t, GO + i * 55, GO + 130 + i * 55);
                    if (al > 0)
                        hoop(g, c.x, c.y, mix(seat ? S.h * .62 : v.w * .62, R[i], q), al * mix(.45, 1, q), (1 - q) * 1.5, (1 - q) * (i % 2 ? -4 : 4), mix(3, seat ? 2 : 1.3, q));
                }
            });
        if (n < 3 && t >= LOCK[n]) {
            if (n === 0) {
                h.drop();
                show = S.hide(sign());
            }
            n++;
            S.move(home(), [{ transform: `scale(${1 - .02 * n}, ${1 - .05 * n})` }, { transform: 'scale(1.01, 1.03)', offset: .5 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
            if (n === 3) {
                show === null || show === void 0 ? void 0 : show();
                jolt(S, host, seat ? S.at(home()) : box, home());
                if (seat)
                    warm(S, home());
                S.move(sign(), [{ scale: '1.7', filter: 'brightness(1.8)' }, { scale: '.9', offset: .45 }, { scale: '1', filter: 'none' }], { duration: 330, easing: 'ease-out' });
                for (let i = 0; i < 14; i++) {
                    const f = rnd(0, 6.28), s = rnd(40, 170);
                    S.crumb(c.x, c.y, Math.cos(f) * s, Math.sin(f) * s, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.25, .5) });
                }
            }
        }
        return t < END;
    });
}
export function rampOf(pip) {
    var _a, _b;
    const cs = pip && getComputedStyle(pip);
    const m = (_b = (_a = ((cs === null || cs === void 0 ? void 0 : cs.backgroundImage.match(/rgba?\([^)]+\)/)) || (cs === null || cs === void 0 ? void 0 : cs.backgroundColor.match(/^rgb\([^)]+\)/)))) === null || _a === void 0 ? void 0 : _a[0].match(/[\d.]+/g)) === null || _b === void 0 ? void 0 : _b.map(Number);
    if (!m)
        return RAMP.gold;
    const c = (k, w) => `rgb(${m.slice(0, 3).map((x) => Math.round((x * (1 - w) + 255 * w) * k)).join()})`;
    return [[.2, c(1, .75)], [.6, c(1, .15)], [1, c(.6, 0)]];
}
const around = (host) => ([...host.querySelectorAll('.ft-card')]).filter((x) => x.getClientRects().length);
function unheld(id, rules) {
    var _a, _b;
    const scene = ((_b = (_a = rules === null || rules === void 0 ? void 0 : rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)) && sceneOf(id, rules);
    return scene ? { still: true, go({ S, host, tile, c, opts }) {
            const body = tile.closest('.mg2-body, .side-body');
            const w = world(S, { view: S.at(host), page: body && S.at(body), els: around(host), from: tile, me: tile, c });
            w.opts = opts;
            const end = start(w, scene(w), S.now);
            return () => S.now < end;
        } } : null;
}
function settle({ S, g, host, tile, h, d, rules }) {
    const row = h.list.find((x) => x.n === tile), pip = paidPip(h, tile), from = pip ? S.at(pip) : null, box = S.at(tile);
    const own = metaOwn(d.meta, OWN[d.id] || (d.kind === 'act' && unheld(d.id, rules)) || undefined) || (d.kind === 'act' ? OWN.any : null), HIT = from ? 360 : 90, ramp = rampOf(pip);
    const to = { x: box.l + 14, y: box.y };
    const fly = pip && twin(S, pip);
    if (fly && from) {
        const dx = to.x - from.x, dy = to.y - from.y;
        S.hide(pip);
        S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .1}px, -20px) scale(2.1) rotate(-30deg)`, offset: .32, easing: 'ease-in-out' }, { transform: `translate(${dx * .86}px, ${dy - 25}px) scale(2.5) rotate(-190deg)`, offset: .76, easing: 'cubic-bezier(.7, 0, 1, .6)' }, { transform: `translate(${dx}px, ${dy}px) scale(1.3) rotate(-360deg)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' });
    }
    let hit = false;
    let more;
    S.run((t) => {
        if (!hit && t >= HIT) {
            hit = true;
            fly === null || fly === void 0 ? void 0 : fly.remove();
            for (const x of h.list)
                x.turn();
            row === null || row === void 0 ? void 0 : row.turn();
            const m = markOf(tile), c = m ? S.at(m) : { ...to, l: to.x, t: to.y, w: 0, h: 0 };
            if (!(own === null || own === void 0 ? void 0 : own.still)) {
                S.move(tile, [{ transform: 'rotate(-2.2deg) scale(.95, .9)' }, { transform: 'rotate(1deg) scale(1.015, 1.03)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                jolt(S, host, c, tile, 7);
            }
            S.move(m, [{ scale: '1.5', filter: 'brightness(2)' }, { scale: '.86', offset: .4 }, { scale: '1', filter: 'none' }], { duration: 320, easing: 'ease-out' });
            if (from)
                for (let i = 0; i < 16; i++) {
                    const f = rnd(-Math.PI, .4), s = rnd(50, 210);
                    S.crumb(c.x, c.y, Math.cos(f) * s, Math.sin(f) * s, { ramp, r: rnd(.5, 1.3), life: rnd(.25, .5) });
                }
            more = own === null || own === void 0 ? void 0 : own.go({ S, g, host, tile, p: S.at(tile), c, ramp, opts: d.opts });
        }
        const on = hit && more ? more(t - HIT) : false;
        return t < HIT + 340 || on !== false;
    });
}
function undo({ S, host, tile, h }) {
    const m = markOf(tile), a = m ? S.at(m) : null, HIT = 330;
    const fly = m && twin(S, m.querySelector('.pip') || m);
    if (m)
        S.hide(m);
    const slot = (h.list.map((x) => {
        const pips = (l) => (l.flatMap((n) => (n instanceof HTMLElement ? [...n.querySelectorAll('.pip')] : [])).filter((p) => !p.closest('.ft-wait')));
        const old = pips(x.keep), now = pips(x.mine), i = old.findIndex((p, k) => p.classList.contains('is-spent') && now[k] && !now[k].classList.contains('is-spent'));
        return i >= 0 && old[i].getClientRects().length ? old[i] : undefined;
    }).find(Boolean)), box = S.at(tile), b = slot ? S.at(slot) : { x: box.l + box.w - 14, y: box.y }, ramp = rampOf((m === null || m === void 0 ? void 0 : m.querySelector('.pip')) || null);
    if (fly && a) {
        const dx = b.x - a.x, dy = b.y - a.y;
        S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .12}px, -18px) scale(1.5) rotate(60deg)`, offset: .3, easing: 'ease-in-out' }, { transform: `translate(${dx}px, ${dy}px) scale(.8) rotate(360deg)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' });
    }
    let hit = false;
    S.run((t) => {
        if (!hit && t >= HIT) {
            hit = true;
            fly === null || fly === void 0 ? void 0 : fly.remove();
            h.drop();
            S.move(tile, [{ transform: 'rotate(1.4deg) scale(.98)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
            jolt(S, host, { ...box, ...b }, tile, 3);
            for (let i = 0; i < 8; i++) {
                const f = rnd(-Math.PI, 0), s = rnd(30, 120);
                S.crumb(b.x, b.y, Math.cos(f) * s, Math.sin(f) * s, { ramp, r: rnd(.4, .9), life: rnd(.18, .36) });
            }
        }
        return t < HIT + 240;
    });
}
function pay({ S, g, host, tile, h, d }) {
    const pip = paidPip(h, tile), from = pip ? S.at(pip) : null, box = S.at(tile), HIT = from ? 260 : 40, OUT = HIT + (from ? 130 : 30), ramp = rampOf(pip), own = metaOwn(d.meta, OWN[d.id]);
    const lvl = tile.querySelector('.tk-lvl'), to = lvl ? S.at(lvl) : { x: box.x, y: box.y }, dx = to.x - ((from === null || from === void 0 ? void 0 : from.x) || 0), dy = to.y - ((from === null || from === void 0 ? void 0 : from.y) || 0);
    const fly = pip && twin(S, pip);
    S.hide(pip);
    if (fly)
        S.move(fly, [{ transform: 'none' }, { transform: `translate(${dx * .06}px, -18px) scale(1.8)`, offset: .35, easing: 'cubic-bezier(.5, 0, 1, .7)' }, { transform: `translate(${dx}px, ${dy}px) scale(1)` }], { duration: HIT, fill: 'forwards', easing: 'ease-out' });
    let hit = false, gone = false;
    let more;
    S.run((t) => {
        if (!hit && t >= HIT) {
            hit = true;
            fly === null || fly === void 0 ? void 0 : fly.remove();
            h.drop();
            if (!(own === null || own === void 0 ? void 0 : own.still))
                S.move(tile, [{ transform: 'none' }, { transform: 'scale(.94, .84)', offset: .35 }, { transform: 'scale(1.03, 1.08)', offset: .6 }, { transform: 'none' }], { duration: 370, easing: 'ease-out' });
        }
        if (!gone && t >= OUT) {
            gone = true;
            const p = S.at(tile);
            more = own === null || own === void 0 ? void 0 : own.go({ S, g, host, tile, p, c: { ...p, ...to }, ramp, opts: d.opts });
            if (!own) {
                jolt(S, host, box, tile);
                warm(S, tile);
                for (let i = 0; i < 26; i++)
                    S.crumb(rnd(box.l + 8, box.l + box.w - 8), box.t + 3, rnd(-50, 50), rnd(-330, -90), { ramp, r: rnd(.5, 1.4), fall: 260, life: rnd(.3, .6) });
            }
        }
        const on = gone && more ? more(t - OUT) : false;
        return t < OUT + 260 || on !== false;
    });
}
export const SCENE = { hold, wait: settle, act: settle, back: undo, pay };
export function mountPanelLive(app, { panels, busy, big, rules: known, wide }) {
    let cur = null;
    let inside = false;
    const PAGE = '.sheet-pane, .side-layer, .mg-layer';
    let mine = null;
    let last = null;
    const panel = () => { const l = panels(); return mine && l.includes(mine) ? mine : l[0] || null; };
    app.addEventListener('click', (e) => { var _a, _b; const to = (e.target), n = ((_a = to.closest) === null || _a === void 0 ? void 0 : _a.call(to, '.ft-card')); if ((_b = to.closest) === null || _b === void 0 ? void 0 : _b.call(to, PAGE))
        last = n; if (n === null || n === void 0 ? void 0 : n.closest(PAGE)) {
        mine = panels().find((x) => x.contains(n)) || null;
        inside = !!mine;
    } }, true);
    const end = () => { var _a; const c = cur; if (!c)
        return; cur = null; (_a = c.h) === null || _a === void 0 ? void 0 : _a.drop(); delete app.dataset.livePanel; for (const f of c.after)
        f(); };
    return {
        get owns() { return !!cur; },
        get shares() { return !!(cur === null || cur === void 0 ? void 0 : cur.both); },
        get holds() { return (cur === null || cur === void 0 ? void 0 : cur.d.kind) === 'hold'; },
        take(a, b, cmd, dice) {
            var _a, _b, _c, _d, _e;
            const rules = known === null || known === void 0 ? void 0 : known();
            if (cur && !cur.on && busy() && (cur.cmd.added ? !cmd.added : cmd.t !== 'use' && waits(cur.cmd, rules, b, [cmd]))) {
                if (cmd.t === 'attack') {
                    cur.blow = true;
                    cur.hit = landed(cmd);
                }
                (_a = cur.h) === null || _a === void 0 ? void 0 : _a.drop();
                cur.h = null;
                return;
            }
            if (cur && !cur.on && strikes(cur.cmd, rules) && cmd.t === 'attack') {
                cur.hit = landed(cmd);
                (_b = cur.h) === null || _b === void 0 ? void 0 : _b.drop();
                cur.h = null;
                return;
            }
            if ((cur === null || cur === void 0 ? void 0 : cur.late) && !cur.on && ((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.conc) === null || _d === void 0 ? void 0 : _d.id) === cur.d.id) {
                (_e = cur.h) === null || _e === void 0 ? void 0 : _e.drop();
                cur.h = null;
                return;
            }
            end();
            const host = panel();
            if (!host || !can() || a.hero === b.hero)
                return;
            const d = deedOf(a, b, cmd, dice);
            if (!d)
                return;
            const late = dice && !counts(cmd, rules);
            if (late && !(d.kind === 'hold' && (!(wide === null || wide === void 0 ? void 0 : wide()) || !nowRow(app))))
                return;
            let own = named(host, d, a, b, cmd);
            const by = !own && last && host.contains(last) && PART_WAYS[d.id] ? last.dataset.act || last.dataset.spell || '' : '';
            if (by)
                own = tileFor(host, d.pool = by);
            if (cmd.added && !(own && inView(host, own)) && tileFor(host, cmd.with))
                own = tileFor(host, d.pool = cmd.with);
            const more = own ? big(a, b, cmd, host) : '';
            if (!own || more === 'sheet')
                return;
            if (gone(b, cmd) && !KIN_ACTS.has(cmd.act) && !giver(host, rules, cmd.act) && nowRow(app))
                return;
            if ((wide === null || wide === void 0 ? void 0 : wide()) && !inside)
                return;
            const pressed = !!last && ['spell', 'act', 'atk'].every((k) => (last === null || last === void 0 ? void 0 : last.dataset[k]) === own.dataset[k]);
            if ((wide === null || wide === void 0 ? void 0 : wide()) && pressed && cut(host, own))
                own.scrollIntoView({ block: 'nearest' });
            if ((wide === null || wide === void 0 ? void 0 : wide()) && !inView(host, own))
                return;
            const me = cur = { d, cmd, host, late, both: more === 'both', on: (false), hit: false, blow: false, was: oldParts(host, PARTS), left: gone(b, cmd) ? stay(host, own) : null, h: (null), after: ([]) };
            app.dataset.livePanel = d.kind;
            let clear = 0;
            const tick = () => {
                if (cur !== me)
                    return;
                if (panel() !== host || !app.isConnected) {
                    end();
                    return;
                }
                if (!me.h)
                    me.h = holdParts(host, me.was, PARTS);
                clear = busy() ? 0 : clear + 1;
                if (clear < 2) {
                    requestAnimationFrame(tick);
                    return;
                }
                if ((strikes(cmd, rules) || (me.blow && oneBlow(cmd, rules))) && !me.hit) {
                    end();
                    return;
                }
                const back = me.left && !tileFor(host, cmd.act) ? put(host, me.left) : null;
                if (back)
                    me.after.unshift(back.drop);
                const tile = (back === null || back === void 0 ? void 0 : back.n) || tileFor(host, standIn(host, rules, d.id, d.pool || d.id));
                if (tile && pressed && cut(host, tile))
                    tile.scrollIntoView({ block: 'nearest' });
                if (!tile || !inView(host, tile)) {
                    end();
                    return;
                }
                me.on = true;
                const S = stage(app, { end });
                S.layer.classList.add('is-panel');
                const run = S.run;
                S.run = (step) => run((t, dt) => { if (tile.isConnected)
                    return step(t, dt); S.end(); return false; });
                const v = S.at(host);
                S.layer.style.clipPath = `inset(${Math.max(0, v.t)}px ${Math.max(0, S.w - v.l - v.w)}px 0 ${Math.max(0, v.l)}px)`;
                SCENE[d.kind]({ S, g: S.g, host, tile, h: me.h, d, rules });
            };
            requestAnimationFrame(tick);
        },
        drop: end,
    };
}
