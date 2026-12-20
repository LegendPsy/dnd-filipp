// Всплывающее окошко-уведомление (engine/ui/tabs/fight.js notice, Алексей 2026-12-20): «Использовать» у заклинания
// открывает окошко «Чем наложить», в нём же по шагам все вопросы действия (смена концентрации, на кого и прочие).

/** Открытое окошко (уходящее вверх не в счёт). */
export const NOTICE = '.app-notice:not(.is-off)';

/**
 * Нажать «Использовать» в шторке заклинания и дождаться окошка с выбором «чем наложить».
 * @param {import('playwright').Page} page @param {'click'|'tap'} [how]
 */
export async function openUse(page, how = 'click') {
  if (await page.locator(`${NOTICE} .slot-pick`).count()) return;
  const use = page.locator('.drawer .tk-cast > .go').first();
  if (how === 'tap') await use.tap(); else await use.click();
  await page.locator(`${NOTICE} .slot-pick`).waitFor();
}
