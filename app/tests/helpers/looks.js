// Вид кнопок (Алексей 2026-12-23: «если есть кнопка, она везде должна быть одинаковая»): обход вкладок и окон, который
// записывает вид каждой нажимаемой детали. Сравнивает tests/ui/same-buttons.test.js. Обход идёт по тому, что есть на
// экране, а не по списку кнопок: новая кнопка и новое окно попадают под проверку сами.
/* eslint-disable */
// @ts-nocheck

/**
 * Ставится до загрузки страницы: окна встают сразу, без движения (мерим вид, а не путь к нему). Переходы выключены
 * совсем: со временем в 1 мс они включились бы у всех деталей, и подгонка подписей мерила бы прежний вид.
 */
export function still() {
  addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = '*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;transition:none!important}';
    document.head.append(s);
  });
}

/**
 * Верхний слой экрана и вид всего нажимаемого в нём. tap — номер детали, на которую нажать (тогда вернётся её точка).
 * Слово-ссылка внутри текста (строчный элемент без рамки) кнопкой не считается: её размер задаёт текст вокруг.
 * @param {{tap?: number}} [o]
 */
export function readButtons(o = {}) {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert]'); };
  const LAYERS = [['вопрос', '.app-notice'], ['бросок', '.r2-layer.is-open'], ['окно', '.drawer-layer.is-open'], ['окно уровня', '.lv-layer.is-open'], ['левая шторка', '.side-layer.is-open'], ['правая шторка', '.mg-layer.is-open'], ['партия', '.party-layer.is-open']];
  let scope = 'вкладка', root = document.querySelector('.sheet') || document.body;
  for (const [k, sel] of LAYERS) {
    const all = [...document.querySelectorAll(sel)].filter(vis);
    if (!all.length) continue;
    scope = k; root = all[all.length - 1];
    if (k === 'окно') { const ds = root.querySelectorAll('.drawer'); if (ds.length) root = ds[ds.length - 1]; }
    break;
  }
  const els = [...root.querySelectorAll('button, a[href], [role=button], [role=tab], summary')].filter(vis);
  if (o.tap !== undefined) {
    const e = els[o.tap];
    if (!e) return null;
    e.scrollIntoView({ block: 'center', inline: 'center' });
    // середину плашки с метками занимает метка, у неё своё окно: саму плашку нажимают за подпись
    const r = (e.matches('.tag-p') && e.querySelector('.tag-l') || e).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  const hash = (s) => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) | 0; return (x >>> 0).toString(36); };
  const px = (v) => Math.round(parseFloat(v) * 10) / 10;
  // Пустое место по бокам главной кнопки: идём от неё вверх до края окна, пока рядом на той же высоте никого нет.
  // Поля самих рамок не считаются. Сосед есть — смотрим место до него.
  const sideRoom = (e) => {
    let most = 0;
    for (let c = e; c !== root && c.parentElement; c = c.parentElement) {
      const p = c.parentElement, r = c.getBoundingClientRect(), b = p.getBoundingClientRect(), s = getComputedStyle(p);
      if (s.display === 'contents') continue;
      let left = b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), right = b.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight), near = false;
      for (const o of p.children) {
        if (o === c || !vis(o) || /absolute|fixed/.test(getComputedStyle(o).position)) continue;
        const q = o.getBoundingClientRect();
        if (Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) < 4) continue;
        near = true;
        if (q.right <= r.left + 1) left = Math.max(left, q.right); else if (q.left >= r.right - 1) right = Math.min(right, q.left);
      }
      most = Math.max(most, Math.round(r.left - left + right - r.right));
      if (near) return { near, most };
    }
    return { near: false, most };
  };
  const buttons = [];
  els.forEach((e, i) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (s.display === 'inline' || (s.display.startsWith('inline') && e.closest('p') && !px(s.borderTopWidth))) return;
    const leaves = [];
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) { const t = n.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(); if (t && vis(n.parentElement)) leaves.push([t, n.parentElement]); }
    const main = leaves.find(([t]) => /[А-Яа-яЁё]{2,}/.test(t));
    const ms = getComputedStyle((main || leaves[0] || [0, e])[1]);
    const svgs = [...e.querySelectorAll('svg')].filter((v) => vis(v) && !v.closest('.pip, .cost, .rs-cost, .ft-card-h')).map((v) => hash(v.innerHTML.replace(/(id="|url\(#)([a-z]+)\d+/gi, '$1$2'))); // имена заливок у каждого рисунка свои
    const state = [e.disabled ? 'выключена' : '', e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' ? 'выбрана' : '', ...[...e.classList].filter((c) => /^(is|has)-/.test(c)).sort()].filter(Boolean).join(' ');
    buttons.push({
      i, state, knob: e.dataset.knob || '', tile: e.dataset.tile || '',
      label: main ? main[0] : 'знак ' + (leaves.map((l) => l[0]).join(' ') || svgs.join(' ') || e.getAttribute('aria-label') || '?'),
      // имя само подобрало себе шрифт под ширину плитки (place.js wholeWords, kit.js twoLines)
      fit: !!(main && main[1].style.fontSize),
      say: e.getAttribute('aria-label') || '', text: leaves.map((l) => l[0]).join(' | ').slice(0, 90),
      cls: [...e.classList].filter((c) => !/^(is|has)-/.test(c)).join('.'),
      // где стоит: классы трёх рамок вокруг
      inn: [e.parentElement, e.parentElement?.parentElement, e.parentElement?.parentElement?.parentElement].map((x) => x?.className || '').join(' '),
      room: e.matches('.go:not(.go-soft)') ? sideRoom(e) : null,
      w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left),
      look: {
        'высота': Math.round(r.height), 'скругление': s.borderRadius, 'рамка': px(s.borderTopWidth) ? `${px(s.borderTopWidth)} ${s.borderTopStyle} ${s.borderTopColor}` : 'нет',
        'заливка': s.backgroundColor + (s.backgroundImage === 'none' ? '' : ' ' + s.backgroundImage), 'шрифт': `${px(ms.fontSize)} ${ms.fontWeight} ${ms.fontFamily.split(',')[0]}`, 'цвет': ms.color, 'значок': svgs.join(' ') || 'нет',
      },
    });
  });
  // кнопки, которые видны под окном: одно и то же дело не показывают двумя кнопками на одном экране
  const under = scope === 'вкладка' ? [] : [...document.querySelectorAll('.sheet [data-knob]')].filter((e) => vis(e) && !root.contains(e)).map((e) => e.dataset.knob);
  // у окошка-вопроса свои название и строка под ним (ui/ask-box.js): без них все вопросы казались бы одним окном
  return { scope, title: (root.querySelector('.drawer-title, h2, .app-notice-q')?.textContent || '').trim(), sub: (root.querySelector('.drawer-sub, .app-notice-s')?.textContent || '').trim(), buttons, under };
}

/** Подпись без чисел и знаков: «Рывок 30 футов ›» и «Рывок» — одна кнопка. @param {string} s */
export const keyOf = (s) => (s.startsWith('знак ') ? s : s.replace(/[\d+−–\-«»"›.…:!?,()/×·]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase());

/**
 * Обход: вкладка (или шторка), всё нажимаемое на ней и окна, которые открылись, до глубины depth.
 * @param {import('playwright').Page} page @param {() => Promise<void>} open открыть начало заново
 * @param {{where: string, depth?: number, per?: number, wins?: Set<string>, until?: number}} o
 */
export async function crawl(page, open, o) {
  const { where, depth = 2, per = 3, wins = new Set() } = o;
  const recs = [];
  const press = async (i) => {
    let p = await page.evaluate(readButtons, { tap: i });
    // окно ещё выезжает или подгоняет подписи: палец ждёт, пока кнопка встанет, иначе на медленной машине попадает в соседнюю
    for (let k = 0; p && k < 12; k++) {
      const was = p;
      await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
      p = await page.evaluate(readButtons, { tap: i });
      if (p && Math.abs(p.x - was.x) < 1 && Math.abs(p.y - was.y) < 1) break;
    }
    if (!p) return false;
    await page.touchscreen.tap(p.x, p.y);
    await page.waitForTimeout(140);
    return true;
  };
  // окна подгоняют подписи после показа (кадр, шрифт): читаем, когда два чтения подряд совпали
  const read = async () => {
    // нажатие могло открыть страницу заново: на медленной машине её тела ещё нет
    await page.waitForFunction(() => !!document.body);
    let was = '', g = await page.evaluate(readButtons, {});
    for (let i = 0; i < 8; i++) {
      const s = JSON.stringify(g);
      if (s === was) break;
      was = s;
      await page.waitForTimeout(60);
      g = await page.evaluate(readButtons, {});
    }
    return g;
  };
  const keep = (path, g) => { for (const b of g.buttons) recs.push({ where, path: path.map((p) => p.n).join(' → '), scope: g.scope, title: g.title, under: g.under, ...b }); };
  await open();
  const first = await read();
  keep([], first);
  const queue = [[[], first]];
  while (queue.length) {
    const [path, cur] = queue.shift();
    const seen = new Map();
    for (const b of cur.buttons) {
      if (b.state.includes('выключена') || /^(Закрыть|Назад)$/.test(b.label) || b.cls.includes('drawer-x')) continue;
      const kind = b.cls + (b.tile ? '|' + b.tile.split(':')[0] : '');
      if ((seen.get(kind) || 0) >= per) continue;
      seen.set(kind, (seen.get(kind) || 0) + 1);
      await open();
      let ok = true;
      for (const p of path) ok = ok && await press(p.i);
      if (!ok || !await press(b.i)) continue;
      const g = await read();
      const rec = recs.find((r) => r.path === path.map((p) => p.n).join(' → ') && r.i === b.i && r.title === cur.title);
      if (rec && g.scope !== 'вкладка' && g.title !== cur.title) { rec.opens = g.title || g.scope; rec.opensSub = g.sub.replace(/\d+/g, '#'); }
      if (g.scope === 'вкладка' && first.scope === 'вкладка') continue;
      const key = `${g.scope}|${g.title.replace(/\d+/g, '#')}|${[...new Set(g.buttons.map((x) => x.cls))].sort().join(',')}`;
      if (wins.has(key)) continue;
      wins.add(key);
      const next = [...path, { i: b.i, n: b.label }];
      keep(next, g);
      if (next.length < depth) queue.push([next, g]);
    }
  }
  return recs;
}
