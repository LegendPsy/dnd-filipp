// «Бросок на листе» — подача бросков версии 2.0 (Алексей 2026-12-23: «абсолютно новую версию… саму подачу, как это
// выглядит… в двух вариантах: с возможностью бросить кубик самому и без возможности»). Код: engine/ui/roll2.js.
// Лист как стол, карточка в руке (Алексей 2026-12-25: «Заменяем старую на новую»): бросок начинается на карточке, рука
// опускает её, кубик летит от кнопки на лист; лёг — под ним число и из чего оно сложено, карточка поднимается.
//  — «Сразу результат»: нажали бросок — кубик летит сам, итог сразу; преимущество и умения применяются к лежащему
//    кубику: он остаётся тем же числом, докидывается только недостающий;
//  — «Бросаю сам»: кубик ждёт в руке, до броска числа не видно; нажали или смахнули — летит;
//  — честность: выключить и снова включить преимущество нельзя ради другого числа, второй кубик вернётся тем же;
//  — атака: «Попал / Мимо» в том же окне, урон там же, «Готово» закрывает и окно, и карточку (окно применения,
//    подробно tests/ui/use2.test.js);
//  — крит золотой, 1 на кубике красная; всё помещается на маленьком телефоне;
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { inHand } from '../helpers/roll.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** «Бросить» жмёт сама проверка @type {import('playwright').Browser} */ let manual;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true, leave: true });
  manual = await launch({ tray: true, hold: true });
});
after(async () => {
  await browser?.close();
  await manual?.close();
  await server?.close();
});

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/**
 * Кубики ядра по заказу: 'mid' — без 1 и 20 (как в attack-quick), 'crit' — всегда наибольшее, 'one' — всегда 1.
 * @param {import('playwright').BrowserContext} ctx @param {'mid'|'crit'|'one'} how
 */
const fixDice = (ctx, how) => ctx.addInitScript((/** @type {string} */ how) => {
  let k = 0;
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (/** @type {any} */ a) => {
    if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
    a[0] = how === 'crit' ? 19 : how === 'one' ? 0 : 10 + (k++ % 7);
    return a;
  };
}, how);

/** @param {import('playwright').Page} page @returns {Promise<number>} сколько раз кубики уже легли */
const lands = (page) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);

/** Дождаться нового итога: кубики легли ещё раз после `was`. @param {import('playwright').Page} page @param {number} was */
async function landed(page, was) {
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, was, { timeout: 30000 });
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

/** Кубики на листе: вид, число ядра и верхняя грань. @param {import('playwright').Page} page */
const dice = (page) => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice
  .map((/** @type {any} */ d) => ({ id: d.id, value: d.value, shown: d.shown, state: d.state })));

/** Открыть левую шторку и нажать навык. @param {import('playwright').Page} page @param {string} skill */
async function rollSkill(page, skill) {
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator(`.side-r[data-skill="${skill}"]`).click();
}

/** Карточка первого оружия → «Бросить 1к20 + …» прямо на ней. @param {import('playwright').Page} page */
async function attack(page) {
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow .r3-go').click();
  await page.locator('.r2-layer.is-open').waitFor();
}

/**
 * Рука подняла карточку, и лист больше не вздрагивает. На двадцатке число бьёт по листу: весь лист уходит вниз на 5 точек
 * и возвращается, а начинается это под конец подъёма. Поэтому ждём покоя три кадра подряд, и у карточки, и у листа под ней.
 * @param {import('playwright').Page} page
 */
const lifted = (page) => page.waitForFunction(() => {
  const w = /** @type {any} */ (window);
  const p = document.querySelector('.r2-panel');
  const still = !!p && !document.querySelector('.r2-layer.is-fold') && !p.getAnimations().length && !document.querySelector('.r2-ui')?.getAnimations().length;
  w.STILL = still ? (w.STILL || 0) + 1 : 0;
  if (w.STILL < 3) return false;
  w.STILL = 0;
  return true;
}, null, { timeout: 15000 });

/** Ничего не наезжает: итог выше карточки, кнопки не меньше 44 точек, кубики лежат над карточкой. @param {import('playwright').Page} page @param {string} at */
async function fits(page, at) {
  // карточка уже поднята: рука несёт её четверть секунды
  await lifted(page);
  const m = await page.evaluate(() => {
    const box = (/** @type {string} */ q) => {
      const r = /** @type {Element} */ (document.querySelector(q)).getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width };
    };
    const title = /** @type {HTMLElement} */ (document.querySelector('.r2-title'));
    return {
      vw: innerWidth, vh: innerHeight,
      res: box('.r2-res'), panel: box('.r2-panel'), head: box('.r2-head'), foot: box('.r2-foot'),
      titleCut: title.scrollWidth > title.clientWidth + 1,
      btns: [...document.querySelectorAll('.r2-foot .r2-btn, .r2-hist')].filter((b) => !(/** @type {HTMLElement} */ (b).hidden)).map((b) => { const r = b.getBoundingClientRect(); return { h: r.height, w: r.width, left: r.left, right: r.right }; }),
      rows: [...document.querySelectorAll('.r2-row')].map((b) => { const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; }),
      small: [...document.querySelectorAll('.r2-stage *, .r2-foot *')].filter((n) => n.children.length === 0 && (n.textContent || '').trim() && parseFloat(getComputedStyle(n).fontSize) < 11).length,
      dice: /** @type {any} */ (window).APP_TRAY.dice.map((/** @type {any} */ d) => ({ x: d.x, y: d.y, r: d.r })),
    };
  });
  assert.ok(m.res.bottom <= m.panel.top + 1, `${at}: итог не заходит на карточку (${m.res.bottom} > ${m.panel.top})`);
  assert.ok(m.res.top >= 0, `${at}: итог целиком на экране`);
  assert.ok(m.head.top >= m.panel.top - 1 && m.head.bottom <= m.foot.top + 1, `${at}: название в шапке карточки, над кнопками`);
  assert.ok(m.panel.bottom <= m.vh + 1 && m.foot.bottom <= m.vh + 1, `${at}: панель и кнопки целиком на экране`);
  assert.equal(m.titleCut, false, `${at}: название броска не обрезано`);
  assert.equal(m.small, 0, `${at}: текста мельче 11 точек нет`);
  for (const b of m.btns) {
    assert.ok(b.h >= 44 && b.w >= 44, `${at}: нажимаемое не меньше 44 точек (${b.w}×${b.h})`);
    assert.ok(b.left >= 0 && b.right <= m.vw + 1, `${at}: кнопка целиком на экране`);
  }
  for (const r of m.rows) {
    assert.ok(r.left >= 0 && r.right <= m.vw + 1, `${at}: строка урона целиком на экране`);
    assert.ok(r.bottom <= m.res.top + 1 || r.top >= m.res.bottom - 1 || m.rows.length === 0, `${at}: строки урона не наезжают на «Всего»`);
  }
  for (const d of m.dice) {
    assert.ok(d.x - d.r >= -1 && d.x + d.r <= m.vw + 1, `${at}: кубик целиком на экране`);
    assert.ok(d.y - d.r >= -1 && d.y + d.r <= m.panel.top + 1, `${at}: кубик лежит над карточкой`);
  }
}

