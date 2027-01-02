// Учебная тревога, участок «Свои механики классов» (2027-01-02): окна ярости, рун, звёзд, душ, дрейка, эха и другие нарочно
// портили по одному месту, и эти поломки не замечала ни одна проверка. Поэтому здесь после нажатия сверяется сам герой: что
// записано, сколько потрачено и кому досталось. Вторая половина (магия и вещи): alarm-classes-magic.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { GO, BAR, act, acting, cell, half, inFight, openHero, withActs } from '../helpers/class-page.js';
import { astralHero, drakeCall, drakeHero, echoHero, handsHero, lockHero, markHero, moonDruid, phantomHero, rageHero, runeHero, shadeHero, wildHero } from '../helpers/feature-heroes.js';

/** @type {any} */ let at;
before(async () => { at = { server: await startServer(), browser: await launch() }; });
after(async () => { await at?.browser?.close(); await at?.server?.close(); });
/** @param {any} hero @param {string} [tab] */
const open = (hero, tab) => openHero(at, hero, tab);
const use = (/** @type {string} */ id, /** @type {any} */ opts = null) => ({ t: 'use', act: id, ...(opts ? { opts } : {}) });

test('Ярость: «Я атаковал врага» в конце хода её сохраняет', async () => {
  const s = await open(withActs(inFight(rageHero()), [use('rage')]));
  await s.tap('[data-gem="turn"]');
  await s.tap('.mode-sw-b[data-mode="atk"]');
  await s.tap('.ft-sticky button');
  const st = await s.state();
  assert.ok(acting(st).includes('rage'), 'Ярость держится');
  assert.ok(!st.turn.me, 'ход окончен');
  await s.done();
});

test('Руны: пробуждается та, что открыта, а потраченная спит и кнопки не даёт', async () => {
  const s = await open(runeHero(7));
  await s.tap(BAR);
  await s.tap(cell('Холм'));
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual(acting(st), ['hill-rune']);
  assert.deepEqual(st.res, { 'hill-rune': 1 });
  await s.done();

  const h = runeHero(7);
  h.state.res = { 'hill-rune': 1 };
  const t = await open(h);
  assert.equal(await t.page.locator(`${BAR} .ow-rune.is-off`).count(), 1, 'на полосе одна спит');
  await t.tap(BAR);
  await t.tap(cell('Холм'));
  assert.match(await t.text('.drawer.is-in'), /Спит до отдыха/);
  assert.equal(await t.shown(GO), 0);
  await t.done();
});

test('Безделушки: «Вернуться в тело» стоит бонусного действия, даровая прогулка душу не тратит', async () => {
  const s = await open(inFight(phantomHero()));
  await s.tap(BAR);
  await s.tap('.drawer .ft-card[data-act="ghost-walk"]');
  await s.tap(GO);
  let st = await s.state();
  assert.ok(acting(st).includes('ghost-walk'));
  assert.deepEqual([st.res['soul-trinkets'], st.souls.length], [-3, 3], 'первый раз даром');
  assert.equal(st.res['ghost-walk'], 1);
  await s.done();

  const t = await open(inFight(withActs(phantomHero(), [use('ghost-walk')])));
  await t.tap(BAR);
  await t.tap('.drawer .ft-card[data-act="ghost-walk"]');
  assert.equal(await t.text(GO), 'Вернуться в тело');
  await t.tap(GO);
  st = await t.state();
  assert.ok(!acting(st).includes('ghost-walk'));
  assert.ok(st.turn.used.bonus, 'бонусное действие потрачено');
  await t.done();
});

