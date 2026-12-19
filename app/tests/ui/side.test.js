// Левая шторка «Все броски» (Алексей 2026-12-12): свайп вправо на любом окне открывает все броски одним нажатием,
// свайп влево закрывает; прокрутка вверх-вниз шторку не открывает. Подписи не налезают на числа на 4 телефонах.
// В облике зверя — шторка облика: числа зверя, бросок как у зверя.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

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

/** Жест пальцем по листу: касание в (x0, y0), отпускание в (x1, y1). @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400, y1 = y0) => page.evaluate(([x0, x1, y0, y1]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x, /** @type {number} */ y) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0, y0)], changedTouches: [at(x0, y0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1, y1)] }));
}, [x0, x1, y0, y1]);

/** Подписи кнопок не заходят на числа и не вылезают из кнопки (название может идти в две строки: проверяем каждую строку). @param {import('playwright').Page} page */
const overlaps = (page) => page.evaluate(() => [...document.querySelectorAll('.side-r')].filter((b) => {
  const v = /** @type {Element} */ (b.querySelector('.side-r-v')).getBoundingClientRect();
  const r = b.getBoundingClientRect();
  return [.../** @type {Element} */ (b.querySelector('.side-r-t')).getClientRects()].some((t) =>
    (t.right > v.left - 1 && t.left < v.right && t.bottom > v.top + 1 && t.top < v.bottom - 1) || t.bottom > r.bottom + 1 || t.right > r.right + 1);
}).map((b) => b.textContent));

