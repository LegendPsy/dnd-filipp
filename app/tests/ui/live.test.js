// ЖИВЫЕ ЭФФЕКТЫ ИНТЕРФЕЙСА (Алексей 2026-12-24, «Берем все» 12-25): отдых, бой, облик, призыв, хиты, состояния, вещи.
// Эффект показывает событие, а не меняет его: доиграл, прервали или выключен — лист один и тот же, ничего не осталось.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still } from '../helpers/browser.js';
import { rageHero, vesselHero, wardHero, echoHero } from '../helpers/feature-heroes.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { DRUID14 } from '../../samples/druid14.js';
import { SORC5 } from '../../samples/sorc5.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const rules = makeRules(rules2014());
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Друид Круга Звёзд. */
function starry() {
  const h = vesselHero(10);
  h.build.lv = h.build.lv.map((/** @type {any} */ x, /** @type {number} */ i) => ({ ...x, cls: 'druid', picks: {}, sub: i === 1 ? 'circle-of-stars' : undefined }));
  h.build.base = { str: 8, dex: 14, con: 14, int: 10, wis: 15, cha: 10 };
  h.state = { ...h.state, prep: { druid: ['cure-wounds'] } };
  return h;
}
const lira = () => FIXTURE.hero, druid = () => DRUID14, sorc = () => SORC5;
const wolves = { t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'wolf' } };
const bear = { t: 'form.enter', creature: 'brown-bear', via: 'wild-shape' };
const hit = (/** @type {number} */ n) => ({ t: 'hp.damage', n });
const last = (/** @type {any} */ h) => h.bag.items.at(-1).uid;

/**
 * Имя эффекта → герой, вкладка, что было до (set), само событие (act).
 * @type {[string, () => any, string, any[], any[] | ((h: any) => any[])][]}
 */
