// 13 видов урона на стенде в браузере (план 4.8, строка B3): кубик после каждого вида, лёд на кубике; скорость на слабом Android.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { useStand, iphone, advance, sceneShot, settle } from '../helpers/damage.js';

const stand = useStand();

test('кубик: после удара каждым видом грань = значению ядра; лёд держится картинкой и лопается на перебросе', async () => {
  const context = await stand.browser.newContext(iphone().options);
  await context.addInitScript(() => {
    const w = /** @type {any} */ (window);
    w.__raf = 0;
    const orig = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      w.__raf++;
      return orig(cb);
    };
  });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.click('[data-roll="20"]');
  await settle(page, 9000);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  const face = () =>
    page.evaluate(() => {
      const { dice, last } = /** @type {any} */ (window).__stand;
      const d = last.dice[0];
      return { shown: dice.read(d), want: last.values[0], state: d.state, x: d.x, y: d.y, coats: Object.keys(d.coats) };
    });
  for (const kind of stand.order) {
    const f = await face();
    await page.evaluate(({ kind, f }) => /** @type {any} */ (window).__stand.strikeAt({ kind, x: f.x + 3, y: f.y + 3, power: 3 }), { kind, f });
    await settle(page, 9000);
    const g = await face();
    assert.equal(g.state, 'rest', `${kind}: кубик не лёг`);
    assert.equal(g.shown, g.want, `${kind}: грань ${g.shown}, а ядро выдало ${g.want}`);
  }

  // лёд: корка держится, кадров нет; переброс — лопается, грань новая и честная
  const f = await face();
  await page.evaluate((f) => /** @type {any} */ (window).__stand.strikeAt({ kind: 'cold', x: f.x + 3, y: f.y + 3, power: 4 }), f);
  await settle(page, 9000);
  const iced = await face();
  assert.ok(iced.coats.includes('ice'), 'на кубике нет льда');
  const shotA = await sceneShot(page);
  const rafA = await page.evaluate(() => /** @type {any} */ (window).__raf);
  await advance(page, 3000);
  const rafB = await page.evaluate(() => /** @type {any} */ (window).__raf);
  assert.equal(rafB - rafA, 0, `лёд лежит, а страница просила кадры ${rafB - rafA} раз`);
  assert.ok(shotA.equals(await sceneShot(page)), 'лёд лежит, а пиксели меняются');
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dice'));
  await page.click('#reroll');
  await advance(page, 60);
  const cracked = await face();
  assert.ok(!cracked.coats.includes('ice'), 'на перебросе лёд не лопнул');
  await settle(page, 9000);
  const end = await face();
  assert.equal(end.shown, end.want, `после переброса грань ${end.shown}, а ядро выдало ${end.want}`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('скорость: слабый Android (процессор ×4), «Все» 13 видов — не больше 5% кадров дольше 20 мс', async () => {
  const phone = PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];
  const context = await stand.browser.newContext(phone.options);
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?seed=3');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await page.waitForTimeout(300);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const res = await page.evaluate(async () => {
    const { world, strikes } = /** @type {any} */ (window).__stand;
    /** Долгие кадры по рисункам, что были на холсте (для разбора, где тяжело). @type {Record<string, number>} */
    const where = {};
    // промежутки берём по отметкам самих кадров (время начала кадра), а не по
    // часам после работы: иначе кадр с рисунком и кадр без него выглядят
    // как «поздний» и «ранний», хотя оба успели к своему обновлению экрана
    /** @type {number[]} */
    const gaps = [];
    let first = true;
    world.on('wake', () => (first = true));
    world.on('frame', (/** @type {number} */ dt) => {
      if (!first) {
        gaps.push(dt);
        if (dt > 20) for (const p of new Set(strikes.overlay.items.map((/** @type {any} */ i) => i.paint))) where[p] = (where[p] ?? 0) + 1;
      }
      first = false;
    });
    /** @type {HTMLButtonElement} */ (document.getElementById('all')).click();
    await new Promise((r) => setTimeout(r, 13 * 1250 + 3500));
    return { gaps, awake: world.awake, where, slowPhone: strikes.overlay.slow, dpr: strikes.overlay.dpr };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const slow = res.gaps.filter((g) => g > 20).length;
  const share = slow / Math.max(1, res.gaps.length);
  const msg = `кадров ${res.gaps.length}, дольше 20 мс: ${slow} (${(share * 100).toFixed(1)}%)`;
  console.log('виды урона при процессоре ×4:', msg);
  console.log(`  слабый телефон признан: ${res.slowPhone}, чёткость ${res.dpr}; долгие кадры по рисункам:`, JSON.stringify(res.where));
  assert.ok(res.gaps.length > 300, `слишком мало кадров: ${msg}`);
  assert.ok(share <= 0.05, msg);
  assert.equal(res.awake, false, 'после «Все» мир не уснул');
  assert.deepEqual(errors, []);
  await context.close();
});
