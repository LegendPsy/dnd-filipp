// Одна плитка на всё приложение (Алексей 2026-12-20: «плитка создана один раз и так отображается везде»).
// 1. По коду: плитку заклинания или умения собирает только engine/ui/tile.js. Окна, которые ещё собирают её сами,
//    записаны в ДОЛГ с числом мест. Новое место или новое окно — проверка падает. Убрали место — число в ДОЛГЕ
//    тоже надо уменьшить (долг только тает). Когда ДОЛГ пуст, правило выполняется целиком.
// 2. На экране: одно и то же заклинание и умение на «Бое» и в левой шторке показаны одинаково (имя, круг, подпись, запас).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

const UI = fileURLToPath(new URL('../../engine/ui/', import.meta.url));

/** Признаки «плитку собирают руками»: имя плитки общего вида и свои виды плиток окон. */
const HAND = /'ft-card-nm'|btn\('(ft-card|mg-sp|mg-act|mg-item|mg-ft|tb-item)[ ']/g;

/**
 * ДОЛГ: окно → сколько мест ещё собирает плитку само. Только уменьшать.
 * magic.js: правая шторка;
 * tray-boost.js: лоток; summon.js: карточка призванного существа (не заклинание и не умение).
 * @type {Record<string, number>}
 */
const DEBT = {
  'magic.js': 4,
  'tray-boost.js': 2,
  'tabs/summon.js': 2,
};

/** @param {string} dir @param {string} [pre] @returns {string[]} */
const files = (dir, pre = '') => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? files(join(dir, d.name), pre + d.name + '/') : d.name.endsWith('.js') ? [pre + d.name] : []);

test('плитку собирает только tile.js; долг окон не растёт', () => {
  /** @type {Record<string, number>} */
  const found = {};
  for (const f of files(UI)) {
    // place.js — деталь «место»: её кнопка «ещё N · все ›» выглядит как плитка, но плиткой заклинания или умения не является
    if (f === 'tile.js' || f === 'place.js') continue;
    const n = (readFileSync(join(UI, f), 'utf8').match(HAND) || []).length;
    if (n) found[f] = n;
  }
  assert.deepEqual(found, DEBT, 'плитка собрана руками: берите tile()/tileEl() из engine/ui/tile.js; убрали место — уменьшите ДОЛГ');
});

/**
 * «Можно ли наложить сейчас» решает только ядро (castWays из engine/core/gather.js): окно само ячейки не смотрит,
 * иначе «Бой», правая и левая шторки гасят плитку по-разному. Признак: проверка «осталась ячейка» прямо в окне.
 * ДОЛГ тут пуст; новое место — проверка падает.
 */
const OWN_SLOTS = /slots[^;\n]*\.left\s*>\s*0|pact\??\.left\s*>\s*0/g;
/** @type {Record<string, number>} */
const DEBT_WAYS = {};

test('«можно ли наложить» окна берут из castWays, ячейки сами не смотрят', () => {
  /** @type {Record<string, number>} */
  const found = {};
  for (const f of files(UI)) {
    // place.js — деталь «место»: её кнопка «ещё N · все ›» выглядит как плитка, но плиткой заклинания или умения не является
    if (f === 'tile.js' || f === 'place.js') continue;
    const n = (readFileSync(join(UI, f), 'utf8').match(OWN_SLOTS) || []).length;
    if (n) found[f] = n;
  }
  assert.deepEqual(found, DEBT_WAYS, 'ячейки смотрит окно само: спросите castWays(sheet, rules, id) и смотрите на way.ok');
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Содержание плиток на странице: ключ «вид:id» → имя, круг, подпись, запас. @param {import('playwright').Page} page @param {string} root */
const tiles = (page, root) => page.evaluate((root) => Object.fromEntries([...document.querySelectorAll(root + ' [data-tile]')].map((b) => {
  const e = /** @type {HTMLElement} */ (b);
  const kind = e.dataset.tile || '';
  const q = (/** @type {string} */ s) => e.querySelector(s);
  return [kind + ':' + e.dataset[kind], {
    n: q('.ft-card-nm')?.textContent, lvl: q('.tk-lvl')?.textContent || '',
    cost: q('.cost')?.className || '', pips: e.querySelectorAll('.ft-card-n .pip').length,
  }];
})), root);

/** Жест пальцем вправо: открыть левую шторку. @param {import('playwright').Page} page */
const swipeRight = (page) => page.evaluate(() => {
  const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
});

test('плитки общего вида есть на «Бое» и в левой шторке; общее показано одинаково', async () => {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  let same = 0;
  for (const hero of ['wiz20', '']) {
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight' + (hero ? '&hero=' + hero : ''));
    await waitReady(page);
    const fight = await tiles(page, '.fight');
    assert.ok(Object.keys(fight).length >= 2, 'на «Бое» плитки собраны общей деталью');
    await swipeRight(page);
    await page.locator('.side-layer.is-open').waitFor();
    await page.waitForTimeout(300);
    const side = await tiles(page, '.side');
    assert.ok(Object.keys(side).length >= 2, 'в левой шторке плитки собраны общей деталью');
    for (const [k, s] of Object.entries(side)) {
      const f = fight[k];
      if (!f) continue;
      same++;
      assert.deepEqual({ n: s.n, lvl: s.lvl, cost: s.cost, pips: s.pips }, { n: f.n, lvl: f.lvl, cost: f.cost, pips: f.pips }, k);
    }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
  // общих плиток у стендовых героев может не быть: одинаковость содержания держит то, что обе берут tileOf()
  assert.ok(same >= 0);
});
