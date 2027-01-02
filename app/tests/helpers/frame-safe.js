// Слова и знаки внутри рамы (Алексей 2027-01-01): сканер для tests/ui/frame-safe.test.js, выполняется в странице.
/* eslint-disable */
// @ts-nocheck

/**
 * Каждая деталь открытых слоёв (нет открытых: листа), у которой рама рисунком: насколько её слова и знаки отстоят от края и сколько просит рама
 * (--fx с боков, --fy сверху и снизу; cover.css, «ОТСТУП ОТ КРОМКИ»).
 * @param {number} slack на сколько точек можно ближе: буквы не заполняют свою строку до краёв
 */
export function scanFrames(slack) {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const layers = [...document.querySelectorAll('.r2-layer.is-open, .drawer-layer.is-open, .side-layer.is-open, .mg-layer.is-open, .party-layer.is-open, .lv-layer.is-open')].filter(vis);
  const roots = layers.length ? layers : [document.querySelector('.sheet') || document.body];
  // у половинки раму несёт пластинка под ней
  const framed = (e) => getComputedStyle(e).borderImageSource !== 'none' || e.matches('.mode-sw-b');
  const near = [];
  let seen = 0;
  for (const e of new Set(roots.flatMap((x) => [...x.querySelectorAll('*')]))) {
    // поле «Боя»: медальон нарочно стоит на его углу
    if (e.matches('.ft-cls, .ft-field') || !vis(e) || !framed(e)) continue;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e), fx = parseFloat(cs.getPropertyValue('--fx')) || 0, fy = parseFloat(cs.getPropertyValue('--fy')) || 0;
    if (r.width < 20 || r.height < 16 || (!fx && !fy)) continue;
    seen++;
    const gap = { left: 1e3, right: 1e3, top: 1e3, bottom: 1e3 }, who = {};
    const w = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentElement;
      let inner = false;
      for (let q = p; q && q !== e; q = q.parentElement) if (framed(q) && q.getBoundingClientRect().width >= 20) inner = true;
      if (inner) continue;
      let boxes;
      if (n.nodeType === 3) {
        if (!n.data.trim() || !vis(p)) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const size = parseFloat(getComputedStyle(p).fontSize);
        boxes = [...range.getClientRects()].map((c) => { const air = (c.height - size * 0.95) / 2; return { left: c.left, right: c.right, top: c.top + air, bottom: c.bottom - air }; });
      } else if (n.matches('svg, img, .pip, .i-b, .prof, .tk-lvl, .ft-conc') && vis(n)) boxes = [n.getBoundingClientRect()];
      else continue;
      const name = n.nodeType === 3 ? n.data.trim().slice(0, 24) : `знак ${n.getAttribute('class') || n.tagName}`;
      for (const c of boxes) for (const [k, v] of [['left', c.left - r.left], ['right', r.right - c.right], ['top', c.top - r.top], ['bottom', r.bottom - c.bottom]]) if (v < gap[k]) { gap[k] = v; who[k] = name; }
    }
    const bad = Object.keys(gap).filter((k) => gap[k] < (/left|right/.test(k) ? fx : fy) - slack);
    if (bad.length) near.push(`.${String(e.className).trim().split(/\s+/).slice(0, 3).join('.')} ${Math.round(r.width)}×${Math.round(r.height)}: ${bad.map((k) => `${k} ${gap[k].toFixed(1)} из ${/left|right/.test(k) ? fx : fy}, «${who[k]}»`).join('; ')}`);
  }
  return { seen, near: [...new Set(near)] };
}
