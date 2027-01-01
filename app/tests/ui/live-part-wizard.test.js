// Часть «Волшебник: окончание» (заход 3, порция 5.8): сцены engine/ui/live/parts/wizard.js (wizard-schools, -orders, -dunamis), материалы
// wizard-mats.js, броски wizard-rolls.js. Книга писцов, реакции, «Мрачная жатва» под итогом и отметка в окне заклинания нажаты по-настоящему.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { wizardHero } from '../helpers/wizards.js';
import * as scenes from '../../engine/ui/live/parts/wizard.js';
import * as mats from '../../engine/ui/live/parts/wizard-mats.js';
import { BOOK, FORMS, GIFTS, LESS, META } from '../../engine/ui/live/parts/wizard-rolls.js';

const NECRO = 'school-of-necromancy', SHAPE = 'school-of-transmutation', WAR = 'war-magic', SONG = 'bladesinging', PEN = 'order-of-scribes', TIME = 'chronurgy-magic', PULL = 'graviturgy-magic';
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @param {any} [opts] @param {any} [state] @param {string} [fx] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, opts, state, fx = 'tile.deed') => [id, [fx, () => wizardHero(sub, { state }), 'fight', [], [{ t: 'use', act: id, ...(opts ? { opts } : {}) }]]];
const LOW = { hp: { cur: 30, temp: 0 } };
const TILES = [
  use('illusory-reality', 'school-of-illusion'), use('command-undead', NECRO, { saves: { f1: 'fail' } }),
  use('master-transmuter', SHAPE), use('master-transmuter-panacea', SHAPE, { self: true }, LOW), use('master-transmuter-life', SHAPE), use('master-transmuter-youth', SHAPE),
  use('bladesong', SONG), use('manifest-mind', PEN), use('momentary-stasis', TIME, { saves: { f1: 'fail' } }),
];
/** Держат концентрацией: играют вместе с кольцами. */
const HELD = [use('minor-alchemy', SHAPE, undefined, undefined, 'ties.focus'), use('adjust-density', PULL, { self: true, way: 'light' }, undefined, 'ties.focus'), use('event-horizon', PULL, undefined, undefined, 'ties.focus')];
const USE = '^Использовать';
/** Нажать в правой шторке: умение, традиция, кнопки. @type {[string, string, string[]][]} */
const PRESS = [['illusory-self', 'school-of-illusion', [USE]], ['arcane-deflection', WAR, [USE]], ['chronal-shift', TIME, [USE]], ['convergent-future', TIME, [USE]]];
/** Живут в окне «Книга заклинаний». */
const IN_BOOK = ['wizardly-quill', 'awakened-ritual', 'master-scrivener'];
/** Отдельные проверки ниже. */
const APART = ['transmuters-stone', 'mm-transmuters-stone', 'grim-harvest', 'manifest-mind-cast', 'mm-manifest-mind-cast', 'arcane-abeyance'];

testPart({ name: 'волшебник, окончание', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });
testPart({ name: 'волшебник, концентрация', mats: { MATS: {} }, scenes: { WAYS: /** @type {any} */ (scenes.HOLDS) }, uses: HELD });

