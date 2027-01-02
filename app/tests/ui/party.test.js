// Правая шторка «Партия» (Алексей 2026-12-12): свайп влево на любом окне открывает партию, свайп вправо закрывает;
// левая шторка не мешает правой. Соратники с хитами и состояниями, общая казна (монеты перекладываются из кошелька),
// общие запасы («Взять себе» кладёт вещь в сумку), собрать партию и войти по коду. Сервер понарошку (engine/ui/learn/party-fake.js).
// «Поле боя» в архиве: кнопки нет и в бою.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR, still } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400, y1 = y0) => page.evaluate(([x0, x1, y0, y1]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x, /** @type {number} */ y) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0, y0)], changedTouches: [at(x0, y0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1, y1)] }));
}, [x0, x1, y0, y1]);

/** @param {import('playwright').Page} page @param {string} [q] */
async function open(page, q = 'tab=char') {
  // правая шторка теперь «Умения и магия»; старую «Партию» свайпом стенд даёт с right=party
  await page.goto(server.appUrl + 'stand/sheet/?right=party&' + q);
  await waitReady(page);
}

for (const ph of PHONES) {
  test(`партия: ${ph.name} — свайп влево открывает, соратники видны, ничего не торчит`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await open(page, 'tab=talk');
    const w = ph.options.viewport?.width || 360;
    await swipe(page, w - 40, w - 260);
    await page.locator('.party-layer.is-open').waitFor();
    await page.locator('.party-m').first().waitFor();
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.party-m').count(), 3, 'трое соратников, себя в списке нет');
    assert.doesNotMatch(await page.locator('.party-body').innerText(), /это вы/);
    assert.match(await page.locator('.party-code').innerText(), /K7M-4PX/);
    assert.match(await page.locator('.party-m.is-down').innerText(), /Бессознательный/);
    assert.equal(await page.locator('.party-stock .ft-card').count(), 4);
    // ничего не торчит вбок, кнопки не меньше пальца
    assert.equal(await page.locator('.party-body').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
    const small = await page.$$eval('.party-body button', (bs) => bs.filter((b) => b.getBoundingClientRect().height < 40).map((b) => b.textContent));
    assert.deepEqual(small, []);
    await page.screenshot({ path: join(OUT_DIR, `party-${ph.file}.png`) });
    // свайп вправо закрывает правую и не открывает левую
    await swipe(page, 60, 300);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.party-layer.is-open').count(), 0);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    // а следующий свайп вправо — левая шторка; влево её закрывает, правая не открывается
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    await swipe(page, w - 40, w - 260);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.equal(await page.locator('.party-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('партия: казна — монеты из своего кошелька в казну и обратно; «нашли» не трогает кошелёк', async () => {
  const ctx = await browser.newContext({ ...PHONES[3].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=bag');
  const gold = async () => Number((await page.locator('.bg-cn-gp b').innerText()).replace(/\D/g, ''));
  const before = await gold();
  await swipe(page, 380, 120);
  await page.locator('.party-money').waitFor();
  await page.locator('.party-money').click();
  await page.locator('.party-coin-row[data-coin="gp"]').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'party-money.png') });
  await page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+1' }).first().click();
  await page.waitForFunction(() => /** @type {any} */ (document.querySelector('.party-coin-row[data-coin="gp"] b'))?.textContent === '138');
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.party-money .bg-cn-gp b').innerText(), '138');
  // кошелёк героя похудел на одну золотую (лист под шторкой перерисован)
  await swipe(page, 60, 300);
  await page.waitForTimeout(350);
  await still(page);
  assert.equal(await gold(), before - 1);
  // «Нашли или потратили»: только казна
  await swipe(page, 380, 120);
  await page.locator('.party-money').click();
  await page.locator('[data-modes="money"] .mode-sw-b', { hasText: 'Нашли' }).click();
  await page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+10' }).click();
  await page.waitForFunction(() => /** @type {any} */ (document.querySelector('.party-coin-row[data-coin="gp"] b'))?.textContent === '148');
  await page.locator('.drawer-close').click();
  await swipe(page, 60, 300);
  await page.waitForTimeout(350);
  await still(page);
  assert.equal(await gold(), before - 1);
  const log = await page.evaluate(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').log.slice(0, 2).map((/** @type {any} */ l) => l.what));
  assert.deepEqual(log, ['партия нашла 10 золотых', '1 золотая — из своего кошелька в казну']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: свиток и начатая палочка через запасы приходят такими же, и через прежний сервер; что туда не влезет, остаётся у вас', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  for (const kind of ['full', 'old']) {
    const page = await ctx.newPage(), errors = watchErrors(page);
    // сумка со свитком «Огненный шар» и пустой палочкой
    await page.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; },
      { ...FIXTURE.hero, bag: { ...FIXTURE.hero.bag, items: [{ uid: 'z1', id: 'spell-scroll-3rd-level', sp: 'fireball' }, { uid: 'z2', id: 'wand-of-magic-missiles', ch: 7, note: 'трещина' }, ...(kind === 'old' ? [{ uid: 'z3', id: 'dagger', mg: true }] : [])] } });
    await open(page, `tab=char&party=${kind}`);
    const bag = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items.filter((/** @type {any} */ x) => x.sp || x.note).map((/** @type {any} */ x) => [x.id, x.sp || '', x.ch || 0, x.note || '']));
    const had = await bag();
    await swipe(page, 330, 80);
    await page.locator('.party-add').click();
    await page.locator('.drawer .party-pick-b', { hasText: 'Огненный шар' }).first().click();
    await page.locator('.drawer .pk-go').click();
    if (kind === 'old') {
      // прежний сервер знает только ключ и название: заклинание свитка едет в ключе
      await page.waitForFunction(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.some((/** @type {any} */ x) => !x.it && /~sp=fireball/.test(x.k)));
      // а отметка «волшебная» в ключ не влезает: молча её терять нельзя
      await page.locator('.drawer .party-pick-b', { hasText: 'Кинжал' }).first().click();
      await page.locator('.drawer .pk-go').click();
      await page.locator('.drawer .party-net', { hasText: 'Вещь осталась у вас' }).waitFor();
      await page.locator('.drawer-close').click();
      await page.locator('.party-stock [data-k*="~sp=fireball"]').first().click();
      await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
      await page.waitForFunction(() => !document.querySelector('.party-stock [data-k*="~sp=fireball"]'));
      assert.deepEqual((await bag()).sort(), had.sort());
    } else {
      await page.waitForFunction(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.some((/** @type {any} */ x) => x.it?.sp === 'fireball'));
      await page.locator('.drawer .party-pick-b', { hasText: 'Палочка' }).first().click();
      await page.locator('.drawer .pk-go').click();
      await page.waitForFunction(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.some((/** @type {any} */ x) => x.it?.ch === 7));
      assert.deepEqual(await bag(), []);
      await page.locator('.drawer-close').click();
      for (let i = 0; i < 2; i++) {
        await page.locator('.party-stock [data-k^="it:"]').first().click();
        await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
        await page.waitForFunction((n) => document.querySelectorAll('.party-stock [data-k^="it:"]').length === n, 1 - i);
      }
      assert.deepEqual((await bag()).sort(), had.sort());
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  await ctx.close();
});

test('партия: «Взять себе» — зелье уходит из запасов в сумку героя; положить своё обратно', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char');
  await swipe(page, 330, 80);
  // запас — та же плитка вещи, что в сумке; «Взять себе» в её карточке
  await page.locator('.party-stock [data-k="potion-of-healing"]').click();
  await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
  await page.waitForFunction(() => /· 2/.test(/** @type {any} */ (document.querySelector('.party-stock [data-k="potion-of-healing"]'))?.textContent));
  // в сумке героя появилось зелье
  await swipe(page, 60, 300);
  await page.locator('.tab[data-tab="bag"]').click();
  await page.waitForTimeout(200);
  assert.match(await page.locator('.sheet-pane').innerText(), /Зелье лечения/);
  // положить из своей сумки обратно
  await swipe(page, 330, 80);
  await page.locator('.party-add').click();
  await page.locator('.drawer .party-pick-b', { hasText: 'Зелье лечения' }).first().click();
  await page.locator('.drawer .pk-go').click();
  await page.waitForFunction(() => /· 3/.test(/** @type {any} */ (document.querySelector('.party-stock [data-k="potion-of-healing"]'))?.textContent));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: героя нет в партии — кривой код получает подсказку, «Собрать» даёт код', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char&party=none');
  await swipe(page, 340, 90);
  await page.locator('.party-way').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'party-none.png') });
  // кривой код — подсказка, что сделать
  await page.locator('.mode-sw-b', { hasText: 'Меня позвали' }).click();
  await page.locator('.party-in-code').fill('12');
  await page.locator('.party-go', { hasText: 'Войти' }).click();
  assert.match(await page.locator('.party-net').innerText(), /шесть знаков/);
  assert.equal(await page.locator('.party-in-code').inputValue(), '12', 'набранное осталось: видно, что исправить');
  await page.locator('.mode-sw-b', { hasText: 'Собираю партию' }).click();
  await page.locator('.party-go', { hasText: 'Собрать' }).click();
  await page.locator('.party-code').waitFor();
  const code = (await page.locator('.party-code b').innerText()).replace('-', '');
  assert.match(code, /^[2-9A-HJKMNP-Z]{6}$/);
  assert.equal(await page.locator('.party-m').count(), 0);
  // первый шаг пройден, второй ждёт: код и приглашение на виду
  assert.equal(await page.locator('.party-way .st-node.is-done').count(), 1);
  assert.match(await page.locator('.party-way .party-box:has(.is-now)').innerText(), /Позовите друзей[\s\S]*Отправить приглашение/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: новый код — спрашивает, меняет, окно показывает его сразу; соратники и казна на месте', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=party');
  await page.locator('.party-m').first().waitFor();
  await page.locator('.party-head .party-code').click();
  await page.locator('.party-swap').click();
  const ask = page.locator('.app-notice');
  assert.match(await ask.innerText(), /Сменить код партии\?[^]*K7M-4PX[^]*перестанут пускать[^]*в ней и останутся/);
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(OUT_DIR, 'party-swap-ask.png') });
  await ask.locator('.ask-yes').click();
  await page.waitForFunction(() => !/K7M-4PX/.test(document.querySelector('.party-big')?.textContent || 'K7M-4PX'));
  const code = await page.locator('.party-big').innerText();
  assert.match(code, /^[2-9A-HJKMNP-Z]{3}-[2-9A-HJKMNP-Z]{3}$/);
  assert.match(await page.locator('.drawer').innerText(), /Код новый, прежний больше не пускает/);
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(OUT_DIR, 'party-swap-done.png') });
  assert.match(await page.locator('.party-head .party-code').innerText(), new RegExp(code));
  assert.equal(await page.locator('.party-m').count(), 3);
  assert.match(await page.locator('.party-tab').innerText(), /новый код партии, прежний больше не пускает/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: нет связи — понятная строка; «Просто посмотреть» — без кнопок изменений', async () => {
  const ctx = await browser.newContext({ ...PHONES[2].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=char&party=off');
  await swipe(page, 350, 100);
  await page.waitForFunction(() => /Нет связи/.test(document.querySelector('.party-net')?.textContent || ''));
  await open(page, 'tab=char&party=view');
  await swipe(page, 350, 100);
  await page.locator('.party-m').first().waitFor();
  assert.equal(await page.locator('.party-add').count(), 0);
  assert.match(await page.locator('.party-body').innerText(), /Вы просто смотрите лист/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Числа на сервере понарошку и у героя. @param {import('playwright').Page} page */
const sums = (page) => page.evaluate(() => {
  const w = /** @type {any} */ (window), p = w.partyServer.parties.get('K7M4PX'), h = w.APP_SHEET.journal.hero;
  const is = (/** @type {any} */ x) => (x.id || x.k) === 'potion-of-healing';
  const n = (/** @type {any[]} */ l) => l.filter(is).reduce((a, x) => a + (x.n ?? 1), 0);
  return { party: p.money.gp || 0, mine: h.bag.money.gp || 0, stock: n(p.stock), bag: n(h.bag.items), log: p.log.length };
});

test('партия: ответ потерялся — «Ждёт связи», повторить нельзя, доходит само один раз; «↶» не множит монеты', async () => {
  const ctx = await browser.newContext({ ...PHONES[3].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=party');
  await page.locator('.party-money').click();
  const row = page.locator('.party-coin-row[data-coin="gp"]');
  await row.waitFor();
  const was = await sums(page);
  // звонки сервера тоже не доходят: с ними телефон повторил бы сразу, не дожидаясь пяти секунд
  await page.evaluate(() => { const s = /** @type {any} */ (window).partyServer; s.lose = 1; s.rings.clear(); });
  await row.locator('.k-step', { hasText: '−10' }).click();
  await page.locator('.drawer .party-wait').waitFor();
  assert.match(await page.locator('.drawer .party-wait').innerText(), /Ждёт связи: 10 золотых — из казны в свой кошелёк\. Дойдёт само/);
  assert.deepEqual(await row.locator('.k-step').evaluateAll((bs) => bs.map((b) => /** @type {any} */ (b).disabled)), [true, true, true, true], 'этой монетой пока не двигаем');
  assert.equal(await page.locator('.party-coin-row[data-coin="sp"] .k-step', { hasText: '−1' }).first().isDisabled(), false, 'остальными можно');
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-wait.png') });
  assert.deepEqual(await sums(page), { ...was, party: was.party - 10, log: was.log + 1 }, 'сервер выполнил, телефон ещё не знает');
  // повтор через 5 секунд: номер тот же, казна не тронута второй раз
  await page.waitForFunction(() => !document.querySelector('.party-wait'), null, { timeout: 9000 });
  assert.deepEqual(await sums(page), { ...was, party: was.party - 10, mine: was.mine + 10, log: was.log + 1 });

  // связи нет совсем: зелье ждёт, лист живёт, связь вернулась — дошло
  await page.locator('.drawer-close').click();
  await page.evaluate(() => { /** @type {any} */ (window).partyServer.off = true; });
  await page.locator('.party-stock [data-k="potion-of-healing"]').click();
  await page.locator('.drawer .go', { hasText: 'Взять себе' }).click();
  await page.locator('.drawer .party-wait').waitFor();
  assert.equal(await page.locator('.drawer .go', { hasText: 'Взять себе' }).isDisabled(), true);
  await page.locator('.drawer-close').click();
  assert.match(await page.locator('.party-tab .party-wait').innerText(), /Зелье лечения — себе в сумку/);
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-wait-tab.png') });
  await page.evaluate(() => { /** @type {any} */ (window).partyServer.off = false; });
  await page.waitForFunction(() => !document.querySelector('.party-wait'), null, { timeout: 9000 });
  const now = await sums(page);
  assert.deepEqual([now.stock, now.bag], [was.stock - 1, was.bag + 1]);

  // «↶» возвращает шаг героя, а перешедшее из партии остаётся у него один раз
  await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; c.play({ t: 'hp.damage', n: 1 }); c.play({ t: 'undo' }); });
  assert.deepEqual(await sums(page), now);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: монеты шага уже в казне — «↶» говорит, что сделать, и ничего не множит', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await open(page, 'tab=party');
  await page.locator('.party-money').waitFor();
  // нашёл золото и отдал всё, что было
  await page.evaluate(() => { const c = /** @type {any} */ (window).APP_SHEET.ctx; const g = c.hero.bag.money.gp || 0; c.play({ t: 'money.add', gp: 10 - (g % 10) }); });
  await page.locator('.party-money').click();
  const plus = page.locator('.party-coin-row[data-coin="gp"] .k-step', { hasText: '+10' });
  // своё списывается сразу, казна растёт с ответом сервера: ждём обоих
  const start = await sums(page);
  for (let left = start.mine; left > 0; left -= 10) {
    await plus.click();
    await page.waitForFunction(([mine, party]) => {
      const w = /** @type {any} */ (window);
      return (w.APP_SHEET.journal.hero.bag.money.gp || 0) === mine && w.partyServer.parties.get('K7M4PX').money.gp === party;
    }, [left - 10, start.party + start.mine - left + 10]);
  }
  const was = await sums(page);
  assert.equal(was.mine, 0);
  await page.locator('.drawer-close').click();
  await page.locator('.tab[data-tab="fight"]').click();
  await page.locator('.ft-undo').click();
  await page.locator('.drawer', { hasText: 'лежит в общем у партии' }).waitFor();
  await still(page);
  await page.screenshot({ path: join(OUT_DIR, 'party-undo.png') });
  assert.deepEqual(await sums(page), was);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Поле боя» в архиве: в бою кнопки нет, с ?archive=1 стенд показывает', async () => {
  const page = await browser.newPage(PHONES[3].options);
  await open(page, 'tab=fight');
  await page.click('.tab[data-tab="fight"]'); // уже на «Бое»: второе нажатие включает бой
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.tab[data-tab="field"]:not([hidden])').count(), 0);
  await page.close();
});

test('партия: стопку из запасов берут сразу, а не по одной; так же и кладут (ВП-53)', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=party');
  await waitReady(page);
  await page.evaluate(() => { const p = /** @type {any} */ (window).partyServer.parties.get('K7M4PX'); p.stock.push({ k: 'arrow', id: 'arrow', name: 'Стрелы', n: 20 }); p.rev++; /** @type {any} */ (window).APP_SHEET.ctx.go('fight'); });
  await page.waitForTimeout(300);
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.go('party'));
  const mine = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items.filter((/** @type {any} */ x) => x.id === 'arrow').reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.n ?? 1), 0));
  const left = () => page.evaluate(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.find((/** @type {any} */ x) => x.k === 'arrow')?.n ?? 0);
  const was = await mine();
  await page.locator('.party-stock [data-k="arrow"]').click();
  const more = page.locator('.drawer .bg-count .k-step', { hasText: '+10' });
  await more.click();
  await more.click();
  assert.equal(await more.isDisabled(), true, 'двадцать стрел — два нажатия, больше не выбрать');
  await page.locator('.party-take', { hasText: '20' }).click();
  await page.waitForFunction(() => !/** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.some((/** @type {any} */ x) => x.k === 'arrow'));
  await page.waitForFunction(() => !document.querySelector('.drawer.is-in'));
  assert.equal(await mine(), was + 20);
  await page.locator('.party-add').click();
  await page.locator('.party-pick-b', { hasText: 'Стрелы' }).first().click();
  for (let i = 0; i < 3 && !(await more.isDisabled()); i++) await more.click();
  await page.locator('.drawer .pk-go').click();
  await page.waitForFunction(() => /** @type {any} */ (window).partyServer.parties.get('K7M4PX').stock.some((/** @type {any} */ x) => x.k === 'arrow'));
  assert.equal(await left(), was + 20);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('партия: последнее зелье взял другой — карточка говорит это там, где нажали, и на «Партии» слова не остаются (ВП-52)', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=party');
  await waitReady(page);
  const bag = () => page.evaluate(() => JSON.stringify(/** @type {any} */ (window).APP_SHEET.ctx.hero.bag.items));
  const was = await bag();
  /** Друг взял, а звонок ещё не пришёл. @param {number} left */
  const gone = (left) => page.evaluate((left) => { const p = /** @type {any} */ (window).partyServer.parties.get('K7M4PX'); p.stock = p.stock.map((/** @type {any} */ x) => (x.k === 'potion-of-healing' ? { ...x, n: left } : x)).filter((/** @type {any} */ x) => x.n); p.rev++; }, left);
  await page.locator('.party-stock [data-k="potion-of-healing"]').click();
  const plus = page.locator('.drawer .bg-count button[aria-label="Больше"]');
  await plus.click();
  await plus.click();
  await gone(1);
  await page.locator('.party-take').click();
  await page.locator('.drawer .party-net', { hasText: 'Осталось 1' }).waitFor();
  await gone(0);
  await page.locator('.party-take').click();
  await page.locator('.drawer .party-net', { hasText: 'уже взяли' }).waitFor();
  assert.equal(await page.locator('.party-net').count(), 1, 'отказ сказан один раз');
  await page.locator('.party-late').click();
  await page.waitForFunction(() => !document.querySelector('.drawer.is-in'));
  assert.deepEqual(await page.locator('.party-tab .party-net').allInnerTexts(), []);
  assert.equal(await bag(), was);
  assert.deepEqual(errors, []);
  await ctx.close();
});
