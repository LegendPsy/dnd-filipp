// ОДИН ЗНАК — ОДИН РИСУНОК (Алексей 2026-12-28: «в бою у нас один рисунок для них, а в правой шторке другой»).
// Скин может заменить знак кодом картинкой. Картинку он обязан класть на сам знак, а не на место, где знак стоит: правило на
// место забывает соседей. Проверка same-buttons этого не видит: она ходит по «Огранке», где рисунков нет, и сверяет кнопки с
// одной подписью, а у монет «Боя» и правой шторки подписи разные. Здесь лист надет в «Карнавале», единственном скине с нарисованными
// знаками, и каждый знак обязан на всех экранах выглядеть одинаково.
// Упало: перенести рисунок в cover.css с места (.окно svg) на сам знак (svg[data-ic], .cost-action).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play } from '../helpers/live.js';
import { WIZ20 } from '../../samples/wiz20.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Все видимые знаки: имя → чем нарисован. @param {import('playwright').Page} page @returns {Promise<[string, string, string][]>} */
const read = (page) => page.evaluate(() => [...document.querySelectorAll('svg[data-ic], svg[data-cls], .cost, .hp-seal, .insp-star, .rest-moon')]
  .filter((n) => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden').map((n) => {
    const s = getComputedStyle(n), d = /** @type {HTMLElement} */ (n).dataset;
    const k = d.ic ? `знак ${d.ic}` : d.cls ? `класс ${d.cls}` : String(n.getAttribute('class')).split(' ').filter((c) => !c.startsWith('is-')).join('.');
    const pic = [...s.backgroundImage.matchAll(/img\/([^"')]+)/g)].map((m) => m[1]).join(' + ');
    // рисунок кодом поверх картинки или знак, который кто-то погасил целиком
    const kid = n.tagName === 'svg' && n.firstElementChild ? getComputedStyle(n.firstElementChild).opacity !== '0' : false;
    return /** @type {[string, string, string]} */ ([k, s.opacity === '0' ? 'погашен' : pic ? pic + (kid ? ' и код поверх' : '') : 'кодом', String(n.parentElement?.getAttribute('class')).split(' ')[0]]);
  }));

test('«Карнавал»: один знак на всех экранах нарисован одинаково', async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight', { viewport: { width: 402, height: 874 } });
  await page.evaluate(async () => { await (await import(new URL('../../engine/ui/skin.js', document.baseURI).href)).wearSkin('carnival'); });
  /** @type {Map<string, Map<string, string>>} */ const all = new Map();
  const look = async (/** @type {string} */ where) => {
    await page.waitForTimeout(350);
    for (const [k, how, box] of await read(page)) { const m = all.get(k) || all.set(k, new Map()).get(k); if (!m?.has(how)) m?.set(how, `${where} .${box}`); }
  };
  const sheet = (/** @type {string} */ code) => page.evaluate((c) => { new Function('A', c)(/** @type {any} */ (window).APP_SHEET); }, code);
  for (const t of ['char', 'talk', 'bag', 'gear', 'party', 'fight']) { await sheet(`A.ctx.go('${t}')`); await look(t); }
  for (const sel of ['.hp-seal', '.vit-ac', '.rest-moon', '.ch-who', '.ft-gear', '.hero-top .ft-help', '.ft-basic', '.foot-stocks', '.ft-gem[data-gem="bonus"]']) {
    await sheet(`document.querySelector('${sel}').click()`);
    await look(`окно ${sel}`);
    await sheet('A.ctx.drawer.hide()');
    await page.waitForTimeout(350);
  }
  for (const s of ['side', 'magic']) { await sheet(`A.${s}.open()`); await look(`шторка ${s}`); await sheet(`A.${s}.close()`); await page.waitForTimeout(400); }
  // потраченная монета: тот же рисунок, только погасший
  await play(page, [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'turn.end' }]);
  await look('чужой ход');
  const two = [...all].filter(([, m]) => m.size > 1).map(([k, m]) => `${k}: ${[...m].map(([how, at]) => `${how} (${at})`).join(' ≠ ')}`);
  assert.deepEqual(two, [], 'рисунок положен на место, а не на знак');
  assert.match([...(all.get('cost.cost-action')?.keys() || [])].join(), /gem-action/, 'монеты «Боя» и правой шторки осмотрены');
  assert.deepEqual(errors, []);
  await ctx.close();
});
