// «ПРЕДМЕТЫ»: ОДИН ЛИСТ СУМКИ (2026-12-23). Карточка вещи и её дела — tabs/bag.js.
//
// ЗАМЫСЕЛ. Сумка — это лист с закладками. Сверху две строки, которые нужны всегда: деньги с грузом и поиск с «Находкой».
// Всё остальное место — вещи: общая плитка (tile.js) того же размера, что на «Бое» и в правой шторке, две в ряд.
//  • Плитка вещи одна и та же везде (в сумке, «Под рукой», на «Экипировке»): значок её вида, имя, сколько штук и что она
//    даёт (item-gist.js). Надетая — с золотым значком. Число и заряды видны сразу, искать их в карточке не надо.
//  • Справа из-под листа торчат закладки полок, «разделители папки» (side-tabs.js). Нажатие докатывает лист
//    до полки, а не прячет остальное: раньше выбранная полка убирала прочие вещи, и человек искал пропажу. Открытая закладка идёт за листом сама.
//  • «Под рукой» — первая полка. Закреплённая вещь лежит только на ней: второй такой же плитки ниже нет (Алексей
//    2026-12-23: две кнопки на экране не делают одно и то же).
//  • Поиск всегда на виду и ищет по всей сумке.
//  • «Компоненты заклинаний» — строка вверху листа, и только когда чего-то не хватает.
// Ширина: лист вещей = две плитки «Боя» и промежуток, остаток экрана (40 точек) — закладки; размер плитки поэтому не
// меняется ни на одном телефоне (проверка tests/ui/bag2.test.js).
//
// ДВИЖЕНИЕ (одно). Причина: палец держит вещь. Она отрывается от полки, переезжает на своё новое место («Под рукой» или
// обратно на полку), соседи следом смыкаются там, где она лежала, и раздвигаются там, куда она легла. Вещь не гаснет в
// одном месте и не возникает в другом: видно, куда её положили. При «меньше движения» в системе всё встаёт сразу.

import { icon, lineIcon } from '../icons.js';
import { num, pounds, plural } from '../words.js';
import { el } from './parts.js';
import { tileOf, tileEl, freeTile } from '../tile.js';
import { fitTiles } from '../picks.js';
import { addBtn, editBtn, pursePlate } from '../kit.js';
import { markPlace } from '../place.js';
import {
  GROUPS, COLLATOR, shelfOf, carried, matches, rowName, moneySheet, loadSheet, compNeeds, compSheet, handSheet, addSheet, itemSheet, holdPinItem,
} from './bag.js';
import { barPlate } from '../nums.js';
import { sideTabs, sideTab } from '../side-tabs.js';
import { partHead } from '../heads.js';
import { edgeMelt } from '../melt.js';
import { findBox } from '../fields.js';
import { pickRow } from '../rows.js';
import { withArt } from '../sign-art.js';

/** Что было на экране: поиск и место листа; держится, пока открыт тот же герой. */
const VIEW = { hero: '', q: '', top: 0 };

/** Закладки: короткое слово и значок полки. Полное имя полки — в её заголовке. @type {Record<string, {n: string, ic: string}>} */
const TAB = {
  hand: { n: 'Под рукой', ic: '' }, use: { n: 'Расход', ic: 'potion' }, magic: { n: 'Магия', ic: 'wondrous' }, arms: { n: 'Оружие', ic: 'sword' },
  treasure: { n: 'Ценное', ic: 'gem' }, other: { n: 'Прочее', ic: 'pack' },
};

/** С какого числа вещей полка «Под рукой» стоит, даже пустая: пока вещей мало, всё видно и так. */
const MANY = 8;


