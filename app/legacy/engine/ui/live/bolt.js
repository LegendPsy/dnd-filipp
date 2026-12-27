// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/bolt.js
import { mix, rnd } from './kit.js';
export function bolt(g, a, b, col, k = 1) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(4, Math.round(d / 17)), nx = -(b.y - a.y) / (d || 1), ny = (b.x - a.x) / (d || 1);
    const pts = Array.from({ length: n + 1 }, (_, i) => { const q = i / n, o = i && i < n ? rnd(-1, 1) * Math.min(17, d * .12) : 0; return [mix(a.x, b.x, q) + nx * o, mix(a.y, b.y, q) + ny * o]; });
    const twig = Math.floor(rnd(1, n - 1)), tw = pts[twig], ta = Math.atan2(b.y - a.y, b.x - a.x) + rnd(-1, 1);
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c, al] of ([[9, col, .22], [3.4, col, .7], [1.4, '#ffffff', 1]])) {
        g.strokeStyle = c;
        g.globalAlpha = al;
        g.lineWidth = w * k;
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        if (w < 5) {
            g.lineWidth = w * .6 * k;
            g.beginPath();
            g.moveTo(tw[0], tw[1]);
            let x = tw[0], y = tw[1];
            for (let i = 0; i < 3; i++) {
                x += Math.cos(ta) * 10 + rnd(-5, 5);
                y += Math.sin(ta) * 10 + rnd(-5, 5);
                g.lineTo(x, y);
            }
            g.stroke();
        }
    }
    g.globalAlpha = 1;
}
