// Свежая версия без ожидания (просьба Алексея 2026-12-19: с экрана «Домой» на айфоне часто открывалась старая).
//
// Почему старая: айфон не перезапускает приложение с экрана «Домой», а будит его из памяти. Обычная проверка
// обновления идёт только при настоящем запуске, поэтому новая версия могла не прийти часами.
//
// Что делаем (простыми словами):
// 1. Каждый раз, когда приложение снова на экране (открыли из памяти, вернулись из другого приложения),
//    спрашиваем сервер, нет ли новой версии, и скачиваем её целиком (это делает сервис-воркер, sw-src.js).
// 2. Новая версия включается (страница перезагружается), только когда это никого не собьёт:
//    - приложение свёрнуто (игрок не смотрит), или
//    - игрок только что вернулся и ещё ничего не нажимал,
//    и в обоих случаях не открыто окно броска, шторка или вопрос: свернул на миг посреди броска, вернулся, и он на месте (СД-15).
//    Иначе ждём следующего сворачивания. Герой при этом не теряется: каждый шаг сразу записан на телефон.
// 3. На создании героя (?make=) сами не перезагружаемся: там шаги ещё не все записаны.
// 4. На главной (askFresh) есть знак «Обновить» (ui/fresh-btn.js). Нашли новую — доводим до конца сами: скачиваем,
//    при обрыве продолжаем с того же места, перезагружаем страницу. Нажимать второй раз игроку не нужно (Алексей 2027-01-01).

import { VERSION } from './version.js';

/** Не спрашивать сервер чаще, чем раз в столько миллисекунд (возвраты подряд). */
const GAP = 5000;
/** Столько не прибавилось ни одного файла — загрузка встала. Сколько она идёт всего, не важно: связь бывает медленной. */
const STUCK = 90000;
/** Паузы между попытками догрузить; последняя повторяется, пока не пройдёт KEEP_TRYING. */
const PAUSES = [1500, 4000, 8000, 15000];
const KEEP_TRYING = 15 * 60000;
const RELOAD_FLAG = 'app-fresh-reloaded';

/**
 * Версия, которая сейчас лежит на сервере, и когда её выложили.
 * sw.js не хранится на телефоне (его нет в списке файлов), поэтому запрос всегда идёт на сервер.
 * Спрашивает сервис-воркер: без интернета страница не пишет ошибок в журнал.
 * @returns {Promise<{ version: string, at: Date | null } | null>} null — сервер не ответил (нет интернета)
 */
export async function checkServer() {
  /** @type {{ version: string, at: string | null } | null} */
  let got = null;
  const ctl = 'serviceWorker' in navigator ? navigator.serviceWorker.controller : null;
  if (ctl) {
    got = await new Promise((resolve) => {
      const timer = setTimeout(() => { navigator.serviceWorker.removeEventListener('message', on); resolve(null); }, 12000);
      /** @param {MessageEvent} e */
      function on(e) {
        if (!e.data || !('serverVersion' in e.data)) return;
        clearTimeout(timer);
        navigator.serviceWorker.removeEventListener('message', on);
        resolve(e.data.serverVersion);
      }
      navigator.serviceWorker.addEventListener('message', on);
      ctl.postMessage('server-version');
    });
  } else {
    if (navigator.onLine === false) return null;
    try {
      const res = await fetch('sw.js?fresh=' + Date.now(), { cache: 'no-store' });
      const m = res.ok ? /const VERSION = '([0-9a-f]+)'/.exec(await res.text()) : null;
      got = m ? { version: m[1], at: res.headers.get('last-modified') } : null;
    } catch {
      return null;
    }
  }
  if (!got) return null;
  const at = got.at ? new Date(got.at) : null;
  return { version: got.version, at: at && !isNaN(at.getTime()) ? at : null };
}

/**
 * Попросить сервис-воркер скачать новую версию и дождаться конца.
 * @param {(part: number) => void} [onPart] какая доля файлов уже есть, 0…1
 * @returns {Promise<'ready' | 'none' | 'failed' | 'full' | 'no-worker'>}
 *   ready — новая версия скачана целиком; none — новой нет; failed — скачать не вышло (сервер ещё выкладывает
 *   или пропал интернет); full — на телефоне нет места; no-worker — браузер без сервис-воркера
 */
