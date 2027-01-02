// @ts-check
// ОБМЕН ЕДИНИЦ И ЯЧЕЕК ПЕРЕТАСКИВАНИЕМ (Алексей 2026-12-26: «с одной стороны, что у нас есть в единицах чародейства, с другой…
// в ячейках заклинаний… игрок просто перетаскивает одно в другое. И все. А между ними… картинка… что это потратит
// бонусное действие»; одобрено в тот же день, знак бонусного действия он поставил к названию окна).
//
// ЧТО ПРОИСХОДИТ
//  • Единицы → ячейка. Палец зачерпнул из лунок горсть звёзд. Над кругом в горсть добираются недостающие (сколько он стоит) или
//    ссыпаются лишние. Отпустили: звёзды сошлись в точку над лункой, сплавились в кристалл, он тяжёлый, упал в лунку, соседи вздрогнули.
//  • Ячейка → единицы. Палец вынул кристалл, лунка пуста. Отпустили над звёздами: кристалл ударил в поле и раскололся, из него
//    высыпалось столько звёзд, какого он круга; каждая легла в свою лунку. Не хватило лунок: лишние упали вниз и догорели.
//  • Отпустили мимо или нельзя: всё возвращается в свои лунки.
// Носят сами знаки листа (копия того же .pip), другой картинки нет. Можно и двумя нажатиями: что отдать, потом куда.
//
// ПАЛЕЦ. Со звёзд тянут в любую сторону. С ячейки вбок (палец вниз или вверх листает окно). Пока вещь в пальце, окно и шторки стоят.
import { roman, plural } from '../words.js';
import { POINTS_FOR_SLOT } from '../tile.js';
import { el, btn, svg, pip, softBtn } from './own-kit.js';
import { noLine } from './fight.js';
import { slotGems, slotWords } from '../res.js';
import { stage, can, clamp, mix, inn, out as ease, both, rnd, RAMP, press, shove } from '../live/kit.js';

const SP = 'sorcery-points', SLOP = 7;
const units = (/** @type {number} */ n) => `${n} ${plural(n, 'единицу', 'единицы', 'единиц')}`;
/** @typedef {{el: HTMLElement, x: number, y: number, vx: number, vy: number, s: number, nest: HTMLElement | null, home: number}} Part */

