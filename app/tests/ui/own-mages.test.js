// Маги: знамение, чародейство, луна, воззвания, книга (показ одобрен Алексеем 2026-12-25: «Да, переносить все»):
//  — что нужно в бою, стоит полосой или плиткой на «Бое»; что читают заранее, стоит плиткой в «Запасах»; второй плитки
//    того же дела нигде нет;
//  — число знамения выбирают до броска, поставленное можно вернуть; в окне броска оно названо знамением, а не помехой;
//  — «Чародейство» одно вместо двух умений: единицы и ячейки перетаскивают друг в друга, предел запаса;
//  — луна: смотреть можно любую фазу, меняет кнопка; до 6 уровня смены среди дня нет, и окно говорит почему;
//  — воззвания показывают только взятое; тонкая книга без поиска, толстая листается.
// Всё на самом узком телефоне: страница и окна не шире экрана.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { omenHero, sorcHero, lockHero } from '../helpers/feature-heroes.js';
import { openRight, openSpellBook } from '../helpers/magic.js';
import { WIZ20 } from '../../samples/wiz20.js';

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
  const text = async (/** @type {string} */ s) => (await vis(s).innerText()).replace(/\u00ad/g, '').replace(/\s+/g, ' ');
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  const shown = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).count();
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, text, state, shown, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const act = (/** @type {string} */ id) => `.ft-card[data-act="${id}"]`;
const BAR = '.sheet-pane .ps-bar', GO = '.drawer .use-btn';

test('Знамение: полоса вместо плиток, число ставят до броска и могут вернуть', async () => {
  const s = await open(omenHero());
  assert.equal(await s.shown(BAR), 1);
  assert.match(await s.text(BAR), /^Знамение .*17.*4/);
  for (const id of ['portent', 'portent-self', 'portent-roll']) assert.equal(await s.shown(act(id)), 0, `${id}: своей плитки нет`);
  await s.tap(BAR);
  assert.equal(await s.text('.drawer-title'), 'Знамение');
  await s.narrow();
  // не выбрали число: кнопка говорит, что сделать, и ничего не тратит
  assert.equal(await s.text(GO), 'Выберите число');
  assert.ok(await s.vis(GO).isDisabled(), 'и нажать её ещё нельзя: тусклая');
  assert.deepEqual((await s.state()).dice.portent, [17, 4]);
  await s.tap('.drawer .so-it:has-text("низкое")');
  assert.equal(await s.text(GO), 'Поставить 4 на мой бросок');
  await s.tap(GO);
  assert.equal(await s.shown('.drawer'), 0, 'применили, окно закрылось');
  assert.match(await s.text(BAR), /4 ждёт вашего броска/);
  // передумали: число снова в запасе
  await s.tap(BAR);
  await s.tap('.drawer .ow-back');
  assert.deepEqual([...(await s.state()).dice.portent].sort((a, b) => a - b), [4, 17]);
  // чужому броску число просто уходит
  await s.tap('.drawer .so-it:has-text("высокое")');
  await s.tap('.drawer .mode-sw-b[data-mode="you"]');
  assert.equal(await s.text(GO), 'Отдать 17 чужому броску');
  await s.tap(GO);
  assert.deepEqual((await s.state()).dice.portent, [4]);
  await s.done();
});

test('Знамение в карточке удара: сказано, что 17 встанет вместо кубика, а не «помеха»', async () => {
  const s = await open(omenHero());
  await s.tap(BAR);
  await s.tap('.drawer .so-it:has-text("высокое")');
  await s.tap(GO);
  await s.tap('.sheet-pane .ft-card:has-text("Боевой посох")');
  const t = await s.text('.drawer');
  // кубик не полетит: кнопка броска так и говорит (2026-12-25)
  assert.match(await s.text('.drawer .r3-go'), /Поставить 17\s\+\s2/);
  assert.match(t, /число знамения вместо к20/);
  assert.doesNotMatch(t, /помеха на следующую/);
  await s.done();
});

test('Знамение: числа ещё не брошены, окно предлагает бросить', async () => {
  const s = await open(omenHero(14, null));
  assert.match(await s.text(BAR), /ещё не брошено/);
  await s.tap(BAR);
  assert.equal(await s.text(GO), 'Бросить знамения');
  await s.tap(GO);
  await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.dice?.portent?.length === 3);
  await s.done();
});

