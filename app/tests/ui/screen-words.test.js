// Слова на экранах: одно дело сказано один раз и одним словом (находки команды вида ВП-9…32, 2027-01-02).
//  — знак правила стоит только там, где речь о правиле («полагаться на себя» это не дальность);
//  — кавычка не остаётся одна в конце строки; цена словами; вариант набора при создании описан;
//  — окно раунда само заканчивает бой; «Состояния» не повторяют указание; остаток у «Везунчика» сказан один раз.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { featHero, one } from '../helpers/feat-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = /** @type {import('../helpers/phones.js').Phone} */ (PHONES.find((p) => p.file === 'iphone-se'));

/** @param {import('playwright').Page} page */
const d2 = (page) => page.locator('.drawer.is-in').last();

/** @param {string} q @param {any} [hero] */
async function open(q, hero) {
  const ctx = await browser.newContext(SE.options);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + q);
  assert.equal(await waitReady(page), '1');
  return { ctx, page, errors };
}

test('слова-ссылки: знак только у правила, кавычка держится за название', async () => {
  const { ctx, page } = await open('tab=fight');
  const got = await page.evaluate(async () => {
    const at = (/** @type {string} */ p) => import(new URL('../../' + p, document.baseURI).href);
    const { markText } = await at('engine/ui/marks.js');
    const marks = (/** @type {string} */ t) => { const b = document.createElement('div'); b.append(markText(t)); return [...b.querySelectorAll('.mk')].map((e) => e.textContent); };
    const box = document.createElement('div');
    box.append(markText('Улучшено умением «Огненный шар».'));
    const q = /** @type {HTMLElement} */ (box.querySelector('.mk-name'));
    return {
      talk: marks('Многие учатся полагаться на себя. Вы принимаете урон на себя. У ловких быстрая реакция.'),
      rule: ['вы накладываете на себя «Полёт»', 'Дальность не «на себя».', 'На себя', 'только на себя'].map(marks),
      turn: marks('Осталось: действие, бонусное действие, реакция.'), last: marks('Осталось: действие.'), plain: marks('Это действие запомнят надолго.'),
      coins: ['5 серебряных', '1 медная', '50 золотых', '2 серебряных кольца'].map(marks),
      quote: [q?.tagName, q?.getAttribute('role'), q?.previousSibling?.textContent?.slice(-1), q?.nextSibling?.textContent?.[0]],
    };
  });
  assert.deepEqual(got.talk, []);
  assert.deepEqual(got.rule.map((x) => x.filter((w) => /себя/i.test(w || '')).length), [1, 1, 1, 1]);
  assert.deepEqual(got.turn, ['действие', 'бонусное действие', 'реакция']);
  assert.deepEqual(got.last, ['действие']);
  assert.deepEqual(got.plain, []);
  assert.deepEqual(got.coins, [['5 серебряных'], ['1 медная'], ['50 золотых'], []]);
  assert.deepEqual(got.quote, ['SPAN', 'button', '«', '»']);
  await ctx.close();
});

test('создание героя: у варианта набора сказано, чем он полезен; урон на плитке не теряет вид', async () => {
  const { ctx, page } = await open('tab=fight');
  const got = await page.evaluate(async () => {
    const at = (/** @type {string} */ p) => import(new URL('../../' + p, document.baseURI).href);
    const [{ aboutOf }, { gearQuestions }, { standRules }, { hintAlts }] = await Promise.all([at('engine/ui/create/about.js'), at('engine/create/equip.js'), at('stand/sheet/rules.js'), at('engine/ui/place.js')]);
    const R = standRules();
    /** @type {string[]} */
    const mute = [];
    for (const c of R.classes.values()) for (const q of gearQuestions('cls', c.equip, {}, R)) {
      if (q.kind === 'or') for (const o of q.options) { const a = aboutOf(R, {}, { ...q, kind: 'gear-or' }, o); if (!a.s) mute.push(`${c.n}: ${o.n}`); }
    }
    const staff = gearQuestions('cls', R.classes.get('wizard').equip, {}, R)[0];
    return { mute, staff: staff.options.map((/** @type {any} */ o) => aboutOf(R, {}, { ...staff, kind: 'gear-or' }, o).s), bite: hintAlts('+6 · 1к6 + 3 колющий + 1к6 огонь').slice(0, 2) };
  });
  assert.deepEqual(got.mute, [], 'варианты без единого слова');
  assert.match(got.staff[0], /^1к6 дробящий, двумя руками 1к8/i);
  assert.match(got.staff[1], /1к4 колющий/i);
  assert.deepEqual(got.bite, ['1к6 + 3 колющий + 1к6 огонь', '2к6 + 3 колющий, огонь']);
  await ctx.close();
});

