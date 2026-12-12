// Обновление приложения целиком и работа без интернета.
// Сам сервис-воркер лежит в app/sw.js (собирается из sw-src.js командой npm run stamp).

const RELOAD_FLAG = 'app-sw-reloaded';

/**
 * Если новая версия уже скачана и ждёт, включает её и перезагружает страницу.
 * Вызывается при запуске, до показа экрана.
 * @returns {Promise<boolean>} true, если страница сейчас перезагрузится
 */
export async function applyWaitingUpdate() {
  if (!('serviceWorker' in navigator)) return false;
  const reg = await navigator.serviceWorker.getRegistration('./');
  const waiting = reg && reg.waiting;
  if (!waiting || !navigator.serviceWorker.controller) {
    safeSession(() => sessionStorage.removeItem(RELOAD_FLAG));
    return false;
  }
  // Защита от вечной перезагрузки: не больше одного раза подряд.
  if (safeSession(() => sessionStorage.getItem(RELOAD_FLAG))) {
    safeSession(() => sessionStorage.removeItem(RELOAD_FLAG));
    return false;
  }
  safeSession(() => sessionStorage.setItem(RELOAD_FLAG, '1'));
  const switched = new Promise((resolve) => {
    navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
    setTimeout(resolve, 3000);
  });
  waiting.postMessage('activate');
  await switched;
  location.reload();
  return true;
}

/**
 * Регистрирует сервис-воркер (после того, как экран уже показан, чтобы не тормозить запуск).
 * При первом открытии он скачивает всё приложение; со второго открытия работает без интернета.
 */
export function registerWorker() {
  if (!('serviceWorker' in navigator)) return;
  // воркер включил новую версию, пока открыта только главная: перезагрузиться и показать её
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'reload') location.reload(); });
  navigator.serviceWorker
    .register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then((reg) => (reg.active ? reg.update() : undefined))
    .catch((err) => console.warn('Сервис-воркер не зарегистрирован:', err));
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
