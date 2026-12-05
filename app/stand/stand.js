// @ts-check
// Стенд живой панели: здесь Алексей трогает мир пальцем.
//
//   нажать       — удар в точку (сила с пульта)
//   провести     — толчок по направлению пальца (сила от скорости)
//   держать      — притяжение к пальцу; отпустил — всё пружинит назад
//
//   кнопки к4…к100, 8к6 — бросок новых кубиков (значения даёт честное ядро)
//   Преимущество, Помеха — два к20, лишний угасает
//   Переброс     — самый слабый кубик на столе поднимается и бросается снова
//   кубик пальцем — взять, потянуть и бросить с размаху
//
//   «Виды урона» (B3): выбрать один из 13 видов — нажатие бьёт им в точку,
//   взмах бьёт по направлению пальца (рубящий режет вдоль взмаха).
//   «Все» — 13 видов подряд по карточкам.
//   «Кубик урона»: нажал на вид — летит к8 этого вида; он несёт вид на гранях
//   (ледяной в морозе, огненный раскалён…) и бьёт им панель там, где ударился
//   о стол. «Все» — 13 кубиков урона по очереди.
//
// Для проверок: ?clock=virtual — время двигает проверка (window.__stand.clock.advance),
// ?seed=7 — одинаковое «случайное» движение, ?still=1 — как при выключенной анимации.
// Скорость: ?perf=1 — счётчики кадра над сценой и кнопка «Замер» (stand/perf.js);
// ?off=scissor,kids,cache,early — выключить ускорения движка, ?on=split — включить (сравнить скорость).

import {
  createScene,
  realClock,
  virtualClock,
  createStrikes,
  DAMAGE,
  DAMAGE_ORDER,
} from "../engine/body/index.js";
import { createDice, splitD100 } from "../engine/body/dice/index.js";
import { rollDie } from "../engine/core/dice.js";
import { seeded } from "../engine/body/rand.js";
import { acidSplash } from "./proba/acid-splash.js";
import { throwChalk } from "./proba/chalk.js";
import { createSigns } from "../engine/body/signs/index.js";
import { touch as pressAt } from "../engine/body/signs/touch.js";

const q = new URLSearchParams(location.search);
const clock = q.get("clock") === "virtual" ? virtualClock() : realClock();
const seed = q.has("seed") ? Number(q.get("seed")) : undefined;
const still = q.has("still") ? q.get("still") === "1" : undefined;

const root = /** @type {HTMLElement} */ (document.getElementById("scene"));
const scene = createScene(root, { clock, seed, still });
const world = scene.world;
const board = /** @type {HTMLElement} */ (document.querySelector(".board"));
const dice = createDice(scene, {
  table: board,
  seed: seed === undefined ? undefined : seed + 101,
});
// ?gl=0 — рисовать эффекты только на 2D-холсте (сравнить с WebGL)
const strikes = createStrikes(scene, { dice, gl: q.get("gl") !== "0" });
// ?off=scissor,kids,cache,early — выключить ускорения движка, ?on=split — включить те, что
// пока выключены (engine/body/PERF.md): картинка от них не меняется, только скорость
{
  const tune = /** @type {Record<string, boolean|null>} */ (
    strikes.overlay.meter.tune
  );
  for (const k of (q.get("off") ?? "").split(","))
    if (k in tune) tune[k] = false;
  for (const k of (q.get("on") ?? "").split(",")) if (k in tune) tune[k] = true;
}

// ── пульт ──
let power = 3;
const segs = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".seg")
);
function showPower() {
  for (const s of segs)
    s.setAttribute("aria-checked", String(Number(s.dataset.power) === power));
}
for (const s of segs) {
  s.addEventListener("click", () => {
    power = Number(s.dataset.power);
    showPower();
  });
}
showPower();

const btnQuake = /** @type {HTMLButtonElement} */ (
  document.getElementById("quake")
);
const btnSlow = /** @type {HTMLButtonElement} */ (
  document.getElementById("slow")
);
const btnVibro = /** @type {HTMLButtonElement} */ (
  document.getElementById("vibro")
);
const status = /** @type {HTMLElement} */ (document.getElementById("status"));

