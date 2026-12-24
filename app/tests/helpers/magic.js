// Правая шторка «Умения и магия» в проверках. Своей кнопки у неё нет (Алексей 2026-12-24: «для этого есть шторка»),
// жест проверяет magic2.test.js; остальные открывают её сразу.

/** @param {import('playwright').Page} page */
export async function openRight(page) {
  await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.magic.open());
  await page.locator('.mg2-layer.is-open').waitFor();
  // шторка ещё въезжает: нажатие по плитке в этот миг заставило бы браузер проверки прокрутить лист вбок
  await page.waitForTimeout(450);
}
