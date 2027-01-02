// Основа «Правила 2024» на экране: создание героя, рост и переключатель основы. Числа проверяет tests/rules/base-24*.test.js.
//  — прошлое раньше расы: там прибавки и первая черта; раса говорит, что прибавок не даёт, на числах подпись «от предыстории»;
//  — черта, которую предыстория даёт сама, не выглядит выбором; слова под списком целые, вбок ничего не уезжает;
//  — подкласс на 3 уровне; на 19 «Эпический дар», дары отдельной группой первыми;
//  — основу меняют в «Правилах стола» после вопроса; что осталось по прежнему году, сказано; «Отменить» возвращает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import '../rules/late-classes.js';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { bothYears } from '../helpers/both-years.js';
import { openLevel, walkLevel } from '../helpers/level.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';
import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { creator } from '../../engine/create/create.js';
import { leveler } from '../../engine/create/levelup.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

const PHONE = { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true }, DESK = { viewport: { width: 1280, height: 800 } };
const T = makeTables(), LATE = { edition: '2024' };

/** @param {any} options @param {string} path @param {any} [hero] */
async function open(options, path, hero) {
  const ctx = await browser.newContext({ ...options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await bothYears(ctx);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + path, { timeout: 30_000 });
  return { ctx, page, errors };
}

/** Что обрезано или уехало. @param {import('playwright').Page} page */
const cut = (page) => page.evaluate(() => {
  const bad = [], say = document.querySelector('.pk-say'), r = say?.getBoundingClientRect();
  for (const x of say?.children || []) {
    const b = x.getBoundingClientRect();
    if (r && b.height && b.bottom > r.bottom + 1) bad.push(`слова под списком: ${x.textContent?.slice(0, 40)}`);
    // строка, видная наполовину: высота слов не кратна строке
    const line = parseFloat(getComputedStyle(x).lineHeight);
    if (x.matches('.pk-say-t') && line && Math.abs(b.height / line - Math.round(b.height / line)) > 0.12) bad.push(`разрезанная строка: ${x.textContent?.slice(0, 40)}`);
  }
  for (const e of document.querySelectorAll('.mk-head, .mk-foot, .mk-list, .mk-abs, .mk-say')) if (e.scrollWidth > e.clientWidth + 1) bad.push(`вбок: ${e.className}`);
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('страница вбок');
  return bad;
});

/**
 * Пройти создание до итога. want — что нажать на вопросе (вид → id); each — на каждом экране, когда ответ уже стоит.
 * @param {import('playwright').Page} page @param {Record<string, string>} want @param {(kind: string, text: string) => Promise<void> | void} each
 */
async function make(page, want, each) {
  for (let i = 0; i < 45; i++) {
    const kind = await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.mk-body')).dataset.kind || '');
    if (want[kind]) await page.locator(`.mk-opt[data-id="${want[kind]}"]`).first().click();
    if (kind === 'text') await page.locator('.mk-input').fill('Мирра');
    for (let k = 0; k < 4 && await page.locator('.mk-next').isDisabled(); k++) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await each(kind, await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet.make')).innerText));
    if (kind === 'done') return;
    await page.locator('.mk-next').click();
  }
  assert.fail('создание не кончилось');
}

for (const [name, options] of /** @type {const} */ ([['маленький телефон', PHONE], ['компьютер', DESK]])) {
  test(`создание по правилам 2024, ${name}: прибавки и черта от предыстории`, async () => {
    const { ctx, page, errors } = await open(options, '?make=1');
    /** @type {string[]} */ const kinds = [];
    /** @type {Record<string, string>} */ const said = {};
    await page.waitForSelector('.mk-body');
    await make(page, { table: '2024', class: 'cleric', bg: 'acolyte', race: 'elf' }, async (kind, text) => {
      kinds.push(kind);
      const head = text.split('\n').find((x) => x.startsWith('Шаг ')) || kind;
      said[head.replace(/^Шаг \d+ из \d+ · /, '')] ??= text;
      assert.deepEqual(await cut(page), [], head);
    });
    assert.ok(kinds.indexOf('bg') < kinds.indexOf('race') && kinds.indexOf('race') < kinds.indexOf('scores') && kinds.indexOf('scores') < kinds.indexOf('plus'), kinds.join(' '));
    assert.equal(kinds.includes('sub'), false, 'подкласс берут на 3 уровне');
    assert.match(said['Предыстория'], /Интеллект, Мудрость, Харизма|Интеллекту, Мудрости или Харизме/);
    assert.match(said['Предыстория'], /«Посвящённый в магию» \(жрец\)/);
    assert.match(said['Прибавки к характеристикам'], /\+1 к трём характеристикам или \+2 к одной и \+1 к другой/);
    assert.match(said['Черта'], /выбирать не нужно/);
    assert.doesNotMatch(said['Черта'], /советуем|Самые известные/);
    assert.match(said['Характеристика заклинаний'], /Мудрость\s+советуем/);
    assert.match(said['Раса'], /даёт (не раса, а )?предыстория/);
    assert.match(said['Всё готово'] || said.done, /Мудрость\s+17/, 'стандартные 15 и +2 предыстории');
    const d = await page.evaluate(() => JSON.parse(localStorage.getItem('app-create-draft') || '{}').d);
    assert.equal(d.edition, '2024');
    assert.deepEqual(d.picks0['bg-asi'], { wis: 2, cha: 1 });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

/** Жрец 2024 года на уровне n. @param {number} n */
function cleric(n) {
  const h = newHero('cleric', { bg: 'acolyte', race: 'dwarf', C: creator(T.of(LATE), { quick }), edition: '2024', name: 'Мирра' }), L = leveler(T.of(h));
  while (h.build.lv.length < n) {
    const r = nextLevel(L, h, { id: 'war-domain', cls: 'cleric' });
    assert.ok(r.entry, r.no);
    h.build.lv.push(r.entry);
  }
  return h;
}

test('рост по правилам 2024: на 3 уровне подкласс, на 19 «Эпический дар» со своей группой', async () => {
  for (const [n, kind, title] of /** @type {const} */ ([[2, 'sub', 'Божественный домен'], [18, 'asi', 'Эпический дар']])) {
    const { ctx, page, errors } = await open(PHONE, 'stand/sheet/?tab=char', cleric(n));
    await waitReady(page);
    await openLevel(page);
    let seen = '';
    const r = await walkLevel(page, { keep: true, each: async (at, how) => { if (at.kind === kind && how === 'open') seen = `${at.title}\n${await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.lv-layer')).innerText)}`; } });
    assert.equal(r.no, '');
    assert.ok(seen.startsWith(title), `${n + 1} уровень: ${seen.slice(0, 80)}`);
    if (kind === 'asi') {
      assert.doesNotMatch(seen, /Увеличение характеристик/);
      assert.match(seen, /Эпические дары[\s\S]*Дар боевого мастерства/);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('основу меняют в «Правилах стола»: вопрос, что осталось по-прежнему, «Отменить»', async () => {
  const was = newHero('sorcerer', { sub: 'wild-magic', name: 'Искра' });
  const { ctx, page, errors } = await open(PHONE, 'stand/sheet/?tab=char', was);
  await waitReady(page);
  const edition = () => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.edition);
  const top = '.drawer.is-in:not(.is-behind)';
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="table"]');
  const other = page.locator(`${top} [data-mode="2024"]`);
  await other.click();
  await page.getByRole('button', { name: 'Оставить' }).click();
  assert.equal(await edition(), '2014');
  await page.waitForFunction((t) => document.querySelector(`${t} [data-mode="2014"]`)?.classList.contains('is-on'), top);
  await other.click();
  await page.getByRole('button', { name: 'Перейти', exact: true }).click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.edition === '2024');
  assert.match(await page.locator(top).innerText(), /Чародей, Дикая магия остаются по правилам 2014 года/);
  await page.click(`${top} .drawer-close`);
  await page.locator('.hero-top .ft-undo').click();
  await page.waitForFunction(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.edition === '2014');
  const now = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
  assert.deepEqual(now.build, was.build);
  assert.equal(now.house?.kept, undefined);
  assert.deepEqual(errors, []);
  await ctx.close();
});
