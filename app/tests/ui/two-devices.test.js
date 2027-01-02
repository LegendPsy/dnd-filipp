// Сохранность героя на виду у игрока: «Отменить» помнит шаги после перезапуска (СД-7), соседняя закладка берёт сделанное здесь (ЛМ-6),
// герой из более новой версии говорит, что он только для просмотра (СД-8), «Отменить» после казны не стирает молча прошлый ход (ПТ-4),
// одинаковые вещи лежат стопкой (ПТ-6), испорченная карточка друга не закрывает «Партию» (СД-12).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Приложение с героем на телефоне, без сервера. @param {any} [patch] что поменять в записи */
async function app(patch) {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (ws) => { ws.close().catch(() => {}); });
  const page = await ctx.newPage(), all = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  const id = await page.evaluate(async ([h, patch]) => {
    // @ts-ignore: адрес внутри страницы
    const { createHero } = await import('./engine/store/session.js');
    const s = createHero(h, { kv: localStorage, tab: sessionStorage });
    s.close();
    const k = 'app-hero:' + s.id, rec = JSON.parse(localStorage.getItem(k) || '');
    localStorage.setItem(k, JSON.stringify({ ...rec, hero: { ...rec.hero, ...patch } }));
    return s.id;
  }, [SORC5, patch || {}]);
  const go = async (/** @type {import('playwright').Page} */ p = page) => { await p.goto(`${server.appUrl}?h=${id}`); await waitReady(p); };
  await go();
  return { ctx, page, go, errors: () => all.filter((x) => !/ERR_FAILED|WebSocket/.test(x)), rec: () => page.evaluate((k) => JSON.parse(localStorage.getItem('app-hero:' + k) || ''), id) };
}
/** @param {import('playwright').Page} page */
const hp = async (page) => Number((await page.locator('.vit-hp').first().innerText()).match(/\d+/)?.[0]);
/** @param {import('playwright').Page} page @param {number} n */
async function hurt(page, n) {
  await page.locator('.vit-hp').first().click();
  await page.locator('.fld-num').first().fill(String(n));
  await page.locator('button', { hasText: 'Записать урон' }).click();
  await page.waitForTimeout(500);
  // у чародея есть чем ответить на рану: окно ждёт, закрываем
  if (await page.locator('.drawer-close:visible').count()) await page.locator('.drawer-close:visible').first().click();
  await page.waitForTimeout(500);
}

test('СД-7: после перезапуска «Отменить» возвращает прошлый ход', async () => {
  const a = await app(), was = await hp(a.page);
  await hurt(a.page, 7);
  assert.equal(await hp(a.page), was - 7);
  await a.go();
  assert.equal(await hp(a.page), was - 7);
  await a.page.locator('.tab[data-tab="fight"]').click();
  await a.page.locator('.ft-undo').click();
  await still(a.page);
  assert.equal(await hp(a.page), was);
  assert.equal((await a.rec()).past.length, 0);
  assert.deepEqual(a.errors(), []);
  await a.ctx.close();
});

test('ЛМ-6: две закладки — сделанное в одной сразу видно в другой, ничего не стирается', async () => {
  const a = await app(), was = await hp(a.page);
  const b = await a.ctx.newPage();
  await a.go(b);
  const play = b.locator('button:visible', { hasText: 'Играю на сессии' });
  await Promise.race([play.waitFor(), b.locator('.vit-hp').first().waitFor()]);
  if (await play.count()) await play.click();
  await hurt(a.page, 5);
  await b.waitForFunction((n) => document.querySelector('.vit-hp')?.textContent?.includes(String(n)), was - 5, { timeout: 5000 });
  await hurt(b, 2);
  await a.page.waitForFunction((n) => document.querySelector('.vit-hp')?.textContent?.includes(String(n)), was - 7, { timeout: 5000 });
  const rec = await a.rec();
  assert.deepEqual([rec.hero.state.hp.cur, rec.past.length], [was - 7, 2]);
  assert.deepEqual(a.errors(), []);
  await a.ctx.close();
});

test('СД-8: герой из более новой версии — сказано сразу, есть «Обновить приложение», запись цела', async () => {
  const a = await app({ fmt: 99 });
  assert.match(await a.page.locator('.ask-s').innerText(), /новая версия приложения.*только смотреть/);
  await a.page.locator('.ask-go', { hasText: 'Обновить приложение' }).waitFor();
  await a.page.screenshot({ path: join(OUT_DIR, 'two-newer.png') });
  const before = await a.rec();
  await a.page.locator('.ask-look').click();
  await a.page.locator('.vit-hp').first().waitFor();
  await hurt(a.page, 3);
  assert.deepEqual(await a.rec(), before);
  assert.deepEqual(a.errors(), []);
  await a.ctx.close();
});

