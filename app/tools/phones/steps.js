// Команды телефону: одна строка = одно действие тестировщика. Список команд: README.md рядом.
import { readdirSync, readFileSync } from 'node:fs';
import { probe } from './probe.js';
import { wait } from './sys.js';

/** Слова строки, «в кавычках» целиком. @param {string} line */
export function words(line) {
  return [...line.matchAll(/"([^"]*)"|«([^»]*)»|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}
/** Подпись без кавычек целиком, последним словом может быть номер: tap Меня ранили 2. @param {string[]} a */
export function named(a) {
  const last = a[a.length - 1], nth = a.length > 1 && /^\d$/.test(last);
  return { text: (nth ? a.slice(0, -1) : a).join(' '), nth: nth ? Number(last) - 1 : 0 };
}
/** «120,300» → [120, 300]. @param {string} s @returns {[number, number]|null} */
export function point(s) {
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(s ?? '');
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/**
 * @param {any} phone
 * @param {{base: string, dir: string, log: (s: string) => void, net: (on: boolean) => Promise<void>}} o
 */
export function makeSteps(phone, o) {
  let off = { x: 0, y: 0 };
  let n = 0, url = o.base;
  /** @type {string[]} */ let files = [];

  const inPage = async (/** @type {string} */ name, /** @type {any[]} */ ...args) => {
    await phone.js(probe.toString());
    return phone.js(`function(name, args) { return window.__phone[name].apply(null, args); }`, name, args);
  };
  const ready = async (ms = 60000) => {
    const end = Date.now() + ms;
    for (;;) {
      const s = await phone.js('function() { var d = document.documentElement.dataset; return (d.ready || "") + "|" + (document.getElementById("boot") ? "грузится" : ""); }').catch(() => '');
      if (s && s !== '|' && !s.endsWith('грузится')) { await inPage('mark'); return s; }
      if (Date.now() > end) return 'не открылось за ' + ms / 1000 + ' с';
      await wait(400);
    }
  };
  /** Где на экране телефона начинается страница: ставим палец в середину и смотрим, куда он попал. Само приложение этого касания не видит. */
  const calibrate = async () => {
    const s = await phone.size();
    // айфон решает, слать ли касание странице, по прошлому кадру, поэтому гасим и само нажатие, а не только палец
    await phone.js(`function() {
      var all = ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'];
      var eat = function(e) {
        var t = e.touches ? e.touches[0] : e;
        if (!window.__landed.at && t) window.__landed.at = { x: t.clientX, y: t.clientY };
        if (e.cancelable) e.preventDefault();
        e.stopImmediatePropagation();
      };
      all.forEach(function(k) { window.addEventListener(k, eat, { capture: true, passive: false }); });
      window.__landed = { at: null, off: function() { all.forEach(function(k) { window.removeEventListener(k, eat, { capture: true }); }); } };
    }`);
    await wait(400);
    /** @type {any} */ let l;
    // новая страница на медленной машине не принимает палец, пока не нарисуется
    for (let i = 0; i < 12 && !l; i++) {
      await phone.tap(s.w / 2, s.h / 2);
      for (let k = 0; k < 4 && !l; k++) { await wait(250); l = await phone.js('function() { return window.__landed.at; }'); }
      if (!l && i % 4 === 2) await phone.clear?.(); // страницу могло закрыть окно самого браузера
    }
    await wait(700); // нажатие приходит позже касания
    await phone.js('function() { window.__landed.off(); }');
    if (!l) return 'прицел: палец не дошёл до страницы';
    off = { x: s.w / 2 - l.x, y: s.h / 2 - l.y };
    return `прицел: страница начинается на ${Math.round(off.x)},${Math.round(off.y)}`;
  };
  /** Нажать точку страницы и рассказать, что из этого вышло. @param {number} x @param {number} y @param {number} ms @param {string} [aim] */
  const press = async (x, y, ms, aim) => {
    const m = await inPage('mark');
    await phone.tap((x - m.zx) * m.zoom + off.x, (y - m.zy) * m.zoom + off.y, ms);
    await wait(450);
    /** @type {any} */ let r;
    try { r = await inPage('since', m); } catch { return 'нажал; страница после этого сменилась'; }
    if (!r.touch) return `КАСАНИЕ НЕ ДОШЛО до страницы (точка ${Math.round(x)},${Math.round(y)}): его забрала система или открылась другая страница`;
    const dx = (r.touch.x - x) * m.zoom, dy = (r.touch.y - y) * m.zoom;
    let s = `палец на ${r.touch.on}`;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) { off = { x: off.x - dx, y: off.y - dy }; s += `; ПРОМАХ на ${Math.round(dx)},${Math.round(dy)}, прицел поправлен, повторите`; }
    if (r.click) s += `, нажалось${r.click.ms > 350 ? ` (через ${r.click.ms} мс)` : ''}`;
    else if (r.menu) s += ', открылось меню долгого нажатия';
    else if (ms <= 100 && r.touch.clicky) s += ', КНОПКА ПРОМОЛЧАЛА: касание было, нажатия нет';
    s += r.changes ? `, экран ответил (${r.changes} перемен)` : ', НА ЭКРАНЕ НИЧЕГО НЕ ИЗМЕНИЛОСЬ';
    if (r.errors.length) s += '; ОШИБКИ: ' + r.errors.join(' | ');
    return (aim && r.touch.on !== aim ? `целился в ${aim}, ` : '') + s;
  };
  const go = async (/** @type {string} */ to) => {
    url = /^https?:/.test(to) ? to : o.base + (to.startsWith('?') || !to ? to : to.replace(/^\//, ''));
    await phone.open(url);
    const s = await ready();
    const e = await inPage('env').catch(() => null);
    return `открыл ${url}: ${s}${e ? `, экран ${e.w}×${e.h}, чёткость ${e.dpr}, вырезы ${e.inset.join('/')}` : ''}`;
  };

  /** @type {Record<string, (a: string[], line: string) => Promise<any>>} */
  const cmds = {
    open: (a) => go(a[0] ?? ''),
    // со значка на экране «Домой»: своё окно, без панелей браузера
    home: async () => {
      await phone.home();
      const r = await ready(), e = await inPage('env');
      url = e.url;
      return `открыл со значка: ${r}, ${e.home ? 'своё окно' : 'НЕ своё окно, а вкладка браузера'}, экран ${e.w}×${e.h}, вырезы ${e.inset.join('/')}; ${await calibrate()}`;
    },
    hero: async (a) => {
      // вход через Google обязателен (engine/store/gate.js), а у этих телефонов Google нет: играем без входа, как «Играть без сети»
      if (!url.startsWith(o.base) || !(await phone.js('function() { return location.href; }').catch(() => '')).startsWith(o.base)) await go('');
      await phone.js('function() { localStorage.setItem("app-pass", "fail " + Date.now()); }');
      return go('?sample=' + (a[0] ?? 'sorc5'));
    },
    calibrate: () => calibrate(),
    shot: async (a) => {
      // без видеокарты экран отстаёт от страницы на секунды: дать ему дорисовать, что уже произошло
      const end = Date.now() + 8000;
      for (let left = await inPage('frames', 6).catch(() => 0); left > 0 && Date.now() < end;) { await wait(120); left = await inPage('frames').catch(() => 0); }
      const f = `${String(++n).padStart(3, '0')}${a[0] ? '-' + a[0].replace(/[^\wа-яё-]+/gi, '_') : ''}`;
      await phone.shot(`${o.dir}/${f}.${phone.kind === 'ios' ? 'jpg' : 'png'}`);
      files.push(f);
      return 'снимок ' + f;
    },
    tap: async (a) => {
      const p = point(a[0]);
      if (p) return press(p[0], p[1], 60);
      const { text, nth } = named(a);
      // кнопка могла ещё не появиться: кубики здесь летят дольше, чем у игрока
      const t = Date.now();
      let f = await inPage('find', text, nth);
      // слово нашлось не на кнопке, а в тексте: дать кнопке четыре секунды
      while ((!f.ok && Date.now() - t < 12000) || (f.ok && f.text && Date.now() - t < 4000)) { await wait(400); f = await inPage('find', text, nth); }
      if (!f.ok) return `НЕ НАШЁЛ «${text}» (ждал 12 с): ${f.why}`;
      const late = Date.now() - t > 700 ? `ждал кнопку ${((Date.now() - t) / 1000).toFixed(1)} с, ` : '';
      if (f.scrolled) await wait(500);
      return late + (await press(f.x, f.y, 60, f.on)) + (f.count > 1 ? ` (таких на экране ${f.count})` : '');
    },
    hold: async (a) => {
      const p = point(a[0]), { text, nth } = named(a), f = p ? { ok: true, x: p[0], y: p[1], on: '' } : await inPage('find', text, nth);
      return f.ok ? press(f.x, f.y, 700, f.on || undefined) : `НЕ НАШЁЛ «${text}»: ${f.why}`;
    },
    swipe: async (a) => {
      const s = await phone.size(), c = point(a[1]) ?? [s.w / 2, s.h / 2], d = Number(a[2] ?? 0);
      const L = d || (a[0] === 'left' || a[0] === 'right' ? s.w * 0.6 : s.h * 0.35);
      const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[a[0]];
      if (!v) return 'куда вести: left, right, up, down';
      const from = [c[0] - (v[0] * L) / 2, c[1] - (v[1] * L) / 2];
      const pts = [0, 0.15, 0.4, 0.7, 1].map((k) => [from[0] + v[0] * L * k, from[1] + v[1] * L * k]);
      await phone.drag(pts, 280);
      await wait(600);
      return `провёл ${a[0]}`;
    },
    drag: async (a) => {
      const pts = a.map(point).filter(Boolean).map((p) => /** @type {[number, number]} */ ([/** @type {any} */ (p)[0] + off.x, /** @type {any} */ (p)[1] + off.y]));
      if (pts.length < 2) return 'нужны хотя бы две точки: drag 100,300 100,600';
      await phone.drag(pts, Number(a.find((x) => /^\d+$/.test(x)) ?? 400));
      await wait(500);
      return 'провёл по точкам';
    },
    type: async (a) => { await phone.type(a.join(' ')); await wait(300); return 'набрал'; },
    key: async (a) => { await phone.key(a[0]); return 'клавиша ' + a[0]; },
    rotate: async (a) => { await phone.rotate(a[0] === 'land'); return a[0] === 'land' ? 'положил набок' : 'поставил прямо'; },
    theme: async (a) => { await phone.theme(a[0] === 'dark'); await wait(800); return 'тема ' + a[0]; },
    font: async (a) => { await phone.font(a[0] ?? 'normal'); await wait(800); return 'крупность букв ' + a[0]; },
    wait: async (a) => { await wait(Math.min(60000, Number(a[0] ?? 500))); return 'подождал ' + a[0]; },
    // машина без видеокарты рисует кубики медленнее телефона: прежде чем смотреть, ждём, пока экран успокоится
    still: async (a) => {
      const t = Date.now(), max = Number(a[0] ?? 25000);
      for (let was = -1, calm = 0; Date.now() - t < max;) {
        const b = await inPage('busy');
        calm = b.changes === was && !b.run ? calm + 1 : 0;
        if (calm >= 3) return `экран успокоился за ${((Date.now() - t) / 1000).toFixed(1)} с`;
        was = b.changes;
        await wait(400);
      }
      return `экран всё ещё движется спустя ${max / 1000} с`;
    },
    net: async (a) => { await o.net(a[0] !== 'off'); return a[0] === 'off' ? 'связи нет' : 'связь есть'; },
    background: async (a) => { await phone.background(Number(a[0] ?? 3)); await phone.attach(new URL(url).pathname).catch(() => {}); return `свернул на ${a[0] ?? 3} с и вернулся`; },
    kill: async () => { await phone.kill(); return 'закрыл совсем'; },
    reopen: async () => { await phone.kill(); await wait(800); return `${await go(url)}; ${await calibrate()}`; },
    video: async (a) => { if (a[0] !== 'off') { await phone.video(`${o.dir}/${String(++n).padStart(3, '0')}-video.mp4`); return 'видео пишется'; } const f = await phone.video(''); return f ? 'видео ' + f.split('/').pop() : 'видео не писалось'; },
    look: async () => (await inPage('look')).map((/** @type {any} */ b) => `${b.x},${b.y}  ${b.w}×${b.h}  ${b.text}${b.off ? '  (выключена)' : ''}`).join('\n'),
    read: async () => (await inPage('read')).join('\n'),
    env: async () => JSON.stringify(await inPage('env')),
    audit: async () => (await inPage('audit')).join('\n') || 'осмотр: замечаний нет',
    errors: async () => [...(await inPage('errors').catch(() => [])), ...(await phone.logs())].join('\n') || 'ошибок нет',
    js: async (_a, line) => JSON.stringify(await phone.js(`function() { return (${line.replace(/^\s*js\s+/, '')}); }`)),
    ui: async () => (await phone.ui()).map((/** @type {any} */ b) => `${b.x},${b.y}  ${b.text}`).join('\n'),
    uitap: async (a) => {
      const p = point(a[0]);
      if (p) { await phone.tap(p[0], p[1]); await wait(900); return `нажал точку экрана ${a[0]}`; }
      a = [a.join(' ')]; const c = await phone.uiTap(a[0]); await wait(900); return `нажал системную «${a[0]}» (${Math.round(c.x)},${Math.round(c.y)})`; },
    attach: async (a) => { await phone.attach(a[0] ?? new URL(url).pathname); return ready(); },
    /** Хвост дневника эмулятора или Appium: когда телефон чудит. */
    log: async () => readdirSync(o.dir).filter((f) => f.endsWith('.log')).map((f) => `-- ${f}\n${readFileSync(`${o.dir}/${f}`, 'utf8').slice(-5000)}`).join('\n'),
    sys: async (_a, line) => phone.sys(line.replace(/^\s*sys\s+/, '')),
    offset: async (a) => { const p = point(a[0]); if (p) off = { x: p[0], y: p[1] }; return `${off.x},${off.y}`; },
  };

  return {
    cmds, calibrate, state: () => ({ url, off }),
    /** @param {string} line */
    async one(line) {
      const w = words(line), f = cmds[w[0]];
      if (!f) return `не знаю команды «${w[0]}». Есть: ${Object.keys(cmds).join(', ')}`;
      try { return String(await f(w.slice(1), line)); } catch (e) { return 'НЕ ВЫШЛО: ' + String(/** @type {any} */ (e).message ?? e).slice(0, 700); }
    },
    take: () => { const f = files; files = []; return f; },
  };
}
