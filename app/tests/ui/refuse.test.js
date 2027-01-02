// Ни одного молчаливого отказа (Алексей 2026-12-19: «хочу сделать долгий отдых, а у меня включён режим боя: он просто
// не срабатывает, не объясняя почему… ничего не подсказывает»). Закон в БИБЛИЯ.md («Отказ всегда виден»), код engine/ui/refuse.js.
//  1. Отдых в бою: вместо кнопок записка «что сделать» с кнопкой «Закончить бой»; нажал — бой окончен, кнопки отдыха вернулись.
//  2. Экран отказ не показал — его показывает общая записка «Сначала вот что», а то, что мешает, загорается рамкой.
//  3. Экран написал отказ простыми словами — под ними сама встаёт кнопка туда, где это решается.
//  4. Обход: в состояниях «мой ход», «чужой ход», «0 хитов», «запасы пусты» нажимается всё нажимаемое на вкладках и в
//     открывшихся шторках; после каждого отказа ядра его слова должны быть на экране, а нажатие не бывает «в пустоту».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { initObs, listTaps, pointOf, after as afterTap } from '../helpers/sweep.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES[1]; // iPhone SE: самый низкий экран
const rules = makeRules(rules2014());
const src = () => 9;
/** @param {any} h @param {any[]} cmds */
const play = (h, cmds) => { for (const c of cmds) { const r = apply(h, c, rules, { src }); if (!r.no) h = r.hero; } return h; };

/** Страница стенда с героем. @param {string} q @param {any} [hero] */
async function sheet(q, hero) {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  await ctx.addInitScript(initObs);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  assert.equal(await waitReady(page), '1');
  return page;
}
/** Герой стенда как он есть. @param {string} name */
async function standHero(name) {
  const page = await sheet('hero=' + name);
  const h = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);
  await page.context().close();
  return h;
}

test('отдых в бою: записка «что сделать» вместо кнопок, «Закончить бой» возвращает отдых', async () => {
  const h = play(await standHero(''), [{ t: 'turn.start' }]);
  const page = await sheet('tab=char', h);
  await page.tap('.rest-moon');
  await page.tap('.rs-tile[data-rest="long"]');
  const long = page.locator('.rest-kind[data-rest="long"]');
  await long.locator('.fix').waitFor();
  assert.match(await long.innerText(), /В бою не отдохнуть/);
  assert.equal(await long.locator('.go:not(.fix-go)').count(), 0, 'кнопки «Отдохнуть ночь» нет, пока идёт бой');
  assert.equal(await page.locator('.drawer .fix-go:visible').count(), 1, 'выход один: «Закончить бой»');
  await long.locator('.fix-go').tap();
  await page.locator('.rest-kind[data-rest="long"] .go:not(.fix-go)').waitFor();
  assert.equal(await page.evaluate(() => !!/** @type {any} */ (globalThis).APP_SHEET.journal.hero.state?.turn), false, 'бой окончен');
  await page.context().close();
});

test('отказ, который экран не показал, показывает общая записка; то, что мешает, загорается', async () => {
  const h = play(await standHero(''), [{ t: 'turn.start' }]);
  const page = await sheet('tab=bag', h);
  // экран «забыл» про отказ: событие приходит, слов на экране нет
  await page.evaluate(() => document.querySelector('.sheet')?.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd: { t: 'rest.long' }, no: { code: 'fight', n: 'В бою не отдохнуть. Сначала закончите бой', go: 'fight.end' } } })));
  const note = page.locator('.drawer .refuse-note');
  await note.waitFor();
  assert.match(await page.locator('.drawer-title').last().innerText(), /Сначала вот что/);
  assert.match(await note.innerText(), /В бою не отдохнуть/);
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.blocker), 'fight', 'вкладка «В бою» горит рамкой');
  const ring = await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.tab[data-tab="fight"]'))).outlineStyle);
  assert.equal(ring, 'solid');
  // рамка стоит ровно: никакой анимации по таймеру
  assert.equal(await page.evaluate(() => getComputedStyle(/** @type {Element} */ (document.querySelector('.tab[data-tab="fight"]'))).animationName), 'none');
  await note.locator('.fix-go').tap();
  await page.waitForFunction(() => !(/** @type {any} */ (globalThis).APP_SHEET.journal.hero.state?.turn));
  assert.match(await note.innerText(), /Готово/);
  assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.blocker), undefined, 'шаг получился — рамка погасла');
  await page.context().close();
});

