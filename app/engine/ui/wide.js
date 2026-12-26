// @ts-check
// ЛИСТ ДЛЯ ПЛАНШЕТА И КОМПЬЮТЕРА (Алексей 2026-12-25: «не просто увеличенные, растянутые иконки… отдельно разработанная
// логика для них»; показ одобрен в тот же день: «мне все подходит, все здорово»). Детали те же, что на телефоне, и берутся
// из тех же файлов; здесь только где что лежит и что умеют мышь и клавиши. Какой вид сейчас — wide-mode.js.
//
//  ПЛАНШЕТ — КНИГА ИЗ ДВУХ СТРАНИЦ. Описание, вопрос и кубики ложатся на соседнюю страницу: нажал слева, открылось справа,
//   и наоборот. Лист не закрывается, нажатая плитка обведена. Рядом лежат: «Бой» и броски, «Умения» и броски, «Персонаж» и
//   «Отыгрыш», «Экипировка» и «Предметы». Стоя вкладки внизу, лёжа сбоку, под большим пальцем.
//  КОМПЬЮТЕР — ВЕСЬ СТОЛ. Вкладки | герой и его броски | дело | «рука»: сюда ложатся описания, вопросы и кубики, а в покое
//   здесь «Действует сейчас», «Запасы» и «Последние броски».
//  Шторок нет: броски (side.js) и «Умения» (magic2.js) лежат страницами. Поэтому и «Бой» не прокручивается (Алексей
//   2026-12-25: «чтобы вот эти поля всегда умещались… как в мобильной версии»): в полях то, что вошло, остальное — на
//   вкладке «Умения», как на телефоне в правой шторке.
//  Описание по наведению мыши нарочно не открывается: по пути к кнопке мышь меняла бы карточку.
//
// ДВИЖЕНИЕ (одно, только мышью). Причина: рука взяла вещь. Она отрывается от своего места (там остаётся бледный след) и
// едет за мышью 1:1; место, куда её можно положить, обводится. Отпустил над ним — вещь там; мимо — возвращается домой.

import { el, btn } from './tabs/parts.js';
import { magicSections, fitCells } from './magic2.js';
import { tileEl } from './tile.js';
import { partHead } from './heads.js';
import { findBox } from './fields.js';
import { markPlace } from './place.js';
import { anchorNext } from './cards.js';
import { nowSheet } from './now.js';
import { historySheet } from './history.js';
import { stocksSheet } from './tabs/character2.js';
import { fightItems } from './tabs/fight.js';
import { heroTop } from './tabs/top.js';
import { placesOf } from './tabs/gear.js';
import { tryOn } from './tryon.js';
import { apply } from '../core/apply.js';
import { wide, wideOf, setWide } from './wide-mode.js';

/** Имена вкладок, под которыми лежат сразу обе стороны монетки. @type {Record<string, string>} */
const BOTH = { char: 'Герой', bag: 'Вещи' };
/** Что лежит рядом с открытой вкладкой. @type {Record<string, string>} */
const NEXT = { char: 'talk', bag: 'bag' };
/** На мониторе такой ширины «Персонаж» и «Отыгрыш» лежат двумя страницами, а броски видны и на «Вещах». */
const ROOMY = 1720;
const HANDS = ['main', 'off', 'both', 'shield'];

const fold = (/** @type {string} */ t) => t.toLowerCase().replace(/ё/g, 'е').replace(/\u00ad/g, '');

/** Окно рисует себя не шторкой, а сразу на странице. @param {any} ctx @param {(c: any) => void} open @param {HTMLElement} box */
function inPlace(ctx, open, box) {
  const show = (/** @type {any} */ spec) => { box.replaceChildren(); spec.body(box); };
  open(Object.create(ctx, { drawer: { value: Object.assign(Object.create(ctx.drawer), { show }) } }));
}

