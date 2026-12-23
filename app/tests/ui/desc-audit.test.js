// Проверка на будущее (Алексей 2026-12-14: «найди, где ещё так же, исправь и сделай, чтобы в будущем такого не было»):
// любое значимое игровое название, у которого есть описание, нажимается. Обходит вкладки листа, боковые шторки,
// шторки, которые открываются кнопками вкладок, и лоток броска; ищет надписи, равные названию из словаря справки
// (engine/ui/desc.js descNames), которые стоят без возможности нажать. Нашлось — падает и пишет, где.
//
// Как починить: название ставить через descLink/nameNode (desc.js), текст — через sayMarked/markText.
// Заголовки разделов (h2, h3) не проверяются: «Языки» там раздел, а не заклинание.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch({ tray: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const PH = PHONES.find((p) => /Pixel/.test(p.name)) ?? PHONES[0];

/** Надписи-названия без нажатия в открытой шторке (или во всём листе). @param {{url: string, only?: string}} a */
const scan = async ({ url, only }) => {
  const m = await import(url);
  const idx = m.descNames();
  /** @type {string[]} */
  const res = [];
  const root = (only && document.querySelector(only)) || document.querySelector('.drawer-layer.is-open .drawer') || document.querySelector('.sheet');
  if (!root) return res;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = /** @type {Text} */ (w.currentNode);
    const s = (n.nodeValue || '').trim();
    if (!s) continue;
    const p = /** @type {HTMLElement} */ (n.parentElement);
    if (p.closest('button, [data-desc], [data-tip], [role=button], a, label, select, input, h2, h3, .drawer-head, .g2-cap, [hidden]')) continue; // .g2-cap — имя места («Щит»), а не заклинание
    const ref = idx.get(s.toLowerCase());
    if (ref) { res.push(`«${s}» (${ref}) в <${p.tagName.toLowerCase()} class="${p.className}">`); continue; }
    // источник внутри строки: «Откуда: Медведь.», «(Адское сопротивление)» — каждое имя должно нажиматься (2026-12-18)
    if (/(?:^|\s)(?:Откуда|Источник|Даёт|Дает|Уже в броске)\s*:\s*[А-ЯЁA-Z]/.test(s)) res.push(`источник простым текстом: «${s.slice(0, 60)}» в <${p.tagName.toLowerCase()} class="${p.className}">`);
  }
  // источник без описания: srcLinks (desc.js) метит его src-plain; без описания по природе только правка листа и призванный
  for (const e of root.querySelectorAll('.src-plain')) {
    if (e.closest('[hidden]') || ['over', 'creature'].includes(/** @type {HTMLElement} */ (e).dataset.kind || '')) continue;
    res.push(`источник без описания: «${(e.textContent || '').trim()}»`);
  }
  // подсвеченное слово (marks.js) тоже должно открываться (Алексей 2026-12-14: «единицы чародейства», «с помехой»)
  for (const e of root.querySelectorAll('.mk')) {
    if (e.closest('button, [data-desc], [data-tip], [hidden]') || e.matches('.mk-cnd0')) continue;
    res.push(`подсвечено, но не нажимается: «${(e.textContent || '').trim()}» <span class="${e.className}">`);
  }
  return res;
};

/**
 * Обойти вкладку: сама вкладка и шторки её первых кнопок.
 * @param {import('playwright').Page} page @param {string} where @param {string[]} bad
 */
