// Окна «Экипировки»: место на образе (что там, что можно взять), настройка на вещи. Сама вкладка — tabs/gear2.js.
// Места не по частям тела (у кентавра копыта, у тортла панцирь), а по видам вещей: Оружие (руки), Защита, Одежда,
// Украшения, Сумки (Алексей 2026-12-19).
// Нажатие на место сначала показывает, что там и что можно взять; взять, надеть, снять — кнопками из окна.
// Экран ничего не решает сам: куда что кладётся и что из этого следует, считает ядро (item.wear, item.off, derive).

import { DAMAGE } from '../../format/dict.js';
import { signed, num } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, dice, itemSheet, softBreaks, COLLATOR, CAT_WORDS, SLOT_WORDS } from './bag.js';
import { gainWords } from '../item-gist.js';
import { takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
import { naturalSlot, wornKind, kindAt, SLOT_KIND } from '../../core/wear.js';
import { tryOn, tryOff, tryLine, tryWords } from '../tryon.js';
import { tileOf, tileEl } from '../tile.js';
import { itemNames } from '../place.js';
import { ITEM_SHORT } from '../../../texts/ru/short-names.js';
import { pickList, tray, pickHead, setPicked, settle } from '../picks.js';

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
  jewel: { n: 'Украшения', rows: [['neck', 'талисман, медальон'], ['ring1', 'на одну руку'], ['ring2', 'на другую руку'], ['worn:jewel', 'брошь, серьги, татуировка']] },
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
 * Место на герое: подпись места, что там, что оно даёт. Одно и то же у образа (gear2.js) и в окне вида.
 * @param {(() => void) | null} onTap @param {string} id @param {string} cap подпись места @param {string} n имя вещи или «Свободна»
 * @param {string} h третья строка @param {number} [q] сколько надето
 */
export function slotEl(onTap, id, cap, n, h, q = 0) {
  const b = onTap ? btn('g2-slot', onTap) : el('div', 'g2-slot');
  const top = el('span', 'g2-cap');
  top.append(el('span', '', cap));
  if (q > 1) top.append(el('b', 'g2-q', num(q)));
  const nm = el('span', 'g2-n', n);
  nm.dataset.full = n;
  b.append(top, nm);
  if (h) b.append(el('span', 'g2-h', h));
  b.dataset[KIND[id] ? 'kind' : 'place'] = id;
  b.setAttribute('aria-label', [cap, n, h].filter(Boolean).join(', '));
  return b;
}

/** Имя в месте целиком: короче по смыслу, перенос по слогу, шрифт до 11. @param {HTMLElement} s */
export function fitSlot(s) {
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

/**
 * Места вида для окна: два в ряд. Три вида (Алексей 2026-12-20): надето — золотой край; пусто, но в сумке есть что
 * надеть — пунктир и «надеть · N»; надеть нечего — тускло, без нажатия, подсказано, что сюда надевают.
 * @param {any} ctx @param {string} kind @returns {HTMLElement[]}
 */
function kindSlots(ctx, kind) {
  return KIND[kind].rows.map(([card, what]) => {
    const here = card === 'off' ? at(ctx, 'shield') : hereOf(ctx, card);
    // у тортла вместо доспеха панцирь: звать надевать доспех незачем
    const shell = card === 'armor' && !here.length && bodyOf(ctx).shell;
    const slot = card === 'off' ? 'shield' : card;
    const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !here.includes(x) && (card === 'off' ? placesOf(ctx, x).includes('shield') : target(placesOf(ctx, x), card, ctx, x)));
    const state = here.length ? 'is-on' : shell || !can.length ? 'is-nothing' : 'is-can';
    const bad = here.map((/** @type {any} */ x) => troubleOf(ctx, x)).find(Boolean);
    const n = card === 'off' ? 'Щит' : card === 'armor' ? 'Доспех' : card === 'neck' ? 'Амулет, ожерелье' : PLACES[card].n;
    const r = slotEl(state === 'is-nothing' ? null : () => placeSheet(ctx, card), slot, n,
      shell ? 'Панцирь' : here.length ? nameOf(ctx, here[0]) : can.length ? 'пусто' : 'нечего надеть',
      shell ? 'доспех не надевается' : bad ? bad.short : here.length > 1 ? `и ещё ${here.length - 1}` : here.length ? wornHint(ctx, here[0]) : can.length ? `надеть · ${can.length}` : what,
      here.length);
    r.classList.add('gq-place', state);
    r.classList.toggle('is-warn', !!bad);
    return r;
  });
}

/** Что надетая вещь даёт, коротко. @param {any} ctx @param {any} it */
const wornHint = (ctx, it) => tileOf(ctx, { kind: 'item', it }).gist.split(' · ')[0];

/** Шторка вида: разновидности вещей, а не части тела; ниже правило и подсказка для особого тела. @param {any} ctx @param {string} kind */
export function kindSheet(ctx, kind) {
  const n = wornOf(ctx, kind).length;
  ctx.drawer.show({
    title: KIND[kind].n,
    sub: kind === 'bags' ? `при себе ${n}` : kind === 'protect' ? `надето ${n}` : `надето ${n} · одна вещь каждого вида`,
    body: (box) => {
      const slots = kindSlots(ctx, kind);
      const list = tray(`gear.${kind}`, slots);
      box.append(list);
      const fit = () => { if (list.isConnected) slots.forEach(fitSlot); };
      requestAnimationFrame(fit);
      if (document.fonts.status !== 'loaded') document.fonts.ready.then(fit);
      for (const t of raceNotes(ctx, kind)) box.append(el('p', 'gq-race', t));
      if (kind === 'clothes' || kind === 'jewel') say(box, RULE_ONE);
    },
  });
}

/** Правило книги мастера о ношении волшебных вещей, своими словами. */
const RULE_ONE = 'Одна вещь каждого вида: одна обувь, один плащ, один головной убор, одни перчатки, одни наручи, одно ожерелье, два кольца. Одежды, украшений вроде брошей и сумок сколько угодно. Волшебная вещь, которую носят, почти всегда сама подстраивается под размер и сложение носящего.';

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

// ——— места ———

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

/** Что из вещей для рук в какой группе: сначала то, чем бьются. @param {any} ctx @param {any} it */
function handGroup(ctx, it) {
  const rec = recOf(ctx, it);
  if (rec?.cat === 'shield' || rec?.weapon || (ctx.sheet.attacks || []).some((/** @type {any} */ a) => a.uid === it.uid && a.kind === 'weapon')) return 'arms';
  if (['potion', 'scroll', 'ammo'].includes(rec?.cat)) return 'rest';
  if (it.hid || rec?.magic || ['focus', 'wand', 'rod', 'staff'].includes(rec?.cat)) return 'magic';
  return 'rest';
}

/**
 * Окно места: вещь на месте и «Убрать в сумку» рядом, ниже — что можно взять или надеть сюда: плитки по две в ряд,
 * сначала подходящее месту (в руку — оружие), прочее свёрнуто. На плитке сразу видно, что изменится (tryon.js).
 * @param {any} ctx @param {string} card
 */
export function placeSheet(ctx, card) {
  // push: из шторки вида место открывается поверх, «Назад» возвращает к виду; та же шторка после дела заменяется
  const show = () => {
    const here = hereOf(ctx, card);
    const title = card === 'main' && here[0]?.eq === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
    ctx.drawer.push({
      title,
      // занятое место называет плитка вещи прямо под заголовком: второй раз имя не пишем
      sub: here.length ? '' : card === 'armor' ? 'без доспеха' : 'свободно',
      body: (box) => {
        const out = el('p', 'drawer-foot gr-out');
        /** @param {any} cmd */
        const run = (cmd) => {
          const r = ctx.play(cmd);
          if (r.no) { out.textContent = r.no.n; out.scrollIntoView({ block: 'nearest' }); return false; }
          ctx.redraw();
          show();
          return true;
        };
        // вещь пропала на последнем заряде: записка остаётся на месте, где она была
        const gone = takeNote(undefined, here.map((/** @type {any} */ x) => x.uid));
        if (gone) box.append(el('p', 'ft-note', gone));
        if (!here.length) say(box, placeWords(card));
        // место на одну вещь: что изменится, когда прежняя уйдёт, сказано под ней один раз
        const one = here.length === 1 && !card.startsWith('worn');
        const off = one ? tryOff(ctx, here[0].uid) : [];
        for (const it of here) box.append(heldBlock(ctx, it, run, one ? off : tryOff(ctx, it.uid)));
        box.append(out);

        // что можно взять или надеть сюда
        const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !here.includes(x) && target(placesOf(ctx, x), card, ctx, x));
        if (!can.length) {
          box.append(el('p', 'drawer-foot', 'В сумке нет вещей для этого места. Добавьте вещь на вкладке «Предметы»: из правил или свою. Свою вещь можно надеть куда угодно.'));
          return;
        }
        const hand = card === 'main' || card === 'off';
        const ready = new Set((ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.ready).map((/** @type {any} */ a) => a.uid));
        const rank = (/** @type {any} */ x) => (card === 'off' && recOf(ctx, x)?.cat === 'shield' ? 0 : x.eq !== undefined ? 1 : ready.has(x.uid) ? 2 : 3);
        const picks = can.sort((/** @type {any} */ a, /** @type {any} */ b) => rank(a) - rank(b) || COLLATOR.compare(nameOf(ctx, a), nameOf(ctx, b))).map((/** @type {any} */ x) => {
          const slot = target(placesOf(ctx, x), card, ctx, x);
          const fit = tryOn(ctx, x.uid, slot);
          const w = tryWords(fit, off);
          // двуручное убирает и щит: о чужой вещи, которая уйдёт, сказано прямо
          const also = (fit?.off || []).filter((u) => !here.some((h) => h.uid === u)).map((u) => (ctx.hero.bag.items.find((/** @type {any} */ y) => y.uid === u))).filter(Boolean);
          const state = [w.words, x.eq !== undefined ? `сейчас: ${(PLACES[x.eq]?.n || '').toLowerCase()}` : '', ...also.map((y) => `уйдёт ${nameOf(ctx, y)}`)].filter(Boolean).join(' · ');
          const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => run({ t: 'item.wear', uid: x.uid, slot }), { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, ...(state ? { state } : {}) });
          t.dataset.uid = x.uid;
          return { el: t, n: nameOf(ctx, x), g: hand ? handGroup(ctx, x) : '' };
        });
        const verb = one ? 'Заменить на' : hand ? 'Взять' : 'Надеть';
        const lead = picks.some((p) => p.g === 'arms') ? 'arms' : 'magic';
        const only = picks.every((p) => p.g === 'rest');
        box.append(pickList(`gear.${card}`, picks, {
          // группы и так показывают нужное первым: поиск только для сумки, где вещей много
          findCls: 'gr-find', findFrom: 40,
          groups: hand ? [
            { key: 'arms', title: `${verb} ${card === 'off' && picks.some((p) => p.g === 'arms') ? 'щит или оружие' : 'оружие'}` },
            { key: 'magic', title: lead === 'magic' ? `${verb} волшебное` : 'Волшебное и фокусировки' },
            { key: 'rest', title: only ? verb : 'Другое из сумки', fold: !only },
          ] : [{ key: '', title: verb }],
        }));
      },
    });
  };
  show();
}

