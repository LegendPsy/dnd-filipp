// Окно выбора плиток «на Бое» (Алексей 2026-12-19): сверху копия поля «Боя» теми же плитками, ниже список;
// нажатие — описание с «Открыть карточку» и «Сделать избранным»; «Сделать избранным» — плитки поля подрагивают,
// нажатие на плитку поля отдаёт её место; удержание и ведение настоящим пальцем — на место, в список, обмен.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const wait = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Настоящий палец через CDP: касание, удержание, ведение, отпускание.
 * @param {import('playwright').CDPSession} cdp @param {{x: number, y: number}} a @param {{hold?: number, to?: {x: number, y: number}, steps?: number}} g
 */
async function finger(cdp, a, g = {}) {
  const pt = (/** @type {number} */ x, /** @type {number} */ y) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(a.x, a.y) });
  if (g.hold) await wait(g.hold);
  if (g.to) {
    const n = g.steps ?? 14;
    for (let i = 1; i <= n; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(a.x + (g.to.x - a.x) * (i / n), a.y + (g.to.y - a.y) * (i / n)) });
      await wait(16);
    }
    await wait(60);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(450);
}

/** Середина детали. @param {import('playwright').Locator} l */
const mid = async (l) => {
  // подрагивающая плитка никогда не «стоит» — к ней прокручиваем сами, без ожидания покоя
  await l.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
  await wait(250);
  const b = await l.boundingBox();
  if (!b) throw new Error('не видно');
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
/** Ключи мест поля окна по порядку. @param {import('playwright').Page} page */
const slots = (page) => page.$$eval('.drawer-layer.is-open .ft-pick-slots .ft-pick-cell', (cs) => cs.map((c) => /** @type {HTMLElement} */ (c).dataset.key || ''));

test('окно выбора: поле как на «Бое», описание, «Сделать избранным», перетаскивание пальцем', async () => {
  const ph = PHONES[3];
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort()); // тестовый герой без сервера
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + '?sample=art20');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  await page.locator('.tab[data-tab="fight"]').click();
  await page.waitForTimeout(400);
  const onFight = await page.$$eval('.ft-field[data-field="action"] .ft-grid > .ft-card', (cs) => cs.map((c) => (c.textContent || '').trim()));
  await page.locator('.ft-field[data-field="action"] .ft-fcoin').tap();
  await page.locator('.drawer-layer.is-open .ft-pick-field').waitFor();
  await page.waitForTimeout(300);
  const L = '.drawer-layer.is-open';

  // 1. поле окна — копия поля «Боя»: та же рамка и знак, те же плитки той же деталью
  assert.equal(await page.locator(`${L} .ft-pick-field.ft-field.is-action .ft-pick-mark`).count(), 1, 'знак поля в углу');
  const inWin = await page.$$eval(`${L} .ft-pick-slots .ft-pick-cell > .ft-card:not(.is-free)`, (cs) => cs.map((c) => (c.textContent || '').trim()));
  assert.deepEqual(inWin, onFight, 'в поле окна те же плитки, что на «Бое», в том же порядке и того же вида');
  assert.ok(await page.locator(`${L} .ft-pick-pool .ft-pick-cell > .ft-card`).count() > 0, 'ниже список такими же плитками');

  const cdp = await ctx.newCDPSession(page);
  // 2. нажатие — описание, не выбор
  const first = page.locator(`${L} .ft-pick-pool .ft-pick-cell`).first();
  const fkey = /** @type {string} */ (await first.getAttribute('data-key'));
  await finger(cdp, await mid(first));
  await page.locator(`${L} .ft-pick-acts`).waitFor();
  assert.equal(await page.locator(`${L} .ft-pick-acts .go`, { hasText: 'Открыть карточку' }).count(), 1);
  assert.deepEqual(await page.$$eval('.ft-field[data-field="action"] .ft-grid > .ft-card', (cs) => cs.map((c) => (c.textContent || '').trim())), onFight, 'нажатие ничего не поставило');
  // 3. «Сделать избранным» — режим замены: плитки поля подрагивают, нажатие отдаёт место
  await page.locator(`${L} .ft-pick-acts .go`, { hasText: 'Сделать избранным' }).tap();
  await page.locator(`${L} .ft-pick-ask`).waitFor();
  await page.waitForTimeout(300);
  assert.ok(await page.locator(`${L} .ft-pick-slots .ft-pick-cell.is-jiggle`).count() > 0, 'плитки поля подрагивают');
  const anim = await page.locator(`${L} .ft-pick-slots .ft-pick-cell.is-jiggle`).first().evaluate((c) => getComputedStyle(c).animationName);
  assert.equal(anim, 'tab-wiggle', 'подрагивание как у вкладок');
  await finger(cdp, await mid(page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="1"]`)));
  await page.waitForTimeout(300);
  assert.equal((await slots(page))[1], fkey, 'встала на место нажатой');
  assert.equal(await page.locator(`${L} .ft-pick-cell.is-jiggle`).count(), 0, 'подрагивание затихло');

  // 4. удержал и повёл из списка на место 0 — встала туда
  const next = page.locator(`${L} .ft-pick-pool .ft-pick-cell`).first();
  const nkey = /** @type {string} */ (await next.getAttribute('data-key'));
  const s0 = page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="0"]`);
  const to0 = await mid(s0);
  const from = await mid(next);
  // список ниже поля: если поле ушло из виду при прокрутке к списку — оба видны на этом телефоне
  await finger(cdp, from, { hold: 450, to: (await s0.isVisible()) ? await mid(s0) : to0 });
  await page.waitForTimeout(300);
  assert.equal((await slots(page))[0], nkey, 'перетащили из списка на место 0');
  // 5. место 0 на место 2 — меняются
  const before2 = await slots(page);
  await finger(cdp, await mid(page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="0"]`)), { hold: 450, to: await mid(page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="2"]`)) });
  await page.waitForTimeout(300);
  const after2 = await slots(page);
  assert.equal(after2[0], before2[2]);
  assert.equal(after2[2], before2[0], 'поменялись местами');
  // 6. из поля в список — ушла с «Боя»
  const gone = after2[3];
  const s3 = await mid(page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="3"]`));
  const fb = await page.locator(`${L} .ft-pick-field`).boundingBox();
  // ниже поля — значит, в список (сам список может уходить за край экрана)
  await finger(cdp, s3, { hold: 450, to: { x: s3.x, y: Math.min((fb?.y || 0) + (fb?.height || 0) + 60, (ph.options.viewport?.height || 700) - 20) } });
  await page.waitForTimeout(300);
  assert.ok(!(await slots(page)).includes(gone), 'убрали в список');
  // 7. поле закреплено, листается только список (Алексей 2026-12-20): долистал до конца — поле на месте, и
  // последнюю плитку списка можно донести до места поля; шторка выше обычной
  const fy0 = (await page.locator(`${L} .ft-pick-field`).boundingBox())?.y;
  await page.locator(`${L} .ft-pick-scroll`).evaluate((e) => { e.scrollTop = e.scrollHeight; });
  await page.waitForTimeout(250);
  assert.equal((await page.locator(`${L} .ft-pick-field`).boundingBox())?.y, fy0, 'поле не уехало при прокрутке списка');
  const dTop = (await page.locator(`${L} .drawer`).boundingBox())?.y ?? 999;
  assert.ok(dTop < (ph.options.viewport?.height || 700) * 0.2, `шторка поднята до шапки героя (верх ${dTop})`);
  const last = page.locator(`${L} .ft-pick-pool .ft-pick-cell`).last();
  const lkey = /** @type {string} */ (await last.getAttribute('data-key'));
  const lb = await last.boundingBox();
  assert.ok(lb, 'последняя плитка списка видна после прокрутки');
  await finger(cdp, { x: lb.x + lb.width / 2, y: lb.y + lb.height / 2 }, { hold: 450, to: await mid(page.locator(`${L} .ft-pick-slots .ft-pick-cell[data-slot="0"]`)) });
  await page.waitForTimeout(300);
  assert.equal((await slots(page))[0], lkey, 'последнюю плитку списка донесли до места 0');
  // на «Бое» то же, что в поле окна
  const now = await page.$$eval('.ft-field[data-field="action"] .ft-grid > .ft-card', (cs) => cs.length);
  assert.equal(now, (await slots(page)).filter(Boolean).length, 'на «Бое» столько же, сколько в поле окна');
  assert.equal(await page.locator('.ft-pick-ghost').count(), 0, 'призрак плитки убран');
  assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
  await ctx.close();
});
