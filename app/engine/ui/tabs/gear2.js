// «ЭКИПИРОВКА» (2026-12-23). Окна мест — tabs/gear.js.
//
// ЗАМЫСЕЛ. Экран отвечает на три вопроса сверху вниз: что на мне, что работает от настройки, чем я бьюсь.
//  • Образ героя в центре, вокруг него шесть мест: слева руки и защита, справа одежда, украшения, сумки (расклад выбрал
//    Алексей 2026-12-19; на самом образе отметок нет, 2026-12-20). Все шесть мест одного размера, той же высоты, что плитка.
//    Пустое место — пунктир и слово, что с ним сделать («взять», «надеть · 2»).
//  • «Настройка» — лоток с гнёздами: ромбы в заголовке горят по числу занятых, настроенные вещи лежат в лотке своими
//    плитками. Свободные гнёзда — одна пунктирная плитка, а не три одинаковых кнопки.
//  • «Наготове к бою» — стойка с оружием, которое видно на «Бое».
//  • Плитка вещи общая (tile.js, item-gist.js): та же самая, что в «Предметах», и нажатие открывает ту же карточку вещи.
// Чего здесь нет: круга «Класс доспеха» (он в шапке героя на каждой вкладке) и кнопки «+ надеть» (то же делают сами места).
// Две кнопки на экране не делают одно и то же (Алексей 2026-12-23).
//  • ПРИМЕРКА (tryon.js): в окне места у каждой вещи видно, что изменится в числах героя, если её надеть: «КД 15 → 17».
// Своего движения на экране нет: вещь надевают в окне поверх него, на экране видно уже готовое.
//
// Меры: места образа шириной (экран − 86) / 3, как плитка броска в левой шторке; плитки лотков (экран − 86) / 2, как на
// «Бое». Проверка tests/ui/gear2.test.js.

import { el, btn } from './parts.js';
import { tileOf, tileEl, attSign } from '../tile.js';
import { markPlace, wholeWords, itemNames } from '../place.js';
import { ITEM_SHORT } from '../../../texts/ru/short-names.js';
import { num } from '../words.js';
import { nameOf, recOf, itemSheet, softBreaks } from './bag.js';
import {
  PLACES, KIND, at, hereOf, target, placesOf, wornOf, bodyOf, figurePic, troubleOf, shortHint, placeSheet, kindSheet, readyGroups, readySheet, attuneLimit, attuneSheet,
} from './gear.js';

