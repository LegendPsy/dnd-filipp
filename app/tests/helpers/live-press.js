// Живые эффекты: нажать дело так, как нажимает игрок, и сказать, какой эффект играл. Команды ядра обходят нажатие, и молчащая плитка
// через них не видна.

/**
 * Нажать плитку пальцем и пройти окна до конца, ничего не подсказывая ядру. Возвращает, какой эффект играл.
 * @param {import('playwright').Page} page @param {import('playwright').Locator} tile @param {string[]} steps кнопки, которыми игрок доводит дело до конца, по порядку важности; «1:Огонь» — выбор в окне, его нажимают один раз
 */
export async function press(page, tile, steps) {
  const left = [...steps];
  await tile.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const w = /** @type {any} */ (window); w.SEEN = [];
    // кубики падают ровно: единица на к20 увела бы в промах
    let k = 0; const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; };
    const tick = () => {
      const fx = document.querySelector('.live-fx'), sheet = /** @type {HTMLElement} */ (document.querySelector('.sheet'));
      if (fx) { const n = fx.classList.contains('is-panel') ? 'шторка' : sheet.dataset.live || '?'; if (!w.SEEN.includes(n)) w.SEEN.push(n); }
      for (const c of /** @type {NodeListOf<HTMLCanvasElement>} */ (document.querySelectorAll('canvas.r2-fx'))) if (c.width && !c.closest('.live-fx') && !w.SEEN.includes('кубики')) { const g = /** @type {CanvasRenderingContext2D} */ (Object.assign(document.createElement('canvas'), { width: 24, height: 24 }).getContext('2d')); g.drawImage(c, 0, 0, 24, 24); if (g.getImageData(0, 0, 24, 24).data.some((v, j) => j % 4 === 3 && v > 40)) w.SEEN.push('кубики'); }
      requestAnimationFrame(tick);
    };
    tick();
  });
  await tile.click();
  for (let i = 0, quiet = 0; i < 60 && quiet < 7; i++) {
    await page.waitForTimeout(300);
    const got = await page.evaluate((steps) => {
      const top = [...document.querySelectorAll('.app-notice:not(.is-off), .r2-layer:not([hidden]), .drawer-layer:not([hidden])')].filter((n) => n.getClientRects().length);
      const btns = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('.sheet button')]).filter((n) => { const r = n.getBoundingClientRect(); return !n.disabled && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && n.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
      // окно ждёт, пока слова назовут мастеру (число без кубиков): «Использовать» уже погасла, игрок закрывает его крестиком
      const x = document.querySelector('.drawer-layer:not([hidden]) [data-more="эти слова говорят мастеру"]') && btns.find((n) => n.matches('.drawer-close'));
      if (x) { const r = x.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }
      for (const s of steps) { const n = btns.find((x) => (x.textContent || '').trim().replace(/\u00ad/g, '').startsWith(s.replace('1:', '')) && !x.closest('.sheet-pane .ft-card[data-tile], .mg-layer .ft-card:is([data-act], [data-spell])') && (s[1] !== ':' || !x.closest('.mg-layer'))); if (n) { const r = n.getBoundingClientRect(); return { s, x: r.x + r.width / 2, y: r.y + r.height / 2 }; } }
      const w = /** @type {any} */ (window); if (w.SEEN.some((/** @type {string} */ x) => x !== 'кубики') && !document.querySelector('.live-fx')) return { done: true };
      return { open: top.length };
    }, left);
    if (got.done) break; // сцена сыграла и кончилась
    if (got.x !== undefined && got.y !== undefined) { quiet = 0; if (got.s?.startsWith('1:')) left.splice(left.indexOf(got.s), 1); await page.mouse.click(got.x, got.y); } else quiet = got.open ? 0 : quiet + 1;
  }
  return page.evaluate(() => /** @type {any} */ (window).SEEN);
}