export async function fetchUpdate(onPart) {
  if (!('serviceWorker' in navigator)) return 'no-worker';
  const sw = navigator.serviceWorker;
  const reg = await sw.getRegistration('./').catch(() => undefined);
  if (!reg) return 'no-worker';
  if (reg.waiting) return 'ready';
  let full = false, alive = Date.now();
  /** @param {MessageEvent} e */
  const hear = (e) => {
    /** @type {import('./whole.js').Load | undefined} */ const load = e.data?.load;
    if (!load) return;
    alive = Date.now();
    full = load.end === 'full';
    if (load.all) onPart?.(load.have / load.all);
  };
  sw.addEventListener('message', hear);
  let tick = 0;
  try {
    if (!reg.installing) await reg.update();
    const w = reg.installing || reg.waiting;
    if (!w) return 'none';
    return await new Promise((resolve) => {
      const look = () => {
        // причину («нет места») воркер говорит отдельным сообщением, оно бывает чуть позже отказа
        if (w.state === 'redundant') setTimeout(() => resolve(full ? 'full' : 'failed'), 500);
        else if (w.state !== 'installing') resolve('ready');
        else if (Date.now() - alive > STUCK) resolve('failed');
      };
      w.addEventListener('statechange', look);
      tick = window.setInterval(look, 1000);
      look();
    });
  } catch {
    return 'failed';
  } finally {
    clearInterval(tick);
    sw.removeEventListener('message', hear);
  }
}

/** Какой версии воркер, который сейчас включён. @param {ServiceWorker} w @returns {Promise<string | null>} */
function versionOf(w) {
  return new Promise((resolve) => {
    const sw = navigator.serviceWorker;
    /** @param {string | null} v */
    const end = (v) => { clearTimeout(timer); sw.removeEventListener('message', on); resolve(v); };
    const timer = setTimeout(() => end(null), 3000);
    /** @param {MessageEvent} e */
    function on(e) { if (e.data && 'version' in e.data) end(e.data.version); }
    sw.addEventListener('message', on);
    w.postMessage('version');
  });
}

/**
 * Включить скачанную версию и перезагрузить страницу.
 * Новая могла включиться и без нас (главную воркер обновляет сам), а страница это проспать: тогда просто перезагружаемся.
 * @returns {Promise<boolean>} false — включать нечего
 */
export async function applyNow() {
  if (!('serviceWorker' in navigator)) return false;
  const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
  const waiting = reg?.waiting;
  if (waiting) {
    const switched = new Promise((resolve) => {
      navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
      setTimeout(resolve, 3000);
    });
    waiting.postMessage('activate');
    await switched;
  } else {
    const on = reg?.active && await versionOf(reg.active);
    if (!on || on === VERSION) return false;
  }
  safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
  location.reload();
  return true;
}

/** Открыто ли сейчас окно броска, шторка, повышение уровня или вопрос: тогда посреди дела не перезагружаемся. */
export function busyOnScreen() {
  return !!document.querySelector('.r2-layer.is-open, .drawer-layer:not([hidden]), .lv-layer:not([hidden]), .app-notice:not(.is-off)');
}

/**
 * Следить за возвращениями в приложение и подтягивать новую версию.
 * @param {{ make?: boolean }} [opt] make — открыто создание героя: сами не перезагружаемся
 */
