// Тестовый волшебник 20 уровня (просьба Алексея 2026-12-14): samples/wiz20.js.
//  — запись проходит проверку правил целиком (выборы всех 20 уровней, книга, вещи, настройка);
//  — на главной кнопка «Тестовый волшебник 20 уровня»: нажатие сохраняет копию как обычного героя и открывает его лист,
//    на главной он в списке героев, кнопка пропадает; удалил героя — кнопка снова на месте;
//  — все вкладки и обе шторки открываются без ошибок страницы. Сервер в проверке отключён.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { TEMBEL } from '../../samples/tembel.js';
import { SORC5 } from '../../samples/sorc5.js';
import { DRUID14 } from '../../samples/druid14.js';
import { ART20 } from '../../samples/art20.js';
import { SAMPLES } from '../../engine/ui/samples.js';
import { heroLine, mainClass } from '../../engine/ui/hero-words.js';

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

test('тестовый волшебник: 20 уровень, проверка правил чистая, хиты полные, вся книга', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(checkHero(WIZ20, rules), []);
  assert.equal(WIZ20.build.lv.length, 20);
  const s = derive(WIZ20, rules);
  assert.equal(s.hp.cur, s.hp.max);
  const all = [...rules2014().spells].filter((x) => x.lists?.includes('wizard') && x.lvl >= 1).length;
  const book = WIZ20.state.book.wizard.length + WIZ20.build.lv.reduce((n, l) => n + (l.picks['wizard-spellbook']?.length || 0), 0);
  assert.equal(book, all);
  assert.ok(WIZ20.bag.items.length >= 30);
});

test('Тембель: варвар 3 уровня, проверка правил чистая, хиты полные, секира в руках', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(checkHero(TEMBEL, rules), []);
  assert.equal(TEMBEL.build.lv.length, 3);
  const s = derive(TEMBEL, rules);
  assert.equal(s.hp.max, 32);
  assert.equal(s.hp.cur, s.hp.max);
  assert.equal(s.ac, 14);
  assert.equal(s.scores.str, 17);
  assert.ok(s.attacks.some((a) => a.with === 'greataxe' && a.eq === 'both'));
});

test('тестовый чародей: 5 уровень, проверка правил чистая, хиты полные, дикая магия', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(checkHero(SORC5, rules), []);
  assert.equal(SORC5.build.lv.length, 5);
  assert.equal(SORC5.build.lv[0].sub, 'wild-magic');
  const s = derive(SORC5, rules);
  assert.equal(s.hp.cur, s.hp.max);
});

test('тестовый друид: 14 уровень, проверка правил чистая, хиты полные, Круг Луны', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(checkHero(DRUID14, rules), []);
  assert.equal(DRUID14.build.lv.length, 14);
  assert.equal(DRUID14.build.lv[1].sub, 'circle-of-the-moon');
  const s = derive(DRUID14, rules);
  assert.equal(s.hp.cur, s.hp.max);
  assert.equal(s.scores.wis, 20);
});

test('тестовый изобретатель: 20 уровень, проверка правил чистая, хиты полные, Боевой кузнец, 12 вливаний', () => {
  const rules = makeRules(rules2014());
  assert.deepEqual(checkHero(ART20, rules), []);
  assert.equal(ART20.build.lv.length, 20);
  assert.equal(ART20.build.lv[2].sub, 'battle-smith');
  const inf = ART20.build.lv.flatMap((/** @type {any} */ l) => l.picks['artificer-infusions'] || []);
  assert.equal(inf.length, 12);
  const s = derive(ART20, rules);
  assert.equal(s.hp.cur, s.hp.max);
  assert.equal(s.scores.int, 20);
  assert.equal(s.ac, 21);
  // изобретатель 18+ настраивается на шесть вещей — заняты все шесть
  assert.equal(s.x?.attune, 6);
  assert.equal(ART20.bag.items.filter((/** @type {any} */ x) => x.att).length, 6);
});

test('окно «Готовые герои»: строка тестового героя совпадает с его копией (уровень, класс, значок)', async () => {
  for (const [k, s] of Object.entries(SAMPLES)) {
    const h = await s.load();
    assert.equal(s.line, heroLine(h), k);
    assert.equal(s.cls, mainClass(h), k);
    assert.equal(s.name, h.who.name, k);
  }
});

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

