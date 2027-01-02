// Глаза внутри страницы: что видно, куда попал палец, дошло ли нажатие, какие были ошибки.
// Текст этой функции уходит в страницу телефона целиком, поэтому записи старые (Chrome 74), снаружи ничего не берёт.

export function probe() {
  /** @type {any} */
  const w = window;
  if (w.__phone) return true;
  /** @type {any[]} */ const log = [];
  /** @type {string[]} */ const errors = [];
  const t0 = performance.now();

  /** @param {any} el */
  const say = (el) => {
    if (!el || !el.tagName) return String(el && el.nodeName);
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter((/** @type {string} */ c) => !/^is-/.test(c)).slice(0, 2).join('.') : '';
    const text = label(el);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '') + (text ? ' «' + text + '»' : '');
  };
  /** @param {any} el */
  const label = (el) => {
    const own = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('placeholder'))) || '';
    const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    return (text || own || '').slice(0, 60);
  };
  const CLICKY = 'button,a[href],input,select,textarea,label,summary,[role=button],[role=tab],[role=switch],[role=menuitem],[onclick],[tabindex]:not([tabindex="-1"])';
  /** @param {any} el */
  const clicky = (el) => (el && el.closest ? el.closest(CLICKY) : null);

  /** @param {any} e */
  const note = (e) => {
    const p = e.touches && e.touches[0] ? e.touches[0] : e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : e;
    log.push({ t: Math.round(performance.now() - t0), type: e.type, x: Math.round(p.clientX * 10) / 10, y: Math.round(p.clientY * 10) / 10, el: e.target, on: say(clicky(e.target) || e.target) });
    if (log.length > 200) log.shift();
  };
  ['touchstart', 'touchend', 'touchcancel', 'click', 'contextmenu'].forEach((n) => window.addEventListener(n, note, { capture: true, passive: true }));
  window.addEventListener('error', (e) => { errors.push('ошибка: ' + (e.message || 'не загрузился ' + say(e.target))); }, true);
  window.addEventListener('unhandledrejection', (e) => { errors.push('ошибка: ' + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)); });
  const was = console.error;
  console.error = function () {
    errors.push('console.error: ' + Array.prototype.map.call(arguments, String).join(' ').slice(0, 300));
    return was.apply(console, /** @type {any} */ (arguments));
  };

  let changes = 0;
  new MutationObserver((l) => { changes += l.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });

  /** @param {any} el */
  const seen = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const x1 = Math.max(0, r.left), y1 = Math.max(0, r.top), x2 = Math.min(innerWidth, r.right), y2 = Math.min(innerHeight, r.bottom);
    if (x2 - x1 < 2 || y2 - y1 < 2) return null;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05) return null;
    return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, w: r.width, h: r.height, r: r };
  };
  /** Что лежит сверху в точке: сам элемент или его закрыли. @param {any} el @param {number} x @param {number} y */
  const cover = (el, x, y) => {
    const top = document.elementFromPoint(x, y);
    if (!top || top === el || el.contains(top) || top.contains(el)) return null;
    return top;
  };
  /** Точка, по которой палец попадёт именно в этот элемент. @param {any} el @param {any} s */
  const free = (el, s) => {
    const pts = [[0.5, 0.5], [0.5, 0.25], [0.5, 0.75], [0.25, 0.5], [0.75, 0.5], [0.15, 0.2], [0.85, 0.2], [0.15, 0.8], [0.85, 0.8]];
    for (let i = 0; i < pts.length; i++) {
      const x = s.r.left + s.r.width * pts[i][0], y = s.r.top + s.r.height * pts[i][1];
      if (x < 1 || y < 1 || x > innerWidth - 1 || y > innerHeight - 1) continue;
      if (!cover(el, x, y)) return { x: x, y: y };
    }
    return null;
  };

  /** Сколько места на самом деле ловит палец (вместе с невидимыми полями вокруг кнопки). @param {any} el @param {{x: number, y: number}} p */
  const hit = (el, p) => {
    const run = (/** @type {number} */ dx, /** @type {number} */ dy) => {
      let n = 0;
      while (n < 60) {
        const t = document.elementFromPoint(p.x + dx * (n + 1), p.y + dy * (n + 1));
        if (!t || !(t === el || el.contains(t))) break;
        n++;
      }
      return n;
    };
    return { w: run(-1, 0) + run(1, 0) + 1, h: run(0, -1) + run(0, 1) + 1 };
  };

  const norm = (/** @type {string} */ s) => s.replace(/\s+/g, ' ').replace(/[«»"„“]/g, '').replace(/ё/g, 'е').trim().toLowerCase();

  w.__phone = {
    /** Нажимаемое на экране: подпись, место, размер. */
    look: () => {
      const out = [];
      const all = document.querySelectorAll(CLICKY);
      for (let i = 0; i < all.length; i++) {
        const el = /** @type {any} */ (all[i]);
        const s = seen(el);
        if (!s) continue;
        const p = free(el, s);
        if (!p) continue;
        out.push({ text: label(el) || say(el), x: Math.round(p.x), y: Math.round(p.y), w: Math.round(s.w), h: Math.round(s.h), off: !!el.disabled || el.getAttribute('aria-disabled') === 'true' });
      }
      return out;
    },
    /** Весь видимый текст экрана, сверху вниз. */
    read: () => {
      const lines = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const n = walk.currentNode, text = (n.nodeValue || '').replace(/\s+/g, ' ').trim(), el = n.parentElement;
        if (!text || !el || /^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName)) continue;
        const s = seen(el);
        if (s && !cover(el, s.x, s.y)) lines.push({ y: Math.round(s.r.top), x: Math.round(s.r.left), text: text });
      }
      lines.sort((a, b) => a.y - b.y || a.x - b.x);
      return lines.map((l) => l.text);
    },
    /** Где элемент: по подписи или по селектору (начинается с #, . или [). @param {string} what @param {number} nth */
    find: (what, nth) => {
      let list = [], text = false;
      if (/^[#.[]|^css=/.test(what)) list = Array.prototype.slice.call(document.querySelectorAll(what.replace(/^css=/, '')));
      else {
        const want = norm(what);
        const all = Array.prototype.slice.call(document.querySelectorAll(CLICKY));
        const by = (/** @type {(t: string) => boolean} */ ok) => all.filter((/** @type {any} */ el) => ok(norm(label(el))) || ok(norm((el.getAttribute('aria-label') || ''))));
        list = by((t) => t === want);
        if (!list.some(seen)) list = by((t) => t.indexOf(want) === 0);
        if (!list.some(seen)) list = by((t) => t.indexOf(want) >= 0);
        if (!list.some(seen)) {
          // не кнопка: просто текст на экране
          text = true;
          list = Array.prototype.slice.call(document.querySelectorAll('body *')).filter((/** @type {any} */ el) => !el.children.length && norm(el.textContent || '').indexOf(want) >= 0);
        }
      }
      let scrolled = false;
      let vis = list.filter((/** @type {any} */ el) => { const s = seen(el); return s && free(el, s); });
      if (!vis.length && list.length) {
        const el = list[0];
        if (el.scrollIntoView) { el.scrollIntoView({ block: 'center' }); scrolled = true; }
        vis = list.filter((/** @type {any} */ e) => { const s = seen(e); return s && free(e, s); });
      }
      if (!vis.length) {
        const hid = list.filter(seen)[0];
        if (hid) { const s = seen(hid); return { ok: false, why: 'элемент закрыт сверху: ' + say(s && cover(hid, s.x, s.y)) }; }
        return { ok: false, why: list.length ? 'элемент есть, но его не видно' : 'на экране такого нет' };
      }
      const el = vis[Math.min(nth || 0, vis.length - 1)], s = seen(el), p = s && free(el, s);
      return { ok: true, x: p && p.x, y: p && p.y, on: say(el), count: vis.length, scrolled: scrolled, text: text };
    },
    /** Где на экране должны быть видны подписи кнопок: по этим местам снимок сверяют со страницей. */
    inks: () => {
      const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
      while (walk.nextNode() && out.length < 80) {
        const n = walk.currentNode, el = /** @type {any} */ (n.parentElement), text = (n.nodeValue || '').replace(/\s+/g, ' ').trim();
        if (text.length < 2 || !clicky(el) || !seen(el)) continue;
        let see = 1;
        for (let p = el; p; p = p.parentElement) see *= +getComputedStyle(p).opacity;
        if (see < 0.35) continue;
        range.selectNodeContents(n);
        const r = range.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        // подпись целиком на экране и ничем не закрыта ни в середине, ни по краям
        if (r.width < 12 || r.height < 8 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) continue;
        if ([[x, y], [r.left + 3, y], [r.right - 3, y]].some((p) => cover(el, p[0], p[1]))) continue;
        out.push({ text: text.slice(0, 40), x: r.left, y: r.top, w: r.width, h: r.height });
      }
      return out;
    },
    /** Отметка у левого края: пока её цвета нет на настоящем снимке, экран показывает прошлое. Без цвета: убрать. @param {string} [color] */
    flag: (color) => {
      let f = /** @type {any} */ (document.getElementById('phone-flag'));
      if (!color) { if (f) f.remove(); return null; }
      if (!f) { f = document.createElement('i'); f.id = 'phone-flag'; document.documentElement.appendChild(f); }
      f.style.cssText = 'position:fixed;left:0;top:50%;width:5px;height:12px;z-index:2147483647;pointer-events:none;background:' + color;
      const r = f.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    mark: () => {
      const v = /** @type {any} */ (window).visualViewport;
      return { n: log.length ? log[log.length - 1].t : -1, changes: changes, errors: errors.length, zoom: v ? v.scale : 1, zx: v ? v.offsetLeft : 0, zy: v ? v.offsetTop : 0 };
    },
    /** Что случилось после отметки: касание, нажатие, перемены на экране. @param {any} m */
    since: (m) => {
      const list = log.filter((e) => e.t > m.n);
      const start = list.filter((e) => e.type === 'touchstart')[0], click = list.filter((e) => e.type === 'click')[0];
      const menu = list.some((e) => e.type === 'contextmenu'), cancel = list.some((e) => e.type === 'touchcancel');
      return {
        touch: start ? { x: start.x, y: start.y, on: start.on, clicky: !!clicky(start.el) } : null,
        click: click ? { on: click.on, ms: start ? click.t - start.t : 0 } : null,
        cancel: cancel, menu: menu, changes: changes - m.changes, errors: errors.slice(m.errors),
      };
    },
    /** Экран успокоился? Сколько перемен было и что ещё движется. */
    busy: () => {
      const d = /** @type {any} */ (document);
      const run = d.getAnimations ? d.getAnimations().filter((/** @type {any} */ a) => a.playState === 'running' && a.effect && isFinite(a.effect.getComputedTiming().endTime)).length : 0;
      return { changes: changes, run: run };
    },
    /** Сколько кадров осталось дорисовать; с числом: начать отсчёт. @param {number} [n] */
    frames: (n) => {
      const d = /** @type {any} */ (document);
      if (n) { d.__left = n; const f = () => { if (--d.__left > 0) requestAnimationFrame(f); }; requestAnimationFrame(f); }
      return d.__left;
    },
    errors: () => errors.slice(),
    /** Экран телефона глазами страницы: размеры, чёткость, вырезы, запущено ли со значка. */
    env: () => {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(d);
      const s = getComputedStyle(d);
      const inset = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map((v) => Math.round(parseFloat(v) || 0));
      d.remove();
      const c = document.createElement('canvas'), gl = /** @type {any} */ (c.getContext('webgl2') || c.getContext('webgl'));
      const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
      return {
        w: innerWidth, h: innerHeight, dpr: devicePixelRatio, inset: inset,
        home: matchMedia('(display-mode: standalone)').matches || /** @type {any} */ (navigator).standalone === true,
        gl: gl ? (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'есть') : 'нет',
        sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller), ready: document.documentElement.dataset.ready || '', url: location.href, ua: navigator.userAgent,
      };
    },
    /** Беглый осмотр экрана: что вылезло за край, что под вырезом, что закрыто, что мелко для пальца. */
    audit: () => {
      const e = w.__phone.env(), out = [];
      const de = document.documentElement, W = de.clientWidth, v = /** @type {any} */ (window).visualViewport;
      if (de.scrollWidth > W + 1) out.push('страница шире экрана: ' + de.scrollWidth + ' вместо ' + W);
      if (v && Math.abs(v.scale - 1) > 0.02) out.push('страница увеличена в ' + v.scale.toFixed(2) + ' раза (айфон так делает у полей с буквами мельче 16)');
      const all = document.querySelectorAll(CLICKY);
      for (let i = 0; i < all.length; i++) {
        const el = /** @type {any} */ (all[i]), s = seen(el);
        if (!s || el.disabled) continue;
        const p = free(el, s);
        if (!p) continue;
        const name = say(clicky(el) || el), r = s.r;
        if (r.right > W + 2 || r.left < -2) out.push('вылезает за край сбоку: ' + name);
        if (e.inset[0] && r.top < e.inset[0] - 2 && r.bottom > 0) out.push('заходит под вырез и часы: ' + name);
        if (e.inset[2] && r.bottom > innerHeight - e.inset[2] / 2 && r.top < innerHeight && s.h < innerHeight / 2) out.push('лежит на полоске «Домой»: ' + name);
        if (s.w < 44 || s.h < 44) {
          const h = hit(el, p);
          if (h.w < 43 || h.h < 43) out.push('мелко для пальца (' + h.w + '×' + h.h + '): ' + name);
        }
      }
      return out;
    },
  };
  return true;
}

/**
 * Дождаться видеокарты в конце каждого кадра. Эмулятор андроида показывает холст, не дождавшись, пока он дорисуется:
 * в меню вместо горы были чёрные куски. Что рисуется, не меняется, меняется только, когда это видно.
 * Ставится в страницу до её кода, записи старые (Chrome 83).
 */
export function finishFrames() {
  /** @type {any} */ const w = window;
  if (w.__finish) return;
  w.__finish = true;
  /** @type {any[]} */ const all = [];
  const px = new Uint8Array(4), get = HTMLCanvasElement.prototype.getContext, raf = w.requestAnimationFrame;
  HTMLCanvasElement.prototype.getContext = /** @type {any} */ (function (/** @type {string} */ kind) {
    // @ts-ignore холст тот, у которого спросили
    const g = get.apply(this, arguments);
    if (g && /webgl/.test(kind) && all.indexOf(g) < 0) all.push(g);
    return g;
  });
  w.requestAnimationFrame = (/** @type {any} */ f) => raf.call(w, (/** @type {number} */ t) => {
    try { f(t); } finally {
      for (let i = all.length - 1; i >= 0; i--) {
        const g = all[i];
        if (g.isContextLost()) { all.splice(i, 1); continue; }
        const two = typeof g.texStorage2D === 'function', at = two ? g.READ_FRAMEBUFFER : g.FRAMEBUFFER;
        const fb = g.getParameter(two ? g.READ_FRAMEBUFFER_BINDING : g.FRAMEBUFFER_BINDING), pack = two ? g.getParameter(g.PIXEL_PACK_BUFFER_BINDING) : null;
        if (fb) g.bindFramebuffer(at, null);
        if (pack) g.bindBuffer(g.PIXEL_PACK_BUFFER, null);
        g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
        if (pack) g.bindBuffer(g.PIXEL_PACK_BUFFER, pack);
        if (fb) g.bindFramebuffer(at, fb);
      }
    }
  });
}
