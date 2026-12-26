// ДО «БРОСИТЬ» КУБИКА НА ЭКРАНЕ НЕТ (Алексей 2026-12-24: «когда открываешь окно бросков, у тебя тут же появляется кубик,
// и это сбивает с толку: ты его ещё не бросил, а он у тебя уже есть… лучше всего везде это убрать») и ЛУЧИ ПО ОДНОМУ.
// Бросок начинается на самой карточке (Алексей 2026-12-25: «Заменяем старую на новую»):
//  — внизу карточки то, что решают до броска, и кнопка со словами, что полетит; кубиков нет, итога нет нигде;
//  — слово мастера меняет слова кнопки, а не бросает; закрыли карточку — ничего не было;
//  — урон после «Попал» летит сам, когда добавить к нему нечего;
//  — лучи: «Бросить луч 1» → «Попал» → урон, на той же карточке следующий луч → «Оба вместе»; слово мастера остаётся
//    следующему лучу; оно и Поток хаоса гасят друг друга; закрыли на полпути — неброшенный луч не считается;
//  — кнопка броска видна целиком на любом телефоне, сколько бы ни было написано над ней.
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

/** Кнопка броска: на карточке или в окне (бросок с листа). */
const go = '.drawer .r3-go, .r2-foot .r3-go';
/** @param {import('playwright').Page} page */
const foot = (page) => page.locator('.r2-foot .r2-btn').evaluateAll((l) => l.map((b) => [...(b.querySelector('.use-btn-t') || b).childNodes].map((n) => (n.textContent || '').trim()).join(' · ').replace(/\u00a0/g, ' ')));
/** @param {import('playwright').Page} page @param {string|RegExp} t */
const press = (page, t) => page.locator('.r2-foot .r2-btn', { hasText: t }).first().click();
/** Что полетит, словами самой кнопки. @param {import('playwright').Page} page */
const said = (page) => page.locator(go).filter({ visible: true }).last().innerText().then((t) => t.replace(/\s+/g, ' ').trim());
/** Кубиков на столе и в руке нет, итога нет. @param {import('playwright').Page} page */
async function empty(page) {
  await page.locator(go).filter({ visible: true }).last().waitFor();
  assert.equal(await page.evaluate(() => (/** @type {any} */ (window).APP_TRAY?.dice || []).filter((/** @type {any} */ d) => d.state !== 'out').length), 0, 'кубика на экране нет');
  assert.equal(await page.locator('.r2-res.is-shown').count(), 0, 'итога нет');
}
/** Сделать и дождаться, пока кубики лягут, а рука поднимет карточку. @param {import('playwright').Page} page @param {() => Promise<any>} act */
async function rolls(page, act) {
  const n = await page.evaluate(() => /** @type {any} */ (window).APP_ROLL2_LANDS || 0);
  await act();
  await page.waitForFunction((was) => {
    const w = /** @type {any} */ (window);
    return (w.APP_ROLL2_LANDS || 0) > was && !w.APP_TRAY?.busy && !!document.querySelector('.r2-res.is-shown') && !document.querySelector('.r2-panel')?.getAnimations().length;
  }, n, { timeout: 30000 });
}
/** @param {import('playwright').Page} page */
const throwIt = (page) => page.locator(go).filter({ visible: true }).last().click();
/** @param {import('playwright').Page} page */
const cast = async (page) => {
  await page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await page.locator('.drawer .r3-go').waitFor();
};
/** @param {import('playwright').Page} page */
const log = (page) => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.log || []);
/** @param {import('playwright').Page} page */
const spent = (page) => page.locator('.ft-slotbar .tk-slot >> nth=1 >> .pip.is-spent').count();
/** @param {import('playwright').Page} page */
const gone = (page) => page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden);

