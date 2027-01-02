// Изобретатель: вливания, хранящий предмет, эликсиры, мистический доспех, пушка (показ одобрен Алексеем 2026-12-25):
//  — вливания: одна плитка в «Запасах», только выученное, у каждого видно, в какой вещи; лежит и на карточке самой вещи;
//    с 9 уровня у мистического доспеха четыре своих места;
//  — хранящий предмет: заклинание из вещи стоит на «Бое», даже если в бою его обычно не ждут; сменить, переложить, снять;
//  — эликсиры: полоса, «Выпью / Отдам / Волью», отданный флакон уходит с полки и его можно забрать;
//  — доспех: полоса, модель, снять; поле есть только у Стража;
//  — пушка: вид выбирают, когда ставят; две разные, у каждой своя кнопка, стреляет названная.
// Всё на самом узком телефоне: страница и окна не шире экрана, слова не рвутся посередине без переноса.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { armorHero, forgeHero, gunHero, shelfHero } from '../helpers/feature-heroes.js';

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
  const text = async (/** @type {string} */ s) => (await vis(s).innerText()).replace(/\s+/g, ' ');
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  const shown = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).count();
  const narrow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
    && [...document.querySelectorAll('.drawer')].every((d) => d.scrollWidth <= d.clientWidth + 1)), 'окно не шире экрана');
  return { page, vis, tap, text, state, shown, narrow, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}
const act = (/** @type {string} */ id) => `.ft-card[data-act="${id}"]`;
const BAR = '.sheet-pane .ps-bar', GO = '.drawer .use-btn', STOCKS = '.sheet-pane button:has-text("Запасы")', FORGE = '.drawer button[aria-label^="Вливания"]';
const line = (/** @type {string} */ t) => `.drawer.is-in .as-row:has-text("${t}")`;
const cell = (/** @type {string} */ t) => `.drawer.is-in .so-it:has-text("${t}")`;
const part = (/** @type {string} */ t) => `.drawer .mode-sw-b:has-text("${t}")`;

test('Вливания: плитка в «Запасах», вложить, занятая вещь отмечена, на карточке вещи видно, убрать', async () => {
  const s = await open(forgeHero(6));
  assert.equal(await s.shown(act('infuse-item')), 0, 'на «Бое» плиток вливаний нет');
  assert.equal(await s.shown(act('infuse-enhanced-weapon')), 0);
  await s.tap(STOCKS);
  assert.equal(await s.shown(FORGE), 1, 'вход один');
  await s.tap(FORGE);
  assert.match(await s.text('.drawer.is-in'), /вложено 0 из 3/);
  await s.narrow();
  await s.tap(line('Улучшенная защита'));
  // не выбрали вещь: кнопка говорит, что сделать
  assert.equal(await s.text(GO), 'Выберите вещь');
  assert.ok(await s.vis(GO).isDisabled(), 'и нажать её ещё нельзя: тусклая');
  assert.equal((await s.state()).act, undefined);
  await s.tap(cell('Щит'));
  assert.equal(await s.text(GO), 'Вложить: щит');
  await s.narrow();
  await s.tap(GO);
  assert.match(await s.text('.drawer.is-in'), /вложено 1 из 3/, 'вернулись в мастерскую');
  assert.match(await s.text(line('Улучшенная защита')), /Щит|щит/);
  // щит занят: второе вливание туда не положить, и сказано, чем занято
  await s.tap(line('Отталкивающий щит'));
  assert.match(await s.text(cell('Щит')), /занято: улучшенная защита/);
  assert.equal(await s.page.locator(cell('Щит')).first().isDisabled(), true);
  await s.done();
});

test('Копия обычной волшебной вещи: в мастерской стоит под именем выбранной вещи; не выбрана — сказано, где выбрать', async () => {
  const h = forgeHero(6);
  h.build.lv[1].picks['artificer-infusions'].splice(0, 2, 'replicate-common', 'replicate-common-2');
  h.build.lv[1].picks['replicate-common-item'] = 'replicate-common-boots-of-false-tracks';
  const s = await open(h);
  await s.tap(STOCKS);
  await s.tap(FORGE);
  assert.match(await s.text(line('Копия').replace('Копия', 'ещё одна обычная вещь')), /выберите в «Отдыхе»/);
  await s.tap(line('Сапоги ложных следов'));
  assert.equal(await s.text(GO), 'Создать вещь');
  await s.tap(GO);
  assert.match(await s.text('.drawer.is-in'), /Сапоги ложных следов вещь создана.*Сапоги ложных следов копия, лежит в «Предметах»/);
  assert.ok((await s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.bag.items)).some((/** @type {any} */ x) => x.id === 'boots-of-false-tracks'));
  await s.done();
});

