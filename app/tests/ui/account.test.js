// Вход через Google на экране: телефон и компьютер с одними и теми же героями, выход, удаление, чужой аккаунт, вход со значка айфона.
// Сервер героев настоящий (пробный Postgres), Google и вход понарошку (helpers/account-net.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { startPg, noPg } from '../helpers/pg.js';
import { accountServer } from '../helpers/account-net.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => {
  if (noPg) return;
  [server, browser, pg] = await Promise.all([startServer(), launch(), startPg()]);
});
after(async () => { await Promise.all([browser?.close(), server?.close(), pg?.stop()]); });

const DESK = { viewport: { width: 1280, height: 800 } };
/** Новое устройство. @param {Awaited<ReturnType<typeof accountServer>>} net @param {any} [options] @param {{icon?: boolean}} [o] icon — приложение со значка айфона */
async function device(net, options = PHONES[1].options, o = {}) {
  const ctx = await browser.newContext(options);
  await net.plug(ctx);
  if (o.icon) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  const page = await ctx.newPage(), errors = watchErrors(page);
  const home = async () => { await page.goto(server.appUrl); await waitReady(page); };
  const acc = (/** @type {string} */ st) => page.locator(`.acc[data-st="${st}"]`).waitFor({ timeout: 10_000 });
  const shelf = async () => { if (await page.locator('.home-ready').isVisible() && !(await page.locator('.home-shelf.is-open').count())) await page.locator('.home-ready').click(); };
  const mine = () => page.locator('.home-row:not(.is-test) .home-hero b').allTextContents();
  const login = async () => { await page.locator('.acc-go').click(); await acc('in'); };
  return { ctx, page, home, acc, shelf, mine, login, errors: () => errors.filter((e) => !/Failed to load resource|ERR_FAILED/.test(e)) };
}
/** Свой герой из тестового. @param {Awaited<ReturnType<typeof device>>} d @param {string} name */
async function hero(d, name) {
  await d.page.goto(server.appUrl + '?sample=sorc5');
  await d.page.waitForURL(/\?h=/);
  await waitReady(d.page);
  const id = new URL(d.page.url()).searchParams.get('h') || '';
  await d.page.goto('about:blank').then(() => d.page.goto(server.appUrl));
  await waitReady(d.page);
  await d.page.evaluate(([x, n]) => {
    localStorage.removeItem('app-sample:sorc5');
    const k = 'app-hero:' + x, r = JSON.parse(localStorage.getItem(k) || '');
    r.hero.who.name = n;
    localStorage.setItem(k, JSON.stringify({ ...r, dirty: true }));
    localStorage.setItem('app-heroes', JSON.stringify(JSON.parse(localStorage.getItem('app-heroes') || '[]').map((/** @type {any} */ h) => (h.id === x ? { ...h, name: n } : h))));
  }, [id, name]);
  return id;
}

test('вошёл на телефоне и на компьютере: герои одни и те же; удалил на одном, пропал на другом, вернул — появился', { skip: noPg, timeout: 180_000 }, async () => {
  const net = await accountServer(await pg.base()), a = await device(net), b = await device(net, DESK);
  await hero(a, 'Филипп');
  await a.home();
  await a.acc('none');
  assert.equal(await a.page.locator('.acc-go').textContent(), 'Войти через Google');
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-none.png') });
  await a.login();
  assert.equal(new URL(a.page.url()).hash, '', 'ответа Google в адресе не осталось');
  assert.match(await a.page.locator('.acc').innerText(), /Вы вошли\s+anna@example\.com/);
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-in.png') });
  // компьютер
  await b.home();
  assert.deepEqual(await b.mine(), []);
  await b.login();
  assert.deepEqual(await b.mine(), ['Филипп']);
  await b.page.screenshot({ path: join(OUT_DIR, 'acc-desk.png') });
  await b.page.locator('.home-row:not(.is-test) .home-hero').click();
  await b.page.locator('.ask-go').click();
  assert.equal(await b.page.locator('.who-name').textContent(), 'Филипп');
  // удалил на телефоне
  await a.home();
  await a.shelf();
  await a.page.locator('.home-row:not(.is-test) .home-del').click();
  await a.page.locator('.app-notice .ask-yes').click();
  await a.page.waitForFunction(() => JSON.parse(localStorage.getItem('app-gone') || '[]').some((/** @type {any} */ x) => x.sent));
  // на компьютере он открыт: спросили; вернуть
  await b.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('online')); });
  await b.page.reload();
  await waitReady(b.page);
  await b.page.locator('.app-notice', { hasText: 'удалили на другом вашем устройстве' }).waitFor({ timeout: 10_000 });
  await b.page.waitForTimeout(400);
  await b.page.screenshot({ path: join(OUT_DIR, 'acc-gone-ask.png') });
  await b.page.locator('.app-notice .ask-no').click();
  await b.page.waitForURL((u) => !u.search);
  await waitReady(b.page);
  await b.acc('in');
  assert.deepEqual(await b.mine(), []);
  assert.match(await b.page.locator('.home-gone').innerText(), /Филипп/);
  await b.page.locator('.home-back').click();
  await b.page.locator('.home-row:not(.is-test) .home-hero').waitFor();
  await a.home();
  await a.acc('in');
  await a.shelf();
  await a.page.locator('.home-row:not(.is-test) .home-hero').waitFor();
  assert.deepEqual(await a.mine(), ['Филипп']);
  assert.deepEqual([...a.errors(), ...b.errors()], []);
  await a.ctx.close();
  await b.ctx.close();
});