test('Безделушки: разбивается, называется и теряется та душа, которую открыли', async () => {
  let s = await open(phantomHero());
  await s.tap(BAR);
  await s.tap(cell('Старый волк'));
  await s.tap('.drawer .so-it.is-deed:has-text("Спросить")');
  await s.tap(GO);
  assert.deepEqual((await s.state()).souls, ['Капитан стражи', '']);
  await s.done();

  s = await open(phantomHero());
  await s.tap(BAR);
  await s.tap(cell('Старый волк'));
  await s.vis('.drawer .so-inp').fill('Вожак стаи');
  await s.vis('.drawer .so-inp').press('Enter');
  await s.page.waitForTimeout(200);
  assert.deepEqual((await s.state()).souls, ['Капитан стражи', 'Вожак стаи', '']);
  await s.tap('.drawer button:has-text("Потерялась или отняли")');
  assert.equal((await s.state()).souls.length, 3, 'сначала переспросит');
  await s.tap('.drawer button:has-text("Да, её больше нет")');
  const st = await s.state();
  assert.deepEqual([st.souls, st.res['soul-trinkets']], [['Капитан стражи', ''], -2]);
  await s.done();
});

test('Дрейк: второй раз за день призыв берёт ячейку; преимущество в его шторке действует на его бросок', async () => {
  const h = withActs(drakeHero(), [drakeCall()]);
  const s = await open(inFight(h), 'summon');
  await s.tap('.foot-roll');
  await s.tap('.drake-rolls .mode-sw-b:has-text("Преимущество")');
  await s.tap('.drake-rolls [data-save="dex"]');
  const e = await s.last();
  assert.deepEqual([e.kind, e.sum, e.tags.includes('dex'), e.adv, e.dice.length], ['save', h.state.sum[0].uid, true, 1, 2], 'спасается дрейк, а не герой');
  await s.done();

  h.state.sum = [];
  const t = await open(h, 'summon');
  await t.tap('.drake-call .ft-card[data-dmg="cold"]');
  assert.equal(await t.text('.drake-call .use-btn'), 'Призвать за ячейку');
  await t.tap('.drake-call .use-btn');
  await t.tap('.drake-call button:has-text("I круг"):not(:has-text("II"))');
  const st = await t.state();
  assert.equal(st.sum.length, 1);
  assert.deepEqual(st.slots.used, { 1: 1 });
  await t.done();
});

test('Эхо: вернуться из аватара, удар вдогонку тратит реакцию, уничтоженное уходит', async () => {
  const called = withActs(echoHero(7), [use('manifest-echo')]);
  let s = await open(withActs(called, [use('echo-avatar')]), 'summon');
  await s.tap(`.sm2 ${act('echo-avatar')}`);
  assert.equal(await s.text(GO), 'Вернуться в себя');
  await s.tap(GO);
  let st = await s.state();
  assert.deepEqual([acting(st).includes('echo-avatar'), st.sum.length], [false, 1], 'аватар кончился, эхо рядом');
  await s.done();

  s = await open(inFight(called), 'summon');
  await s.tap(`.sm2 ${act('echo-opportunity')}`);
  await s.tap('.drawer .ft-card:has-text("Длинный меч")');
  await s.tap(GO);
  st = await s.state();
  assert.ok(st.turn.used.reaction, 'реакция потрачена');
  assert.ok(!st.turn.used.action && !st.turn.used.atk, 'действие цело');
  await s.done();

  s = await open(called, 'summon');
  await s.tap('.hp-seal');
  await s.tap(GO);
  assert.equal((await s.state()).sum?.length || 0, 0);
  await s.done();
});

test('Наложение рук: другому хиты идут ему, а не вам; себе ровно столько, сколько выбрано; два недуга стоят десять', async () => {
  const pool = (/** @type {any} */ st) => st.res?.['lay-on-hands'] || 0, tile = '.ft-card:has-text("Наложение рук")';
  const was = pool(handsHero().state);
  let s = await open(handsHero());
  await s.tap(tile);
  await s.tap(half('Другого'));
  assert.match(await s.text(GO), /^Вылечить на 5 хитов/);
  await s.tap(GO);
  let st = await s.state();
  assert.deepEqual([st.hp.cur, pool(st) - was], [27, 5]);
  await s.tap(tile);
  await s.tap('.drawer .hands-n button >> nth=1');
  const n = Number(/** @type {RegExpExecArray} */ (/на (\d+) /.exec(await s.text(GO)))[1]);
  await s.tap(GO);
  st = await s.state();
  assert.deepEqual([st.hp.cur, pool(st) - was], [27 + n, 5 + n], 'не больше и не меньше');
  await s.done();

  s = await open(handsHero());
  await s.tap(tile);
  await s.tap(half('Снять яд'));
  await s.tap(half('Другого'));
  await s.tap('.drawer .hands-n button >> nth=-1');
  assert.equal(await s.text(GO), 'Снять 2 недуга');
  await s.tap(GO);
  st = await s.state();
  assert.deepEqual([pool(st) - was, st.cond.length], [10, 3], 'свои яды на месте');
  await s.done();
});

