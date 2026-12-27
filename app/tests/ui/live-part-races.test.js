// Часть «Расы, первая» (порция 6.5): сцены engine/ui/live/parts/races.js и races-body.js, у полосы хитов races-hurt.js, материалы races-mats.js, броски races-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, past, play } from '../helpers/live.js';
import { onFight } from '../helpers/item-hero.js';
import { dragonborn, WHO } from '../helpers/race-heroes.js';
import * as scenes from '../../engine/ui/live/parts/races.js';
import * as mats from '../../engine/ui/live/parts/races-mats.js';
import { BOOK, DEEDS, FORMS, GIFTS, LESS } from '../../engine/ui/live/parts/races-rolls.js';

/** @param {string} act @param {any} [opts] */
const use = (act, opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
/** Дело без кубиков, плитка на «Бое»: дело, выбор в нём. @type {[string, any?][]} */
const NOW = [
  ['blessing-of-the-raven-queen'], ['fey-step'], ['healing-hands', { self: true }], ['radiant-soul'], ['radiant-consumption'], ['necrotic-shroud'], ['hidden-step'],
  ['felines-agility'], ['nimble-disengage'], ['nimble-hide'], ['grovel-cower-and-beg'], ['aggressive'], ['partially-amphibious'],
  ['blessing-of-the-raven-queen-2022'], ['fey-step-2022'], ['radiant-soul-2022'], ['radiant-consumption-2022'], ['necrotic-shroud-2022'], ['hidden-step-2022'],
];
/** Те же дела, но живут в правой шторке: на «Бой» их приложение не ставит. Дальше — что нажать после плитки. @type {[string, ...string[]][]} */
const DRAWER = [
  ['vigilant-guardian', '^Использовать'], ['tinker-toy', '^Использовать'], ['hungry-jaws-thp', '^Использовать'], ['cunning-artisan', '^Выбрать, что', '^Щит'],
  ['cunning-artisan-ammo', '^Выбрать, что', '^Дротик', '^Готово'], ['grappling-appendages-grab', '^Бросить', '^Готово'],
];

testPart({
  name: 'расы', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(NOW.map(([id]) => [id, scenes.WAYS[id]])) },
  uses: NOW.map(([id, opts]) => [id, ['tile.deed', () => onFight(WHO[id](), id), 'fight', [], [use(id, opts)]]]),
});

const HIT = ['^Длинный меч', '^Бросить', '^Попал'], HURT = ['>', '^Использовать', '^Открыть «Меня ранили»', '=30', '^Выносливость камня: урон', '^Записать урон', '^Бросить', '^Готово'];
/** Рисунки у кубиков: чей рисунок, чей герой, что нажать: «>имя» плитка в правой шторке, «=число» вписать урон, «^слово» кнопка сверху. @type {[string, () => any, string[]][]} */
const AT_DICE = [
  ...['red', 'silver', 'green', 'black', 'blue'].map((c) => /** @type {[string, () => any, string[]]} */ (['races-breath', () => dragonborn(c), ['>breath-weapon', '^Бросить', '^Готово']])),
  ['races-kintsugi', WHO['healing-hands-2022'], ['>healing-hands-2022', '^Выбрать, на кого', '^Другого', '^Готово']], ['races-spit', WHO['acid-spit'], ['>acid-spit', '^Бросить', '^Готово']],
  ['races-ambush', WHO['surprise-attack'], [...HIT, '^Внезапное нападение', '^Применить', '^Бросить', '^Готово']], ['races-ambush', WHO['surprise-attack-2022'], [...HIT, '^Внезапное нападение', '^Применить', '^Бросить', '^Готово']],
  ['fury-of-the-small', WHO['fury-of-the-small'], [...HIT, '^Разъярённая мелкота', '^Применить', '^Бросить', '^Готово']], ['fury-of-the-small-2022', WHO['fury-of-the-small-2022'], [...HIT, '^Разъярённая мелкота', '^Применить', '^Бросить', '^Готово']],
  ...['cats-claws', 'cats-claws-2022', 'talons', 'talons-2022'].map((id) => /** @type {[string, () => any, string[]]} */ ([/^cat/.test(id) ? 'races-cat' : 'races-talons', WHO[id], ['^Удар без оружия', '^Бросить', '^Попал', '^Готово']])),
  ['saving-face', WHO['saving-face'], ['^Длинный меч', '^Бросить', '^Мимо', '^Сохранить лицо.*прибавить 3', '^Применить']],
  ['stones-endurance', WHO['stones-endurance'], ['>stones-endurance', ...HURT.slice(1)]], ['stones-endurance-2022', WHO['stones-endurance-2022'], ['>stones-endurance-2022', ...HURT.slice(1)]],
];

