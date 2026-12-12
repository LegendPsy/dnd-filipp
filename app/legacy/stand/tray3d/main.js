// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/tray3d/main.js
var _a, _b;
import { createTray3d } from '../../engine/body/dice/box3d.js';
import { rollDie } from '../../engine/core/dice.js';
const q = new URLSearchParams(location.search);
const status = (document.getElementById('status'));
addEventListener('error', (e) => (status.textContent = 'Ошибка: ' + e.message));
addEventListener('unhandledrejection', (e) => { var _a, _b; return (status.textContent = 'Ошибка: ' + ((_b = (_a = e.reason) === null || _a === void 0 ? void 0 : _a.message) !== null && _b !== void 0 ? _b : e.reason)); });
let seed = Number((_a = q.get('seed')) !== null && _a !== void 0 ? _a : NaN);
const rand = Number.isFinite(seed) ? () => ((seed = (seed * 48271) % 2147483647) / 2147483647) : Math.random;
const tilt = Number((_b = q.get('tilt')) !== null && _b !== void 0 ? _b : 9);
const canvas = (document.getElementById('tray'));
const img = '../../skins/diary/img/';
const tray = createTray3d(canvas, {
    tilt,
    rand,
    manual: q.get('clock') === 'manual',
    roll: (n) => (Number.isFinite(seed) ? 1 + Math.floor(rand() * n) : rollDie(n)),
    tex: { floor: img + 'tray-floor.webp', rim: img + 'tray-rim.webp', corner: img + 'tray-corner.webp' },
});
window.tray = tray;
for (const b of document.querySelectorAll('#throws button')) {
    b.addEventListener('click', () => {
        const sides = String((b).dataset.d).split(',').map(Number);
        const dice = sides.map((n) => ({ sides: n, value: Number.isFinite(seed) ? 1 + Math.floor(rand() * n) : rollDie(n) }));
        tray.throw({ dice });
    });
}
const tb = [...document.querySelectorAll('#tilts button')];
for (const b of tb) {
    const t = Number((b).dataset.t);
    b.classList.toggle('on', t === tilt);
    b.addEventListener('click', () => {
        tray.setTilt(t);
        for (const x of tb)
            x.classList.toggle('on', x === b);
    });
}
