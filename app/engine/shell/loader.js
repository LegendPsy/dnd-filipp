// @ts-nocheck
// Экран загрузки: закрывает страницу и не даёт нажимать, пока приложение не загрузилось целиком.
//
//   <script src="…/engine/shell/loadmap.js"></script>   ← карта: какие файлы и сколько весят
//   <script src="…/engine/shell/loader.js"></script>    ← этот файл
//   <script src="…/engine/shell/start.js" data-main="…"></script>
//   …
//   <body><script>window.appLoading && appLoading.mount()</script> …
//
// Обычный (не модульный) скрипт, написан по-старому нарочно: его должен понять любой браузер.
// Без постоянных анимаций: полоса двигается только тогда, когда правда что-то пришло.
//
// Что считается «загрузилось»:
//  1. пришли все файлы кода страницы (полоса: килобайты из карты loadmap.js);
//     Самое первое открытие: сперва всё приложение целиком ложится на телефон (whole.js, шаг whole);
//  2. страница поставила <html data-ready="1"> (её код отработал);
//  3. закончились шаги, которые страница заявила сама, пока запускалась:
//       var step = window.appLoading && appLoading.step('Готовлю эффекты');
//       step.set(0.5); … step.done();
//     (так стенд ждёт, пока соберутся эффекты WebGL).
// Не загрузилось или сломалось → на экране написано, что сделать, и кнопка «Загрузить снова».
(function () {
  'use strict';
  var me = document.currentScript;
  var root = me ? new URL('../../', me.src).href : '';
  var t0 = Date.now();

  // список скачанных файлов браузер по умолчанию держит до 250, а запасная копия бывает больше
  try { if (performance.setResourceTimingBufferSize) performance.setResourceTimingBufferSize(3000); } catch (e) { /* нет */ }

  var box = null;      // сам экран
  var fill = null;     // заполненная часть полосы
  var line = null;     // строка под полосой
  var again = null;    // кнопка «Загрузить снова»
  var onAgain = null;  // шаг встал и сам знает, как продолжить
  var steps = [];      // шаги, заявленные страницей
  var finished = false;
  var failed = false;
  var shown = -1;      // показанная доля (0…1)
  var lastMove = Date.now();
  var slowTimer = 0;

  // ---------- 1. Сколько кода пришло ----------
  function files() {
    var main = document.querySelector('script[data-main]');
    var map = self.LOADMAP && main && self.LOADMAP[main.getAttribute('data-main')];
    if (!map) return null;
    return document.documentElement.getAttribute('data-code') === 'legacy' ? map.legacy : map['new'];
  }
  function codeProgress() {
    var list = files();
    if (!list) return null;
    var got = {};
    var entries = performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
    for (var i = 0; i < entries.length; i++) got[entries[i].name.split('?')[0].split('#')[0]] = 1;
    var all = 0, have = 0;
    for (var j = 0; j < list.length; j++) {
      all += list[j][1];
      if (got[root + list[j][0]]) have += list[j][1];
    }
    return { have: have, all: all };
  }

  // ---------- 2. Полоса и строка ----------
  function kb(n) { return Math.max(1, Math.round(n / 1024)); }
  function update() {
    if (!box || finished || failed) return;
    var ready = document.documentElement.getAttribute('data-ready');
    if (ready === 'error') return fail('Приложение не запустилось.');
    var code = codeProgress();
    var codeDone = ready === '1' || (code && code.all > 0 && code.have >= code.all);
    var codePart = codeDone ? 1 : code && code.all ? code.have / code.all : 0;
    var stepPart = 0;
    var open = null;
    var whole = null;
    for (var i = 0; i < steps.length; i++) {
      if (steps[i].whole) { whole = steps[i]; continue; }
      stepPart += steps[i].v;
      if (!open && steps[i].v < 1) open = steps[i];
    }
    var few = steps.length - (whole ? 1 : 0);
    stepPart = few ? stepPart / few : ready === '1' ? 1 : 0;
    // код это почти вся загрузка; остальное — запуск и шаги страницы
    var p = codePart * 0.85 + stepPart * 0.15;
    // всё приложение сразу: полоса про него, а запуск это последний кусочек
    if (whole) p = whole.v * 0.92 + p * 0.08;
    if (ready === '1' && !open) p = 1;
    if (p < shown) p = shown; // назад полоса не ходит
    if (p > shown) {
      shown = p;
      lastMove = Date.now();
      fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      box.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      hideSlow();
    }
    if (whole && whole.v < 1) {
      line.textContent = whole.v > 0 ? whole.label + ': ' + Math.floor(whole.v * 100) + '%' : whole.label + '…';
    } else if (whole && ready !== '1') {
      line.textContent = 'Запускаю…';
    } else if (!codeDone) {
      line.textContent = code && code.all
        ? 'Загружаю приложение: ' + kb(code.have) + ' из ' + kb(code.all) + ' КБ'
        : 'Загружаю приложение…';
    } else if (open) {
      line.textContent = open.label + '…';
    } else if (ready !== '1') {
      line.textContent = 'Запускаю…';
    }
    if (ready === '1' && !open) finish();
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(slowTimer);
    document.documentElement.setAttribute('data-loaded', '1');
    unblock();
    // экран тает один раз и исчезает (если загрузка была мгновенной — исчезает сразу)
    var el = box;
    if (Date.now() - t0 < 300) { el.parentNode && el.parentNode.removeChild(el); return; }
    el.style.transition = 'opacity .22s ease-out';
    el.style.opacity = '0';
    el.style.pointerEvents = 'none';
    setTimeout(function () { el.parentNode && el.parentNode.removeChild(el); }, 260);
  }

  // ---------- 3. Что-то пошло не так: что сделать ----------
  function fail(why) {
    if (finished || !box) return;
    failed = true;
    clearTimeout(slowTimer);
    box.setAttribute('data-state', 'error');
    line.textContent = why + ' Проверьте интернет и нажмите «Загрузить снова».';
    again.hidden = false;
  }
  function slow() {
    clearTimeout(slowTimer);
    if (finished || failed || !box) return;
    if (Date.now() - lastMove < 14000) { slowTimer = setTimeout(slow, 2000); return; }
    box.setAttribute('data-state', 'slow');
    again.hidden = false;
    var hint = box.querySelector('.boot-hint');
    hint.textContent = 'Связь медленная. Можно подождать или нажать «Загрузить снова».';
    hint.hidden = false;
    slowTimer = setTimeout(slow, 2000);
  }
  function hideSlow() {
    if (!box || box.getAttribute('data-state') !== 'slow') return;
    box.removeAttribute('data-state');
    again.hidden = true;
    box.querySelector('.boot-hint').hidden = true;
  }

  // Файл кода не скачался. start.js один раз сам перезагружает страницу; если и это
  // не помогло, человек видит, что сделать.
  addEventListener('error', function (e) {
    if (finished) return;
    var t = e.target;
    if (t && t !== window && t.tagName === 'SCRIPT') {
      setTimeout(function () { fail('Часть приложения не загрузилась.'); }, 1200);
    } else if (box) {
      fail('При запуске что-то сломалось.');
    }
  }, true);
  addEventListener('unhandledrejection', function () { if (!finished) fail('При запуске что-то сломалось.'); });

  // ---------- 4. Пока грузится, нажатия не проходят ----------
  var BLOCK = ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'keydown', 'keyup', 'wheel'];
  function stop(e) {
    if (finished) return;
    if (again && (e.target === again || again.contains(e.target))) return;
    e.stopPropagation();
    if (e.cancelable && (e.type === 'click' || e.type === 'contextmenu' || e.type === 'touchmove' || e.type === 'wheel')) e.preventDefault();
  }
  for (var b = 0; b < BLOCK.length; b++) addEventListener(BLOCK[b], stop, { capture: true, passive: false });
  function unblock() {
    for (var b = 0; b < BLOCK.length; b++) removeEventListener(BLOCK[b], stop, { capture: true, passive: false });
  }

  // ---------- 5. Сам экран ----------
  var CSS =
    '.boot{position:fixed;inset:0;top:0;left:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
    'background:#15131b;color:#efe7d8;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;' +
    'font:15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif}' +
    '.boot-box{width:78vw;max-width:300px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}' +
    '.boot-mark{width:46px;height:46px;fill:none;stroke:#f3d9a4;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round;opacity:.9}' +
    '.boot-title{font:600 19px/1.2 Georgia,"Times New Roman","Noto Serif",serif;color:#efe7d8}' +
    '.boot-track{width:100%;height:4px;border-radius:2px;background:rgba(239,231,216,.14);overflow:hidden}' +
    '.boot-fill{width:100%;height:100%;border-radius:2px;background:#f3d9a4;transform:scaleX(0);transform-origin:0 50%;transition:transform .25s ease-out}' +
    '.boot-line{min-height:2.7em;font-size:13px;color:#a79fb3}' +
    '.boot-hint{font-size:13px;color:#efe7d8}' +
    '.boot[data-state=error] .boot-line{color:#efe7d8}' +
    '.boot[data-state=error] .boot-fill{background:#e7a29a}' +
    '.boot-again{font:600 15px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#15131b;background:#f3d9a4;border:0;border-radius:12px;padding:13px 20px;min-height:44px;cursor:pointer}' +
    '.boot [hidden]{display:none}' +
    '@media (prefers-reduced-motion:reduce){.boot-fill{transition:none}}';

  var MARK = '<svg class="boot-mark" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 88.1 28V72L50 94 11.9 72V28Z"/>' +
    '<path d="M50 24 72 62H28Z"/><path d="M50 6 50 24M11.9 28 50 24 88.1 28M88.1 28 72 62 88.1 72M72 62 50 94 28 62M11.9 28 28 62 11.9 72"/></svg>';

  var style = document.createElement('style');
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  /** Поставить экран: вызывается первой строкой <body>, чтобы он был виден с первого кадра. */
  function mount() {
    if (box || finished || !document.body) return;
    box = document.createElement('div');
    box.className = 'boot';
    box.id = 'boot';
    box.setAttribute('role', 'progressbar');
    box.setAttribute('aria-label', 'Загрузка приложения');
    box.setAttribute('aria-valuemin', '0');
    box.setAttribute('aria-valuemax', '100');
    box.setAttribute('aria-valuenow', '0');
    box.innerHTML = '<div class="boot-box">' + MARK +
      '<div class="boot-title">' + (document.title || 'Лист героя') + '</div>' +
      '<div class="boot-track"><div class="boot-fill"></div></div>' +
      '<div class="boot-line">Загружаю приложение…</div>' +
      '<div class="boot-hint" hidden></div>' +
      '<button type="button" class="boot-again" hidden>Загрузить снова</button></div>';
    document.body.insertBefore(box, document.body.firstChild);
    fill = box.querySelector('.boot-fill');
    line = box.querySelector('.boot-line');
    again = box.querySelector('.boot-again');
    again.addEventListener('click', function () { if (onAgain) onAgain(); else location.reload(); });

    var old = document.documentElement.getAttribute('data-old');
    if (old) {
      // браузер слишком старый (решил start.js): приложение не запустится, ждать нечего
      failed = true;
      box.setAttribute('data-state', 'error');
      box.querySelector('.boot-track').hidden = true;
      line.style.fontSize = '16px';
      line.textContent = old;
      return;
    }
    // полоса двигается, когда приходит очередной файл
    if (typeof PerformanceObserver !== 'undefined') {
      try { new PerformanceObserver(update).observe({ entryTypes: ['resource'] }); } catch (e) { /* нет */ }
    }
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ready', 'data-code'] });
    }
    addEventListener('load', update);
    slowTimer = setTimeout(slow, 2000);
    update();
  }

  /**
   * Шаг запуска, которого экран загрузки должен дождаться (например, сборка эффектов WebGL).
   * Заявлять, пока страница запускается (до data-ready="1").
   * @param {string} label что показать под полосой, например «Готовлю эффекты»
   * @param {{whole?: boolean}} [o] whole — это загрузка всего приложения: полоса идёт по ней
   */
  function step(label, o) {
    var s = { label: label, v: 0, whole: !!(o && o.whole) };
    steps.push(s);
    var api = {
      set: function (v) {
        v = Math.max(0, Math.min(1, +v || 0));
        if (v > s.v) { s.v = v; update(); }
      },
      done: function () { api.set(1); },
      /** Встали: сказать почему и дать кнопку. go — что сделать по нажатию. */
      halt: function (why, name, go) {
        if (finished || !box) { go(); return; }
        failed = true; onAgain = go;
        box.setAttribute('data-state', 'error');
        line.textContent = why; again.textContent = name; again.hidden = false;
        box.querySelector('.boot-hint').hidden = true;
      },
      resume: function () {
        if (!onAgain) return;
        failed = false; onAgain = null; lastMove = Date.now();
        box.removeAttribute('data-state'); again.textContent = 'Загрузить снова'; again.hidden = true;
        slowTimer = setTimeout(slow, 2000); update();
      },
    };
    update();
    return api;
  }

  self.appLoading = {
    mount: mount,
    step: step,
    /** Загрузилось ли всё (экран убран). */
    get done() { return finished; },
  };
})();
