// @ts-nocheck
// Запуск страницы приложения на любом телефоне, даже старом.
//
//   <script src="…/engine/shell/start.js" data-main="stand/stand.js"></script>
//
// Обычный (не модульный) скрипт и написан по-старому нарочно: его должен понять любой браузер.
// 1. Дописывает в браузер то, чего в старых версиях ещё нет (Array.at, structuredClone…).
// 2. Если браузер не понимает новые записи языка (`a?.b`, `a ?? b`, `a ??= b`), грузит
//    запасную копию кода из app/legacy/ (её собирает `npm run stamp`, руками не менять).
//    ?legacy=1 в адресе включает запасную копию нарочно (так её проверяют автотесты).
// 3. Если файл кода не скачался (плохая сеть), один раз сам перезагружает страницу.
(function () {
  'use strict';
  var me = document.currentScript;
  var main = me && me.getAttribute('data-main');

  // Chrome на андроиде сам кладёт поверх вкладок полосу «Добавить на главный экран» (ТЛ-3). Слушаем раньше всего остального:
  // событие приходит, когда приложение ещё скачивается. Поставить значок можно, как и прежде, из меню Chrome.
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); });

  // ---------- 1. Недостающие функции ----------
  function put(obj, name, fn) {
    if (obj && !(name in obj)) Object.defineProperty(obj, name, { value: fn, writable: true, configurable: true });
  }
  function at(i) {
    var n = this.length;
    i = Math.trunc(i) || 0;
    if (i < 0) i += n;
    return i < 0 || i >= n ? undefined : this[i];
  }
  var AP = Array.prototype;
  put(AP, 'at', at);
  put(String.prototype, 'at', function (i) { var s = String(this); var c = at.call(s, i); return c; });
  if (typeof Int8Array !== 'undefined') put(Object.getPrototypeOf(Int8Array.prototype), 'at', at);
  put(AP, 'flat', function (depth) {
    depth = depth === undefined ? 1 : Math.trunc(depth) || 0;
    var out = [];
    (function go(a, d) {
      for (var i = 0; i < a.length; i++) {
        if (!(i in a)) continue;
        if (Array.isArray(a[i]) && d > 0) go(a[i], d - 1);
        else out.push(a[i]);
      }
    })(this, depth);
    return out;
  });
  put(AP, 'flatMap', function (fn, self) { return AP.map.call(this, fn, self).flat(1); });
  put(AP, 'findLast', function (fn, self) {
    for (var i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return this[i];
    return undefined;
  });
  put(AP, 'findLastIndex', function (fn, self) {
    for (var i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return i;
    return -1;
  });
  put(AP, 'toSorted', function (fn) { return AP.slice.call(this).sort(fn); });
  put(AP, 'toReversed', function () { return AP.slice.call(this).reverse(); });
  put(AP, 'toSpliced', function () { var a = AP.slice.call(this); AP.splice.apply(a, arguments); return a; });
  put(AP, 'with', function (i, v) {
    var a = AP.slice.call(this);
    var k = i < 0 ? a.length + Math.trunc(i) : Math.trunc(i);
    if (k < 0 || k >= a.length) throw new RangeError('Invalid index');
    a[k] = v;
    return a;
  });
  put(String.prototype, 'replaceAll', function (find, to) {
    if (find instanceof RegExp) {
      if (!find.global) throw new TypeError('replaceAll needs a global RegExp');
      return String(this).replace(find, to);
    }
    return String(this).split(String(find)).join(typeof to === 'function' ? to(String(find)) : String(to));
  });
  put(String.prototype, 'matchAll', function (re) {
    var r = new RegExp(re, re.flags.indexOf('g') < 0 ? re.flags + 'g' : re.flags);
    var s = String(this), out = [], m;
    while ((m = r.exec(s))) { out.push(m); if (m[0] === '') r.lastIndex++; }
    return out[Symbol.iterator]();
  });
  put(String.prototype, 'trimStart', String.prototype.trimLeft);
  put(String.prototype, 'trimEnd', String.prototype.trimRight);
  put(Object, 'fromEntries', function (list) {
    var o = {};
    Array.from(list, function (kv) { o[kv[0]] = kv[1]; });
    return o;
  });
  put(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  put(Promise, 'allSettled', function (list) {
    return Promise.all(Array.from(list, function (p) {
      return Promise.resolve(p).then(
        function (value) { return { status: 'fulfilled', value: value }; },
        function (reason) { return { status: 'rejected', reason: reason }; });
    }));
  });
  put(Promise, 'any', function (list) {
    var all = Array.from(list);
    return new Promise(function (ok, fail) {
      var left = all.length, errs = [];
      if (!left) fail(new Error('All promises were rejected'));
      all.forEach(function (p, i) {
        Promise.resolve(p).then(ok, function (e) { errs[i] = e; if (--left === 0) { var x = new Error('All promises were rejected'); x.errors = errs; fail(x); } });
      });
    });
  });
  var G = typeof window !== 'undefined' ? window : self;
  put(G, 'globalThis', G);
  put(G, 'queueMicrotask', function (fn) { Promise.resolve().then(fn); });
  // Глубокая копия обычных данных (листы, правила): объекты, массивы, Map, Set, даты.
  put(G, 'structuredClone', function (value) {
    var seen = new Map();
    return (function copy(v) {
      if (v === null || typeof v !== 'object') return v;
      if (seen.has(v)) return seen.get(v);
      var out;
      if (Array.isArray(v)) { out = []; seen.set(v, out); for (var i = 0; i < v.length; i++) out[i] = copy(v[i]); return out; }
      if (v instanceof Date) return new Date(v.getTime());
      if (v instanceof RegExp) return new RegExp(v.source, v.flags);
      if (v instanceof Map) { out = new Map(); seen.set(v, out); v.forEach(function (x, k) { out.set(copy(k), copy(x)); }); return out; }
      if (v instanceof Set) { out = new Set(); seen.set(v, out); v.forEach(function (x) { out.add(copy(x)); }); return out; }
      if (ArrayBuffer.isView(v)) return v.slice();
      out = {};
      seen.set(v, out);
      Object.keys(v).forEach(function (k) { out[k] = copy(v[k]); });
      return out;
    })(value);
  });
  if (typeof Element !== 'undefined') {
    put(Element.prototype, 'replaceChildren', function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      this.append.apply(this, arguments);
    });
  }

  // ---------- 2. Новый код или запасная копия ----------
  if (!main) return;
  var modern = !/[?&]legacy=1(&|$)/.test(location.search);
  if (modern) {
    try {
      // Всё новое, что понимает основной код. Не понял хоть что-то → запасная копия.
      new Function('var o = {}; o.a ??= o.b?.c ?? 1; o.d ||= 2; o.e &&= 3; var n = 1_000;' +
        'class C { x = 1; #y = 2; static z = 3; static { C.w = 4; } has(o) { return #y in o; } }' +
        'try { n++; } catch { n--; } return [o, n, C];');
    } catch (e) {
      modern = false;
    }
  }
  var root = new URL('../../', me.src).href; // папка app/
  document.documentElement.setAttribute('data-code', modern ? 'new' : 'legacy');

  // Вид листа стоит на `inset` (Chrome 87, iOS 14.5) и `:is()` (Chrome 88, iOS 14). Без них запасная копия кода запустится, но экран
  // пуст или рассыпан, и играть нельзя (ТЛ-2): честнее сразу сказать, что делать.
  var drawn = true;
  try {
    document.createDocumentFragment().querySelector(':is(a)');
    drawn = CSS.supports('inset', '0');
  } catch (e) {
    drawn = false;
  }
  if (!drawn || !('noModule' in document.createElement('script'))) {
    // Совсем старый браузер (до 2017 года) модулей не умеет вообще.
    var old = 'Этот браузер слишком старый для приложения. ' + (/iPhone|iPad|iPod/.test(navigator.userAgent)
      ? 'Обновите iPhone или iPad: «Настройки», «Основные», «Обновление ПО». Потом откройте ссылку снова.'
      : 'Обновите Chrome (или «Android System WebView») в Play Маркете и откройте ссылку снова.');
    document.documentElement.setAttribute('data-old', old); // слова покажет экран загрузки (loader.js), а где его нет, сама страница
    var say = function () {
      var row = document.getElementById('status');
      if (row) row.textContent = old;
      else if (!document.getElementById('boot')) (document.getElementById('app') || document.body).textContent = old;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', say);
    else say();
    return;
  }

  var s = document.createElement('script');
  s.type = 'module';
  s.src = root + (modern ? '' : 'legacy/') + main;
  // ---------- 3. Файл не скачался → один раз перезагрузить ----------
  s.addEventListener('error', function () {
    var key = 'start-reload:' + location.pathname;
    var last = 0;
    try { last = +sessionStorage.getItem(key) || 0; } catch (e) { /* нет памяти сессии */ }
    if (Date.now() - last > 30000) {
      try { sessionStorage.setItem(key, String(Date.now())); } catch (e) { /* без памяти не перезагружаем по кругу */ return; }
      location.reload();
    }
  });
  document.head.appendChild(s);
})();