test('Яды и болезни: записывается то, что выбрали, и снимается тоже оно', async () => {
  // с 3 уровня паладин не болеет: берём младшего
  const h = handsHero();
  h.build.lv.length = 2;
  h.state = { hp: { cur: 10, temp: 0 }, cond: h.state.cond };
  const s = await open(h);
  const ills = async () => {
    await s.tap('.ft-card:has-text("Наложение рук")');
    await s.tap(half('Снять яд'));
    await s.tap('.drawer button:has-text("Яды и болезни")');
  };
  await ills();
  await s.tap('.ills-new .mode-sw-b:has-text("Болезнь")');
  await s.vis('.ills-new input').fill('Гниль');
  await s.tap('.ills-new button:has-text("Записать")');
  let st = await s.state();
  assert.equal(st.cond.length, 3, 'ядов не прибавилось');
  assert.deepEqual(st.ills, ['Гниль']);
  await ills();
  await s.tap('.ills > *:has-text("Гниль") button:has-text("Снять")');
  st = await s.state();
  assert.equal(st.ills?.length || 0, 0);
  assert.equal(st.cond.length, 3, 'яды на месте');
  await s.done();
});

test('Метка: имя врага записано; снять её значит бросить и концентрацию', async () => {
  const s = await open(withActs(markHero(), [{ t: 'cast', spell: 'hunters-mark', slot: 1 }]));
  await s.tap('.ft-card[data-spell="hunters-mark"]');
  await s.vis('.drawer .mark-who input').fill('Огр');
  await s.vis('.drawer .mark-who input').press('Enter');
  await s.page.waitForTimeout(200);
  assert.deepEqual((await s.state()).foes.map((/** @type {any} */ f) => f.n), ['Огр']);
  await s.tap('.drawer button:has-text("Снять метку")');
  const st = await s.state();
  assert.deepEqual(acting(st), []);
  assert.ok(!st.conc, 'концентрации больше нет');
  await s.done();
});

test('Метка: «Отметить другого» ставит новую, смерть проклятого возвращает хиты', async () => {
  let s = await open(withActs(markHero(), [use('slayers-prey', { foe: 'new' })]));
  const foe = (/** @type {any} */ st) => st.act.find((/** @type {any} */ a) => a.id === 'slayers-prey')?.opts.foe;
  const was = foe(await s.state());
  assert.ok(was);
  await s.tap(act('slayers-prey'));
  await s.tap('.drawer .use-btn:has-text("Отметить другого")');
  const now = foe(await s.state());
  assert.ok(now && now !== was, 'добыча теперь другая');
  await s.done();

  const h = lockHero();
  h.build.lv[0].sub = 'hexblade';
  h.state.hp.cur = 10;
  s = await open(withActs(h, [use('hexblades-curse', { foe: 'new' })]));
  await s.tap(act('hexblades-curse'));
  await s.tap('.drawer .use-btn:has-text("вернуть хиты")');
  const st = await s.state();
  // уровень 5 и Харизма
  const cha = Math.floor((15 - 10) / 2);
  assert.ok(st.hp.cur >= 10 + 5 + cha, `хиты вернулись: ${st.hp.cur}`);
  assert.deepEqual(acting(st), [], 'проклятие кончилось');
  await s.done();
});

