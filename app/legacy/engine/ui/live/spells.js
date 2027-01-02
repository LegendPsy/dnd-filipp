// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/spells.js
import { roman } from '../words.js';
import { PART_WAYS } from './parts/index.js';
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, seen, tiles, oldParts, holdParts } from './kit.js';
import { gem, pipsChanged } from './magic.js';
import { quill } from './goods.js';
const used = (s) => { var _a, _b; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.slots) === null || _b === void 0 ? void 0 : _b.used) || {}); };
const ROWS = '.tk-slot, .ft-card[data-act]';
export const slotBack = {
    id: 'spells.slot', more: true,
    when: ({ a, b, cmds }) => {
        const c = cmds.find((x) => x.t === 'slot.set' || x.t === 'use');
        if (!c || PART_WAYS[c.act] || cmds.some((x) => x.t.startsWith('rest.')))
            return null;
        const x = used(a), y = used(b), now = Object.keys(x).filter((l) => (y[l] || 0) < x[l]).map((l) => ({ lvl: l, n: x[l] - (y[l] || 0) }));
        return now.length ? { now, act: c.act || '' } : null;
    },
    pre: ({ app }) => oldParts(app, ROWS),
    post: ({ app }, { now, act }, was) => {
        if (!seen(app, '.tk-slot'))
            return null;
        const h = holdParts(app, was, ROWS);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = act ? seen(app, `.ft-card[data-act="${act}"]`) : null, from = tile && S.at(tile);
                const list = [];
                for (const { lvl, n } of now) {
                    const row = h.list.find((x) => x.n.dataset.lvl === lvl), live = seen(app, `.tk-slot[data-lvl="${lvl}"]`);
                    if (!row || !live)
                        continue;
                    const ids = pipsChanged(row).slice(0, n);
                    for (const i of ids) {
                        const spots = live.querySelectorAll('.pip'), r = S.at(spots[Math.min(i, spots.length - 1)] || live), at = list.length * 130;
                        list.push({ x: r.x, y: r.y, w: Math.min(12, r.w), at, row, done: false, dust: Array.from({ length: 16 }, () => { const a = rnd(0, 6.28), d = rnd(60, 130); return { x: from ? from.x + rnd(-.5, .5) * from.w : r.x + Math.cos(a) * d, y: from ? from.y + rnd(-.4, .4) * from.h : r.y + 70 + Math.sin(a) * d, d: rnd(0, 180), r: rnd(1, 2.5), k: rnd(-40, 40) }; }) });
                    }
                }
                if (!list.length) {
                    h.drop();
                    return;
                }
                S.when(20, () => press(S, tile, .7));
                const FORM = 420, HANG = 560, HIT = 720, last = list[list.length - 1].at + HIT;
                S.run((t) => {
                    for (const c of list) {
                        const s = t - c.at, hx = clamp(c.x + (list.filter((x) => x.row === c.row).indexOf(c)) * 38, 40, S.w - 40), hy = c.y + 74;
                        if (s < 0)
                            continue;
                        for (const d of c.dust) {
                            const q = inn(part(s, d.d, d.d + FORM - 160), 1.5);
                            if (q <= 0 || q >= 1)
                                continue;
                            const e = Math.sin(q * Math.PI);
                            g.globalAlpha = Math.min(1, q * 6);
                            g.fillStyle = '#b9f2ff';
                            g.beginPath();
                            g.arc(mix(d.x, hx, q) + e * d.k, mix(d.y, hy, q) - e * 20, d.r, 0, 6.29);
                            g.fill();
                        }
                        g.globalAlpha = 1;
                        if (s < HIT) {
                            const f = inn(part(s, HANG, HIT), 2.2), w = mix(30 * out(part(s, 170, FORM + 40), 1.6), c.w + 1, f);
                            if (w > 1) {
                                S.light(hx, hy, 60, .5 * part(s, 170, FORM) * (1 - f), '150, 236, 255');
                                gem(g, mix(hx, c.x, f), mix(hy, c.y, f) - 6 * Math.sin(part(s, FORM, HANG) * Math.PI), w, .78 * (1 - f), .7 * (1 - part(s, 170, FORM + 60)));
                            }
                        }
                        else if (!c.done) {
                            c.done = true;
                            const rest = list.filter((x) => x.row === c.row && !x.done).length;
                            if (!rest)
                                c.row.turn();
                            press(S, seen(app, `.tk-slot[data-lvl="${c.row.n.dataset.lvl}"]`), .9);
                            for (let i = 0; i < 12; i++) {
                                const a = rnd(-Math.PI, 0), v = rnd(50, 200);
                                S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.2, .42) });
                            }
                            shove(S, c, { push: 5, far: 90, ms: 220, skip: (x) => x.classList.contains('ft-slotbar') });
                        }
                        else {
                            if (list.some((x) => x.row === c.row && !x.done))
                                gem(g, c.x, c.y, c.w, 0);
                            S.light(c.x, c.y, 42, .55 * (1 - part(s, HIT, HIT + 240)), '150, 236, 255');
                        }
                    }
                    if (t >= last)
                        h.drop();
                    return t < last + 250;
                });
            } };
    },
};
function look(app) { const n = app.querySelector('.ft-card-nm') || app, s = getComputedStyle(n); return `600 14px ${s.fontFamily}`; }
function card(g, name, sub, w, h, font, edge) {
    g.shadowColor = 'rgba(5, 4, 8, .6)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 8;
    const c = g.createLinearGradient(0, -h / 2, 0, h / 2);
    c.addColorStop(0, '#3a2f47');
    c.addColorStop(1, '#292234');
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 6);
    g.fillStyle = c;
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = edge;
    g.lineWidth = 1.2;
    g.stroke();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.font = font;
    let size = 14;
    while (size > 9 && g.measureText(name).width > w - 24) {
        size--;
        g.font = font.replace('14px', `${size}px`);
    }
    g.fillStyle = '#f4eefb';
    g.fillText(name, -w / 2 + 12, sub ? -8 : 0);
    if (sub) {
        g.font = font.replace('600 14px', '400 11.5px');
        g.fillStyle = '#b6aac6';
        g.fillText(sub, -w / 2 + 12, 11);
    }
}
const ids = (s) => { var _a; return (Object.values(((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.prep) || {}).flat()); };
export const prepared = {
    id: 'spells.prep',
    when: ({ a, b, cmds }) => { if (!cmds.some((c) => c.t === 'prep.set'))
        return null; const x = ids(a), y = ids(b), off = x.filter((i) => !y.includes(i)), on = y.filter((i) => !x.includes(i)); return off.length || on.length ? { off, on } : null; },
    post: ({ app, rules }, { off, on }) => {
        const word = (id) => { var _a, _b; const s = id && ((_b = (_a = rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id)); return s ? { n: s.n, sub: s.lvl ? `${roman(s.lvl)} круг` : 'заговор' } : null; };
        const list = Array.from({ length: Math.min(4, Math.max(off.length, on.length)) }, (_, i) => ({ a: word(off[i]), b: word(on[i]) }));
        return { go: () => {
                const S = stage(app), g = S.g, font = look(app), W = 164, H = 50, n = list.length, x0 = S.w - W / 2 - 24, mid = S.h * .46;
                const IN = 300, TURN = 320, OUT = 260, STEP = 90, HOLD = IN + 140, BACK = HOLD + TURN + 230, end = BACK + OUT + (n - 1) * STEP;
                const side = tiles(app).map((el) => ({ el, p: S.at(el) }));
                const nudge = (y, px) => { for (const { el, p } of side) {
                    const k = Math.exp(-Math.abs(p.y - y) / 90) * clamp((p.l + p.w) / S.w);
                    if (k > .12)
                        S.move(el, [{ transform: 'none' }, { transform: `translateX(${(px * k).toFixed(1)}px)`, offset: .3 }, { transform: `translateX(${(-px * .3 * k).toFixed(1)}px)`, offset: .65 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                } };
                list.forEach((_, i) => { const y = mid + (i - (n - 1) / 2) * 62; S.when(i * STEP + 20, () => nudge(y, -6)); S.when(BACK + OUT + i * STEP - 20, () => { nudge(y, 7); for (let k = 0; k < 12; k++)
                    S.crumb(S.w - 3, y + rnd(-24, 24), rnd(-190, -40), rnd(-120, 60), { ramp: RAMP.paper, fall: 420, r: rnd(.4, 1.3), life: rnd(.25, .5), len: .006 }); }); });
                S.run((t) => {
                    list.forEach((c, i) => {
                        const s = t - i * STEP, y = mid + (i - (n - 1) / 2) * 62, gone = inn(part(s, BACK, BACK + OUT), 2), q = out(part(s, 0, IN), 2.4);
                        if (s <= 0 || gone >= 1)
                            return;
                        const f = both(part(s, HOLD, HOLD + TURN)), face = f < .5 ? c.a : c.b, sx = Math.max(.02, Math.abs(Math.cos(f * Math.PI))), lift = Math.sin(f * Math.PI);
                        g.save();
                        g.translate(mix(S.w + W / 2 + 14, x0, q) + (S.w + W / 2 + 14 - x0) * gone, y - 9 * lift);
                        g.rotate((1 - q) * .1 - .05 * lift + .06 * gone);
                        g.scale(sx * (1 + .07 * lift), 1 + .07 * lift);
                        if (face)
                            card(g, face.n, face.sub, W, H, font, f < .5 ? 'rgba(190, 176, 208, .4)' : '#5fd8f0');
                        else {
                            g.beginPath();
                            g.roundRect(-W / 2, -H / 2, W, H, 6);
                            g.fillStyle = '#241e2d';
                            g.fill();
                            g.setLineDash([4, 4]);
                            g.strokeStyle = 'rgba(190, 176, 208, .5)';
                            g.lineWidth = 1.2;
                            g.stroke();
                        }
                        if (sx < .16) {
                            g.fillStyle = '#d9c9a4';
                            g.fillRect(-1.2 / sx, -H / 2, 2.4 / sx, H);
                        }
                        g.restore();
                        if (f >= 1 && face && s < BACK)
                            S.light(x0, y, 100, .22 * (1 - part(s, HOLD + TURN, BACK)), '150, 236, 255');
                    });
                    return t < end + 260;
                });
            } };
    },
};
export const copied = {
    id: 'spells.book',
    when: ({ cmds, b }) => { const c = cmds.find((x) => x.t === 'book.copy' && !x.uid); return c && JSON.stringify(b.hero).includes(`"${c.spell}"`) ? { id: c.spell } : null; },
    post: ({ app, rules }, { id }) => {
        var _a, _b;
        const s = (_b = (_a = rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id);
        if (!s)
            return null;
        return { go: () => {
                const S = stage(app), g = S.g, PW = Math.min(150, S.w * .39), PH = PW * 1.34, cx = S.w / 2 - PW * .1, cy = S.h * .46;
                const IN = 360, OPEN = 620, L = OPEN + 120, NAME = 420, SIGN = 520, DONE = L + NAME + SIGN, SHUT = DONE + 330, AWAY = SHUT + 130, END = AWAY + 300;
                const serif = getComputedStyle(app).getPropertyValue('--f-title') || 'Georgia, serif';
                const words = String(s.n).split(' '), rows = ([]);
                g.font = `italic 600 17px ${serif}`;
                const long = Math.max(...words.map((w) => g.measureText(w).width)), pen = `italic 600 ${Math.floor(17 * Math.min(1, (PW - 32) / long) * 10) / 10}px ${serif}`;
                g.font = pen;
                for (const w of words) {
                    const l = rows[rows.length - 1];
                    if (l && g.measureText(`${l} ${w}`).width < PW - 30)
                        rows[rows.length - 1] = `${l} ${w}`;
                    else
                        rows.push(w);
                }
                const seed = Array.from({ length: 40 }, () => rnd(.45, 1));
                const star = Array.from({ length: 4 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI * 2 / 3; return { x: Math.cos(a), y: Math.sin(a) }; });
                const leaf = (sx, left, mine, t = 0) => {
                    g.save();
                    g.scale(left ? -sx : sx, 1);
                    const c = g.createLinearGradient(0, 0, PW, 0);
                    c.addColorStop(0, '#b9a37c');
                    c.addColorStop(.12, '#e6d7b4');
                    c.addColorStop(1, '#f1e6c9');
                    g.fillStyle = c;
                    g.beginPath();
                    g.moveTo(0, -PH / 2 + 4);
                    g.quadraticCurveTo(PW * .4, -PH / 2 - 7, PW - 4, -PH / 2 + 2);
                    g.lineTo(PW - 4, PH / 2 - 4);
                    g.quadraticCurveTo(PW * .4, PH / 2 - 13, 0, PH / 2 - 2);
                    g.closePath();
                    g.fill();
                    g.strokeStyle = 'rgba(70, 48, 32, .5)';
                    g.lineWidth = 1;
                    g.stroke();
                    if (!mine) {
                        g.strokeStyle = 'rgba(92, 70, 58, .5)';
                        g.lineWidth = 1.3;
                        for (let i = 0; i < 9; i++) {
                            const y = -PH / 2 + 22 + i * (PH - 40) / 9;
                            g.beginPath();
                            g.moveTo(16, y);
                            g.lineTo(16 + (PW - 36) * seed[i], y - 2);
                            g.stroke();
                        }
                    }
                    g.restore();
                    if (mine) {
                        g.save();
                        g.scale(sx, 1);
                        g.fillStyle = '#3a2130';
                        g.font = pen;
                        g.textAlign = 'left';
                        g.textBaseline = 'middle';
                        rows.forEach((r, i) => { const q = part(t, L + i * NAME / rows.length, L + (i + 1) * NAME / rows.length); if (q <= 0)
                            return; g.save(); g.beginPath(); g.rect(0, -PH / 2, 14 + (g.measureText(r).width + 4) * q, PH); g.clip(); g.fillText(r, 14, -PH / 2 + 28 + i * 20); g.restore(); });
                        const R = Math.min(PW * .26, 34), q = part(t, L + NAME, DONE), X = PW / 2, Y = PH / 2 - R - 24;
                        g.strokeStyle = '#7a3048';
                        g.lineWidth = 1.7;
                        g.lineCap = 'round';
                        g.lineJoin = 'round';
                        if (q > 0) {
                            g.beginPath();
                            g.arc(X, Y, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.min(1, q / .45));
                            g.stroke();
                        }
                        if (q > .45) {
                            const u = (q - .45) / .55 * 3;
                            g.beginPath();
                            g.moveTo(X + star[0].x * R, Y + star[0].y * R);
                            for (let i = 1; i <= 3; i++) {
                                const f = clamp(u - i + 1);
                                if (f <= 0)
                                    break;
                                g.lineTo(X + mix(star[i - 1].x, star[i].x, f) * R, Y + mix(star[i - 1].y, star[i].y, f) * R);
                            }
                            g.stroke();
                            if (u >= 2.6) {
                                g.beginPath();
                                g.arc(X, Y, R * .3 * clamp((u - 2.6) / .4), 0, 6.29);
                                g.stroke();
                            }
                        }
                        g.restore();
                    }
                };
                const cover = (sx, left, front = false) => {
                    g.save();
                    g.scale(left ? -sx : sx, 1);
                    const c = g.createLinearGradient(0, -PH / 2, PW, PH / 2);
                    c.addColorStop(0, '#5c3148');
                    c.addColorStop(1, '#3a1f31');
                    g.fillStyle = c;
                    g.beginPath();
                    g.roundRect(0, -PH / 2 - 7, PW + 6, PH + 14, [0, 8, 8, 0]);
                    g.fill();
                    g.strokeStyle = '#1b1018';
                    g.lineWidth = 2;
                    g.stroke();
                    if (front) {
                        g.strokeStyle = '#d8b36a';
                        g.lineWidth = 1.5;
                        g.beginPath();
                        g.roundRect(9, -PH / 2 + 3, PW - 12, PH - 6, 5);
                        g.stroke();
                        g.beginPath();
                        g.moveTo(PW / 2 + 2, -22);
                        g.lineTo(PW / 2 + 18, 0);
                        g.lineTo(PW / 2 + 2, 22);
                        g.lineTo(PW / 2 - 14, 0);
                        g.closePath();
                        g.stroke();
                        g.fillStyle = 'rgba(216, 179, 106, .25)';
                        g.fill();
                    }
                    g.restore();
                };
                let clap = false, land = false;
                S.run((t) => {
                    const q = out(part(t, 0, IN), 2.2), op = both(part(t, IN - 60, OPEN)), cl = inn(part(t, DONE + 70, SHUT), 1.8), away = inn(part(t, AWAY, END), 2), turn = op * (1 - cl);
                    if (away >= 1)
                        return t < END + 260;
                    g.save();
                    g.translate(mix(S.w + PW * 1.4, mix(cx - PW * .4, cx, turn), q) + away * (S.w + PW - cx), cy - 14 * Math.sin(q * Math.PI) + (t > SHUT ? 5 * Math.sin(part(t, SHUT, SHUT + 120) * Math.PI) : 0));
                    g.rotate((1 - q) * .22 + away * .16);
                    g.shadowColor = 'rgba(5, 4, 8, .7)';
                    g.shadowBlur = 26;
                    g.shadowOffsetY = 14;
                    cover(1, false);
                    g.shadowColor = 'transparent';
                    leaf(.97, false, true, t);
                    const a = turn * Math.PI, c = Math.cos(a);
                    if (c < 0) {
                        cover(-c, true);
                        leaf(-c * .97, true);
                    }
                    else
                        cover(Math.max(.02, c), false, true);
                    if (t > L - 160 && t < DONE + 200) {
                        const down = both(part(t, L - 160, L)), up = inn(part(t, DONE, DONE + 200), 1.6), k = part(t, L, L + NAME) * rows.length, i = Math.min(rows.length - 1, Math.floor(k)), R = Math.min(PW * .26, 34), X = PW / 2, Y = PH / 2 - R - 24;
                        let x = 14 + g.measureText('').width, y = -PH / 2 + 30 + i * 20;
                        g.font = pen;
                        x = 14 + g.measureText(rows[i]).width * clamp(k - i);
                        y += Math.sin(t / 17) * 3;
                        const z = part(t, L + NAME, DONE);
                        if (z > 0) {
                            if (z < .45) {
                                const b = -Math.PI / 2 + 6.283 * z / .45;
                                x = X + Math.cos(b) * R;
                                y = Y + Math.sin(b) * R;
                            }
                            else {
                                const u = Math.min(2.999, (z - .45) / .55 * 3), j = Math.floor(u);
                                x = X + mix(star[j].x, star[j + 1].x, u - j) * R;
                                y = Y + mix(star[j].y, star[j + 1].y, u - j) * R;
                            }
                        }
                        quill(g, x + 70 * (1 - down) + 130 * up, y - 100 * (1 - down) - 190 * up, .5 + Math.sin(t / 23) * .05, 104);
                    }
                    g.restore();
                    if (t >= IN - 60 && !land) {
                        land = true;
                        shove(S, { x: cx, y: cy }, { push: 6, far: 170 });
                    }
                    if (t >= SHUT && !clap) {
                        clap = true;
                        shove(S, { x: cx, y: cy }, { push: 11, far: 190 });
                        for (let i = 0; i < 34; i++) {
                            const s = Math.random() < .5;
                            S.crumb(cx - PW * .4 + (s ? PW : rnd(0, PW)), cy + (s ? rnd(-.5, .5) : rnd(0, 1) < .5 ? -.52 : .52) * PH, rnd(20, 200), rnd(-130, 60), { ramp: RAMP.paper, fall: 260, r: rnd(.5, 1.8), life: rnd(.35, .7), len: .004 });
                        }
                    }
                    return true;
                });
                S.when(END - 10, () => { for (const el of tiles(app)) {
                    const p = S.at(el), k = Math.exp(-Math.abs(p.y - cy) / 140) * clamp((p.l + p.w) / S.w);
                    if (k > .12)
                        S.move(el, [{ transform: 'none' }, { transform: `translateX(${(8 * k).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                } });
            } };
    },
};
