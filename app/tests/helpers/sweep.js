// Обход экранов (Fable, 2026-12-19): общие сканеры для проверок «ни одного молчаливого отказа» (refuse.test.js)
// и «у любого героя ничего не обрезано и не уехало» (sweep.test.js). Все функции, кроме initObs, выполняются в странице.
// Алексей 2026-12-19: «найти везде дыры… и чтобы на будущее такого не было» — новые экраны и новые герои попадают
// под эти сканеры сами, потому что обход идёт по нажимаемому на экране, а не по списку кнопок.
/* eslint-disable */
// @ts-nocheck

/** Ставится до загрузки страницы: считает изменения экрана, слушает отказы ядра (событие app-refused листа) и ошибки. */
export function initObs() {
  globalThis.APP_TRAY_OFF = true;
  globalThis.__obs = { mut: 0, refused: [], errs: [] };
  addEventListener('app-refused', (e) => globalThis.__obs.refused.push({ t: e.detail.cmd?.t, code: e.detail.no?.code, n: e.detail.no?.n, go: e.detail.no?.go }), true);
  addEventListener('error', (e) => globalThis.__obs.errs.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => globalThis.__obs.errs.push('rej ' + String(e.reason?.message || e.reason)));
  document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver((m) => { globalThis.__obs.mut += m.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  });
}

/** Верхний слой экрана (окно броска, шторка, боковые шторки, вкладка) и всё нажимаемое в нём. */
export function listTaps(o) {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert]'); };
  const layers = [['roll', '.r2-layer.is-open'], ['drawer', '.drawer-layer.is-open'], ['level', '.lv-layer.is-open'], ['side', '.side-layer.is-open'], ['magic', '.mg-layer.is-open'], ['party', '.party-layer.is-open']];
  let scope = 'tab', root = document.querySelector('.sheet') || document.body;
  for (const [k, sel] of layers) { const all = [...document.querySelectorAll(sel)].filter(vis); if (all.length) { scope = k; root = all[all.length - 1]; if (k === 'drawer') { const ds = root.querySelectorAll('.drawer'); if (ds.length) root = ds[ds.length - 1]; } break; } }
  const TAP = 'button, a[href], [role=button], [role=tab], input:not([type=hidden]), select, textarea, summary, [tabindex="0"], [data-desc], [data-tip]';
  const out = [];
  const els = [...root.querySelectorAll(TAP)].filter(vis);
  els.forEach((e, i) => {
    const cls = typeof e.className === 'string' ? e.className.trim().split(/\s+/).filter((c) => !/^is-/.test(c)).slice(0, 2).join('.') : '';
    const sig = `${e.tagName.toLowerCase()}.${cls}`;
    const text = (e.getAttribute('aria-label') || e.textContent || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    out.push({ i, sig, text, dis: !!e.disabled || e.getAttribute('aria-disabled') === 'true', link: e.matches('[data-desc], [data-tip]') && !e.matches('button'), input: /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) });
  });
  return { scope, n: els.length, taps: out, title: (root.querySelector('.drawer-title, h2')?.textContent || '').trim().slice(0, 40) };
}

/** Точка i-го нажимаемого верхнего слоя (с прокруткой к нему); счётчики обнуляются перед нажатием. */
export function pointOf(i) {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert]'); };
  const layers = [['roll', '.r2-layer.is-open'], ['drawer', '.drawer-layer.is-open'], ['level', '.lv-layer.is-open'], ['side', '.side-layer.is-open'], ['magic', '.mg-layer.is-open'], ['party', '.party-layer.is-open']];
  let root = document.querySelector('.sheet') || document.body;
  for (const [k, sel] of layers) { const all = [...document.querySelectorAll(sel)].filter(vis); if (all.length) { root = all[all.length - 1]; if (k === 'drawer') { const ds = root.querySelectorAll('.drawer'); if (ds.length) root = ds[ds.length - 1]; } break; } }
  const TAP = 'button, a[href], [role=button], [role=tab], input:not([type=hidden]), select, textarea, summary, [tabindex="0"], [data-desc], [data-tip]';
  const e = [...root.querySelectorAll(TAP)].filter(vis)[i];
  if (!e) return null;
  e.scrollIntoView({ block: 'center', inline: 'center' });
  const r = e.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const h = document.elementFromPoint(x, y);
  const covered = !(h && (h === e || e.contains(h) || h.contains(e)));
  globalThis.__obs.mut = 0; globalThis.__obs.refused = [];
  return { x, y, covered, by: covered && h ? `${h.tagName.toLowerCase()}.${String(h.className).slice(0, 40)}` : '' };
}