/**
 * Вещь, что сейчас на месте: плитка (всё о ней в карточке вещи по нажатию), рядом «Убрать в сумку», под ними строка
 * цифр: попадание и что изменится, если убрать.
 * @param {any} ctx @param {any} it @param {(cmd: any) => boolean} run @param {import('../tryon.js').Shift[]} off
 */
function heldBlock(ctx, it, run, off) {
  const rec = recOf(ctx, it);
  const blk = el('div', 'gr-held');
  blk.dataset.uid = it.uid;
  const b = btn('go go-soft gr-off', () => run({ t: 'item.off', uid: it.uid }));
  b.textContent = ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать в сумку' : 'Снять в сумку';
  const g = tray('gear.held', [tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' }), b]);
  g.classList.add('pk-held', 'gr-acts');
  // универсальное оружие: одной или двумя руками
  const can = placesOf(ctx, it);
  if (rec?.weapon && can.includes('both') && can.includes('main')) {
    const two = it.eq === 'both';
    const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
    sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
    g.append(sw);
  }
  if (rec?.magic?.attune && !it.att) {
    const att = btn('go go-soft', () => run({ t: 'item.attune', uid: it.uid, on: true }));
    att.textContent = 'Настроиться';
    g.append(att);
  }
  blk.append(settle(g));
  const bad = troubleOf(ctx, it);
  if (bad) blk.append(el('p', 'drawer-text gr-bad', bad.text));
  const row = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.uid === it.uid);
  const base = el('p', 'pk-base');
  // урон уже на плитке. Строка размечается до того, как попадёт в шторку: говорим прямо, что она в шторке, иначе слова не открывают правила
  if (row) base.append(markHead(el('span', 'gr-atk', `Попадание ${signed(row.hit)}`), true));
  const line = tryLine({ shifts: off, hit: '', tune: false, off: [] });
  if (line) base.append(el('span', '', 'Если убрать:'), line);
  if (base.childNodes.length) blk.append(base);
  // бой двумя оружиями: бьёт ли вторая рука бонусным действием, а если нет — что сделать
  if (row?.hand === 'off') blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
  else if (row?.twfNo) blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
  return blk;
}

/** Шторка «Оружие наготове»: всё оружие из сумки, отметка — показывать на «Бое». @param {any} ctx */
export function readySheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'Оружие наготове', sub: 'что показывать на «Бое»',
    body: (box) => {
      say(box, 'Отметьте оружие, которым будете биться. На «Бое» оно всё видно: ударить, метнуть, ударить второй рукой. В руку оно берётся само при атаке, менять оружие ход не тратит.');
      const out = el('p', 'drawer-foot gr-out');
      const ws = (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon');
      if (!ws.length) say(box, 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».');
      const picks = ws.map((/** @type {any} */ a) => {
        const on = !!(a.ready || a.away);
        const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === a.uid);
        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
          const res = ctx.play({ t: 'item.ready', uid: a.uid, on: !on });
          if (res.no) { out.textContent = res.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
          ctx.redraw();
          show();
        }, { cls: 'gr-rdy-r', ...(a.away ? { state: 'брошено, лежит' } : { note: a.eq ? SLOT_WORDS[a.eq] : a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]}` : '' }) });
        t.dataset.uid = a.uid;
        setPicked(t, on);
        return { el: t, n: a.n };
      });
      if (ws.length) box.append(pickList('gear.ready', picks));
      box.append(out);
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

/** Окно «Настройка»: что это, предел и откуда он, на что настроено и на что ещё можно настроиться. @param {any} ctx */
export function attuneSheet(ctx) {
  const items = ctx.hero.bag?.items || [];
  const on = items.filter((/** @type {any} */ x) => x.att);
  const { max, src } = attuneLimit(ctx);
  ctx.drawer.show({
    title: 'Настройка', sub: `${on.length} из ${max}`,
    body: (/** @type {HTMLElement} */ box) => {
      if (on.length) {
        box.append(pickHead('Настроено', on.length), settle(tray('gear.attuned', on.map((/** @type {any} */ it) => tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' })))));
      } else say(box, `Сейчас ни на что не настроено. ${items.some((/** @type {any} */ x) => recOf(ctx, x)?.magic?.attune) ? 'Нажмите на волшебную вещь, чтобы настроиться.' : 'Вещей, которым нужна настройка, в сумке нет.'}`);
      attunePick(ctx, box);
      say(box, `Некоторые волшебные вещи работают, только если на них настроиться: короткий отдых рядом с вещью.${on.length ? ' Снять настройку можно в карточке вещи: нажмите на неё.' : ''}`);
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
    },
  });
}

/**
 * Вещи сумки, которым нужна настройка, — нажатие настраивает. Видно, что она даст («КД 15 → 16»).
 * @param {any} ctx @param {HTMLElement} box
 */
function attunePick(ctx, box) {
  const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !x.att && !x.hid && recOf(ctx, x)?.magic?.attune);
  if (!can.length) return;
  const out = el('p', 'drawer-foot gr-out');
  const picks = can.map((/** @type {any} */ x) => {
    const w = x.eq !== undefined ? tryWords(tryOn(ctx, x.uid)) : { words: '', dir: '' };
    const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => {
      const a = ctx.play({ t: 'item.attune', uid: x.uid, on: true });
      if (a.no) { out.textContent = a.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
      ctx.redraw();
      attuneSheet(ctx);
    }, { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, state: w.words || (x.eq !== undefined ? SLOT_WORDS[x.eq] || 'надето' : gainWords(recOf(ctx, x)).join(' · ') || 'лежит в сумке') });
    t.dataset.uid = x.uid;
    return { el: t, n: nameOf(ctx, x) };
  });
  box.append(pickList('gear.attune', picks, { groups: [{ key: '', title: 'Можно настроиться' }] }), out);
}
