// Вкладка «Экипировка»: образ героя, вокруг виды вещей, ниже оружие наготове к бою.
// Вариант А «Образ в центре, виды вещей вокруг» (Алексей 2026-12-19): места не по частям тела (у кентавра копыта,
// у тортла панцирь), а по видам вещей: Оружие (руки), Защита, Одежда, Украшения, Сумки. Пустых мест «Сапоги»
// на экране нет: плитка вида показывает только надетое, разновидности — в шторке вида. Образ рисуется кодом
// по телу расы (человек, малый рост, кентавр, панцирь, крылья), только силуэт без отметок; потом может смениться картинкой игрока.
// Экран не растёт от размера сумки: длинный список «Наготове» листается сам.
// Нажатие на место сначала показывает, что там и что можно взять; взять, надеть, снять — кнопками из шторки.
// Экран ничего не решает сам: куда что кладётся и что из этого следует, считает ядро (item.wear, item.off, derive).

import { DAMAGE } from '../../format/dict.js';
import { signed } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, facts, dice, textBlock, itemSheet, CAT_WORDS, FOCUS_WORDS, SLOT_WORDS } from './bag.js';
import { chargeBlock, takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { acSheet } from './ac.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
import { naturalSlot, wornKind, kindAt, SLOT_KIND } from '../../core/wear.js';
import { actsOf } from '../drawer.js';
import { isV2 } from '../ver.js';
import { tryOn, tryLine } from '../tryon.js';
import { tileOf, tileEl } from '../tile.js';
import { wholeWords } from '../place.js';

/** Места на герое: подпись и как зовётся в шторке. @type {Record<string, {n: string, long?: string}>} */
export const PLACES = {
  main: { n: 'Основная рука' },
  off: { n: 'Вторая рука' },
  both: { n: 'Обе руки' },
  shield: { n: 'Вторая рука' },
  armor: { n: 'Доспех' },
  worn: { n: 'На себе', long: 'Одежда и то, что носят на себе' },
  head: { n: 'Головной убор' },
  neck: { n: 'Амулет или ожерелье' },
  cloak: { n: 'Плащ или мантия' },
  hands: { n: 'Перчатки' },
  wrists: { n: 'Наручи или браслет' },
  belt: { n: 'Пояс' },
  feet: { n: 'Обувь' },
  ring1: { n: 'Кольцо' },
  ring2: { n: 'Кольцо' },
  // «на себе» делится по видам вещей: одежда, украшения, сумки — таких сколько угодно
  'worn:clothes': { n: 'Одежда', long: 'Одежда' },
  'worn:jewel': { n: 'Другие украшения', long: 'Другие украшения' },
  'worn:bags': { n: 'Сумки и всё при себе', long: 'Сумки и всё, что при себе' },
};

/** Маленькие места: одежда, украшения, волшебные вещи. */
const SMALL = ['head', 'neck', 'cloak', 'hands', 'wrists', 'belt', 'feet', 'ring1', 'ring2'];

/** Одежду и то, что носят на себе (сумки, колчан), надевают «на себя»: таких вещей может быть сколько угодно. */
const WORN = new Set([
  'travelers-clothes', 'costume-clothes', 'common-clothes', 'fine-clothes', 'robes', 'vestments',
  'backpack', 'quiver', 'pouch', 'component-pouch', 'crossbow-bolt-case', 'map-scroll-case', 'sack', 'waterskin',
]);

/**
 * Куда вещь можно взять или надеть. Своя вещь (без записи правил) — куда угодно, кроме доспеха и щита:
 * её свойства знает только игрок.
 * @param {any} ctx @param {any} it
 * @returns {string[]}
 */
export function placesOf(ctx, it) {
  const rec = recOf(ctx, it);
  if (!rec) return ['main', 'off', 'worn', ...SMALL];
  if (rec.slot) return [rec.slot];
  switch (rec.cat) {
    case 'weapon': {
      const props = rec.weapon?.props || [];
      if (props.includes('two-handed')) return ['both'];
      if (props.includes('versatile')) return ['main', 'off', 'both'];
      return ['main', 'off'];
    }
    case 'armor': return ['armor'];
    case 'shield': return ['shield'];
    case 'ammo': case 'pack': return [];
    case 'ring': return ['ring1', 'ring2'];
    case 'focus':
      if (rec.focus === 'pouch') return ['worn'];
      if (rec.id === 'amulet') return ['neck', 'main', 'off'];
      if (rec.id === 'emblem') return ['worn', 'main', 'off'];
      return ['main', 'off'];
    default:
      if (rec.id === 'signet-ring') return ['ring1', 'ring2'];
      if (WORN.has(rec.id)) return ['worn'];
      // волшебная вещь со своим местом (сапоги, плащ, наручи, кольцо): одна вещь каждого вида
      if (rec.magic && rec.cat === 'wondrous') {
        const nat = naturalSlot(rec);
        if (nat === 'ring') return ['ring1', 'ring2'];
        if (nat) return [nat];
        // без своего места (татуировка, сумка хранения, колода): носят на себе или держат в руке
        return ['worn', 'main', 'off'];
      }
      return ['main', 'off'];
  }
}

/** Что сейчас лежит на месте. @param {any} ctx @param {string} slot */
export const at = (ctx, slot) => (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq === slot);

/**
 * Какие места показывает карточка. Карточка «Основная рука» — это и «обе руки», «Вторая рука» — и щит.
 * @param {string} card
 */
const cardSlots = (card) => (card === 'main' ? ['main', 'both'] : card === 'off' ? ['off', 'shield'] : card.startsWith('worn') ? ['worn'] : [card]);

/** Вид вещей «на себе» у карточки worn:clothes и подобных. @param {string} card */
const subOf = (card) => (card.startsWith('worn:') ? card.slice(5) : undefined);

/** Что лежит на месте карточки (у «на себе» — только вещи её вида). @param {any} ctx @param {string} card */
export function hereOf(ctx, card) {
  const sub = subOf(card);
  if (sub) {
    // «на себе» этого вида и вещи этого вида, что висят на чужом месте (мешочек на поясе — это «Сумки»)
    return (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq !== undefined && !HAND_SLOTS.includes(x.eq)
      && kindAt(x.eq, recOf(ctx, x)) === sub && (x.eq === 'worn' || SLOT_KIND[x.eq] !== sub));
  }
  const here = cardSlots(card).flatMap((s) => at(ctx, s));
  return SLOT_KIND[card] && !HAND_SLOTS.includes(card) ? here.filter((x) => kindAt(x.eq, recOf(ctx, x)) === SLOT_KIND[card]) : here;
}

/** Руки, доспех и щит: их вещи не меняют вид. */
const HAND_SLOTS = ['main', 'off', 'both', 'armor', 'shield'];

/** Куда положить вещь, если её выбрали для этой карточки. @param {string[]} can @param {string} card @param {any} [ctx] @param {any} [it] */
export function target(can, card, ctx, it) {
  const sub = subOf(card);
  if (sub && ctx && wornKind(recOf(ctx, it)) !== sub) return undefined;
  for (const s of cardSlots(card)) if (can.includes(s)) return s;
  return undefined;
}

/** Строка атаки оружием: «атака +5 · 1к8 + 3 колющий». @param {any} ctx @param {any} it */
function attackLine(ctx, it) {
  const a = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.uid === it.uid);
  if (!a) return '';
  return `атака ${signed(a.hit)} · ${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`;
}

