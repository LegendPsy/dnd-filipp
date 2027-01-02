// Окна «Экипировки»: место (что там, что можно взять), «Надеть», «К бою», настройка на вещи. Сама вкладка — tabs/gear2.js.
// Места не по частям тела (у кентавра копыта, у тортла панцирь), а по видам вещей: Оружие (руки), Защита, Одежда,
// Украшения, Сумки (Алексей 2026-12-19).
// Нажатие на место сначала показывает, что там и что можно взять; взять, надеть, снять — кнопками из окна.
// Экран ничего не решает сам: куда что кладётся и что из этого следует, считает ядро (item.wear, item.off, derive).
import { signed } from '../words.js';
import { el, say } from './parts.js';
import { recOf, nameOf, dice, itemSheet, COLLATOR, SLOT_WORDS } from './bag.js';
import { gainWords } from '../item-gist.js';
import { takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
import { naturalSlot, wornKind, kindAt, SLOT_KIND } from '../../core/wear.js';
import { usesOf } from '../../core/ready.js';
import { tryOn, tryOff, tryLine, tryWords } from '../tryon.js';
import { softBtn } from '../kit.js';
import { tileOf, tileEl } from '../tile.js';
import { pickList, tray, setPicked, settle, chooseOne, doneBtn } from '../picks.js';
import { partHead } from '../heads.js';
import { actsOf } from '../drawer.js';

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
      // копьё верхом держат одной рукой
      if (props.includes('two-handed')) return rec.weapon.mount ? ['both', 'main'] : ['both'];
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
        // вещь работает, пока её держат (диск, камень, шар): сначала рука, а «надеть» ей ничего не даст (ОЩ-125, ОЩ-133)
        if (rec.when === 'held') return ['main', 'off'];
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

/**
 * Что не так с вещью на герое и что сделать: нет владения доспехом или щитом, не хватает Силы.
 * @param {any} ctx @param {any} it @returns {{short: string, text: string} | null}
 */
export function troubleOf(ctx, it) {
  const warn = ctx.sheet.warn || [];
  if (warn.includes(`no-prof-armor:${it.uid}`)) {
    const shield = recOf(ctx, it)?.cat === 'shield';
    if (shield && ctx.rules.play.shieldNoProf === 'no-ac') return { short: 'щит не защищает: нажмите, что сделать', text: 'Вы не владеете щитом: класс доспеха от него не растёт, а больше он ничему не мешает. Уберите его в сумку, и рука освободится для оружия.' };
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

// ——— надетое ———

/** Виды вещей окна «Надеть». @type {Record<string, string>} */
const KIND = { protect: 'Доспехи', clothes: 'Одежда', jewel: 'Украшения', bags: 'Прочее' };

/** Порядок надетого: что важнее в бою, то первым. */
const ORDER = ['armor', 'cloak', 'neck', 'ring1', 'ring2', 'wrists', 'hands', 'head', 'belt', 'feet', 'worn'];

/** Вещь что-то даёт герою: прибавку, умение, защиту. Обычная одежда и рюкзак — нет; что делает своя вещь, знает игрок. @param {any} ctx @param {any} it */
export function gives(ctx, it) {
  const rec = recOf(ctx, it);
  return !rec || !!it.hid || !!(rec.magic || rec.armor || rec.focus || rec.mods?.length || rec.acts?.length);
}

/** Что надето (без рук: их вещи стоят своими местами). @param {any} ctx @returns {any[]} */
export function wornOf(ctx) {
  return (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => ORDER.includes(x.eq))
    .sort((/** @type {any} */ a, /** @type {any} */ b) => Number(gives(ctx, b)) - Number(gives(ctx, a)) || ORDER.indexOf(a.eq) - ORDER.indexOf(b.eq));
}

/**
 * Что из сумки можно надеть: вещь, её вид и место. Вещь, которая работает просто при себе или в руке, сюда не идёт;
 * тортлу не предлагают доспех. Своя вещь — в конце: надевать её или нет, решает игрок.
 * @param {any} ctx @returns {{it: any, g: string, slots: string[]}[]}
 */
export function wearable(ctx) {
  const shell = bodyOf(ctx).shell;
  /** @type {{it: any, g: string, slots: string[]}[]} */
  const out = [];
  for (const it of ctx.hero.bag?.items || []) {
    if (it.eq !== undefined) continue;
    const rec = recOf(ctx, it);
    if (!rec) { out.push({ it, g: 'own', slots: ['worn'] }); continue; }
    if (['carried', 'held'].includes(rec.when)) continue;
    const slots = placesOf(ctx, it).filter((s) => !HAND_SLOTS.includes(s) || s === 'armor');
    if (!slots.length || (shell && slots[0] === 'armor')) continue;
    out.push({ it, g: gives(ctx, it) ? kindAt(slots[0], rec) : 'plain', slots });
  }
  return out;
}

/** Место вещи для окна «Заменить»: руки, доспех, «на себе» по виду. @param {any} ctx @param {any} it */
export function placeOfWorn(ctx, it) {
  if (it.eq === 'both') return 'main';
  if (it.eq === 'shield') return 'off';
  return it.eq === 'worn' ? `worn:${wornKind(recOf(ctx, it))}` : it.eq;
}

/**
 * Окно «Надеть»: всё, что есть в сумке на себя, по видам; на плитке видно, что изменится (tryon.js).
 * Место занято другой вещью — сказано, что уйдёт; два занятых кольца — выбирают в карточке вещи.
 * @param {any} ctx
 */
export function wearSheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'Надеть', sub: 'что есть в сумке',
    body: (/** @type {HTMLElement} */ box) => {
      const out = el('p', 'drawer-foot gr-out');
      const list = wearable(ctx);
      const nm = (/** @type {string} */ uid) => nameOf(ctx, ctx.hero.bag.items.find((/** @type {any} */ y) => y.uid === uid));
      const mark = list.length ? chooseOne(actsOf(box), {
        wait: 'Выберите вещь', word: (/** @type {{it: any, slot: string}} */ x) => ['Надеть', nameOf(ctx, x.it)],
        run: (x) => {
          const r = ctx.play({ t: 'item.wear', uid: x.it.uid, slot: x.slot });
          if (r.no) { out.textContent = r.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
          ctx.redraw();
          show();
        },
      }) : () => {};
      const picks = list.sort((a, b) => COLLATOR.compare(nameOf(ctx, a.it), nameOf(ctx, b.it))).map(({ it, g, slots }) => {
        const ways = slots.map((slot) => ({ slot, t: tryOn(ctx, it.uid, slot) }));
        const way = ways.find((x) => x.t && !x.t.off.length) || ways[0];
        const w = tryWords(way.t);
        const off = way.t?.off || [];
        // оба места заняты: сначала выбрать, что снять, числа у каждого выбора свои — они в карточке
        const pick = off.length > 0 && ways.length > 1;
        const state = pick ? 'места заняты: выбрать' : [w.words || (g === 'own' || g === 'plain' ? '' : gainWords(recOf(ctx, it)).join(' · ')), off.length ? `вместо «${off.map(nm).join('», «')}»` : ''].filter(Boolean).join(' · ');
        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => { if (pick) itemSheet(ctx, it.uid); else mark(t, { it, slot: way.slot }); }, { cls: `gr-pick-r${w.dir && !pick ? ` is-${w.dir}` : ''}`, ...(state ? { state } : {}) });
        t.dataset.uid = it.uid;
        return { el: t, n: nameOf(ctx, it), g };
      });
      box.append(out);
      if (picks.length) {
        const some = picks.some((p) => KIND[p.g]);
        box.append(pickList('gear.wear', picks, { findCls: 'gr-find', groups: [
          ...Object.entries(KIND).map(([key, title]) => ({ key, title })),
          { key: 'plain', title: 'Обычные вещи', fold: some }, { key: 'own', title: 'Свои вещи', fold: some || picks.some((p) => p.g === 'plain') },
        ] }));
      } else { say(box, 'В сумке нет вещей, которые надевают. Новую вещь кладут в сумку в «Предметах» кнопкой «Находка».'); box.append(toBag(ctx)); }
      for (const t of raceNotes(ctx)) box.append(el('p', 'gq-race', t));
      say(box, RULE_ONE);
    },
  });
  show();
}

