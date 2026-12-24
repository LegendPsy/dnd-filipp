// ДВИЖЕНИЕ ВДОХНОВЕНИЯ: мастер дал — звезда падает на лист; отдали или убрали — остывает.
//
// СЦЕНАРИИ (скилл physical-truth-effects: причина, носитель, контакт, материал, последствие, возврат)
//  1. ДАЛИ. Мастер бросил игроку звезду. Сама звезда и летит: из-за правого верхнего края, над листом, ближе к глазу,
//     поэтому крупная; падает вдоль своего хвоста, разгоняется, кувыркается, уходит от глаза к листу и мельчает.
//     Она раскалена: за ней тянется хвост, с её краёв срываются крошки золота, отстают, падают и остывают (белое,
//     золотое, бурое). Вблизи листа её свет ложится на плитки под ней.
//     Контакт один: середина гнезда внизу слева. Звезда входит в него и вдавливается, лист под ней пружинит: соседние
//     кнопки разом подаются от удара и возвращаются, ближняя сильнее. Из гнезда выбивает крошки, у них есть вес.
//     Хвост догоняет звезду и ложится в свой след. Дальше покой: ровно тот вид, что рисует insp-star.js.
//  2. УБРАЛИ. Звезда остывает: первым гаснет хвост, потом золото темнеет, и на его месте остаётся гнездо.
// От нажатия до покоя около 1,2 с, нажатие пропускает остаток. Ничего не повторяется само.

import { el } from './tabs/parts.js';
import { STAR, starSign } from './insp-star.js';

const can = () => typeof document.body.animate === 'function' && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
/** Окно смыкается, звезда уже в пути; полёт; хвост ложится в след; толчок в гнездо, мс. */
const WAIT = 150, FLY = 540, LAY = 210, PRESS = 260;
/** Во сколько раз звезда крупнее у глаза, чем на листе; длина хвоста в полёте, точек. */
const NEAR = 3.4, LONG = 270;
const UX = Math.cos(STAR.way), UY = Math.sin(STAR.way), DEG = STAR.way * 180 / Math.PI;
/** Откуда растёт хвост: у самых лучей, от него он и тянется. */
const ROOT = { x: STAR.x + UX * 8.5, y: STAR.y + UY * 8.5 };
/** Тяготение для крошек, как у капель золота в level-fx.js. */
const FALL = 1100;

/** @typedef {{x: number, y: number, vx: number, vy: number, r: number, t: number, life: number}} Crumb */

/** Крошка остывает: белая, золотая, бурая. @param {number} q */
const heat = (q) => (q < .2 ? '#fff8e4' : q < .52 ? '#f6d391' : q < .8 ? '#c98f3e' : '#6f4a22');

/** Свет звезды на листе. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} a */
function light(g, x, y, r, a) {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, `rgba(255, 226, 160, ${a})`);
  l.addColorStop(.4, `rgba(255, 206, 122, ${a * .42})`);
  l.addColorStop(1, 'rgba(255, 196, 104, 0)');
  g.fillStyle = l;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Звезда падает на своё место. @param {HTMLElement} spot кнопка звезды, уже золотая */