test('«Сразу результат»: кубик летит сам; преимущество к лежащему кубику; честно при выключении и включении', async () => {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);

  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
  await landed(page, n);
  assert.equal(await page.locator('.tray-layer.is-open').count(), 0, 'лотка в версии 2.0 нет');
  let d = await dice(page);
  assert.equal(d.length, 1);
  assert.equal(d[0].shown, d[0].value, 'кубик лёг той гранью, что выпала у ядра');
  const first = d[0].value;
  assert.match(await page.locator('.r2-title').innerText(), /Атлетика/);
  const total = Number(await page.locator('.r2-total').innerText());
  assert.match(await page.locator('.r2-sum-l').innerText(), new RegExp(`^${first}\\b.*= ${total}$`), 'под числом — из чего оно сложено');
  await fits(page, 'проверка');

  // мастер сказал «преимущество» уже после броска: первый кубик лежит, докидывается второй
  n = await lands(page);
  await page.locator('.r2-zone .mode-sw-b[data-mode="1"]').click();
  await landed(page, n);
  d = await dice(page);
  assert.equal(d.length, 2, 'второй к20 докинут');
  assert.equal(d[0].value, first, 'лежащий кубик остался тем же числом');
  const second = d[1].value;
  assert.match(await page.locator('.r2-sum-d').innerText(), new RegExp(`к20: ${first} и ${second} · преимущество, в счёт ${Math.max(first, second)}`));
  await fits(page, 'преимущество');

  // обратно «обычно»: лишний кубик убран, первый на месте
  n = await lands(page);
  await page.locator('.r2-zone .mode-sw-b.is-on').click();
  await landed(page, n);
  d = await dice(page);
  assert.deepEqual(d.map((x) => x.value), [first]);

  // снова «преимущество»: второй кубик вернулся ТЕМ ЖЕ числом, перебросить его так нельзя
  n = await lands(page);
  await page.locator('.r2-zone .mode-sw-b[data-mode="1"]').click();
  await landed(page, n);
  d = await dice(page);
  assert.deepEqual(d.map((x) => x.value), [first, second], 'включить заново — не способ перебросить');

  // помеха к тем же двум кубикам: ничего не бросается, в счёт идёт меньший
  n = await lands(page);
  await page.locator('.r2-zone .mode-sw-b[data-mode="-1"]').click();
  await landed(page, n);
  d = await dice(page);
  assert.deepEqual(d.map((x) => x.value), [first, second]);
  assert.match(await page.locator('.r2-sum-d').innerText(), new RegExp(`помеха, в счёт ${Math.min(first, second)}`));

  // «Откуда число» по нажатию на сложение, «Назад» возвращает панель
  await page.locator('.r2-sum').click();
  assert.match(await page.locator('.r2-zone').innerText(), /Откуда \d+/);
  await page.locator('.r2-zone .tb-back').click();
  await page.locator('.r2-zone .mode-sw-b').first().waitFor();

  await page.locator('.r2-done').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Бросаю сам»: кубик ждёт в руке, числа до броска не видно; «Попал» → урон там же → «Готово»', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await fixDice(ctx, 'mid');
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=self');
  await waitReady(page);

  let n = await lands(page);
  await attack(page);
  // кубик в руке: итога нет ни в окне, ни в шторке под ним; бросок можно отменить
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  assert.equal(await page.locator('.r2-res.is-shown').count(), 0, 'до броска числа нет');
  assert.equal(await page.locator('.r2-layer .tot-v').count(), 0, 'и в шаге под кубиком числа нет');
  assert.equal(await page.locator('.r2-x').isVisible(), true, 'передумали: крестик в шапке карточки');
  assert.match(await page.locator('.r2-hint').innerText(), /Смахните/);
  assert.match(await page.locator('.r2-hint').evaluate((h) => getComputedStyle(h).textDecorationLine), /underline/, 'подпись подчёркнута');
  // грани чистые, пока палец не коснулся кубика; коснулся и держит: цифры проступили (Алексей 2026-12-25)
  await inHand(page);
  const ink = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.map((/** @type {any} */ d) => d.ink));
  assert.deepEqual(await ink(), [0], 'до касания цифр нет');
  const st = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.r2-stage').boundingBox());
  await page.mouse.move(st.x + st.width / 2, st.y + st.height * 0.6);
  await page.mouse.down();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.dice.every((/** @type {any} */ d) => d.ink === 1), null, { timeout: 8000 });
  await page.mouse.up();
  await landed(page, n);
  // атака из карточки идёт в окне применения: вместо названия броска сверху плитка и строка шагов
  assert.match(await page.locator('.r2-tile .ft-card-nm').innerText(), /Секира/);
  assert.equal(await page.locator('.r2-track .st-node.is-now .st-n').innerText(), 'Попадание');
  assert.equal(await page.locator('.r2-track .st-node.is-now .ray-num').innerText(), (await page.locator('.r2-total').innerText()).trim(), 'число шага стоит в его кружке');
  assert.match(await page.locator('.r2-mean').innerText(), /мастеру/);
  assert.deepEqual(await page.locator('.r2-foot .r2-step').allInnerTexts(), ['Попал', 'Мимо']);
  await fits(page, 'атака');

  // «Попал»: кубик урона в руке в том же окне
  n = await lands(page);
  await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click();
  await throwDice(page);
  await landed(page, n);
  assert.equal(await page.locator('.r2-track .st-node.is-done').count(), 2, 'шаги «Попадание» и «Урон» пройдены');
  const d = await dice(page);
  assert.deepEqual(d.map((x) => x.id), ['d12'], 'к20 атаки убран, лежит кубик урона');
  assert.equal(d[0].shown, d[0].value);
  await fits(page, 'урон');

  // «Готово»: применение закончено — уходят и окно, и карточка под ним
  await page.locator('.r2-done').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('крит золотой и сразу зовёт бросить урон крита; 1 на кубике красная', async () => {
  for (const how of /** @type {const} */ (['crit', 'one'])) {
    const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
    await fixDice(ctx, how);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=auto');
    await waitReady(page);
    let n = await lands(page);
    await attack(page);
    await landed(page, n);
    if (how === 'crit') {
      assert.match(await page.locator('.r2-pool').getAttribute('class') || '', /is-gold/);
      assert.match(await page.locator('.r2-total').getAttribute('class') || '', /is-crit/);
      assert.match(await page.locator('.r2-mean').innerText(), /Критическое попадание/);
      n = await lands(page);
      await page.locator('.r2-foot .r2-step', { hasText: 'Бросить урон крита' }).click();
      await landed(page, n);
      assert.equal((await dice(page)).length, 4, 'кости урона крита удвоены: 4к12');
      await fits(page, 'урон крита');
    } else {
      assert.match(await page.locator('.r2-pool').getAttribute('class') || '', /is-red/);
      assert.match(await page.locator('.r2-total').getAttribute('class') || '', /is-fumble/);
      assert.match(await page.locator('.r2-mean').innerText(), /промах/);
      assert.deepEqual(await page.locator('.r2-foot .r2-btn').allInnerTexts(), ['Мимо'], 'спрашивать «Попал» незачем');
      await fits(page, 'промах');
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('добавка к урону после броска: лежащий кубик остаётся, новые докидываются; строки и «Всего» помещаются', async () => {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await fixDice(ctx, 'mid');
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=swash&tab=fight&roll=auto');
  await waitReady(page);
  let n = await lands(page);
  await attack(page);
  await landed(page, n);
  n = await lands(page);
  await page.locator('.r2-foot .r2-step', { hasText: 'Попал' }).click();
  await landed(page, n);
  let d = await dice(page);
  assert.deepEqual(d.map((x) => x.id), ['d8']);
  const d8 = d[0].value;
  const before = Number(await page.locator('.r2-total').innerText());

  // «Скрытая атака» выбирается уже после того, как к8 лёг
  n = await lands(page);
  await page.locator('.r2-zone .tb-list .tb-item', { hasText: 'Скрытая атака' }).click();
  const apply = page.locator('.r2-zone .tb-apply');
  // «Применить» не золотая: стекло (решение о кнопке «Использовать», Алексей 2026-12-22)
  assert.doesNotMatch(await apply.evaluate((b) => getComputedStyle(b).backgroundColor), /^rgb\(233, 207, 148\)$/);
  await apply.click();
  await landed(page, n);
  d = await dice(page);
  assert.equal(d.filter((x) => x.id === 'd8').length, 1);
  assert.equal(d.find((x) => x.id === 'd8')?.value, d8, 'к8 остался тем же числом');
  const d6 = d.filter((x) => x.id === 'd6');
  assert.ok(d6.length >= 1, 'кубики скрытой атаки докинуты');
  for (const x of d) assert.equal(x.shown, x.value);
  assert.equal(await page.locator('.r2-row').count(), 2, 'урон строками по броскам');
  assert.equal((await page.locator('.r2-total-l').innerText()).trim(), 'Всего');
  assert.equal(Number(await page.locator('.r2-total').innerText()), before + d6.reduce((a, x) => a + x.value, 0));
  await fits(page, 'урон со скрытой атакой');

  assert.equal(await page.locator('.r2-layer.is-open.is-use').count(), 1, 'добавка к урону окно применения не закрыла');
  await page.locator('.r2-done').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Можно ещё к этому броску» и «Назад»: переброс кидает новый кубик, после «Назад» кубики лягут теми же', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
  await throwDice(page);
  await landed(page, n);
  const first = (await dice(page))[0].value;

  // «Волшебное указание»: переброс к20, прежний кубик убран, новый ждёт в руке
  n = await lands(page);
  await page.locator('.r2-zone .tb-more-i').first().click();
  await page.locator('.r2-zone .tb-apply').click();
  assert.match(await page.locator('.r2-hint').innerText(), /новый кубик/);
  await throwDice(page);
  await landed(page, n);
  let d = await dice(page);
  assert.equal(d.length, 1, 'на листе один к20: новый');
  assert.equal(d[0].shown, d[0].value);

  // «Назад» возвращает всё до броска; тот же бросок ложится тем же числом
  await page.locator('.r2-back').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  n = await lands(page);
  await page.locator('.side-r[data-skill="athletics"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
  assert.match(await page.locator('.r2-hint').innerText(), /Кубики те же, что до «Отменить»/);
  await throwDice(page);
  await landed(page, n);
  d = await dice(page);
  assert.deepEqual(d.map((x) => x.value), [first], 'после «Назад» кубик лёг тем же числом');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('переброс выпал тем же числом: кубик всё равно бросают заново, а не молча оставляют прежний', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await fixDice(ctx, 'crit');
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
  await throwDice(page);
  await landed(page, n);
  assert.deepEqual((await dice(page)).map((x) => x.value), [20]);
  // переброс: выпадет снова 20 — новый кубик всё равно ждёт в руке, старый рука забрала
  n = await lands(page);
  await page.locator('.r2-zone .tb-more-i').first().click();
  await page.locator('.r2-zone .tb-apply').click();
  assert.match(await page.locator('.r2-hint').innerText(), /новый кубик/);
  await throwDice(page);
  await landed(page, n);
  assert.deepEqual((await dice(page)).map((x) => x.value), [20], 'на листе один к20: новый');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('преимущество, выбранное рукой, на один бросок: бросил — режим сам стал «Обычный»; отменил бросок — режим остался', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  await waitReady(page);
  // в 2.0 «Обычного» нет (side2.js): не горит ни одна кнопка — бросок обычный
  const on = async () => (await page.locator('.s2-top .mode-sw-b.is-on').count() ? (await page.locator('.s2-top .mode-sw-b.is-on').innerText()).split('\n')[0] : 'Обычный');
  const inHand = () => page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state === 'hand').length);
  // левая шторка: «Преимущество», потом бросок — в руке два к20
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.s2-top .mode-sw-b', { hasText: 'Преимущество' }).click();
  assert.equal(await on(), 'Преимущество');
  await page.locator('.side-r[data-skill="athletics"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
  await page.waitForFunction(() => {
    const t = /** @type {any} */ (window).APP_TRAY;
    return t?.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in');
  }, null, { timeout: 15000 });
  assert.equal(await inHand(), 2);
  // кубики в руке, броска ещё не было: крестик возвращает всё, и режим тоже
  await page.locator('.r2-x').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  assert.equal(await on(), 'Преимущество', 'бросок отменён — преимущество никуда не делось');
  // бросили: режим отработал и сам вернулся на «Обычный»
  const n = await lands(page);
  await page.locator('.side-r[data-skill="athletics"]').click();
  await page.locator('.r2-layer.is-open').waitFor();
  await throwDice(page);
  await landed(page, n);
  assert.equal((await dice(page)).length, 2, 'бросок с преимуществом: два к20');
  assert.equal(await on(), 'Обычный', 'после броска режим сам вернулся на «Обычный»');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пока кубик летит, кнопки ждут; кубики не смогли нарисоваться — итог всё равно виден, окно не зависает', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  await fixDice(ctx, 'mid');
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=berserk&tab=fight&roll=auto');
  await waitReady(page);
  let n = await lands(page);
  await attack(page);
  // кубик в полёте: кнопки внизу стоят, но ждут (яркая кнопка, которая не отвечает, читается как зависание)
  await page.locator('.r2-layer.is-open').waitFor();
  const flying = await page.evaluate(() => ({
    landed: !!document.querySelector('.r2-res.is-shown'),
    off: [...document.querySelectorAll('.r2-foot .r2-btn')].map((b) => /** @type {HTMLButtonElement} */ (b).disabled),
  }));
  if (!flying.landed) assert.ok(flying.off.length > 0 && flying.off.every(Boolean), 'пока кубик летит, все кнопки внизу ждут');
  await landed(page, n);
  assert.deepEqual(await page.locator('.r2-foot .r2-btn').evaluateAll((a) => a.map((b) => /** @type {HTMLButtonElement} */ (b).disabled)), [false, false]);

  // сцена кубиков отказала тремя способами: исключение, отказ, пустой ответ. Числа посчитаны ядром — итог показан
  for (const how of ['throw', 'reject', 'empty']) {
    await page.evaluate((how) => {
      const t = /** @type {any} */ (window).APP_TRAY;
      t.toss = how === 'throw' ? () => { throw new Error('сцена упала'); }
        : how === 'reject' ? () => ({ done: Promise.reject(new Error('сцена упала')) })
          : () => ({ done: Promise.resolve([]) });
    }, how);
    n = await lands(page);
    await page.locator('.r2-foot .r2-step', { hasText: 'Мимо' }).click();
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
    await attack(page);
    await landed(page, n);
    assert.match((await page.locator('.r2-total').innerText()).trim(), /^\d+$/, `${how}: итог виден`);
    assert.deepEqual(await page.locator('.r2-foot .r2-btn').evaluateAll((a) => a.map((b) => (b.textContent || '') + (/** @type {HTMLButtonElement} */ (b).disabled ? ' ждёт' : ''))), ['Попал', 'Мимо'], `${how}: кнопки отвечают`);
  }
  assert.deepEqual(errors.filter((e) => !/сцена упала/.test(e)), []);
  await ctx.close();
});

test('всё помещается на всех телефонах: проверка навыка в обоих режимах', async () => {
  for (const phone of PHONES) {
    for (const way of ['auto', 'self']) {
      const ctx = await browser.newContext({ ...phone.options, hasTouch: true });
      // не наугад: обычное число и двадцатка, от которой вздрагивает лист
      await fixDice(ctx, way === 'self' ? 'crit' : 'mid');
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(server.appUrl + `stand/sheet/?tab=talk&roll=${way}`);
      await waitReady(page);
      const n = await lands(page);
      await rollSkill(page, 'athletics');
      await page.locator('.r2-layer.is-open').waitFor();
      if (way === 'self') await throwDice(page);
      await landed(page, n);
      await fits(page, `${phone.name}, ${way}`);
      assert.deepEqual(errors, [], `${phone.name}, ${way}`);
      await ctx.close();
    }
  }
});

test('«Настройки»: «Бросок кубика» виден, выбор помнит устройство', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.click('.hero-top .ft-gear');
  assert.equal(await page.locator('.set-roll').isVisible(), true);
  assert.equal(await page.getAttribute('.set-roll .mode-sw-b[data-mode="auto"]', 'aria-checked'), 'true', 'пока не выбрано: «Сразу результат»');
  // окно раскрывается с увеличением: меряем, когда оно встало (на медленной машине кнопка ловилась ещё маленькой)
  // раскрытие начинается через кадр после нажатия: до is-in ждать ещё нечего
  await page.locator('.drawer.is-in .set-roll').waitFor();
  await page.locator('.set-roll').evaluate(async (e) => {
    for (let x = /** @type {Element|null} */ (e); x; x = x.parentElement) await Promise.all(x.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => 0)));
  });
  for (const b of await page.locator('.set-roll .mode-sw-b').all()) {
    const r = /** @type {{width: number, height: number}} */ (await b.boundingBox());
    assert.ok(r.height >= 44 && r.width >= 44, 'кнопка не меньше 44 точек');
    assert.equal(await b.evaluate((x) => x.scrollWidth > x.clientWidth + 1), false, 'подпись не обрезана');
  }
  await page.locator('.set-roll .mode-sw-b', { hasText: 'Бросаю сам' }).click();
  assert.equal(await page.getAttribute('.set-roll .mode-sw-b[data-mode="self"]', 'aria-checked'), 'true');
  assert.equal(await page.evaluate(() => localStorage.getItem('app-roll-way')), 'self');
  assert.match(await page.innerText('.set-roll .set-say'), /ложится в руку/);
  // «Кубики после броска» (Алексей 2026-12-25): пока не выбрано, растворяются
  assert.equal(await page.getAttribute('.set-dice .mode-sw-b[data-mode="fade"]', 'aria-checked'), 'true');
  await page.locator('.set-dice .mode-sw-b', { hasText: 'Разбегаются' }).click();
  assert.match(await page.innerText('.set-dice .set-say'), /в разные стороны/);
  await page.reload();
  await waitReady(page);
  await page.click('.hero-top .ft-gear');
  assert.equal(await page.getAttribute('.set-roll .mode-sw-b[data-mode="self"]', 'aria-checked'), 'true', 'выбор пережил перезагрузку');
  assert.equal(await page.getAttribute('.set-dice .mode-sw-b[data-mode="run"]', 'aria-checked'), 'true', 'и уход кубиков');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ───────────── без запинок и зависаний (Алексей 2026-12-23: «много фризов, наслоений, зависаний») ─────────────

/**
 * Сколько точек холста кубиков закрашено прямо сейчас (кадр рисуется заново и читается в тот же миг).
 * @param {import('playwright').Page} page
 */
const inked = (page) => page.evaluate(() => {
  const cv = /** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv'));
  const gl = /** @type {WebGL2RenderingContext} */ (cv.getContext('webgl2'));
  /** @type {any} */ (window).APP_TRAY.draw();
  const px = new Uint8Array(cv.width * cv.height * 4);
  gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let n = 0;
  for (let i = 3; i < px.length; i += 4) if (px[i] > 0) n++;
  return n;
});

/** «Готово» и дождаться, пока окно уйдёт. @param {import('playwright').Page} page */
async function done(page) {
  await page.locator('.r2-done').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
}

/** Тот же навык ещё раз (левая шторка осталась открытой или её надо открыть заново). @param {import('playwright').Page} page */
async function rollSkillAgain(page) {
  if (await page.locator('.side-layer.is-open').count()) await page.locator('.side-r[data-skill="athletics"]').click();
  else await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
}

test('сцена кубиков готова до первого броска; холст от броска к броску не пересоздаётся', async () => {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  // лист показан, броска ещё не было: сцена уже создана, холст уже своего размера (у нового холста он 300×150)
  await page.waitForFunction(() => {
    const cv = /** @type {HTMLCanvasElement|null} */ (document.querySelector('.r2-cv'));
    return !!(/** @type {any} */ (window).APP_TRAY) && !!cv && cv.width > 300 && cv.height > 150;
  }, null, { timeout: 15000 });
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
  assert.equal(await inked(page), 0, 'после подготовки холст пуст');
  await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    const cv = /** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv'));
    w.__scene = w.APP_TRAY;
    w.__resized = 0;
    for (const k of ['width', 'height']) {
      const d = /** @type {PropertyDescriptor} */ (Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k));
      Object.defineProperty(cv, k, { get() { return d.get?.call(this); }, set(v) { w.__resized++; d.set?.call(this, v); } });
    }
  });

  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
  await landed(page, n);
  assert.ok(await inked(page) > 0, 'кубик нарисован');
  const first = await dice(page);
  assert.equal(first[0].shown, first[0].value);
  await done(page);

  n = await lands(page);
  await rollSkillAgain(page);
  await landed(page, n);
  assert.ok(await inked(page) > 0, 'кубик второго броска нарисован');
  const m = await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    return { same: w.APP_TRAY === w.__scene, resized: w.__resized };
  });
  assert.equal(m.same, true, 'сцена та же, что была готова до первого броска');
  assert.equal(m.resized, 0, 'размер холста не трогали: его память в видеокарте не выделялась заново');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('телефон отнял у страницы рисование: бросок доходит до итога, кубики возвращаются', async () => {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await page.locator('.r2-layer.is-open').waitFor();
  await landed(page, n);

  // рисование отнято, пока окно открыто (на айфоне так бывает, когда приложение долго было свёрнуто)
  const lose = () => page.evaluate(() => {
    const cv = /** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv'));
    const w = /** @type {any} */ (window);
    w.__lose = /** @type {WebGL2RenderingContext} */ (cv.getContext('webgl2')).getExtension('WEBGL_lose_context');
    w.__lose.loseContext();
  });
  await lose();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.lost, null, { timeout: 15000 });
  n = await lands(page);
  await page.locator('.r2-zone .mode-sw-b[data-mode="1"]').click();
  await landed(page, n);
  const d = await dice(page);
  assert.equal(d.length, 2, 'второй кубик брошен и лёг, хотя рисовать было нечем');
  assert.ok(d.every((x) => x.shown === x.value && x.state === 'rest'), 'кубики лежат своими числами');
  assert.match(await page.locator('.r2-sum-d').innerText(), /преимущество/, 'итог посчитан и показан');

  // рисование вернули: те же кубики снова на холсте
  await page.evaluate(() => /** @type {any} */ (window).__lose.restoreContext());
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.lost), null, { timeout: 15000 });
  assert.ok(await inked(page) > 0, 'после возврата рисования кубики видны');

  // отнято и не возвращено: к следующему броску сцена заводится заново, кубик виден
  await lose();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.lost, null, { timeout: 15000 });
  await done(page);
  await page.evaluate(() => { /** @type {any} */ (window).__old = /** @type {any} */ (window).APP_TRAY; });
  n = await lands(page);
  await rollSkillAgain(page);
  await landed(page, n);
  const fresh = await page.evaluate(() => {
    const w = /** @type {any} */ (window);
    return { other: w.APP_TRAY !== w.__old, lost: w.APP_TRAY.lost, canvases: document.querySelectorAll('.r2-cv').length };
  });
  assert.deepEqual(fresh, { other: true, lost: false, canvases: 1 }, 'новая сцена на новом холсте, старого холста нет');
  assert.ok(await inked(page) > 0, 'кубик нового броска виден');
  assert.equal((await dice(page))[0].shown, (await dice(page))[0].value);
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Стереть цифры в видеокарте: так телефон возвращает картинку пустой. Нужен wipeable(ctx) до загрузки. @param {import('playwright').Page} page */
const wipeInk = (page) => page.evaluate(() => {
  const w = /** @type {any} */ (window);
  const { gl, tex, put } = w.__ink;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  for (const [lv, wd, ht] of put) w.__put.call(gl, gl.TEXTURE_2D, lv, 0, 0, wd, ht, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(wd * ht));
});

