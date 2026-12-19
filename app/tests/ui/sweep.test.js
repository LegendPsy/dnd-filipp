// Обход экранов у разных героев (Fable, 2026-12-19; Алексей: «найти все дыры… и чтобы на будущее такого не было»).
// Прежние проверки вида смотрели героя стенда; дыры жили у остальных: названия в правой шторке резались, ряд ячеек
// 11 уровня уходил за край, кнопки левой шторки были ниже 44 точек. Здесь 13 классов на 1, 11 и 20 уровнях
// (подклассы по очереди) на самом узком телефоне: все вкладки, бой, левая и правая шторки. Сканеры: tests/helpers/sweep.js
// (обрезано, за краем, вылезло из плитки, разорванное слово, служебные слова, латиница, подсвеченное без нажатия) и
// tests/helpers/touch.js (текст от 11 точек, нажимаемое от 44).
//
// Известные остатки перечислены в KNOWN с причиной и тем, кто их закроет. Список можно только сокращать:
// новая находка не из списка роняет проверку; находка из списка, которой больше нет, тоже (уберите строку).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { scanLook } from '../helpers/sweep.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { apply } from '../../engine/core/apply.js';

/** Что осталось и почему: «вид | деталь» → причина. */
export const KNOWN = /** @type {Record<string, string>} */ ({
  'clip | span.ft-card-h': 'подсказка плитки «Боя» в одну строку с многоточием: отдельная работа «Подсказки на плитках Боя» (нужен выбор вида)',
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PH = PHONES[0]; // Galaxy S8, 360 точек
const LEVELS = [1, 11, 20];
const bundle = rules2014();
const rules = makeRules(bundle);

/** Герои обхода: у каждого класса три уровня, подкласс каждый раз следующий. */
function heroes() {
  /** @type {{tag: string, hero: any}[]} */
  const out = [];
  for (const cls of bundle.classes) {
    const subs = bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id);
    LEVELS.forEach((lvl, i) => {
      const sub = subs[i % subs.length];
      walk(sub.id, bundle, (l, hero) => { if (l === lvl) out.push({ tag: `${cls.n} (${sub.n}) ${lvl} ур.`, hero: { ...structuredClone(hero), who: { name: 'Герой' } } }); }, cls.id);
    });
  }
  return out;
}

/** Жест пальцем по листу. @param {import('playwright').Page} page */
const swipe = (page, x0, x1, y0 = 400) => page.evaluate(([x0, x1, y0]) => {
  const t = /** @type {Element} */ (document.elementFromPoint(x0, y0));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: y0 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x0)], changedTouches: [at(x0)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x1)] }));
}, [x0, x1, y0]);

/**
 * Все находки героя: вкладки в покое, «Бой» и «Персонаж» в бою, обе боковые шторки.
 * @param {any} hero @returns {Promise<{k: string, where: string, text: string, v: string}[]>}
 */
export async function sweepHero(hero) {
  /** @type {{k: string, where: string, text: string, v: string}[]} */
  const found = [];
  const w = PH.options.viewport?.width || 360;
  const f = apply(hero, { t: 'turn.start' }, rules, { src: () => 9 });
  for (const [vn, h, tabs] of /** @type {[string, any, string[]][]} */ ([['покой', hero, ['char', 'talk', 'fight', 'bag', 'gear']], ['бой', f.no ? null : f.hero, ['fight', 'char']]])) {
    if (!h) continue;
    const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
    await ctx.addInitScript((x) => { /** @type {any} */ (globalThis).APP_STAND_HERO = x; }, h);
    const page = await ctx.newPage();
    const scan = async (/** @type {string} */ where) => {
      for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })]) found.push({ k: `${x.kind} | ${x.sel}`, where, text: x.text, v: x.v });
    };
    const open = async (/** @type {string} */ tab) => { await page.goto(server.appUrl + 'stand/sheet/?tab=' + tab); assert.equal(await waitReady(page), '1'); await page.waitForTimeout(100); };
    for (const tab of tabs) {
      await open(tab);
      await scan(`${vn}, вкладка ${tab}`);
      if (tab !== 'fight') continue;
      await swipe(page, 40, 260);
      await page.locator('.side-layer.is-open').waitFor();
      await page.waitForTimeout(350);
      await scan(`${vn}, левая шторка`);
      await open(tab);
      await swipe(page, w - 40, w - 260);
      await page.locator('.mg-layer.is-open').waitFor();
      await page.waitForTimeout(350);
      await scan(`${vn}, правая шторка`);
    }
    await ctx.close();
  }
  return found;
}

const seenKnown = new Set();
const ALL = heroes();
for (let part = 0; part < 3; part++) {
  test(`у героев всех классов ничего не обрезано, не уехало и попадает под палец (часть ${part + 1} из 3)`, { timeout: 600000 }, async () => {
    /** @type {Map<string, string>} */
    const bad = new Map();
    for (const { tag, hero } of ALL.filter((_, i) => i % 3 === part)) {
      for (const x of await sweepHero(hero)) {
        if (KNOWN[x.k]) { seenKnown.add(x.k); continue; }
        if (!bad.has(x.k)) bad.set(x.k, `${x.k}: «${x.text}» ${x.v} — ${tag}, ${x.where}`);
      }
    }
    assert.deepEqual([...bad.values()], [], 'новые находки обхода (почините или, если это решение, внесите в KNOWN с причиной)');
  });
}

test('список известных остатков не длиннее, чем нужно', () => {
  assert.deepEqual(Object.keys(KNOWN).filter((k) => !seenKnown.has(k)), [], 'этих находок больше нет: уберите их из KNOWN');
});
