// «Призванные» версии 2.0 (engine/ui/tabs/summon2.js, 2026-12-23): лист существа стоит прямо на вкладке.
//  — нынешний вид без переключателя прежний (карточки, а не лист);
//  — лист каждого существа правил на узком телефоне цел: ничего не обрезано, не мельче 11, под палец, низ на экране;
//  — закладки по видам, стая рядом мест; «ещё N ›», когда не вошли;
//  — приказ, атака, «Дальше», общий урон по стае, «Отпустить», «Призвать» — с самого листа;
//  — союзник рядом с целью и разбег спрашиваются там, где меняют бросок, и доходят до ядра.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { badTouch } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { DRUID } from '../../stand/sheet/druid.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ ui: '2' }); });
after(async () => { await browser?.close(); await server?.close(); });

const rules = makeRules(rules2014());
/** @param {any} h @param {any[]} cmds @returns {any} */
const run = (h, ...cmds) => {
  let x = structuredClone(h);
  for (const c of cmds) { const r = apply(x, c, rules, { src: (n = 12) => Math.min(n, 12) }); assert.ok(!r.no, `${c.t}: ${JSON.stringify(r.no)}`); x = r.hero; }
  return x;
};
/** Друид, рядом с которым только эти существа. @param {string[]} ids @param {any} [more] @returns {any} */
const withThem = (ids, more = {}) => {
  /** @type {any} */ const h = structuredClone(DRUID);
  h.state.sum = ids.map((id, i) => ({ uid: `t${i + 1}`, id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 7 }, turn: 'own-init', order: 'none', ...more }));
  delete h.state.conc;
  return h;
};
const wolves = () => run(DRUID, { t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } });

/**
 * Вкладка «Призванные» на стенде.
 * @param {any} hero @param {(page: import('playwright').Page) => Promise<void>} go @param {{phone?: number, ui?: string}} [o]
 */
async function open(hero, go, { phone = 0, ui = '2' } = {}) {
  const context = await browser.newContext(PHONES[phone].options);
  await context.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=summon&ui=${ui}`);
  await waitReady(page);
  await page.waitForSelector('.fight.summon');
  try { await go(page); assert.deepEqual(errors, []); } finally { await context.close(); }
}
/** Нажать (мимо движения шторки). @param {import('playwright').Page} page @param {string} sel @param {number} [i] */
const tap = async (page, sel, i = 0) => { const l = page.locator(sel).nth(i); await l.waitFor({ state: 'attached', timeout: 8000 }); await l.evaluate((/** @type {HTMLElement} */ e) => e.click()); };
const uidOn = (/** @type {import('playwright').Page} */ page) => page.locator('.sm2-page').getAttribute('data-uid');
const text = (/** @type {import('playwright').Page} */ page, /** @type {string} */ sel) => page.locator(sel).first().innerText();

test('нынешний вид без переключателя прежний: карточки, листа на вкладке нет', async () => {
  await open(structuredClone(DRUID), async (page) => {
    assert.ok(await page.locator('.sm-card').count() >= 2, 'карточки существ');
    assert.equal(await page.locator('.sm2, .sm2-page, .sm2-tab').count(), 0, 'от 2.0 ничего нет');
  }, { ui: '1' });
});

test('лист каждого существа правил на узком телефоне: цел, читается, под палец', async () => {
  const ids = [...rules.creatures.keys()];
  assert.ok(ids.length > 100, `существ в правилах: ${ids.length}`);
  // по сорок за раз: так быстрее, чем все разом (лист героя считается заново на каждое нажатие)
  /** @type {string[][]} */ const parts = [];
  for (let i = 0; i < ids.length; i += 40) parts.push(ids.slice(i, i + 40));
  /** @type {string[]} */ const bad = [];
  let seen = 0;
  // по двое разом: иначе на всех уходит две минуты
  const one = async (/** @type {string[]} */ part) => {
    await open(withThem(part), async (page) => {
      for (let i = 0; i < part.length; i++) {
        await tap(page, '.sm2-tabs .sm2-more');
        await tap(page, '.drawer .sm2-wide', i);
        await page.waitForFunction((uid) => document.querySelector('.sm2-page')?.getAttribute('data-uid') === uid && !document.querySelector('.drawer-layer.is-open'), `t${i + 1}`);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const id = part[i];
        const look = await page.evaluate(scanLook);
        const touch = await badTouch(page);
        for (const x of [...look, ...touch]) bad.push(`${id}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
        const fit = await page.evaluate(() => {
          const foot = /** @type {Element} */ (document.querySelector('.sm2-foot')).getBoundingClientRect();
          const bar = /** @type {Element} */ (document.querySelector('.tabbar')).getBoundingClientRect();
          const mid = /** @type {Element} */ (document.querySelector('.sm2-mid')).getBoundingClientRect();
          return { foot: foot.bottom <= bar.top + 1 && foot.height >= 44, mid: Math.round(mid.height) };
        });
        if (!fit.foot) bad.push(`${id}: низ листа уехал под вкладки`);
        if (fit.mid < 96) bad.push(`${id}: на дела осталось ${fit.mid} точек`);
        seen++;
      }
    });
  };
  await Promise.all([0, 1].map(async () => { for (let p = parts.shift(); p; p = parts.shift()) await one(p); }));
  assert.equal(seen, ids.length);
  assert.deepEqual([...new Set(bad)].slice(0, 40), [], `нарушений: ${bad.length}`);
});

