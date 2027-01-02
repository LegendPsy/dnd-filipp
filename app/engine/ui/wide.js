// @ts-check
// ЛИСТ ДЛЯ ПЛАНШЕТА И КОМПЬЮТЕРА (Алексей 2026-12-25: «не просто увеличенные, растянутые иконки… отдельно разработанная
// логика для них»; показ одобрен в тот же день: «мне все подходит, все здорово»). Детали те же, что на телефоне, и берутся
// из тех же файлов; здесь только где что лежит и что умеют мышь и клавиши. Какой вид сейчас — wide-mode.js.
//
//  ПЛАНШЕТ — КНИГА ИЗ ДВУХ СТРАНИЦ. Описание, вопрос и кубики ложатся на соседнюю страницу: нажал слева, открылось справа,
//   и наоборот. Лист не закрывается, нажатая плитка обведена. Рядом лежат: «Бой» и броски, «Умения» и броски, «Персонаж» и
//   «Отыгрыш», «Экипировка» и «Предметы». Стоя вкладки внизу, лёжа сбоку, под большим пальцем.
//  КОМПЬЮТЕР — ОБЕ ШТОРКИ ВСЕГДА ПО БОКАМ (Алексей 2026-12-26: «всегда должны быть справа и слева. Все остальное меняется…
//   в центральной»). Герой и его броски (side.js) | середина | поиск и «Умения и магия» (magic2.js). Середина живёт как
//   телефон: в ней вкладки, вопросы и кубики, описание встаёт у нажатой плитки (cards.js).
//  «Бой» нигде не прокручивается (Алексей 2026-12-25: «чтобы вот эти поля всегда умещались… как в мобильной версии»): в
//   полях то, что вошло, остальное на вкладке «Умения», а на компьютере в правой шторке.
//  Описание по наведению мыши нарочно не открывается: по пути к кнопке мышь меняла бы карточку.
//
// ДВИЖЕНИЕ (одно, только мышью). Причина: рука взяла вещь. Она отрывается от своего места (там остаётся бледный след) и
// едет за мышью 1:1; место, куда её можно положить, обводится. Отпустил над ним — вещь там; мимо — возвращается домой.

import { el, btn } from './tabs/parts.js';
import { magicSections, fitCells } from './magic2.js';
import { tileEl } from './tile.js';
import { findBox } from './fields.js';
import { markPlace } from './place.js';
import { anchorNext } from './cards.js';
import { fightItems } from './tabs/fight.js';
import { heroTop } from './tabs/top.js';
import { placesOf } from './tabs/gear.js';
import { tryOn } from './tryon.js';
import { apply } from '../core/apply.js';
import { wide, wideOf, setWide } from './wide-mode.js';
import { openUnder } from './desk-open.js';
import { closeTop } from './win-back.js';
import { enterIsTabbed } from './tabbed.js';

/** Имена вкладок, под которыми лежат сразу обе стороны монетки. @type {Record<string, string>} */
const BOTH = { char: 'Герой', bag: 'Вещи' };
/** Что лежит рядом с открытой вкладкой. @type {Record<string, string>} */
const NEXT = { char: 'talk', bag: 'bag' };
/** На мониторе такой ширины «Персонаж» и «Отыгрыш» лежат двумя страницами, а броски видны и на «Вещах». */
const ROOMY = 1720;
/** С такой ширины середина «Героя» делится на два столбца. */
const DUO = 1340;
const HANDS = ['main', 'off', 'both', 'shield'];

