// ГОСТИ ЗАХОДА 3 БЕЗ РИСУНКОВ ЗВЕРЕЙ (Алексей 2026-12-27 вернул троих: волк, лось, очарование зверей; остальных одобрил).
// Как видно того, кого не видно: trace.js; почему так: шапка trace.js и beasts1.js.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  хватка волка — плитка припала под лапами, прыжок. Зубы вошли соседней в нижний ближний угол: проколы. Мотает трижды, каждый раз сильнее,
//    на четвёртый валит плашмя, пыль. На лежачую наступили двумя лапами, над ней пар из пасти. Отпустил: она встала, следы ушли домой.
//  очарование животных и растений — по верхним краям плиток волной поднимаются травы и цветы и клонятся к нажатой. С двух сторон на поляну
//    выходят гости: слева копытца, справа мягкие лапы, сверху птица, край плитки под ней просел. Все разом поклонились, нажатая ответила,
//    они улеглись: плитки под ними тихо дышат. Цветы сложились, осталось перо.
//  натиск лося (бросок, barbarian-rolls.js) — через весь стол галопом идут тяжёлые копыта, лист подпрыгивает от каждого скачка. У кубика скачок снизу вверх:
//    подбросило, закрутило. Копыта ушли за край, пыль осела, следы заросли.

