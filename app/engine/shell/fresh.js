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
//    - игрок только что вернулся и ещё ничего не нажимал, и не открыт лоток броска или шторка.
//    Иначе ждём следующего сворачивания. Герой при этом не теряется: каждый шаг сразу записан на телефон.
// 3. На создании героя (?make=) сами не перезагружаемся: там шаги ещё не все записаны.
// 4. На главной (checkServer, askFresh) видно, какая версия, и есть знак «Обновить» (ui/fresh-btn.js).

import { VERSION } from './version.js';

/** Не спрашивать сервер чаще, чем раз в столько миллисекунд (возвраты подряд). */
const GAP = 5000;
/** Сколько ждать, пока новая версия скачается. */
const WAIT_INSTALL = 90000;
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
 * @returns {Promise<'ready' | 'none' | 'failed' | 'no-worker'>}
 *   ready — новая версия скачана целиком и ждёт; none — новой нет; failed — скачать не вышло
 *   (сервер ещё выкладывает или пропал интернет); no-worker — браузер без сервис-воркера
 */
export async function fetchUpdate() {
  if (!('serviceWorker' in navigator)) return 'no-worker';
  const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
  if (!reg) return 'no-worker';
  if (reg.waiting) return 'ready';
  try {
    await reg.update();
  } catch {
    return 'failed';
  }
  const w = reg.installing || reg.waiting;
  if (!w) return 'none';
  if (w === reg.waiting || w.state === 'installed') return 'ready';
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve('failed'), WAIT_INSTALL);
    const done = () => {
      if (w.state === 'installed' || w.state === 'activated' || w.state === 'activating') {
        clearTimeout(timer);
        resolve('ready');
      } else if (w.state === 'redundant') {
        clearTimeout(timer);
        resolve('failed');
      }
    };
    w.addEventListener('statechange', done);
    done();
  });
}

/**
 * Включить скачанную версию и перезагрузить страницу.
 * @returns {Promise<boolean>} false — включать нечего
 */
export async function applyNow() {
  if (!('serviceWorker' in navigator)) return false;
  const reg = await navigator.serviceWorker.getRegistration('./').catch(() => undefined);
  const waiting = reg?.waiting;
  if (!waiting) return false;
  const switched = new Promise((resolve) => {
    navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
    setTimeout(resolve, 3000);
  });
  waiting.postMessage('activate');
  await switched;
  safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
  location.reload();
  return true;
}

/** Открыто ли сейчас окно броска или шторка: тогда посреди дела не перезагружаемся. */
export function busyOnScreen() {
  return !!document.querySelector('.r2-layer.is-open, .drawer-layer:not([hidden])');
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
    if (document.visibilityState === 'hidden') return true;
    return !touched && !busyOnScreen();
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
      if ((await fetchUpdate()) === 'ready') await tryApply();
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
 * Проверить и, если есть новее, скачать и включить. Для строки на главной.
 * @param {(s: { state: 'checking' | 'fresh' | 'old' | 'offline' | 'failed', text: string }) => void} show
 */
export async function askFresh(show) {
  show({ state: 'checking', text: 'Проверяю, нет ли новой версии…' });
  const server = await checkServer();
  const t = freshText(VERSION, server);
  show(t);
  if (t.state !== 'old') return;
  const got = await fetchUpdate();
  // только что перезагружались, а версия всё та же: второй раз не крутим, просим подождать
  const last = Number(safeSession(() => sessionStorage.getItem(RELOAD_FLAG)) || 0);
  const again = Date.now() - last < 30000;
  if (got === 'no-worker' && !again) {
    safeSession(() => sessionStorage.setItem(RELOAD_FLAG, String(Date.now())));
    location.reload();
    return;
  }
  if (got === 'ready') {
    show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
    if (await applyNow()) return;
  }
  // none: воркер уже включил новую сам (главная) и сейчас перезагрузит страницу
  if (got === 'none') {
    show({ state: 'old', text: 'Новая версия скачана. Открываю…' });
    await new Promise((r) => setTimeout(r, 4000));
  }
  show({ state: 'failed', text: 'Новая версия ещё выкладывается на сервер. Нажмите на стрелки через минуту.' });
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
