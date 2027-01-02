// ЖИВЫЕ ЭФФЕКТЫ ИНТЕРФЕЙСА (Алексей 2026-12-24, «Берем все» 12-25): отдых, бой, облик, призыв, хиты, состояния, вещи.
// Эффект показывает событие, а не меняет его: доиграл, прервали или выключен — лист один и тот же, ничего не осталось.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, still } from '../helpers/browser.js';
import { openAt, play, face, fresh, playAll } from '../helpers/live.js';
import { EVENTS, ROLLED } from '../helpers/live-common.js';
import { MORE } from '../helpers/live-more.js';
import { OWN } from '../helpers/live-own.js';
import { rageHero, vesselHero, wardHero } from '../helpers/feature-heroes.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { DRUID14 } from '../../samples/druid14.js';
import { SORC5 } from '../../samples/sorc5.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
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

/** @type {import('../helpers/live.js').Play[]} */
const PLAYS = [
  ['rest.long', druid, 'fight', [hit(70), { t: 'slot.set', lvl: 1, used: 3 }], [{ t: 'rest.long' }]],
  ['rest.short', vesselHero, 'fight', [{ t: 'res.set', res: 'pact-slots', used: 2 }], [{ t: 'rest.short' }]],
  ['fight.on', lira, 'fight', [], [{ t: 'fight.start' }]],
  ['fight.off', lira, 'fight', [{ t: 'fight.start' }], [{ t: 'fight.end' }]],
  ['form.beast', druid, 'fight', [], [bear]],
  ['form.off', druid, 'fight', [bear], [{ t: 'form.leave' }]],
  ['form.stars', starry, 'fight', [], [{ t: 'use', act: 'starry-form-archer' }]],
  // у «Призыва животных» и «Призвать эхо» свои сцены: общее «Призвали» проверяет зверь, поставленный рукой
  ['summon.on', druid, 'fight', [], [{ t: 'summon.add', via: 'conjure-animals', creature: 'wolf' }]],
  ['summon.off', druid, 'summon', [wolves], [{ t: 'conc.drop' }]],
  ['tile.deed', sorc, 'fight', [], [{ t: 'use', act: 'tides-of-chaos' }]],
  ['magic.ward', () => wardHero(20), 'fight', [], [{ t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } }]],
  ['magic.vesselIn', vesselHero, 'fight', [], [{ t: 'use', act: 'bottled-respite' }]],
  ['magic.vesselOut', vesselHero, 'fight', [{ t: 'use', act: 'bottled-respite' }], [{ t: 'act.leave', id: 'bottled-respite' }]],
  ['tile.deed', rageHero, 'fight', [], [{ t: 'use', act: 'rage' }]],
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

test('каждому эффекту есть проверка', async () => {
  const { ctx, page } = await openAt(browser, server, lira(), 'fight');
  /** @type {string[]} */
  const all = await page.evaluate(async (u) => (await import(u)).EFFECTS.map((/** @type {any} */ e) => e.id), `${server.appUrl}engine/ui/live/index.js`);
  // surge.row (строка волны) проверяет live-part-surge-a.test.js, body.dodge (уклонение) live-part-rogue.test.js, body.grave («Сила могилы») live-part-sorcerer.test.js, body.relentless и kin.guard live-part-barbarian.test.js, body.sentinel live-part-paladin.test.js, body.mastery live-part-monk.test.js, body.saved live-part-items.test.js, body.endurance («Непоколебимая стойкость») live-part-races.test.js;
  // hand.out и hand.home (вещь другу и обратно) — hand.test.js
  // summon.echo уступил своей сцене «Призвать эхо» (live-part-fighter.test.js): прежний рисунок ждёт, что скажет Алексей, и уйдёт из кода
  const have = new Set(PLAYS.map((x) => x[0]).concat('ties.undo', 'surge.row', 'body.dodge', 'body.grave', 'body.relentless', 'kin.guard', 'body.sentinel', 'body.mastery', 'body.saved', 'body.endurance', 'summon.echo', 'hand.out', 'hand.home', MORE.map((x) => x[0]), OWN.map((x) => x[0]), EVENTS.map((x) => x[0]), ROLLED));
  assert.ok(all.length > 30);
  assert.deepEqual(all.filter((id) => !have.has(id)), []);
  await ctx.close();
});

