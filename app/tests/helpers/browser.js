// Запуск браузера для проверок. Здесь и в CI один и тот же Chromium от Playwright.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Папка для снимков проверок (в git не попадает). */
export const OUT_DIR = fileURLToPath(new URL('../out/', import.meta.url));
mkdirSync(OUT_DIR, { recursive: true });

/**
 * Сколько ждать открытия страницы. Проверка ставит короткий срок нажатиям (setDefaultTimeout), а открыть страницу —
 * не нажать: на слабой машине GitHub лист грузится дольше 5–9 секунд, и проверки падали, ничего ещё не проверив (2026-12-27).
 */
const OPEN_MS = 30_000;

/**
 * Браузер проверок. Окно бросков («Бросок на листе», engine/ui/roll2.js) встаёт поверх листа после каждого броска;
 * проверки экранов жмут броски подряд, поэтому лоток в них выключен (APP_TRAY_OFF). Свои проверки лотка:
 * launch({ tray: true }). После броска лоток ждёт нажатия «Закрыть» или ответа (Алексей 2026-12-19);
 * APP_TRAY_STAY остался безвредным флагом старых проверок, проверка ухода — launch({ tray: true, leave: true }).
 * До броска окно ждёт кнопки «Бросить» (Алексей 2026-12-24). Проверкам, которые смотрят на итог, её жмёт сама страница,
 * как только кнопка появилась; что до нажатия кубика нет, смотрит tests/ui/roll-idle.test.js — launch({ tray: true, hold: true }).
 * Самое первое открытие приложения ждёт, пока оно целиком ляжет на телефон (engine/shell/whole.js); проверкам экранов это лишние секунды
 * на каждый чистый браузер, поэтому ожидание выключено (APP_LOAD_LATER). С ним, как у человека: launch({ whole: true }).
 * Вход через Google обязателен (engine/store/gate.js), а проверкам экранов он не нужен и Google у них нет: вход выключен
 * (APP_MUST_LOGIN = false). Как у человека: launch({ must: true }).
 * @param {{tray?: boolean, leave?: boolean, hold?: boolean, whole?: boolean, must?: boolean}} [o]
 */
export async function launch(o = {}) {
  // настоящий сервер для проверок не существует: ни запросов, ни канала звонков (WebSocket не ловится через route)
  const b = await chromium.launch({ args: ['--host-resolver-rules=MAP *.supabase.co ~NOTFOUND'] });
  if (o.tray && o.hold && o.whole && o.must) return b;
  const off = o.tray
    ? () => {
      const press = () => {
        if (!document.querySelector('.r2-layer.is-idle')) return;
        /** @type {HTMLElement|null} */ (document.querySelector('.r2-foot .r2-throw'))?.click();
      };
      new MutationObserver(press).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    }
    : () => { /** @type {any} */ (globalThis).APP_TRAY_OFF = true; };
  const ctx = b.newContext.bind(b);
  b.newContext = async (opts) => {
    const c = await ctx(opts);
    c.on('page', (p) => p.setDefaultNavigationTimeout(OPEN_MS));
    if (!(o.tray && o.hold)) await c.addInitScript(off);
    if (!o.must) await c.addInitScript(() => { /** @type {any} */ (globalThis).APP_MUST_LOGIN = false; });
    if (!o.whole) await c.addInitScript(() => { /** @type {any} */ (globalThis).APP_LOAD_LATER = true; });
    return c;
  };
  b.newPage = async (opts) => {
    const c = await b.newContext(opts);
    const p = await c.newPage();
    // как у настоящего browser.newPage: закрыл страницу — закрылся и её контекст
    p.on('close', () => { c.close().catch(() => {}); });
    return p;
  };
  return b;
}

/**
 * Собирает ошибки страницы: исключения и console.error.
 * @param {import('playwright').Page} page
 * @returns {string[]} массив, который пополняется сам
 */
export function watchErrors(page) {
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (e) => errors.push('исключение: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console.error: ' + m.text());
  });
  return errors;
}

/**
 * * Ждёт, пока приложение покажет экран (boot.js ставит data-ready="1") и уберёт экран загрузки.
 * @param {import('playwright').Page} page
 */
export async function waitReady(page) {
  await page.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 15000 });
  const ready = await page.evaluate(() => document.documentElement.dataset.ready);
  // экран загрузки (engine/shell/loader.js) уходит, когда всё готово: до этого нажатия не проходят
  if (ready === '1') await page.waitForFunction(() => !document.getElementById('boot'), null, { timeout: 30000 });
  return ready;
}

/**
 * Состояние сервис-воркера страницы: для ожидания и для сообщений об ошибке.
 * @param {import('playwright').Page} page
 */
export function workerState(page) {
  return page.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration();
    return {
      controlled: !!navigator.serviceWorker.controller,
      installing: r?.installing?.state ?? null,
      waiting: r?.waiting?.state ?? null,
      active: r?.active?.state ?? null,
    };
  });
}

/**
 * Ждёт, пока приложение целиком легло на телефон и страницей управляет сервис-воркер.
 *
 * Почему иногда нужна перезагрузка: если страница начала открываться до того, как
 * сервис-воркер включился, а её документ появился уже после его clients.claim(),
 * она остаётся без хозяина до следующего открытия. В жизни это незаметно (со
 * следующего открытия всё работает), а проверка должна это учитывать.
 * @param {import('playwright').Page} page
 */