test('СД-6: играли на двух устройствах сразу — окно показывает, чем листы отличаются; второй берут, «Отменить» возвращает свой', async () => {
  for (const take of [true, false]) {
    const a = await app(), was = await hp(a.page);
    await hurt(a.page, 7);
    await a.page.evaluate(async () => {
      const k = Object.keys(localStorage).find((x) => x.startsWith('app-hero:')) || '', id = k.slice(9), { hero } = JSON.parse(localStorage.getItem(k) || '');
      const { log, ...h } = hero, t = Date.now();
      h.state = { ...h.state, hp: { ...h.state.hp, cur: 12 }, cond: [{ id: 'poisoned' }] };
      h.bag = { ...h.bag, money: { gp: 40 }, items: [...h.bag.items, { uid: 'z1', id: 'potion-of-healing', n: 2 }] };
      localStorage.setItem('app-fork:' + id, JSON.stringify([{ hero: h, at: t, wrote: t - 25 * 60000, mine: t - 5 * 60000 }]));
    });
    await a.go();
    const ask = a.page.locator('.app-notice-card');
    await ask.waitFor();
    await still(a.page);
    const text = (await ask.innerText()).replace(/\s+/g, ' ');
    assert.match(text, new RegExp(`Хиты ${was - 7} из 32 12 из 32`));
    assert.match(text, /Состояния нет Отравлен/);
    assert.match(text, /Монеты 15 золотых 40 золотых/);
    assert.match(text, /Вещи, которых нет в другом нет Зелье лечения \(2\)/);
    assert.doesNotMatch(text, /Ячейки/);
    await a.page.screenshot({ path: join(OUT_DIR, 'two-which.png') });
    await ask.locator('button', { hasText: take ? 'Взять другой' : 'Оставить этот' }).click();
    await a.page.waitForTimeout(1500);
    if (take) await a.page.screenshot({ path: join(OUT_DIR, 'two-taken.png') });
    assert.equal(await hp(a.page), take ? 12 : was - 7);
    assert.equal(await a.page.evaluate(() => Object.keys(localStorage).some((x) => x.startsWith('app-fork:'))), false);
    if (take) {
      await a.page.locator('.tab[data-tab="fight"]').click();
      await a.page.locator('.ft-undo').click();
      await still(a.page);
      assert.equal(await hp(a.page), was - 7);
    }
    await a.go();
    await a.page.waitForTimeout(1200);
    assert.equal(await ask.count(), 0);
    assert.deepEqual(a.errors(), []);
    await a.ctx.close();
  }
});

/** Стенд с партией понарошку. @param {string} tab */
async function stand(tab) {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?right=party&tab=${tab}`);
  await waitReady(page);
  return { ctx, page, errors, hero: () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero) };
}

test('ПТ-4: монета в казну, потом «Отменить» — прошлый ход цел и сказано почему; второе нажатие его отменяет', async () => {
  const { ctx, page, errors, hero } = await stand('party');
  await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; c.play({ t: 'money.add', gp: 5 }); c.play({ t: 'hp.damage', n: 2 }); c.redraw(); });
  const was = await hero();
  await page.locator('.party-money').click();
  await page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+1' }).first().click();
  await page.waitForFunction((n) => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.money.gp === n - 1, was.bag.money.gp);
  await page.locator('.drawer-close').click();
  await page.locator('.tab[data-tab="fight"]').click();
  await page.locator('.ft-undo').click();
  await page.locator('.drawer', { hasText: 'Последним вы меняли общее партии' }).waitFor();
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'two-undo-party.png') });
  assert.deepEqual([(await hero()).state.hp.cur, (await hero()).bag.money.gp], [was.state.hp.cur, was.bag.money.gp - 1]);
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(400);
  await page.locator('.ft-undo').click();
  await page.waitForFunction((n) => /** @type {any} */ (window).APP_SHEET.journal.hero.state.hp.cur === n + 2, was.state.hp.cur);
  assert.equal((await hero()).bag.money.gp, was.bag.money.gp - 1, 'монета осталась в казне');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('СД-12: у друга испорчена карточка — остальные, казна и запасы на месте', async () => {
  const { ctx, page, errors } = await stand('char');
  await page.evaluate(() => {
    const all = [.../** @type {any} */ (window).partyServer.members.values()].filter((m) => m.code === 'K7M4PX');
    const c = all[1].card;
    Object.assign(c, { cond: [null, 5], hp: 'много', eff: [null], money: null, langs: {}, conc: {} });
  });
  await page.locator('.tab[data-tab="party"]').click();
  await page.locator('.party-money').waitFor();
  assert.equal(await page.locator('.party-m').count(), 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});
