// Учебная тревога, участок «Свои механики классов» (2027-01-02), вторая половина: звёзды, магическая защита, сосуд, эликсиры,
// пушка, вливания, хранящий предмет, чародейство, луна. Как и в alarm-classes.test.js, сверяется сам герой, а не вид окна.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { GO, BAR, act, acting, cell, half, inFight, line, openHero, withActs } from '../helpers/class-page.js';
import { forgeHero, gunHero, shelfHero, sorcHero, starDruid, vesselHero, wardHero } from '../helpers/feature-heroes.js';

/** @type {any} */ let at;
before(async () => { at = { server: await startServer(), browser: await launch() }; });
after(async () => { await at?.browser?.close(); await at?.server?.close(); });
/** @param {any} hero @param {string} [tab] */
const open = (hero, tab) => openHero(at, hero, tab);
const use = (/** @type {string} */ id, /** @type {any} */ opts = null) => ({ t: 'use', act: id, ...(opts ? { opts } : {}) });

test('Звёзды: «Чётное» значит благо; с 10 уровня созвездие меняют на отмеченное, и Дикий облик цел', async () => {
  let s = await open(starDruid(6, ''));
  await s.tap(BAR);
  await s.tap(cell('Чётное') + ':not(:has-text("Нечётное"))');
  assert.equal((await s.state()).modes['cosmic-omen'], 'weal');
  await s.done();

  s = await open(withActs(starDruid(10), [use('starry-form-archer')]));
  await s.tap(BAR);
  await s.tap(cell('Дракон'));
  assert.equal(await s.text(GO), 'Сменить на созвездие «Дракон»');
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual([acting(st), st.res['wild-shape']], [['starry-form-dragon'], 1]);
  await s.done();
});

test('Звёзды: «Направляющий снаряд» с карты накладывается без ячейки', async () => {
  const s = await open(starDruid(6));
  await s.tap(BAR);
  await s.tap(line('Направляющий снаряд'));
  // карта выбрана сразу: окно обещало «без ячейки» (ОБ-5), поэтому проверка способ не нажимает
  await s.tap(GO);
  const st = await s.state();
  assert.equal(st.res?.['guiding-bolt'], 1);
  assert.deepEqual(st.slots?.used || {}, {});
  await s.done();
});

test('Магическая защита: укрыли от 5 урона, ушло 5, остальное осталось', async () => {
  const h = wardHero(), was = h.state.res['ward-hp'];
  const s = await open(h);
  await s.tap('.ward-seal');
  await s.tap('.drawer button:has-text("укрыть его")');
  await s.vis('.drawer input[type="number"]').fill('5');
  await s.tap('.ft-sticky button:has-text("Укрыть")');
  const st = await s.state();
  assert.deepEqual([st.res['ward-hp'] - was, st.hp.cur], [5, 30]);
  await s.done();
});

test('Сосуд: вид записан; выпускают только отмеченных, остальные внутри', async () => {
  let s = await open(vesselHero(10));
  await s.tap(act('bottled-respite'));
  await s.tap('.vessel-b');
  const look = s.page.locator('.vessel-look:not(.is-on)').first(), n = (await look.innerText()).trim();
  await look.tap();
  await s.page.waitForTimeout(400);
  assert.match(await s.text('.vessel-n'), new RegExp(n, 'i'), 'карточка уже с новым видом');
  const id = (await s.hero()).prefs?.vessel;
  assert.ok(id && id !== 'lamp', `записано: ${id}`);
  await s.done();

  const inside = withActs(vesselHero(10), [use('bottled-respite', { who: ['Брун', 'Ида', 'Тоск'] })]);
  const who = (/** @type {any} */ st) => st.act.find((/** @type {any} */ a) => a.id === 'bottled-respite')?.opts.who;
  s = await open(inside);
  await s.tap('.ft-now');
  await s.tap('.vessel-seat:has-text("Ида")');
  await s.tap(GO);
  assert.deepEqual(who(await s.state()), ['Брун', 'Тоск']);
  await s.done();

  // отметили «выходят все», а потом передумали насчёт одного: он и остаётся
  s = await open(inside);
  await s.tap('.ft-now');
  await s.tap('.vessel-seat:has-text("Вы")');
  await s.tap('.vessel-seat:has-text("Брун")');
  assert.equal(await s.text(GO), 'Выпустить: 2');
  await s.tap(GO);
  assert.deepEqual(who(await s.state()), ['Брун']);
  await s.done();
});

test('Эликсиры: выпитый лечит вас, влитый лечит друга; с полки уходит один', async () => {
  const rows = (/** @type {any} */ st) => st.act[0].opts.rows.length;
  let s = await open(shelfHero(6));
  await s.tap(BAR);
  await s.tap(cell('Лечение'));
  await s.tap(GO);
  let st = await s.state();
  assert.ok(st.hp.cur > 30, `выпил: ${st.hp.cur}`);
  assert.equal(rows(st), 2);
  await s.done();

  s = await open(shelfHero(6));
  await s.tap(BAR);
  await s.tap(cell('Лечение'));
  await s.tap(half('Волью'));
  await s.tap(GO);
  st = await s.state();
  assert.deepEqual([st.hp.cur, rows(st)], [30, 2], 'хиты героя прежние');
  await s.done();
});

