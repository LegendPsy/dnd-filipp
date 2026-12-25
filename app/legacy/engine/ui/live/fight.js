// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/fight.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, seen } from './kit.js';
import { sword } from './sword.js';
const tabOf = (app) => (app.querySelector('.tab[data-tab="fight"]'));
export const fightOn = {
    id: 'fight.on',
    when: ({ a, b }) => { var _a, _b; return !((_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.turn) && !!((_b = b.hero.state) === null || _b === void 0 ? void 0 : _b.turn); },
    pre: ({ app }) => {
        const n = seen(app, '.ft-start') || seen(app, '.tab[data-tab="fight"] .tab-ic') || tabOf(app);
        const r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(), o = app.getBoundingClientRect();
        return r ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + ((n === null || n === void 0 ? void 0 : n.matches('.ft-start')) ? 12 : r.height / 2) } : null;
    },
    post: ({ app }, _d, from) => {
        const tab = tabOf(app), coin = seen(app, '.ft-turn-coin'), line = seen(app, '.ft-round');
        if (!from || !tab)
            return null;
        tab.classList.remove('is-war');
        const vis = [coin, line].filter(Boolean);
        for (const n of vis)
            (n).style.visibility = 'hidden';
        const drop = () => { tab.classList.add('is-war'); for (const n of vis)
            (n).style.visibility = ''; };
        return { drop, go: () => {
                const S = stage(app, { end: drop });
                const c = { x: S.w / 2, y: S.h * .43 }, L = Math.min(330, S.w * .82), at = S.at(tab);
                const to = coin ? S.at(coin) : { x: at.x, y: at.y, w: 40 };
                const DRAW = 270, HIT = 390, GO = 640, LAND = 900;
                let hit = false;
                let lit = false;
                const ignite = () => {
                    if (lit)
                        return;
                    lit = true;
                    tab.classList.add('is-war');
                    S.move(tab, [{ filter: 'brightness(2.6) saturate(1.3)' }, { filter: 'brightness(1.5) saturate(1.2)', offset: .3 }, { filter: 'none' }], { duration: 620, easing: 'ease-out' });
                    for (let i = 0; i < 16; i++)
                        S.crumb(at.x + rnd(-20, 20), at.t + 6, rnd(-90, 90), rnd(-190, -60), { ramp: RAMP.steel, r: rnd(.5, 1.1), life: rnd(.25, .45) });
                };
                S.run((t) => {
                    for (const m of [-1, 1]) {
                        let x, y, a, l, hot = 0;
                        if (t < DRAW) {
                            const q = out(t / DRAW, 2.2);
                            l = mix(26, L, q);
                            a = m * mix(45, 84, both(q));
                            x = mix(from.x, c.x + m * S.w * .3, q);
                            y = mix(from.y, c.y - 18, q) - Math.sin(q * Math.PI) * 30;
                        }
                        else if (t < HIT) {
                            const q = inn(part(t, DRAW, HIT), 2.3);
                            l = L;
                            a = m * mix(84, 39, q);
                            x = mix(c.x + m * S.w * .3, c.x, q);
                            y = mix(c.y - 18, c.y, q);
                        }
                        else {
                            const s = t - HIT, kick = Math.exp(-s / 62) * Math.sin(s / 21);
                            const q = both(part(t, GO, LAND));
                            hot = Math.exp(-s / 90) * .9;
                            l = mix(L, 27, q);
                            a = m * (mix(39, 45, q) + kick * 9);
                            x = mix(c.x, to.x, q) + m * kick * 5;
                            y = mix(c.y, to.y, q) - Math.sin(q * Math.PI) * 26;
                        }
                        if (t < LAND)
                            sword(S.g, x, y, a, l, hot);
                    }
                    if (t >= HIT && !hit) {
                        hit = true;
                        for (let i = 0; i < 96; i++) {
                            const a2 = rnd(0, Math.PI * 2), v = rnd(120, 560);
                            S.crumb(c.x, c.y, Math.cos(a2) * v, Math.sin(a2) * v - 90, { ramp: RAMP.steel, life: rnd(.25, .75), len: .02 });
                        }
                        for (let i = 0; i < 5; i++) {
                            const T = .30 + i * .022, tx = at.x + rnd(-16, 16);
                            S.crumb(c.x, c.y, (tx - c.x) / T, (at.t + 8 - c.y) / T - 1100 * T / 2, { ramp: RAMP.steel, r: 1.9, life: T, drag: 0, len: .022, die: ignite });
                        }
                        shove(S, c, { push: 17, far: 210 });
                    }
                    if (hit)
                        S.light(c.x, c.y, 190, .75 * Math.exp(-(t - HIT) / 80), '255, 236, 190');
                    if (t >= LAND) {
                        if (coin && coin.style.visibility) {
                            for (const n of vis)
                                (n).style.visibility = '';
                            press(S, coin, 1.3);
                            S.move(line, [{ clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-8px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 220, easing: 'ease-out' });
                            shove(S, to, { push: 5, far: 90, ms: 220, skip: (n) => n === coin });
                        }
                        ignite();
                        return t < LAND + 640;
                    }
                    return true;
                });
            } };
    },
};
export const fightOff = {
    id: 'fight.off',
    when: ({ a, b }) => { var _a, _b; return !!((_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.turn) && !((_b = b.hero.state) === null || _b === void 0 ? void 0 : _b.turn); },
    pre: ({ app }) => {
        const n = seen(app, '.ft-turn-coin'), o = app.getBoundingClientRect(), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect();
        return r ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 } : null;
    },
    post: ({ app }, _d, from) => {
        const tab = tabOf(app);
        if (!tab)
            return null;
        tab.classList.add('is-war');
        const start = seen(app, '.ft-start');
        const drop = () => tab.classList.remove('is-war');
        return { drop, go: () => {
                const S = stage(app, { end: drop });
                const at = S.at(tab), a0 = from || { x: at.x, y: S.h * .5 };
                const L = 190, OUT = 300, SINK = 520, edge = at.t + 4;
                let done = false;
                S.run((t) => {
                    const g = S.g;
                    g.save();
                    g.beginPath();
                    g.rect(0, 0, S.w, edge);
                    g.clip();
                    for (const m of [-1, 1]) {
                        const q = both(part(t, 0, OUT));
                        const a = m * mix(45, 180 - 5, q), l = mix(27, L, out(part(t, 0, OUT * .7)));
                        const x = mix(a0.x, at.x + m * 15, q) + m * Math.sin(q * Math.PI) * 60;
                        const sink = inn(part(t, OUT + 40, SINK), 1.9);
                        const y = mix(a0.y, edge - L * .52, q) + sink * L * .8;
                        if (t < SINK)
                            sword(g, x, y, a, l);
                    }
                    g.restore();
                    if (t >= SINK && !done) {
                        done = true;
                        tab.classList.remove('is-war');
                        S.move(tab, [{ transform: 'translateY(0)', filter: 'sepia(.9) saturate(3.4) hue-rotate(-38deg) brightness(1.05)' }, { transform: 'translateY(5px)', filter: 'sepia(.8) saturate(3) hue-rotate(-36deg) brightness(1)', offset: .2 }, { transform: 'translateY(0)', filter: 'sepia(.4) saturate(1.7) hue-rotate(-24deg)', offset: .5 }, { transform: 'none', filter: 'none' }], { duration: 560, easing: 'ease-out' });
                        for (let i = 0; i < 10; i++)
                            S.crumb(at.x + rnd(-14, 14), edge, rnd(-60, 60), rnd(-130, -50), { ramp: RAMP.steel, r: rnd(.4, .8), life: rnd(.2, .4) });
                        press(S, start, .5);
                    }
                    return t < SINK + 580;
                });
            } };
    },
};
