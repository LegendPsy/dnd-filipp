// УСИЛЕННОЕ ЗАКЛИНАНИЕ ПАЛЬЦЕМ (Алексей 2026-12-24: «хочу перебросить какие-то кубики, у меня нет на это никакой
// возможности… в старой версии работает более интуитивно»): нажимают сами кубики на стекле, выбранные летят заново,
// остальные лежат теми же числами; «Всего» равно сумме кубиков; «Отменить» возвращает и числа, и единицу.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
const HERO = structuredClone(SORC5);
for (const lv of HERO.build.lv) if (lv.picks?.metamagic) lv.picks.metamagic = ['twinned', 'empowered'];

for (const roll of ['auto', 'self']) {
  test(`${roll === 'auto' ? '«Сразу результат»' : '«Бросаю сам»'}: выбрать кубики двух лучей, перебросить, отменить`, async () => {
    const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
    await ctx.addInitScript((h) => {
      /** @type {any} */ (globalThis).APP_STAND_HERO = h;
      // к20 без 1 и 20: иначе луч решается сам, и «Попали все» уже не про все; к6 при этом разные
      let k = 0;
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (/** @type {any} */ a) => {
        if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
        a[0] = 10 + (k++ % 7);
        return a;
      };
    }, HERO);
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const errors = watchErrors(page);
    await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=${roll}`);
    await waitReady(page);
    const rolls = async (/** @type {() => Promise<any>} */ act) => {
      const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
      await act();
      if (roll === 'self') {
        await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was || (w.APP_TRAY?.holding && w.APP_TRAY.dice.some((/** @type {any} */ d) => d.state === 'hand') && !w.APP_TRAY.dice.some((/** @type {any} */ d) => d.state === 'in')); }, n);
        const st = /** @type {any} */ (await page.locator('.r2-stage').boundingBox());
        if (await page.evaluate(() => /** @type {any} */ (window).APP_TRAY?.holding)) await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.6);
      }
      await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
    };
    const row = () => page.locator('.r2-die').evaluateAll((l) => l.map((b) => Number(/выпало (\d+)/.exec(b.getAttribute('aria-label') || '')?.[1])));
    const total = async () => Number(await page.locator('.r2-line .r2-total').innerText());
    const lie = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'rest').map((/** @type {any} */ d) => d.shown).sort());
    const points = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.res?.['sorcery-points'] ?? 0);
    const sum = (/** @type {number[]} */ l) => l.reduce((a, b) => a + b, 0);

    await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
    await rolls(() => page.locator('.drawer .r3-all').click());
    await page.waitForTimeout(300);
    await page.locator('.r2-dock button', { hasText: 'Попали все' }).click();
    await rolls(() => page.locator('.r2-foot .r2-btn', { hasText: 'Бросить урон' }).click());
    await page.locator('.r2-die').nth(5).waitFor();
    const was = await row();
    const p0 = await points();
    assert.equal(was.length, 6, 'три луча по два кубика');
    assert.equal(await total(), sum(was));
    for (const b of await page.locator('.r2-die').all()) {
      const r = /** @type {any} */ (await b.boundingBox());
      assert.ok(r.width >= 44 || await b.getAttribute('data-small'), 'кубик нажимается пальцем');
    }
    // нажали кубик первого луча и кубик третьего — шаг выбора открылся сам
    await page.locator('.r2-die').nth(1).click();
    await page.locator('.r2-die').nth(4).click();
    assert.equal(await page.locator('.r2-zone .tb-apply').innerText(), 'Перебросить 2 кубика');
    assert.equal(await page.locator('.r2-die[aria-pressed="true"]').count(), 2);
    // отпустили и выбрали снова
    await page.locator('.r2-die').nth(4).click();
    assert.equal(await page.locator('.r2-zone .tb-apply').innerText(), 'Перебросить 1 кубик');
    await page.locator('.r2-die').nth(4).click();
    await rolls(() => page.locator('.r2-zone .tb-apply').click());
    const log = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').slice(-3).flatMap((/** @type {any} */ e) => e.dice));
    log.forEach((/** @type {any} */ d, /** @type {number} */ i) => assert.equal(d.was ?? d.v, was[i], `кубик ${i + 1}: прежнее число на месте`));
    assert.deepEqual(log.map((/** @type {any} */ d) => d.was !== undefined), [false, true, false, false, true, false], 'переброшены ровно выбранные');
    assert.equal(await total(), sum(log.map((/** @type {any} */ d) => d.v)), '«Всего» равно сумме кубиков');
    assert.deepEqual(await lie(), log.map((/** @type {any} */ d) => d.v).sort(), 'на стекле те же числа');
    assert.equal(await page.locator('.r2-die').count(), 0, 'второй раз к этому урону нельзя');
    assert.equal(await points() - p0, 1, 'единица потрачена');
    // отменить: всё как было
    await page.locator('.r2-zone .tb-item', { hasText: 'Усиленное' }).click();
    await rolls(() => page.locator('.r2-zone .tb-apply').click());
    await page.locator('.r2-die').nth(5).waitFor();
    assert.deepEqual(await row(), was);
    assert.equal(await total(), sum(was));
    assert.equal(await points(), p0, 'единица вернулась');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('урон, который заклинание наносит потом своей кнопкой (Паутина горит): кубик перебрасывается так же', async () => {
  const hero = structuredClone(HERO);
  for (const lv of hero.build.lv) if (lv.picks?.['sorcerer-spells']?.[0] === 'scorching-ray') lv.picks['sorcerer-spells'] = ['web'];
  hero.state.act = [{ id: 'web', src: 'spell', slot: 2, left: '1 h', conc: true, opts: { cls: 'sorcerer' } }];
  hero.state.conc = { id: 'web' };
  hero.prefs = { ...(hero.prefs || {}), fight: { cls: ['act:web-burn'] } };
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=auto`);
  await waitReady(page);
  const log = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.of === 'web-burn'));
  const points = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.res?.['sorcery-points'] ?? 0);
  const landed = (/** @type {() => Promise<any>} */ act) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0).then(async (n) => {
    await act();
    await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
  });
  await page.locator('.ft-fields .ft-card', { hasText: 'Паутина горит' }).click();
  await landed(() => page.locator('.drawer .r3-go').click());
  await page.locator('.r2-die').nth(1).waitFor();
  const p0 = await points();
  await page.locator('.r2-die').nth(1).click();
  await landed(() => page.locator('.r2-zone .tb-apply').click());
  const [e] = (await log()).slice(-1);
  assert.deepEqual(e.dice.map((/** @type {any} */ d) => d.was !== undefined), [false, true]);
  assert.equal(await points() - p0, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});
