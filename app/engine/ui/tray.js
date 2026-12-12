// Окно бросков листа (Алексей 2026-12-12): каждый бросок листа идёт в настоящий 3D-лоток.
// Ядро уже бросило (честность, завет 14): лоток получает готовые числа. Рука кладёт кубики
// у ближнего борта, игрок смахивает их пальцем (или просто нажимает — рука бросает сама),
// кубики летят, бьются о борта и ложатся гранью с числом ядра. Итог на табличке над лотком.
// Лёгшие кубики пальцем не берутся: переброс без ядра был бы нечестным.
// Звука и вибрации нет. Лоток и его WebGL создаются при первом броске и живут дальше;
// между бросками он ничего не рисует. Нет WebGL2 (старый телефон) — окна нет, итог как раньше в строке.

import { createTray3d } from '../body/dice/box3d.js';

const KIND = /** @type {Record<string, string>} */ ({
  attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
  init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
const IMG = new URL('../../skins/diary/img/', import.meta.url).href;

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {{history?: () => void}} [opts] history — открыть историю бросков (кнопка под итогом)
 * @returns {{show: (events: any[]) => void, close: () => void, readonly isOpen: boolean}}
 */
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
  // жесты окна не уходят в лист (шторки, прокрутка)
  for (const t of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(t, (e) => e.stopPropagation());

  /** @type {ReturnType<typeof createTray3d>|null} */
  let tray = null;
  let broken = false;
  let open = false;
  let landed = false;
  let turn = 0;

  const close = () => {
    if (!open) return;
    open = false;
    turn++;
    layer.classList.remove('is-open');
    // окно закрылось — лоток сброшен сразу: следующее открытие начнётся с готового лотка, без уборки прежних кубиков
    setTimeout(() => {
      if (open) return;
      layer.hidden = true;
      tray?.clear();
    }, 240);
  };
  // нажатие мимо лотка закрывает; по лотку — только когда кубики легли
  dim.addEventListener('click', close);
  cv.addEventListener('click', () => { if (landed) close(); });
  sum.addEventListener('click', () => { if (landed) close(); });

  /** @param {any[]} events */
  function show(events) {
    const rolls = events.filter((e) => e.t === 'roll' && e.dice?.length);
    // проверки экранов жмут броски подряд: там окно бросков выключено (tests/helpers/browser.js)
    if (!rolls.length || broken || /** @type {any} */ (globalThis).APP_TRAY_OFF) return;
    layer.hidden = false;
    if (!tray) {
      try {
        tray = createTray3d(cv, {
          tilt: 0, lock: true,
          // облик «Дневник» — кожаный лоток картинками; основной облик «Стекло» — тёмное сукно и латунь простыми цветами
          ...(app.classList.contains('skin-diary')
            ? { tex: { floor: IMG + 'tray-floor.webp', rim: IMG + 'tray-rim.webp', corner: IMG + 'tray-corner.webp' } }
            : { colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] } }),
        });
      } catch {
        broken = true;
        layer.hidden = true;
        return;
      }
      // для проверок и записи видео: где кубики и что на них
      /** @type {any} */ (globalThis).APP_TRAY = tray;
    }
    const t3 = tray;
    const my = ++turn;
    landed = false;
    sum.replaceChildren();
    sum.classList.remove('is-shown');
    box.querySelector('.tray-hist')?.remove();
    hint.textContent = 'Смахни кубики пальцем или просто нажми';
    layer.hidden = false;
    if (!open) {
      open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    const dice = rolls.flatMap((e) => e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: d.v })));
    // лоток открывается уже готовым: размер холста берётся сразу (слой только что показан),
    // горсть лежит в руке на своём месте с первого кадра
    t3.fit();
    t3.hold({ dice, ready: true }).done.then((got) => {
      if (my !== turn || !got.length) return;
      landed = true;
      drawSum(rolls);
      hint.textContent = 'Нажми, чтобы вернуться к листу';
    });
  }

  /** Табличка итога: число крупно, ниже — что легло на кубиках. @param {any[]} rolls */
  function drawSum(rolls) {
    sum.replaceChildren();
    for (const e of rolls) {
      const row = document.createElement('div');
      row.className = 'tray-sum-r';
      const name = KIND[e.kind] || '';
      if (name && rolls.length > 1) row.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
      row.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
      row.append(Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
      sum.append(row);
    }
    // история бросков: маленькая кнопка под окном (идея 3), поверх раскладки, чтобы лоток не сдвигался;
    // окно закрывается, открывается шторка
    box.querySelector('.tray-hist')?.remove();
    if (opts.history) {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'tray-hist';
      h.textContent = 'История бросков';
      h.addEventListener('click', (ev) => { ev.stopPropagation(); close(); opts.history?.(); });
      box.append(h);
    }
    sum.classList.add('is-shown');
  }

  return { show, close, get isOpen() { return open; } };
}

/** «12 и 7 (7 не в счёт) + 3» @param {any} e */
function diceLine(e) {
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  const sides = [...new Set(e.dice.map((/** @type {any} */ d) => d.d))].map((d) => 'к' + d).join(', ');
  const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
  return `${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`;
}
