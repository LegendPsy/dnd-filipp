// Свет на нажатом не остаётся там, где нажатого уже нет (снимок Алексея 2026-12-25): открыл компоненты строкой
// «Положите компонент», положил — строка с листа ушла, а рамка светила на полке «Оружие и доспехи».
// Здесь же: яд без названия снимается (раньше на экране выходило «поле «by» должно быть str»).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const IPHONE = PHONES.find((p) => p.file === 'iphone-14') ?? PHONES[0];

async function openSheet(/** @type {string} */ query) {
  const ctx = await browser.newContext({ ...IPHONE.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?${query}`);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}

test('компонент положили, строка ушла — рамки на старом месте нет', async () => {
  const { ctx, page, errors } = await openSheet('tab=bag&hero=wiz20');
  await page.locator('.b2-comp').tap();
  await page.locator('.drawer.is-in').waitFor();
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.card-spot').count(), 1, 'пока строка на месте, она на свету');
  // положить всё, чего не хватает
  for (let i = 0; i < 30 && await page.locator('.b2-comp').count(); i++) {
    await page.locator('.drawer.is-in [data-spell]:not(.is-have)').first().tap();
    await page.getByRole('button', { name: 'Уже есть, положить в сумку' }).tap();
    await page.locator('.drawer.is-in [data-spell]').first().waitFor();
    await page.waitForTimeout(350);
  }
  assert.equal(await page.locator('.b2-comp').count(), 0);
  assert.equal(await page.locator('.card-spot').count(), 0, 'рамка не осталась на чужом месте');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Яды и болезни»: яд без названия снимается, служебных слов нет', async () => {
  const { ctx, page, errors } = await openSheet('tab=fight&hero=druid');
  await page.locator('.foot-cond').tap();
  await page.getByRole('button', { name: 'Яды и болезни' }).tap();
  await page.getByRole('button', { name: 'Записать', exact: true }).tap();
  // применил — окна закрылись сами; открываем заново и снимаем
  await page.waitForFunction(() => !document.querySelector('.drawer'));
  await page.locator('.foot-cond').tap();
  await page.getByRole('button', { name: 'Яды и болезни' }).tap();
  await page.getByRole('button', { name: 'Снять', exact: true }).tap();
  await page.getByText('Сейчас на вас нет ни яда, ни болезни.').waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});
