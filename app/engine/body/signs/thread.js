// @ts-check
// Нить концентрации (B5, план 4.6 пункт 5). Это понятность, а не украшение:
// пока нить цела, заклинание держится.
//
// Физический сценарий (скилл «Физическая правда эффектов», шесть звеньев):
//  1. Причина. Маг начал заклинание с концентрацией (событие conc.start).
//     Урон заставляет держать его усилием (conc.check), провал рвёт нить
//     (conc.break после проваленной проверки), конец по своей воле развязывает.
//  2. Носитель. Сама нить: тонкая светлая жилка воли мага. Она светится сама,
//     еле-еле, вокруг не светится ничего. Выходит из карточки заклинания.
//  3. Контакт. Узелок на карточке (одна точка, на краю, где нет надписей) и
//     другой конец: шпилька в раме (край рамы), шпилька в шве между карточками
//     или ничего (узелок на самой карточке, свободный хвостик).
//  4. Материал. Нить нерастяжимая и лёгкая: провисает под своей тяжестью,
//     едет за карточкой. Карточку тряхнуло — нить натягивается: прямеет,
//     тоньше и ярче; отпустило — дрожит, как струна, и затихает.
//  5. Последствие. Успех: нить звенит и снова провисает. Провал: нить сперва
//     натягивается до предела, потом лопается в одной точке; обе половинки
//     отдачей отлетают к своим концам и повисают; карточку, которую нить
//     держала, отпускает (один толчок от шпильки). Хвостик без шпильки
//     падает с карточки и ложится на то, что под ней.
//  6. Возврат. Висящие половинки распускаются с порванного конца к узелку:
//     волокна редеют и тают там, где висят; узелок уходит последним. Конец по
//     своей воле: узелок развязывается, нить сползает и тает, где легла.
//
// Жёстко (условие Алексея 2026-12-02): нить никогда не ложится поверх кнопок
// и текста. Поэтому концы выбираются по вёрстке (anchorFor): край рамы — по
// прямой, где на пути нет ни одного тела и ни одной строки; шов — внутри щели
// между карточками; узелок — в углу карточки, где нет надписей. Проверка
// tests/body/signs-stand.test.js меряет каждый кадр.
//
// В покое нить — неподвижная картинка (overlay stay): кадров не просит.

import { placeOf } from "../place.js";
import { clamp01, ease } from "../gl/kit.js";
import { nudge } from "../forces.js";

/** @typedef {import('../world.js').Body} Body */
/** @typedef {import('../world.js').Rect} Rect */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */
/** @typedef {'frame'|'seam'|'knot'} Anchor */

/** @param {number} a @param {number} b @param {number} t */
const mix = (a, b, t) => a + (b - a) * t;

/** Тяжесть нити, точек за мс² (у частиц мира 1500 точек в с²; нить в воздухе легче падает). */
const G = 0.0011;
/** Затухание скорости за шаг 4 мс: нить лёгкая, воздух её успокаивает. */
const AIR = 0.985;
/** Шаг расчёта, мс. */
const H = 4;
/** Упругость на изгиб (доля за проход): нить гнётся дугой, а не углами. */
const BEND = 0.08;
/** Сколько звеньев у нити. */
const N = 16;
/** Ниже этой скорости (точек за мс) нить считается успокоившейся. */
const CALM = 0.0025;
/**
 * Вид нити: цвет, свечение, толщина, узелок и шпилька.
 * @typedef {{ink: RGB, hot: RGB, w: number, glow: number, knot: number, pin: number, pinRing: boolean}} Look
 */
/** Нить концентрации: тёплое светлое золото, светится сама. @type {Look} */
export const THREAD_LOOK = {
  ink: [255, 228, 176],
  hot: [255, 246, 222],
  w: 1.35,
  glow: 1,
  knot: 2.1,
  pin: 1.8,
  pinRing: true,
};
/** Времена, мс. */
export const THREAD_T = {
  cast: 320, // кончик летит от узелка к шпильке
  strain: 150, // перед разрывом нить натягивается до предела
  fray: 1100, // половинки распускаются
  untie: 700, // конец по своей воле: узелок развязывается, нить тает
};