const FIELD = '.drawer.is-in .sb-field', ROW = (/** @type {number} */ l) => `.drawer.is-in .sb-row[data-lvl="${l}"]`;
/** Протащить одно на другое, как палец. @param {any} s @param {string} from @param {string} to */
async function drag(s, from, to) {
  const mid = async (/** @type {string} */ sel) => { const b = await s.page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const [x0, y0] = await mid(from), [x1, y1] = await mid(to), cdp = await s.page.context().newCDPSession(s.page);
  const touch = (/** @type {string} */ type, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', x0, y0);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await s.page.waitForTimeout(16); }
  await touch('touchEnd');
}
/** Дождаться запаса единиц. @param {any} s @param {number} n */
const points = (s, n) => s.page.waitForFunction((/** @type {number} */ k) => (/** @type {any} */ (window).APP_SHEET.journal.hero.state.res?.['sorcery-points'] || 0) === k, n);

test('Чародейство: одна плитка, единицы и ячейки перетаскивают друг в друга, лишнее не пропадает молча', async () => {
  const s = await open(sorcHero(10));
  assert.equal(await s.shown(act('slot-to-points')), 1);
  assert.equal(await s.shown(act('points-to-slot')), 0, 'второй плитки нет');
  assert.match(await s.text(act('slot-to-points')), /Чародейство/);
  await s.tap(act('slot-to-points'));
  assert.equal(await s.text('.drawer-title'), 'Чародейство');
  assert.equal(await s.shown('.drawer-title .cost-bonus'), 1, 'знак бонусного действия стоит у названия');
  assert.equal(await s.shown('.drawer .sb .cost'), 0, 'и больше нигде в окне');
  await s.narrow();
  // ячейка III круга на звёзды: три единицы, окно осталось для следующего обмена
  await drag(s, ROW(3), FIELD);
  await points(s, 2);
  let st = await s.state();
  assert.equal(st.slots.used[3], 1);
  assert.equal(await s.shown('.drawer'), 1);
  // свободно две единицы: вторая ячейка III круга даст только их, и окно говорит об этом до обмена
  await s.tap(ROW(3));
  assert.match(await s.text('.drawer .sb-say'), /пропад/);
  await s.tap(ROW(3));
  // обратно: звёзды на II круг
  await drag(s, FIELD, ROW(2));
  await points(s, 5);
  st = await s.state();
  assert.equal(st.slots.extra?.[2], 1, 'II круг стоит три единицы');
  // звёзд не хватает: обмена нет, слова говорят, сколько нужно
  await drag(s, FIELD, ROW(5));
  assert.match(await s.text('.drawer .sb-say'), /V круг стоит 7 единиц, а у вас 5/);
  assert.equal((await s.state()).slots.extra?.[5] || 0, 0);
  // метамагия внизу: только взятая
  assert.equal(await s.page.locator('.drawer .as-row').count(), 2);
  await s.done();
});

test('Чародейство: обмен двумя нажатиями; в бою окно уходит само, бонусное действие потрачено', async () => {
  let s = await open(sorcHero(10));
  await s.tap(act('slot-to-points'));
  await s.tap(FIELD);
  await s.tap(ROW(1));
  await points(s, 7);
  assert.equal(await s.shown('.drawer'), 1, 'вне боя окно ждёт следующего обмена');
  await s.done();
  s = await open({ ...sorcHero(10), state: { ...sorcHero(10).state, turn: { me: true, round: 1, used: {} } } });
  await s.tap(act('slot-to-points'));
  await s.tap(ROW(2));
  await s.tap(FIELD);
  await points(s, 3);
  await s.page.waitForFunction(() => !document.querySelector('.drawer.is-in'));
  assert.equal(!!(await s.state()).turn.used.bonus, true, 'бонусное действие этого хода потрачено');
  await s.done();
});

test('Чародейство из «Запасов»: тот же обмен, а внизу можно поправить руками', async () => {
  const s = await open(sorcHero(10), 'char');
  await s.tap('.foot-stocks');
  await s.tap('.drawer .p2-st[data-res="sorcery-points"]');
  assert.equal(await s.text('.drawer-title'), 'Чародейство');
  assert.equal(await s.shown('.drawer .sb'), 1, 'обмен на месте');
  assert.match(await s.text('.drawer'), /Поправить/);
  await s.done();
});

test('Луна: полоса, смена фазы за единицу; до 6 уровня фаза на весь день', async () => {
  const s = await open(sorcHero(6, 'lunar-sorcery', 0, 'full'));
  assert.match(await s.text(BAR), /Луна Полнолуние/);
  await s.tap(BAR);
  await s.narrow();
  assert.equal(await s.shown(GO), 0, 'нынешнюю фазу менять не на что');
  assert.match(await s.text('.drawer'), /Щит/);
  await s.tap('.drawer .so-it:has-text("Полумесяц")');
  assert.match(await s.text('.drawer'), /иллюзии и преобразования/);
  assert.equal(await s.text(GO), 'Сменить на полумесяц');
  await s.tap(GO);
  const st = await s.state();
  assert.equal(st.modes['lunar-phase'], 'crescent');
  assert.equal(st.res['sorcery-points'], 1);
  assert.match(await s.text(BAR), /Полумесяц/);
  await s.done();

  const low = await open(sorcHero(3, 'lunar-sorcery', 0, 'full'));
  await low.tap(BAR);
  await low.tap('.drawer .so-it:has-text("Новолуние")');
  assert.equal(await low.shown(GO), 0);
  assert.match(await low.text('.drawer'), /после долгого отдыха, а с 6 уровня/);
  await low.done();
});

test('Луна 20 уровня: свет и феномен живут в окне луны, а не лишними плитками «Боя»', async () => {
  const s = await open(sorcHero(20, 'lunar-sorcery', 0, 'full'));
  for (const id of ['lunar-empowerment-light', 'lunar-phenomenon-full']) assert.equal(await s.shown(`.sheet-pane ${act(id)}`), 0, id);
  await s.tap(BAR);
  for (const id of ['lunar-empowerment-light', 'lunar-phenomenon-full']) assert.equal(await s.page.locator(`.drawer ${act(id)}`).count(), 1, id);
  await s.done();
});

test('Воззвания: в «Запасах», только взятое, строка открывает описание', async () => {
  const s = await open(lockHero(), 'char');
  await s.tap('.foot-stocks');
  await s.tap('.drawer .p2-st:has-text("Воззвания")');
  await s.narrow();
  assert.equal(await s.page.locator('.drawer .as-row').count(), 3, 'договор и два воззвания');
  const t = await s.text('.drawer');
  assert.match(t, /Мучительный взрыв работает само/);
  assert.match(t, /Маска многих лиц применяете вы/);
  await s.tap('.drawer .as-row:has-text("Маска многих лиц")');
  assert.equal(await s.text('.drawer-title'), 'Маска многих лиц');
  await s.done();
});

test('Книга: тонкая без поиска, толстая листается и ищет; в правой шторке её нет', async () => {
  const s = await open(omenHero());
  await openSpellBook(s.page, 1);
  await s.narrow();
  assert.equal(await s.page.locator('.drawer .bk-nav, .drawer .fld-q').count(), 0);
  assert.deepEqual(await s.page.locator('.drawer .bk-page.is-l .bk-ln').evaluateAll((x) => x.map((e) => /** @type {HTMLElement} */ (e).dataset.spell)), ['magic-missile', 'shield']);
  await s.done();

  // средняя: круг не вошёл в разворот, поиска ещё нет, а стрелки есть, и ни одна запись не потерялась
  const h = omenHero(), all = ['alarm', 'burning-hands', 'detect-magic', 'disguise-self', 'feather-fall', 'find-familiar', 'identify', 'mage-armor', 'magic-missile', 'shield', 'sleep'];
  h.state.book.wizard = all;
  const m = await open(h);
  await openSpellBook(m.page, 1);
  assert.equal(await m.page.locator('.drawer .fld-q').count(), 0);
  /** @type {string[]} */
  const got = [];
  for (let i = 0; i < 9; i++) {
    got.push(...await m.page.locator('.drawer .bk-page:not(.is-probe) .bk-ln').evaluateAll((x) => x.map((e) => String(/** @type {HTMLElement} */ (e).dataset.spell))));
    if (!/разворот/.test(await m.text('.drawer .bk-nav')) || got.length >= all.length) break;
    await m.tap('.drawer .bk-turn >> nth=-1');
  }
  assert.deepEqual([...got].sort(), all);
  await m.done();

  const t = await open(WIZ20);
  await openSpellBook(t.page, 1);
  await t.narrow();
  const first = await t.text('.drawer .bk-open');
  assert.match(await t.text('.drawer .bk-nav'), /разворот 1 из/);
  await t.tap('.drawer .bk-turn >> nth=-1');
  assert.notEqual(await t.text('.drawer .bk-open'), first);
  // запись не режется низом страницы ни на одном развороте круга
  const cut = await t.page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer .bk-open')).getBoundingClientRect(); return [...document.querySelectorAll('.drawer .bk-page:not(.is-probe) .bk-ln')].filter((x) => x.getBoundingClientRect().bottom > b.bottom).length; });
  assert.equal(cut, 0);
  await t.page.locator('.drawer .fld-q').fill('огненный шар');
  assert.match(await t.text('.drawer .bk-open'), /Огненный шар/);
  await t.page.locator('.drawer-close').last().tap();
  await t.page.waitForTimeout(400);
  await openRight(t.page);
  assert.equal(await t.page.locator('.mg2 [data-page="book"]').count(), 0);
  await t.done();
});

test('В чужом теле (Истинное превращение): полос умений, которых в нём нет, на листе не бывает, запасы открываются', async () => {
  for (const hero of [omenHero(14), sorcHero(14, 'lunar-sorcery', 0, 'full'), lockHero(5)]) {
    hero.state.form = { id: 'mammoth', via: 'true-polymorph', hp: { cur: 60, temp: 0 }, left: '1 h' };
    hero.state.conc = { id: 'true-polymorph' };
    const s = await open(hero);
    assert.equal(await s.shown(BAR), 0, hero.who.name);
    if (await s.shown('.foot-stocks')) {
      await s.tap('.foot-stocks');
      const n = await s.page.locator('.drawer .p2-st').count();
      for (let i = 0; i < n; i++) {
        await s.page.locator('.drawer .p2-st').nth(i).tap();
        await s.page.waitForTimeout(300);
        assert.ok((await s.text('.drawer-title')).length > 1);
        await s.tap('.drawer-up');
      }
    }
    await s.done();
  }
});
