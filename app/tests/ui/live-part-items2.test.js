// Часть «Особенные вещи и первые черты» (порция 6.3): сцены engine/ui/live/parts/items2.js, материалы items2-mats.js, броски items2-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { onFight } from '../helpers/item-hero.js';
import { holding, thingHero } from '../helpers/item2-heroes.js';
import { apply } from '../../engine/core/apply.js';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import * as scenes from '../../engine/ui/live/parts/items2.js';
import * as mats from '../../engine/ui/live/parts/items2-mats.js';
import { BOOK, FORMS, GIFTS } from '../../engine/ui/live/parts/items2-rolls.js';

const inHand = (/** @type {string} */ id) => () => holding(id, { eq: 'main' }), worn = (/** @type {string} */ id) => () => holding(id), ring = () => holding('ring-of-invisibility', { eq: 'ring1' });
/** Волшебный клинок: сам по себе он только чары, нужна основа. @param {string} id */
const blade = (id) => () => holding(id, { eq: 'main', base: 'longsword' });
const feat = (/** @type {string} */ id, o = {}) => () => thingHero({ feat: id, ...o });
const RAPIER = { items: [{ uid: 'w1', id: 'rapier', eq: 'main', rdy: true }] };

/** Дело без кубиков, плитка на «Бое»: дело → герой, что было до. @type {[string, () => any, any[]?][]} */
const NOW = [
  ...[1, 2, 3, 4, 5, 6].map((n) => /** @type {[string, () => any]} */ ([`cube-of-force-k${n}`, inHand('cube-of-force')])),
  ...['3-ft-5-ft', '4-ft-6-ft', '5-ft-7-ft', '6-ft-9-ft'].map((s) => /** @type {[string, () => any]} */ ([`carpet-of-flying-${s}-l1`, worn(`carpet-of-flying-${s}`)])),
  ['decanter-of-endless-water-b1', inHand('decanter-of-endless-water')], ['portable-hole-b1', inHand('portable-hole')],
  ['ring-of-invisibility-b1', ring], ['ring-of-invisibility-b2', ring, [{ t: 'use', act: 'ring-of-invisibility-b1' }]], ['sphere-of-annihilation-b1', inHand('sphere-of-annihilation')],
  ['staff-of-the-python-k1', inHand('staff-of-the-python')], ['staff-of-the-python-k2', inHand('staff-of-the-python')],
  ['flame-tongue-m1', blade('flame-tongue')], ['flame-tongue-shortsword-of-greed-m1', blade('flame-tongue-shortsword-of-greed')], ['flame-tongue-shortsword-of-greed-v1', blade('flame-tongue-shortsword-of-greed')],
  ['sun-blade-k1', blade('sun-blade')], ['sun-blade-k2', blade('sun-blade')], ['sunsword-v1', blade('sunsword')], ['sunsword-v2', blade('sunsword')], ['dancing-sword-l1', blade('dancing-sword')],
  ['grappler-hold', feat('grappler')], ['healer-raise', feat('healer')], ['lucky-pre', feat('lucky')], ['dragon-fear-roar', feat('dragon-fear', { race: 'dragonborn' })],
];
/** Сначала бросок, сцена после него: дело, герой, что нажать до «Готово», выбор (тогда бросок начинает команда). @type {[string, () => any, string[], any?][]} */
const ROLLED = [
  ['cube-of-force-k7', inHand('cube-of-force'), ['^Бросить']], ['bag-of-beans-k1', inHand('bag-of-beans'), ['^Бросить']], ['deck-of-many-things-k1', inHand('deck-of-many-things'), ['^Бросить']],
  ...['silver', 'brass', 'bronze', 'iron'].map((m) => /** @type {[string, () => any, string[]]} */ ([`horn-of-valhalla-${m}-m1`, inHand(`horn-of-valhalla-${m}`), ['^Бросить']])),
  ['charger-shove', feat('charger'), ['^Бросить'], { how: 'push' }], ['shield-master-shove', feat('shield-master'), ['^Бросить'], { how: 'push' }], ['grappler-pin', feat('grappler'), ['^Бросить']],
];
/** Живут в правой шторке: дело, герой, что нажать. Только настоящие нажатия: на компьютере играет лишь нажатая плитка. @type {[string, () => any, string[]][]} */
const DRAWER = [
  ['defensive-duelist-parry', feat('defensive-duelist', RAPIER), []], ['inspiring-leader-speech', feat('inspiring-leader'), ['^Выбрать, на кого', '^Вы среди целей']], ['shield-master-evade', feat('shield-master'), []],
  ['bountiful-luck', feat('bountiful-luck', { race: 'halfling' }), []], ['fade-away', feat('fade-away', { race: 'gnome' }), []], ['flames-of-phlegethos', feat('flames-of-phlegethos', { race: 'tiefling' }), []],
  ['tavern-brawler-grab', feat('tavern-brawler'), ['^Бросить', '^Готово']], ['deck-of-many-things-k2', inHand('deck-of-many-things'), ['^Выбрать вариант', '^Звезда: Сила']],
];
/** Голову отсекают только после двадцатки: проверка ниже. */
const APART = ['vorpal-sword-k1'];

testPart({
  name: 'особенные вещи и первые черты', mats, jobs: 6, scenes: { WAYS: Object.fromEntries(NOW.map(([id]) => [id, scenes.WAYS[id]])) },
  uses: NOW.map(([id, who, set = []]) => [id, ['tile.deed', () => onFight(who(), id), 'fight', set, [{ t: 'use', act: id }]]]),
});

