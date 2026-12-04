// 13 видов урона на стенде в браузере (план 4.8, строка B3): кубик после каждого вида, лёд на кубике; скорость на слабом Android.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { useStand, iphone, advance, sceneShot, settle } from '../helpers/damage.js';
import { SPEED_REF, refStand, median } from '../helpers/speed-ref.js';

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

/** Порог проверки скорости: доля кадров дольше 20 мс. */
const SPEED_LIMIT = 0.05;
/** Сколько прогонов каждой версии идёт в сравнение с опорной. */
const SPEED_RUNS = 3;
/** Во сколько раз эта версия может уступить опорной на той же машине (между прогонами доля гуляет примерно на 15%). */
const SPEED_WORSE = 1.3;

/**
 * Один прогон «Все» на слабом Android (процессор ×4): промежутки между кадрами.
 * @param {string} url адрес стенда (этой версии или опорной)
 */
async function speedRun(url) {
  const phone = PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];
  const context = await stand.browser.newContext(phone.options);
  try {
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto(url + '?seed=3');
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
    const slow = res.gaps.filter((/** @type {number} */ g) => g > 20).length;
    const share = slow / Math.max(1, res.gaps.length);
    return { ...res, errors, share, msg: `кадров ${res.gaps.length}, дольше 20 мс: ${slow} (${(share * 100).toFixed(1)}%)` };
  } finally {
    await context.close();
  }
}

/** @param {number} x */
const pct = (x) => (x * 100).toFixed(1) + '%';

// Как судит (engine/body/PERF.md, «Как судит проверка скорости»; решение Алексея 2026-12-04):
//  1) первый прогон уложился в 5% — зелёная, как и раньше;
//  2) не уложился — на той же машине снимается опорная версия основной ветки
//     (tests/helpers/speed-ref.js), по три прогона каждой версии вперемешку.
//     Зелёная, если середина этой версии не больше 5% или не больше чем
//     в 1,3 раза хуже середины опорной;
//  3) опорной версии нет (нет git или сети) — судит по первому прогону, как раньше.
// Так медленная машина GitHub не красит проверку, а медленный код красит на любой.
// SPEED_COMPARE=1 в окружении: сравнить с опорной, даже если первый прогон уложился.
test('скорость: слабый Android (процессор ×4), «Все» 13 видов — не больше 5% кадров дольше 20 мс (на медленной машине: не хуже опорной версии)', async () => {
  const mine = [await speedRun(stand.url)];
  console.log('виды урона при процессоре ×4:', mine[0].msg);
  console.log(`  слабый телефон признан: ${mine[0].slowPhone}, чёткость ${mine[0].dpr}; долгие кадры по рисункам:`, JSON.stringify(mine[0].where));
  let share = mine[0].share;
  let limit = SPEED_LIMIT;
  let msg = mine[0].msg;
  if (share > SPEED_LIMIT || process.env.SPEED_COMPARE) {
    const ref = await refStand();
    if ('why' in ref) console.log(`  сравнить с опорной версией не вышло (${ref.why}): сужу по первому прогону`);
    else {
      try {
        /** @type {Awaited<ReturnType<typeof speedRun>>[]} */
        const base = [];
        let broken = '';
        for (let i = 0; i < SPEED_RUNS && !broken; i++) {
          try {
            const r = await speedRun(ref.url);
            if (r.gaps.length > 300) base.push(r);
            else broken = `слишком мало кадров: ${r.msg}`;
          } catch (e) {
            broken = /** @type {Error} */ (e).message.split('\n')[0];
          }
          if (!broken && mine.length < SPEED_RUNS) mine.push(await speedRun(stand.url));
        }
        if (broken) {
          console.log(`  опорная версия не прошла прогон (${broken}): сужу по первому прогону. Если стенд изменился, передвинь SPEED_REF в tests/helpers/speed-ref.js`);
        } else {
          const mid = median(base.map((r) => r.share));
          share = median(mine.map((r) => r.share));
          limit = Math.max(SPEED_LIMIT, mid * SPEED_WORSE);
          msg =
            `долгих кадров у этой версии ${mine.map((r) => pct(r.share)).join(', ')} (середина ${pct(share)}), ` +
            `у опорной ${SPEED_REF.slice(0, 7)} на этой же машине ${base.map((r) => pct(r.share)).join(', ')} (середина ${pct(mid)}); можно до ${pct(limit)}`;
          console.log('  сравнение с опорной версией:', msg);
        }
      } finally {
        await ref.close();
      }
    }
  }
  for (const r of mine) {
    assert.ok(r.gaps.length > 300, `слишком мало кадров: ${r.msg}`);
    assert.equal(r.awake, false, 'после «Все» мир не уснул');
    assert.deepEqual(r.errors, []);
  }
  assert.ok(share <= limit, msg);
});
