// Окошки-вопросы с длинным выбором (engine/ui/asks.js; Алексей 2026-12-23: «неудобное громоздкое окно»):
//  — «Нужен компонент»: вся сумка не вываливается; подходящего нет — купить, положить или мастер разрешил;
//    чужая вещь — только через свёрнутую строку и кнопку с её именем (что тратится, проверяет tests/core/apply.test.js);
//  — «Сколько потратить?» из сотни: число набирают шагами;
//  — просто число («Сколько костей хитов у существа?», НС-1): слов о трате и о хитах героя нет;
//  — больше двенадцати слов (Знание веков: навыки): список с поиском, а не стена кнопок.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { openRight, bookLine } from '../helpers/magic.js';
import { PHONES } from '../helpers/phones.js';
import { standInBundle, walk } from '../rules/helpers.js';
import { hero } from '../rules/final-kit.js';
import { WIZ20 } from '../../samples/wiz20.js';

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

/** @param {string} url @param {any} [hero] */
async function open(url, hero) {
  const ctx = await browser.newContext({ ...PHONES[0].options, hasTouch: true });
  ctx.setDefaultTimeout(8000);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?' + url);
  await waitReady(page);
  return { page, errors, done: () => ctx.close() };
}

/** «Поиск фамильяра» из книги до вопроса о компоненте. @param {import('playwright').Page} page */
async function toComp(page) {
  await (await bookLine(page, 'find-familiar', 1)).click();
  await page.locator('.drawer .use-btn:visible, .drawer .go:visible').first().click();
  for (let i = 0; i < 8 && !await page.locator('.cq').count(); i++) {
    await page.waitForTimeout(400);
    const ask = page.locator('.app-notice.is-on:not(.is-off)');
    if (await ask.count()) await ask.locator('.go:not(.ask-no)').first().click();
    else if (await page.locator('.drawer [data-creature]').count()) { await page.locator('.drawer [data-creature]').first().click(); await page.locator('.drawer .pk-go').click(); }
  }
  await page.locator('.cq').waitFor();
  await page.waitForTimeout(400);
}

test('«Нужен компонент»: сумка свёрнута, чужая вещь названа по имени, с купленным заклинание идёт дальше', async () => {
  const { page, errors, done } = await open('tab=fight&hero=hoard');
  await toComp(page);
  assert.match(await page.locator('.app-notice-q').innerText(), /Нужен компонент: уголь, благовония и травы не дешевле 10/);
  assert.equal(await page.locator('.cq .ft-card:not(.cq-way):visible').count(), 0, 'сумка на виду');
  const box = await page.locator('.app-notice-card').boundingBox();
  assert.ok(box && box.height < 480, `окошко высотой ${box?.height}`);
  assert.ok(!await page.locator('.cq-main').isVisible(), 'тратить пока нечего');
  await page.click('.cq .pk-fold');
  await page.locator('.cq .ft-card:not(.cq-way):visible').first().click();
  assert.match(await page.locator('.cq-main').innerText(), /^Потратить «.+»/);
  await page.locator('.cq-way[data-way="buy"]').click();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.cq').count(), 0, 'вопрос закрылся, заклинание пошло дальше');
  assert.deepEqual(errors, []);
  await done();
});

test('«Сколько потратить?» из ста: шаги вместо ста кнопок', async () => {
  const bundle = standInBundle();
  /** @type {any} */
  let h = null;
  walk(bundle.subclasses.find((/** @type {any} */ s) => s.cls === 'paladin').id, bundle, (l, x) => { if (l === 20) h = structuredClone(x); }, 'paladin');
  const { page, errors, done } = await open('tab=fight', h);
  await openRight(page);
  // запас «Наложения рук» набирают в его окне (tabs/hands.js) теми же шагами
  await page.locator('.mg2 .ft-card', { hasText: 'Наложение рук' }).first().click();
  const n = () => page.locator('.hands .step-v').innerText();
  await page.locator('.hands [data-mode="false"]').click();
  await page.locator('.hands .step-v').waitFor();
  assert.ok(await page.locator('.hands .k-step').count() <= 4);
  const was = Number.parseInt(await n(), 10);
  await page.locator('.hands .k-step', { hasText: '+10' }).click();
  await page.locator('.hands .k-step', { hasText: /^\+1$/ }).click();
  assert.equal(Number.parseInt(await n(), 10), was + 11);
  await page.locator('.hands .go-soft', { hasText: 'Отдать весь запас' }).click();
  assert.match(await page.locator('.drawer .use-btn:visible').innerText(), /Вылечить на 100/);
  assert.deepEqual(errors, []);
  await done();
});

