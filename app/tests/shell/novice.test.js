// Глаза роботов и виртуальных телефонов (tools/phones/probe.js) и законы робота «Новичок» (tools/robots/novice.js).
// Сам обход приложения идёт ночью (.github/workflows/robots.yml), здесь проверяется, что робот не ослеп и не кричит зря.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch } from '../helpers/browser.js';
import { probe } from '../../tools/phones/probe.js';
import { slips, unwritten } from '../../tools/robots/laws.js';

/** @type {import('playwright').Browser} */ let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

/** Лист «Чей уровень?»: answer — что делает плитка «Бард». @param {string} answer */
async function sheet(answer) {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
  await page.setContent(`<style>button{display:block;margin:12px;padding:14px;min-width:150px}</style>
    <main><div><button class="ft-card" data-id="ranger" aria-pressed="true">Следопыт</button></div>
    <p>Пока нельзя</p><div><button class="ft-card" data-id="bard" aria-pressed="false" aria-disabled="true">Бард</button></div>
    <button class="go">Дальше</button></main><div id="over"></div>`);
  await page.evaluate(probe);
  await page.evaluate((a) => {
    const q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(s));
    q('[data-id=bard]').onclick = () => {
      if (a === 'take') { q('[data-id=bard]').setAttribute('aria-pressed', 'true'); q('[data-id=ranger]').setAttribute('aria-pressed', 'false'); }
      if (a === 'wait') q('.go').classList.add('is-wait');
      if (a === 'window') q('#over').style.cssText = 'position:fixed;inset:0;background:#fff';
    };
  }, answer);
  const m = await page.evaluate(() => /** @type {any} */ (window).__phone.mark());
  await page.locator('[data-id=bard]').click({ force: true });
  const r = await page.evaluate((m) => /** @type {any} */ (window).__phone.since(m), m);
  await page.close();
  return r.swapped;
}

test('нажал барда, а выбранным молча остался следопыт: глаза это говорят', async () => {
  assert.match(await sheet('silent'), /НАЖАЛИ «Бард», А ВЫБРАННЫМ МОЛЧА ОСТАЛОСЬ «Следопыт», и кнопка «Дальше»/);
});

test('барда выбрали, «Дальше» ждёт ответа или открылось окно: тревоги нет', async () => {
  for (const a of ['take', 'wait', 'window']) assert.equal(await sheet(a), '', a);
});

test('вечное ожидание: «Загружаю…» стоит, и глаза считают секунды; готовые слова не в счёт', async () => {
  const page = await browser.newPage();
  await page.setContent('<p>Есть новая версия. Загружаю…</p><p>Загружаю повозку камнями.</p><p>Найти умение…</p>');
  await page.evaluate(probe);
  const stuck = (/** @type {number} */ s) => page.evaluate((s) => /** @type {any} */ (window).__phone.stuck(s), s);
  await page.waitForTimeout(2600);
  assert.deepEqual(await stuck(20), []);
  const l = await stuck(1);
  assert.equal(l.length, 1);
  assert.match(l[0], /ЖДЁТ И НЕ ДОЖДЁТСЯ: «Есть новая версия\. Загружаю…»/);
  await page.evaluate(() => { document.querySelector('p')?.remove(); });
  await page.waitForTimeout(1200);
  assert.deepEqual(await stuck(0), []);
  await page.close();
});

test('погашенная кнопка (палец проходит насквозь) нажимаемой не считается', async () => {
  const page = await browser.newPage();
  await page.setContent('<div style="pointer-events:none"><button class="go" style="margin:40px;padding:20px">Взять 6 уровень</button></div>');
  await page.evaluate(probe);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__phone.forward()), null);
  await page.close();
});

test('выбранное обязано лежать в записи героя', () => {
  const ids = new Set(['bard', 'ranger', 'bless']), bard = { id: 'bard', text: 'Бард', on: false, off: true }, ranger = { id: 'ranger', text: 'Следопыт', on: true, off: false };
  const now = { lv: [{ cls: 'ranger' }, { cls: 'ranger' }] };
  assert.match(unwritten([{ sheet: 'Чей уровень?', on: [ranger], last: bard }], null, now, ids)[0], /последним нажали «Бард».*у героя нет/);
  assert.deepEqual(unwritten([{ sheet: 'Чей уровень?', on: [ranger], last: null }], null, now, ids), []);
  assert.match(unwritten([{ sheet: 'Заклинания', on: [{ id: 'bless', text: 'Благословение', on: true, off: false }], last: null }], null, now, ids)[0], /было выбрано «Благословение»/);
});

test('описки, которые делают люди', () => {
  assert.ok(slips('Грунг').includes('гронг'));
  assert.ok(slips('Эльф').includes('ельф'));
});
