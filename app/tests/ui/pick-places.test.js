// Что окно предлагает поставить, то встаёт (Алексей 2026-12-23: «не все ячейки можно поставить, какие-то конфликтуют,
// какие-то ставятся на одно место, но занимают два, потому что рядом второе нельзя будет поставить»).
// Герои всех 13 классов на 20 уровне и герои с двумя общими запасами (паладин, друид Пастыря), самый тесный и самый
// большой телефон, все четыре поля «Боя»,
// поля как заполнились сами и поля, которые игрок собирает с пустого места:
//  — каждое «свободно» в окне занимается: плитка встаёт без записки, на своё место, и видна на «Бое»;
//  — плитка берёт ровно одно место: на «Бое» плитки стоят подряд, без пропусков, в порядке игрока;
//  — всё занято — окно говорит, сколько помещается и что делать; замена ставит новую плитку ровно на выбранное место;
//  — что игрок поставил в одно поле, не пропадает, когда он заполняет другое.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const bundle = rules2014();
/** По подклассу на класс; у друида и паладина — те, у кого общих запасов два (у остальных он один или нет). */
const SUBS = /** @type {Record<string, string>} */ ({ druid: 'circle-of-the-shepherd' });

/** @returns {{tag: string, hero: any}[]} */
function heroes() {
  /** @type {{tag: string, hero: any}[]} */
  const out = [];
  bundle.classes.forEach((/** @type {any} */ cls, /** @type {number} */ i) => {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    const sub = subs.find((/** @type {any} */ s) => s.id === SUBS[cls.id]) || subs[i % subs.length];
    walk(sub.id, bundle, (l, hero) => {
      if (l !== 20) return;
      const h = { ...structuredClone(hero), who: { name: 'Герой' } };
      // поля, как заполнились сами, и поля, которые игрок собирает с пустого места
      out.push({ tag: `${cls.n} (${sub.n})`, hero: h });
      out.push({ tag: `${cls.n} (${sub.n}), с пустого`, hero: { ...h, prefs: { ...(h.prefs || {}), fight: { action: [], bonus: [], reaction: [], cls: [] } } } });
    }, cls.id);
  });
  return out;
}

const FIELDS = ['cls', 'action', 'bonus', 'reaction'];
const OPEN = '.drawer-layer.is-open ';