/** Нечего выбрать: кнопка туда, где вещь появится (каждый отказ с дорогой дальше, ВП-29). @param {any} ctx */
const toBag = (ctx) => softBtn('Открыть «Предметы»', () => ctx.go('bag'));

/** Правило книги мастера о ношении волшебных вещей, своими словами. */
const RULE_ONE = 'Одна вещь каждого вида: одна обувь, один плащ, один головной убор, одни перчатки, одни наручи, одно ожерелье, два кольца. Одежды, украшений вроде брошей и сумок сколько угодно. Волшебная вещь, которую носят, почти всегда сама подстраивается под размер и сложение носящего.';

// ——— тело героя ———

/**
 * Тело героя по расе: от него подсказки, что и как на нём носят. small — малый рост, horse — кентавр (копыта), hooves — копыта у сатира,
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

/** Подсказки для особого тела в окне «Надеть». @param {any} ctx */
function raceNotes(ctx) {
  const b = bodyOf(ctx);
  /** @type {string[]} */
  const out = [];
  if (b.hooves) out.push(`Обувь: у ${b.horse ? 'кентавра' : 'сатира'} копыта, обычная обувь не надевается. Волшебная обувь сама подстраивается под тело, её носят как обычно.`);
  if (b.shell) out.push('Панцирь: Класс доспеха 17, Ловкость не прибавляется. Доспех на панцирь не надевается и не помогает, щит работает как обычно.');
  if (b.forged) out.push('Встроенная защита: доспех встраивается в тело за 1 час и снимается так же; против вашей воли его не снять, пока вы живы. Класс доспеха +1.');
  if (b.wings) out.push('Крылья: в среднем или тяжёлом доспехе летать нельзя. В лёгком доспехе и со щитом летать можно.');
  if (b.horse) out.push('Тело кентавра: доспех и щит носят как обычно, волшебный доспех сам подстраивается под тело.');
  return out;
}

