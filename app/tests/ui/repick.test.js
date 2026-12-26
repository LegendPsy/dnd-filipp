// «Выбор после отдыха» в окне «Отдых» (последняя сверка, шаг 7): заговор волшебника меняют списком, время года — кнопкой,
// несделанный выбор старого героя виден и делается там же. Ядро: core/repick.js, проверка tests/rules/final-tails.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { hero, run } from '../rules/final-kit.js';
import { ART20 } from '../../samples/art20.js';
import { openSpellBook } from '../helpers/magic.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} h */
async function open(h) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  await waitReady(page);
  await page.locator('.rest-moon').first().click();
  await page.locator('.rest-pick').first().waitFor();
  await page.waitForTimeout(400);
  return { page, errors };
}

test('заговор волшебника и несделанный выбор: список, выбор, окно «Отдых» снова на месте', async () => {
  const h = hero('wizard', 5, 'school-of-illusion', { picks: { 'wizard-cantrips': ['minor-illusion', 'fire-bolt', 'light', 'mage-hand'], 'wizard-skills': ['arcana', 'history'], 'dwarf-tool': ['smiths-tools'] } });
  h.house = { ...h.house, opt: { ...h.house?.opt, tce: true } };
  const { page, errors } = await open(run(h, [{ t: 'rest.long' }]));
  await page.screenshot({ path: join(OUT_DIR, 'repick-1.png') });
  const row = page.locator('.rest-pick[data-pick="wizard-cantrips"]');
  await row.locator('.nw-b').click();
  await page.locator('.app-notice [data-id="light"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(OUT_DIR, 'repick-2.png') });
  await page.locator('.app-notice [data-id="ray-of-frost"]').click();
  await page.waitForTimeout(500);
  assert.match(await row.innerText(), /Луч холода/);
  assert.equal(await row.locator('.nw-b').count(), 0, 'за отдых меняют один заговор');
  const other = page.locator('.rest-pick[data-pick="improved-minor-illusion-cantrip"]');
  assert.match(await other.innerText(), /Не выбрано/);
  await other.locator('.nw-b').click();
  await page.locator('.app-notice [data-id="dancing-lights"]').click();
  await page.waitForTimeout(500);
  assert.equal(await other.count(), 0, 'выбор сделан, строки больше нет');
  await page.screenshot({ path: join(OUT_DIR, 'repick-3.png') });
  assert.deepEqual(errors, []);
  await page.close();
});

test('время года эладрина: без отдыха строка говорит, когда меняют; после отдыха меняется кнопкой', async () => {
  const h = hero('fighter', 5, null, { picks: { 'fighter-style': ['defense'] } });
  h.build.race = 'elf';
  h.build.sub = 'eladrin';
  h.build.picks = { 'eladrin-season': 'winter' };
  const a = await open(h);
  const row = a.page.locator('.rest-pick[data-pick="eladrin-season"]');
  assert.match(await row.innerText(), /Зима[^]*Сменится после долгого отдыха/);
  assert.equal(await row.locator('.nw-b').count(), 0);
  await a.page.close();
  const { page, errors } = await open(run(h, [{ t: 'rest.long' }]));
  await page.locator('.rest-pick[data-pick="eladrin-season"] .nw-b').click();
  await page.locator('.app-notice button', { hasText: /^Лето$/ }).click();
  await page.waitForTimeout(500);
  assert.match(await page.locator('.rest-pick[data-pick="eladrin-season"]').innerText(), /Лето/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('книга ритуалов «Ритуального заклинателя»: плитка в «Запасах», «Переписать новое» с ценой, запись появилась', async () => {
  const h = hero('fighter', 5);
  Object.assign(h.build.lv[3].picks, { asi: { feat: 'ritual-caster' }, 'ritual-caster-class': 'ritual-caster-wizard', 'ritual-caster-wizard-rituals': ['identify', 'find-familiar'] });
  h.bag.money = { gp: 120 };
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = watchErrors(page);
  await page.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await openSpellBook(page, 1);
  assert.match(await page.locator('.drawer-title').last().innerText(), /Книга ритуалов/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'ritual-1.png') });
  await page.locator('.drawer .use-btn:visible', { hasText: 'Переписать новое' }).click();
  await page.locator('.drawer .bk-copy [data-spell="alarm"]').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'ritual-2.png') });
  await page.locator('.drawer .use-btn:visible', { hasText: 'Переписать: 50 зм, 2 часа' }).click();
  await page.locator('.drawer .bk-ln[data-spell="alarm"]').waitFor();
  assert.deepEqual(errors, []);
  await page.close();
});

test('изобретатель: вид урона своим знаком, заклинание с кругом, оба и источник открывают описание; «i» на луне гаснет', async () => {
  const day = [{ t: 'pick.set', c: 'spell-storing-spell', opts: { v: 'continual-flame' } }, { t: 'pick.set', c: 'resistant-armor-type', opts: { v: 'psy' } }];
  const { page, errors } = await open(run(ART20, [{ t: 'rest.long' }, ...day, { t: 'rest.long' }]));
  const dmg = page.locator('.rest-pick[data-pick="resistant-armor-type"]'), spell = page.locator('.rest-pick[data-pick="spell-storing-spell"]');
  assert.equal(await dmg.locator('.tk-dmg .mk-g').count(), 1);
  assert.equal(await spell.locator('.tk-lvl').innerText(), 'II');
  assert.equal(await page.locator('.rest-modes > .part-h > .i-b').count(), 1, 'тот же «i» у раздела');
  assert.equal(await page.locator('.rest-moon > .i-b').count(), 0, 'окно открыли — знак на луне погас');
  for (const [tap, title] of /** @type {const} */ ([[dmg.locator('.ft-card'), 'Психическая энергия'], [spell.locator('.ft-card'), 'Вечный огонь'], [dmg.locator('.src-link'), 'Устойчивый доспех'], [spell.locator('.src-link'), 'Хранящий заклинания предмет']])) {
    await tap.click();
    await page.locator('.drawer-title', { hasText: title }).last().waitFor();
    await page.locator('.up-line:visible').last().click();
    await dmg.waitFor();
    await page.waitForTimeout(400);
  }
  await dmg.locator('.nw-b').click();
  await page.locator('.app-notice .is-dmg[data-id="fire"]').click();
  await page.waitForTimeout(500);
  assert.match(await dmg.innerText(), /Огонь/);
  assert.deepEqual(errors, []);
  await page.close();
});
