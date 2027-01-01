// Живые эффекты интерфейса: сыграть событие на листе, прервать, отменить, сверить лист (tests/ui/live*.test.js).
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { watchErrors, waitReady, still } from './browser.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { heavy, probe } from './fx-cost.js';

const rules = makeRules(rules2014());

/**
 * Имя эффекта → герой, вкладка, что было до (set), само событие (act).
 * @typedef {[string, () => any, string, any[], any[] | ((h: any) => any[])]} Play
 */

/** Команды ядра подряд; отказ роняет проверку. @param {any} hero @param {any[]} list @param {string} n */
export function past(hero, list, n) {
  let h = structuredClone(hero);
  for (const x of list) {
    const c = typeof x === 'function' ? x(h) : x, r = apply(h, c, rules);
    assert.ok(!r.no, `${n}: ${JSON.stringify(c)} — ${JSON.stringify(r.no)}`);
    h = r.hero;
  }
  return h;
}

/** Лист героя. @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {any} hero @param {string} tab @param {any} [o] @param {() => void} [early] поставить в страницу до её кода */
export async function openAt(browser, server, hero, tab, o = {}, early) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...o });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  if (early) await ctx.addInitScript(early);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  await waitReady(page);
  await page.waitForTimeout(250);
  return { ctx, page, errors };
}

/** Какие рисунки видеокарты лист готовит этому герою заранее (engine/ui/live/prepare.js). @param {import('playwright').Page} page @returns {Promise<string[]>} */
const planned = (page) => page.evaluate(async () => {
  const { looksFor, wordsOf } = await import(new URL('../../engine/ui/live/prepare.js', location.href).href), c = /** @type {any} */ (window).APP_SHEET.ctx;
  return looksFor(wordsOf(c.hero, c.sheet));
});
/** Рисунки, которых никто заранее не готовит: их начало. @param {string[]} cold @param {string[]} ready */
export const unready = (cold, ready) => cold.filter((t) => t.includes('vec4 look(') && !ready.some((s) => t.includes(s))).map((t) => t.slice(t.indexOf('float n3(') + 130, t.indexOf('float n3(') + 210));

/** Сыграть команды и сказать, какой эффект взялся. @param {import('playwright').Page} page @param {any[]} act */
export const play = (page, act) => page.evaluate((list) => {
  const A = /** @type {any} */ (window).APP_SHEET;
  for (const c of list) { const r = A.ctx.play(c); if (r?.no) throw new Error(JSON.stringify(r.no)); }
  A.redraw();
  return /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.live || '';
}, act);

/** Есть ли что отменять: дело, от которого на листе всё как было («Контрочарование»), шагом не бывает. @param {import('playwright').Page} page @returns {Promise<boolean>} */
const canUndo = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.canUndo);

/** Что видно на листе: слова, числа, спрятанное. @param {import('playwright').Page} page */
export const face = (page) => page.evaluate(() => ({
  text: [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.sheet-pane, .tabbar, .w-right'))].map((x) => x.innerText.replace(/\u00ad/g, '').replace(/\s+/g, ' ')).join('|'),
  hp: /** @type {HTMLElement | null} */ (document.querySelector('.hp-fill'))?.style.width,
  left: document.querySelectorAll('.live-fx, .live-old, .live-nest').length,
  hidden: [...document.querySelectorAll('.sheet-pane *, .tabbar *, .w-right *')].filter((x) => { const s = /** @type {HTMLElement} */ (x).style; return s?.visibility === 'hidden' || s?.opacity === '0'; }).map((x) => String(x.getAttribute('class'))),
}));
/** Тот же лист, перерисованный заново. @param {import('playwright').Page} page */
export const fresh = async (page) => { await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw()); await page.waitForTimeout(250); return face(page); };

/**
 * Каждый эффект: играет, отменяется, прерывается, и лист всякий раз ровно такой, каким он стал.
 * @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {Play[]} plays
 */
