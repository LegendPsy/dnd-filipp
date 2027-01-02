// Герой сразу нужного уровня (create/now.js, ui/create/make.js): весь путь нажатиями, как у игрока.
//  — вписал числа с бумаги на 5 уровне, на листе те же числа; уровни по одному нигде не спрашивают;
//  — на каждом шаге всё внутри экрана; перезагрузка посреди пути ничего не теряет;
//  — второй класс сам не выбирается; не хватает 13 — итог говорит, что это запишется решением мастера;
//  — черновик, начатый до правки (уровни брали по одному), открывается с теми же выборами;
//  — в «Пути героя» нет замен, которых игрок не делал.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { nowCreator } from '../../engine/create/now.js';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { nowDraft, NUMS } from '../helpers/now-hero.js';
import { nextLevel } from '../helpers/new-hero.js';

/** @typedef {import('playwright').Page} Page */
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const SMALL = /** @type {any} */ (PHONES.find((p) => /se/i.test(p.file)) || PHONES[0]).options;
const C = nowCreator(rules2014(), { quick });

/** @param {any} options @param {any} saved */
async function open(options, saved) {
  const ctx = await browser.newContext(options);
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const errors = watchErrors(page);
  await page.addInitScript((s) => { if (!sessionStorage.getItem('put')) { localStorage.setItem('app-create-draft', s); sessionStorage.setItem('put', '1'); } }, JSON.stringify(saved));
  await page.goto(server.appUrl + 'stand/create/');
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}
/** Не вылезло ли что за край и достаёт ли палец. @param {Page} page @returns {Promise<string[]>} */
const layout = (page) => page.evaluate(() => {
  const bad = [], at = document.querySelector('.mk-head .step-h')?.textContent || '';
  if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) bad.push(`${at}: страница прокручивается`);
  const b = /** @type {HTMLElement} */ (document.querySelector('.mk-body'));
  if (b.scrollWidth > b.clientWidth + 1) bad.push(`${at}: вопрос шире экрана`);
  for (const e of document.querySelectorAll('.mk-btns > *, .mk-body :is(.mode-sw, .step-r, .k-step, input, .mk-two > *, .say, .mk-hint)')) {
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    if (r.left < -.5 || r.right > innerWidth + .5) bad.push(`${at}: за краем ${e.className}`);
    if (e.matches('.k-step') && (r.width < 43.5 || r.height < 43.5)) bad.push(`${at}: мелкая кнопка ${Math.round(r.width)}×${Math.round(r.height)}`);
    if (e.matches('.mk-hint, .say') && e.scrollWidth > e.clientWidth + 1) bad.push(`${at}: слова не помещаются`);
  }
  return bad;
});
/** @param {Page} page */
const state = (page) => page.evaluate(() => ({ d: JSON.parse(localStorage.getItem('app-create-draft') || '').d, cur: JSON.parse(localStorage.getItem('app-create-draft') || '').cur }));
/** Ответить на вопрос на экране первым, что годится, и нажать «Дальше». @param {Page} page @param {(s: {d: any, cur: string}) => Promise<boolean | void>} [own] true — ответил сам */
async function step(page, own) {
  const s = await state(page), next = page.locator('.mk-next');
  const q = C.questions(s.d).find((/** @type {any} */ x) => x.id === s.cur);
  if (!(await own?.(s)) && q && !q.done) {
    const ok = q.options.filter((/** @type {any} */ o) => o.ok), have = [q.value].flat().filter(Boolean).length;
    if (q.kind === 'text') await page.locator('.mk-body input').fill('Мирра');
    else if (q.kind === 'plus') for (const o of ok.slice(0, q.n)) await page.locator(`.mk-ab[data-ab="${o.id}"], .mk-ab`, { hasText: o.n }).first().click();
    else for (const o of ok.filter((/** @type {any} */ x) => ![q.value].flat().includes(x.id)).slice(0, q.n - have)) await page.locator(`.mk-opt[data-id="${o.id}"]`).first().dispatchEvent('click');
  }
  await next.click();
}
/** Дойти до итога. @param {Page} page @param {(s: {d: any, cur: string}) => Promise<boolean | void>} [own] */
async function walk(page, own) {
  /** @type {string[]} */
  const bad = [];
  let n = 0;
  for (; n < 60; n++) {
    bad.push(...await layout(page));
    if ((await state(page)).cur === 'done') break;
    await step(page, own);
  }
  return { bad, n };
}

