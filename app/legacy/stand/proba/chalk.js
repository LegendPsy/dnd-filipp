// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/proba/chalk.js
import { DEAD } from '../../engine/body/motes.js';
const CHALK = [250, 246, 236];
const DUST = [242, 236, 224];
const TAU = Math.PI * 2;
export function throwChalk(w, o) {
    const { scene, motes, rnd } = w;
    const sides = [];
    for (let i = 0; i < 7; i++)
        sides.push(0.75 + 0.4 * rnd());
    const shot = motes.shoot({
        from: o.from,
        v: o.v,
        r: 4.5,
        e: 0.55,
        mu: 0.3,
        air: 0.25,
        k: { role: 'chalk', sides, spin: (rnd() - 0.5) * 24 },
        onHit: (m, h) => {
            const into = h.into;
            if (into < 40)
                return 'bounce';
            const power = Math.min(4, 0.6 + into / 260);
            if (h.body)
                scene.hit({ x: h.at.x, y: h.at.y, power, dir: h.dir });
            crumbs(w, h.at, { x: m.vx, y: m.vy }, h.n, Math.round(Math.min(7, 1 + into / 140)));
            m.k.spin = -m.k.spin * 0.7 + (rnd() - 0.5) * 10;
            return 'bounce';
        },
        onRest: (m) => {
            m.fadeAt = m.age;
            m.fadeMs = 140;
            crumbs(w, { x: m.x, y: m.y }, { x: 0, y: -40 }, { x: 0, y: -1 }, 7);
        },
    }, LOOK);
    return shot;
}
function crumbs(w, at, v, n, count) {
    const { motes, rnd } = w;
    const list = [];
    for (let i = 0; i < count; i++) {
        const a = Math.atan2(n.y, n.x) + (rnd() - 0.5) * 2.4;
        const sp = 40 + 120 * rnd();
        list.push({
            x: at.x + n.x * 2,
            y: at.y + n.y * 2,
            vx: v.x * 0.25 + Math.cos(a) * sp,
            vy: v.y * 0.25 + Math.sin(a) * sp,
            r: 0.9 + 0.9 * rnd(),
            e: 0.3,
            mu: 0.35,
            air: 0.8,
            fadeAfter: 500 + 500 * rnd(),
            fadeMs: 420,
            life: 4500,
            seed: rnd(),
            k: { role: 'crumb', c: CHALK, rot: rnd() * TAU },
        });
    }
    motes.spawn(list, LOOK);
}
const LOOK = {
    gl(g, ms) {
        var _a;
        g.over();
        for (const m of ms) {
            if (m.mode === DEAD || m.age < 0)
                continue;
            const gone = m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
            if (m.k.role === 'chalk') {
                const a = 1 - gone;
                const rot = (m.age / 1000) * m.k.spin;
                const pts = (_a = m.k.pts) !== null && _a !== void 0 ? _a : (m.k.pts = new Array(m.k.sides.length * 2).fill(0));
                for (let i = 0; i < m.k.sides.length; i++) {
                    const t = rot + (i / m.k.sides.length) * TAU;
                    pts[i * 2] = m.x + Math.cos(t) * m.r * 1.25 * m.k.sides[i];
                    pts[i * 2 + 1] = m.y + Math.sin(t) * m.r * 0.95 * m.k.sides[i];
                }
                g.fan(m.x, m.y, pts, (u) => [u < 0.8 ? CHALK : DUST, a], [0.8, 1]);
                continue;
            }
            const a = 1 - gone;
            g.disc(m.x, m.y, m.r * (1 + 0.6 * gone), CHALK, 0.95 * a, 0.7, m.r * 0.8 * (1 + 0.6 * gone), m.k.rot);
            if (gone > 0)
                g.disc(m.x, m.y - gone * 3, m.r * 2 + gone * 4, DUST, 0.3 * (1 - gone), 0);
        }
    },
};