export function watchFresh(opt = {}) {
  if (!('serviceWorker' in navigator)) return;
  let lastAsk = 0;
  let touched = false; // нажимал ли игрок что-нибудь с последнего возвращения
  let asking = false;

  const mark = () => { touched = true; };
  document.addEventListener('pointerdown', mark, { capture: true, passive: true });
  document.addEventListener('keydown', mark, { capture: true });

  /** Можно ли перезагрузиться прямо сейчас. */
  const calm = () => {
    if (opt.make) return false;
    if (busyOnScreen()) return false;
    return document.visibilityState === 'hidden' || !touched;
  };

  const tryApply = async () => {
    if (!calm()) return;
    // защита от вечной перезагрузки: не чаще раза в полминуты
    const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
    if (Date.now() - last < 30000) return;
    await applyNow();
  };

  const ask = async () => {
    if (asking || Date.now() - lastAsk < GAP) return;
    asking = true;
    lastAsk = Date.now();
    try {
      const got = await fetchUpdate();
      if (got === 'ready' || got === 'none') await tryApply();
    } finally {
      asking = false;
    }
  };

  const onShow = () => {
    touched = false;
    ask();
    tryApply();
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') onShow();
    else tryApply(); // свернули: если новая уже скачана, включаем её, пока никто не смотрит
  });
  // Safari: страница вернулась из памяти целиком (кнопка «назад», пробуждение)
  window.addEventListener('pageshow', (e) => { if (e.persisted) onShow(); });
  // первый показ после запуска: игрок ещё ничего не нажимал
  ask();
}

/**
 * Что показать на главной о версии.
 * @param {string} mine версия на телефоне
 * @param {{ version: string, at: Date | null } | null} server
 * @returns {{ state: 'fresh' | 'old' | 'offline', text: string }}
 */
export function freshText(mine, server) {
  if (!server) return { state: 'offline', text: 'Нет связи с сервером. Открыта сохранённая версия, проверю снова, когда появится интернет.' };
  if (server.version !== mine) return { state: 'old', text: 'Есть новая версия. Загружаю…' };
  return { state: 'fresh', text: 'У вас последняя версия' + (server.at ? ', от ' + when(server.at) : '') + '.' };
}

/** «19 декабря, 11:40» по часам телефона. @param {Date} d */
export function when(d) {
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${months[d.getMonth()]}, ${hh}:${mm}`;
}

/**
 * Проверить и, если есть новее, скачать и включить. Для знака на главной.
 * Не вышло с первого раза (сервер ещё выкладывает, моргнула связь) — повторяем сами: скачанное цело, идём с того же места.
 * @param {(s: { state: 'checking' | 'fresh' | 'old' | 'offline' | 'failed', text: string }) => void} show
 */
export async function askFresh(show) {
  show({ state: 'checking', text: 'Проверяю, нет ли новой версии…' });
  const t = freshText(VERSION, await checkServer());
  show(t);
  if (t.state !== 'old') return;
  const from = Date.now();
  let best = 0; // новая попытка заново пересчитывает уже скачанное: назад проценты не идут
  for (let n = 0; ; n++) {
    const got = await fetchUpdate((part) => {
      best = Math.max(best, part);
      show({ state: 'old', text: `Есть новая версия. Загружаю: ${Math.floor(best * 100)}%` });
    });
    if (got === 'full') {
      show({ state: 'failed', text: 'Для новой версии не хватает места на устройстве. Освободите немного и нажмите на стрелки.' });
      return;
    }
    if (got === 'no-worker') {
      // только что перезагружались, а версия всё та же: второй раз не крутим
      const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
      if (Date.now() - last > 30000) {
        safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
        location.reload();
        return;
      }
    }
    if (got === 'ready' || got === 'none') {
      show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
      if (await applyNow()) return;
    }
    if (Date.now() - from > KEEP_TRYING) break;
    show({ state: 'old', text: navigator.onLine === false ? 'Нет интернета. Продолжу загрузку, как только он появится.' : 'Есть новая версия. Продолжаю загрузку…' });
    await pause(PAUSES[Math.min(n, PAUSES.length - 1)]);
  }
  show({ state: 'failed', text: 'Новая версия пока не загрузилась. Попробую снова, когда вы вернётесь в приложение.' });
}

/** Подождать; появился интернет — раньше срока. @param {number} ms @returns {Promise<void>} */
function pause(ms) {
  return new Promise((resolve) => {
    const end = () => { clearTimeout(timer); window.removeEventListener('online', end); resolve(); };
    const timer = setTimeout(end, ms);
    window.addEventListener('online', end);
  });
}

/**
 * sessionStorage бывает закрыт (приватный режим): тогда просто ничего не делаем.
 * @template T
 * @param {() => T} fn
 * @returns {T | undefined}
 */
function safeSession(fn) {
  try {
    return fn();
  } catch {
    return undefined;
  }
}