// ——— класс доспеха ———

/** Из чего сложен класс доспеха, по частям словами. @param {any} ctx */
export function acParts(ctx) {
  const s = ctx.sheet;
  /** @type {Array<[string, string, string?]>} третье — ссылка на описание источника (desc.js): доспех, щит, умение, заклинание */
  const out = [];
  // прибавка волшебного доспеха и щита — часть самой вещи: одна вещь, одна плитка («Латы +3» 21), а не две с одним именем (ВП-58)
  /** @type {any[]} */
  const list = [];
  for (const p of s.acParts || []) {
    const same = p.what === 'mod' && p.src?.uid ? list.find((x) => (x.what === 'armor' || x.what === 'shield') && x.src?.uid === p.src.uid) : undefined;
    if (same) same.v += p.v; else list.push({ ...p });
  }
  for (const p of list) {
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
          ctx.redraw(); // место занято или свободно: окно уйдёт само (leave.js), вещь видна на своём месте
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
          box.append(el('p', 'drawer-foot', 'В сумке нет вещей для этого места. Добавьте вещь в «Предметах» кнопкой «Находка»: из правил или свою. Свою вещь можно надеть куда угодно.'), toBag(ctx));
          return;
        }
        const hand = card === 'main' || card === 'off';
        const ready = new Set((ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.ready).map((/** @type {any} */ a) => a.uid));
        const rank = (/** @type {any} */ x) => (card === 'off' && recOf(ctx, x)?.cat === 'shield' ? 0 : x.eq !== undefined ? 1 : ready.has(x.uid) ? 2 : 3);
        const verb = one ? 'Заменить на' : hand ? 'Взять' : 'Надеть';
        const mark = chooseOne(actsOf(box), {
          wait: 'Выберите вещь', word: (/** @type {{x: any, slot: string}} */ p) => [one ? 'Заменить' : verb, nameOf(ctx, p.x)],
          run: (p) => run({ t: 'item.wear', uid: p.x.uid, slot: p.slot }),
        });
        const picks = can.sort((/** @type {any} */ a, /** @type {any} */ b) => rank(a) - rank(b) || COLLATOR.compare(nameOf(ctx, a), nameOf(ctx, b))).map((/** @type {any} */ x) => {
          const slot = /** @type {string} */ (target(placesOf(ctx, x), card, ctx, x));
          const fit = tryOn(ctx, x.uid, slot);
          const w = tryWords(fit, off);
          // двуручное убирает и щит: о чужой вещи, которая уйдёт, сказано прямо
          const also = (fit?.off || []).filter((u) => !here.some((h) => h.uid === u)).map((u) => (ctx.hero.bag.items.find((/** @type {any} */ y) => y.uid === u))).filter(Boolean);
          const state = [w.words, x.eq !== undefined ? `сейчас: ${(PLACES[x.eq]?.n || '').toLowerCase()}` : '', ...also.map((y) => `уйдёт ${nameOf(ctx, y)}`)].filter(Boolean).join(' · ');
          const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => mark(t, { x, slot }), { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, ...(state ? { state } : {}) });
          t.dataset.uid = x.uid;
          return { el: t, n: nameOf(ctx, x), g: hand ? handGroup(ctx, x) : '' };
        });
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
  const b = softBtn(['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать в сумку' : 'Снять в сумку', () => run({ t: 'item.off', uid: it.uid }), 'gr-off');
  const g = tray('gear.held', [tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' }), b]);
  g.classList.add('pk-held', 'gr-acts');
  const grip = gripOf(ctx, it);
  if (grip) {
    g.append(softBtn(grip.n, () => run({ t: 'item.wear', uid: it.uid, slot: grip.slot }), 'gr-grip'));
  }
  if (rec?.magic?.attune && !it.att) {
    const att = softBtn('Настроиться', () => run({ t: 'item.attune', uid: it.uid, on: true }));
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
  handSay(blk, row);
  return blk;
}

/** Бой двумя оружиями: бьёт ли вторая рука бонусным действием, а если нет — что сделать. @param {HTMLElement} blk @param {any} row строка атаки */
function handSay(blk, row) {
  if (row?.hand === 'off') blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
  else if (row?.twfNo) blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
}

/** Универсальное оружие в руке: взять одной или двумя. @param {any} ctx @param {any} it @returns {{n: string, slot: string} | null} */
export function gripOf(ctx, it) {
  const rec = recOf(ctx, it), can = placesOf(ctx, it);
  if (!rec?.weapon?.vers || !['main', 'both'].includes(it.eq) || !can.includes('both') || !can.includes('main')) return null;
  return it.eq === 'both' ? { n: `Взять одной рукой (${dice(rec.weapon.d)})`, slot: 'main' } : { n: `Взять двумя руками (${dice(rec.weapon.vers)})`, slot: 'both' };
}

/** Чем вещь на герое мешает и как бьёт из этой руки — в карточке вещи. @param {HTMLElement} box @param {any} ctx @param {any} it */
export function wornSay(box, ctx, it) {
  const bad = troubleOf(ctx, it);
  if (bad) box.append(el('p', 'drawer-text gr-bad', bad.text));
  handSay(box, (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.uid === it.uid));
}

/** Что можно взять к бою и что уже взято: оружие и вещи, которыми пользуются из сумки. @param {any} ctx @returns {{it: any, on: boolean, arm?: any}[]} */
export function battleList(ctx) {
  const items = ctx.hero.bag?.items || [];
  const arms = (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'weapon')
    .map((/** @type {any} */ a) => ({ it: items.find((/** @type {any} */ x) => x.uid === a.uid), on: !!(a.ready || a.away), arm: a }));
  // надетое и неизученное не предлагаем: первое работает само, о втором ещё ничего не известно
  return [...arms, ...usesOf(ctx.hero, ctx.rules).filter((x) => !x.it.hid && (x.it.eq === undefined || ['main', 'off', 'both'].includes(x.it.eq)))].filter((x) => x.it);
}

/** Окно «К бою»: оружие и вещи из сумки, отметка — показывать на «Бое». @param {any} ctx */
export function readySheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'К бою', stay: 'вещи отмечают подряд', sub: `отмечено ${battleList(ctx).filter((x) => x.on).length}`,
    body: (/** @type {HTMLElement} */ box) => {
      const list = battleList(ctx);
      const out = el('p', 'drawer-foot gr-out');
      if (!list.length) { say(box, 'В сумке нет оружия, зелий и свитков. Новую вещь кладут в сумку в «Предметах» кнопкой «Находка».'); box.append(toBag(ctx)); return; }
      say(box, 'Отметьте то, что пригодится в бою. Остальное лежит в сумке и на «Бое» не мешает. Оружие берётся в руку само при атаке, менять его ход не тратит.');
      const picks = list.map(({ it, on, arm }) => {
        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
          const res = ctx.play({ t: 'item.ready', uid: it.uid, on: !on });
          if (res.no) { out.textContent = res.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
          ctx.redraw();
          show();
        }, { cls: 'gr-rdy-r', ...(arm?.away ? { state: 'брошено, лежит' } : { note: it.eq ? SLOT_WORDS[it.eq] : arm?.throw && !arm.throw.impro ? `метнуть ${arm.throw.rng[0]}/${arm.throw.rng[1]}` : '' }) });
        t.dataset.uid = it.uid;
        setPicked(t, on);
        return { el: t, n: nameOf(ctx, it), g: arm ? 'arms' : 'uses' };
      });
      box.append(out, pickList('gear.ready', picks, { findCls: 'gr-find', groups: [{ key: 'arms', title: 'Оружие' }, { key: 'uses', title: 'Зелья, свитки и прочее' }] }));
      actsOf(box).append(doneBtn(ctx));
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
        box.append(partHead('Настроено', { count: on.length }), settle(tray('gear.attuned', on.map((/** @type {any} */ it) => tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' })))));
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
 * Вещи сумки, которым нужна настройка. Видно, что она даст («КД 15 → 16»).
 * @param {any} ctx @param {HTMLElement} box
 */
function attunePick(ctx, box) {
  const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !x.att && !x.hid && recOf(ctx, x)?.magic?.attune);
  if (!can.length) return;
  const out = el('p', 'drawer-foot gr-out');
  const mark = chooseOne(actsOf(box), {
    wait: 'Выберите вещь', word: (/** @type {any} */ x) => ['Настроиться', nameOf(ctx, x)],
    run: (x) => {
      const a = ctx.play({ t: 'item.attune', uid: x.uid, on: true });
      if (a.no) { out.textContent = a.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
      ctx.redraw();
      attuneSheet(ctx);
    },
  });
  const picks = can.map((/** @type {any} */ x) => {
    const w = x.eq !== undefined ? tryWords(tryOn(ctx, x.uid)) : { words: '', dir: '' };
    const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => mark(t, x), { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, state: w.words || (x.eq !== undefined ? SLOT_WORDS[x.eq] || 'надето' : gainWords(recOf(ctx, x)).join(' · ') || 'лежит в сумке') });
    t.dataset.uid = x.uid;
    return { el: t, n: nameOf(ctx, x) };
  });
  box.append(pickList('gear.attune', picks, { groups: [{ key: '', title: 'Можно настроиться' }] }), out);
}
