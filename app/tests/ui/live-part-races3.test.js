// Часть «Расы, третья» (порция 6.7): сцены engine/ui/live/parts/races3.js и races3-body.js, материалы races3-mats.js, броски races3-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, past } from '../helpers/live.js';
import { onFight } from '../helpers/item-hero.js';
import { WHO } from '../helpers/race3-heroes.js';
import { kinOf } from '../../engine/ui/live/kin-way.js';
import * as scenes from '../../engine/ui/live/parts/races3.js';
import * as mats from '../../engine/ui/live/parts/races3-mats.js';
import { BOOK, FORMS, GIFTS, GROW, LESS } from '../../engine/ui/live/parts/races3-rolls.js';

/** @param {string} act @param {any} [opts] */
const use = (act, opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const YEAR = ['autumn', 'winter', 'spring', 'summer'], SKILL = { way: 'arcana' }, TOOL = { way: 'quarterstaff' };
/** Дело, плитка на «Бое»: дело, что в нём выбрано, что было до него. @type {[string, any?, any[]?][]} */
const NOW = [
  ['forceful-presence'], ['starlight-step'], ['astral-trance-skill', SKILL], ['astral-trance-tool', TOOL], ['dexterous-feet'], ['shape-self'], ['shape-self-pseudopod'], ['chameleon-carapace'], ['svirfneblin-camouflage'],
  ...YEAR.map((way) => /** @type {[string, any]} */ (['eladrin-season-2022', { way }])), ['fey-step-2022'], ...YEAR.map((way) => /** @type {[string, any, any[]]} */ (['fey-step-2022', undefined, [use('eladrin-season-2022', { way })]])),
  ['eladrin-22-trance', TOOL], ['sea-elf-22-trance', TOOL], ['shadar-kai-22-trance', TOOL], ['astral-knowledge-skill', SKILL], ['astral-knowledge-tool', TOOL],
  ['fey-gift'], ['fey-gift-passage'], ['fey-gift-spite'], ['kenku-recall'], ['draconic-cry'], ['adrenaline-rush'],
];
/** Живёт в правой шторке: на «Бой» его приложение не ставит. */
const DRAWER = 'glide';

testPart({
  name: 'расы-3', mats, jobs: 7, scenes: { WAYS: Object.fromEntries(NOW.map(([id]) => [id, scenes.WAYS[id]])) },
  // дело отдыха (транс, «Астральное знание») на «Бой» не ставится: его применяют в окне «Отдых», сцена идёт от строки «Действует»
  uses: NOW.map(([id, opts, set]) => [id, ['tile.deed', () => { const h = past(WHO[id](), set || [], id); return /-trance|astral-knowledge/.test(id) ? h : onFight(h, id); }, 'fight', [], [use(id, opts)]]]),
});

/** Рисунки у кубиков: чей рисунок, чей герой, что нажать: «>имя» плитка в правой шторке, «<слово» строка в левой, «^слово» кнопка сверху, «=число» поле. @type {[string, () => any, string[]][]} */
const AT_DICE = [
  ['races3-weld', WHO['healing-machine'], ['>healing-machine', '^Бросить', '^Готово']], ['races3-honey', WHO['fey-gift-hospitality'], ['>fey-gift-hospitality', '^Бросить', '^Готово']],
  ['astral-spark', WHO['astral-spark'], ['^Длинный меч', '^Бросить', '^Попал', '^Астральная искра', '^Применить', '^Бросить', '^Готово']],
  ['fortune-from-the-many', WHO['fortune-from-the-many'], ['^Длинный меч', '^Бросить', '^Мимо', 'прибавить 3', '^Применить']],
  ['built-for-success', WHO['built-for-success'], ['<athletics', '^Бросить', '^Создан для успеха', '^Применить']],
  ['hadozee-dodge', WHO['hadozee-dodge'], ['>hadozee-dodge', '^Использовать', '^Открыть «Меня ранили»', '=30', '^Уворот хадози: урон', '^Записать урон', '^Бросить', '^Готово']],
];

test('расы-3: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...new Set([...NOW.map((x) => x[0]), DRAWER])].sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual([...new Set(Object.values(BOOK).map(([f]) => f))].sort(), Object.keys(FORMS).sort());
  assert.deepEqual(AT_DICE.map((x) => x[0]).sort(), [...Object.keys(FORMS), ...Object.keys(GIFTS), ...Object.keys(GROW), ...LESS].sort());
});