/** Короткая подпись вещи на месте. @param {any} ctx @param {any} it */
function hintOf(ctx, it) {
  const rec = recOf(ctx, it);
  const atk = attackLine(ctx, it);
  if (atk) return atk;
  if (rec?.cat === 'shield' && rec.armor) return `Класс Доспеха +${rec.armor.ac}`;
  if (rec?.cat === 'armor') {
    const a = rec.armor;
    return `Класс Доспеха ${a.ac}${a.dex === true ? ' + Ловкость' : a.dex ? ' + Ловкость, не больше 2' : ''}`;
  }
  if (rec?.cat === 'focus') return 'вместо компонентов без цены';
  if (!rec) return 'своя вещь';
  return CAT_WORDS[rec.cat] || '';
}

/**
 * Что не так с вещью на герое и что сделать: нет владения доспехом или щитом, не хватает Силы.
 * @param {any} ctx @param {any} it @returns {{short: string, text: string} | null}
 */
export function troubleOf(ctx, it) {
  const warn = ctx.sheet.warn || [];
  if (warn.includes(`no-prof-armor:${it.uid}`)) {
    const shield = recOf(ctx, it)?.cat === 'shield';
    return { short: 'нет владения: нажмите, что сделать', text: `Вы не владеете ${shield ? 'щитом' : 'этим доспехом'}: помеха на проверки, спасброски и атаки Силой и Ловкостью, заклинания не накладываются. ${shield ? 'Уберите щит в сумку' : 'Снимите его или наденьте доспех, которым владеете'}, и всё вернётся.` };
  }
  if (warn.includes(`heavy-armor-str:${it.uid}`)) {
    const rec = recOf(ctx, it);
    return { short: 'скорость −10 футов: нажмите', text: `Не хватает Силы (нужна ${rec?.armor?.str}): скорость меньше на 10 футов. Наденьте доспех полегче или носите этот, пока Сила не вырастет.` };
  }
  return null;
}

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountGear(pane, ctx) {
  // вариант А «Образ в центре» (выбор Алексея 2026-12-19): слева руки и защита, в центре образ героя и Класс доспеха,
  // справа одежда, украшения, сумки; ниже — оружие наготове списком (на «Бое» видно только его).
  const box = el('div', 'gear gq');
  pane.append(box);
  const top = el('section', 'gq-top gq-dollbox');
  const doll = el('div', 'gq-doll');
  const left = el('div', 'gq-col gq-col-l');
  const both = at(ctx, 'both')[0];
  left.append(placeCard(ctx, 'main', both ? 'gq-hand gq-tile gq-both' : 'gq-hand gq-tile', true));
  if (!both) left.append(placeCard(ctx, 'off', 'gq-hand gq-tile', true));
  left.append(kindTile(ctx, 'protect'));
  const right = el('div', 'gq-col gq-col-r');
  for (const k of ['clothes', 'jewel', 'bags']) right.append(kindTile(ctx, k));
  doll.append(left, figure(ctx), right);
  // под образом: настройка слева, «+ надеть» справа — кнопка всегда на виду, сколько бы ни было вещей
  const under = el('div', 'gq-under');
  const add = btn('gq-chip gq-chip-add', () => placesSheet(ctx));
  add.textContent = '+ надеть';
  under.append(attuneBtn(ctx), add);
  top.append(doll, under);
  box.append(top, readyBlock(ctx));
}

// ——— оружие наготове ———

/**
 * Оружие наготове одной строкой на вид: топор в руке и два запасных — «Ручной топор × 3».
 * @param {any} ctx @returns {Array<{a: any, uids: string[], n: number, held: boolean, away: number}>}
 */
export function readyGroups(ctx) {
  const items = ctx.hero.bag?.items || [];
  const cnt = (/** @type {any} */ a) => items.find((/** @type {any} */ x) => x.uid === a.uid)?.n ?? 1;
  /** @type {Map<string, {a: any, uids: string[], n: number, held: boolean, away: number}>} */
  const by = new Map();
  for (const a of (ctx.sheet.attacks || []).filter((/** @type {any} */ x) => x.kind === 'weapon' && (x.ready || x.away))) {
    const g = by.get(a.with) || { a, uids: [], n: 0, held: false, away: 0 };
    g.uids.push(a.uid);
    g.n += cnt(a);
    if (a.away) g.away += cnt(a);
    if (a.eq && !a.away) { g.held = true; g.a = a; }
    by.set(a.with, g);
  }
  // в руках — первыми
  return [...by.values()].sort((x, y) => Number(y.held) - Number(x.held));
}