test('выйти: герои уходят с устройства и возвращаются; без интернета видно, что играть можно; вход отозван — войти ещё раз', { skip: noPg, timeout: 180_000 }, async () => {
  const net = await accountServer(await pg.base()), a = await device(net);
  await hero(a, 'Мирра');
  await a.home();
  await a.login();
  net.on = false;
  await a.home();
  await a.acc('off');
  assert.match(await a.page.locator('.acc').innerText(), /играть можно/);
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-off.png') });
  net.on = true;
  await a.page.evaluate(() => window.dispatchEvent(new Event('online')));
  await a.acc('in');
  await a.page.locator('.acc-me').click();
  await a.page.locator('.home-shelf.is-over.is-open').waitFor();
  await a.page.waitForTimeout(450);
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-sheet.png') });
  await a.page.locator('.acc-out').click();
  await a.acc('none');
  await a.shelf();
  assert.deepEqual(await a.mine(), []);
  await a.home();
  await a.login();
  await a.shelf();
  assert.deepEqual(await a.mine(), ['Мирра']);
  net.revoke();
  await a.home();
  await a.acc('again');
  await a.shelf();
  assert.deepEqual(await a.mine(), ['Мирра'], 'герои на месте');
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-again.png') });
  await a.home();
  await a.login();
  assert.deepEqual(a.errors(), []);
  await a.ctx.close();
});

test('чужого не видно: другой человек по адресу героя получает отказ словами; передумал входить — сказано, что сделать', { skip: noPg, timeout: 180_000 }, async () => {
  const net = await accountServer(await pg.base()), a = await device(net), b = await device(net);
  const id = await hero(a, 'Филипп');
  await a.home();
  await a.login();
  await b.page.goto(server.appUrl + '?h=' + id);
  await waitReady(b.page);
  assert.match(await b.page.locator('.home-note').first().innerText(), /хранится в аккаунте\. Войдите через Google/);
  net.who = '';
  await b.page.locator('.acc-go').click();
  await b.acc('error');
  assert.match(await b.page.locator('.acc').innerText(), /Вход не закончен/);
  net.who = 'boris';
  await b.login();
  await b.shelf();
  assert.deepEqual(await b.mine(), []);
  await b.page.goto(server.appUrl + '?h=' + id);
  await waitReady(b.page);
  assert.match(await b.page.locator('.home-note').first().innerText(), /в другом аккаунте Google/);
  // удалить аккаунт: вопрос, потом героев нет нигде; вошёл снова — вернулись
  await a.page.locator('.acc-me').click();
  await a.page.locator('.acc-quit').click();
  assert.match(await a.page.locator('.app-notice').innerText(), /Передумать можно 30 дней/);
  await a.page.waitForTimeout(400);
  await a.page.screenshot({ path: join(OUT_DIR, 'acc-quit.png') });
  await a.page.locator('.app-notice .ask-yes').click();
  await a.acc('none');
  net.who = 'anna';
  await a.login();
  await a.shelf();
  await a.page.locator('.home-row:not(.is-test) .home-hero').waitFor();
  assert.deepEqual(await a.mine(), ['Филипп']);
  assert.deepEqual([...a.errors(), ...b.errors()], []);
  await a.ctx.close();
  await b.ctx.close();
});

test('со значка айфона: ссылка в браузер, одно число на обоих экранах, приложение входит само', { skip: noPg, timeout: 180_000 }, async () => {
  const net = await accountServer(await pg.base()), icon = await device(net, PHONES[1].options, { icon: true }), web = await device(net);
  await icon.home();
  const go = icon.page.locator('a.acc-go');
  await go.waitFor();
  const href = await go.getAttribute('href') || '';
  assert.match(href, /^x-safari-http.*\/\?door=[0-9a-f]{64}$/);
  await icon.page.evaluate(() => document.querySelector('.acc-go')?.addEventListener('click', (e) => e.preventDefault())); // браузера айфона здесь нет
  await go.click();
  await icon.acc('wait');
  const n = await icon.page.locator('.acc-n').textContent();
  await icon.page.screenshot({ path: join(OUT_DIR, 'acc-wait.png') });
  await web.page.goto(href.replace('x-safari-', ''));
  await waitReady(web.page);
  assert.equal(await web.page.locator('.acc-n').textContent(), n);
  await web.page.screenshot({ path: join(OUT_DIR, 'acc-door.png') });
  await web.page.locator('.acc-go').click();
  await web.acc('done');
  assert.equal(await web.page.locator('.acc-n').textContent(), n);
  await web.page.screenshot({ path: join(OUT_DIR, 'acc-done.png') });
  await icon.acc('in');
  assert.equal(await web.page.evaluate(() => localStorage.getItem('app-account')), null, 'вошло приложение, а не браузер');
  for (const p of [icon.page, web.page]) for (const t of await p.locator('body').allInnerTexts()) assert.doesNotMatch(t, /Safari|Chrome/);
  assert.deepEqual([...icon.errors(), ...web.errors()], []);
  await icon.ctx.close();
  await web.ctx.close();
});