test('Астральное тело: приходит то, что отмечено, и стоит столько же', async () => {
  const ki = (/** @type {any} */ st) => st.res.ki, was = astralHero().state.res.ki;
  for (const [off, n, ids, cost] of /** @type {[string, number, string[], number][]} */ ([['Лик', 11, ['arms-of-the-astral-self'], 1], ['Руки', 11, ['visage-of-the-astral-self'], 1]])) {
    const s = await open(astralHero(n));
    await s.tap(BAR);
    await s.tap(`.as-w .as-row:has(b:text-is("${off}"))`);
    await s.tap(GO);
    const st = await s.state();
    assert.deepEqual([acting(st), ki(st) - was], [ids, cost], `без «${off}»`);
    await s.done();
  }
  const s = await open(astralHero(20));
  await s.tap(BAR);
  await s.tap(half('Целиком'));
  await s.tap(GO);
  const st = await s.state();
  assert.ok(acting(st).includes('awakened-astral-self'), acting(st).join());
  assert.equal(ki(st) - was, 5);
  await s.done();
});

test('Астральное тело: броски из окна делаются тем, что на них написано', async () => {
  const h = withActs(astralHero(), [use('arms-of-the-astral-self', { also: ['visage-of-the-astral-self'] })]);
  for (const [n, want] of /** @type {[string, any][]} */ ([['Спасбросок Силы', { kind: 'save', ab: 'str' }], ['Проницательность', { ab: 'wis', skill: 'insight' }], ['Атлетика', { ab: 'str', skill: 'athletics' }]])) {
    const s = await open(h);
    await s.tap(BAR);
    await s.tap(`.as-do .k-rolls button:has-text("${n}")`);
    const e = await s.last();
    for (const k of Object.keys(want)) assert.equal(e[k], want[k], `${n}: ${k}`);
    await s.done();
  }
});

test('Всплеск дикости: берётся отмеченный исход, даже если он второй', async () => {
  const h = wildHero(14);
  h.state.act = [{ id: 'rage', src: 'act', left: '1 min' }, { id: 'barbarian-wild-surge', src: 'act', opts: { rows: ['barb-surge-6', 'barb-surge-7'] } }];
  h.state.res = { rage: 1, 'barbarian-wild-surge': 1 };
  const s = await open(h);
  await s.tap(BAR);
  await s.tap('.drawer .as-row >> nth=1');
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual(st.act.find((/** @type {any} */ x) => x.id === 'barbarian-wild-surge').opts.rows, ['barb-surge-7']);
  assert.ok(!acting(st).includes('barb-surge-6'));
  await s.done();
});

test('Облики: «Сделать любимым» внутри карточки зверя записывается', async () => {
  const s = await open(moonDruid(), 'char');
  await s.tap('button:has-text("Запасы")');
  await s.tap('[aria-label^="Облики"]');
  await s.page.locator('.drawer .fld-q').fill('лютый волк');
  await s.tap('.drawer .love-w[data-being="dire-wolf"] .ft-card');
  await s.tap('.drawer .love-go');
  assert.deepEqual((await s.hero()).prefs?.loved, ['dire-wolf']);
  await s.done();
});

test('Чужая тень: правится и убирается та запись, которую открыли', async () => {
  const h = shadeHero();
  h.state.shades = [{ n: 'Капитан', know: 'Любит сына' }, { n: 'Писарь', know: 'Боится мышей' }];
  const s = await open(h, 'talk');
  await s.tap('.shade-talk .as-row:has-text("Писарь")');
  await s.vis('.drawer textarea').fill('Боится кошек');
  await s.vis('.drawer textarea').blur();
  await s.page.waitForTimeout(200);
  assert.deepEqual((await s.state()).shades, [h.state.shades[0], { n: 'Писарь', know: 'Боится кошек' }]);
  await s.tap('.drawer .go-soft:has-text("Убрать запись")');
  assert.deepEqual((await s.state()).shades, [h.state.shades[0]]);
  await s.done();
});