test('Эликсиры: нужный варят той ячейкой, что отметили; утренний наполняет полку', async () => {
  let s = await open(shelfHero(6));
  await s.tap(BAR);
  await s.tap('.drawer button:has-text("Сварить нужный за ячейку")');
  await s.tap(cell('Смелость'));
  await s.tap('.drawer .is-slots .so-it >> nth=1');
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual(st.slots.used, { 2: 1 });
  assert.ok(st.act[0].opts.rows.includes('elixir-boldness'));
  await s.done();

  const h = shelfHero(6, []);
  s = await open(h);
  await s.tap(BAR);
  await s.tap(GO);
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.act?.[0]?.opts?.rows?.length === 1);
  assert.equal((await s.state()).res['experimental-elixir'], 1);
  await s.done();
});

test('Пушка: за ячейку уходит самая малая; из двух огнемётов срабатывает тот, чей лист открыт', async () => {
  const h = gunHero(9);
  h.state.res = { 'eldritch-cannon': 1 };
  let s = await open(h);
  await s.tap(act('eldritch-cannon'));
  await s.tap(cell('Защитник'));
  await s.tap(GO);
  let st = await s.state();
  assert.deepEqual([st.sum.length, st.slots.used], [1, { 1: 1 }]);
  await s.done();

  const kind = (/** @type {string} */ k, /** @type {any} */ more = {}) => use('eldritch-cannon', { pick: { 'cannon-kind': k }, ...more });
  const two = withActs(gunHero(15), [kind('cannon-flamethrower'), kind('cannon-flamethrower', { alt: true, slot: 1 })]);
  s = await open(inFight(two), 'summon');
  const fire = '.sheet-pane .ow-can .use-btn:has-text("Дать огня")', next = '.sheet-pane .ow-can .use-btn:has-text("Дальше")';
  await s.tap(fire);
  const first = (await s.state()).turn.used.guns;
  assert.equal(first.length, 1);
  await s.page.waitForTimeout(300);
  if (await s.shown('.drawer.is-in')) { await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(400); }
  await s.tap(next);
  await s.tap(fire);
  st = await s.state();
  assert.deepEqual([...st.turn.used.guns].sort(), two.state.sum.map((/** @type {any} */ x) => x.uid).sort(), 'сработали обе, каждая за себя');
  await s.done();
});

test('Вливания: вещь друга так и записана, своя вещь ничего не получает', async () => {
  const s = await open(forgeHero(6));
  await s.tap('.sheet-pane button:has-text("Запасы")');
  await s.tap('.drawer button[aria-label^="Вливания"]');
  await s.tap(line('Улучшенная защита'));
  await s.tap(cell('Вещь друга'));
  assert.equal(await s.text(GO), 'Вложить в вещь друга');
  await s.tap(GO);
  const a = (await s.state()).act.find((/** @type {any} */ x) => x.id === 'infuse-enhanced-defense');
  assert.equal(a.opts?.self, false);
  assert.match(await s.text(line('Вещь друга')), /Улучшенная защита/, 'место в мастерской занято ею');
  await s.done();
});

test('Хранящий предмет: «На себя» лечит вас, «На другого» нет, раз уходит один', async () => {
  for (const [w, mine] of /** @type {[string, boolean][]} */ ([['На себя', true], ['На другого', false]])) {
    const s = await open(forgeHero(11));
    await s.tap('.sheet-pane .ft-card:has-text("Лечение ран")');
    await s.tap(half(w));
    await s.tap(GO);
    const st = await s.state();
    assert.equal(st.hp.cur > 30, mine, `${w}: ${st.hp.cur}`);
    assert.deepEqual([Object.values(st.res), st.slots?.used || {}], [[1], {}], w);
    await s.done();
  }
});

test('Чародейство: «Отменить» возвращает и ячейку, и единицы', async () => {
  const s = await open(sorcHero(10));
  await s.tap(act('slot-to-points'));
  await s.tap('.drawer.is-in .sb-row[data-lvl="3"]');
  await s.tap('.drawer.is-in .sb-field');
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.res['sorcery-points'] === 2);
  await s.tap('.drawer .sb-undo');
  const st = await s.state();
  assert.deepEqual([st.res['sorcery-points'], st.slots?.used?.[3] || 0], [5, 0]);
  await s.done();
});

test('Луна: фаза дня выбирается даром и та, что отмечена', async () => {
  const s = await open(sorcHero(6, 'lunar-sorcery', 2));
  await s.tap(BAR);
  await s.tap(cell('Полумесяц'));
  assert.equal(await s.text(GO), 'Выбрать полумесяц');
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual([st.modes['lunar-phase'], st.res['sorcery-points']], ['crescent', 2]);
  await s.done();
});

test('Луна: «даром раз в день» выбрано сразу, ячейка цела', async () => {
  const h = sorcHero(6, 'lunar-sorcery', 2);
  h.state.modes = { ...h.state.modes, 'lunar-phase': 'new' };
  const s = await open(h);
  await s.tap(BAR);
  await s.tap('.drawer.is-in [data-spell="ray-of-sickness"]');
  await s.tap(GO);
  const st = await s.state();
  assert.deepEqual([st.res['ray-of-sickness'], st.slots?.used || {}], [1, {}]);
  await s.done();
});
