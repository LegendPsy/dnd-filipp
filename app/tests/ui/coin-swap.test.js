// Обмен монет перетаскиванием (coin-board.js): кошелёк и общая казна, одна доска.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { rate } from '../../engine/ui/coin-board.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} tab @param {any} [phone] */
async function open(tab, phone = PHONES[3].options) {
  const ctx = await browser.newContext({ ...phone, hasTouch: true }), page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  assert.equal(await waitReady(page), '1');
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const coin = (/** @type {string} */ k) => `.drawer.is-in .cb-coin[data-k="${k}"]`;
/** Протащить пальцем. @param {import('playwright').Page} page @param {string} from @param {string} to */
async function drag(page, from, to) {
  const mid = async (/** @type {string} */ sel) => { const b = /** @type {any} */ (await page.locator(sel).boundingBox()); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const [x0, y0] = await mid(from), [x1, y1] = await mid(to), cdp = await page.context().newCDPSession(page);
  const touch = (/** @type {any} */ type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', x0, y0);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await page.waitForTimeout(16); }
  const say = await page.locator('.cb-say').evaluate((e) => ({ t: e.textContent, over: e.scrollHeight - e.clientHeight }));
  assert.ok(say.over <= 1, `слова не помещаются над монетами: ${say.t}`);
  assert.ok(Math.abs((await mid(to))[1] - y1) < 1, 'строки стоят на месте, пока монеты в руке');
  await touch('touchEnd');
}
/** Окно доехало и стоит: до этого палец попал бы мимо. @param {import('playwright').Page} page */
const stands = (page) => page.evaluate(async () => {
  const y = () => Math.round(document.querySelector('.drawer.is-in .cb')?.getBoundingClientRect().top ?? -1);
  for (let was = y(), same = 0, all = 0; same < 10 && all < 400; all++) { await new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 16)); }); const now = y(); same = now > 0 && now === was ? same + 1 : 0; was = now; }
});
const calm = (/** @type {import('playwright').Page} */ page) => page.waitForFunction(() => !document.querySelector('.sb-air'));
const slide = (/** @type {import('playwright').Page} */ page, /** @type {number} */ n) => page.locator('.cb-range').evaluate((e, v) => { /** @type {any} */ (e).value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, n);

test('курс: сколько монет идёт за раз', () => {
  assert.deepEqual(rate('pp', 'gp'), { give: 1, get: 10 });
  assert.deepEqual(rate('ep', 'gp'), { give: 2, get: 1 });
  assert.deepEqual(rate('ep', 'sp'), { give: 1, get: 5 });
  assert.deepEqual(rate('cp', 'pp'), { give: 1000, get: 1 });
});

for (const [name, phone] of /** @type {[string, any][]} */ ([['обычный телефон', PHONES[3].options], ['узкий 320', { viewport: { width: 320, height: 568 } }], ['360', { viewport: { width: 360, height: 740 } }]])) {
  test(`кошелёк, ${name}: монеты столбиком, обмен, остаток, ползунок, «Отменить» и «↶»`, async () => {
    const { page, done } = await open('bag', phone);
    const money = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money);
    await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx, m = c.hero.bag.money || {}, to = /** @type {any} */ ({ ep: 487, gp: 15, cp: 37 }); c.play({ t: 'money.add', ...Object.fromEntries(['pp', 'gp', 'ep', 'sp', 'cp'].map((k) => [k, (to[k] || 0) - (m[k] || 0)])) }); c.redraw(); });
    // буквы у телефонов разной ширины: на узких берём широкие, названия обязаны войти и с ними
    if (name !== 'обычный телефон') await page.addStyleTag({ content: ".cb .step-w { font-family: 'DejaVu Sans', Verdana, sans-serif !important; }" });
    await page.locator('.b2-money').click();
    await page.locator(coin('ep')).waitFor();
    await stands(page);
    const x = await page.locator('.cb-coin').evaluateAll((l) => l.map((b) => { const r = b.getBoundingClientRect(), w = document.createRange(); w.selectNodeContents(/** @type {Element} */ (b.querySelector('.step-w'))); const t = w.getBoundingClientRect(); return { ic: Math.round(/** @type {Element} */ (b.querySelector('.bg-cn-ic')).getBoundingClientRect().left), v: Math.round(/** @type {Element} */ (b.querySelector('.step-v')).getBoundingClientRect().left), out: t.left < r.left - .5 || t.right > r.right + .5 }; }));
    assert.equal(new Set(x.map((a) => a.ic)).size, 1, 'монеты одним столбиком');
    assert.equal(new Set(x.map((a) => a.v)).size, 1, 'числа одним столбиком');
    assert.deepEqual(x.filter((a) => a.out), [], 'название не вылезает из плитки');
    const past = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.past.length);
    await drag(page, coin('ep'), coin('gp'));
    await calm(page);
    assert.deepEqual(await money(), { ep: 1, gp: 258, cp: 37 }, 'нечётная монета осталась');
    await slide(page, 100);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money.gp === 115);
    assert.deepEqual(await money(), { ep: 287, gp: 115, cp: 37 });
    assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.past.length), past + 1, 'это всё ещё один шаг');
    assert.equal(await page.locator('.cb').count(), 1, 'окно на месте');
    await page.locator('.cb-undo').click();
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money.ep === 487);
    assert.deepEqual(await money(), { ep: 487, gp: 15, cp: 37 });
    assert.equal(await page.locator('.cb').count(), 1);
    // не хватает на одну: обмена нет, сказано, сколько нужно
    await drag(page, coin('cp'), coin('gp'));
    await calm(page);
    assert.match(await page.locator('.cb-say').innerText(), /Нужно 100 медных на одну золотую, а у вас 37/);
    // двумя нажатиями
    await page.locator(coin('gp')).click();
    await page.locator(coin('sp')).click();
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money.sp === 150);
    await calm(page);
    // после обмена было что-то ещё: ползунок правит обмен, а чужой шаг не отменяет
    await page.evaluate(() => { /** @type {any} */ (window).APP_SHEET.ctx.stay('проверка', () => /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'hp.damage', n: 1 })); });
    const hp = await page.evaluate(() => JSON.stringify(/** @type {any} */ (window).APP_SHEET.journal.hero.state.hp));
    await slide(page, 5);
    await page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money.sp === 50);
    assert.deepEqual(await money(), { ep: 487, gp: 10, sp: 50, cp: 37 });
    assert.equal(await page.evaluate(() => JSON.stringify(/** @type {any} */ (window).APP_SHEET.journal.hero.state.hp)), hp);
    await done();
  });
}