test('Вливание видно на карточке вещи, оттуда его и убирают', async () => {
  const h = forgeHero(6);
  h.state = { ...h.state, act: [{ id: 'infuse-enhanced-weapon', src: 'act', left: 'disp', opts: { self: true, uid: 'i0' } }] };
  const s = await open(h, 'bag');
  await s.tap('.sheet-pane :text("Длинный меч")');
  assert.equal(await s.shown(line('Улучшенное оружие')), 1);
  await s.tap(line('Улучшенное оружие'));
  assert.equal(await s.text(GO), 'Убрать из вещи');
  await s.tap(GO);
  assert.equal((await s.state()).act?.length || 0, 0);
  await s.done();
});

test('Бронник 9 уровня: в доспехе четыре места, пустое показывает подходящее, вливание ложится в часть', async () => {
  const s = await open(armorHero(9));
  await s.tap(STOCKS);
  await s.tap(FORGE);
  const t = await s.text('.drawer.is-in');
  for (const w of ['Нагрудник', 'Сапоги', 'Шлем', 'Оружие модели']) assert.ok(t.includes(w), w);
  assert.match(t, /вложено 0 из 5/);
  await s.narrow();
  await s.tap('.drawer.is-in .as-row.is-seat:has-text("Сапоги")');
  assert.equal(await s.text('.drawer.is-in .drawer-title'), 'Сапоги');
  await s.tap(line('Сапоги извилистого пути'));
  assert.equal(await s.text(GO), 'Вложить: сапоги', 'часть, откуда пришли, уже отмечена');
  await s.tap(GO);
  assert.deepEqual((await s.state()).act.find((/** @type {any} */ x) => x.id === 'infuse-boots-of-the-winding-path').opts, { uid: 'i2', part: 'boots', self: true });
  assert.match(await s.text('.drawer.is-in .as-row.is-seat:has-text("Сапоги")'), /извилистого пути/);
  await s.done();
});

test('Хранящий предмет: «Улучшение характеристики» из вещи стоит на «Бое»; наложил друг; сменить, снять', async () => {
  const s = await open(forgeHero(11));
  await s.tap('.sheet-pane .ft-card:has-text("Лечение ран")');
  assert.match(await s.text('.drawer.is-in'), /хранит заклинание.*Лечение ран.*осталось (\d+) из \1/);
  await s.narrow();
  await s.tap(part('Наложил друг'));
  assert.equal(await s.text(GO), 'Отметить: минус один раз');
  await s.tap(GO);
  assert.equal(Object.values((await s.state()).res).reduce((/** @type {number} */ a, b) => a + /** @type {number} */ (b), 0), 1);
  // по книге заклинание в вещи меняют в конце продолжительного отдыха
  await s.page.evaluate(() => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play({ t: 'rest.long' }); A.redraw(); });
  await s.tap('.sheet-pane .ft-card:has-text("Лечение ран")');
  await s.tap(line('Сменить или снять'));
  await s.tap(cell('Кинжал'));
  await s.tap(line('Улучшение характеристики'));
  assert.equal(await s.text(GO), 'Вложить: улучшение характеристики');
  await s.narrow();
  await s.tap(GO);
  assert.equal((await s.state()).store.uid, 'i3');
  if (await s.shown('.drawer')) await s.page.keyboard.press('Escape');
  await s.page.waitForTimeout(400);
  const card = '.sheet-pane .ft-card:has-text("характеристики")';
  assert.match(await s.text(card), /8/, 'сколько раз осталось');
  assert.match(String(await s.vis(card).locator('.ft-card-h').textContent()), /Кинжал/i, 'подпись плитки: из какой вещи (на узком телефоне длинное имя её вытесняет)');
  await s.tap(card);
  await s.tap(line('Сменить или снять'));
  await s.tap(line('Без заклинания'));
  assert.equal(await s.text(GO), 'Снять: улучшение характеристики');
  await s.tap(GO);
  assert.equal((await s.state()).store.off, true);
  await s.done();
});

test('Эликсиры: полоса, выпить, отдать, забрать назад, сварить нужный за ячейку', async () => {
  const s = await open(shelfHero(6));
  assert.equal(await s.shown(BAR), 1);
  assert.match(await s.text(BAR), /Эликсиры.*×2/);
  for (const id of ['experimental-elixir', 'experimental-elixir-slot', 'elixir-healing', 'elixir-flight']) assert.equal(await s.shown(act(id)), 0, `${id}: своей плитки нет`);
  await s.tap(BAR);
  await s.narrow();
  await s.tap(cell('Полёт'));
  await s.tap(part('Отдам'));
  assert.equal(await s.text(GO), 'Отдать флакон: полёт');
  await s.tap(GO);
  assert.deepEqual((await s.state()).flasks, ['elixir-flight']);
  await s.tap(BAR);
  assert.equal(await s.shown(cell('Полёт')), 0, 'с полки ушёл');
  await s.tap(line('Полёт'));
  assert.equal((await s.state()).flasks, undefined);
  assert.equal(await s.shown(cell('Полёт')), 1, 'вернулся на полку, окно то же');
  await s.tap('.drawer button:has-text("Сварить нужный за ячейку")');
  assert.equal(await s.text(GO), 'Выберите эликсир');
  await s.tap(cell('Смелость'));
  assert.equal(await s.text(GO), 'Сварить: смелость');
  await s.narrow();
  await s.tap(GO);
  const st = await s.state();
  assert.ok(st.act[0].opts.rows.includes('elixir-boldness'));
  assert.deepEqual(st.slots.used, { 1: 1 }, 'ушла одна малая ячейка');
  await s.done();
});

