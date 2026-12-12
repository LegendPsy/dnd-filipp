// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tray.js
import { createTray3d } from '../body/dice/box3d.js';
const KIND = ({
    attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
    init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
const IMG = new URL('../../skins/diary/img/', import.meta.url).href;
export function mountTray(app, opts = {}) {
    const layer = document.createElement('div');
    layer.className = 'tray-layer';
    layer.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'tray-dim';
    const box = document.createElement('div');
    box.className = 'tray-box';
    const sum = document.createElement('div');
    sum.className = 'tray-sum';
    const cv = document.createElement('canvas');
    cv.className = 'tray-cv';
    const hint = document.createElement('p');
    hint.className = 'tray-hint';
    box.append(sum, cv, hint);
    layer.append(dim, box);
    app.append(layer);
    for (const t of ['touchstart', 'touchmove', 'touchend'])
        layer.addEventListener(t, (e) => e.stopPropagation());
    let tray = null;
    let broken = false;
    let open = false;
    let landed = false;
    let turn = 0;
    const close = () => {
        if (!open)
            return;
        open = false;
        turn++;
        layer.classList.remove('is-open');
        setTimeout(() => {
            if (open)
                return;
            layer.hidden = true;
            tray === null || tray === void 0 ? void 0 : tray.clear();
        }, 240);
    };
    dim.addEventListener('click', close);
    cv.addEventListener('click', () => { if (landed)
        close(); });
    sum.addEventListener('click', () => { if (landed)
        close(); });
    function show(events) {
        var _a;
        const rolls = events.filter((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
        if (!rolls.length || broken || (globalThis).APP_TRAY_OFF)
            return;
        layer.hidden = false;
        if (!tray) {
            try {
                tray = createTray3d(cv, {
                    tilt: 0, lock: true,
                    ...(app.classList.contains('skin-diary')
                        ? { tex: { floor: IMG + 'tray-floor.webp', rim: IMG + 'tray-rim.webp', corner: IMG + 'tray-corner.webp' } }
                        : { colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] } }),
                });
            }
            catch (_b) {
                broken = true;
                layer.hidden = true;
                return;
            }
            (globalThis).APP_TRAY = tray;
        }
        const t3 = tray;
        const my = ++turn;
        landed = false;
        sum.replaceChildren();
        sum.classList.remove('is-shown');
        (_a = box.querySelector('.tray-hist')) === null || _a === void 0 ? void 0 : _a.remove();
        hint.textContent = 'Смахни кубики пальцем или просто нажми';
        layer.hidden = false;
        if (!open) {
            open = true;
            requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
                layer.classList.add('is-open'); }));
        }
        const dice = rolls.flatMap((e) => e.dice.map((d) => ({ sides: d.d, value: d.v })));
        t3.fit();
        t3.hold({ dice, ready: true }).done.then((got) => {
            if (my !== turn || !got.length)
                return;
            landed = true;
            drawSum(rolls);
            hint.textContent = 'Нажми, чтобы вернуться к листу';
        });
    }
    function drawSum(rolls) {
        var _a;
        sum.replaceChildren();
        for (const e of rolls) {
            const row = document.createElement('div');
            row.className = 'tray-sum-r';
            const name = KIND[e.kind] || '';
            if (name && rolls.length > 1)
                row.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
            row.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
            row.append(Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
            sum.append(row);
        }
        (_a = box.querySelector('.tray-hist')) === null || _a === void 0 ? void 0 : _a.remove();
        if (opts.history) {
            const h = document.createElement('button');
            h.type = 'button';
            h.className = 'tray-hist';
            h.textContent = 'История бросков';
            h.addEventListener('click', (ev) => { var _a; ev.stopPropagation(); close(); (_a = opts.history) === null || _a === void 0 ? void 0 : _a.call(opts); });
            box.append(h);
        }
        sum.classList.add('is-shown');
    }
    return { show, close, get isOpen() { return open; } };
}
function diceLine(e) {
    const on = e.dice.filter((d) => !d.off).map((d) => d.v);
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    const sides = [...new Set(e.dice.map((d) => d.d))].map((d) => 'к' + d).join(', ');
    const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
    return `${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`;
}