btnQuake.addEventListener("click", () => scene.quake({ power }));
btnSlow.addEventListener("click", () => {
  const on = btnSlow.getAttribute("aria-pressed") !== "true";
  btnSlow.setAttribute("aria-pressed", String(on));
  world.timeScale = on ? 0.25 : 1;
});
if (!("vibrate" in navigator)) btnVibro.hidden = true; // iPhone не умеет вибрировать из браузера
btnVibro.addEventListener("click", () => {
  scene.vibrate = !scene.vibrate;
  btnVibro.setAttribute("aria-pressed", String(scene.vibrate));
  if (scene.vibrate) navigator.vibrate?.(15);
});

// ── режим: кубики или виды урона ──
/** @typedef {'dice'|'dmg'|'carry'|'world'|'signs'} Mode */
/** @type {Mode} */
let mode = "dice";
let kind = "fire";
/** Что написать, когда мир уснёт после удара с видом урона. */
let strikeText = "";
const modes = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".mode")
);
const panes = /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll(".pane")
);
const kindBtns = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".kind[data-kind]")
);
/** @param {Mode} m */
function setMode(m) {
  const spells = (m === "signs") !== (mode === "signs");
  mode = m;
  for (const b of modes)
    b.setAttribute("aria-selected", String(b.dataset.mode === m));
  // «Кубик урона» — те же 13 видов, только нажатие бросает кубик этого вида
  for (const p of panes)
    p.hidden = p.dataset.pane !== (m === "carry" ? "dmg" : m);
  status.textContent =
    m === "dice"
      ? "Нажми: удар · Проведи: толчок · Держи: тянет"
      : m === "world"
        ? toolHint()
        : m === "signs"
          ? signsHint()
          : kindHint();
  // карточки заклинаний и замер тел — после смены вкладки: высота сцены зависит от неё
  if (spells) showSpells(m === "signs");
}
function kindHint() {
  return mode === "carry"
    ? `Нажми на вид урона: летит к8 этого вида`
    : `${DAMAGE[kind].name} · нажми на панель или проведи пальцем`;
}
/** @param {string} k */
function setKind(k) {
  kind = k;
  for (const b of kindBtns)
    b.setAttribute("aria-checked", String(b.dataset.kind === k));
}
for (const b of modes)
  b.addEventListener("click", () =>
    setMode(/** @type {Mode} */ (b.dataset.mode)),
  );
for (const b of kindBtns) {
  const K = DAMAGE[String(b.dataset.kind)];
  // цвет значка — главный цвет вида из таблицы реакций
  b.style.setProperty("--k", K.glow.join(", "));
  b.title = K.name;
  b.addEventListener("click", () => {
    setKind(K.id);
    if (mode === "carry") throwSet([8], b, "one", `к8, ${K.name}`, K.id);
    else if (!world.awake) status.textContent = kindHint();
  });
}
setKind(kind);

/**
 * Удар выбранным видом урона.
 * @param {{kind: string, x: number, y: number, power: number, dir?: {x: number, y: number}|null}} o
 */
function strikeAt(o) {
  strikeText = DAMAGE[o.kind].name;
  resultText = "";
  return strikes.strike(o);
}

// ── B4: частицы и снаряды мира (проба, в приложение не входит) ──
/** @type {'acid'|'chalk'} */
let tool = "acid";
const toolBtns = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".tool[data-tool]")
);
function toolHint() {
  return tool === "acid"
    ? "Брызги кислоты · нажми на карточку: туда полетит пузырь"
    : "Мел · проведи пальцем: мел полетит по взмаху";
}
for (const b of toolBtns) {
  b.addEventListener("click", () => {
    tool = /** @type {'acid'|'chalk'} */ (b.dataset.tool);
    for (const x of toolBtns) x.setAttribute("aria-checked", String(x === b));
    if (!world.awake) status.textContent = toolHint();
  });
}
const fxRnd = seeded(
  seed === undefined ? (Math.random() * 1e9) | 0 : seed + 404,
);
const fxWorld = { scene, motes: strikes.motes, rnd: fxRnd };
/** Откуда летит заклинание: из-под нижнего края экрана, от руки игрока. */
function handPoint() {
  const F = world.frame;
  return { x: F.x + F.w * 0.5, y: F.y + F.h + 14 };
}
/**
 * Заговор «Брызги кислоты» в точку (проба B4).
 * @param {{x: number, y: number}} p
 */