/**
 * Где завязать нить и куда закрепить второй конец. Ничего не пересекает:
 * ни другие тела (кнопки), ни строки текста.
 * @param {import('../world.js').World} world
 * @param {Body} card
 * @param {Anchor} kind
 * @param {Rect[]} texts  строки текста на сцене (координаты сцены, в покое)
 * @returns {{kind: Anchor, knot: {x: number, y: number}, pin: {x: number, y: number, body: Body|null}|null, tail: number, side: string}|null}
 */
export function anchorFor(world, card, kind, texts) {
  const r = card.rect;
  const F = world.frame;
  const others = world.bodies.filter(
    (b) => b !== card && !b.k.fixed && !isAncestor(b, card),
  );
  /** Отрезок свободен: не задевает ни тела, ни строки текста (с запасом pad). */
  const free = (
    /** @type {number} */ x0,
    /** @type {number} */ y0,
    /** @type {number} */ x1,
    /** @type {number} */ y1,
    pad = 2,
  ) =>
    !others.some((b) => segHitsRect(x0, y0, x1, y1, grow(b.rect, pad))) &&
    !texts.some((t) => segHitsRect(x0, y0, x1, y1, grow(t, pad)));
  if (kind === "frame") {
    // короткая нить от края карточки к ближнему краю рамы, по прямой
    const sides = [
      {
        side: "left",
        d: r.x - F.x,
        knot: { x: r.x, y: r.y + r.h * 0.66 },
        pin: { x: F.x, y: r.y + r.h * 0.66 },
      },
      {
        side: "right",
        d: F.x + F.w - (r.x + r.w),
        knot: { x: r.x + r.w, y: r.y + r.h * 0.66 },
        pin: { x: F.x + F.w, y: r.y + r.h * 0.66 },
      },
      {
        side: "bottom",
        d: F.y + F.h - (r.y + r.h),
        knot: { x: r.x + r.w * 0.78, y: r.y + r.h },
        pin: { x: r.x + r.w * 0.78, y: F.y + F.h },
      },
      {
        side: "top",
        d: r.y - F.y,
        knot: { x: r.x + r.w * 0.78, y: r.y },
        pin: { x: r.x + r.w * 0.78, y: F.y },
      },
    ].sort((a, b) => a.d - b.d);
    for (const s of sides) {
      if (s.d < 8) continue;
      // сам узелок на карточке: от края внутрь на 3 точки не должно быть текста
      if (free(s.knot.x, s.knot.y, s.pin.x, s.pin.y))
        return {
          kind,
          knot: s.knot,
          pin: { ...s.pin, body: null },
          tail: 0,
          side: s.side,
        };
    }
    return null;
  }
  if (kind === "seam") {
    // нить уходит в шов к соседней карточке и лежит в нём, шпилька в панели
    const sib = others.filter(
      (b) => b.parent === card.parent && b.kind === card.kind,
    );
    /** @type {{side: string, gap: number, x: number}[]} */
    const seams = [];
    for (const b of sib) {
      const overlapY =
        Math.min(r.y + r.h, b.rect.y + b.rect.h) - Math.max(r.y, b.rect.y);
      if (overlapY < r.h * 0.6) continue;
      const gR = b.rect.x - (r.x + r.w);
      const gL = r.x - (b.rect.x + b.rect.w);
      if (gR >= 6 && gR < 24)
        seams.push({ side: "right", gap: gR, x: r.x + r.w + gR / 2 });
      if (gL >= 6 && gL < 24)
        seams.push({ side: "left", gap: gL, x: r.x - gL / 2 });
    }
    seams.sort(
      (a, b) => (a.side === "right" ? -1 : 1) - (b.side === "right" ? -1 : 1),
    );
    for (const s of seams) {
      const kx = s.side === "right" ? r.x + r.w : r.x;
      const knot = { x: kx, y: r.y + r.h * 0.5 };
      const pin = { x: s.x, y: r.y + r.h - 9 };
      // от узелка нить сразу входит в шов: проверяем путь по шву
      if (free(s.x, knot.y, pin.x, pin.y, 0.5)) {
        const panel = card.parent;
        return {
          kind,
          knot,
          pin: { ...pin, body: panel },
          tail: 0,
          side: s.side,
        };
      }
    }
    return null;
  }
  // узелок на самой карточке: в верхнем углу, хвостик висит вдоль края
  for (const side of ["right", "left"]) {
    const x = side === "right" ? r.x + r.w - 7 : r.x + 7;
    const knot = { x, y: r.y + 7 };
    const tail = Math.min(26, r.h * 0.3);
    if (free(x, knot.y, x, knot.y + tail + 3, 1.5))
      return { kind, knot, pin: null, tail, side };
  }
  return null;
}

