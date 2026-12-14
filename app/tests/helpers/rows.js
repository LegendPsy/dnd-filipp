// Ровные ряды (Алексей 2026-12-14: «кнопки стоят неровно, одна съехала ниже»). Ищет на открытом экране ряды,
// где кнопки и поля стоят бок о бок, и сообщает те, у которых верх или низ разъехались больше чем на 1,5 точки.
// Ряд — дети одного родителя (flex в строку или grid), которые не заходят друг на друга по ширине и по высоте
// перекрываются хотя бы наполовину. Поверх наложенные детали (position: absolute/fixed) рядом не считаются.
// Ещё ряд .ctl-row не должен вылезать за край экрана. Где разная высота задумана (закладки-ленты: открытая длиннее),
// у ряда атрибут data-row-free с причиной.

/** @typedef {{ parent: string, kids: string[], dt: number, db: number }} BadRow */

/** Выполняется в странице. @returns {BadRow[]} */
export function scanRows() {
  const vis = (/** @type {Element} */ e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden], [inert]');
  };
  const CTL = 'button, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]), select, textarea, a[href], [role=button]';
  /** @type {BadRow[]} */
  const bad = [];
  for (const p of document.querySelectorAll('*')) {
    const s = getComputedStyle(p);
    if (!/flex|grid/.test(s.display)) continue;
    if (/flex/.test(s.display) && /column/.test(s.flexDirection)) continue;
    if (p.closest('[data-row-free]')) continue; // разная длина задумана (data-row-free: почему)
    const kids = [...p.children].filter((k) => k.matches(CTL) && vis(k) && !/absolute|fixed/.test(getComputedStyle(k).position));
    if (kids.length < 2) continue;
    const rs = kids.map((k) => ({ k, r: k.getBoundingClientRect() }));
    const used = new Set();
    for (let i = 0; i < rs.length; i++) {
      if (used.has(i)) continue;
      const row = [rs[i]];
      used.add(i);
      for (let j = i + 1; j < rs.length; j++) {
        if (used.has(j)) continue;
        const a = rs[i].r, b = rs[j].r;
        const ov = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        const hov = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        if (hov <= 0 && ov >= 0.5 * Math.min(a.height, b.height)) { row.push(rs[j]); used.add(j); }
      }
      if (row.length < 2) continue;
      const tops = row.map((x) => x.r.top), bots = row.map((x) => x.r.bottom);
      const dt = Math.max(...tops) - Math.min(...tops), db = Math.max(...bots) - Math.min(...bots);
      if (dt > 1.5 || db > 1.5) {
        bad.push({
          parent: String(p.className || p.tagName),
          kids: row.map((x) => `${x.k.tagName.toLowerCase()}.${String(x.k.className).trim().replace(/\s+/g, '.')} «${(x.k.textContent || /** @type {HTMLInputElement} */ (x.k).placeholder || '').trim().slice(0, 24)}» ${Math.round(x.r.top)}–${Math.round(x.r.bottom)}`),
          dt: Math.round(dt), db: Math.round(db),
        });
      }
    }
  }
  // ряд не вылезает за край экрана (широкая кнопка не должна раздвигать шторку вбок)
  for (const r of document.querySelectorAll('.ctl-row')) {
    if (!vis(r)) continue;
    const b = r.getBoundingClientRect();
    if (b.right > innerWidth + 0.5 || b.left < -0.5) bad.push({ parent: String(r.className), kids: [`вылез за край экрана: ${Math.round(b.left)}–${Math.round(b.right)} при ширине ${innerWidth}`], dt: 0, db: 0 });
  }
  return bad;
}

/** Неровные ряды на странице. @param {import('playwright').Page} page */
export const badRows = (page) => page.evaluate(scanRows);