function castAcid(p) {
  strikeText = "Брызги кислоты";
  resultText = "";
  return acidSplash(fxWorld, {
    from: handPoint(),
    to: p,
    body: world.bodyAt(p.x, p.y),
  });
}
/**
 * Мел из точки со скоростью (точек в секунду).
 * @param {{x: number, y: number}} p @param {{x: number, y: number}} v
 */
function flingChalk(p, v) {
  strikeText = "Мел";
  resultText = "";
  return throwChalk(fxWorld, { from: p, v });
}

// «Все»: 13 видов подряд, каждый по своей карточке (время мира: «Медленно» замедляет и это)
const btnAll = /** @type {HTMLButtonElement} */ (
  document.getElementById("all")
);
let running = false;
btnAll.addEventListener("click", () => {
  if (running) return;
  if (mode === "carry") {
    // 13 кубиков урона по очереди, каждый своим видом
    running = true;
    btnAll.setAttribute("aria-pressed", "true");
    DAMAGE_ORDER.forEach((k, i) => {
      world.after(i * 1700, () => {
        setKind(k);
        throwSet([8], btnAll, "one", `к8, ${DAMAGE[k].name}`, k);
        if (i === DAMAGE_ORDER.length - 1) {
          running = false;
          btnAll.setAttribute("aria-pressed", "false");
        }
      });
    });
    return;
  }
  running = true;
  btnAll.setAttribute("aria-pressed", "true");
  const spots = world.bodies.filter((b) => b.kind === "card");
  DAMAGE_ORDER.forEach((k, i) => {
    world.after(i * 1250, () => {
      setKind(k);
      const b = spots[i % spots.length];
      const r = b.rect;
      strikeAt({
        kind: k,
        x: r.x + r.w * (0.35 + (0.3 * ((i * 7) % 5)) / 4),
        y: r.y + r.h * 0.45,
        power,
      });
      if (i === DAMAGE_ORDER.length - 1) {
        running = false;
        btnAll.setAttribute("aria-pressed", "false");
      }
    });
  });
});

// ── B5: знаки на панели ──
const signs = createSigns({ scene, overlay: strikes.overlay });
const cardsEl = /** @type {HTMLElement} */ (document.querySelector(".cards"));
/** Карточки заклинаний: третий ряд, только в режиме «Знаки». @type {HTMLElement[]} */
let spellEls = [];
/** @param {boolean} on */
function showSpells(on) {
  signs.clear();
  document.getElementById("conc-start")?.setAttribute("aria-pressed", "false");
  for (const b of document.querySelectorAll(".cond[data-cond]"))
    b.setAttribute("aria-pressed", "false");
  for (const el of spellEls) el.remove();
  spellEls = [];
  cardsEl.classList.toggle("with-spells", on);
  if (on) {
    for (const [name, lvl, sp, cls] of [
      ["haste", "III круг · концентрация", "Ускорение", "spell"],
      ["shield", "I круг · реакция", "Щит", "spell one"],
    ]) {
      const el = document.createElement("article");
      el.className = `card ${cls}`;
      el.dataset.body = "card";
      el.dataset.name = name;
      el.innerHTML = `<span class="lvl">${lvl}</span><b class="sp">${sp}</b>`;
      cardsEl.append(el);
      spellEls.push(el);
    }
  }
  scene.scan();
}
const spellCard = () => world.bodies.find((b) => b.name === "haste");
const concBtn = document.getElementById("conc-start");
function signsHint() {
  return signs.glass
    ? "«Ускорение» под стеклом · нажми «Урон»"
    : "Нажми и потяни карточку: у пальца есть вес · «Концентрация»: карточку покроет стекло";
}
/** Кнопка «Концентрация» показывает, есть ли стекло. */
function concShown() {
  concBtn?.setAttribute("aria-pressed", String(!!signs.glass));
}
/**
 * Урон по карточке заклинания и проверка концентрации (как в бою: удар,
 * волна доходит до карточки, стекло держится или трескается из точки удара).
 * @param {boolean} ok
 */
