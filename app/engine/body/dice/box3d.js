// @ts-check
// Настоящие 3D-кубики для бросков (просьба Алексея 2026-12-12; сначала бросок шёл в кожаный лоток с бортами, с
// 2026-12-23 — прямо на лист, engine/ui/roll2.js). «Доска» и «кожа» ниже — это сам лист под кубиком.
//
// Сценарий (шесть звеньев, скилл physical-truth-effects):
//  • Причина: рука бросает кубики через ближний борт (кнопка) или палец
//    берёт лежащий кубик, трясёт и швыряет его с размаху.
//  • Носитель: сам кубик, тяжёлый, с весом и вращением.
//  • Контакт: грань, ребро или угол кубика о кожаное дно или о борт;
//    борт виден ровно там, где он стоит в физике (это одни и те же стенки).
//  • Материал: мягкая кожа дна (кубик катится с трением), борт из кожи на
//    деревянной рейке, бронзовые уголки.
//  • Последствие: кубик отскакивает, катится, ложится гранью (число от ядра).
//    Тень у кубика честная: от одной лампы сбоку-сверху, той же формы, что
//    и сам кубик; отрывается от него в прыжке и прилипает, когда он лёг.
//  • Возврат: перед новым броском рука сгребает старые кубики через ближний
//    борт к себе; ничего не гаснет и не пропадает на месте.
//
// Тяжёлый бросок (просьба Алексея 2026-12-12: «прям ощущение броска… доска
// немножко труханется… эффект небольшой пыли… очень лёгкий»):
//  • Причина: короткое нажатие — рука подкидывает горсть вверх (тыщ);
//    смах пальцем — горсть подлетает в сторону смаха и потом катится.
//  • Носитель: кубик. В воздухе он кувыркается, тень отрывается и уходит
//    в сторону, сам он ближе к глазу (крупнее): видно, что он высоко.
//  • Контакт: первое касание дна (удар из полёта sim.js, kind 'table'),
//    одна точка — там, где кубик коснулся кожи, в тот же миг.
//  • Материал: доска лотка твёрдая, лежит на столе: от тяжёлого удара она
//    вся разом проседает на несколько px и коротко дрожит, как пружина
//    (с ней дрожат лежащие кубики; кубик в воздухе и в руке — нет).
//    На коже лежит тонкая светлая пыль.
//  • Последствие: воздух из-под падающего кубика выдувает пыль низко над
//    кожей, от краёв его следа наружу, больше по ходу движения; пылинки
//    быстро тормозят в воздухе. Кубик отскакивает и катится дальше.
//  • Возврат: дрожь доски гаснет за ~0,2 с; каждая пылинка оседает на кожу
//    там, где остановилась, и тает в ней. Ничего тёмного, кругов нет.
//
// Кубик к своей строке итога (просьба Алексея 2026-12-13: «каждый кубик подлетает рядом
// с тем текстовым значением… чтобы было понятно, что этот кубик вот сюда»), place():
//  • Причина: все кубики легли, итог готов; рука (та же, что вносит и сгребает горсть)
//    раскладывает их по строкам итога, по одному, сверху вниз.
//  • Носитель: сам кубик. Его поднимают над соседями (ближе к глазу — крупнее, тень
//    отрывается), несут; тяжёлый кубик отстаёт от руки и качается по ходу (наклон от
//    разгона и торможения), лежащая грань при этом не меняется: число то же.
//  • Контакт: его нет. Как только кубик поднят к итогу, он уже не часть броска и лотка
//    не касается (Алексей 2026-12-14: «после перемещения он как будто бы снова ударяется
//    о лоток, и снова тряска… это всё происходит уже в воздухе»). Рука плавно опускает
//    его у строки до самого дна и отпускает без падения: ни удара, ни дрожи доски, ни пыли.
//    Пока кубик несут, дрожь доски его не трогает; лёг — снова едет с доской, как все.
//  • Последствие и возврат: кубик лежит у своей строки той же гранью вверх. Следующий
//    бросок рука сгребает их как обычно.
//
// Поверхность броска («Бросок на листе», Алексей 2026-12-23: лоток игрокам не понравился, бросок старых листов
// Арадии и Филиппа нравится больше).
//  • Причина: палец нажал бросок на листе и ушёл с кнопки. Кубик был под пальцем: его видно с первого кадра там,
//    где только что был палец, уже в движении (toss). В режиме «бросаю сам» рука сначала несёт его к месту
//    броска (hold from), а бросает палец: смахом или нажатием.
//  • Носитель: тот же тяжёлый кубик. Летит по дуге (тяжесть та же, sim.js), кувыркается, тень от лампы отстаёт
//    от него тем дальше, чем он выше.
//  • Контакт: кубик падает на сам лист. Лист затемнён тёмным стеклом, под полем итога на нём лежит пятно света
//    от лампы: в нём тень кубика видна до самого касания. Стенки те, что видно: края экрана и верхняя кромка
//    панели под полем (opts.bottom). Борта и дна лотка нет: их и не рисуем.
//  • Материал: стекло твёрже кожи лотка, кубик отскакивает и катится так же (физика одна), пыль та же лёгкая.
//  • Последствие: кубик лёг гранью с числом ядра; от тяжёлого удара вздрагивает всё, что лежит на листе
//    (opts.jolt: смещение доски отдаётся экрану, он сдвигает надписи). Итог известен: кубик с двадцаткой
//    золотеет, с единицей краснеет, кубик «не в счёт» темнеет (tone); цвет ровный, не мигает.
//  • Возврат: перед новым броском рука сгребает кубики к нижнему краю экрана (gather, drop); окно закрыли — кубики
//    тают вместе с ним или разбегаются (scatter), выбор в «Настройках» (engine/ui/dice-way.js).
//
// «Бросаю сам»: кубики ждут пальца с чистыми гранями (Алексей 2026-12-25: «до того, как ты действительно начнёшь их
// бросать, у них нету цифр»). Причина: палец коснулся кубиков; в этот миг краска проступает на гранях (d.ink от 0 до 1
// за INK_S) и дальше остаётся. Увезла рука нетронутые: уходят чистыми.
//
// Камера одна на всё: лоток, кубики и тени живут в одной перспективе.
// Наклон камеры задаётся в градусах (tilt): 0 строго сверху.
//
// Честность (завет 14): значение каждого кубика приходит снаружи (ядро).
// Полёт подбирается под значение тем же Planner, что и в tray.js.
// Звука и вибрации нет (Алексей 2026-12-12).

import { SHAPES, shapeFor, splitD100 } from './shapes.js';
import { Planner, plan as planFlight, poseAt, quatToMat, matToQuat, matMul, axisAngle, downFace, DT, REC } from './sim.js';
import { DEFAULT_PALETTE } from './draw.js';
import { createAlive, SHARDS, ROOTS, ALIVE_MOVE, ALIVE_PAINT, MOVE_NAMES, PAINT_NAMES } from './alive.js';
import { rollDie } from '../../core/dice.js';

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {import('./sim.js').Plan} Plan */
/** @typedef {import('./sim.js').DieInit} DieInit */

const FPS = 1 / (DT * REC);
/** Насколько поднимается кубик в пальцах, px. */
const HAND_Z = 44;
/** За сколько секунд на гранях проступают цифры, когда палец взял кубики. */
const INK_S = 0.14;
/** Сколько секунд кубик летит до первого кадра посчитанного полёта (над ближним бортом). */
const PRE = 0.09;
const GRAV = 5200;
/**
 * Подкид нажатием: высота над рукой в радиусах кубика (и не меньше px).
 * Вдвое ниже прежнего (Алексей 2026-12-19: «подбрасывание происходит сильно после того, как я отпустил…
 * нету синхронности»): кубик падает на дно примерно на треть раньше, удар идёт сразу за отпусканием.
 */
const TOSS_R = 0.75;
const TOSS_MIN = 28;
/** Кубик в воздухе пролетает не больше этой доли пути до стенки: падает раньше, чем долетит до борта (стенки физики бесконечны вверх). */
const AIR_ROOM = 0.6;
/** Слабее этого удара о дно пыли нет, px/с (перекаты и шорох по коже). */
const DUST_J = 380;
/** Сколько пылинок живёт сразу. */
const DUST_MAX = 96;
/**
 * Тяжесть удара по виду кубика (Алексей 2026-12-12: «чем меньше кубик, тем меньше эффекта»; к4 «вообще без
 * пыли, без тряски, без ничего»; к6 без тряски, пыли в 3 раза меньше). к20 самый тяжёлый.
 * shake — дрожь доски, dust — сколько пыли; 0 — нет совсем (подкид и кувырок остаются у всех).
 * @type {Record<string, {shake: number, dust: number}>}
 */
const HEFT = {
  d20: { shake: 1, dust: 1 },
  d12: { shake: 0.75, dust: 0.8 },
  d10: { shake: 0.5, dust: 0.6 },
  d10t: { shake: 0.5, dust: 0.6 },
  d10u: { shake: 0.5, dust: 0.6 },
  d8: { shake: 0.3, dust: 0.45 },
  d6: { shake: 0, dust: 0.33 },
  d4: { shake: 0, dust: 0 },
};

/**
 * @typedef {object} TrayOpts
 * @property {number} [tilt]        наклон камеры, градусы (0 — строго сверху)
 * @property {number} [dpr]         чёткость (по умолчанию min(2, devicePixelRatio))
 * @property {() => number} [rand]
 * @property {(now: number) => void} [drawn] кадр кубиков нарисован
 * @property {boolean} [manual]     время ведёт снаружи (advance), без requestAnimationFrame
 * @property {(sides: number) => number} [roll]  значение от ядра (по умолчанию rollDie)
 * @property {boolean} [lock]      лист героя: лёгший кубик пальцем не берётся (его число уже решило ядро);
 *                                 палец бросает только кубики в руке (hold)
 * @property {() => number} [top]  сколько px сверху холста занято полосой скина: её нижний край — верхняя стенка
 * @property {() => number} [bottom]  сколько px снизу холста занято панелью (её верхняя кромка — нижняя стенка)
 * @property {number} [home]       где рука держит горсть, доля высоты поля (по умолчанию 0,76)
 * @property {number} [size]       радиус одного кубика, доля ширины холста (по умолчанию 0,125)
 * @property {number} [sizeMax]    радиус одного кубика не больше, px (по умолчанию 52)
 * @property {number[]} [many]     во сколько раз меньше кубик, когда их 2–3, до 6, до 10 и больше
 * @property {number} [speed]      ход времени броска (1 — как посчитан полёт)
 * @property {(x: number, y: number, k: number, die: any, j: number) => void} [hit]  кубик ударил о лист: точка (css px холста) и сила 0–1; с ним бросок
 *                                 подбирается точнее и короче
 * @property {number} [shade]      густота тени на листе, 0–1 (по умолчанию 0,5)
 * @property {(x: number, y: number, z: number) => void} [jolt]  лист вздрогнул от удара (смещение, px мира); нули — успокоился
 */

/**
 * @typedef {object} Die3
 * @property {Shape} shape
 * @property {number} r
 * @property {number} value
 * @property {'wait'|'fly'|'rest'|'hand'|'out'|'in'|'move'} state
 * @property {number} x @property {number} y @property {number} z
 * @property {Float64Array} M         поворот (3×3 по строкам)
 * @property {number} zRest
 * @property {Flight3|null} fl
 * @property {number} fi
 * @property {{tx: number, ty: number, vx: number, vy: number, vz: number, w: number[]}|null} hand
 * @property {{t: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, M0: Float64Array, ax: number[], dur?: number, arc?: number}|null} out
 * @property {DieInit|null} init      с чего начат полёт (для полёта над бортом)
 * @property {Move3|null} [mv]        рука переносит лёгший кубик к его строке итога (place)
 * @property {{b: number[], i: number[], tb: number[], ti: number[], on: boolean}|null} [col]  свой цвет кубика и цифр (tone): сейчас и к чему идёт
 * @property {number} [vs]            во сколько раз кубик пока виден крупнее или мельче своего размера (scale): идёт к 1
 * @property {number} [ink]  сколько краски на цифрах, 0…1; нет — вся (ждёт пальца в руке: 0)
 * @property {{a: number[], b: number[], k: number, g: number, p: number, under?: number} | null} [skin] вещество заклинания на гранях (skin); under 0–1: под кубиком горит свет, тени нет
 * @property {{t: number, dur: number, h: number, dx: number, dy: number, turn: number, spin: number} | null} [bump] подпрыгнул на месте и лёг той же гранью (bump)
 * @property {{t: number, a: number, v: number, top: number, turn: number, f: number}} [run]  убегает с листа (scatter)
 */

/** @typedef {{t: number, dur: number, x0: number, y0: number, x1: number, y1: number, z0: number, lift: number, M0: Float64Array, ax: number, ay: number, done: () => void}} Move3 */

/** Куда целить бросок: середина поля итога и его полуоси, css px холста. @typedef {{sx: number, sy: number, rx: number, ry: number}} Aim */

/** @typedef {{planner: Planner, plan: Plan|null, dice: Die3[], t: number, pre: boolean, vis?: boolean, imp: number, dust: number[], still?: number[], resolve: (d: Die3[]) => void}} Flight3 */

/** Камень кубика: краска и цифры 0–255, металл рёбер, рисунок. @typedef {{lit: number[], ink: number[], rim: number[], mat: number, font: string}} DieLook */
/** @type {DieLook} */
const PLAIN = { lit: DEFAULT_PALETTE.lit, ink: DEFAULT_PALETTE.ink, rim: [245, 222, 171], mat: 0, font: DEFAULT_PALETTE.font };

/**
 * @param {HTMLCanvasElement} canvas
 * @param {TrayOpts} [opts]
 */
