// Урон по призванным, который доводит до нуля (ОБ-2, ОБ-3, ОБ-4, 2027-01-02). Сверяется сам герой: у кого стали какие хиты.
//  1. Стая зомби: про крит спрашивают один раз, ответ идёт каждому, и только потом лист говорит «Урон записан».
//  2. Кто-то из стаи от удара не падает: вопрос всё равно один, урон записан всем.
//  3. Излучение: стойкость нежити от него не спасает, поэтому его можно выбрать.
//  4. Погибший назван на листе следующего существа; о последнем говорит окно.
//  5. Вопрос ядра, который экран пропустил, задаёт общая записка «Остался вопрос».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { DRUID } from '../../stand/sheet/druid.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/**
 * Лист, где рядом эти существа. @param {Array<[string, number]>} who вид и хиты
 * @param {number} die что показывают кубики (0 — единицы, 19 — двадцатка на к20)
 * @param {(p: {page: import('playwright').Page, hp: () => Promise<Record<string, number>>, hurt: (n: number, more?: () => Promise<void>) => Promise<void>, go: (t: string|RegExp) => Promise<void>, note: () => Promise<string>}) => Promise<void>} fn
 */
async function open(who, die, fn) {
  const h = /** @type {any} */ (structuredClone(DRUID));
  h.state.sum = who.map(([id, cur], i) => ({ uid: `t${i + 1}`, id, via: 'animate-dead', slot: 5, cls: 'druid', turn: 'own-init', order: 'none', hp: { cur, temp: 0 } }));
  delete h.state.conc;
  const ctx = await browser.newContext({ ...PHONES[1].options, reducedMotion: 'reduce' });
  await ctx.addInitScript(({ h, die }) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = die; return a; };
  }, { h, die });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=summon`);
  assert.equal(await waitReady(page), '1');
  const press = async (/** @type {import('playwright').Locator} */ l) => { await l.waitFor({ state: 'attached' }); await l.evaluate((/** @type {HTMLElement} */ e) => e.click()); };
  const go = (/** @type {string|RegExp} */ t) => press(page.locator('.drawer button, .app-notice button').filter({ visible: true, hasText: t }).first());
  try {
    await fn({
      page, go,
      hp: () => page.evaluate(() => Object.fromEntries((/** @type {any} */ (window).APP_SHEET.journal.hero.state.sum || []).map((/** @type {any} */ s) => [s.uid, s.hp.cur]))),
      hurt: async (n, more) => {
        await press(page.locator('.sm2-head .vit-hp').filter({ visible: true }).first());
        await page.locator('.drawer input').first().fill(String(n));
        await more?.();
        await go('Записать урон');
      },
      note: async () => (await page.waitForFunction(() => [...document.querySelectorAll('.sm2-note, .drawer-layer.is-open .sm-note, .drawer-layer.is-open .ft-note')].map((e) => (e.textContent || '').replace(/\u00ad/g, '')).join(' ').trim())).jsonValue(),
    });
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
}
/** Отметить остальных в «Кого задело тем же уроном». @param {import('playwright').Page} page @param {string[]} ids */
const mark = async (page, ...ids) => { for (const id of ids) await page.locator(`.drawer [data-uid="${id}"]`).evaluate((/** @type {HTMLElement} */ e) => e.click()); };
const QUESTION = '.app-notice:not(.is-off)';

test('стая зомби: смертельный урон записан каждому, про крит спрашивают один раз', async () => {
  await open([['zombie', 10], ['zombie', 10], ['zombie', 22]], 0, async (p) => {
    await p.hurt(12, () => mark(p.page, 't2', 't3'));
    await p.page.locator(QUESTION).first().waitFor();
    assert.deepEqual(await p.hp(), { t1: 10, t2: 10, t3: 22 }, 'пока не ответили, никому ничего не записано');
    await p.go(/крит/);
    const t = await p.note();
    assert.equal(await p.page.locator(QUESTION).count(), 0, 'второй раз не спрашивают');
    assert.deepEqual(await p.hp(), { t3: 10 });
    assert.match(t, /Урон 12: Зомби 1, Зомби 2, Зомби 3\. Исчезли: Зомби 1, Зомби 2\./);
  });
  // не крит, на кубике 20: оба устояли на 1 хите
  await open([['zombie', 10], ['zombie', 4]], 19, async (p) => {
    await p.hurt(12, () => mark(p.page, 't2'));
    await p.go(/^Нет$/);
    const t = await p.note();
    assert.deepEqual(await p.hp(), { t1: 1, t2: 1 });
    assert.equal((t.match(/остался 1 хит/g) || []).length, 2, t);
  });
});

test('зомби и излучение: вид урона можно выбрать, вопроса и спасброска нет', async () => {
  await open([['zombie', 5], ['zombie', 5]], 19, async (p) => {
    await p.hurt(6, async () => { await p.go('Излучение'); await mark(p.page, 't2'); });
    await p.page.waitForFunction(() => !(/** @type {any} */ (window).APP_SHEET.journal.hero.state.sum || []).length);
    assert.equal(await p.page.locator(QUESTION).count(), 0);
  });
});

test('погибший назван на листе того, кто остался', async () => {
  await open([['wolf', 9], ['owl', 1]], 0, async (p) => {
    await p.hurt(9);
    await p.page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'));
    assert.match(await p.page.locator('.sm2-note').innerText().then((t) => t.replace(/\u00ad/g, '')), /Хиты на нуле: Волк исчезает/);
    assert.deepEqual(await p.hp(), { t2: 1 });
  });
  // последний: вкладки «Призванные» больше нет, слова о нём держит окно
  await open([['wolf', 9]], 0, async (p) => {
    await p.hurt(9);
    await p.page.waitForTimeout(700);
    assert.match(await p.page.locator('.drawer-layer.is-open .ft-note').innerText().then((t) => t.replace(/\u00ad/g, '')), /Хиты на нуле: Волк исчезает/);
  });
});

test('экран пропустил вопрос ядра: его задаёт «Остался вопрос», ответ доводит дело до конца', async () => {
  await open([['zombie', 5]], 0, async (p) => {
    await p.page.evaluate(() => { const r = /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'summon.hurt', uid: 't1', n: 9 }); if (!r.no) throw new Error('ядро не спросило'); });
    await p.page.locator('.drawer-title', { hasText: 'Остался вопрос' }).waitFor();
    await p.go(/крит/);
    await p.page.waitForFunction(() => !(/** @type {any} */ (window).APP_SHEET.journal.hero.state.sum || []).length);
  });
  // прочёл вопрос сам — второго окна нет
  await open([['zombie', 5]], 0, async (p) => {
    await p.page.evaluate(() => { const r = /** @type {any} */ (window).APP_SHEET.ctx.play({ t: 'summon.hurt', uid: 't1', n: 9 }); return r.no.need.field; });
    await p.page.waitForTimeout(300);
    assert.equal(await p.page.locator('.drawer-layer.is-open').count(), 0);
  });
});
