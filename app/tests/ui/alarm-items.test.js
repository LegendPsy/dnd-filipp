// УЧЕБНАЯ ТРЕВОГА, участок «Предметы» и «Экипировка» (2027-01-02): код портили нарочно и смотрели, заметят ли проверки.
// Здесь то, чего не замечал никто: кнопка нажималась, окно закрывалось, а записывалось не то, не столько или ничего.
// Поэтому каждая проверка после нажатия смотрит на самого героя (вещь, деньги, заряды), а не только на вид окна.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { forgeHero } from '../helpers/feature-heroes.js';
import { payPlan } from '../../engine/ui/tabs/bag.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const BOOK = ['identify', 'chromatic-orb', 'magic-missile', 'shield', 'sleep', 'thunderwave'];
/** Волшебник 5 уровня с этими вещами. @param {any[]} items @param {Record<string, number>} [money] @param {any} [state] @returns {any} */
const mage = (items, money = {}, state = {}) => ({
  fmt: 1, id: 'stand-alarm', edition: '2014', books: 'all', who: { name: 'Вэл' },
  build: {
    gen: 'array', base: { str: 13, dex: 14, con: 12, int: 15, wis: 10, cha: 8 }, race: 'human', bg: 'acolyte', picks: {},
    lv: [1, 2, 3, 4, 5].map((n) => ({ cls: 'wizard', hp: n === 1 ? 'max' : 'avg', picks: n === 1 ? { 'wizard-spellbook': BOOK } : {} })),
  },
  state: { hp: { cur: 20, temp: 0 }, prep: { wizard: BOOK }, book: { wizard: BOOK }, ...state }, bag: { money, items },
});