const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountBag2(pane, ctx) {
  if (VIEW.hero !== ctx.hero.id) Object.assign(VIEW, { hero: ctx.hero.id, q: '', top: 0 });
  const box = el('div', 'bag b2 ft-new');
  /** @type {any[]} */
  // на широком экране сумка лежит рядом с «Экипировкой»: что на герое, в сумке не повторяется
  const items = (ctx.hero.bag?.items || []).filter((/** @type {any} */ it) => !ctx.ui.onHero?.has(it.uid));
  const pins = new Set((ctx.hero.prefs?.pins || []).filter((/** @type {any} */ p) => p.k === 'item').map((/** @type {any} */ p) => p.id));

  const list = el('div', 'b2-list');
  const melt = edgeMelt(list);
  const tabs = sideTabs('Полки сумки', pane);
  const leaf = el('div', 'b2-leaf');
  leaf.append(list, tabs.el);
  box.append(topRow(ctx), findRow(ctx, () => { VIEW.top = 0; build(); }), leaf);
  pane.append(box);

  /** @type {{key: string, el: HTMLElement, tab: HTMLElement | null}[]} */
  let secs = [];
  let cur = 0;
  /** Полка, к которой лист едет сам после нажатия закладки: пока едет, чужие закладки не загораются. */
  let held = -1;
  /** Лист едет сам (номер езды, 0 — стоит) и где он остановился. */
  let run = 0, runs = 0, rest = 0;

  /** Полки листа. @returns {{key: string, title: string, items: any[], edit?: () => void}[]} */
  function shelves() {
    const q = VIEW.q.trim();
    // на полке сначала надетое и что в руках, потом по названию
    const order = (/** @type {any} */ a, /** @type {any} */ b) => (a.eq === undefined ? 1 : 0) - (b.eq === undefined ? 1 : 0) || COLLATOR.compare(rowName(ctx, a), rowName(ctx, b));
    const found = q ? items.filter((it) => matches(ctx, it, q)) : items;
    /** @type {{key: string, title: string, items: any[], edit?: () => void}[]} */
    const out = [];
    if (!q) {
      // «Под рукой» — в том порядке, в каком закрепляли
      const mine = [...pins].map((id) => items.find((it) => it.uid === id)).filter(Boolean);
      if (mine.length || items.length >= MANY) out.push({ key: 'hand', title: 'Под рукой', items: mine, edit: () => handSheet(ctx) });
    }
    for (const g of GROUPS) {
      const mine = found.filter((it) => shelfOf(ctx, it) === g.id && (q || !pins.has(it.uid))).sort(order);
      if (mine.length) out.push({ key: g.id, title: g.n, items: mine });
    }
    return out;
  }

  function build() {
    list.replaceChildren();
    secs = [];
    const q = VIEW.q.trim();
    const need = q ? [] : compNeeds(ctx);
    if (need.some((x) => !x.have)) list.append(compRow(ctx, need));
    const all = shelves();
    for (const s of all) {
      const sec = el('section', 'm2-sec b2-sec');
      sec.dataset.sec = s.key;
      sec.append(headEl(s));
      const grid = markPlace(el('div', 'm2-grid is-roomy'), `bag.${s.key}`);
      for (const it of s.items) {
        const b = tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
        b.dataset.uid = it.uid;
        // дела этой вещи: её сцена играет на этой же плитке (live/panel.js, tileFor)
        if (!it.hid) b.dataset.does = (ctx.rules.items.get(it.id)?.acts || []).map((/** @type {any} */ a) => a.id).join(' ');
        // не изученную находку под рукой не держат: что это, ещё неизвестно
        if (!it.hid) holdPinItem(b, ctx, it.uid, () => moveTo(ctx, it.uid));
        grid.append(b);
      }
      if (!s.items.length) {
        grid.append(freeTile('Свободно', 'закрепить вещь', () => handSheet(ctx), 'b2-empty'));
      }
      sec.append(grid);
      list.append(sec);
      secs.push({ key: s.key, el: sec, tab: null });
    }
    if (!items.length) list.append(el('p', 'b2-say', 'Сумка пуста. Нажмите «Находка», чтобы положить в неё вещь.'));
    else if (!all.length) list.append(el('p', 'b2-say', `В сумке нет «${q}». Если вещь новая, нажмите «Находка».`));
    drawTabs(!!q);
    // подпись вещи та же, что на «Экипировке»: имя в одну строку — подписи достаётся вторая (picks.js)
    fitTiles(list);
    list.scrollTop = VIEW.top;
    melt();
    held = -1;
    run = 0;
    spy();
    mark(true);
  }

  /** Закладки полок. При поиске закладка полки, где ничего не нашлось, в тени. @param {boolean} q */
  function drawTabs(q) {
    const have = GROUPS.filter((g) => items.some((it) => shelfOf(ctx, it) === g.id && !pins.has(it.uid))).map((g) => g.id);
    const keys = q ? GROUPS.map((g) => g.id).filter((id) => items.some((it) => shelfOf(ctx, it) === id)) : [...(secs[0]?.key === 'hand' ? ['hand'] : []), ...have];
    box.classList.toggle('has-tabs', keys.length > 0);
    tabs.set(keys.map((key) => {
      const i = secs.findIndex((s) => s.key === key);
      const ic = TAB[key].ic ? withArt(el('i', 'bg-ic it-' + TAB[key].ic), 'it-' + TAB[key].ic) : lineIcon('on-pin', '');
      const b = sideTab(ic, TAB[key].n, i < 0 ? null : () => go(i), key === 'hand' ? 'Под рукой' : GROUPS.find((g) => g.id === key)?.n);
      b.dataset.shelf = key;
      if (i >= 0) secs[i].tab = b;
      return b;
    }));
  }

  /** Докатить лист до полки. @param {number} i */
  function go(i) {
    if (!secs[i]) return;
    held = i;
    cur = i;
    mark();
    roll(i ? secs[i].el.offsetTop + 5 : 0);
  }
  /** Лист трогается вместе с закладкой и доезжает за одно и то же время, близко полка или далеко. @param {number} goal */
  function roll(goal) {
    const from = list.scrollTop, to = Math.max(0, Math.min(goal, list.scrollHeight - list.clientHeight));
    const me = run = ++runs;
    rest = to;
    if (calm() || Math.abs(to - from) < 1) { list.scrollTop = to; run = 0; return; }
    let t0 = 0;
    const step = (/** @type {number} */ now) => {
      if (me !== run || !list.isConnected) return;
      t0 ||= now - 16;
      const t = Math.min(1, (now - t0) / 260);
      list.scrollTop = from + (to - from) * (1 - (1 - t) ** 3);
      if (t < 1) requestAnimationFrame(step); else run = 0;
    };
    requestAnimationFrame(step);
  }
  /** @param {boolean} [now] сразу, без хода */
  function mark(now) {
    tabs.open(secs[cur]?.tab, now);
  }
  /** Какая полка сейчас у верхнего края листа; в самом низу — последняя. */
  function spy() {
    // выбранная закладка держится, пока лист не увели пальцем: последние полки до верха не докатываются, и от одного
    // касания открытой становилась самая нижняя
    if (held >= 0 && !run && Math.abs(list.scrollTop - rest) > 40) held = -1;
    if (held >= 0 || !secs.length) return;
    const y = list.scrollTop + 56;
    let at = 0;
    secs.forEach((s, i) => { if (s.el.offsetTop <= y) at = i; });
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - 2 && list.scrollTop > 0) at = secs.length - 1;
    if (at !== cur) { cur = at; mark(); }
  }
  list.addEventListener('scroll', () => { VIEW.top = list.scrollTop; spy(); }, { passive: true });
  for (const ev of ['touchstart', 'wheel', 'pointerdown']) list.addEventListener(ev, () => { if (run) rest = list.scrollTop; run = 0; }, { passive: true });
  // повернули телефон: плитка сменила ширину, имена и подписи подбираются заново
  const wide = () => { if (list.isConnected) build(); else removeEventListener('resize', wide); };
  addEventListener('resize', wide);

  build();
}

