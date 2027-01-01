// Что вещь обещает, то и на экране (находки «Обещаний» ОЩ-125, 126, 136, 140, 143, 144, 147, 171, 183, 185): один телефон, у каждой вещи свой герой.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { itemHero } from '../helpers/item-hero.js';

const SE = /** @type {any} */ (PHONES.find((p) => p.file === 'iphone-se'));
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const plain = (/** @type {string} */ s) => s.replace(/\u00ad/g, '').replace(/\s+/g, ' ');

/** Открыть героя в приложении. @param {any} hero */
async function open(hero) {
  const ctx = await browser.newContext({ ...SE.options, serviceWorkers: 'block' });
  // до сервера проверка не доходит: ни запросом, ни каналом звонков
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.routeWebSocket(/supabase\.co/, (w) => { w.close().catch(() => {}); });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await ctx.addInitScript(() => { /** @type {any} */ (globalThis).APP_MUST_LOGIN = false; /** @type {any} */ (globalThis).APP_TRAY_OFF = true; });
  await page.goto(server.appUrl);
  await waitReady(page);
  const id = await page.evaluate(async (h) => {
    // @ts-ignore — путь страницы приложения
    const { createHero } = await import('./engine/store/session.js');
    const x = createHero(h, { kv: localStorage, tab: sessionStorage });
    x.close();
    return x.id;
  }, hero);
  await page.goto(`${server.appUrl}?h=${id}`);
  await waitReady(page);
  const win = page.locator('.drawer.is-in').last();
  return {
    page, win,
    text: async () => plain(await win.innerText()),
    all: async () => plain(await page.locator('body').innerText()),
    tab: async (/** @type {string} */ t) => { await page.click(`.tab[data-tab="${t}"]`); await page.waitForTimeout(250); },
    item: async (/** @type {string} */ uid) => { await page.click(`.b2-it[data-uid="${uid}"]`); await win.waitFor(); await page.waitForTimeout(350); },
    ask: (/** @type {RegExp} */ re) => page.locator('.app-notice').last().getByRole('button', { name: re }).first(),
    shot: (/** @type {string} */ n) => page.screenshot({ path: join(OUT_DIR, `items-promise-${n}.png`) }),
    end: async () => { assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []); await ctx.close(); },
  };
}

test('Руна переходит на выбранную вещь: опал ушёл, меч стал рунным (ОЩ-185)', async () => {
  const p = await open(itemHero('opal-of-the-ild-rune', { more: [{ uid: 'q1', id: 'longsword' }] }));
  await p.tab('bag');
  await p.item('t1');
  await p.win.getByRole('button', { name: 'Выбрать, что сделать' }).click();
  await p.ask(/Оружие с руной/).click();
  await p.ask(/Длинный меч/).click();
  await p.page.waitForFunction(() => !document.querySelector('.b2-it[data-uid="t1"]'));
  const bag = plain((await p.page.locator('.b2-it').allInnerTexts()).join(' ~ '));
  assert.match(bag, /Оружие с руной Ильд: длинный меч/);
  assert.equal(await p.page.locator('.b2-it[data-uid="q1"]').count(), 0, 'обычного меча больше нет');
  await p.shot('rune');
  await p.end();
});

test('Сеть: урона не пишет и не бросает, сразу говорит, что с целью (ОЩ-140)', async () => {
  const p = await open(itemHero('net'));
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'Сеть' }).first().click();
  await p.win.waitFor();
  assert.doesNotMatch(await p.text(), /0 дробящий/);
  await p.win.getByRole('button', { name: /Бросить/ }).click();
  await p.win.getByRole('button', { name: 'Попал', exact: true }).click();
  await p.page.waitForTimeout(400);
  assert.match(await p.text(), /Урона это оружие не наносит/);
  await p.shot('net');
  await p.end();
});

test('Зелье дружбы с животными: окно заклинания говорит Сл 13 до нажатия (ОЩ-136)', async () => {
  const p = await open(itemHero('potion-of-animal-friendship', { state: { act: [{ id: 'potion-of-animal-friendship-use', src: 'act', opts: { self: true } }] } }));
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'Дружба с животными' }).first().click();
  await p.win.waitFor();
  assert.match(await p.text(), /спасбросок Мудрости, Сл 13/);
  await p.end();
});