test('казна: тот же обмен одним действием через почту, кошелёк не тронут; нет связи — монеты вернулись и дойдут сами', async () => {
  const { page, done } = await open('party');
  const all = () => page.evaluate(() => { const w = /** @type {any} */ (window), p = w.partyServer.parties.get('K7M4PX'); return { p: { ...p.money }, mine: { ...w.APP_SHEET.journal.hero.bag.money }, log: p.log.length, top: p.log[0]?.what }; });
  const was = await all();
  await page.locator('.party-money').click();
  await page.locator(coin('gp')).waitFor();
  await stands(page);
  assert.match(await page.locator(coin('gp')).innerText(), /у вас/);
  await drag(page, coin('gp'), coin('sp'));
  await page.locator('.cb-range').waitFor();
  await calm(page);
  let now = await all();
  assert.deepEqual([now.p.gp || 0, now.p.sp || 0, now.log], [0, (was.p.sp || 0) + was.p.gp * 10, was.log + 1]);
  assert.match(now.top, /обмен в казне: \d+ золот\S+ на .*серебр/);
  assert.deepEqual(now.mine, was.mine);
  await slide(page, 3);
  await page.waitForFunction((g) => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').money.gp === g, was.p.gp - 3);
  await page.waitForFunction(() => /обмен исправлен/.test(/** @type {any} */ (window).partyServer.parties.get('K7M4PX').log[0].what));
  await page.locator('.cb-undo:visible').click();
  await page.waitForFunction((g) => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').money.gp === g, was.p.gp);
  await page.locator('.cb-hint').waitFor();
  now = await all();
  assert.deepEqual(now.p, was.p);
  await page.evaluate(() => { /** @type {any} */ (window).partyServer.off = true; });
  await drag(page, coin('gp'), coin('sp'));
  await page.waitForFunction(() => /Обмен дойдёт сам/.test(document.querySelector('.cb-say')?.textContent || ''), null, { timeout: 15000 });
  assert.equal(await page.locator(coin('gp')).isDisabled(), true, 'пока ждёт, второй раз не обменять');
  await page.evaluate(() => { /** @type {any} */ (window).partyServer.off = false; });
  await page.waitForFunction(() => !/** @type {any} */ (window).partyServer.parties.get('K7M4PX').money.gp, null, { timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector('.party-wait'), null, { timeout: 9000 });
  assert.equal((await all()).p.sp, (was.p.sp || 0) + was.p.gp * 10, 'дошло один раз');
  await page.waitForFunction(() => /** @type {any} */ (document.querySelector('.cb-coin[data-k="sp"]'))?.disabled === false);
  await done();
});

for (const [name, size] of /** @type {[string, any][]} */ ([['телефон', undefined], ['ноутбук', { viewport: { width: 1280, height: 720 }, isMobile: false }]])) {
  test(`казна, ${name}: отменить поздно — отказ сказан один раз и входит в своё место, окно не прыгает (ВП-50, ВП-55)`, async () => {
    const { page, done } = await open('party', size);
    await page.locator('.party-money').click();
    await page.locator(coin('gp')).waitFor();
    await stands(page);
    const box = () => page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.drawer.is-in')).getBoundingClientRect(); return [r.left, r.width].map(Math.round); });
    const was = await box();
    await drag(page, coin('gp'), coin('sp'));
    await page.locator('.cb-undo:visible').waitFor();
    await calm(page);
    await page.evaluate(() => { const p = /** @type {any} */ (window).partyServer.parties.get('K7M4PX'); p.money.sp = 1; p.rev++; });
    await page.locator('.cb-undo:visible').click();
    await page.waitForFunction(() => /в казне столько уже нет/.test(document.querySelector('.cb-say')?.textContent || ''));
    await page.waitForTimeout(400);
    assert.deepEqual(await page.locator('.party-net').allInnerTexts(), [], 'второй раз не сказано');
    assert.ok(await page.locator('.cb-say').evaluate((e) => e.scrollHeight <= e.clientHeight + 1), 'слова не лезут на монеты');
    assert.deepEqual(await box(), was);
    await page.locator('.party-coin-row[data-coin="cp"] .k-step', { hasText: '−1' }).first().click();
    await page.waitForFunction(() => !/Не вышло/.test(document.querySelector('.cb-say')?.textContent || ''));
    await page.locator('.party-coin-row[data-coin="cp"] .k-step:enabled').first().waitFor();
    // «Отменить» удалась: окно тоже на месте
    await drag(page, coin('sp'), coin('cp'));
    await page.locator('.cb-undo:visible').waitFor();
    await calm(page);
    await page.locator('.cb-undo:visible').click();
    await page.locator('.cb-hint').waitFor();
    await page.waitForTimeout(400);
    assert.deepEqual(await box(), was);
    await done();
  });
}