test('Эликсиры на маленьком телефоне: шесть разных склянок помещаются в полосу', async () => {
  const s = await open(shelfHero(20, ['elixir-healing', 'elixir-healing', 'elixir-swiftness', 'elixir-resilience', 'elixir-boldness', 'elixir-flight', 'elixir-transformation']));
  const fit = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-pane .ps-bar')].find((x) => /** @type {HTMLElement} */ (x).offsetParent); const r = b?.getBoundingClientRect(); return !!b && !!r && [...b.querySelectorAll('svg')].every((x) => x.getBoundingClientRect().right <= r.right); });
  assert.ok(fit);
  await s.done();
});

test('Мистический доспех: полоса называет модель; снять и надеть; у Лазутчика поля нет', async () => {
  const s = await open(armorHero(6));
  assert.match(await s.text(BAR), /Мистический доспех.*Страж/);
  assert.equal(await s.shown(act('arcane-armor')), 0);
  assert.equal(await s.shown(act('defensive-field')), 1);
  await s.tap(BAR);
  await s.narrow();
  await s.tap(part('Лазутчик'));
  assert.equal(await s.text(GO), 'Перестроить: лазутчик');
  await s.tap(GO);
  assert.equal((await s.state()).modes['armor-model'], 'infiltrator');
  if (await s.shown('.drawer')) { await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(400); }
  assert.match(await s.text(BAR), /Лазутчик/);
  assert.equal(await s.shown(act('defensive-field')), 0, 'поле только у Стража');
  await s.tap(BAR);
  await s.tap(line('Снять мистический доспех'));
  await s.tap(GO);
  assert.match(await s.text(BAR), /не на вас/);
  await s.tap(BAR);
  assert.equal(await s.text(GO), 'Надеть мистический доспех');
  await s.tap(GO);
  assert.match(await s.text(BAR), /Лазутчик/, 'модель запомнилась');
  await s.done();
});

test('Доспеха на герое нет: окно ведёт в «Экипировку», а не отказывает', async () => {
  const h = armorHero(6, false);
  delete h.bag.items.find((/** @type {any} */ x) => x.uid === 'i2').eq;
  const s = await open(h);
  await s.tap(BAR);
  assert.equal(await s.text(GO), 'Открыть «Экипировку»');
  await s.done();
});

test('Две разные пушки: вид выбирают при постановке, каждая зовётся своим именем и стреляет сама за себя', async () => {
  const s = await open(gunHero(15));
  await s.tap('.sheet-pane button:has-text("Начать")');
  await s.tap(act('eldritch-cannon'));
  await s.narrow();
  assert.equal(await s.shown(GO), 0, 'вид не выбран: ставить нечего');
  await s.page.locator('.drawer.is-in .so-grid').nth(0).locator('.so-it:has-text("Баллиста")').tap();
  await s.page.waitForTimeout(200);
  await s.page.locator('.drawer.is-in .so-grid').nth(1).locator('.so-it:has-text("Огнемёт")').tap();
  await s.page.waitForTimeout(200);
  assert.match(await s.text(GO), /^Поставить: .*баллиста и огнемёт/);
  await s.tap(GO);
  let st = await s.state();
  assert.deepEqual(st.sum.map((/** @type {any} */ x) => x.pick['cannon-kind']), ['cannon-force-ballista', 'cannon-flamethrower']);
  assert.match(await s.text('.app, body'), /баллиста/i, 'открылся лист пушки');
  await s.narrow();
  // баллиста: бросок атаки той пушкой, чей лист открыт
  await s.tap('.sheet-pane .ow-can .use-btn');
  await s.page.evaluate(() => { const b = /** @type {any[]} */ ([...document.querySelectorAll('.drawer.is-in .use-btn')]).filter((x) => x.offsetParent).pop(); b?.click(); });
  await s.page.waitForTimeout(800);
  st = await s.state();
  assert.deepEqual(st.turn.used.guns, [st.sum[0].uid]);
  await s.done();
});
