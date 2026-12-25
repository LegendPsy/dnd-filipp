// Правая шторка «Умения и магия» в проверках. Своей кнопки у неё нет (Алексей 2026-12-24: «для этого есть шторка»),
// жест проверяет magic2.test.js; остальные открывают её сразу.

/** @param {import('playwright').Page} page */
export async function openRight(page) {
  await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.magic.open());
  await page.locator('.mg2-layer.is-open').waitFor();
  // шторка ещё въезжает: нажатие по плитке в этот миг заставило бы браузер проверки прокрутить лист вбок
  await page.waitForTimeout(450);
}

/** Открыть книгу заклинаний: «Запасы» → «Книга заклинаний» → закладка круга.
 * @param {import('playwright').Page} page @param {number} [lvl] круг */
export async function openSpellBook(page, lvl) {
  await page.locator('.foot-stocks:visible').click();
  await page.locator('.drawer-layer .p2-st[data-res^="own-book-"]').click();
  await page.locator('.drawer .bk-open').waitFor();
  if (lvl) await page.locator('.drawer .bk-tab').nth(lvl - 1).click();
}

/** Запись в открытой книге; толстую книгу листает, пока запись не покажется.
 * @param {import('playwright').Page} page @param {string} spell @param {number} lvl круг */
export async function bookLine(page, spell, lvl) {
  await openSpellBook(page, lvl);
  const row = page.locator(`.drawer .bk-ln[data-spell="${spell}"]`);
  for (let i = 0; i < 12 && !(await row.count()); i++) await page.locator('.drawer .bk-turn').last().click();
  return row;
}
