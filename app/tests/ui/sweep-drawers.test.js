// Обход окон (Fable, 2026-12-19, продолжение обхода героев): прежний обход смотрел вкладки и боковые шторки, а окна,
// которые открываются нажатием (хиты, деньги, «Положить находку», состояния, «Общие действия», «Уровень», «Настройки»…),
// не смотрел никто. В них жили кнопки ниже 44 точек, обрезанные названия и шрифт мельче 11.
// Здесь на самом узком телефоне нажимается всё нажимаемое на каждой вкладке (по два на каждый вид детали), и в каждом
// открывшемся окне работают те же сканеры: tests/helpers/sweep.js (обрезано, за краем, служебные слова, латиница,
// подсвеченное без нажатия) и tests/helpers/touch.js (текст от 11 точек, нажимаемое от 44).
//
// Что не считается находкой и почему — в ALLOW (tests/helpers/sweep.js). Список можно только сокращать.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { scanTouch, MIN_FONT, MIN_TAP } from '../helpers/touch.js';
import { initObs, listTaps, pointOf, scanLook, ALLOW } from '../helpers/sweep.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** Тот же обход в версии 2.0 (новая подача описаний: карточка у плитки, engine/ui/cards.js). @type {import('playwright').Browser} */ let browser2;
before(async () => { server = await startServer(); browser = await launch(); browser2 = await launch({ ui: '2' }); });
after(async () => { await browser?.close(); await browser2?.close(); await server?.close(); });

const PH = PHONES[0]; // Galaxy S8, 360 точек

/** @param {{kind: string, sel: string}} x */
const allowed = (x) => ALLOW.some(([k, re]) => k === x.kind && /** @type {RegExp} */ (re).test(x.sel));

/**
 * Все находки в окнах, открытых с вкладки.
 * @param {string} hero имя героя стенда @param {string} tab @param {number} per сколько деталей одного вида нажимать
 * @param {import('playwright').Browser} [br] браузер (по умолчанию — нынешний вид)
 */
async function sweepTab(hero, tab, per, br = browser) {
  /** @type {Map<string, string>} */
  const bad = new Map();
  const ctx = await br.newContext({ ...PH.options, hasTouch: true });
  ctx.setDefaultTimeout(5000);
  await ctx.addInitScript(initObs);
  const page = await ctx.newPage();
  const open = async () => { await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`); assert.equal(await waitReady(page), '1'); await page.waitForTimeout(80); };
  await open();
  const top = await page.evaluate(listTaps);
  const seen = new Map();
  let opened = 0;
  for (const t of top.taps) {
    if (t.input || t.dis || (seen.get(t.sig) || 0) >= per) continue;
    seen.set(t.sig, (seen.get(t.sig) || 0) + 1);
    await open();
    if (!await page.evaluate(pointOf, t.i)) continue;
    await page.waitForTimeout(30);
    const p = await page.evaluate(pointOf, t.i);
    if (!p) continue;
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(420);
    const l1 = await page.evaluate(listTaps);
    if (l1.scope === 'tab') continue;
    opened += 1;
    for (const x of [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, { minFont: MIN_FONT, minTap: MIN_TAP })]) {
      if (allowed(x)) continue;
      const k = `${x.kind} | ${x.sel}`;
      if (!bad.has(k)) bad.set(k, `${k}: «${x.text}» ${x.v} — ${hero || 'чародей'}, ${tab} → «${t.text}» [${l1.title}]`);
    }
  }
  await ctx.close();
  return { bad: [...bad.values()], opened };
}

/** @type {[string, string, string[]][]} */
const HEROES = [
  ['', 'чародей 5 уровня', ['char', 'talk', 'fight', 'bag', 'gear', 'party']],
  ['hoard', 'герой с большой сумкой', ['char', 'fight', 'bag', 'gear']],
  ['druid', 'друидка с призванными', ['fight', 'summon']],
];
for (const [hero, n, tabs] of HEROES) {
  test(`в окнах, открытых с вкладок, ничего не обрезано и всё под палец — ${n}`, { timeout: 600000 }, async () => {
    /** @type {string[]} */
    const bad = [];
    let opened = 0;
    for (const tab of tabs) { const r = await sweepTab(hero, tab, 2); bad.push(...r.bad); opened += r.opened; }
    assert.ok(opened >= tabs.length * 3, `обход открыл окна (${opened})`);
    assert.deepEqual([...new Set(bad)], [], 'находки в окнах (почините или, если это решение, внесите в ALLOW с причиной)');
  });
}

// Версия 2.0 (Алексей 2026-12-23: новая подача описаний на выбор в «Настройках»): те же окна открываются карточкой
// у нажатой плитки. Сканеры те же, исключения те же. Все герои в версии 2.0: APP_UI=2 node --test tests/ui/sweep-drawers.test.js
test('в окнах версии 2.0 ничего не обрезано и всё под палец — чародей 5 уровня', { timeout: 600000 }, async () => {
  /** @type {string[]} */
  const bad = [];
  let opened = 0;
  const tabs = ['char', 'fight', 'bag'];
  for (const tab of tabs) { const r = await sweepTab('', tab, 2, browser2); bad.push(...r.bad); opened += r.opened; }
  assert.ok(opened >= tabs.length * 3, `обход открыл окна (${opened})`);
  assert.deepEqual([...new Set(bad)], [], 'находки в окнах версии 2.0 (почините или, если это решение, внесите в ALLOW с причиной)');
});
