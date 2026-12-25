// Окно броска (Алексей 2026-12-13): на карточке «что можно применить к этому броску» до «Бросить»; кнопка говорит, что полетит;
// применённое тратится один раз и бросок идёт с ним (два к20 при преимуществе).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, tapInMagic } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { idleRoll, inHand, throwDice, rollGone } from '../helpers/roll.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** @param {import('playwright').Page} page @param {string} skill */
async function rollFromSide(page, skill) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator(`.side-r[data-skill="${skill}"]`).click();
  await page.locator('.r2-layer.is-open').waitFor();
  await idleRoll(page);
}
/** Что полетит, словами кнопки: «Бросить 2к20 + 3 в счёт больший». @param {import('playwright').Page} page */
const said = (page) => page.locator('.r2-foot .r3-go, .drawer .r3-go').filter({ visible: true }).last().innerText().then((t) => t.replace(/\s+/g, ' ').trim());
/** Кубиков на экране нет: до «Бросить» их показывать рано. @param {import('playwright').Page} page */
const bare = async (page) => assert.equal(await page.evaluate(() => (/** @type {any} */ (window).APP_TRAY?.dice || []).filter((/** @type {any} */ d) => d.state !== 'out').length), 0, 'кубика до «Бросить» нет');

/** @param {any} ph */
async function open(ph) {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  return { ctx, page, errors };
}

