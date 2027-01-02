// Стенд для проверок «учебной тревоги»: открыть лист с этим героем, нажать словами, спросить, что записалось в герое.
import assert from 'node:assert/strict';
import { watchErrors, waitReady, still } from './browser.js';
import { PHONES } from './phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { derive } from '../../engine/core/derive.js';

/** Верхнее открытое окно. */
export const TOP = '.drawer-layer.is-open .drawer.is-in:not(.is-behind)';

/** Уровни одного класса. @param {string} cls @param {number} n @param {string} [sub] @param {number} [at] на каком по счёту (с нуля) подкласс @param {any} [picks] выборы 1 уровня @returns {any[]} */
export const levels = (cls, n, sub, at, picks = {}) => Array.from({ length: n }, (_, i) => ({ cls, hp: i ? 'avg' : 'max', ...(sub && i === at ? { sub } : {}), picks: i ? {} : picks }));

/** Герой с этими уровнями. @param {any[]} lv @param {{build?: any, state?: any, items?: any[], who?: any, house?: any}} [o] @returns {any} */
export const heroOf = (lv, o = {}) => ({
  fmt: 1, id: 'stand-alarm', edition: '2014', books: 'all', who: { name: 'Вэл', ...o.who }, ...(o.house ? { house: o.house } : {}),
  build: { gen: 'array', base: { str: 13, dex: 14, con: 12, int: 15, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {}, ...o.build, lv },
  state: { ...o.state }, bag: { items: o.items || [] },
});

/** Герой, его правила и лист: то же, что получает окно. @param {any} hero */
export function ctxOf(hero) {
  const rules = standRules(hero);
  return { hero, rules, sheet: derive(hero, rules) };
}

/** @param {{browser: import('playwright').Browser, appUrl: string}} at @param {any} hero @param {string} [tab] */
export async function openStand(at, hero, tab = 'char') {
  const ctx = await at.browser.newContext({ ...PHONES[3].options, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = watchErrors(page);
  await page.goto(`${at.appUrl}stand/sheet/?tab=${tab}&roll=auto`);
  await waitReady(page);
  /** @returns {Promise<any>} герой, как он записан */
  const now = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  /** Сыграть команду мимо экрана и перерисовать лист. @param {any} cmd */
  const play = async (cmd) => {
    const no = await page.evaluate((c) => { const A = /** @type {any} */ (window).APP_SHEET, r = A.ctx.play(c); A.redraw(); return r.no?.n; }, cmd);
    assert.equal(no, undefined, JSON.stringify(cmd));
  };
  const shut = async () => {
    for (let i = 0; i < 8 && await page.locator('.drawer-layer.is-open').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(350); }
    await still(page);
  };
  /** Нажать в верхнем окне. @param {string} sel @param {string | RegExp} [n] слова */
  const tap = async (sel, n) => {
    const all = page.locator(`${TOP} ${sel}`);
    await (n === undefined ? all.filter({ visible: true }) : all.filter({ hasText: n, visible: true })).first().click();
    await page.waitForTimeout(350);
  };
  /** Слова в верхнем окне одной строкой. @param {string} [sel] */
  const words = async (sel = '.drawer-body') => (await page.locator(`${TOP} ${sel}`).filter({ visible: true }).allInnerTexts()).join(' | ').replace(/[\s\u00a0]+/g, ' ').trim();
  /** Нажать на листе. @param {string} sel */
  const open = async (sel) => { await page.locator(sel).filter({ visible: true }).first().click(); await page.locator(TOP).waitFor(); await page.waitForTimeout(350); };
  const yes = async () => { await page.click('.app-notice .ask-yes'); await page.waitForTimeout(350); };
  const done = async () => { assert.deepEqual(errors, []); await ctx.close(); };
  return { page, now, play, shut, tap, words, open, yes, done };
}
