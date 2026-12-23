// «ЭКИПИРОВКА»: ЧТО У ГЕРОЯ В ДЕЛЕ (Алексей 2026-12-23: «3 функции вообще-то… просто переработать это окно экипировки
// чисто только под эти 3 функции»; образ героя убран с его согласия). Окна — tabs/gear.js.
//
// ЗАМЫСЕЛ. «Предметы» отвечают «что у меня есть», «Экипировка» — «что из этого сейчас работает». Три блока сверху вниз:
//  • «В руках и к бою» — две руки всегда первыми, под ними то, что взято к бою: оружие, зелья, свитки. Ровно это видно на
//    «Бое» (core/ready.js); вещи на продажу лежат в сумке и сюда не попадают.
//  • «Надето» — вещи, от которых меняются числа или появляются умения; под именем сразу сказано, что вещь даёт или чем
//    мешает. Одежда и рюкзак без свойств свёрнуты в одну строку.
//  • «Настройка» — ровно столько мест, сколько можно герою: занятое, ждущая вещь, свободное. Лишние ждущие — числом в
//    заголовке.
// Вещь стоит на экране один раз своей плиткой (tile.js), в «Настройке» — только имя на месте. Нажатие на вещь всюду
// открывает одну и ту же карточку: в ней снять, заменить, настроиться, взять к бою. Окно блока открывает его заголовок
// («в сумке ещё 3 ›»), пустой блок — пунктирная плитка.
// Боеприпасы, вес и деньги — в «Предметах», Класс Доспеха — в шапке героя.
//
// Меры: плитки как на «Бое» ((экран − 86) / 2), лоток общий со списками выбора (picks.js), места настройки по три в ряд.
// Проверка tests/ui/gear2.test.js.

import { el, btn } from './parts.js';
import { tileOf, tileEl, attSign } from '../tile.js';
import { num } from '../words.js';
import { pickList, tray, settle } from '../picks.js';
import { nameOf, recOf, itemSheet, SLOT_WORDS } from './bag.js';
import { PLACES, at, placeSheet, readyGroups, readySheet, battleList, wornOf, wearable, wearSheet, gives, attuneLimit, attuneSheet, slotEl, fitSlot } from './gear.js';

/** Место листа: держится, пока открыт тот же герой. */
const VIEW = { hero: '', top: 0 };

