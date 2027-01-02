// Стол для роботов: живое приложение в браузере, любой герой, любой экран и любой скин. Дорога к серверу героев закрыта.
// Приложение берётся из папки APP (по умолчанию своей), поэтому робот умеет играть и в прежнюю версию: так проверяют
// самого робота (exam.js). Глаза — те же, что у виртуальных телефонов (tools/phones/probe.js), всегда свои, свежие.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchClosed } from '../closed-browser.js';
import { startServer } from '../static-server.js';
import { probe } from '../phones/probe.js';

export const APP = resolve(process.env.APP || fileURLToPath(new URL('../../', import.meta.url)));
if (!existsSync(join(APP, 'engine/core/apply.js'))) throw new Error('APP не похожа на папку приложения: ' + APP);

/** Виды (скины), которые есть в этой версии: робот надевает разные, а не всегда первый. @returns {Promise<string[]>} */
export const looks = async () => ['', ...((await from('engine/ui/skin.js')).CLASS_SKINS || []).filter((/** @type {string} */ s) => existsSync(join(APP, 'skins', s, 'skin.css')))];

/** Файл той версии приложения, в которую играет робот. @param {string} p @returns {Promise<any>} */
export const from = (p) => import(pathToFileURL(join(APP, p)).href);

/** Экран: ширина, высота, палец или мышь. @type {Record<string, [number, number, boolean]>} */
export const SIZES = {
  iphone: [390, 844, true], 'iphone-safari': [390, 664, true], 'iphone-small': [375, 667, true], android: [412, 839, true], 'android-small': [360, 640, true],
  'phone-land': [844, 390, true], 'tablet-port': [820, 1180, true], 'tablet-land': [1180, 820, true], laptop: [1280, 720, false], desk: [1440, 900, false],
};

/** Случайность от зерна: то же зерно — тот же путь. @param {number} seed */
export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Герой словами: «ranger@1», «fighter/champion@5»; «ranger@1+multi» — за столом берут второй класс, «+24» — стол играет по правилам 2024. @param {string} s @returns {Promise<any>} */
export async function heroOf(s) {
  if (s.endsWith('+multi')) {
    const h = await heroOf(s.slice(0, -6)), { newHero } = await from('tests/helpers/new-hero.js');
    const rule = newHero('fighter', { house: { opt: { multi: true } } }).house;
    return { ...h, house: { ...h.house, ...rule } };
  }
  if (s.endsWith('+24')) return { ...await heroOf(s.slice(0, -3)), edition: '2024' };
  const m = /^([a-z]+)(?:\/([a-z0-9-]+))?@(\d+)$/.exec(s);
  if (!m) throw new Error('герой: класс@уровень или класс/подкласс@уровень, а не ' + s);
  const { newHero, grownHero, C } = await from('tests/helpers/new-hero.js');
  if (m[3] === '1' && !m[2]) return newHero(m[1]);
  const { leveler } = await from('engine/create/levelup.js');
  const subs = [...C.rules.subclasses.values()].filter((x) => x.cls === m[1]), sub = m[2] ? subs.find((x) => x.id === m[2]) : subs[0];
  if (!sub) throw new Error(`подклассы ${m[1]}: ${subs.map((x) => x.id).join(', ') || 'нет такого класса'}`);
  return grownHero(leveler(C.rules), sub, Number(m[3]));
}

/** Браузер и раздача файлов на один запуск робота. */
export async function openHall() {
  const server = await startServer({ root: join(APP, '..') }), browser = await launchClosed();
  return { server, browser, close: async () => { await browser.close(); await server.close(); } };
}

/**
 * Одно чистое устройство.
 * @param {Awaited<ReturnType<typeof openHall>>} hall @param {{size?: string, skin?: string, seed?: number, shots?: string}} [o]
 */
export async function openTable(hall, o = {}) {
  const [width, height, touch] = SIZES[o.size || 'iphone'];
  const ctx = await hall.browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'ru-RU', timezoneId: 'Asia/Tbilisi', serviceWorkers: 'block', reducedMotion: 'reduce' });
  // всё чужое обрывается ещё в браузере; вход через Google роботу не нужен
  const far = (/** @type {URL} */ u) => /^(https?|wss?):$/.test(u.protocol) && !['127.0.0.1', 'localhost'].includes(u.hostname);
  await ctx.route(far, (r) => r.abort());
  await ctx.routeWebSocket(far, (ws) => { ws.close().catch(() => {}); });
  await ctx.addInitScript((seed) => {
    const w = /** @type {any} */ (globalThis);
    w.APP_MUST_LOGIN = false; w.APP_LOAD_LATER = true;
    let a = seed >>> 0;
    const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
    Math.random = () => r() / 4294967296;
  }, o.seed || 1);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('dialog', (d) => d.dismiss().catch(() => {}));

  const ready = async () => {
    await page.waitForFunction(() => document.documentElement.dataset.ready && !document.getElementById('boot'), null, { timeout: 40000 });
    await page.evaluate(probe);
  };
  /** Спросить глаза. @param {string} name @param {...any} a @returns {Promise<any>} */
  const eye = async (name, ...a) => { await page.evaluate(probe); return page.evaluate(([n, a]) => /** @type {any} */ (window).__phone[n](...a), /** @type {[string, any[]]} */ ([name, a])); };
  const calm = async (ms = 3000) => { const end = Date.now() + ms; await page.waitForTimeout(60); while (Date.now() < end && (await eye('busy')).run) await page.waitForTimeout(40); };
  const press = (/** @type {number} */ x, /** @type {number} */ y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  return {
    page, ctx, ready, eye, calm, press,
    open: async (q = '') => { await page.goto(hall.server.appUrl + q); await ready(); },
    /** Нажать пальцем и сказать, что из этого вышло. @param {number} x @param {number} y @returns {Promise<{changes: number, errors: string[], swapped: string, stuck: string[]}>} */
    tap: async (x, y) => {
      const m = await eye('mark');
      await press(x, y); await calm();
      const r = await eye('since', m).catch(() => null);
      return r || { changes: 1, errors: [], swapped: '', stuck: [] };
    },
    /** Посадить героя и открыть его. @param {any} hero */
    hero: async (hero) => {
      await page.goto(hall.server.appUrl); await ready();
      const id = await page.evaluate(async ([h, skin]) => {
        const { createHero } = await import(new URL('./engine/store/session.js', document.baseURI).href);
        const x = createHero(h, { kv: localStorage, tab: sessionStorage });
        x.close();
        // вид помнит устройство, а не герой (engine/ui/skin.js)
        if (skin) { const { saveLook } = await import(new URL('./engine/ui/skin.js', document.baseURI).href); saveLook(x.id, skin); }
        return x.id;
      }, /** @type {[any, string]} */ ([hero, o.skin || '']));
      await page.goto(hall.server.appUrl + '?h=' + id); await ready(); await calm();
      return id;
    },
    /** Запись героя, как она лежит на устройстве. @param {string} id @returns {Promise<any>} */
    record: async (id) => JSON.parse(await page.evaluate((id) => localStorage.getItem('app-hero:' + id), id) || 'null')?.hero,
    /** Снимок экрана. @param {string|number} n */
    snap: async (n) => { if (o.shots) await page.screenshot({ path: `${o.shots}-${n}.png` }).catch(() => {}); },
    close: () => ctx.close(),
  };
}
/** @typedef {Awaited<ReturnType<typeof openTable>>} Table */