/** Все виды оружия в сумке (по одному на вид). @param {any} ctx */
const weaponKinds = (ctx) => new Set((ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon').map((/** @type {any} */ a) => a.with));

/** Подпись строки оружия: урон, дистанция броска. @param {any} a */
function weaponHint(a) {
  return [
    `${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`,
    a.range === 'ranged' && a.rng ? `${a.rng[0]}/${a.rng[1]} футов` : '',
    a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]}` : '',
  ].filter(Boolean).join(' · ');
}

/** Блок «Наготове к бою»: список подготовленного оружия, отметка снимает, «+ Подготовить ещё». @param {any} ctx */
function readyBlock(ctx) {
  const sec = el('section', 'gq-sec gq-ready');
  const groups = readyGroups(ctx);
  const head = el('div', 'gq-head');
  head.append(el('h2', 'gq-title', `Наготове к бою · ${groups.length}`), el('span', 'gq-note', 'на «Бое» только это'));
  sec.append(head);
  const list = el('div', 'gq-list');
  const out = el('p', 'gq-out');
  for (const g of groups) {
    const row = el('div', 'gq-row');
    row.dataset.with = g.a.with;
    // отметка: снять с «Наготове» (вещь остаётся в сумке)
    const tick = btn('gq-tick is-on', () => {
      for (const uid of g.uids) {
        const r = ctx.play({ t: 'item.ready', uid, on: false });
        if (r.no) { out.textContent = r.no.n; return; }
      }
      ctx.redraw();
    });
    tick.setAttribute('aria-label', `Убрать из «Наготове»: ${g.a.n}`);
    tick.setAttribute('aria-pressed', 'true');
    // сама строка — описание вещи
    const body = btn('gq-body', () => itemSheet(ctx, g.a.uid));
    const t = el('span', 'gq-t');
    t.append(el('b', 'gq-n', `${g.a.n}${g.n > 1 ? ` × ${g.n}` : ''}`), el('span', 'gq-h', weaponHint(g.a)));
    body.append(t);
    if (g.held) body.append(el('span', 'gq-badge', g.a.eq === 'both' ? 'в руках' : 'в руке'));
    else if (g.away) body.append(el('span', 'gq-badge is-away', g.away === g.n ? 'брошено' : `брошено ${g.away}`));
    row.append(tick, body);
    list.append(row);
  }
  if (!groups.length) list.append(el('p', 'gq-empty', weaponKinds(ctx).size ? 'Ничего не подготовлено: на «Бое» атак оружием нет. Нажмите ниже и отметьте, чем будете биться.' : 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».'));
  sec.append(list);
  const rest = weaponKinds(ctx).size - groups.length;
  if (weaponKinds(ctx).size) {
    const add = btn('gq-add gr-rdy', () => readySheet(ctx));
    add.textContent = rest > 0 ? `+ Подготовить ещё · в сумке ${rest} ${plural(rest, 'вид', 'вида', 'видов')} оружия` : 'Всё оружие наготове · изменить';
    sec.append(add);
  }
  sec.append(out);
  return sec;
}

/** @param {number} n @param {string} one @param {string} few @param {string} many */
function plural(n, one, few, many) {
  const d = n % 10, h = n % 100;
  return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

// ——— виды вещей вокруг образа ———

/** Виды вещей: подпись и разновидности внутри (место, что туда носят). @type {Record<string, {n: string, rows: Array<[string, string]>}>} */
export const KIND = {
  protect: { n: 'Защита', rows: [['armor', 'лёгкий, средний или тяжёлый'], ['off', 'щит держат во второй руке']] },
  clothes: {
    n: 'Одежда',
    rows: [
      ['head', 'шлем, шляпа, корона, очки'], ['cloak', 'накидка, плащ-крылья'], ['hands', 'рукавицы, обмотки'],
      ['wrists', ''], ['belt', ''], ['feet', 'сапоги, туфли, подковы'], ['worn:clothes', 'сколько угодно'],
    ],
  },
  jewel: { n: 'Украшения', rows: [['neck', 'амулет, ожерелье, талисман'], ['ring1', 'на одну руку'], ['ring2', 'на другую руку'], ['worn:jewel', 'брошь, серьги, татуировка · сколько угодно']] },
  bags: { n: 'Сумки', rows: [['worn:bags', 'рюкзак, колчан, мешочек и всё, что носят при себе · сколько угодно']] },
};

/** Порядок мест вида: какая вещь первой встанет на плитку. */
const ORDER = ['armor', 'shield', 'cloak', 'feet', 'head', 'hands', 'wrists', 'belt', 'neck', 'ring1', 'ring2', 'worn'];

/** Надетые вещи вида, по порядку мест. @param {any} ctx @param {string} kind */
export function wornOf(ctx, kind) {
  const items = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq !== undefined && kindAt(x.eq, recOf(ctx, x)) === kind);
  return items.sort((/** @type {any} */ a, /** @type {any} */ b) => ORDER.indexOf(a.eq) - ORDER.indexOf(b.eq));
}

/**
 * Плитка вида: подпись и сколько надето, первая вещь целиком, остальные числом. Пустая — «ничего»: нажмите, чтобы надеть.
 * @param {any} ctx @param {string} kind
 */
function kindTile(ctx, kind) {
  const list = wornOf(ctx, kind);
  const body = bodyOf(ctx);
  const b = btn('gr-card gq-tile gq-kind', () => kindSheet(ctx, kind));
  b.dataset.kind = kind;
  const head = el('span', 'gq-tl');
  head.append(el('span', '', KIND[kind].n));
  if (list.length) head.append(el('b', 'gq-tc', String(list.length)));
  b.append(head);
  const armor = list.find((/** @type {any} */ x) => x.eq === 'armor');
  if (kind === 'protect' && !armor) {
    // без доспеха: у тортла панцирь, у остальных так и сказано
    b.append(el('span', 'gq-tn' + (body.shell ? '' : ' is-none'), body.shell ? 'Панцирь' : 'Без доспеха'));
    if (list.length) b.append(el('span', 'gq-tm', 'щит в руке'));
  } else if (list.length) {
    b.append(el('span', 'gq-tn', nameOf(ctx, list[0])));
    if (kind === 'protect' && list.length > 1) b.append(el('span', 'gq-tm', 'щит в руке'));
    else if (list.length > 1) b.append(el('span', 'gq-tm', `и ещё ${list.length - 1}`));
  } else {
    b.append(el('span', 'gq-tn is-none', 'ничего'));
  }
  const bad = list.map((/** @type {any} */ x) => troubleOf(ctx, x)).find(Boolean);
  if (bad) b.classList.add('is-warn');
  if (list.some((/** @type {any} */ x) => x.att)) b.classList.add('is-att');
  b.setAttribute('aria-label', `${KIND[kind].n}: ${list.length ? list.map((/** @type {any} */ x) => nameOf(ctx, x)).join(', ') : 'ничего'}${bad ? `, ${bad.short}` : ''}`);
  return b;
}

/**
 * Строки мест вида для шторки: место, что там или «ничего», нажатие — шторка места.
 * @param {any} ctx @param {string} kind @param {HTMLElement} list
 */
function kindRows(ctx, kind, list) {
  // три вида строки (Алексей 2026-12-20): надето — яркая плашка с отметкой; пусто, но в сумке есть что надеть —
  // пунктир и «надеть · N»; пусто и надеть нечего — тусклая строка без нажатия
  for (const [card, what] of KIND[kind].rows) {
    const here = card === 'off' ? at(ctx, 'shield') : hereOf(ctx, card);
    // у тортла вместо доспеха панцирь: звать надевать доспех незачем
    const shell = card === 'armor' && !here.length && bodyOf(ctx).shell;
    const slot = card === 'off' ? 'shield' : card;
    const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !here.includes(x) && (card === 'off' ? placesOf(ctx, x).includes('shield') : target(placesOf(ctx, x), card, ctx, x)));
    const state = here.length ? 'is-on' : shell || !can.length ? 'is-nothing' : 'is-can';
    const r = state === 'is-nothing' ? el('div', 'gr-pick-r gq-place is-nothing') : btn(`gr-pick-r gq-place ${state}`, () => placeSheet(ctx, card));
    r.dataset.place = slot;
    if (here.some((/** @type {any} */ x) => troubleOf(ctx, x))) r.classList.add('is-warn');
    const t = el('span', 'gr-pick-t');
    const n = card === 'off' ? 'Щит' : card === 'armor' ? 'Доспех' : PLACES[card].n;
    t.append(el('small', 'gr-pick-h', shell ? `${n} · на панцирь не надевается` : what ? `${n} · ${what}` : n),
      el('span', 'gr-pick-n', shell ? 'Панцирь' : here.length ? here.map((/** @type {any} */ x) => nameOf(ctx, x)).join(', ')
        : can.length ? 'пусто' : 'в сумке нечего надеть'));
    r.append(t);
    if (state === 'is-on') r.append(el('span', 'gq-mark', 'надето'));
    else if (state === 'is-can') r.append(el('span', 'gq-put', `надеть · ${can.length}`));
    list.append(r);
  }
}

/** Шторка вида: разновидности вещей, а не части тела; ниже правило и подсказка для особого тела. @param {any} ctx @param {string} kind */
export function kindSheet(ctx, kind) {
  const n = wornOf(ctx, kind).length;
  ctx.drawer.show({
    title: KIND[kind].n,
    sub: kind === 'bags' ? `при себе ${n}` : kind === 'protect' ? `надето ${n}` : `надето ${n} · одна вещь каждого вида`,
    body: (box) => {
      const list = el('div', 'gr-pick');
      kindRows(ctx, kind, list);
      box.append(list);
      for (const t of raceNotes(ctx, kind)) box.append(el('p', 'gq-race', t));
      if (kind === 'clothes' || kind === 'jewel') say(box, RULE_ONE);
    },
  });
}

/** Правило книги мастера о ношении волшебных вещей, своими словами. */
const RULE_ONE = 'Одна вещь каждого вида: одна обувь, один плащ, один головной убор, одни перчатки, одни наручи, одно ожерелье, два кольца. Одежды, украшений вроде брошей и сумок сколько угодно. Волшебная вещь, которую носят, почти всегда сама подстраивается под размер и сложение носящего.';

/** Шторка «+ надеть»: все места по видам. @param {any} ctx */
function placesSheet(ctx) {
  ctx.drawer.show({
    title: 'Надеть', sub: 'выберите место',
    body: (box) => {
      for (const kind of ['protect', 'clothes', 'jewel', 'bags']) {
        box.append(el('h3', 'gr-ptitle', KIND[kind].n));
        const list = el('div', 'gr-pick');
        kindRows(ctx, kind, list);
        box.append(list);
      }
    },
  });
}

// ——— образ героя ———

/**
 * Тело героя по расе: от него образ и подсказки. small — малый рост, horse — кентавр (копыта), hooves — копыта у сатира,
 * shell — панцирь тортла, wings — крылья (не летают в среднем и тяжёлом доспехе), forged — кованый.
 * @param {any} ctx
 */
export function bodyOf(ctx) {
  const b = ctx.hero.build || {};
  const race = ctx.rules.races?.get?.(b.race);
  const sub = race?.subs?.find((/** @type {any} */ x) => x.id === b.sub);
  const id = race?.id || '';
  const picks = JSON.stringify(b);
  const flight = (/** @type {any} */ r) => !!(r?.speed?.fly || (r?.feats || []).some((/** @type {any} */ f) => /flight$/.test(f.id)));
  return {
    id, n: sub?.n || race?.n || '',
    small: race?.size === 'small' && !picks.includes('"medium"'),
    horse: id === 'centaur',
    hooves: id === 'centaur' || id === 'satyr',
    shell: id === 'tortle',
    wings: flight(race) || flight(sub) || picks.includes('"winged"'),
    forged: id === 'warforged',
  };
}

/** Подсказки для особого тела в шторке вида. @param {any} ctx @param {string} kind */
function raceNotes(ctx, kind) {
  const b = bodyOf(ctx);
  /** @type {string[]} */
  const out = [];
  if (kind === 'clothes' && b.hooves) out.push(`Обувь: у ${b.horse ? 'кентавра' : 'сатира'} копыта, обычная обувь не надевается. Волшебная обувь сама подстраивается под тело, её носят как обычно.`);
  if (kind === 'protect' && b.shell) out.push('Панцирь: Класс доспеха 17, Ловкость не прибавляется. Доспех на панцирь не надевается и не помогает, щит работает как обычно.');
  if (kind === 'protect' && b.forged) out.push('Встроенная защита: доспех встраивается в тело за 1 час и снимается так же; против вашей воли его не снять, пока вы живы. Класс доспеха +1.');
  if (kind === 'protect' && b.wings) out.push('Крылья: в среднем или тяжёлом доспехе летать нельзя. В лёгком доспехе и со щитом летать можно.');
  if (kind === 'protect' && b.horse) out.push('Тело кентавра: доспех и щит носят как обычно, волшебный доспех сам подстраивается под тело.');
  return out;
}

/** Силуэт: светлые линии, без тёмных пятен. @param {ReturnType<typeof bodyOf>} b */
function silhouette(b) {
  const wing = b.wings ? (b.horse
    ? '<path class="gq-wing" d="M44 42 C64 18 84 14 98 20 C86 30 74 44 62 60 Z"/>'
    : '<path class="gq-wing" d="M38 44 C20 20 6 22 2 30 C12 40 20 58 30 72 Z"/><path class="gq-wing" d="M62 44 C80 20 94 22 98 30 C88 40 80 58 70 72 Z"/>') : '';
  if (b.horse) {
    return `${wing}<ellipse cx="34" cy="19" rx="9" ry="11"/><path d="M30 29 h8 v6 h-8 Z"/>`
      + '<path d="M21 38 C28 34 40 34 47 38 L49 76 C40 80 28 80 19 76 Z"/>'
      + '<path d="M21 39 C16 56 13 72 11 89 L17 91 C19 76 22 62 26 52 Z"/><path d="M47 39 C52 56 55 72 57 89 L51 91 C49 76 46 62 42 52 Z"/>'
      + '<path d="M19 74 C20 66 32 64 48 68 L118 70 C134 70 140 84 138 100 C136 116 126 122 112 122 L40 122 C26 122 18 110 18 96 Z"/>'
      + '<path d="M28 118 L31 194 L38 194 L40 120 Z"/><path d="M44 120 L45 194 L52 194 L53 120 Z"/>'
      + '<path d="M104 120 L106 194 L113 194 L114 120 Z"/><path d="M120 118 L124 194 L131 194 L130 116 Z"/>'
      + '<path d="M138 86 C148 100 148 124 142 138 L138 136 C142 122 141 104 135 94 Z"/>'
      + '<path class="gq-hoof" d="M30 194 h9 v6 h-9 Z M44 194 h9 v6 h-9 Z M105 194 h9 v6 h-9 Z M123 194 h9 v6 h-9 Z"/>';
  }
  const shell = b.shell ? '<ellipse class="gq-shell" cx="50" cy="70" rx="24" ry="33"/>' : '';
  return `${wing}${shell}<ellipse cx="50" cy="20" rx="10" ry="12"/><path d="M46 31 h8 v7 h-8 Z"/>`
    + '<path d="M34 40 C42 36 58 36 66 40 L70 96 C58 101 42 101 30 96 Z"/>'
    + '<path d="M33 42 C27 60 23 78 21 97 L28 99 C30 82 33 66 38 54 Z"/><path d="M67 42 C73 60 77 78 79 97 L72 99 C70 82 67 66 62 54 Z"/>'
    + '<path d="M33 98 L36 194 L47 194 L49 102 Z"/><path d="M67 98 L64 194 L53 194 L51 102 Z"/>'
    + `<path class="${b.hooves ? 'gq-hoof' : 'gq-foot'}" d="M35 194 h12 v6 h-12 Z M53 194 h12 v6 h-12 Z"/>`;
}

/** Образ героя в центре: только силуэт тела расы (Алексей 2026-12-20: «просто силуэт», без отметок надетого). @param {any} ctx */
export function figurePic(ctx) {
  const b = bodyOf(ctx);
  const shape = b.horse ? 'horse' : 'human';
  // малый рост: тот же образ ниже ростом, стоит на том же полу
  const w = shape === 'horse' ? 150 : 100;
  const g = b.small ? `<g transform="translate(${w * 0.13} ${210 * 0.26}) scale(.74)">` : '<g>';
  const box = el('div', 'gq-fig');
  box.dataset.body = [shape, b.small && 'small', b.shell && 'shell', b.wings && 'wings'].filter(Boolean).join(' ');
  const pic = el('span', 'gq-pic');
  pic.innerHTML = `<svg viewBox="0 0 ${w} 210" role="img" aria-label="Образ героя${b.n ? ': ' + b.n.replace(/[<>"&]/g, '') : ''}">${g}<g class="gq-body">${silhouette(b)}</g></g></svg>`;
  box.append(pic);
  return box;
}