function concHit(ok) {
  const c = spellCard();
  if (!c) return;
  if (!signs.glass) signs.concStart(c, { quick: true });
  const r = c.rect;
  const at = { x: r.x + r.w * 0.3, y: r.y + r.h * 0.5 };
  strikeText = ok ? "Устоял: стекло цело" : "Провал: стекло треснуло";
  scene.hit({ ...at, power: 3 });
  world.after(40, () => {
    signs.concCheck(ok, at);
    concShown();
  });
  concShown();
}
/** Концентрация: включить или выключить. */
function concToggle() {
  const c = spellCard();
  if (!c) return;
  if (signs.glass) {
    signs.concEnd();
    strikeText = "Концентрация отпущена";
  } else {
    signs.concStart(c);
    strikeText = "Концентрация: карточка под стеклом";
  }
  concShown();
}
concBtn?.addEventListener("click", concToggle);
document
  .getElementById("conc-ok")
  ?.addEventListener("click", () => concHit(true));
document
  .getElementById("conc-fail")
  ?.addEventListener("click", () => concHit(false));
const condBtns = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".cond[data-cond]")
);
/** @param {string} id */
function toggleCond(id) {
  const was = signs.cond.active.includes(id);
  signs.play({ type: was ? "cond.off" : "cond.on", id });
  for (const b of condBtns)
    b.setAttribute(
      "aria-pressed",
      String(signs.cond.active.includes(String(b.dataset.cond))),
    );
  strikeText = was ? "Состояние снято" : "Состояние наложено";
}
for (const b of condBtns)
  b.addEventListener("click", () => toggleCond(String(b.dataset.cond)));
const chipBodies = () =>
  world.bodies
    .filter((b) => b.kind === "chip")
    .sort((a, b) => a.rect.x - b.rect.x);
/** Потратить ячейку: самая правая целая (как у игрока: тратятся с конца). */
function spendChip() {
  const c = chipBodies()
    .filter((b) => !signs.chips.isSpent(b))
    .pop();
  if (c) signs.play({ type: "slot.spend", lvl: 1 }, { chip: c });
  strikeText = "Ячейка потрачена";
}
function gainChip() {
  const c = chipBodies().find((b) => signs.chips.isSpent(b));
  if (c) signs.play({ type: "slot.gain", lvl: 1 }, { chip: c });
  strikeText = "Ячейка вернулась";
}
document.getElementById("chip-spend")?.addEventListener("click", spendChip);
document.getElementById("chip-gain")?.addEventListener("click", gainChip);
document.getElementById("chip-rest")?.addEventListener("click", () => {
  signs.play({ type: "rest", kind: "long" });
  strikeText = "Отдых: ячейки на месте";
});

// ── кубики ──
/** @typedef {import('../engine/body/dice/tray.js').Die} Die */
/**
 * Последний бросок: что за он и какие кубики. Значения от ядра — в values,
 * по одному на кубик (для проверки «грань = значению ядра»); у к100 это
 * цифры его половин: десятки и единицы, каждая 1…10.
 * @type {{label: string, mode: 'one'|'many'|'adv'|'dis', dice: Die[], values: number[]} | null}
 */
let last = null;
/** Что написать в строке состояния, когда мир уснёт. */
let resultText = "";

/**
 * Откуда летят кубики: из-под кнопки, снизу стола вверх.
 * @param {HTMLElement} btn
 */
function fromButton(btn) {
  const r = btn.getBoundingClientRect();
  return scene.toLocal(r.left + r.width / 2, r.top);
}

/**
 * @param {number[]} sides
 * @param {HTMLElement} btn
 * @param {'one'|'many'|'adv'|'dis'} mode
 * @param {string} label
 * @param {string|null} [carry]  кубик урона: вид урона, который он несёт
 */