test('стая: место каждого, атака, «Дальше», урон нескольким сразу', async () => {
  const h = run(wolves(), { t: 'turn.start' }, { t: 'turn.end' });
  const pack = h.state.sum.filter((/** @type {any} */ s) => s.id === 'wolf');
  await open(run(h, { t: 'summon.turn', uid: pack[0].uid }), async (page) => {
    await tap(page, '.sm2-tab[data-id="wolf"]');
    assert.equal(await page.locator('.sm2-pack .sm2-one').count(), pack.length, 'место у каждого волка');
    const first = await uidOn(page);
    assert.equal(await page.locator('.sm2-one.is-on').count(), 1);
    // Тактика стаи: союзник рядом с целью → преимущество
    await tap(page, '.sm2-acts .ft-card');
    await page.waitForSelector('.drawer .sm2-near');
    await tap(page, '.sm2-near');
    assert.equal(await page.locator('.sm2-near').getAttribute('aria-pressed'), 'true');
    await tap(page, '.drawer .ft-flow .go');
    await page.waitForFunction(() => /Преимущество|преимуществ/.test(document.querySelector('.drawer')?.textContent || '') && document.querySelector('.drawer [data-hit], .drawer .ft-flow .go'));
    await tap(page, '.drawer-close');
    await page.waitForFunction((uid) => document.querySelector(`.sm2-one[data-uid="${uid}"]`)?.classList.contains('is-spent'), first);
    // сходил — «Дальше» ведёт к следующему, который ещё не ходил
    const next = page.locator('.sm2-now .go', { hasText: 'Дальше' });
    assert.equal(await next.count(), 1);
    await next.evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForFunction((uid) => document.querySelector('.sm2-page')?.getAttribute('data-uid') !== uid, first);
    // огненный шар задел троих: урон вводится один раз, хиты у каждого свои
    const hits = async () => (await page.locator('.sm2-one b').allInnerTexts()).map(Number);
    const was = await hits();
    await tap(page, '.sm2-head .vit-hp');
    await page.waitForSelector('.drawer .sm2-hit');
    assert.equal(await page.locator('.drawer .sm2-hit button').count(), pack.length - 1);
    await tap(page, '.drawer .sm2-hit button', 0);
    await tap(page, '.drawer .sm2-hit button', 1);
    await page.locator('.drawer input').first().fill('3');
    await page.locator('.drawer .go', { hasText: 'Ранили' }).evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForFunction(() => /Урон 3/.test(document.querySelector('.sm2-now')?.textContent || ''));
    const now = await hits();
    assert.equal(was.filter((n, i) => now[i] === n - 3).length, 3, `трое ранены на 3: ${was} → ${now}`);
    assert.equal(was.filter((n, i) => now[i] === n).length, pack.length - 3, 'остальные целы');
  });
});

