// Лист героя для проверок своих окон классов (учебная тревога, участок 7): нажать, прочесть и взять самого героя, чтобы
// сверить, что записалось. Кубики по заказу, случая нет.
import assert from 'node:assert/strict';
import { watchErrors, waitReady } from './browser.js';
import { PHONES } from './phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';

/** Герой, с которым это уже случилось. @param {any} hero @param {any[]} cmds @returns {any} */
export function withActs(hero, cmds) {
  const rules = standRules();
  let h = structuredClone(hero);
  for (const c of cmds) {
    const r = apply(h, c, rules);
    assert.equal(r.no, undefined, `${c.t} ${c.act || c.id || ''}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}

export const GO = '.drawer .use-btn', BAR = '.sheet-pane .ps-bar';
/** Идёт бой, ход героя, ничего ещё не потрачено. @param {any} h @returns {any} */
export const inFight = (h) => ({ ...h, state: { ...h.state, turn: { round: 1, me: true, used: {} } } });
/** Плитка умения. @param {string} id */
export const act = (id) => `.ft-card[data-act="${id}"]`;
/** Место в сетке окна. @param {string} t */
export const cell = (t) => `.drawer.is-in .so-it:has-text("${t}")`;
/** Строка окна. @param {string} t */
export const line = (t) => `.drawer.is-in .as-row:has-text("${t}")`;
/** Половинка переключателя. @param {string} t */
export const half = (t) => `.drawer .mode-sw-b:has-text("${t}")`;

/**
 * Открыть лист. Кубики: сперва заказанные feed (с единицы), дальше 11, 12, … 17: ни 1, ни 20 сами не выпадают.
 * @param {{browser: import('playwright').Browser, server: {appUrl: string}}} at @param {any} hero @param {string} [tab]
 */
export async function openHero(at, hero, tab = 'fight') {
  const ctx = await at.browser.newContext({ ...PHONES[1].options, hasTouch: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => {
    /** @type {any} */ (globalThis).APP_STAND_HERO = h;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = /** @type {any} */ (window).FEED?.shift?.() ?? 10 + (k++ % 7);
      return a;
    };
  }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = watchErrors(page);
  await page.goto(`${at.server.appUrl}stand/sheet/?tab=${tab}`);
  assert.equal(await waitReady(page), '1');
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const now = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  return {
    page, vis, hero: now,
    state: async () => (await now()).state,
    last: async () => (await now()).log.at(-1),
    tap: async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); },
    text: async (/** @type {string} */ s) => (await vis(s).innerText()).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(),
    shown: (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).count(),
    feed: (/** @type {number[]} */ v) => page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v.map((n) => n - 1)),
    done: async () => { assert.deepEqual(errors, []); await ctx.close(); },
  };
}
/** Имена того, что действует. @param {any} st @returns {string[]} */
export const acting = (st) => (st.act || []).map((/** @type {any} */ a) => a.id);
