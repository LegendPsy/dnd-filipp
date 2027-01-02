// Вкладка «Бой» (C3) на стенде: тестовый чародей, облик «Ночь и свеча».
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//    лишние карточки уходят в «ещё N · все ›», а не под край экрана;
//  — ход: второе нажатие на «Бой» включает бой без кубика (сразу «Раунд 1 · ваш ход»), ещё одно выключает, «Отменить» возвращает;
//    камни действия гаснут после атаки;
//  — цели боя: «+ враг» одним нажатием, выбранная светится, «0 хитов» гасит цель;
//  — атака заклинанием: ячейка тратится, бросок попадания, «Попал», урон одной суммой;
//  — «меня ранили» огнём: у тифлинга сопротивление (9 → 4), «Отменить» возвращает хиты.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, tapInMagic, still } from '../helpers/browser.js';
import { castRoll, openUse, NOTICE } from '../helpers/notice.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/?tab=fight';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что вылезает за край или прокручивается на экране «Бой» (шторка не в счёт). @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  // на широком экране рядом лежит страница бросков со своими плитками: здесь меряется только сам «Бой»
  const pane = /** @type {HTMLElement} */ (document.querySelector('.sheet-pane'));
  const all = document.querySelector('.sheet[data-wide]') ? pane : document;
  for (const e of all.querySelectorAll('.sheet-pane, .fight, .ft-top3, .ft-field, .ft-pair, .ft-cls, .ft-turn-n, .ft-gem, .ft-ic, .ft-foes, .ft-foe, .ft-vit, .tile, .ft-side, .ft-block, .ft-grid, .ft-card, .ft-foot, .ft-basic, .tab')) {
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .vit-ac, .tab') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  // карточки внутри своего блока, блоки внутри своей колонки
  const side = /** @type {HTMLElement} */ (document.querySelector('.ft-side')).getBoundingClientRect();
  for (const c of all.querySelectorAll('.ft-card')) {
    const r = c.getBoundingClientRect();
    if (r.bottom > side.bottom + 0.5) bad.push('карточка ниже колонки: ' + c.textContent);
  }
  return bad;
});

/** Дождаться раскладки карточек (после шрифтов) и двух кадров. @param {import('playwright').Page} page */
const settle = async (page) => {
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForSelector('.ft-side[data-fit="1"]', { state: 'attached' });
};