test('приказ отдаётся с листа и тратит бонусное действие; последнего отпустили — вкладки нет', async () => {
  const h = run(DRUID, { t: 'summon.end', uid: 's1' }, { t: 'turn.start' });
  await open(h, async (page) => {
    await tap(page, '.sm2-now .go[data-cmd="summon.order"]');
    await page.waitForFunction(() => /Приказ отдан/.test(document.querySelector('.sm2-now')?.textContent || ''));
    assert.equal(await page.locator('.sm2-now .go[data-cmd="summon.order"]').count(), 0, 'второй раз не приказать');
    await tap(page, '.sm2-foot [data-mode="info"]');
    await page.waitForSelector('.drawer-layer.is-open');
    const end = page.locator('.drawer button', { hasText: 'Отпустить' }).last();
    await end.evaluate((/** @type {HTMLElement} */ e) => e.click());
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.sm2-page').count(), 0, 'листа больше нет');
  });
});

test('«Призвать» под портретом: список, карточка поверх, «Назад» возвращает к списку', async () => {
  await open(structuredClone(DRUID), async (page) => {
    await tap(page, '.sm2-call');
    await page.waitForSelector('.drawer-layer.is-open .ft-card');
    const title = await text(page, '.drawer-title');
    await tap(page, '.drawer .ft-card');
    await page.waitForFunction((t) => document.querySelector('.drawer-title')?.textContent !== t, title);
    await tap(page, '.drawer-up');
    await page.waitForFunction((t) => document.querySelector('.drawer-title')?.textContent === t, title);
  });
});

test('много видов и большая стая: «ещё N ›», открытый всегда на виду', async () => {
  await open(withThem(['wolf', 'owl', 'cat', 'rat', 'hawk', 'bat', ...Array(16).fill('wolf')]), async (page) => {
    assert.equal(await page.locator('.sm2-tabs .sm2-tab').count(), 3);
    assert.equal(await page.locator('.sm2-pack .sm2-one').count(), 10);
    await tap(page, '.sm2-tabs .sm2-more');
    await page.waitForSelector('.drawer .sm2-wide');
    await tap(page, '.drawer .sm2-wide', 4);
    await page.waitForFunction(() => document.querySelector('.sm2-tab.is-on')?.getAttribute('data-id') === 'bat');
  });
});

test('разбег: боевой конь попал с разбега — ядро добавляет, что делает цель', async () => {
  await open(withThem(['warhorse', 'boar']), async (page) => {
    for (const id of ['warhorse', 'boar']) {
      if (await page.locator('.sm2-tab.is-on').getAttribute('data-id') !== id) await tap(page, `.sm2-tab[data-id="${id}"]`);
      await page.waitForFunction((x) => document.querySelector('.sm2-tab.is-on')?.getAttribute('data-id') === x, id);
      await tap(page, '.sm2-acts .ft-card');
      const run = page.locator('.drawer .go', { hasText: 'с разбега' });
      const miss = page.locator('.drawer .go', { hasText: 'Мимо' });
      // единица на кубике — промах без вопросов, бросаем заново
      for (let i = 0; i < 5; i++) {
        await page.locator('.drawer .go', { hasText: 'Бросить атаку' }).evaluate((/** @type {HTMLElement} */ e) => e.click());
        await miss.or(run).first().waitFor({ state: 'attached' });
        if (await run.count()) break;
        await tap(page, '.drawer-close');
        await tap(page, '.sm2-acts .ft-card');
      }
      await run.first().evaluate((/** @type {HTMLElement} */ e) => e.click());
      await page.waitForFunction(() => /С разбега: цель делает спасбросок Силы, Сл \d+/.test(document.querySelector('.drawer')?.textContent || ''));
      await tap(page, '.drawer-close');
      await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'));
    }
  });
});