export async function playAll(browser, server, plays) {
  if (process.env.FX_COST) return costAll(browser, server, plays); // не проверка, а замер: tools/fx-cost.js
  for (const [id, who, tab, set, doing] of plays) {
    const hero = past(who(), set, id), act = typeof doing === 'function' ? doing(hero) : doing, n = `${id} ${JSON.stringify(act)}`;
    const bare = (/** @type {any} */ h) => JSON.stringify({ ...h, log: 0 }), step = bare(past(hero, act, n)) !== bare(hero);
    const { ctx, page, errors } = await openAt(browser, server, hero, tab, {}, probe);
    const was = await face(page), ready = await planned(page);
    await page.evaluate(() => /** @type {any} */ (window).FX_COST.watch());
    assert.equal(await play(page, act), id, `${n}: взялся не тот эффект`);
    await page.locator('.live-fx').waitFor({ state: 'attached' });
    await still(page);
    const cost = await page.evaluate(() => /** @type {any} */ (window).FX_COST.seen());
    assert.deepEqual(heavy(cost.frames), [], `${n}: айфон такой кадр не успеет, сцена будет дёргаться (docs/ПРАВИЛА-ЭФФЕКТОВ.md, раздел 5)`);
    assert.deepEqual(unready(cost.cold, ready), [], `${n}: рисунок видеокарты собирается прямо во время сцены. Впишите его в таблицу: node tools/fx-cost.js /tmp/fx.jsonl ИМЯ, затем node tools/fx-looks.js /tmp/fx.jsonl`);
    const end = await face(page);
    assert.equal(end.left, 0, `${n}: слой не убран`);
    assert.deepEqual(end.hidden, was.hidden, `${n}: что-то осталось спрятанным`);
    assert.deepEqual(end, await fresh(page), `${n}: доиграл — лист не тот`);

    // «Отменить» играет своё; нажатие посреди него убирает остаток сразу
    assert.equal(await canUndo(page), step, `${n}: ${step ? 'изменило героя, а отменить нельзя' : 'ничего не изменило, а отмена это считает'}`);
    if (!step) {
      // отменять нечего
    } else if (['form.beast', 'form.off', 'form.else', 'form.elseOff'].includes(id)) {
      // чужое тело: лист переворачивается обратно сам
      assert.equal(await play(page, [{ t: 'undo' }]), '', n);
      await page.locator('.sheet-pane[data-turn]').first().waitFor({ state: 'attached' });
      await page.locator('.sheet-pane[data-turn]').waitFor({ state: 'detached' });
    } else {
      assert.equal(await play(page, [{ t: 'undo' }]), 'ties.undo', n);
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
      await page.waitForTimeout(200);
    }
    const cut = await face(page);
    assert.equal(cut.left, 0, `${n}: нажали, а эффект идёт`);
    assert.deepEqual(cut, await fresh(page), `${n}: прервали — лист не тот`);

    // и сам эффект, прерванный посередине
    assert.equal(await play(page, act), id, n);
    await page.locator('.live-fx').waitFor({ state: 'attached' });
    await page.waitForTimeout(180);
    await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
    await still(page);
    assert.deepEqual(await face(page), await fresh(page), `${n}: прервали посередине — лист не тот`);
    await onWide(page, id, act, n);
    assert.deepEqual(errors, [], n);
    await ctx.close();
  }
}

/**
 * Замер вместо проверки: те же дела, по разу, и что стоил каждый кадр. Строка на дело дописывается в файл FX_COST.
 * @param {import('playwright').Browser} browser @param {{appUrl: string}} server @param {Play[]} plays
 */
async function costAll(browser, server, plays) {
  // лист открываем заново, а телефон оставляем тот же: так в несколько раз быстрее, чем новый телефон на каждое дело
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), page = await ctx.newPage();
  await ctx.addInitScript(probe);
  const only = process.env.FX_ONLY ? new RegExp(process.env.FX_ONLY) : null;
  for (const [id, who, tab, set, doing] of plays) {
    const say = (/** @type {any[]} */ l) => l.map((c) => c.spell || c.act || c.row || c.id || c.t).join('+');
    if (only && typeof doing !== 'function' && !only.test(`${id} ${say(doing)}`)) continue;
    const hero = past(who(), set, id), act = typeof doing === 'function' ? doing(hero) : doing, name = `${id} ${say(act)}`;
    if (only && !only.test(name)) continue;
    await ctx.addInitScript((h) => { try { localStorage.clear(); } catch { /* пустая страница */ } /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
    await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
    await waitReady(page);
    await page.waitForTimeout(1800); // заранее готовится то же, что и у игрока, пока лист просто открыт
    await page.evaluate((list) => {
      const w = /** @type {any} */ (window), A = w.APP_SHEET;
      w.FX_COST.start(() => { for (const c of list) { const r = A.ctx.play(c); if (r?.no) throw new Error(JSON.stringify(r.no)); } A.redraw(); });
    }, act);
    await page.waitForFunction(() => !document.querySelector('.sheet[data-live], .live-fx'), null, { timeout: 120000 });
    const got = await page.evaluate(() => /** @type {any} */ (window).FX_COST.stop());
    appendFileSync(/** @type {string} */ (process.env.FX_COST), JSON.stringify({ name, ...got }) + '\n');
  }
  await ctx.close();
}

/** Планшет лёжа и компьютер: лист там лежит страницами, и нужной детали может не быть. @type {[string, number, number][]} */
const WIDE = [['land', 1180, 820], ['desk', 1440, 900]];
/**
 * То же дело на широких экранах: эффект взялся, правда играет и убирает за собой. Сцена, которой не хватило детали листа,
 * уходит молча (12-26 так на компьютере молчали все заклинания с концентрацией), и видно это только здесь.
 * @param {import('playwright').Page} page @param {string} id @param {any[]} act @param {string} n
 */
async function onWide(page, id, act, n) {
  for (const [mode, width, height] of WIDE) {
    if (await canUndo(page)) await play(page, [{ t: 'undo' }]);
    await page.setViewportSize({ width, height });
    await page.waitForSelector(`.sheet[data-wide="${mode}"]`);
    await still(page);
    await page.waitForTimeout(200);
    const at = `${n}, экран ${width}×${height}`;
    assert.equal(await play(page, act), id, `${at}: взялся не тот эффект`);
    await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 5000 }).catch(() => assert.fail(`${at}: эффект молчит, на листе нет того, что он ищет`));
    await still(page);
    const end = await face(page);
    assert.equal(end.left, 0, `${at}: слой не убран`);
    assert.deepEqual(end, await fresh(page), `${at}: доиграл — лист не тот`);
  }
}
