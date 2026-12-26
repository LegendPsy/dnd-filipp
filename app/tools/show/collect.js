// ВИТРИНА: что собирается в странице приложения. Элемент берётся вместе с цепочкой рамок вокруг него (только их имена и
// классы), поэтому на витрине он живёт по тем же стилям, что и на экране: сменили облик, и он сменился сам.
/* eslint-disable */
// @ts-nocheck

/**
 * Как элемент выглядит на деле: краски и места первых слов внутри. Одно и то же меряется на экране приложения и на
 * витрине, проверка tests/ui/show.test.js сравнивает. Выполняется в странице.
 * @param {Element} e
 */
export function measure(e) {
  const o = e.getBoundingClientRect(), s = getComputedStyle(e), z = o.width / (e.offsetWidth || o.width) || 1; // z — страница показала окно уменьшенным
  const pic = (/** @type {string} */ v) => v.replace(/url\("(?!data:)[^"]*\/([^"/]+)"\)/g, '$1').split('').reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7); // файл картинки на витрине лежит по другому адресу
  const words = [];
  for (const x of [e, ...e.querySelectorAll('*')]) {
    if (words.length > 11) break;
    if (x.closest('svg') || ![...x.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    const r = x.getBoundingClientRect(), c = getComputedStyle(x);
    if (r.width < 1 || r.height < 1 || c.visibility === 'hidden') continue;
    words.push([...[r.left - o.left, r.top - o.top, r.width, r.height].map((v) => Math.round(v / z)), c.color, c.fontFamily.slice(0, 24)]);
  }
  // знаки без слов: рисунок, маска, краска
  const marks = [...e.querySelectorAll('*')].filter((x) => !x.closest('svg') || x.tagName === 'svg').filter((x) => { const r = x.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.width / z < 80 && !(x.textContent || '').trim(); }).slice(0, 40)
    .map((x) => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); return [Math.round(r.width / z), Math.round(r.height / z), pic(c.maskImage), pic(c.backgroundImage), c.backgroundColor, c.color, c.clipPath.length].join(' '); });
  return { marks, face: [s.backgroundColor, pic(s.backgroundImage), s.borderTopColor, s.borderTopWidth, s.borderTopLeftRadius, s.boxShadow, s.color].join('|'), words };
}

/**
 * Все видимые элементы нужных видов. Выполняется в странице.
 * @param {{kinds: [string, string, boolean][], screen: string}} o виды: код, отбор, смотреть ли на рисунок внутри; screen — код экрана, который снять целиком
 */
