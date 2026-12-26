// Живая «Партия» и второе устройство на экране (С2, 2026-12-26): друг ранен — число меняется само; под пальцем, во время
// броска и когда игрок печатает, экран не трогаем; герой, сменённый с планшета, встаёт на ту же вкладку.
// Сервер и звонки понарошку (engine/ui/learn/party-fake.js, stand/sheet/fake-socket.js), связь настоящая (engine/store/live.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} q */
async function open(q) {
  const ctx = await browser.newContext({ ...PHONES[3].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await waitReady(page);
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Друг у себя на телефоне: новые хиты или общее. @param {import('playwright').Page} page @param {{hp?: number, gp?: number}} x */
const friend = (page, x) => page.evaluate(async ({ hp, gp }) => {
  const s = /** @type {any} */ (window).partyServer, id = 'a'.repeat(32);
  if (hp !== undefined) await s.rpc('app_party_mine', { p_hero: id, p_card: { ...s.members.get(id).card, hp: [hp, 38, 0] } });
  if (gp !== undefined) await s.rpc('app_party_change', { p_hero: id, p_ch: { money: { gp }, note: 'партия нашла' } });
}, x);
const hp = (/** @type {import('playwright').Page} */ page) => page.locator('.party-m .party-hp-v b').first().innerText();
const sees = (/** @type {import('playwright').Page} */ page, /** @type {number} */ n) => page.waitForFunction((v) => document.querySelector('.party-m .party-hp-v b')?.textContent === String(v), n, { timeout: 2000 });
/** Первая карточка соратника помечена: пока метка цела, экран не перерисовывали. */
const pin = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => { /** @type {any} */ (document.querySelector('.party-m')).pinned = true; });
const pinned = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => !!/** @type {any} */ (document.querySelector('.party-m'))?.pinned);

test('друг ранен — число на «Партии» меняется само; лист не прыгает; нового нет — экран не перерисован', async () => {
  const { page, done } = await open('tab=party');
  await sees(page, 21);
  await page.waitForFunction(() => /** @type {any} */ (window).partyServer.rings.size > 0);
  await page.waitForTimeout(300);
  const y = await page.evaluate(() => { const p = /** @type {HTMLElement} */ (document.querySelector('.sheet-pane')); p.scrollTop = 200; return p.scrollTop; });
  await friend(page, { hp: 9 });
  await sees(page, 9);
  // число меняется в начале удара, а целиком «Партия» рисуется, когда удар доиграл
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 4000 });
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => document.querySelector('.sheet-pane')?.scrollTop), y);
  await pin(page);
  // друг спросил, но у него ничего не изменилось
  await page.evaluate(() => /** @type {any} */ (window).partyServer.rpc('app_party_mine', { p_hero: 'a'.repeat(32) }));
  await page.waitForTimeout(700);
  assert.equal(await pinned(page), true);
  await done();
});

test('палец на экране — «Партия» под ним не меняется; подняли — меняется', async () => {
  const { page, done } = await open('tab=party');
  await sees(page, 21);
  await page.waitForTimeout(300);
  await pin(page);
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await friend(page, { hp: 9 });
  await page.waitForTimeout(1200);
  assert.deepEqual([await pinned(page), await hp(page)], [true, '21']);
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await sees(page, 9);
  await done();
});

test('открыта «Казна»: друг нашёл золото — число в ней новое; ранили друга — видно, когда закрыли', async () => {
  const { page, done } = await open('tab=party');
  await page.locator('.party-money').click();
  const gp = page.locator('.party-coin-row[data-coin="gp"] b').first();
  assert.equal(await gp.innerText(), '137');
  await friend(page, { gp: 5 });
  await page.waitForFunction(() => document.querySelector('.party-coin-row[data-coin="gp"] b')?.textContent === '142', null, { timeout: 2000 });
  await page.evaluate(() => { /** @type {any} */ (document.querySelector('.party-coin-row')).pinned = true; });
  await friend(page, { hp: 9 });
  await page.waitForTimeout(900);
  assert.equal(await page.evaluate(() => /** @type {any} */ (document.querySelector('.party-coin-row')).pinned), true);
  assert.equal(await hp(page), '21', 'удар ждёт, пока его закрывает окно');
  await page.locator('.drawer-close').click();
  await sees(page, 9);
  await done();
});