/** Запомнить, куда страница кладёт картинку цифр. @param {import('playwright').BrowserContext} ctx */
const wipeable = (ctx) => ctx.addInitScript(() => {
  const w = /** @type {any} */ (window);
  const P = WebGL2RenderingContext.prototype;
  w.__put = P.texSubImage2D;
  P.texSubImage2D = /** @type {any} */ (function (/** @type {any[]} */ ...a) {
    const gl = /** @type {any} */ (this);
    const tex = gl.getParameter(gl.TEXTURE_BINDING_2D);
    if (w.__ink?.tex !== tex) w.__ink = { gl, tex, put: [] };
    w.__ink.put.push([a[1], a[4], a[5]]);
    return w.__put.apply(gl, a);
  });
});

/** Сколько точек холста цвета краски цифр (золото: красного заметно больше, чем синего, и точка светлая). @param {import('playwright').Page} page */
const goldDots = (page) => page.evaluate(() => {
  const cv = /** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv'));
  const gl = /** @type {WebGL2RenderingContext} */ (cv.getContext('webgl2'));
  /** @type {any} */ (window).APP_TRAY.draw();
  const px = new Uint8Array(cv.width * cv.height * 4);
  gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i] > px[i + 2] + 25) n++;
  return n;
});

test('цифры на гранях пропали в видеокарте: возвращаются к следующему броску и когда приложение развернули', async () => {
  // Снимок Алексея с айфона 2026-12-23: «что-то случилось с кубиками, они перестали отображать цифры» —
  // кубики нарисованы, итог 40 посчитан, а грани голые
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await fixDice(ctx, 'mid');
  await wipeable(ctx);
  // и второй путь к голым граням: холст, на котором рисуют цифры, при подготовке отдал пустоту
  await ctx.addInitScript(() => {
    const w = /** @type {any} */ (window);
    w.__mute = true;
    const real = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (/** @type {any[]} */ ...a) { if (!w.__mute) real.apply(this, /** @type {any} */ (a)); };
  });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  await page.waitForFunction(() => !!(/** @type {any} */ (window).APP_TRAY) && /** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv')).width > 300, null, { timeout: 15000 });
  await page.evaluate(() => { /** @type {any} */ (window).__mute = false; });
  let n = await lands(page);
  await rollSkill(page, 'athletics');
  await landed(page, n);
  const good = await goldDots(page);
  await wipeInk(page);
  const bare = await goldDots(page);
  assert.ok(good > bare + 60, `цифры видны, хотя при подготовке картинка вышла пустой (${good} против ${bare} без цифр)`);

  // приложение развернули: кубики лежат на открытом окне, цифры возвращаются без нового броска
  await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  assert.ok(await goldDots(page) > bare + 60, 'цифры вернулись, когда приложение развернули');

  // пропали между бросками
  await done(page);
  await wipeInk(page);
  n = await lands(page);
  await rollSkillAgain(page);
  await landed(page, n);
  const again = await goldDots(page);
  assert.ok(again > bare + 60, `новый бросок с цифрами (${again})`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно закрыли: «Растворяются» — окно с кубиками тает на месте; «Разбегаются» — кубики укатываются за край', async () => {
  // Алексей 2026-12-23: «после закрытия окна бросков все еще остаются на экране кубики… как будто что-то зависло»;
  // 2026-12-25: два вида ухода на выбор
  for (const way of ['fade', 'run']) {
    const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + `stand/sheet/?tab=talk&roll=auto&dice=${way}`);
    await waitReady(page);
    let n = await lands(page);
    await rollSkill(page, 'athletics');
    await landed(page, n);
    // кубик лежит, кадры уснули: именно тогда рука за ним и не приходила
    await page.waitForTimeout(700);
    const went = /** @type {{far: number, left: number, dim: number, ms: number}} */ (await page.evaluate(() => new Promise((ok) => {
      const t = /** @type {any} */ (window).APP_TRAY;
      const layer = /** @type {HTMLElement} */ (document.querySelector('.r2-layer'));
      const { x, y } = t.dice[0];
      const t0 = performance.now();
      let far = 0;
      let dim = 1;
      const f = () => {
        if (layer.hidden) { ok({ far, left: t.dice.length, dim, ms: performance.now() - t0 }); return; }
        dim = Math.min(dim, Number(getComputedStyle(layer).opacity));
        far = Math.max(far, t.dice.length ? Math.hypot(t.dice[0].x - x, t.dice[0].y - y) : innerWidth);
        requestAnimationFrame(f);
      };
      /** @type {HTMLElement} */ (document.querySelector('.r2-done')).click();
      requestAnimationFrame(f);
    })));
    assert.equal(went.left, 0, `${way}: кубиков не осталось`);
    if (way === 'fade') {
      assert.ok(went.far < 2, `кубик тает, где лежал (${went.far})`);
      assert.ok(went.dim < 0.5, `окно тает целиком (${went.dim})`);
    } else assert.ok(went.far > 60, `кубик укатился (${went.far})`);

    // второй бросок сразу вслед за закрытием: прежний уход новое окно не прячет
    n = await lands(page);
    await rollSkillAgain(page);
    await landed(page, n);
    await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.r2-done')).click());
    n = await lands(page);
    await rollSkillAgain(page);
    await landed(page, n);
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('.r2-layer.is-open').isVisible(), true, `${way}: новое окно стоит`);
    assert.equal(await page.locator('.r2-layer .r2-total').isVisible(), true, `${way}: число видно`);

    // рисование отняли: последний кадр застыл на холсте, он тает вместе с окном
    await page.evaluate(() => /** @type {any} */ (/** @type {HTMLCanvasElement} */ (document.querySelector('.r2-cv')).getContext('webgl2')).getExtension('WEBGL_lose_context').loseContext());
    await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY.lost, null, { timeout: 15000 });
    const seen = await page.evaluate(() => {
      const layer = /** @type {HTMLElement} */ (document.querySelector('.r2-layer'));
      /** @type {HTMLElement} */ (document.querySelector('.r2-done')).click();
      getComputedStyle(layer).opacity;
      for (const a of layer.getAnimations()) a.finish();
      return getComputedStyle(layer).opacity;
    });
    assert.equal(seen, '0', 'застывший кадр растаял вместе с окном');
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden, null, { timeout: 15000 });
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('лист собрали заново: прежняя сцена кубиков закрыта, память видеокарты не копится', async () => {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  await page.waitForFunction(() => {
    const l = /** @type {HTMLElement|null} */ (document.querySelector('.r2-layer'));
    const cv = /** @type {HTMLCanvasElement|null} */ (document.querySelector('.r2-cv'));
    return !!(/** @type {any} */ (window).APP_TRAY) && !!l && l.hidden && !!cv && cv.width > 300;
  }, null, { timeout: 15000 });
  // как при приходе героя с сервера: окно прежнего листа убрано со страницы, у нового листа своё окно
  const m = await page.evaluate(async (url) => {
    const w = /** @type {any} */ (window);
    const old = w.APP_TRAY;
    /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).remove();
    const { mountRoll2 } = await import(url);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0';
    document.body.append(box);
    const win = mountRoll2(box, {});
    while (win.warm());
    return { oldClosed: old.lost, fresh: w.APP_TRAY !== old, freshLost: w.APP_TRAY.lost, canvases: document.querySelectorAll('.r2-cv').length };
  }, server.appUrl + 'engine/ui/roll2.js');
  assert.deepEqual(m, { oldClosed: true, fresh: true, freshLost: false, canvases: 1 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('карточка броска: плитки видны целиком и до броска, и после; те же, что на «Бое»: один размер, та же подпись; одно дело — одна плитка', async () => {
  // Алексей 2026-12-23: «везде плитки шли одинаковые, если мы об одной и той же говорим»; «не должно быть так, что две кнопки на экране делают одно и то же» (два «Везунчика»)
  for (const phone of PHONES) {
    const ctx = await manual.newContext({ ...phone.options, hasTouch: true });
    await fixDice(ctx, 'mid');
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight&roll=auto&hero=art20');
    await waitReady(page);
    const luckOnFight = await page.locator('.fight .ft-card', { hasText: 'Везунчик' }).first().evaluate((b) => ({ h: /** @type {HTMLElement} */ (b).offsetHeight, res: b.querySelector('.ft-res')?.innerHTML }));
    const at = phone.name;
    const look = () => page.evaluate(() => {
      const zone = /** @type {HTMLElement} */ (document.querySelector('.r2-zone'));
      const z = zone.getBoundingClientRect();
      return [.../** @type {NodeListOf<HTMLElement>} */ (zone.querySelectorAll('.tb-item'))].map((b) => ({
        n: b.querySelector('.ft-card-nm')?.textContent || '', h: b.offsetHeight, w: b.offsetWidth, seen: b.getBoundingClientRect().bottom <= z.bottom + 1,
        cut: [...b.querySelectorAll('.ft-card-nm, .ft-card-h')].some((x) => x.scrollWidth > x.clientWidth + 1), res: b.querySelector('.ft-res')?.innerHTML,
      }));
    });
    /** Плитки карточки: ровные, целиком на виду, без повторов. @param {string} when @param {string[]} must */
    const even = async (when, must) => {
      await lifted(page);
      const tiles = await look();
      const names = tiles.map((t) => t.n);
      for (const n of must) assert.ok(names.includes(n), `${at}, ${when}: «${n}» на месте (${names.join(', ')})`);
      for (const t of tiles) {
        assert.equal(t.h, luckOnFight.h, `${at}, ${when}: «${t.n}» того же размера, что на «Бое»`);
        assert.equal(t.w, tiles[0].w, `${at}, ${when}: все плитки одной ширины`);
        assert.ok(t.seen, `${at}, ${when}: «${t.n}» видна целиком, кнопки её не режут`);
        assert.equal(t.cut, false, `${at}, ${when}: «${t.n}» без обрезков`);
      }
      assert.equal(new Set(names).size, names.length, `${at}, ${when}: одинаковых плиток нет (${names.join(', ')})`);
      return tiles;
    };
    let n = await lands(page);
    await rollSkill(page, 'athletics');
    await page.locator('.r2-foot .r2-throw').waitFor();
    const early = await even('до броска', ['Везунчик', 'Указание']);
    assert.equal(early.find((t) => t.n === 'Везунчик')?.res, luckOnFight.res, `${at}: запас «Везунчика» нарисован как на «Бое»`);
    await page.locator('.r2-foot .r2-throw').click();
    await landed(page, n);
    await fits(page, at);
    // кубик лёг: осталось только то, что книга разрешает после броска
    const names = (await even('после броска', ['Везунчик', 'Проблеск гениальности'])).map((t) => t.n);
    assert.ok(!names.includes('Указание'), `${at}: «Указание» решают до броска`);

    // «К броску» из описания: плитки «после броска» никуда не делись; применённое второй раз не предлагается
    await page.locator('.r2-zone .tb-item', { hasText: 'Везунчик' }).click();
    await page.locator('.r2-zone .tb-back').click();
    assert.deepEqual((await look()).map((t) => t.n), names, `${at}: после возврата плитки те же`);
    n = await lands(page);
    await page.locator('.r2-zone .tb-item', { hasText: 'Везунчик' }).click();
    await page.locator('.r2-zone .tb-apply').click();
    await landed(page, n);
    assert.equal((await dice(page)).length, 2, `${at}: Везунчик докинул один к20`);
    assert.equal((await look()).filter((t) => t.n === 'Везунчик').length, 0, `${at}: второй раз к тому же броску не предлагается`);
    await fits(page, `${at}, с Везунчиком`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('горсть урона (8к6; к100, к4 и к20): каждый кубик ложится гранью ядра', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  const n = await lands(page);
  await rollSkill(page, 'athletics');
  await landed(page, n);
  for (const set of [
    [6, 6, 6, 6, 6, 6, 6, 6].map((s, i) => ({ sides: s, value: 1 + (i % 6) })),
    [{ sides: 100, value: 37 }, { sides: 4, value: 4 }, { sides: 20, value: 20 }],
  ]) {
    await page.evaluate((dice) => { /** @type {any} */ (window).APP_TRAY.toss({ dice, from: { sx: innerWidth / 2, sy: innerHeight - 80 }, to: { sx: innerWidth / 2, sy: innerHeight * 0.3, rx: innerWidth * 0.4, ry: innerHeight * 0.18 } }); }, set);
    await page.waitForFunction(() => {
      const t = /** @type {any} */ (window).APP_TRAY;
      return !t.busy && t.dice.every((/** @type {any} */ x) => x.state === 'rest');
    }, null, { timeout: 30000 });
    const lay = await dice(page);
    assert.equal(lay.length, set.length + (set.some((d) => d.sides === 100) ? 1 : 0), 'прежние кубики убраны');
    assert.ok(lay.every((d) => d.shown === d.value), JSON.stringify(lay));
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Откуда число»: кубик, каждая прибавка с именем, сложение = итогу; «История» объясняет так же', async () => {
  // Алексей 2026-12-19: «выпало 9, а 3 не в счёт — почему? Плюс 17 — а откуда эти 17?»
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=auto');
  await waitReady(page);
  const n = await lands(page);
  await rollSkill(page, 'athletics');
  await landed(page, n);
  const total = (await page.locator('.r2-total').innerText()).trim();
  await page.locator('.r2-sum').click();
  const why = (await page.locator('.r2-zone').innerText()).replace(/\u00a0/g, ' ');
  assert.match(why, /к20: выпало \d+/);
  assert.match(why, /модификатор Силы/, why);
  assert.match(why, new RegExp(`Итого: .+ = ${total}$`, 'm'), why);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('.r2-zone *')].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === 'inline')), 'строки переносятся, а не уходят за край');
  await page.locator('.r2-hist').click();
  await page.locator('.hist-r').first().waitFor();
  const hist = (await page.locator('.hist-r').first().innerText()).replace(/\u00a0/g, ' ');
  assert.match(hist, /модификатор Силы/, hist);
  assert.match(hist, /Итого: .+ = \d+/, hist);
  assert.deepEqual(errors, []);
  await ctx.close();
});
