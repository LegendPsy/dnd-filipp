// Учебная тревога, участок «Броски» (2027-01-02): окна броска, вдохновения, волны и левую шторку нарочно портили по одному
// месту, и эти поломки не замечала ни одна проверка. Поэтому здесь после нажатия сверяется сам герой: что записано в
// журнал бросков, что потрачено и что осталось. Кубики по заказу, случая нет. Броски без окна кубиков (его проверки
// alarm-rolls-win.test.js): вдохновение из журнала, волна, левая шторка.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { apply } from '../../engine/core/apply.js';
import { leveler } from '../../engine/create/levelup.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';
import { moonDruid } from '../helpers/feature-heroes.js';
import { clericHero } from '../helpers/clerics.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Герой, с которым это уже случилось. @param {any} hero @param {any[]} cmds */
function withActs(hero, cmds) {
  const rules = standRules();
  let h = structuredClone(hero);
  for (const c of cmds) {
    const r = apply(h, c, rules);
    assert.equal(r.no, undefined, `${c.t}: ${r.no?.n}`);
    h = r.hero;
  }
  return h;
}

/** Чародей 5 уровня с вдохновением. @param {boolean} any правило мастера «вдохновение перебрасывает любой кубик» */
function sorc(any) {
  const h = /** @type {any} */ (structuredClone(SORC5));
  h.house.rules.insp_any = any;
  h.state.insp = 1;
  return h;
}

/**
 * Открыть лист с этим героем. Кубики по заказу (feed, с единицы), кончились — 11, 12, … 17: ни 1, ни 20.
 * @param {any} hero @param {string} tab
 * @param {(p: {page: import('playwright').Page, hero: () => Promise<any>, last: () => Promise<any>, feed: (v: number[]) => Promise<void>, go: (t: string|RegExp) => Promise<void>, side: () => Promise<void>, shut: () => Promise<void>}) => Promise<void>} fn
 */
async function on(hero, tab, fn) {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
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
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  assert.equal(await waitReady(page), '1');
  const now = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  /** Провести пальцем. @param {number} a @param {number} b */
  const swipe = (a, b) => page.evaluate(([a, b]) => {
    const t = /** @type {Element} */ (document.elementFromPoint(a, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(a)], changedTouches: [at(a)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(b)] }));
  }, [a, b]);
  await fn({
    page, hero: now,
    last: async () => (await now()).log.at(-1),
    feed: (v) => page.evaluate((x) => { /** @type {any} */ (window).FEED = x; }, v.map((n) => n - 1)),
    go: async (t) => { await page.locator('.drawer button:visible', { hasText: t }).first().click(); },
    side: async () => { await swipe(40, 260); await page.locator('.side-layer.is-open').waitFor(); await page.waitForTimeout(300); },
    shut: async () => { await swipe(260, 30); await page.waitForFunction(() => !document.querySelector('.side-layer.is-open')); },
  });
  assert.deepEqual(errors, []);
  await ctx.close();
}
/** Какие кубики броска перебросили. @param {any} e */
const moved = (e) => e.dice.map((/** @type {any} */ d) => d.was !== undefined);

test('вдохновение из журнала: перебрасывается тот бросок и тот кубик, который выбрали', async () => {
  const hero = withActs(sorc(true), [{ t: 'cast', spell: 'fireball', slot: 3 }, { t: 'roll.check', ab: 'dex' }]);
  const dmg = hero.log.find((/** @type {any} */ e) => e.kind === 'dmg');
  assert.equal(dmg.dice.length, 8);
  await on(hero, 'char', async ({ page, hero: now, feed, go }) => {
    await page.click('.insp-star');
    await go('Выбрать бросок');
    await page.locator(`.pk-row[data-roll="${dmg.id}"]`).click();
    await feed([4]);
    await page.locator('.drawer .pk-tray button:visible').nth(2).click();
    await page.locator('.gr-note', { hasText: 'Теперь' }).waitFor();
    const h = await now();
    const e = h.log.find((/** @type {any} */ x) => x.id === dmg.id);
    assert.deepEqual(moved(e), [false, false, true, false, false, false, false, false], 'заново брошен третий кубик');
    assert.equal(e.dice[2].v, 4);
    assert.deepEqual(h.log.find((/** @type {any} */ x) => x.kind === 'check').dice, hero.log.find((/** @type {any} */ x) => x.kind === 'check').dice, 'соседний бросок прежний');
    assert.equal(h.state.insp || 0, 0);
  });
});