/** @param {any} hero @param {string} [tab] @param {any} [view] */
async function open(hero, tab = 'bag', view = PHONES[3].options) {
  const ctx = await browser.newContext({ ...view, reducedMotion: 'reduce' });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&roll=auto`);
  await waitReady(page);
  const top = '.drawer-layer.is-open .drawer.is-in';
  const now = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero);
  const it = async (/** @type {string} */ uid) => (await now()).bag.items.find((/** @type {any} */ x) => x.uid === uid);
  const shut = async () => {
    for (let i = 0; i < 6 && await page.locator('.drawer-layer.is-open').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(350); }
    await still(page);
  };
  /** Нажать в верхнем окне кнопку со словами. @param {string | RegExp} n @param {string} [sel] */
  const press = async (n, sel = 'button') => {
    await page.locator(`${top} ${sel}`).filter({ hasText: n, visible: true }).last().click();
    await page.waitForTimeout(300);
  };
  /** Открыть вещь заново; more — раскрыть «Ещё». @param {string} uid @param {boolean} [more] */
  const item = async (uid, more) => {
    await shut();
    await page.locator(`.b2-it[data-uid="${uid}"]`).first().click();
    await page.locator(`${top} .it-care`).waitFor();
    await page.waitForTimeout(300);
    if (more) await press('Ещё', '.it-care-f');
  };
  const done = async () => { assert.deepEqual(errors, []); await ctx.close(); };
  return { page, top, now, it, shut, press, item, done };
}

test('размен: сдача возвращается вся, копейка в копейку', () => {
  const V = /** @type {Record<string, number>} */ ({ cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 });
  for (const [m, cost] of /** @type {[Record<string, number>, number][]} */ ([[{ gp: 1 }, 1], [{ pp: 1 }, 234], [{ ep: 1, cp: 3 }, 27], [{ pp: 2, sp: 4 }, 1999]])) {
    const d = payPlan(m, cost) || {};
    assert.equal(Object.entries(d).reduce((s, [k, n]) => s + V[k] * n, 0), -cost, JSON.stringify(m) + ' − ' + cost);
  }
});

test('компонент заклинания: «Купить» списывает его цену, вещь помнит своё заклинание; «Уже есть» денег не берёт', async () => {
  const s = await open(mage([{ uid: 'a', id: 'dagger' }], { gp: 200 }));
  await s.page.click('.b2-comp');
  await s.page.waitForTimeout(300);
  await s.page.click(`${s.top} [data-spell="identify"]`);
  await s.page.waitForTimeout(300);
  await s.press('Купить за 100');
  let h = await s.now();
  assert.equal(h.bag.money.gp, 100, 'жемчужина стоит 100 золотых');
  assert.equal(h.bag.items.filter((/** @type {any} */ x) => x.comp === 'identify').length, 1);
  assert.match(await s.page.locator(`${s.top} [data-spell="identify"]`).innerText(), /в сумке/, 'окно видит купленное');
  await s.page.click(`${s.top} [data-spell="chromatic-orb"]`);
  await s.page.waitForTimeout(300);
  await s.press('Уже есть');
  h = await s.now();
  assert.equal(h.bag.money.gp, 100);
  assert.equal(h.bag.items.filter((/** @type {any} */ x) => x.comp === 'chromatic-orb').length, 1);
  await s.done();
});

test('карточка вещи: снять, убрать из боя, закрепить и открепить, выбросить, хват', async () => {
  const s = await open(mage([{ uid: 'q', id: 'quarterstaff', eq: 'main' }, { uid: 'd', id: 'dagger', rdy: true }, { uid: 'r', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'x', id: 'rope-hempen-50-feet' }, { uid: 'c', id: 'sack' }]));
  await s.item('q');
  await s.press('Взять двумя руками');
  assert.equal((await s.it('q')).eq, 'both');
  await s.item('q');
  await s.press('Взять одной рукой');
  assert.equal((await s.it('q')).eq, 'main');
  await s.item('q');
  await s.press(/Снять|Убрать/, '.bg-off');
  assert.equal((await s.it('q')).eq, undefined, 'посох в сумке');
  await s.item('r');
  await s.press('Настроиться');
  assert.equal((await s.it('r')).att, true, 'настроились');

  const taken = async () => s.page.evaluate(() => { const el = document.querySelector('.drawer.is-in .it-ready'); return el?.getAttribute('aria-pressed'); });
  await s.item('d');
  const was = await taken();
  await s.press('К бою', '.it-ready');
  await s.item('d');
  const mid = await taken();
  assert.notEqual(mid, was, '«К бою» переключилось');
  await s.press('К бою', '.it-ready');
  await s.item('d');
  assert.equal(await taken(), was, 'и обратно');

  const pinned = async () => ((await s.now()).prefs?.pins || []).some((/** @type {any} */ p) => p.k === 'item' && p.id === 'd');
  await s.press('Под рукой', '.bg-pin');
  assert.equal(await pinned(), true);
  await s.item('d');
  await s.press('Под рукой', '.bg-pin');
  assert.equal(await pinned(), false, 'открепили');

  await s.item('c', true);
  await s.press('Выбросить', '.bg-drop');
  await s.page.click('.app-notice .ask-yes');
  await s.page.waitForTimeout(300);
  assert.equal(await s.it('c'), undefined, 'мешка больше нет');
  assert.equal((await s.now()).bag.items.length, 4, 'остальное цело');
  await s.done();
});

test('набор разбирается на вещи; вещь ложится в названное вместилище и достаётся из него', async () => {
  const s = await open(mage([{ uid: 'k', id: 'explorers-pack' }, { uid: 's', id: 'sack' }, { uid: 'p', id: 'chest' }, { uid: 'd', id: 'dagger' }, { uid: 'v', id: 'quiver' }, { uid: 'n', id: 'arrow', n: 12, in: 'v' }]));
  await s.item('k');
  await s.press('Разобрать набор');
  const ids = (await s.now()).bag.items.map((/** @type {any} */ x) => x.id);
  assert.ok(!ids.includes('explorers-pack') && ids.includes('bedroll'), ids.join(' '));
  await s.item('v');
  assert.match(await s.page.locator(s.top).innerText(), /внутри 12/, 'в колчане двенадцать стрел');
  for (const [uid, n] of [['p', 'Сундук'], ['s', 'Мешок']]) {
    await s.item('d', true);
    await s.press(`Положить в «${n}`);
    assert.equal((await s.it('d')).in, uid, n);
    await s.item(uid);
    assert.match(await s.page.locator(s.top).innerText(), /внутри 1 фунт/, 'кинжал весит фунт: ' + n);
  }
  await s.item('d', true);
  await s.press('Достать из');
  assert.equal((await s.it('d')).in, undefined);
  await s.done();
});

test('свиток: записывается выбранное заклинание; проклятие: сказали — записано, сняли — снято', async () => {
  const s = await open(mage([{ uid: 'w', id: 'spell-scroll-1st-level' }, { uid: 'h', id: 'harkons-bite', eq: 'neck', att: true }]));
  await s.item('w');
  await s.page.click(`${s.top} [data-id="sleep"]`);
  await s.press('Записать на свиток');
  assert.equal((await s.it('w')).sp, 'sleep');
  for (const how of ['Снято «Снятием проклятия»', 'Мастер сказал: снято']) {
    await s.item('h', true);
    await s.press('Мастер говорит: вещь проклята');
    assert.ok((await s.it('h')).cu, 'проклятие записано');
    await s.item('h');
    await s.press(how);
    assert.equal((await s.it('h')).cu, undefined, how);
  }
  await s.done();
});

test('находка: «Обнаружение магии» пишет сказанное, выбранный способ изучения доходит до героя', async () => {
  const find = (/** @type {string} */ uid) => ({ uid, name: 'Находка ' + uid, hid: true });
  const s = await open(mage([find('a'), find('b'), find('c'), { uid: 'j', id: 'pearl' }], {}, {}));
  await s.item('a');
  await s.press(/^Не волшебная/, '.bg-study .mode-sw-b');
  assert.equal((await s.it('a')).mg, false);
  await s.item('a');
  await s.press(/^Волшебная/, '.bg-study .mode-sw-b');
  assert.equal((await s.it('a')).mg, true);

  const study = async (/** @type {string} */ uid, /** @type {string} */ how) => {
    await s.item(uid);
    await s.press(how, '.bg-study .mode-sw-b');
    await s.press('Обычная вещь, не волшебная');
    assert.equal((await s.it(uid)).hid, undefined, 'изучена: ' + how);
    return (await s.now()).state;
  };
  // «Опознание» ячейкой тратит ячейку, отдых от чужого «Опознания» не случается, хиты на месте
  const was = (await s.now()).state;
  const spent = (/** @type {any} */ st) => Object.values(st.slots?.used || {}).reduce((/** @type {number} */ n, x) => n + Number(x), 0);
  assert.equal(spent(await study('a', 'наложил другой')), spent(was), 'чужое заклинание ничего не стоит');
  assert.equal(spent(await study('b', '«Опознание» ячейкой')), spent(was) + 1, 'своё стоит ячейку');
  await s.done();
});

test('цена и покупка: цена мастера точная, «Купить ещё» берёт деньги и даёт вещь, пачка кладётся целиком', async () => {
  const s = await open(mage([{ uid: 'a', id: 'arrow', n: 7 }, { uid: 'g', name: 'Серебряные иглы' }], { gp: 5 }));
  await s.item('a', true);
  await s.press(/Продать или купить/, '.it-price');
  await s.press('Купить ещё 20');
  assert.equal((await s.it('a')).n, 27);
  assert.equal((await s.now()).bag.money.gp, 4);
  await s.item('g', true);
  await s.press(/Цена и продажа/, '.it-price');
  await s.page.fill(`${s.top} .bg-price-in`, '12.5');
  await s.press('Записать цену');
  assert.equal((await s.it('g')).price, 12.5);
  await s.page.fill(`${s.top} .bg-price-in`, '');
  await s.press('Записать цену');
  assert.equal((await s.it('g')).price, undefined, 'пустая цена стирает прежнюю');
  // стрел 27, продают одну
  await s.page.evaluate(() => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play({ t: 'item.price', uid: 'a', gp: 1 }); A.redraw(); });
  await s.item('a', true);
  await s.press(/Продать или купить/, '.it-price');
  await s.press('Продать одну');
  await s.page.click('.app-notice .ask-yes');
  await s.page.waitForTimeout(300);
  assert.equal((await s.it('a')).n, 26);
  assert.equal((await s.now()).bag.money.gp, 5);

  // из «Находки»: положить и купить пачку
  const bolts = async () => (await s.now()).bag.items.filter((/** @type {any} */ x) => x.id === 'bolt').reduce((/** @type {number} */ n, /** @type {any} */ x) => n + (x.n ?? 1), 0);
  for (const [word, n, gp] of /** @type {[string, number, number][]} */ ([['Положить в сумку', 20, 5], ['Купить за', 40, 4]])) {
    await s.shut();
    await s.page.click('.b2-add');
    await s.page.fill('.bg-find', 'арбалетные болты');
    await s.page.click('.bg-pick-r[data-id="bolt"]');
    await s.page.waitForTimeout(300);
    await s.press(word);
    assert.equal(await bolts(), n, word);
    assert.equal((await s.now()).bag.money.gp, gp, word);
  }

  // своя вещь: три штуки
  await s.shut();
  await s.page.click('.b2-add');
  await s.page.fill('.bg-find', 'Сушёные грибы');
  await s.page.click('.bg-own .ft-card:has-text("Своя вещь")');
  await s.page.waitForTimeout(300);
  await s.page.click(`${s.top} .bg-count [aria-label="Больше"]`);
  await s.page.click(`${s.top} .bg-count [aria-label="Больше"]`);
  await s.press('Положить в сумку');
  assert.equal((await s.now()).bag.items.find((/** @type {any} */ x) => x.name === 'Сушёные грибы')?.n, 3);
  await s.done();
});

test('«Экипировка»: окно места снимает, меняет хват, настраивает и надевает на своё место', async () => {
  const s = await open(mage([{ uid: 'q', id: 'quarterstaff', eq: 'main' }, { uid: 'd', id: 'dagger' }, { uid: 'r', id: 'ring-of-protection', eq: 'ring1' }]), 'gear');
  /** Окно места, где лежит вещь. @param {string} uid */
  const place = async (uid) => {
    await s.shut();
    await s.page.locator(`.sheet-pane .ft-card[data-uid="${uid}"], .sheet-pane [data-uid="${uid}"]`).first().click();
    await s.page.waitForTimeout(350);
    await s.press('Заменить', '.it-swap');
    await s.page.waitForSelector('.gr-held');
  };
  await place('q');
  await s.press('Взять двумя руками', '.gr-grip');
  assert.equal((await s.it('q')).eq, 'both');
  await place('r');
  await s.press('Настроиться', '.gr-held button');
  assert.equal((await s.it('r')).att, true);
  await place('r');
  const less = (await s.page.locator('.gr-held').innerText()).replace(/\s+/g, ' ');
  const kd = /КД (\d+) → (\d+)/.exec(less);
  assert.ok(kd && Number(kd[2]) === Number(kd[1]) - 1, 'снять кольцо защиты — КД меньше на 1: ' + less);
  await place('q');
  await s.press('Убрать в сумку', '.gr-off');
  assert.equal((await s.it('q')).eq, undefined);
  await s.shut();
  await s.page.click('.g2-free[data-hand="off"]');
  await s.page.click('.gr-pick-r[data-uid="d"]');
  await s.page.click('.pk-go');
  await s.page.waitForTimeout(300);
  assert.equal((await s.it('d')).eq, 'off', 'кинжал во второй руке, а не в основной');
  await s.done();
});

test('окна «Экипировки»: «Надеть», «Настройка» и «К бою» делают дело с той вещью, на которую нажали', async () => {
  const s = await open(mage([{ uid: 'a', id: 'boots-of-speed' }, { uid: 'b', id: 'ring-of-protection' }, { uid: 'c', id: 'cloak-of-protection' }, { uid: 'd', id: 'dagger', rdy: true }, { uid: 'e', id: 'club' }, { uid: 'z', id: 'common-clothes', eq: 'worn' }]), 'gear');
  for (const uid of ['c', 'b', 'a']) {
    await s.shut();
    await s.page.click('[data-sec="worn"] .b2-edit');
    await s.page.waitForTimeout(350);
    await s.page.click(`${s.top} .gr-pick-r[data-uid="${uid}"]`);
    await s.page.click(`${s.top} .pk-go`);
    await s.page.waitForTimeout(300);
    assert.ok((await s.it(uid)).eq, 'надето: ' + uid);
  }
  for (const uid of ['c', 'b', 'a']) {
    await s.shut();
    await s.page.click('.g2-full');
    await s.page.waitForTimeout(350);
    await s.page.click(`${s.top} .gr-pick-r[data-uid="${uid}"]`);
    await s.page.click(`${s.top} .pk-go`);
    await s.page.waitForTimeout(300);
    assert.equal((await s.it(uid)).att, true, 'настроены: ' + uid);
  }
  await s.shut();
  await s.page.click('[data-sec="ready"] .b2-edit');
  await s.page.waitForTimeout(350);
  const on = (/** @type {string} */ uid) => s.page.locator(`${s.top} .gr-rdy-r[data-uid="${uid}"]`).evaluate((e) => e.classList.contains('is-on') || e.getAttribute('aria-pressed') === 'true' || !!e.closest('.is-on'));
  const was = await on('e'), other = await on('d');
  for (const want of [!was, was]) {
    await s.page.click(`${s.top} .gr-rdy-r[data-uid="e"]`);
    await s.page.waitForTimeout(300);
    assert.equal(await on('e'), want);
    assert.equal(await on('d'), other, 'соседний кинжал не тронут');
  }
  await s.done();
});

test('второе кольцо вместо названного; «Под рукой» закрепляет и убирает; «Груз» называет предел героя', async () => {
  const s = await open(mage([{ uid: 'a', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'b', id: 'ring-of-swimming', eq: 'ring2' }, { uid: 'n', id: 'ring-of-feather-falling' }, { uid: 'd', id: 'dagger' }]));
  await s.item('n');
  await s.press(/вместо «?Кольцо плавания/, '.it-wear');
  assert.equal((await s.it('n')).eq, 'ring2');
  assert.equal((await s.it('b')).eq, undefined);
  assert.equal((await s.it('a')).eq, 'ring1', 'другое кольцо на месте');

  await s.shut();
  await s.page.click('.b2-load');
  await s.page.waitForTimeout(300);
  const carry = await s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.sheet.carry);
  assert.match(await s.page.locator(s.top).innerText(), new RegExp(`из ${carry} фунт`));

  const pins = async () => ((await s.now()).prefs?.pins || []).map((/** @type {any} */ p) => p.id).join();
  await s.item('d');
  await s.press('Под рукой', '.bg-pin');
  assert.equal(await pins(), 'd');
  await s.shut();
  await s.page.click('[data-sec="hand"] .b2-edit');
  for (const [uid, want] of [['a', 'd,a'], ['d', 'a']]) {
    await s.page.waitForTimeout(350);
    await s.page.click(`${s.top} .bg-hand-r[data-uid="${uid}"]`);
    await s.page.waitForTimeout(300);
    assert.equal(await pins(), want);
  }
  await s.done();
});

test('окно класса доспеха: «Надеть» и «Настроиться» делают это с вещью', async () => {
  const s = await open(mage([{ uid: 'r', id: 'ring-of-protection', eq: 'ring1' }]), 'fight');
  await s.page.click('.vit-ac');
  await s.page.click('.drawer .ac-up[data-up="item:r"] button');
  await s.page.waitForTimeout(400);
  await s.press('Настроиться');
  assert.equal((await s.it('r')).att, true);
  await s.done();
});

test('заряды: тратится и возвращается ровно один, заклинание берёт выбранное число; «Срок прошёл» возвращает раз', async () => {
  const raven = 'figurine-of-wondrous-power-silver-raven';
  const s = await open(mage([{ uid: 'w', id: 'wand-of-fireballs', eq: 'main', att: true }, { uid: 'f', id: raven }]));
  const left = () => s.page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.sheet.charges.w.left);
  const full = await left();
  await s.item('w');
  await s.press('Потратить заряд');
  assert.equal(await left(), full - 1);
  await s.item('w');
  await s.press('Вернуть заряд');
  assert.equal(await left(), full);
  await s.item('w');
  await s.press(/^3 заряда/, '.ch-spell .go');
  assert.equal(await left(), full - 3);

  const res = () => s.page.evaluate(() => { const r = /** @type {any} */ (window).APP_SHEET.ctx.sheet.res; const k = Object.keys(r).find((x) => x.includes('silver-raven')); return k && r[k].left; });
  await s.page.evaluate((id) => { const A = /** @type {any} */ (window).APP_SHEET; A.ctx.play({ t: 'use', act: id + '-b1' }); A.redraw(); }, raven);
  assert.equal(await res(), 0, 'ворона выпустили');
  await s.item('f');
  await s.press('Срок прошёл');
  assert.equal(await res(), 1);
  await s.done();
});

test('хранящий предмет: «Наложить на себя» лечит самого героя', async () => {
  const s = await open(forgeHero(11), 'fight');
  const hp = async () => (await s.now()).state.hp.cur;
  const was = await hp();
  await s.page.locator('.sheet-pane .ft-card:has-text("Лечение ран")').first().click();
  await s.page.waitForTimeout(350);
  await s.press('На себя', '.mode-sw-b');
  await s.press('Наложить на себя');
  await s.page.waitForTimeout(600);
  assert.ok(await hp() > was, `хиты выросли: ${was} → ${await hp()}`);
  await s.done();
});

test('примерка в карточке говорит, что вещь заработает после настройки', async () => {
  const s = await open(mage([{ uid: 'r', id: 'ring-of-protection' }]));
  await s.item('r');
  assert.match(await s.page.locator(`${s.top} .it-try`).innerText(), /после настройки/);
  await s.done();
});

test('компьютер: надетое мышью в сумку', async () => {
  const s = await open(mage([{ uid: 'r', id: 'ring-of-protection', eq: 'ring1' }, { uid: 'd', id: 'dagger' }]), 'bag', { viewport: { width: 1440, height: 900 } });
  const a = /** @type {any} */ (await s.page.locator('.sheet-pane [data-sec="worn"] .ft-card[data-uid="r"]').first().boundingBox());
  const b = /** @type {any} */ (await s.page.locator('.w-p2').first().boundingBox());
  await s.page.mouse.move(a.x + 20, a.y + 20);
  await s.page.mouse.down();
  await s.page.mouse.move(a.x + 50, a.y + 40, { steps: 4 });
  await s.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await s.page.mouse.up();
  await s.page.waitForTimeout(400);
  assert.equal((await s.it('r')).eq, undefined, 'кольцо снято');
  await s.done();
});
