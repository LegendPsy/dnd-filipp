// Главная приложения: «Создать героя» → девять шагов → герой сохранён на телефоне и открыт листом (?h=<код>);
// на главной он в списке героев; без выбора «Играю / Смотрю» лист сначала спрашивает; шестерёнка «Настройки» на портрете
// ведёт на главную («Выйти в начальное меню»), на главной герой удаляется со второго нажатия. Сервер в проверке отключён.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page */
const kindOf = (page) => page.evaluate(() => /** @type {HTMLElement | null} */ (document.querySelector('.mk-body'))?.dataset.kind);

test('создание: на каждом шаге «В меню» возвращает на главную, черновик сохранён', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl);
  assert.equal(await waitReady(page), '1');
  assert.equal(await page.locator('.hm-make').textContent(), 'Создать героя');
  assert.equal(await page.locator('.home-row:not(.is-test) .home-hero').count(), 0, 'своих героев нет');
  await page.locator('.hm-make').click();
  await page.waitForURL(/make=1/);
  await waitReady(page);
  for (let k = 0; k < 4; k++) {
    assert.equal(await page.locator('.mk-menu').isVisible(), true, `шаг ${k}: кнопка «В меню» видна`);
    const r = await page.locator('.mk-menu').boundingBox();
    assert.ok(r && r.x >= 0 && r.x + r.width <= (PHONES[0].options.viewport?.width ?? 360), 'кнопка целиком на экране');
    if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await page.locator('.mk-next').click();
  }
  await page.locator('.mk-menu').click();
  await page.waitForURL((u) => !/make=1/.test(u.search));
  await waitReady(page);
  assert.equal(await page.locator('.hm-make').textContent(), 'Продолжить создание героя');
  await page.locator('.hm-make').click();
  await page.waitForURL(/make=1/);
  await waitReady(page);
  assert.equal(await page.locator('.mk-menu').isVisible(), true, 'вернулись на то же место, кнопка на месте');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('главная: создать героя, он сохранён и открывается из списка', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl);
  assert.equal(await waitReady(page), '1');
  assert.equal(await page.locator('.hm-make').textContent(), 'Создать героя');
  assert.equal(await page.locator('.hm-title').isVisible(), true);
  await page.screenshot({ path: join(OUT_DIR, 'home-empty.png') });

  await page.locator('.hm-make').click();
  await page.waitForURL(/make=1/);
  await waitReady(page);
  for (let k = 0; k < 40; k++) {
    const kind = await kindOf(page);
    if (kind === 'done') break;
    if (kind === 'text') await page.locator('.mk-input').fill('Мирра');
    else if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await page.locator('.mk-next').click();
  }
  assert.equal(await kindOf(page), 'done');
  await page.locator('.mk-next').click();
  // герой записан: сначала сказано, где он хранится, потом лист (tests/ui/hero-safe.test.js)
  await page.locator('.ask-open').click();
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await page.locator('.who-name').waitFor();
  assert.equal(await page.locator('.who-name').textContent(), 'Мирра');
  const heroUrl = page.url();

  // главная: черновика больше нет, герой в шторке «Настройки» среди своих
  await page.goto(server.appUrl);
  await waitReady(page);
  assert.equal(await page.locator('.hm-make').textContent(), 'Создать героя');
  assert.equal(await page.locator('.home-hero').first().isVisible(), false, 'герои в шторке, пока её не открыли');
  // он же стоит карточкой на самой главной, под своим камнем
  assert.equal(await page.locator('.hm-slot:not(.is-far) .hm-card b').textContent(), 'Мирра');
  assert.equal(await page.locator('.hm-slot:not(.is-far) .hm-card').getAttribute('href'), new URL(heroUrl).search);
  await page.locator('.hm .ft-gear').click();
  await page.locator('.home-shelf.is-open').waitFor();
  assert.equal(await page.locator('.home-row:not(.is-test) .home-hero b').first().textContent(), 'Мирра');
  assert.match(await page.locator('.home-row:not(.is-test) .home-hero .pk-row-t > span').first().textContent() || '', /^1 уровень · \S/);
  await page.screenshot({ path: join(OUT_DIR, 'home-heroes.png') });

  // режим «Играю» забыт: лист сначала спрашивает
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('app-play:')) localStorage.removeItem(k);
    sessionStorage.clear();
  });
  await page.locator('.home-row:not(.is-test) .home-hero').first().click();
  await page.waitForURL(heroUrl);
  await waitReady(page);
  await page.locator('.ask-go').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'home-ask.png') });
  await page.locator('.ask-go').click();
  assert.equal(await page.locator('.who-name').textContent(), 'Мирра');

  // шестерёнка «Настройки» на портрете → «Выйти в начальное меню»
  await page.locator('.hero-top .ft-gear').click();
  await page.locator('.drawer-title', { hasText: 'Настройки' }).waitFor();
  await page.waitForTimeout(400); // шторка доехала: иначе Playwright сам прокручивает экран к кнопке
  await page.screenshot({ path: join(OUT_DIR, 'home-settings.png') });
  assert.match(await page.locator('.set-short').textContent() || '', /Ждёт интернета/);
  await page.click('.lr-door[data-door="hero"]');
  // за дверью героя видно, где он сохранён (сервер отключён: ждёт сети); ссылки и кода героя больше нет
  assert.match(await page.locator('.set-status').textContent() || '', /уйдёт само/);
  assert.equal(await page.locator('.drawer.is-in', { hasText: /ссылк|код /i }).count(), 0);
  await page.locator('.drawer.is-in:not(.is-behind) .drawer-up').click();
  await page.locator('.set-home').click();
  await page.waitForURL((u) => !u.search);
  await waitReady(page);
  await page.locator('.hm .ft-gear').click();
  assert.equal(await page.locator('.home-row:not(.is-test) .home-hero').count(), 1);

  // удаление в шторке только после вопроса; шторка остаётся открытой
  await page.locator('.home-row:not(.is-test) .home-del').first().click();
  assert.match(await page.locator('.app-notice').innerText(), /Удалить[^]*30 дней его можно вернуть здесь же, внизу списка, потом он сотрётся насовсем/);
  await page.screenshot({ path: join(OUT_DIR, 'home-delete.png') });
  assert.equal(await page.locator('.home-row:not(.is-test) .home-hero').count(), 1, 'первое нажатие ничего не удаляет');
  await page.locator('.app-notice .ask-yes').click();
  await page.locator('.home-row:not(.is-test) .home-hero').waitFor({ state: 'detached' });
  assert.equal(await page.locator('.home-row:not(.is-test) .home-hero').count(), 0);
  assert.equal(await page.locator('.home-shelf.is-open').count(), 1);
  assert.equal(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('app-hero:')).length), 0);

  // начатое создание: на главной «Продолжить»
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
  await page.goto(server.appUrl);
  await waitReady(page);
  assert.equal(await page.locator('.hm-make').textContent(), 'Продолжить создание героя');

  // героя с таким адресом нет ни здесь, ни на сервере: главная говорит, что сделать
  await page.goto(server.appUrl + '?h=' + '0'.repeat(32));
  await waitReady(page);
  assert.match(await page.locator('.hm-say').textContent() || '', /Откройте его ещё раз, когда будет интернет/);
  assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []);
  await ctx.close();
});

test('камень главной: кадры с одним и тем же временем не портят его', async () => {
  // под нагрузкой браузер зовёт два кадра подряд с одинаковым временем; ноль в делителе оставлял камень чёрно-белым до перезагрузки
  const ctx = await browser.newContext(PHONES[0].options);
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window), P = WebGLRenderingContext.prototype, place = P.getUniformLocation, set = P.uniform1f;
    let k = 0, same = 0;
    window.requestAnimationFrame = (f) => raf((t) => { if (k++ % 3 === 0) same = t; f(same); });
    const w = /** @type {any} */ (window), names = new WeakMap(); w.GEM = { n: 0, bad: [] };
    P.getUniformLocation = function (p, n) { const l = place.call(this, p, n); if (l) names.set(l, n); return l; };
    P.uniform1f = function (l, x) { w.GEM.n++; if (!Number.isFinite(x)) w.GEM.bad.push(l && names.get(l)); set.call(this, l, x); };
  });
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.hm-gem.is-on').waitFor();
  await page.waitForFunction(() => /** @type {any} */ (window).GEM.n > 60);
  assert.deepEqual(await page.evaluate(() => [...new Set(/** @type {any} */ (window).GEM.bad)]), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});