/** Образ и Класс доспеха у ног. @param {any} ctx */
function figure(ctx) {
  const box = figurePic(ctx);
  box.append(acTile(ctx));
  return box;
}

// ——— класс доспеха ———

/** Из чего сложен класс доспеха, по частям словами. @param {any} ctx */
export function acParts(ctx) {
  const s = ctx.sheet;
  /** @type {Array<[string, string, string?]>} третье — ссылка на описание источника (desc.js): доспех, щит, умение, заклинание */
  const out = [];
  for (const p of s.acParts || []) {
    const it = p.src?.uid ? (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === p.src.uid) : undefined;
    const name = it ? nameOf(ctx, it) : p.src?.n;
    const ref = it ? ((it.id ?? it.base) ? 'item:' + (it.id ?? it.base) : undefined) : srcRef(ctx, p.src);
    if (p.what === 'unarmored') out.push(['Без доспеха', `10 + Ловкость ${signed(p.v - 10)}`]);
    else if (p.what === 'armor') out.push([name || 'Доспех', String(p.v), ref]);
    else if (p.what === 'dex') out.push(['Ловкость', signed(p.v)]);
    else if (p.what === 'shield') out.push([name || 'Щит', signed(p.v), ref]);
    else if (p.what === 'calc') out.push([name || 'Своё умение', String(p.v), ref]);
    else if (p.what === 'min') out.push(['Не меньше', String(p.v)]);
    else out.push([name || 'Ещё', signed(p.v), ref]);
  }
  return out;
}

