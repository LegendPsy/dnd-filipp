// Окно броска «Бросок на листе» (engine/ui/roll2.js) в проверках: бросить кубик рукой и дождаться итога.
// Бросок начинается с кнопки, которая говорит, что полетит: «Бросить 1к20 + 6» (.r3-go), на карточке описания или в окне.
// Проверки идут в режиме «Бросаю сам» (адрес …&roll=self): «Бросить» кладёт кубик в руку, игрок бросает его пальцем.

/** Окно ждёт кнопки «Бросить»: кубика на экране ещё нет. @param {import('playwright').Page} page */
export async function idleRoll(page) {
  await page.waitForSelector('.r2-foot .r3-go', { timeout: 15000 });
}

/** Нажать «Бросить», если бросок её ждёт. @param {import('playwright').Page} page */
export async function pressThrow(page) {
  await page.waitForFunction(() => document.querySelector('.r2-foot .r3-go') || /** @type {any} */ (window).APP_TRAY?.holding || /** @type {any} */ (window).APP_TRAY?.busy, null, { timeout: 15000 });
  await page.evaluate(() => /** @type {HTMLElement|null} */ (document.querySelector('.r2-foot .r3-go'))?.click());
}

/** Кубики в руке, рука их уже донесла. @param {import('playwright').Page} page @param {number} [n] сколько именно */
export async function inHand(page, n = 0) {
  await pressThrow(page);
  await page.waitForFunction((n) => {
    const t = /** @type {any} */ (window).APP_TRAY;
    if (!t?.holding || t.dice.some((/** @type {any} */ d) => d.state === 'in')) return false;
    const k = t.dice.filter((/** @type {any} */ d) => d.state === 'hand').length;
    return n ? k === n : k > 0;
  }, n, { timeout: 15000 });
}

/** Нажать по полю — рука бросает; дождаться нового итога под кубиком. @param {import('playwright').Page} page */
export async function throwDice(page) {
  await inHand(page);
  const was = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
  const st = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.r2-stage').boundingBox());
  await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.6);
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, was, { timeout: 30000 });
}

/** Окно броска ушло. @param {import('playwright').Page} page */
export async function rollGone(page) {
  // стекло и кубики уходят за 0,26 с, число переезжает на своё место в листе за 0,42 с: до этого место в листе спрятано
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden && !document.querySelector('.tray-fly'), null, { timeout: 15000 });
}