for (const phone of [...PHONES, { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } }]) {
  test(`бой: ${phone.name} — всё на одном экране, без ошибок`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    assert.equal(await waitReady(page), '1');
    await settle(page);
    assert.deepEqual(await overflow(page), []);
    // главное видно сразу: ход, «+ враг», хиты, класс доспеха, атаки, заклинания, действия боя
    // ничего не действует — отдельной строки «Действует» нет, её место отдано карточкам (выбор Алексея 2026-12-13);
    // в верхнем ряду справа от квадрата «Начать бой» тихая кнопка «Ничего не действует» (2026-12-20), своего ряда у неё нет
    assert.equal(await page.locator('.ft-now:not(.is-empty)').count(), 0, 'строки «Действует» нет');
    assert.equal(new Set(await page.$$eval('.ft-top3 > :not([hidden])', (cs) => cs.map((c) => Math.round(c.getBoundingClientRect().top)))).size, 1, 'верхний ряд — один ряд');
    // вне боя вместо монеты хода — явная кнопка «Начать бой» (шаг 2 доделки, 2026-12-18)
    assert.equal(await page.locator('.ft-turn-coin').count(), 0, 'вне боя монеты хода нет');
    for (const sel of ['.ft-start', '.ft-help', '.ft-undo', '.vit-hp', '.vit-ac', '.ft-field[data-field="action"] .ft-card', '.ft-field[data-field="bonus"] .ft-card', '.ft-field[data-field="reaction"] .ft-card', '.ft-cls .ft-card', phone.file === 'wide' ? '.op-b[data-open="basics"]' : '.ft-basic']) { // на компьютере общие действия открыты рядом
      assert.ok(await page.isVisible(sel), `видно: ${sel}`);
    }
    // новый «Бой» (Алексей 2026-12-14): у каждой цены своё поле, монета в левом верхнем углу своего поля
    for (const k of ['action', 'bonus', 'reaction']) assert.equal(await page.locator(`.ft-field[data-field="${k}"] > .ft-gem[data-gem="${k}"]`).count(), 1, `монета ${k} в своём поле`);
    // поле действия — не меньше двух рядов и без плитки «ещё» (Алексей 2026-12-14: каждое место — рабочая плитка)
    assert.ok(await page.locator('.ft-field[data-field="action"] .ft-card').count() >= 4, 'действие: два ряда');
    assert.equal(await page.locator('.ft-field[data-field="action"] .ft-more-b').count(), 0, 'в поле действия нет «ещё»');
    // у чародея первыми атаками — заговор и заклинания, оружие не в руках и удар без оружия уходят назад
    assert.equal(await page.getAttribute('.ft-field[data-field="action"] .ft-card >> nth=0', 'data-atk'), 'fire-bolt');
    // плитки полей ровно друг под другом: левые и правые края колонок совпадают во всех полях
    const cols = await page.evaluate(() => {
      const xs = (/** @type {string} */ q) => [...document.querySelectorAll(q)].map((c) => c.getBoundingClientRect()).map((r) => [Math.round(r.left), Math.round(r.right)]);
      return { a: xs('.ft-field[data-field="action"] .ft-card'), o: xs('.ft-pair .ft-card, .ft-cls .ft-card') };
    });
    const edges = new Set(cols.a.flat());
    for (const [l, r] of cols.o) assert.ok([...edges].some((e) => Math.abs(e - l) <= 1) && [...edges].some((e) => Math.abs(e - r) <= 1), `плитка ${l}–${r} не на краях колонок ${[...edges]}`);
    // вне боя подписи под монетами нет (Алексей 2026-12-13: «просто надо убрать»)
    assert.equal(await page.locator('.ft-turn-n').count(), 0, 'номера раунда вне боя нет');
    await page.screenshot({ path: join(OUT_DIR, `fight-${phone.file}.png`) });
    // в бою (второе нажатие на «Бой»): вкладка «В бою» влезает, экран не прокручивается
    await page.click('.tab[data-tab="fight"]');
    // начало боя толкает плитки (engine/ui/live/fight.js): раскладку меряем, когда толчок доиграл (2027-01-02)
    await still(page);
    await settle(page);
    assert.deepEqual(await overflow(page), []);
    assert.equal(await page.textContent('.tab[data-tab="fight"] .tab-n'), 'В бою');
    await page.screenshot({ path: join(OUT_DIR, `fight-war-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('бой: ход, цели, атака заклинанием, меня ранили, отмена — через ядро', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  // кубик без 1 и 20 на к20: на естественной 1 нет кнопки урона, и проверка падала раз в 20 запусков
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await settle(page);
  const closeDrawer = async () => {
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  };

  // Бой включается кнопкой «Начать бой» на экране (шаг 2 доделки, 2026-12-18) или вторым нажатием на вкладку «Бой»;
  // кубик не бросается, сразу «Раунд 1 · ваш ход»
  assert.ok(await page.isVisible('.ft-start'), 'вне боя на экране явная кнопка «Начать бой»');
  // квадратная (Алексей 2026-12-20), справа в том же ряду «Ничего не действует»
  const sq = await page.locator('.ft-top3 .ft-start').boundingBox();
  assert.ok(sq && Math.abs(sq.width - sq.height) < 2 && sq.width <= 61, `«Начать бой» квадратом (${sq?.width}×${sq?.height})`);
  assert.equal(await page.locator('.ft-top3 .ft-now.is-empty', { hasText: 'Ничего не действует' }).count(), 1);
  assert.equal(await page.locator('.ft-turn-n').count(), 0, 'номера раунда вне боя нет');
  assert.equal(await page.textContent('.tab[data-tab="fight"] .tab-n'), 'Бой');
  await page.tap('.tab[data-tab="fight"]');
  await still(page);
  assert.equal(await page.textContent('.ft-turn-n'), 'Раунд 1');
  assert.ok(await page.locator('.ft-turn-coin.is-me').count(), 'ваш ход');
  assert.equal(await page.locator('.ft-top3 .ft-now').count(), 1, 'в бою кнопка на месте');
  assert.equal(await page.locator('.ft-gem.is-spent').count(), 0);
  assert.ok(await page.locator('.ft-turn-coin.is-me').count(), 'монета хода: мечи горят');
  assert.equal(await page.textContent('.tab[data-tab="fight"] .tab-n'), 'В бою');
  assert.ok(await page.locator('.tab[data-tab="fight"].is-war').count(), 'вкладка в бою своего вида');
  assert.equal(await page.getAttribute('.tab[data-tab="char"]', 'data-face'), 'char', 'в бою «Отыгрыш» уходит: монетка лежит «Персонажем»');
  assert.ok(!(await page.isVisible('.drawer-layer')), 'шторка не открывается');
  assert.ok(!(await page.isVisible('.r2-layer')), 'окно броска не открывалось: никто не бросал инициативу');
  await page.screenshot({ path: join(OUT_DIR, 'fight-war-tab.png') });
  // случайно закончил бой — «Отменить» возвращает его
  await page.tap('.tab[data-tab="fight"]');
  await still(page);
  assert.equal(await page.locator('.ft-top3 .ft-now.is-empty', { hasText: 'Ничего не действует' }).count(), 1, 'после боя на месте кнопка, а не надпись');
  assert.ok(await page.isVisible('.tab[data-tab="char"]'), 'вне боя «Персонаж» на месте');
  assert.equal(await page.locator('.tab[data-tab="fight"].is-war').count(), 0);
  // кнопка «Начать бой» на экране — то же, что второе нажатие на вкладку
  await page.tap('.ft-start');
  await still(page);
  assert.equal(await page.textContent('.ft-turn-n'), 'Раунд 1');
  assert.ok(await page.locator('.ft-turn-coin.is-me').count(), 'ваш ход');
  assert.equal(await page.locator('.ft-top3 .ft-now').count(), 1, 'в бою кнопка на месте');
  assert.ok(await page.locator('.tab[data-tab="fight"].is-war').count(), '«Начать бой» включил бой');
  await page.tap('.tab[data-tab="fight"]');
  await still(page);
  assert.equal(await page.locator('.ft-top3 .ft-now').count(), 1);
  await page.tap('.ft-undo'); // одно нажатие, как в листах Филиппа и Арадии
  await still(page);
  assert.equal(await page.locator('.ft-top3 .ft-now').count(), 1, 'после отмены справа кнопка');
  assert.ok(await page.locator('.ft-turn-coin.is-me').count(), 'снова ваш ход');
  assert.ok(await page.locator('.tab[data-tab="fight"].is-war').count(), 'бой вернулся');

  // строки целей на «Бое» нет: цели живут на «Поле боя» (проверяет field.test.js)
  assert.equal(await page.locator('.fight .ft-foes').count(), 0);

  // Снаряд хаоса ячейкой I круга: бросок атаки +7, «Попал», урон одной суммой (2к8 + 1к6: 3–22)
  await page.tap('.ft-fields .ft-card[data-atk="chaos-bolt"]');
  await castRoll(page, 1, 'tap');
  const hit = Number(await page.textContent('.drawer .tot-v'));
  assert.ok(hit >= 8 && hit <= 27, `атака к20 + 7, выпало ${hit}`);
  // «Попал» сразу бросает урон, если добавить к нему нечего (2026-12-18); крит — кнопкой урона крита
  if (await page.isVisible('.drawer .go:has-text("Попал")')) await page.tap('.drawer .go:has-text("Попал")');
  else await page.tap('.drawer .go:has-text("Бросить урон крита")');
  if (await page.isVisible('.drawer .go:has-text("Бросить урон")')) await page.tap('.drawer .go:has-text("Бросить урон")');
  const dmg = Number(await page.textContent('.drawer .tot-v'));
  assert.ok(dmg >= 3 && dmg <= 44, `урон 2к8 + 1к6 (крит вдвое), выпало ${dmg}`);
  await closeDrawer();
  // ячейка I круга потрачена, действие потрачено: камень действия погас
  assert.equal(await page.locator('.ft-slotbar .tk-slot >> nth=0 >> .pip.is-spent').count(), 1);
  assert.equal(await page.locator('.ft-gem[data-gem="action"].is-spent').count(), 1);

  // Меня ранили: 9 огнём, у тифлинга сопротивление огню — 4; хиты 32 → 28
  await page.tap('.vit-hp');
  await page.fill('.drawer .fld-num', '9');
  await page.tap('.drawer .ft-card[data-dmg="fire"]');
  await page.tap('.drawer .go:has-text("Записать урон")');
  assert.match(String(await page.textContent('.drawer .ft-note')), /Получено 4/);
  // после урона ядро предлагает ответ: Адское возмездие (раз до отдыха, реакция)
  assert.ok(await page.isVisible('.drawer .ft-can .ft-card:has-text("возмездие")'));
  await closeDrawer();
  await still(page);
  assert.equal(await page.textContent('.vit-hp .tile-v b'), '28');

  // Отменить: хиты снова 32
  await page.tap('.ft-undo');
  await still(page);
  assert.equal(await page.locator('.ft-top3 .ft-now').count(), 1, 'после отмены справа кнопка');
  assert.equal(await page.textContent('.vit-hp .tile-v b'), '32');

  assert.deepEqual(await overflow(page), []);

  // Кнопка «Общие действия»: плитки по смыслу; нажатие открывает описание и «Сделать» на месте плиток;
  // действие уже потрачено — «что сделать». «Высвободиться» — только когда героя схватили.
  await page.tap('.ft-basic');
  assert.equal(await page.locator('.drawer .ft-bact').count(), 14);
  assert.deepEqual(await page.locator('.drawer .ft-bgroup').evaluateAll((l) => l.map((e) => /** @type {HTMLElement} */ (e).dataset.group)), ['guard', 'move', 'wait', 'reaction', 'wrestle', 'aid', 'item', 'look']);
  assert.equal(await page.locator('.drawer .ft-bact[data-basic="dodge"] .go').isVisible(), false, 'описание свёрнуто');
  await page.tap('.drawer .ft-bact[data-basic="dodge"] .ft-bact-h');
  await page.tap('.drawer-acts .use-btn');
  assert.match(String(await page.textContent('.drawer .ft-bact[data-basic="dodge"] .ft-note')), /Закончите ход/);
  await page.tap('.drawer .ft-bact[data-basic="dodge"] .go:has-text("Закончить ход")');
  assert.ok(await page.locator('.ft-turn-coin .ft-coin-in').count() && !(await page.locator('.ft-turn-coin.is-me').count()), 'ожидание');
  assert.ok(await page.locator('.ft-turn-coin.is-spent').count(), 'монета хода перевёрнута песочными часами');
  assert.ok(await page.locator('.ft-turn-coin .flip-to-back').count(), 'монета хода переворачивается');
  // нажал на песочные часы — снова ваш ход: мечи, монеты действия перевернулись обратно лицом
  await closeDrawer();
  await page.tap('.ft-turn-coin');
  assert.equal(await page.textContent('.ft-turn-n'), 'Раунд 2');
  assert.ok(await page.locator('.ft-turn-coin.is-me').count(), 'ваш ход');
  assert.ok(await page.locator('.ft-turn-coin.is-me .flip-to-front').count(), 'мечи вернулись переворотом');
  assert.equal(await page.locator('.ft-gem.is-spent').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('бой: Палящий луч — лучи по одному, отметить попавшие, урон по очереди; потом все сразу и урон разом', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  // кубик без 1 и 20 на к20: криты и промахи «сами» здесь не проверяются (их считает ядро, tests/core/rays.test.js)
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await settle(page);
  const open = async () => {
    // не поместился на «Бое» — из правой шторки (в поле действия плитки «ещё» нет)
    if (await page.isVisible('.ft-fields .ft-card[data-atk="scorching-ray"]')) await page.tap('.ft-fields .ft-card[data-atk="scorching-ray"]');
    else await tapInMagic(page, 'Палящий луч');
  };
  const closeDrawer = async () => {
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  };

  // по одному: ячейка тратится, лучи бросаются по кнопке, после каждого — вопрос «Попал / Мимо», заранее не отмечено
  await open();
  await page.tap('.drawer .mode-sw-b[data-mode="one"]');
  await openUse(page, 'tap');
  await page.tap(`${NOTICE} .slot-tile[data-lvl="2"]`);
  assert.match(String(await page.textContent('.drawer .ft-h3')), /брошено 0 из 3/);
  for (let k = 1; k <= 3; k++) await page.tap(`.drawer .go:has-text("Бросить луч ${k} из 3")`);
  assert.equal(await page.locator('.drawer .ft-ray').count(), 3);
  assert.equal(await page.locator('.drawer .ft-ray .mode-sw-b.is-on:not([disabled])').count(), 0, 'пока мастер не ответил, ничего не отмечено');
  // попали первый и третий
  for (const [k, hit] of [[1, 1], [2, 0], [3, 1]]) await page.tap(`.drawer .ft-ray[data-ray="${k}"] [data-hit="${hit}"]`);
  assert.equal(await page.locator('.drawer .ft-ray .mode-sw-b.is-on[data-hit="1"]').count(), 2);
  await page.tap('.drawer .go:has-text("Урон по очереди")');
  await page.tap('.drawer .go:has-text("Урон луча 1")');
  const first = Number(await page.textContent('.drawer .tot-v'));
  assert.ok(first >= 2 && first <= 12, `2к6, выпало ${first}`);
  await page.tap('.drawer .go:has-text("Урон луча 3")');
  const both = Number(await page.textContent('.drawer .tot-v'));
  assert.ok(both >= first + 2 && both <= first + 12, `два луча: ${both}`);
  assert.equal(await page.locator('.drawer .ft-ray-d').count(), 2);
  assert.match(String(await page.textContent('.drawer')), /Назовите урон мастеру/);
  await closeDrawer();

  // все сразу (выбор запомнился «по одному» — переключаем): три броска сразу, все попали, урон разом
  await open();
  await page.tap('.drawer .mode-sw-b[data-mode="all"]');
  await openUse(page, 'tap');
  await page.tap(`${NOTICE} .slot-tile[data-lvl="2"]`);
  assert.equal(await page.locator('.drawer .ft-ray').count(), 3);
  for (let k = 1; k <= 3; k++) await page.tap(`.drawer .ft-ray[data-ray="${k}"] [data-hit="1"]`);
  await page.tap('.drawer .go:has-text("Урон 3 лучей разом")');
  await page.tap('.drawer .go:has-text("Бросить урон")');
  const all = Number(await page.textContent('.drawer .tot-v'));
  assert.ok(all >= 6 && all <= 36, `3 × 2к6, выпало ${all}`);
  assert.equal(await page.locator('.drawer .ft-ray-d').count(), 3);
  await closeDrawer();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('бой: концентрация — строка с кольцами, смена только после вопроса «Сменить концентрацию?»', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=druid');
  assert.equal(await waitReady(page), '1');
  await settle(page);
  // у друидки держится Призыв духа зверя: строка есть, кольца в ней
  const now = page.locator('.ft-now.is-conc');
  assert.match(await now.innerText(), /Держу: Призыв духа зверя/);
  assert.equal(await now.locator('.ft-conc-g').count(), 1);
  assert.deepEqual(await overflow(page), []);
  await page.screenshot({ path: join(OUT_DIR, 'fight-conc-line.png') });
  // новое с концентрацией: сначала вопрос, «Оставить» ничего не меняет
  const guide = page.locator('.ft-fields .ft-card', { hasText: 'Указание' });
  if (await guide.count()) await guide.click(); else await tapInMagic(page, 'Указание');
  await page.locator('.drawer .tk-cast > .use-btn').click();
  // вопрос — во всплывающем окошке поверх шторки (Алексей 2026-12-20)
  const ask = page.locator(`${NOTICE} .ft-conc-ask`);
  await ask.waitFor();
  assert.match(await ask.innerText(), /Призыв духа зверя[\s\S]*Указание/);
  await page.screenshot({ path: join(OUT_DIR, 'fight-conc-ask.png') });
  await page.locator(NOTICE).locator('.go', { hasText: 'Оставить' }).click();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.match(await page.locator('.ft-now').innerText(), /Призыв духа зверя/);
  // «Сменить» — новое держится, старое закончилось
  await page.locator('.drawer .tk-cast > .use-btn').click();
  await page.locator(NOTICE).locator('.go', { hasText: 'Сменить на' }).click();
  // «Указание» касанием на одно существо: на кого — себе (следующий шаг того же окошка)
  await page.locator(NOTICE).locator('.ft-card', { hasText: 'На себя' }).click();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  if (await page.locator('.drawer-layer.is-open').count()) await page.tap('.drawer-close');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.close()); // плитку могли открыть из правой шторки
  await page.waitForFunction(() => /Держу: Указание/.test(document.querySelector('.ft-now')?.textContent || ''));
  assert.deepEqual(errors, []);
  await ctx.close();
});