/**
 * Нить концентрации на холсте «над».
 * @param {{overlay: ReturnType<typeof import('../overlay.js').createOverlay>, world: import('../world.js').World}} ctx
 * @param {Body} card  карточка заклинания
 * @param {NonNullable<ReturnType<typeof anchorFor>>} at
 * @param {{seed?: number, quick?: boolean, look?: Look, slack?: number, delay?: number}} [o]
 *   quick — без полёта кончика (нить уже была, экран открыли заново); look — свой вид (паутина «Опутан»);
 *   slack — запас длины (доля); delay — через сколько мс начнётся полёт кончика
 */
export function createThread(ctx, card, at, o = {}) {
  const { overlay, world } = ctx;
  const look = o.look ?? THREAD_LOOK;
  const INK = look.ink;
  const HOT = look.hot;
  let wait = o.delay ?? 0;
  // концы в координатах «в покое» своих тел
  const knotL = { x: at.knot.x, y: at.knot.y };
  const pinB = at.pin?.body ?? null;
  const pinL = at.pin ? { x: at.pin.x, y: at.pin.y } : null;
  const restLen = pinL
    ? Math.hypot(pinL.x - knotL.x, pinL.y - knotL.y) * (1 + (o.slack ?? 0.035))
    : at.tail;
  const seg = restLen / (N - 1);

  // точки нити: x, y и прошлые px, py (верле)
  const x = new Float64Array(N);
  const y = new Float64Array(N);
  const px = new Float64Array(N);
  const py = new Float64Array(N);
  /** Порвано между cut и cut+1 (−1 — цела). */
  let cut = -1;
  /** Шпилька больше не держит этот конец (хвостик упал). */
  let looseEnd = !pinL;
  /** Узелок отпустил нить: она падает целиком (хвостик соскользнул с угла, развязали). */
  let dropped = false;
  /** Что сейчас: 'cast' кончик летит, 'hold' держится, 'strain' натянулась перед разрывом, 'fray' распускается, 'untie' развязывается. */
  let phase = o.quick ? "hold" : "cast";
  let phaseT = 0;
  /** Натяжение для рисунка (0 — провисла, 1 — струна). */
  let tension = 0;
  /** Дрожь после рывка: сколько ещё звенит. */
  let ring = 0;
  /** Пол, на который ляжет упавший хвостик (координата сцены), или нет. */
  let floor = Infinity;
  /** Порванная половинка: кто от какого конца (0 — у узелка, 1 — у шпильки). */
  let tornAt = 0;
  let calm = false;
  let lastTension = 0;
  /** Сколько мс нить почти стоит. */
  let quiet = 0;
  /** Уснула: где были концы. @type {{kx: number, ky: number, px: number, py: number}|null} */
  let sleep = null;
  /** @type {(() => void)|null} */
  let onGone = null;

  /** @param {Body|null} b @param {{x: number, y: number}} p */
  const toScene = (b, p) => {
    if (!b) return { x: p.x, y: p.y };
    const M = placeOf(b);
    return {
      x: M[0] * p.x + M[2] * p.y + M[4],
      y: M[1] * p.x + M[3] * p.y + M[5],
    };
  };

  // начальная форма: от узелка к шпильке с провисом (или хвостик вниз);
  // при полёте кончика все точки собраны у узелка
  {
    const k = toScene(card, knotL);
    const p = pinL ? toScene(pinB, pinL) : { x: k.x, y: k.y + restLen };
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const sag = pinL ? Math.sin(Math.PI * t) * restLen * 0.12 : 0;
      // в полёте кончика нить ещё смотана у узелка (точки чуть разведены, чтобы было куда тянуть)
      x[i] = phase === "cast" ? k.x + (p.x - k.x) * t * 0.02 : mix(k.x, p.x, t);
      y[i] =
        phase === "cast"
          ? k.y + (p.y - k.y) * t * 0.02
          : mix(k.y, p.y, t) + sag;
      px[i] = x[i];
      py[i] = y[i];
    }
  }

  /** Где кончик в полёте: от узелка к шпильке дугой, с перелётом в конце. @param {number} t */
  function castTip(t) {
    const k = toScene(card, knotL);
    const p = pinL ? toScene(pinB, pinL) : { x: k.x, y: k.y + restLen };
    const e = ease(t);
    if (!pinL) {
      // хвостик разматывается вниз из узелка, чуть качнувшись в сторону
      return {
        x: k.x + Math.sin(Math.PI * clamp01(t)) * 4,
        y: mix(k.y, p.y, e),
      };
    }
    // дуга вверх: кончик забрасывают, как леску
    const lift = Math.sin(Math.PI * clamp01(t)) * Math.min(14, restLen * 0.25);
    return { x: mix(k.x, p.x, e), y: mix(k.y, p.y, e) - lift };
  }

  /** @param {number} ms */
  function step(ms) {
    const k = toScene(card, knotL);
    const pinNow = pinL ? toScene(pinB, pinL) : null;
    phaseT += ms;
    if (phase === "cast" && phaseT >= THREAD_T.cast) phase = "hold";
    if (phase === "strain" && phaseT >= THREAD_T.strain) snap();
    // уснувшая нить стоит, пока стоят её концы (липкое волокно не дрожит само)
    if (sleep) {
      if (
        phase === "hold" &&
        ring <= 0 &&
        Math.abs(k.x - sleep.kx) + Math.abs(k.y - sleep.ky) < 0.02 &&
        (!pinNow ||
          Math.abs(pinNow.x - sleep.px) + Math.abs(pinNow.y - sleep.py) < 0.02)
      ) {
        calm = true;
        return;
      }
      sleep = null;
    }
    const n = Math.max(1, Math.ceil(ms / H));
    const h = ms / n;
    let vmax = 0;
    for (let s = 0; s < n; s++) {
      // свободные точки: верле с тяжестью и воздухом
      for (let i = 0; i < N; i++) {
        const vx = (x[i] - px[i]) * AIR;
        const vy = (y[i] - py[i]) * AIR;
        px[i] = x[i];
        py[i] = y[i];
        x[i] += vx;
        y[i] += vy + G * h * h;
        if (y[i] > floor) {
          // хвостик лёг: трение о то, на что упал
          y[i] = floor;
          px[i] = mix(px[i], x[i], 0.6);
        }
      }
      // концы
      const tipAt = phase === "cast" ? castTip(phaseT / THREAD_T.cast) : pinNow;
      if (headHeld()) pinPoint(0, k.x, k.y);
      if (
        tipAt &&
        (!looseEnd || phase === "cast") &&
        !(cut === N - 2 && tornAt === 0)
      )
        pinPoint(N - 1, tipAt.x, tipAt.y);
      // длина звеньев (в полёте нить ещё разматывается: звено растёт)
      const L =
        phase === "cast"
          ? seg * (0.25 + 0.75 * ease(phaseT / THREAD_T.cast))
          : seg;
      for (let it = 0; it < 10; it++) {
        for (let i = 0; i < N - 1; i++) {
          if (i === cut) continue;
          const dx = x[i + 1] - x[i];
          const dy = y[i + 1] - y[i];
          const d = Math.hypot(dx, dy);
          if (d < 1e-3) continue;
          const diff = (d - L) / d;
          // доля поправки, которую берёт каждая точка (закреплённая ничего не берёт)
          const wa = fixedAt(i, k, tipAt)
            ? 0
            : fixedAt(i + 1, k, tipAt)
              ? 1
              : 0.5;
          const wb = fixedAt(i + 1, k, tipAt)
            ? 0
            : fixedAt(i, k, tipAt)
              ? 1
              : 0.5;
          x[i] += dx * diff * wa;
          y[i] += dy * diff * wa;
          x[i + 1] -= dx * diff * wb;
          y[i + 1] -= dy * diff * wb;
        }
        // нить чуть упругая на изгиб: не ломается углами, а гнётся дугой
        for (let i = 1; i < N - 1; i++) {
          if (i === cut || i - 1 === cut) continue;
          x[i] += ((x[i - 1] + x[i + 1]) / 2 - x[i]) * BEND;
          y[i] += ((y[i - 1] + y[i + 1]) / 2 - y[i]) * BEND;
        }
        if (headHeld()) pinPoint(0, k.x, k.y);
        if (
          tipAt &&
          (!looseEnd || phase === "cast") &&
          !(cut === N - 2 && tornAt === 0)
        )
          pinPoint(N - 1, tipAt.x, tipAt.y);
      }
    }
    if (h > 0)
      for (let i = 0; i < N; i++)
        vmax = Math.max(vmax, Math.hypot(x[i] - px[i], y[i] - py[i]) / h);
    // натяжение: насколько концы разошлись против длины нити
    if (pinNow && cut < 0 && phase !== "cast") {
      const d = Math.hypot(pinNow.x - k.x, pinNow.y - k.y);
      const want = clamp01((d / restLen - 0.975) / 0.045);
      const strain = phase === "strain" ? ease(phaseT / THREAD_T.strain) : 0;
      tension = Math.max(want, strain, tension * Math.pow(0.992, ms));
    } else tension *= Math.pow(0.99, ms);
    ring = Math.max(0, ring - ms);
    // покой: точки стоят, натяжение не меняется (натянутая струна тоже покой), не звенит
    calm =
      vmax < CALM &&
      Math.abs(tension - lastTension) < 1e-4 * ms &&
      ring <= 0 &&
      phase === "hold";
    lastTension = tension;
    // почти стоит (меньше трети точки за кадр) достаточно долго: волокно засыпает
    quiet = phase === "hold" && ring <= 0 && vmax < 0.02 ? quiet + ms : 0;
    if (quiet > 800) {
      px.set(x);
      py.set(y);
      sleep = { kx: k.x, ky: k.y, px: pinNow?.x ?? 0, py: pinNow?.y ?? 0 };
      calm = true;
    }
  }

  /** @param {number} i @param {number} X @param {number} Y */
  function pinPoint(i, X, Y) {
    x[i] = X;
    y[i] = Y;
    if (phase === "cast" && i === N - 1) {
      px[i] = X;
      py[i] = Y;
    }
  }

  /** Узелок ещё держит начало нити (хвостик без шпильки соскользнул, развязанная — отпущена). */
  const headHeld = () => !dropped;

  /** @param {number} i @param {{x: number, y: number}} k @param {{x: number, y: number}|null} tip */
  function fixedAt(i, k, tip) {
    void k;
    if (i === 0) return headHeld();
    if (i === N - 1) return !!tip && (!looseEnd || phase === "cast");
    return false;
  }

  /** Лопнула: в одной точке, половинки отдачей к своим концам. */
  function snap() {
    const k = toScene(card, knotL);
    phase = "fray";
    phaseT = 0;
    tension = 0;
    if (!pinL) {
      // хвостик без шпильки: узелок лопается на углу, хвостик падает целиком на то, что под ним
      // ложится в щель под карточкой (там нет ни кнопок, ни строк), а не на соседей
      dropped = true;
      floor = ledgeBelow(world, card);
      for (let i = 0; i < N; i++) {
        px[i] = x[i];
        py[i] = y[i] - 0.03 * H;
      }
      return;
    }
    // место разрыва: ближе к середине, чуть к шпильке (там нить тоньше всего натянута)
    cut = Math.max(1, Math.min(N - 3, Math.round((N - 1) * 0.55)));
    tornAt = 0;
    // упругая отдача: каждая половинка отлетает к своему концу, сильнее у места разрыва
    for (let i = 0; i < N; i++) {
      const toKnot = i <= cut;
      const endX = toKnot ? k.x : x[N - 1];
      const endY = toKnot ? k.y : y[N - 1];
      const fromCut = toKnot ? (i + 1) / (cut + 1) : (N - i) / (N - cut - 1);
      const dx = endX - x[i];
      const dy = endY - y[i];
      const d = Math.hypot(dx, dy) || 1;
      // точек за мс: короткая нить отлетает резче, длинная — та же отдача, но не комкается
      const kick = (0.3 * fromCut * fromCut) / Math.max(1, restLen / 22);
      px[i] = x[i] - (dx / d) * kick * H;
      py[i] = y[i] - (dy / d) * kick * H - 0.05 * H * fromCut;
    }
    // карточку, которую нить держала, отпускает: один толчок от шпильки
    {
      const p = toScene(pinB, pinL);
      const dx = k.x - p.x;
      const dy = k.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      // отпустило к узелку от шпильки: доля хода карточки, чуть повернуло
      nudge(world, card, {
        x: (dx / d) * 0.32,
        y: (dy / d) * 0.32,
        r: (dy / d) * 0.12,
      });
    }
  }

  /** Сколько от нити видно (распускание с порванного конца): доля для точки i. @param {number} i */
  function shown(i) {
    if (phase === "untie") {
      const t = phaseT / THREAD_T.untie;
      return clamp01(1.4 - t * 1.6 - (1 - i / (N - 1)) * 0.2);
    }
    if (phase !== "fray") return 1;
    const t = phaseT / THREAD_T.fray;
    if (cut < 0) {
      // упавший хвостик распускается с обоих концов к середине, где лёг
      const e = Math.min(i, N - 1 - i) / ((N - 1) / 2);
      return clamp01((e + 0.35 - t * 1.35) * 3);
    }
    // у порванного конца волокна уходят первыми, узелок и шпилька последними
    const fromCut =
      i <= cut
        ? (cut - i) / Math.max(1, cut)
        : (i - cut - 1) / Math.max(1, N - cut - 2);
    return clamp01((fromCut + 0.35 - t * 1.35) * 3);
  }

  /** @type {Item} */
  const item = overlay.sprite(
    "own",
    {
      seed: o.seed ?? 0,
      tick: (
        /** @type {Item} */ it,
        /** @type {Env} */ env,
        /** @type {number} */ ms,
      ) => {
        if (wait > 0) {
          wait -= ms;
          if (wait > 0) return;
          ms = -wait;
        }
        if (env.still) {
          // без движения: нить лежит готовой формой, рвётся и тает без полёта
          if (phase === "cast") phase = "hold";
          phaseT += ms;
          if (phase === "strain") snap();
          return;
        }
        step(ms);
        if (
          (phase === "fray" && phaseT >= THREAD_T.fray) ||
          (phase === "untie" && phaseT >= THREAD_T.untie)
        ) {
          it.stay = false;
          it.life = it.t;
        }
      },
      busy: () => wait > 0 || !calm || phase !== "hold",
      gl: (/** @type {import('../gl/layer.js').Pen} */ g) => draw(g),
      draw2d: (/** @type {CanvasRenderingContext2D} */ c2) => draw2d(c2),
    },
    { stay: true, end: () => onGone?.() },
  );

  /** @param {import('../gl/layer.js').Pen} g */
  function draw(g) {
    const parts = pieces();
    const T = tension;
    for (const part of parts) {
      if (part.pts.length < 4) continue;
      // свечение самой нити: узкое, только при натяжении заметнее
      if (look.glow > 0) {
        g.add();
        g.line(
          part.pts,
          part.a.map((a) => (2.6 + 2.4 * T) * Math.max(0.2, a)),
          HOT,
          part.a.map((a) => a * (0.1 + 0.28 * T) * look.glow),
          1,
        );
      }
      g.over();
      g.line(
        part.pts,
        part.a.map((a) => (look.w - 0.4 * T) * Math.max(0.35, a)),
        T > 0.5 ? HOT : INK,
        part.a.map((a) => a * (0.82 + 0.18 * T)),
        0.25,
      );
    }
    // узелок: маленький тугой комок нити на краю карточки
    const ka = wait > 0 ? 0 : knotAlpha();
    if (ka > 0.01) {
      // узелок на карточке; соскользнувший — на начале нити, падает с ней
      const k = dropped ? { x: x[0], y: y[0] } : toScene(card, knotL);
      g.over();
      g.disc(k.x, k.y, look.knot, INK, ka, 0.65);
      if (look.glow > 0) {
        g.add();
        g.disc(
          k.x,
          k.y,
          look.knot * 1.6,
          HOT,
          ka * (0.16 + 0.2 * tension) * look.glow,
          0,
        );
      }
    }
    // шпилька: светлая головка, вбитая в раму или в шов
    const pa = wait > 0 ? 0 : pinAlpha();
    if (pinL && pa > 0.01) {
      const p = toScene(pinB, pinL);
      g.over();
      g.disc(p.x, p.y, look.pin, HOT, pa, 0.7);
      if (look.pinRing)
        g.ring(p.x, p.y, look.pin + 0.8, 0.8, INK, pa * 0.55, 0.3);
    }
    g.over();
  }

  /** @param {CanvasRenderingContext2D} c2 */
  function draw2d(c2) {
    c2.lineCap = "round";
    c2.lineJoin = "round";
    for (const part of pieces()) {
      if (part.pts.length < 4) continue;
      c2.beginPath();
      c2.moveTo(part.pts[0], part.pts[1]);
      for (let i = 2; i < part.pts.length; i += 2)
        c2.lineTo(part.pts[i], part.pts[i + 1]);
      c2.strokeStyle = `rgba(${INK.join(",")},${Math.max(...part.a) * 0.9})`;
      c2.lineWidth = 1.3;
      c2.stroke();
    }
    const k = toScene(card, knotL);
    c2.fillStyle = `rgba(${INK.join(",")},${knotAlpha()})`;
    c2.beginPath();
    c2.arc(k.x, k.y, 2, 0, Math.PI * 2);
    c2.fill();
  }

  const knotAlpha = () =>
    phase === "fray"
      ? clamp01(1.25 - (phaseT / THREAD_T.fray) * 1.25)
      : phase === "untie"
        ? clamp01(1 - phaseT / THREAD_T.untie)
        : 1;
  const pinAlpha = () =>
    phase === "cast"
      ? clamp01(phaseT / THREAD_T.cast - 0.7) / 0.3
      : phase === "fray" || phase === "untie"
        ? clamp01(
            1.25 -
              (phaseT / (phase === "fray" ? THREAD_T.fray : THREAD_T.untie)) *
                1.25,
          )
        : 1;

  /** Куски нити (целая — один, порванная — два) с прозрачностью по точкам. */
  function pieces() {
    /** @type {{pts: number[], a: number[]}[]} */
    const out = [];
    if (wait > 0) return out;
    let cur = {
      pts: /** @type {number[]} */ ([]),
      a: /** @type {number[]} */ ([]),
    };
    for (let i = 0; i < N; i++) {
      const s = shown(i);
      if (s > 0.02) {
        cur.pts.push(x[i], y[i]);
        cur.a.push(s);
      } else if (cur.pts.length) {
        out.push(cur);
        cur = { pts: [], a: [] };
      }
      if (i === cut && cur.pts.length) {
        out.push(cur);
        cur = { pts: [], a: [] };
      }
    }
    if (cur.pts.length) out.push(cur);
    return out;
  }

  const handle = {
    item,
    at,
    card,
    get phase() {
      return phase;
    },
    get tension() {
      return tension;
    },
    /** Точки нити сейчас (координаты сцены) — для проверки «не поверх кнопок и текста». */
    path() {
      return pieces().flatMap((p) => {
        /** @type {{x: number, y: number}[]} */
        const q = [];
        for (let i = 0; i < p.pts.length; i += 2)
          q.push({ x: p.pts[i], y: p.pts[i + 1] });
        return [q];
      });
    },
    /**
     * Проверка концентрации: урон тряхнул карточку. ok — устоял (нить звенит и
     * снова провисает), нет — натягивается до предела и лопается.
     * @param {boolean} ok
     */
    check(ok) {
      if (phase !== "hold" && phase !== "cast") return;
      if (ok) {
        // нить дёрнуло: середину бросает поперёк, она звенит и затихает
        ring = 600;
        tension = Math.max(tension, 0.85);
        const k = toScene(card, knotL);
        const e = { x: x[N - 1] - k.x, y: y[N - 1] - k.y };
        const d = Math.hypot(e.x, e.y) || 1;
        const nx = -e.y / d;
        const ny = e.x / d;
        for (let i = 1; i < N - 1; i++) {
          const s = Math.sin((Math.PI * i) / (N - 1)) * 0.035 * H;
          px[i] = x[i] - nx * s;
          py[i] = y[i] - ny * s;
        }
      } else {
        phase = "strain";
        phaseT = 0;
      }
      calm = false;
      overlay.stir();
    },
    /** Концентрация кончилась по своей воле: узелок развязывается, нить сползает и тает. */
    untie() {
      if (phase === "fray" || phase === "untie") return;
      phase = "untie";
      phaseT = 0;
      looseEnd = true;
      dropped = true;
      cut = -1;
      floor = ledgeBelow(world, card);
      calm = false;
      overlay.stir();
    },
    /** Убрать сразу (смена экрана). */
    drop() {
      item.stay = false;
      item.life = item.t;
      overlay.stir();
    },
    /** @param {() => void} fn */
    set onGone(fn) {
      onGone = fn;
    },
  };
  return handle;
}