for (const part of [0, 1, 2]) {
  test(`эффект играет, прерывается нажатием и оставляет лист ровно таким, каким он стал (${part + 1} из 3)`, () => playAll(browser, server, PLAYS.filter((_, i) => i % 3 === part)));
}

test('«меньше движения»: эффекта нет, лист сразу новый', async () => {
  const { ctx, page, errors } = await openAt(browser, server, lira(), 'fight', { reducedMotion: 'reduce' });
  assert.equal(await play(page, [hit(14)]), '');
  const a = await face(page);
  assert.equal(a.left, 0);
  assert.deepEqual(a, await fresh(page));
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Алексей 2026-12-25: включили в шторке — эффект влетает в её плитку; на листе второй раз не играет (live/panel.js)
test('в открытой шторке эффект играет в её плитке, а на листе второй раз не повторяется', async () => {
  const { ctx, page, errors } = await openAt(browser, server, sorc(), 'fight');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.open());
  await page.locator('.side-layer.is-open').waitFor();
  await page.locator('.s2-boosts').click();
  const pill = page.locator('.side-act[data-act="tides-of-chaos"]');
  await pill.waitFor();
  await pill.click();
  await page.locator('.si-do').click();
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  await page.locator('.live-fx.is-panel').waitFor({ state: 'attached' });
  assert.equal(await pill.count(), 1, 'плитка одна, прежней рядом нет');
  await page.locator('.live-fx').waitFor({ state: 'detached' });
  assert.match(String(await pill.getAttribute('class')), /is-armed/, 'горит');
  await page.evaluate(() => /** @type {any} */ (window).APP_SHEET.side.close());
  await page.waitForTimeout(700);
  assert.equal(await page.locator('.live-fx').count(), 0, 'на листе то же самое второй раз не играет');
  await still(page);
  assert.match(await page.locator('.ft-now').innerText(), /Поток хаоса/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Сменный облик кладёт на лист картинки из файлов. Эффекты показывают снимок листа (live/shot.js): рисунки обязаны быть и на нём,
// иначе посреди эффекта щит и оправы пропадают (нашли 2026-12-26 на «упал до 0 хитов»)
test('снимок листа для эффектов несёт рисунки сменного облика', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await ctx.newPage();
  for (const tab of ['fight', 'bag']) {
    await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}`);
    await page.locator('.hp-seal').waitFor();
    await page.waitForTimeout(500);
    const got = await page.evaluate(async () => {
      const url = /** @type {HTMLLinkElement} */ (document.querySelector('link[href*="cover.css"]')).href.replace('cover.css', 'live/shot.js');
      const pane = /** @type {HTMLElement} */ ([...document.querySelectorAll('.sheet-pane')].find((e) => e.getClientRects().length));
      const s = (await import(url)).shot(pane, 1);
      await new Promise((r) => setTimeout(r, 400));
      const g = s.canvas.getContext('2d');
      const at = (/** @type {string} */ q, /** @type {number} */ x, /** @type {number} */ y) => { const b = /** @type {Element} */ (pane.querySelector(q)).getBoundingClientRect(); return [...g.getImageData(Math.round(b.left + b.width * x - s.l), Math.round(b.top + b.height * y - s.t), 1, 1).data]; };
      return { heart: at('.hp-seal', 0.5, 0.45), rim: at('.vit-ac', 0.1, 0.3), page: [...g.getImageData(120, 650, 1, 1).data] };
    });
    const [r, g, b] = got.heart, [r2, g2, b2] = got.rim;
    assert.ok(r > 150 && g < 120 && b < 120, `${tab}: сердце рубиновое, а не ${got.heart}`);
    assert.ok(r2 > 150 && g2 > 110 && r2 > b2 + 40, `${tab}: кромка щита золотая, а не ${got.rim}`);
    if (tab === 'bag') assert.ok(Math.max(...got.page.slice(0, 3)) < 110, `${tab}: лист тёмный, а не ${got.page}`);
  }
  await ctx.close();
});