test('раунд: бой заканчивает кнопка в самом окне', async () => {
  // «Дикий инстинкт» варвара напоминает о себе в начале боя: окно раунда открывается само
  const { ctx, page, errors } = await open('tab=fight&hero=berserk');
  await page.locator('button', { hasText: 'Начать бой' }).first().click();
  const drawer = page.locator('.drawer.is-in');
  await drawer.waitFor();
  assert.doesNotMatch(await drawer.innerText(), /нажмите «Бой»/);
  await drawer.locator('.go', { hasText: 'Закончить бой' }).click();
  await page.waitForFunction(() => !/** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.turn);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Состояния» говорят, что делать, один раз; у «Везунчика» остаток один раз', async () => {
  const a = await open('tab=char&hero=druid');
  await a.page.locator('button', { hasText: /^Состоян/ }).first().click();
  const d = a.page.locator('.drawer.is-in');
  await d.waitFor();
  assert.equal((await d.innerText()).match(/отмет(?:ьте|ить)/gi)?.length, 1);
  await a.ctx.close();

  const b = await open('tab=fight', featHero(one('lucky')));
  await b.page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.magic.open());
  await b.page.locator('.mg-layer.is-open [data-act^="lucky"]').first().click();
  await d2(b.page).waitFor();
  const text = await d2(b.page).innerText();
  assert.equal(text.match(/осталось/gi)?.length, 1, text);
  assert.match(text, /3 из 3/);
  await b.ctx.close();
});

test('то же объяснение второй раз не кладётся; удар без имени не виден; два броска по таблице не складываются (ЛМ-3, ОЩ-192, ПВ-12)', async () => {
  const { ctx, page } = await open('tab=fight');
  const got = await page.evaluate(async () => {
    const at = (/** @type {string} */ p) => import(new URL('../../' + p, document.baseURI).href);
    const [{ read }, { multiCap }, { actRollWords }, { standRules }] = await Promise.all([at('engine/ui/tray-boost.js'), at('engine/ui/form.js'), at('engine/ui/tabs/fight.js'), at('stand/sheet/rules.js')]);
    const R = standRules();
    const zone = document.createElement('div');
    document.body.append(zone);
    const say = (/** @type {string} */ title) => read(zone, { title, text: 'Бросок и прибавки.' }, R);
    const html = () => zone.textContent;
    say('Откуда 6'); const once = html(); say('Откуда 6'); const twice = html(); say('Откуда 7'); const other = html();
    zone.remove();
    const log = [{ id: 'a', kind: 'die', total: 4 }, { id: 'b', kind: 'die', total: 5 }];
    const words = (/** @type {any} */ use) => actRollWords({ hero: { log }, rules: R }, { out: { use: { act: 'x', rolls: ['a', 'b'], ...use } } });
    return {
      once, twice, other,
      cap: multiCap([[{ a: 'bite', n: 1 }, { a: 'sting', n: 2 }]], (/** @type {string} */ id) => (id === 'bite' ? 'Укус' : undefined))?.textContent || '',
      both: multiCap([[{ a: 'bite', n: 2 }]], () => 'Укус')?.textContent,
      pick: words({ rows: ['a', 'b'] }), sum: words({}),
    };
  });
  assert.equal(got.twice, got.once);
  assert.notEqual(got.other, got.once);
  assert.equal(got.cap, '');
  assert.match(got.both || '', /2\s×\sУкус/);
  assert.match(got.pick, /Выпало 4 и 5\./);
  assert.match(got.sum, /Выпало 9\./);
  await ctx.close();
});