export function landFx(spot) {
  const app = /** @type {HTMLElement | null} */ (spot.closest('.sheet'));
  const own = /** @type {SVGElement | null} */ (spot.querySelector('svg'));
  if (!app || !own || !can()) return;
  const box = app.getBoundingClientRect(), at = own.getBoundingClientRect();
  const to = { x: at.left - box.left + STAR.x, y: at.top - box.top + STAR.y };

  // пока звезда в пути, на её месте гнездо
  const hole = starSign(false);
  hole.classList.add('insp-hole');
  own.style.visibility = 'hidden';
  spot.append(hole);

  const layer = el('div', 'insp-fx');
  layer.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas');
  const k = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(box.width * k);
  cv.height = Math.round(box.height * k);
  const star = starSign(true);
  const tail = /** @type {SVGElement} */ (star.querySelector('.is-t')), body = /** @type {SVGElement} */ (star.querySelector('.is-b'));
  star.style.visibility = 'hidden';
  layer.append(cv, star);
  app.append(layer);
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));

  /** Путь: за правым краем так далеко, чтобы крупная звезда вошла в лист целиком, а не возникла на нём. */
  const way = (box.width - to.x + STAR.r * NEAR + 8) / UX;
  /** @type {Crumb[]} */
  const crumbs = [];
  /** @param {number} x @param {number} y @param {number} vx @param {number} vy @param {number} t @param {number} big */
  const crumb = (x, y, vx, vy, t, big) => {
    const m = Math.random() ** 2.4;
    crumbs.push({ x, y, vx, vy, t, r: (.4 + m * 1.1) * big, life: .32 + Math.random() * .4 });
  };

  let t0 = 0, last = 0, hit = 0, shed = 0;
  const end = () => {
    layer.remove();
    hole.remove();
    own.style.visibility = '';
    app.removeEventListener('pointerdown', end, true);
  };
  app.addEventListener('pointerdown', end, { capture: true, once: true });

  /** Где звезда и какая она: s от 0 (у глаза) до 1 (в гнезде). @param {number} s */
  const pos = (s) => {
    const p = s ** 1.7;
    return { x: to.x + UX * way * (1 - p), y: to.y + UY * way * (1 - p), size: 1 + (NEAR - 1) * (1 - p) ** 1.15, p };
  };
  /** @param {{x: number, y: number}} c @param {number} size @param {number} long @param {number} turn */
  const put = (c, size, long, turn) => {
    star.style.transform = `translate(${(c.x - STAR.x * size).toFixed(2)}px, ${(c.y - STAR.y * size).toFixed(2)}px) scale(${size.toFixed(4)})`;
    tail.setAttribute('transform', `translate(${ROOT.x} ${ROOT.y}) rotate(${DEG}) scale(${Math.max(1, long / (STAR.tail * size)).toFixed(3)} 1) rotate(${-DEG}) translate(${-ROOT.x} ${-ROOT.y})`);
    body.setAttribute('transform', `rotate(${turn.toFixed(1)} ${STAR.x} ${STAR.y})`);
  };

  const strike = (/** @type {number} */ now) => {
    hit = now;
    hole.remove();
    // из гнезда выбивает крошки: больше вперёд, куда летела звезда, часть отскакивает вверх
    for (let i = 0; i < 72; i++) {
      const back = i % 2 === 0;
      const a = back ? -Math.PI * (.14 + Math.random() * .5) : STAR.way + Math.PI + (Math.random() - .5) * 2.7;
      const v = (back ? 210 : 90) + Math.random() ** 1.3 * (back ? 430 : 300);
      crumb(to.x + Math.cos(a) * STAR.r * .8, to.y + Math.sin(a) * STAR.r * .8, Math.cos(a) * v, Math.sin(a) * v, now, 1.3);
    }
    // лист пружинит: соседи подаются от удара, дальние меньше
    const row = [...(spot.parentElement?.children || [])].filter((x) => x !== spot);
    row.forEach((x, i) => {
      const d = 5 / (i + 1);
      x.animate([{ transform: 'none' }, { transform: `translate(${d}px, ${d * .5}px)`, offset: .2 }, { transform: `translate(${-d * .25}px, 0)`, offset: .6 }, { transform: 'none' }], { duration: PRESS, easing: 'ease-out' });
    });
  };

  const step = (/** @type {number} */ t) => {
    if (!layer.isConnected) return;
    if (!spot.isConnected) { end(); return; }
    if (!t0) { t0 = last = t; }
    const now = t - t0 - WAIT, dt = Math.min(.034, (t - last) / 1000);
    last = t;
    requestAnimationFrame(step);
    if (now < 0) return;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, box.width, box.height);

    if (now < FLY) {
      const c = pos(now / FLY), was = pos(Math.max(0, now / FLY - .03));
      const v = { x: (c.x - was.x) / (FLY * .03 / 1000), y: (c.y - was.y) / (FLY * .03 / 1000) };
      // чем ближе к листу, тем ярче её свет на нём
      light(g, c.x, c.y, 70 + 46 * c.size, .1 + .2 * c.p);
      put(c, c.size, LONG * (.45 + .55 * c.p), -330 * (1 - c.p));
      star.style.visibility = '';
      for (shed += dt * 150; shed >= 1; shed--) {
        const a = Math.random() * Math.PI * 2, r = STAR.r * c.size * .72;
        crumb(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, v.x * .3 + Math.cos(a) * 46, v.y * .3 + Math.sin(a) * 46, now, .8 + .22 * c.size);
      }
    } else {
      if (!hit) strike(now);
      const s = now - hit, q = Math.min(1, s / LAY), z = Math.min(1, s / PRESS);
      if (s < 300) light(g, to.x, to.y, 165, .5 * (1 - s / 300) ** 1.6);
      // вошла и вдавилась, лист вернул её на место
      const size = z < .22 ? 1 - .17 * (z / .22) : z < .6 ? .83 + .21 * ((z - .22) / .38) : 1.04 - .04 * ((z - .6) / .4);
      put(to, size, STAR.tail + (LONG - STAR.tail) * (1 - q) ** 2.2, 0);
      if (s > PRESS && !crumbs.length) { end(); return; }
    }

    for (let i = crumbs.length - 1; i >= 0; i--) {
      const d = crumbs[i], q = (now - d.t) / 1000 / d.life;
      if (q >= 1) { crumbs.splice(i, 1); continue; }
      d.vx *= 1 - 1.6 * dt;
      d.vy = d.vy * (1 - 1.6 * dt) + FALL * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      g.strokeStyle = heat(q);
      g.globalAlpha = q > .8 ? (1 - q) / .2 : 1;
      g.lineWidth = d.r * 2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(d.x - d.vx * .016, d.y - d.vy * .016);
      g.lineTo(d.x, d.y);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  requestAnimationFrame(step);
}

/** Звезда остыла: золота больше нет, видно гнездо. @param {HTMLElement} spot кнопка звезды, уже пустая */
export function coolFx(spot) {
  if (!can()) return;
  const gold = starSign(true);
  gold.classList.add('insp-hole');
  spot.append(gold);
  gold.querySelector('.is-t')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 160, easing: 'ease-in', fill: 'both' });
  const a = gold.animate([
    { filter: 'none', opacity: 1 },
    { filter: 'brightness(.62) sepia(.5)', opacity: 1, offset: .55 },
    { filter: 'brightness(.28) sepia(.6)', opacity: 0 },
  ], { duration: 640, delay: 160, easing: 'ease-in-out', fill: 'both' });
  a.onfinish = a.oncancel = () => gold.remove();
}