/** Плитка «Класс доспеха»: число крупно и строкой, из чего он. */
function acTile(ctx) {
  const s = ctx.sheet;
  const parts = acParts(ctx);
  const b = btn('gr-ac', () => acSheet(ctx));
  b.append(el('span', 'gr-ac-l', 'Класс доспеха'), el('b', 'gr-ac-v', String(s.ac)));
  b.append(el('span', 'gr-ac-h', parts.map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', ')));
  return b;
}

// ——— места ———

/**
 * Карточка места: подпись, что там (название целиком), короткая подпись или «свободно».
 * @param {any} ctx @param {string} card main | off | armor | worn @param {string} [cls]
 * @param {boolean} [short] у образа: вместо строки атаки только урон, чтобы узкая плитка не росла
 */
function placeCard(ctx, card, cls, short) {
  const here = cardSlots(card).flatMap((s) => at(ctx, s));
  const b = btn(`gr-card ${cls || ''}`.trim(), () => placeSheet(ctx, card));
  b.dataset.place = card;
  const label = card === 'main' && here[0]?.eq === 'both' ? PLACES.both.n : PLACES[card].n;
  b.append(el('span', 'gr-card-l', label), el('i', 'gr-ic pl-' + (card === 'worn' ? 'worn' : card)));
  if (!here.length) {
    b.classList.add('is-empty');
    b.append(el('span', 'gr-card-n', card === 'armor' ? 'Без доспеха' : card === 'worn' ? 'Ничего' : 'Свободна'),
      el('span', 'gr-card-h', card === 'armor' ? 'нажмите, чтобы надеть' : card === 'worn' ? 'нажмите, чтобы надеть' : 'нажмите, чтобы взять'));
    return b;
  }
  if (card === 'worn') {
    b.append(el('span', 'gr-card-n', here.map((x) => nameOf(ctx, x)).join(', ')));
    return b;
  }
  const it = here[0];
  b.append(el('span', 'gr-card-n', nameOf(ctx, it)));
  const bad = troubleOf(ctx, it);
  if (bad) {
    b.classList.add('is-warn');
    b.append(el('span', 'gr-card-h', bad.short));
  } else b.append(el('span', 'gr-card-h', short ? shortHint(ctx, it) : hintOf(ctx, it)));
  return b;
}

