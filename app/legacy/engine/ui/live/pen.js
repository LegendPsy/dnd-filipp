// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/pen.js
import { el } from '../tabs/parts.js';
import { mix, seen } from './kit.js';
export function trace(svg, host) {
    let tmp = null;
    if (!svg.isConnected && host) {
        tmp = el('div');
        tmp.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none';
        tmp.append(svg);
        host.append(tmp);
    }
    const vb = (svg).viewBox.baseVal, W = vb.width, H = vb.height;
    const parts = [];
    for (const n of ([...svg.querySelectorAll('path, circle, ellipse, text')])) {
        const cs = getComputedStyle(n), num = (k) => parseFloat(n.getAttribute(k) || '0');
        if (cs.display === 'none')
            continue;
        const b = n.getBBox(), t = n.tagName;
        let d = null;
        if (t === 'path')
            d = new Path2D(n.getAttribute('d') || '');
        else if (t !== 'text') {
            d = new Path2D();
            d.ellipse(num('cx'), num('cy'), num('r') || num('rx'), num('r') || num('ry'), 0, 0, 6.2832);
        }
        const paint = (c, o) => (c === 'none' ? '' : c.replace(/^rgb\((.*)\)$/, `rgba($1, ${o || 1})`));
        parts.push({ d, txt: t === 'text' ? n.textContent || '' : '', font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, tx: num('x'), ty: num('y'),
            fill: paint(cs.fill, cs.fillOpacity), stroke: paint(cs.stroke, cs.strokeOpacity), lw: parseFloat(cs.strokeWidth) || 1, dash: cs.strokeDasharray === 'none' ? [] : cs.strokeDasharray.split(/[ ,]+/).map(parseFloat),
            a: parseFloat(cs.opacity), c: n.getAttribute('class') || '', len: d && 'getTotalLength' in n ? (n).getTotalLength() : 0, x: b.x + b.width / 2, y: b.y + b.height / 2 });
    }
    tmp === null || tmp === void 0 ? void 0 : tmp.remove();
    return {
        w: W, h: H, parts,
        draw(g, x, y, w, o = {}) {
            var _a, _b, _c;
            const k = w / W;
            if (k <= .01)
                return;
            g.save();
            g.translate(x, y);
            g.rotate(o.a || 0);
            g.scale(k * ((_a = o.sx) !== null && _a !== void 0 ? _a : 1), k * ((_b = o.sy) !== null && _b !== void 0 ? _b : 1));
            g.translate(-W / 2, -H / 2);
            g.lineJoin = g.lineCap = 'round';
            const base = g.globalAlpha * ((_c = o.alpha) !== null && _c !== void 0 ? _c : 1);
            const all = parts.map((p, i) => { var _a; return ([p, (_a = o.each) === null || _a === void 0 ? void 0 : _a.call(o, p, i)]); });
            const put = (p, u, f) => {
                var _a, _b, _c;
                g.save();
                if (u) {
                    g.translate(p.x + (u.dx || 0), p.y + (u.dy || 0));
                    g.rotate(u.a || 0);
                    g.scale((_a = u.sx) !== null && _a !== void 0 ? _a : 1, (_b = u.sy) !== null && _b !== void 0 ? _b : 1);
                    g.translate(-p.x, -p.y);
                }
                g.globalAlpha = base * p.a * ((_c = u === null || u === void 0 ? void 0 : u.alpha) !== null && _c !== void 0 ? _c : 1);
                f();
                g.restore();
            };
            if (o.rim !== false)
                for (const [p, u] of all)
                    if (p.d && p.fill && u !== null)
                        put(p, u, () => { g.strokeStyle = 'rgba(18, 13, 21, .6)'; g.lineWidth = p.lw + 3 / Math.max(.4, k); g.stroke((p.d)); });
            for (const [p, u] of all) {
                if (u === null)
                    continue;
                put(p, u, () => {
                    var _a;
                    if (p.txt) {
                        g.font = p.font;
                        g.textAlign = 'center';
                        g.textBaseline = 'alphabetic';
                        g.fillStyle = (u === null || u === void 0 ? void 0 : u.fill) || p.fill;
                        g.fillText(p.txt, p.tx, p.ty);
                        return;
                    }
                    const d = (p.d), fill = (u === null || u === void 0 ? void 0 : u.fill) || p.fill, stroke = (u === null || u === void 0 ? void 0 : u.stroke) || p.stroke;
                    if (fill) {
                        g.fillStyle = fill;
                        g.fill(d);
                    }
                    if (stroke && ((_a = u === null || u === void 0 ? void 0 : u.grow) !== null && _a !== void 0 ? _a : 1) > 0) {
                        if ((u === null || u === void 0 ? void 0 : u.grow) !== undefined && u.grow < 1)
                            g.setLineDash([p.len * u.grow, p.len * 2]);
                        else if (p.dash.length)
                            g.setLineDash(p.dash);
                        if (u === null || u === void 0 ? void 0 : u.glow) {
                            g.strokeStyle = u.glow;
                            g.lineWidth = p.lw * 3.2;
                            g.stroke(d);
                        }
                        g.strokeStyle = stroke;
                        g.lineWidth = p.lw;
                        g.stroke(d);
                    }
                });
            }
            g.restore();
        },
    };
}
export const OWN = '.ps-bar, .ft-now, .vit-ac, .tk-slot, .sheet-pane .ft-card';
export const barOf = (app, q) => { var _a; return (((_a = seen(app, `.ps-bar ${q}`)) === null || _a === void 0 ? void 0 : _a.closest('.ps-bar')) || null); };
export const spot = (S, n, x, y) => (n && n.getClientRects().length ? S.at(n) : { x, y, l: x - 24, t: y - 24, w: 48, h: 48 });
export function inside(bar, n) {
    if (!bar || !n)
        return null;
    const a = bar.getBoundingClientRect(), b = n.getBoundingClientRect();
    return { dx: b.left - a.left + b.width / 2, dy: b.top - a.top + b.height / 2, w: b.width, h: b.height };
}
export const spotIn = (S, bar, p) => { const b = spot(S, bar, S.w / 2, S.h * .7); return p ? { x: b.l + p.dx, y: b.t + p.dy, w: p.w, h: p.h } : { x: b.x, y: b.y, w: 28, h: 28 }; };
export const arc = (a, b, q, up) => ({ x: mix(a.x, b.x, q), y: mix(a.y, b.y, q) - Math.sin(q * Math.PI) * up });
export function dusk(S, a, rgb = '9, 11, 30') { if (a <= .004)
    return; S.g.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`; S.g.fillRect(0, 0, S.w, S.h); }
export const began = ({ a, b }, id) => { var _a, _b; const was = new Set((((_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).map((x) => x.id)); return (((_b = b.hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).find((x) => id.test(x.id) && !was.has(x.id)) || null; };
export const over = ({ a, b }, id) => began({ a: b, b: a, cmds: [], app: (null), rules: null }, id);
export const used = ({ cmds }, id) => cmds.find((c) => c.t === 'use' && id.test(c.act || '')) || null;
export const tileOfItem = (app, uid) => (uid ? seen(app, `.sheet-pane .ft-card:is([data-uid="${uid}"], [data-atk="${uid}"])`) : null);
export function glow(S, x, y, r, rgb, a = 1) { S.light(x, y, r * 3.6, .5 * a, rgb); S.g.globalAlpha = a; S.g.fillStyle = `rgb(${rgb})`; S.g.beginPath(); S.g.arc(x, y, r, 0, 6.29); S.g.fill(); S.g.fillStyle = '#fff'; S.g.beginPath(); S.g.arc(x, y, r * .5, 0, 6.29); S.g.fill(); S.g.globalAlpha = 1; }
export function iconPen(S, ic) {
    const n = el('i', `bg-ic it-${ic}`);
    S.layer.append(n);
    const cs = getComputedStyle(n), m = [cs.maskImage, (cs).webkitMaskImage, cs.getPropertyValue('--ic-m')].find((x) => x === null || x === void 0 ? void 0 : x.includes('svg+xml')) || '';
    n.remove();
    if (!m.includes('svg+xml'))
        return null;
    const d = new DOMParser().parseFromString(decodeURIComponent(m.slice(m.indexOf(',') + 1).replace(/["')]*$/, '').replace(/\\"/g, '"')), 'image/svg+xml').documentElement;
    return d.tagName === 'svg' ? trace((document.importNode(d, true)), S.layer) : null;
}