/** Что случилось после нажатия: сколько изменений экрана, ошибки, отказы ядра и видны ли их слова. */
export function after() {
  const o = globalThis.__obs;
  const seen = (txt) => {
    const key = String(txt || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!key) return false;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.children.length > 6) continue;
      const t = (n.textContent || '').replace(/\s+/g, ' ');
      if (!t.includes(key)) continue;
      const r = n.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = Math.min(innerWidth - 2, Math.max(1, r.left + Math.min(r.width / 2, 40))), y = r.top + Math.min(r.height / 2, 12);
      if (y < 0 || y > innerHeight) continue;
      const h = document.elementFromPoint(x, y);
      if (h && (n.contains(h) || h.contains(n))) return true;
    }
    return false;
  };
  return { mut: o.mut, errs: o.errs.splice(0), refused: o.refused.map((r) => ({ ...r, shown: seen(r.n) })) };
}

/** Вид экрана: обрезанный текст, текст за краем экрана или своей плитки, служебные слова, латиница, подсвеченное без нажатия. */
export function scanLook() {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert]'); };
  const name = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).filter((c) => !/^is-/.test(c)).slice(0, 2).join('.') : ''}`;
  const out = [];
  const seen = new Set();
  const push = (kind, sel, text, v) => { const k = kind + sel + v; if (seen.has(k)) return; seen.add(k); out.push({ kind, sel, text: String(text).replace(/\s+/g, ' ').trim().slice(0, 50), v: String(v) }); };
  // спрятано предком (обрезано его рамкой или лежит на соседнем листе шторки): глаз этого не видит
  const hiddenByParent = (e) => {
    const r = e.getBoundingClientRect();
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (!/hidden|clip|auto|scroll/.test(cs.overflowX + cs.overflowY)) continue;
      const pr = p.getBoundingClientRect();
      if (r.left >= pr.right - 1 || r.right <= pr.left + 1 || r.top >= pr.bottom - 1 || r.bottom <= pr.top + 1) return true;
    }
    return false;
  };
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|SVG|CANVAS|PATH)$/i.test(e.tagName) || !vis(e) || e.closest('svg, [data-small]')) continue;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3 && /\S/.test(n.textContent || '')).map((n) => n.textContent).join(' ');
    if (!own) continue;
    const cs = getComputedStyle(e);
    // подпись только для чтения вслух (1×1 точка) — не текст экрана
    if (e.clientWidth <= 2 || e.clientHeight <= 2 && cs.display !== 'inline') { if (cs.display !== 'inline') continue; }
    if (hiddenByParent(e)) continue;
    // обрезано многоточием или рамкой
    if (cs.display !== 'inline' && e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(cs.overflowX)) push('clip', name(e), e.textContent, `${e.scrollWidth}>${e.clientWidth}`);
    else if (cs.display !== 'inline' && e.scrollHeight > e.clientHeight + 3 && /hidden|clip/.test(cs.overflowY) && !cs.webkitLineClamp?.match(/\d/)) push('clipY', name(e), e.textContent, `${e.scrollHeight}>${e.clientHeight}`);
    // вылезает за край экрана
    // (видимая часть: то, что срезала рамка предка, глаз за краем не видит — это находка «обрезано», а не «за краем»)
    const r = e.getBoundingClientRect();
    let left = r.left, right = r.right;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      if (!/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowX)) continue;
      const pr = p.getBoundingClientRect();
      left = Math.max(left, pr.left); right = Math.min(right, pr.right);
    }
    if (right > innerWidth + 1 || left < -1) push('offscreen', name(e), e.textContent, `${Math.round(left)}..${Math.round(right)} из ${innerWidth}`);
    // служебные слова и латиница (римские цифры кругов и значок «i» можно)
    if (/undefined|NaN|\[object/.test(own)) push('word', name(e), own, 'служебное');
    const lat = own.replace(/«[A-Z]»/g, '').match(/[A-Za-z][A-Za-z0-9_.\-]{2,}/g);
    if (lat && lat.some((w) => !/^[IVXLC]+$/.test(w))) push('latin', name(e), own, lat.join(','));
    // слово разорвано переносом посреди себя без дефиса
    // (слово, которое и одно не влезает в строку, рвать приходится: это не находка)
    // (с hyphens: auto браузер переносит по слогам и ставит чёрточку: это перенос, а не разрыв)
    if (cs.hyphens !== 'auto' && (cs.overflowWrap === 'anywhere' || cs.overflowWrap === 'break-word' || cs.wordBreak === 'break-all' || cs.wordBreak === 'break-word')) {
      const rg = document.createRange();
      for (const n of e.childNodes) {
        if (n.nodeType !== 3) continue;
        for (const m of (n.textContent || '').matchAll(/[А-Яа-яЁё]{4,}/g)) {
          rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
          const parts = [...rg.getClientRects()];
          if (parts.length > 1 && !m[0].includes('\u00ad') && parts.reduce((w, r) => w + r.width, 0) <= (e.clientWidth || e.parentElement?.clientWidth || 0)) push('torn', name(e), m[0], 'слово разорвано');
        }
      }
    }
  }
  // текст вылез из своей кнопки или плитки (наезд на соседей)
  for (const e of document.body.querySelectorAll('button, [role=button]')) {
    if (!vis(e) || hiddenByParent(e)) continue;
    const r = e.getBoundingClientRect();
    for (const c of e.querySelectorAll('*')) {
      if (c.children.length || !c.textContent?.trim() || !vis(c) || getComputedStyle(c).position === 'absolute' || hiddenByParent(c)) continue;
      const cr = c.getBoundingClientRect();
      if (cr.right > r.right + 2 || cr.left < r.left - 2 || cr.bottom > r.bottom + 3 || cr.top < r.top - 3) push('spill', name(e) + ' > ' + name(c), c.textContent, `${Math.round(cr.width)}x${Math.round(cr.height)} в ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
  }
  // блоки наехали друг на друга (Алексей 2026-12-19, снимок свитка: список заклинаний лёг поверх «Цены и продажи»).
  // 1) содержимое вылезло из блока с потолком высоты, который не прокручивается и не обрезает;
  // 2) два соседних блока потока легли один на другой.
  const inFlow = (e) => { const s = getComputedStyle(e); return s.position !== 'absolute' && s.position !== 'fixed' && s.float === 'none' && s.display !== 'contents'; };
  // прилипшая к низу кнопка («Записать урон») в части, которая прокручивается: строка под ней выезжает прокруткой, это не наезд
  const stuck = (e) => { const p = e.parentElement; return getComputedStyle(e).position === 'sticky' && !!p && /auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1 && p.scrollTop + p.clientHeight < p.scrollHeight - 1; };
  const hasText = (e) => /\S/.test(e.textContent || '');
  // подпись только для чтения вслух (clip-path: inset(50%), clip: rect(0 0 0 0), коробка в 1 точку) глазу не видна
  const clipped = (e) => {
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.clipPath !== 'none' || (s.clip && s.clip !== 'auto') || (s.overflow !== 'visible' && (p.clientWidth <= 2 || p.clientHeight <= 2))) return true;
    }
    return false;
  };
  // видимая часть строки: то, что срезала рамка самого блока или предка (overflow не visible, line-clamp), глаз не видит
  const cut = (r, e) => {
    let { left, right, top, bottom } = r;
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'inline') continue; // у строчного overflow не режет
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect();
      if (s.overflowX !== 'visible') { left = Math.max(left, q.left); right = Math.min(right, q.right); }
      if (s.overflowY !== 'visible') { top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom); }
    }
    return right - left > 1 && bottom - top > 1 ? { left, right, top, bottom } : null;
  };
  // строки букв внутри блока (видимые, не срезанные рамкой предка); высота строки ужата до букв, без межстрочного воздуха
  const inkOf = (e) => {
    const out = [], rg = document.createRange(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode()) && out.length < 400) {
      if (!/\S/.test(n.textContent || '') || !n.parentElement || !vis(n.parentElement) || hiddenByParent(n.parentElement) || n.parentElement.closest('svg') || clipped(n.parentElement)) continue;
      const fs = parseFloat(getComputedStyle(n.parentElement).fontSize) || 12;
      rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) { if (r.width < 1) continue; const mid = (r.top + r.bottom) / 2; const c = cut({ left: r.left, right: r.right, top: mid - fs * 0.4, bottom: mid + fs * 0.4 }, n.parentElement); if (c) out.push(c); }
    }
    return out;
  };
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|SVG|CANVAS|PATH|BUTTON)$/i.test(e.tagName) || e.closest('svg, [data-small]') || !vis(e) || hiddenByParent(e)) continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'inline') continue;
    if (cs.overflowY === 'visible' && e.scrollHeight > e.clientHeight + 3 && hasText(e)) {
      const r = e.getBoundingClientRect();
      const kids = [...e.children].filter((c) => vis(c) && inFlow(c));
      const low = Math.max(0, ...kids.map((c) => c.getBoundingClientRect().bottom));
      // вылезшее легло на то, что идёт ниже: соседей блока и соседей его предков (до прокручиваемой рамки)
      let hit = null;
      for (let p = e; p && p.parentElement && !hit && low > r.bottom + 3; p = p.parentElement) {
        for (let n = p.nextElementSibling; n && !hit; n = n.nextElementSibling) {
          if (!vis(n) || !inFlow(n) || !hasText(n)) continue;
          const q = n.getBoundingClientRect();
          if (q.top < low - 3 && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 3) hit = n;
        }
        if (/auto|scroll|hidden|clip/.test(getComputedStyle(p.parentElement).overflowY)) break;
      }
      if (hit) push('overlap', name(e), e.textContent, `содержимое ${Math.round(low - r.top)} в ${Math.round(r.height)}, легло на ${name(hit)}`);
    }
    if (!inFlow(e)) continue;
    const sibs = [...e.children].filter((c) => vis(c) && inFlow(c) && !stuck(c) && !/^(SVG|CANVAS)$/i.test(c.tagName) && hasText(c));
    // сравниваются строки самого текста, а не рамки: рамка кнопки бывает шире буквы ради пальца (шапка героя)
    for (let i = 1; i < sibs.length; i += 1) {
      const ra = inkOf(sibs[i - 1]), rb = inkOf(sibs[i]);
      let hit = '';
      for (const a of ra) for (const b of rb) {
        const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left), dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (dx > 3 && dy > 4) { hit = `наезд ${Math.round(dx)}x${Math.round(dy)}`; break; }
      }
      if (hit) push('overlap', name(sibs[i - 1]) + ' + ' + name(sibs[i]), sibs[i].textContent, hit);
    }
  }
  // подсвеченное слово вне кнопки обязано открывать объяснение (в шторках и на вкладках)
  for (const e of document.body.querySelectorAll('.mk')) {
    if (!vis(e) || e.matches('.mk-cnd0, .mk-self') || e.closest('button, [role=button]:not(.mk), [data-desc], [data-tip], svg') || hiddenByParent(e)) continue;
    push('deadmark', name(e), e.textContent, 'подсвечено, но не нажимается');
  }
  return out;
}

/** Не находка в окнах и на экранах вне листа: [вид, деталь (выражение), причина]. Список можно только сокращать. */
export const ALLOW = [
  ['font', /^b\.ft-bact-n$/, 'название плитки «Общих действий» ужимается под самое длинное слово («Провоцированная атака»), на широком шрифте до 10,3 точки: плитки одного размера и без прокрутки — просьба Алексея 2026-12-14; перенос слова делает плитку выше. Ждёт его выбора'],
  ['tap', /^(span|b|button)\.(mk|mk-time|desc-link|tip-link|src-link)\b/, 'слово-ссылка внутри текста: строка текста не бывает 44 точки высотой; то же правило открывается из «Справки»'],
  ['latin', /party-|^b$/, 'код партии: латинские буквы и цифры, его диктуют друзьям'],
  ['latin', /^div\.set-(link|code)$/, 'ссылка и код героя в «Настройках»'],
];