/** Место листа: держится, пока открыт тот же герой. */
const VIEW = { hero: '', top: 0 };

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountGear2(pane, ctx) {
  if (VIEW.hero !== ctx.hero.id) Object.assign(VIEW, { hero: ctx.hero.id, top: 0 });
  const box = el('div', 'gear g2 ft-new');
  const body = el('div', 'g2-body');
  body.append(dollEl(ctx), attuneTray(ctx), readyTray(ctx));
  box.append(body);
  pane.append(box);

  const fit = () => {
    for (const s of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.g2-slot'))) fitSlot(s);
    wholeWords(body);
  };
  fit();
  body.scrollTop = VIEW.top;
  body.addEventListener('scroll', () => { VIEW.top = body.scrollTop; }, { passive: true });
  const wide = () => { if (body.isConnected) fit(); else removeEventListener('resize', wide); };
  addEventListener('resize', wide);
}

// ——— образ и шесть мест ———

/** @param {any} ctx */
function dollEl(ctx) {
  const doll = el('section', 'g2-doll');
  const left = el('div', 'g2-col');
  const right = el('div', 'g2-col');
  const both = at(ctx, 'both')[0];
  left.append(handSlot(ctx, 'main'));
  if (both) {
    // двуручное держат обе руки: второе место занято той же вещью, нажимать на нём нечего
    const s = slotEl(null, 'off', PLACES.off.n, 'держит то же', '');
    s.classList.add('is-same');
    left.append(s);
  } else left.append(handSlot(ctx, 'off'));
  left.append(kindSlot(ctx, 'protect'));
  for (const k of ['clothes', 'jewel', 'bags']) right.append(kindSlot(ctx, k));
  doll.append(left, figurePic(ctx), right);
  return doll;
}

/**
 * Место у образа: подпись, что там, что оно даёт.
 * @param {(() => void) | null} onTap @param {string} id @param {string} cap подпись места @param {string} n имя вещи или «Свободна»
 * @param {string} h третья строка @param {number} [q] сколько надето
 */
function slotEl(onTap, id, cap, n, h, q = 0) {
  const b = onTap ? btn('g2-slot', onTap) : el('div', 'g2-slot');
  const top = el('span', 'g2-cap');
  top.append(el('span', '', cap));
  if (q > 1) top.append(el('b', 'g2-q', num(q)));
  const nm = el('span', 'g2-n', n);
  nm.dataset.full = n;
  b.append(top, nm);
  if (h) b.append(el('span', 'g2-h', h));
  b.dataset[id === 'main' || id === 'off' ? 'place' : 'kind'] = id;
  b.setAttribute('aria-label', [cap, n, h].filter(Boolean).join(', '));
  return b;
}

/** Что не так с вещью, в три слога; что с этим делать — в окне места. */
const BAD = 'нет владения';

/** Рука: что в ней и какой урон. @param {any} ctx @param {'main'|'off'} card */
function handSlot(ctx, card) {
  const it = hereOf(ctx, card)[0];
  // «Основная рука» в узкое место не входит: коротко, полностью — в заголовке окна
  const cap = it?.eq === 'both' ? PLACES.both.n : card === 'main' ? 'В руке' : PLACES[card].n;
  const open = () => placeSheet(ctx, card);
  if (!it) {
    const s = slotEl(open, card, cap, 'Свободна', 'взять');
    s.classList.add('is-free');
    return s;
  }
  const bad = troubleOf(ctx, it);
  // беда важнее подписи места: она встаёт на её строку
  const s = slotEl(open, card, bad ? BAD : cap, nameOf(ctx, it), bad ? '' : shortHint(ctx, it));
  s.classList.toggle('is-warn', !!bad);
  return s;
}

/** Вид вещей: первая по порядку мест, остальные числом. Пусто — сколько в сумке можно надеть. @param {any} ctx @param {string} kind */
function kindSlot(ctx, kind) {
  const list = wornOf(ctx, kind);
  const shell = kind === 'protect' && bodyOf(ctx).shell;
  // у сумок место одно: сразу его окно, без списка из одной строки
  const open = () => (kind === 'bags' ? placeSheet(ctx, 'worn:bags') : kindSheet(ctx, kind));
  const armor = list.find((/** @type {any} */ x) => x.eq === 'armor');
  const bad = list.map((/** @type {any} */ x) => troubleOf(ctx, x)).find(Boolean);
  const cap = !bad ? KIND[kind].n : /скорость/.test(bad.short) ? 'скорость −10' : BAD;
  /** @type {HTMLElement} */
  let s;
  if (kind === 'protect' && !armor && (shell || list.length)) s = slotEl(open, kind, cap, shell ? 'Панцирь' : 'Без доспеха', list.length ? 'щит в руке' : '', list.length + (shell ? 1 : 0));
  else if (list.length) {
    const more = kind === 'protect' ? 'и щит' : `и ещё ${list.length - 1}`;
    s = slotEl(open, kind, cap, nameOf(ctx, list[0]), list.length > 1 ? more : kind === 'protect' ? shortHint(ctx, list[0]).replace('Класс Доспеха', 'КД').replace(/ \+ Ловкость.*/, ' + Лов') : '', list.length);
  } else {
    const can = canWear(ctx, kind);
    s = slotEl(open, kind, cap, kind === 'protect' ? 'Без доспеха' : 'Ничего', can ? `надеть · ${can}` : '');
    s.classList.add(can ? 'is-free' : 'is-none');
  }
  s.classList.toggle('is-warn', !!bad);
  return s;
}

/** Сколько вещей сумки можно надеть в этот вид. @param {any} ctx @param {string} kind */
function canWear(ctx, kind) {
  return (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq === undefined && KIND[kind].rows.some(([card]) => (
    card === 'off' ? placesOf(ctx, x).includes('shield') : !(card === 'armor' && bodyOf(ctx).shell) && target(placesOf(ctx, x), card, ctx, x)))).length;
}

/**
 * Имя вещи на месте при том же размере места: сначала перенос по слогу и шрифт на точку-две меньше, потом короткое имя
 * (целиком оно в окне места). Имя в две строки занимает и третью (что даёт — в окне по нажатию).
 * @param {HTMLElement} s
 */
function fitSlot(s) {
  const nm = /** @type {HTMLElement} */ (s.querySelector('.g2-n'));
  const h = /** @type {HTMLElement | null} */ (s.querySelector('.g2-h'));
  const full = nm.dataset.full || '';
  nm.style.removeProperty('font-size');
  nm.textContent = full;
  const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3;
  const names = [full, ITEM_SHORT[full] || full.replace(/^Волшебная палочка(?= )/, 'Палочка'), ...itemNames(full)];
  for (const n of names) {
    nm.style.removeProperty('font-size');
    nm.textContent = n;
    if (cut()) nm.textContent = softBreaks(n);
    for (const size of [12.5, 12, 11.5, 11]) { if (!cut()) break; nm.style.fontSize = `${size}px`; }
    if (!cut()) break;
  }
  if (h) h.classList.toggle('is-gone', nm.offsetHeight > 20);
}

// ——— лотки ———

/** Заголовок раздела: слово, линейка, справа то, что к нему относится. @param {string} title @param {HTMLElement | null} side */
function headEl(title, side) {
  const h = el('h3', 'm2-h b2-h');
  h.append(el('span', '', title));
  if (side) h.append(side);
  return h;
}

/** Плитка вещи с её карточкой. @param {any} ctx @param {any} it @param {number} [n] сколько таких всего */
function thing(ctx, it, n) {
  const t = tileOf(ctx, { kind: 'item', it });
  if (n && n > 1) t.q = n;
  const b = tileEl(t, () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
  b.dataset.uid = it.uid;
  return b;
}

/** Настройка: ромбы по пределу героя, вещи в гнёздах, свободные гнёзда одной плиткой. @param {any} ctx */
function attuneTray(ctx) {
  const on = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.att);
  const { max } = attuneLimit(ctx);
  const sec = el('section', 'm2-sec g2-sec');
  sec.dataset.sec = 'attune';
  const pips = el('span', 'm2-well g2-pips');
  pips.setAttribute('aria-label', `занято ${on.length} из ${max}`);
  for (let i = 0; i < max; i++) pips.append(attSign(i < on.length));
  const tray = markPlace(el('div', 'g2-tray'), 'gear.attune');
  for (const it of on) tray.append(thing(ctx, it));
  if (on.length < max) {
    const b = btn('b2-empty g2-free', () => attuneSheet(ctx));
    b.append(el('span', '', 'Настроиться'), el('small', '', `свободно ${max - on.length}`));
    tray.append(b);
  }
  /** @type {HTMLElement} */
  let side = pips;
  if (on.length >= max) { // свободного гнезда нет: окно «Настройка» (сколько можно и откуда предел) открывает сам желобок
    side = btn('b2-edit g2-full', () => attuneSheet(ctx));
    side.setAttribute('aria-label', `Настройка: занято ${on.length} из ${max}`);
    side.append(pips, el('span', 'b2-edit-go', '›'));
  }
  sec.append(headEl('Настройка', side), tray);
  return sec;
}

/** Оружие наготове: на «Бое» видно только его. @param {any} ctx */
function readyTray(ctx) {
  const sec = el('section', 'm2-sec g2-sec');
  sec.dataset.sec = 'ready';
  const groups = readyGroups(ctx);
  const any = (ctx.sheet.attacks || []).some((/** @type {any} */ a) => a.kind === 'weapon');
  /** @type {HTMLElement | null} */
  let edit = null;
  if (groups.length) {
    edit = btn('b2-edit', () => readySheet(ctx));
    edit.append(el('span', '', 'изменить'), el('span', 'b2-edit-go', '›'));
  }
  sec.append(headEl('Наготове к бою', edit));
  if (!any) {
    sec.append(el('p', 'm2-note', 'Оружия в сумке нет. Положите его в «Предметах».'));
    return sec;
  }
  const tray = markPlace(el('div', 'g2-tray'), 'gear.ready');
  for (const g of groups) {
    const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === g.a.uid);
    if (it) tray.append(thing(ctx, it, g.n));
  }
  if (!groups.length) {
    const b = btn('b2-empty g2-free', () => readySheet(ctx));
    b.append(el('span', '', 'Выбрать оружие'));
    tray.append(b);
  }
  sec.append(tray, el('p', 'm2-note g2-note', groups.length ? 'На «Бое» видно только это оружие.' : 'Пока ничего не выбрано, на «Бое» нет атак оружием.'));
  return sec;
}
