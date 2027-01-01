// Броски версии 2.0 спрашивают, а не решают за игрока (Алексей 2026-12-23: «сразу внизу есть результат броска и сразу
// отмечено мимо… у меня не спрашивали, попал я или не попал… я не могу перейти к урону»; «там, где я сам бросаю, уже
// отображается результат, хотя я ещё даже не бросил»; «кнопка «Мастер попросил кинуть 20-ку» не работает»).
//  — «Бросаю сам»: пока кубик в руке, итога нет нигде: ни под кубиком, ни в панели, ни на листе под окном;
//  — «Палящий луч» всеми лучами вместе: ответ по каждому лучу, урон одним броском — одно окно;
//  — «Снаряд хаоса»: вид урона виден только после броска, дубль даёт ещё одну атаку;
//  — вещи с броском атаки (флакон, масло без кубиков, свиток): сначала «Попал или мимо», потом урон;
//  — короткий отдых: кости хитов бросаются там же, где отдых.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, openTab } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { SORC5 } from '../../samples/sorc5.js';
import { knows } from '../helpers/live-part.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, leave: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/** @param {import('playwright').Page} page @returns {Promise<number>} */
const lands = (page) => page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
/** Кубики ядра по заказу (номер грани с нуля), потом 11, 12, 13… @param {import('playwright').Page} page @param {number[]} v */
const feed = (page, v) => page.evaluate((v) => { /** @type {any} */ (window).FEED = v; }, v);
/** @param {import('playwright').Page} page */
const foot = (page) => page.locator('.r2-foot .go').filter({ visible: true }).allInnerTexts();
/** @param {import('playwright').Page} page @param {string|RegExp} t */
const press = (page, t) => page.locator('.r2-foot .r2-btn', { hasText: t }).first().click();
/** @param {import('playwright').Page} page */
const result = (page) => page.locator('.r2-res').innerText();

