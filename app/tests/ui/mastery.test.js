// Мастерство оружия на «Бое» (Алексей, показ «Сейчас / Как станет» 2027-01-02): свойство освоенного оружия встаёт само
// там, где его решают. «Рассекающее» — второй удар кнопкой после урона, «Задевающее» — урон после «Мимо», «Быстрое» —
// вторая рука без бонусного действия, «Отвлекающее» — преимущество на следующем броске. Стол без мастерства этого не видит.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

/** Воин 5 уровня, Сила 18, в бою и на своём ходу. @param {any[]} items @param {string[] | null} kinds что освоил (null — стол 2014) */
const fighter = (items, kinds) => ({
  fmt: 1, id: 'stand-mastery', edition: '2014', books: 'all', who: { name: 'Борн' },
  build: {
    gen: 'manual', base: { str: 16, dex: 15, con: 14, int: 8, wis: 10, cha: 8 }, race: 'human-variant', bg: 'soldier',
    picks: { 'variant-human-asi': { str: 1, dex: 1 }, 'variant-human-feat': 'alert', 'variant-human-skill': 'arcana', 'variant-human-language': 'elvish', 'soldier-gaming': 'dice-set' },
    lv: Array.from({ length: 5 }, (_, i) => ({
      cls: 'fighter', hp: i ? 'avg' : 'max', ...(i === 2 ? { sub: 'champion' } : {}),
      picks: i === 0 ? { 'fighter-skills': ['perception', 'survival'], 'fighter-style': 'defense', ...(kinds ? { 'fighter-mastery': kinds.slice(0, 3).map((k) => `mastery-${k}`) } : {}) }
        : i === 3 ? { asi: { ab: { con: 2 } }, ...(kinds ? { 'fighter-mastery': `mastery-${kinds[3]}` } : {}) } : {},
    })),
  },
  ...(kinds ? { house: { mix: { 'rule:mastery': '2024' } } } : {}),
  state: { hp: { cur: 40, temp: 0 }, turn: { n: 1, me: true, used: {} } }, bag: { items },
});

/** @param {any} hero */
async function open(hero) {
  const ctx = await browser.newContext(PHONES[2].options);
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    // к20 без 1 и 20: всегда есть «Попал» и «Мимо»
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; };
  }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  return { ctx, page, errors };
}
const card = (/** @type {any} */ page, /** @type {string} */ uid) => page.locator(`.ft-card[data-atk="${uid}"]`).first();
/** Ударить и ответить. @param {any} page @param {string} uid @param {'Попал' | 'Мимо'} say */
async function strike(page, uid, say) {
  await card(page, uid).tap();
  await page.tap('.drawer .ft-flow .r3-go');
  await page.tap(`.drawer .go:has-text("${say}")`);
}
const used = (/** @type {any} */ page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.turn.used);

test('«Рассекающее»: после урона кнопка «Ударить второго», удар без траты хода; без мастерства её нет', async () => {
  const axe = [{ uid: 'a', id: 'greataxe', eq: 'both' }];
  const { ctx, page, errors } = await open(fighter(axe, ['greataxe', 'longsword', 'dagger', 'maul']));
  await strike(page, 'a', 'Попал');
  const was = await used(page);
  await page.tap('.drawer .go:has-text("Ударить второго")');
  assert.match(await page.textContent('.drawer.is-in:not(.is-behind)') || '', /Рассекающее/);
  await page.tap('.drawer.is-in:not(.is-behind) .ft-flow .r3-go');
  await page.tap('.drawer.is-in:not(.is-behind) .go:has-text("Попал")');
  const now = await used(page);
  assert.deepEqual([now.action, now.atk], [was.action, was.atk], 'второй удар не взял ни действия, ни атаки');
  assert.equal(await page.locator('.drawer.is-in:not(.is-behind) .go:has-text("Ударить второго")').count(), 0, 'раз за ход');
  assert.deepEqual(errors, []);
  await ctx.close();

  const old = await open(fighter(axe, null));
  await strike(old.page, 'a', 'Попал');
  await old.page.waitForSelector('.drawer .tot-v');
  assert.equal(await old.page.locator('.drawer .go:has-text("Ударить второго")').count(), 0);
  assert.deepEqual(old.errors, []);
  await old.ctx.close();
});

test('«Задевающее»: «Мимо» даёт урон, равный модификатору; «Быстрое»: вторая рука без бонусного действия', async () => {
  const g = await open(fighter([{ uid: 'a', id: 'greatsword', eq: 'both' }], ['greatsword', 'longsword', 'dagger', 'maul']));
  await strike(g.page, 'a', 'Мимо');
  await g.page.locator('.drawer', { hasText: 'цель всё равно получает' }).waitFor();
  assert.match((await g.page.locator('.drawer.is-in:not(.is-behind)').innerText()).replace(/\s+/g, ' '), /Задевающее: вы промахнулись, но цель всё равно получает 3/);
  assert.deepEqual(g.errors, []);
  await g.ctx.close();

  const n = await open(fighter([{ uid: 'a', id: 'handaxe', eq: 'main' }, { uid: 'b', id: 'dagger', eq: 'off' }], ['dagger', 'longsword', 'greataxe', 'maul']));
  await strike(n.page, 'a', 'Попал');
  await n.page.tap('.drawer [data-twf="b"]');
  await n.page.tap('.drawer.is-in:not(.is-behind) .ft-flow .r3-go');
  await n.page.waitForSelector('.drawer .tot-v');
  assert.ok(!(await used(n.page)).bonus, 'бонусное действие осталось');
  assert.deepEqual(n.errors, []);
  await n.ctx.close();
});

test('«Отвлекающее»: следующий бросок по этой цели сразу с преимуществом', async () => {
  const { ctx, page, errors } = await open(fighter([{ uid: 'a', id: 'rapier', eq: 'main' }], ['rapier', 'longsword', 'dagger', 'maul']));
  await strike(page, 'a', 'Попал');
  await page.waitForSelector('.drawer .tot-v');
  await page.locator('.drawer-close').first().click();
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  assert.doesNotMatch(String(await card(page, 'a').getAttribute('class')), /is-spent/, 'вторая атака ещё есть');
  await card(page, 'a').tap();
  const say = (await page.locator('.drawer.is-in:not(.is-behind)').innerText()).replace(/\s+/g, ' ');
  assert.match(say, /Преимущество Отвлекающее/);
  assert.match(say, /Бросить 2к20/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
