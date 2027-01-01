// СДЕЛАЛ ДЕЛО, И ОКНО УШЛО САМО (Алексей 2026-12-25: «нужно было нажимать на крестик, чтобы закрыть окно и увидеть
// эффект того, что ты сделал… это очень замедляет процесс»). Правило одно, engine/ui/leave.js. Здесь:
//  1. каждая команда ядра выбрала: LEAVE или причина остаться. Новая команда без выбора проверку не проходит;
//  2. кто в своём окне решает иначе, тот называет причину словами; сами окна после дела себя не закрывают и не держат;
//  3. на телефоне: сделали — ушли все окна, через которые шли, а шторка осталась (Алексей 2026-12-29); делают подряд — окно стоит;
//  4. обход: все окна, все кнопки. Дело сделано, а окно стоит без причины — проверка падает и называет, где.
// Дополняют: tests/ui/use-close.test.js (заклинания, умения, призыв), tests/ui/form.test.js (облики).
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AFTER, LEAVE, leaveAfter } from '../../engine/ui/leave.js';
import { COMMANDS } from '../../engine/format/dict.js';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { openRight } from '../helpers/magic.js';
import { rollGone } from '../helpers/roll.js';
import { listenPlayed, walkLeave } from '../helpers/leave-walk.js';
import { clericHero } from '../helpers/clerics.js';
import { channelHero, forgeHero, shelfHero, starDruid } from '../helpers/feature-heroes.js';

const UI = fileURLToPath(new URL('../../engine/ui/', import.meta.url));
/** Весь код экранов: путь и текст. @returns {[string, string][]} */
function sources() {
  /** @param {string} dir @returns {string[]} */
  const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : d.name.endsWith('.js') ? [join(dir, d.name)] : []));
  return files(UI).map((f) => [f.slice(UI.length), readFileSync(f, 'utf8')]);
}
/** Причина словами: по-русски, а не отписка. */
const reason = (/** @type {unknown} */ w) => typeof w === 'string' && /[а-яё]{3,} .*[а-яё]{2,}/i.test(w);

test('каждая команда ядра выбрала: окно уходит или стоит, и почему', () => {
  const all = Object.keys(COMMANDS);
  assert.deepEqual(all.filter((t) => !(t in AFTER)), [], 'новая команда: впишите её в AFTER (engine/ui/leave.js) — LEAVE, если дело закончено и результат виден на листе, или причину остаться');
  assert.deepEqual(Object.keys(AFTER).filter((t) => !all.includes(t)), [], 'в AFTER есть команды, которых нет в ядре');
  for (const [t, v] of Object.entries(AFTER)) if (typeof v !== 'function') assert.ok(v === LEAVE || reason(v), `${t}: причина остаться словами, а не «${v}»`);
});