/** @param {'auto'|'self'} roll @param {{tab?: string, hero?: any}} [o] */
async function open(roll, o = {}) {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = /** @type {any} */ (window).FEED?.shift?.() ?? 10 + (k++ % 7);
      return a;
    };
  });
  if (o.hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, o.hero);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight&roll=${roll}`);
  await waitReady(page);
  if (o.tab) await openTab(page, o.tab);
  return { ctx, page, errors };
}

/** Чародей стенда с одной вещью. @param {any} it */
const holding = (it) => { const h = structuredClone(FIXTURE.hero); h.bag.items = [{ uid: 'x1', ...it }]; return h; };

/** Всё, что сейчас можно прочесть на экране. @param {import('playwright').Page} page @returns {Promise<string[]>} */
const readable = (page) => page.evaluate(() => {
  const seen = (/** @type {Element|null} */ e) => {
    let o = 1;
    for (let x = e; x && x !== document.body; x = x.parentElement) {
      const c = getComputedStyle(x);
      if (c.display === 'none' || c.visibility === 'hidden') return false;
      o *= Number(c.opacity);
    }
    return o > 0.06;
  };
  /** @type {string[]} */
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const e = n.parentElement;
    const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t || !e || e.closest('script, style, .r2-track')) continue;
    const r = e.getBoundingClientRect();
    if (r.width > 2 && r.height > 2 && r.right > 0 && r.left < innerWidth && seen(e)) out.push(t);
  }
  return out;
});

/**
 * Сделать бросок и дождаться, пока кубики лягут. «Бросаю сам»: пока кубик в руке, на экране не появилось ни итога, ни
 * слов о нём — ни в окне, ни на листе под ним.
 * @param {import('playwright').Page} page @param {'auto'|'self'} roll @param {string} what @param {() => Promise<any>} act
 */
async function rolls(page, roll, what, act) {
  const n = await lands(page);
  await act();
  if (roll === 'self') {
    await page.waitForFunction(() => {
      const t = /** @type {any} */ (window).APP_TRAY;
      return t?.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in');
    });
    assert.deepEqual(await foot(page), [], `${what}: до броска внизу нажимать нечего`);
    assert.equal(await page.locator('.r2-panel:not(.r3-ghost) .r2-x').isVisible(), true, `${what}: × снимает бросок`);
    assert.equal(await page.locator('.r2-dock button').filter({ visible: true }).count(), 0, `${what}: до броска в панели нечего отвечать`);
    assert.equal(await page.locator('.r2-res.is-shown').count(), 0, `${what}: до броска итога под кубиком нет`);
    const spoil = (await readable(page)).filter((t) => /^мимо|попал|промах|крит|назовите|→|выпало|^урон \d|^луч \d|всего/i.test(t));
    assert.deepEqual(spoil, [], `${what}: до броска итог нигде не написан`);
    const st = /** @type {{x: number, y: number, width: number, height: number}} */ (await page.locator('.r2-stage').boundingBox());
    await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.8);
  }
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown');
  }, n, { timeout: 30000 });
}

for (const roll of /** @type {('auto'|'self')[]} */ (['auto', 'self'])) {
  const mode = roll === 'auto' ? '«Сразу результат»' : '«Бросаю сам»';

  test(`${mode}: «Палящий луч» — все вместе: ответ по каждому лучу, урон одним броском, в одном окне`, async () => {
    const { ctx, page, errors } = await open(roll);
    await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
    await rolls(page, roll, 'лучи', () => page.locator('.drawer .r3-all').click());
    assert.equal(await page.locator('.r2-track').innerText().then((t) => /попал|мимо/i.test(t)), false, 'заранее не отмечено ничего');
    // карточка всегда про один луч; «все сразу» отдельной строкой, рядом с ответом про этот луч
    assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
    assert.deepEqual(await page.locator('.r2-dock .go').filter({ visible: true }).allInnerTexts(), ['Попали все', 'Все мимо']);
    for (const t of ['Попал', 'Мимо', 'Попал']) { await press(page, new RegExp(`^${t}$`)); await page.waitForTimeout(400); }
    await rolls(page, roll, 'урон', () => press(page, 'Бросить урон'));
    assert.match(await result(page), /Назовите урон мастеру/);
    assert.match(await page.locator('.r2-dock .ray-sum').innerText(), /Луч 2\s*мимо/);
    assert.match(await page.locator('.r2-field').innerText(), /Луч 1[\s\S]*Луч 3/);
    // волна дикой магии в чужой бросок не заходит (Алексей 2026-12-25): её плитка в «Запасах»
    assert.equal(await page.locator('.r2-layer .sg-own, .r2-layer .sg-go').count(), 0);
    await press(page, 'Готово');
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${mode}: свиток со «Снарядом хаоса» — вид урона после броска, дубль даёт ещё одну атаку`, async () => {
    const { ctx, page, errors } = await open(roll, { tab: 'bag', hero: holding({ id: 'spell-scroll-1st-level', sp: 'chaos-bolt' }) });
    await page.locator('.b2-it').first().click();
    await rolls(page, roll, 'атака', () => page.locator('.drawer .use-btn').first().click());
    assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
    await feed(page, [4, 4, 2]);
    await rolls(page, roll, 'урон', () => press(page, 'Попал'));
    assert.match(await page.locator('.r2-dock').innerText(), /Вид урона решили к8/);
    await rolls(page, roll, 'атака по новой цели', () => page.locator('.r2-foot button', { hasText: 'новой цели' }).click());
    await press(page, 'Мимо');
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('флакон кислоты: сначала атака и вопрос, урона до «Попал» нет; крит бросает кости дважды', async () => {
  const { ctx, page, errors } = await open('self', { tab: 'bag', hero: holding({ id: 'acid-vial', n: 2 }) });
  await page.locator('.b2-it').first().click();
  assert.equal(await page.locator('.drawer .r3-pre', { hasText: 'Мастер сказал' }).count(), 1, 'к броску можно взять преимущество');
  await feed(page, [19]);
  await rolls(page, 'self', 'бросок флакона', () => page.locator('.drawer .use-btn').first().click());
  assert.match(await page.locator('.r2-track').innerText(), /Попадание[\s\S]*Урон/);
  assert.deepEqual(await foot(page), ['Бросить урон крита']);
  await rolls(page, 'self', 'урон флакона', () => press(page, 'Бросить урон крита'));
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.length), 4, '2к6 крита = четыре кубика');
  await press(page, 'Готово');
  // применили — закрылась и шторка вещи (Алексей 2026-12-23)
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('горящий факел: у урона нет кубиков — число встаёт само', async () => {
  const { ctx, page, errors } = await open('auto', { tab: 'bag', hero: holding({ id: 'torch', eq: 'main' }) });
  await page.locator('.b2-it').first().click();
  await rolls(page, 'auto', 'удар факелом', () => page.locator('.drawer .use-btn').first().click());
  await press(page, 'Попал');
  await page.waitForFunction(() => /^1\s*Назовите урон/.test(/** @type {HTMLElement} */ (document.querySelector('.r2-res')).innerText));
  await press(page, 'Готово');
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// По книге (PHB 152) само масло не ранит: облитая цель получает 5 огнём, только когда её подожгут
test('масло: «Попал» обливает цель без урона, «Мимо» заканчивает', async () => {
  const { ctx, page, errors } = await open('auto', { tab: 'bag', hero: holding({ id: 'oil-flask', n: 3 }) });
  await page.locator('.b2-it').first().click();
  await rolls(page, 'auto', 'бросок фляги', () => page.locator('.drawer .use-btn').first().click());
  await press(page, 'Попал');
  await press(page, 'Готово');
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
  // применили — закрылась и шторка вещи (Алексей 2026-12-23): вторую флягу берут заново
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await page.locator('.b2-it').first().click();
  await rolls(page, 'auto', 'вторая фляга', () => page.locator('.drawer .use-btn').first().click());
  await press(page, 'Мимо');
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
  const dmg = await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log.filter((/** @type {any} */ e) => e.kind === 'dmg').length);
  assert.equal(dmg, 0, 'масло само не ранит');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('короткий отдых: кости хитов бросаются в том же окне; отменил бросок — отдыха не было', async () => {
  const hero = structuredClone(FIXTURE.hero);
  hero.state.hp.cur = 5;
  const { ctx, page, errors } = await open('self', { tab: 'char', hero });
  const hp = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.hp.cur);
  const rest = async () => {
    await page.click('.rest-moon');
    await page.click('.rs-tile[data-rest="short"]');
    await page.locator('.rest-hd .k-step').last().click();
    await page.locator('.rest-hd .k-step').last().click();
  };
  await rest();
  const go = page.locator('.drawer .rest-kind[data-rest="short"] .go');
  assert.equal(await go.innerText(), 'Отдохнуть час');
  assert.equal(await page.locator('.rest-hd-n').innerText(), '2', 'сколько костей бросить, видно между «−» и «+»');
  const box = /** @type {{width: number, height: number}} */ (await page.locator('.rest-hd .k-step').last().boundingBox());
  assert.ok(box.width >= 44 && box.height >= 44, 'кнопка «+» не меньше 44 точек');
  await go.click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding);
  await page.locator('.r2-panel:not(.r3-ghost) .r2-x').click();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
  assert.equal(await hp(), 5, 'бросок отменён — хиты прежние');
  if (!(await go.count())) await rest();
  await rolls(page, 'self', 'кости хитов', () => go.click());
  assert.match(await result(page), /Всего[\s\S]*Столько хитов вернулось/);
  assert.ok((await hp()) > 5);
  await press(page, 'Готово');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Живая сцена заклинания, которое держат вниманием, закрывала окно броска, как только лёг к20: ответить было негде, и урона не бросали (найдено 2026-12-27)
for (const spell of ['witch-bolt', 'vampiric-touch']) test(`${spell}: концентрация и своя сцена — окно ждёт ответа «Попал» и урона, сцена играет после него`, async () => {
  const { ctx, page, errors } = await open('auto', { hero: knows(() => SORC5, 0, 'sorcerer-spells', [spell, 'shield'])() });
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.open());
  const tile = page.locator(`.mg-layer .ft-card[data-spell="${spell}"]:visible`).first();
  await tile.evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  await tile.click();
  await rolls(page, 'auto', 'попадание', () => page.locator('.drawer .go:visible', { hasText: 'Бросить' }).last().click());
  await page.waitForTimeout(900);
  assert.deepEqual(await foot(page), ['Попал', 'Мимо'], 'кубик лёг, а спросить забыли');
  assert.equal(await page.locator('.live-fx').count(), 0, 'сцена началась раньше ответа');
  await rolls(page, 'auto', 'урон', () => press(page, 'Попал'));
  await press(page, 'Готово');
  // шторка после дела стоит (Алексей 2026-12-29): сцена играет в ней, на нажатой плитке, а не ждёт на листе, пока её закроют
  await page.locator('.live-fx.is-panel').first().waitFor({ state: 'attached' });
  assert.ok(await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.magic.isOpen), 'шторка закрылась сама');
  assert.deepEqual(errors, []);
  await ctx.close();
});
