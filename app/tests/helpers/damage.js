// Общее для проверок 13 видов урона на стенде в браузере (tests/body/damage-*.test.js, план 4.8, строка B3):
//  — каждый вид: удар по карточке рисует свой ответ, все нарисованные точки
//    светлые; потом холст спрятан, тени текста сняты, тела на месте, мир
//    спит, сцена совпадает с исходной до пикселя;
//  — только светлое на экране: без движения (рисунки видны, тела стоят)
//    ни один тёмный пиксель сцены не потемнел ни от одного вида;
//  — кубик: после удара каждым видом грань та же, что выдало ядро;
//  — лёд на кубике: корка держится картинкой без кадров, на перебросе
//    лопается, и грань = новому значению ядра;
//  — скорость: слабый Android (процессор ×4), «Все» — не больше 5% долгих кадров
//    (на медленной машине: не хуже опорной версии, tests/helpers/speed-ref.js).
// Проверки разложены по нескольким файлам, чтобы на GitHub они шли одновременно
// на разных машинах (app/tools/test-part.js); сами проверки от этого не меняются.
import { before, after } from 'node:test';
import { startServer } from './server.js';
import { launch } from './browser.js';
import { PHONES } from './phones.js';

/**
 * Свой сервер и свой браузер на файл проверок: поднимаются перед первой
 * проверкой файла, закрываются после последней.
 */
export function useStand() {
  const stand = {
    /** @type {import('playwright').Browser} */ browser: /** @type {any} */ (null),
    /** Адрес стенда. */ url: '',
    /** 13 видов урона по порядку. @type {string[]} */ order: [],
  };
  /** @type {Awaited<ReturnType<typeof startServer>> | undefined} */ let server;
  before(async () => {
    server = await startServer();
    stand.browser = await launch();
    stand.url = server.appUrl + 'stand/';
    stand.order = [...(await import('../../engine/body/react.js')).DAMAGE_ORDER];
  });
  after(async () => {
    await stand.browser?.close();
    await server?.close();
  });
  return stand;
}

export const iphone = () => PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];
/**
 * Экран айфона, но плотность 1: для длинных серий ударов. Программный WebGL
 * в проверках на плотности 3 рисует кадр в 9 раз дольше, а здесь важно не
 * качество картинки, а что она не тускнеет и чёткость не падает.
 */
export const light = () => ({ viewport: iphone().options.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });

/** @param {import('playwright').Page} page @param {number} ms */
export const advance = (page, ms) => page.evaluate((d) => /** @type {any} */ (window).__stand.clock.advance(d), ms);

/** @param {import('playwright').Page} page */
export const sceneShot = (page) => page.locator('#scene').screenshot();

/**
 * Прожить время, пока мир не уснёт и холст не угаснет.
 * @param {import('playwright').Page} page
 */
export async function settle(page, max = 6000) {
  for (let t = 0; t <= max; t += 100) {
    await advance(page, 100);
    const done = await page.evaluate(() => {
      const s = /** @type {any} */ (window).__stand;
      return !s.world.awake && !s.strikes.busy && !s.dice.busy;
    });
    if (done) return t + 100;
  }
  throw new Error(`не успокоилось за ${max} мс`);
}

/**
 * Что сейчас на холстах «над» (2D и WebGL): сколько точек нарисовано и
 * сколько из них тёмные. overlay.pixels() отдаёт цвет без премультипликации
 * (WebGL поверх 2D): светлость считаем по самому яркому каналу, только у
 * заметных точек (прозрачность больше 25%).
 * @param {import('playwright').Page} page
 */
export const overlayInk = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let drawn = 0;
    let dark = 0;
    let worst = 255;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 64) continue;
      drawn++;
      const m = Math.max(px[i], px[i + 1], px[i + 2]);
      if (m < 140) dark++;
      worst = Math.min(worst, m);
    }
    return { drawn, dark, worst };
  });

/** Оба холста «над» спрятаны. @param {import('playwright').Page} page */
export const canvasesHidden = (page) =>
  page.evaluate(() => [...document.querySelectorAll('.fx-over, .fx-over-gl')].every((c) => /** @type {HTMLElement} */ (c).style.visibility === 'hidden'));

/** Где карточка «Ловкость» в мире (точка удара). @param {import('playwright').Page} page */
export const dexPoint = (page) =>
  page.evaluate(() => {
    const b = /** @type {any} */ (window).__stand.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
    return { x: b.rect.x + b.rect.w * 0.55, y: b.rect.y + b.rect.h * 0.4 };
  });


/**
 * Яркость нарисованного сейчас: сколько ярких точек (самый яркий канал > 200, заметные).
 * @param {import('playwright').Page} page
 */
export const overlayHot = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let hot = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 150 && Math.max(px[i], px[i + 1], px[i + 2]) > 200) hot++;
    return hot;
  });

/**
 * Сколько света нарисовано сейчас: сумма яркости (самый яркий канал) с прозрачностью.
 * Устойчивее числа ярких точек: у яда и кислоты их мало, и они скачут от удара к удару.
 * @param {import('playwright').Page} page
 */
export const overlayLight = (page) =>
  page.evaluate(() => {
    const px = /** @type {any} */ (window).__stand.strikes.overlay.pixels().data;
    let e = 0;
    for (let i = 0; i < px.length; i += 4) e += (Math.max(px[i], px[i + 1], px[i + 2]) * px[i + 3]) / 65025;
    return Math.round(e);
  });