for (const roll of /** @type {('auto'|'self')[]} */ (['auto', 'self'])) {
  test(`удар оружием (${roll}): кубика нет до «Бросить»; слово мастера не бросает; закрыли карточку — броска не было`, async () => {
    const { ctx, page, errors } = await open({ hero: 'berserk', roll });
    await page.locator('.ft-fields .ft-card[data-atk]').first().click();
    await empty(page);
    assert.match(await said(page), /^Бросить 1к20 \+ \d+$/);
    assert.equal(await page.locator('.drawer .go:not(.go-soft)').filter({ visible: true }).count(), 1, 'главная кнопка одна');
    await page.locator('.drawer .mode-sw-b', { hasText: 'Преимущество' }).click();
    await empty(page);
    assert.match(await said(page), /^Бросить 2к20 \+ \d+ в счёт больший$/);
    await page.locator('.drawer .drawer-close').click();
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
    assert.equal(await page.evaluate(() => /** @type {HTMLElement} */ (document.querySelector('.r2-layer')).hidden), true, 'окно броска и не открывалось');
    assert.equal((await log(page)).filter((/** @type {any} */ e) => e.kind === 'attack').length, 0, 'броска не было');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('урон после «Попал»: добавить нечего — летит сам, иначе ждёт «Бросить урон»', async () => {
  const { ctx, page, errors } = await open({ hero: 'berserk' });
  await page.locator('.ft-fields .ft-card[data-atk]').first().click();
  await rolls(page, () => throwIt(page));
  await page.locator('.r2-foot .r2-btn', { hasText: 'Попал' }).click();
  // у героя либо есть что добавить (тогда пункты на экране и кнопка), либо урон уже летит
  await page.waitForFunction(() => document.querySelector('.r2-foot .r3-go') || (document.querySelector('.r2-res.is-shown .r2-total') && /** @type {any} */ (window).APP_ROLL2_LANDS > 1 && !(/** @type {any} */ (window).APP_TRAY.busy)));
  if (await page.locator('.r2-foot .r3-go').count()) {
    assert.match(await said(page), /^Бросить урон/);
    assert.ok(await page.locator('.r2-zone .tb-item, .r2-dock .ft-offer').count(), 'ждём, только когда есть что выбрать');
    await rolls(page, () => throwIt(page));
  }
  assert.ok((await log(page)).some((/** @type {any} */ e) => e.kind === 'dmg'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лучи по одному: луч, попал, сразу урон, следующий на той же карточке; оставшиеся вместе; итог по лучам', async () => {
  const { ctx, page, errors } = await open();
  await cast(page);
  await empty(page);
  assert.match(await said(page), /^Бросить луч 1 1к20 \+ \d+$/);
  assert.equal(await page.locator('.drawer .r3-all').innerText(), 'Все вместе');
  // помеха от мастера и Поток хаоса гасят друг друга
  await page.locator('.drawer .mode-sw-b', { hasText: 'Помеха' }).click();
  await page.locator('.drawer .tb-item', { hasText: 'Поток хаоса' }).click();
  await page.locator('.drawer .tb-apply').click();
  assert.match(await page.locator('.drawer .r3-pre').innerText(), /гасят друг друга/);
  assert.match(await said(page), /1к20/);
  await page.locator('.drawer .tb-item.is-on').click();
  await page.locator('.drawer .tb-apply').click();
  await page.locator('.drawer .mode-sw-b', { hasText: 'Преимущество' }).click();
  assert.equal(await page.locator('.drawer .tb-item', { hasText: 'Поток хаоса' }).count(), 0, 'второе преимущество не предлагается');
  assert.match(await said(page), /^Бросить луч 1 2к20/);
  await rolls(page, () => throwIt(page));
  assert.deepEqual(await foot(page), ['Попал', 'Мимо']);
  await rolls(page, () => press(page, 'Попал'));
  assert.match(await page.locator('.r2-track .st-node').first().innerText(), /1\s*\d+/, 'урон луча на дорожке');
  // урон ещё лежит, а карточка уже про следующий луч: лишней остановки «Дальше» нет; слово мастера осталось и видно
  assert.match(await page.locator('.r2-dock').innerText(), /Следующий: луч 2/);
  assert.equal(await page.locator('.r2-dock .mode-sw-b.is-on').innerText(), 'Преимущество');
  const f2 = await foot(page);
  assert.match(f2[0], /^Бросить луч 2 · 2к20/);
  assert.equal(f2[1], 'Оба вместе');
  await page.locator('.r2-dock .mode-sw-b', { hasText: 'Преимущество' }).click();
  await page.waitForFunction(() => /1к20/.test(document.querySelector('.r2-foot .r3-go')?.textContent || ''));
  await rolls(page, () => press(page, 'Оба вместе'));
  assert.equal(await page.locator('.r2-row').count(), 2);
  assert.match(await page.locator('.r2-field').innerText(), /Луч 2[\s\S]*Луч 3/);
  // карточка про один луч: ответили про второй, встал третий
  await press(page, 'Мимо');
  await page.locator('.r2-zone .ray-say', { hasText: 'Луч 3' }).waitFor();
  await page.waitForTimeout(300); // нарочно: сразу после смены луча второе нажатие тем же пальцем ответом не считается
  await press(page, 'Попал');
  await page.locator('.r2-zone .ray-back').waitFor();
  // ответы даны про все лучи: урон одной кнопкой, а ошибку ещё можно исправить касанием кубика
  assert.match(await page.locator('.r2-zone').innerText(), /Коснитесь кубика этого луча/);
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
    const { ctx, page, errors } = await open();
    await cast(page);
    await rolls(page, () => throwIt(page));
    await press(page, 'Мимо');
    await page.locator('.r2-foot .r3-go', { hasText: 'луч 2' }).waitFor();
    await page.locator('.r2-x').click();
    await page.locator(`.r2-quit-${how}`).click();
    await gone(page);
    assert.equal((await log(page)).filter((/** @type {any} */ e) => e.kind === 'attack').length, how === 'drop' ? 1 : 0);
    assert.equal(await spent(page), how === 'drop' ? 1 : 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('все лучи мимо; «бросаю сам»: передумали, пока кубик в руке, — ничего не потрачено и вопроса нет', async () => {
  const { ctx, page, errors } = await open({ roll: 'self' });
  const held = () => page.waitForFunction(() => { const t = /** @type {any} */ (window).APP_TRAY; return t.holding && t.dice.some((/** @type {any} */ d) => d.state === 'hand') && !t.dice.some((/** @type {any} */ d) => d.state === 'in'); });
  await cast(page);
  await throwIt(page);
  await held();
  await page.locator('.r2-x').click();
  assert.equal(await page.locator('.r2-quit').isVisible(), false, 'ничего не брошено: спрашивать не о чем');
  await gone(page);
  assert.equal((await log(page)).length, 0);
  assert.equal(await spent(page), 0, 'ячейка на месте');
  if (await page.locator('.drawer .drawer-close').filter({ visible: true }).count()) { await page.locator('.drawer .drawer-close').click(); await page.waitForSelector('.drawer-layer', { state: 'hidden' }); }
  await cast(page);
  for (const k of [1, 2, 3]) {
    assert.match(await said(page), new RegExp(`луч ${k}`));
    await throwIt(page);
    await held();
    await rolls(page, async () => {
      const st = /** @type {any} */ (await page.locator('.r2-stage').boundingBox());
      await page.mouse.click(st.x + st.width / 2, st.y + st.height * 0.6);
    });
    await press(page, 'Мимо');
    if (k < 3) await page.locator('.r2-foot .r3-go', { hasText: `луч ${k + 1}` }).waitFor();
  }
  assert.match(await page.locator('.r2-dock').innerText(), /Все лучи мимо/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('кнопка броска целиком на экране на всех телефонах: на карточке и у раскрытого умения', async () => {
  await Promise.all(PHONES.map(async (phone) => {
    const hero = structuredClone(SORC5);
    const { ctx, page, errors } = await open({ phone, own: hero });
    await cast(page);
    const seen = (/** @type {string} */ q) => page.evaluate((q) => [...document.querySelectorAll(q)].filter((b) => b.getBoundingClientRect().height).map((b) => {
      const r = b.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.bottom - 4);
      return { n: b.textContent, h: r.height, cut: b.scrollWidth > b.clientWidth + 1, ok: r.right <= innerWidth && r.left >= 0 && r.bottom <= innerHeight && !!top && b.contains(top) };
    }), q);
    // мерить, когда карточка доехала: на медленной машине последний кадр её роста даёт 43,9998 вместо 44
    await page.waitForFunction(() => { const d = document.querySelector('.drawer.is-in'); return !!d && d.getAnimations().every((x) => x.playState === 'finished') && ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(d).transform); });
    const btns = await seen('.drawer .r3-row .go');
    assert.equal(btns.length, 2, phone.file);
    await page.locator('.drawer .tb-item', { hasText: 'Поток хаоса' }).click();
    const apply = await seen('.drawer .tb-apply');
    assert.equal(apply.length, 1, phone.file);
    for (const b of [...btns, ...apply]) assert.ok(b.h >= 44 && !b.cut && b.ok, `${phone.file}: «${b.n}» ${JSON.stringify(b)}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }));
});