/**
 * @typedef {{id: string, mount: (pane: HTMLElement, ctx: any) => void, top?: (ctx: any) => any, head?: (ctx: any, o: any) => HTMLElement}} Tab
 * @param {HTMLElement} app корень листа @param {any} ctx
 * @param {{pane: HTMLElement, bar: HTMLElement, side: any, magic: any, tabs: Tab[], tabBtns: Record<string, HTMLButtonElement>,
 *   tabOf: () => string, setTab: (id: string) => void, redraw: () => void}} o
 */
export function mountWide(app, ctx, o) {
  setWide(wideOf(innerWidth, innerHeight));
  const { pane, bar, side, tabs, tabBtns } = o;
  const { drawer } = ctx;
  const hero = el('div', 'w-hero');
  const p2 = el('div', 'sheet-pane w-p2');
  const hand = el('aside', 'w-hand');
  hand.setAttribute('aria-label', 'Что действует, запасы и последние броски');
  for (const n of [hero, p2, hand]) n.hidden = true;
  const by = (/** @type {string} */ id) => /** @type {Tab} */ (tabs.find((t) => t.id === id));

  // ——— на какую страницу ляжет описание ———
  const setHand = (/** @type {'l' | 'r'} */ s) => { app.dataset.hand = s; };
  /** Окно броска на экране. */
  const rolling = () => !!app.querySelector(':scope > .r2-layer:not([hidden])');
  app.addEventListener('pointerdown', (e) => {
    if (wide() !== 'port' && wide() !== 'land') return;
    const t = /** @type {Element} */ (e.target);
    if (t.closest('.drawer-layer, .lv-layer, .r2-layer, .app-notice, .side-float, .tabbar, .card-hint') || rolling()) return;
    setHand(e.clientX > pane.getBoundingClientRect().right + 4 ? 'l' : 'r');
  }, true);

  // ——— поиск умения (компьютер) ———
  const found = markPlace(el('div', 'w-found ft-grid'), 'wide.found');
  const look = findBox('Начните печатать название', () => search(), { label: 'Найти умение или заклинание', boxCls: 'w-find' });
  look.el.append(el('kbd', '', 'Enter'));

  /** Всё, что герой может: плитки полей «Боя», потом остальное из «Умений и магии». @param {string} q */
  function hits(q) {
    /** @type {Set<string>} */
    const had = new Set();
    /** @type {HTMLElement[]} */
    const out = [];
    const put = (/** @type {HTMLElement} */ t) => {
      const n = fold(t.querySelector('.ft-card-nm')?.textContent || '');
      if (had.has(n) || !n.includes(q)) return;
      had.add(n);
      out.push(t);
    };
    for (const x of fightItems(ctx)) if (fold(x.n).includes(q)) put(x.make());
    for (const s of magicSections(ctx).sections) for (const g of s.groups) for (const c of g.cells) if (fold(c.t.n || '').includes(q)) put(tileEl(c.t, c.tap, { cls: c.cls, note: c.note, lit: c.lit }));
    // название, которое начинается с набранного, ближе к делу
    const first = (/** @type {HTMLElement} */ t) => (fold(t.querySelector('.ft-card-nm')?.textContent || '').startsWith(q) ? 0 : 1);
    return out.sort((a, b) => first(a) - first(b));
  }

  function search() {
    const box = pane.querySelector('.fight');
    if (!box) return;
    const q = fold(look.inp.value.trim());
    box.classList.toggle('is-find', !!q);
    if (!q) { found.remove(); return; }
    const list = hits(q);
    found.replaceChildren(...(list.length ? list : [el('p', 'ft-empty', 'Такого у героя нет. Сотрите буквы, и «Бой» вернётся.')]));
    box.querySelector('.ft-side')?.after(found);
    list[0]?.classList.add('w-hit');
    fitCells(found);
  }
  const clearFind = () => { if (look.inp.value) { look.inp.value = ''; search(); } look.inp.blur(); };

  // ——— страницы ———
  /** @param {HTMLElement} box @param {Tab} t @param {boolean} top класть ли шапку героя */
  const page = (box, t, top) => {
    box.dataset.tab = t.id;
    if (top && t.top) box.append((t.head || heroTop)(ctx, t.top(ctx)));
    t.mount(box, ctx);
  };

  /** Постоянные части «руки» (компьютер). */
  function drawHand() {
    const at = hand.scrollTop;
    hand.replaceChildren();
    for (const [n, open] of /** @type {[string, (c: any) => void][]} */ ([['Действует сейчас', (c) => nowSheet(c)], ['Запасы', (c) => stocksSheet(c)], ['Последние броски', (c) => historySheet(c)]])) {
      const s = el('section', 'w-part');
      const b = el('div', 'drawer-body w-in');
      s.append(partHead(n), b);
      hand.append(s);
      inPlace(ctx, open, b);
    }
    hand.scrollTop = at;
  }

  /** Нарисовать открытую вкладку страницами. @param {Tab} t */
  function draw(t) {
    const M = wide();
    // на телефоне этих страниц в листе нет совсем
    if (!hero.isConnected) pane.after(p2, hero, hand);
    app.dataset.wide = M;
    if (!app.dataset.hand || M === 'desk') setHand('r');
    for (const [id, n] of Object.entries(BOTH)) {
      const b = tabBtns[id];
      const lbl = /** @type {HTMLElement} */ (b.querySelector('.tab-n'));
      lbl.textContent = n;
      delete lbl.dataset.alt;
      b.setAttribute('aria-label', n);
    }
    const roomy = M === 'desk' && app.clientWidth >= ROOMY;
    // «Персонаж» с «Отыгрышем» на обычном мониторе лежат одной страницей, на «Вещах» место бросков у второй страницы
    // вещи слились с телом облика: сумки нет, об этом уже сказано на первой странице
    const melted = t.id === 'bag' && ctx.sheet.form && !ctx.sheet.shows.gear && !ctx.sheet.shows.worn;
    const other = NEXT[t.id] && !melted && !(t.id === 'char' && M === 'desk' && !roomy) ? NEXT[t.id] : '';
    const rolls = M === 'desk' ? t.id !== 'bag' || roomy || melted : !other;
    app.dataset.rolls = rolls ? '1' : '0';
    app.dataset.two = other ? '1' : '0';
    p2.replaceChildren();
    hero.replaceChildren();
    p2.hidden = !other;
    // шапка героя: на компьютере над бросками, иначе на первой странице
    const apart = M === 'desk' && rolls;
    hero.hidden = !apart;
    if (apart) {
      hero.append(heroTop(ctx, { ...by('char').top?.(ctx), ...t.top?.(ctx), plus: true }));
      // в облике шапка выше: под хитами зверя ещё свои
      hero.style.height = 'auto';
      const h = hero.offsetHeight;
      hero.style.height = '';
      if (h > 116) app.style.setProperty('--hero-h', `${h}px`); else app.style.removeProperty('--hero-h');
    }
    ctx.ui.onHero = null;
    if (t.id === 'bag') page(pane, by('gear'), !apart);
    else page(pane, t, !apart || !!t.head);
    if (t.id === 'char' && !other) by('talk').mount(pane, ctx);
    // вещь лежит в одном месте: что на герое, в сумке рядом не повторяется
    if (t.id === 'bag') ctx.ui.onHero = new Set([.../** @type {NodeListOf<HTMLElement>} */ (pane.querySelectorAll('.ft-card[data-uid]'))].map((n) => n.dataset.uid));
    if (other) page(p2, by(other), false);
    side.dock(rolls);
    hand.hidden = M !== 'desk';
    if (M !== 'desk') return;
    if (t.id === 'fight') {
      // «Действует» на компьютере всегда на виду в «руке», его место в верхнем ряду у поиска
      const row = pane.querySelector('.ft-top3');
      row?.querySelector(ctx.hero.state?.turn ? '.ft-now.is-empty' : '.ft-now')?.remove();
      row?.append(look.el);
      search();
    }
    drawHand();
  }

  /** Лист снова телефонный: убрать страницы. */
  function off() {
    if (!app.dataset.wide) return;
    for (const k of ['wide', 'hand', 'rolls', 'two']) delete app.dataset[k];
    for (const n of [hero, p2, hand]) { n.replaceChildren(); n.hidden = true; n.remove(); }
    ctx.ui.onHero = null;
    side.dock(false);
    // подписи вкладок вернутся сами: лицо кнопки рисуется заново
    for (const id of Object.keys(BOTH)) delete tabBtns[id].dataset.face;
  }

  // другая вкладка: недоотвеченный вопрос прежней закрывается, как от «Отмена»
  const asks = () => /** @type {HTMLElement[]} */ ([...app.querySelectorAll('.app-notice:not(.is-off) .go-soft')]);
  bar.addEventListener('click', (e) => { if (wide() && /** @type {Element} */ (e.target).closest('.tab')) for (const b of asks()) b.click(); }, true);

  // ——— мышь: вещь из сумки едет в руку ———
  /** @type {null | {c: HTMLElement, x: number, y: number, bag: boolean, g?: HTMLElement, spot?: HTMLElement | null}} */
  let drag = null;
  app.addEventListener('pointerdown', (e) => {
    if (!wide() || e.pointerType !== 'mouse' || e.button !== 0 || app.dataset.tab !== 'bag') return;
    const c = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest('.sheet > .sheet-pane .ft-card[data-uid]'));
    if (c) drag = { c, x: e.clientX, y: e.clientY, bag: p2.contains(c) };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.g) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      const r = drag.c.getBoundingClientRect(), a = app.getBoundingClientRect();
      drag.g = /** @type {HTMLElement} */ (drag.c.cloneNode(true));
      drag.g.classList.add('w-ghost');
      Object.assign(drag.g.style, { left: `${r.left - a.left}px`, top: `${r.top - a.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      app.append(drag.g);
      drag.c.classList.add('w-gone');
      app.classList.add('w-drag');
    }
    drag.g.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`;
    const to = drag.bag ? '[data-hand]:not(.sheet), .g2-sec[data-sec="worn"]' : '[data-hand]:not(.sheet), .w-p2';
    const spot = /** @type {HTMLElement | undefined} */ (document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.matches(to))) || null;
    if (spot === drag.spot) return;
    drag.spot?.classList.remove('w-over');
    spot?.classList.add('w-over');
    drag.spot = spot;
  });
  /** Вещь положили. @param {HTMLElement} spot @param {string} uid @returns {boolean} легла ли */
  function put(spot, uid) {
    /** @type {any[]} */
    let cmds;
    if (spot === p2) cmds = [{ t: 'item.off', uid }, { t: 'item.ready', uid, on: false }];
    else {
      const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
      /** @type {string[]} */
      const can = it ? placesOf(ctx, it) : [];
      const busy = (/** @type {string} */ s) => (tryOn(ctx, uid, s)?.off.length ? 1 : 0);
      const list = spot.dataset.sec === 'worn'
        ? can.filter((s) => !HANDS.includes(s)).sort((a, b) => busy(a) - busy(b))
        : (spot.dataset.hand === 'off' ? ['off', 'shield', 'both', 'main'] : ['main', 'both', 'off', 'shield']).filter((s) => can.includes(s));
      cmds = list.map((slot) => ({ t: 'item.wear', uid, slot }));
    }
    if (!cmds.length) return false;
    // сперва примеряем на копии: отказ покажется один раз и только настоящий
    const ok = cmds.find((c) => !apply(ctx.hero, c, ctx.rules).no);
    if (!ok) { if (spot !== p2) ctx.play(cmds[0]); return false; }
    ctx.play(ok);
    return true;
  }
  const drop = (/** @type {boolean} */ on) => {
    const d = drag;
    drag = null;
    if (!d?.g) return;
    const g = d.g;
    app.classList.remove('w-drag');
    d.spot?.classList.remove('w-over');
    // отпущенная вещь — не нажатая: карточка её не открывается
    const eat = (/** @type {Event} */ e) => { e.stopPropagation(); e.preventDefault(); };
    addEventListener('click', eat, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', eat, true), 0);
    if (on && d.spot && put(d.spot, d.c.dataset.uid || '')) { g.remove(); ctx.redraw(); return; }
    const back = () => { g.remove(); d.c.classList.remove('w-gone'); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { back(); return; }
    g.animate([{}, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = back;
  };
  addEventListener('pointerup', () => drop(true));
  addEventListener('pointercancel', () => drop(false));

  // ——— клавиатура (компьютер) ———
  /** Видимая главная кнопка окна. @param {string} sel */
  const mainBtn = (sel) => /** @type {HTMLButtonElement[]} */ ([...app.querySelectorAll(sel)]).find((b) => b.offsetParent && !b.disabled);
  addEventListener('keydown', (e) => {
    if (wide() !== 'desk' || !app.isConnected || e.defaultPrevented) return;
    const at = document.activeElement;
    const typing = at instanceof HTMLInputElement || at instanceof HTMLTextAreaElement;
    if (e.key === 'Escape') {
      const ask = asks().pop();
      e.preventDefault();
      if (ask) ask.click();
      else if (rolling()) /** @type {HTMLElement | null} */ (app.querySelector(':scope > .r2-layer .r2-x'))?.click();
      else if (drawer.open) drawer.back();
      else clearFind();
      return;
    }
    if (e.key === 'Enter') {
      if (e.repeat || (typing && at !== look.inp)) return;
      // кнопка, выбранная клавишей Tab, нажимается сама
      if (at instanceof HTMLButtonElement && at.matches(':focus-visible')) return;
      if (at === look.inp) {
        const f = /** @type {HTMLElement | null} */ (found.isConnected ? found.querySelector('.w-hit') : null);
        if (f) { e.preventDefault(); look.inp.blur(); anchorNext(f); f.click(); }
        return;
      }
      const main = mainBtn(rolling() ? '.r2-layer .go:not(.go-soft)' : '.app-notice:not(.is-off) .go:not(.go-soft), .drawer-layer .drawer.is-in .go:not(.go-soft)');
      if (main) { e.preventDefault(); main.click(); }
      return;
    }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyZ') {
      if (rolling()) return;
      e.preventDefault();
      if (ctx.canUndo && !ctx.play({ t: 'undo' }).no) { drawer.hide(); ctx.redraw(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || rolling() || asks().length) return;
    const d = /^Digit([1-9])$/.exec(e.code);
    if (d) {
      const b = /** @type {HTMLElement[]} */ ([...bar.querySelectorAll('.tab')]).filter((x) => !x.hidden)[Number(d[1]) - 1];
      if (b && !b.classList.contains('is-on')) b.click();
      return;
    }
    // начал печатать: буква сразу ложится в поиск
    if (/^\p{L}$/u.test(e.key)) { drawer.hide(); if (o.tabOf() !== 'fight') o.setTab('fight'); look.inp.value = ''; look.inp.focus(); }
  });

  addEventListener('resize', () => {
    if (!app.isConnected) return;
    const was = wide(), m = wideOf(innerWidth, innerHeight);
    // клавиатура планшета забирает пол-экрана: лист под пальцами вид не меняет
    if (was && !m && innerWidth >= 700 && document.activeElement instanceof HTMLElement && document.activeElement.matches('input, textarea')) return;
    if (!was && !m) return;
    setWide(m);
    if (was !== m) drawer.hide();
    o.redraw();
  });
  return { draw, off };
}