/** Короткая подпись вещи в руке у образа: урон оружия «1к8 + 3», у щита «КД +2». @param {any} ctx @param {any} it */
export function shortHint(ctx, it) {
  const a = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.uid === it.uid);
  if (a) return dice(a.dmg).replace(/ - /g, ' − ');
  const rec = recOf(ctx, it);
  if (rec?.cat === 'shield' && rec.armor) return `КД +${rec.armor.ac}`;
  return hintOf(ctx, it);
}

/** Что сказать о месте, пока оно пустое или в шторке. @param {string} card */
function placeWords(card) {
  if (card === 'main') return 'Основная рука держит оружие, фокусировку или любую вещь. Двуручное оружие занимает обе руки.';
  if (card === 'off') return 'Во второй руке держат щит, лёгкое оружие для боя двумя оружиями, фокусировку или любую вещь. Щит и двуручное оружие вместе не держат.';
  if (card === 'armor') return 'Доспех надевают и снимают минуты: в бою этого не сделать. Без доспеха Класс доспеха 10 + Ловкость.';
  if (card === 'worn') return 'Одежда, рюкзак, колчан, мешочек с компонентами: всё, что носят на себе. Таких вещей может быть сколько угодно.';
  if (card === 'worn:clothes') return 'Дорожная, обычная, отличная одежда, ряса, костюм: всё, что носят поверх тела. Одежды может быть сколько угодно.';
  if (card === 'worn:jewel') return 'Брошь, серьги, значок, татуировка, камень Йоун: украшения без своего места. Их может быть сколько угодно.';
  if (card === 'worn:bags') return 'Рюкзак, колчан, мешочек с компонентами, сумка хранения и всё, что носят при себе. Таких вещей может быть сколько угодно.';
  if (card === 'wrists') return 'Наручи и браслеты носят на запястьях, перчатки — на кистях: это разные вещи, можно носить и то и другое.';
  return 'Сюда надевают украшения и волшебные вещи. Своя вещь из инвентаря тоже надевается сюда.';
}

/**
 * Шторка места: что там (описание, атака, что не так), «Убрать в сумку»; ниже — что можно взять или надеть сюда.
 * @param {any} ctx @param {string} card
 */
