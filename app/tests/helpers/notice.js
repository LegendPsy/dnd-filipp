// Как в проверках накладывают заклинание. Есть бросок (атака, урон, лечение) — всё на карточке описания: круг ячейки
// (.r3-ways), усиления и кнопка «Бросить …» (.r3-go), 2026-12-25. Броска нет («Щит», «Невидимый слуга») — окошко ниже.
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

/**
 * Наложить заклинание с броском с его карточки: выбрать круг ячейки и нажать «Бросить …».
 * @param {import('playwright').Page} page @param {number} [lvl] круг ячейки; нет — как стоит @param {'click'|'tap'} [how]
 */
export async function castRoll(page, lvl, how = 'click') {
  const go = page.locator('.drawer .r3-row .r3-go').first();
  await go.waitFor();
  const way = page.locator(`.drawer .r3-ways .slot-tile[data-lvl="${lvl}"]`);
  // круг один — выбирать не из чего, ряда кругов на карточке нет
  if (lvl && await way.count()) await way[how]();
  await go[how]();
}
