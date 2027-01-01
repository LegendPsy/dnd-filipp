// Прежние механики рядом с книгой, на экране: «Или вылечите себя сами» лечит героя и умением, и вещью;
// смерть проклятого врага возвращает хиты с карточки метки; на плитке «Сохранения жизни» сказано, сколько хитов делить.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { channelHero } from '../helpers/feature-heroes.js';
import { hero } from '../rules/final-kit.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {any} h */
async function open(h) {
  const ctx = await browser.newContext({ ...PHONES[0].options, viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight`);
  await waitReady(page);
  const vis = (/** @type {string} */ s) => page.locator(s).filter({ visible: true }).last();
  const tap = async (/** @type {string} */ s) => { await vis(s).tap(); await page.waitForTimeout(350); };
  const state = () => page.evaluate(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state);
  /** Окно «Хиты» → «Вылечили» → плитка. @param {string} id */
  const heal = async (id) => { await tap('.hp-seal'); await tap('button:has-text("Вылечили")'); await tap(`.drawer [data-can="${id}"] .ft-card`); };
  return { page, vis, tap, state, heal, done: async () => { assert.deepEqual(errors, []); await ctx.close(); } };
}

test('«Вылечите себя сами»: Сохранение жизни поднимает героя до половины хитов', async () => {
  const h = channelHero();
  h.state.hp.cur = 10;
  const s = await open(h);
  await s.tap('.ft-card:has-text("Божественный канал")');
  // подпись короткая: длинную («30 хитов раненым») узкая плитка убирала целиком, и числа не было видно
  assert.match(await s.vis('.pk-tray[data-place="act.ways"]').innerText(), /лечение 30/);
  await s.tap('[aria-label="Закрыть"]');
  await s.heal('preserve-life');
  await s.tap('.use-btn');
  // хиты делятся: сколько взять себе, решает игрок, но не выше половины
  await s.tap('.app-notice button:text-is("12")');
  assert.equal((await s.state()).hp.cur, 22);
  await s.done();
});

test('«Вылечите себя сами»: свиток и посох лечат героя', async () => {
  const h = hero('cleric', 6, 'life-domain', { items: [['staff-of-healing', 'main'], ['spell-scroll-1st-level', null]] });
  h.id = 'f-heal';
  h.bag.items[0].att = true;
  h.bag.items[1].sp = 'cure-wounds';
  h.state.hp.cur = 10;
  for (const [id, go] of [['spell-scroll-1st-level-use', '.use-btn'], ['staff-of-healing-cast-cure-wounds', '.ft-types button >> nth=0']]) {
    const s = await open(h);
    await s.heal(id);
    await s.tap(go);
    await s.page.waitForFunction(() => /** @type {any} */ (window).APP_SHEET.journal.hero.state.hp.cur !== 10);
    // 1к8 + 2 + «Ученик жизни» 3; другому лечили бы, герой получил бы только 3 от «Благословенного целителя»
    assert.ok((await s.state()).hp.cur >= 16, id);
    await s.done();
  }
});

test('Проклятие Ведьмовского клинка: враг упал — хиты вернулись, метка снята; с 14 уровня можно и перенести', async () => {
  for (const n of [5, 14]) {
    const h = hero('warlock', n, 'hexblade', { items: [['longsword', 'main']] });
    h.id = `f-hex-${n}`;
    h.state.hp.cur = 20;
    const s = await open(h);
    await s.tap('.ft-card:has-text("Проклятие")');
    await s.tap('.use-btn');
    await s.tap('.ft-card:has-text("Проклятие")');
    assert.equal(await s.page.locator('.use-btn:visible:has-text("на другого")').count(), n >= 14 ? 1 : 0);
    await s.tap('button:has-text("Враг упал: вернуть хиты")');
    const st = await s.state();
    assert.equal(st.hp.cur, 20 + n + 2);
    assert.equal((st.act || []).length, 0);
    await s.done();
  }
});