export function placeSheet(ctx, card) {
  // push: из шторки вида место открывается поверх, «Назад» возвращает к виду; та же шторка после дела заменяется
  const show = () => {
    const here = hereOf(ctx, card);
    const title = card === 'main' && here[0]?.eq === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
    ctx.drawer.push({
      title,
      sub: here.length ? here.map((x) => nameOf(ctx, x)).join(', ') : card === 'armor' ? 'без доспеха' : 'свободно',
      body: (box) => {
        const out = el('p', 'drawer-foot gr-out');
        /** @param {any} cmd */
        const run = (cmd) => {
          const r = ctx.play(cmd);
          if (r.no) { out.textContent = r.no.n; return false; }
          ctx.redraw();
          show();
          return true;
        };
        // вещь пропала на последнем заряде: записка остаётся на месте, где она была
        const gone = takeNote(undefined, here.map((/** @type {any} */ x) => x.uid));
        if (gone) box.append(el('p', 'ft-note', gone));
        if (!here.length) say(box, placeWords(card));
        // одна вещь на месте: заряды, заклинания и свойства вещи — сверху под названием (полоса действий шторки)
        for (const it of here) box.append(heldBlock(ctx, it, run, here.length > 1, show, here.length === 1 ? actsOf(box) : null));

        // что можно взять или надеть сюда
        const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !here.includes(x) && target(placesOf(ctx, x), card, ctx, x));
        const pick = el('div', 'gr-pick');
        if (can.length) {
          pick.append(el('h3', 'gr-ptitle', here.length && !card.startsWith('worn') ? 'Заменить на' : ['main', 'off'].includes(card) ? 'Взять' : 'Надеть'));
          for (const x of can) {
            const r = btn('gr-pick-r', () => run({ t: 'item.wear', uid: x.uid, slot: target(placesOf(ctx, x), card, ctx, x) }));
            r.dataset.uid = x.uid;
            const t = el('span', 'gr-pick-t');
            // версия 2.0: примерка (tryon.js) — что изменится в числах героя, видно до того, как надели
            const fit = isV2() ? tryOn(ctx, x.uid, target(placesOf(ctx, x), card, ctx, x)) : null;
            t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', [
              fit?.hit || hintFor(ctx, x, card),
              x.eq !== undefined ? `сейчас: ${(PLACES[x.eq]?.n || '').toLowerCase()}` : '',
            ].filter(Boolean).join(' · ')));
            const line = tryLine(fit);
            if (line) t.append(line);
            r.append(t);
            pick.append(r);
          }
        } else {
          pick.append(el('p', 'drawer-foot', 'В сумке нет вещей для этого места. Добавьте вещь на вкладке «Предметы»: из правил или свою. Свою вещь можно надеть куда угодно.'));
        }
        box.append(pick, out);
      },
    });
  };
  show();
}

/** Подпись вещи в списке «Взять»: оружие — урон и чем держат. @param {any} ctx @param {any} it @param {string} card */
function hintFor(ctx, it, card) {
  const rec = recOf(ctx, it);
  const wp = rec?.weapon;
  if (wp) {
    const two = target(placesOf(ctx, it), card) === 'both';
    return `${dice(two && wp.vers ? wp.vers : wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${two ? ', обеими руками' : ''}`;
  }
  return hintOf(ctx, it);
}

/**
 * Вещь, что сейчас на месте: цифры, атака, что не так, кнопки.
 * @param {any} ctx @param {any} it @param {(cmd: any) => boolean} run @param {boolean} named несколько вещей на месте: у каждой своё название
 * @param {() => void} [again] перерисовать шторку (после заряда или заклинания из вещи)
 */
function heldBlock(ctx, it, run, named, again = () => {}, top = /** @type {HTMLElement|null} */ (null)) {
  const rec = recOf(ctx, it);
  const blk = el('div', 'gr-held');
  blk.dataset.uid = it.uid;
  const v2 = isV2();
  // версия 2.0: сама вещь — своей плиткой, всё о ней в карточке вещи по нажатию; здесь только место: держать, сменить, убрать
  if (v2) {
    const g = el('div', 'gr-held-t ft-new');
    g.append(tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' }));
    blk.append(g);
    requestAnimationFrame(() => wholeWords(g));
  } else if (named) blk.append(el('h3', 'gr-held-n', nameOf(ctx, it)));
  const bad = troubleOf(ctx, it);
  if (bad) blk.append(el('p', 'drawer-text gr-bad', bad.text));
  const atk = attackLine(ctx, it);
  // строка размечается до того, как попадёт в шторку: говорим прямо, что она в шторке, иначе слова не открывают правила
  if (atk) blk.append(markHead(el('p', 'drawer-text gr-atk', atk[0].toUpperCase() + atk.slice(1)), true));
  // бой двумя оружиями: бьёт ли вторая рука бонусным действием, а если нет — что сделать
  const row = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.uid === it.uid);
  if (row?.hand === 'off') blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
  else if (row?.twfNo) blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
  if (!v2) {
    blk.append(facts(ctx, it, rec));
    if (rec?.cat === 'focus') say(blk, FOCUS_WORDS[rec.focus] || '');
    textBlock(blk, it, rec);
    const chb = chargeBlock(ctx, it, again);
    // заряды с кнопками — наверх шторки; список заклинаний из вещи (у каждого своя кнопка) — на месте, в тексте
    if (chb) (top && !chb.querySelector('.ch-spell') ? top : blk).append(chb);
  }

  const acts = el('div', 'gr-acts');
  // универсальное оружие: одной или двумя руками
  const can = placesOf(ctx, it);
  if (rec?.weapon && can.includes('both') && can.includes('main')) {
    const two = it.eq === 'both';
    const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
    sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
    acts.append(sw);
  }
  if (rec?.magic?.attune && !(v2 && it.att)) {
    const att = btn('go go-soft', () => run({ t: 'item.attune', uid: it.uid, on: !it.att }));
    att.textContent = it.att ? 'Снять настройку' : 'Настроиться';
    acts.append(att);
  }
  const off = btn('go go-soft gr-off', () => run({ t: 'item.off', uid: it.uid }));
  off.textContent = ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать в сумку' : 'Снять и убрать в сумку';
  acts.append(off);
  blk.append(acts);
  return blk;
}

