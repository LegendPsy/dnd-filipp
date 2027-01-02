// ПЕРЕДАТЬ ВЕЩЬ ДРУГУ на настоящем листе (Алексей 2026-12-28): из карточки вещи и из окна друга, «Вернуть», «Вам передали».
// Что вещь не двоится и не пропадает — tests/store/hand.test.js и tests/sql/server.test.js. Сервер понарошку.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @typedef {import('playwright').Page} Page */
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

const IVELA = 'a'.repeat(32), ME = 'f'.repeat(32);
const RING = { uid: 'z1', name: 'Медное кольцо', note: 'Тёплое.', hid: true }, NEEDLES = { uid: 'z2', name: 'Иглы', n: 3 }, SACK = [{ uid: 'z3', name: 'Мешок' }, { uid: 'z4', name: 'Камень', in: 'z3' }];

/** @param {string} q @param {any} [size] */
async function open(q, size, more = /** @type {any[]} */ ([])) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true, ...size });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, { ...FIXTURE.hero, bag: { ...FIXTURE.hero.bag, items: [RING, NEEDLES, ...more] } });
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  await waitReady(page);
  // какие эффекты сыграли
  await page.evaluate(() => {
    const all = /** @type {any} */ (window).PLAYED = new Set(), note = () => { const k = document.querySelector('.live-fx') && /** @type {HTMLElement | null} */ (document.querySelector('.sheet'))?.dataset.live; if (k) all.add(k); };
    new MutationObserver(note).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-live'] });
  });
  return { page, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
/** Эффект сыграл и ничего после себя не оставил. @param {Page} page @param {string} id */
const played = async (page, id) => {
  await still(page);
  assert.ok(await page.evaluate((id) => /** @type {any} */ (window).PLAYED.has(id), id), id + ' не сыграл');
  const left = await page.evaluate(() => [...document.querySelectorAll('.sheet-pane .ft-card, .party-tab section, .party-tab .row, .party-sent *, .tabbar .tab')]
    .filter((n) => { const s = /** @type {HTMLElement} */ (n).style; return s.opacity || s.transform || n.getAnimations().some((a) => a.playState === 'running' && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)); }).map((n) => n.className));
  assert.deepEqual(left, [], 'следы эффекта ' + id);
};
/** Мои вещи: название и сколько. @param {Page} page */
const bag = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items.map((/** @type {any} */ x) => `${x.name} ${x.n ?? 1}`).sort());
/** Что друг видит в пути. @param {Page} page @param {string} [id] */
const mailOf = (page, id = IVELA) => page.evaluate(async (id) => (await /** @type {any} */ (window).partyServer.rpc('app_party_mine', { p_hero: id })).data.mail, id);
/** @param {Page} page @param {string} id @param {any} ch @param {string} op */
const friend = (page, id, ch, op) => page.evaluate(async ([id, ch, op]) => (await /** @type {any} */ (window).partyServer.rpc('app_party_change', { p_hero: id, p_ch: ch, p_op: op })).data, /** @type {[string, any, string]} */ ([id, ch, op]));

test('из карточки вещи: неизученное кольцо уходит к Ивеле целиком; «Вернуть» возвращает', async () => {
  const { page, done } = await open('tab=party');
  await page.locator('.party-m').first().waitFor();
  await page.locator('.tabbar .tab[data-tab="bag"], .tabbar .tab[data-tab="gear"]').first().click();
  if (!(await page.locator('.ft-card[data-uid="z1"]').count())) await page.locator('.tabbar .tab.is-on, .tabbar .tab[aria-selected="true"]').first().click();
  await page.locator('.ft-card[data-uid="z1"]').click();
  await page.locator('.drawer button', { hasText: 'Ещё' }).first().click();
  await page.locator('.it-give').click();
  assert.doesNotMatch(await page.locator('.drawer').first().innerText(), /Запасы партии/, 'неизученное в запасы не отдать');
  await page.locator('.hand-to', { hasText: 'Ивеля' }).click();
  await page.locator('.drawer .pk-go').click();
  await page.waitForFunction(() => !/** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items.some((/** @type {any} */ x) => x.uid === 'z1'));
  await page.waitForFunction(() => !document.querySelector('.drawer.is-in'));
  await still(page);
  await played(page, 'hand.out');
  const [x, ...more] = await mailOf(page);
  assert.equal(more.length, 0);
  assert.deepEqual([x.it.name, x.it.note, x.it.hid, x.n], ['Медное кольцо', 'Тёплое.', true, 1]);
  assert.deepEqual(await mailOf(page, 'b'.repeat(32)), [], 'третий ничего не видит');
  await page.locator('.tabbar .tab[data-tab="party"]').click();
  await page.locator('.party-sent', { hasText: 'ещё в пути' }).waitFor();
  await page.locator('.hand-back').click();
  await page.waitForFunction(() => !document.querySelector('.party-sent'));
  await still(page);
  await played(page, 'hand.home');
  assert.deepEqual(await bag(page), ['Иглы 3', 'Медное кольцо 1']);
  assert.deepEqual(await mailOf(page), []);
  await done();
});