test('окно решает иначе, чем команда: только с причиной', () => {
  /** @type {string[]} */
  const bad = [];
  for (const [f, s] of sources()) {
    if (f === 'leave.js') continue;
    s.split('\n').forEach((l, i) => {
      const at = `${f}:${i + 1} ${l.trim().slice(0, 110)}`;
      // ctx.stay('почему', …) и moreMark(node, 'почему'): причина строкой или именем постоянной
      for (const m of l.matchAll(/\bctx\.stay\(\s*('([^']*)'|[^,]+),/g)) if (m[2] !== undefined ? !reason(m[2]) : !/^[A-Z_]+$|\bwhy\b/.test(m[1].trim())) bad.push(at);
      for (const m of l.matchAll(/\bstay:\s*'([^']*)'/g)) if (!reason(m[1])) bad.push(at);
      // go(…, { stay }) из own-kit.js: рядом why
      if (/\bgo\(ctx,.*\bstay\b/.test(l) && !/\bwhy\b|MORE_PICKS/.test(l)) bad.push(at);
    });
  }
  assert.deepEqual(bad, [], 'причина, почему окно стоит, пишется словами рядом');
});

test('leaveAfter: шаг не последний, своё слово окна, потом общее правило', () => {
  const ok = { out: {} };
  assert.equal(leaveAfter({ t: 'use' }, ok, false, null), LEAVE);
  assert.equal(leaveAfter({ t: 'use' }, ok, false, null, 'помеху убрали'), 'помеху убрали');
  assert.equal(leaveAfter({ t: 'item.n' }, ok, false, { stay: { 'item.n': LEAVE } }), LEAVE);
  assert.equal(leaveAfter({ t: 'use' }, ok, false, { stay: 'отмечают подряд' }), 'отмечают подряд');
  assert.notEqual(leaveAfter({ t: 'attack' }, ok, false, null), LEAVE, 'атака без кубиков: выбор ещё впереди');
  assert.equal(leaveAfter({ t: 'attack' }, ok, true, null), LEAVE, 'атака с броском: уйдёт вместе с окном броска');
  assert.notEqual(leaveAfter({ t: 'такой нет' }, ok, false, null), LEAVE);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} q @param {import('playwright').Browser} [b] */
async function sheet(q, b = browser) {
  const ctx = await b.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}
/** Сколько окон в стопке. @param {import('playwright').Page} page */
const pages = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.drawer.pages.length);

test('дело закончено: уходит вся цепочка окон, на листе виден итог', async () => {
  const { ctx, page, errors } = await sheet('tab=fight');
  // «Де/бафф» → кто наложил → «Наложено на меня»
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-bact[data-onme="bless"] .ft-bact-h').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await closedItself(page);
  await still(page);
  assert.match((await page.locator('.ft-now').first().innerText()).replace(/\u00ad/g, ''), /Благословение/);
  // «Действует» → снять: тоже ушло
  await page.locator('.ft-now').first().click();
  await page.locator('.drawer .ft-act', { hasText: 'Благословение' }).locator('.go').first().click();
  await closedItself(page);
  assert.equal(await page.evaluate(() => (/** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.act || []).length), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('делают подряд: счётчик, «Под рукой», «К бою» — окно стоит', async () => {
  const { ctx, page, errors } = await sheet('tab=bag');
  await page.locator('.b2-it[data-uid="t2"]').click();
  await page.locator('.it-care-f').click();
  for (let i = 0; i < 2; i++) await page.locator('.bg-count .k-step').last().click();
  await page.locator('.bg-pin').click();
  await page.locator('.bg-pin.is-on').waitFor();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 1);
  await page.locator('.drawer-close').click();
  await closedItself(page);
  await page.locator('.tab[data-tab="bag"]').click(); // монетка: «Экипировка»
  await page.locator('[data-sec="ready"] .b2-edit').click();
  const row = page.locator('.gr-rdy-r').first();
  const on = await row.evaluate((e) => e.classList.contains('is-on'));
  await row.click();
  await page.waitForFunction((was) => document.querySelector('.gr-rdy-r')?.classList.contains('is-on') !== was, on);
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.drawer-layer.is-open').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Алексей 2026-12-29: «после применения заклинания в правой шторке сама шторка тоже закрывается, а шторку самим не надо закрывать»
test('с кубиками: окно броска закрылось, карточка под ним ушла, правая шторка стоит', async () => {
  const b = await launch({ tray: true });
  try {
    const { ctx, page, errors } = await sheet('tab=fight', b);
    // на кубике 10: при 20 это крит, и «Мимо» не спрашивают
    await page.evaluate(() => {
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (/** @type {any} */ a) => (a instanceof Uint32Array && a.length === 1 ? (a[0] = 9, a) : real(a));
    });
    await openRight(page);
    await page.locator('.mg2 .ft-card[data-spell="fire-bolt"]').first().evaluate((x) => /** @type {HTMLElement} */ (x).click());
    await page.locator('.drawer.is-in .r3-go').click();
    await page.locator('.r2-foot .r2-btn', { hasText: 'Мимо' }).click({ timeout: 30000 });
    await rollGone(page);
    await closedItself(page);
    assert.equal(await page.locator('.mg2-layer.is-open').count(), 1, 'шторку закрывает игрок');
    assert.deepEqual(errors, []);
    await ctx.close();
  } finally { await b.close(); }
});

// Алексей 2026-12-29: «открываю правую шторку, выбираю магический круг, использовать, нету компонента, выбираю уже есть
// положить в сумку, эффекта нет, шторка закрывается. Так не должно быть». Круг ложился, но съеденный компонент считался
// выброшенной вещью, и её эффект занимал место сцены заклинания.
test('компонента нет, «Уже есть»: заклинание наложено, эффект сыграл на плитке, шторка стоит', { timeout: 120000 }, async () => {
  const { ctx, page, errors } = await (async () => {
    const c = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
    const hero = /** @type {any} */ (clericHero('death', { state: { slots: { used: {} }, prep: { cleric: ['magic-circle'] } } }));
    hero.bag = { items: [], money: { gp: 500 } };
    await c.addInitScript((h) => {
      /** @type {any} */ (globalThis).APP_STAND_HERO = h;
      const fx = /** @type {any} */ (globalThis).FX = /** @type {string[]} */ ([]);
      new MutationObserver((ms) => { for (const m of ms) { const k = /** @type {HTMLElement} */ (m.target).dataset?.livePanel; if (k) fx.push(k); } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-live-panel'] });
    }, hero);
    const p = await c.newPage();
    return { ctx: c, page: p, errors: watchErrors(p) };
  })();
  for (const way of ['put', 'buy', 'gm']) {
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    assert.equal(await waitReady(page), '1');
    await openRight(page);
    await page.locator('.mg2 .ft-card[data-spell="magic-circle"]').first().evaluate((x) => /** @type {HTMLElement} */ (x).click());
    await page.locator('.drawer.is-in .use-btn').first().click();
    await page.locator('.app-notice .slot-tiles button:enabled').first().click();
    await page.locator(`.app-notice [data-way="${way}"]`).click();
    await closedItself(page);
    await page.waitForFunction(() => /** @type {any} */ (globalThis).FX.length > 0 && !document.querySelector('[data-live-panel]'));
    assert.ok(await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.act.some((/** @type {any} */ a) => a.id === 'magic-circle')), `${way}: круг лежит`);
    assert.equal(await page.locator('.mg2-layer.is-open').count(), 1, `${way}: шторку закрывает игрок`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Алексей 2026-12-27: «после бросков будто пытается разыграться эффект закрытия окошка… из-за этого происходит грязь».
// Карточка под броском спрятана (roll2.css, has-roll3), а щель её схлопывания рисуется рядом со слоем и была видна.
test('после броска уходит только окно броска: створок и щели спрятанной карточки на листе нет', async () => {
  const b = await launch({ tray: true });
  try {
    for (const way of ['fade', 'run']) {
      const { ctx, page, errors } = await sheet(`tab=fight&dice=${way}`, b);
      await openRight(page);
      await page.locator('.mg2 .ft-card[data-spell="fireball"]').first().evaluate((x) => /** @type {HTMLElement} */ (x).click());
      await page.locator('.drawer.is-in .r3-go').click();
      const done = page.locator('.r2-foot .r2-btn:enabled', { hasText: 'Готово' });
      await done.waitFor({ timeout: 30000 });
      assert.equal(await page.locator('.drawer-layer > .drawer').count(), 1, 'карточка ждёт под броском');
      await page.evaluate(() => {
        const seen = /** @type {any} */ (globalThis).SEEN = /** @type {string[]} */ ([]);
        new MutationObserver((ms) => {
          for (const m of ms) for (const n of [...m.addedNodes, m.target]) if (n instanceof Element && n.matches('.card-plop, .drawer.is-out')) seen.push(n.className);
        }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      });
      await done.click();
      await rollGone(page);
      await closedItself(page);
      assert.deepEqual(await page.evaluate(() => /** @type {any} */ (globalThis).SEEN), [], way);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  } finally { await b.close(); }
});

// ОБХОД: на каждом экране открываем всё, нажимаем всё, отвечаем на вопросы (tests/helpers/leave-walk.js). Нажатие изменило
// героя, и правило сказало «уходит», — окна на экране нет. Стоит оно в одном случае: в нём есть, что ответить (moreMark, вопрос).
// Ничего не выбравшее новое окно попадается здесь. Нажимать больше похожих кнопок: LEAVE_ALL=1.
describe('обход: сделал дело — окна нет, а где оно осталось, сказано почему', { concurrency: 3 }, () => {
  for (const [name, hero, screens] of /** @type {[string, any, string[]][]} */ ([
    ['чародейка', '', ['fight', 'char', 'gear', 'bag', 'side', 'magic']],
    ['друидка с призванными', 'druid', ['summon', 'magic']],
    ['изобретатель', forgeHero(), ['fight', 'magic']],
    ['звёздная друидка', starDruid(), ['fight', 'magic']],
    ['жрица с каналом', channelHero(), ['fight', 'magic']],
    ['алхимик', shelfHero(), ['fight']],
  ])) {
    for (const screen of screens) {
      test(`${name}: ${screen}`, { timeout: 300000 }, async (t) => {
        const ctx = await browser.newContext({ ...PHONES[1].options, reducedMotion: 'reduce' });
        await ctx.addInitScript(listenPlayed);
        if (typeof hero === 'object') await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
        const page = await ctx.newPage();
        const errors = watchErrors(page);
        const tab = screen === 'side' || screen === 'magic' ? 'fight' : screen;
        /** @type {any[]} */
        const deeds = [];
        /** @type {[string, number][]} */
        let know = [];
        let windows = 0;
        for (let i = 0; i < 60; i++) {
          await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${typeof hero === 'string' && hero ? '&hero=' + hero : ''}`);
          assert.equal(await waitReady(page), '1');
          const r = await page.evaluate(walkLeave, { screen, per: process.env.LEAVE_ALL ? 6 : 2, deep: 4, ms: 60000, know });
          deeds.push(...r.deeds);
          windows += r.windows;
          know = r.know;
          if (!r.more) break;
        }
        t.diagnostic(`окон ${windows}, дел ${deeds.length}`);
        await ctx.close();
        const stuck = deeds.filter((d) => d.leave === true && !d.dice && d.stays && !d.more && !d.ask);
        assert.deepEqual(stuck.map((d) => `${d.way} [${d.cmds}] осталось «${d.title}»`), [], 'дело сделано, а окно стоит: либо это следующий шаг (ctx.stay, moreMark), либо итог (end: true в drawer.push)');
        const shut = screen === 'magic' ? deeds.filter((d) => !d.magic && !d.look) : [];
        assert.deepEqual(shut.map((d) => `${d.way} [${d.cmds}]`), [], 'правая шторка закрылась сама: её закрывает игрок');
        const lost = deeds.filter((d) => d.leave !== true && d.leave !== 'окна нет' && !d.stays);
        assert.deepEqual(lost.map((d) => `${d.way} [${d.cmds}] ${d.leave}`), [], 'правило сказало «остаться», а окно закрыл кто-то ещё');
        assert.deepEqual(errors, []);
        assert.ok(windows > 0, 'обход открыл окна');
      });
    }
  }
});