import { part, mix, inn, out, both, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { at, meadow } from './druid-draw.js';
import { near } from './sorcerer-craft.js';
import { spring } from './sorcerer-draw.js';
import { hash } from './spells5a-draw.js';
import { hump, visit, weigh } from './trace.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */

/** Проколы от зубов вокруг угла плитки: два клыка, между ними мелкие; m — какой угол, левый или правый. @param {World} w @param {Tile} p @param {number} m @param {number} q */
function teeth(w, p, m, q) {
  const g = w.hi, k = w.k, X = m * p.w / 2, Y = p.h / 2, R = Math.min(p.h * .62, 34 * k); g.globalAlpha = q;
  for (let i = 0; i < 7; i++) {
    const a = mix(-.02, -1.55, i / 6), fang = i === 1 || i === 5, r = (fang ? 5.6 : 2.7 + (i % 2) * .5) * k, x = X - m * Math.cos(a) * R, y = Y + Math.sin(a) * R;
    g.save(); g.translate(x, y); g.rotate(m > 0 ? -a - Math.PI / 2 : a + Math.PI / 2); g.beginPath(); g.moveTo(-r * .72, -r); g.quadraticCurveTo(r * .1, -r * 1.3, r * .72, -r * .9); g.quadraticCurveTo(r * .7, r * .4, 0, r * 1.7); g.quadraticCurveTo(-r * .8, r * .3, -r * .72, -r); g.closePath();
    g.fillStyle = 'rgba(8, 5, 12, .92)'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = 'rgba(255, 234, 204, .85)'; g.stroke(); g.restore();
  }
}

/** @type {Way} */
export const wolfTakedown = timed((w) => {
  const V = visit(w), { F, me, k } = w, p = foe(w, 130), alone = p.el === me.el, m = Math.abs(p.x - me.x) < 40 ? (p.x < w.view.x ? 1 : -1) : p.x >= me.x ? -1 : 1, LEAP = 520, BITE = 720, TUG = [880, 1120, 1380], DOWN = 1660, FLAT = 1830, PAW = 2060, UP = 2860, HOME = 3050, ms = 3600;
  const a = Math.atan2(p.y - me.y, p.x - me.x) + Math.PI / 2;
  // припал под лапами и прыгнул
  if (!alone) { for (const s of [-1, 1]) V.step('wolf', me, s * .3, s * .22, a, s < 0 ? 60 : 210, LEAP - 60, { r: 1.25, deep: .9 }); V.push(me, 300, LEAP - 300, (q) => ({ y: 5 * q * k, sy: -.1 * q })); V.push(me, LEAP, 420, (_, u) => ({ y: -9 * weigh(u) * k })); V.at(LEAP, () => V.dust(me.x, me.t + me.h, me.w * .8, 9)); }
  V.show(LEAP, BITE, (q) => { const x = mix(me.x, p.x + m * p.w * .4, q), y = mix(me.y, p.y, q) - Math.sin(q * Math.PI) * 34 * k; for (let i = times(2.6); i--;) F.puff('dust', x + rnd(-18, 18) * k, y + rnd(-12, 12) * k, m * rnd(20, 120), rnd(-20, 20), 4 * k, rnd(10, 20) * k, rnd(.25, .45), { a: .45 }); });
  // хватка: мотает угол, валит, стоит сверху
  const grab = (/** @type {number} */ t) => both(part(t, BITE, BITE + 100)) * (1 - part(t, DOWN, FLAT));
  const flat = (/** @type {number} */ t) => inn(part(t, DOWN, FLAT), 1.9) * (1 - out(part(t, UP, UP + 280), 2));
  V.push(p, BITE, ms - BITE, (_, u) => {
    const t = u + BITE, f = flat(t), j = TUG.reduce((n, T, i) => n + (i % 2 ? -1 : 1) * (7 + 3 * i) * hump(t, T, T + 230), 0), z = 6 * weigh(u) + (t > FLAT ? 5 * weigh(t - FLAT) : 0) - (t > UP + 280 ? 5 * weigh(t - UP - 280) : 0), pull = hump(t, DOWN - 60, FLAT + 80);
    return { x: (m * Math.abs(j) * 1.1 + m * 20 * pull + m * 5 * f) * k, y: (Math.abs(j) * .5 + z) * k + p.h * .2 * f, r: j + m * (grab(t) * 3 - 3 * f), sx: .035 * f, sy: -.5 * f, b: -.22 * f };
  });
    V.show(BITE, UP + 340, (_, t) => { const q = part(t, BITE, BITE + 40) * (1 - both(part(t, UP - 40, UP + 340))); V.on(p, t, () => teeth(w, p, m, q * (1 - .75 * flat(t)))); });
  V.at(BITE, () => { V.burst(p.x + m * p.w * .4, p.t + p.h * .7, 16, 'steel', 190); V.dust(p.x + m * p.w * .4, p.t + p.h, 60 * k, 8); }); V.wave(BITE, p, 6, [p, me]); TUG.forEach((T) => V.at(T, () => V.dust(p.x + m * p.w * .45, p.t + p.h, 44 * k, 5)));
  V.at(FLAT, () => V.dust(p.x, p.t + p.h, p.w * 1.1, 22)); V.jump(FLAT, p, .8);
  for (const s of [-1, 1]) V.step('wolf', p, m * .12 + s * .22, s * .1, m * .2, PAW + (s > 0 ? 200 : 0), UP - PAW - (s > 0 ? 200 : 0) - 60, { r: 1.5, deep: .8 });
  V.breath(PAW + 420, p.x - m * p.w * .1, p.t - 4 * k, -m, 2); V.push(p, PAW + 360, 420, (q, u) => ({ x: Math.sin(u / 11) * 1.8 * Math.sin(q * Math.PI) * k }));
  if (!alone) { for (const s of [-1, 1]) V.step('wolf', me, s * .16, s * .3, a + Math.PI, HOME + (s > 0 ? 110 : 0), 380, { r: 1.1, deep: .6 }); }
  return V.play(ms);
});

/** @type {Way} */
export const charm = timed((w) => {
  const V = visit(w), { F, lo, hi: g, me, k, view: v } = w, BOW = 1500, LIE = 2150, OFF = 2950, ms = 3700;
  const flora = near(w, 330 * k * Math.sqrt(w.f)).slice(0, 26).flatMap(({ p, d }, i) => Array.from({ length: p.w > 220 * k ? 5 : 3 }, (_, j) => { const n = i * 7 + j; return { p, x: p.w * (.12 + .76 * (j + .5 * hash(n)) / (p.w > 220 * k ? 4.4 : 2.4)) - p.w / 2, h: (15 + 14 * hash(n + 3)) * k, T: 80 + d / k * 1.8 / Math.sqrt(w.f) + 90 * hash(n + 5), kind: n % 4, d: Math.sign(me.x - p.x) || 1, r: (5 + 3 * hash(n + 8)) * k, sway: hash(n) * 6 }; })).filter((f) => Math.abs(f.p.x + f.x - me.x) > me.w * .5 || f.p.t < me.t - 6 || f.p.t > me.t + me.h + 4);
  V.show(0, ms, (_, t) => {
    const away = both(part(t, OFF, ms - 100));
    for (const f of flora) {
      const q = spring(part(t, f.T, f.T + 320)) * (1 - away); if (q <= .03) continue; const o = V.pose(f.p, t), r = o.r * Math.PI / 180, X = f.p.x + o.x + f.x + f.p.h / 2 * Math.sin(r), Y = f.p.t + o.y + 2 + f.x * Math.sin(r) - f.p.h / 2 * o.sy;
      const lean = f.d * (.12 + .5 * both(part(t, f.T + 200, f.T + 800)) + .35 * hump(t, BOW, BOW + 620) + .06 * Math.sin(t / 260 + f.sway)), x1 = X + Math.sin(lean) * f.h * q, y1 = Y - Math.cos(lean) * f.h * q; lo.lineCap = 'round';
      for (const [W, c] of /** @type {[number, string][]} */ ([[3.6, '#1c3d1d'], [1.9, '#7cc24f']])) { lo.strokeStyle = c; lo.lineWidth = W * k; lo.beginPath(); lo.moveTo(X, Y); lo.quadraticCurveTo(X, Y - f.h * .6 * q, x1, y1); lo.stroke(); }
      at(g, x1, y1, lean, 1, 1, () => meadow(g, f.r, f.kind, part(t, f.T + 180, f.T + 560) * (1 - away))); if (q > .9 && often(.004)) F.spark(x1, y1, f.d * rnd(20, 70), rnd(-40, 0), 'gold', { fall: 10, life: rnd(.6, 1.1) });
    }
  });
  // гости: слева копытца, справа мягкие лапы; каждый встаёт на ближнюю к нажатой плитку со своей стороны
  const close = V.all.filter((p) => V.dist(p) < 300 * k).sort((a, b) => V.dist(a) - V.dist(b)), used = /** @type {Tile[]} */ ([]);
  const side = (/** @type {number} */ s) => { const l = close.filter((p) => !used.some((u) => u.el === p.el)), p = l.find((q) => (q.x - me.x) * s > 20) || l.find((q) => Math.abs(q.x - me.x) <= 20) || l[0]; if (p) used.push(p); return p; };
  const guest = (/** @type {'split' | 'cat'} */ kind, /** @type {number} */ s, /** @type {number} */ T, /** @type {string} */ rgb) => {
    const p = side(s); if (!p) return; const far = V.all.filter((q) => q !== p && !used.includes(q) && V.dist(q) > V.dist(p) + 30 && V.dist(q, p) < 260 * k && (q.x - p.x) * s > -10).sort((a, b) => V.dist(a, p) - V.dist(b, p))[0];
    V.walk(kind, far ? [far, p] : [p], T, 330, { last: me, stay: OFF - T - 300, rgb, r: kind === 'cat' ? 1.25 : 1.1, deep: .7, m: 'fey' }); bow(p);
  };
  const bow = (/** @type {Tile} */ p) => { const d = V.dist(p), dx = (me.x - p.x) / d, dy = (me.y - p.y) / d; V.push(p, BOW, 640, (q) => { const n = Math.sin(q * Math.PI) ** .8; return { x: dx * 6 * n * k, y: (dy * 4 + 5) * n * k, r: (dx || 1) * 4.5 * n }; }); V.push(p, LIE, OFF - LIE + 200, (_, u) => { const n = both(part(u, 0, 220)) * (1 - both(part(u, OFF - LIE, OFF - LIE + 200))); return { y: 4 * n * k, sx: .012 * n * Math.sin(u / 170), sy: n * (-.05 + .035 * Math.sin(u / 170)) }; }); };
  guest('split', -1, 420, '255, 220, 150'); guest('cat', 1, 640, '190, 240, 160');
  // птица: лёгкая, села на край и сложила крылья
  const SIT = 1120; V.show(SIT - 260, SIT, (q) => { for (let i = times(1.4); i--;) F.puff('snd', me.x + mix(110, 0, q) * k + rnd(-16, 16), mix(Math.max(v.t, me.t - 170 * k), me.t - 6, q) + rnd(-8, 8), rnd(-70, 20), rnd(-20, 60), 4 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .35 }); });
  V.push(me, SIT, 560, (_, u) => ({ y: 4 * weigh(u) * k, r: 2.6 * weigh(u) })); V.step('bird', me, .46, -.5, 0, SIT, OFF - SIT - 200, { r: .95, deep: 0, rgb: '255, 226, 170' }); V.step('bird', me, .62, -.42, .1, SIT + 60, OFF - SIT - 260, { r: .95, deep: 0, rgb: '255, 226, 170' });
  // ответный поклон и общий вздох
  V.push(me, BOW + 260, 620, (q) => { const n = Math.sin(q * Math.PI); return { y: 6 * n * k, sy: -.07 * n, b: .22 * n }; }); V.at(BOW + 420, () => { for (let i = 20; i--;) F.spark(me.x + rnd(-.5, .5) * me.w, me.t, rnd(-60, 60), rnd(-110, -20), 'leaf', { fall: 40, life: rnd(.6, 1.2) }); });
  V.flap(OFF, me, .35, 'fey'); V.plumes(OFF + 20, 1); return V.play(ms);
});