for (const ph of PHONES.filter((p) => /SE|Pixel/.test(p.name)).slice(0, 2)) {
  test(`окно броска: ${ph.name} — Поток хаоса применён до броска, бросок нажатием`, async () => {
    const { ctx, page, errors } = await open(ph);
    await rollFromSide(page, 'insight');
    // на панели Поток хаоса с тем, что он даст
    const item = page.locator('.tb-item[data-key="act:tides-of-chaos"]');
    assert.match(await item.innerText(), /Поток хаоса/);
    // нажатие — описание и «Применить»
    await item.click();
    assert.ok((await page.locator('.tb-desc-t').innerText()).length > 20, 'есть описание');
    assert.match(await page.locator('.tb-desc-c').innerText(), /Тратит: 1 использование\. Вернётся: продолжительный отдых/);
    await page.locator('.tb-apply').click();
    // кнопка говорит: полетят два к20 (преимущество)
    assert.match(await page.locator('.tb-item.is-on').innerText(), /применено/);
    assert.match(await said(page), /^Бросить 2к20.* в счёт больший$/);
    await bare(page);
    // бросок нажатием, когда рука донесла оба кубика
    await inHand(page, 2);
    await throwDice(page);
    // итог в шторке — бросок с двумя к20; карточка говорит, что было применено
    assert.match(await page.locator('.side-out .tot-s').innerText(), /не в счёт/);
    assert.match(await page.locator('.r2-zone .mode-sw-b.is-on').innerText(), /Преимущество[\s\S]*Поток хаоса/);
    // кубики легли — внизу «Готово», оно закрывает окно
    assert.equal(await page.locator('.r2-done').innerText(), 'Готово');
    await page.locator('.r2-done').click();
    await rollGone(page);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('окно броска: закрыли крестиком до броска — Поток хаоса не потрачен, броска не было; умения «после броска» до него не показаны', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  assert.doesNotMatch(await page.locator('.r2-zone').innerText(), /Волшебное указание/, 'до броска карточка только про то, что решают до броска');
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  await page.locator('.tb-apply').click();
  assert.match(await said(page), /2к20/);
  await page.locator('.r2-x').click();
  await rollGone(page);
  assert.match(await page.locator('.side-out').innerText(), /Бросок отменён/);
  // снова тот же бросок: Поток хаоса на месте, 1 из 1
  await page.locator('.side-r[data-skill="insight"]').click();
  await idleRoll(page);
  assert.equal(await page.locator('.tb-item[data-key="act:tides-of-chaos"] .rs-left').getAttribute('aria-label'), 'осталось 1 из 1');
  assert.match(await said(page), /1к20/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: слово мастера добавляет и убирает второй к20 словами кнопки', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'athletics');
  assert.match(await said(page), /^Бросить 1к20/);
  await page.locator('.r2-layer .mode-sw-b[data-mode="1"]').click();
  assert.match(await said(page), /^Бросить 2к20.* в счёт больший$/);
  await page.locator('.r2-layer .mode-sw-b[data-mode="-1"]').click();
  assert.match(await said(page), /^Бросить 2к20.* в счёт меньший$/);
  await page.locator('.r2-layer .mode-sw-b.is-on').click();
  assert.match(await said(page), /^Бросить 1к20/);
  await bare(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: описание умения открывается на карточке, слово в нём — ещё шаг, «Назад» по шагу', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  const link = page.locator('.tb-desc-t [data-desc]').first();
  assert.ok(await link.count(), 'в описании есть нажимаемое слово');
  const name = await link.innerText();
  await link.click();
  await page.waitForFunction((n) => document.querySelector('.tb-desc-n')?.textContent !== 'Поток хаоса', name);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'карточка под броском не открылась');
  await page.locator('.tb-read-back').click();
  assert.equal(await page.locator('.tb-desc-n').innerText(), 'Поток хаоса');
  assert.equal(await page.locator('.tb-apply').count(), 1, 'кнопка «Применить» на месте');
  await page.locator('.r2-zone .tb-back').click();
  assert.equal(await page.locator('.tb-item[data-key="act:tides-of-chaos"]').count(), 1, 'карточка броска как была');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: применил Поток хаоса — «Мастер сказал» сам горит «Преимущество» с именем умения; второе нажатие снимает его', async () => {
  const { ctx, page, errors } = await open(PHONES[0]);
  await rollFromSide(page, 'insight');
  assert.equal(await page.locator('.r2-layer .mode-sw-b.is-on').count(), 0);
  await page.locator('.tb-item[data-key="act:tides-of-chaos"]').click();
  await page.locator('.tb-apply').click();
  assert.match(await said(page), /2к20/);
  // горит то, с чем бросок пойдёт на самом деле (Алексей 2026-12-14: «включил поток хаоса, а на преимущество не переключилось»)
  await page.locator('.r2-layer .mode-sw-b[data-mode="1"].is-on:has(.mode-sw-by)').waitFor();
  assert.match(await page.locator('.r2-layer .mode-sw-b.is-on .mode-sw-by').innerText(), /Поток хаоса/);
  // имя умения не вылезает за кнопку
  const fits = await page.locator('.r2-layer .mode-sw-b.is-on').evaluate((b) => [...b.children].every((k) => k.getBoundingClientRect().right <= b.getBoundingClientRect().right + 1));
  assert.ok(fits, 'имя внутри кнопки');
  // второе нажатие — передумал: умение снято (вернулось), полетит снова один к20
  await page.locator('.r2-layer .mode-sw-b.is-on').click();
  assert.match(await said(page), /1к20/);
  assert.equal(await page.locator('.r2-layer .mode-sw-b.is-on').count(), 0);
  assert.equal(await page.locator('.tb-item[data-key="act:tides-of-chaos"] .rs-left').getAttribute('aria-label'), 'осталось 1 из 1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно броска: Поток хаоса включён заранее в шторке — в окне сразу горит «Преимущество»', async () => {
  const { ctx, page, errors } = await open(PHONES[3]);
  await rollFromSide(page, 'insight');
  await page.locator('.r2-x').click();
  await rollGone(page);
  await page.locator('.side-act[data-act="tides-of-chaos"]').click();
  await page.locator('.si-do').click();
  await page.locator('.side-act.is-armed[data-act="tides-of-chaos"]').first().waitFor();
  await page.locator('.side-r[data-skill="insight"]').click();
  await idleRoll(page);
  await page.locator('.r2-layer .mode-sw-b[data-mode="1"].is-on').waitFor();
  assert.match(await said(page), /2к20/);
  assert.match(await page.locator('.r2-layer .mode-sw-b.is-on').innerText(), /Преимущество[\s\S]*Поток хаоса/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Вопрос в окне броска (Алексей 2026-12-15): прибавка с условием, которое знает только игрок, спрашивается до броска —
// «Против: заклинания? Да / Нет». «Да» — тот же бросок заново с преимуществом (два к20), «Нет» снова его снимает.
test('окно броска: волшебник 20 — Мантия архимага спрашивает «против заклинания?», «Да» даёт два к20', async () => {
  const ph = /** @type {any} */ (PHONES.find((p) => /SE/.test(p.name)));
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=talk&roll=self');
  await waitReady(page);
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.side-r.is-save[aria-label^="Спасбросок: Мудрость"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
  await idleRoll(page);
  const row = page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' });
  assert.match(await row.innerText(), /Против: заклинания[\s\S]*\?[\s\S]*преимущество/);
  assert.match(await said(page), /1к20/);
  await row.locator('[data-mode="yes"]').click();
  assert.match(await said(page), /2к20/);
  const on = page.locator('.tb-ask.is-yes');
  assert.match(await on.innerText(), /Мантия архимага/);
  assert.equal(await page.locator('.r2-layer .mode-sw-b.is-on[aria-pressed]').getAttribute('data-mode'), '1', 'горит «Преимущество»');
  // «Нет» снимает: снова один к20
  await on.locator('[data-mode="no"]').click();
  assert.match(await said(page), /1к20/);
  // «Нет» на вопрос без ответа — строка уходит, бросок не меняется
  await page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' }).locator('[data-mode="no"]').click();
  assert.equal(await page.locator('.tb-ask').filter({ hasText: 'Мантия архимага' }).count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Лучи и урон заклинаний в окне броска (Алексей 2026-12-20: лоток «не всё собирает из ядра»): каждый луч — атака
// заклинанием, к нему до броска то же, что к атаке оружием, а не «ничего не влияет». Лучи по одному с 2026-12-24.
test('окно броска: Палящий луч — Поток хаоса до броска даёт лучу второй к20, следующий летит без него', async () => {
  const ph = /** @type {any} */ (PHONES.find((p) => /SE/.test(p.name)));
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  // числа без 1 и 20: после броска всегда спрашивают «Попал / Мимо»
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 5 + (k++ % 9);
      return a;
    };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=self');
  await waitReady(page);
  await page.waitForTimeout(500);
  if (await page.isVisible('.ft-fields .ft-card[data-atk="scorching-ray"]')) await page.tap('.ft-fields .ft-card[data-atk="scorching-ray"]');
  else await tapInMagic(page, 'Палящий луч');
  await page.locator('.drawer .r3-go').waitFor();
  assert.match(await said(page), /^Бросить луч 1 1к20/, 'один луч — один к20');
  const item = page.locator('.tb-item[data-key="act:tides-of-chaos"]');
  assert.match(await item.innerText(), /Поток хаоса/);
  await item.click();
  await page.locator('.tb-apply').click();
  assert.match(await said(page), /2к20/);
  assert.match(await page.locator('.tb-item.is-on').innerText(), /применено/);
  await page.locator('.drawer .r3-go').click();
  await inHand(page, 2);
  await throwDice(page);
  assert.match(await page.locator('.r2-sum-d').innerText(), /преимущество/);
  // Поток хаоса потрачен на этот луч: у следующего его нет, преимущество не осталось
  await page.locator('.r2-foot .r2-btn', { hasText: 'Мимо' }).click();
  await idleRoll(page);
  assert.match(await said(page), /луч 2 1к20/);
  assert.equal(await page.locator('.r2-layer .mode-sw-b.is-on').count(), 0);
  assert.equal(await item.count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