const PLAYS = [
  ['rest.long', druid, 'fight', [hit(70), { t: 'slot.set', lvl: 1, used: 3 }], [{ t: 'rest.long' }]],
  ['rest.short', vesselHero, 'fight', [{ t: 'res.set', res: 'pact-slots', used: 2 }], [{ t: 'rest.short' }]],
  ['fight.on', lira, 'fight', [], [{ t: 'fight.start' }]],
  ['fight.off', lira, 'fight', [{ t: 'fight.start' }], [{ t: 'fight.end' }]],
  ['form.beast', druid, 'fight', [], [bear]],
  ['form.off', druid, 'fight', [bear], [{ t: 'form.leave' }]],
  ['form.stars', starry, 'fight', [], [{ t: 'use', act: 'starry-form-archer' }]],
  ['summon.on', druid, 'fight', [], [wolves]],
  ['summon.off', druid, 'summon', [wolves], [{ t: 'conc.drop' }]],
  ['summon.echo', echoHero, 'fight', [], [{ t: 'use', act: 'manifest-echo' }]],
  ['magic.chaos', sorc, 'fight', [], [{ t: 'use', act: 'tides-of-chaos' }]],
  ['magic.toSlot', sorc, 'fight', [{ t: 'slot.set', lvl: 2, used: 2 }], [{ t: 'use', act: 'points-to-slot', opts: { slot: 2 } }]],
  ['magic.toPoints', sorc, 'fight', [{ t: 'res.set', res: 'sorcery-points', used: 4 }], [{ t: 'use', act: 'slot-to-points', opts: { slot: 2 } }]],
  ['magic.ward', () => wardHero(20), 'fight', [], [{ t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } }]],
  ['magic.vesselIn', vesselHero, 'fight', [], [{ t: 'use', act: 'bottled-respite' }]],
  ['magic.vesselOut', vesselHero, 'fight', [{ t: 'use', act: 'bottled-respite' }], [{ t: 'act.leave', id: 'bottled-respite' }]],
  ['magic.rage', rageHero, 'fight', [], [{ t: 'use', act: 'rage' }]],
  ['body.hurt', lira, 'fight', [], [hit(14)]],
  ['body.heal', lira, 'fight', [hit(22)], [{ t: 'hp.heal', n: 15 }]],
  ['body.temp', lira, 'fight', [], [{ t: 'hp.temp', n: 8 }]],
  ['body.zero', lira, 'fight', [], [hit(50)]],
  ['body.rise', lira, 'fight', [hit(50)], [{ t: 'hp.heal', n: 9 }]],
  ...['blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'incapacitated', 'invisible', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned', 'exhaustion']
    .map((id) => /** @type {[string, () => any, string, any[], any[]]} */ (['cond.on', lira, 'fight', [], [{ t: 'cond.on', id }]])),
  ['cond.sleep', lira, 'fight', [], [{ t: 'cond.on', id: 'unconscious' }]],
  ['things.money', lira, 'bag', [], [{ t: 'money.add', gp: 25 }]],
  ['things.money', lira, 'bag', [{ t: 'money.add', gp: 25 }], [{ t: 'money.add', gp: -10 }]],
  ['things.found', lira, 'bag', [], [{ t: 'item.add', id: 'chain-mail' }]],
  ['things.gone', lira, 'bag', [{ t: 'item.add', id: 'chain-mail' }], (h) => [{ t: 'item.drop', uid: last(h) }]],
  ['things.worn', rageHero, 'gear', [{ t: 'item.off', uid: 'a1' }, { t: 'item.add', id: 'shield' }], (h) => [{ t: 'item.wear', uid: last(h), slot: 'shield' }]],
  ['things.attuned', lira, 'gear', [{ t: 'item.add', id: 'cloak-of-protection' }], (h) => [{ t: 'item.attune', uid: last(h), on: true }]],
  ['ties.focus', druid, 'fight', [], [{ t: 'cast', spell: 'pass-without-trace', slot: 2 }]],
  ['ties.lost', druid, 'fight', [{ t: 'cast', spell: 'call-lightning', slot: 3 }], [{ t: 'conc.drop' }]],
  ['ties.laid', lira, 'fight', [], [{ t: 'eff.add', spell: 'bless' }]],
  ['ties.laid', lira, 'fight', [], [{ t: 'eff.add', spell: 'bane' }]],
];

/** Команды ядра подряд; отказ роняет проверку. @param {any} hero @param {any[]} list @param {string} n */
function past(hero, list, n) {
  let h = structuredClone(hero);
  for (const c of list) {
    const r = apply(h, c, rules);
    assert.ok(!r.no, `${n}: ${JSON.stringify(c)} — ${JSON.stringify(r.no)}`);
    h = r.hero;
  }
  return h;
}

/** Лист героя. @param {any} hero @param {string} tab @param {any} [o] */
async function open(hero, tab, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...o });
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
  await waitReady(page);
  await page.waitForTimeout(250);
  return { ctx, page, errors };
}

/** Сыграть команды и сказать, какой эффект взялся. @param {import('playwright').Page} page @param {any[]} act */
const play = (page, act) => page.evaluate((list) => {
  const A = /** @type {any} */ (window).APP_SHEET;
  for (const c of list) { const r = A.ctx.play(c); if (r?.no) throw new Error(JSON.stringify(r.no)); }
  A.redraw();
  return /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset.live || '';
}, act);

/** Что видно на листе: слова, числа, спрятанное. @param {import('playwright').Page} page */
const face = (page) => page.evaluate(() => ({
  text: [...document.querySelectorAll('.sheet-pane, .tabbar')].map((x) => /** @type {HTMLElement} */ (x).innerText.replace(/\u00ad/g, '').replace(/\s+/g, ' ')).join('|'),
  hp: /** @type {HTMLElement | null} */ (document.querySelector('.hp-fill'))?.style.width,
  left: document.querySelectorAll('.live-fx, .live-old, .live-nest').length,
  hidden: [...document.querySelectorAll('.sheet-pane *, .tabbar *')].filter((x) => { const s = /** @type {HTMLElement} */ (x).style; return s?.visibility === 'hidden' || s?.opacity === '0'; }).map((x) => String(x.getAttribute('class'))),
}));
/** Тот же лист, перерисованный заново. @param {import('playwright').Page} page */
const fresh = async (page) => { await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.redraw()); await page.waitForTimeout(250); return face(page); };

