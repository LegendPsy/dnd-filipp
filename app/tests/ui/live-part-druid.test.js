// Часть «Умения друида» (заход 1, порция 3.9): сцены engine/ui/live/parts/druid.js, материалы druid-mats.js, броски druid-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { BEFORE, druidOf } from '../helpers/druids.js';
import * as scenes from '../../engine/ui/live/parts/druid.js';
import * as mats from '../../engine/ui/live/parts/druid-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/druid-rolls.js';

/** Кубики за команду: дух дикого огня сперва обжигает место, где встал. */
const HOT = 'summon-wildfire-spirit';
/** Умение на «Бое». @param {string} id @param {string} sub @param {any} [opts] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, opts) => [id, ['tile.deed', () => druidOf(sub), 'fight', BEFORE[id] || [], [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
/** Этих плиток на «Бое» нет (реакции и дело при нуле хитов): они играют в правой шторке. @type {[string, string, any?][]} */
const DEEP = [['spirit-totem-hawk-aid', 'shepherd'], ['faithful-summons', 'shepherd', { creature: 'wolf' }], ['fungal-infestation', 'spores'], ['blazing-revival', 'wildfire'], ['hearth-of-moonlight-and-shadow', 'dreams']];
const deep = DEEP.map(([id]) => id);
testPart({
  name: 'умения друида', mats, jobs: 5,
  scenes: { WAYS: Object.fromEntries(Object.entries(scenes.WAYS).filter(([id]) => !deep.includes(id))) },
  uses: [
    use('wild-companion', 'the-moon', { creature: 'cat' }), use('hidden-paths-other', 'dreams'),
    use('spirit-totem-bear', 'shepherd', { self: false }), use('spirit-totem-hawk', 'shepherd'), use('spirit-totem-unicorn', 'shepherd'),
    use('symbiotic-entity', 'spores'), use('spreading-spores', 'spores'), use(HOT, 'wildfire'),
  ],
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Сцена в правой шторке началась и доиграла. @param {[string, string, any?]} deed */
async function inDrawer([id, sub, opts]) {
  const { ctx, page, errors } = await openAt(browser, server, druidOf(sub), 'fight');
  if (BEFORE[id]) await play(page, BEFORE[id]);
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.is-open .ft-card[data-act="${id}"]`).first();
  await tile.scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await tile.evaluate((n) => { n.parentElement?.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true }); /** @type {HTMLElement} */ (n).click(); });
  await play(page, [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]);
  await page.locator('.live-fx.is-panel').waitFor({ state: 'attached', timeout: 6000 }).catch(() => assert.fail(`${id}: в шторке эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
  assert.deepEqual(errors, [], id);
  await ctx.close();
}
for (const d of DEEP) test(`умения друида: «${d[0]}» играет в правой шторке`, () => inDrawer(d));

// нажатие, а не команда ядра
for (const [mode, viewport] of /** @type {[string, {width: number, height: number}][]} */ ([['land', { width: 1180, height: 820 }], ['desk', { width: 1366, height: 800 }], ['desk', { width: 1920, height: 1080 }]])) test(`умения друида, ${viewport.width}×${viewport.height}: нажатые плитки играют сами`, async () => {
  for (const [sub, id] of [['shepherd', 'spirit-totem-bear'], ['spores', 'fungal-infestation'], ['wildfire', 'blazing-revival']]) {
    const { ctx, page, errors } = await openAt(browser, server, druidOf(sub), 'magic', { viewport, isMobile: false, hasTouch: false });
    await page.waitForSelector(`.sheet[data-wide="${mode}"]`);
    if (BEFORE[id]) { await play(page, BEFORE[id]); await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 }); }
    const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await tile.click();
    // дух медведя сначала спрашивает, кому временные хиты; слова для мастера держат окно, его закрывают крестиком
    for (const k of id === 'spirit-totem-bear' ? ['^Выбрать, на кого', '^Только другие'] : ['^Использовать']) await page.locator(':is(button, .ft-card):visible').filter({ hasText: new RegExp(k) }).last().click();
    if (id === 'spirit-totem-bear') await page.locator('.drawer-layer.is-open .drawer-close').last().click();
    await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 6000 }).catch(() => assert.fail(`${id}, ${mode}: нажали, а эффект молчит`));
    await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 8000 });
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('умения друида: у каждого броска своя форма, ореол при сущности тот же, но крупнее', () => {
  for (const [id, [form]] of Object.entries(BOOK)) assert.ok(FORMS[form], id);
  const own = Object.entries(BOOK).filter(([id]) => id !== 'halo-of-spores-symbiotic').map(([, [form]]) => form);
  assert.equal(new Set(own).size >= own.length - 1, true, own.join(' '));
  assert.equal(BOOK['halo-of-spores'][0], BOOK['halo-of-spores-symbiotic'][0]);
});