/** Плитки поля на «Бое»: ключи по порядку и где стоят (ряд и колонка по точкам). @param {import('playwright').Page} page @param {string} k */
const onFight = (page, k) => page.evaluate((f) => {
  const grid = document.querySelector(`.sheet-pane [data-field="${f}"] .ft-grid`);
  const cs = grid ? [.../** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll(':scope > .ft-card'))] : [];
  const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
  const box = grid?.getBoundingClientRect();
  return {
    cols,
    keys: cs.map((t) => `${t.dataset.tile}:${t.dataset[t.dataset.tile || '']}`),
    at: cs.map((c) => { const r = c.getBoundingClientRect(); return { top: Math.round(r.top), col: box && r.left - box.left > box.width / 2 - 2 ? 1 : 0 }; }),
  };
}, k);

/** Места окна. @param {import('playwright').Page} page */
const inWindow = (page) => page.evaluate((o) => ({
  slots: [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(o + '.ft-pick-slots .ft-pick-cell'))].map((c) => c.dataset.key || ''),
  pool: [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(o + '.ft-pick-pool .ft-pick-cell'))].map((c) => c.dataset.key || ''),
  warn: document.querySelector(o + '.warn')?.textContent || '',
  hint: document.querySelector(o + '.ft-pick > .drawer-foot')?.textContent || '',
}), OPEN);

/** Поставить плитку из списка на место: описание → «Сделать избранным» → место. @param {import('playwright').Page} page @param {string} key @param {number} slot */
async function put(page, key, slot) {
  await page.evaluate(({ o, key: k }) => { /** @type {HTMLElement} */ ([...document.querySelectorAll(o + '.ft-pick-pool .ft-pick-cell')].find((c) => /** @type {HTMLElement} */ (c).dataset.key === k)).click(); }, { o: OPEN, key });
  await page.locator(OPEN + '.ft-pick-acts .go', { hasText: 'Сделать избранным' }).evaluate((b) => /** @type {HTMLElement} */ (b).click());
  await page.locator(OPEN + '.ft-pick-ask').waitFor({ state: 'attached' });
  await page.evaluate(({ o, i }) => { /** @type {HTMLElement} */ (document.querySelectorAll(o + '.ft-pick-slots .ft-pick-cell')[i]).click(); }, { o: OPEN, i: slot });
  await page.locator(OPEN + '.ft-pick-ask').waitFor({ state: 'detached' });
}

for (const ph of [PHONES[2], PHONES[3]]) {
  test(`каждое свободное место занимается, плитка берёт одно место: ${ph.name}`, async () => {
    const list = heroes();
    assert.ok(list.length >= 26);
    let put1 = 0;
    for (const { tag, hero } of list) {
      const ctx = await browser.newContext(ph.options);
      await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
      await waitReady(page);
      await page.locator('.ft-fields[data-fit="1"]').waitFor();
      /** @type {Record<string, string[]>} */
      const mine = {};
      for (const k of FIELDS) {
        const at = `${tag}, ${ph.name}, ${k}`;
        const coin = page.locator(k === 'cls' ? '.sheet-pane .ft-cls-mark' : `.sheet-pane .ft-field[data-field="${k}"] .ft-fcoin`);
        if (!(await coin.count())) continue;
        await coin.evaluate((b) => /** @type {HTMLElement} */ (b).click());
        await page.locator(OPEN + '.ft-pick-slots').waitFor({ state: 'attached' });
        let w = await inWindow(page);
        assert.deepEqual(w.slots.filter(Boolean), (await onFight(page, k)).keys, `${at}: в окне то же, что на «Бое»`);
        // все свободные места подряд
        for (let i = w.slots.indexOf(''); i >= 0 && w.pool.length; i = w.slots.indexOf('')) {
          const key = w.pool[0];
          await put(page, key, i);
          w = await inWindow(page);
          assert.equal(w.warn, '', `${at}: место ${i + 1} было свободно, а «${key}» не встала`);
          assert.equal(w.slots[i], key, `${at}: плитка встала на место ${i + 1}`);
          put1++;
        }
        // всё занято, а поставить ещё есть что: окно говорит, сколько помещается; замена — ровно на выбранное место
        if (w.pool.length) {
          assert.match(w.hint, new RegExp(`помеща[ею]тся ${w.slots.length}\\.`), `${at}: сколько помещается`);
          const key = w.pool[w.pool.length - 1], mid = Math.floor(w.slots.length / 2), was = [...w.slots];
          await put(page, key, mid);
          w = await inWindow(page);
          assert.equal(w.warn, '', at);
          was[mid] = key;
          assert.deepEqual(w.slots, was, `${at}: замена на месте ${mid + 1}, соседи не сдвинулись`);
        }
        const f = await onFight(page, k);
        assert.deepEqual(f.keys, w.slots.filter(Boolean), `${at}: на «Бое» те же плитки в том же порядке`);
        // подряд, без пропусков: i-я плитка в ряду i/cols, колонке i%cols
        const tops = [...new Set(f.at.map((x) => x.top))].sort((a, b) => a - b);
        f.at.forEach((x, i) => assert.deepEqual({ row: tops.indexOf(x.top), col: x.col }, { row: Math.floor(i / f.cols), col: i % f.cols }, `${at}: плитка ${i + 1} стоит на своём месте, рядом нет дыры`));
        // выбор игрока держится; само заполненное поле может потесниться
        if (await page.locator(OPEN + '.go', { hasText: 'Само:' }).count()) mine[k] = f.keys;
        await page.locator(OPEN + '.drawer-close').first().evaluate((b) => /** @type {HTMLElement} */ (b).click());
        await page.locator('.drawer-layer.is-open').waitFor({ state: 'detached' }).catch(() => {});
        // раньше заполненные поля свой выбор держат
        for (const [k2, keys] of Object.entries(mine)) assert.deepEqual((await onFight(page, k2)).keys, keys, `${at}: выбор в поле ${k2} не пропал`);
      }
      const over = await page.evaluate(() => { const s = /** @type {HTMLElement} */ (document.querySelector('.ft-fields')); return s.scrollHeight - s.clientHeight; });
      assert.ok(over <= 1, `${tag}, ${ph.name}: поля не вылезают за экран (${over})`);
      assert.deepEqual(errors, [], tag);
      await ctx.close();
    }
    assert.ok(put1 > 100, `поставлено плиток: ${put1}`);
  });
}
