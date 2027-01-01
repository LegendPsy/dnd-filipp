// Окно применения версии 2.0 (Алексей 2026-12-23: «когда я начинаю использовать что-то, например заклинание Палящий луч,
// то всё должно постоянно на одном экране сохранять всё, что связано с этим заклинанием… не должно быть так, что ты
// используешь что-то для усиления броска, а потом у тебя всё закрывается… если ты не завершил применение, а ты нажал
// на закрыть, то нужно предупредить… не должно быть так, что две кнопки на экране делают одно и то же… плитки везде
// должны быть одинаковые»). Код: engine/ui/roll2.js (окно), engine/ui/sheet.js (память кубиков, «Отменить всё»),
// engine/ui/tabs/fight.js (шаги атаки, лучей, заклинаний и умений).
// С 2026-12-25 бросок начинается прямо с карточки описания («Бросить 1к20 + 7»), а окно держит карточку в руке: шапка с
// плиткой и шагами внутри неё. Лучи и вместе, и по одному разбирают по одному: карточка всегда про один луч.
//  — от нажатия до урона одно окно: оно ни разу не закрывается, карточка под ним не нужна;
//  — у каждого дела на экране одна кнопка; «Готово» одно и появляется только в конце (рядом «Отменить всё»: нажали не то);
//  — закрыть незаконченное нельзя молча: вопрос «Продолжить / Отменить всё / Оборвать здесь»;
//  — «Отменить всё» возвращает потраченное, кубики после него ложатся теми же числами;
//  — усиление броска окно не закрывает и чужих кубиков не трогает: у каждого луча свой кубик;
//  — сверху та же плитка, что на «Бое»; всё помещается на всех телефонах;
//  — так же идут дела призванных существ и вещи из сумки (зелье, палочка с зарядами): после «Готово»
//    закрывается и шторка вещи (Алексей 2026-12-23), после «Отменить всё» она остаётся на месте.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, openTab, closedItself } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/**
 * Кубики ядра по заказу: 'mid' — без 1 и 20 (к20 даёт 11, 12, 13…), 'crit' — всегда наибольшее.
 * @param {import('playwright').BrowserContext} ctx @param {'mid'|'crit'} how
 */
const fixDice = (ctx, how) => ctx.addInitScript((/** @type {string} */ how) => {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = how === 'crit' ? 19 : 10 + (k++ % 7);
    return a;
  };
}, how);

/** @param {import('playwright').Page} page @returns {Promise<number>} сколько раз кубики уже легли */
const lands = (page) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);

/**
 * Дождаться нового итога: кубики легли ещё раз после `was`. Ждём до полутора минут: у машины GitHub нет видеокарты,
 * девять кубиков «Огненного шара» она рисует по 2–3 кадра в секунду, и обычный бросок летит там 10–15 секунд, а
 * изредка дольше прежних 30 (ночная проверка 2026-12-31). @param {import('playwright').Page} page @param {number} was
 */
async function landed(page, was) {
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, was, { timeout: 90000 });
}

/** Кубик в руке («Бросаю сам») — нажать по полю, рука бросает сама. @param {import('playwright').Page} page */
async function throwDice(page) {
  await page.waitForFunction(() => {
    const t = /** @type {any} */ (window).APP_TRAY;
    return t?.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in');
  }, null, { timeout: 15000 });
  const st = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.r2-stage').boundingBox());
  await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.8);
}

/** Числа кубиков на листе по порядку. @param {import('playwright').Page} page @returns {Promise<number[]>} */
const diceValues = (page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.map((/** @type {any} */ d) => d.value));

/**
 * Ответ про луч на карточке. Карточка сменила луч, и четверть секунды ответа не ждёт: второе касание того же нажатия
 * не отвечает и про следующий. @param {import('playwright').Page} page @param {'Попал'|'Мимо'} word
 */
async function answer(page, word) {
  await page.waitForTimeout(300);
  await page.locator('.r2-foot .r2-step', { hasText: word }).click();
}

