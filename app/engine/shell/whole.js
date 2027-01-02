// СНАЧАЛА ЗАГРУЗКА ВСЕГО ПРИЛОЖЕНИЯ, ПОТОМ ПОКАЗ (Алексей 2026-12-27: «сначала должна быть загрузка полностью всего приложения,
// сколько бы оно ни весило, а потом уже отображение всего остального»).
// Самое первое открытие: сервис-воркер (sw-src.js) складывает на телефон все файлы, экран загрузки показывает, сколько уже есть,
// и только потом открывается меню. Дальше всё берётся с телефона: картинки не догружаются на глазах, интернет не нужен.
// Связь оборвалась: скачанное остаётся, загрузка продолжается с того же места сама или по кнопке «Продолжить».
// Никогда не запираем: если воркера нет или файлы не сходятся (сервер посреди обновления, кончилось место), приложение открывается как есть.

/** @typedef {{have: number, all: number, end?: 'net' | 'bad' | 'full'}} Load сообщение воркера: сколько файлов есть; end — почему встал (связь, файл не сошёлся, нет места) */
const PAUSES = [1000, 3000, 6000];
const wait = (/** @type {number} */ ms) => new Promise((ok) => setTimeout(ok, ms));

/** Дождаться, пока приложение целиком ляжет на телефон. Ошибок не бросает. @returns {Promise<void>} */
export async function wholeApp() {
  const sw = navigator.serviceWorker;
  // проверки экранов открывают сотни чистых браузеров: им ждать незачем (tests/helpers/browser.js)
  if (!sw || /** @type {any} */ (globalThis).APP_LOAD_LATER) return;
  const screen = /** @type {any} */ (globalThis).appLoading;
  try {
    const own = await sw.getRegistration('./');
    if (own?.active) return; // приложение уже на телефоне
    const step = screen?.step('Скачиваю приложение', { whole: true });
    /** @type {Load} */ let load = { have: 0, all: 0 };
    const hear = (/** @type {MessageEvent} */ e) => { if (!e.data?.load) return; load = e.data.load; if (load.all) step?.set(load.have / load.all * .99); };
    /** Дело не в связи: повторять бесполезно. */
    const stuck = () => load.end === 'bad' || load.end === 'full';
    sw.addEventListener('message', hear); sw.startMessages?.();
    try {
      for (let n = 0, best = -1; ; n++) {
        if (stuck()) return; // причина дошла уже за паузу
        load = { have: load.have, all: load.all };
        if (await install()) return;
        // почему не вышло, воркер говорит отдельным сообщением, и на занятом телефоне оно отстаёт от самого отказа. Не дождались —
        // приняли бы чужую версию файла за обрыв связи и заперли на «Продолжить» (2027-01-01)
        for (let i = 0; i < 30 && !load.end; i++) await wait(50);
        if (stuck() || !load.have) return;
        if (n < PAUSES.length) { await wait(PAUSES[n]); continue; }
        if (load.have <= best) return; // нажимали «Продолжить», а ни одного файла не прибавилось
        best = load.have;
        await new Promise((go) => { if (!step) { go(0); return; } addEventListener('online', go, { once: true }); step.halt('Связь оборвалась. Всё, что скачалось, сохранено.', 'Продолжить', go); });
        step?.resume();
      }
    } finally { sw.removeEventListener('message', hear); step?.done(); }
  } catch (err) { console.warn('Приложение не скачалось заранее, открываю так:', err); }
}

/** Одна попытка установки. @returns {Promise<boolean>} легло целиком и включилось */
async function install() {
  // без сети не скачается и сам воркер: это тоже «не вышло», а не ошибка
  const reg = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch((e) => { if (e instanceof TypeError) return null; throw e; });
  const w = reg && (reg.installing || reg.waiting || reg.active);
  if (!w) return false;
  const ok = await new Promise((done) => {
    const look = () => { if (w.state === 'activated') done(true); else if (w.state === 'redundant') done(false); };
    w.addEventListener('statechange', look); look();
  });
  // страницей должен управлять воркер: тогда код и картинки придут с телефона, а не второй раз из сети
  if (ok && !navigator.serviceWorker.controller) await Promise.race([new Promise((go) => navigator.serviceWorker.addEventListener('controllerchange', go, { once: true })), wait(1500)]);
  return ok;
}
