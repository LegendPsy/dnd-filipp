// Команды телефону: одна строка = одно действие тестировщика. Список команд: README.md рядом.
import { readdirSync, readFileSync } from 'node:fs';
import { probe } from './probe.js';
import { wait } from './sys.js';
import { SERVER } from '../../engine/store/cloud.js';
import { differ, inkOf, missing, pixels, wrong } from './eyes.js';
import { crooked, scanSeats } from '../../tests/helpers/frame-safe.js';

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
 * @param {{base: string, dir: string, log: (s: string) => void, net: (on: boolean) => Promise<void>, renew?: () => Promise<void>, eyes?: string, realServer?: boolean}} o
 */
export function makeSteps(phone, o) {
  let off = { x: 0, y: 0 };
  let n = 0, url = o.base;
  /** @type {string[]|null} */ let lies = null; // что этот телефон рисует неверно; null = зрение не проверяли
  /** @type {string[]} */ let files = [];
  const look = (/** @type {string} */ file) => (phone.pixels ?? pixels)(file);

  const inPage = async (/** @type {string} */ name, /** @type {any[]} */ ...args) => {
    await phone.js(probe.toString());
    return phone.js(`function(name, args) { return window.__phone[name].apply(null, args); }`, name, args);
  };
  /** Страница открылась. @param {number} [ms] @param {boolean} [eyes] ждём пробную страницу зрения; иначе она на экране ещё прежняя, и судить рано */
  const ready = async (ms = 60000, eyes = false) => {
    const start = Date.now();
    let end = start + ms;
    const last = end + 140000; // первое открытие скачивает приложение целиком: пока качается, это не «не открылось»
    for (;;) {
      const s = await phone.js('function() { var d = document.documentElement.dataset; return (d.ready || "") + "|" + (document.getElementById("boot") ? (/Скачиваю/.test(document.getElementById("boot").textContent) ? "качает" : "") + "грузится" : ""); }').catch(() => '');
      if (s && s !== '|' && !s.endsWith('грузится') && s.startsWith('eyes') === eyes) { await inPage('mark'); return s; }
      if (s.endsWith('качаетгрузится')) end = Math.min(last, Math.max(end, Date.now() + 20000));
      if (Date.now() > end) return `не открылось за ${Math.round((Date.now() - start) / 1000)} с`;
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
    if (r.swapped) s += '; ' + r.swapped;
    if (r.stuck.length) s += '; ' + r.stuck.join('; ');
    if (r.errors.length) s += '; ОШИБКИ: ' + r.errors.join(' | ');
    return (aim && r.touch.on !== aim ? `целился в ${aim}, ` : '') + s;
  };
  /**
   * Снимок, на котором экран уже догнал страницу: ставим отметку и снимаем, пока она не покажется. Машина без видеокарты
   * показывает сделанное с опозданием в секунды, и снимок «сразу» врёт: на нём прошлое. @param {string} file
   */
  const fresh = async (file) => {
    const t = Date.now(), color = [[255, 0, 200], [0, 230, 255], [255, 230, 0]][n % 3];
    /** @type {any[]} */ let inks = [];
    /** @type {{x: number, y: number}|null} */ let at = null;
    try {
      inks = await inPage('inks'); at = await inPage('flag', `rgb(${color})`);
      const m = await inPage('mark'), size = await phone.size();
      for (;;) {
        await phone.shot(file);
        const img = await look(file), k = img.width / size.w, p = /** @type {{x: number, y: number}} */ (at);
        const i = (Math.round(((p.y - m.zy) * m.zoom + off.y) * k) * img.width + Math.round(((p.x - m.zx) * m.zoom + off.x) * k)) * img.channels;
        const sec = Math.round((Date.now() - t) / 1000);
        if (color.every((v, c) => Math.abs(img.data[i + c] - v) < 70)) return { inks, say: sec > 3 ? ` (экран отставал на ${sec} с)` : '', why: '' };
        if (sec > 45) return { inks, say: '', why: 'ЭКРАН ЗАСТЫЛ: за 45 с не показал того, что уже есть на странице. Снимку не верить, включить телефон заново' };
        await wait(600);
      }
    } catch (e) {
      await phone.shot(file); // на экране не наша страница: снимок всё равно нужен
      return { inks, say: '', why: 'не сверял со страницей: ' + String(/** @type {any} */ (e).message ?? e).slice(0, 120) };
    } finally { if (at) await inPage('flag').catch(() => {}); }
  };
  /** Всё ли, что страница считает видимым, есть на снимке. @param {string} file @param {any[]} inks @param {any} m */
  const compare = async (file, inks, m) => {
    const w = (await phone.size()).w, on = inks.map((i) => ({ text: i.text, x: (i.x - m.zx) * m.zoom + off.x, y: (i.y - m.zy) * m.zoom + off.y, w: i.w * m.zoom, h: i.h * m.zoom }));
    const see = async () => { const img = await look(file); return missing(img, on, img.width / w); };
    let gone = await see();
    // телефон мог не успеть дорисовать кусок: пропажей считаем то, чего нет и со второго взгляда
    if (gone.length) { await wait(2500); await phone.shot(file); gone = await see(); }
    if (!gone.length) return `, все ${inks.length} подписей кнопок на месте`;
    const who = lies === null ? 'зрение телефона не проверено: команда eyes' : lies.length ? `скорее всего чудит сам телефон, он неверно рисует: ${lies.join(', ')}` : 'зрение у телефона верное, похоже на ОШИБКУ ПРИЛОЖЕНИЯ; прежде чем записать, посмотреть на втором телефоне';
    return `; НА СНИМКЕ НЕ ВИДНО: ${gone.map((g) => `«${g}»`).join(', ')} (${who})`;
  };
  const chart = o.eyes ?? o.base + 'tools/phones/eyes.html';
  let sealed = !!o.realServer;
  /**
   * Приложение не открывается, пока сам телефон не проверил, что до настоящего сервера героев не дойти: иначе каждый
   * образец героя ложится туда записью. Не смог проверить = не открываем. Стоит здесь, чтобы ни один запуск не мог забыть.
   */
  const seal = async () => {
    if (sealed) return;
    await phone.open(chart);
    await ready(40000, true);
    await phone.js(`function(url) {
      var n = window.__reach = { own: '', far: '' };
      fetch(location.href, { cache: 'no-store' }).then(function() { n.own = 'да'; }, function() { n.own = 'нет'; });
      fetch(url + '/auth/v1/health?' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).then(function() { n.far = 'да'; }, function() { n.far = 'нет'; });
    }`, SERVER.url);
    /** @type {{own: string, far: string}} */ let n = { own: '', far: '' };
    for (const end = Date.now() + 30000; Date.now() < end && !(n.own && n.far);) { await wait(300); n = await phone.js('function() { return window.__reach; }'); }
    if (n.own !== 'да' || n.far !== 'нет') throw new Error(`СЕРВЕР ГЕРОЕВ НЕ ЗАКРЫТ (своя страница: ${n.own || '?'}, сервер отвечает: ${n.far || '?'}), приложение не открываю`);
    sealed = true;
    o.log('сервер героев с этого телефона недоступен, проверено');
  };
  const go = async (/** @type {string} */ to) => {
    await seal();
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
      await seal();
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
      const file = `${o.dir}/${f}.${phone.kind === 'ios' ? 'jpg' : 'png'}`;
      const late = await fresh(file);
      files.push(f);
      if (late.why) return `снимок ${f}; ${late.why}`;
      // подписи сверяем только те, что с прошлого взгляда не сдвинулись
      const now = await inPage('inks').catch(() => []), m = await inPage('mark').catch(() => null);
      const same = late.inks.filter((/** @type {any} */ a) => now.some((/** @type {any} */ b) => b.text === a.text && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 2));
      return 'снимок ' + f + late.say + (m && same.length ? await compare(file, same, m).catch(() => '') : '');
    },
    /** Проверка зрения: пробная страница, где всё обязано быть зелёным. */
    eyes: async () => {
      const back = url;
      await phone.open(chart);
      const s = await ready(40000, true);
      if (s !== 'eyes|') return 'ЗРЕНИЕ НЕ ПРОВЕРЕНО: пробная страница ' + s;
      if (!off.y) await calibrate();
      const size = await phone.size(), file = `${o.dir}/${String(++n).padStart(3, '0')}-зрение.${phone.kind === 'ios' ? 'jpg' : 'png'}`;
      /** @type {{name: string, x: number, y: number}[]} */ const marks = (await phone.js('function() { return window.EYES(); }')).map((/** @type {any} */ m) => ({ name: m.name, x: m.x + off.x, y: m.y + off.y }));
      const see = async () => { await wait(1200); await phone.shot(file); const img = await look(file); return wrong(img, marks, img.width / size.w); };
      // медленная машина дорисовывает не сразу: сначала до трёх взглядов ждём, пока всё выйдет,
      // потом смотрим ещё трижды: бывает, что телефон рисует верно через раз
      let bad = await see();
      for (let i = 0; i < 2 && bad.length; i++) bad = await see();
      for (let i = 0; i < 3 && !bad.length; i++) bad = await see();
      files.push('зрение');
      lies = bad.map((b) => b.name);
      url = back;
      return lies.length ? `ЗРЕНИЕ: этот телефон НЕВЕРНО рисует (${lies.length} из ${marks.length}): ${bad.map((b) => `${b.name} [${b.rgb}]`).join(', ')}. О таком в приложении по нему не судить`
        : `зрение: все ${marks.length} способов рисования верны, картинке можно верить`;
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
      const t = Date.now(), max = Number(a[0] ?? 45000), file = `${o.dir}/still.tmp`;
      /** @type {any} */ let was = null;
      let changes = -1, calm = 0;
      while (Date.now() - t < max) {
        // между взглядами страница обязана нарисовать несколько кадров, иначе медленный полёт сойдёт за покой
        for (let left = await inPage('frames', 5); left > 0 && Date.now() - t < max;) { await wait(150); left = await inPage('frames'); }
        const b = await inPage('busy');
        // кубики и живые рисунки страница не считает движением, поэтому смотрим и на сам экран
        await phone.shot(file);
        const img = await look(file);
        calm = was && b.changes === changes && !b.run && differ(was, img) < 0.0006 ? calm + 1 : 0;
        if (calm >= 2) return `экран успокоился за ${((Date.now() - t) / 1000).toFixed(1)} с`;
        was = img; changes = b.changes;
        await wait(700);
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
    /**
     * Посередине ли стоят слова и цифры на плитках этого экрана. Место букв страница считает сама, поэтому числам не верим на слово:
     * снимаем экран с цифрами и без них и смотрим, где буквы на самом деле.
     */
    seat: async () => {
      if (!off.y) await calibrate();
      await phone.js(`function() { window.__seats = null; (${scanSeats.toString()})().then(function(r) { window.__seats = r; }, function(e) { window.__seats = { fail: String(e) }; }); }`);
      /** @type {any} */ let r = null;
      for (const end = Date.now() + 60000; Date.now() < end && !r;) { await wait(400); r = await phone.js('function() { return window.__seats; }'); }
      if (!r || r.fail) return 'ПОСАДКА НЕ ИЗМЕРЕНА: ' + (r ? r.fail : 'страница не ответила за минуту');
      if (!r.seen) return 'ПОСАДКА НЕ ИЗМЕРЕНА: на экране нет плиток с рисунком';
      const m = await inPage('mark'), size = await phone.size(), ext = phone.kind === 'ios' ? 'jpg' : 'png';
      const hide = (/** @type {boolean} */ on) => phone.js(`function(on) { var s = document.getElementById('seat-hide'); if (s) s.remove(); if (on) { s = document.createElement('style'); s.id = 'seat-hide'; s.textContent = 'body [data-seat]:not(#a#b#c#d) { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; }'; document.head.append(s); } }`, on);
      const a = `${o.dir}/seat-a.${ext}`, b = `${o.dir}/seat-b.${ext}`;
      /** @type {any} */ let on, bare;
      // отметка «экран догнал страницу» стоит и на том, и на другом снимке
      try { const x = await fresh(a); on = await look(a); await hide(true); const y = await fresh(b); bare = await look(b); if (x.why || y.why) return 'ПОСАДКА НЕ СВЕРЕНА: ' + (x.why || y.why); } finally { await hide(false); await phone.js(`function() { document.querySelectorAll('[data-seat]').forEach(function(e) { e.removeAttribute('data-seat'); }); }`); }
      const k = on.width / size.w, X = (/** @type {number} */ v) => (v - m.zx) * m.zoom + off.x, Y = (/** @type {number} */ v) => (v - m.zy) * m.zoom + off.y;
      let same = 0; /** @type {string[]} */ const lie = [];
      // у слов хвостики и заглавные разной высоты, точно сверяются только цифры
      for (const s of r.digits) {
        const [l, t, rt, bt] = s.ink, got = inkOf(on, bare, { x: X(l), y: Y(t) - 8, w: (rt - l) * m.zoom, h: (bt - t) * m.zoom + 16 }, k);
        if (!got) { lie.push(`«${s.text}» на снимке не видно`); continue; }
        const slip = ((got.top + got.bottom) - (Y(t) + Y(bt))) / 2;
        if (Math.abs(slip) <= 1.2) same++; else lie.push(`«${s.text}» на снимке ${slip > 0 ? 'ниже' : 'выше'} расчёта на ${Math.abs(slip).toFixed(1)}`);
      }
      const bad = crooked(r.seats);
      return `посадка: измерено ${r.seen}, ${bad.length ? 'МИМО СЕРЕДИНЫ ' + bad.length + ':\n' + bad.join('\n') : 'всё посередине'}; сверено со снимком чисел: ${same}${lie.length ? '; НЕ СОШЛОСЬ: ' + lie.join(', ') : ''}`;
    },
    audit: async () => [...(await inPage('audit')), ...(await inPage('stuck', 20))].join('\n') || 'осмотр: замечаний нет',
    /**
     * Обновление, как у игрока: приложение открыто, на сайт выложили новую версию, человек нажал на стрелки. Обязано прийти новое.
     * Айфон 2027-01-01 писал «Загружаю…» вечно, а в Chrome всё обновлялось: видно это только здесь.
     */
    update: async () => {
      if (!o.renew) return 'НЕ ВЫШЛО: обновлять нечего, телефон смотрит не код из папки';
      const ask = async () => {
        await phone.js(`function() { window.__ver = ''; fetch('engine/shell/version.js').then(function(r) { return r.text(); }).then(function(t) { window.__ver = (/VERSION = '(\\w+)'/.exec(t) || [])[1] || '?'; }, function() { window.__ver = 'нет связи'; }); }`);
        for (let i = 0; i < 20; i++) { await wait(200); const v = await phone.js('function() { return window.__ver; }'); if (v) return String(v); }
        return '?';
      };
      const keeps = () => phone.js('function() { return !!(navigator.serviceWorker && navigator.serviceWorker.controller); }');
      // сначала прежняя версия обязана целиком лечь на телефон, как у того, кто уже играл
      await go('');
      for (const end = Date.now() + 90000; Date.now() < end && !(await keeps().catch(() => false));) await wait(1000);
      if (!(await keeps())) return 'НЕ ВЫШЛО: приложение за 90 с не запомнилось на телефоне';
      await wait(3000);
      const was = await ask(), t = Date.now(), sec = () => Math.round((Date.now() - t) / 1000);
      await o.renew();
      const b = await inPage('find', '.fresh-b');
      const how = b.ok ? await press(b.x, b.y, 60) : await go('');
      let now = was, load = '', moved = Date.now();
      // сколько качать, зависит от машины, поэтому судим не по часам, а по движению: проценты растут — ждём, стоят полторы минуты — зависло
      while (Date.now() - moved < 90000 && sec() < 900) {
        await wait(1500);
        now = await ask().catch(() => was); // страница как раз перезагружается
        if (/^\w{6,}$/.test(now) && now !== was) { await ready(); return `обновилось за ${sec()} с: ${was} → ${now}`; }
        const part = (/** @type {string[]} */ (await inPage('read').catch(() => []))).join(' ').match(/\d+\s*%/)?.[0] ?? '';
        if (part !== load) { load = part; moved = Date.now(); }
      }
      const says = await inPage('read').catch(() => []);
      return `НЕ ОБНОВИЛОСЬ за ${sec()} с, всё ещё ${was} (${how}). На экране: ${says.filter((/** @type {string} */ x) => /верс|загруж|обнов/i.test(x)).join(' / ') || 'ни слова об этом'}`;
    },
    // порт 9 — наш же замок на сервере героев, а счётчики повторов Safari шлёт без слов: это не ошибки приложения
    errors: async () => [...(await inPage('errors').catch(() => [])), ...(await phone.logs())].filter((l) => !/127\.0\.0\.1:9\b|^\{"count":/.test(l)).join('\n') || 'ошибок нет',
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
