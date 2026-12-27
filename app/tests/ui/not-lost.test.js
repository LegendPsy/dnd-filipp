// НЕ БРОШЕНО — НЕ ЗАПИСАНО, БРОШЕНО — НЕ ПРОПАЛО (находки тестировщиков ЛМ-5, ЛМ-8, ПВ-2, 2026-12-27). Ядро бросает первым, а
// кубик на экране ждёт кнопки «Бросить» сколько угодно, и всё это время телефон может закрыть приложение:
//  — спасбросок от смерти и кости хитов не записаны, пока кубик не лёг;
//  — урон записан, как только его назвали: спасбросок концентрации за него можно закрыть крестиком, он ждёт полосой;
//  — применение, оборванное посередине, при открытии спрашивает, что с ним делать; уже выпавшие кубики те же.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, openTab } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { SORC5 } from '../../samples/sorc5.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
const RULES = makeRules(rules2014());
/** @param {any[]} cmds */
const heroAfter = (...cmds) => cmds.reduce((h, c) => { const r = apply(h, c, RULES); assert.ok(!r.no, JSON.stringify(r.no)); return r.hero; }, structuredClone(SORC5));

/** Настоящее приложение с героем на телефоне; кубики идут подряд: 11, 12, 13… @param {any} hero */
async function open(hero) {
  const ctx = await browser.newContext({ ...SE.options, hasTouch: true });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  await ctx.addInitScript(() => {
    let k = 0;
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => {
      if (!(a instanceof Uint32Array) || a.length !== 1) return real(a);
      a[0] = 10 + (k++ % 7);
      return a;
    };
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const all = watchErrors(page);
  await page.goto(server.appUrl);
  await waitReady(page);
  const id = await page.evaluate(async (h) => {
    // @ts-ignore: адрес внутри страницы
    const { createHero } = await import('./engine/store/session.js');
    const s = createHero(h, { kv: localStorage, tab: sessionStorage });
    s.close();
    return s.id;
  }, hero);
  const go = async () => { await page.goto(`${server.appUrl}?h=${id}`); await waitReady(page); await page.locator('.sheet .tabbar').waitFor(); };
  await go();
  /** Герой, как он записан на телефоне. */
  const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem('app-hero:' + k) || 'null').hero.state, id);
  // сервер в проверке отключён, об этом страница и пишет
  return { ctx, page, errors: () => all.filter((x) => !/ERR_FAILED/.test(x)), saved, again: go };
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
const go = '.drawer .r3-go, .r2-foot .r3-go';
/** @param {import('playwright').Page} page */
const throwIt = (page) => page.locator(go).filter({ visible: true }).last().click();
/** @param {import('playwright').Page} page */
const total = (page) => page.locator('.r2-res.is-shown').innerText();

test('спасбросок от смерти: окно ждёт «Бросить» — не записано ничего; кубик лёг — записано', async () => {
  const s = await open(heroAfter({ t: 'hp.damage', n: 32 }));
  await openTab(s.page, 'fight');
  await s.page.locator('.ft-down').click();
  await s.page.locator('.drawer .go', { hasText: 'Спасбросок от смерти' }).click();
  await s.page.locator('.r2-throw').waitFor();
  assert.deepEqual((await s.saved()).death || { ok: 0, fail: 0 }, { ok: 0, fail: 0 }, 'кубик не брошен: в записи пусто');
  await s.again();
  await openTab(s.page, 'fight');
  await s.page.locator('.ft-down').click();
  await s.page.locator('.drawer .go', { hasText: 'Спасбросок от смерти' }).click();
  await rolls(s.page, () => throwIt(s.page));
  assert.equal((await s.saved()).death.ok, 1, 'лёг: 11 — успех, записан');
  assert.deepEqual(s.errors(), []);
  await s.ctx.close();
});

test('урон при концентрации: крестик на спасброске урон не уносит, спасбросок ждёт полосой и после перезапуска', async () => {
  const s = await open(heroAfter({ t: 'cast', spell: 'darkness', slot: 2 }));
  await openTab(s.page, 'fight');
  await s.page.locator('.vit-hp').click();
  await s.page.locator('.drawer .fld-num').fill('6');
  await s.page.locator('.drawer .go', { hasText: 'Записать урон' }).click();
  await s.page.locator('.r2-throw').waitFor();
  assert.equal((await s.saved()).hp.cur, 26, 'урон записан, хотя кубик ещё не брошен');
  await s.page.locator('.r2-x').click();
  await s.page.locator('.drawer .ft-note', { hasText: 'Получено 6' }).waitFor();
  assert.equal(await s.page.locator('.drawer .ft-down').innerText().then((t) => /Бросьте спасбросок концентрации/.test(t)), true);
  assert.equal((await s.saved()).hp.cur, 26, 'крестик закрыл бросок, а не урон');
  await s.again();
  await openTab(s.page, 'fight');
  await s.page.locator('.ft-main .ft-down').click();
  await rolls(s.page, () => throwIt(s.page));
  const st = await s.saved();
  assert.equal(st.concDue, undefined);
  assert.equal(st.conc?.id, 'darkness', '11 + телосложение против 10: держится');
  await s.page.locator('.r2-done').click();
  await s.page.waitForFunction(() => !document.querySelector('.ft-main .ft-down'));
  assert.deepEqual(s.errors(), []);
  await s.ctx.close();
});

/** Первый луч лёг, и приложение закрылось. */
async function halfway() {
  const s = await open(SORC5);
  await openTab(s.page, 'fight');
  await s.page.locator('.ft-fields .ft-card[data-atk="scorching-ray"]').click();
  await rolls(s.page, () => throwIt(s.page));
  const n = await total(s.page);
  const slots = JSON.stringify((await s.saved()).slots);
  await s.again();
  const card = s.page.locator('.app-notice .r2-quit-card');
  assert.match(await card.innerText(), /Применение не закончено[\s\S]*«Палящий луч»/);
  return { ...s, n, slots, card };
}
/** @param {import('playwright').Page} page */
const note = (page) => page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('app-use:')));