test('вдохновение по книге: «Пока не тратить» бережёт его, спасбросок из шторки тратит; «Отдать другому» забирает', async () => {
  await on(sorc(false), 'char', async ({ page, hero: now, last, side, shut, go }) => {
    const insp = async () => (await now()).state.insp || 0;
    await page.click('.insp-star');
    await go('Бросить с вдохновением');
    await page.click('.insp-star');
    await go('Пока не тратить');
    await side();
    await page.locator('.side-r.is-save').first().click();
    assert.equal((await last()).dice.length, 1, 'передумали: один к20');
    assert.equal(await insp(), 1, 'вдохновение цело');
    await shut();
    await page.click('.insp-star');
    await go('Бросить с вдохновением');
    await side();
    await page.locator('.side-r.is-save').first().click();
    const e = await last();
    assert.equal(e.kind, 'save');
    assert.equal(e.dice.length, 2, 'спасбросок с преимуществом');
    assert.equal(await insp(), 0);
    await shut();
    assert.equal(await page.locator('.foot-row > .insp-star').getAttribute('aria-label'), 'Вдохновение: нет', 'лист под шторкой это знает');
  });
  await on(sorc(false), 'char', async ({ page, hero: now, go }) => {
    await page.click('.insp-star');
    await go('Отдать другому или убрать');
    assert.equal((await now()).state.insp || 0, 0);
  });
});

/** Чародей «Дикой магии» уровня lv. @param {number} lv */
function wild(lv) {
  const R = standRules(), L = leveler(R), s = R.subclasses.get('wild-magic');
  let h = newHero('sorcerer', { sub: 'wild-magic' });
  while (h.build.lv.length < lv) h = apply(h, { t: 'level.up', entry: nextLevel(L, h, s).entry }, R).hero;
  return h;
}

test('волна: «Рядом никого» никого не ранит и хитов не даёт', async () => {
  const h = structuredClone(SORC5);
  Object.assign(h.state, { surge: { table: 'wild-surge', rolls: [83] }, hp: { cur: 5, temp: 0 } });
  await on(h, 'char', async ({ page, hero: now, go }) => {
    await page.click('.foot-stocks');
    await page.click('.drawer-layer .p2-st[data-res="own-surge"]');
    await page.locator('.drawer .sgn-q', { hasText: 'Сколько существ' }).waitFor();
    await page.click('.drawer .k-step[aria-label="Меньше на 1"]');
    await go('Рядом никого');
    await page.locator('.drawer .sgn[data-row="surge-83"]').waitFor();
    const s = (await now()).state;
    assert.equal(s.hp.cur, 5);
    assert.equal(s.surge, undefined, 'волна доиграна');
  });
});

test('волна в начале хода из двух исходов: случается выбранный, и ход идёт дальше', async () => {
  const h = wild(14);
  Object.assign(h.state, { act: [{ id: 'surge-01', src: 'act', left: '1 min', opts: { self: true } }], hp: { cur: 5, temp: 0 } });
  await on(h, 'fight', async ({ page, hero: now, feed }) => {
    await feed([40, 52]);
    await page.click('.ft-start');
    await page.locator('.drawer .sgn.is-peek').nth(1).waitFor();
    await page.locator('.drawer .sgn.is-peek .go').nth(1).click();
    await page.locator('.drawer .sgn[data-row="surge-51"]').waitFor();
    const s = (await now()).state;
    assert.equal(s.surge, undefined);
    assert.ok(s.act.some((/** @type {any} */ a) => a.id === 'surge-51'), 'действует «Призрачный щит»');
    assert.equal(await page.locator('.drawer .go', { hasText: 'Закончить ход' }).count(), 1);
  });
});