/** Ответ мастера про луч: коснуться его кубика (числа), потом «Попал» или «Мимо». @param {import('playwright').Page} page @param {number} k @param {boolean} hit */
async function say(page, k, hit) {
  await page.locator('.r2-row .r2-row-t').nth(k - 1).click();
  await page.locator('.r2-zone', { hasText: `Луч ${k}: назовите мастеру` }).waitFor();
  await answer(page, hit ? 'Попал' : 'Мимо');
}

/** Слова у дорожки шагов: что с каждым лучом. @param {import('playwright').Page} page */
const track = (page) => page.locator('.r2-track .st-node').allInnerTexts().then((t) => t.map((x) => x.replace(/\s+/g, ' ').trim()));

/** Удар оружием с карточки на «Бое». @param {import('playwright').Page} page */
async function strike(page) {
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow .r3-go').click();
}

/** Подписи кнопок внизу окна. @param {import('playwright').Page} page */
const foot = (page) => page.locator('.r2-foot .r2-btn').allInnerTexts();

/** Окно и карточка под ним ушли. @param {import('playwright').Page} page */
async function allClosed(page) {
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
}

/** Сколько ячеек II круга потрачено. @param {import('playwright').Page} page */
const spent2 = (page) => page.locator('.ft-slotbar .tk-slot >> nth=1 >> .pip.is-spent').count();

/**
 * Страница листа в версии 2.0. @param {{hero?: string, roll?: 'auto'|'self', phone?: any, dice?: 'mid'|'crit', insp?: boolean}} [o] insp — у героя есть вдохновение
 */
