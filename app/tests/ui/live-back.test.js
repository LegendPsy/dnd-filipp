// «Отменить» показывает, что вернулось (engine/ui/live/back.js): находит изменённые места, число отщёлкивает назад,
// нажатие посреди эффекта не теряется.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { openAt, play, face, fresh } from '../helpers/live.js';
import { SORC5 } from '../../samples/sorc5.js';
import { DRUID14 } from '../../samples/druid14.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const darkness = { t: 'cast', spell: 'darkness', slot: 2 };
/** Герой, вкладка, шаг, что должно отозваться на «Отменить». @type {[string, any, string, any[], RegExp][]} */
const CASES = [
  ['урон: хиты', SORC5, 'fight', [{ t: 'hp.damage', n: 9 }], /^\S*vit-hp\S*$/],
  ['заклинание: его плитка и «Держу»', SORC5, 'fight', [darkness], /^(?=.*ft-card)(?=.*gone)/],
  ['состояние: кнопка внизу', SORC5, 'fight', [{ t: 'cond.on', id: 'poisoned' }], /foot-b/],
  ['вещь в сумке: плитка вещи и груз', SORC5, 'bag', [{ t: 'item.add', id: 'longsword' }], /^(?=.*gone)(?=.*b2-load)/],
  ['вещь, когда открыт «Бой»: вкладка предметов', SORC5, 'fight', [{ t: 'item.add', id: 'longsword' }], /^tab-bag$/],
  ['ячейка, когда открыт «Персонаж»: вкладка боя', SORC5, 'char', [{ t: 'slot.set', lvl: 1, used: 1 }], /^tab-fight$/],
];

for (const [n, hero, tab, act, want] of CASES) {
  test(`отмена показывает, что вернулось: ${n}`, async () => {
    const { ctx, page, errors } = await openAt(browser, server, hero, tab);
    await play(page, act);
    await still(page);
    await page.locator('.hero-top .ft-undo').click();
    await page.locator('.live-fx[data-back]').waitFor({ state: 'attached' });
    assert.match(await page.locator('.live-fx').getAttribute('data-back') || '', want);
    await still(page);
    const end = await face(page);
    assert.equal(end.left, 0, 'слой не убран');
    // строка «Отменено» живёт до следующей перерисовки: остальное ровно то же
    const word = (/** @type {string} */ s) => s.replace(/Отменено: .*?(?=\s*(I II|Раунд|$|\|))/, '').replace('Ничего не действует', '').replace(/\s+/g, ' ');
    assert.equal(word(end.text).slice(-120), word((await fresh(page)).text).slice(-120));
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('отмена: число идёт от прежнего к вернувшемуся, а нажатие посреди эффекта попадает в кнопку', async () => {
  const { ctx, page, errors } = await openAt(browser, server, SORC5, 'fight');
  await play(page, [{ t: 'hp.damage', n: 9 }]);
  await still(page);
  const hp = () => page.evaluate(() => document.querySelector('.vit-hp .tile-v b')?.textContent);
  const max = SORC5.state.hp.cur;
  assert.equal(await hp(), String(max - 9));
  await page.locator('.hero-top .ft-undo').click();
  await page.locator('.live-fx[data-back]').waitFor({ state: 'attached' });
  assert.equal(await hp(), String(max - 9), 'до срыва стоит прежнее');
  await page.locator('.sheet-pane:not(.is-old-side) .vit-hp').tap();
  await page.locator('.drawer').first().waitFor({ state: 'visible' });
  assert.equal(await hp(), String(max), 'прервали — число уже верное');
  assert.equal(await page.locator('.live-fx').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('отмена облика: лист переворачивается обратно, как при снятии', async () => {
  const { ctx, page, errors } = await openAt(browser, server, DRUID14, 'fight');
  await play(page, [{ t: 'form.enter', creature: 'brown-bear', via: 'wild-shape' }]);
  await still(page);
  await page.locator('.hero-top .ft-undo').click();
  await page.locator('.sheet-pane[data-turn]').first().waitFor({ state: 'attached' });
  assert.equal(await page.locator('.live-fx').count(), 0);
  await page.locator('.sheet-pane[data-turn]').waitFor({ state: 'detached' });
  assert.deepEqual(errors, []);
  await ctx.close();
});
