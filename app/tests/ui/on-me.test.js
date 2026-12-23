// «На меня наложили» плитками по смыслу (Алексей 2026-12-14: «группы рядом», компактно, записка о частом):
// без поиска — 18 частых плиток в 5 группах и записка, всё без прокрутки; поиск показывает найденное такими же плитками,
// против вас — красной рамкой. Нажатие на плитку — страница: что делает, «Кто наложил», «Наложено на меня» / кость / хиты.
// Сглаз спрашивает характеристику, Удержание личности включает состояние, лечение ведёт в окно хитов.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { NOTICE } from '../helpers/notice.js';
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

/** @param {import('playwright').Page} page @param {string} id */
const tile = (page, id) => page.locator(`.drawer .ft-bact[data-onme="${id}"] .ft-bact-h`);

/** «На меня наложили» ещё раз: в самом окне «Действует сейчас» этой кнопки нет, она на «Бое» (Алексей 2026-12-23). @param {import('playwright').Page} page */
const again = async (page) => {
  assert.equal(await page.locator('.drawer .nw').getByText(/На меня наложили|Все состояния/).count(), 0);
  await page.locator('.drawer-close').click();
  await page.waitForTimeout(450);
  await page.locator('.foot-onme').click();
};

for (const ph of PHONES) {
  test(`«На меня наложили»: ${ph.name} — плитки без прокрутки, одной высоты, поиск плитками, Сглаз, Удержание`, async () => {
    const ctx = await browser.newContext({ ...ph.options, hasTouch: true });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
    await waitReady(page);
    await page.locator('.foot-onme').click();
    await page.locator('.drawer .ft-find').waitFor();
    await page.waitForTimeout(400); // шторка доехала
    assert.match(await page.locator('.drawer .ft-onme-hint').innerText(), /самое частое.*поиском.*удержите/);
    assert.equal(await page.locator('.drawer .ft-bgroup').count(), 5);
    assert.equal(await page.locator('.drawer .ft-bact').count(), 18);
    const box = await page.evaluate(() => {
      const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body'));
      const hs = [...document.querySelectorAll('.drawer .ft-bact-h')].map((x) => Math.round(x.getBoundingClientRect().height));
      const last = /** @type {HTMLElement} */ ([...document.querySelectorAll('.drawer .ft-bact-h')].pop());
      return { over: b.scrollHeight - b.clientHeight, wide: b.scrollWidth - b.clientWidth, hs, bottom: last.getBoundingClientRect().bottom, vh: innerHeight };
    });
    assert.ok(box.over <= 1, `шторка прокручивается на ${box.over}`);
    assert.ok(box.wide <= 1, `шторка шире экрана на ${box.wide}`);
    assert.ok(box.bottom <= box.vh, `последняя плитка за краем экрана: ${box.bottom} > ${box.vh}`);
    assert.equal(new Set(box.hs).size, 1, `плитки разной высоты: ${box.hs}`);
    assert.equal(await page.locator('.drawer .ft-bact[data-kind="foe"]').count(), 3, 'против вас — три красные');
    if (ph.file === 'iphone-se') await page.screenshot({ path: join(OUT_DIR, 'onme-tiles.png') });

    // поиск: найденное такими же плитками, против вас — красной рамкой; шторка не сжимается (Алексей 2026-12-14)
    const h0 = await page.locator('.drawer').evaluate((d) => d.getBoundingClientRect().height);
    await page.locator('.drawer .ft-find').fill('сгла');
    const h1 = await page.locator('.drawer').evaluate((d) => d.getBoundingClientRect().height);
    assert.ok(Math.abs(h1 - h0) <= 1, `шторка сменила высоту при поиске: ${h0} → ${h1}`);
    // много найденного — шторка не растёт, найденное листается внутри, поиск виден (Алексей 2026-12-14)
    await page.locator('.drawer .ft-find').fill('б');
    const big = await page.locator('.drawer').evaluate((d) => {
      const b = /** @type {HTMLElement} */ (d.querySelector('.drawer-body'));
      b.scrollTop = b.scrollHeight;
      const f = /** @type {HTMLElement} */ (d.querySelector('.ft-find')).getBoundingClientRect();
      const r = b.getBoundingClientRect();
      return { h: d.getBoundingClientRect().height, scroll: b.scrollHeight > b.clientHeight + 1, findIn: f.top >= r.top - 1 && f.bottom <= r.bottom + 1 };
    });
    assert.ok(Math.abs(big.h - h0) <= 1, `шторка выросла при поиске: ${h0} → ${big.h}`);
    assert.ok(big.scroll, 'много найденного листается внутри шторки');
    assert.ok(big.findIn, 'поле поиска видно, когда найденное пролистано');
    if (ph.file === 'iphone-se') await page.screenshot({ path: join(OUT_DIR, 'onme-search-many.png') });
    await page.locator('.drawer .ft-find').fill('сгла');
    if (ph.file === 'iphone-se') await page.screenshot({ path: join(OUT_DIR, 'onme-search-short.png') });
    const hex = page.locator('.drawer .ft-bact[data-onme="hex"]');
    assert.equal(await hex.getAttribute('data-kind'), 'foe');
    await page.locator('.drawer .ft-find').fill('аура');
    assert.equal(await page.locator('.drawer .ft-bact[data-onme="holy-aura"]').getAttribute('data-kind'), 'guard', 'Священная аура на пользу');
    assert.equal(await page.locator('.drawer .ft-bact[data-onme="aura-of-conquest"]').getAttribute('data-kind'), 'foe');
    if (ph.file === 'iphone-se') await page.screenshot({ path: join(OUT_DIR, 'onme-search.png') });
    await page.locator('.drawer .ft-find').fill('сгла');
    await tile(page, 'hex').click();
    assert.match(await page.locator('.drawer').innerText(), /помеха на проверки одной характеристики/);
    await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
    // вопрос «какая характеристика» — во всплывающем окошке (Алексей 2026-12-20)
    await page.locator(NOTICE).locator('.ft-chip', { hasText: 'Сила' }).click();
    const card = page.locator('.drawer .ft-act', { hasText: 'Сглаз' }).first();
    await card.waitFor();
    assert.match(await card.innerText(), /выбрано: Сила/);
    await again(page);
    await tile(page, 'hold-person').click();
    await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
    await page.locator('.drawer .ft-act', { hasText: 'Парализованный' }).waitFor();
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('«На меня наложили»: Лечение ран ведёт в «Меня вылечили»; уже действующее с галочкой', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.foot-onme').click();
  await tile(page, 'bless').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).click();
  await again(page);
  assert.equal(await page.locator('.drawer .ft-bact[data-onme="bless"].is-on .ft-onme-on').count(), 1);
  await page.locator('.drawer .ft-find').fill('лечение ран');
  await tile(page, 'cure-wounds').click();
  await page.locator('.drawer .go', { hasText: 'Вписать лечение' }).click();
  await page.locator('.drawer .mode-b[aria-selected="true"]', { hasText: 'Вылечили' }).waitFor();
  assert.match(await page.locator('.drawer').innerText(), /Лечение ран: лечение/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«На меня наложили»: поиск по классу «паладин» — Аура защиты +3 одним нажатием', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-find').fill('паладин');
  await tile(page, 'aura-of-protection').click();
  assert.match(await page.locator('.drawer').innerText(), /модификатор его Харизмы/);
  await page.screenshot({ path: join(OUT_DIR, 'onme-paladin.png') });
  await page.locator('.drawer .ft-onme-go .ft-chip', { hasText: '+3' }).click();
  await page.locator('.drawer .ft-act', { hasText: 'Аура защиты' }).waitFor();
  assert.match(await page.locator('.drawer .ft-act', { hasText: 'Аура защиты' }).innerText(), /\+3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Удержать плитку (как пальцем, 600 мс). @param {import('playwright').Page} page @param {string} id */
const hold = async (page, id) => {
  const h = tile(page, id);
  const b = await h.boundingBox();
  if (!b) throw new Error(`нет плитки ${id}`);
  const at = { clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, pointerType: 'touch', isPrimary: true, bubbles: true };
  await h.dispatchEvent('pointerdown', at);
  await page.waitForTimeout(600);
  await h.dispatchEvent('pointerup', at).catch(() => {}); // плитка уже перерисована
};

test('«На меня наложили»: удержание закрепляет плитку в её группе, частая уходит, всего 18; удержание снова — открепляет', async () => {
  const ctx = await browser.newContext({ ...PHONES[1].options, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await page.locator('.foot-onme').click();
  await page.locator('.drawer .ft-find').fill('подводн');
  await hold(page, 'water-breathing');
  assert.equal(await page.locator('.drawer .ft-bact[data-onme="water-breathing"].is-pin .ft-onme-pin').count(), 1, 'значок закреплённой');
  assert.match(await page.locator('.drawer').innerText(), /Нашлось/, 'удержание не открыло плитку');
  await page.locator('.drawer .ft-find').fill('');
  const move = page.locator('.drawer .ft-bgroup[data-group="move"] .ft-bact');
  assert.deepEqual(await move.evaluateAll((xs) => xs.map((x) => x.getAttribute('data-onme'))), ['water-breathing', 'haste', 'longstrider']);
  assert.equal(await page.locator('.drawer .ft-bact').count(), 18);
  assert.match(await page.locator('.drawer .ft-onme-hint').innerText(), /закреплённые/);
  // подписи плиток ужимаются после кадра и загрузки шрифта (fitLabels ставит data-fit): мерить после этого,
  // иначе на медленной машине (GitHub) мерится сетка с ещё не ужатыми подписями — «прокручивается на 24»
  await page.locator('.drawer .ft-bgroups[data-fit="1"]').waitFor();
  const over = await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('.drawer-body')); return b.scrollHeight - b.clientHeight; });
  // карточка листается пальцем; на самом низком телефоне за край уходит не больше одного ряда плиток
  assert.ok(over <= 44, `карточка прокручивается на ${over}`);
  await page.screenshot({ path: join(OUT_DIR, 'onme-pinned.png') });
  // обычное нажатие после удержания открывает плитку
  await tile(page, 'haste').click();
  await page.locator('.drawer .go', { hasText: 'Наложено на меня' }).waitFor();
  await page.locator('.drawer .drawer-up').click();
  // открепить
  await hold(page, 'water-breathing');
  assert.equal(await page.locator('.drawer .ft-bact[data-onme="water-breathing"]').count(), 0);
  assert.deepEqual(await move.evaluateAll((xs) => xs.map((x) => x.getAttribute('data-onme'))), ['haste', 'longstrider', 'fly']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