test('расы: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...NOW.map((x) => x[0]), ...DRAWER.map((x) => x[0])].sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual([...new Set(Object.values(BOOK).map(([f]) => f))].sort(), Object.keys(FORMS).sort());
  assert.deepEqual(LESS, Object.keys(DEEDS));
  // «к заклинанию» рисует то же, что «к удару»
  for (const id of Object.keys(GIFTS).filter((x) => x.endsWith('-spell'))) assert.equal(GIFTS[id], GIFTS[id.replace('-spell', '')], id);
  assert.deepEqual([...new Set(AT_DICE.map((x) => x[0]))].sort(), [...Object.keys(FORMS), ...LESS, ...Object.keys(GIFTS).filter((x) => !x.endsWith('-spell'))].sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re @param {string} say */
async function tap(page, re, say) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`${say}: нет кнопки ${re}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Плитка в правой шторке. @param {Page} page @param {string} id */
async function side(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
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

for (const [say, o] of /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]])) test(`расы: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, ...keys] of DRAWER.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(WHO[id](), o);
      await side(page, id); for (const k of keys) await tap(page, k, id);
      await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
    }
  }));
});

test('расы: непоколебимая стойкость играет у полосы хитов и оставляет один хит', async () => {
  for (const [id, o] of /** @type {[string, any][]} */ ([['relentless-endurance', PHONE], ['relentless-endurance-orc', DESK]])) {
    const { ctx, page, errors } = await open(WHO[id](), o);
    assert.equal(await play(page, [{ t: 'hp.damage', n: 60, type: 'slash' }]), 'body.endurance', id);
    await plays(page, id); assert.equal(await page.locator('.vit-hp .tile-v b:visible').first().textContent(), '1', id);
    assert.deepEqual(errors, [], id); await ctx.close();
  }
});

for (let part = 0; part < 3; part++) test(`расы: у кубиков играет свой рисунок (${part + 1} из 3)`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [form, who, keys] of AT_DICE.filter((_, i) => i % 3 === part).filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(who(), part === 1 ? DESK : PHONE);
      await page.evaluate(async () => {
        const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/live/parts/${f}`, location.href).href), a = await at('rolls.js'), b = await at('races-rolls.js');
        const seen = /** @type {any} */ (window).SEEN = /** @type {string[]} */ ([]);
        for (const t of [a.PART_FORMS, a.PART_GIFTS, b.DEEDS]) for (const k of Object.keys(t)) { const f = t[k]; t[k] = (/** @type {any[]} */ ...x) => { seen.push(k); return f(...x); }; }
      });
      const drawn = () => page.waitForFunction(() => /** @type {any} */ (window).SEEN.length, null, { timeout: 7000 }).catch(() => {});
      for (const k of keys) { if (k[0] === '>') await side(page, k.slice(1)); else if (k[0] === '=') await page.locator('.drawer-layer input:visible').first().fill(k.slice(1)); else { if (k === '^Готово') await drawn(); await tap(page, k, form); } }
      await drawn(); const seen = await page.evaluate(() => /** @type {any} */ (window).SEEN);
      assert.ok(seen.includes(form), `${form}: сыграло ${seen.join(', ') || 'ничего'}`); assert.deepEqual(errors, [], form); await ctx.close();
    }
  }));
});
