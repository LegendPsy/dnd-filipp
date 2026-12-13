// Окно бросков листа (Алексей 2026-12-12): каждый бросок листа идёт в настоящий 3D-лоток.
// Ядро уже бросило (честность, завет 14): лоток получает готовые числа. Рука кладёт кубики
// у ближнего борта, игрок смахивает их пальцем (или просто нажимает — рука бросает сама),
// кубики летят, бьются о борта и ложатся гранью с числом ядра. Итог на табличке над лотком.
// Лёгшие кубики пальцем не берутся: переброс без ядра был бы нечестным.
// Когда всё легло, рука раскладывает кубики по строкам итога: каждый кубик ложится слева от своей
// строки (Алексей 2026-12-13: «чтобы было понятно, что именно этот кубик вот сюда»), кубики одной строки
// группой. Сценарий движения — в шапке box3d.js (place).
// Звука и вибрации нет. Лоток и его WebGL создаются при первом броске и живут дальше;
// между бросками он ничего не рисует. Нет WebGL2 (старый телефон) — окна нет, итог как раньше в строке.

import { createTray3d } from '../body/dice/box3d.js';
import { drawBoost, drawBoostDone } from './tray-boost.js';
import { leanOn, hasSensor, mustAsk, askSensor, watchLean } from './lean-sensor.js';