test('особенные вещи и первые черты: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...NOW, ...ROLLED, ...DRAWER].map((x) => x[0]).concat(APART).sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual(Object.values(BOOK).map(([f]) => f).sort(), Object.keys(FORMS).sort());
  assert.deepEqual(Object.keys(GIFTS), ['charger-rush']);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re @param {string} [say] */
async function tap(page, re, say = '') {
  // «×»: слова для мастера держат окно открытым, закрывает его игрок
  if (re === '×') { await page.locator('.drawer-layer.is-open .drawer-close').last().click(); return; }
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`${say} нет кнопки ${re}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубики ложатся как велено: к20 не на 20 и не на 1, если не попросили. @param {any} hero @param {any} [o] @param {number} [from] */
async function open(hero, o, from = 10) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate((n) => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = n === 19 ? 19 : n + (k++ % 7); return a; }; }, from);
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
const SCREENS = /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]]);

for (const [say, o] of SCREENS) test(`особенные вещи и первые черты: после броска сцена играет на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, who, keys, opts] of ROLLED.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(onFight(who(), id), o);
      if (opts) await play(page, [{ t: 'use', act: id, opts }]).catch(() => '');
      else await page.locator(`.sheet-pane .ft-card[data-act="${id}"]:visible`).first().click();
      for (const k of [...keys, '^Готово']) await tap(page, k, id);
      await plays(page, id);
      assert.deepEqual(errors, [], id);
      await ctx.close();
    }
  }));
});

for (const [say, o] of SCREENS) test(`первые черты: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [id, who, keys] of DRAWER.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(who(), o);
      await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
      const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
      await tile.waitFor();
      await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(400);
      await tile.click();
      for (const k of keys.length ? keys : ['^Использовать']) await tap(page, k, id);
      await plays(page, id);
      assert.deepEqual(errors, [], id);
      await ctx.close();
    }
  }));
});

test('особенные вещи: головоруб отсекает голову после двадцатки', async () => {
  const { ctx, page, errors } = await open(blade('vorpal-sword')(), PHONE, 19);
  for (const k of ['^Меч головоруб', '^Бросить', '^Бросить урон крита', '^Отсечь голову', '^Применить']) await tap(page, k);
  await page.waitForTimeout(600);
  await tap(page, '^(Бросить|Готово)');
  await tap(page, '^Готово').catch(() => {});
  await plays(page, 'vorpal-sword-k1');
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Рисунки у кубиков: герой, что было до, что нажать, чей рисунок должен сыграть. @type {[string, () => any, any[], string[]][]} */
const AT_DICE = [
  ['items2-beans', () => onFight(inHand('bag-of-beans')(), 'bag-of-beans-m1'), [], ['bag-of-beans-m1', '^Бросить', '^Готово']],
  ['items2-geyser', () => onFight(inHand('decanter-of-endless-water')(), 'decanter-of-endless-water-b2'), [], ['decanter-of-endless-water-b2', '^Бросить', '^Готово']],
  ['items2-dawn', blade('sun-blade'), [], ['1к8', '^Бросить', '^Попал', '^Урон по нежити', '^Применить', '^Бросить', '^Готово']],
  ['items2-daylight', blade('sunsword'), [], ['1к8', '^Бросить', '^Попал', '^Урон по нежити', '^Применить', '^Бросить', '^Готово']],
  ['items2-stitch', () => onFight(feat('healer')(), 'healer-tend'), [], ['healer-tend', '^Выбрать, на кого', '^Другого', '^Дальше', '^Готово']],
  ['items2-butt', feat('polearm-master', { items: [{ uid: 'w1', id: 'halberd', eq: 'main', rdy: true }] }), [], ['^Мастер древкового', '^Бросить', '^Попал', '^Готово']],
  // удар без оружия бьёт тем, что дало кость: когтями, а не кулаком
  ['items2-rake', feat('dragon-hide', { race: 'dragonborn', picks: ['str'] }), [], ['^Удар без оружия', '^Бросить', '^Попал', '^Готово']],
  // пять урона с разбега приходят числом, без кубика: рисунок бьёт в кубик удара
  ['charger-rush', feat('charger'), [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'use', act: 'dash' }], ['^Налётчик: удар с разбега', '^Выбрать, чем бить', '^Длинный меч', '^Бросить', '^Попал', '^Готово']],
];
const rules = makeRules(rules2014());
test('особенные вещи и первые черты: у кубиков играет свой рисунок, и только он', async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [form, who, set, keys] of AT_DICE.filter((_, i) => i % 2 === j)) {
      let h = who();
      for (const c of set) { const r = apply(h, c, rules, {}); assert.ok(!r.no, `${form}: ${JSON.stringify(r.no)}`); h = r.hero; }
      const { ctx, page, errors } = await open(h);
      await page.evaluate(async () => {
        const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/${f}`, location.href).href), rolls = await at('live/parts/rolls.js'), { FORMS: all } = await at('roll-fx/forms.js');
        const seen = /** @type {any} */ (window).SEEN = /** @type {string[]} */ ([]);
        for (const t of [all, rolls.PART_FORMS, rolls.PART_GIFTS]) for (const k of Object.keys(t)) { const f = t[k]; if (typeof f === 'function') t[k] = (/** @type {any[]} */ ...a) => { seen.push(k); return f(...a); }; }
      });
      for (const k of keys) { if (/^[a-z]/.test(k)) await page.locator(`.sheet-pane .ft-card[data-act="${k}"]:visible`).first().click(); else await tap(page, k, form); }
      const seen = await page.evaluate(() => /** @type {any} */ (window).SEEN);
      assert.ok(seen.includes(form), `${form}: сыграло ${seen.join(', ') || 'ничего'}`);
      assert.deepEqual(errors, [], form);
      await ctx.close();
    }
  }));
});