/** Кошелёк и груз: две ячейки одной высоты. @param {any} ctx */
function topRow(ctx) {
  const row = el('div', 'b2-top');
  const purse = pursePlate(ctx.hero.bag?.money || {}, 'Деньги', () => moneySheet(ctx), 'b2-money');
  const have = carried(ctx), max = ctx.sheet.carry;
  const load = barPlate({ n: 'Груз', v: num(have), of: num(max), part: max ? have / max : 0, over: have > max }, () => loadSheet(ctx), 'b2-load');
  load.setAttribute('aria-label', `Груз: ${pounds(have)} из ${pounds(max)}`);
  row.append(purse, load);
  return row;
}

/** Поиск по всей сумке и «Находка». @param {any} ctx @param {() => void} refill */
function findRow(ctx, refill) {
  const row = el('div', 'b2-find');
  const look = findBox('Найти в сумке', (q) => { VIEW.q = q; refill(); }, { value: VIEW.q });
  row.append(look.el, addBtn('Находка', () => addSheet(ctx), 'b2-add'));
  return row;
}

/** Заголовок полки: слово, линейка и сколько вещей; у «Под рукой» — «изменить». @param {{title: string, items: any[], edit?: () => void}} s */
function headEl(s) {
  return partHead(s.title, { cls: 'b2-h', ...(s.edit && s.items.length ? { side: editBtn(s.edit, 'b2-edit') } : { count: s.items.length }) });
}

/** Не хватает компонента с ценой: что положить. @param {any} ctx @param {any[]} need */
function compRow(ctx, need) {
  const miss = need.filter((x) => !x.have);
  const say = miss.length > 1 ? `его ждут ${miss.length} ${plural(miss.length, 'заклинание', 'заклинания', 'заклинаний')}` : `для «${miss[0].rec.n}»`;
  return pickRow('Положите компонент', say, () => compSheet(ctx), { cls: 'b2-comp', pic: icon('points', 'b2-comp-ic'), go: true });
}

/**
 * Вещь закрепили или открепили удержанием: лист рисуется заново, и каждая плитка, что была на виду, приезжает на новое
 * место со старого. Сначала трогается сама вещь, соседи смыкаются следом.
 * @param {any} ctx @param {string} uid вещь, которую держали
 */
function moveTo(ctx, uid) {
  const tiles = () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.b2-list .b2-it[data-uid]')]);
  const view = document.querySelector('.b2-list')?.getBoundingClientRect();
  /** @type {Map<string, DOMRect>} */
  const was = new Map();
  for (const b of tiles()) {
    const r = b.getBoundingClientRect();
    if (view && r.bottom > view.top && r.top < view.bottom) was.set(String(b.dataset.uid), r);
  }
  ctx.redraw();
  if (calm()) return;
  for (const b of tiles()) {
    const id = String(b.dataset.uid), r0 = was.get(id);
    if (!r0) continue;
    const r = b.getBoundingClientRect();
    const dx = r0.left - r.left, dy = r0.top - r.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    const lead = id === uid;
    if (lead) b.classList.add('is-carried');
    const run = b.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: lead ? 280 : 220, delay: lead ? 0 : 70, easing: 'cubic-bezier(.3, .1, .2, 1)', fill: 'backwards' });
    if (lead) run.onfinish = () => b.classList.remove('is-carried');
  }
}