async function walkTab(page, where, bad) {
  const url = server.appUrl + 'engine/ui/desc.js';
  for (const x of await page.evaluate(scan, { url })) bad.push(`${where}: ${x}`);
  // первые кнопки вкладки и все плитки, где лист пишет «Откуда» (Без броска: сопротивления, чувства — 2026-12-18)
  const btns = page.locator('.sheet-pane button:visible');
  const quiet = page.locator('.sheet-pane .p2-strip:visible');
  const n = Math.min(await btns.count(), 10);
  const all = [...Array(n).keys()].map((i) => btns.nth(i));
  for (let i = 0; i < await quiet.count(); i++) all.push(quiet.nth(i));
  for (const b of all) {
    const lbl = ((await b.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 30);
    await b.click({ timeout: 600, noWaitAfter: true }).catch(() => {});
    await page.waitForTimeout(60);
    if (await page.locator('.drawer-layer.is-open').count()) {
      for (const x of await page.evaluate(scan, { url })) bad.push(`${where} → «${lbl}»: ${x}`);
      await page.evaluate(() => /** @type {HTMLElement|null} */ (document.querySelector('.drawer-close'))?.click());
      await page.waitForFunction(() => !document.querySelector('.drawer-layer.is-open'), null, { timeout: 800 }).catch(() => {});
    }
    if (await page.locator('.r2-layer.is-open').count()) {
      await page.evaluate(() => /** @type {HTMLElement|null} */ (document.querySelector('.r2-done'))?.click());
      await page.waitForTimeout(300);
    }
  }
}

for (const [hero, tab] of [['', 'char'], ['', 'talk'], ['', 'fight'], ['', 'bag'], ['', 'gear'], ['druid', 'char'], ['druid', 'fight'], ['druid', 'summon']]) {
  test(`названия с описанием нажимаются: ${hero || 'чародей'} / ${tab} и шторки её кнопок`, { timeout: 120000 }, async () => {
    /** @type {string[]} */
    const bad = [];
    const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
    await ctx.addInitScript(() => { /** @type {any} */ (globalThis).APP_TRAY_OFF = true; });
    const page = await ctx.newPage();
    await page.goto(server.appUrl + `stand/sheet/?tab=${tab}${hero ? '&hero=' + hero : ''}`);
    assert.equal(await waitReady(page), '1');
    await walkTab(page, `${hero || 'чародей'}/${tab}`, bad);
    await ctx.close();
    assert.deepEqual([...new Set(bad)], [], 'названия без описания по нажатию');
  });
}

test('названия с описанием нажимаются: окно броска (что применить и «После броска можно»)', async () => {
  const ctx = await browser.newContext({ ...PH.options, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=talk&roll=self');
  assert.equal(await waitReady(page), '1');
  await page.evaluate(() => {
    const t = /** @type {Element} */ (document.elementFromPoint(40, 400));
    const at = (/** @type {number} */ x) => new Touch({ identifier: 1, target: t, clientX: x, clientY: 400 });
    t.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(40)], changedTouches: [at(40)] }));
    t.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(260)] }));
  });
  await page.locator('.side-layer.is-open').waitFor();
  const url = server.appUrl + 'engine/ui/desc.js';
  const bad = (await page.evaluate(scan, { url, only: '.side-layer' })).map((x) => `левая шторка: ${x}`);
  await page.locator('.side-r[data-skill="insight"]').click();
  await page.waitForFunction(() => /** @type {any} */ (window).APP_TRAY?.holding, null, { timeout: 8000 });
  bad.push(...(await page.evaluate(scan, { url, only: '.r2-zone' })).map((x) => `окно броска: ${x}`));
  assert.deepEqual(bad, []);
  await ctx.close();
});

// Все тексты словаря (умения, варианты, состояния, заклинания, черты, правила, расы, предыстории): каждое подсвеченное
// слово открывает объяснение — вид урона, правило, запас. Ловит дыры там, куда обход вкладок не дойдёт.
test('подсвеченное в любом тексте нажимается', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight');
  assert.equal(await waitReady(page), '1');
  const out = await page.evaluate(async (base) => {
    const mk = await import(base + 'engine/ui/marks.js');
    const mods = await Promise.all(['texts/ru/features/index.js', 'texts/ru/spells/index.js', 'texts/ru/rules.js', 'texts/ru/feats/index.js',
      'texts/ru/races/index.js', 'texts/ru/backgrounds/index.js', 'texts/ru/picks.js', 'texts/ru/words.js'].map((f) => import(base + f)));
    /** @type {string[]} */
    const texts = [];
    /** @param {unknown} v @param {number} d */
    const add = (v, d) => {
      if (typeof v === 'string') texts.push(v);
      else if (v && typeof v === 'object' && d < 3) for (const x of Object.values(v)) add(x, d + 1);
    };
    for (const m of mods) for (const v of Object.values(m)) if (v && typeof v === 'object') add(v, 0);
    const box = document.createElement('div');
    for (const t of texts) mk.markInto(box, t);
    /** @type {Record<string, string>} */
    const bad = {};
    for (const e of box.querySelectorAll('.mk')) {
      if (e.closest('[data-desc], [data-tip]') || e.matches('.mk-cnd0')) continue;
      bad[e.className] ||= (e.textContent || '').trim();
    }
    return { n: texts.length, bad };
  }, server.appUrl);
  assert.ok(out.n > 3000, 'тексты нашлись: ' + out.n);
  assert.deepEqual(out.bad, {}, 'подсвечено, но не нажимается (вид разметки: пример)');
  await ctx.close();
});
