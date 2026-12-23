// Новый уровень у каждого из 13 классов, с 1 до 20, одними нажатиями — как его берёт игрок (Алексей 2026-12-23: «она
// должна быть идеальной»). На каждом листе окна и после каждого ответа смотрят сканеры: ничего не срезано и не уехало,
// всё под палец, текст не мельче 11 точек, на экране нет внутренних слов.
//  1. Никто нигде не застрял: у каждого шага есть что выбрать, «Взять» всегда достижимо.
//  2. Герой после 20 уровня полный: ядро не находит в нём пропущенных выборов.
//  3. Классы разложены по пяти телефонам, от узкого 320 точек до 412.
// Подклассы, которых здесь нет, проверяет tests/create/levelup.test.js (без экрана, все 118).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { openLevel, walkLevel, lookAt } from '../helpers/level.js';
import { newHero } from '../helpers/new-hero.js';
import { checkHero } from '../../engine/format/hero.js';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const bundle = rules2014();
const rules = makeRules(rules2014());

before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Класс, подкласс и телефон (ширина, высота). Подклассы взяты с самым большим числом своих выборов. @type {Array<[string, string, number, number]>} */
const RUNS = [
  ['wizard', 'school-of-divination', 360, 640], ['sorcerer', 'divine-soul', 375, 667], ['bard', 'lore', 390, 760],
  ['warlock', 'genie', 360, 740], ['druid', 'circle-of-the-land', 412, 839], ['fighter', 'battle-master', 375, 667],
  ['cleric', 'knowledge-domain', 360, 640], ['ranger', 'hunter', 390, 760], ['paladin', 'oath-of-vengeance', 360, 640],
  ['rogue', 'arcane-trickster', 360, 740], ['monk', 'way-of-the-four-elements', 375, 667], ['artificer', 'armorer', 412, 839],
  ['barbarian', 'totem-warrior', 360, 640],
];

/** Один класс с 1 до 20. @param {typeof RUNS[0]} run @returns {Promise<string[]>} что не так */
async function climb([cls, sub, width, height]) {
  const hero = newHero(cls, { sub });
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  /** @type {Map<string, string>} */
  const bad = new Map();
  const say = (/** @type {string} */ k, /** @type {string} */ t) => { if (!bad.has(k)) bad.set(k, `${cls} ${width}×${height}, ${t}`); };
  let lvl = 1;
  try {
    await page.goto(server.appUrl + 'stand/sheet/?tab=char');
    await waitReady(page);
    for (; lvl < 20; lvl++) {
      await openLevel(page);
      const r = await walkLevel(page, {
        want: { sub: [sub] },
        each: async (at, how) => {
          for (const x of await lookAt(page)) say(x.slice(0, x.indexOf(':')), `${lvl + 1} уровень, «${at.title}» (${how}): ${x}`);
          const room = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.lv-body')).clientHeight);
          if (room < 200) say('room', `${lvl + 1} уровень, «${at.title}»: списку осталось ${room} точек`);
        },
      });
      if (r.no) { say('stuck', `${lvl + 1} уровень: ${r.no}; прошли ${r.path.join(' → ')}`); break; }
    }
    const now = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
    if (now.build.lv.length !== 20) say('level', `дошли до ${now.build.lv.length} уровня`);
    for (const e of checkHero(now, rules)) say('hero ' + JSON.stringify(e), `герой 20 уровня неполный: ${JSON.stringify(e)}`);
    if (await page.locator('.lv-plus').count()) say('plus', 'на 20 уровне плюс остался');
    for (const e of errors) say('error ' + e, `ошибка страницы: ${e}`);
  } catch (e) { say('crash', `${lvl + 1} уровень: ${String(e).slice(0, 400)}`); }
  if (bad.size) await page.screenshot({ path: join(OUT_DIR, `level-all-${cls}.png`) }).catch(() => {});
  await ctx.close();
  return [...bad.values()];
}

test('все 13 классов: с 1 до 20 уровня одними нажатиями, на каждом листе всё влезло и под палец', { timeout: 900000 }, async () => {
  /** @type {string[]} */
  const all = [];
  const queue = [...RUNS];
  // по трое сразу: на машине проверок четыре ядра
  await Promise.all([0, 1, 2].map(async () => { for (let r = queue.shift(); r; r = queue.shift()) all.push(...await climb(r)); }));
  assert.deepEqual(all, []);
});

test('в списке есть все классы правил', () => {
  assert.deepEqual(RUNS.map((r) => r[0]).sort(), bundle.classes.map((/** @type {any} */ c) => c.id).sort());
});
