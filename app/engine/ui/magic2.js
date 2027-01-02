// @ts-check
// Правая шторка «Умения и магия» (Алексей 2026-12-23: «нужно усовершенствовать интерфейс правой шторки»;
// шторки игрокам не зашли, а в листах Арадии и Филиппа то же самое нравилось: обычный список с прокруткой, заголовки
// словами, под каждым названием — что оно делает). Что лежит в шторке, решает функция magicOf (magic.js).
//
// ЧТО ИЗМЕНИЛОСЬ И ПОЧЕМУ
//  1. ОДИН ЛИСТ. Всё, что умеет герой, лежит одним листом и листается пальцем, как любая страница: «Умения»,
//     «Заклинания» по кругам, «Предметы», «Особенности», в конце «Книга заклинаний». Нет листов высотой в экран, закладок
//     листов справа, закрепов и монеты раскладки: три способа листать сменились одним, привычным.
//  2. ОДНА ПЛИТКА. Заклинание, умение, вещь, запись книги, особенность — та же плитка того же размера, что на «Бое»
//     (Алексей 2026-12-22: «плитка должна быть фиксированного одного размера. Везде»): слева круг и знак концентрации,
//     посередине имя и под ним последствие, справа по центру ресурс, рамка — цена хода. Особенность без кнопки —
//     пунктир и под именем источник (раса, класс, подкласс, черта). Размер и места задаёт одна запись в стилях «Боя»
//     (windows.css, .ft-new): лист шторки несёт тот же класс, поэтому плитки двух окон не могут разойтись.
//  3. СЛОВА. У лент внизу подпись (у всех, когда входят в ряд; иначе у открытой), у запаса и круга — заголовок словами,
//     остаток — в тёмном желобке, как запас на «Бое». Под «Заклинаниями» строка «сложность · атака · подготовлено».
//  4. МОНЕТЫ ОТБИРАЮТ. Монета действия, бонусного действия или реакции оставляет на листе только то, что тратит эту
//     часть хода (раньше остальное бледнело, и его приходилось пролистывать). Ещё раз по монете — всё на месте.
//  5. ВХОД И ВЫХОД. Вход — жест от правого края; своей кнопки у шторки нет (Алексей 2026-12-24: «для этого есть шторка…
//     человек в первую очередь узнаёт про шторки и всегда ими пользуется»). Слева от шторки остаётся полоса листа в палец
//     шириной: нажал мимо — шторка ушла.
//  6. ПАМЯТЬ МЕСТА. Шторка открывается там, где её оставили.
//
// ДВИЖЕНИЕ (физическая правда: причина, носитель, контакт, материал, последствие, возврат)
//  Шторка. Причина: палец тянет от правого края (swipe.js). Носитель: палец. Материал:
//   тяжёлая панель; она едет за пальцем и доезжает до упора одним ходом, лист под ней темнеет. Возврат: палец толкает
//   её обратно или нажимает на полосу листа слева, панель уезжает за край тем же путём.
//  Лента. Причина: нажатие ленты. Последствие: лист катится до своего раздела одним ходом и останавливается,
//   нажатая лента вытягивается ниже соседних. Лист ведёт палец: вытягивается лента того раздела, что под глазами.
//  Монета отбора. Причина: нажатие монеты; она вдавлена и обведена своим цветом. Последствие в два такта, оба от
//   этого нажатия: сначала всё, что не тратит эту часть хода, уходит в тень там, где лежит (как в нынешней шторке),
//   затем ряды смыкаются: оставшиеся плитки съезжаются на свободные места, каждая своим путём от прежнего места.
//   Возврат: ещё раз по монете, плитки разъезжаются на прежние места, остальные выходят из тени там, где лежали.
//  Ничего не мигает, не всплывает и не движется без руки. При «меньше движения» в системе всё встаёт сразу.

import { el, btn, say } from './tabs/parts.js';
import { magicOf, pips, featSheet, bookSheet } from './magic.js';
import { bookWords, booksOf, spellBook } from './tabs/spell-book.js';
import { openPinned, actLabel } from './tabs/fight.js';
import { tileOf, tileEl, costSign, COST_WORDS } from './tile.js';
import { markPlace, wholeWords, shortHint, fitTall } from './place.js';
import { resClass, resLook } from './res.js';
import { roman, signed } from './words.js';
import { itemSheet } from './tabs/bag.js';
import { tabIcon } from './magic-tabs.js';
import { srcRef, hasDesc, onName, descSheet } from './desc.js';
import { openStock } from './tabs/character2.js';
import { originOfFeat } from './origin.js';
import { heroCtx, offSheet } from './form.js';
import { slotsSheet } from './fix.js';
import { leafTabs, leafTab, markTab, fitTabs } from './leaf-tabs.js';
import { partHead } from './heads.js';
import { petOf, petOnOpen, petSections, petSwitch } from './tabs/drake.js';
import { lineIcon } from './icons.js';
import { WARD_HP, wardOf } from '../core/ward.js';
import { itemCast } from '../core/ready.js';
import { isDoor } from './own.js';
import { prepSheet } from './prep.js';
import { restSheet } from './rest.js';
import { prepPlan } from '../create/prep.js';