test('волшебник: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...IN_BOOK, ...APART].sort(), Object.keys(scenes.WAYS).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Верхнее окно или лист. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`нет кнопки ${re}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1. @param {string} sub @param {any} [state] @param {any} [o] */
async function open(sub, state, o = {}) {
  const x = await openAt(browser, server, wizardHero(sub, { state }), 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  assert.notEqual(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.sheet'))?.dataset.live || ''), 'cond.on', `${say}: сыграла общая беда вместо своей сцены`);
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
const right = (/** @type {Page} */ page) => page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`волшебник: реакции из правой шторки играют на ${say}`, async () => {
  for (const [id, sub, keys] of PRESS) {
    const { ctx, page, errors } = await open(sub, undefined, o);
    await right(page);
    const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
    await tile.waitFor();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    await tile.click();
    for (const k of keys) await tap(page, k);
    await plays(page, id);
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('волшебник: умения книги писцов играют на листе после окна книги', async () => {
  for (const [name, id, keys] of /** @type {[string, string, string[]][]} */ ([['Волшебное перо', 'wizardly-quill', [USE]], ['Быстрый ритуал', 'awakened-ritual', [USE]], ['Написать свиток', 'master-scrivener', ['^Выбрать заклинание', 'Волшебная стрела']]])) {
    const { ctx, page, errors } = await open(PEN);
    await tap(page, '^Запасы');
    await tap(page, '^Книга заклинаний');
    await tap(page, name);
    for (const k of keys) await tap(page, k);
    await plays(page, id);
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('волшебник: «Заклинание из места разума» отмечают в окне заклинания, и книга играет с кубиками и без', async () => {
  const { ctx, page, errors } = await open(PEN);
  await play(page, [{ t: 'use', act: 'manifest-mind' }]);
  await plays(page, 'manifest-mind');
  await tap(page, '^\\s*III?Огненный шар|Огненный шар');
  await tap(page, '^Заклинание из места разума');
  await tap(page, '^Бросить урон');
  await tap(page, '^Готово');
  await right(page);
  await tap(page, 'Волшебная рука');
  await tap(page, USE);
  await tap(page, '^Заклинание из места разума');
  await tap(page, '^Наложить');
  await plays(page, 'manifest-mind-cast');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волшебник: «Песнь защиты» и «Единство со словом» отвечают на урон', async () => {
  // урон съеден не весь — струны на полосе хитов; съеден весь — те же струны, без раны
  for (const n of ['30', '12']) {
    const { ctx, page, errors } = await open(SONG);
    await play(page, [{ t: 'use', act: 'bladesong' }]);
    await plays(page, 'bladesong');
    await tap(page, '^Хиты');
    await page.locator('.drawer-layer input:visible').first().fill(n);
    await tap(page, '^Песнь защиты');
    await tap(page, '^Записать урон');
    await tap(page, '^IV круг');
    await plays(page, `song-of-defense, урон ${n}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(PEN);
  await play(page, [{ t: 'use', act: 'manifest-mind' }]);
  await plays(page, 'manifest-mind');
  await tap(page, '^Хиты');
  await page.locator('.drawer-layer input:visible').first().fill('40');
  await tap(page, '^Единство со словом');
  await tap(page, '^Записать урон');
  await tap(page, '^Бросить');
  await tap(page, '^Готово');
  await plays(page, 'one-with-the-word');
  assert.match(await page.locator('.hp-bar').first().innerText(), /70\s*\//);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('волшебник: «Мрачная жатва» и «Всплеск мощи» нажаты под итогом урона', async () => {
  for (const [sub, id] of [[NECRO, 'grim-harvest'], [WAR, 'power-surge']]) {
    const { ctx, page, errors } = await open(sub, id === 'power-surge' ? { res: { 'power-surge': -2 } } : LOW);
    await tap(page, 'Дребезги');
    await tap(page, '^Бросить урон');
    await page.waitForTimeout(2600);
    await page.evaluate(() => { const w = /** @type {any} */ (window); w.SEEN = 0; const m = CanvasRenderingContext2D.prototype, real = m.createRadialGradient; m.createRadialGradient = function (...a) { const g = real.apply(this, a), stop = g.addColorStop.bind(g); g.addColorStop = (/** @type {number} */ o, /** @type {string} */ c) => { if (c === '#5338c8') w.SEEN++; stop(o, c); }; return g; }; });
    await tap(page, '^Сделать');
    if (id === 'power-surge') { await page.waitForTimeout(900); assert.ok(await page.evaluate(() => /** @type {any} */ (window).SEEN > 0), 'power-surge: серпы у кубика не нарисованы'); await tap(page, '^Готово'); }
    else { await tap(page, '^Готово'); await plays(page, id); }
    assert.deepEqual(errors, [], id);
    await ctx.close();
  }
});

test('волшебник: каждое свойство камня играет своё, выбирают его в окне заклинания преобразования', async () => {
  const words = { dark: '^Тёмное зрение', speed: '^Скорость', con: '^Спасброски', acid: '^Сопротивление: кислота', cold: '^Сопротивление: холод', fire: '^Сопротивление: огонь', elec: '^Сопротивление: электричество', snd: '^Сопротивление: звук' };
  for (const [way, re] of Object.entries(words)) {
    const { ctx, page, errors } = await open(SHAPE);
    await right(page);
    const tile = page.locator('.mg-layer .ft-card[data-spell="haste"]:visible, .mg-layer .ft-card:has-text("Ускорение"):visible').first();
    await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    await tile.click();
    await tap(page, USE);
    // вопросы стоят в окошке поверх шторки, а под ним плитка с тем же именем
    for (const k of ['^Сменить свойство камня', '^III круг', re, '^На себя']) await page.locator('.app-notice button:visible').filter({ hasText: new RegExp(k) }).first().click();
    await plays(page, `камень: ${way}`);
    assert.equal(await page.evaluate(() => (/** @type {any} */ (window).APP_SHEET.ctx?.hero || /** @type {any} */ (window).APP_SHEET.hero)?.state?.act?.find((/** @type {any} */ x) => x.id === 'transmuters-stone')?.opts?.way), way);
    assert.deepEqual(errors, [], way);
    await ctx.close();
  }
});

test('волшебник: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
  assert.deepEqual(Object.keys(GIFTS).sort(), ['arcane-deflection-save', 'power-surge']);
  assert.deepEqual([LESS, Object.keys(META)], [['one-with-the-word'], ['manifest-mind-cast']]);
});

test('волшебник: «Сжатие магии» отмечают на заклинании, оно уходит в бусину, а потом его выпускают', async () => {
  const { ctx, page, errors } = await open(TIME);
  await right(page);
  await tap(page, 'Огненный шар');
  await tap(page, '^Сжатие магии');
  await tap(page, '^Убрать в бусину');
  assert.match(await page.locator('.drawer-layer .act-with').last().innerText(), /ещё не сработало.*бусине/s);
  await page.locator('.drawer .drawer-close').click();
  await plays(page, 'arcane-abeyance');
  await page.waitForTimeout(500);
  await right(page);
  await tap(page, '^Сжатие магии');
  await tap(page, '^Выпустить');
  await page.locator('.drawer-layer .go').filter({ hasText: /Использовать|Бросить/ }).last().waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});
