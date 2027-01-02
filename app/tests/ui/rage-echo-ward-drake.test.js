// Ярость, эхо рыцаря, магическая защита, дрейк (показ одобрен Алексеем 2026-12-24):
//  — конец хода в Ярости спрашивает «Ярость держится?», только если приложение само ничего не видело; ответов три, урон
//    здесь не записывают; кнопка одна;
//  — эхо живёт на «Призванных»: удары героя с его места, на «Бое» остаётся только призыв; без эха умения ведут к призыву;
//  — второе сердце показывает защиту, урон сначала берёт она, остаток встаёт в хиты; числа рядов те же, что запишет ядро;
//  — у дрейка свои шторки «Вы | Дрейк», имя даёт игрок, без дрейка вкладка сразу предлагает призыв.
// Всё на самом узком телефоне: страница и окна не шире экрана.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { rageHero, echoHero, wardHero, drakeHero, beastHero } from '../helpers/feature-heroes.js';
import { openRight } from '../helpers/magic.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} hero @param {string} [tab] */
async function open(hero, tab = 'fight', width = 320) {
  const ctx = await browser.newContext({ ...PHONES[0].options, viewport: { width, height: 640 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&roll=auto`);
  await waitReady(page);
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const tap = async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); };
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  const title = () => vis('.drawer-title').innerText();
  const shown = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).count();
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, state, title, shown, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const START = 'button:has-text("Начать бой")', TURN = '[data-gem="turn"]', act = (/** @type {string} */ id) => `.ft-card[data-act="${id}"]`;
const raging = (/** @type {any} */ st) => (st.act || []).some((/** @type {any} */ a) => a.id === 'rage');

test('Ярость: конец хода спрашивает, отвечают одной отметкой, урон здесь не пишут', async () => {
  const s = await open(rageHero());
  await s.tap(START);
  await s.tap(act('rage'));
  await s.tap('.use-btn');
  assert.match(await s.vis(act('rage')).innerText(), /10 (раундов|ходов)/);
  await s.tap(TURN);
  assert.equal(await s.title(), 'Ярость держится?');
  await s.narrow();
  assert.equal(await s.shown('.drawer input'), 0, 'урон в этом окне не записывают');
  assert.equal(await s.shown('.drawer .mode-sw-b'), 3);
  // без ответа ход не кончается и окно говорит, что сделать
  assert.equal(await s.vis('.ft-sticky button').innerText(), 'Отметьте, как было');
  assert.ok(await s.vis('.ft-sticky button').isDisabled(), 'и нажать её ещё нельзя: тусклая');
  assert.equal((await s.state()).turn.me, true);
  const hp = (await s.state()).hp.cur;
  await s.tap('.mode-sw-b[data-mode="hurt"]');
  await s.tap('.ft-sticky button');
  const st = await s.state();
  assert.ok(raging(st) && !st.turn.me && st.hp.cur === hp, 'ранили: Ярость держится, хиты не тронуты');
  assert.match(await s.vis('.ft-now').innerText(), /Ярость держится/);
  await s.tap(TURN);
  await s.tap(TURN);
  await s.tap('.mode-sw-b[data-mode="no"]');
  await s.tap('.ft-sticky button');
  assert.ok(!raging(await s.state()), 'ни того, ни другого: Ярость кончилась');
  assert.match(await s.vis('.ft-now').innerText(), /Ярость кончилась/);
  await s.done();
});

test('Ярость: урон записан через сердце, вопроса нет; прекратить можно из её окна', async () => {
  const s = await open(rageHero());
  await s.tap(START);
  await s.tap(act('rage'));
  await s.tap('.use-btn');
  await s.tap('.hp-seal');
  await s.vis('.drawer input[type="number"]').fill('4');
  await s.tap('.ft-sticky button');
  if (await s.shown('.drawer-title')) await s.tap('.drawer-x');
  await s.tap(TURN);
  assert.equal(await s.shown('.drawer-title'), 0, 'приложение видело урон и не спрашивает');
  assert.match(await s.vis('.ft-now').innerText(), /Ярость держится: вас ранили/);
  await s.tap(TURN);
  await s.tap(act('rage'));
  await s.narrow();
  await s.tap('.use-btn:has-text("Прекратить")');
  const st = await s.state();
  assert.ok(!raging(st) && st.turn.used.bonus, 'прекратить стоит бонусного действия');
  await s.done();
});

test('Эхо: призвали и бьём с его места; на «Бое» только призыв; попали по эху', async () => {
  const s = await open(echoHero(20));
  assert.equal(await s.shown(act('echo-swap')), 0, 'дела эха живут на его листе');
  await s.tap(START);
  await s.tap(act('manifest-echo'));
  await s.tap('.use-btn');
  assert.equal(await s.shown('.sm2'), 1, 'призвали: открыт лист эха');
  await s.narrow();
  await s.tap('.sm2 .ft-card >> nth=0');
  assert.match(await s.vis('.drawer').innerText(), /с места эха/);
  await s.narrow();
  await s.tap('[aria-label="Закрыть"]');
  await s.tap('.hp-seal');
  assert.equal(await s.title(), 'По эху попали?');
  await s.tap('.use-btn');
  assert.equal(await s.title(), 'Поглотить потенциал');
  await s.done();
});

test('Эхо одно: отозвать стоит бонусного действия; эха нет, вкладки тоже', async () => {
  const s = await open(echoHero());
  await s.tap(START);
  await s.tap(act('manifest-echo'));
  await s.tap('.use-btn');
  await s.tap('[data-gem="turn"] >> visible=true');
  await s.tap('[data-gem="turn"] >> visible=true');
  await s.tap('button:has-text("Отозвать")');
  assert.match(await s.vis('.drawer').innerText(), /бонусное действие/);
  await s.tap('.sm2-way');
  const st = await s.state();
  assert.ok(!(st.sum || []).length && st.turn.used.bonus);
  await s.done();
});

test('Магическая защита: второе сердце, урон сначала берёт она', async () => {
  const s = await open(wardHero());
  assert.equal(await s.vis('.ward-seal').innerText(), '12');
  // имя, хиты и оба сердца не наезжают друг на друга
  const box = await s.page.evaluate(() => {
    const r = (/** @type {string} */ q) => { const b = /** @type {Element} */ (document.querySelector(q)).getBoundingClientRect(); return [b.left, b.right]; };
    return { name: r('.hero-top .ch-name'), hp: r('.hero-top .hp-seal'), ward: r('.ward-seal') };
  });
  assert.ok(box.hp[1] <= box.ward[0] + 9 && box.ward[1] <= 320, JSON.stringify(box));
  await s.tap('.ward-seal');
  assert.equal(await s.title(), 'Магическая защита');
  await s.vis('.drawer input[type="number"]').fill('20');
  const rows = await s.page.locator('.ward-rows .ft-row-v').allInnerTexts();
  assert.deepEqual(rows.map((x) => x.replace(/\s+/g, '')), ['12→0', '30→22']);
  await s.narrow();
  await s.tap('.ft-sticky button');
  assert.equal((await s.state()).hp.cur, 22, 'записано то же, что показано');
  if (await s.shown('.drawer-title')) await s.tap('.drawer-x');
  await s.tap('.ward-seal');
  assert.match(await s.vis('.drawer').innerText(), /защита пуста/);
  assert.ok(await s.shown('.drawer .ft-card[data-tile="spell"]') >= 2, 'чем наполнить');
  await s.narrow();
  await s.done();
});

test('Укрыть другого: шаг с возвратом, реакция и защита тратятся одной кнопкой', async () => {
  const s = await open(wardHero());
  await s.tap(START);
  await s.tap('.ward-seal');
  await s.tap('.drawer button:has-text("укрыть его")');
  assert.equal(await s.title(), 'Укрыть другого');
  await s.vis('.drawer input[type="number"]').fill('15');
  assert.match(await s.vis('.drawer').innerText(), /Ему останется 3 урона/);
  await s.narrow();
  await s.tap('.ft-sticky button:has-text("Укрыть")');
  const st = await s.state();
  assert.ok(st.turn.used.reaction && st.hp.cur === 30);
  assert.equal(await s.vis('.ward-seal').innerText(), '0');
  await s.done();
});

test('Дрейк: призыв на вкладке, имя, шторки «Вы | Дрейк»', async () => {
  const s = await open(drakeHero(), 'summon');
  assert.match(await s.vis('.drake-call .use-btn').innerText(), /Выберите сущность/);
  assert.ok(await s.vis('.drake-call .use-btn').isDisabled(), 'пока не выбрано, кнопка тусклая');
  await s.tap('.drake-call .ft-card[data-dmg="cold"]');
  await s.narrow();
  await s.tap('.drake-call .use-btn');
  assert.equal(await s.shown('.sm2-pic[data-ess="cold"]'), 1);
  await s.tap('.sm2-head .ch-who');
  await s.vis('.drawer input').fill('Уголёк');
  await s.tap('.ft-sticky button');
  assert.equal(await s.vis('.sm2-head .ch-name').innerText(), 'Уголёк');
  await s.tap('.foot-roll');
  assert.equal(await s.vis('.drake-whose .is-on').innerText(), 'Уголёк', 'на его листе шторка его');
  assert.equal(await s.shown('.drake-rolls .side-r'), 12);
  await s.narrow();
  await s.tap('.drake-whose .mode-sw-b[data-mode="me"]');
  assert.equal(await s.shown('.drake-rolls'), 0);
  assert.ok(await s.shown('.side-r') > 5, 'броски героя на месте');
  await s.page.touchscreen.tap(316, 320);
  await s.page.waitForTimeout(400);
  // правая шторка: с листа героя открывается на герое
  await s.tap('[data-tab="fight"]');
  await openRight(s.page);
  assert.equal(await s.vis('.drake-whose .is-on').innerText(), 'Вы');
  assert.match(await s.vis(`.mg2 ${act('drake-companion')}`).innerText(), /на выбор из 5/, 'сущностей пять; вид решает уровень');
  await s.tap('.drake-whose .mode-sw-b[data-mode="pet"]');
  assert.ok(await s.shown('.mg2 [data-tile="sum"]') >= 1, 'дела дрейка');
  await s.narrow();
  await s.done();
});

// Окно выбора спутника (2026-12-26: «Опасность null», «КД 13 + pb»): на плитках числа этого героя
for (const [primal, id, being, gist] of /** @type {const} */ ([[true, 'primal-companion-call', 'beast-of-the-land', /30 хитов · КД 16/], [false, 'rangers-companion-call', 'wolf', /20 хитов · КД 16/]])) {
  test(`Спутник следопыта (${id}): хиты и КД посчитаны для героя, пустой опасности нет`, async () => {
    // на 390, как телефон Алексея: на самом узком плитка оставляет только то, что влезает в строку
    const s = await open(beastHero(primal), 'fight', 390);
    // нового зверя ищут 8 часов: на «Бое» ему не место (минута и час там не стоят), он в правой шторке (ПВ-5)
    if (!primal) await openRight(s.page);
    await s.tap(`${primal ? '' : '.mg2 '}${act(id)}`);
    if (!(await s.shown(`[data-creature="${being}"]`))) await s.tap('.use-btn');
    assert.match((await s.vis(`[data-creature="${being}"]`).innerText()).replace(/\u00ad/g, ''), gist);
    const all = await s.vis('.drawer').innerText();
    assert.ok(!/null|undefined|\+ ?pb|lvl\./.test(all), all);
    await s.done();
  });
}