/** Закладки шторки дрейка. @type {Record<string, () => Element>} */
const PET_ICON = { 'pet-own': () => lineIcon('tab-fight'), 'pet-re': () => lineIcon('tab-gear'), 'pet-both': () => lineIcon('tab-party'), 'pet-auto': () => tabIcon('feats') };

/** @typedef {import('./tile.js').Tile} Tile */
/**
 * Плитка листа: что на ней (tile.js), что делает нажатие, класс и добавка окна.
 * @typedef {{t: Tile, tap: (e: Event) => void, cls: string, note?: string, lit?: boolean, alt?: string, state?: string}} Cell
 * Группа: заголовок словами (имя, круг, остаток в желобке, тихая приписка; open — заголовок сам открывает описание;
 * quiet — нажимается, но выглядит как обычный заголовок: ни стрелки, ни новой высоты) и плитки.
 * @typedef {{n: string, lvl?: number, res?: () => HTMLElement, small?: string, open?: () => void, quiet?: boolean}} Head
 * @typedef {{key: string, head?: Head, cells: Cell[]}} Group
 * @typedef {{key: string, title: string, tab: string, note?: string, groups: Group[]}} Section
 */

/** Подписи лент: короче заголовка раздела там, где заголовок в ленту не входит. */
const TAB_WORDS = /** @type {Record<string, string>} */ ({ acts: 'Умения', spells: 'Заклинания', items: 'Предметы', feats: 'Особенности' });

/** Откуда особенность, когда имени источника нет или оно не входит в плитку. @type {Record<string, string>} */
const SRC_KIND = { class: 'класс', common: 'класс', subclass: 'подкласс', race: 'раса', bg: 'предыстория', feat: 'черта', option: 'выбор' };

/** Что тратит плитка, словами для строки отбора («тратит реакцию»). @type {Record<string, string>} */
const COST_ACC = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакцию' };

/** Где шторку оставили (герой → прокрутка листа): живёт, пока открыто приложение. @type {Map<string, number>} */
const LEFT_AT = new Map();

/**
 * Источник особенности для плитки: имя того, что её дало («Тифлинг», «Чародей», «Дикая магия»), у черты — «черта».
 * @param {any} ctx @param {any} f @param {string} form имя облика (для особенностей зверя)
 * @returns {{n: string, alt: string}} n — что написать, alt — короткое слово, если имя в плитку не вошло
 */
export function featSrc(ctx, f, form) {
  if (f.beast) return { n: form || 'облик', alt: 'облик' };
  const alt = SRC_KIND[f.kind] || 'умение';
  if (f.kind === 'feat') return { n: alt, alt };
  const og = originOfFeat(ctx, f);
  if (f.kind === 'option') return { n: (og.kind || alt).toLowerCase(), alt };
  const host = og.chain[og.chain.length - 1]?.n;
  return { n: host || alt, alt };
}

/**
 * Класс готовит заклинания на день, а места пустуют: без этой плитки взятое на новом уровне нигде не видно, и кажется, что
 * заклинания не пришли (2027-01-02). День не начался — выбирают сразу, иначе в долгий отдых. @param {any} ctx @param {any} h @returns {any}
 */
function dayCell(ctx, h) {
  const open = !!ctx.hero.state?.prepOpen;
  const p = prepPlan(ctx.hero, ctx.rules).find((x) => (open ? x.have.length < Math.min(x.max, x.options.length) : !x.have.length && x.max > 0 && x.options.length > 0));
  if (!p) return null;
  return { t: tileOf(h, { kind: 'opt', id: 'prep', n: 'Выбрать на день', gist: open ? `${p.n}: ${p.have.length} из ${p.max}` : 'в долгий отдых' }), cls: 'm2-sp m2-day',
    tap: () => (open ? prepSheet(ctx, { cls: p.cls, done: (r) => { ctx.redraw(); if (!r.no) ctx.drawer.hide(); } }) : restSheet(ctx)) };
}

/**
 * Разделы листа: что в каком порядке лежит. Состав — magicOf (тот же, что у нынешней шторки).
 * @param {any} ctx @returns {{sections: Section[], form: ReturnType<typeof magicOf>['form']}}
 */
