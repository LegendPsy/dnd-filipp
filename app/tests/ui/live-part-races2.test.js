// Часть «Расы, вторая» (порция 6.6): сцены engine/ui/live/parts/races2.js и races2-body.js, материалы races2-mats.js, броски races2-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, past } from '../helpers/live.js';
import { onFight } from '../helpers/item-hero.js';
import { dragonkin, shifter, WHO } from '../helpers/race2-heroes.js';
import { kinOf } from '../../engine/ui/live/kin-way.js';
import * as scenes from '../../engine/ui/live/parts/races2.js';
import * as mats from '../../engine/ui/live/parts/races2-mats.js';
import { BOOK, FORMS, GIFTS } from '../../engine/ui/live/parts/races2-rolls.js';

/** @param {string} act @param {any} [opts] */
const use = (act, opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
const BITE = [{ t: 'attack', with: 'vampiric-bite' }, { t: 'attack', with: 'vampiric-bite', mode: 'dmg' }];
/** Дело, плитка на «Бое»: дело, что было до него. @type {[string, any[]?][]} */
const NOW = [
  ['daunting-roar'], ['shell-defense'], ['shapechanger'], ['shapechanger-2022'], ['rabbit-hop'], ['taunt'],
  ...['beasthide', 'longtooth', 'swiftstride', 'wildhunt'].flatMap((x) => /** @type {[string][]} */ ([[`${x}-shifting`], [`${x}-shifting-2022`]])),
  ['eerie-token'], ['eerie-token-word', [use('eerie-token')]], ['eerie-token-trance', [use('eerie-token')]],
  ['chromatic-warding'], ['gem-flight'], ['metallic-breath-weapon'], ['repulsion-breath'],
];
/** Живут в правой шторке: на «Бой» их приложение не ставит. Дело, что было до него, что нажать после плитки. @type {[string, any[], ...string[]][]} */
const DRAWER = [
  ['hammering-horns', [], '^Использовать'], ['swiftstride-step', [use('swiftstride-shifting')], '^Использовать'], ['swiftstride-step-2022', [use('swiftstride-shifting-2022')], '^Использовать'],
  ['vampiric-bite-drain', BITE, '^Использовать'], ['vampiric-bite-power', BITE, '^Использовать'],
];

testPart({
  name: 'расы-2', mats, jobs: 7, scenes: { WAYS: Object.fromEntries(NOW.map(([id]) => [id, scenes.WAYS[id]])) },
  uses: NOW.map(([id, set]) => [id, ['tile.deed', () => onFight(past(WHO[id](), set || [], id), id), 'fight', [], [use(id)]]]),
});

const FIST = ['^Удар без оружия', '^Бросить', '^Попал', '^Готово'], HORN = ['^Бросить', '^Попал', '^Бросить урон', '^Готово'];
const breath = (/** @type {string} */ form, /** @type {'chromatic' | 'gem' | 'metallic'} */ kind, /** @type {string[]} */ kins) => kins.map((c) => /** @type {[string, () => any, string[]]} */ ([form, () => dragonkin(kind, c), [`>breath-weapon-${kind}`, '^Бросить', '^Готово']]));
/** Рисунки у кубиков: чей рисунок, чей герой, что нажать: «>имя» плитка в правой шторке, «<слово» строка в левой, «^слово» кнопка сверху. @type {[string, () => any, string[]][]} */
const AT_DICE = [
  ['races2-horns', WHO.horns, ['^Удар без оружия', ...HORN]], ['races2-goring', WHO['goring-rush'], ['>goring-rush', ...HORN]],
  ['races2-charge', WHO.charge, ['>charge', '^Бросить', '^Попал', '^Готово']], ['races2-charge', WHO['charge-2022'], ['>charge-2022', '^Бросить', '^Попал', '^Готово']],
  ['races2-hooves', WHO.hooves, FIST], ['races2-leonin', WHO['leonin-claws'], FIST], ['races2-ram', WHO.ram, FIST], ['races2-tortle', WHO['tortle-claws'], FIST],
  ...breath('races2-line', 'chromatic', ['black', 'blue', 'green', 'red', 'white']), ...breath('races2-gem', 'gem', ['amethyst', 'crystal', 'emerald', 'sapphire', 'topaz']), ...breath('races2-metal', 'metallic', ['gold', 'bronze', 'copper', 'silver']),
  ['lucky-footwork', WHO['lucky-footwork'], ['<save:dex', '^Бросить', '^Сильные ноги', '^Применить']], ['fearless', WHO.fearless, ['<save:wis', '^Бросить', '^Бесстрашие', '^Применить']],
  ['knowledge-from-a-past-life', WHO['knowledge-from-a-past-life'], ['<athletics', '^Бросить', '^Знания из прошлой', '^Применить']],
  ['vampiric-bite-add', () => past(WHO['vampiric-bite-add'](), [use('vampiric-bite-power')], 'прилив'), ['^Длинный меч', '^Бросить', '^Мимо', 'прибавить 6', '^Применить']],
];

test('расы-2: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...NOW, ...DRAWER].map((x) => x[0]).sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual([...new Set(Object.values(BOOK).map(([f]) => f))].sort(), Object.keys(FORMS).sort());
  assert.deepEqual([...new Set(AT_DICE.map((x) => x[0]))].sort(), [...Object.keys(FORMS), ...Object.keys(GIFTS)].sort());
});