test('левая шторка в облике: на плитке то же число, с которым идёт бросок', async () => {
  const h = withActs(moonDruid(6), [{ t: 'use', act: 'wild-shape', opts: { creature: 'brown-bear' } }]);
  await on(h, 'char', async ({ page, last, side }) => {
    await side();
    assert.equal(await page.locator('.side.is-form').count(), 1);
    const keys = await page.locator('.side-r').evaluateAll((l) => l.map((b) => /** @type {HTMLElement} */ (b).dataset.k || ''));
    assert.equal(keys.length, 31);
    /** @type {string[]} */
    const bad = [];
    for (const k of keys) {
      const b = page.locator(`.side-r[data-k="${k}"]`);
      const shown = Number((/[+−-]\s*\d+/.exec(await b.locator('.side-r-v').innerText()) || ['0'])[0].replace('−', '-').replace(/\s/g, ''));
      await b.evaluate((x) => /** @type {HTMLElement} */ (x).click());
      const e = await last();
      if (e.mod !== shown) bad.push(`${k}: на плитке ${shown}, в броске ${e.mod}`);
    }
    assert.deepEqual(bad, []);
  });
});

test('левая шторка: кнопка окна «Инициатива» бросает инициативу', async () => {
  await on(structuredClone(SORC5), 'char', async ({ page, last, side }) => {
    await side();
    await page.locator('.s2-help').click();
    await page.locator('.side-info-sheet button', { hasText: 'Инициатива' }).first().click();
    await page.locator('.side-info-sheet .si-go').first().click();
    await page.locator('.side-out .tot-v').waitFor();
    assert.equal((await last()).kind, 'init');
  });
});

test('левая шторка: заклинание с концентрацией не снимает другое, пока не согласились', async () => {
  const h = clericHero('life', { n: 5 });
  await on(withActs(h, [{ t: 'cast', spell: 'bless', slot: 1, opts: { self: true } }]), 'char', async ({ page, hero: now, side }) => {
    const conc = async () => (await now()).state.conc?.spell ?? (await now()).state.conc?.id;
    const held = await conc();
    assert.equal(held, 'bless');
    await side();
    const tile = page.locator('.side-act[data-act="spell:guidance"], .side-act', { hasText: 'Указание' }).first();
    await tile.evaluate((b) => /** @type {HTMLElement} */ (b).click());
    await page.locator('.side-info-sheet .si-do').click();
    await page.locator('.app-notice:not(.is-off)').waitFor();
    assert.equal(await conc(), 'bless', 'пока спрашивают, прежнее держится');
    await page.locator('.app-notice:not(.is-off) .ask-yes').click();
    await page.waitForFunction(() => { const c = /** @type {any} */ (window).APP_SHEET.journal.hero.state.conc; return (c?.spell ?? c?.id) === 'guidance'; });
  });
});

test('левая шторка: «Отключить» снимает включённое усиление и возвращает использование', async () => {
  await on(withActs(SORC5, [{ t: 'use', act: 'tides-of-chaos' }]), 'char', async ({ page, hero: now, last, side }) => {
    await side();
    await page.locator('.side-act.is-armed', { hasText: 'Поток хаоса' }).evaluate((b) => /** @type {HTMLElement} */ (b).click());
    await page.locator('.side-info-sheet .si-do', { hasText: 'Отключить' }).click();
    await page.locator('.side-act.is-armed').waitFor({ state: 'detached' });
    const s = (await now()).state;
    assert.equal(s.res?.['tides-of-chaos'] ?? 0, 0);
    assert.ok(!s.act?.some((/** @type {any} */ a) => a.id === 'tides-of-chaos'));
    await page.locator('.side-r[data-skill="insight"]').evaluate((b) => /** @type {HTMLElement} */ (b).click());
    assert.equal((await last()).dice.length, 1, 'бросок обычный');
  });
});