export function magicSections(ctx) {
  // шторка — оплот героя: состав тот же и в облике (form.js heroCtx); доступное жмётся обычным ctx
  const h = heroCtx(ctx);
  const m = magicOf(h);
  const s = h.sheet;
  /**
   * Чего в этом облике нельзя: плитка на своём месте, но тусклая, нажатие — описание и «Снять облик».
   * @param {any} no причина из листа (нет — плитка как есть) @param {Omit<Parameters<typeof offSheet>[2], 'no'>} o @param {Cell} c @returns {Cell}
   */
  const shut = (no, o, c) => (!no ? c : {
    ...c, tap: (e) => { if (!onName(e)) offSheet(ctx, h, { no, ...o }); },
    ...(no === 'worn' ? { state: 'действует' } : { lit: false, t: { ...c.t, spent: true } }),
  });
  /** @param {any} a */
  const actInfo = (a) => ({ n: actLabel(a), refs: itemCast(a) ? [`spell:${a.spell}`, `item:${a.src?.id}`] : [`act:${a.id}`, ...(a.item ? [`item:${a.src?.id}`] : [])], note: a.note });
  /** @type {Section[]} */
  const out = [];
  /** @param {any} a @param {string} [head] @returns {Cell} */
  const actCell = (a, head) => shut(a.no, actInfo(a), {
    t: tileOf(h, { kind: 'act', act: a, head }), cls: 'm2-act',
    tap: (e) => { if (onName(e)) return; openPinned(ctx, { k: 'act', id: a.id }) || ctx.drawer.show({ title: actLabel(a), body: (/** @type {HTMLElement} */ box) => say(box, a.note || '') }); },
  });

  // ——— Умения: запас с тем, что его тратит; умения класса; умения расы и черт ———
  /** @type {Group[]} */
  const acts = [];
  for (const p of m.pools) {
    const src = s.res?.[p.id]?.src;
    const ref = p.acts.length ? undefined : srcRef(h, src);
    acts.push({
      key: `pool:${p.id}`,
      head: {
        // защита ещё не создана: полный запас обманул бы
        n: p.n, ...(p.id === WARD_HP && !wardOf(h.hero, s) ? { small: 'сейчас её нет' } : { res: () => pips(p.left, p.max, 'pip-stone ' + resLook(p.id, src)) }),
        // запас без кнопок читает своё умение; запас с кнопками — то же окно, что место запаса на «Персонаже». Если это окно
        // открывает плитка под заголовком («Чародейство»), заголовок просто слова: двух входов рядом не бывает
        ...(p.acts.some((/** @type {any} */ x) => isDoor(x.a.id)) ? {} : ref && hasDesc(h, ref) ? { open: () => descSheet(h, ref) } : { open: () => openStock(ctx, p.id), quiet: true }),
      },
      cells: p.acts.map((/** @type {any} */ x) => actCell(x.a, p.id)),
    });
  }
  if (m.elements.length) acts.push({ key: 'elements', head: { n: 'Стихии' }, cells: m.elements.map((a) => actCell(a)) });
  /** @type {Map<string, any[]>} */
  const byCls = new Map();
  for (const a of m.solo) {
    const k = a.src?.cls || '';
    if (!byCls.has(k)) byCls.set(k, []);
    byCls.get(k)?.push(a);
  }
  const clsKeys = [...byCls.keys()].sort((x, y) => Number(!x) - Number(!y));
  const named = clsKeys.filter(Boolean).length;
  for (const k of clsKeys) {
    const list = byCls.get(k) || [];
    let n = k ? ctx.rules.classes.get(k)?.n || '' : '';
    // умения не от класса: заголовок нужен, когда выше уже есть группы с заголовком, иначе они читаются как их продолжение
    if (!k && acts.length) {
      const kinds = new Set(list.map((a) => a.src?.kind));
      const words = [kinds.has('race') ? 'раса' : '', kinds.has('bg') ? 'предыстория' : '', kinds.has('feat') ? 'черты' : ''].filter(Boolean);
      if ([...kinds].some((x) => !['race', 'bg', 'feat'].includes(x))) words.push('прочее');
      const line = words.length > 1 ? `${words.slice(0, -1).join(', ')} и ${words[words.length - 1]}` : words[0] || 'прочее';
      n = line[0].toUpperCase() + line.slice(1);
    }
    const head = n && (!k || named > 1 || m.pools.length) ? { n } : undefined;
    acts.push({ key: `cls:${k}`, head, cells: list.map((a) => actCell(a)) });
  }
  if (acts.length) out.push({ key: 'acts', title: 'Умения', tab: TAB_WORDS.acts, groups: acts });

  // ——— Заклинания по кругам: у круга — ячейки в желобке ———
  const day = dayCell(ctx, h);
  if (m.spells.length || day) {
    /** @type {Group[]} */
    const groups = day ? [{ key: 'day', cells: [day] }] : [];
    const pact = m.pact?.n > 0 ? m.pact : null;
    // ячейки договора колдуна — свой запас на все круги: одной строкой над кругами
    // то же окно, что у полосы ячеек на «Бое»: сколько осталось, поправить, оттуда же правило (ВП-28)
    const slotsRead = { open: () => slotsSheet(ctx), quiet: true };
    if (pact) groups.push({ key: 'pact', head: { n: 'Ячейки договора', small: `${roman(pact.lvl)} круга`, res: () => pips(pact.left, pact.n, 'pip-gem ' + resClass('pact')), ...slotsRead }, cells: [] });
    for (const lvl of [...new Set(m.spells.map((x) => x.rec.lvl))]) {
      const slot = m.slots.find((/** @type {any} */ x) => x.lvl === lvl);
      groups.push({
        key: `c${lvl}`,
        head: lvl
          ? { n: 'круг', lvl, ...(slot ? { res: () => pips(slot.left, slot.max, 'pip-gem ' + resClass('slot')), ...slotsRead } : {}) }
          : { n: 'Заговоры', small: 'без ячеек' },
        cells: m.spells.filter((x) => x.rec.lvl === lvl).map((x) => shut(x.srcs.every((y) => y.no) && x.sp.no, { n: x.rec.n, refs: [`spell:${x.rec.id}`] }, {
          t: tileOf(h, { kind: 'spell', rec: x.rec, sp: x.srcs.find((y) => !y.no) || x.sp, srcs: x.srcs }), cls: 'm2-sp',
          tap: () => { openPinned(ctx, { k: 'spell', id: x.rec.id }); },
        })),
      });
    }
    // книга ритуалов от воззвания или черты: заклинание ищут среди заклинаний, там оно и стоит (ОЩ-141)
    for (const cls of booksOf(ctx).filter((k) => s.tomes?.[k])) {
      const had = new Set(m.spells.map((x) => x.rec.id));
      const recs = s.book[cls].map((/** @type {string} */ id) => ctx.rules.spells.get(id)).filter((/** @type {any} */ r) => r && !had.has(r.id)).sort((/** @type {any} */ a, /** @type {any} */ b) => a.lvl - b.lvl);
      if (recs.length) groups.push({ key: `rites:${cls}`, head: { n: bookWords(ctx, cls).n, small: 'ритуалы', open: () => spellBook(ctx, cls), quiet: true },
        cells: recs.map((/** @type {any} */ rec) => ({ t: tileOf(h, { kind: 'book', rec }), cls: 'm2-sp', tap: () => bookSheet(ctx, rec) })) });
    }
    const cast = /** @type {any[]} */ (s.spellcasting || []);
    // строка переносится только между частями («· »): «сложность 16» и имя класса с ней не разрываются
    const note = cast.map((sc) => [
      `${cast.length > 1 ? `${ctx.rules.classes.get(sc.cls)?.n || ''}: ` : ''}сложность ${sc.dc}`,
      `атака ${signed(sc.atk)}`, sc.prep ? `подготовлено ${sc.prep.have} из ${sc.prep.max}` : '',
    ].filter(Boolean).map((x) => x.replace(/ /g, '\u00a0')).join(' · ')).join('\n');
    out.push({ key: 'spells', title: 'Заклинания', tab: TAB_WORDS.spells, note: note ? note[0].toUpperCase() + note.slice(1) : '', groups });
  }

  // ——— Предметы: вещь с одной кнопкой — плитка; вещь с несколькими — заголовок с зарядами и её кнопки ———
  if (m.items.length) {
    /** @type {Group[]} */
    const groups = [];
    const one = m.items.filter((x) => x.acts.length === 1);
    if (one.length) {
      groups.push({ key: 'items', cells: one.map((x) => {
        const a = x.acts[0];
        return shut(a.no, actInfo(a), { t: tileOf(h, { kind: 'act', act: a }), cls: 'm2-item', tap: () => { openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid); } });
      }) });
    }
    for (const x of m.items.filter((y) => y.acts.length > 1)) {
      groups.push({
        key: `item:${x.uid}`,
        head: { n: x.q !== undefined ? `${x.n} · ${x.q}` : x.n, res: x.ch ? () => pips(x.ch.left, x.ch.max, 'pip-gem ' + resClass('charge')) : undefined, open: () => itemSheet(ctx, x.uid) },
        cells: x.acts.map((/** @type {any} */ a) => shut(a.no, actInfo(a), { t: tileOf(h, { kind: 'act', act: a, head: x.uid }), cls: 'm2-item', tap: () => { openPinned(ctx, { k: 'act', id: a.id }) || itemSheet(ctx, x.uid); } })),
      });
    }
    out.push({ key: 'items', title: 'Предметы', tab: TAB_WORDS.items, groups });
  }

  // ——— Особенности: работают сами; пунктир и источник под именем ———
  if (m.feats.length) {
    out.push({ key: 'feats', title: 'Особенности', tab: TAB_WORDS.feats, note: 'Работают сами, без кнопки.', groups: [{
      key: 'feats',
      cells: m.feats.map((/** @type {any} */ f) => {
        const src = featSrc(h, f, m.form?.n || '');
        return shut(f.no, { n: f.n, f }, { t: tileOf(h, { kind: 'feat', f }), cls: 'm2-ft is-auto', note: src.n, alt: src.alt, lit: true, tap: () => featSheet(h, f) });
      }),
    }] });
  }
  return { sections: out, form: m.form };
}

