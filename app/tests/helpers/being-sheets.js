// Лист каждого существа на узком телефоне: вкладка «Призванные», список существ, по одному. Общее для существ обоих годов
// (tests/ui/summon2.test.js, tests/ui/summon-24.test.js).
import { badTouch } from './touch.js';
import { scanLook } from './sweep.js';

/** Нажать (мимо движения шторки). @param {import('playwright').Page} page @param {string} sel @param {number} [i] */
const tap = async (page, sel, i = 0) => { const l = page.locator(sel).nth(i); await l.waitFor({ state: 'attached', timeout: 8000 }); await l.evaluate((/** @type {HTMLElement} */ e) => e.click()); };

/**
 * Пройти листы существ ids и собрать нарушения: обрезано, мелко, не под палец, низ уехал, «Отозвать» не видно.
 * @param {string[]} ids @param {(part: string[], go: (page: import('playwright').Page) => Promise<void>) => Promise<void>} open открыть вкладку с этими существами
 * @returns {Promise<{bad: string[], seen: number}>}
 */
export async function beingSheets(ids, open) {
  // по сорок за раз: так быстрее, чем все разом (лист героя считается заново на каждое нажатие)
  /** @type {string[][]} */ const parts = [];
  for (let i = 0; i < ids.length; i += 40) parts.push(ids.slice(i, i + 40));
  /** @type {string[]} */ const bad = [];
  let seen = 0;
  // по двое разом: иначе на всех уходит две минуты
  const one = async (/** @type {string[]} */ part) => {
    await open(part, async (page) => {
      for (let i = 0; i < part.length; i++) {
        await tap(page, '.sm2-tabs .sm2-more');
        await tap(page, '.drawer .sm2-wide', i);
        await page.waitForFunction((uid) => document.querySelector('.sm2')?.getAttribute('data-uid') === uid && !document.querySelector('.drawer-layer:not([hidden])'), `t${i + 1}`); // список ушёл совсем: пока он виден, кнопки под ним не проверяются
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const id = part[i];
        const look = await page.evaluate(scanLook);
        const touch = await badTouch(page);
        for (const x of [...look, ...touch]) bad.push(`${id}: ${x.kind} ${x.sel} «${x.text}» ${x.v}`);
        const fit = await page.evaluate(() => {
          const foot = /** @type {Element} */ (document.querySelector('.sm2-foot')).getBoundingClientRect();
          const bar = /** @type {Element} */ (document.querySelector('.tabbar')).getBoundingClientRect();
          const mid = /** @type {Element} */ (document.querySelector('.sm2-mid')).getBoundingClientRect();
          const back = /** @type {Element} */ (document.querySelector('.sm2-recall')).getBoundingClientRect();
          return { foot: foot.bottom <= bar.top + 1 && foot.height >= 44, mid: Math.round(mid.height), back: back.height >= 44 && back.top >= 0 && back.bottom < mid.top + 1 };
        });
        if (!fit.foot) bad.push(`${id}: низ листа уехал под вкладки`);
        if (!fit.back) bad.push(`${id}: «Отозвать существо» не на виду`);
        if (fit.mid < 96) bad.push(`${id}: на дела осталось ${fit.mid} точек`);
        seen++;
      }
    });
  };
  await Promise.all([0, 1].map(async () => { for (let p = parts.shift(); p; p = parts.shift()) await one(p); }));
  return { bad, seen };
}