/** Шторка «Оружие наготове»: всё оружие из сумки, отметка — показывать на «Бое». @param {any} ctx */
export function readySheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'Оружие наготове', sub: 'что показывать на «Бое»',
    body: (box) => {
      say(box, 'Отметьте оружие, которым будете биться. На «Бое» оно всё видно: ударить, метнуть, ударить второй рукой. В руку оно берётся само при атаке, менять оружие ход не тратит.');
      const list = el('div', 'gr-rdy-list');
      const out = el('p', 'drawer-foot gr-out');
      const ws = (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon');
      if (!ws.length) say(box, 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».');
      for (const a of ws) {
        const on = !!(a.ready || a.away);
        const r = btn('ft-offer ft-add-o gr-rdy-r', () => {
          const res = ctx.play({ t: 'item.ready', uid: a.uid, on: !on });
          if (res.no) { out.textContent = res.no.n; return; }
          ctx.redraw();
          show();
        });
        r.dataset.uid = a.uid;
        r.setAttribute('aria-pressed', String(on));
        if (on) r.classList.add('is-on');
        const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === a.uid);
        const t = el('span', 'ft-offer-t');
        t.append(el('b', '', `${a.n}${(it?.n ?? 1) > 1 ? ` × ${it.n}` : ''}`), el('span', '', [
          `${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`,
          a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]} футов` : '',
          a.away ? 'брошено, лежит' : a.eq ? `сейчас: ${(PLACES[a.eq]?.n || '').toLowerCase()}` : '',
        ].filter(Boolean).join(' · ')));
        r.append(el('i', 'ft-tick'), t);
        list.append(r);
      }
      box.append(list, out);
    },
  });
  show();
}

// ——— настройка ———

/** «на три вещи», «на пять вещей». */
const ATT_WORDS = /** @type {Record<number, string>} */ ({ 3: 'три вещи', 4: 'четыре вещи', 5: 'пять вещей', 6: 'шесть вещей' });

/**
 * Предел настройки героя и откуда он: 3 по правилам, больше — умением с x.attune (изобретатель: 4 на 10, 5 на 14, 6 на 18).
 * @param {any} ctx @returns {{max: number, src: {n: string, ref: string} | null}}
 */
export function attuneLimit(ctx) {
  const max = Math.max(3, ctx.sheet?.x?.attune ?? 0);
  if (max === 3) return { max, src: null };
  const R = ctx.rules || {};
  const get = (/** @type {any} */ m, /** @type {string} */ id) => (m?.get ? m.get(id) : undefined);
  for (const [cid, k] of Object.entries(ctx.sheet?.levels || {})) {
    const srcs = [get(R.classes, cid), get(R.subclasses, ctx.sheet?.subs?.[cid])].filter(Boolean);
    for (const src of srcs) {
      for (const [f] of featuresAt(R, src, /** @type {number} */ (k))) {
        if ((f.mods || []).some((/** @type {any} */ m) => m.k === 'x.attune' && m.v === max)) return { max, src: { n: f.n, ref: `cf:${src.id}:${f.id}` } };
      }
    }
  }
  return { max, src: null };
}

/** Окно «Настройка»: что это, предел и откуда он, на что настроено. Версия 2.0 — ещё и на что можно настроиться. @param {any} ctx */
export function attuneSheet(ctx) {
  const items = ctx.hero.bag?.items || [];
  const on = items.filter((/** @type {any} */ x) => x.att);
  const { max, src } = attuneLimit(ctx);
  ctx.drawer.show({
    title: 'Настройка', sub: `${on.length} из ${max}`,
    body: (/** @type {HTMLElement} */ box) => {
      if (isV2()) attunePick(ctx, box);
      say(box, 'Некоторые волшебные вещи работают, только если на них настроиться: короткий отдых рядом с вещью. Снять настройку можно на вкладке вещи.');
      const lim = el('p', 'drawer-text att-limit');
      if (src) lim.append(`Обычно настроиться можно не больше чем на три вещи сразу. Вам можно на ${ATT_WORDS[max] || max + ' вещей'}.`);
      else lim.append(`Настроиться можно не больше чем на ${ATT_WORDS[max] || max + ' вещей'} сразу.`);
      box.append(lim);
      // откуда предел: умение нажимается и открывает своё описание (кнопка не рвётся по строкам, поэтому отдельной строкой)
      if (src) {
        const from = el('p', 'drawer-text src-of att-from');
        from.append('Откуда: ', descLink(ctx, src.n, src.ref, 'src-link'));
        box.append(from);
      }
      if (on.length) {
        const dl = el('dl', 'tk-facts');
        for (const x of on) dl.append(el('dt', '', nameOf(ctx, x)), el('dd', '', 'настроено'));
        box.append(dl);
      } else say(box, `Сейчас ни на что не настроено. ${items.some((/** @type {any} */ x) => recOf(ctx, x)?.magic?.attune) ? 'Нажмите на волшебную вещь, чтобы настроиться.' : 'Вещей, которым нужна настройка, в сумке нет.'}`);
    },
  });
}

/**
 * Версия 2.0: вещи сумки, которым нужна настройка, — нажатие настраивает. Видно, что она даст («КД 15 → 16»).
 * @param {any} ctx @param {HTMLElement} box
 */
function attunePick(ctx, box) {
  const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !x.att && !x.hid && recOf(ctx, x)?.magic?.attune);
  if (!can.length) return;
  const out = el('p', 'drawer-foot gr-out');
  const pick = el('div', 'gr-pick');
  pick.append(el('h3', 'gr-ptitle', 'Настроиться'));
  for (const x of can) {
    const r = btn('gr-pick-r', () => {
      const a = ctx.play({ t: 'item.attune', uid: x.uid, on: true });
      if (a.no) { out.textContent = a.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
      ctx.redraw();
      attuneSheet(ctx);
    });
    r.dataset.uid = x.uid;
    const t = el('span', 'gr-pick-t');
    t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', x.eq !== undefined ? SLOT_WORDS[x.eq] || 'надето' : 'лежит в сумке'));
    const line = x.eq !== undefined ? tryLine(tryOn(ctx, x.uid)) : null;
    if (line) t.append(line);
    r.append(t);
    pick.append(r);
  }
  box.append(pick, out);
}

/** Кнопка «Настройка: 0 из 3» (из 4–6, если умение даёт больше). */
function attuneBtn(ctx) {
  const on = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.att);
  const { max } = attuneLimit(ctx);
  const b = btn('gr-att', () => attuneSheet(ctx));
  // в одном ряду с «Оружие наготове»: ромбы по пределу героя и так говорят «N из M», число словами — в подписи для чтения вслух
  b.append(el('span', 'gr-att-n', 'Настройка'));
  const pips = el('span', 'gr-att-p' + (max > 3 ? ' is-many' : ''));
  for (let i = 0; i < max; i++) pips.append(el('i', i < on.length ? 'is-on' : ''));
  b.append(pips);
  b.setAttribute('aria-label', `Настройка: ${on.length} из ${max}`);
  return b;
}