test('расы-3: фейский шаг и живая плитка знают, какое время года выбрано', () => {
  assert.equal(kinOf(WHO['fey-step-2022'](), 'fey-step-2022'), undefined);
  for (const way of YEAR) {
    assert.equal(kinOf(past(WHO['fey-step-2022'](), [use('eladrin-season-2022', { way })], way), 'fey-step-2022'), way);
    assert.ok(mats.MATS[way === 'autumn' ? 'eladrin-season-2022' : `eladrin-season-2022.${way}`], way);
  }
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
/** Кнопка верхнего окна. Пока бросок на столе, жать можно только его карточку: такая же плитка стоит и в шторке компьютера, под столом. @param {Page} page @param {string} re @param {string} say */
async function tap(page, re, say) {
  const has = { hasText: new RegExp(re) }, thrown = await page.locator('.r2-layer.r3.is-open').count(), top = page.locator(`:is(${thrown ? '.r3-card' : '.r3-card, .drawer-layer'}) :is(button, .ft-card):visible`).filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await (thrown ? top : any).first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`${say}: нет кнопки ${re}`));
  await (thrown || (await top.count()) ? top : any).last().click();
}
/** Плитка в правой шторке. @param {Page} page @param {string} id */
async function side(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
}
/** Навык в левой шторке. @param {Page} page @param {string} key */
async function left(page, key) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.side; if (!m.isOpen) m.open(); });
  await page.waitForTimeout(500); await page.locator(`.side-layer .side-r[data-skill="${key}"]:visible`).first().click();
}
/** Лист, где к20 не ложится на 20 и 1. @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}

for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`расы-3: планирование из правой шторки играет на ${say}`, async () => {
  const { ctx, page, errors } = await open(WHO[DRAWER](), o);
  await side(page, DRAWER); await tap(page, '^Использовать', DRAWER);
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail('нажали, а эффект молчит'));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
  assert.deepEqual(errors, []); await ctx.close();
});

for (let part = 0; part < 2; part++) test(`расы-3: у кубиков играет свой рисунок (${part + 1} из 2)`, async () => {
  await Promise.all(AT_DICE.filter((_, i) => i % 2 === part).map(async ([form, who, keys]) => {
    const { ctx, page, errors } = await open(who(), part === 1 ? DESK : PHONE);
    await page.evaluate(async () => {
      const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/live/parts/${f}`, location.href).href), a = await at('rolls.js'), b = await at('races3-rolls.js');
      const seen = /** @type {any} */ (window).SEEN = /** @type {string[]} */ ([]);
      for (const t of [a.PART_FORMS, a.PART_GIFTS, a.PART_GROW, b.DEEDS]) for (const k of Object.keys(t)) { const f = t[k]; t[k] = (/** @type {any[]} */ ...x) => { seen.push(k); return f(...x); }; }
    });
    const drawn = () => page.waitForFunction(() => /** @type {any} */ (window).SEEN.length, null, { timeout: 7000 }).catch(() => {});
    for (const k of keys) {
      if (k[0] === '>') await side(page, k.slice(1)); else if (k[0] === '<') await left(page, k.slice(1)); else if (k[0] === '=') await page.locator('.drawer-layer input:visible').first().fill(k.slice(1));
      else { if (k === '^Готово') await drawn(); await tap(page, k, form); if (k === '^Бросить') await page.locator('.r2-layer.r3.is-open').waitFor(); }
    }
    await drawn(); const seen = await page.evaluate(() => /** @type {any} */ (window).SEEN);
    assert.ok(seen.includes(form), `${form}: сыграло ${seen.join(', ') || 'ничего'}`); assert.deepEqual(errors, [], form); await ctx.close();
  }));
});