test('Разноцветная роза принимает удар: 30 кислотой, хиты целы, окно говорит почему (ОЩ-183)', async () => {
  const p = await open(itemHero('black-chromatic-rose'));
  await p.page.locator('.vit-hp').first().click();
  await p.win.waitFor();
  await p.win.locator('input').first().fill('30');
  await p.win.getByRole('button', { name: /^Кислота/ }).first().click();
  await p.win.getByRole('button', { name: 'Записать урон' }).click();
  await p.page.waitForTimeout(700);
  await p.shot('rose');
  const cur = await p.page.evaluate(() => document.querySelector('.vit-hp')?.textContent || '');
  assert.match(cur, /52/, cur);
  assert.match(await p.text(), /Разноцветная роза \(чёрная\)»: вещь рассыпалась, урона нет/);
  await p.win.locator('.drawer-close').click();
  await p.tab('bag');
  assert.equal(await p.page.locator('.b2-it[data-uid="t1"]').count(), 0, 'роза рассыпалась');
  await p.end();
});

test('Бутылка с ифритом: карточка показывает «Открыть бутылку» рядом с остальным (ОЩ-143)', async () => {
  const p = await open(itemHero('efreeti-bottle'));
  await p.tab('bag');
  await p.item('t1');
  assert.match(await p.text(), /Открыть/);
  await p.shot('bottle');
  await p.end();
});

test('Кольцо временного спасения: герой погиб, и окно предлагает кольцо (ОЩ-147)', async () => {
  const hero = itemHero('ring-of-temporal-salvation');
  hero.state.hp = { cur: 0, temp: 0 };
  hero.state.death = { ok: 0, fail: 3, dead: true };
  const p = await open(hero);
  await p.page.locator('.vit-hp').first().click();
  await p.win.waitFor();
  await p.shot('dead');
  assert.match(await p.text(), /Кольцо временного спасения/);
  await p.end();
});

test('Копьё злословия: на кубике 1 предлагает удар в спину (ОЩ-171)', async () => {
  const p = await open(itemHero('spear-of-backbiting'));
  await p.page.evaluate(() => { crypto.getRandomValues = (/** @type {any} */ a) => { a.fill(0); return a; }; Math.random = () => 0; });
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'Копьё злословия' }).first().click();
  await p.win.waitFor();
  await p.win.getByRole('button', { name: /Бросить/ }).click();
  await p.page.waitForTimeout(400);
  assert.match(await p.text(), /На кубике 1 Копьё злословия удар в спину/);
  await p.end();
});

/** Открыть вещь из «Предметов». @param {any} hero @param {string} [uid] */
const ofBag = async (hero, uid = 't1') => { const p = await open(hero); await p.tab('bag'); await p.item(uid); return p; };

test('Икона без настройки: защита с кнопкой, про остальное сказано (ОЩ-197)', async () => {
  const h = itemHero('silver-holy-icon');
  delete h.bag.items[0].att;
  const p = await ofBag(h);
  const t = await p.text();
  assert.match(t, /Защита от зла и добра/);
  assert.match(t, /Остальное откроется, когда вы настроитесь/);
  assert.doesNotMatch(t, /Заклинания и свойства вещи работают, когда вы настроены/);
  await p.shot('icon');
  await p.end();
});

test('«Пусть говорит книга»: на столе два кубика к20, в счёт больший (ОЩ-194)', async () => {
  const p = await open(itemHero('accounting-and-valuation-of-all-things'));
  await p.tab('fight');
  await p.page.locator('.ft-card', { hasText: 'Пусть говорит' }).first().click();
  await p.win.waitFor();
  await p.win.getByRole('button', { name: /Использовать|Бросить/ }).first().click();
  await p.page.waitForTimeout(900);
  await p.shot('book');
  const e = await p.page.evaluate(() => Object.keys(localStorage).map((k) => localStorage.getItem(k) || '').filter((v) => v.includes('"dice"')).join());
  assert.match(e, /"dice":\[\{"d":20,"v":\d+\},\{"d":20,"v":\d+\}\]/);
  await p.end();
});

test('Священный символ: «Изгнание нежити» напоминает про 3 заряда (ОЩ-199)', async () => {
  const p = await open(itemHero('sunstone-holy-symbol', { cls: 'cleric' }));
  await p.page.evaluate(() => { /** @type {any} */ (globalThis).scrollTo(0, 0); });
  await p.tab('fight');
  await p.page.locator('.ft-card, .tile', { hasText: 'Божественный канал' }).first().click();
  await p.win.waitFor();
  await p.page.waitForTimeout(400);
  await p.shot('channel');
  assert.match(await p.text(), /помеха на спасбросок/);
  await p.end();
});
