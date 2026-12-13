// Наклон телефона для лотка бросков (Алексей 2026-12-13): пока кубик ждёт броска, наклон катает его по лотку.
// Здесь только датчик и настройка; сам перекат — engine/body/dice/lean.js, выключение пальцем — box3d.js.
//
// Настройка «Катать кубик наклоном телефона» хранится на телефоне (по умолчанию включена). На iPhone датчик
// отдаёт наклон только после разрешения, а спросить можно лишь по нажатию: при включении настройки и при
// открытии лотка нажатием на бросок (если разрешения в этот раз ещё не давали). Нет датчика — ничего не ломается:
// кубик просто ждёт в руке, как раньше.

const KEY = 'app-lean';
/** разрешение iPhone уже дано в этот раз (Safari спрашивает заново после перезапуска) */
let granted = false;

/** @param {Storage} [kv] */
export function leanOn(kv = globalThis.localStorage) {
  try { return kv?.getItem(KEY) !== '0'; } catch { return true; }
}

/** @param {boolean} on @param {Storage} [kv] */
export function setLeanOn(on, kv = globalThis.localStorage) {
  try { kv?.setItem(KEY, on ? '1' : '0'); } catch { /* хранилище закрыто */ }
}

/** Есть ли у телефона датчик наклона вообще. */
export function hasSensor() {
  return typeof globalThis.DeviceOrientationEvent !== 'undefined';
}

/** iPhone: нужно спросить разрешение нажатием. */
export function mustAsk() {
  const D = /** @type {any} */ (globalThis.DeviceOrientationEvent);
  return !granted && typeof D?.requestPermission === 'function';
}

/**
 * Спросить разрешение (только из обработчика нажатия). true — датчик можно слушать.
 * @returns {Promise<boolean>}
 */
export async function askSensor() {
  const D = /** @type {any} */ (globalThis.DeviceOrientationEvent);
  if (typeof D?.requestPermission !== 'function') return hasSensor();
  try {
    granted = (await D.requestPermission()) === 'granted';
  } catch {
    granted = false;
  }
  return granted;
}

/**
 * Слушать наклон. onG получает, куда тянет тяжесть в осях лотка (единичный вектор: x вправо, y к игроку,
 * z вверх) относительно того, как телефон держали в первый миг (лоток открылся — это и есть «ровно»).
 * Дрожь руки сглаживается. Возвращает «перестать слушать».
 * @param {(g: number[]) => void} onG
 */
export function watchLean(onG) {
  if (!hasSensor()) return () => {};
  /** @type {number[]|null} */
  let base = null;
  /** @type {number[]|null} */
  let fix = null;
  const sm = [0, 0, -1];
  /** @param {DeviceOrientationEvent} e */
  const on = (e) => {
    if (e.beta == null || e.gamma == null) return;
    const b = (e.beta * Math.PI) / 180;
    const c = (e.gamma * Math.PI) / 180;
    // тяжесть в осях телефона (x вправо, y к верху экрана, z из экрана)
    const dx = Math.sin(c) * Math.cos(b);
    const dy = -Math.sin(b);
    const dz = -Math.cos(c) * Math.cos(b);
    // поворот экрана (если телефон лёг набок, а страница повернулась)
    const ang = ((/** @type {any} */ (globalThis.screen)?.orientation?.angle ?? 0) * Math.PI) / 180;
    const sx = dx * Math.cos(ang) + dy * Math.sin(ang);
    const sy = -dx * Math.sin(ang) + dy * Math.cos(ang);
    // оси лотка: y вниз по экрану
    const g = [sx, -sy, dz];
    if (!base) {
      base = g;
      fix = toDown(g);
    }
    const r = mulM(/** @type {number[]} */ (fix), g);
    // рука дрожит: сглаживаем (≈ 0,1 с), кубик не дёргается от каждого вздоха
    for (let i = 0; i < 3; i++) sm[i] += (r[i] - sm[i]) * 0.3;
    const l = Math.hypot(sm[0], sm[1], sm[2]) || 1;
    onG([sm[0] / l, sm[1] / l, sm[2] / l]);
  };
  addEventListener('deviceorientation', on);
  return () => removeEventListener('deviceorientation', on);
}

/** Поворот (3×3 по строкам), который кладёт единичный вектор a на «вниз» [0, 0, −1]. @param {number[]} a */
function toDown(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  const v = [a[0] / l, a[1] / l, a[2] / l];
  const t = [0, 0, -1];
  const cx = v[1] * t[2] - v[2] * t[1];
  const cy = v[2] * t[0] - v[0] * t[2];
  const cz = v[0] * t[1] - v[1] * t[0];
  const s = Math.hypot(cx, cy, cz);
  const co = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
  if (s < 1e-9) return co > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1];
  const x = cx / s, y = cy / s, z = cz / s;
  const an = Math.atan2(s, co);
  const C = Math.cos(an), S = Math.sin(an), k = 1 - C;
  return [
    C + x * x * k, x * y * k - z * S, x * z * k + y * S,
    y * x * k + z * S, C + y * y * k, y * z * k - x * S,
    z * x * k - y * S, z * y * k + x * S, C + z * z * k,
  ];
}

/** @param {number[]} M @param {number[]} v */
function mulM(M, v) {
  return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
}