for (const ph of PHONES) {
  test(`шторка бросков: ${ph.name} — свайп открывает, бросок одним нажатием, свайп закрывает`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    // вверх-вниз — это прокрутка, шторка не открывается
    await swipe(page, 150, 160, 500, 200);
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    await page.locator('.side[data-fit="1"]').waitFor();
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.side-r.is-skill').count(), 18, 'все 18 навыков');
    assert.equal(await page.locator('.side-r.is-save').count(), 6);
    assert.equal(await page.locator('.side-r.is-check').count(), 6);
    assert.deepEqual(await overlaps(page), []);
    // первая страница помещается в экран целиком: ничего не уходит за низ (Алексей 2026-12-12: без прокрутки)
    const page1 = await page.evaluate(() => {
      const p1 = /** @type {Element} */ (document.querySelector('.side-p1'));
      const low = Math.max(...[...p1.children].map((k) => k.getBoundingClientRect().bottom));
      return { over: low - p1.getBoundingClientRect().bottom, pages: /** @type {HTMLElement} */ (document.querySelector('.side')).dataset.pages };
    });
    assert.ok(page1.over <= 1, `первая страница не помещается на ${page1.over} px`);
    // ВСЕ броски на первой странице на любом телефоне (Алексей 2026-12-19): на вторую уходят только усиления
    assert.equal(await page.locator('.side-p1 > .side-ab').count(), 6, 'все шесть блоков характеристик на первой странице');
    assert.equal(await page.locator('.side-p2 .side-ab').count(), 0, 'на второй странице только усиления');
    // кнопки бросков под палец: не ниже 42 точек, щель между рядами закрыта невидимой зоной (проверка touch.test)
    const lowBtn = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.side-p1 .side-r')].map((b) => b.getBoundingClientRect().height)));
    assert.ok(lowBtn >= 41.5, `кнопка броска ниже 42 точек: ${lowBtn}`);
    // усиления бросков: на одной странице под бросками или на второй, тогда шапка выглядывает снизу и открывает её
    if (page1.pages === '2') {
      assert.equal(await page.locator('.side-p2 .side-boost').count(), 1);
      const peek = await page.locator('.side-bh').boundingBox();
      assert.ok(peek && peek.y + 20 < (ph.options.viewport?.height ?? 0), 'шапка усилений видна снизу');
      await page.locator('.side-go').click();
      await page.waitForFunction(() => /** @type {Element} */ (document.querySelector('.side-body')).classList.contains('is-p2'));
      await page.locator('.side-go').click();
      await page.waitForFunction(() => !(/** @type {Element} */ (document.querySelector('.side-body')).classList.contains('is-p2')));
    } else assert.equal(await page.locator('.side-p1 .side-boost').count(), 1);
    assert.equal(await page.locator('.side-boost .side-act[data-act="tides-of-chaos"]').count(), 1, 'Поток хаоса кнопкой');
    // ничего не торчит вбок
    assert.equal(await page.locator('.side-body').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
    await page.locator('.side-r[data-skill="athletics"]').click();
    assert.match(await page.locator('.side-out').innerText(), /Атлетика\s*\d+/);
    await page.screenshot({ path: join(OUT_DIR, `side-${ph.file}.png`) });
    await swipe(page, 300, 60);
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.side-layer.is-open').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const ph of PHONES) test(`шторка бросков в облике зверя: ${ph.name} — числа зверя, все броски на первой странице`, async () => {
  const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=druid&tab=fight');
  await waitReady(page);
  const strBefore = await (async () => {
    await swipe(page, 40, 260);
    await page.locator('.side-layer.is-open').waitFor();
    const v = await page.locator('.side-ab[data-ab="str"] .is-check').getAttribute('data-score');
    await swipe(page, 300, 60);
    await page.waitForTimeout(400);
    return v;
  })();
  await page.click('.fm-go');
  await page.fill('.gr-find', 'медведь');
  await page.click('.fm-c[data-creature="black-bear"]');
  await page.click('.drawer-close');
  await page.waitForTimeout(400);
  await swipe(page, 40, 260);
  await page.locator('.side-layer.is-open').waitFor();
  assert.equal(await page.locator('.side.is-form').count(), 1);
  assert.equal((await page.locator('.side-title').textContent())?.trim(), 'Чёрный медведь');
  // и в облике все броски на первой странице
  await page.locator('.side[data-fit="1"]').waitFor();
  assert.equal(await page.locator('.side-p1 > .side-ab').count(), 6, 'в облике все шесть блоков на первой странице');
  // Сила зверя (15), не своя; Мудрость своя
  assert.equal(await page.locator('.side-ab[data-ab="str"] .is-check').getAttribute('data-score'), '15');
  assert.notEqual(strBefore, '15');
  await page.locator('.side-r[data-skill="athletics"]').click();
  assert.match(await page.locator('.side-out').innerText(), /Атлетика\s*\d+/);
  await page.screenshot({ path: join(OUT_DIR, `side-form-${ph.file}.png`) });
  assert.deepEqual(errors, []);
  await ctx.close();
});

// «i» на блоке (Алексей 2026-12-13): описание всех бросков блока одним экраном, без прокрутки; бросок прямо оттуда
for (const ph of PHONES) {
  test(`шторка бросков: ${ph.name} — «i» блока описывает броски и бросает`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    await swipe(page, 40, 260);
    await page.locator('.side[data-fit="1"]').waitFor();
    assert.equal(await page.locator('.side-ab .side-i').count(), 6, 'по одному «i» на характеристику');
    assert.equal(await page.locator('.side-init .side-i').count(), 1, '«i» у инициативы');
    const rows = { str: 3, dex: 5, con: 2, int: 7, wis: 7, cha: 6 };
    for (const [ab, n] of Object.entries(rows)) {
      await page.locator(`.side-ab[data-ab="${ab}"] .side-i`).click();
      const sheet = page.locator('.drawer-layer.is-open');
      await sheet.waitFor();
      await page.waitForTimeout(300);
      assert.equal(await page.locator('.si-row').count(), n, `${ab}: проверка, спасбросок и навыки`);
      assert.equal(await page.locator('.si-t').evaluateAll((els) => els.filter((e) => !e.textContent?.trim()).length), 0, `${ab}: у каждой строки есть текст`);
      const over = await page.locator('.drawer-layer.is-open .drawer-body').evaluate((e) => e.scrollHeight - e.clientHeight);
      assert.ok(over <= 1, `${ab}: без прокрутки (лишнее ${over}px)`);
      if (ab === 'wis') await page.screenshot({ path: join(OUT_DIR, `side-info-${ph.name.replace(/\W+/g, '-')}.png`) });
      await page.locator('.drawer-layer.is-open .drawer-close').click();
      await page.waitForTimeout(300);
    }
    // «i» само не бросает
    assert.equal((await page.locator('.side-out').innerText()).trim(), '');
    await page.locator('.side-ab[data-ab="wis"] .side-i').click();
    await page.locator('.drawer-layer.is-open').waitFor();
    await page.locator('.si-row:has-text("Медицина") .si-go').click();
    assert.match(await page.locator('.side-out').innerText(), /Медицина\s*\d+/);
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.drawer-layer.is-open').count(), 0, 'описание закрылось, виден итог');
    assert.equal(await page.locator('.side-r[data-skill="medicine"].is-rolled').count(), 1);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Поток хаоса (Алексей 2026-12-13: «нажал — а режим не перевёлся на преимущество»): нажатие включает преимущество на
// следующий бросок — переключатель горит сам, у бросков знак ▲, «Отменить» возвращает использование; бросок тратит его.
for (const ph of [PHONES[0], PHONES[1], PHONES[2]]) {
  test(`шторка бросков: ${ph.name} — Поток хаоса виден на переключателе, отменяется и уходит с броском`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=talk');
    await waitReady(page);
    await swipe(page, 40, 260);
    await page.locator('.side[data-fit="1"]').waitFor();
    const open2 = async () => {
      if (await page.locator('.side.is-two').count()) {
        await page.locator('.side-go').click();
        await page.waitForFunction(() => /** @type {Element} */ (document.querySelector('.side-body')).classList.contains('is-p2'));
      }
    };
    const back1 = async () => {
      if (await page.locator('.side-body.is-p2').count()) {
        await page.locator('.side-go').click();
        await page.waitForFunction(() => !(/** @type {Element} */ (document.querySelector('.side-body')).classList.contains('is-p2')));
      }
    };
    const pill = page.locator('.side-act[data-act="tides-of-chaos"]');
    const on = async () => (await page.locator('.side-top .mode-b.is-on').innerText()).split('\n')[0];
    assert.equal(await on(), 'Обычный');
    await open2();
    // усиление сначала читается: нажатие открывает окно, ничего не включает; «Закрыть» — без последствий
    await pill.click();
    await page.locator('.side-info-sheet .si-do').waitFor();
    // «Закрыть» в окне одно (Алексей 2026-12-19): только в шапке
    assert.equal(await page.locator('.side-info-sheet').getByRole('button', { name: 'Закрыть', exact: true }).count(), 1, 'одна кнопка «Закрыть»');
    assert.equal(await page.locator('.side-act.is-armed').count(), 0, 'пока не нажато «Включить», усиление не включено');
    assert.match(await page.locator('.side-info-sheet').innerText(), /Включить/);
    await page.locator('.side-info-sheet .drawer-close').click();
    await page.waitForFunction(() => !document.querySelector('.side-info-sheet'));
    assert.equal(await page.locator('.side-act.is-armed').count(), 0, 'после «Закрыть» ничего не включилось');
    assert.equal(await page.locator('.side-r.is-rolled').count(), 0, 'броска не было');
    await pill.click();
    await page.locator('.si-do').click();
    await page.locator('.side-act.is-armed[data-act="tides-of-chaos"]').waitFor();
    await back1();
    assert.equal(await on(), 'Преимущество', 'переключатель горит сам');
    assert.match(await page.locator('.side-top .mode-b.is-auto .mode-by').innerText(), /Поток хаоса/, 'кто включил — видно в кнопке');
    assert.equal(await page.locator('.side-r[data-adv="1"]').count(), 31, 'у каждого броска знак преимущества');
    assert.deepEqual(await overlaps(page), []);
    // первая страница по-прежнему помещается целиком (строка «включено» не выталкивает броски за низ)
    const over = await page.evaluate(() => {
      const p1 = /** @type {Element} */ (document.querySelector('.side-p1'));
      return Math.max(...[...p1.children].map((k) => k.getBoundingClientRect().bottom)) - p1.getBoundingClientRect().bottom;
    });
    assert.ok(over <= 1, `первая страница не помещается на ${over} px`);
    await page.screenshot({ path: join(OUT_DIR, `side-tides-${ph.file}.png`) });
    // длинное название умения не вылезает за рамку кнопки (сжимается, до двух строк)
    const box = await page.evaluate(() => {
      const b = /** @type {HTMLElement} */ (document.querySelector('.side-top .mode-b.is-auto'));
      const t = /** @type {HTMLElement} */ (b.querySelector('.mode-by'));
      t.textContent = 'Безрассудная атака дикого варвара из долины +2';
      const r = b.getBoundingClientRect();
      return [...b.children].map((k) => { const q = k.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && q.top >= r.top - 0.5 && q.bottom <= r.bottom + 0.5; });
    });
    assert.deepEqual(box, [true, true], 'текст кнопки внутри рамки');
    assert.ok(await page.evaluate(() => { const n = /** @type {HTMLElement} */ (document.querySelector('.side-top .mode-b.is-auto .mode-n')); return n.scrollWidth <= n.clientWidth + 1; }), 'слово «Преимущество» целиком');
    await page.screenshot({ path: join(OUT_DIR, `side-tides-long-${ph.file}.png`), clip: { x: 0, y: 0, width: 360, height: 70 } });
    // передумал: выбрал «Обычный» — Поток хаоса снят, использование вернулось
    await page.locator('.side-top .mode-b', { hasText: 'Обычный' }).click();
    await page.waitForFunction(() => !document.querySelector('.side-top .mode-b.is-auto'));
    assert.equal(await on(), 'Обычный');
    await open2();
    assert.equal(await pill.locator('.rs-left').getAttribute('aria-label'), 'осталось 1 из 1', 'остаток значками');
    // снова включил и бросил: преимущество в броске, потом всё как было
    await pill.click();
    await page.locator('.si-do').click();
    await page.locator('.side-act.is-armed[data-act="tides-of-chaos"]').waitFor();
    await back1();
    await page.locator('.side-r[data-skill="stealth"]').click();
    await page.waitForFunction(() => !document.querySelector('.side-top .mode-b.is-auto'));
    assert.match(await page.locator('.side-out-d').innerText(), /не в счёт/, 'бросили два к20');
    assert.equal(await on(), 'Обычный');
    assert.equal(await page.locator('.side-r[data-adv="1"]').count(), 0);
    await open2();
    assert.equal(await pill.locator('.rs-left').getAttribute('aria-label'), 'осталось 0 из 1');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
