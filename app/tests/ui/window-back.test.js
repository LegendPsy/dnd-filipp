// «Назад» в каждом окне (Алексей 2026-12-23: «приложение должно запоминать, что было перед этим… и так на каждом окошке,
// на каждой вкладочке, чтобы везде»). Правило живёт в одном месте (engine/ui/drawer.js), а проверка обходит все переходы:
// открывает каждое окно экрана, нажимает в нём всё, и если открылось другое окно, а с героем ничего не случилось,
// строка «‹ откуда пришли» возвращает ту же страницу с той же прокруткой.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { crawlWindows } from '../helpers/window-back.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const SE = PHONES[1];

/** @type {[string, string, string[]][]} герой стенда, кто это, экраны */
const HEROES = [
  ['', 'чародей', ['char', 'talk', 'fight', 'bag', 'gear', 'party', 'side', 'magic']],
  ['hoard', 'волшебник с большой сумкой', ['char', 'fight', 'bag', 'gear', 'magic']],
  ['druid', 'друидка с призванными', ['char', 'fight', 'summon', 'side', 'magic']],
  ['art20', 'изобретатель', ['char', 'fight', 'magic']],
  ['berserk', 'варвар', ['char', 'fight', 'side']],
];

test('его путь: «Что это?» → «Инициатива» → назад к «Как читать броски», на то же место; крестик закрывает всё', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.side.open());
  await page.locator('.side-layer.is-open').waitFor();
  await page.waitForTimeout(350);
  await page.locator('.s2-foot button', { hasText: 'Что это?' }).tap();
  const title = page.locator('.drawer-title'), up = page.locator('.drawer .drawer-up');
  await page.locator('.drawer.is-in').waitFor();
  assert.equal(await up.isVisible(), false, 'на первом окне возвращаться некуда');
  await page.locator('.s2-row', { hasText: 'Инициатива' }).tap();
  assert.equal(await title.textContent(), 'Инициатива');
  assert.equal(await up.textContent(), 'Как читать броски');
  assert.equal(await up.getAttribute('aria-label'), 'Назад: Как читать броски');
  await page.waitForTimeout(500);
  await up.tap();
  assert.equal(await title.textContent(), 'Как читать броски');
  await page.waitForTimeout(300);
  await page.locator('.s2-row', { hasText: 'Телесная мощь' }).tap();
  await page.waitForTimeout(300);
  await page.locator('.drawer-close').tap();
  await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.drawer-layer')).hidden);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('правило истории: чтение по кругу идёт шагами, сделанное дело историю не держит, вернулись — числа свежие', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const log = await page.evaluate(async () => {
    const { createDrawer } = await import(new URL('../../engine/ui/drawer.js', document.baseURI).href);
    const host = document.createElement('div');
    document.body.append(host);
    const d = createDrawer(host);
    const own = { hero: { n: 1 }, drawer: d };
    d.bind(own);
    const out = [];
    const q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (host.querySelector(s));
    const say = () => out.push(`${d.title} ${d.depth}`);
    /** @param {string} t @param {() => void} go @param {any} [o] */
    const page = (t, go, o) => ({ title: t, body: (/** @type {HTMLElement} */ b) => { const x = document.createElement('button'); x.className = 'x'; x.textContent = String(own.hero.n); x.onclick = go; b.append(x); }, ...o });
    // справка по кругу
    d.show(page('А', () => d.push(page('Б', () => d.push(page('А', () => {}, { read: true })), { read: true })), { read: true }));
    q('.x').click(); q('.x').click(); say();
    d.back(); say();
    d.back(); say();
    d.hide();
    // дело сделано: вопрос заменяется итогом
    d.show(page('Вопрос', () => { own.hero = { n: 2 }; d.show(page('Итог', () => {})); }));
    q('.x').click(); say();
    d.hide();
    // список → вещь → потратили → назад: в списке уже новое число
    d.show(page('Список', () => d.show(page('Вещь', () => { own.hero = { n: 3 }; }))));
    q('.x').click(); say();
    q('.x').click();
    d.back(); say();
    out.push(/** @type {string} */ (q('.x').textContent));
    // открыло не нажатие (итог пришёл сам) — без шага
    await new Promise((ok) => setTimeout(ok, 1300));
    d.show(page('Само', () => {})); say();
    return out;
  });
  assert.deepEqual(log, ['А 2', 'Б 1', 'А 0', 'Итог 0', 'Вещь 1', 'Список 0', '3', 'Само 0']);
  await ctx.close();
});

test('рамка вокруг нажатой плитки обводит всю плитку, а не сжатую под пальцем', async () => {
  const ctx = await browser.newContext(SE.options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400); // раскладка подогнана под экран
  const b = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.p2-cell')).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); });
  await page.mouse.move(b[0] + b[2] / 2, b[1] + b[3] / 2);
  await page.mouse.down();
  await page.waitForTimeout(150); // палец лежит: плитка сжалась
  await page.mouse.up();
  await page.locator('.card-spot').waitFor({ state: 'attached' });
  const s = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.card-spot')).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); });
  s.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= 1, `рамка ${s} вокруг плитки ${b}`));
  await ctx.close();
});

describe('из любого окна можно вернуться туда, откуда пришли', { concurrency: 3 }, () => {
  for (const [hero, n, screens] of HEROES) {
    for (const screen of screens) {
      test(`${n}: ${screen}`, { timeout: 600000 }, async (t) => {
        const ctx = await browser.newContext({ ...SE.options, reducedMotion: 'reduce' });
        const page = await ctx.newPage();
        const errors = watchErrors(page);
        const tab = screen === 'side' || screen === 'magic' ? 'fight' : screen;
        const sum = { opened: 0, steps: 0, bad: /** @type {string[]} */ ([]), closed: /** @type {string[]} */ ([]), replaced: /** @type {string[]} */ ([]) };
        /** @type {any} */
        let at = { know: [], deep: [], done: [], a: null };
        for (let i = 0; i < 400; i++) {
          await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
          assert.equal(await waitReady(page), '1');
          const r = await page.evaluate(crawlWindows, { screen, per: 2, at });
          sum.opened += r.opened; sum.steps += r.steps;
          sum.bad.push(...r.bad); sum.closed.push(...r.closed); sum.replaced.push(...r.replaced);
          if (!r.more) break;
          at = r.at;
        }
        t.diagnostic(`окон ${sum.opened}, шагов вглубь и назад ${sum.steps}`);
        if (process.env.BACK_LOG) console.log(JSON.stringify({ hero, screen, ...sum }, null, 1));
        await ctx.close();
        assert.deepEqual(sum.bad, []);
        assert.deepEqual(errors, []);
        assert.ok(sum.opened > 0, 'обход открыл окна');
      });
    }
  }
});