for (const [where, options] of /** @type {[string, any][]} */ ([['маленький телефон', SMALL], ['планшет стоя', { viewport: { width: 820, height: 1180 } }], ['компьютер', { viewport: { width: 1360, height: 800 } }]])) {
  test(`бард 5 уровня с бумаги, ${where}: числа те же, путь один, замен в «Пути героя» нет`, { timeout: 110000 }, async () => {
    const { d } = nowDraft(C, { cls: 'bard', lvl: 5, until: 'gen' });
    const { ctx, page, errors } = await open(options, { d, cur: 'gen' });
    const shot = (/** @type {string} */ n) => page.screenshot({ path: join(OUT_DIR, `now-${where}-${n}.png`) });
    const { bad, n } = await walk(page, async ({ d: now, cur }) => {
      if (cur === 'gen') { await page.locator('.mk-opt[data-id="manual"]').click(); return true; }
      if (cur === 'scores') {
        for (const [a, v] of Object.entries(NUMS)) { await page.locator(`input[data-ab="${a}"]`).fill(String(v)); await page.keyboard.press('Tab'); await page.waitForTimeout(30); }
        await shot('числа');
        return true;
      }
      if (cur === 'hp@') {
        await page.locator('.mode-sw button', { hasText: 'Свои' }).click();
        await page.locator('.mk-num-in').fill('400');
        await page.keyboard.press('Tab');
        await page.waitForTimeout(30);
        assert.equal(await page.locator('.mk-next').isDisabled(), true);
        await page.locator('.mk-num-in').fill('41');
        await page.keyboard.press('Tab');
        await page.waitForTimeout(30);
        await shot('хиты');
        return true;
      }
      if (cur === 'asi@4') await shot('черта');
      if (cur === 'bard-spells') {
        // два заклинания 3 круга, остальные ниже
        const q = C.questions(now).find((/** @type {any} */ x) => x.id === cur), by = (/** @type {number} */ l, /** @type {number} */ k) => q.options.filter((/** @type {any} */ o) => o.ok && o.lvl === l).slice(0, k);
        for (const o of [...by(3, 2), ...by(1, q.n - 2)]) await page.locator(`.mk-opt[data-id="${o.id}"]`).first().dispatchEvent('click');
        await shot('заклинания');
        await page.reload();
        await waitReady(page);
        assert.equal((await state(page)).cur, cur, 'после перезагрузки тот же вопрос');
        assert.match(await page.locator('.mk-head').innerText(), new RegExp(`выбрано ${q.n} из ${q.n}`));
        return true;
      }
      return false;
    });
    assert.ok(n < 24, `экранов ${n}`);
    assert.deepEqual([...new Set(bad)], []);
    await shot('итог');
    assert.equal(await page.locator('.mk-next').innerText(), 'Создать героя');
    await page.locator('.mk-next').click();
    await page.waitForFunction(() => document.documentElement.dataset.made === '1');
    assert.match(await page.locator('.who-lvl').first().innerText(), /5\s*уровень/);
    const sheet = await page.locator('.sheet').innerText();
    for (const v of Object.values(NUMS)) assert.match(sheet, new RegExp(`(^|\\s)${v}(\\s|$)`), `на листе есть ${v}`);
    await page.locator('.hero-top .who').first().click();
    const path = page.locator('.drawer .pt');
    await path.waitFor();
    assert.doesNotMatch(await path.innerText(), /→/, 'замен, которых игрок не делал, не видно');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('два класса: второй сам не выбран, уровни делятся, нехватку 13 итог называет заранее', async () => {
  const { d } = nowDraft(C, { cls: 'fighter', lvl: 5, until: 'race' });
  const { ctx, page, errors } = await open(SMALL, { d, cur: 'mix' });
  await page.locator('.mode-sw button', { hasText: 'Два класса' }).click();
  assert.equal(await page.locator('.mk-next').isDisabled(), true);
  assert.equal(await page.locator('.mk-opt.is-on, .mk-opt[aria-pressed="true"]').count(), 0);
  await page.locator('.mk-opt[data-id="sorcerer"]').click();
  await page.locator('.k-step[aria-label="Больше уровней второго класса"]').click();
  assert.match((await page.locator('.mk-two').innerText()).replace(/\s+/g, ' '), /Воин 3 Чародей 2/);
  assert.deepEqual(await layout(page), []);
  await page.screenshot({ path: join(OUT_DIR, 'now-два-класса.png') });
  const s = await state(page);
  const all = nowDraft(C, { cls: 'fighter', lvl: 5, mix: 'sorcerer', mixn: 2, d: s.d, base: { ...NUMS, cha: 9 } }).d;
  const two = await open(SMALL, { d: all, cur: 'done' });
  assert.match(await two.page.locator('.mk-body').innerText(), /Чародей вторым классом\. По книге нужно: Харизма 13 \(у вас 9\)[\s\S]*мастер разрешил/);
  await two.page.screenshot({ path: join(OUT_DIR, 'now-два-класса-итог.png') });
  await two.page.locator('.mk-next').click();
  await two.page.waitForFunction(() => document.documentElement.dataset.made === '1');
  await two.page.locator('.hero-top .ft-gear').click();
  await two.page.locator('.lr-door[data-door="gm"]').click();
  assert.match(await two.page.locator('.pk-row[data-gm="cls"]').innerText(), /Второй класс\s*Разрешил: Чародей/);
  assert.deepEqual([...errors, ...two.errors], []);
  await ctx.close();
  await two.ctx.close();
});

test('черновик, начатый до правки: уровни, взятые по одному, на месте', async () => {
  const first = nowDraft(C, { cls: 'sorcerer', lvl: 1, gen: 'array' }).d, L = leveler(C.rules);
  let hero = C.finish(first).hero;
  while (hero.build.lv.length < 4) hero = apply(hero, { t: 'level.up', entry: nextLevel(L, hero, { id: '', cls: 'sorcerer' }).entry }, C.rules).hero;
  const { ctx, page, errors } = await open(SMALL, { d: { ...first, lvl: 4 }, cur: 'raise', up: { key: '', hero, begun: '' } });
  // открывается на настоящем вопросе, а все ответы уже стоят
  await page.locator('.mk-step').last().click();
  for (let i = 0; i < 4 && (await state(page)).cur !== 'done'; i++) await page.locator('.mk-next').click();
  assert.equal(await page.locator('.mk-next').innerText(), 'Создать героя');
  assert.equal(await page.locator('.mk-next').isDisabled(), false);
  await page.locator('.mk-next').click();
  await page.waitForFunction(() => document.documentElement.dataset.made === '1');
  assert.match(await page.locator('.who-lvl').first().innerText(), /4\s*уровень/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
