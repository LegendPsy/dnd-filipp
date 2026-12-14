// «Назад» в шторках ведёт ровно на шаг назад (просьба Алексея 2026-12-14: «Действия» → «Первая помощь» →
// слово «бессознательный» → «Назад» возвращало в самое начало, а не к «Первой помощи»).
// Шторка откладывает прошлую страницу целиком (раскрытая строка, прокрутка, набранное) и возвращает именно её.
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

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
/** @param {import('playwright').Page} page */
const title = (page) => page.textContent('.drawer-title');

test('Общие действия → Первая помощь → «без сознания» → правило в правиле → «Назад» по шагу', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });

  await page.tap('.ft-basic');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await page.locator('.drawer-back').count(), 0, 'на первой странице «Назад» не нужен');
  const row = page.locator('.drawer .ft-bact[data-basic="stabilize"]');
  await row.locator('.ft-bact-h').tap();
  await page.waitForFunction(() => document.querySelector('.drawer .ft-bact[data-basic="stabilize"]')?.classList.contains('is-open'));
  // раскрытая строка доезжает в видимое через кадр — запомнить прокрутку после него
  const top = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(/** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop)))));

  // слово-состояние в описании «Первой помощи»
  await row.locator('[data-tip="unconscious"]').first().tap();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Бессознательный');
  // в правиле есть другое состояние — шаг глубже
  await page.locator('.drawer-body [data-tip="incapacitated"]').first().tap();
  await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Недееспособный');
  await page.screenshot({ path: join(OUT_DIR, 'drawer-back-3-deep.png') });

  await page.tap('.drawer-back');
  assert.equal(await title(page), 'Бессознательный');
  await page.tap('.drawer-back');
  // плитка открывает описание своей страницей (drawer.push): «Назад» ведёт на неё, «Первая помощь» раскрыта, прокрутка там же
  assert.equal(await title(page), 'Первая помощь');
  assert.equal(await row.evaluate((e) => e.classList.contains('is-open')), true, '«Первая помощь» осталась раскрытой');
  const top2 = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-body')).scrollTop);
  assert.ok(Math.abs(top2 - top) <= 1, `прокрутка ${top} → ${top2}`);
  await page.tap('.drawer-back');
  assert.equal(await title(page), 'Общие действия');
  assert.equal(await page.locator('.drawer-back').count(), 0);
  await page.screenshot({ path: join(OUT_DIR, 'drawer-back-4-home.png') });

  // закрыли и открыли заново — история не тянется
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await page.tap('.ft-basic');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.equal(await page.locator('.drawer-back').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('шторка: push кладёт поверх, back ровно на шаг, обновление и возврат другой дорогой без лишних шагов', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const got = await page.evaluate(async () => {
    const { createDrawer } = await import(new URL('../../engine/ui/drawer.js', document.baseURI).href);
    const host = document.createElement('div');
    document.body.append(host);
    const d = createDrawer(host);
    const t = () => /** @type {HTMLElement} */ (host.querySelector('.drawer-title')).textContent;
    /** @param {string} n */
    const page = (n) => ({ title: n, body: (/** @type {HTMLElement} */ b) => { const i = document.createElement('input'); i.className = 'x'; b.append(i); } });
    const log = [];
    d.show(page('А'));
    /** @type {HTMLInputElement} */ (host.querySelector('.x')).value = 'набрано';
    d.push(page('Б'));
    d.push(page('В'));
    log.push(`${t()} ${d.depth}`);
    d.push(page('В'));                       // та же страница обновилась — шаг не добавился
    log.push(`${t()} ${d.depth}`);
    d.back();
    log.push(`${t()} ${d.depth}`);
    d.back();
    log.push(`${t()} ${d.depth} ${/** @type {HTMLInputElement} */ (host.querySelector('.x')).value}`);
    d.push(page('Б'));
    d.push(page('В'));
    d.show(page('А'));                       // вернулись к «А» после дела — история до неё срезана
    log.push(`${t()} ${d.depth} ${host.querySelectorAll('.drawer-back').length}`);
    d.push(page('Б'));
    d.hide();
    d.show(page('Г'));
    log.push(`${t()} ${d.depth}`);
    d.back();                                // некуда — шторка закрывается
    log.push(String(d.open));
    return log;
  });
  assert.deepEqual(got, ['В 2', 'В 2', 'Б 1', 'А 0 набрано', 'А 0 0', 'Г 0', 'false']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Стопка (Алексей 2026-12-14, выбран вид А «Стопка карт»): прошлая шторка видна сзади затемнённым краем с названием;
// нажатие на неё переводит к ней (всё сверху снимается), нажатие на видимый раздел закрывает всю стопку.
for (const ph of PHONES.filter((p) => ['iphone-se', 'pixel-7'].includes(p.file))) {
  test(`стопка шторок: ${ph.name} — сзади видно прошлые, нажатие на них и на раздел`, async () => {
    const ctx = await browser.newContext(ph.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    assert.equal(await waitReady(page), '1');
    await page.tap('.cond-all');
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Состояния');
    /** открыть правило из текста шторки, как нажатие на слово-состояние @param {string} k */
    const tip = (k) => page.evaluate((k) => {
      const s = document.createElement('span');
      s.dataset.tip = k;
      document.querySelector('.drawer-body')?.append(s);
      s.click();
    }, k);
    await tip('poisoned');
    await tip('incapacitated');
    await page.waitForTimeout(450);
    const geo = await page.evaluate(() => [...document.querySelectorAll('.drawer-layer > :is(.drawer, .dghost):not(.is-out)')].map((s) => {
      const r = s.getBoundingClientRect();
      return { t: s.querySelector('.drawer-title, .dghost-title')?.textContent, top: r.top, w: r.width, behind: s.classList.contains('is-behind'), shade: +getComputedStyle(/** @type {Element} */ (s.querySelector('.drawer-shade'))).opacity };
    }));
    // верхняя первой в DOM, под ней «Отравленный», ниже «Состояния»
    assert.deepEqual(geo.map((g) => g.t), ['Недееспособный', 'Отравленный', 'Состояния']);
    assert.equal(geo[0].behind, false);
    assert.ok(geo[1].top < geo[0].top - 30 && geo[2].top < geo[1].top - 30, `край с названием выглядывает: ${geo.map((g) => Math.round(g.top))}`);
    assert.ok(geo[1].w < geo[0].w && geo[2].w < geo[1].w, 'каждая сзади уже');
    assert.ok(geo[0].shade === 0 && geo[1].shade > 0.3 && geo[2].shade > geo[1].shade, 'сзади темнее');
    assert.ok(geo[2].top >= 60, 'над стопкой виден кусок раздела');
    assert.equal(await page.locator('.drawer').count(), 1, '«шторка» одна — верхняя; задние только видны');
    assert.equal(await page.locator('.drawer-close').innerText(), 'Закрыть все', 'в стопке кнопка закрывает все');
    await page.screenshot({ path: join(OUT_DIR, `drawer-stack-${ph.file}.png`) });

    // нажатие на край «Состояний»: всё сверху снято, «Состояния» впереди
    await page.mouse.click((ph.options.viewport?.width ?? 375) / 2, geo[2].top + 14);
    await page.waitForFunction(() => document.querySelector('.drawer-title')?.textContent === 'Состояния');
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.drawer-layer > :is(.drawer, .dghost)').count(), 1, 'упавшие ушли');
    assert.equal(await page.locator('.dghost.is-behind').count(), 0);
    assert.equal(await page.locator('.drawer-close').innerText(), 'Закрыть', 'одна шторка — просто «Закрыть»');

    // снова глубже и нажатие на раздел над стопкой: закрылось всё
    await tip('poisoned');
    await page.waitForTimeout(400);
    await page.mouse.click((ph.options.viewport?.width ?? 375) / 2, 30);
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    assert.equal(await page.locator('.drawer-layer > :is(.drawer, .dghost)').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
