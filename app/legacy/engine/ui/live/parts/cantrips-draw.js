// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cantrips-draw.js
const TAU = Math.PI * 2;
export function sword(g, L, b) {
    g.lineJoin = 'round';
    g.strokeStyle = '#17141f';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(0, -b);
    g.lineTo(L - b * 2.6, -b * .82);
    g.lineTo(L, 0);
    g.lineTo(L - b * 2.6, b * .82);
    g.lineTo(0, b);
    g.closePath();
    g.fillStyle = '#8f9bb0';
    g.fill();
    g.beginPath();
    g.moveTo(0, -b);
    g.lineTo(L - b * 2.6, -b * .82);
    g.lineTo(L, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fillStyle = '#eef3fa';
    g.fill();
    g.beginPath();
    g.moveTo(0, -b);
    g.lineTo(L - b * 2.6, -b * .82);
    g.lineTo(L, 0);
    g.lineTo(L - b * 2.6, b * .82);
    g.lineTo(0, b);
    g.closePath();
    g.stroke();
    g.fillStyle = '#5d3b26';
    g.beginPath();
    g.roundRect(-b * 4.4, -b * .55, b * 4.4, b * 1.1, 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#d9a94e';
    g.beginPath();
    g.roundRect(-b * .5, -b * 2.6, b * 1.1, b * 5.2, 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(-b * 4.9, 0, b * .85, 0, TAU);
    g.fill();
    g.stroke();
}
export function tongue(g, x, y, b, h, sway, c) {
    c.forEach((col, i) => {
        const z = 1 - i * .3, B = b * z, H = h * (1 - i * .27), s = sway * z;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x - B * 1.25, y - H * .06, x - B * 1.05, y - H * .5, x + s * .35 - B * .12, y - H * .72);
        g.quadraticCurveTo(x + s * .8, y - H * .86, x + s, y - H);
        g.quadraticCurveTo(x + s * .9 + B * .3, y - H * .74, x + s * .3 + B * .62, y - H * .56);
        g.bezierCurveTo(x + B * 1.2, y - H * .34, x + B * 1.1, y - H * .02, x, y);
        g.fillStyle = col;
        g.fill();
    });
}