/**
 * Оставить только то, что тратит выбранную часть хода. Пустые группы и разделы уходят.
 * @param {Section[]} list @param {string} cost
 * @returns {Section[]}
 */
export function onlyCost(list, cost) {
  return list.map((sec) => ({ ...sec, note: '', groups: sec.groups.map((g) => ({ ...g, cells: g.cells.filter((c) => c.t.cost === cost) })).filter((g) => g.cells.length) }))
    .filter((sec) => sec.groups.length);
}

/**
 * Имена и подписи целиком при том же размере плитки (place.js). Сначала правки без замеров (концентрация знаком,
 * слово из подписи уходит), потом один замер всех плиток, потом подгонка только тех, у кого не вошло: у волшебника
 * с книгой в триста заклинаний это десяток плиток, а не триста перекладок листа. Общая с «Отыгрышем» 2.0 (tabs/talk2.js).
 * @param {HTMLElement} body
 */
export function fitCells(body) {
  for (const h of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.ft-card-h[data-short]'))) shortHint(h);
  /** @type {HTMLElement[]} */
  const tight = [];
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.ft-card[data-tile]'))) {
    const nm = /** @type {HTMLElement | null} */ (b.querySelector('.ft-card-nm'));
    const h = /** @type {HTMLElement | null} */ (b.querySelector('.ft-card-h'));
    if ((nm && (nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3)) || (h && h.scrollWidth > h.clientWidth + 0.5)) tight.push(b);
  }
  for (const b of tight) wholeWords(b);
  fitTall(/** @type {HTMLElement[]} */ ([...body.querySelectorAll('.ft-card[data-tile]')]).filter((b) => !tight.includes(b)));
  // источник особенности не вошёл в плитку именем («Путь тотемного воина») — коротким словом («подкласс»): без подписи
  // особенность не отличить от умения с кнопкой
  for (const b of tight) {
    const h = /** @type {HTMLElement | null} */ (b.querySelector('.ft-card-h.is-gone'));
    if (!h || !b.dataset.alt) continue;
    h.textContent = b.dataset.alt;
    h.classList.remove('is-gone');
  }
}

