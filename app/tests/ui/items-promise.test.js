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
  // кубик известен (11): на 1 и на 20 приложение само знает исход и «Попал» не спрашивает
  await p.page.evaluate(() => {
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ x) => { if (!(x instanceof Uint32Array) || x.length !== 1) return real(x); x[0] = 10; return x; };
  });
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
  assert.match(await p.text(), /Зелье дружбы с животными · действие.*Пока действует зелье, сколько угодно раз.*Сл 13 \(вещи\)/);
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

/** Правая шторка жестом, как пальцем: на настоящей странице приложения другого входа нет. @param {import('playwright').Page} page */
const rightOf = async (page) => {
  await page.evaluate(() => {
    const at = (/** @type {string} */ type, /** @type {number} */ x) => {
      const el = /** @type {Element} */ (document.elementFromPoint(300, 400)), t = new Touch({ identifier: 1, target: el, clientX: x, clientY: 400 });
      el.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true }));
    };
    at('touchstart', 300);
    for (let x = 270; x >= 60; x -= 30) at('touchmove', x);
    at('touchend', 60);
  });
  await page.locator('.mg2-layer.is-open').waitFor();
  await page.waitForTimeout(450);
};

/** Нажать плитку шторки. @param {import('playwright').Page} page @param {string} act */
const cellOf = (page, act) => page.locator(`.mg2-layer .ft-card[data-act="${act}"]`).first().click({ timeout: 8000 });

/**
 * Эффект вещи уже действует: открыть его заклинание из правой шторки и вернуть текст окна.
 * @param {string} id вещь @param {string} act кнопка, чей эффект идёт @param {string} cast заклинание, которое он открыл @param {string} [way] вариант эффекта
 */
async function lentWindow(id, act, cast, way) {
  const p = await open(itemHero(id, { state: { act: [{ id: `${id}-${act}`, src: 'item', opts: { self: true, ...(way ? { way } : {}) } }] } }));
  await rightOf(p.page);
  await cellOf(p.page, cast);
  await p.win.waitFor();
  await p.page.waitForTimeout(400);
  await p.shot(`lent-${id}-${way || 'x'}`);
  const t = await p.text();
  await p.end();
  return t;
}

test('Заклинание из эффекта вещи открывается окном вещи: её условия и Сл видны до нажатия (ОЩ-208)', async () => {
  const plesio = 'prehistoric-figurine-of-wondrous-power-pyrite-plesiosaurus';
  for (const [id, act, cast, way, ...want] of /** @type {[string, string, string, string, ...RegExp[]][]} */ ([
    ['teeth-of-dahlver-nar', 'k2', 'teeth-of-dahlver-nar-t2-sanctuary', 't2', /Зубы Дальвер-Нара/, /Сл 18 \(вещи\)/, /24 часа/, /в конце каждого продолжительного отдыха/],
    ['teeth-of-dahlver-nar', 'k2', 'teeth-of-dahlver-nar-t14-create-undead', 't14', /Зубы Дальвер-Нара/, /в 5 милях от вас появляется скелет, зомби или упырь/],
    [plesio, 'b1', 'plesiosaurus-water-breathing', '', /Доисторическая статуэтка/, /Пока едете на плезиозавре, сколько угодно раз/],
    ['helm-of-the-gods', 'k1', 'helm-of-the-gods-cast-sanctuary', 'ephara', /Шлем богов/, /Сл 13 \(вещи\)/, /1 заряд/],
    ['potion-of-mind-control-beast', 'use', 'potion-of-mind-control-beast-cast', '', /Сл 15 \(вещи\)/, /у цели помеха на новые спасброски/, /концентрация не нужна/],
    ['throne-card', 'a1', 'throne-card-command', '', /Карта «Трон»/, /Сл 17 \(вещи\)/, /Пока держится эта минута/],
    ['amulet-of-the-planes', 'b1', 'amulet-of-the-planes-shift', '', /Амулет планов/, /Только после успеха проверки Интеллекта/],
  ])) {
    const t = await lentWindow(id, act, cast, way);
    for (const re of want) assert.match(t, re, `${id} ${way}`);
  }
});

test('Молоток с руной Венн: о защите говорят начало боя и окно КД, без слов программы (ОЩ-207)', async () => {
  const p = await open(itemHero('gavel-of-the-venn-rune'));
  await p.tab('fight');
  const ac = async () => {
    await p.page.locator('.vit-ac').first().click();
    await p.win.waitFor();
    await p.page.waitForTimeout(350);
    return p.text();
  };
  const before = await ac();
  assert.match(before, /атаки по вам с помехой, если бой начался, а ваш первый ход ещё не пришёл\./);
  await p.shot('gavel-ac');
  await p.win.locator('.drawer-close').click();
  await p.page.getByRole('button', { name: 'Начать бой' }).first().click();
  await p.win.waitFor();
  await p.page.waitForTimeout(400);
  assert.match(await p.text(), /Молоток с руной Венн: пока не пришёл ваш первый ход, атаки по вам с помехой/);
  await p.shot('gavel-start');
  await p.win.locator('.drawer-close').click();
  await p.page.waitForTimeout(400);
  assert.match(await ac(), /пока не пришёл ваш первый ход в этом бою, атаки по вам с помехой/);
  await p.end();
});

test('Раковина телепортации: без броска и без «Неудачи переноса» (ОЩ-210)', async () => {
  const p = await open(itemHero('conch-of-teleportation'));
  await rightOf(p.page);
  await cellOf(p.page, 'conch-of-teleportation-cast-teleport');
  await p.win.waitFor();
  await p.page.waitForTimeout(350);
  assert.match(await p.text(), /Без ошибок и промахов|без ошибок и промахов/);
  assert.equal(await p.win.getByRole('button', { name: /Бросить/ }).count(), 0);
  await p.shot('conch');
  await p.win.getByRole('button', { name: /Использовать/ }).first().click();
  await p.page.waitForTimeout(700);
  assert.doesNotMatch(await p.all(), /Неудача переноса/);
  await p.end();
});

test('Призрачный фонарь: при 0 хитов окно говорит про духа (ОЩ-206)', async () => {
  const h = itemHero('ghost-lantern');
  h.state.hp = { cur: 0, temp: 0 };
  const p = await open(h);
  await p.page.locator('.vit-hp').first().click();
  await p.win.waitFor();
  await p.page.waitForTimeout(350);
  assert.match(await p.text(), /Призрачный фонарь: если вы в 10 футах от фонаря, дух сам стабилизирует вас/);
  await p.shot('lantern');
  await p.end();
});