function throwSet(sides, btn, mode, label, carry = null) {
  dice.clear();
  const core = sides.map((n) => rollDie(n));
  const roll = dice.throw({
    dice: sides.map((n, i) => ({ sides: n, value: core[i], kind: carry })),
    from: fromButton(btn),
    dir: { x: 0, y: -1 },
  });
  const values = sides.flatMap((n, i) =>
    n === 100 ? splitD100(core[i]) : [core[i]],
  );
  const me = { label, mode, dice: roll.dice, values };
  last = me;
  resultText = "";
  strikeText = "";
  roll.done.then(() => {
    if (last !== me) return;
    if (mode === "adv" || mode === "dis") {
      const [a, b] = roll.dice;
      const keepA =
        mode === "adv"
          ? dice.read(a) >= dice.read(b)
          : dice.read(a) <= dice.read(b);
      const keep = keepA ? a : b;
      dice.dim(keepA ? b : a);
      dice.hop(keep, 1.2);
    }
    resultText = describe(me);
    if (!world.awake) showResult();
  });
}

/** @param {{label: string, mode: string, dice: Die[]}} r */
function describe(r) {
  const shown = r.dice.filter((d) => !(d.pair && d.shape.id === "d10u"));
  const vals = shown.map((d) => dice.read(d));
  if (r.mode === "adv" || r.mode === "dis") {
    const keep = r.mode === "adv" ? Math.max(...vals) : Math.min(...vals);
    return `${r.label}: ${vals[0]} и ${vals[1]} → ${keep}`;
  }
  if (vals.length === 1) return `${r.label}: ${vals[0]}`;
  const sum = vals.reduce((a, b) => a + b, 0);
  return `${r.label}: ${sum} (${vals.join(" ")})`;
}

function showResult() {
  status.textContent = resultText
    ? `${resultText} · кубик можно взять пальцем и бросить`
    : status.textContent;
}

for (const btn of /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".die-btn[data-roll]")
)) {
  btn.addEventListener("click", () => {
    const v = String(btn.dataset.roll);
    if (v === "6x8") throwSet([6, 6, 6, 6, 6, 6, 6, 6], btn, "many", "8к6");
    else throwSet([Number(v)], btn, "one", `к${v}`);
  });
}
const btnAdv = /** @type {HTMLButtonElement} */ (
  document.getElementById("adv")
);
const btnDis = /** @type {HTMLButtonElement} */ (
  document.getElementById("dis")
);
const btnReroll = /** @type {HTMLButtonElement} */ (
  document.getElementById("reroll")
);
btnAdv.addEventListener("click", () =>
  throwSet([20, 20], btnAdv, "adv", "Преимущество"),
);
btnDis.addEventListener("click", () =>
  throwSet([20, 20], btnDis, "dis", "Помеха"),
);

// Переброс по правилам (как вдохновение мастера: один любой кубик) — самый слабый на столе.
btnReroll.addEventListener("click", () => {
  const r = last;
  const live = r
    ? r.dice.filter(
        (d) =>
          d.state === "rest" && !d.dim && !(d.pair && d.shape.id === "d10u"),
      )
    : [];
  if (!r || !live.length) {
    // перебрасывать нечего: бросаем к20, чтобы было что перебросить
    throwSet([20], btnReroll, "one", "к20");
    return;
  }
  let d = live[0];
  for (const x of live) if (dice.read(x) < dice.read(d)) d = x;
  const before = dice.read(d);
  // к100 перебрасывается целиком: обе половины
  const value = rollDie(d.pair ? 100 : d.shape.sides);
  if (d.pair) {
    const [t, u] = splitD100(value);
    r.values[r.dice.indexOf(d)] = t;
    r.values[r.dice.indexOf(d.pair)] = u;
  } else r.values[r.dice.indexOf(d)] = value;
  resultText = "";
  dice.reroll(d, value).done.then(() => {
    if (last !== r) return;
    resultText = `Переброс: ${before} → ${dice.read(d)} · ${describe(r)}`;
    if (!world.awake) showResult();
  });
});

// Строка состояния меняется только при пробуждении и засыпании мира:
// пока никто не трогает, на экране не меняется ни один пиксель.
world.on("wake", () => {
  status.textContent = "Движется…";
});
world.on(
  "sleep",
  (/** @type {import('../engine/body/world.js').FrameStats} */ s) => {
    const sec = (s.ms / 1000).toFixed(2).replace(".", ",");
    if (strikeText) {
      status.textContent = `${strikeText}: всё угасло и встало на место за ${sec} с`;
      strikeText = "";
      return;
    }
    status.textContent = resultText
      ? `${resultText} · встало за ${sec} с`
      : `Встало на место за ${sec} с · кадров ${s.frames}, долгих ${s.slow}`;
  },
);