test('отказ простыми словами получает кнопку «что сделать» сам («Прошло время» в бою)', async () => {
  const h = await standHero('');
  const turn = play(h, [{ t: 'turn.start' }]).state.turn;
  const page = await sheet('tab=char', h);
  await page.tap('.rest-moon');
  // бой начался, пока окно открыто (в бою «Прошло время» в окне нет: его кнопка была бы второй такой же)
  await page.evaluate((t) => { /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.turn = t; }, turn);
  await page.locator('[data-modes="spans"] .mode-sw-b').first().tap();
  const fix = page.locator('.fx-time .fix');
  await fix.waitFor();
  assert.match(await fix.innerText(), /В бою время идёт ходами/);
  // записка внизу длинного окна: окно само докручивается, кнопка видна целиком
  const cut = await fix.locator('.fix-go').evaluate((b) => b.getBoundingClientRect().bottom - /** @type {Element} */ (b.closest('.drawer-body')).getBoundingClientRect().bottom);
  assert.ok(cut <= 0, `кнопка записки ниже края окна на ${cut}`);
  assert.match(await fix.locator('.fix-go').innerText(), /Закончить бой/);
  await page.context().close();
});

/**
 * Обход нажатиями: вкладка, потом каждая открывшаяся шторка. По два нажатия на каждый вид детали.
 * @param {any} hero @param {string} tab @param {string} where @param {string[]} bad
 */
async function crawl(hero, tab, where, bad) {
  const page = await sheet('tab=' + tab, hero);
  const open = async () => { await page.goto(server.appUrl + 'stand/sheet/?tab=' + tab); await waitReady(page); await page.waitForTimeout(60); };
  const tap = async (/** @type {number} */ i) => {
    if (!await page.evaluate(pointOf, i)) return null;
    await page.waitForTimeout(30);
    const p = await page.evaluate(pointOf, i);
    if (!p) return null;
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(380);
    return page.evaluate(afterTap);
  };
  /** @param {any} a @param {string} path @param {boolean} dis */
  const judge = (a, path, dis) => {
    if (!a) return;
    for (const e of a.errs) if (!/ResizeObserver/.test(e)) bad.push(`${where} → ${path}: ошибка страницы «${e}»`);
    // отказ-вопрос («В кого превратиться?») — это не «нельзя»: экран открывает выбор, слова могут быть другими
    for (const r of a.refused) if (!r.shown && !(r.code === 'need' && r.heard && a.mut)) bad.push(`${where} → ${path}: отказ молча («${r.n}»)`);
    if (!a.mut && !a.refused.length && !dis) bad.push(`${where} → ${path}: нажатие ничего не изменило`);
  };
  const top = await page.evaluate(listTaps);
  if (top.scope !== 'tab') { await page.context().close(); return; }
  const seen1 = new Map();
  for (const t of top.taps) {
    if (t.input || t.dis || (seen1.get(t.sig) || 0) >= 1) continue;
    seen1.set(t.sig, 1);
    await open();
    const a = await tap(t.i);
    judge(a, `«${t.text}»`, t.dis);
    const l1 = await page.evaluate(listTaps);
    if (l1.scope === 'tab') continue;
    const seen2 = new Map();
    for (const u of l1.taps) {
      if (u.input || u.dis || /drawer-close|drawer-back/.test(u.sig) || (seen2.get(u.sig) || 0) >= 1) continue;
      seen2.set(u.sig, 1);
      await open();
      if (!await tap(t.i)) break;
      judge(await tap(u.i), `«${t.text}» → «${u.text}»`, u.dis);
    }
  }
  await page.context().close();
}

for (const [name, n] of /** @type {[string, string][]} */ ([['', 'чародей'], ['druid', 'друидка']])) {
  test(`обход нажатиями: ни молчаливых отказов, ни нажатий в пустоту — ${n}`, { timeout: 900000 }, async () => {
    const h0 = await standHero(name);
    const sh = derive(h0, rules);
    const empty = [...(sh.slots || []).map((/** @type {any} */ s) => ({ t: 'slot.set', lvl: s.lvl, used: s.max + (s.extra || 0) })),
      ...Object.entries(sh.res || {}).filter(([, r]) => !(/** @type {any} */ (r)).free).map(([id, r]) => ({ t: 'res.set', res: id, used: /** @type {any} */ (r).max })), { t: 'turn.start' }];
    /** @type {[string, any, string[]][]} */
    const states = [
      ['мой ход', play(h0, [{ t: 'turn.start' }]), name ? ['fight'] : ['fight', 'char']],
      ['чужой ход', play(h0, [{ t: 'turn.start' }, { t: 'turn.end' }]), name ? [] : ['fight']],
      ['0 хитов', play(h0, [{ t: 'hp.damage', n: 999, type: 'fire' }]), name ? [] : ['fight']],
      ['запасы пусты', play(h0, empty), name ? ['fight'] : []],
    ];
    /** @type {string[]} */
    const bad = [];
    for (const [sn, h, tabs] of states) for (const tab of tabs) await crawl(h, tab, `${n}, ${sn}, ${tab}`, bad);
    assert.deepEqual([...new Set(bad)], []);
  });
}
