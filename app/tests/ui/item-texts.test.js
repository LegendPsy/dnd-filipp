// Свои тексты вещей (И5) в шторках «Инвентаря» и «Экипировки» на стенде листа.
//  — изученная вещь показывает свой текст под цифрами; длинный — коротко и «Читать полностью»;
//  — не изученная находка текста не показывает (что это, пока неизвестно);
//  — проклятие (поле c) видно только после того, как оно сработало;
//  — вещь в шторке поиска «Добавить вещь» тоже со своим текстом;
//  — на «Экипировке» у надетой вещи тот же текст.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { itemText } from '../../texts/ru/items/index.js';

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

/** Текст без разметки {d:fire|3к6} → 3к6, как его видит человек. @param {string} s */
const plain = (s) => s.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
/** Первая строка текста без разметки. @param {string} s */
const first = (s) => plain(s.split('\n')[0]).slice(0, 30);

/** Найти вещь в «Добавить вещь» и положить в сумку. @param {import('playwright').Page} page @param {string} q @param {string} id */
async function put(page, q, id) {
  await page.click('.b2-add');
  await page.fill('.bg-find', q);
  await page.click(`.bg-pick-r[data-id="${id}"]`);
  await page.waitForSelector(`.bg-text[data-text="${id}"]`);
  const body = await page.textContent('.drawer-body') || '';
  await page.click('.drawer .go.go-soft >> text=Положить в сумку');
  await page.click('.drawer-close');
  await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  return body;
}

test('тексты вещей: короткий целиком, длинный по кнопке, в поиске тоже', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  await page.waitForSelector('.b2');

  // кольцо защиты: текст короткий, виден целиком уже в шторке поиска
  const ring = /** @type {any} */ (itemText('ring-of-protection'));
  const pick = await put(page, 'кольцо защиты', 'ring-of-protection');
  assert.ok(pick.includes(first(ring.f)), 'в шторке поиска свой текст');
  await page.locator('.b2-it', { hasText: 'Кольцо защиты' }).first().click();
  await page.waitForSelector('.bg-text[data-text="ring-of-protection"]');
  assert.ok((await page.textContent('.bg-text') || '').includes('+1 ко всем спасброскам'));
  assert.equal(await page.$('.bg-text-more'), null, 'короткий текст без «Читать полностью»');
  await page.click('.drawer-close');

  // сумка хранения: текст длинный — сначала коротко, потом целиком
  const bag = /** @type {any} */ (itemText('bag-of-holding'));
  assert.ok(bag.f.length > 420);
  await put(page, 'сумка хранения', 'bag-of-holding');
  await page.locator('.b2-it', { hasText: 'Сумка хранения' }).first().click();
  await page.waitForSelector('.bg-text .bg-text-more');
  assert.ok((await page.textContent('.bg-text') || '').includes(first(bag.s)));
  await page.click('.bg-text .bg-text-more');
  await page.waitForFunction(() => !document.querySelector('.bg-text .bg-text-more'));
  const full = await page.textContent('.bg-text') || '';
  assert.ok(full.includes(first(bag.f)), 'после кнопки весь текст');
  await page.screenshot({ path: join(OUT_DIR, 'item-text-full.png') });

  assert.deepEqual(errors, []);
  await ctx.close();
});

test('тексты вещей: находка без текста до изучения; проклятие только после срабатывания', async () => {
  const ctx = await browser.newContext(PHONES[1].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=bag');
  await waitReady(page);
  await page.waitForSelector('.b2');

  // находка: не изучено, текста нет
  await page.click('.b2-add');
  await page.fill('.bg-find', 'Странные очки');
  await page.click('.bg-own .go:has-text("Неизученная")');
  await page.click('.drawer-close');
  await page.locator('.b2-it', { hasText: 'Странные очки' }).first().click();
  await page.waitForSelector('.bg-study');
  assert.equal(await page.$('.bg-text'), null, 'у не изученной вещи текста нет');

  // изучили: это проклятые очки; текст есть, о проклятии ни слова
  const g = /** @type {any} */ (itemText('blasted-goggles'));
  await page.fill('.bg-study .bg-find', 'взрывные очки');
  await page.click('.bg-study .bg-pick-r[data-id="blasted-goggles"]');
  await page.waitForSelector('.bg-text[data-text="blasted-goggles"]');
  let body = await page.textContent('.drawer-body') || '';
  assert.ok(body.includes(first(g.f)));
  assert.ok(!body.includes(first(g.c)), 'проклятие скрыто');
  assert.equal(await page.$('.bg-curse'), null);

  // мастер объявил проклятие: его текст виден
  await page.click('.it-care-f[data-care="more"]');
  await page.click('.bg-curse-tell');
  await page.waitForSelector('.bg-curse');
  body = await page.textContent('.bg-curse') || '';
  assert.ok(body.includes(first(g.c)), 'после срабатывания своё описание проклятия');
  await page.screenshot({ path: join(OUT_DIR, 'item-text-curse.png') });

  assert.deepEqual(errors, []);
  await ctx.close();
});

test('тексты вещей: на «Экипировке» у надетой вещи свой текст', async () => {
  const ctx = await browser.newContext(PHONES[2].options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=gear');
  await waitReady(page);
  await page.waitForSelector('.g2-slot');
  // первая вещь на «Экипировке» с текстом из правил: место → его окно; плитка лотка → карточка вещи
  let shown = false;
  const n = await page.locator('.g2-slot, .g2-tray .b2-it').count();
  for (let i = 0; i < n && !shown; i++) {
    await page.locator('.g2-slot, .g2-tray .b2-it').nth(i).click();
    await page.waitForSelector('.drawer-layer.is-open');
    shown = await page.locator('.drawer .bg-text').count() > 0;
    const inside = page.locator('.drawer .gq-place.is-on');
    if (!shown && await inside.count()) { await inside.first().click(); await page.waitForTimeout(300); shown = await page.locator('.drawer .bg-text').count() > 0; }
    if (shown) break;
    await page.click('.drawer-close');
    await page.waitForSelector('.drawer-layer[hidden]', { state: 'attached' });
  }
  assert.ok(shown, 'у надетой вещи есть свой текст');
  await page.screenshot({ path: join(OUT_DIR, 'item-text-gear.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
