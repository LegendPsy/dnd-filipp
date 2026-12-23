// На экранах нет внутренних слов (Алексей 2026-12-14: вместо «Поток хаоса · до следующего броска» в «Действует сейчас»
// было «tides-of-chaos · осталось roll»). Обходит стенды героев: все вкладки, шторки плиток «Боя» и «Персонажа»,
// левую шторку бросков, включённое умение в «Действует сейчас», лоток. Падает, если в видимом тексте есть латиница
// (id, английское слово, единица вроде «min», «roll»). Разрешены только римские цифры кругов (I, II, III…) и значок «i» (описание блока).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const VIEW = { viewport: { width: 390, height: 844 }, hasTouch: true };

/** Латиница в видимом тексте страницы: [слово, строка, где]. @param {import('playwright').Page} page @param {string} where */
async function latin(page, where) {
  const found = await page.evaluate(() => {
    /** @type {string[]} */
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest('script, style, svg, [hidden]')) continue;
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = p.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const t = (n.textContent || '').replace(/«[A-Z]»/g, '');
      for (const m of t.matchAll(/[A-Za-z][A-Za-z0-9_.\-]*/g)) if (!/^([IVXLC]+|i)$/.test(m[0])) out.push(`«${m[0]}» в «${t.trim().slice(0, 70)}»`);
    }
    // подписи для чтения с экрана и подсказки полей тоже видит человек
    for (const e of document.querySelectorAll('[aria-label], [placeholder]')) {
      for (const a of ['aria-label', 'placeholder']) {
        const v = e.getAttribute(a) || '';
        const m = /[A-Za-z][A-Za-z0-9_.\-]*/.exec(v);
        if (m && !/^([IVXLC]+|i)$/.test(m[0])) out.push(`«${m[0]}» в ${a} «${v.slice(0, 70)}»`);
      }
    }
    return out;
  });
  return found.map((x) => `${where}: ${x}`);
}

/** @param {import('playwright').Page} page */
const swipeRight = (page) => page.evaluate(() => {
  const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
  const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
  t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
  t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
});

/** Закрыть открытую шторку. @param {import('playwright').Page} page */
async function closeDrawer(page) {
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.querySelectorAll('.drawer.is-open .drawer-x, .drawer-close').forEach((x) => /** @type {HTMLElement} */ (x).click()));
  await page.waitForTimeout(150);
}

const HEROES = ['', 'druid', 'wizard', 'paladin', 'ranger', 'familiar', 'drake', 'echo', 'storm', 'swash', 'evoker', 'monk20'];
const TABS = ['char', 'talk', 'fight', 'bag', 'gear', 'summon'];

test('нет латиницы: все вкладки героев стенда и шторки плиток', async () => {
  const bad = /** @type {string[]} */ ([]);
  for (const hero of HEROES) {
    for (const tab of TABS) {
      const page = await browser.newPage(VIEW);
      const errors = watchErrors(page);
      await page.goto(server.appUrl + `stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
      await waitReady(page);
      const where = `${hero || 'чародей'}/${tab}`;
      bad.push(...await latin(page, where));
      // плитки вкладки (хиты, КД, «Действует», ресурсы…) открывают шторки — их текст тоже
      if (tab === 'fight' || tab === 'char') {
        const n = await page.locator('.tile:visible').count();
        for (let i = 0; i < Math.min(n, 12); i++) {
          const t = page.locator('.tile:visible').nth(i);
          const name = (await t.innerText().catch(() => '')).split('\n')[0].slice(0, 20);
          await t.click({ timeout: 2000 }).catch(() => {});
          await page.waitForTimeout(150);
          bad.push(...await latin(page, `${where} › «${name}»`));
          await closeDrawer(page);
        }
      }
      assert.deepEqual(errors, [], where);
      await page.close();
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('нет латиницы: включённый «Поток хаоса» в шторке бросков, лотке и «Действует сейчас»', async () => {
  const page = await browser.newPage(VIEW);
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  await waitReady(page);
  await swipeRight(page);
  await page.locator('.side-layer.is-open').waitFor();
  const pill = page.locator('.side-act[data-act="tides-of-chaos"]');
  await page.locator('.s2-boosts').click();
  await page.waitForTimeout(600);
  await pill.click();
  await page.locator('.si-do').click();
  await page.locator('.side-act.is-armed[data-act="tides-of-chaos"]').waitFor();
  const bad = await latin(page, 'шторка бросков');
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(300, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(300)], changedTouches: [at(300)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(60)] }));
  });
  await page.waitForFunction(() => !document.querySelector('.side-layer.is-open'));
  // строка «Действует» и её шторка: имя умения и срок по-русски
  await page.locator('.ft-now').click();
  const act = page.locator('.ft-act').filter({ hasText: 'Поток хаоса' });
  await act.waitFor();
  assert.match(await act.innerText(), /Поток хаоса[\s\S]*до следующего броска/i);
  bad.push(...await latin(page, '«Действует сейчас»'));
  assert.deepEqual(errors, []);
  assert.deepEqual(bad, []);
  await page.close();
});