const fold = (/** @type {string} */ t) => t.toLowerCase().replace(/ё/g, 'е').replace(/\u00ad/g, '');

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
  // правая сторона компьютера: правая шторка, которая всегда на месте. Сверху поиск, под ним сам лист (magic2.js)
  const right = el('aside', 'w-right');
  const leaf = el('div', 'w-magic');
  for (const n of [hero, p2, right]) n.hidden = true;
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
  const found = markPlace(el('div', 'w-found ft-grid ft-new'), 'wide.found');
  const look = findBox('Найти умение или заклинание', () => search(), { label: 'Найти умение или заклинание', boxCls: 'w-find' });
  look.el.append(el('kbd', '', 'Enter'));
  right.append(look.el, leaf);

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
    const q = fold(look.inp.value.trim());
    right.classList.toggle('is-find', !!q);
    if (!q) { found.remove(); return; }
    const list = hits(q);
    found.replaceChildren(...(list.length ? list : [el('p', 'ft-empty', 'Такого у героя нет. Сотрите буквы, и вернётся всё.')]));
    right.append(found);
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

  /** Нарисовать открытую вкладку страницами. @param {Tab} t */
  function draw(t) {
    const M = wide();
    // на телефоне этих страниц в листе нет совсем
    if (!hero.isConnected) pane.after(p2, hero, right);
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
    const other = NEXT[t.id] && !melted && !(t.id === 'char' && M === 'desk') ? NEXT[t.id] : '';
    // на компьютере обе шторки стоят по бокам на любой вкладке
    const rolls = M === 'desk' || !other;
    app.dataset.rolls = rolls ? '1' : '0';
    // в обычном окне экипировка и сумка делят середину по высоте
    app.dataset.two = !other ? '0' : M === 'desk' && !roomy ? 'v' : '1';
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
    // компьютер: «Персонаж» и «Отыгрыш» одной страницей в два столбца, под числами запасы и состояния (desk-open.js)
    app.dataset.duo = t.id === 'char' && M === 'desk' && app.clientWidth >= DUO ? '1' : '0';
    if (t.id === 'char' && !other) {
      by('talk').mount(pane, ctx);
      if (app.dataset.duo === '1') openUnder(ctx, pane);
    }
    // вещь лежит в одном месте: что на герое, в сумке рядом не повторяется
    if (t.id === 'bag') ctx.ui.onHero = new Set([.../** @type {NodeListOf<HTMLElement>} */ (pane.querySelectorAll('.ft-card[data-uid]'))].map((n) => n.dataset.uid));
    if (other) page(p2, by(other), false);
    halve();
    side.dock(rolls);
    right.hidden = M !== 'desk';
    if (M !== 'desk') return;
    ctx.magicTab(leaf);
    if (look.inp.value) search();
  }

  /**
   * «Вещи» в обычном окне: экипировка сверху, сумка снизу, поровну. Окно невысокое, и чего-то одного больше (ШЭ-9): место
   * берётся у того, у кого оно пустует, а сумке остаётся хотя бы столько, чтобы были видны все её закладки.
   */
  function halve() {
    app.style.removeProperty('--split');
    if (app.dataset.two !== 'v') return;
    const up = /** @type {HTMLElement | null} */ (pane.querySelector('.g2-body')), low = /** @type {HTMLElement | null} */ (p2.querySelector('.b2-list'));
    if (!up || !low) return;
    /** Высота страницы, если показать её список целиком. @param {HTMLElement} box @param {HTMLElement} list */
    const whole = (box, list) => { const last = /** @type {HTMLElement | null} */ (list.lastElementChild?.matches('.melt-sign') ? list.lastElementChild.previousElementSibling : list.lastElementChild); return box.offsetHeight - list.clientHeight + (last ? last.offsetTop - (last.offsetParent === list ? 0 : list.offsetTop) + last.offsetHeight + 14 : 0); };
    const all = app.clientHeight, half = all / 2, g = 8;
    const top = whole(pane, up), bot = whole(p2, low), mine = half - g * 1.5;
    let cut = half;
    if (top > mine && bot < mine) cut = Math.min(all - g * 1.5 - bot, top + g * 1.5);
    else if (bot > mine && top < mine) cut = Math.max(top + g * 1.5, all - g * 1.5 - bot);
    const tabs = /** @type {HTMLElement[]} */ ([...p2.querySelectorAll('.side-tabs > .side-t')]);
    if (tabs.length) {
      const nav = /** @type {HTMLElement} */ (tabs[0].parentElement), leaf = /** @type {HTMLElement} */ (nav.parentElement);
      const least = leaf.getBoundingClientRect().top - p2.getBoundingClientRect().top + 17 + 20 + tabs.length * 44 + 10;
      cut = Math.min(cut, all - g * 1.5 - least);
    }
    if (Math.abs(cut - half) > 1) app.style.setProperty('--split', `${Math.round(cut)}px`);
  }

  /** Лист снова телефонный: убрать страницы. */
  function off() {
    if (!app.dataset.wide) return;
    for (const k of ['wide', 'hand', 'rolls', 'two', 'duo']) delete app.dataset[k];
    for (const n of [hero, p2, right]) { if (n !== right) n.replaceChildren(); n.hidden = true; n.remove(); }
    ctx.ui.onHero = null;
    app.style.removeProperty('--split');
    side.dock(false);
    // подписи вкладок вернутся сами: лицо кнопки рисуется заново
    for (const id of Object.keys(BOTH)) delete tabBtns[id].dataset.face;
  }

  // другая вкладка: недоотвеченный вопрос прежней закрывается, как от «Отмена» (ответ за игрока не нажимаем: ответы-числа тоже тихие кнопки)
  const stops = () => /** @type {HTMLElement[]} */ ([...app.querySelectorAll('.app-notice:not(.is-off) :is(.ask-no, .r2-quit-stay)')]);
  const asks = () => /** @type {HTMLElement[]} */ ([...app.querySelectorAll('.app-notice:not(.is-off) .go-soft')]);
  bar.addEventListener('click', (e) => { if (wide() && /** @type {Element} */ (e.target).closest('.tab')) for (const b of stops()) b.click(); }, true);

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
    if (spot && ways(spot, drag.c.dataset.uid || '').ok) spot.classList.add('w-over');
    drag.spot = spot;
  });
  /** Чем вещь ложится на это место: все способы и первый, который удастся. @param {HTMLElement} spot @param {string} uid */
  function ways(spot, uid) {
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
    // примеряем на копии: место светится, только если вещь на него ляжет, и отказ покажется один раз и только настоящий
    return { cmds, ok: cmds.find((c) => !apply(ctx.hero, c, ctx.rules).no) };
  }
  /** Вещь положили. @param {HTMLElement} spot @param {string} uid @returns {boolean} легла ли */
  function put(spot, uid) {
    const { cmds, ok } = ways(spot, uid);
    if (!cmds.length) return false;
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

  // ——— клавиатура ———
  // Esc, Enter, цифры и Ctrl+Z работают в любом окне: то же окно с увеличением страницы или айпад с клавиатурой уже
  // «компьютера» (ШЭ-5). Поиск печатью только там, где есть само поле поиска.
  /** Видимая главная кнопка окна. @param {string} sel */
  const mainBtn = (sel) => /** @type {HTMLButtonElement[]} */ ([...app.querySelectorAll(sel)]).find((b) => b.offsetParent && !b.disabled);
  addEventListener('keydown', (e) => {
    if (!app.isConnected || e.defaultPrevented) return;
    // поле могло само ответить на Enter и отпустить фокус: клавиша всё равно была его
    const at = e.target instanceof HTMLInputElement ? e.target : document.activeElement;
    const typing = at instanceof HTMLInputElement || at instanceof HTMLTextAreaElement;
    if (e.key === 'Escape') {
      e.preventDefault();
      // в поиске набрано слово: сначала стирается оно
      if (at instanceof HTMLInputElement && at !== look.inp && at.type === 'search' && at.value) { at.value = ''; at.dispatchEvent(new Event('input', { bubbles: true })); return; }
      if (!closeTop(app)) clearFind();
      return;
    }
    if (e.key === 'Enter') {
      // число вписано («Сколько урона»): Enter записывает его главной кнопкой окна
      if (e.repeat || (typing && at !== look.inp && !(wide() && at.matches('.ft-num > .fld-num')))) return;
      // кнопка, выбранная клавишей Tab, нажимается сама; следующий Enter уже для окна, которое она открыла
      if (enterIsTabbed()) return;
      if (at === look.inp) {
        const f = /** @type {HTMLElement | null} */ (found.isConnected ? found.querySelector('.w-hit') : null);
        if (f) { e.preventDefault(); look.inp.blur(); anchorNext(f); f.click(); }
        return;
      }
      // последний шаг броска: главной кнопки нет, осталось «Готово» (ШЭ-2); на единице осталось одно тихое «Мимо»:
      // Enter жмёт и его, раньше он молчал на каждом двадцатом броске (ночная проверка 2026-12-31)
      const main = rolling() ? mainBtn('.r2-layer .go:not(.go-soft)') || mainBtn('.r2-layer .r2-done') || mainBtn('.r2-foot .r2-step:only-child')
        // карточка ещё выезжает (первые кадры, `.is-in` нет): быстрый Enter всё равно её, раньше он пропадал
        : mainBtn('.app-notice:not(.is-off) .go:not(.go-soft), .drawer-layer:not([hidden]) .drawer:not(.is-out):not(.is-behind) .go:not(.go-soft)');
      // кубики ещё катятся, жать нечего: клавишу всё равно забирает окно броска. Иначе браузер нажимал плитку под ним
      // (на ней остался фокус от мыши), и бросок пропадал (2027-01-01)
      if (main || rolling()) e.preventDefault();
      main?.click();
      return;
    }
    // стрелки ходят по найденному
    if (at === look.inp && found.isConnected && /^Arrow(Up|Down)$/.test(e.key)) {
      const list = /** @type {HTMLElement[]} */ ([...found.querySelectorAll('.ft-card')]), i = list.findIndex((x) => x.classList.contains('w-hit'));
      const to = list[Math.max(0, Math.min(list.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
      e.preventDefault();
      if (!to) return;
      list[i]?.classList.remove('w-hit');
      to.classList.add('w-hit');
      to.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (typing || ctx.raise) return; // героя ещё нет: ни вкладок, ни отмены шага, ни поиска по листу
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyZ') {
      if (rolling()) return;
      e.preventDefault();
      if (ctx.canUndo && !ctx.play({ t: 'undo' }).no) { drawer.hide(); ctx.redraw(); }
      return;
    }
    if (!wide() || e.ctrlKey || e.metaKey || e.altKey || rolling() || asks().length) return;
    const d = /^Digit([1-9])$/.exec(e.code);
    if (d) {
      const b = /** @type {HTMLElement[]} */ ([...bar.querySelectorAll('.tab')]).filter((x) => !x.hidden)[Number(d[1]) - 1];
      if (b && !b.classList.contains('is-on')) b.click();
      return;
    }
    // начал печатать: буква сразу ложится в поиск
    if (wide() === 'desk' && /^\p{L}$/u.test(e.key)) { look.inp.value = ''; look.inp.focus(); }
  });

  addEventListener('resize', () => {
    if (!app.isConnected) return;
    const was = wide(), m = wideOf(innerWidth, innerHeight);
    // клавиатура планшета забирает пол-экрана: лист под пальцами вид не меняет
    if (was && !m && innerWidth >= 700 && document.activeElement instanceof HTMLElement && document.activeElement.matches('input, textarea')) return;
    if (!was && !m) return;
    setWide(m);
    // открытая карточка, а с ней бросок, вопрос и урок остаются: новое место у плитки карточка находит сама (drawer.js)
    o.redraw();
  });
  return { draw, off };
}