// ── палец ──
const HOLD_MS = 320; // столько держать, чтобы началось притяжение
const MOVE_PX = 12; // сдвиг больше этого — уже свайп, а не нажатие

/** @type {null | {id: number, x: number, y: number, t: number, lx: number, ly: number, lt: number, px: number, py: number, pt: number, moved: boolean, timer: number, field: null | {move: (x: number, y: number) => void, end: () => void}, press?: ReturnType<typeof pressAt>, grab: null | {die: Die, hand: ReturnType<typeof dice.grab>}}} */
let touch = null;

root.addEventListener("pointerdown", (e) => {
  if (touch) return;
  root.setPointerCapture(e.pointerId);
  const p = scene.toLocal(e.clientX, e.clientY);
  const t = performance.now();
  touch = {
    id: e.pointerId,
    x: p.x,
    y: p.y,
    t,
    lx: p.x,
    ly: p.y,
    lt: t,
    px: p.x,
    py: p.y,
    pt: t,
    moved: false,
    timer: 0,
    field: null,
    grab: null,
  };
  // палец на кубике: взять его
  const die = dice.pick(p.x, p.y);
  if (die) {
    touch.grab = { die, hand: dice.grab(die, p.x, p.y) };
    return;
  }
  // «Знаки»: палец имеет вес — карточка проминается и тянется за пальцем (B5)
  if (mode === "signs") {
    touch.press = pressAt(world, p);
    return;
  }
  const my = touch;
  touch.timer = window.setTimeout(() => {
    if (touch !== my || my.moved) return;
    my.field = scene.hold({ x: my.lx, y: my.ly, power });
  }, HOLD_MS);
});

root.addEventListener("pointermove", (e) => {
  if (!touch || e.pointerId !== touch.id) return;
  const p = scene.toLocal(e.clientX, e.clientY);
  const t = performance.now();
  // две последние точки — для скорости свайпа
  touch.px = touch.lx;
  touch.py = touch.ly;
  touch.pt = touch.lt;
  touch.lx = p.x;
  touch.ly = p.y;
  touch.lt = t;
  if (touch.grab) touch.grab.hand.move(p.x, p.y);
  else if (touch.press) touch.press.move(p.x, p.y);
  else if (touch.field) touch.field.move(p.x, p.y);
  else if (Math.hypot(p.x - touch.x, p.y - touch.y) > MOVE_PX)
    touch.moved = true;
});

