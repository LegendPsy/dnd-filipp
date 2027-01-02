// Новый уровень нажатиями (окно engine/ui/level.js): открыть плюсом, пройти все шаги, взять. Общее для проверок окна
// (tests/ui/level.test.js) и обхода экранов (tests/ui/sweep-screens.test.js).

import { scanTouch, SCAN } from './touch.js';
import { scanLook, ALLOW } from './sweep.js';

/** @typedef {{kind: string, id: string, wait: boolean, go: string, title: string}} At где сейчас окно */

/** Где сейчас окно уровня. @param {import('playwright').Page} page @returns {Promise<At>} */
export const levelAt = (page) => page.evaluate(() => {
  const q = (/** @type {string} */ s) => /** @type {HTMLElement | null} */ (document.querySelector(s));
  const go = q('.lv-dock .lv-go') || q('.lv-dock .go');
  return {
    kind: q('.lv-page')?.dataset.kind || '', id: q('.st-node.is-now')?.dataset.step || (q('.lv-to.is-now') ? 'end' : ''),
    wait: !!go?.classList.contains('is-wait'), go: (go?.textContent || '').trim(), title: (q('.lv-title h2')?.textContent || '').trim(),
  };
});

/** Плитки списка меряют себя после кадра: подождать, пока лист уложится. @param {import('playwright').Page} page */
const settled = (page) => page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))); }));

/** Открыть окно плюсом в шапке «Персонажа». @param {import('playwright').Page} page */
export async function openLevel(page) {
  await page.locator('.lv-plus').click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  await page.waitForFunction(() => !document.querySelector('.lv-rim')); // оправа доросла
}

/**
 * Один ответ на шаге, где ещё не выбрано. want — какой вариант взять (id); нет — первый, что можно. Выполняется в странице.
 * @param {string | undefined} want @returns {string} что нажали, пусто — нажать нечего
 */
function answer(want) {
  const vis = (/** @type {Element} */ e) => e.getBoundingClientRect().height > 0 && !e.closest('[hidden]');
  const kind = /** @type {HTMLElement} */ (document.querySelector('.lv-page')).dataset.kind;
  const all = (/** @type {string} */ s) => /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll(s)]).filter((b) => vis(b) && !b.disabled);
  const list = [
    ...(kind === 'new' ? all('.lv-two .ft-card') : []),
    ...all('.lv-dock .lv-p1').filter((b) => !b.classList.contains('is-on')),
    ...all('.lv-page .lv-ab').filter((b) => !b.classList.contains('is-full')).sort((a, b) => Number(a.classList.contains('is-on')) - Number(b.classList.contains('is-on'))),
    ...all('.lv-page [data-id]').filter((b) => !b.classList.contains('is-on')),
    ...all('.lv-page .lv-fix'),
  ];
  const b = (want && list.find((x) => x.dataset.id === want || x.dataset.ab === want)) || list[0];
  b?.click();
  return b ? b.dataset.id || b.dataset.ab || (b.textContent || '').trim() : '';
}

/**
 * Пройти окно до «Взять N уровень» и взять. each — после каждого нового листа и после каждого ответа (снять, проверить).
 * @param {import('playwright').Page} page
 * @param {{each?: (at: At, how: 'open'|'done') => Promise<void>, want?: Record<string, string[]>, stop?: string, keep?: boolean, day?: boolean}} [o]
 *   want — что выбирать на шаге (id шага → id вариантов по порядку); stop — остановиться на этом шаге, не отвечая;
 *   keep — остановиться перед «Взять», не нажимая; day — окно «Подготовка заклинаний» после уровня оставить открытым
 * @returns {Promise<{no: string, path: string[]}>} no — почему застряли (пусто — уровень взят или дошли до stop)
 */
export async function walkLevel(page, o = {}) {
  /** @type {string[]} */
  const path = [];
  for (let i = 0; i < 60; i++) {
    let at = await levelAt(page);
    if (!at.kind) return { no: 'окна нет', path };
    path.push(at.id || at.kind);
    if (o.each) { await settled(page); await o.each(at, 'open'); }
    if (o.stop && at.id === o.stop) return { no: '', path };
    const want = [...(o.want?.[at.id] || [])];
    for (let k = 0; at.wait && k < 24; k++) {
      const was = await page.evaluate(() => document.querySelector('.lv-title')?.textContent);
      const did = await page.evaluate(answer, want.shift());
      if (!did) return { no: `«${at.title}»: нажать нечего, кнопка просит «${at.go}»`, path };
      at = await levelAt(page);
      if (await page.evaluate(() => document.querySelector('.lv-title')?.textContent) !== was) break; // ушли на другой лист
    }
    if (at.wait) { if (path.length > 50) return { no: `«${at.title}»: ходим по кругу`, path }; continue; }
    if (o.each) { await settled(page); await o.each(at, 'done'); }
    if (o.keep && /^Взять/.test(at.go)) return { no: '', path };
    await page.locator('.lv-dock .lv-go').click();
    if (/^Взять/.test(at.go)) {
      await page.locator('.lv-layer').waitFor({ state: 'hidden' });
      // пришёл класс, который готовит заклинания: лист сразу зовёт собрать первый день. Проверка не о нём — закрываем, как игрок крестиком
      const day = page.locator('.drawer.is-in', { hasText: 'Подготовка заклинаний' });
      if (!o.day && await day.count()) { await day.getByLabel('Закрыть').click(); await page.locator('.drawer-layer.is-open').waitFor({ state: 'hidden' }); }
      return { no: '', path };
    }
  }
  return { no: 'слишком много шагов', path };
}

/**
 * Что не так на экране сейчас: срезано, вылезло, мелко, не под палец, внутренние слова. У края прокрутки слово видно
 * наполовину, и это не ошибка: находка считается, если осталась и после небольшого сдвига листа.
 * @param {import('playwright').Page} page @param {string} [body] что прокручивается @returns {Promise<string[]>}
 */
export async function lookAt(page, body = '.lv-body') {
  const scan = async () => [...await page.evaluate(scanLook), ...await page.evaluate(scanTouch, SCAN)]
    .filter((x) => !ALLOW.some(([k, re]) => k === x.kind && /** @type {RegExp} */ (re).test(x.sel)))
    .map((x) => `${x.kind} | ${x.sel}: «${x.text}» ${x.v}`);
  const key = (/** @type {string} */ t) => t.slice(0, t.lastIndexOf('»'));
  const move = (/** @type {number} */ d) => page.evaluate(([sel, d]) => {
    const e = [...document.querySelectorAll(/** @type {string} */ (sel))].pop();
    if (e) e.scrollTop += Number(d) * (e.scrollTop + e.clientHeight + 70 > e.scrollHeight ? -1 : 1);
  }, /** @type {[string, number]} */ ([body, d]));
  let bad = [...new Set(await scan())];
  for (const d of [30, 30]) {
    if (!bad.length) break;
    await move(d);
    const now = new Set((await scan()).map(key));
    bad = bad.filter((x) => now.has(key(x)));
  }
  return bad;
}