/**
 * Подключить шторку «Умения и магия». Отдаёт open, close, isOpen, panel, dim, prep, unprep, refresh.
 * @param {HTMLElement} app @param {any} ctx
 */
export function mountMagic2(app, ctx) {
  const layer = el('div', 'mg-layer mg2-layer');
  layer.hidden = true;
  const dim = el('div', 'mg-dim');
  const panel = el('aside', 'mg2');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Умения и магия');
  const main = el('div', 'mg2-main');
  const top = el('header', 'mg2-top');
  top.append(el('h2', 'mg2-title', 'Умения и магия'));
  /*
   * Монеты цены хода (их вид выбрал Алексей 2026-12-19): нажал — монета вдавлена и обведена своим цветом, на листе
   * осталось только то, что тратит эту часть хода; ещё раз — лист как был. Без таймеров и мигания.
   */
  const filt = el('div', 'mg2-filters');
  filt.setAttribute('role', 'group');
  filt.setAttribute('aria-label', 'Оставить только по цене хода');
  /** @type {string} */
  let hl = '';
  /** прокрутка полного листа, пока включён отбор: вернуться туда же */
  let before = 0;
  /** первый такт отбора (лишнее уходит в тень) ещё идёт */
  let sift = 0;
  const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /** Всё, что на листе может переехать: плитки, заголовки, строки. Ключ — что это, без места. */
  const movers = () => {
    /** @type {Array<[string, HTMLElement]>} */
    const out = [];
    for (const e of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll(':scope > .m2-say:not(.is-foot)'))) out.push(['say|top', e]);
    for (const sec of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.m2-sec'))) {
      const sk = sec.dataset.sec;
      const h = /** @type {HTMLElement | null} */ (sec.querySelector('.part-h'));
      if (h) out.push([`h|${sk}`, h]);
      sec.querySelectorAll('.m2-note').forEach((n, i) => out.push([`note|${sk}|${i}`, /** @type {HTMLElement} */ (n)]));
      for (const g of /** @type {NodeListOf<HTMLElement>} */ (sec.querySelectorAll('.m2-group'))) {
        const gk = `${sk}|${g.dataset.group}`;
        const gh = /** @type {HTMLElement | null} */ (g.querySelector('.m2-gh'));
        if (gh) out.push([`gh|${gk}`, gh]);
        for (const b of /** @type {NodeListOf<HTMLElement>} */ (g.querySelectorAll('.ft-card[data-tile]'))) out.push([`t|${gk}|${b.dataset.tile}|${b.dataset[b.dataset.tile || '']}`, b]);
      }
    }
    for (const e of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll(':scope > .m2-say.is-foot'))) out.push(['say|foot', e]);
    return out;
  };
  /** Где что стоит сейчас (от края экрана). Ушедшее в тень не считается: оно никуда не едет. */
  const placesOf = () => {
    /** @type {Map<string, {x: number, y: number}>} */
    const at = new Map();
    for (const [k, e] of movers()) {
      if (e.closest('.is-out')) continue;
      const r = e.getBoundingClientRect();
      at.set(k, { x: r.left, y: r.top });
    }
    return at;
  };
  /**
   * Ряды смыкаются (или расходятся): каждая деталь едет на новое место от прежнего. Чего раньше не было на листе —
   * выходит из тени там, где лежит, когда ряды уже разошлись. Двигается только то, что видно.
   * @param {Map<string, {x: number, y: number}>} from
   */
  const glide = (from) => {
    const view = body.getBoundingClientRect();
    for (const [k, e] of movers()) {
      if (!e.animate) return;
      const r = e.getBoundingClientRect();
      if (r.top > view.bottom) break;
      if (r.bottom < view.top) continue;
      const was = from.get(k);
      // сначала ряды расходятся, потом в освободившиеся места выходит из тени то, что там лежало
      if (!was) { e.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.5 }, {}], { duration: 420, easing: 'linear' }); continue; }
      const dx = was.x - r.left;
      // издалека деталь въезжает из-за края листа, а не летит через весь список
      const dy = Math.max(-view.height, Math.min(view.height, was.y - r.top));
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      e.animate([{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2, .8, .3, 1)' });
    }
  };
  const setHl = (/** @type {string} */ k) => {
    const next = hl === k ? '' : k;
    for (const c of filt.children) c.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (c).dataset.c === next));
    clearTimeout(sift);
    const move = open && !calm();
    const swap = () => {
      sift = 0;
      const from = move ? placesOf() : null;
      if (!hl) before = body.scrollTop;
      hl = next;
      build();
      body.scrollTop = hl ? 0 : before;
      spy();
      if (from) glide(from);
    };
    if (!next || !move) return swap();
    // первый такт: что не тратит выбранную часть хода, уходит в тень на своём месте
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.ft-card[data-tile]'))) b.classList.toggle('is-out', cells.get(b)?.t.cost !== next);
    for (const e of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.m2-group, .m2-sec'))) e.classList.toggle('is-out', !e.querySelector('.ft-card[data-tile]:not(.is-out)'));
    for (const e of body.querySelectorAll('.m2-note, .m2-say')) e.classList.add('is-out');
    for (const x of secs) x.tab?.classList.toggle('is-out', x.el.classList.contains('is-out'));
    sift = Number(setTimeout(swap, 140));
  };
  for (const k of /** @type {const} */ (['action', 'bonus', 'reaction'])) {
    const c = btn('mg-coin mg-fcoin', () => setHl(k));
    c.dataset.c = k;
    c.setAttribute('aria-pressed', 'false');
    c.setAttribute('aria-label', `Оставить только: ${COST_WORDS[k]}`);
    c.title = COST_WORDS[k];
    const f = el('span', 'mg-face is-front');
    const sign = costSign(k);
    if (sign) f.append(sign);
    c.append(f);
    filt.append(c);
  }
  top.append(filt);
  // лист: несёт класс плитки одного размера (.ft-new, windows.css) — размер и места плиток те же, что на «Бое»
  const body = el('div', 'mg2-body ft-new');
  const tabs = leafTabs('Разделы');
  main.append(top, body, tabs);
  const spine = el('i', 'mg2-spine');
  panel.append(spine, main);
  layer.append(dim, panel);
  app.append(layer);

  /** что лежит на плитке листа (для отбора по цене хода) @type {WeakMap<HTMLElement, Cell>} */
  const cells = new WeakMap();
  let open = false;
  let peeked = false;
  /** @type {Array<{key: string, el: HTMLElement, tab: HTMLButtonElement | null}>} */
  let secs = [];
  let cur = 0;
  /** раздел, выбранный лентой: держится открытым, пока лист не повёл палец */
  let held = -1;
  const hid = () => String(ctx.hero.id || 'hero');

  /** Заголовок группы. @param {Head} h */
  function headEl(h) {
    const row = h.open ? btn(h.quiet ? 'm2-gh is-quiet' : 'm2-gh is-open', h.open) : el('div', 'm2-gh');
    const n = el('span', 'm2-gh-n');
    if (h.lvl) n.append(el('i', 'tk-lvl', roman(h.lvl)), ' ');
    n.append(h.n);
    row.append(n);
    if (h.small) row.append(el('small', 'm2-gh-s', h.small));
    // запас и стрелка держатся вместе: не вошли рядом с длинным именем — на вторую строку уходят оба
    const end = el('span', 'm2-gh-end');
    const res = h.res?.();
    if (res) { const well = el('span', 'm2-well'); well.append(res); end.append(well); }
    if (h.open && !h.quiet) end.append(el('span', 'm2-gh-go', '›'));
    if (end.childElementCount) row.append(end);
    return row;
  }

  /** Собрать лист заново: разделы, группы, плитки. Прокрутку не трогает. */
  function build() {
    const pet = petOf(ctx);
    if (pet && !open) petOnOpen(ctx, app);
    const sections = pet && ctx.ui.pet ? petSections(ctx, pet) : magicSections(ctx).sections;
    const list = hl ? onlyCost(sections, hl) : sections;
    body.replaceChildren();
    if (pet) body.append(petSwitch(ctx, pet, () => { build(); body.scrollTop = 0; spy(); }));
    secs = [];
    /** @type {string[]} */
    const says = [];
    // шторка героя в облике: почему часть плиток тусклая и как их вернуть
    if (ctx.sheet.body && !hl && sections.some((x) => x.groups.some((g) => g.cells.some((c) => c.lit === false)))) says.push(`Сейчас вы «${ctx.sheet.body.n}». Тусклое вернётся, когда снимете облик.`);
    if (hl && !list.length) says.push(`Нет ничего, что тратит ${COST_ACC[hl]}. Нажмите монету ещё раз, и вернётся всё.`);
    else if (!list.length) says.push('У героя пока нет заклинаний и умений с кнопкой. Они появятся здесь сами, когда герой их получит.');
    const line = says.filter(Boolean).join(' ');
    if (line) body.append(el('p', 'm2-say', line));
    for (const sec of list) {
      const box = el('section', 'm2-sec');
      box.dataset.sec = sec.key;
      box.append(partHead(sec.title));
      for (const row of (sec.note || '').split('\n').filter(Boolean)) box.append(el('p', 'm2-note', row));
      for (const g of sec.groups) {
        const gb = el('div', 'm2-group');
        gb.dataset.group = g.key;
        if (g.head) gb.append(headEl(g.head));
        if (g.cells.length) {
          const grid = markPlace(el('div', 'm2-grid'), `right.${sec.key}`);
          for (const c of g.cells) {
            const b = tileEl(c.t, c.tap, { cls: c.cls, note: c.note, lit: c.lit, ...(c.state ? { state: c.state } : {}) });
            if (c.alt) b.dataset.alt = c.alt;
            cells.set(b, c);
            grid.append(b);
          }
          gb.append(grid);
        }
        box.append(gb);
      }
      body.append(box);
      secs.push({ key: sec.key, el: box, tab: null });
    }
    // что отобрано и как вернуть всё, сказано под отобранным: над ним строка сдвигала бы лист при каждом нажатии монеты
    if (hl && list.length) body.append(el('p', 'm2-say is-foot', `Здесь только то, что тратит ${COST_ACC[hl]}. Нажмите монету ещё раз, и вернётся всё.`));
    fitCells(body);
    drawTabs(sections);
    if (cur >= secs.length) cur = Math.max(0, secs.length - 1);
    mark();
  }

  /**
   * Вкладки разделов (leaf-tabs.js). При отборе монетой остаются все: у раздела, где отбирать нечего, вкладка в тени и
   * не нажимается.
   * @param {Section[]} all
   */
  function drawTabs(all) {
    tabs.replaceChildren();
    panel.classList.toggle('has-tabs', all.length > 1);
    if (all.length < 2) return;
    for (const sec of all) {
      const i = secs.findIndex((x) => x.key === sec.key);
      const t = leafTab(PET_ICON[sec.key]?.() || tabIcon(sec.key), sec.tab, i < 0 ? null : () => go(i), sec.title);
      t.dataset.page = sec.key;
      tabs.append(t);
      if (i >= 0) secs[i].tab = t;
    }
    fitTabs(tabs);
  }

  /** Докатить лист до раздела одним ходом (при «меньше движения» в системе лист встаёт сразу). @param {number} i */
  function go(i) {
    const s = secs[i];
    if (!s) return;
    held = i;
    cur = i;
    mark();
    // первый раздел — к самому верху листа (над ним может стоять строка про облик или отбор)
    // остальные — заголовком к верхнему краю: лист встаёт внутри верхнего поля раздела, чтобы над заголовком не торчал
    // край последней плитки соседа
    const y = i ? s.el.offsetTop + 5 : 0;
    body.scrollTo({ top: y, behavior: calm() ? 'auto' : 'smooth' });
  }

  function mark() {
    secs.forEach((s, i) => markTab(s.tab, i === cur));
  }

  /** Какой раздел сейчас у верхнего края листа; в самом низу — последний. */
  function spy() {
    if (held >= 0 || !secs.length) return;
    const y = body.scrollTop + 56;
    let at = 0;
    secs.forEach((s, i) => { if (s.el.offsetTop <= y) at = i; });
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2 && body.scrollTop > 0) at = secs.length - 1;
    if (at !== cur) { cur = at; mark(); }
  }
  /** Где лист листали последним: вынутый со страницы лист своей прокрутки уже не помнит. */
  let seen = 0;
  body.addEventListener('scroll', () => { if (body.isConnected) seen = body.scrollTop; spy(); }, { passive: true });
  // лист повёл палец (или колесо): лента больше не держит свой раздел, открытым считается тот, что под глазами
  for (const ev of ['touchstart', 'wheel', 'pointerdown']) body.addEventListener(ev, () => { held = -1; }, { passive: true });

  /** Широкий экран: лист лежит вкладкой «Умения», а не выезжает. */
  let docked = false;
  const close = () => {
    if (!open || docked) return;
    open = false;
    LEFT_AT.set(hid(), hl ? before : body.scrollTop);
    layer.classList.remove('is-open');
    setTimeout(() => {
      if (open || peeked) return;
      layer.hidden = true;
      // отбор снимается вместе со шторкой: в следующий раз лист целый
      clearTimeout(sift);
      if (hl || sift) { hl = ''; sift = 0; for (const c of filt.children) c.setAttribute('aria-pressed', 'false'); }
    }, 260);
  };
  /** Собрать лист и встать туда, где его оставили. */
  const lay = () => {
    held = -1;
    build();
    body.scrollTop = hl ? 0 : LEFT_AT.get(hid()) || 0;
    spy();
  };
  /** Палец ведёт закрытую шторку (swipe.js): лист собран, слой виден, шторка ещё за краем. */
  const prep = () => {
    if (open || peeked) return;
    peeked = true;
    layer.hidden = false;
    lay();
  };
  const unprep = () => {
    if (!peeked || open) return;
    peeked = false;
    layer.hidden = true;
  };
  /** Положить лист на вкладку (или убрать оттуда). @param {HTMLElement | null} host */
  const dock = (host) => {
    if (host) {
      // лист уже лежит здесь (правая сторона компьютера): перерисовать, не сдвинув
      if (docked && layer.parentNode === host) { keep(); return; }
      if (docked) LEFT_AT.set(hid(), hl ? before : seen);
      docked = true; open = true; peeked = false;
      layer.hidden = false;
      layer.classList.add('is-open', 'is-docked');
      host.append(layer);
      lay();
      return;
    }
    if (!docked) return;
    LEFT_AT.set(hid(), hl ? before : seen);
    docked = false; open = false;
    layer.classList.remove('is-open', 'is-docked');
    layer.hidden = true;
    app.append(layer);
  };
  const show = () => {
    if (docked) return;
    if (peeked) {
      // уже выглядывает за пальцем: только сменить состояние в этом же кадре
      peeked = false;
      open = true;
      layer.classList.add('is-open');
      return;
    }
    layer.hidden = false;
    open = true;
    lay();
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };
  /** Перерисовать открытую, оставив лист на месте. */
  const keep = () => {
    const y = body.scrollTop;
    build();
    body.scrollTop = y;
    spy();
  };
  dim.addEventListener('click', close);
  addEventListener('resize', () => { if (open) keep(); });

  return {
    open: show, close, dock, get isOpen() { return open; }, panel, dim, prep, unprep,
    /** Докатить лист до раздела. @param {string} key */
    find(key) { go(secs.findIndex((x) => x.key === key)); },
    /** Перерисовать открытую (после шага игры). */
    refresh() { if (open) keep(); },
  };
}
