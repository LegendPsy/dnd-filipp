// ДО «БРОСИТЬ» КУБИКА НА ЭКРАНЕ НЕТ (Алексей 2026-12-24: «когда открываешь окно бросков, у тебя тут же появляется кубик,
// и это сбивает с толку: ты его ещё не бросил, а он у тебя уже есть… лучше всего везде это убрать») и ЛУЧИ ПО ОДНОМУ:
//  — окно открылось: слова, что бросят, чем усилить, «Бросить»; кубиков нет, итога нет нигде; оба способа броска;
//  — преимущество от мастера меняет слова, а не бросает; «Отменить бросок» возвращает лист;
//  — урон после «Попал» летит сам, когда добавить к нему нечего;
//  — лучи: «Бросить луч 1» → «Попал» → урон → «Дальше: луч 2» → «Оба оставшихся вместе»; слово мастера остаётся
//    следующему лучу и об этом сказано; оно и Поток хаоса гасят друг друга; закрыли на полпути — неброшенный луч не считается.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];

/** @param {{roll?: 'auto'|'self', hero?: string, tab?: string, own?: any, phone?: any}} [o] */
async function open(o = {}) {
  const ctx = await browser.newContext({ ...(o.phone || SE).options, hasTouch: true });
  await ctx.addInitScript((own) => {
    if (own) /** @type {any} */ (globalThis).APP_STAND_HERO = own;
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  }, o.own || null);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?${o.hero ? `hero=${o.hero}&` : ''}tab=${o.tab || 'fight'}&roll=${o.roll || 'auto'}`);
  await waitReady(page);
  return { ctx, page, errors };
}

const go = '.r2-foot .r2-throw';
/** @param {import('playwright').Page} page */
const foot = (page) => page.locator('.r2-foot .r2-btn').allInnerTexts();
/** @param {import('playwright').Page} page @param {string|RegExp} t */
const press = (page, t) => page.locator('.r2-foot .r2-btn', { hasText: t }).first().click();
/** @param {import('playwright').Page} page */
const said = (page) => page.locator('.r2-idle').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
/** Кубиков на столе и в руке нет, итога нет. @param {import('playwright').Page} page */
async function empty(page) {
  await page.locator(go).waitFor();
  // прежние кубики рука уносит за край
  await page.waitForFunction(() => !(/** @type {any} */ (window).APP_TRAY.dice.some((/** @type {any} */ d) => d.state !== 'out')), null, { timeout: 5000 });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).APP_TRAY.dice.filter((/** @type {any} */ d) => d.state !== 'out').length), 0, 'кубика на экране нет');
  assert.equal(await page.locator('.r2-res.is-shown').count(), 0, 'итога нет');
}
/** Сделать и дождаться, пока кубики лягут. @param {import('playwright').Page} page @param {() => Promise<any>} act */
async function rolls(page, act) {
  const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
  await act();
  await page.waitForFunction((was) => { const w = /** @type {any} */ (window); return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown'); }, n, { timeout: 30000 });
}
/** @param {import('playwright').Page} page */
const cast = async (page) => {
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.locator('.drawer .ft-flow .use-btn').click();
  await page.locator('.slot-tile[data-lvl="2"]').click();
  await page.locator(go).waitFor();
};
/** @param {import('playwright').Page} page */
const log = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log || []);

for (const roll of /** @type {('auto'|'self')[]} */ (['auto', 'self'])) {
  test(`удар оружием (${roll}): кубика нет до «Бросить»; слово мастера не бросает; отмена возвращает лист`, async () => {
    const { ctx, page, errors } = await open({ hero: 'berserk', roll });
    await page.locator('.ft-fields .ft-card[data-atk]').first().click();
    await page.locator('.drawer .ft-flow > .use-btn').click();
    await empty(page);
    assert.match(await said(page), /^1к20 \+ \d+$/);
    assert.deepEqual(await foot(page), ['Отменить бросок', 'Бросить']);
    await page.locator('.r2-zone .mode-sw-b', { hasText: 'Преимущество' }).click();
    await empty(page);
    assert.match(await said(page), /^2к20 \+ \d+ берём больший$/);
    await press(page, 'Отменить бросок');
    assert.equal(await page.locator('.r2-idle').count(), 0);
    assert.equal((await log(page)).filter((/** @type {any} */ e) => e.kind === 'attack').length, 0, 'броска не было');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('урон после «Попал»: добавить нечего — летит сам, иначе ждёт «Бросить»', async () => {
  const { ctx, page, errors } = await open({ hero: 'berserk' });
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await page.locator('.drawer .ft-flow > .use-btn').click();
  await rolls(page, () => page.locator(go).click());
  await page.locator('.r2-foot .r2-btn', { hasText: 'Попал' }).click();
  // у героя либо есть что добавить (тогда пункты на экране и кнопка), либо урон уже летит
  await page.waitForFunction(() => document.querySelector('.r2-foot .r2-throw') || (document.querySelector('.r2-res.is-shown') && !(/** @type {any} */ (window).APP_TRAY.busy)));
  if (await page.locator(go).count()) {
    assert.ok(await page.locator('.r2-zone .tb-item').count(), 'ждём, только когда есть что выбрать');
    await rolls(page, () => page.locator(go).click());
  }
  assert.ok((await log(page)).some((/** @type {any} */ e) => e.kind === 'dmg'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лучи по одному: луч, попал, сразу урон, дальше; оставшиеся вместе; итог по лучам', async () => {
  const { ctx, page, errors } = await open();
  await cast(page);
  await empty(page);
  assert.match(await said(page), /^Луч 1 1к20 \+ \d+$/);
  assert.deepEqual(await foot(page), ['Бросить луч 1', 'Бросить все 3 вместе']);
  assert.equal(await page.locator('.r2-dock').isVisible(), false, 'спрашивать ещё не о чем');
  // помеха от мастера и Поток хаоса гасят друг друга
  await page.locator('.r2-zone .mode-sw-b', { hasText: 'Помеха' }).click();
  await page.locator('.r2-zone .tb-item', { hasText: 'Поток хаоса' }).click();
  await page.locator('.r2-zone .tb-apply').click();
  assert.match(await page.locator('.r2-zone').innerText(), /гасят друг друга/);
  assert.match(await said(page), /1к20/);
  await page.locator('.r2-zone .tb-item.is-on').click();
  await page.locator('.r2-zone .tb-apply').click();
  await page.locator('.r2-zone .mode-sw-b', { hasText: 'Преимущество' }).click();
  assert.equal(await page.locator('.r2-zone .tb-item', { hasText: 'Поток хаоса' }).count(), 0, 'второе преимущество не предлагается');
  await rolls(page, () => page.locator(go).click());
  assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
  await rolls(page, () => press(page, 'Попал'));
  assert.deepEqual(await foot(page), ['Дальше: луч 2']);
  assert.match(await page.locator('.r2-track .st-node').first().innerText(), /1\s*\d+/, 'урон луча на дорожке');
  // слово мастера осталось, и об этом сказано
  await press(page, 'Дальше: луч 2');
  await empty(page);
  assert.match(await said(page), /^Луч 2 2к20/);
  assert.match(await page.locator('.r2-zone').innerText(), /Осталось от прошлого луча/);
  await page.locator('.r2-zone .mode-sw-b', { hasText: 'Преимущество' }).click();
  assert.match(await said(page), /^Луч 2 1к20/);
  assert.doesNotMatch(await page.locator('.r2-zone').innerText(), /Осталось от прошлого луча/);
  assert.deepEqual(await foot(page), ['Бросить луч 2', 'Оба оставшихся вместе']);
  await rolls(page, () => press(page, 'Оба оставшихся вместе'));
  assert.equal(await page.locator('.r2-row').count(), 2);
  assert.match(await page.locator('.r2-field').innerText(), /Луч 2[\s\S]*Луч 3/);
  await page.locator('.r2-dock .ft-ray[data-ray="2"] [data-hit="0"]').click();
  await page.locator('.r2-dock .ft-ray[data-ray="3"] [data-hit="1"]').click();
  await rolls(page, () => press(page, 'Бросить урон луча 3'));
  const sum = (await page.locator('.ray-sum').innerText()).replace(/\s+/g, ' ');
  const m = /^Луч 1 (\d+) Луч 2 мимо Луч 3 (\d+)$/.exec(sum);
  assert.ok(m, sum);
  assert.match(await page.locator('.r2-dock').innerText(), new RegExp(`Всего за заклинание ${Number(m[1]) + Number(m[2])}`));
  assert.deepEqual(await foot(page), ['Отменить всё', 'Готово']);
  assert.equal((await log(page)).filter((/** @type {any} */ e) => e.kind === 'attack').length, 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лучи: закрыли на полпути — луч, который не бросили, не считается; «Отменить всё» возвращает ячейку', async () => {
  for (const how of ['drop', 'undo']) {
    const { ctx, page, errors } = await open({ roll: how === 'drop' ? 'auto' : 'self' });
    await cast(page);
    if (how === 'drop') {
      await rolls(page, () => page.locator(go).click());
      await press(page, 'Мимо');
      await empty(page);
    }
    await page.locator('.r2-x').click();
    await page.locator(`.r2-quit-${how}`).click();
    await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);
    assert.equal((await log(page)).filter((/** @type {any} */ e) => e.kind === 'attack').length, how === 'drop' ? 1 : 0);
    assert.equal(await page.locator('.ft-slotbar .tk-slot >> nth=1 >> .pip.is-spent').count(), how === 'drop' ? 1 : 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('все лучи мимо; «бросаю сам»: отменил луч в руке — он снова ждёт', async () => {
  const { ctx, page, errors } = await open({ roll: 'self' });
  await cast(page);
  await page.locator(go).click();
  await page.waitForFunction(() => { const t = /** @type {any} */ (window).APP_TRAY; return t.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in'); });
  await press(page, 'Отменить бросок');
  await empty(page);
  assert.match(await said(page), /^Луч 1/);
  for (const k of [1, 2, 3]) {
    await page.locator(go).click();
    await page.waitForFunction(() => { const t = /** @type {any} */ (window).APP_TRAY; return t.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in'); });
    await rolls(page, async () => {
      const st = /** @type {any} */ (await page.locator('.r2-stage').boundingBox());
      await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.8);
    });
    await press(page, 'Мимо');
    if (k < 3) await empty(page);
  }
  assert.match(await page.locator('.r2-dock').innerText(), /Все лучи мимо/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пустое окно помещается на всех телефонах', async () => {
  await Promise.all(PHONES.map(async (phone) => {
    const hero = structuredClone(SORC5);
    const { ctx, page, errors } = await open({ phone, own: hero });
    await cast(page);
    const m = await page.evaluate(() => {
      const r = (/** @type {string} */ s) => { const b = /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, h: b.height }; };
      return { idle: r('.r2-idle'), head: r('.r2-head'), panel: r('.r2-panel'), foot: r('.r2-foot'), h: innerHeight, w: innerWidth,
        btn: [...document.querySelectorAll('.r2-foot .r2-btn')].map((b) => ({ n: b.textContent, h: b.getBoundingClientRect().height, cut: b.scrollWidth > b.clientWidth + 1, r: b.getBoundingClientRect().right })) };
    });
    assert.ok(m.idle.t >= m.head.b - 1 && m.idle.b <= m.panel.t + 1, `${phone.file}: слова между шапкой и панелью`);
    assert.ok(m.foot.b <= m.h + 1, phone.file);
    for (const b of m.btn) assert.ok(b.h >= 44 && !b.cut && b.r <= m.w, `${phone.file}: «${b.n}»`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }));
});