export function collect(o) {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && !e.closest('[hidden], [inert], .is-probe, .is-behind'); };
  const clean = (s) => s.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const px = (v) => Math.round(parseFloat(v) * 10) / 10;

  /** Копия без нутра того, что не видно: спрятанные окна весят больше самого листа. */
  const copy = (e) => {
    const c = e.cloneNode(true);
    const from = [e, ...e.querySelectorAll('*')], to = [c, ...c.querySelectorAll('*')], drop = [];
    from.forEach((x, i) => {
      const y = to[i];
      if (x.tagName === 'CANVAS') { // кубики рисует движок: на витрине их снимок
        const im = document.createElement('img');
        im.className = x.className; im.setAttribute('style', x.getAttribute('style') || ''); im.alt = '';
        const r = x.getBoundingClientRect();
        try { im.src = x.toDataURL('image/webp', 0.8); } catch { /* холст закрыт */ }
        im.style.width = px(r.width) + 'px'; im.style.height = px(r.height) + 'px';
        y.replaceWith(im);
        return;
      }
      if (x !== e && !x.closest('svg') && getComputedStyle(x).display === 'none') drop.push(y);
      if (x.tagName === 'INPUT' && x.value) y.setAttribute('value', x.value);
      if (x.tagName === 'TEXTAREA') y.textContent = x.value;
      if (x.scrollTop > 1) y.setAttribute('data-top', String(Math.round(x.scrollTop)));
      for (const a of ['id', 'autofocus', 'name']) if (!x.closest('svg') && x.id !== 'app') y.removeAttribute(a);
      y.classList.remove('w-lit');
    });
    drop.forEach((y) => { if (y.innerHTML.length > 400) y.textContent = ''; }); // сама спрятанная деталь остаётся: по ней стили узнают соседей
    return c;
  };
  /** Рамки вокруг: только имя, классы, данные и переменные. */
  const chain = (e) => {
    const out = [];
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const a = {};
      for (const x of p.attributes) if (x.name === 'class' || x.name.startsWith('data-') || x.name === 'id') a[x.name] = x.value;
      const vars = [...p.style].filter((k) => k.startsWith('--')).map((k) => `${k}:${p.style.getPropertyValue(k)}`).join(';');
      if (vars) a.style = vars;
      out.unshift([p.tagName.toLowerCase(), a]);
    }
    return out;
  };
  /** Состояние словами и вид: по ним два образца считаются разными. */
  const look = (e) => {
    const s = getComputedStyle(e);
    return [s.borderTopLeftRadius, px(s.borderTopWidth) ? `${px(s.borderTopWidth)} ${s.borderTopStyle} ${s.borderTopColor}` : '', s.backgroundColor, s.backgroundImage.slice(0, 160), s.boxShadow.slice(0, 160), px(s.fontSize), s.color, s.opacity].join('|');
  };
  /** Рисунок и краски внутри. */
  const inner = (e) => [...new Set([e, ...e.querySelectorAll('*')].map((x) => { const s = getComputedStyle(x); return `${x.getAttribute('d')?.slice(0, 24) || ''}${s.color}${s.backgroundColor}${s.backgroundImage.slice(0, 200)}${s.maskImage.length}${s.fill}${s.clipPath}${s.borderRadius}`; }))].sort().join('/') + (e.matches('.tk-lvl') ? e.textContent : '');
  const state = (e) => [e.disabled ? 'off' : '', e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' ? 'on' : '', ...[...e.classList].filter((c) => /^(is|has)-/.test(c) && !/^is-(in|new|open|fit|long|two|one|s)$/.test(c)).sort()].filter(Boolean);
  const take = (code, e, deep) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const z = e.offsetWidth ? r.width / e.offsetWidth : 1, k = Math.abs(z - 1) > 0.02 ? z : 1; // окно ещё раскрывается: размер берём настоящий, а не уменьшенный
    const c = copy(e);
    return {
      code, state: state(e), cls: [...e.classList].filter((x) => !/^(is|has)-/.test(x)), look: look(e), inner: deep ? inner(e) : '', w: Math.ceil(r.width / k * 100) / 100, h: Math.ceil(r.height / k * 100) / 100, d: s.display === 'contents' ? 'inline' : s.display === 'inline' && e.getClientRects().length > 1 ? 'inline-block' : s.display,
      text: clean(e.innerText || e.textContent || '').slice(0, 60) || clean(e.getAttribute('aria-label') || ''), html: c.outerHTML, up: chain(e), paper: !!e.parentElement?.closest('.bk-open'), torn: s.display === 'inline' && e.getClientRects().length > 1, true: globalThis.__measure(e),
    };
  };

  const out = [];
  if (o.screen) {
    const el = [['.r2-layer.is-open', 'ЭК-12'], ['.lv-layer.is-open', 'ЭК-13'], ['.side-layer.is-open', 'ЭК-10'], ['.mg-layer.is-open', 'ЭК-11']].find(([q, c]) => c === o.screen && document.querySelector(q));
    out.push(take(o.screen, el ? document.querySelector(el[0]) : /ЭК-1[456]/.test(o.screen) ? document.getElementById('app') : document.querySelector('.sheet')));
  }
  const drawers = [...document.querySelectorAll('.drawer-layer.is-open .drawer:not(.is-out):not(.is-behind)')].filter(vis);
  const top = drawers[drawers.length - 1];
  if (top) {
    out.push({ ...take('окно', top), title: clean(top.querySelector('.drawer-title, h2')?.textContent || ''), sub: clean(top.querySelector('.drawer-sub')?.textContent || ''), has: [...new Set([...top.querySelectorAll('[class]')].flatMap((x) => [...x.classList]))] });
  }
  for (const [code, sel, deep] of o.kinds) {
    const seen = new Set();
    for (const e of document.querySelectorAll(sel)) {
      if (!vis(e) || e.closest('svg') || e.matches('button:hover, :focus, .fld-find:focus-within')) continue; // после касания браузер считает кнопку наведённой
      const key = [e.className.baseVal ?? e.className, look(e), deep ? inner(e) : ''].join('§');
      if (seen.has(key)) continue; // одинаковых на экране десятки: хватит одного
      seen.add(key);
      out.push(take(code, e, deep));
      if (seen.size > 24) break;
    }
  }
  return out;
}

/** Стили, которые приложение дописывает само, пока работает (значки запасов). Выполняется в странице. @returns {string[]} */
export function ownRules() {
  return [...document.styleSheets].filter((s) => !s.href && !/animation-duration:\s*1ms/.test(s.ownerNode?.textContent || '')).flatMap((s) => [...s.cssRules].map((r) => r.cssText))
    .filter((t) => !t.includes('data-roll-at')); // «число ещё в окне броска»: правило на миг, на витрине оно спрятало бы готовый итог
}

/** Нажимаемое верхнего слоя: [класс, вид плитки, слова]. Номер в списке подходит для tapPoint. Выполняется в странице. */
export function tappable() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && !e.closest('[hidden], [inert]'); };
  let root = document.querySelector('.sheet') || document.body;
  for (const q of ['.app-notice', '.r2-layer.is-open', '.drawer-layer.is-open .drawer:not(.is-out):not(.is-behind)', '.lv-layer.is-open', '.side-layer.is-open', '.mg-layer.is-open']) {
    const a = [...document.querySelectorAll(q)].filter(vis);
    if (a.length) { root = a[a.length - 1]; break; }
  }
  const all = [...root.querySelectorAll('button, [role=button], summary')].filter(vis);
  globalThis.__show = all;
  return all.map((e) => ({ off: !!e.disabled, cls: [...e.classList].filter((c) => !/^(is|has)-/.test(c)).join('.'), tile: (e.dataset.tile || '').split(':')[0], t: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) }));
}