export function createTray3d(canvas, opts = {}) {
  let look = PLAIN;
  const gl = /** @type {WebGL2RenderingContext} */ (canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }));
  if (!gl) throw new Error('Нет WebGL2');
  const rand = opts.rand ?? Math.random;
  const roll = opts.roll ?? ((n) => rollDie(n));
  let tiltDeg = opts.tilt ?? 0;
  /** с какой высоты рука держит и роняет кубики (ставится по ширине в resize) */
  let H = 40;

  // ───────────── размеры ─────────────
  let W = 0;
  let Hh = 0;
  let dpr = 1;
  /** внутренность лотка (стенки физики) */
  const A = { x0: 0, y0: 0, x1: 0, y1: 0 };

  // ───────────── шейдеры ─────────────
  const VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNor;
  layout(location=2) in vec2 aUv;
  layout(location=3) in float aEdge;
  uniform mat4 uVP; uniform mat4 uModel; uniform mat4 uLVP; uniform mat3 uNM;
  layout(location=4) in vec4 aBase;
  out vec3 vW; out vec3 vN; out vec2 vUv; out vec4 vL; out float vE; out vec3 vO;${ALIVE_MOVE}
  void main(){
    vO = aPos;
    vec4 w = uModel * vec4(alive(aPos, aUv, aEdge, aBase),1.0);
    vW = w.xyz; vN = normalize(uNM * aNor); vUv = aUv; vE = aEdge;
    vL = uLVP * w;
    gl_Position = uVP * w;
  }`;
  const FS = `#version 300 es
  precision highp float;
  precision highp sampler2DShadow;
  in vec3 vW; in vec3 vN; in vec2 vUv; in vec4 vL; in float vE; in vec3 vO;
  uniform vec3 uSkA; uniform vec3 uSkB; uniform vec4 uSk; // вещество на кубике (skin): корка, жар, (сколько, сколько жара, рисунок, время)
  uniform sampler2D uTex; uniform sampler2DShadow uShadow;
  uniform int uMode; uniform vec3 uLight; uniform vec3 uEye; uniform vec3 uBase; uniform vec3 uInk;
  uniform vec4 uRim; uniform mat3 uNM; // камень скина (look): металл рёбер и сам рисунок (w: 0 — аметист «Огранки», 1 — болотное стекло, 2 — осколки, 3 — корни и листья; последние два в alive.js)
  uniform float uTexel; uniform float uShade; uniform highp sampler2D uDepth; uniform float uSoft; uniform float uInkA;
  out vec4 o;
  float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.11369, 0.13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
  float ns(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // вещество заклинания на гранях: 1 — корка с раскалёнными швами, 2 — налёт пятнами, 3 — иней от рёбер, 4 — бегущие прожилки, 5 — свет изнутри
  vec3 skin(vec3 col, float edge, float lit){
    float k = uSk.x; float g = uSk.y; float t = uSk.w;
    vec3 p = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * vO * 2.6 + 0.37; // повёрнуто: плоская грань не совпадает с клетками шума
    float n = ns(p + 3.1) * 0.62 + ns(p * 2.3 + 9.7) * 0.38;
    float w = 0.0; vec3 base = col;
    if (uSk.z < 1.5) { w = 1.0; base = uSkA * (0.45 + 0.6 * lit) * (0.75 + 0.5 * n); float r = 1.0 - abs(2.0 * n - 1.0); g *= smoothstep(0.80, 0.98, r) * 1.25 + smoothstep(0.62, 0.92, r) * 0.35 + edge * 0.35; }
    else if (uSk.z < 2.5) { w = smoothstep(0.62 - k * 0.42, 0.72 - k * 0.36, n); base = uSkA * (0.5 + 0.7 * lit); g *= w * (0.25 + 0.75 * smoothstep(0.55, 0.8, n)); }
    else if (uSk.z < 3.5) { float e = 1.0 - smoothstep(0.0, 0.55, vE); w = clamp(e * 1.1 + smoothstep(0.42, 0.75, ns(p * 4.0)) * 0.55, 0.0, 1.0); base = uSkA * (0.55 + 0.6 * lit); g *= w * smoothstep(0.6, 0.85, ns(p * 7.0)); }
    else if (uSk.z < 4.5) { w = 0.45; base = uSkA * (0.4 + 0.7 * lit); float a = ns(p * 1.5 + vec3(t * 2.7, -t * 1.9, t)); float r = 1.0 - abs(2.0 * a - 1.0); g *= smoothstep(0.90, 0.995, r) * 1.3 + smoothstep(0.75, 0.97, r) * 0.22 + edge * 0.3; }
    else { w = 0.7; base = mix(col, uSkA * (0.55 + 0.6 * lit), 0.85); g *= 0.35 + edge * 0.9 + 0.25 * n; }
    return mix(col, base, w * k) + uSkB * g;
  }
  // болотное стекло («Карнавал»): туман и светлячки ВНУТРИ кубика, поэтому при вращении они смещаются за гранью, а не
  // едут вместе с ней; рёбра и уголки из латуни. Сами собой не мигают: всё движение от вращения кубика.
  vec3 bog(vec3 N, vec3 V, vec3 Hv, float d, float sh, out float metal){
    vec3 Vo = normalize(transpose(uNM) * V);
    vec3 q = vO - Vo * 0.42;
    float fog = ns(q * 2.1 + 1.7) * 0.6 + ns(q * 4.6 + 5.2) * 0.4;
    float lum = dot(uBase, vec3(0.3, 0.6, 0.1));
    vec3 col = uBase * mix(mix(0.30, 0.80, smoothstep(0.34, 0.5, lum)), 1.35, smoothstep(0.36, 0.80, fog));
    // к середине грани стекло толще и темнее: там стоит цифра
    if (lum < 0.4) col *= 1.0 - 0.46 * smoothstep(0.06, 0.24, vE);
    col *= 0.55 + 0.55 * d * mix(0.4, 1.0, sh);
    vec3 P[5] = vec3[5](vec3(0.30, 0.22, 0.18), vec3(-0.34, 0.10, -0.24), vec3(0.06, -0.40, 0.20), vec3(-0.12, 0.26, 0.40), vec3(0.20, -0.08, -0.42));
    float g = 0.0;
    for (int i = 0; i < 5; i++) { vec3 a = P[i] - vO; float s = length(cross(a, Vo)); g += (exp(-s * s * 420.0) * 0.9 + exp(-s * s * 40.0) * 0.22) * step(0.0, -dot(a, Vo)); }
    col += vec3(1.0, 0.84, 0.42) * g * 0.75;
    col += vec3(0.8, 1.0, 0.92) * (pow(max(dot(N, Hv), 0.0), 70.0) * 0.5 * sh + pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16);
    // латунь: выпуклое ребро, тонкая нитка внутри грани, уголки с бусиной
    float fw = fwidth(vE) + 1e-4, L = vUv.y;
    float c = min(length(vec2(vUv.x, vE)), length(vec2(L - vUv.x, vE)));
    float R = min(0.2, L * 0.24), rim = 0.042;
    float side = 1.0 - smoothstep(rim - fw, rim + fw, vE);
    float cap = 1.0 - smoothstep(R - fw, R + fw, c + 0.035 * sin(atan(vE, abs(vUv.x - step(L * 0.5, vUv.x) * L)) * 6.0));
    float line = (1.0 - smoothstep(0.006, 0.006 + fw * 1.4, abs(vE - 0.080))) * 0.75;
    float round_ = mix(sqrt(max(0.0, 1.0 - pow(vE / rim - 0.35, 2.0) * 1.2)), 0.72 + 0.28 * sin(c / R * 9.0), cap * (1.0 - side));
    metal = max(max(side, cap), line);
    vec3 br = uRim.rgb * (0.24 + 0.74 * d * mix(0.45, 1.0, sh)) * (0.58 + 0.5 * round_) + vec3(1.0, 0.92, 0.7) * pow(max(dot(N, Hv), 0.0), 26.0) * 0.30 * sh;
    // металл лежит на стекле: по его краю тонкая тень
    col *= 1.0 - 0.45 * (1.0 - smoothstep(rim, rim + 0.03, vE)) - 0.4 * (1.0 - smoothstep(R, R + 0.035, c));
    return mix(max(col, 0.0), br, metal);
  }
${ALIVE_PAINT}
  float shadow(){
    vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
    float s = 0.0;
    for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++)
      s += texture(uShadow, vec3(p.xy + vec2(float(i),float(j))*uTexel*1.3, p.z - 0.0012));
    return s / 9.0;
  }
  // тень на листе: лампа широкая, поэтому край тем мягче, чем выше кубик над листом (Алексей 2026-12-26: чёрное пятно
  // с резким краем поверх плиток некрасиво). Сначала узнаём, высоко ли то, что заслоняет, потом размываем на столько.
  float softShadow(){
    vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
    float n = 0.0, gap = 0.0;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.39996;
      float h = p.z - textureLod(uDepth, p.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / 12.0) * uSoft, 0.0).r;
      if (h > 0.0012) { n += 1.0; gap += h; }
    }
    if (n < 0.5) return 1.0;
    float w = clamp(gap / n * 0.9, uTexel * 2.0, uSoft);
    float s = 0.0;
    for (int i = 0; i < 24; i++) {
      float a = float(i) * 2.39996;
      s += step(p.z - 0.0012, textureLod(uDepth, p.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / 24.0) * w, 0.0).r);
    }
    return s / 24.0;
  }
  void main(){
    vec3 N = normalize(vN);
    float d = max(dot(N, uLight), 0.0);
    float sh = uMode == 4 ? softShadow() : shadow();
    vec3 V = normalize(uEye - vW);
    vec3 Hv = normalize(uLight + V);
    if (uMode == 1) {
      // кубик: аметистовое стекло, светлые тонкие рёбра ловят свет
      float fw = fwidth(vE);
      float edge = 1.0 - smoothstep(0.035, 0.035 + fw * 1.5, vE);
      vec3 base = uBase;
      vec3 amb = vec3(0.42, 0.40, 0.48);
      vec3 col = base * (amb + vec3(1.0, 0.94, 0.84) * d * mix(0.35, 1.0, sh) * 0.85);
      float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.18;
      float sp = pow(max(dot(N, Hv), 0.0), 60.0) * 0.55 * sh;
      col += vec3(1.0, 0.94, 0.84) * sp + vec3(0.85, 0.78, 1.0) * fr;
      col = mix(col, vec3(0.96, 0.87, 0.67) * (0.55 + 0.5 * d * mix(0.5, 1.0, sh)), edge * 0.6);
      if (uRim.w > 2.5) { col = grove(N, V, Hv, d, sh); edge = 0.0; }
      else if (uRim.w > 1.5) { col = shards(N, V, Hv, d, sh); edge = 0.0; }
      else if (uRim.w > 0.5) col = bog(N, V, Hv, d, sh, edge);
      if (uSk.x > 0.0 && (uPart == 0 || uPart == 5 || uPart == 1 && vUv.y < 0.001)) col = skin(col, edge, d * mix(0.35, 1.0, sh));
      if (uPart == 1 && vUv.y < 0.001) col += uSkB * uSk.x * pow(1.0 - smoothstep(0.0, 0.11, vE), 2.0) * 0.5; // швы осколков светят стихией
      o = vec4(col, 1.0);
    } else if (uMode == 2) {
      // цифры: золотая краска на грани
      float a = texture(uTex, vUv).r;
      if (a < 0.02) discard;
      vec3 col = uInk * (0.62 + 0.45 * d * mix(0.45, 1.0, sh));
      col += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, Hv), 0.0), 40.0) * 0.4 * sh;
      o = vec4(col, a * uInkA);
    } else {
      // самой поверхности не рисуем (она под холстом: затемнённый лист), от кубика на ней только тень
      o = vec4(0.0, 0.0, 0.0, (1.0 - sh) * uShade);
    }
  }`;
  const SVS = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=2) in vec2 aUv; layout(location=3) in float aEdge; layout(location=4) in vec4 aBase;
  uniform mat4 uLVP; uniform mat4 uModel;${ALIVE_MOVE}
  void main(){ gl_Position = uLVP * uModel * vec4(alive(aPos, aUv, aEdge, aBase),1.0); }`;
  const SFS = `#version 300 es
  precision mediump float; out vec4 o; void main(){ o = vec4(1.0); }`;

  // пыль: мягкие светлые пылинки над кожей (не светятся, лишь чуть светлее кожи)
  const DVS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec2 aSA;
  uniform mat4 uVP; uniform float uPx;
  out float vA;
  void main(){ vA = aSA.y; gl_Position = uVP * vec4(aPos,1.0); gl_PointSize = aSA.x * uPx; }`;
  const DFS = `#version 300 es
  precision mediump float;
  in float vA; out vec4 o;
  void main(){
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float a = (1.0 - smoothstep(0.15, 1.0, dot(q, q))) * vA;
    o = vec4(vec3(0.94, 0.90, 0.83), a);
  }`;
  // ───────────── всё, что живёт в видеокарте ─────────────
  // Создаётся при открытии и заново, когда видеокарта отняла у холста рисование и вернула его (айфон: приложение
  // свернули и открыли снова). Раньше после такого кубики пропадали до перезагрузки страницы: бросок шёл вслепую,
  // а итог ждал полёта, которого не видно.
  const dustData = new Float32Array(DUST_MAX * 5);
  const SM = 2048;
  /** Программы, пыль и карта теней. */
  function initGL() {
    const prog = link(gl, VS, FS);
    const dprog = link(gl, DVS, DFS);
    const DU = uniforms(gl, dprog, ['uVP', 'uPx']);
    const dustBuf = gl.createBuffer();
    const dustVao = /** @type {WebGLVertexArrayObject} */ (gl.createVertexArray());
    gl.bindVertexArray(dustVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dustData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindVertexArray(null);
    const sprog = link(gl, SVS, SFS);
    const U = uniforms(gl, prog, ['uVP', 'uModel', 'uLVP', 'uNM', 'uTex', 'uShadow', 'uMode', 'uLight', 'uEye', 'uBase', 'uInk', 'uTexel', 'uShade', 'uDepth', 'uSoft', 'uInkA', 'uSkA', 'uSkB', 'uSk', 'uRim', ...MOVE_NAMES, ...PAINT_NAMES]);
    const SU = uniforms(gl, sprog, ['uLVP', 'uModel', ...MOVE_NAMES]);
    // тень: карта глубины от лампы
    const shTex = /** @type {WebGLTexture} */ (gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    // та же карта вторым входом, без сравнения: по ней видно, как высоко над листом кубик
    const deep = gl.createSampler();
    gl.samplerParameteri(deep, gl.TEXTURE_COMPARE_MODE, gl.NONE);
    gl.samplerParameteri(deep, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.samplerParameteri(deep, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.samplerParameteri(deep, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.samplerParameteri(deep, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindSampler(2, deep);
    const shFb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas: buildAtlas() };
  }
  let { prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas } = initGL();

  /** Куда смотрит лампа (на лампу): сверху слева и чуть сверху экрана. */
  const LIGHT = norm([-0.42, -0.5, 1.15]);

  // ───────────── поверхность ─────────────
  /** @type {{vao: WebGLVertexArrayObject, n: number}|null} */
  let floorMesh = null;

  /** Лист во весь холст: ловит только тень кубиков (uMode 4). */
  function buildFloor() {
    const q = [];
    quad(q, [0, 0, 0], [W, 0, 0], [W, Hh, 0], [0, Hh, 0], [0, 0, 1], [0, 0], [1, 1]);
    floorMesh = mesh(gl, q, floorMesh);
  }

  /** Живые кубики скинов (alive.js): осколки, корни и листья. */
  const alive = createAlive(gl, (data) => mesh(gl, data, null), rand);
  const isAlive = () => look.mat === SHARDS || look.mat === ROOTS;
  /** Потухший кубик («не в счёт») темнеет целиком, с корнями и листьями. @param {Die3} d */
  const dimOf = (d) => (d.col ? Math.min(1, (Math.max(...d.col.b) * 255) / Math.max(...look.lit)) : 1);

  // ───────────── геометрия кубиков ─────────────
  /** @type {Map<string, {body: {vao: WebGLVertexArrayObject, n: number}, labels: {vao: WebGLVertexArrayObject, n: number}}>} */
  const dieMesh = new Map();
  /** @param {Shape} s */
  function meshFor(s) {
    let m = dieMesh.get(s.id);
    if (m) return m;
    const b = [];
    for (const f of s.faces) {
      const c = f.c;
      for (let i = 0; i < f.vi.length; i++) {
        const p = s.v[f.vi[i]];
        const q = s.v[f.vi[(i + 1) % f.vi.length]];
        // насколько далеко от внешнего ребра (для тонких светлых рёбер)
        const ed = Math.hypot(...cross3(sub3(q, p), sub3(c, p))) / Math.hypot(...sub3(q, p));
        // место вдоль ребра и его длина: по ним у скина находятся уголки (bog)
        const e = sub3(q, p);
        const L = Math.hypot(...e);
        const k = sub3(c, p);
        pushV(b, c, f.n, [(k[0] * e[0] + k[1] * e[1] + k[2] * e[2]) / L, L], ed);
        pushV(b, p, f.n, [0, L], 0);
        pushV(b, q, f.n, [L, L], 0);
      }
    }
    // последнее число у цифры — номер грани: у осколков цифра едет вместе со своим куском
    const l = [];
    for (const lab of s.labels) {
      const key = lab.text + (lab.mark ? '_' : '');
      const cell = atlas.cells.get(key);
      if (!cell) continue;
      const n = s.faces[lab.face].n;
      const sc = lab.size / 64;
      const h = atlas.half * sc;
      const at = [lab.at[0] + n[0] * 0.004, lab.at[1] + n[1] * 0.004, lab.at[2] + n[2] * 0.004];
      const R = lab.right;
      const D = [-lab.up[0], -lab.up[1], -lab.up[2]]; // вниз по цифре
      const oy = 2 * sc; // как fillText(…, 0, 2) в draw.js
      /** @param {number} ux @param {number} uy */
      const P = (ux, uy) => [at[0] + R[0] * ux + D[0] * (uy + oy), at[1] + R[1] * ux + D[1] * (uy + oy), at[2] + R[2] * ux + D[2] * (uy + oy)];
      const p00 = P(-h, -h);
      const p10 = P(h, -h);
      const p11 = P(h, h);
      const p01 = P(-h, h);
      pushV(l, p00, n, [cell.u0, cell.v0], lab.face);
      pushV(l, p10, n, [cell.u1, cell.v0], lab.face);
      pushV(l, p11, n, [cell.u1, cell.v1], lab.face);
      pushV(l, p00, n, [cell.u0, cell.v0], lab.face);
      pushV(l, p11, n, [cell.u1, cell.v1], lab.face);
      pushV(l, p01, n, [cell.u0, cell.v1], lab.face);
    }
    m = { body: mesh(gl, b, null), labels: mesh(gl, l, null) };
    dieMesh.set(s.id, m);
    return m;
  }

  /**
   * Камень кубика из скина: краска, цифры, металл рёбер, рисунок (0 — аметист, 1 — болотное стекло, 2 — осколки, 3 — корни и листья) и буквы граней.
   * Меняется между бросками; буквы к этому времени уже загружены (roll2.js).
   * @param {DieLook} [v]  пусто — как в «Огранке»
   */
  function dress(v) {
    const was = look.font;
    look = { ...PLAIN, ...v };
    for (const d of dice) d.col = null;
    if (look.font !== was) {
      gl.deleteTexture(atlas.tex);
      gl.deleteFramebuffer(atlas.fb);
      atlas = buildAtlas();
    }
    alive.clear();
    // сетки живых кубиков собираются заранее, по одному виду за раз: первый бросок не ждёт
    const own = look, list = isAlive() ? Object.values(SHAPES) : [];
    const next = () => {
      const s = list.shift();
      if (!s || look !== own || gone || lost) return;
      alive.ready(s, own.mat);
      setTimeout(next, 40);
    };
    if (list.length) setTimeout(next, 40);
    wake();
  }

  /** Цифры в видеокарте: картинка из inkSheet() вместе с её уменьшенными копиями. */
  function buildAtlas() {
    const ink = inkSheet(look.font);
    return { tex: inkTex(gl, ink), fb: gl.createFramebuffer(), cells: ink.cells, half: INK_CELL / 4, ok: ink.ok };
  }

  /** Лежат ли цифры в видеокарте на самом деле: читаем оттуда клетку с восьмёркой (уменьшенную, 48 × 48). */
  function inkThere() {
    const c = /** @type {{u0: number, v0: number}} */ (atlas.cells.get('8'));
    const ink = inkSheet(look.font);
    const n = INK_CELL / 4;
    const px = new Uint8Array(n * n * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, atlas.tex, 2);
    gl.readPixels(Math.round((c.u0 * ink.w) / 4), Math.round((c.v0 * ink.h) / 4), n, n, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (let i = 0; i < px.length; i += 4) if (px[i] > 128) return true;
    return false;
  }

  /**
   * Проверить цифры и вернуть, если пропали. Телефон может вернуть странице видеокарту, но с пустой картинкой цифр:
   * кубики рисуются, а грани голые (снимок Алексея с айфона 2026-12-23, «перестали отображать цифры»). Окно бросков
   * зовёт сюда перед каждым броском, сцена сама — когда приложение развернули.
   * @returns {boolean} false: цифр нет и после починки, нужна новая сцена
   */
  function heal() {
    if (gone || lost) return true;
    // видеокарту уже отняли, а сообщение об этом ещё не пришло
    if (gl.isContextLost()) {
      lost = true;
      return true;
    }
    if (atlas.ok && inkThere()) return true;
    gl.deleteTexture(atlas.tex);
    gl.deleteFramebuffer(atlas.fb);
    atlas = buildAtlas();
    wake();
    return atlas.ok && inkThere();
  }

  // ───────────── камера ─────────────
  let VP = new Float32Array(16);
  let invVP = new Float32Array(16);
  let LVP = new Float32Array(16);
  /** @type {number[]} */
  let eye = [0, 0, 1];

  function camera() {
    // в рамку окна ложится сам холст на высоте листа (поле физики может быть короче холста снизу)
    const cx = W / 2;
    const cy = Hh / 2;
    const th = (tiltDeg * Math.PI) / 180;
    const fov = (26 * Math.PI) / 180;
    const aspect = W / Hh;
    // подбираем удаление: углы листа в рамку окна
    const corners = [[0, 0, 0], [W, 0, 0], [W, Hh, 0], [0, Hh, 0]];
    let lo = 100;
    let hi = 20000;
    /** @type {{V: Float32Array, P: Float32Array, e: number[]}|null} */
    let best = null;
    for (let it = 0; it < 40; it++) {
      const D = (lo + hi) / 2;
      const e = [cx, cy + Math.sin(th) * D, Math.cos(th) * D];
      // ось y мира смотрит вниз экрана (как в sim.js и draw.js): смотрим сверху,
      // x мира вправо, y мира вниз — отражаем ось x камеры
      const V = mul4(FLIPX, lookAt(e, [cx, cy, 0], [0, -1, 0]));
      const P = perspective(fov, aspect, D * 0.3, D * 2.5);
      // сдвиг объектива: середина рамки в середину окна
      const M = mul4(P, V);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const p of corners) {
        const q = project(M, p);
        x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
        y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      }
      const sx = -(x0 + x1) / 2;
      const sy = -(y0 + y1) / 2;
      // поместилось ли целиком
      let ok = true;
      for (const p of corners) {
        const q = project(M, p);
        if (Math.abs(q[0] + sx) > 0.998 || Math.abs(q[1] + sy) > 0.998) ok = false;
      }
      if (ok) {
        hi = D;
        const Ps = Float32Array.from(P);
        Ps[8] += sx;
        Ps[9] += sy;
        best = { V, P: Ps, e };
      } else lo = D;
    }
    if (!best) return;
    VP = mul4(best.P, best.V);
    invVP = invert4(VP);
    eye = best.e;
    // лампа: прямоугольная проекция, накрывает весь лист
    const R = Math.hypot(W, Hh) / 2 + H + 20;
    const le = [cx + LIGHT[0] * 2000, cy + LIGHT[1] * 2000, LIGHT[2] * 2000];
    const LV = lookAt(le, [cx, cy, 0], [0, 0, 1]);
    const LP = ortho(-R, R, -R, R, 2000 - R * 2, 2000 + R * 2);
    LVP = mul4(LP, LV);
  }

  /**
   * Точка мира на высоте z под точкой экрана (css px от угла холста).
   * @param {number} sx @param {number} sy @param {number} z
   */
  function screenToWorld(sx, sy, z) {
    const nx = (sx / W) * 2 - 1;
    const ny = 1 - (sy / Hh) * 2;
    const a = project(invVP, [nx, ny, -1]);
    const b = project(invVP, [nx, ny, 1]);
    const t = (z - a[2]) / (b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  /** @param {number[]} p */
  function worldToScreen(p) {
    const q = project(VP, p);
    return [((q[0] + 1) / 2) * W, ((1 - q[1]) / 2) * Hh];
  }

  // ───────────── кубики ─────────────
  /** @type {Die3[]} */
  let dice = [];
  /** @type {Flight3[]} */
  const flights = [];

  /** Радиус одного кубика по ширине холста. */
  function r0() {
    return clamp(W * (opts.size ?? 0.125), 28, opts.sizeMax ?? 52);
  }

  /** потолок размера, пока на листе много строк (cap) */
  let capR = Infinity;
  /** во сколько раз меньше кубик, когда их 2–3, до 6, до 10 и больше */
  const many = opts.many || [0.84, 0.72, 0.62, 0.52];
  /** @param {number} count */
  function baseR(count) {
    return Math.min(capR, r0() * (count <= 1 ? 1 : count <= 3 ? many[0] : count <= 6 ? many[1] : count <= 10 ? many[2] : many[3]));
  }

  /** За каким краем рука прячет кубики: за нижним краем экрана. */
  const edgeY = () => Hh;

  function randomQuat() {
    const u1 = rand();
    const u2 = rand() * 2 * Math.PI;
    const u3 = rand() * 2 * Math.PI;
    const a = Math.sqrt(1 - u1);
    const b = Math.sqrt(u1);
    return /** @type {[number, number, number, number]} */ ([a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)]);
  }

  /** @param {number} vx @param {number} vy @param {number} r @param {number} extra */
  function spinFor(vx, vy, r, extra) {
    const k = 0.55 / r;
    const a = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return /** @type {[number, number, number]} */ ([-vy * k + (a[0] / l) * extra, vx * k + (a[1] / l) * extra, (a[2] / l) * extra]);
  }

  /** @param {Die3[]} moving */
  function obstaclesFor(moving) {
    return dice.filter((d) => !moving.includes(d) && d.state === 'rest').map((d, i) => ({ x: d.x, y: d.y, z: d.z, r: d.r * d.shape.rCol, id: i }));
  }

  /** @param {Shape} shape @param {number} value @param {number} r @returns {Die3} */
  function makeDie(shape, value, r) {
    return { shape, r, value, state: 'wait', x: 0, y: 0, z: 0, M: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), zRest: r * 0.6, fl: null, fi: 0, hand: null, out: null, init: null };
  }

  /**
   * Бросить новые кубики рукой через ближний борт. Старые кубики рука
   * сначала сгребает к себе.
   * @param {{dice: {sides: number, value: number}[], power?: number}} o
   */
  function throwDice(o) {
    gather();
    /** @type {{shape: Shape, value: number}[]} */
    const list = [];
    for (const d of o.dice) {
      if (d.sides === 100) {
        const [t, u] = splitD100(d.value);
        list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
      } else list.push({ shape: shapeFor(d.sides), value: d.value });
    }
    const R0 = baseR(list.length);
    const cx = (A.x0 + A.x1) / 2;
    const P = Math.max(0.5, Math.min(1.6, o.power ?? 1));
    /** @type {Die3[]} */
    const made = [];
    /** @type {import('./sim.js').PlanDie[]} */
    const pd = [];
    const base = -Math.PI / 2 + (rand() - 0.5) * 0.7;
    const fx = cx + (rand() - 0.5) * (A.x1 - A.x0) * 0.3;
    list.forEach((it, i) => {
      const r = R0 * it.shape.size;
      const d = makeDie(it.shape, it.value, r);
      const a = i * 2.4;
      const rr = R0 * 0.9 * Math.sqrt(i);
      // кучкой в ладони, сразу за ближним бортом, выше бортов
      const x = clamp(fx + Math.cos(a) * rr, A.x0 + r, A.x1 - r);
      const y = clamp(A.y1 - r * 1.05 - Math.abs(Math.sin(a) * rr) * 0.6, A.y0 + r, A.y1 - r);
      const z = H + r + 14 + (i % 3) * 5;
      const ang = base + (rand() - 0.5) * 0.35;
      const sp = (560 + 260 * rand()) * P;
      const vx = Math.cos(ang) * sp;
      const vy = Math.sin(ang) * sp;
      const vz = (-40 + 90 * rand()) * Math.sqrt(P);
      /** @type {DieInit} */
      const init = { shape: it.shape, r, x: [x, y, z], v: [vx, vy, vz], q: randomQuat(), w: spinFor(vx, vy, r, 10 + 10 * rand()) };
      d.init = init;
      pd.push({ init, want: it.shape.downFor[it.value], visible: false });
      made.push(d);
    });
    dice.push(...made);
    return start(made, new Planner({ arena: { ...A }, dice: pd, obstacles: obstaclesFor(made) }), true);
  }

  /**
   * Рука сгребает лежащие кубики через ближний борт к себе.
   */
  function gather() {
    if (held) {
      // прежние кубики в руке так и не брошены: рука уносит их обратно через ближний борт
      for (const d of held.dice) if (d.state === 'hand' || d.state === 'in') d.state = 'rest';
      held.resolve([]);
      held = null;
    }
    for (const d of dice) {
      // кубик, который рука ещё несёт к строке итога (быстрое «Попал» сразу после броска), уходит вместе со всеми:
      // иначе он доезжал бы и оставался лежать в лотке рядом с новой горстью
      if (d.state === 'move' && d.mv) {
        const m = d.mv;
        d.mv = null;
        d.state = 'rest';
        m.done();
      }
      if (d.state !== 'rest') continue;
      d.state = 'out';
      const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
      d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
    }
    // Лежащие кубики спят, кадры не идут. Без этой строки рука за ними не приходила: окно закрывали, стекло таяло,
    // а кубики висели на прежних местах поверх листа (Алексей 2026-12-23: «как будто что-то зависло»).
    wake();
  }

  /**
   * Окно закрыли: кубики разбегаются, как жуки из-под камня (просьба Алексея 2026-12-25).
   * Сценарий. Причина: окно ушло, держать их нечему. Носитель и материал: тот же тяжёлый кубик, он катится по листу
   * гранями, не скользит: поворот ровно по пройденному пути, нижний угол всегда на листе, поэтому он переваливается.
   * Каждый срывается в свой миг и в свою сторону, петляет на ходу, соседа обходит. Последствие и возврат: укатился за край экрана.
   */
  function scatter() {
    if (held) {
      // бросок отменили, кубики ещё в руке: рука их выпускает
      for (const d of held.dice) if (d.state === 'hand' || d.state === 'in') d.state = 'rest';
      held.resolve([]);
      held = null;
      group = null;
    }
    const run = dice.filter((d) => d.state === 'rest' || d.state === 'move');
    if (!run.length) return;
    const cx = run.reduce((s, d) => s + d.x, 0) / run.length;
    const cy = run.reduce((s, d) => s + d.y, 0) / run.length;
    // порядок сторон по кругу такой же, как у самих кубиков: пути почти не пересекаются
    const order = run.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    const base = run.length > 1 ? Math.atan2(order[0].y - cy, order[0].x - cx) : rand() * Math.PI * 2;
    order.forEach((d, i) => {
      const m = d.mv;
      d.mv = null;
      d.state = 'out';
      d.out = null;
      d.run = {
        t: -rand() * 0.09,
        a: base + ((i + (rand() - 0.5) * 0.9) * Math.PI * 2) / run.length,
        v: 0,
        top: Hh * (0.95 + 0.6 * rand()),
        turn: (rand() < 0.5 ? -1 : 1) * (0.5 + 0.5 * rand()),
        f: 15 + 9 * rand(),
      };
      m?.done();
    });
    wake();
  }

  /** @param {Die3} d @param {number} dt */
  function stepRun(d, dt) {
    const o = /** @type {NonNullable<Die3['run']>} */ (d.run);
    o.t += dt;
    if (o.t < 0) return;
    // рывок с места, дальше бег; петляет всё шире свои полшага вправо-влево
    o.v += (o.top - o.v) * (1 - Math.exp(-dt * 11));
    const a = o.a + Math.sin(o.t * o.f) * o.turn;
    let vx = Math.cos(a) * o.v;
    let vy = Math.sin(a) * o.v;
    for (const b of dice) {
      if (b === d || !b.run) continue;
      const dx = d.x - b.x;
      const dy = d.y - b.y;
      const l = Math.hypot(dx, dy) || 1;
      const deep = (d.r + b.r) * 0.95 - l;
      if (deep > 0) {
        vx += (dx / l) * deep * 22;
        vy += (dy / l) * deep * 22;
      }
    }
    d.x += vx * dt;
    d.y += vy * dt;
    const sp = Math.hypot(vx, vy);
    if (sp > 1) d.M = matMul(axisAngle(-vy / sp, vx / sp, 0, (sp * dt) / (d.r * 0.85)), d.M);
    // нижний угол стоит на листе
    let low = 0;
    for (const v of d.shape.v) low = Math.max(low, -(d.M[6] * v[0] + d.M[7] * v[1] + d.M[8] * v[2]));
    d.z = low * d.r;
  }

  /**
   * Рука раскладывает лёгшие кубики по строкам итога (сценарий в шапке файла): каждый кубик
   * поднимают над соседями, несут к его месту у строки и роняют с малой высоты той же гранью вверх.
   * Места — точки экрана (css px от угла холста). Кубик, который лежит на чужом месте, уносят первым.
   * @param {{die: Die3, sx: number, sy: number}[]} list  в порядке строк
   * @returns {Promise<void>}  все легли на свои места
   */
  function place(list) {
    const todo = list.filter((p) => p.die.state === 'rest' && dice.includes(p.die));
    if (!todo.length) return Promise.resolve();
    const goal = todo.map((p) => {
      const d = p.die;
      const [x, y] = screenToWorld(p.sx, p.sy, d.zRest);
      return { d, x: clamp(x, A.x0 + d.r, A.x1 - d.r), y: clamp(y, d.r, A.y1 - d.r) };
    });
    // кто лежит на чужом месте, тот уходит первым, иначе принесённый кубик сел бы на него
    const blocks = (/** @type {typeof goal[number]} */ g) => goal.some((o) => o !== g && Math.hypot(o.x - g.d.x, o.y - g.d.y) < (o.d.r + g.d.r) * 1.1);
    const order = [...goal.filter(blocks), ...goal.filter((g) => !blocks(g))];
    const gap = clamp(0.5 / order.length, 0.035, 0.09);
    const all = Promise.all(order.map((g, k) => new Promise((done) => {
      const d = g.d;
      const dist = Math.hypot(g.x - d.x, g.y - d.y);
      // уже на месте: не трогаем
      if (dist < d.r * 0.25) return done(undefined);
      d.state = 'move';
      d.mv = {
        t: -k * gap,
        // тяжёлый кубик несут не мгновенно: дальний путь чуть дольше
        dur: 0.44 + 0.16 * Math.min(1, dist / 320),
        x0: d.x, y0: d.y, x1: g.x, y1: g.y, z0: d.zRest,
        // над соседями: низ поднятого кубика выше верха лежащих
        lift: d.r * 1.7,
        M0: Float64Array.from(d.M),
        ax: dist > 1e-3 ? -(g.y - d.y) / dist : 0,
        ay: dist > 1e-3 ? (g.x - d.x) / dist : 0,
        done: () => done(undefined),
      };
    }))).then(() => {});
    // лоток мог уже уснуть (всё лежало): будим
    wake();
    return all;
  }

  /**
   * Перенос одним шагом (состояние 'move'). Кубик в руке к итогу лотка не касается:
   * его опускают до дна плавно, без падения — ни удара, ни дрожи доски, ни пыли.
   * @param {Die3} d @param {number} dt
   */
  function stepMove(d, dt) {
    const m = /** @type {Move3} */ (d.mv);
    m.t += dt;
    if (m.t < 0) return;
    const u = Math.min(1, m.t / m.dur);
    // по горизонтали: разгон и торможение (smootherstep), пока кубик в воздухе
    const a = clamp((u - 0.12) / 0.74, 0, 1);
    const e = a * a * a * (a * (a * 6 - 15) + 10);
    d.x = m.x0 + (m.x1 - m.x0) * e;
    d.y = m.y0 + (m.y1 - m.y0) * e;
    // вверх над соседями, держит высоту, опускает до самого дна и замирает (скорость у дна — ноль)
    const up = smooth(u / 0.24);
    const down = smooth((u - 0.74) / 0.26);
    const top = m.z0 + m.lift;
    d.z = u < 0.74 ? m.z0 + (top - m.z0) * up : top + (m.z0 - top) * down;
    // тяжёлый кубик качается от разгона и торможения руки: ускорение по ходу (вторая производная smootherstep)
    const acc = (a > 0 && a < 1 ? 60 * a * (1 - a) * (1 - 2 * a) : 0) / (0.74 * 0.74);
    const dist = Math.hypot(m.x1 - m.x0, m.y1 - m.y0);
    const tilt = clamp((acc * dist) / (m.dur * m.dur) * 0.00007, -0.12, 0.12);
    d.M = Math.abs(tilt) > 1e-5 ? matMul(axisAngle(m.ax, m.ay, 0, tilt), m.M0) : Float64Array.from(m.M0);
    if (u < 1) return;
    d.M = Float64Array.from(m.M0);
    d.x = m.x1;
    d.y = m.y1;
    d.z = m.z0;
    d.zRest = m.z0;
    d.state = 'rest';
    d.mv = null;
    m.done();
  }

  /**
   * Рука кладёт кубики в лоток и держит их над дном у ближнего борта:
   * их бросает палец (смахнуть горсть) или нажатие (рука бросает сама).
   * Число каждого кубика уже решено снаружи (ядро) — палец выбирает только
   * полёт, грань под конец та же.
   * @param {{dice: {sides: number, value: number}[], ready?: boolean, keep?: boolean, from?: {sx: number, sy: number}, to?: Aim, stay?: boolean, made?: (d: Die3[]) => void}} o
   *   made — палец бросил горсть: вот её кубики (эффекты броска летят вместе с ними)
   *   stay — лежащие кубики остаются на листе (к лёгшему броску добавился кубик: его бросит палец)
   *   from — сцена без лотка: кубик был под пальцем (точка нажатия, css px холста), рука несёт его оттуда к месту броска;
   *   to — куда рука бросит сама, если палец просто нажал (середина поля итога)
   *   ready — лоток открывается уже готовым: горсть сразу в руке на своём месте (окно бросков листа,
   *   Алексей 2026-12-12: «тебе открывают подготовленную заранее, где кубик на изначальном месте»)
   *   keep — та же горсть ещё не брошена, к броску что-то применили (Преимущество, Благословение): кубики того же
   *   вида остаются, где лежат (их число ядро решило заново, глазом его не видно до броска), лишние рука уносит
   *   через ближний борт, новые рука вносит через него же.
   * @returns {{done: Promise<Die3[]>}}  done — горсть брошена и легла (пустой список: рука унесла её не бросив)
   */
  function hold(o) {
    if (o.keep && held && !group) return regroup(o.dice);
    const aim = o.to || held?.to;
    // новый кубик к лежащим — того же размера, что они
    const lying = o.stay ? dice.find((d) => d.state === 'rest') : undefined;
    if (!o.stay || held) gather();
    /** @type {{shape: Shape, value: number}[]} */
    const list = [];
    for (const d of o.dice) {
      if (d.sides === 100) {
        const [t, u] = splitD100(d.value);
        list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
      } else list.push({ shape: shapeFor(d.sides), value: d.value });
    }
    const R0 = lying ? lying.r / lying.shape.size : baseR(list.length);
    const cx = (A.x0 + A.x1) / 2;
    const perRow = Math.max(1, Math.min(list.length, Math.floor((A.x1 - A.x0) / (R0 * 2.5))));
    const rows = Math.ceil(list.length / perRow);
    /** @type {Die3[]} */
    const made = [];
    list.forEach((it, i) => {
      const r = R0 * it.shape.size;
      const d = makeDie(it.shape, it.value, r);
      d.ink = 0;
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, list.length - row * perRow);
      const col = i - row * perRow;
      // ровной горстью у ближнего борта, ряды не налезают друг на друга
      const x1 = clamp(cx + (col - (inRow - 1) / 2) * R0 * 2.5 + (rand() - 0.5) * R0 * 0.4, A.x0 + r, A.x1 - r);
      // нижний ряд горсти на трёх четвертях лотка по высоте, посередине (место, которое показал Алексей)
      const yb = Math.min(A.y1 - R0 * 1.9, A.y0 + (A.y1 - A.y0) * (opts.home ?? 0.76));
      const y1 = clamp(yb - (rows - 1 - row) * R0 * 2.4, A.y0 + r, A.y1 - r);
      const M0 = quatToMat(randomQuat());
      d.M = Float64Array.from(M0);
      d.state = 'in';
      d.x = x1;
      d.y = edgeY() + r * 3 + 40;
      d.z = H + r + 30;
      d.out = { t: 0, x0: x1 + (rand() - 0.5) * 30, y0: d.y, z0: d.z, x1, y1, z1: 0, M0, ax: norm([rand() - 0.5, -1, rand() * 0.4]) };
      d.out.z1 = handZ(d);
      if (o.from && !o.ready) {
        // кубик был под пальцем: палец ушёл с кнопки, рука несёт кубик оттуда к месту броска (невысокой дугой, не роняя)
        const z = handZ(d);
        const [fx, fy] = screenToWorld(o.from.sx, o.from.sy, z);
        const a = i * 2.4;
        const rr = R0 * 0.9 * Math.sqrt(i);
        d.x = clamp(fx + Math.cos(a) * rr, r, W - r);
        d.y = clamp(fy + Math.sin(a) * rr, r, Hh - r);
        d.z = z;
        d.out = { t: 0, x0: d.x, y0: d.y, z0: z, x1, y1, z1: z, M0, ax: d.out.ax, dur: 0.3, arc: r * 0.45 };
      }
      if (o.ready) {
        // лоток открылся уже с горстью в руке: без вноса через борт
        d.state = 'hand';
        d.out = null;
        d.x = x1;
        d.y = y1;
        d.z = handZ(d);
        d.hand = { tx: x1, ty: y1, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
      }
      made.push(d);
    });
    dice.push(...made);
    /** @type {(d: Die3[]) => void} */
    let resolve = () => {};
    const done = /** @type {Promise<Die3[]>} */ (new Promise((r) => (resolve = r)));
    held = { dice: made, resolve, to: aim, made: o.made };
    wake();
    return { done };
  }

  /**
   * Та же горсть, новый состав (к броску применили умение): кубики того же вида остаются на месте с новым числом,
   * лишние рука уносит, новые вносит через ближний борт к остальным.
   * @param {{sides: number, value: number}[]} want
   */
  function regroup(want) {
    const h = /** @type {NonNullable<typeof held>} */ (held);
    /** @type {{shape: Shape, value: number}[]} */
    const list = [];
    for (const d of want) {
      if (d.sides === 100) {
        const [t, u] = splitD100(d.value);
        list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
      } else list.push({ shape: shapeFor(d.sides), value: d.value });
    }
    const left = h.dice.slice();
    /** @type {Die3[]} */
    const next = [];
    const R0 = left[0]?.r ? left[0].r / left[0].shape.size : baseR(list.length);
    let added = 0;
    for (const it of list) {
      const i = left.findIndex((d) => d.shape.id === it.shape.id);
      if (i >= 0) {
        const d = left.splice(i, 1)[0];
        d.value = it.value;
        next.push(d);
        continue;
      }
      // новый кубик: рука вносит его через ближний борт и кладёт рядом с горстью
      const r = R0 * it.shape.size;
      const d = makeDie(it.shape, it.value, r);
      d.ink = 0;
      const ref = next[next.length - 1] || h.dice[0];
      const side = added++ % 2 ? -1 : 1;
      const x1 = clamp((ref ? ref.x : (A.x0 + A.x1) / 2) + side * R0 * 2.5 * Math.ceil(added / 2), A.x0 + r, A.x1 - r);
      const y1 = clamp(ref ? ref.y : A.y0 + (A.y1 - A.y0) * 0.76, A.y0 + r, A.y1 - r);
      const M0 = quatToMat(randomQuat());
      d.M = Float64Array.from(M0);
      d.state = 'in';
      d.x = x1;
      d.y = edgeY() + r * 3 + 40;
      d.z = H + r + 30;
      d.out = { t: 0, x0: x1 + (rand() - 0.5) * 30, y0: d.y, z0: d.z, x1, y1, z1: 0, M0, ax: norm([rand() - 0.5, -1, rand() * 0.4]) };
      d.out.z1 = handZ(d);
      dice.push(d);
      next.push(d);
    }
    // лишние уходят из лотка тем же путём, каким рука сгребает горсть
    for (const d of left) {
      d.state = 'out';
      d.hand = null;
      const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
      d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
    }
    h.resolve([]);
    /** @type {(d: Die3[]) => void} */
    let resolve = () => {};
    const done = /** @type {Promise<Die3[]>} */ (new Promise((r) => (resolve = r)));
    held = { dice: next, resolve, to: h.to, made: h.made };
    wake();
    return { done };
  }

  // ───────────── сцена без лотка: бросок с листа ─────────────

  /**
   * Прицельный бросок: кубики group (они уже стоят на своих местах над листом) летят по дуге к середине поля итога.
   * Физика та же, что у всех бросков (sim.js). Случайное у броска (сила, подлёт, кувырок, разброс цели) выпадает ОДИН
   * раз; дальше тот же самый бросок примеряется несколько раз: где кубики легли мимо цели, он поворачивается вокруг
   * места старта на угол промаха и подталкивается сильнее или слабее на длину промаха. Дно ровное, поэтому повёрнутый
   * бросок ложится так же, только в другую сторону: вторая-третья примерка уже в цели. Берётся та, после которой
   * кубики лягут ближе к месту и раньше успокоятся. Кубик, что стартует ниже поля (палец был на панели под ним),
   * сперва летит над панелью той же дугой и входит в поле сверху.
   * @param {Die3[]} group @param {Aim} to @param {boolean} seen кубики были видны до броска (в руке): подписи меняются
   *   только на пике вращения
   * @param {number} [power] @param {number[]} [fan] на сколько свернуть кубик от общей линии
   * @returns {{done: Promise<Die3[]>}}
   */
  function aimed(group, to, seen, power = 0, fan) {
    const t0 = performance.now();
    let b = aimOnce(group, to, seen, power, fan);
    // рядом уже лежат кубики: сдвигать путь нельзя (прошёл бы сквозь них), тогда берётся самый точный бросок
    const free = !obstaclesFor(group).length;
    const far = free ? 60 : 1;
    const cost = (/** @type {any} */ c) => c.err * (free ? 0.8 : 4) + c.time * 160;
    const good = () => b.err < far && b.time < (group.length > 1 ? 1.7 : 1.4) * (1 + power * 0.6);
    for (let n = 0; opts.hit && n < 9 && !good() && performance.now() - t0 < 24; n++) {
      const c = aimOnce(group, to, seen, power, fan);
      if (cost(c) < cost(b)) b = c;
    }
    if (opts.hit && free) nudge(b, to);
    group.forEach((d, i) => {
      d.init = b.inits[i];
      d.hand = null;
      d.out = null;
    });
    const fl = start(group, /** @type {any} */ ({ work: () => true, plan: b.P }), true, true);
    flights[flights.length - 1].t = -b.pre;
    return fl;
  }

  /**
   * Довести бросок до места: весь путь сдвигается, пока кубик ещё в воздухе (рука бросила чуть точнее), а с первого
   * касания листа он катится и ложится ровно так, как посчитано. @param {any} b @param {Aim} to
   */
  function nudge(b, to) {
    const [tx, ty] = screenToWorld(to.sx, to.sy, 0);
    const keep = (/** @type {number} */ v, /** @type {number} */ m) => v - clamp(v, -m, m);
    const dx = -keep(b.mx - tx, Math.min(to.rx * 0.5, 10));
    const dy = -keep(b.my - ty, Math.min(to.ry * 0.5, 6));
    if (!dx && !dy) return;
    const sim = b.P.sim;
    const touch = sim.impacts.find((/** @type {any} */ i) => i.kind === 'table');
    const t1 = Math.max(0.1, touch ? touch.t : 0.3);
    for (const r of sim.rec) {
      for (let k = 0; k < r.length; k += 7) {
        const u = Math.min(1, k / 7 / FPS / t1);
        r[k] += dx * u;
        r[k + 1] += dy * u;
      }
    }
    for (const i of sim.impacts) if (i.t >= t1) { i.x += dx; i.y += dy; }
  }

  /** Одна попытка прицельного броска. @param {Die3[]} group @param {Aim} to @param {boolean} seen @param {number} power */
  function aimOnce(group, to, seen, power, fan) {
    const [tx0, ty0] = screenToWorld(to.sx, to.sy, 0);
    const rMax = group.reduce((m, d) => Math.max(m, d.r), 0);
    const tx = clamp(tx0, A.x0 + rMax, A.x1 - rMax);
    const ty = clamp(ty0, A.y0 + rMax, A.y1 - rMax);
    let gx = 0;
    let gy = 0;
    for (const d of group) {
      gx += d.x / group.length;
      gy += d.y / group.length;
    }
    const obst = obstaclesFor(group);
    const q0 = group.map((d) => matToQuat(d.M));
    // случайное у броска одно на все примерки: иначе поправка правила бы уже другой бросок
    const ax = clamp(tx + (rand() - 0.5) * to.rx * 0.5, A.x0 + rMax, A.x1 - rMax);
    const ay = clamp(ty + (rand() - 0.5) * to.ry * 0.5, A.y0 + rMax, A.y1 - rMax);
    const a0 = Math.atan2(ay - gy, ax - gx);
    const dist = Math.hypot(ax - gx, ay - gy);
    const lift = clamp(dist * 0.2, rMax * 0.9, 150) * (0.85 + 0.3 * rand()) * (1 + power * 1.1);
    const tumble = (13 + 8 * rand()) * (1 + power * 0.7) * clamp(50 / rMax, 0.55, 1);
    const ks = group.map((_, i) => (fan && i && fan[i] === fan[i - 1] ? 0 : 0.93 + 0.14 * rand()));
    // кубики одного луча летят вместе
    ks.forEach((v, i) => { if (!v) ks[i] = ks[i - 1]; });
    const axes = group.map(() => {
      const e = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
      const l = Math.hypot(e[0], e[1], e[2]) || 1;
      return [e[0] / l, e[1] / l, e[2] / l];
    });
    /** Тот же бросок, повёрнутый на rot вокруг места старта, с путём path. @param {number} rot @param {number} path */
    const tryOne = (rot, path) => {
      const a = a0 + rot;
      const L = launchFor(group, a, Math.max(rMax * 1.5, path), lift);
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const ch = Math.cos(rot / 2);
      const sh = Math.sin(rot / 2);
      // когда последний кубик войдёт в поле (кто стартует ниже его нижней стенки)
      let pre = 0;
      group.forEach((d, i) => {
        const vy = Math.sin(a) * L.sp * ks[i];
        const over = d.y - (A.y1 - d.r * 1.02);
        if (over > 0 && vy < -1) pre = Math.max(pre, over / -vy);
      });
      // к этому мигу кубик ещё в воздухе: иначе подлёт выше
      let vz = L.vz;
      if (pre > 0) for (const d of group) vz = Math.max(vz, (8 - (d.z - d.zRest) + 0.5 * GRAV * pre * pre) / pre);
      const inits = group.map((d, i) => {
        const ux = Math.cos(a + (fan?.[i] || 0)) * L.sp * ks[i];
        const uy = Math.sin(a + (fan?.[i] || 0)) * L.sp * ks[i];
        const x = clamp(d.x + ux * pre, A.x0 + d.r, A.x1 - d.r);
        const y = clamp(d.y + uy * pre, A.y0 + d.r, A.y1 - d.r);
        const z = Math.max(d.zRest + 6, d.z + vz * pre - 0.5 * GRAV * pre * pre);
        // кувырок и поворот самого кубика едут вместе с броском (поворот вокруг вертикали)
        const k = 0.55 / d.r;
        const e = axes[i];
        const w = /** @type {[number, number, number]} */ ([-uy * k + (e[0] * cr - e[1] * sr) * tumble, ux * k + (e[0] * sr + e[1] * cr) * tumble, e[2] * tumble]);
        const q = q0[i];
        const qr = /** @type {[number, number, number, number]} */ ([ch * q[0] - sh * q[3], ch * q[1] - sh * q[2], ch * q[2] + sh * q[1], ch * q[3] + sh * q[0]]);
        return /** @type {DieInit} */ ({ shape: d.shape, r: d.r, x: [x, y, z], v: [ux, uy, vz - GRAV * pre], q: qr, w });
      });
      const P = planFlight({ arena: { ...A }, dice: inits.map((init, i) => ({ init, want: group[i].shape.downFor[group[i].value], visible: seen })), obstacles: obst });
      let err = 0;
      let mx = 0;
      let my = 0;
      const out = new Float64Array(12);
      inits.forEach((_, i) => {
        poseAt(P, i, P.sim.frames - 1, out);
        mx += out[0] / inits.length;
        my += out[1] / inits.length;
        err = Math.max(err, Math.hypot(Math.max(0, Math.abs(out[0] - tx) - to.rx), Math.max(0, Math.abs(out[1] - ty) - to.ry)));
      });
      return { P, inits, pre, err, time: pre + P.sim.frames / FPS, mx, my };
    };
    const t0 = performance.now();
    let rot = 0;
    let path = dist;
    /** @type {ReturnType<typeof tryOne> & {score: number} | null} */
    let best = null;
    for (let k = 0; k < (opts.hit ? 5 : 6); k++) {
      const c = tryOne(rot, path);
      const score = c.err * 4 + c.time * 160;
      if (!best || score < best.score) best = { ...c, score };
      if (c.err < 1 || performance.now() - t0 > 14) break;
      // где лёг и где должен: поворот на угол промаха, путь — во столько раз, во сколько не долетел или перелетел
      const ex = c.mx - gx;
      const ey = c.my - gy;
      const el = Math.hypot(ex, ey);
      if (el < 1 || dist < 1) break;
      let da = a0 - Math.atan2(ey, ex);
      da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI;
      rot += da;
      path = clamp(path * clamp(dist / el, 0.55, 1.8), rMax, 2400);
    }
    return /** @type {NonNullable<typeof best>} */ (best);
  }

  /**
   * Бросок с листа: кубики вылетают из-под пальца (точка нажатия) и падают в поле итога. Сценарий — в шапке файла.
   * @param {{dice: {sides: number, value: number}[], from: {sx: number, sy: number}, to: Aim, power?: number, keep?: boolean, at?: Die3[], fan?: number[], spots?: number[][], made?: (d: Die3[]) => void}} o
   *   keep — лежащие кубики остаются на листе (к броску добавился кубик: преимущество, кость умения)
   * @returns {{done: Promise<Die3[]>}}
   */
  function toss(o) {
    // удар по лежащим кубикам (звезда вдохновения): летят они сами, с того места и той гранью, какой лежали
    const at = (o.at || []).filter((d) => dice.includes(d));
    dice = dice.filter((d) => !at.includes(d));
    if (!o.keep) gather();
    /** @type {{shape: Shape, value: number}[]} */
    const list = [];
    for (const d of o.dice) {
      if (d.sides === 100) {
        const [t, u] = splitD100(d.value);
        list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
      } else list.push({ shape: shapeFor(d.sides), value: d.value });
    }
    // новый кубик того же размера, что уже лежащие
    const lying = dice.find((d) => d.state === 'rest');
    const R0 = lying ? lying.r / lying.shape.size : baseR(list.length);
    const made = list.map((it, i) => {
      const r = R0 * it.shape.size;
      const d = makeDie(it.shape, it.value, r);
      d.z = d.zRest + HAND_Z;
      const [fx, fy] = screenToWorld(o.from.sx, o.from.sy, d.z);
      // горсть кучкой под пальцем
      const a = i * 2.4 + 1;
      const rr = R0 * 0.95 * Math.sqrt(i);
      // бросок сам сказал, как лежат кубики в руке (лучи: каждая пара рядом)
      const sp = o.spots?.[i];
      d.x = clamp(fx + (sp ? sp[0] * R0 : Math.cos(a) * rr), r, W - r);
      d.y = clamp(fy + (sp ? sp[1] * R0 : Math.sin(a) * rr), r, Hh - r);
      d.M = quatToMat(randomQuat());
      const was = at[i];
      if (was && was.shape.id === it.shape.id) {
        d.x = was.x;
        d.y = was.y;
        d.z = was.zRest + 2;
        d.M = Float64Array.from(was.M);
        if (was.skin) d.skin = was.skin;
      }
      return d;
    });
    dice.push(...made);
    o.made?.(made);
    return aimed(made, o.to, at.length > 0, o.power || 0, o.fan);
  }

  /** Рука убирает с листа названные лежащие кубики (к нижнему краю, как сгребает горсть). @param {Die3[]} list */
  function drop(list) {
    for (const d of list) {
      if (d.state !== 'rest' || !dice.includes(d)) continue;
      d.state = 'out';
      const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
      d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
    }
    wake();
  }

  /**
   * На листе станет count кубиков (к лежащим добавляются новые): лежащие становятся того размера, каким был бы каждый
   * из count. Глазу это камера, которая отъехала, чтобы поместились все: размер меняется плавно и у всех разом,
   * место и грань те же. Новые кубики бросаются уже этого размера (toss, hold stay).
   * @param {number} count
   */
  function scale(count) {
    const R0 = baseR(count);
    for (const d of dice) {
      if (d.state !== 'rest') continue;
      const r = R0 * d.shape.size;
      if (Math.abs(r - d.r) < 0.5) continue;
      d.vs = ((d.vs ?? 1) * d.r) / r;
      d.zRest *= r / d.r;
      d.z = d.zRest;
      d.r = r;
    }
    wake();
  }

  /**
   * Цвет кубика, когда итог известен: 'gold' — двадцатка, 'red' — единица, 'dim' — кубик не в счёт, '' — как был.
   * Цвет переходит ровно за долю секунды и остаётся (не мигает).
   * @param {Die3} d @param {''|'gold'|'red'|'dim'} name
   */
  function tone(d, name) {
    const pal = look;
    const lit = [pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255];
    const ink = [pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255];
    const T3 = /** @type {Record<string, {b: number[], i: number[]}>} */ ({
      '': { b: lit, i: ink },
      gold: { b: [0.9, 0.68, 0.26], i: [0.2, 0.11, 0.03] },
      red: { b: [0.62, 0.17, 0.2], i: [1, 0.86, 0.78] },
      dim: { b: lit.map((v) => v * 0.4), i: ink.map((v) => v * 0.42) },
    });
    const t = T3[name] || T3[''];
    if (!d.col) {
      if (!name) return;
      d.col = { b: lit.slice(), i: ink.slice(), tb: t.b, ti: t.i, on: true };
    } else {
      d.col.tb = t.b;
      d.col.ti = t.i;
      d.col.on = true;
    }
    wake();
  }

  /**
   * Скорость подлёта: горсть взлетает на высоту lift над рукой и проходит весь путь path (полёт + качение)
   * в направлении a. Полёт не дальше AIR_ROOM пути до стенки — иначе кубик долетел бы до борта выше его края
   * (стенки физики бесконечны вверх, он «полз» бы по невидимой стенке); тогда подлёт ниже.
   * Весь путь (полёт, отскоки, качение) по замеру sim.js (d6 и d20, 24 броска на точку, 2026-12-12):
   * ≈ скорость × (0,2 + 0,0047 × высота подлёта) — подкинутый кубик катится дольше: он кувыркается.
   * @param {Die3[]} group @param {number} a @param {number} path @param {number} lift
   * @returns {{sp: number, vz: number}}
   */
  function launchFor(group, a, path, lift) {
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    // путь до стенки по ходу броска (у самого близкого к ней кубика)
    let room = Infinity;
    for (const d of group) {
      const tx = cx > 1e-6 ? (A.x1 - d.r - d.x) / cx : cx < -1e-6 ? (A.x0 + d.r - d.x) / cx : Infinity;
      const ty = cy > 1e-6 ? (A.y1 - d.r - d.y) / cy : cy < -1e-6 ? (A.y0 + d.r - d.y) / cy : Infinity;
      room = Math.min(room, Math.max(0, tx), Math.max(0, ty));
    }
    const z0 = group.reduce((m, d) => Math.max(m, d.z - d.zRest), 0);
    // Подлёт ниже и ниже, пока полёт не уместится: от 150 px до 14 px это не больше девяти шагов. Счётчик шагов —
    // страховка: с негодным числом (сцена ещё без размера) сравнения всегда ложны, и цикл без него крутился бы
    // вечно, страница переставала бы отвечать.
    for (let h = lift, n = 0; ; h *= 0.75, n++) {
      const vz = Math.sqrt(2 * GRAV * h);
      const fall = Math.sqrt(2 * GRAV * (h + z0));
      const T = (vz + fall) / GRAV;
      const sp = clamp(path / (0.2 + 0.0047 * h), 60, 1500);
      if (n > 40 || Number.isNaN(h)) return { sp: 300, vz: 60 };
      if (sp * T <= room * AIR_ROOM || h < 14) {
        if (sp * T > room * AIR_ROOM) {
          // места совсем нет: как раньше, вдоль дна
          return { sp: clamp(path * 2.9, 120, 1300), vz: 60 };
        }
        return { sp, vz };
      }
    }
  }

  /**
   * Бросить горсть из руки. Скорость горсти (она тянется за пальцем с весом)
   * уходит в бросок; просто нажатие — рука бросает сама к дальнему борту.
   * @param {number} moved  на сколько px мира палец протащил горсть
   */
  function throwHeld(moved) {
    if (!held) return;
    const h = held;
    held = null;
    const group = h.dice;
    inkUp(group);
    h.made?.(group);
    let vx = 0;
    let vy = 0;
    for (const d of group) {
      vx += d.hand?.vx ?? 0;
      vy += d.hand?.vy ?? 0;
    }
    vx /= group.length;
    vy /= group.length;
    let sp = Math.hypot(vx, vy);
    // Сила броска по размеру лотка (просьба Алексея 2026-12-12: кубик ложится ближе к середине, а не в углу).
    // По дну кубик с трением проходит путь ≈ скорость / 2,9; рука бросает так, чтобы горсть дошла
    // примерно до середины лотка. Смах пальцем меняет направление и силу в пределах ×0,75…1,35:
    // резкий смах докатит дальше середины, ленивый ближе, но не в угол.
    let gx = 0;
    let gy = 0;
    for (const d of group) {
      gx += d.x / group.length;
      gy += d.y / group.length;
    }
    const travel = Math.max(120, Math.hypot((A.x0 + A.x1) / 2 - gx, (A.y0 + A.y1) / 2 - gy));
    // Тяжёлый бросок (Алексей 2026-12-12): нажатие подкидывает горсть вверх, смах — подлёт в сторону
    // смаха; весь путь (полёт + качение) по-прежнему кончается около середины лотка.
    const tap = sp < 150 || moved < 8;
    if (tap && h.to) {
      // сцена без лотка: нажал, не смахнув — рука бросает сама в поле итога (та же дуга, что у броска с листа)
      aimed(group, h.to, true).done.then(h.resolve);
      return;
    }
    let a;
    let path;
    let lift;
    const r = group.reduce((m, d) => Math.max(m, d.r), 0);
    if (tap) {
      // нажали, не смахнув: рука подкидывает горсть (тыщ) — вверх и чуть к середине лотка
      a = Math.atan2((A.y0 + A.y1) / 2 - gy, (A.x0 + A.x1) / 2 - gx) + (rand() - 0.5) * 0.5;
      // больше вверх, чем вперёд: падает недалеко от руки и докатывается ближе к середине
      path = travel * (0.5 + 0.15 * rand());
      lift = Math.max(TOSS_MIN, r * TOSS_R) * (0.9 + 0.2 * rand());
    } else {
      const k = clamp(sp / 900, 0.75, 1.35);
      a = Math.atan2(vy, vx);
      // подлетевший кубик докатывается по-разному (кувырок): берём путь с запасом от бортов
      path = travel * k * 0.85;
      // чем резче смах, тем выше подлёт (но ниже подкида нажатием: смах больше вдоль, чем вверх)
      lift = clamp(r * (0.24 + 0.36 * (k - 0.75) / 0.6), 9, r * 0.64); // вдвое ниже (2026-12-19)
    }
    // весь путь кончается внутри середины лотка (отступ ~ четверть ширины от бортов), а не в углу:
    // резкий смах в угол — кубик долетит до края середины и там ляжет (Алексей 2026-12-12: не в углу)
    {
      const ix = (A.x1 - A.x0) * 0.24;
      const iy = (A.y1 - A.y0) * 0.2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const tx = ca > 1e-6 ? (A.x1 - ix - gx) / ca : ca < -1e-6 ? (A.x0 + ix - gx) / ca : Infinity;
      const ty = sa > 1e-6 ? (A.y1 - iy - gy) / sa : sa < -1e-6 ? (A.y0 + iy - gy) / sa : Infinity;
      path = Math.min(path, Math.max(r * 2, Math.min(tx, ty)));
    }
    const L = launchFor(group, a, path, lift);
    vx = Math.cos(a) * L.sp;
    vy = Math.sin(a) * L.sp;
    sp = L.sp;
    // за время подбора полёта горсть уже летит (до первого кадра расчёта); стенки ближе — меньше
    let pre = 0.08;
    for (const d of group) {
      const room = Math.min(vx > 0 ? A.x1 - d.r - d.x : d.x - A.x0 - d.r, vy > 0 ? A.y1 - d.r - d.y : d.y - A.y0 - d.r);
      pre = Math.min(pre, Math.max(0.015, room / (sp * 1.2)));
    }
    const vz = L.vz;
    // подкинутый кубик кувыркается в воздухе (вращение от пальцев при подкиде)
    const tumble = tap ? 15 + 7 * rand() : 8 + 0.01 * sp + 6 * rand();
    /** @param {Die3} d @param {number} k */
    const mk = (d, k) => {
      const ux = vx * k;
      const uy = vy * k;
      const s = spinFor(ux, uy, d.r, tumble);
      const w0 = d.hand?.w ?? [0, 0, 0];
      const x = clamp(d.x + ux * pre, A.x0 + d.r, A.x1 - d.r);
      const y = clamp(d.y + uy * pre, A.y0 + d.r, A.y1 - d.r);
      const z = Math.max(d.zRest + 6, d.z + vz * pre - 0.5 * GRAV * pre * pre);
      return /** @type {DieInit} */ ({ shape: d.shape, r: d.r, x: [x, y, z], v: [ux, uy, vz], q: matToQuat(d.M), w: [s[0] + w0[0] * 0.3, s[1] + w0[1] * 0.3, s[2] + w0[2] * 0.3] });
    };
    const ks = group.map(() => 0.9 + 0.2 * rand());
    /** @type {import('./sim.js').PlanDie[]} */
    const pd = group.map((d, i) => {
      const init = mk(d, ks[i]);
      d.init = init;
      d.hand = null;
      return { init, want: d.shape.downFor[d.value], visible: true };
    });
    const planner = new Planner({
      arena: { ...A }, dice: pd, obstacles: obstaclesFor(group),
      vary: (i) => (group[i].init = mk(group[i], ks[i])),
      // кубики видны в руке: перебор начал недолгий, не легла нужной гранью — подписи сменятся на пике вращения
      budget: 10, maxTrials: group.length <= 2 ? 8 : 2,
    });
    // полёт подбирается сразу при отпускании, а не кусками по кадрам: иначе на слабом телефоне кубик
    // мог на миг зависнуть над рукой, пока считался полёт (бросок «позже пальца», 2026-12-19)
    planner.work(12);
    const fl = start(group, planner, true, true);
    fl.done.then(h.resolve);
    const f = flights[flights.length - 1];
    f.t = -pre;
  }

  /**
   * @param {Die3[]} made @param {Planner} planner @param {boolean} pre
   * @returns {{done: Promise<Die3[]>}}
   */
  function start(made, planner, pre, vis = false) {
    /** @type {(d: Die3[]) => void} */
    let resolve = () => {};
    const done = /** @type {Promise<Die3[]>} */ (new Promise((r) => (resolve = r)));
    const fl = { planner, plan: null, dice: made, t: pre ? -PRE : 0, pre, vis, imp: 0, dust: made.map(() => 0), resolve };
    made.forEach((d, i) => {
      d.fl = fl;
      d.fi = i;
      d.state = 'wait';
    });
    flights.push(fl);
    wake();
    return { done };
  }

  // ───────────── палец ─────────────
  /** @type {{d: Die3, id: number, trail: {x: number, y: number, t: number}[]}|null} */
  let grip = null;
  /** горсть в руке (hold) @type {{dice: Die3[], resolve: (d: Die3[]) => void, to?: Aim, made?: (d: Die3[]) => void}|null} */
  let held = null;
  /** палец ведёт горсть @type {{id: number, fx: number, fy: number, off: number[][], moved: number}|null} */
  let group = null;
  let clockMs = 0;

  /** Палец взял горсть: цифры проступают на гранях (step). @param {Die3[]} list */
  function inkUp(list) {
    for (const d of list) if (d.ink === 0) d.ink = 0.01;
  }

  /** @param {number} sx @param {number} sy */
  function pick(sx, sy) {
    let best = null;
    let bd = Infinity;
    for (const d of dice) {
      if (d.state !== 'rest' || opts.lock) continue;
      const c = worldToScreen([d.x, d.y, d.z]);
      const e = worldToScreen([d.x + d.r, d.y, d.z]);
      const rs = Math.abs(e[0] - c[0]);
      const dd = Math.hypot(c[0] - sx, c[1] - sy);
      if (dd < rs * 1.25 && dd < bd) {
        bd = dd;
        best = d;
      }
    }
    return best;
  }

  /** @param {PointerEvent} e */
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  /**
   * Палец коснулся (css px холста). true — палец взял горсть или кубик. Слушает сам холст; у сцены без лотка холст
   * касаний не ловит (он поверх кнопок), палец ведёт поле под ним через finger.
   * @param {number} sx @param {number} sy @param {number} id
   */
  function fingerDown(sx, sy, id) {
    if (grip || group) return false;
    if (held && held.dice.every((d) => d.state === 'hand')) {
      // кубики в руке: палец ведёт всю горсть, каждый кубик держит своё место в горсти
      const f = screenToWorld(sx, sy, handZ(held.dice[0]));
      inkUp(held.dice);
      group = { id, fx: f[0], fy: f[1], off: held.dice.map((d) => [(d.hand?.tx ?? d.x) - f[0], (d.hand?.ty ?? d.y) - f[1]]), moved: 0 };
      wake();
      return true;
    }
    const d = pick(sx, sy);
    if (!d) return false;
    const [wx, wy] = screenToWorld(sx, sy, handZ(d));
    d.state = 'hand';
    d.hand = { tx: wx, ty: wy, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
    grip = { d, id, trail: [{ x: wx, y: wy, t: clockMs }] };
    wake();
    return true;
  }
  /** @param {number} sx @param {number} sy @param {number} id */
  function fingerMove(sx, sy, id) {
    if (group && held && id === group.id) {
      const f = screenToWorld(sx, sy, handZ(held.dice[0]));
      group.moved = Math.max(group.moved, Math.hypot(f[0] - group.fx, f[1] - group.fy));
      const off = group.off;
      held.dice.forEach((d, i) => {
        if (!d.hand) return;
        d.hand.tx = clamp(f[0] + off[i][0], A.x0 + d.r, A.x1 - d.r);
        d.hand.ty = clamp(f[1] + off[i][1], A.y0 + d.r, A.y1 - d.r);
      });
      wake();
      return;
    }
    if (!grip || id !== grip.id || !grip.d.hand) return;
    const [wx, wy] = screenToWorld(sx, sy, handZ(grip.d));
    grip.d.hand.tx = wx;
    grip.d.hand.ty = wy;
    grip.trail.push({ x: wx, y: wy, t: clockMs });
    if (grip.trail.length > 10) grip.trail.shift();
    wake();
  }
  /** @param {number} id */
  function fingerUp(id) {
    if (group && id === group.id) {
      const g = group;
      group = null;
      throwHeld(g.moved);
      return;
    }
    if (!grip || id !== grip.id) return;
    const g = grip;
    grip = null;
    release(g);
  }
  canvas.addEventListener('pointerdown', (e) => {
    const [sx, sy] = local(e);
    if (!fingerDown(sx, sy, e.pointerId)) return;
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const [sx, sy] = local(e);
    fingerMove(sx, sy, e.pointerId);
  });
  /** @param {PointerEvent} e */
  const up = (e) => fingerUp(e.pointerId);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  /** На какой высоте кубик в пальцах: приподнят над листом. @param {Die3} d */
  function handZ(d) {
    return d.zRest + HAND_Z;
  }

  /** @param {{d: Die3, trail: {x: number, y: number, t: number}[]}} g */
  function release(g) {
    const d = g.d;
    const h = d.hand;
    if (!h) return;
    // скорость кубика в руке (он тянется за пальцем с весом) — она и уходит в бросок
    let vx = h.vx;
    let vy = h.vy;
    let sp = Math.hypot(vx, vy);
    if (sp > 2000) {
      vx *= 2000 / sp;
      vy *= 2000 / sp;
      sp = 2000;
    }
    let vz;
    if (sp < 150) {
      // взял и отпустил без размаха: пальцы подкидывают кубик вверх, он кувыркается и падает рядом
      const a = rand() * Math.PI * 2;
      const L = launchFor([d], a, 50 + 40 * rand(), Math.max(TOSS_MIN, d.r * TOSS_R) * 0.8);
      vx = Math.cos(a) * L.sp;
      vy = Math.sin(a) * L.sp;
      sp = L.sp;
      vz = L.vz;
    } else {
      // швырнул: кубик подлетает по ходу броска и падает раньше, чем долетит до борта
      const a = Math.atan2(vy, vx);
      const lift = clamp(d.r * (0.2 + sp / 3500), 9, d.r * 0.64); // вдвое ниже (2026-12-19)
      const L = launchFor([d], a, sp / 2.9 + sp * 0.2, lift);
      vz = L.vz;
      if (L.vz <= 60) vz = 60 + 0.04 * sp; // места нет: вдоль дна, как раньше
    }
    const value = roll(d.shape.id === 'd10t' || d.shape.id === 'd10u' ? 10 : d.shape.sides);
    d.value = value;
    const x = clamp(d.x, A.x0 + d.r, A.x1 - d.r);
    const y = clamp(d.y, A.y0 + d.r, A.y1 - d.r);
    const q = matToQuat(d.M);
    const z = Math.max(d.z, d.zRest + 6);
    const w0 = h.w;
    const mk = () => {
      const s = spinFor(vx, vy, d.r, 8 + 0.01 * sp + 6 * rand());
      return /** @type {DieInit} */ ({ shape: d.shape, r: d.r, x: [x, y, z], v: [vx, vy, vz], q, w: [s[0] + w0[0] * 0.3, s[1] + w0[1] * 0.3, s[2] + w0[2] * 0.3] });
    };
    d.hand = null;
    const planner = new Planner({ arena: { ...A }, dice: [{ init: mk(), want: d.shape.downFor[value], visible: true }], obstacles: obstaclesFor([d]), vary: () => mk(), budget: 16 });
    planner.work(Infinity);
    d.init = null;
    start([d], planner, false);
  }

  /**
   * Кубики в руке не входят друг в друга (просьба Алексея 2026-12-13: «чтобы физика была между ними…
   * не могли войти в друг друга, а складывались в кучку»). Горсть, прижатая к борту, сбивается плотной
   * кучкой: каждый упирается в соседа и в борт. Толчок неупругий — по линии касания кубики дальше
   * едут вместе (не отскакивают); боковой рывок кувыркает их в пальцах (stepHand).
   * Лежащие кубики стоят на месте: горсть их обходит.
   * @param {Die3[]} group
   */
  function separate(group) {
    const others = dice.filter((d) => d.state === 'rest');
    for (let it = 0; it < 10; it++) {
      let hit = false;
      for (let i = 0; i < group.length; i++) {
        const a = group[i];
        const ra = a.r * a.shape.rCol;
        for (let j = i + 1; j < group.length + others.length; j++) {
          const b = j < group.length ? group[j] : others[j - group.length];
          const fixed = j >= group.length;
          const need = ra + b.r * b.shape.rCol;
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let L = Math.hypot(dx, dy);
          if (L >= need) continue;
          hit = true;
          if (L < 1e-3) {
            const ang = (i * 2.4 + j) % 6.283;
            dx = Math.cos(ang);
            dy = Math.sin(ang);
            L = 1;
          }
          const nx = dx / L;
          const ny = dy / L;
          const over = need - L;
          const ka = fixed ? 1 : 0.5;
          a.x -= nx * over * ka;
          a.y -= ny * over * ka;
          if (!fixed) {
            b.x += nx * over * 0.5;
            b.y += ny * over * 0.5;
          }
          // скорости по линии касания: сближение гасится (вместе, без отскока)
          const ha = a.hand;
          const hb = fixed ? null : b.hand;
          const va = ha ? ha.vx * nx + ha.vy * ny : 0;
          const vb = hb ? hb.vx * nx + hb.vy * ny : 0;
          if (va > vb) {
            const m = fixed ? vb : (va + vb) / 2;
            if (ha) {
              ha.vx += (m - va) * nx;
              ha.vy += (m - va) * ny;
            }
            if (hb) {
              hb.vx += (m - vb) * nx;
              hb.vy += (m - vb) * ny;
            }
          }
        }
      }
      // борта сильнее соседей: кучка упирается в них
      for (const d of group) {
        d.x = clamp(d.x, A.x0 + d.r * 0.85, A.x1 - d.r * 0.85);
        d.y = clamp(d.y, A.y0 + d.r * 0.85, A.y1 - d.r * 0.85);
      }
      if (!hit) break;
    }
  }

  /** @param {Die3} d @param {number} dt */
  function stepHand(d, dt) {
    const h = d.hand;
    if (!h) return;
    // пружина к пальцу: кубик тяжёлый, чуть отстаёт
    const Wn = 2 * Math.PI * 6.5;
    const ax = Wn * Wn * (h.tx - d.x) - 2 * 0.62 * Wn * h.vx;
    const ay = Wn * Wn * (h.ty - d.y) - 2 * 0.62 * Wn * h.vy;
    h.vx += ax * dt;
    h.vy += ay * dt;
    d.x = clamp(d.x + h.vx * dt, A.x0 + d.r * 0.85, A.x1 - d.r * 0.85);
    d.y = clamp(d.y + h.vy * dt, A.y0 + d.r * 0.85, A.y1 - d.r * 0.85);
    const zt = handZ(d);
    const az = Wn * Wn * (zt - d.z) - 2 * 0.7 * Wn * h.vz;
    h.vz += az * dt;
    d.z += h.vz * dt;
    // потряс: кубик кувыркается в пальцах от рывков руки (ось — поперёк движения)
    const k = 0.9 / d.r;
    const tw = [-h.vy * k, h.vx * k, 0];
    for (let i = 0; i < 3; i++) h.w[i] += (tw[i] - h.w[i]) * Math.min(1, dt * 10);
    const wl = Math.hypot(h.w[0], h.w[1], h.w[2]);
    if (wl > 1e-4) d.M = matMul(axisAngle(h.w[0] / wl, h.w[1] / wl, h.w[2] / wl, wl * dt), d.M);
  }

  // ───────────── время ─────────────
  let raf = 0;
  let last = 0;
  let need = true;
  /** Видеокарта отняла у холста рисование (см. «рисование отняли и вернули» внизу): рисовать нечем, пока не вернёт. */
  let lost = false;
  /** Сцену закрыли насовсем (dispose). */
  let gone = false;

  function wake() {
    need = true;
    if (opts.manual || raf || gone) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  /** @param {number} now */
  function loop(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let moving = false;
    try {
      moving = step(dt, 5);
      if (moving || need) draw();
    } catch (err) {
      // Сбой в шаге или рисовании не должен оставить бросок висеть: без этого кадры больше не шли, полёт не
      // кончался, а окно броска ждало его вечно. Кубики встают туда, куда летели, ждущие получают ответ.
      settleAll();
      console.error(err);
    }
    need = false;
    if (moving) raf = requestAnimationFrame(loop);
    // эффекты броска рисуются сразу за кубиками, в том же кадре: им видно, что на холсте
    opts.drawn?.(now);
  }

  /** Всё, что летело или ехало, сразу на своём месте; все, кто ждал конца полёта или переноса, получают ответ. */
  function settleAll() {
    for (const fl of flights.splice(0)) {
      // полёт ещё подбирался: досчитать, чтобы кубик лёг своей гранью вверх (число уже решено ядром)
      try {
        if (!fl.plan) fl.planner.work(Infinity);
      } catch {
        // плана нет: кубик останется, где был
      }
      const p = fl.plan || fl.planner.plan;
      fl.dice.forEach((d, i) => {
        if (d.fl !== fl) return;
        d.ink = undefined;
        if (p) {
          const out = poseAt(p, i, p.sim.frames - 1);
          d.x = out[0];
          d.y = out[1];
          d.z = out[2];
          d.M = out.slice(3, 12);
          d.zRest = d.z;
        } else d.z = d.zRest;
        d.state = 'rest';
        d.fl = null;
      });
      fl.resolve(fl.dice);
    }
    for (const d of dice) {
      if (d.state !== 'move' || !d.mv) continue;
      const m = d.mv;
      d.M = Float64Array.from(m.M0);
      d.x = m.x1;
      d.y = m.y1;
      d.z = d.zRest = m.z0;
      d.state = 'rest';
      d.mv = null;
      m.done();
    }
    dice = dice.filter((d) => d.state !== 'out');
    jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
    jolt.on = false;
    dustN = 0;
    opts.jolt?.(0, 0, 0);
  }

  /**
   * Шаг мира. Возвращает true, пока что-то движется.
   * @param {number} dt @param {number} slice  мс на расчёт полёта
   */
  function step(dt, slice) {
    clockMs += dt * 1000;
    let moving = false;
    for (const fl of flights.slice()) {
      if (!fl.plan) {
        if (!fl.planner.work(slice)) {
          moving = true;
          if (fl.vis) {
            // горсть из руки уже летит, пока подбирается полёт (до первого кадра расчёта)
            fl.t = Math.min(fl.t + dt, -1e-3);
            fl.dice.forEach((d) => {
              if (d.fl !== fl || !d.init) return;
              d.state = 'fly';
              preFlight(d, null, 0, fl.t);
            });
          }
          continue;
        }
        fl.plan = fl.planner.plan;
      }
      const p = /** @type {Plan} */ (fl.plan);
      fl.t += dt * (opts.speed ?? 1);
      // удары о дно, до которых дошло время: доска вздрагивает, из-под кубика выдувает пыль
      const imps = p.sim.impacts;
      while (fl.imp < imps.length && imps[fl.imp].t <= fl.t) {
        const im = imps[fl.imp++];
        if (im.kind === 'table') landed(fl, im);
      }
      let all = true;
      fl.dice.forEach((d, i) => {
        if (d.fl !== fl) return;
        if (d.state === 'wait') d.state = 'fly';
        if (fl.t < 0 && d.init) {
          preFlight(d, p, i, fl.t);
          all = false;
          return;
        }
        const f = fl.t * FPS;
        const out = poseAt(p, i, f);
        d.x = out[0];
        d.y = out[1];
        d.z = out[2];
        d.M = out.slice(3, 12);
        if (f >= p.sim.frames - 1) {
          d.state = 'rest';
          d.fl = null;
          d.zRest = d.z;
        } else all = false;
      });
      if (all) {
        flights.splice(flights.indexOf(fl), 1);
        fl.resolve(fl.dice);
      } else moving = true;
    }
    const inHand = dice.filter((d) => d.state === 'hand');
    if (inHand.length) {
      // пружина руки устойчива только мелкими шагами: долгий кадр (слабый телефон) делится на шаги ≤ 1/120 с;
      // после каждого шага кубики в руке расталкивают друг друга (сквозь соседа не проходят)
      for (let left = dt; left > 1e-6; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        for (const d of inHand) stepHand(d, h);
        if (inHand.length > 1 || dice.length > 1) separate(inHand);
      }
    }
    for (const d of dice) {
      if (d.state === 'hand') {
        moving = true;
      } else if (d.state === 'move' && d.mv) {
        for (let left = dt; left > 1e-6; left -= 1 / 120) if (d.state === 'move') stepMove(d, Math.min(left, 1 / 120));
        moving = true;
      } else if (d.state === 'in' && d.out) {
        // рука вносит кубик через ближний борт: сначала над бортом, потом опускает в лоток
        const o = d.out;
        o.t += dt / (o.dur ?? 0.4);
        const t = Math.min(1, o.t);
        const e = t * t * (3 - 2 * t);
        d.x = o.x0 + (o.x1 - o.x0) * e;
        d.y = o.y0 + (o.y1 - o.y0) * e;
        // от точки нажатия рука несёт кубик невысокой дугой (arc); через борт лотка — сначала над бортом, потом вниз
        d.z = o.arc !== undefined ? o.z0 + (o.z1 - o.z0) * e + Math.sin(Math.PI * e) * o.arc : o.z0 + (o.z1 - o.z0) * Math.max(0, (e - 0.55) / 0.45);
        d.M = matMul(axisAngle(o.ax[0], o.ax[1], o.ax[2], (1 - e) * 2.4), o.M0);
        if (t >= 1) {
          d.state = 'hand';
          d.out = null;
          d.hand = { tx: o.x1, ty: o.y1, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
        }
        moving = true;
      } else if (d.state === 'out' && d.run) {
        for (let left = dt; left > 1e-6; left -= 1 / 120) stepRun(d, Math.min(left, 1 / 120));
        moving = true;
      } else if (d.state === 'out' && d.out) {
        const o = d.out;
        o.t += dt / (o.dur ?? 0.42);
        const t = Math.min(1, o.t);
        const e = t * t * (3 - 2 * t);
        d.x = o.x0 + (o.x1 - o.x0) * e;
        d.y = o.y0 + (o.y1 - o.y0) * e;
        // сначала вверх из лотка, потом через борт к себе
        d.z = o.z0 + (o.z1 - o.z0) * Math.min(1, t * 2.2);
        d.M = matMul(axisAngle(o.ax[0], o.ax[1], o.ax[2], e * 2.4), o.M0);
        moving = true;
      }
    }
    dice = dice.filter((d) => !(d.state === 'out' && (d.run ? Math.max(-d.x, d.x - W, -d.y, d.y - Hh) > d.r * 2.2 : d.out && d.out.t >= 1)));
    // цвет кубика идёт к своему тону (tone) ровно, без мигания; размер — к своему (scale)
    for (const d of dice) {
      if (d.ink) {
        d.ink += dt / INK_S;
        if (d.ink >= 1) d.ink = undefined;
        moving = true;
      }
      if (d.vs !== undefined) {
        d.vs += (1 - d.vs) * (1 - Math.exp(-dt * 10));
        if (Math.abs(d.vs - 1) < 0.004) d.vs = undefined;
        moving = true;
      }
      if (d.skin) moving = true;
      if (d.bump) {
        d.bump.t += dt;
        if (d.bump.t >= d.bump.dur) d.bump = null;
        moving = true;
      }
      const c = d.col;
      if (!c || !c.on) continue;
      const k = 1 - Math.exp(-dt * 9);
      let far = 0;
      for (let i = 0; i < 3; i++) {
        c.b[i] += (c.tb[i] - c.b[i]) * k;
        c.i[i] += (c.ti[i] - c.i[i]) * k;
        far = Math.max(far, Math.abs(c.tb[i] - c.b[i]), Math.abs(c.ti[i] - c.i[i]));
      }
      if (far < 0.004) {
        c.b = c.tb.slice();
        c.i = c.ti.slice();
        c.on = false;
      }
      moving = true;
    }
    if (isAlive()) {
      for (const d of dice) if (d.state !== 'wait' && alive.step(d, dieModel(d), look.mat, dt, dimOf(d))) moving = true;
      if (alive.stepLoose(dt)) moving = true;
    }
    if (stepJolt(dt)) moving = true;
    if (stepDust(dt)) moving = true;
    return moving;
  }

  // ───────────── удар о дно: доска и пыль ─────────────
  /** Доска лотка: смещение и скорость (px мира), пружина «доска на столе». */
  const jolt = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: false, peak: 0 };
  /** Пылинки: x, y, z, vx, vy, vz, возраст, жизнь, размер, яркость. */
  const DS = 10;
  const dust = new Float32Array(DUST_MAX * DS);
  let dustN = 0;

  /**
   * Кубик ударился о дно (одна точка, один миг).
   * @param {Flight3} fl @param {import('./sim.js').Impact} im
   */
  function landed(fl, im) {
    const d = fl.dice[im.die];
    if (!d || d.fl !== fl) return;
    const j = im.j;
    if (isAlive() && j > 200) alive.hit(d, dieModel(d), look.mat, clamp((j - 120) / 900, 0, 1), dimOf(d));
    // где и как сильно кубик ударил о лист: плитки на нём подскакивают сами (roll2.js, hop)
    if (opts.hit && j > 260) { const [hx, hy] = worldToScreen([d.x, d.y, 0]); opts.hit(hx, hy, clamp((j - 200) / 1300, 0, 1) * (0.35 + 0.65 * (HEFT[d.shape.id]?.shake ?? 0)) * Math.min(1.15, d.r / 44), d, clamp((j - 200) / 1300, 0, 1)); }
    // доска: тяжёлый удар сверху вдавливает её вниз и чуть толкает по ходу кубика (трение);
    // сила по удару, одна и та же для всех ударов (перекаты слабые — доска почти не шелохнётся)
    const hf = HEFT[d.shape.id] ?? { shake: 0, dust: 0 };
    const heft = hf.dust;
    const k = clamp((j - 150) / 1400, 0, 1);
    if (k > 0 && hf.shake > 0) {
      const m = (d.r / r0()) * hf.shake;
      jolt.vz -= 2000 * k * m;
      const hv = Math.hypot(im.nx, im.ny);
      if (hv > 1) {
        jolt.vx += (im.nx / hv) * 260 * k * m * Math.min(1, hv / 600);
        jolt.vy += (im.ny / hv) * 260 * k * m * Math.min(1, hv / 600);
      }
      jolt.on = true;
    }
    // пыль: только от настоящего удара из полёта, не больше трёх на кубик за бросок
    if (heft <= 0 || j < DUST_J || fl.dust[im.die] >= 3) return;
    fl.dust[im.die]++;
    const pw = clamp((j - DUST_J) / 1100, 0, 1);
    const n = Math.round((10 + 16 * pw) * heft) >> (fl.dust[im.die] > 1 ? 1 : 0);
    if (n < 2) return;
    // куда двигался кубик вдоль дна: пыль выдувает больше вперёд
    const hv = Math.hypot(im.nx, im.ny);
    const mx = hv > 1 ? im.nx / hv : 0;
    const my = hv > 1 ? im.ny / hv : 0;
    const bias = Math.min(1, hv / 700);
    // два-три порыва в случайные стороны: облачко неровное, не кольцо
    const gusts = [rand() * 6.283, rand() * 6.283, rand() * 6.283];
    const foot = d.r * 0.85;
    for (let i = 0; i < n; i++) {
      if (dustN >= DUST_MAX) break;
      let ang = gusts[i % 3] + (rand() - 0.5) * 1.3;
      // часть пылинок сдувает по ходу кубика
      if (bias > 0.1 && rand() < bias * 0.6) ang = Math.atan2(my, mx) + (rand() - 0.5) * 1.6;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rr = foot * (0.75 + 0.35 * rand());
      const v = (110 + 230 * rand()) * (0.6 + 0.6 * pw);
      const o = dustN++ * DS;
      dust[o] = d.x + ca * rr;
      dust[o + 1] = d.y + sa * rr;
      dust[o + 2] = 1 + 3 * rand();
      dust[o + 3] = ca * v + mx * hv * 0.18;
      dust[o + 4] = sa * v + my * hv * 0.18;
      dust[o + 5] = 18 + 55 * rand() * (0.5 + pw);
      dust[o + 6] = 0;
      dust[o + 7] = 0.6 + 0.6 * rand();
      dust[o + 8] = 1.4 + 2.4 * rand() * rand();
      dust[o + 9] = (0.3 + 0.3 * rand()) * (0.6 + 0.4 * pw) * (0.6 + 0.4 * heft);
    }
  }

  /** Доска пружинит к месту: короткая дрожь ~11 раз в секунду, гаснет за ~0,25 с (видна и при 30 кадрах). @param {number} dt */
  function stepJolt(dt) {
    if (!jolt.on) return false;
    const w = 2 * Math.PI * 11;
    const z = 0.2;
    for (let left = dt; left > 1e-6; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      jolt.vx += (-w * w * jolt.x - 2 * z * w * jolt.vx) * h;
      jolt.vy += (-w * w * jolt.y - 2 * z * w * jolt.vy) * h;
      jolt.vz += (-w * w * jolt.z - 2 * z * w * jolt.vz) * h;
      jolt.x += jolt.vx * h;
      jolt.y += jolt.vy * h;
      jolt.z += jolt.vz * h;
      jolt.peak = Math.min(jolt.peak, jolt.z);
    }
    if (Math.abs(jolt.x) + Math.abs(jolt.y) + Math.abs(jolt.z) < 0.02 && Math.abs(jolt.vx) + Math.abs(jolt.vy) + Math.abs(jolt.vz) < 0.5) {
      jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
      jolt.on = false;
    }
    // сцена без лотка: вздрагивает сам лист — экран сдвигает то, что на нём лежит
    opts.jolt?.(jolt.x, jolt.y, jolt.z);
    return true;
  }

  /** Пылинки тормозят в воздухе, оседают на кожу там, где остановились, и тают в ней. @param {number} dt */
  function stepDust(dt) {
    if (!dustN) return false;
    const drag = Math.exp(-6 * dt);
    let w = 0;
    for (let i = 0; i < dustN; i++) {
      const o = i * DS;
      dust[o + 6] += dt;
      if (dust[o + 6] >= dust[o + 7]) continue; // осела и растаяла
      dust[o + 3] *= drag;
      dust[o + 4] *= drag;
      dust[o + 5] = dust[o + 5] * drag - 90 * dt;
      dust[o] += dust[o + 3] * dt;
      dust[o + 1] += dust[o + 4] * dt;
      dust[o + 2] = Math.max(0.4, dust[o + 2] + dust[o + 5] * dt);
      if (w !== i) dust.copyWithin(w * DS, o, o + DS);
      w++;
    }
    dustN = w;
    return true;
  }

  /**
   * Полёт до первого кадра расчёта: кубик летит из руки над ближним бортом
   * той же дугой (тяжесть та же), в том же вращении.
   * @param {Die3} d @param {Plan|null} p  null — план ещё считается (подписи как есть) @param {number} i @param {number} t  (t < 0)
   */
  function preFlight(d, p, i, t) {
    const init = /** @type {DieInit} */ (d.init);
    d.x = init.x[0] + init.v[0] * t;
    d.y = init.x[1] + init.v[1] * t;
    d.z = init.x[2] + init.v[2] * t - 0.5 * GRAV * t * t;
    const w = init.w;
    const wl = Math.hypot(w[0], w[1], w[2]);
    const R0 = quatToMat(init.q);
    const Rt = wl > 1e-6 ? matMul(axisAngle(w[0] / wl, w[1] / wl, w[2] / wl, wl * t), R0) : R0;
    // видимый кубик до пика вращения держит свои подписи (p.switchAt > 0)
    d.M = p && !p.switchAt[i] ? matMul(Rt, p.S[i]) : Rt;
  }

  // ───────────── рисование ─────────────
  const NM = new Float32Array(9);
  const MODEL = new Float32Array(16);
  const TRAY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const WORLD = Float32Array.from(TRAY);
  const ID3 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

  /** @type {import('./alive.js').Seen} */
  const SEEN = { M: ID3, x: 0, y: 0, z: 0, r: 1 };
  /** Где и как кубик виден сейчас: в MODEL и NM для видеокарты и в ответе для живых кубиков. @param {Die3} d */
  function dieModel(d) {
    let M = d.M;
    const vs = d.vs ?? 1;
    let bz = 0, bx = 0, by = 0;
    if (d.bump && d.bump.t > 0) {
      const b = d.bump, u = Math.min(1, b.t / b.dur), arc = 4 * u * (1 - u);
      bz = b.h * arc;
      bx = b.dx * arc;
      by = b.dy * arc;
      const l = Math.hypot(b.dx, b.dy);
      // spin — полные обороты: кубик кувыркнулся и сел той же гранью; turn — качнулся и вернулся
      M = matMul(axisAngle(l ? -b.dy / l : .8, l ? b.dx / l : .6, 0, b.turn * arc + b.spin * u * Math.PI * 2), d.M);
    }
    const r = d.r * vs;
    // M по строкам → столбцы mat4
    MODEL[0] = M[0] * r; MODEL[1] = M[3] * r; MODEL[2] = M[6] * r; MODEL[3] = 0;
    MODEL[4] = M[1] * r; MODEL[5] = M[4] * r; MODEL[6] = M[7] * r; MODEL[7] = 0;
    MODEL[8] = M[2] * r; MODEL[9] = M[5] * r; MODEL[10] = M[8] * r; MODEL[11] = 0;
    // лежащий кубик едет вместе с доской, когда она вздрагивает
    const on = d.state === 'rest' ? 1 : 0;
    MODEL[12] = d.x + bx + jolt.x * on; MODEL[13] = d.y + by + jolt.y * on; MODEL[14] = d.z * vs + bz + jolt.z * on; MODEL[15] = 1;
    NM[0] = M[0]; NM[1] = M[3]; NM[2] = M[6];
    NM[3] = M[1]; NM[4] = M[4]; NM[5] = M[7];
    NM[6] = M[2]; NM[7] = M[5]; NM[8] = M[8];
    SEEN.M = M; SEEN.r = r; SEEN.x = d.x + bx; SEEN.y = d.y + by; SEEN.z = d.z * vs + bz;
    return SEEN;
  }

  /**
   * Сцена без лотка: где на холсте могут лежать тени кубиков (точки устройства, отсчёт GL снизу). Тень рисуется
   * только там: остальной холст прозрачен и видеокарте не стоит ничего.
   */
  function shadowBox() {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const kx = -LIGHT[0] / LIGHT[2];
    const ky = -LIGHT[1] / LIGHT[2];
    for (const d of dice) {
      if (d.state === 'wait') continue;
      const m = d.r * 2.1 + 6;
      const sx = d.x + kx * d.z;
      const sy = d.y + ky * d.z;
      x0 = Math.min(x0, d.x - m, sx - m);
      y0 = Math.min(y0, d.y - m, sy - m);
      x1 = Math.max(x1, d.x + m, sx + m);
      y1 = Math.max(y1, d.y + m, sy + m);
    }
    const lv = alive.box;
    if (lv) {
      x0 = Math.min(x0, lv[0] - 12);
      y0 = Math.min(y0, lv[1] - 12);
      x1 = Math.max(x1, lv[2] + 40);
      y1 = Math.max(y1, lv[3] + 40);
    }
    if (x0 > x1) return null;
    const a = worldToScreen([x0, y0, 0]);
    const b = worldToScreen([x1, y1, 0]);
    const px0 = clamp(Math.floor(Math.min(a[0], b[0]) * dpr), 0, canvas.width);
    const px1 = clamp(Math.ceil(Math.max(a[0], b[0]) * dpr), 0, canvas.width);
    const py0 = clamp(Math.floor(Math.min(a[1], b[1]) * dpr), 0, canvas.height);
    const py1 = clamp(Math.ceil(Math.max(a[1], b[1]) * dpr), 0, canvas.height);
    if (px1 <= px0 || py1 <= py0) return null;
    return { x: px0, y: canvas.height - py1, w: px1 - px0, h: py1 - py0 };
  }

  function draw() {
    if (lost || !floorMesh) return;
    const live = isAlive();
    if (live) alive.gather();
    // 1. глубина от лампы
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFb);
    gl.viewport(0, 0, SM, SM);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(2, 4);
    gl.useProgram(sprog);
    gl.uniformMatrix4fv(SU.uLVP, false, LVP);
    // доска лотка вздрагивает от удара целиком (и лежащие на ней кубики с ней)
    TRAY[12] = jolt.x;
    TRAY[13] = jolt.y;
    TRAY[14] = jolt.z;
    gl.uniformMatrix4fv(SU.uModel, false, TRAY);
    for (const d of dice) {
      if (d.state === 'wait') continue; // ещё не в лотке: полёт подбирается
      const at = dieModel(d);
      gl.uniformMatrix4fv(SU.uModel, false, MODEL);
      if (live) alive.body(d, at, look.mat, SU, meshFor(d.shape).body, drawMesh);
      else drawMesh(meshFor(d.shape).body);
    }
    if (live) {
      gl.uniformMatrix4fv(SU.uModel, false, WORLD);
      alive.leaves(SU, drawMesh);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // 2. кадр
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(U.uVP, false, VP);
    gl.uniformMatrix4fv(U.uLVP, false, LVP);
    gl.uniform3fv(U.uLight, LIGHT);
    gl.uniform3fv(U.uEye, eye);
    gl.uniform1f(U.uTexel, 1 / SM);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.uniform1i(U.uShadow, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.uniform1i(U.uDepth, 2);
    gl.uniform1f(U.uSoft, 0.05);
    gl.uniform1i(U.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(U.uModel, false, TRAY);
    gl.uniformMatrix3fv(U.uNM, false, ID3);
    // на листе от кубиков только тень, и только там, где она может лечь
    const sb = shadowBox();
    if (sb) {
      gl.uniform1i(U.uMode, 4);
      // кубик сам светит (огонь, молния) или светло под ним (under): тени почти нет
      const glow = dice.reduce((m, d) => (d.skin ? Math.max(m, d.skin.under || 0, Math.min(1, d.skin.g * (d.skin.b[0] + d.skin.b[1] + d.skin.b[2]) * 0.45)) : m), 0);
      gl.uniform1f(U.uShade, (opts.shade ?? 0.5) * (1 - 0.85 * glow));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(sb.x, sb.y, sb.w, sb.h);
      drawMesh(floorMesh);
      gl.disable(gl.SCISSOR_TEST);
    }
    // кубики
    gl.uniform1i(U.uMode, 1);
    const pal = look;
    gl.uniform4f(U.uRim, look.rim[0] / 255, look.rim[1] / 255, look.rim[2] / 255, look.mat);
    gl.uniform3f(U.uBase, pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255);
    for (const d of dice) {
      if (d.state === 'wait') continue; // ещё не в лотке: полёт подбирается
      const at = dieModel(d);
      gl.uniformMatrix4fv(U.uModel, false, MODEL);
      gl.uniformMatrix3fv(U.uNM, false, NM);
      if (d.col) gl.uniform3f(U.uBase, d.col.b[0], d.col.b[1], d.col.b[2]);
      if (d.skin) {
        gl.uniform3f(U.uSkA, d.skin.a[0], d.skin.a[1], d.skin.a[2]);
        gl.uniform3f(U.uSkB, d.skin.b[0], d.skin.b[1], d.skin.b[2]);
        gl.uniform4f(U.uSk, d.skin.k, d.skin.g, d.skin.p, (clockMs / 1000) % 100);
      } else gl.uniform4f(U.uSk, 0, 0, 0, 0);
      if (live) alive.body(d, at, look.mat, U, meshFor(d.shape).body, drawMesh, dimOf(d));
      else drawMesh(meshFor(d.shape).body);
      if (d.col) gl.uniform3f(U.uBase, pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255);
    }
    if (live) {
      gl.uniformMatrix4fv(U.uModel, false, WORLD);
      gl.uniformMatrix3fv(U.uNM, false, ID3);
      gl.uniform4f(U.uSk, 0, 0, 0, 0);
      alive.leaves(U, drawMesh);
    }
    // цифры поверх граней
    gl.uniform1i(U.uMode, 2);
    gl.uniform3f(U.uInk, pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255);
    gl.bindTexture(gl.TEXTURE_2D, atlas.tex);
    gl.enable(gl.BLEND);
    // холст прозрачен: плотность точки считается отдельно, иначе края цифр и пыль просвечивали бы лист
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const d of dice) {
      if (d.state === 'wait') continue; // ещё не в лотке: полёт подбирается
      if (d.ink === 0) continue; // лежит в руке нетронутый: грани чистые
      gl.uniform1f(U.uInkA, d.ink ?? 1);
      dieModel(d);
      gl.uniformMatrix4fv(U.uModel, false, MODEL);
      gl.uniformMatrix3fv(U.uNM, false, NM);
      if (d.col) gl.uniform3f(U.uInk, d.col.i[0], d.col.i[1], d.col.i[2]);
      if (look.mat === SHARDS) {
        alive.spread(d, U);
        gl.uniform1i(U.uPart, 2);
      }
      drawMesh(meshFor(d.shape).labels);
      gl.uniform1i(U.uPart, 0);
      if (d.col) gl.uniform3f(U.uInk, pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255);
    }
    // пыль: за кубиками (глубина проверяется), сама глубину не пишет
    if (dustN) {
      for (let i = 0; i < dustN; i++) {
        const o = i * DS;
        const t = dust[o + 6] / dust[o + 7];
        // взвилась за миг удара, тает по мере того, как оседает
        const a = dust[o + 9] * Math.min(1, dust[o + 6] / 0.04) * (1 - t) * (1 - t);
        const q = i * 5;
        dustData[q] = dust[o];
        dustData[q + 1] = dust[o + 1];
        dustData[q + 2] = dust[o + 2];
        dustData[q + 3] = dust[o + 8];
        dustData[q + 4] = a;
      }
      gl.useProgram(dprog);
      gl.uniformMatrix4fv(DU.uVP, false, VP);
      gl.uniform1f(DU.uPx, dpr);
      gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dustData, 0, dustN * 5);
      gl.bindVertexArray(dustVao);
      gl.drawArrays(gl.POINTS, 0, dustN);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  /** @param {{vao: WebGLVertexArrayObject, n: number}} m */
  function drawMesh(m) {
    gl.bindVertexArray(m.vao);
    gl.drawArrays(gl.TRIANGLES, 0, m.n);
  }

  // ───────────── размер окна ─────────────
  function resize() {
    const r = canvas.getBoundingClientRect();
    // окно спрятано (display: none): размер ноль, лоток не перестраивается — иначе стенки схлопываются,
    // а кубики остаются где были (так кубик оказывался в верхнем левом углу)
    if (r.width < 2 || r.height < 2) return;
    sizeTo(r.width, r.height);
  }
  /** Сцена под холст такого размера (css px). @param {number} w @param {number} h */
  function sizeTo(w, h) {
    W = Math.max(1, w);
    Hh = Math.max(1, h);
    dpr = opts.dpr ?? Math.min(2, window.devicePixelRatio || 1);
    // Размер холста трогаем, только когда он другой: каждое присваивание, даже тем же числом, заново выделяет
    // память рисунка в видеокарте и стирает кадр. Окно бросков подстраивает сцену перед каждым броском (fit),
    // так что раньше холст во весь экран пересоздавался на каждом броске, а потом ещё раз от наблюдателя размера,
    // уже после рисования кадра: кадр уходил на экран пустым.
    const cw = Math.round(W * dpr);
    const ch = Math.round(Hh * dpr);
    const wiped = canvas.width !== cw || canvas.height !== ch;
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    // стенки — края экрана, снизу — верхняя кромка панели под полем (не выше 28% высоты)
    A.x0 = 0;
    A.x1 = W;
    A.y1 = Math.max(Hh * 0.28, Hh - Math.max(0, opts.bottom?.() ?? 0));
    // сверху — край экрана или низ полосы скина; на низком экране полю остаётся хотя бы три кубика в высоту.
    // Летящий кубик ближе к глазу и на экране выше, чем над листом: стенка стоит ниже полосы с запасом на это
    const lid = opts.top?.() ?? 0;
    A.y0 = clamp(lid && lid + r0() * 0.6, 0, Math.max(0, A.y1 - r0() * 6));
    H = clamp(r0() * 1.5, 34, 64);
    // дно, борта и камера зависят только от этих чисел: те же числа — та же сцена, строить заново нечего
    const key = [W, Hh, dpr, A.y0, A.y1, H, tiltDeg].join();
    if (key !== built) {
      camera();
      // сетки дна и бортов живут в видеокарте: пока рисование отнято, строить их негде (вернут — построятся)
      if (!lost) {
        built = key;
        buildFloor();
      }
    }
    // холст другого размера пуст: кубики, что уже на нём, рисуются сразу, не дожидаясь следующего кадра
    // (наблюдатель размера зовёт сюда после рисования кадра, и на экран уходил бы пустой холст: кубик мигал)
    if (wiped && dice.length) draw();
    wake();
  }
  /** Для каких размеров построены дно, борта и камера (sizeTo). */
  let built = '';
  resize();
  const sizeWatch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
  sizeWatch?.observe(canvas);

  // ───────────── рисование отняли и вернули ─────────────
  // Телефон вправе отнять у страницы видеокарту: приложение свернули надолго, не хватило памяти. Всё созданное в ней
  // (программы, сетки, картинки) пропадает. Без этих двух слушателей кубики после такого не рисовались уже никогда,
  // а бросок всё равно ждал полторы-две секунды невидимого полёта. Теперь: пока рисования нет, бросок идёт как шёл
  // (числа считает ядро, полёт считает sim.js), а как только рисование вернули, всё создаётся заново и кубики видны.
  canvas.addEventListener('webglcontextlost', (e) => {
    // без этого браузер рисование не вернёт
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (gone) return;
    try {
      ({ prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas } = initGL());
      dieMesh.clear();
      alive.lost();
      floorMesh = null;
      lost = false;
      built = '';
      if (W >= 2) sizeTo(W, Hh);
    } catch (err) {
      // вернуть не вышло: сцена остаётся без рисования, окно бросков на следующем броске заведёт новую (lost)
      lost = true;
      console.error(err);
    }
  });

  // Приложение развернули: пока оно было свёрнуто, телефон мог забрать у видеокарты что угодно. Кубики на открытом
  // окне проверяются и рисуются заново, не дожидаясь следующего броска.
  const onShown = () => {
    if (document.visibilityState !== 'visible' || !dice.length) return;
    heal();
    wake();
  };
  document.addEventListener('visibilitychange', onShown);

  /**
   * Разогрев до первого броска. Окно бросков зовёт его заранее, пока холста на экране ещё нет. Всё, что иначе
   * делалось бы в миг первого нажатия: память холста нужного размера, сетки всех видов кубиков и первый кадр,
   * в котором работает каждая программа и каждая картинка (видеокарта собирает программу и берёт картинку при первом
   * рисовании, а не при создании). На экране ничего не меняется: после разогрева холст пуст, как был.
   * @param {number} [w] @param {number} [h]  каким холст будет на экране (css px), если сам он размера ещё не знает
   */
  function warm(w, h) {
    if (lost || dice.length || flights.length || held) return;
    if (W < 2 && w && h && w >= 2 && h >= 2) sizeTo(w, h);
    if (!floorMesh) return;
    const r = r0();
    dice = Object.values(SHAPES).map((shape, i) => {
      const d = makeDie(shape, 1, r * shape.size);
      d.state = 'rest';
      d.x = W * (0.2 + 0.2 * (i % 4));
      d.y = Hh * (0.3 + 0.2 * Math.floor(i / 4));
      d.z = d.zRest;
      return d;
    });
    dust.fill(0, 0, DS);
    dust.set([W / 2, Hh / 2, 2, 0, 0, 0, 0.1, 1, 2, 0.3]);
    dustN = 1;
    try {
      draw();
    } finally {
      dice = [];
      dustN = 0;
    }
    draw();
  }

  return {
    throw: throwDice,
    hold,
    gather,
    scatter,
    place,
    toss,
    /** потолок размера кубика (много строк урона на листе); Infinity — снять @param {number} v */
    cap(v) { capR = v; },
    drop,
    /** Вещество заклинания на кубике: a — корка, b — жар, k и g — сколько того и другого (0…1), p — рисунок; null — чистый. @param {Die3} d @param {Die3['skin']} v */
    skin(d, v) { if (!d.skin && !v) return; d.skin = v; wake(); },
    /** Лежащий кубик подбросило ударом, и он лёг той же гранью. early — можно и тому, что вот-вот уляжется (за столько мс). @param {Die3} d @param {{h: number, dx?: number, dy?: number, turn?: number, spin?: number, dur?: number, wait?: number, early?: number}} o */
    bump(d, o) { if (d.state !== 'rest' && !(o.early && (this.lie(d)?.ms ?? 1e4) <= o.early)) return; d.bump = { t: -(o.wait || 0), dur: o.dur || 2 * Math.sqrt((2 * o.h) / GRAV) + 0.05, h: o.h, dx: o.dx || 0, dy: o.dy || 0, turn: o.turn || 0, spin: o.spin || 0 }; wake(); },
    tone,
    dress,
    /** Краски осколков одетого кубика: светлая грань, тёмная, блик. Прежний камень без одежды: null. */
    crumb() {
      if (!look.mat) return null;
      const mixed = (/** @type {number[]} */ to, /** @type {number} */ k) => `rgb(${look.lit.map((v, i) => Math.round(v + (to[i] - v) * k)).join(', ')})`;
      return [mixed([255, 255, 255], .45), mixed([0, 0, 0], .45), ''];
    },
    scale,
    /** Радиус кубика, когда их на листе столько (css px): по нему окно заранее готовит место. @param {number} count */
    sizeFor: baseR,
    /** Палец снаружи (сцена без лотка: холст поверх кнопок касаний не ловит, их передаёт поле под ним), css px холста. */
    finger: { down: fingerDown, move: fingerMove, up: fingerUp },
    /** Где кубик на экране и какого он там размера (css px от угла холста). @param {Die3} d */
    look(d) {
      const c = worldToScreen([d.x, d.y, d.z]);
      const e = worldToScreen([d.x + d.r, d.y, d.z]);
      return { x: c[0], y: c[1], r: Math.abs(e[0] - c[0]) };
    },
    /** Через сколько мс летящий кубик впервые ударит о лист и где (css px холста); уже ударил или лежит — null. @param {Die3} d */
    eta(d) {
      const fl = d.fl;
      if (!fl || fl.imp === undefined || !(d.state === 'wait' || d.state === 'fly')) return null;
      const im = (fl.plan || fl.planner?.plan)?.sim.impacts.slice(fl.plan ? fl.imp : 0).find((/** @type {any} */ i) => i.kind === 'table' && i.die === d.fi && i.j > 260);
      if (!im) return null;
      const [x, y] = worldToScreen([im.x, im.y, 0]);
      return { ms: ((im.t - fl.t) / (opts.speed ?? 1)) * 1000, x, y };
    },
    /**
     * Где кубик ляжет (css px холста) и сколько мс до того, как он там уляжется; лежит — 0. Бросок ещё ждёт остальных кубиков,
     * а этот уже лежит: приёму, что толкает лежащую кость, незачем ждать последнего. Неизвестно — null. @param {Die3} d
     */
    lie(d) {
      const fl = d.fl, p = fl && (fl.plan || fl.planner?.plan);
      if (d.state === 'rest') { const [x, y] = worldToScreen([d.x, d.y, d.z]); return { ms: 0, x, y }; }
      if (!p || d.fi === undefined || !(d.state === 'wait' || d.state === 'fly')) return null;
      const last = p.sim.frames - 1, end = Array.from(poseAt(p, d.fi, last)).slice(0, 12);
      if (fl.still === undefined) fl.still = [];
      if (fl.still[d.fi] === undefined) {
        let f = last;
        for (; f > 0; f--) { const o = poseAt(p, d.fi, f); if (Math.hypot(o[0] - end[0], o[1] - end[1], o[2] - end[2]) > 4 || end.some((v, i) => i > 2 && Math.abs(o[i] - v) > .16)) break; }
        fl.still[d.fi] = f / FPS;
      }
      const [x, y] = worldToScreen([end[0], end[1], end[2]]);
      return { ms: Math.max(0, (fl.still[d.fi] - fl.t) / (opts.speed ?? 1)) * 1000, x, y };
    },
    /** Толчок листа от удара заклинания (кубики и всё, что на листе, вздрагивают вместе). @param {number} k сила 0…2 @param {number} [x] @param {number} [y] куда толкнуло */
    thud(k, x = 0, y = 0) { jolt.vz -= 1500 * k; jolt.vx += x * 260 * k; jolt.vy += y * 260 * k; jolt.on = true; wake(); },
    /** Дно лотка на экране (css px холста): где можно раскладывать. */
    inner() {
      const a = worldToScreen([A.x0, A.y0, 0]);
      const b = worldToScreen([A.x1, A.y1, 0]);
      return { x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]) };
    },
    /** Каким будет радиус лёгшего кубика на экране (для раскладки строк). @param {Die3} d */
    restR(d) {
      const c = worldToScreen([d.x, d.y, d.zRest]);
      const e = worldToScreen([d.x + d.r, d.y, d.zRest]);
      return Math.abs(e[0] - c[0]);
    },
    /** Лоток пуст: кубики убраны, полёты и горсть в руке сброшены (окно закрыто, следующий бросок начнётся с чистого). */
    clear() {
      if (held) {
        held.resolve([]);
        held = null;
      }
      group = null;
      grip = null;
      for (const fl of flights) fl.resolve([]);
      flights.length = 0;
      for (const d of dice) d.mv?.done();
      dice = [];
      dustN = 0;
      alive.clear();
      jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
      jolt.on = false;
      jolt.peak = 0;
      draw();
    },
    /** Подстроиться под размер холста сейчас (окно только что показано). */
    fit: resize,
    warm,
    heal,
    /** Рисования нет: видеокарта отняла его у холста и пока не вернула. */
    get lost() {
      return lost;
    },
    /**
     * Сцена больше не нужна (лист собрали заново, её холст убран со страницы): кадры остановлены, память в видеокарте
     * возвращена сразу. Без этого прежние сцены копились бы до уборки мусора, а телефон держит их немного: лишним
     * он сам отнимает рисование.
     */
    dispose() {
      if (gone) return;
      gone = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      sizeWatch?.disconnect();
      document.removeEventListener('visibilitychange', onShown);
      lost = true;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    /** Шаг времени снаружи (manual): мс. */
    advance(ms) {
      const n = Math.max(1, Math.round(ms / (1000 / 120)));
      for (let i = 0; i < n; i++) step(ms / 1000 / n, Infinity);
      draw();
    },
    draw,
    /** Где на экране кубик (для проверок и записи). @param {number} i */
    screenOf(i) {
      const d = dice[i];
      return d ? worldToScreen([d.x, d.y, d.z]) : null;
    },
    get dice() {
      // shown — что видно сверху: значение грани, которая лежит на дне (подписи повёрнуты вместе с кубиком)
      return dice.map((d) => ({ sides: d.shape.sides, id: d.shape.id, value: d.value, shown: d.shape.valueOfDown[downFace(d.shape, d.M).face], state: d.state, ink: d.ink ?? 1, x: d.x, y: d.y, z: d.z, r: d.r }));
    },
    /** Доска вздрагивает от удара (смещение, px мира) и сколько пылинок в воздухе — для проверок. */
    get shake() {
      return { x: jolt.x, y: jolt.y, z: jolt.z, peak: jolt.peak, dust: dustN };
    },
    /** Горсть в руке ждёт броска. */
    get holding() {
      return !!held;
    },
    get busy() {
      return flights.length > 0 || dice.some((d) => d.state === 'hand' || d.state === 'out' || d.state === 'move');
    },
    arena: A,
  };
}

// ───────────── помощники GL ─────────────

/** @param {WebGL2RenderingContext} gl @param {string} vs @param {string} fs */
function link(gl, vs, fs) {
  const p = /** @type {WebGLProgram} */ (gl.createProgram());
  for (const [type, src] of /** @type {[number, string][]} */ ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]])) {
    const s = /** @type {WebGLShader} */ (gl.createShader(type));
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Шейдер: ' + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Программа: ' + gl.getProgramInfoLog(p));
  return p;
}

/** @param {WebGL2RenderingContext} gl @param {WebGLProgram} p @param {string[]} names */
function uniforms(gl, p, names) {
  /** @type {Record<string, WebGLUniformLocation|null>} */
  const o = {};
  for (const n of names) o[n] = gl.getUniformLocation(p, n);
  return o;
}

/** pos3 nor3 uv2 edge1 = 9 float на вершину */
/** @param {number[]} out @param {ArrayLike<number>} p @param {ArrayLike<number>} n @param {ArrayLike<number>} uv @param {number} [e] */
function pushV(out, p, n, uv, e = 1) {
  out.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], e);
}

/** @param {number[]} out @param {number[]} a @param {number[]} b @param {number[]} c @param {number[]} d @param {number[]} n @param {number[]} uv0 @param {number[]} uv1 */
function quad(out, a, b, c, d, n, uv0, uv1) {
  pushV(out, a, n, [uv0[0], uv0[1]]);
  pushV(out, b, n, [uv1[0], uv0[1]]);
  pushV(out, c, n, [uv1[0], uv1[1]]);
  pushV(out, a, n, [uv0[0], uv0[1]]);
  pushV(out, c, n, [uv1[0], uv1[1]]);
  pushV(out, d, n, [uv0[0], uv1[1]]);
}

/**
 * @param {WebGL2RenderingContext} gl @param {number[]} data
 * @param {{vao: WebGLVertexArrayObject, n: number, buf?: WebGLBuffer|null}|null} old  прежняя сетка на этом месте
 */
function mesh(gl, data, old) {
  const vao = old?.vao ?? /** @type {WebGLVertexArrayObject} */ (gl.createVertexArray());
  gl.bindVertexArray(vao);
  // прежние точки этой сетки больше не нужны: память под них возвращается сразу, а не когда-нибудь
  if (old?.buf) gl.deleteBuffer(old.buf);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const st = 9 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, st, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, st, 24);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 1, gl.FLOAT, false, st, 32);
  gl.bindVertexArray(null);
  return { vao, n: data.length / 9, buf };
}

// ───────────── картинка цифр ─────────────

/** Клетка одной цифры, px (шрифт 128 px = два «64-пикселя» draw.js). */
const INK_CELL = 192;
/** @typedef {{w: number, h: number, levels: Uint8Array[], cells: Map<string, {u0: number, v0: number, u1: number, v1: number}>, ok: boolean}} Ink */
/** @type {Ink & {font: string} | null} */
let inkKept = null;

/**
 * Все цифры граней одной картинкой, в обычной памяти: густота краски 0–255 и уменьшенные вдвое, вчетверо… копии.
 * Рисуется один раз на страницу и хранится. Раньше картинку рисовали заново при каждом возврате видеокарты и отдавали
 * ей прямо с холста; на айфоне холст в этот миг сам живёт в видеокарте и может отдать пустоту — тогда кубики
 * оставались без цифр до перезагрузки страницы. Пустая картинка не запоминается: следующий бросок нарисует её снова.
 * @param {string} font чем писать: «700 64px …»
 * @returns {Ink}
 */
function inkSheet(font) {
  if (inkKept?.font === font) return inkKept;
  const texts = new Set();
  for (const s of Object.values(SHAPES)) for (const l of s.labels) texts.add(l.text + (l.mark ? '_' : ''));
  // кубики колод карт (к22, к34) строятся при первом броске, а картинка цифр одна на страницу: их числа кладём сразу
  for (let i = 21; i <= 34; i++) texts.add(String(i));
  const list = [...texts];
  const C = INK_CELL;
  const cols = 8;
  const w = C * cols;
  const h = C * Math.ceil(list.length / cols);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  // willReadFrequently: холст в обычной памяти, а не в видеокарте. Холста может не быть совсем (памяти нет)
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.font = font.replace('64px', '128px');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
  }
  /** @type {Ink['cells']} */
  const cells = new Map();
  list.forEach((k, i) => {
    const cx = (i % cols) * C + C / 2;
    const cy = Math.floor(i / cols) * C + C / 2;
    const mark = k.endsWith('_');
    const word = mark ? k.slice(0, -1) : k;
    // у букв скина цифры бывают разного роста: каждую ставим серединой в середину клетки
    const m = font === DEFAULT_PALETTE.font ? null : ctx?.measureText(word);
    const y = m ? cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - 2 : cy;
    ctx?.fillText(word, cx, y);
    // буквы вида тоньше прежних: на кубике в палец шириной цифре нужен вес
    if (m) ctx?.strokeText(word, cx, y);
    if (mark) ctx?.fillRect(cx - 30, cy + 60, 60, 10);
    cells.set(k, { u0: (cx - C / 2) / w, v0: (cy - C / 2) / h, u1: (cx + C / 2) / w, v1: (cy + C / 2) / h });
  });
  const px = ctx?.getImageData(0, 0, w, h).data;
  const top = new Uint8Array(w * h);
  if (px) for (let i = 0; i < top.length; i++) top[i] = px[i * 4 + 3];
  // холст отдал — память айфону нужнее: он держит на странице ограниченный запас холстов
  cv.width = cv.height = 0;
  // краска есть в каждой клетке
  const ok = list.every((_, i) => {
    const x0 = (i % cols) * C;
    const y0 = Math.floor(i / cols) * C;
    for (let y = y0; y < y0 + C; y++) for (let x = x0; x < x0 + C; x++) if (top[y * w + x] > 128) return true;
    return false;
  });
  const levels = [top];
  for (let a = w, b = h; a > 1 || b > 1; ) {
    const from = levels[levels.length - 1];
    const na = Math.max(1, a >> 1);
    const nb = Math.max(1, b >> 1);
    const to = new Uint8Array(na * nb);
    for (let y = 0; y < nb; y++) {
      const r0 = Math.min(b - 1, y * 2) * a;
      const r1 = Math.min(b - 1, y * 2 + 1) * a;
      for (let x = 0; x < na; x++) {
        const c0 = Math.min(a - 1, x * 2);
        const c1 = Math.min(a - 1, x * 2 + 1);
        to[y * na + x] = (from[r0 + c0] + from[r0 + c1] + from[r1 + c0] + from[r1 + c1] + 2) >> 2;
      }
    }
    levels.push(to);
    a = na;
    b = nb;
  }
  const ink = { w, h, levels, cells, ok, font };
  if (ok) inkKept = ink;
  return ink;
}

/** @param {WebGL2RenderingContext} gl @param {Ink} ink */
function inkTex(gl, ink) {
  const t = /** @type {WebGLTexture} */ (gl.createTexture());
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, ink.levels.length, gl.R8, ink.w, ink.h);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  ink.levels.forEach((px, i) => gl.texSubImage2D(gl.TEXTURE_2D, i, 0, 0, Math.max(1, ink.w >> i), Math.max(1, ink.h >> i), gl.RED, gl.UNSIGNED_BYTE, px));
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const ext = gl.getExtension('EXT_texture_filter_anisotropic');
  if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}

// ───────────── матрицы (по столбцам, как в GL) ─────────────

/** @param {number[]} a */
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
/** @param {ArrayLike<number>} a @param {ArrayLike<number>} b */
function sub3(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
/** @param {number[]} a @param {number[]} b */
function cross3(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
/** 0…1 плавно (smoothstep). @param {number} t */
function smooth(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** @param {number} v @param {number} a @param {number} b */
function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

const FLIPX = new Float32Array([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/** @param {number[]} e @param {number[]} c @param {number[]} up */
function lookAt(e, c, up) {
  const z = norm(sub3(e, c));
  const x = norm(cross3(up, z));
  const y = cross3(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
}
/** @param {number} fov @param {number} aspect @param {number} n @param {number} f */
function perspective(fov, aspect, n, f) {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
}
/** @param {number} l @param {number} r @param {number} b @param {number} t @param {number} n @param {number} f */
function ortho(l, r, b, t, n, f) {
  return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
}
/** @param {Float32Array} a @param {Float32Array} b */
function mul4(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}
/** @param {Float32Array} M @param {number[]} p */
function project(M, p) {
  const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12];
  const y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13];
  const z = M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14];
  const w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15];
  return [x / w, y / w, z / w];
}
/** @param {Float32Array} m */
function invert4(m) {
  const inv = new Float32Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
  let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  det = det ? 1 / det : 0;
  for (let i = 0; i < 16; i++) inv[i] *= det;
  return inv;
}