async function open(o = {}) {
  const ctx = await browser.newContext({ ...(o.phone || SE).options, hasTouch: true });
  if (o.dice) await fixDice(ctx, o.dice);
  if (o.insp) {
    const h = /** @type {any} */ (structuredClone(FIXTURE.hero));
    h.state.insp = 1;
    await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  }
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?${o.hero ? `hero=${o.hero}&` : ''}tab=fight&roll=${o.roll || 'auto'}`);
  await waitReady(page);
  return { ctx, page, errors };
}

/** «Палящий луч» ячейкой II круга: три луча. @param {import('playwright').Page} page @param {'all'|'one'} [way] */
async function castRays(page, way = 'all') {
  const n = await lands(page);
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.locator(way === 'all' ? '.drawer .r3-all' : '.drawer .r3-go').click();
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
}

/**
 * Ничего не наезжает и не мельчит в окне применения: шапка, итог, панель, кнопки, вопрос при закрытии.
 * @param {import('playwright').Page} page @param {string} at
 */
async function fits(page, at) {
  // карточка поднимается из руки за треть секунды: меряем, когда она встала
  await page.waitForFunction(() => {
    const w = /** @type {any} */ (window), t = /** @type {Element} */ (document.querySelector('.r2-panel')).getBoundingClientRect().top;
    const same = w.PANEL_TOP === t; w.PANEL_TOP = t; return same;
  }, null, { polling: 120, timeout: 5000 });
  const m = await page.evaluate(() => {
    const box = (/** @type {Element|null} */ e) => {
      const r = /** @type {Element} */ (e).getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width };
    };
    const q = (/** @type {string} */ s) => document.querySelector(s);
    const shown = (/** @type {Element} */ e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const quit = /** @type {HTMLElement} */ (q('.r2-quit'));
    return {
      vw: innerWidth, vh: innerHeight,
      head: box(q('.r2-head')), panel: box(q('.r2-panel')), foot: box(q('.r2-foot')), dock: box(q('.r2-dock')), zone: box(q('.r2-zone')),
      tile: q('.r2-tile .ft-card') ? box(q('.r2-tile .ft-card')) : box(q('.r2-title')),
      res: box(q('.r2-res')), rows: [...document.querySelectorAll('.r2-row')].map(box),
      taps: [...document.querySelectorAll('.r2-foot .r2-btn, .r2-x, .r2-dock button, .r2-quit-b')].filter(shown).map((b) => ({ ...box(b), n: (b.textContent || b.className).trim().slice(0, 24) })),
      small: [...document.querySelectorAll('.r2-stage *, .r2-dock *, .r2-foot *, .r2-quit *')].filter((n) => n.children.length === 0 && (n.textContent || '').trim() && shown(n) && parseFloat(getComputedStyle(n).fontSize) < 11).map((n) => (n.textContent || '').trim().slice(0, 20)),
      cut: [...document.querySelectorAll('.r2-foot .r2-btn')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => (b.textContent || '').trim()),
      quit: quit.hidden ? null : box(q('.r2-quit-card')),
    };
  });
  assert.ok(m.tile.left >= 0 && m.tile.right <= m.vw + 1 && m.tile.h >= 14, `${at}: плитка (или имя дела) в шапке целиком на экране`);
  assert.ok(m.tile.bottom <= m.head.bottom + 1, `${at}: шапка не вылезает за свою строку`);
  assert.ok(m.head.top >= m.panel.top && m.head.bottom <= m.panel.bottom, `${at}: шапка внутри карточки в руке`);
  for (const r of m.rows) assert.ok(r.top >= 0 && r.bottom <= m.panel.top + 1 && r.left >= 0 && r.right <= m.vw + 1, `${at}: строка броска на листе над карточкой (${Math.round(r.top)}…${Math.round(r.bottom)}, панель с ${Math.round(m.panel.top)})`);
  if (!m.rows.length) assert.ok(m.res.bottom <= m.panel.top + 1, `${at}: итог не заходит на панель`);
  assert.ok(m.panel.bottom <= m.vh + 1 && m.foot.bottom <= m.vh + 1, `${at}: панель и кнопки целиком на экране`);
  assert.ok(m.dock.h === 0 || (m.dock.top >= m.zone.bottom - 1 && m.dock.bottom <= m.foot.top + 1), `${at}: шаг стоит между зоной усилений и кнопками`);
  assert.deepEqual(m.small, [], `${at}: текста мельче 11 точек нет`);
  assert.deepEqual(m.cut, [], `${at}: подписи кнопок не обрезаны`);
  for (const b of m.taps) {
    assert.ok(b.h >= 44 && b.w >= 44, `${at}: «${b.n}» не меньше 44 точек (${Math.round(b.w)}×${Math.round(b.h)})`);
    assert.ok(b.left >= 0 && b.right <= m.vw + 1, `${at}: «${b.n}» целиком на экране`);
  }
  if (m.quit) assert.ok(m.quit.top >= 0 && m.quit.bottom <= m.vh && m.quit.left >= 0 && m.quit.right <= m.vw, `${at}: вопрос целиком на экране`);
}

test('«Палящий луч»: от нажатия до урона одно окно, у каждого дела одна кнопка, «Готово» только в конце', async () => {
  const { ctx, page, errors } = await open({ dice: 'mid' });
  // окно ни разу не закрывалось: следим за ним с первой же секунды
  await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    w.USE_CLOSED = 0;
    new MutationObserver(() => {
      const l = /** @type {HTMLElement|null} */ (document.querySelector('.r2-layer'));
      if (l && w.USE_SEEN && (l.hidden || l.classList.contains('is-leaving'))) w.USE_CLOSED++;
      if (l && !l.hidden && l.classList.contains('is-open')) w.USE_SEEN = true;
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  });
  const tileOn = page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]');
  const fightTile = { n: await tileOn.locator('.ft-card-nm').innerText(), h: await tileOn.locator('.ft-card-h').innerText() };

  await tileOn.click();
  // порядок карточки один (каталог, ОК-1): плашки, текст, круг ячейки, «Помеха | Преимущество», кнопка дела
  assert.equal(await page.locator('.drawer .use-btn').count(), 1);
  assert.match(await page.locator('.drawer .r3-go').innerText(), /Бросить луч 1\s*1к20\s\+\s\d+/, 'кнопка говорит, что полетит');
  assert.equal((await page.locator('.drawer .r3-all').innerText()).trim(), 'Все вместе');
  await page.locator('.drawer-close').click();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  await castRays(page);
  // сверху та же плитка, что на «Бое»
  const top = page.locator('.r2-tile .ft-card[data-atk="scorching-ray"]');
  assert.equal(await top.locator('.ft-card-nm').innerText(), fightTile.n);
  assert.equal(await top.locator('.ft-card-h').innerText(), fightTile.h, 'подпись плитки та же, что на «Бое»');
  // дорожка лучей: у каждого свой кружок
  assert.equal(await page.locator('.r2-track .st-node').count(), 3);
  assert.match(await page.locator('.r2-track .st-node.is-now').first().innerText(), /1\s*атака/);
  // три луча; пока мастер не сказал, ни у одного ответа нет (Алексей 2026-12-23: «сразу отмечено мимо… никто не спрашивал»)
  assert.equal(await page.locator('.r2-row').count(), 3);
  assert.deepEqual(await track(page), ['1 атака', '2 атака', '3 атака'], 'заранее ничего не отмечено');
  // карточка про один луч: его число и его «Попал / Мимо»; про все сразу — отдельной строкой
  assert.match(await page.locator('.r2-zone').innerText(), /Луч 1: назовите мастеру\s*\d+/);
  assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
  assert.deepEqual(await page.locator('.r2-dock button:visible').allInnerTexts(), ['Попали все', 'Все мимо']);
  assert.equal(await page.locator('.r2-panel:not(.r3-ghost) .r2-x').isVisible(), true, 'крестик есть, пока применение не закончено');
  // карточка под окном не нажимается: всё применение здесь
  assert.equal(await page.evaluate(() => !!document.elementFromPoint(innerWidth - 30, innerHeight / 2)?.closest('.r2-layer')), true);
  await fits(page, 'лучи');

  // попали первый и третий: после ответа карточка сама переходит к следующему лучу
  await answer(page, 'Попал');
  assert.match(await page.locator('.r2-zone').innerText(), /Луч 2: назовите мастеру/);
  assert.deepEqual(await page.locator('.r2-dock button:visible').allInnerTexts(), ['Остальные попали', 'Остальные мимо']);
  await answer(page, 'Мимо');
  assert.match(await page.locator('.r2-zone').innerText(), /Луч 3: назовите мастеру/);
  assert.equal(await page.locator('.r2-dock button:visible').count(), 0, 'остался один луч: говорить про «остальные» нечего');
  await answer(page, 'Попал');
  assert.deepEqual(await track(page), ['1 попал', '2 мимо', '3 попал']);
  assert.deepEqual(await foot(page), ['Бросить урон 2 лучей']);
  await fits(page, 'лучи отмечены');
  // ошиблись с ответом: касание кубика луча открывает его снова
  await say(page, 2, true);
  assert.deepEqual(await track(page), ['1 попал', '2 попал', '3 попал']);
  await say(page, 2, false);
  assert.deepEqual(await foot(page), ['Бросить урон 2 лучей']);

  // закрыть незаконченное молча нельзя
  await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
  assert.deepEqual(await page.locator('.r2-quit-b').evaluateAll((xs) => xs.map((x) => (x.querySelector('b') || x).textContent)), ['Продолжить применение', 'Отменить всё', 'Оборвать здесь']);
  assert.match(await page.locator('.r2-quit-card').innerText(), /Применение не закончено[\s\S]*«Палящий луч»/);
  await fits(page, 'вопрос');
  await page.locator('.r2-quit-stay').click();
  assert.equal(await page.locator('.r2-quit').isHidden(), true);
  assert.equal(await page.locator('.r2-layer.is-open.is-use').count(), 1, 'применение продолжается');

  // урон в том же окне
  const n = await lands(page);
  await page.locator('.r2-foot .r2-step', { hasText: 'Бросить урон 2 лучей' }).click();
  await landed(page, n);
  assert.equal(await page.locator('.r2-track .st-node.is-done').count(), 3, 'все лучи пройдены');
  assert.match(await page.locator('.r2-track .st-node').nth(1).innerText(), /мимо/);
  assert.equal(await page.locator('.r2-row').count(), 2, 'урон двух попавших лучей');
  assert.equal((await page.locator('.r2-total-l').innerText()).trim(), 'Всего');
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово'], 'в конце закрывает одна кнопка; рядом «Отменить всё» на случай, если нажали не то');
  assert.equal(await page.locator('.r2-panel:not(.r3-ghost) .r2-x').isHidden(), true, 'крестика рядом с «Готово» нет: закрывает одна кнопка');
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).USE_CLOSED), 0, 'окно ни разу не закрывалось по пути');
  await fits(page, 'урон');

  // ни одна подпись кнопки в окне не повторяется
  const labels = (await page.locator('.r2-layer button:visible').allInnerTexts()).map((x) => x.trim()).filter(Boolean);
  assert.equal(new Set(labels).size, labels.length, `кнопки не повторяются: ${labels.join(' | ')}`);

  await page.locator('.r2-done').click();
  await allClosed(page);
  assert.equal(await spent2(page), 1, 'ячейка II круга потрачена');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('усиление одного луча окно не закрывает и чужих кубиков не трогает; «Отменить всё» возвращает ячейку, кубики те же', async () => {
  const { ctx, page, errors } = await open({ dice: 'mid', insp: true });
  await castRays(page);
  const first = await diceValues(page);
  assert.equal(first.length, 3);
  const rows = () => page.locator('.r2-row').allInnerTexts().then((t) => t.map((x) => x.replace(/\s+/g, ' ')));
  const was = await rows();

  // вдохновение (правило мастера: переброс) ко второму лучу: летит один кубик, остальные лежат как лежали
  let n = await lands(page);
  await page.locator('.r2-row .r2-row-t').nth(1).click();
  await page.locator('.r2-zone .tb-item', { hasText: 'Вдохновение' }).click();
  await page.locator('.r2-zone .tb-apply').click();
  await landed(page, n);
  assert.equal(await page.locator('.r2-layer.is-open.is-use').count(), 1, 'окно применения на месте');
  assert.equal((await diceValues(page)).length, 3, 'на столе три кубика');
  const now = await rows();
  assert.equal(now[0], was[0], 'первый луч не изменился');
  assert.equal(now[2], was[2], 'третий луч не изменился');
  assert.notEqual(now[1], was[1], 'у второго новое число');
  assert.deepEqual(await track(page), ['1 атака', '2 атака', '3 атака'], 'ответы по лучам ждут, как ждали');
  assert.match(await page.locator('.r2-zone').innerText(), /Луч 2: назовите мастеру/, 'карточка всё ещё про второй луч');

  // «Отменить всё»: ячейка вернулась, окно и карточка ушли
  assert.equal(await spent2(page), 1);
  await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
  await page.locator('.r2-quit-undo').click();
  await allClosed(page);
  assert.equal(await spent2(page), 0, 'ячейка вернулась');

  // те же лучи по одному: у каждого луча его прежний кубик (а не один и тот же у всех и не чужой)
  await castRays(page, 'one');
  assert.deepEqual(await diceValues(page), [first[0]], 'первый луч лёг тем же числом');
  for (const k of [1, 2]) {
    n = await lands(page);
    await page.locator('.r2-foot .r2-btn', { hasText: 'Мимо' }).click();
    // следующий луч сам не летит: сначала то, что решают до него, и своя кнопка
    assert.match(await page.locator('.r2-foot .r3-go').innerText(), new RegExp(`Бросить луч ${k + 1}`));
    await page.locator('.r2-foot .r3-go').click();
    await landed(page, n);
    assert.ok(k === 1 || (await diceValues(page))[0] === first[k], `луч ${k + 1} лёг своим прежним числом`);
  }
  await fits(page, 'лучи по одному');

  // «Оборвать здесь»: потраченное не возвращается
  await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
  await page.locator('.r2-quit-drop').click();
  await allClosed(page);
  assert.equal(await spent2(page), 1, 'ячейка осталась потраченной');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('удар оружием, «Бросаю сам»: попадание и урон в одном окне; крестик с кубиком урона в руке сначала спрашивает', async () => {
  const { ctx, page, errors } = await open({ hero: 'berserk', roll: 'self', dice: 'mid', phone: PHONES[0] });
  let n = await lands(page);
  await strike(page);
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  // кубик в руке: числа нет нигде, выход один — крестик
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  assert.equal(await page.locator('.r2-res.is-shown').count(), 0, 'до броска числа нет');
  assert.equal(await page.locator('.r2-foot .r2-btn:visible').count(), 0, 'кнопок нет: бросает палец');
  assert.match(await page.locator('.r2-hint').innerText(), /Смахните кубик/);
  assert.equal(await page.locator('.r2-panel:not(.r3-ghost) .r2-x').isVisible(), true, 'крестик отменяет бросок');
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Секира/);
  await throwDice(page);
  await landed(page, n);
  assert.match(await page.locator('.r2-mean').innerText(), /мастеру/);
  assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
  assert.equal(await page.locator('.r2-panel:not(.r3-ghost) .r2-x').isVisible(), true);
  await fits(page, 'попадание');

  // «Попал»: кубик урона в руке в том же окне; крестик спрашивает, а «Продолжить» возвращает к тому же кубику
  n = await lands(page);
  await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
  assert.match(await page.locator('.r2-quit-card').innerText(), /Применение не закончено/);
  await page.locator('.r2-quit-stay').click();
  assert.equal(await page.locator('.r2-layer.is-open.is-use').count(), 1, 'применение продолжается');
  await throwDice(page);
  await landed(page, n);
  assert.match(await page.locator('.r2-mean').innerText(), /урон/i);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  await fits(page, 'урон');
  await page.locator('.r2-done').click();
  await allClosed(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Мимо» заканчивает применение сразу; крит зовёт бросить урон крита в том же окне', async () => {
  // мимо: окно и карточка уходят сами, лишнего «Готово» нет
  let o = await open({ hero: 'berserk', dice: 'mid' });
  let n = await lands(o.page);
  await strike(o.page);
  await landed(o.page, n);
  await o.page.locator('.r2-foot .r2-step', { hasText: 'Мимо' }).click();
  await allClosed(o.page);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();

  // крит: спрашивать «Попал» незачем — одна кнопка
  o = await open({ hero: 'berserk', dice: 'crit' });
  n = await lands(o.page);
  await strike(o.page);
  await landed(o.page, n);
  assert.match(await o.page.locator('.r2-mean').innerText(), /Критическое попадание/);
  assert.deepEqual(await foot(o.page), ['Бросить урон крита']);
  n = await lands(o.page);
  await o.page.locator('.r2-foot .r2-step').click();
  await landed(o.page, n);
  assert.equal((await diceValues(o.page)).length, 4, 'кости урона крита удвоены: 4к12');
  assert.deepEqual(await foot(o.page), ['Отменить всё', 'Готово']);
  await fits(o.page, 'урон крита');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('умение с кубиком и заклинание без атаки: итог в том же окне, одна кнопка «Готово»', async () => {
  // «Второе дыхание» воина
  let o = await open({ hero: 'tortle', dice: 'mid' });
  const state = () => o.page.evaluate(() => JSON.stringify(/** @type {any} */ (window).APP_SHEET.journal.hero.state));
  const fresh = await state();
  let n = await lands(o.page);
  await o.page.locator('.fight .ft-card[data-act="second-wind"]').click();
  await o.page.locator('.drawer .use-btn').click();
  await o.page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(o.page, n);
  assert.match(await o.page.locator('.r2-tile .ft-card-nm').innerText(), /Второе дыхание/);
  assert.match(await o.page.locator('.r2-dock').innerText(), /Второе дыхание: готово\. Лечение \d+/);
  assert.deepEqual(await foot(o.page), ['Отменить всё', 'Готово']);
  assert.equal(await o.page.locator('.r2-panel:not(.r3-ghost) .r2-x').isHidden(), true);
  await fits(o.page, 'умение');
  // нажали не то: «Отменить всё» в конце возвращает потраченное, как «Назад» у простого броска
  const spent = await state();
  assert.notEqual(spent, fresh, '«Второе дыхание» потрачено');
  await o.page.locator('.r2-undo').click();
  await allClosed(o.page);
  assert.equal(await state(), fresh, 'лист как до применения: «Второе дыхание» вернулось');
  n = await lands(o.page);
  await o.page.locator('.fight .ft-card[data-act="second-wind"]').click();
  await o.page.locator('.drawer .use-btn').click();
  await landed(o.page, n);
  assert.equal(await state(), spent, 'то же применение дало тот же итог: кубики запомнены');
  await o.page.locator('.r2-done').click();
  await allClosed(o.page);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();

  // «Лечение ран» жреца: лечение названо лечением, а не уроном
  o = await open({ hero: 'life', dice: 'mid' });
  n = await lands(o.page);
  await o.page.locator('.fight .ft-card[data-spell="cure-wounds"]').click();
  assert.equal(await o.page.locator('.drawer .mode-sw').filter({ hasText: 'Помеха' }).count(), 0, 'у лечения нет «Помехи» и «Преимущества»');
  await o.page.locator('.drawer .ft-flow .r3-go').click();
  await o.page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(o.page, n);
  const say = await o.page.locator('.r2-dock').innerText();
  assert.match(say, /Лечение ран: наложено, ячейка I круга\. Лечение \d+/);
  assert.doesNotMatch(say, /Урон/);
  assert.deepEqual(await foot(o.page), ['Отменить всё', 'Готово']);
  await fits(o.page, 'заклинание');
  await o.page.locator('.r2-done').click();
  await allClosed(o.page);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('окно применения помещается на всех телефонах: лучи, вопрос при закрытии, урон', async () => {
  for (const phone of PHONES) {
    const { ctx, page, errors } = await open({ dice: 'mid', phone });
    await castRays(page);
    await fits(page, `${phone.file}, лучи`);
    for (const a of /** @type {('Попал'|'Мимо')[]} */ (['Мимо', 'Попал', 'Попал'])) await answer(page, a);
    await fits(page, `${phone.file}, отмечены`);
    await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
    await fits(page, `${phone.file}, вопрос`);
    await page.locator('.r2-quit-stay').click();
    const n = await lands(page);
    await page.locator('.r2-foot .r2-step', { hasText: 'Бросить урон 2 лучей' }).click();
    await landed(page, n);
    await fits(page, `${phone.file}, урон лучей`);
    assert.deepEqual(errors, [], phone.file);
    await ctx.close();
  }
});

test('призванное существо: атака в том же окне применения; после конца лист существа остаётся на месте', async () => {
  const { ctx, page, errors } = await open({ hero: 'druid', dice: 'mid', phone: PHONES[0] });
  await openTab(page, 'summon');
  // лист существа стоит на вкладке: плитка атаки открывает карточку, бросок из неё
  const tile = page.locator('.sm2[data-uid="s1"] .sm2-acts .ft-card').first();
  const go = page.locator('.drawer .ft-flow .r3-go');
  await tile.click();
  await go.waitFor();
  assert.equal(await page.locator('.drawer .mode-sw').count(), 1, 'слово мастера выбирают на карточке, как у героя');
  let n = await lands(page);
  await go.click();
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
  // сверху та же плитка, что нажали на листе, рядом шаги
  assert.match(await page.locator('.r2-layer .ft-card').first().innerText(), /Растерзание/);
  assert.match(await page.locator('.r2-track .st-node.is-now').innerText(), /Попадание/);
  assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
  assert.equal(await page.locator('.r2-layer .tot-v').count(), 0, 'второго числа в панели нет: оно под кубиком');
  await fits(page, 'существо, попадание');
  n = await lands(page);
  await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click();
  await landed(page, n);
  assert.match(await page.locator('.r2-mean').innerText(), /урон/i);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  await fits(page, 'существо, урон');
  await page.locator('.r2-done').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  // тот же лист существа на вкладке, карточка ушла: у него бывает несколько атак за ход, плитка снова на месте
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await tile.click();
  await go.waitFor();
  assert.match(await go.innerText(), /Бросить 1к20/);

  // «Мимо» — уже ответ: окно уходит само, лист существа на месте
  n = await lands(page);
  await go.click();
  await landed(page, n);
  await page.locator('.r2-foot .r2-step', { hasText: 'Мимо' }).click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await tile.waitFor();
  assert.equal(await tile.isVisible(), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('вещи: зелье и палочка с зарядами в том же окне; «Отменить всё» возвращает вещь, «Готово» закрывает всё', async () => {
  const { ctx, page, errors } = await open({ dice: 'mid', phone: PHONES[0] });
  /** @param {string} q @param {string} id */
  const addItem = async (q, id) => {
    await page.click('.b2-add');
    await page.fill('.bg-find', q);
    await page.click(`.bg-pick-r[data-id="${id}"]`);
    await page.click('.drawer .go.go-soft');
    await page.waitForFunction(() => /в сумке/.test(document.querySelector('.bg-out')?.textContent || ''));
    await closedItself(page);
  };
  const potions = () => page.evaluate(() => (/** @type {any} */ (window).APP_SHEET.journal.hero.bag.items || []).filter((/** @type {any} */ x) => x.id === 'potion-of-healing').reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.n || 1), 0));
  const gone = () => page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await openTab(page, 'bag');
  await addItem('зелье лечения', 'potion-of-healing');
  await addItem('волшебная палочка огненных шаров', 'wand-of-fireballs');

  // зелье: сверху плитка вещи, итог словами в панели, внизу «Отменить всё» и «Готово»
  await page.click('.b2-it >> text=Зелье лечения');
  const drink = page.locator('.drawer [data-act="potion-of-healing-use"]');
  let n = await lands(page);
  await drink.click();
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Зелье лечения/);
  const said = await page.locator('.r2-dock').innerText();
  assert.match(said, /Вы восстановили \d+ хит/);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  assert.equal(await potions(), 0);
  await fits(page, 'зелье');
  // выпили не то: зелье вернулось, шторка вещи на месте и без пометки «восстановили»
  await page.locator('.r2-undo').click();
  await gone();
  assert.equal(await potions(), 1, 'зелье вернулось в сумку');
  await drink.waitFor();
  assert.doesNotMatch(await page.locator('.drawer').last().innerText(), /Вы восстановили/);
  // снова: кубики легли теми же числами
  n = await lands(page);
  await drink.click();
  await landed(page, n);
  assert.equal(await page.locator('.r2-dock').innerText(), said, 'после «Отменить всё» кубики те же');
  await page.locator('.r2-done').click();
  await gone();
  assert.equal(await potions(), 0);
  // применили — закрылась и шторка вещи (Алексей 2026-12-23: «чтобы все после использования закрывались»)
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // палочка: взять в руку, настроиться, «Огненный шар» за 3 заряда
  await openTab(page, 'gear');
  await page.waitForSelector('.gear');
  await page.click('.g2-free[data-hand="main"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const uid = await page.$eval('.gr-pick-r >> text=огненных шаров', (e) => /** @type {HTMLElement} */ (e.closest('.gr-pick-r')).dataset.uid);
  await page.click(`.gr-pick-r[data-uid="${uid}"]`);
  await page.click('.pk-go');
  // взял — окно ушло; настройка и заряды в карточке самой вещи
  await closedItself(page);
  await page.click('.b2-it[data-hand="main"]');
  await page.locator('.drawer').getByRole('button', { name: 'Настроиться' }).click();
  await closedItself(page);
  await page.click('.b2-it[data-hand="main"]');
  await page.waitForSelector('.ch-spell');
  n = await lands(page);
  await page.click('.ch-spell .go >> text=3 заряда · V круг');
  await page.locator('.r2-layer.is-open.is-use').waitFor();
  await landed(page, n);
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Огненный шар/);
  assert.match(await page.locator('.r2-dock').innerText(), /Огненный шар: наложено, V круг, Сл 15\. Урон \d+\./);
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  await fits(page, 'палочка');
  await page.locator('.r2-done').click();
  await gone();
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await page.click('.b2-it[data-hand="main"]');
  await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
  // «Отменить всё» возвращает заряды
  n = await lands(page);
  await page.click('.ch-spell .go >> text=2 заряда · IV круг');
  await landed(page, n);
  await page.locator('.r2-undo').click();
  await gone();
  await page.waitForFunction(() => /Заряды: 4 из 7/.test(document.querySelector('.ch-box')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});
