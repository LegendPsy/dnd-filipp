// 13 видов урона на стенде в браузере (план 4.8, строка B3): жмут как сумасшедшие: удары внахлёст, потом всё как было.
// Общее для всех damage-*.test.js: tests/helpers/damage.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { PNG } from '../helpers/png.js';
import { watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { useStand, iphone, advance, sceneShot, canvasesHidden, dexPoint } from '../helpers/damage.js';

const stand = useStand();

test('жмут как сумасшедшие: много ударов подряд внахлёст — потом всё как было, ничего не залипло', async () => {
  // жалоба Алексея 2026-12-02: после частых нажатий цифры панели так и остались двоиться.
  // Чёткость 1 и время двигаем внутри страницы: здесь важно, что всё вернулось, а не красота.
  const context = await stand.browser.newContext({ ...iphone().options, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(stand.url + '?clock=virtual&seed=5');
  await waitReady(page);
  await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
  await advance(page, 50);
  const rest = await sceneShot(page);
  const at = await dexPoint(page);
  /** Удары подряд через gap мс, потом время, пока всё не стихнет. @param {string[]} kinds @param {number} gap */
  const burst = (kinds, gap) =>
    page.evaluate(
      async ({ kinds, gap, at }) => {
        const s = /** @type {any} */ (window).__stand;
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        for (let i = 0; i < kinds.length; i++) {
          s.strikeAt({ kind: kinds[i], x: at.x + ((i * 37) % 23) - 11, y: at.y + ((i * 53) % 17) - 8, power: 3 });
          s.clock.advance(gap);
          await frame();
        }
        for (let t = 0; t < 12000; t += 100) {
          s.clock.advance(100);
          await frame();
          if (!s.world.awake && !s.strikes.busy && !s.dice.busy) return t;
        }
        return -1;
      },
      { kinds, gap, at },
    );
  const check = async (/** @type {string} */ what, /** @type {number} */ ms) => {
    assert.ok(ms >= 0, `${what}: не успокоилось за 12 с`);
    const left = await page.evaluate(() => ({
      moved: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.transform).length,
      shadow: [...document.querySelectorAll('[data-body]')].filter((e) => /** @type {HTMLElement} */ (e).style.textShadow).length,
      items: /** @type {any} */ (window).__stand.strikes.overlay.items.length,
    }));
    assert.ok(await canvasesHidden(page), `${what}: холст не спрятан после ${ms} мс`);
    assert.equal(left.items, 0, `${what}: на холсте остались рисунки`);
    assert.equal(left.moved, 0, `${what}: тела не вернулись`);
    assert.equal(left.shadow, 0, `${what}: тень текста не снята (цифры двоятся)`);
    // На глаз то же самое. Допуск только на сглаживание краёв: после десятков толчков браузер
    // может по-другому сгладить край плитки (разница до 10 из 255 в паре десятков точек),
    // а залипший эффект меняет сотни точек сильно.
    const now = await sceneShot(page);
    const A = PNG.read(rest);
    const B = PNG.read(now);
    let off = 0;
    let worst = 0;
    for (let i = 0; i < A.px.length; i++) {
      const d = Math.abs(A.px[i] - B.px[i]);
      if (d > 0) off++;
      worst = Math.max(worst, d);
    }
    if (worst > 10 || off > 200) {
      writeFileSync(join(OUT_DIR, `crazy-${what}-before.png`), rest);
      writeFileSync(join(OUT_DIR, `crazy-${what}-after.png`), now);
    }
    assert.ok(worst <= 10 && off <= 200, `${what}: сцена не вернулась (${off} отличий, самое сильное ${worst}; снимки crazy-${what}-*.png)`);
  };
  // каждый вид по 6 раз, раз в 40 мс
  for (const kind of stand.order) await check(kind, await burst(Array(6).fill(kind), 40));
  // все виды вперемешку, быстрее, туда и обратно
  await check('вперемешку', await burst([...stand.order, ...stand.order.slice().reverse()], 25));
  assert.deepEqual(errors, []);
  await context.close();
});
