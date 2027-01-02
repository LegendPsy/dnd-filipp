// Часть «Приёмы мастера боевых искусств и магические выстрелы» (заход 3, порция 5.3): сцены engine/ui/live/parts/maneuvers.js, материалы
// maneuvers-mats.js, броски maneuvers-rolls.js. Нажатия настоящие: приём тратит кость, бросает её и только потом играет на плитке.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { masterHero, archerHero } from '../helpers/maneuvers.js';
import * as scenes from '../../engine/ui/live/parts/maneuvers.js';
import * as mats from '../../engine/ui/live/parts/maneuvers-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/maneuvers-rolls.js';

testPart({ name: 'приёмы и выстрелы', mats, jobs: 2, scenes: { WAYS: {} }, uses: [] });

const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }];
/** Плитка в правой шторке и кнопки окна после неё. @type {[string, string[], any[]?][]} */
const PRESS = [
  // «Быстрый бросок» уже занял приём этой атаки, добавить к урону нечего: после «Попал» урон летит сам
  ['man-commanders-strike', ['^Бросить', '^Готово']], ['man-evasive-footwork', ['^Бросить', '^Готово']], ['man-rally', ['^Бросить', '^Готово']],
  ['man-feinting-attack', ['^Использовать']], ['man-lunging-attack', ['^Использовать']], ['man-quick-toss', ['^К удару', '^Ручной топор', '^Бросить', '^Попал', '^Готово'], FIGHT],
  ['man-bait-and-switch', ['^Выбрать, на кого', '^На себя', '^Готово']], ['shot-grasping-arrow', ['^Бросить', '^Готово']],
];
/** Кость летит в чужой удар: оружие, что добавить. @type {[string, string, string][]} */
const HITS = [
  ['man-disarming-attack', 'Длинный меч', 'Обезоруживающая атака'], ['man-distracting-strike', 'Длинный меч', 'Отвлекающий удар'], ['man-goading-attack', 'Длинный меч', 'Провоцирующая атака'],
  ['man-maneuvering-attack', 'Длинный меч', 'Манёвренная атака'], ['man-menacing-attack', 'Длинный меч', 'Угрожающая атака'], ['man-pushing-attack', 'Длинный меч', 'Толкающая атака'],
  ['man-sweeping-attack', 'Длинный меч', 'Широкий удар'], ['man-trip-attack', 'Длинный меч', 'Сбивающая атака'], ['man-grappling-strike', 'Длинный меч', 'Удар с захватом'],
  ['shot-banishing-arrow', 'Длинный лук', 'Изгоняющая стрела'], ['shot-beguiling-arrow', 'Длинный лук', 'Чарующая стрела'], ['shot-bursting-arrow', 'Длинный лук', 'Разрывная стрела'],
  ['shot-enfeebling-arrow', 'Длинный лук', 'Ослабляющая стрела'], ['shot-grasping-arrow', 'Длинный лук', 'Опутывающая стрела'], ['shot-shadow-arrow', 'Длинный лук', 'Теневая стрела'],
];

test('приёмы и выстрелы: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...PRESS.map((x) => x[0]), 'shot-banishing-arrow'].sort(), Object.keys(scenes.WAYS).sort());
});
test('приёмы и выстрелы: у каждого рисунка броска есть дело, у каждого дела рисунок', () => {
  const used = new Set(Object.values(BOOK).flat());
  assert.deepEqual(Object.keys(FORMS).filter((f) => !used.has(f)), []);
  for (const [id] of HITS) if (id !== 'man-grappling-strike') assert.ok(BOOK[id]?.every((f) => FORMS[f]), id);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
const hero = (/** @type {string} */ id, /** @type {any} */ o) => (id.startsWith('man-') ? masterHero : archerHero)([id.replace(/^(man|shot)-/, '')], o);
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1. @param {any} h @param {any} o */
async function open(h, o) {
  const x = await openAt(browser, server, h, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
/** @param {[string, string[], any[]?]} x @param {any} o */
async function press([id, keys, set], o) {
  const { ctx, page, errors } = await open(hero(id, {}), o);
  if (set) await play(page, set);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
  for (const k of keys) await tap(page, k);
  await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
}
for (const [say, o] of /** @type {[string, any][]} */ ([['на телефоне', PHONE], ['на компьютере', DESK]])) for (let i = 0; i < 2; i++) test(`приёмы и выстрелы: нажатые в правой шторке играют ${say} (${i + 1} из 2)`, async () => {
  for (const x of PRESS.filter((_, k) => k % 2 === i)) await press(x, o);
});

/** Ударить и добавить приём. @param {Page} page @param {string} weapon @param {string} n */
async function strike(page, weapon, n) { for (const k of [`^${weapon}`, '^Бросить', '^Попал', `^${n}`, '^Применить', '^Бросить']) await tap(page, k); }
for (let i = 0; i < 3; i++) test(`приёмы и выстрелы: кость в ударе рисует и не роняет страницу (${i + 1} из 3)`, async () => {
  for (const [id, weapon, n] of HITS.filter((_, k) => k % 3 === i)) {
    const { ctx, page, errors } = await open(hero(id, {}), i === 1 ? DESK : PHONE);
    if (id === 'man-grappling-strike') {
      // кость этого приёма идёт не в урон, а к захвату: после урона, своим броском Атлетики
      await play(page, FIGHT);
      for (const k of [`^${weapon}`, '^Бросить', '^Попал', '^Бросить', '^К проверке', '^Атлетика', '^Бросить']) await tap(page, k);
    } else await strike(page, weapon, n);
    await page.locator('.r2-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${id}: рисунка броска нет`));
    await tap(page, id === 'man-grappling-strike' ? '^Победил' : '^Готово'); assert.deepEqual(errors, [], id); await ctx.close();
  }
});

// до 18 уровня костей у стрелы нет: в окне ей играть нечем, поэтому сцена на листе, и «+0» игроку не пишем
test('приёмы и выстрелы: изгоняющая стрела без костей играет на листе', async () => {
  const { ctx, page, errors } = await open(hero('shot-banishing-arrow', { n: 10 }), PHONE);
  for (const k of ['^Длинный лук', '^Бросить', '^Попал']) await tap(page, k);
  const tile = page.locator('.r3-card .ft-card:visible, .r3-card button:visible').filter({ hasText: /^Изгоняющая/ }).last();
  await tile.waitFor(); assert.doesNotMatch(await tile.innerText(), /\+0/);
  for (const k of ['^Изгоняющая', '^Применить', '^Бросить', '^Готово']) await tap(page, k);
  await plays(page, 'изгоняющая стрела'); assert.deepEqual(errors, []); await ctx.close();
});