const KIND = /** @type {Record<string, string>} */ ({
  attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
  init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
const IMG = new URL('../../skins/diary/img/', import.meta.url).href;

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * Снизу лотка (Алексей 2026-12-13: «нижнюю границу лотка сократили примерно на четверть или треть») — зона
 * «что можно применить к этому броску» (tray-boost.js): пока кубик в руке, умение применяется и бросок идёт
 * с ним. Пока кубик ждёт броска, наклон телефона катает его по лотку (lean-sensor.js, настройка листа).
 * @param {{history?: () => void, boost?: {model: (spec: any) => any, apply: (spec: any, change: any) => any}}} [opts]
 *   history — открыть историю бросков (кнопка под итогом); boost — что применимо к броску и как применить (sheet.js)
 * @returns {{show: (events: any[], spec?: any, cancel?: () => void) => void, close: () => void, readonly isOpen: boolean}}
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
  // лоток сверху, зона усилений броска снизу (её нет — лоток во весь экран, как раньше)
  const stage = document.createElement('div');
  stage.className = 'tray-stage';
  stage.append(sum, cv, hint);
  const zone = document.createElement('section');
  zone.className = 'tray-zone';
  zone.setAttribute('aria-label', 'Что можно применить к броску');
  // внизу всегда одна кнопка (Алексей 2026-12-13): до броска «Отменить бросок» (лист вернётся, как было до нажатия),
  // когда кубики легли — «Закрыть»; пока горсть летит, кнопка ждёт
  const foot = document.createElement('div');
  foot.className = 'tray-foot';
  const footB = document.createElement('button');
  footB.type = 'button';
  footB.className = 'tray-foot-b';
  foot.append(footB);
  box.append(stage, zone, foot);
  if (opts.boost) box.classList.add('has-zone');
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
  /** бросок в лотке: команда и что к нему применено (sheet.js) */
  let cur = /** @type {any} */ (null);
  /** @type {any} */
  let model = null;
  /** отменить бросок до броска (sheet.js возвращает журнал к «до нажатия») */
  let undo = /** @type {null | (() => void)} */ (null);
  /** @param {'cancel'|'wait'|'close'} st */
  const footSet = (st) => {
    footB.dataset.st = st;
    footB.textContent = st === 'close' ? 'Закрыть' : 'Отменить бросок';
    footB.disabled = st === 'wait' || (st === 'cancel' && !undo);
  };
  footB.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (footB.dataset.st === 'close') { close(); return; }
    if (footB.dataset.st !== 'cancel' || !tray?.holding || landed) return;
    const u = undo;
    undo = null;
    close();
    u?.();
  });
  /** перестать слушать наклон телефона */
  let stopLean = () => {};
  const leanEnd = () => {
    stopLean();
    stopLean = () => {};
    tray?.lean(null);
  };
  /** Наклон катает кубик, пока он ждёт броска (настройка «Катать кубик наклоном телефона»). */
  const leanStart = () => {
    leanEnd();
    if (!tray || !leanOn() || !hasSensor()) return;
    const t3 = tray;
    const go = () => { stopLean = watchLean((g) => t3.lean(g)); };
    // iPhone: разрешение спрашивается только по нажатию — лоток открылся нажатием на бросок, это оно
    if (mustAsk()) askSensor().then((ok) => { if (ok && open && t3.holding) go(); });
    else go();
  };

  const close = () => {
    if (!open) return;
    open = false;
    turn++;
    leanEnd();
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
  // палец взял кубик или нажал — бросок пошёл, отменить уже нельзя
  cv.addEventListener('pointerdown', () => { if (open && !landed && tray?.holding) footSet('wait'); });
  cv.addEventListener('click', () => { if (landed) close(); });
  sum.addEventListener('click', () => { if (landed) close(); });

  /**
   * Что можно применить к броску, пока кубик в руке. change: {add: пункт} | {drop: ключ} | {adv: −1/0/1}.
   * Возвращает текст отказа или ничего (бросок ушёл заново — show придёт с новой горстью).
   * @param {any} change
   */
  const applyNow = (change) => {
    if (!tray?.holding || landed) return 'Кубик уже брошен';
    const r = opts.boost?.apply(cur, change);
    return r?.no ? r.no.n : undefined;
  };
  const drawZone = () => {
    if (!opts.boost) return;
    try {
      model = cur ? opts.boost.model(cur) : null;
    } catch {
      model = null;
    }
    drawBoost(zone, model, {
      apply: (it) => applyNow({ add: it }),
      drop: (key) => applyNow({ drop: key }),
      mode: (v) => applyNow({ adv: v }),
    });
  };

  /**
   * @param {any[]} events @param {any} [spec] бросок для зоны усилений (sheet.js), повтор — spec.redo
   * @param {() => void} [cancel] отменить бросок (до броска); при повторе остаётся прежняя
   */
  function show(events, spec, cancel) {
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
    const dice = rolls.flatMap((e) => e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: d.v })));
    // к ещё не брошенному кубику применили умение: та же горсть, новые числа, лишние/новые кубики рукой
    if (spec?.redo && open && t3.holding && !landed) {
      const my = ++turn;
      cur = spec;
      drawZone();
      t3.hold({ dice, keep: true }).done.then((got) => afterLand(my, rolls, got, t3));
      return;
    }
    const my = ++turn;
    landed = false;
    undo = cancel || null;
    footSet('cancel');
    cur = spec || null;
    drawZone();
    sum.replaceChildren();
    sum.classList.remove('is-shown');
    box.querySelector('.tray-hist')?.remove();
    hint.textContent = 'Смахни кубики пальцем или просто нажми';
    layer.hidden = false;
    if (!open) {
      open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    // лоток открывается уже готовым: размер холста берётся сразу (слой только что показан),
    // горсть лежит в руке на своём месте с первого кадра
    t3.fit();
    t3.hold({ dice, ready: true }).done.then((got) => afterLand(my, rolls, got, t3));
    leanStart();
  }

  /** Горсть брошена и легла: итог, кубики к строкам, зона — что было в броске. @param {number} my @param {any[]} rolls @param {any[]} got @param {any} t3 */
  function afterLand(my, rolls, got, t3) {
    if (my !== turn || !got.length) return;
    landed = true;
    undo = null;
    footSet('close');
    leanEnd();
    if (opts.boost) drawBoostDone(zone, model);
    const spots = drawSum(rolls, got, t3);
    hint.textContent = '';
    t3.place(spots);
  }

  /**
   * Строки итога на дне лотка и место каждого кубика слева от своей строки (css px холста).
   * Строка: слева её кубики (много — в несколько рядов), справа название и число крупно, под ними
   * что легло. Всё одной колонкой у верха лотка, по середине.
   * @param {any[]} rolls @param {any[]} got кубики лотка в порядке бросков @param {any} t3
   * @returns {{die: any, sx: number, sy: number}[]}
   */
  function drawSum(rolls, got, t3) {
    sum.replaceChildren();
    // какие кубики лотка у какой строки (к100 — два кубика: десятки и единицы)
    let k = 0;
    const groups = rolls.map((e) => {
      const n = e.dice.reduce((/** @type {number} */ a, /** @type {any} */ d) => a + (d.d === 100 ? 2 : 1), 0);
      const g = got.slice(k, k + n);
      k += n;
      return g;
    });
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    const rows = rolls.map((e, i) => {
      const row = document.createElement('div');
      row.className = 'tray-sum-r';
      const top = document.createElement('div');
      top.className = 'tray-sum-t';
      const name = KIND[e.kind] || '';
      if (name && rolls.length > 1) top.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
      top.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
      row.append(top, Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
      sum.append(row);
      // место под кубики: шаг чуть больше кубика, чтобы лёгшие не касались
      // (по силуэту сверху: кубик к6 у́же своего радиуса, к20 почти круглый)
      const rs = Math.max(8, ...groups[i].map((/** @type {any} */ d) => t3.restR(d) * (d.shape.rCol || 1)));
      return { row, g: groups[i], step: rs * 2.05 + 6, per: 1, lines: 1 };
    });
    sum.classList.add('is-shown');
    // ширина колонки кубиков — по самой широкой строке, но не больше половины лотка
    const pad = 22;
    const maxDice = W * 0.5;
    for (const r of rows) {
      // ряды поровну: 4 кубика — 2 и 2, а не 3 и 1
      const most = Math.max(1, Math.floor(maxDice / r.step));
      r.lines = Math.ceil(r.g.length / most) || 1;
      r.per = Math.max(1, Math.ceil(r.g.length / r.lines));
    }
    const diceW = Math.max(...rows.map((r) => r.per * r.step));
    const textW = Math.max(...rows.map((r) => r.row.offsetWidth));
    const gap = 12;
    const inn = t3.inner();
    const left = Math.max(pad, inn.x0 + 6, (W - diceW - gap - textW) / 2);
    /** @type {{die: any, sx: number, sy: number}[]} */
    const spots = [];
    // столбец итогов серединой на 36% высоты лотка: ниже верха, но не в центре (Алексей 2026-12-13:
    // «слишком высоко… пониже, но не прям в центре»); верхний кубик не залезает на борт, нижний не уходит к подсказке
    const tall = rows.reduce((a, r) => a + Math.max(r.lines * r.step, r.row.offsetHeight) + 6, -6);
    const top = Math.max(34, inn.y0 + 10);
    let y = Math.max(top, Math.min(H * 0.36 - tall / 2, H - 110 - tall));
    for (const r of rows) {
      const h = Math.max(r.lines * r.step, r.row.offsetHeight);
      r.row.style.left = `${left + diceW + gap}px`;
      // длинная строка («к6: 6 + 2 + 5 + …») переносится только целыми слагаемыми и не уходит за борт
      r.row.style.maxWidth = `${Math.max(120, inn.x1 - 8 - (left + diceW + gap))}px`;
      r.row.style.top = `${y + (h - r.row.offsetHeight) / 2}px`;
      // кубики строки: прижаты к тексту справа, ряды сверху вниз
      const x0 = left + diceW - r.per * r.step;
      const y0 = y + (h - r.lines * r.step) / 2;
      r.g.forEach((/** @type {any} */ d, /** @type {number} */ n) => {
        const sy = y0 + Math.floor(n / r.per) * r.step + r.step / 2;
        // место не уместилось в лоток (бросков очень много): кубик остаётся, где лёг
        if (sy + r.step / 2 < H - 90) spots.push({ die: d, sx: x0 + (n % r.per) * r.step + r.step / 2, sy });
      });
      y += h + 6;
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
      stage.append(h);
    }
    return spots;
  }

  const api = { show, close, get isOpen() { return open; } };
  // для проверок и записи видео: показать бросок без листа
  /** @type {any} */ (globalThis).APP_TRAY_WIN = api;
  return api;
}

/** «12 и 7 (7 не в счёт) + 3» @param {any} e */
function diceLine(e) {
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  const sides = [...new Set(e.dice.map((/** @type {any} */ d) => d.d))].map((d) => 'к' + d).join(', ');
  const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
  // неразрывные пробелы: строка может перенестись только перед « + число», не между знаком и числом
  const nb = (/** @type {string} */ t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
  return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
}