test('применение оборвалось на первом луче: «Продолжить» открывает карточку, луч ложится тем же числом, записи больше нет', async () => {
  const s = await halfway();
  await s.card.locator('.r2-quit-stay').click();
  await s.page.locator('.drawer .r3-go').waitFor();
  assert.notEqual(JSON.stringify((await s.saved()).slots), s.slots, 'ячейка вернулась');
  await rolls(s.page, () => throwIt(s.page));
  assert.equal(await total(s.page), s.n);
  assert.equal(JSON.stringify((await s.saved()).slots), s.slots, 'и потрачена снова, один раз');
  await s.page.locator('.r2-x').click();
  await s.page.locator('.r2-quit-drop').click();
  assert.equal(await note(s.page), false);
  await s.again();
  assert.equal(await s.page.locator('.r2-quit-card').count(), 0, 'второй раз не спрашивает');
  assert.deepEqual(s.errors(), []);
  await s.ctx.close();
});

test('применение оборвалось: «Отменить всё» возвращает потраченное, «Оборвать здесь» оставляет как есть', async () => {
  const a = await halfway();
  await a.card.locator('.r2-quit-undo').click();
  assert.equal(await a.page.locator('.app-notice').count(), 0);
  assert.notEqual(JSON.stringify((await a.saved()).slots), a.slots);
  assert.equal(await note(a.page), false);
  assert.deepEqual(a.errors(), []);
  await a.ctx.close();
  const b = await halfway();
  await b.card.locator('.r2-quit-drop').click();
  assert.equal(JSON.stringify((await b.saved()).slots), b.slots);
  assert.equal(await note(b.page), false);
  assert.deepEqual(b.errors(), []);
  await b.ctx.close();
});
