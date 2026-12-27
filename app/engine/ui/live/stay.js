// ПЛИТКА ВЕЩИ, КОТОРАЯ УШЛА ВМЕСТЕ С ДЕЛОМ. Последнюю горсть бросили, свиток прочитали: ядро вещь уже убрало, и лист
// перерисован без её плитки. Но сцена как раз про неё. Прежняя плитка встаёт на своё место поверх листа и доигрывает,
// соседки держатся там, где стояли, и смыкаются, только когда её не стало.

/** Имя плитки: чем она была до перерисовки. @param {HTMLElement} n */
const nameOf = (n) => { const d = n.dataset; return d.act || d.spell || d.atk || d.uid || ''; };
/** Плитки, которые сейчас видны. @param {HTMLElement} host */
const seenIn = (host) => /** @type {HTMLElement[]} */ ([...host.querySelectorAll('.ft-card')]).filter((n) => n.getClientRects().length);

/** @typedef {{n: HTMLElement, l: number, t: number, w: number, h: number, after: string[], before: string[]}} Stay after, before — кто стоял в том же ряду за ней и перед ней, ближние первыми */

/** Запомнить плитку до перерисовки. @param {HTMLElement} host лист или шторка @param {HTMLElement | null} n @returns {Stay | null} */
export function stay(host, n) {
  if (!n) return null;
  const v = host.getBoundingClientRect(), r = n.getBoundingClientRect(), row = /** @type {HTMLElement[]} */ ([...(n.parentElement?.children || [])]), i = row.indexOf(n);
  return { n, l: r.left - v.left, t: r.top - v.top, w: r.width, h: r.height, after: row.slice(i + 1).map(nameOf).filter(Boolean), before: row.slice(0, i).reverse().map(nameOf).filter(Boolean) };
}

/** Поставить её обратно, пока играет сцена. @param {HTMLElement} host @param {Stay} s @returns {{n: HTMLElement, drop: () => void}} drop — сцена кончилась: плитка убрана, соседки съехались */
export function put(host, s) {
  const n = /** @type {HTMLElement} */ (s.n.cloneNode(true));
  n.dataset.stay = '1';
  /** Встать в свой ряд рядом с прежней соседкой: место под плитку даёт сам лист. */
  const seat = () => {
    if (n.isConnected) return true;
    const all = seenIn(host), next = s.after.map((k) => all.find((x) => nameOf(x) === k)).find(Boolean), prev = next ? null : s.before.map((k) => all.find((x) => nameOf(x) === k)).find(Boolean);
    if (next) next.before(n); else if (prev) prev.after(n); else return false;
    return true;
  };
  /** @type {() => void} */
  let undo = () => {};
  // ряд ушёл вместе с последней плиткой: стоять ей на прежнем месте поверх листа
  if (!seat()) {
    const flat = getComputedStyle(host).position === 'static';
    if (flat) { host.style.position = 'relative'; undo = () => { host.style.position = ''; }; }
    n.style.cssText += `;position:absolute;margin:0;z-index:3;left:${s.l - host.clientLeft + host.scrollLeft}px;top:${s.t - host.clientTop + host.scrollTop}px;width:${s.w}px;height:${s.h}px`;
    host.append(n);
  }
  // ряды раскладывают ещё раз (шрифты, ширина: place.js) — она встаёт снова
  const eye = new MutationObserver(() => { seat(); });
  eye.observe(host, { childList: true, subtree: true });
  let on = true;
  return { n, drop() {
    if (!on) return;
    on = false;
    eye.disconnect();
    // съезжаются все части листа, и плитки, и рамки рядов с подписями: каждая на то, чего не проехал её хозяин
    /** @type {{x: HTMLElement, up: HTMLElement | null, l: number, t: number}[]} */
    const all = [];
    const walk = (/** @type {HTMLElement} */ box, /** @type {HTMLElement | null} */ up) => { for (const x of /** @type {HTMLElement[]} */ ([...box.children])) { if (x === n || !(x instanceof HTMLElement) || !x.getClientRects().length) continue; const r = x.getBoundingClientRect(); all.push({ x, up, l: r.left, t: r.top }); if (!x.matches('.ft-card, button')) walk(x, x); } };
    walk(host, null);
    n.remove();
    undo();
    const gone = new Map(all.map((o) => { const r = o.x.getBoundingClientRect(); return [o.x, [o.l - r.left, o.t - r.top]]; }));
    for (const { x, up } of all) {
      const d = gone.get(x) || [0, 0], u = (up && gone.get(up)) || [0, 0], dx = d[0] - u[0], dy = d[1] - u[1];
      if (Math.abs(dx) + Math.abs(dy) > 2) x.animate([{ translate: `${dx}px ${dy}px` }, { translate: `${-dx * .03}px ${-dy * .03}px`, offset: .75 }, { translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.4, 0, .2, 1)' });
    }
  } };
}