test('игрок печатает название вещи или партии — набранное не пропадает', async () => {
  const { page, done } = await open('tab=party');
  await page.locator('.party-add').click();
  await page.locator('.drawer .party-own input').fill('Верёвка');
  await friend(page, { gp: 5, hp: 9 });
  await page.waitForTimeout(900);
  assert.equal(await page.locator('.drawer .party-own input').inputValue(), 'Верёвка');
  await done();
  const none = await open('tab=party&party=none');
  await none.page.locator('.party-box input').first().fill('Наши');
  await none.page.evaluate(() => /** @type {any} */ (document.activeElement).blur());
  await none.page.waitForTimeout(700);
  assert.equal(await none.page.locator('.party-box input').first().inputValue(), 'Наши');
  await none.done();
});

test('своя рана уходит друзьям с любой вкладки; ушли с «Партии» — телефон сервер не спрашивает', async () => {
  const { page, done } = await open('tab=party');
  await sees(page, 21);
  await page.locator('.tab[data-tab="fight"]').click();
  await page.waitForTimeout(300);
  await page.evaluate(() => { /** @type {any} */ (window).partyServer.calls.length = 0; });
  await friend(page, { hp: 9 });
  await page.waitForTimeout(700);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).partyServer.calls.length), 1, 'только сам друг');
  const left = await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; c.play({ t: 'hp.damage', n: 3 }); return c.hero.state.hp.cur; });
  await page.waitForFunction((n) => /** @type {any} */ (window).partyServer.members.get('e'.repeat(32))?.card.hp?.[0] === n
    || [.../** @type {any} */ (window).partyServer.members.values()].some((m) => m.card.hp?.[0] === n), left, { timeout: 2000 });
  await page.locator('.tab[data-tab="party"]').click();
  await sees(page, 9);
  await done();
});

/** Герой с планшета: столько хитов. @param {import('playwright').Page} page @param {number} n */
const pad = (page, n) => page.evaluate((v) => {
  const s = /** @type {any} */ (window).APP_SHEET, h = structuredClone(s.journal.hero);
  h.state.hp.cur = v;
  s.swap({ hero: h, past: [] });
}, n);
const calm = (/** @type {import('playwright').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.calm());

test('героя сменил планшет: та же вкладка, новые числа, открытая карточка на месте, «↶» чужих шагов не помнит', async () => {
  const { page, done } = await open('tab=fight');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'hp.damage', n: 1 }));
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw());
  await page.locator('.ft-undo').waitFor();
  await pad(page, 7);
  assert.equal(await page.evaluate(() => /** @type {any} */ (document.querySelector('.sheet')).dataset.tab), 'fight');
  await page.waitForFunction(() => /Хиты\s+7\s/.test(/** @type {HTMLElement} */ (document.querySelector('.sheet-pane')).innerText), null, { timeout: 4000 });
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.past.length), 0);
  // карточка для чтения открыта: лист под ней меняется, она остаётся
  await page.locator('.sheet-pane .m2-t, .sheet-pane .ft-card').first().click();
  await page.locator('.drawer').first().waitFor();
  await page.waitForTimeout(150);
  assert.equal(await calm(page), true);
  await pad(page, 5);
  assert.equal(await page.locator('.drawer').first().isVisible(), true);
  await done();
});

test('менять героя нельзя: палец на экране, набор букв, вопрос', async () => {
  const { page, done } = await open('tab=party');
  assert.equal(await calm(page), true);
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  assert.equal(await calm(page), false);
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  assert.equal(await calm(page), false, 'само нажатие приходит чуть позже');
  await page.waitForTimeout(120);
  assert.equal(await calm(page), true);
  await page.locator('.party-add').click();
  await page.locator('.drawer .party-own input').focus();
  assert.equal(await calm(page), false);
  await done();
});

test('менять героя нельзя, пока открыт бросок', async () => {
  const b = await launch({ tray: true, hold: true });
  try {
    const page = await b.newPage(PHONES[3].options);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    await waitReady(page);
    await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'roll.check', ab: 'str' }));
    await page.locator('.r2-layer').waitFor();
    assert.equal(await calm(page), false);
  } finally {
    await b.close();
  }
});