export async function waitWorker(page) {
  const ready = await page.evaluate(
    () =>
      Promise.race([
        navigator.serviceWorker.ready.then(() => true),
        new Promise((resolve) => setTimeout(() => resolve(false), 20000)),
      ]),
  );
  if (!ready) throw new Error('Сервис-воркер не включился за 20 с: ' + JSON.stringify(await workerState(page)));
  if ((await workerState(page)).controlled) return;
  await page.reload();
  await waitReady(page);
  const st = await workerState(page);
  if (!st.controlled) throw new Error('После перезагрузки страницей не управляет сервис-воркер: ' + JSON.stringify(st));
}

/**
 * Открыть правую шторку «Умения и магия» свайпом влево и нажать в ней то, где есть текст n (лист
 * докатится сам). Так проверки находят то, что не поместилось на «Бое»: в поле действия плитки «ещё» нет
 * (Алексей 2026-12-14), всё остальное — в правой шторке. n — текст кнопки, или {css} — селектор внутри шторки.
 * @param {import('playwright').Page} page @param {string | RegExp | {css: string}} n
 */
export async function tapInMagic(page, n) {
  await page.evaluate(() => {
    const y = innerHeight / 2, x0 = innerWidth - 30, x1 = innerWidth * 0.3;
    const t = /** @type {Element} */ (document.elementFromPoint(x0, y));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
  });
  await page.locator('.mg-layer.is-open').waitFor();
  await page.waitForTimeout(400);
  const loc = (typeof n === 'object' && 'css' in n ? page.locator('.mg2 ' + n.css) : page.locator('.mg2 button', { hasText: n })).first();
  await loc.click();
}

/**
 * Открыть вкладку листа нажатием внизу (Алексей 2026-12-20): «Отыгрыш» — обратная сторона «Персонажа»,
 * «Экипировка» — «Предметов»; монетка открывается той стороной, на которой лежит, второе нажатие переворачивает.
 * @param {import('playwright').Page} page @param {string} id
 */
export async function openTab(page, id) {
  const now = () => page.getAttribute('.sheet[data-tab]', 'data-tab');
  if (await now() === id) return; // уже открыта: нажатие на монетку перевернуло бы её
  const own = page.locator(`.tabbar .tab[data-tab="${id}"]:not([hidden])`);
  const slot = ({ talk: 'char', gear: 'bag' })[/** @type {'talk'|'gear'} */ (id)] || id;
  const btn = (await own.count()) ? own : page.locator(`.tabbar .tab[data-tab="${slot}"]`);
  await btn.click();
  // открылась другая сторона монетки — второе нажатие её переворачивает (подпись меняется позже, смотрим на раздел)
  if (await now() !== id) await btn.click();
  await page.waitForFunction((id) => document.querySelector('.sheet[data-tab]')?.getAttribute('data-tab') === id, id);
}

/**
 * Стать зверем с «Боя» так, как это делает игрок: плитка «Дикий облик» → «Использовать» → зверь из списка.
 * @param {import('playwright').Page} page @param {string} creature @param {{find?: string}} [o]
 */
export async function beShape(page, creature, o = {}) {
  await page.locator('.ft-cls .ft-card', { hasText: 'Дикий облик' }).first().click();
  await page.locator('.drawer-layer.is-open .use-btn').click();
  await page.locator('.fm-c').first().waitFor();
  if (o.find) await page.fill('.gr-find', o.find);
  await page.locator(`.fm-c[data-creature="${creature}"]`).click();
  await page.locator('.pk-go').click();
  await page.locator('.fm-off').first().waitFor();
  await turned(page);
}

/**
 * Лист успокоился: живой эффект (engine/ui/live/) доиграл. Пока он ждёт или идёт, лист держит прежний вид того, что сейчас
 * сменится, поэтому числа и плитки после события смотрим после still. Ждёт и закрытия окон: открытое окно надо закрыть самим.
 * @param {import('playwright').Page} page
 */
export async function still(page) {
  await page.waitForFunction(() => !document.querySelector('.sheet[data-live], .live-fx'));
}

/**
 * Дело сделано, и окно ушло само, вместе со всеми, через которые к нему пришли (правило engine/ui/leave.js). Крестик
 * проверка здесь не ищет: нужен крестик, значит правило сломалось.
 * @param {import('playwright').Page} page
 */
export async function closedItself(page) {
  await page.waitForFunction(() => !document.querySelector('.drawer-layer .drawer.is-in') && !document.querySelector('.drawer-layer.is-open'));
}

/** Лист перевернулся и лежит: старой стороны нет, окна закрыты. @param {import('playwright').Page} page */
export async function turned(page) {
  await still(page);
  await page.waitForFunction(() => !document.querySelector('.is-old-side') && !(/** @type {HTMLElement} */ (document.querySelector('.sheet-pane')).dataset.turn));
}

/** Снять облик так, как это делает игрок: знак в шапке, «Снять облик». @param {import('playwright').Page} page */
export async function leaveShape(page) {
  await page.locator('.hero-top .fm-off').click();
  await page.locator('.drawer-layer.is-open .ask-yes', { hasText: 'Снять облик' }).click();
  await page.locator('.fm-off').waitFor({ state: 'detached' });
  await turned(page);
}

/**
 * Шторка раскрылась и встала: она раскрывается с увеличением, и мерить в ней кнопки раньше нельзя (на медленной машине
 * они ловились ещё маленькими). Раскрытие начинается через кадр после нажатия, до is-in ждать нечего.
 * @param {import('playwright').Page} page @param {string} sel что внутри шторки мерить
 */
export async function drawerStill(page, sel) {
  const box = page.locator(`.drawer.is-in ${sel}`);
  await box.waitFor();
  await box.evaluate(async (e) => {
    for (let x = /** @type {Element|null} */ (e); x; x = x.parentElement) await Promise.all(x.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => 0)));
  });
}