/** @param {Body} b @param {Body} of */
function isAncestor(b, of) {
  for (let q = of.parent; q; q = q.parent) if (q === b) return true;
  return false;
}

/** @param {Rect} r @param {number} d */
const grow = (r, d) => ({
  x: r.x - d,
  y: r.y - d,
  w: r.w + 2 * d,
  h: r.h + 2 * d,
});

/**
 * Отрезок задевает прямоугольник.
 * @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {Rect} r
 */
export function segHitsRect(x0, y0, x1, y1, r) {
  // отсечение Лианга — Барски
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const P = [-dx, dx, -dy, dy];
  const Q = [x0 - r.x, r.x + r.w - x0, y0 - r.y, r.y + r.h - y0];
  for (let i = 0; i < 4; i++) {
    if (P[i] === 0) {
      if (Q[i] < 0) return false;
    } else {
      const t = Q[i] / P[i];
      if (P[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}

/**
 * Щель под карточкой: середина зазора до ближайшего тела ниже (или до края панели).
 * Упавшая нить ложится туда: ни кнопок, ни строк.
 * @param {import('../world.js').World} world @param {Body} card
 */
function ledgeBelow(world, card) {
  const r = card.rect;
  const bottom = r.y + r.h;
  let next = card.parent
    ? card.parent.rect.y + card.parent.rect.h
    : world.frame.y + world.frame.h;
  for (const b of world.bodies) {
    if (b === card || b.k.fixed || isAncestor(b, card) || b.kind === "panel")
      continue;
    const q = b.rect;
    if (q.x < r.x + r.w && q.x + q.w > r.x && q.y >= bottom - 0.5 && q.y < next)
      next = q.y;
  }
  return bottom + Math.max(1.5, (next - bottom) / 2);
}