test('просто число: «Лекарь» спрашивает, сколько костей хитов у раненого, и не говорит о трате и о хитах героя', async () => {
  const h = hero('fighter', 4, null, { items: [['healers-kit']] });
  h.build.gain = [{ kind: 'feat', id: 'healer', picks: {} }];
  h.state.hp.cur = 5;
  const { page, errors, done } = await open('tab=fight', h);
  await openRight(page);
  await page.locator('.mg2 .ft-card', { hasText: 'Лекарь: подлечить' }).first().click();
  await page.locator('.drawer.is-in .use-btn').first().click();
  for (let i = 0; i < 6 && !await page.locator('.nq-n').count(); i++) {
    await page.waitForTimeout(400);
    if (!await page.locator('.nq-n').count()) await page.locator('.app-notice.is-on :is(.ft-card, .go:not(.ask-no))').first().click();
  }
  const card = page.locator('.app-notice-card');
  assert.match(await card.innerText(), /Сколько всего костей хитов/);
  assert.doesNotMatch(await card.innerText(), /не хватает|Всё:|Потратить/);
  assert.equal(await page.locator('.nq-n').innerText(), '1', 'счёт с наименьшего, а не с недостающих хитов героя');
  assert.equal(await page.locator('.cq-main').innerText(), 'Дальше');
  assert.deepEqual(errors, []);
  await done();
});

test('«Каким навыком овладеть?» (Знание веков): длинный выбор — список с поиском, выбранное действует', async () => {
  const { page, errors, done } = await open('tab=fight', hero('cleric', 2, 'knowledge-domain'));
  await openRight(page);
  await page.locator('.mg2 [data-act="channel-divinity"]').click();
  await page.locator('.drawer [data-act="knowledge-of-the-ages"]').click();
  await page.locator('.drawer .use-btn:visible').first().click();
  const find = page.locator('input[placeholder="Найти по названию"]:visible');
  await find.fill('скрытн');
  const tile = page.locator('.pk .gr-opt:visible, .pk .tile:visible', { hasText: 'Скрытность' });
  assert.equal(await page.locator('.pk-sec button:visible').count(), 1, 'после поиска остался один');
  await tile.first().click();
  await find.waitFor({ state: 'detached' });
  const act = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.state.act);
  assert.equal(act[0].opts.way, 'stealth');
  assert.deepEqual(errors, []);
  await done();
});

test('вид урона выбирают плитками со знаком и цветом вида: вопрос «Цветного шарика» и все виды в «Хитах»', async () => {
  const state = { ...WIZ20.state, prep: { ...WIZ20.state.prep, wizard: ['chromatic-orb', ...WIZ20.state.prep.wizard.slice(0, -1)] } };
  const { page, errors, done } = await open('tab=fight', { ...WIZ20, state });
  // к20 без 1 и 20: при «сама мимо» кнопки «Попал» нет
  await page.evaluate(() => {
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ x) => { if (!(x instanceof Uint32Array) || x.length !== 1) return real(x); x[0] = 10; return x; };
  });
  await openRight(page);
  await page.locator('.mg2 .ft-card', { hasText: 'Цветной шарик' }).first().click();
  await page.locator('.drawer .use-btn:visible, .drawer .go:visible').first().click();
  await page.locator('.app-notice.is-on button', { hasText: /^I круг/ }).first().click();
  await page.getByRole('button', { name: /Мастер разрешил/ }).click();
  await page.getByRole('button', { name: 'Попал', exact: true }).click();
  await page.locator('.app-notice.is-on .ft-card.is-dmg').first().waitFor();
  assert.deepEqual(await page.locator('.app-notice.is-on .ft-card.is-dmg').evaluateAll((l) => l.map((b) => /** @type {HTMLElement} */ (b).dataset.id)), ['acid', 'cold', 'fire', 'elec', 'poi', 'snd']);
  await page.locator('.app-notice.is-on .ft-card[data-id="cold"]').click();
  await page.locator('.drawer', { hasText: 'Назовите урон мастеру' }).waitFor();
  assert.deepEqual(errors, []);
  await done();

  const hp = await open('tab=fight', WIZ20);
  await hp.page.locator('.vit-hp').click();
  assert.equal(await hp.page.locator('.drawer .is-dmg-picks .ft-card.is-dmg').count(), 13);
  const fire = hp.page.locator('.drawer .ft-card[data-dmg="fire"]');
  await fire.click();
  assert.equal(await fire.getAttribute('aria-pressed'), 'true');
  await fire.click();
  assert.equal(await fire.getAttribute('aria-pressed'), 'false', 'повторное нажатие снимает выбор');
  assert.deepEqual(hp.errors, []);
  await hp.done();
});
