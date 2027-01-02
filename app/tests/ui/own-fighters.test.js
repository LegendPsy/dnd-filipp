// Бойцы и друиды: облики, звёздная карта, приёмы, выстрелы, руны, всплеск, чужая тень (показ одобрен Алексеем 2026-12-25:
// «Да, переносить все»):
//  — что нужно в бою, стоит полосой или плиткой на «Бое», второй плитки того же дела рядом нет; «Облики» стоят в «Запасах»;
//  — любимый зверь отмечается звездой рядом с плиткой, зверь от этого не открывается; при превращении он первый;
//  — смотреть созвездие или руну можно любую, дело делает кнопка внизу, и она названа делом;
//  — занятая вещь меняет руны местами, окно до нажатия показывает, что станет;
//  — всплеск открывается следующим шагом Ярости и говорит, что уже учтено;
//  — чужая тень: одна плитка на поимку, облик и снятие, запись видна в «Отыгрыше».
// Всё на самом узком телефоне: окна не шире экрана, нажимаемое не мельче пальца.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { archerHero, maneuverHero, moonDruid, runeHero, shadeHero, stalkerHero, starDruid, wildHero } from '../helpers/feature-heroes.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} hero @param {string} [tab] */
async function open(hero, tab = 'fight') {
  const ctx = await browser.newContext({ ...PHONES[0].options, viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&roll=auto`);
  await waitReady(page);
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const tap = async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); };
  const text = async (/** @type {string} */ s) => (await vis(s).innerText()).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const hero1 = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  const shown = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).count();
  /** Окно не шире экрана, а нажимаемое в нём не мельче 44 точек. */
  const fits = async () => {
    const bad = await page.evaluate(() => {
      const d = /** @type {HTMLElement} */ ([...document.querySelectorAll('.drawer-layer .drawer')].at(-1));
      return [...(document.documentElement.scrollWidth > innerWidth + 1 || d.scrollWidth > d.clientWidth + 1 ? ['окно шире экрана'] : []),
        ...[...d.querySelectorAll('.love-b, .so-it, .as-row, .use-btn')].filter((b) => b.getClientRects().length && Math.min(b.getBoundingClientRect().height, b.getBoundingClientRect().width) < 43.5).map((b) => b.className)];
    });
    assert.deepEqual(bad, []);
  };
  return { page, vis, tap, text, hero: hero1, shown, fits, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const BAR = '.sheet-pane .ps-bar', GO = '.drawer .use-btn', TITLE = '.drawer-title';
const act = (/** @type {string} */ id) => `.ft-card[data-act="${id}"]`;
const cell = (/** @type {string} */ n) => `.drawer .so-it:has-text("${n}")`;

test('Облики: звезда отмечает зверя и не открывает его; любимый первый и в «Обликах», и при превращении', async () => {
  const s = await open(moonDruid(), 'char');
  await s.tap('button:has-text("Запасы")');
  await s.tap('[aria-label^="Облики"]');
  assert.equal(await s.text(TITLE), 'Облики');
  await s.fits();
  const wolf = '.love-w[data-being="dire-wolf"]';
  await s.page.locator('.drawer .fld-q').fill('лютый волк');
  assert.equal(await s.shown('.love-w'), 1);
  await s.tap(`${wolf} .love-b`);
  assert.equal(await s.text(TITLE), 'Облики', 'звезда не открывает зверя');
  assert.deepEqual((await s.hero()).prefs.loved, ['dire-wolf']);
  assert.equal(await s.vis(`${wolf} .love-b`).getAttribute('aria-pressed'), 'true');
  await s.page.locator('.drawer .fld-q').fill('');
  assert.equal(await s.page.locator('.drawer [data-love] .love-w').first().getAttribute('data-being'), 'dire-wolf');
  // имя открывает зверя: облик не тратится
  await s.tap('.drawer [data-love] .ft-card');
  assert.match(await s.text('.drawer'), /Лютый волк.*Чем бьёт.*Укус/);
  await s.fits();
  assert.equal(await s.text('.drawer .love-go'), 'Убрать из любимых');
  assert.equal((await s.hero()).state.form, undefined);
  await s.done();

  const h = moonDruid();
  h.prefs = { loved: ['dire-wolf'] };
  const f = await open(h);
  await f.tap('.sheet-pane .ft-card:has-text("Дикий облик")');
  await f.tap(GO);
  assert.equal(await f.page.locator('.drawer .pk-sec').first().getAttribute('data-sec'), 'Любимые');
  await f.fits();
  await f.tap('.drawer .pk-sec .ft-card[data-creature="dire-wolf"]');
  await f.tap('.drawer .pk-go');
  assert.equal((await f.hero()).state.form.id, 'dire-wolf');
  await f.done();
});

test('Звёздная карта: полоса вместо плиток; нажал созвездие — читаешь, зажигает кнопка; знамение выбирают здесь же', async () => {
  const s = await open(starDruid(6, ''));
  assert.match(await s.text(BAR), /^Звёздная карта бросьте знамение/);
  for (const id of ['starry-form-archer', 'starry-form-chalice', 'starry-form-dragon', 'cosmic-omen-weal']) assert.equal(await s.shown(`.sheet-pane ${act(id)}`), 0, id);
  await s.tap(BAR);
  await s.fits();
  await s.tap(cell('Нечётное'));
  assert.equal((await s.hero()).state.modes['cosmic-omen'], 'woe');
  assert.equal(await s.shown('.drawer'), 0, 'знамение выбрано, окно закрылось');
  await s.tap(BAR);
  assert.match(await s.text('.drawer'), /Горе: вычесть к6/);
  await s.tap(cell('Дракон'));
  assert.equal(await s.text(GO), 'Зажечь созвездие «Дракон»');
  assert.equal((await s.hero()).state.act?.length || 0, 0, 'посмотрели: ничего не потрачено');
  await s.tap(GO);
  assert.equal(await s.shown('.drawer'), 0, 'применили, окно закрылось');
  assert.match(await s.text(BAR), /горит Дракон/);
  // до 10 уровня другое созвездие зажигают заново: бонусное действие и ещё один Дикий облик, прежнее гаснет (TCE 38)
  await s.tap(BAR);
  assert.equal(await s.shown(GO), 0, 'это уже горит');
  await s.tap(cell('Чаша'));
  assert.equal(await s.text(GO), 'Зажечь созвездие «Чаша»');
  assert.match(await s.text('.drawer'), /ещё один Дикий облик. «Дракон» погаснет/);
  await s.tap(GO);
  assert.match(await s.text(BAR), /горит Чаша/);
  assert.equal((await s.hero()).state.res['wild-shape'], 2);
  await s.done();
});

test('Приёмы и выстрелы: полоса с запасом, в окне только взятое по тому, когда нужно, внизу удар этим оружием', async () => {
  const m = await open(maneuverHero(20));
  assert.equal(await m.page.locator(`${BAR} .pip`).count(), 6);
  assert.equal(await m.shown('.sheet-pane .ft-card[data-act^="man-"]'), 0);
  await m.tap(BAR);
  await m.fits();
  assert.equal(await m.shown('.drawer .ft-card[data-act^="man-"]'), 9);
  assert.match(await m.text('.drawer'), /Когда вы попали.*Чтобы попасть.*Точная атака.*В свой ход.*Когда бьют вас.*Парирование/);
  assert.equal(await m.text(GO), 'Ударить: Длинный меч');
  await m.done();

  const a = await open(archerHero(7));
  assert.equal(await a.page.locator(`${BAR} .ow-arrow:not(.is-off)`).count(), 2);
  await a.tap(BAR);
  await a.fits();
  assert.match(await a.text('.drawer'), /Когда стрела попала.*Вместо броска атаки.*Ищущая стрела.*Если промахнулись.*Странствующая стрела/);
  assert.equal(await a.text(GO), 'Выстрелить: Длинный лук');
  await a.done();
});

test('Промахнулись: «Странствующая стрела» и «Охотничья ярость» начинают новую атаку в том же окне, вторая атака хода цела', async () => {
  for (const [hero, atk, name] of /** @type {[any, string, string][]} */ ([[archerHero(7), 'Длинный лук', 'Странствующая стрела'], [stalkerHero(11), 'Длинный лук', 'Охотничья ярость']])) {
    hero.state.turn = { round: 1, me: true, used: {} };
    const s = await open(hero);
    const step = (/** @type {string} */ n) => s.page.locator('.r2-foot .r2-step', { hasText: n });
    const hits = async () => (await s.hero()).log.filter((/** @type {any} */ x) => x.kind === 'attack');
    // 20 или 1 на кубике: «Попал / Мимо» не спрашивают, тогда ход заново
    for (let k = 0; k < 8 && !await step('Мимо').count(); k++) {
      if (k) { await s.page.reload(); await waitReady(s.page); }
      await s.tap(`.sheet-pane .ft-fields .ft-card[data-atk]:has-text("${atk}")`);
      await s.tap('.drawer .r3-go');
      await s.page.locator('.r2-res.is-shown').waitFor();
      await s.page.waitForTimeout(500);
    }
    await step('Мимо').click();
    const item = s.page.locator('.r2-zone .tb-more-i', { hasText: name });
    await item.waitFor();
    const [first] = (await hits()).slice(-1), was = (await s.hero()).state.turn.used;
    await item.click();
    await s.page.locator('.r2-zone .tb-apply').click();
    await s.page.waitForFunction((id) => { const l = /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ x) => x.kind === 'attack'); return l.at(-1).id !== id; }, first.id);
    assert.equal(await s.page.locator('.r2-layer.is-open').count(), 1, `${name}: окно броска осталось`);
    await s.page.waitForFunction(() => !/** @type {any} */ (window).APP_TRAY?.busy && !!document.querySelector('.r2-foot .r2-step, .r2-foot .r3-go'));
    // оплачено умением: атак действия осталось столько же
    const used = (await s.hero()).state.turn.used;
    assert.deepEqual([used.attacks, used.atk, used.action], [was.attacks, was.atk, was.action], name);
    assert.ok(was.atk > 0, 'вторая атака ещё впереди');
    await s.done();
  }
});

test('Руны: пробуждает кнопка; занятая вещь меняет руны местами, и до нажатия видно, что станет', async () => {
  const s = await open(runeHero(7));
  assert.equal(await s.page.locator(`${BAR} .ow-rune.is-full`).count(), 3);
  await s.tap(BAR);
  await s.fits();
  // огонь срабатывает при попадании: кнопка ведёт к удару
  assert.equal(await s.text(GO), 'Ударить: Длинный меч');
  await s.tap(cell('Холм'));
  assert.equal(await s.text(GO), 'Пробудить руну: холм');
  await s.tap('.drawer .as-row');
  assert.equal(await s.text(TITLE), 'Куда вырезать руну');
  await s.fits();
  assert.match(await s.text(cell('Ручной топор')), /руна сейчас здесь/);
  assert.equal(await s.shown(GO), 0, 'ничего не выбрано: кнопки нет, строка под ней говорит, что нажать');
  await s.tap(cell('Длинный меч'));
  assert.match(await s.text(cell('Длинный меч')), /станет холм/);
  assert.match(await s.text(cell('Ручной топор')), /станет огонь/);
  assert.equal((await s.hero()).state.runes, undefined, 'до кнопки ничего не поменялось');
  assert.equal(await s.text(GO), 'Поменять руны местами');
  await s.tap(GO);
  assert.equal(await s.text(TITLE), 'Руны');
  assert.match(await s.text('.drawer .as-row'), /Длинный меч/);
  const { runes } = (await s.hero()).state;
  assert.deepEqual([runes['hill-rune'], runes['fire-rune']], ['k1', 'k3']);
  await s.tap(GO);
  assert.equal(await s.page.locator(`${BAR} .ow-rune.is-on`).count(), 1);
  await s.done();
});

test('Всплеск дикости: следом за Яростью открывается сам; из двух исходов берут один, лист говорит, что уже учёл', async () => {
  const s = await open(wildHero(14));
  assert.equal(await s.shown(BAR), 0, 'до Ярости полосы нет');
  await s.tap(`.sheet-pane ${act('rage')}`);
  await s.tap(GO);
  await s.page.locator(`${TITLE}:has-text("Всплеск дикости")`).waitFor();
  assert.match(await s.text(GO), /^Бросить 2к8/, 'та же кнопка, что у всех бросков');
  await s.fits();
  await s.done();

  const h = wildHero(14);
  h.state.act = [{ id: 'rage', src: 'act', left: '1 min' }, { id: 'barbarian-wild-surge', src: 'act', opts: { rows: ['barb-surge-6', 'barb-surge-1'] } }];
  h.state.res = { rage: 1, 'barbarian-wild-surge': 1 };
  const t = await open(h);
  assert.match(await t.text(BAR), /выберите один/);
  await t.tap(BAR);
  assert.match(await t.text(GO), /Выберите исход/);
  assert.ok(await t.page.locator(GO).first().isDisabled(), 'пока не отмечено, кнопка тусклая');
  await t.tap('.drawer .as-row:has-text("Защитные огни")');
  await t.fits();
  await t.tap(GO);
  assert.match(await t.text('.drawer'), /Защитные огни.*Уже учтено.*класс доспеха стал на 1 больше.*Сделайте сами/i);
  assert.ok((await t.hero()).state.act.some((/** @type {any} */ x) => x.id === 'barb-surge-6'));
  assert.match(await t.text(BAR), /Защитные огни/);
  await t.done();
});

test('Чужая тень: поймать, надеть, снять одной плиткой; запись о ней осталась в «Отыгрыше»', async () => {
  const s = await open(shadeHero());
  const tile = `.sheet-pane ${act('mantle-of-whispers-capture')}`;
  assert.match(await s.text(tile), /Чужая тень пока не поймана/);
  assert.equal(await s.shown(`.sheet-pane ${act('mantle-of-whispers')}`), 0);
  await s.tap(tile);
  await s.fits();
  await s.vis('.drawer input').fill('Капитан стражи');
  await s.tap(GO);
  assert.match(await s.text(tile), /Капитан стражи/);
  await s.tap(tile);
  await s.vis('.drawer textarea').fill('Любит сына');
  assert.equal(await s.text(GO), 'Надеть облик');
  await s.tap(GO);
  assert.deepEqual((await s.hero()).state.shades, [{ n: 'Капитан стражи', know: 'Любит сына' }]);
  await s.tap(tile);
  assert.equal(await s.text(GO), 'Снять облик');
  await s.tap(GO);
  assert.match(await s.text(tile), /пока не поймана/);
  const h = await s.hero();
  await s.done();

  const t = await open(h, 'talk');
  assert.match(await t.text('.shade-talk'), /Чужой облик.*Капитан стражи.*было раньше.*Любит сына/i);
  await t.tap('.shade-talk .as-row');
  await t.tap('.drawer .go-soft');
  assert.equal((await t.hero()).state.shades, undefined, 'запись убрали');
  await t.done();
});

test('«Засада» предлагается прямо под броском Скрытности и инициативы, к другой проверке её нет', async () => {
  const h = maneuverHero(7);
  h.build.lv[2].picks.maneuvers = ['ambush', 'parry', 'rally'];
  const s = await open(h);
  const offer = () => s.page.locator('.r2-zone .tb-more-i', { hasText: 'Засада' });
  for (const [sel, has] of /** @type {[string, boolean][]} */ ([['.side-r[data-skill="insight"]', false], ['.side-r[data-skill="stealth"]', true], ['.side-r.is-init', true]])) {
    await s.page.reload();
    await waitReady(s.page);
    await s.page.evaluate(() => {
      const t = /** @type {Element} */ (document.elementFromPoint(40, 300)), at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 300 });
      t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
      t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
    });
    await s.page.locator('.side-layer.is-open').waitFor();
    await s.page.locator(sel).first().click();
    if (await s.page.locator('.r3-go').filter({ visible: true }).count()) await s.page.locator('.r3-go').filter({ visible: true }).last().click();
    await s.page.locator('.r2-res.is-shown').waitFor();
    await s.page.waitForTimeout(500);
    assert.equal(await offer().count(), has ? 1 : 0, sel);
    if (!has) continue;
    const was = (await s.hero()).log.findLast((/** @type {any} */ e) => e.nat !== undefined);
    await offer().click();
    await s.page.locator('.r2-zone .tb-apply').click();
    await s.page.waitForFunction((id) => { const l = /** @type {any} */ (window).APP_SHEET.journal.hero.log; return l.at(-1).of === 'man-ambush' && l.find((/** @type {any} */ x) => x.id === id).re; }, was.id);
    const log = (await s.hero()).log;
    assert.equal(log.find((/** @type {any} */ e) => e.id === was.id).total, was.total + log.at(-1).total, sel);
  }
  await s.done();
});