test('из окна друга: часть стопки; друг забрал — «получено», вернуть нельзя', async () => {
  const { page, done } = await open('tab=party');
  await page.locator('.party-m', { hasText: 'Ивеля' }).first().click();
  await page.locator('.hand-pick').click();
  await page.locator('.party-pick-b', { hasText: 'Иглы' }).click();
  await page.locator('.drawer button[aria-label="Больше"]').click();
  await page.locator('.drawer .pk-go').click();
  await page.locator('.party-sent', { hasText: 'Иглы × 2' }).waitFor();
  assert.deepEqual(await bag(page), ['Иглы 1', 'Медное кольцо 1']);
  const [x] = await mailOf(page);
  assert.equal((await friend(page, IVELA, { fetch: x.id }, 'd'.repeat(24))).no, undefined);
  await page.locator('.party-sent', { hasText: 'получено' }).waitFor();
  await still(page);
  assert.equal(await page.locator('.hand-back').count(), 0);
  assert.equal(await page.locator('.party-sent').evaluate((e) => getComputedStyle(e).opacity), '1');
  await done();
});

for (const size of [undefined, { viewport: { width: 1440, height: 900 } }]) {
  test(`вам передали${size ? ' (компьютер)' : ''}: окошко поверх «Боя», вещь уже в сумке, «Понятно» убирает, второй раз не приходит`, async () => {
    const { page, done } = await open('tab=party', size);
    await page.locator('.party-m').first().waitFor();
    await page.locator('.tabbar .tab[data-tab="fight"]').click();
    await page.waitForTimeout(900);
    const me = await page.evaluate((me) => /** @type {any} */ (window).partyServer.members.get(me).seat, ME);
    await friend(page, IVELA, { hand: { to: me, it: { uid: 'q', name: 'Записка', note: 'Полночь.' }, n: 1 } }, 'e'.repeat(24));
    const box = page.locator('.app-notice', { hasText: 'Вам передали: Ивеля' });
    await box.waitFor();
    await page.waitForFunction(() => !document.querySelector('.live-fx'));
    assert.match(await box.innerText(), /Записка/);
    assert.deepEqual(await bag(page), ['Записка 1', 'Иглы 3', 'Медное кольцо 1']);
    await box.locator('button', { hasText: 'Понятно' }).click();
    await page.waitForFunction(() => !document.querySelector('.app-notice'));
    await still(page);
    await played(page, 'hand.in');
    await page.waitForTimeout(900);
    assert.equal(await page.locator('.app-notice').count(), 0);
    assert.deepEqual(await mailOf(page, ME), []);
    await done();
  });
}

test('сервер прежнего вида: другу вещь не предлагается, в запасы можно', async () => {
  const { page, done } = await open('tab=party&party=old');
  await page.locator('.party-m', { hasText: 'Ивеля' }).first().click();
  await still(page);
  assert.equal(await page.locator('.hand-pick').count(), 0);
  await done();
});

test('мешок уходит пустым: об этом сказано до того, как отдать', async () => {
  const { page, done } = await open('tab=party', undefined, SACK);
  await page.locator('.party-m', { hasText: 'Ивеля' }).first().click();
  await page.locator('.hand-pick').click();
  await page.locator('.party-pick-b[data-item="z3"]').click();
  await page.locator('.drawer', { hasText: 'останется в вашей сумке' }).first().waitFor();
  await page.locator('.drawer .pk-go').click();
  await page.locator('.party-sent', { hasText: 'Мешок' }).waitFor();
  await still(page);
  assert.ok((await bag(page)).includes('Камень 1'));
  assert.equal((await mailOf(page))[0].it.name, 'Мешок');
  await done();
});

test('взял вещь из запасов внизу «Партии»: лист остаётся там, где был; открыл «Партию» заново: она сверху', async () => {
  const { page, done } = await open('tab=party', { viewport: { width: 360, height: 640 } });
  const top = () => page.evaluate(() => document.querySelector('.party-tab')?.scrollTop ?? -1);
  const potion = page.locator('.party-stock .ft-card').first();
  await potion.waitFor();
  await page.evaluate(() => document.querySelector('.party-stock .ft-card')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(150);
  const was = await top(), n = (await bag(page)).join();
  assert.ok(was > 60, `прокручено ${was}`);
  await potion.click();
  await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
  await page.waitForFunction((n) => /** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items.map((/** @type {any} */ x) => `${x.name} ${x.n ?? 1}`).sort().join() !== n, n);
  await still(page);
  assert.ok(Math.abs(await top() - was) < 40, `было ${was}, стало ${await top()}`);
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('fight'));
  await page.waitForTimeout(400);
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('party'));
  await potion.waitFor();
  assert.equal(await top(), 0);
  await done();
});

test('друг забрал три вещи: одна строка «Получено», соратники не уезжают вниз (ВП-54)', async () => {
  const { page, done } = await open('tab=party', undefined, [{ uid: 'z5', name: 'Мел' }]);
  const to = await page.evaluate((id) => /** @type {any} */ (window).partyServer.members.get(id).seat, IVELA);
  for (const [i, name] of ['Мел', 'Свеча', 'Нить'].entries()) {
    const op = String(i).repeat(24);
    await friend(page, ME, { hand: { to, it: { uid: 'q' + i, name }, n: 1 } }, op);
    await friend(page, IVELA, { fetch: op }, 'e'.repeat(23) + i);
  }
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('fight'));
  await page.waitForTimeout(300);
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('party'));
  const sent = page.locator('.party-sent');
  await sent.locator('.hand-done').waitFor();
  assert.match(await sent.innerText(), /Получено\s+Ивеля: Нить, Свеча, Мел/);
  assert.equal(await sent.locator('.pk-row').count(), 1);
  assert.ok(await page.evaluate(() => /** @type {Element} */ (document.querySelector('.party-m')).getBoundingClientRect().top < /** @type {Element} */ (document.querySelector('.party-sent')).getBoundingClientRect().top));
  await done();
});