/** Сколько взятого к бою видно сразу; остальное свёрнуто одной строкой. */
const SHOWN = 4;

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountGear2(pane, ctx) {
  if (VIEW.hero !== ctx.hero.id) Object.assign(VIEW, { hero: ctx.hero.id, top: 0 });
  const box = el('div', 'gear g2 ft-new');
  const body = el('div', 'g2-body');
  body.append(handsBlock(ctx), wornBlock(ctx), attuneBlock(ctx));
  box.append(body);
  pane.append(box);

  const fit = () => { for (const s of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.g2-slot'))) fitSlot(s); };
  fit();
  document.fonts?.ready.then(() => { if (body.isConnected) fit(); });
  body.scrollTop = VIEW.top;
  body.addEventListener('scroll', () => { VIEW.top = body.scrollTop; }, { passive: true });
  const wide = () => { if (body.isConnected) { fit(); settle(body); } else removeEventListener('resize', wide); };
  addEventListener('resize', wide);
}

/** Блок: заголовок с линейкой, справа то, что к нему относится. @param {string} key @param {string} title @param {HTMLElement | null} side */
function block(key, title, side) {
  const sec = el('section', 'm2-sec g2-sec');
  sec.dataset.sec = key;
  const h = el('h3', 'm2-h b2-h');
  h.append(el('span', '', title));
  if (side) h.append(side);
  sec.append(h);
  return sec;
}

/** Кнопка в заголовке блока: открыть его окно. @param {string} words @param {() => void} onTap */
function more(words, onTap) {
  const b = btn('b2-edit', onTap);
  b.append(el('span', '', words), el('span', 'b2-edit-go', '›'));
  return b;
}

/** Плитка вещи с её карточкой. @param {any} ctx @param {any} it @param {number} [n] сколько таких всего */
function thing(ctx, it, n) {
  const t = tileOf(ctx, { kind: 'item', it });
  if (n && n > 1) t.q = n;
  const b = tileEl(t, () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
  b.dataset.uid = it.uid;
  return b;
}

/** Пунктирная плитка: чего ещё нет и сколько такого в сумке. @param {string} n @param {string} small @param {() => void} onTap */
function blank(n, small, onTap) {
  const b = btn('b2-empty g2-free', onTap);
  b.append(el('span', '', n));
  if (small) b.append(el('small', '', small));
  return b;
}

/** Пунктирная плитка, на которой нажимать нечего. @param {string} words */
const none = (words) => el('div', 'b2-empty g2-same', words);

// ——— в руках и к бою ———

/** @param {any} ctx */
function handsBlock(ctx) {
  const items = ctx.hero.bag?.items || [];
  const both = at(ctx, 'both')[0];
  const main = both || at(ctx, 'main')[0];
  const off = at(ctx, 'off')[0] || at(ctx, 'shield')[0];
  /** @param {'main' | 'off'} card @param {any} it */
  const hand = (card, it) => {
    const b = it ? thing(ctx, it) : blank('Свободна', 'взять', () => placeSheet(ctx, card));
    b.dataset.hand = card;
    return b;
  };
  // двуручное держат обе руки: второе место занято той же вещью, нажимать на нём нечего
  const same = both ? none('обе руки заняты') : null;
  if (same) same.dataset.hand = 'off';
  const hands = [el('span', 'g2-hand', both ? PLACES.both.n : PLACES.main.n), el('span', 'g2-hand', both ? '' : PLACES.off.n), hand('main', main), same || hand('off', off)];

  // что в руках, уже стоит выше; запасные того же вида остаются своей плиткой
  /** @type {import('../picks.js').Pick[]} */
  const picks = [];
  for (const g of readyGroups(ctx)) {
    const rest = g.uids.filter((u) => ![main?.uid, off?.uid].includes(u)).map((u) => items.find((/** @type {any} */ x) => x.uid === u)).filter(Boolean);
    if (rest.length) picks.push({ el: thing(ctx, rest[0], rest.reduce((s, x) => s + (x.n ?? 1), 0)), n: nameOf(ctx, rest[0]) });
  }
  const list = battleList(ctx);
  for (const x of list) if (x.on && !x.arm && x.it.eq === undefined) picks.push({ el: thing(ctx, x.it), n: nameOf(ctx, x.it) });
  // «ещё» одной вещи не прячем: строка заняла бы столько же места
  if (picks.length > SHOWN + 1) picks.forEach((p, i) => { p.g = i < SHOWN ? '' : 'more'; });
  const left = list.filter((x) => !x.on).length;
  // окно открывает заголовок, а пока блок пуст — плитка на его месте: двух кнопок с одним делом на экране нет
  const open = () => readySheet(ctx);
  const sec = block('ready', 'В руках и к бою', picks.length ? more(left ? `в сумке ещё ${num(left)}` : 'изменить', open) : null);
  if (!picks.length && left) picks.push({ el: blank('Взять к бою', `в сумке ${num(left)}`, open), n: '' });
  // руки и взятое к бою лежат в одном лотке: руки первыми, с подписями
  const all = picks.length ? pickList('gear.ready', picks, { find: false, groups: [{ key: '' }, { key: 'more', title: 'Ещё к бою', fold: true }] }) : settle(tray('gear.ready'));
  (all.querySelector('.pk-tray') || all).prepend(...hands);
  sec.append(all);
  return sec;
}

// ——— надето ———

/** @param {any} ctx */
function wornBlock(ctx) {
  const on = wornOf(ctx);
  const some = on.some((it) => gives(ctx, it));
  /** @type {import('../picks.js').Pick[]} */
  const picks = on.map((it) => ({ el: thing(ctx, it), n: nameOf(ctx, it), g: some && !gives(ctx, it) ? 'plain' : '' }));
  const can = wearable(ctx).filter((x) => x.g !== 'own');
  const good = can.filter((x) => x.g !== 'plain').length;
  // надеть нечего, а на герое пусто — место всё равно говорит, что здесь бывает
  const open = () => wearSheet(ctx);
  const sec = block('worn', 'Надето', on.length && can.length ? more(good ? `надеть ещё ${num(good)}` : 'надеть', open) : null);
  if (!on.length) picks.push({ el: can.length ? blank('Надеть', good ? `в сумке ${num(good)}` : '', open) : none('надеть нечего'), n: '' });
  sec.append(pickList('gear.worn', picks, { find: false, groups: [{ key: '' }, { key: 'plain', title: 'Обычные вещи', fold: true }] }));
  return sec;
}

// ——— настройка ———

/** @param {any} ctx */
function attuneBlock(ctx) {
  const items = ctx.hero.bag?.items || [];
  const on = items.filter((/** @type {any} */ x) => x.att);
  // первой ждёт вещь, которая уже на герое: ей осталась только настройка
  const wait = items.filter((/** @type {any} */ x) => !x.att && !x.hid && recOf(ctx, x)?.magic?.attune)
    .sort((/** @type {any} */ a, /** @type {any} */ b) => (a.eq === undefined ? 1 : 0) - (b.eq === undefined ? 1 : 0));
  const { max } = attuneLimit(ctx);
  const seats = wait.slice(0, Math.max(0, max - on.length));
  const rest = wait.length - seats.length;

  const side = btn('b2-edit g2-full', () => attuneSheet(ctx));
  side.setAttribute('aria-label', `Настройка: занято ${on.length} из ${max}${wait.length ? `, ждут ${wait.length}` : ''}`);
  const pips = el('span', 'm2-well g2-pips');
  for (let i = 0; i < max; i++) pips.append(attSign(i < on.length));
  if (rest) side.append(el('span', 'g2-more', `${seats.length ? 'ждут ещё' : 'ждут'} ${num(rest)}`));
  side.append(pips, el('span', 'b2-edit-go', '›'));
  const sec = block('attune', 'Настройка', side);

  const row = el('div', 'g2-seats');
  row.dataset.place = 'gear.attune';
  const seat = (/** @type {any} */ it, /** @type {string} */ cap, /** @type {string} */ cls) => {
    const s = slotEl(() => itemSheet(ctx, it.uid), cap, nameOf(ctx, it));
    s.classList.add(cls);
    s.dataset.uid = it.uid;
    row.append(s);
  };
  for (const it of on) seat(it, it.eq === undefined ? 'при себе' : ['main', 'off'].includes(it.eq) ? 'в руке' : SLOT_WORDS[it.eq] || 'надето', 'is-on');
  for (const it of seats) seat(it, 'ждёт настройки', 'is-wait');
  for (let i = on.length + seats.length; i < max; i++) {
    const s = slotEl(null, 'свободно', '');
    s.classList.add('is-none');
    row.append(s);
  }
  sec.append(row);
  return sec;
}