test('главная: кнопка тестового волшебника сохраняет его героем телефона и открывает лист', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  // тестовые герои в шторке «Готовые герои», раздел «Тестовые»
  assert.equal(await page.locator('.home-row.is-test').first().isVisible(), false);
  await page.locator('.home-ready').click();
  await page.locator('.home-row.is-test .home-hero', { hasText: 'Тестовый волшебник' }).click();
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await waitReady(page);
  // новый герой открывается в режиме «Играю», без вопроса
  await page.locator('.who-name').waitFor();
  assert.equal(await page.locator('.who-name').textContent(), 'Тестовый волшебник');
  const id = new URL(page.url()).searchParams.get('h');

  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.home-ready').click();
  // сохранённая копия стоит в «Тестовых» с крестиком, своих героев нет
  const wiz = page.locator('.home-row.is-test', { hasText: 'Тестовый волшебник' });
  assert.equal(await wiz.locator('.pk-row-t > span').textContent(), '20 уровень · Волшебник');
  assert.equal(await wiz.locator('.home-del').count(), 1);
  // крестик есть у каждого тестового героя, и без копии тоже
  assert.equal(await page.locator('.home-row.is-test').count(), await page.locator('.home-row.is-test .home-del').count());
  assert.equal(await page.locator('.home-row:not(.is-test)').count(), 0);
  // адрес ?sample=wiz20 ещё раз — та же копия, второй не появляется
  await page.goto(server.appUrl + '?sample=wiz20');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  assert.equal(new URL(page.url()).searchParams.get('h'), id);
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.home-ready').click();
  // удалить: вопрос, «Удалить» — героя в списке больше нет, и после нового захода тоже
  const names = () => page.locator('.home-row.is-test .home-hero b').allTextContents();
  const drop = async (/** @type {string} */ name) => {
    await page.locator('.home-row.is-test', { hasText: name }).locator('.home-del').click();
    await page.click('.app-notice .ask-yes');
    await page.locator('.home-row.is-test', { hasText: name }).waitFor({ state: 'detached' });
  };
  await drop('Тестовый волшебник');
  await drop('Тембель'); // копии у него не было: раньше крестика не было вовсе, а стёртая копия возвращала строку
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.home-ready').click();
  assert.deepEqual(await names(), ['Тестовый изобретатель', 'Тестовый друид', 'Тестовый чародей']);
  // адрес ?sample=<имя> возвращает удалённого, если он снова нужен
  await page.goto(server.appUrl + '?sample=wiz20');
  await page.waitForURL(/\?h=[0-9a-f]{32}$/);
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.home-ready').click();
  assert.equal((await names())[0], 'Тестовый волшебник');
  // сервер в проверке отключён: его отказы не ошибки листа
  assert.deepEqual(errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)), []);
});

test('тестовый волшебник на стенде: все вкладки и обе шторки без ошибок', async () => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  const errors = watchErrors(page);
  for (const tab of ['char', 'talk', 'fight', 'bag', 'summon', 'gear', 'party']) {
    await page.goto(server.appUrl + `stand/sheet/?hero=wiz20&tab=${tab}`);
    await waitReady(page);
    await page.locator('.sheet-pane').first().waitFor();
  }
  await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=fight');
  await waitReady(page);
  await swipe(page, 350, 130);
  await page.locator('.mg-layer.is-open').waitFor();
  const titles = await page.$$eval('.mg2 .m2-sec .part-h', (hs) => hs.map((h) => h.textContent));
  assert.ok(!titles.includes('Книга заклинаний'), 'книга живёт в «Запасах»');
  assert.ok(titles.includes('Предметы'));
  assert.deepEqual(errors, []);
});

test('настройка по пределу героя: изобретатель 6 из 6 с умением-источником, волшебник 3 из 3', async () => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?hero=art20&tab=gear');
  await waitReady(page);
  assert.equal(await page.locator('.g2-slot.is-att').count(), 6);
  assert.equal(await page.locator('.g2-pips > *').count(), 6);
  // свободного гнезда нет — окно «Настройка» открывает заголовок с ромбами
  await page.locator('.g2-full').click();
  await page.locator('.att-from .desc-link', { hasText: 'Мастер в обращении с магическими предметами' }).waitFor();
  assert.match(await page.locator('.att-limit').textContent() || '', /шесть вещей/);
  await page.goto(server.appUrl + 'stand/sheet/?hero=wiz20&tab=gear');
  await waitReady(page);
  assert.equal(await page.locator('.g2-slot.is-att').count(), 3);
  assert.equal(await page.locator('.g2-pips > *').count(), 3);
  assert.deepEqual(errors, []);
});