test('расы-2: чешуя и крылья берут цвет предка, у каждого предка свой материал, у красного и аметиста основной', () => {
  for (const [kind, act, all] of /** @type {['chromatic' | 'gem', string, string[]][]} */ ([['chromatic', 'chromatic-warding', ['black', 'blue', 'green', 'white', 'red']], ['gem', 'gem-flight', ['crystal', 'emerald', 'sapphire', 'topaz', 'amethyst']]])) {
    for (const c of all) { assert.equal(kinOf(dragonkin(kind, c), act), c); assert.ok(mats.MATS[c === all.at(-1) ? act : `${act}.${c}`], `${act}.${c}`); }
  }
  assert.equal(kinOf(shifter('longtooth'), 'longtooth-shifting'), undefined);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. Пока бросок на столе, жать можно только его карточку: такая же плитка стоит и в шторке компьютера, под столом. @param {Page} page @param {string} re @param {string} say */
async function tap(page, re, say) {
  const has = { hasText: new RegExp(re) }, thrown = await page.locator('.r2-layer.r3.is-open').count(), top = page.locator(`:is(${thrown ? '.r3-card' : '.r3-card, .drawer-layer'}) :is(button, .ft-card):visible`).filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await (thrown ? top : any).first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`${say}: нет кнопки ${re}`));
  // карточка броска перерисовывается: пропала на миг, значит ждать её, а не жать такую же плитку в шторке под столом
  await (thrown || await top.count() ? top : any).last().click();
}
/** Плитка в правой шторке. @param {Page} page @param {string} id */
async function side(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
}
/** Строка в левой шторке: навык или спасбросок. @param {Page} page @param {string} key */
async function left(page, key) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.side; if (!m.isOpen) m.open(); });
  await page.waitForTimeout(500);
  await page.locator(key.startsWith('save:') ? `.side-layer [data-k*="save"][data-k*="${key.slice(5)}"]:visible` : `.side-layer .side-r[data-skill="${key}"]:visible`).first().click();
}
/** Лист, где к20 не ложится на 20 и 1. @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`расы-2: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, set, ...keys] of DRAWER.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(past(WHO[id](), set, id), o);
      await side(page, id); for (const k of keys) await tap(page, k, id);
      await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
    }
  }));
});

for (let part = 0; part < 3; part++) test(`расы-2: у кубиков играет свой рисунок (${part + 1} из 3)`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [form, who, keys] of AT_DICE.filter((_, i) => i % 3 === part).filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(who(), part === 1 ? DESK : PHONE);
      await page.evaluate(async () => {
        const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/live/parts/${f}`, location.href).href), a = await at('rolls.js'), b = await at('races-rolls.js');
        const seen = /** @type {any} */ (window).SEEN = /** @type {string[]} */ ([]);
        for (const t of [a.PART_FORMS, a.PART_GIFTS, b.DEEDS]) for (const k of Object.keys(t)) { const f = t[k]; t[k] = (/** @type {any[]} */ ...x) => { seen.push(k); return f(...x); }; }
      });
      const drawn = () => page.waitForFunction(() => /** @type {any} */ (window).SEEN.length, null, { timeout: 7000 }).catch(() => {});
      for (const k of keys) { if (k[0] === '>') await side(page, k.slice(1)); else if (k[0] === '<') { await left(page, k.slice(1)); } else { if (k === '^Готово') await drawn(); await tap(page, k, form); } }
      await drawn(); const seen = await page.evaluate(() => /** @type {any} */ (window).SEEN);
      assert.ok(seen.includes(form), `${form}: сыграло ${seen.join(', ') || 'ничего'}`); assert.deepEqual(errors, [], form); await ctx.close();
    }
  }));
});