/** @param {any} ctx @param {HTMLElement} out строка отказа @returns {HTMLElement} */
export function swapBoard(ctx, out) {
  const board = el('div', 'sb'), left = el('div', 'sb-side is-pt'), mid = el('div', 'sb-mid'), right = el('div', 'sb-side is-sl');
  const lh = el('div', 'sb-h'), rh = el('div', 'sb-h'), field = btn('sb-field', () => tap('pt')), list = el('div', 'sb-rows'), say = el('p', 'sb-say'), low = el('div', 'sb-low');
  say.setAttribute('aria-live', 'polite');
  board.dataset.stay = '';
  rh.append(el('span', '', 'Ячейки'), el('small', '', 'цена'));
  left.append(lh, field);
  right.append(rh, list);
  const res = () => ctx.sheet.res[SP];
  // между стрелками лежат сами знаки листа, не их копия: сменится звезда или ячейка в облике, сменится и тут
  const pic = el('div', 'sb-pic');
  pic.append(svg('', '0 0 64 96', '<path class="a is-to" d="M6 27C16 7 42 5 51 20l6-4-1 19-17-6 6-4C38 15 21 17 14 31z"/><path class="a is-fro" d="M58 69C48 89 22 91 13 76l-6 4 1-19 17 6-6 4c7 10 24 8 31-6z"/>'),
    pip(SP, res()), el('i', 'pip pip-gem rs rs-slot'));
  mid.append(pic);
  low.append(say);
  board.append(left, mid, right, low);

  /** @type {HTMLElement[]} */ let nests = [];
  /**
   * Круг: его лунки (обычные ячейки, за ними ячейки договора), give — из какой уйдёт отданная (договора раньше обычной, как и в
   * ядре), hole — куда ляжет новая (она обычная; все заняты — открывается ещё одна, more).
   * @typedef {{b: HTMLElement, nests: HTMLElement[], cost: number, left: number, give: number, hole: number, own: number, more?: HTMLElement}} Row
   */
  /** @type {Map<number, Row>} */ let rows = new Map();
  /** Что отмечено нажатием: 'pt' или круг ячейки. @type {'pt' | number | null} */ let picked = null;
  let busy = false, mine = false, eaten = false;

  const nest = (/** @type {Element} */ p, /** @type {boolean} */ full) => { const n = el('span', 'sb-nest'); n.append(p); n.classList.toggle('is-off', !full); return n; };
  function draw() {
    const r = res(), slots = ctx.sheet.slots || [], pays = ctx.sheet.slotsPay || [];
    lh.replaceChildren(el('span', '', 'Единицы'), el('b', '', `${r.left} из ${r.max}`));
    nests = Array.from({ length: r.max }, (_, i) => nest(pip(SP, r), i < r.left));
    field.replaceChildren(...nests);
    field.style.setProperty('--n', String(r.max > 4 ? 3 : 2));
    field.setAttribute('aria-label', `Единицы чародейства: ${r.left} из ${r.max}`);
    rows = new Map();
    for (let l = 1; l <= 9; l++) {
      const have = pays.find((/** @type {any} */ x) => x.lvl === l) || slots.find((/** @type {any} */ x) => x.lvl === l) || { left: 0, max: 0 }, cost = POINTS_FOR_SLOT[l] || 0;
      if (!have.max && !have.left && !(cost && cost <= r.max)) continue;
      const ns = slotGems(have, { cls: 'pip-gem' }).map((p) => { const full = !p.classList.contains('is-spent'); p.classList.remove('is-spent'); return nest(p, full); });
      const own = ns.filter((n) => !n.querySelector('.rs-pact')).length, lit = ns.map((n) => !n.classList.contains('is-off'));
      const b = btn('sb-row', () => tap(l)), ps = el('span', 'sb-gems'), pr = el('span', 'sb-pr');
      b.dataset.lvl = String(l);
      if (cost) pr.append(String(cost), pip(SP, r));
      ps.append(...ns);
      b.append(pr, el('b', roman(l).length > 3 ? 'is-long' : '', roman(l)), ps);
      b.classList.toggle('is-dear', !cost || cost > r.left);
      b.setAttribute('aria-label', `${roman(l)} круг, ${slotWords(have)}${cost ? `, создать стоит ${units(cost)}` : ''}, отдать даст ${units(l)}`);
      rows.set(l, { b, nests: ns, cost, left: have.left, give: lit.lastIndexOf(true), hole: lit.slice(0, own).filter(Boolean).length, own });
    }
    list.replaceChildren(...[...rows.values()].map((x) => x.b));
    low.replaceChildren(say, ...(mine ? [softBtn('Отменить', () => { mine = false; ctx.stay('обмены делают подряд', () => ctx.play({ t: 'undo' })); ctx.redraw(); picked = null; draw(); }, 'sb-undo')] : []));
    show();
  }

  // ——— что можно и что будет ———
  const room = () => res().max - res().left;
  const words = () => {
    const r = res();
    if (picked === 'pt') return 'Теперь нажмите круг, ячейка которого нужна.';
    if (picked && !room()) return 'Запас единиц полон, обменивать не на что.';
    if (picked) return room() < picked ? `Нажмёте на звёзды: войдёт только ${room()} из ${picked}, остальное пропадёт.` : `Теперь нажмите на звёзды: ячейка ${roman(picked)} круга даст ${units(picked)}.`;
    if (r.left < 2 && ![...rows.values()].some((x) => x.left)) return 'Обменивать пока нечего. Всё вернёт долгий отдых.';
    return 'Потяните звёзды на ячейку или ячейку на звёзды.';
  };
  /** Подсветить путь. @param {'pt' | number | null} what что в руке @param {'pt' | number | null} [aim] над чем */
  function show(what = picked, aim = null) {
    board.dataset.dir = what === 'pt' ? 'to' : what ? 'fro' : '';
    const r = res(), give = typeof what === 'number' ? what : 0;
    field.classList.toggle('is-goal', !!give && room() > 0);
    field.classList.toggle('is-aim', aim === 'pt');
    field.classList.toggle('is-pick', picked === 'pt');
    nests.forEach((n, i) => n.classList.toggle('is-wait', !!give && i >= r.left && i < r.left + give));
    const num = /** @type {HTMLElement} */ (lh.lastElementChild);
    const to = aim === 'pt' ? Math.min(r.max, r.left + give) : typeof aim === 'number' && what === 'pt' ? r.left - (rows.get(aim)?.cost || 0) : r.left;
    num.textContent = to === r.left ? `${r.left} из ${r.max}` : `${r.left} → ${to}`;
    for (const [l, x] of rows) {
      const ok = what === 'pt' && !!x.cost && x.cost <= r.left;
      x.b.classList.toggle('is-goal', ok);
      x.b.classList.toggle('is-aim', ok && aim === l);
      x.b.classList.toggle('is-shut', what === 'pt' && !ok);
      x.b.classList.toggle('is-pick', picked === l);
      if (ok && aim === l) spare(x); else x.nests.forEach((n) => n.classList.remove('is-wait'));
      if (aim !== l) { x.more?.remove(); x.more = undefined; }
    }
    say.textContent = words();
    say.classList.remove('is-no');
  }
  /** Лунка, куда ляжет новая ячейка; все заняты — рядом открывается ещё одна. @param {Row} x */
  function spare(x) {
    let n = x.hole < x.own ? x.nests[x.hole] : x.more;
    if (!n) {
      n = x.more = nest(slotGems({ left: 1, max: 1 }, { cls: 'pip-gem' })[0], false);
      const row = /** @type {Element} */ (x.b.querySelector('.sb-gems'));
      row.insertBefore(n, x.nests[x.own] || null);
    }
    n.classList.add('is-wait');
    return n;
  }
  const tell = (/** @type {string} */ t, no = false) => { say.textContent = t; say.classList.toggle('is-no', no); };

  // ——— вещь в воздухе ———
  /** @type {HTMLElement | null} */ let air = null;
  /** @type {DOMRect} */ let o0;
  /** @type {Part[]} */ let parts = [];
  /** @type {((t: number, dt: number) => boolean)[]} */ let jobs = [];
  let raf = 0, last = 0;
  const loop = (/** @type {number} */ t) => {
    raf = 0;
    if (!board.isConnected) { land(); return; }
    const dt = clamp((t - last) / 1000, .001, .034);
    last = t;
    jobs = jobs.filter((j) => j(t, dt));
    for (const p of parts) p.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) rotate(${clamp(p.vx * .0005, -.5, .5).toFixed(3)}rad) scale(${p.s.toFixed(3)})`;
    if (jobs.length) raf = requestAnimationFrame(loop);
  };
  const job = (/** @type {(t: number, dt: number) => boolean} */ f) => { jobs.push(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  /** @param {number} ms @param {(q: number) => void} f @returns {Promise<void>} */
  const run = (ms, f) => new Promise((ok) => { let a = 0; job((t) => { if (!a) a = t; const q = clamp((t - a) / ms); f(q); if (q >= 1) ok(); return q < 1; }); });
  const lift = () => {
    if (air) return;
    const host = /** @type {HTMLElement} */ (board.closest('.drawer-layer') || document.body);
    air = el('div', 'sb-air');
    air.setAttribute('aria-hidden', 'true');
    host.append(air);
    o0 = air.getBoundingClientRect();
  };
  const land = () => { jobs = []; parts = []; air?.remove(); air = null; };
  const spot = (/** @type {Element} */ n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - o0.left, y: r.top + r.height / 2 - o0.top, w: r.width }; };
  const BIG = 30;
  /** Вынуть знак из лунки. @param {HTMLElement} n @returns {Part} */
  function take(n) {
    const p = /** @type {HTMLElement} */ (n.firstElementChild), s = spot(p), f = el('span', 'sb-fly');
    f.append(p.cloneNode(true));
    /** @type {HTMLElement} */ (air).append(f);
    n.classList.add('is-off');
    const part = { el: f, x: s.x, y: s.y, vx: 0, vy: 0, s: s.w / BIG, nest: n, home: s.w / BIG };
    parts.push(part);
    return part;
  }
  /** Положить обратно в свои лунки. @param {Part[]} ps */
  async function home(ps) {
    await Promise.all(ps.map((p, i) => { const a = { x: p.x, y: p.y, s: p.s }, z = spot(/** @type {HTMLElement} */ (p.nest)); return run(150 + Math.hypot(z.x - a.x, z.y - a.y) * .35 + i * 18, (q) => { const e = both(q); p.x = mix(a.x, z.x, e); p.y = mix(a.y, z.y, e); p.s = mix(a.s, p.home, e); }); }));
    for (const p of ps) { p.nest?.classList.remove('is-off'); p.el.remove(); }
    parts = parts.filter((p) => !ps.includes(p));
  }

  /** @type {{what: 'pt' | number, id: number, x: number, y: number, up: number, aim: 'pt' | number | null} | null} */ let held = null;
  /** Горсть: столько звёзд, сколько стоит круг под ней. @param {number} n */
  function handful(n) {
    const r = res();
    n = Math.min(n, r.left);
    while (parts.length < n) take(nests[r.left - 1 - parts.length]);
    const extra = parts.splice(n);
    if (extra.length) { parts.push(...extra); home(extra); }
  }
  /** Звёзды, что сейчас в горсти. */
  let hand = 0;
  const follow = (/** @type {number} */ t, /** @type {number} */ dt) => {
    if (!held) return false;
    const many = held.what === 'pt', n = hand;
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      if (!p) continue;
      const a = i * 2.4 + t / 900, R = many && n > 1 ? 7 + 5.2 * Math.sqrt(i + .5) : 0, k = many ? 520 - i * 38 : 520, c = 2 * Math.sqrt(k) * .78;
      const tx = held.x + Math.cos(a) * R, ty = held.y - held.up + Math.sin(a) * R;
      p.vx += ((tx - p.x) * k - p.vx * c) * dt;
      p.vy += ((ty - p.y) * k - p.vy * c) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.s += ((many ? .8 : 1.12) - p.s) * Math.min(1, dt * 14);
    }
    return true;
  };
  /** Над чем вещь. Она висит чуть выше пальца, чтобы её было видно; место считаем посередине: верно и по пальцу, и по вещи. */
  function aimAt() {
    if (!held) return;
    const m = mid.getBoundingClientRect(), x = held.x + o0.left, y = held.y - held.up * .45 + o0.top, b = board.getBoundingClientRect();
    /** @type {'pt' | number | null} */ let aim = null;
    if (typeof held.what === 'number') { if (x < m.left + m.width * .6 && y > b.top - 50 && y < b.bottom + 30) aim = 'pt'; }
    else if (x > m.left + m.width * .5) {
      let best = 40;
      for (const [l, v] of rows) { const q = v.b.getBoundingClientRect(), d = Math.abs(y - q.top - q.height / 2); if (d < best) { best = d; aim = l; } }
    }
    if (aim === held.aim) return;
    held.aim = aim;
    const r = res();
    show(held.what, aim);
    if (typeof held.what === 'number') {
      const n = held.what, fit = Math.min(n, room());
      tell(!fit ? 'Запас единиц полон, обменивать не на что.' : fit < n ? `Войдёт только ${fit} из ${n}, остальное пропадёт.` : aim ? `Отпустите: +${n} в запас.` : `Ячейка ${roman(n)} круга даст ${units(n)}.`, fit < n);
      return;
    }
    const w = aim && aim !== 'pt' ? rows.get(aim) : null;
    if (!w) { tell('Донесите до круга, ячейка которого нужна.'); return; }
    if (!w.cost) { tell(`Ячейку ${roman(/** @type {number} */ (aim))} круга создать нельзя, только до V.`, true); return; }
    if (w.cost > r.left) { tell(`${roman(/** @type {number} */ (aim))} круг стоит ${units(w.cost)}, а у вас ${r.left}.`, true); return; }
    hand = w.cost;
    handful(hand);
    tell(`Отпустите: ${units(w.cost)} за ячейку ${roman(/** @type {number} */ (aim))} круга.`);
  }

  /** Обмен. @param {'pt' | number} what @param {'pt' | number} to */
  async function trade(what, to) {
    const lvl = /** @type {number} */ (what === 'pt' ? to : what), r = res(), had = r.left, x = rows.get(lvl);
    if (!x) return;
    out.replaceChildren();
    const goal = what === 'pt' ? spare(x) : null, holes = nests.slice(had, had + lvl);
    const got = ctx.stay('обмены делают подряд', () => ctx.play({ t: 'use', act: what === 'pt' ? 'points-to-slot' : 'slot-to-points', opts: { slot: lvl } }));
    busy = true;
    if (got.no) {
      await home([...parts]);
      busy = false; picked = null; land(); draw();
      noLine(ctx, out, got.no, () => out.replaceChildren());
      return;
    }
    mine = true;
    ctx.redraw();
    if (can()) await (goal ? fuse(goal, x.b) : crack(holes, lvl));
    busy = false; picked = null;
    if (!board.isConnected) { land(); return; }
    draw();
    land();
    // в бою бонусное действие одно: делать здесь больше нечего, и окно уходит само (leave.js)
    if (ctx.hero.state?.turn) setTimeout(() => { if (board.isConnected) ctx.leave(); }, 520);
  }
  const scene = () => stage(/** @type {HTMLElement} */ (board.closest('.drawer-layer') || board), {});
  const near = () => [...board.querySelectorAll('.sb-row, .sb-field')].map((n) => /** @type {HTMLElement} */ (n));

  /** Звёзды сплавились в кристалл, он упал в лунку. @param {HTMLElement} goal @param {HTMLElement} row */
  async function fuse(goal, row) {
    const z = spot(goal), P = { x: z.x, y: z.y - 20 }, from = parts.map((p) => ({ x: p.x, y: p.y, s: p.s })), far = Math.max(...from.map((a) => Math.hypot(a.x - P.x, a.y - P.y)));
    await Promise.all(parts.map((p, i) => run(150 + far * .7 + i * 26, (q) => { const e = inn(q, 1.8), a = from[i], h = Math.sin(q * Math.PI) * (i % 2 ? 14 : -14); p.x = mix(a.x, P.x, e) + h; p.y = mix(a.y, P.y, e) - Math.abs(h) * .8; p.s = mix(a.s, .62, e); })));
    for (const p of parts) p.el.remove();
    parts = [];
    const f = el('span', 'sb-fly is-hot');
    f.append(/** @type {Element} */ (goal.firstElementChild).cloneNode(true));
    air?.append(f);
    const w = /** @type {Element} */ (goal.firstElementChild).getBoundingClientRect().width / BIG;
    /** @type {Part} */ const g = { el: f, x: P.x, y: P.y, vx: 0, vy: 0, s: .6, nest: goal, home: w };
    parts.push(g);
    const S = scene();
    S.run((t) => t < 700);
    for (let i = 0; i < 22; i++) { const a = rnd(0, 6.28), v = rnd(50, 220); S.crumb(P.x, P.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.pink, r: rnd(.5, 1.3) }); }
    await run(150, (q) => { g.s = mix(.6, 1.15, ease(q, 3)); g.y = P.y - 6 * ease(q); });
    f.classList.remove('is-hot');
    const y0 = g.y;
    await run(130, (q) => { const e = inn(q, 2.4); g.y = mix(y0, z.y, e); g.s = mix(1.15, w, e); });
    goal.classList.remove('is-off', 'is-wait');
    f.remove();
    parts = [];
    if (S.live) {
      press(S, goal, 1.5);
      shove(S, { x: z.x, y: z.y }, { push: 5, far: 130, ms: 260, list: near().filter((n) => n !== row) });
      for (let i = 0; i < 16; i++) { const a = rnd(-Math.PI, 0), v = rnd(50, 190); S.crumb(z.x, z.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.2, .45) }); }
    }
    await run(260, () => {});
  }
  /** Кристалл ударил в поле и раскололся на звёзды. @param {HTMLElement[]} holes свободные лунки @param {number} n сколько звёзд внутри */
  async function crack(holes, n) {
    const g = parts[0], zs = holes.map(spot), C = { x: zs.reduce((s, z) => s + z.x, 0) / zs.length, y: zs.reduce((s, z) => s + z.y, 0) / zs.length }, a = { x: g.x, y: g.y, s: g.s };
    await run(130 + Math.hypot(a.x - C.x, a.y - C.y) * .7, (q) => { const e = inn(q, 2.2); g.x = mix(a.x, C.x, e); g.y = mix(a.y, C.y, e) - Math.sin(q * Math.PI) * 18; g.s = mix(a.s, 1, e); });
    g.el.remove();
    parts = [];
    const S = scene(), floor = spot(field).y + field.offsetHeight / 2 + 70;
    S.run((t) => t < 900);
    shove(S, C, { push: 6, far: 130, ms: 260, list: near().filter((x) => x !== field) });
    press(S, field, .35);
    for (let i = 0; i < 26; i++) { const b = rnd(0, 6.28), v = rnd(60, 270); S.crumb(C.x, C.y, Math.cos(b) * v, Math.sin(b) * v, { ramp: RAMP.mana, r: rnd(.6, 1.7) }); }
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      const f = el('span', 'sb-fly'), z = zs[i], h = holes[i], vx = rnd(-1, 1) * 70;
      f.append(/** @type {Element} */ (nests[0].firstElementChild).cloneNode(true));
      air?.append(f);
      /** @type {Part} */ const p = { el: f, x: C.x, y: C.y, vx: 0, vy: 0, s: .5, nest: h || null, home: 1 };
      parts.push(p);
      const w = /** @type {Element} */ (nests[0].firstElementChild).getBoundingClientRect().width / BIG;
      if (z) {
        await run(250 + i * 55, (q) => { p.x = mix(C.x, z.x, ease(q)); p.y = mix(C.y, z.y, inn(q, 1.6)) - Math.sin(q * Math.PI) * 30; p.s = mix(.5, w, q); });
        h.classList.remove('is-off', 'is-wait');
        f.remove();
        if (S.live) press(S, h, 1.3);
      } else {
        // лунки нет: скатилась с поля вниз и догорела
        await run(620, (q) => { p.x = C.x + vx * q * 1.4; p.y = mix(C.y, floor, inn(q, 2)) - Math.sin(Math.min(1, q * 2) * Math.PI) * 26; p.s = w * (q > .55 ? 1 - (q - .55) / .45 : 1); });
        f.remove();
      }
    }));
    await run(200, () => {});
  }

  // ——— палец и мышь ———
  const hold = (/** @type {PointerEvent} */ e) => ({ x: e.clientX - o0.left, y: e.clientY - o0.top });
  /** @type {{what: 'pt' | number, id: number, x: number, y: number, touch: boolean} | null} */ let down = null;
  board.addEventListener('pointerdown', (e) => {
    eaten = false;
    if (busy || held || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const t = /** @type {Element} */ (e.target), row = /** @type {HTMLElement | null} */ (t.closest('.sb-row')), l = Number(row?.dataset.lvl);
    if (row ? !rows.get(l)?.left : !t.closest('.sb-field') || !res().left) return;
    down = { what: row ? l : 'pt', id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
  });
  const move = (/** @type {PointerEvent} */ e) => {
    if (held && e.pointerId === held.id) { Object.assign(held, hold(e)); aimAt(); return; }
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) < SLOP) return;
    if (down.touch && down.what !== 'pt' && Math.abs(dy) > 1.3 * Math.abs(dx)) { down = null; return; } // листают окно
    picked = null;
    lift();
    held = { what: down.what, id: down.id, ...hold(e), up: down.touch ? 30 : 0, aim: /** @type {any} */ (undefined) };
    down = null;
    eaten = true;
    if (held.what === 'pt') { hand = Math.min(2, res().left); handful(hand); } else { const x = /** @type {Row} */ (rows.get(held.what)); hand = 1; take(x.nests[x.give]); }
    aimAt();
    job(follow);
  };
  const up = (/** @type {PointerEvent} */ e) => {
    down = null;
    if (!held || e.pointerId !== held.id) return;
    const { what, aim } = held, r = res();
    held = null;
    const ok = e.type === 'pointerup' && aim && (what === 'pt' ? aim !== 'pt' && !!rows.get(aim)?.cost && /** @type {any} */ (rows.get(aim)).cost <= r.left : room() > 0);
    if (ok) { void trade(what, /** @type {'pt' | number} */ (aim)); return; }
    const why = say.classList.contains('is-no') && aim ? say.textContent : '';
    busy = true;
    void home([...parts]).then(() => { busy = false; land(); draw(); if (why) tell(why, true); });
  };
  // слушает весь документ: палец уходит с плитки, а кнопка под ним своя
  const on = /** @type {const} */ ([['pointermove', move], ['pointerup', up], ['pointercancel', up]]);
  for (const [n, f] of on) document.addEventListener(n, function g(e) { if (!board.isConnected && seen) { document.removeEventListener(n, g); return; } f(/** @type {PointerEvent} */ (e)); });
  let seen = false;
  requestAnimationFrame(() => { seen = true; });
  const mineTouch = (/** @type {TouchEvent} */ e) => { if (held || down?.what === 'pt') { if (e.cancelable) e.preventDefault(); e.stopPropagation(); } };
  board.addEventListener('touchmove', mineTouch, { passive: false });
  board.addEventListener('contextmenu', (e) => e.preventDefault());

  // ——— двумя нажатиями ———
  /** @param {'pt' | number} at */
  function tap(at) {
    if (eaten) { eaten = false; return; }
    if (busy) return;
    const r = res(), x = at === 'pt' ? null : rows.get(at);
    if (picked === at) { picked = null; show(); return; }
    if (at === 'pt' && typeof picked === 'number') {
      if (!room()) { tell('Запас единиц полон, обменивать не на что.', true); return; }
      const g = /** @type {Row} */ (rows.get(picked));
      lift(); take(g.nests[g.give]);
      void trade(picked, 'pt');
      return;
    }
    if (x && picked === 'pt') {
      if (!x.cost) { tell(`Ячейку ${roman(/** @type {number} */ (at))} круга создать нельзя, только до V.`, true); return; }
      if (x.cost > r.left) { tell(`${roman(/** @type {number} */ (at))} круг стоит ${units(x.cost)}, а у вас ${r.left}.`, true); return; }
      lift(); handful(x.cost);
      void trade('pt', at);
      return;
    }
    if (at === 'pt' ? r.left < 2 : !x?.left) { tell(at === 'pt' ? 'Самая дешёвая ячейка стоит 2 единицы.' : x?.cost ? `Здесь пусто. Ячейка ${roman(/** @type {number} */ (at))} круга стоит ${units(x.cost)}: потяните сюда звёзды.` : 'Здесь пусто.', true); return; }
    picked = at;
    show();
  }
  draw();
  return board;
}
