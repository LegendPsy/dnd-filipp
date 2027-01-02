// ОДИН ЗНАК — ОДИН РИСУНОК (Алексей 2026-12-28: «в бою у нас один рисунок для них, а в правой шторке другой»).
// Скин может заменить знак кодом картинкой. Картинку он обязан класть на сам знак, а не на место, где знак стоит: правило на
// место забывает соседей. Проверка same-buttons этого не видит: она ходит по «Огранке», где рисунков нет, и сверяет кнопки с
// одной подписью, а у монет «Боя» и правой шторки подписи разные. Здесь лист надет по очереди в каждый скин, нарисованный целиком,
// и каждый знак обязан на всех экранах выглядеть одинаково.
// Упало: перенести рисунок в cover.css с места (.окно svg) на сам знак (svg[data-ic], .cost-action).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { openAt, play } from '../helpers/live.js';
import { DRAWN } from '../helpers/skin-screens.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { CELLS } from '../../engine/ui/sign-cells.js';
import { CLASS_SKINS } from '../../engine/ui/skin.js';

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

for (const skin of DRAWN) test(`${skin}: один знак на всех экранах нарисован одинаково`, async () => {
  const { ctx, page, errors } = await openAt(browser, server, WIZ20, 'fight', { viewport: { width: 402, height: 874 } });
  await page.evaluate(async (s) => { await (await import(new URL('../../engine/ui/skin.js', document.baseURI).href)).wearLook(s); }, skin);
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

test('у цельного скина ни одной пустой клетки: новый знак дорисован везде', async () => {
  // знак дописали в sign-cells.js, а на картинке скина под ним пусто: на листе знак пропал бы молча
  const page = await browser.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  const bad = await page.evaluate(async ({ cells, skins }) => {
    /** @type {string[]} */ const out = [];
    const { coverClass, loadSkins } = await import(new URL('../../engine/ui/skin.js', document.baseURI).href);
    await loadSkins(skins);
    for (const s of skins) {
      const e = document.body.appendChild(document.createElement('div'));
      e.className = coverClass(s);
      const css = getComputedStyle(e);
      if (css.getPropertyValue('--vec-ic').trim() !== '0') continue;
      for (const [sheet, { cols, rows, ids }] of Object.entries(cells)) {
        if (sheet === 'res' || sheet === 'marks') continue; // запасы и знаки на их месте у всех скинов одни
        const img = new Image();
        img.src = new URL(`../../skins/${s}/img/${sheet}.webp`, document.baseURI).href;
        await img.decode();
        const c = new OffscreenCanvas(img.width, img.height), g = /** @type {OffscreenCanvasRenderingContext2D} */ (c.getContext('2d', { willReadFrequently: true }));
        g.drawImage(img, 0, 0);
        const w = img.width / cols, h = img.height / rows;
        ids.forEach((id, i) => {
          if (cells.marks.ids.includes(id)) return; // рисуется с общей картинки, клетка скина ни к чему
          const d = g.getImageData(Math.round(i % cols * w), Math.round(Math.floor(i / cols) * h), Math.floor(w), Math.floor(h)).data;
          let n = 0;
          for (let k = 3; k < d.length; k += 4) if (d[k] > 60) n++;
          if (n < w * h * .03) out.push(`${s}/${sheet}: ${id}`);
        });
      }
      e.dataset.seen = '1';
    }
    return document.querySelectorAll('[data-seen]').length < 2 ? ['цельные скины не найдены'] : out;
  }, { cells: CELLS, skins: [...CLASS_SKINS] });
  assert.deepEqual(bad, []);
  await page.close();
});
