// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/lean-sensor.js
const KEY = 'app-lean';
let granted = false;
export function leanOn(kv = globalThis.localStorage) {
    try {
        return (kv === null || kv === void 0 ? void 0 : kv.getItem(KEY)) !== '0';
    }
    catch (_a) {
        return true;
    }
}
export function setLeanOn(on, kv = globalThis.localStorage) {
    try {
        kv === null || kv === void 0 ? void 0 : kv.setItem(KEY, on ? '1' : '0');
    }
    catch (_a) { }
}
export function hasSensor() {
    return typeof globalThis.DeviceOrientationEvent !== 'undefined';
}
export function mustAsk() {
    const D = (globalThis.DeviceOrientationEvent);
    return !granted && typeof (D === null || D === void 0 ? void 0 : D.requestPermission) === 'function';
}
export async function askSensor() {
    const D = (globalThis.DeviceOrientationEvent);
    if (typeof (D === null || D === void 0 ? void 0 : D.requestPermission) !== 'function')
        return hasSensor();
    try {
        granted = (await D.requestPermission()) === 'granted';
    }
    catch (_a) {
        granted = false;
    }
    return granted;
}
export function watchLean(onG) {
    if (!hasSensor())
        return () => { };
    let base = null;
    let fix = null;
    const sm = [0, 0, -1];
    const on = (e) => {
        var _a, _b, _c;
        if (e.beta == null || e.gamma == null)
            return;
        const b = (e.beta * Math.PI) / 180;
        const c = (e.gamma * Math.PI) / 180;
        const dx = Math.sin(c) * Math.cos(b);
        const dy = -Math.sin(b);
        const dz = -Math.cos(c) * Math.cos(b);
        const ang = (((_c = (_b = (_a = (globalThis.screen)) === null || _a === void 0 ? void 0 : _a.orientation) === null || _b === void 0 ? void 0 : _b.angle) !== null && _c !== void 0 ? _c : 0) * Math.PI) / 180;
        const sx = dx * Math.cos(ang) + dy * Math.sin(ang);
        const sy = -dx * Math.sin(ang) + dy * Math.cos(ang);
        const g = [sx, -sy, dz];
        if (!base) {
            base = g;
            fix = toDown(g);
        }
        const r = mulM((fix), g);
        for (let i = 0; i < 3; i++)
            sm[i] += (r[i] - sm[i]) * 0.3;
        const l = Math.hypot(sm[0], sm[1], sm[2]) || 1;
        onG([sm[0] / l, sm[1] / l, sm[2] / l]);
    };
    addEventListener('deviceorientation', on);
    return () => removeEventListener('deviceorientation', on);
}
function toDown(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    const v = [a[0] / l, a[1] / l, a[2] / l];
    const t = [0, 0, -1];
    const cx = v[1] * t[2] - v[2] * t[1];
    const cy = v[2] * t[0] - v[0] * t[2];
    const cz = v[0] * t[1] - v[1] * t[0];
    const s = Math.hypot(cx, cy, cz);
    const co = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
    if (s < 1e-9)
        return co > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const x = cx / s, y = cy / s, z = cz / s;
    const an = Math.atan2(s, co);
    const C = Math.cos(an), S = Math.sin(an), k = 1 - C;
    return [
        C + x * x * k, x * y * k - z * S, x * z * k + y * S,
        y * x * k + z * S, C + y * y * k, y * z * k - x * S,
        z * x * k - y * S, z * y * k + x * S, C + z * z * k,
    ];
}
function mulM(M, v) {
    return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
}