test('каждому эффекту есть проверка', async () => {
  const { ctx, page } = await open(lira(), 'fight');
  /** @type {string[]} */
  const all = await page.evaluate(async (u) => (await import(u)).EFFECTS.map((/** @type {any} */ e) => e.id), `${server.appUrl}engine/ui/live/index.js`);
  const have = new Set(PLAYS.map((x) => x[0]).concat('ties.undo'));
  assert.ok(all.length > 30);
  assert.deepEqual(all.filter((id) => !have.has(id)), []);
  await ctx.close();
});

for (const part of [0, 1, 2]) {
  test(`эффект играет, прерывается нажатием и оставляет лист ровно таким, каким он стал (${part + 1} из 3)`, async () => {
    for (const [id, who, tab, set, doing] of PLAYS.filter((_, i) => i % 3 === part)) {
      const hero = past(who(), set, id), act = typeof doing === 'function' ? doing(hero) : doing, n = `${id} ${JSON.stringify(act)}`;
      past(hero, act, n);
      const { ctx, page, errors } = await open(hero, tab);
      const was = await face(page);
      assert.equal(await play(page, act), id, `${n}: взялся не тот эффект`);
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      await still(page);
      const end = await face(page);
      assert.equal(end.left, 0, `${n}: слой не убран`);
      assert.deepEqual(end.hidden, was.hidden, `${n}: что-то осталось спрятанным`);
      assert.deepEqual(end, await fresh(page), `${n}: доиграл — лист не тот`);

      // «Отменить» играет своё; нажатие посреди него убирает остаток сразу
      assert.equal(await play(page, [{ t: 'undo' }]), 'ties.undo', n);
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
      await page.waitForTimeout(200);
      const cut = await face(page);
      assert.equal(cut.left, 0, `${n}: нажали, а эффект идёт`);
      assert.deepEqual(cut, await fresh(page), `${n}: прервали — лист не тот`);

      // и сам эффект, прерванный посередине
      assert.equal(await play(page, act), id, n);
      await page.locator('.live-fx').waitFor({ state: 'attached' });
      await page.waitForTimeout(180);
      await page.evaluate(() => document.querySelector('.sheet-pane')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
      await still(page);
      assert.deepEqual(await face(page), await fresh(page), `${n}: прервали посередине — лист не тот`);
      assert.deepEqual(errors, [], n);
      await ctx.close();
    }
  });
}

test('«меньше движения»: эффекта нет, лист сразу новый', async () => {
  const { ctx, page, errors } = await open(lira(), 'fight', { reducedMotion: 'reduce' });
  assert.equal(await play(page, [hit(14)]), '');
  const a = await face(page);
  assert.equal(a.left, 0);
  assert.deepEqual(a, await fresh(page));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('в открытой шторке плитка меняется сразу, эффект на листе ждёт, пока шторку закроют', async () => {
  const { ctx, page, errors } = await open(sorc(), 'fight');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.open());
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.s2-boosts').click();
  const pill = page.locator('.side-act[data-act="tides-of-chaos"]');
  await pill.waitFor();
  await pill.click();
  await page.locator('.si-do').click();
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await page.waitForTimeout(300);
  assert.equal(await pill.count(), 1, 'плитка одна, прежней рядом нет');
  assert.match(String(await pill.getAttribute('class')), /is-armed/, 'горит сразу');
  assert.equal(await page.locator('.live-fx').count(), 0, 'под шторкой эффект не играет');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.close());
  await page.locator('.live-fx').waitFor({ state: 'attached' });
  await still(page);
  assert.match(await page.locator('.ft-now').innerText(), /Поток хаоса/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