/** @param {PointerEvent} e */
function finish(e) {
  if (!touch || e.pointerId !== touch.id) return;
  const t = touch;
  touch = null;
  clearTimeout(t.timer);
  if (t.grab) {
    const { die, hand } = t.grab;
    if (e.type === "pointercancel") {
      hand.cancel();
      return;
    }
    // бросок с размаху: новое значение даёт ядро в миг броска
    // (у к100 в пальцах одна половина: её цифра 1…10)
    const value = rollDie(die.pair ? 10 : die.shape.sides);
    const r = last && last.dice.includes(die) ? last : null;
    if (r) r.values[r.dice.indexOf(die)] = value;
    resultText = "";
    hand.release(value).done.then(() => {
      if (!r || last !== r) return;
      resultText = describe(r);
      if (!world.awake) showResult();
    });
    return;
  }
  if (t.field) {
    t.field.end();
    return;
  }
  if (mode === "signs") {
    t.press?.end();
    return;
  }
  if (e.type === "pointercancel") return;
  if (t.moved) {
    // свайп: направление — весь путь пальца, сила — скорость в конце
    const dx = t.lx - t.x;
    const dy = t.ly - t.y;
    const dt = Math.max(8, t.lt - t.pt);
    const speed = Math.hypot(t.lx - t.px, t.ly - t.py) / dt; // px/мс
    const whole = Math.hypot(dx, dy) / Math.max(16, t.lt - t.t);
    const s = Math.max(speed, whole);
    if (mode === "world") {
      // мел летит по взмаху: скорость конца взмаха, точек в секунду
      const sp = Math.min(2.2, Math.max(0.5, s)) * 1000;
      const l = Math.hypot(dx, dy) || 1;
      if (tool === "chalk")
        flingChalk(
          { x: t.lx, y: t.ly },
          { x: (dx / l) * sp, y: (dy / l) * sp },
        );
      else castAcid({ x: t.lx, y: t.ly });
    } else if (mode === "dmg") {
      // взмах с видом урона: рубящий режет вдоль пути пальца, остальные бьют по направлению взмаха
      const mid =
        kind === "slash"
          ? { x: (t.x + t.lx) / 2, y: (t.y + t.ly) / 2 }
          : { x: t.x, y: t.y };
      strikeAt({
        kind,
        x: mid.x,
        y: mid.y,
        dir: { x: dx, y: dy },
        power: Math.min(5, Math.max(power, 0.8 + s * 2.4)),
      });
    } else
      scene.push({
        x: t.x,
        y: t.y,
        dir: { x: dx, y: dy },
        power: Math.min(5, Math.max(1, 0.8 + s * 2.4)),
      });
  } else if (mode === "dmg") {
    strikeAt({ kind, x: t.x, y: t.y, power });
  } else if (mode === "world") {
    if (tool === "acid") castAcid({ x: t.x, y: t.y });
    else {
      // мел от руки игрока в точку нажатия
      const h = handPoint();
      const dx = t.x - h.x;
      const dy = t.y - h.y;
      const l = Math.hypot(dx, dy) || 1;
      flingChalk(
        { x: h.x, y: h.y - 20 },
        { x: (dx / l) * 1100, y: (dy / l) * 1100 },
      );
    }
  } else {
    scene.hit({ x: t.x, y: t.y, power });
  }
}
root.addEventListener("pointerup", finish);
root.addEventListener("pointercancel", finish);
root.addEventListener("contextmenu", (e) => e.preventDefault());

// для проверок и разглядывания в консоли
Object.assign(window, {
  __stand: {
    scene,
    world,
    clock,
    dice,
    strikes,
    DAMAGE,
    DAMAGE_ORDER,
    setMode,
    setKind,
    signs,
    concHit,
    concToggle,
    toggleCond,
    pressAt,
    spendChip,
    gainChip,
    strikeAt,
    castAcid,
    flingChalk,
    /** последний бросок: кубики и значения ядра */
    get last() {
      return last;
    },
  },
});
// экран загрузки ждёт, пока соберутся эффекты WebGL: первый удар не ждёт сборки
const loading = /** @type {any} */ (window).appLoading;
const warmStep = loading?.step("Готовлю эффекты");
// и прогревает каждый материал настоящим рисованием, снимает карточки заранее: первый
// удар без рывка (PERF.md, «Начало удара»). Проверки открывают страницу сотни раз, а на
// программной видеокарте прогрев стоит секунды: при ?clock=virtual он только по ?warm=1
// (и в замере ?perf, ?bench); ?warm=0 выключает его везде
const warmDraw = q.has("warm")
  ? q.get("warm") !== "0"
  : !clock.virtual || q.has("perf") || q.has("bench");
const warmAt = performance.now();
const warmed = strikes.overlay
  .warmup((done, total) => warmStep?.set(done / total), undefined, {
    draw: warmDraw,
  })
  .then(() => {
    warmStep?.done();
    // для отчёта «Замера»: сколько длилась подготовка эффектов (сборка, прогрев, снимки)
    // и на какой миллисекунде от начала загрузки страница готова к первому удару
    const now = performance.now();
    /** @type {any} */ (window).__stand.loaded = {
      warm: now - warmAt,
      ready: now,
      draw: warmDraw,
    };
  });

// измеритель скорости (engine/body/PERF.md): ?perf=1 — счётчики над сценой и кнопка
// «Замер», ?bench — сам замер; без них этот файл даже не грузится
if (q.has("perf") || q.has("bench")) {
  Promise.all([import("./perf.js"), warmed]).then(([m]) => {
    const S = /** @type {any} */ (window).__stand;
    S.perf = m;
    m.start(S, q);
  });
}

document.documentElement.dataset.ready = "1";
