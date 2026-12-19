// Вкладка «Экипировка»: что в руках, что наготове к бою, что надето, класс доспеха.
// Вариант А «Руки и список Наготове» (Алексей 2026-12-19): руки и Класс доспеха сверху, оружие наготове списком
// (на «Бое» только оно), надетое плашками. Экран не растёт от размера сумки.
// Нажатие на место сначала показывает, что там и что можно взять; взять, надеть, снять — кнопками из шторки.
// Экран ничего не решает сам: куда что кладётся и что из этого следует, считает ядро (item.wear, item.off, derive).

import { DAMAGE } from '../../format/dict.js';
import { signed } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, facts, dice, textBlock, itemSheet, CAT_WORDS, FOCUS_WORDS } from './bag.js';
import { chargeBlock, takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { acSheet } from './ac.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';

/** Места на герое: подпись и как зовётся в шторке. @type {Record<string, {n: string, long?: string}>} */
export const PLACES = {
  main: { n: 'Основная рука' },
  off: { n: 'Вторая рука' },
  both: { n: 'Обе руки' },
  shield: { n: 'Вторая рука' },
  armor: { n: 'Доспех' },
  worn: { n: 'На себе', long: 'Одежда и то, что носят на себе' },
  head: { n: 'Голова' },
  neck: { n: 'Шея' },
  cloak: { n: 'Плечи' },
  hands: { n: 'Кисти рук' },
  belt: { n: 'Пояс' },
  feet: { n: 'Ноги' },
  ring1: { n: 'Кольцо' },
  ring2: { n: 'Кольцо' },
};

/** Маленькие места: украшения и волшебные вещи. */
const SMALL = ['head', 'neck', 'cloak', 'hands', 'belt', 'feet', 'ring1', 'ring2'];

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
      // волшебная вещь без своего места (татуировка, рюкзак с аэростатом, колода): носят на себе или держат в руке
      if (rec.magic && rec.cat === 'wondrous') return ['worn', 'main', 'off'];
      return ['main', 'off'];
  }
}

/** Что сейчас лежит на месте. @param {any} ctx @param {string} slot */
const at = (ctx, slot) => (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq === slot);

/**
 * Какие места показывает карточка. Карточка «Основная рука» — это и «обе руки», «Вторая рука» — и щит.
 * @param {string} card
 */
const cardSlots = (card) => (card === 'main' ? ['main', 'both'] : card === 'off' ? ['off', 'shield'] : [card]);

/** Куда положить вещь, если её выбрали для этой карточки. @param {string[]} can @param {string} card */
function target(can, card) {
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
function troubleOf(ctx, it) {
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
  // вариант А «Руки и список Наготове» (выбор Алексея 2026-12-19): сверху что в руках и Класс доспеха,
  // ниже — оружие наготове списком (на «Бое» видно только его), внизу — что надето, плашками.
  // Так экран не растёт от размера сумки: в сумке хоть сорок вещей, здесь только подготовленное и надетое.
  const box = el('div', 'gear gq');
  pane.append(box);

  const top = el('section', 'gq-top');
  const both = at(ctx, 'both')[0];
  top.append(placeCard(ctx, 'main', both ? 'gq-hand gq-both' : 'gq-hand'));
  if (!both) top.append(placeCard(ctx, 'off', 'gq-hand'));
  top.append(acTile(ctx));
  box.append(top, readyBlock(ctx), wornBlock(ctx));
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

// ——— надето ———

/** Места, где носят (кроме рук): доспех, на себе, украшения. */
const WEAR_PLACES = ['armor', 'worn', ...SMALL];

/** Блок «Надето»: плашки надетого, «+ надеть», настройка справа. @param {any} ctx */
function wornBlock(ctx) {
  const sec = el('section', 'gq-sec gq-worn');
  const chips = el('div', 'gq-chips');
  const armor = at(ctx, 'armor')[0];
  // доспех всегда первым: от него Класс доспеха; нет доспеха — так и сказано
  chips.append(armor ? wornChip(ctx, armor, 'armor') : emptyChip('armor', 'Без доспеха', () => placeSheet(ctx, 'armor')));
  let n = armor ? 1 : 0;
  for (const slot of ['worn', ...SMALL]) for (const it of at(ctx, slot)) { chips.append(wornChip(ctx, it, slot)); n++; }
  // «+ надеть» в шапке, а не последней плашкой: при многих вещах плашки листаются, а кнопка всегда на виду
  const head = el('div', 'gq-head');
  const left = el('div', 'gq-hl');
  const add = btn('gq-chip gq-chip-add', () => placesSheet(ctx));
  add.textContent = '+ надеть';
  left.append(el('h2', 'gq-title', n ? `Надето · ${n}` : 'Надето'), add);
  head.append(left, attuneBtn(ctx));
  sec.append(head, chips);
  return sec;
}

/** Плашка надетой вещи: нажатие — шторка её места. @param {any} ctx @param {any} it @param {string} slot */
function wornChip(ctx, it, slot) {
  const b = btn('gq-chip', () => placeSheet(ctx, slot));
  b.dataset.place = slot;
  b.dataset.uid = it.uid;
  if (it.att) b.classList.add('is-att');
  const bad = troubleOf(ctx, it);
  if (bad) b.classList.add('is-warn');
  b.textContent = nameOf(ctx, it);
  b.setAttribute('aria-label', `${PLACES[slot].n}: ${nameOf(ctx, it)}${it.att ? ', настроено' : ''}${bad ? `, ${bad.short}` : ''}`);
  return b;
}

/** @param {string} slot @param {string} text @param {() => void} go */
function emptyChip(slot, text, go) {
  const b = btn('gq-chip is-empty', go);
  b.dataset.place = slot;
  b.textContent = text;
  return b;
}

/** Шторка «Куда надеть»: все места с тем, что там; нажатие — шторка места. @param {any} ctx */
function placesSheet(ctx) {
  ctx.drawer.show({
    title: 'Надеть', sub: 'выберите место',
    body: (box) => {
      const list = el('div', 'gr-pick');
      for (const slot of WEAR_PLACES) {
        const here = at(ctx, slot);
        const r = btn('gr-pick-r gq-place', () => placeSheet(ctx, slot));
        r.dataset.place = slot;
        const t = el('span', 'gr-pick-t');
        t.append(el('span', 'gr-pick-n', PLACES[slot].n), el('small', 'gr-pick-h', here.length ? here.map((x) => nameOf(ctx, x)).join(', ') : slot === 'armor' ? 'без доспеха' : 'пусто'));
        r.append(el('i', 'gr-ic pl-' + slot.replace(/\d$/, '')), t);
        list.append(r);
      }
      box.append(list);
    },
  });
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
 */
function placeCard(ctx, card, cls) {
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
  } else b.append(el('span', 'gr-card-h', hintOf(ctx, it)));
  return b;
}

/** Что сказать о месте, пока оно пустое или в шторке. @param {string} card */
function placeWords(card) {
  if (card === 'main') return 'Основная рука держит оружие, фокусировку или любую вещь. Двуручное оружие занимает обе руки.';
  if (card === 'off') return 'Во второй руке держат щит, лёгкое оружие для боя двумя оружиями, фокусировку или любую вещь. Щит и двуручное оружие вместе не держат.';
  if (card === 'armor') return 'Доспех надевают и снимают минуты: в бою этого не сделать. Без доспеха Класс доспеха 10 + Ловкость.';
  if (card === 'worn') return 'Одежда, рюкзак, колчан, мешочек с компонентами: всё, что носят на себе. Таких вещей может быть сколько угодно.';
  return 'Сюда надевают украшения и волшебные вещи. Своя вещь из инвентаря тоже надевается сюда.';
}

/**
 * Шторка места: что там (описание, атака, что не так), «Убрать в сумку»; ниже — что можно взять или надеть сюда.
 * @param {any} ctx @param {string} card
 */
function placeSheet(ctx, card) {
  const show = () => {
    const here = cardSlots(card).flatMap((s) => at(ctx, s));
    const title = card === 'main' && here[0]?.eq === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
    ctx.drawer.show({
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
        for (const it of here) box.append(heldBlock(ctx, it, run, here.length > 1, show));

        // что можно взять или надеть сюда
        const can = (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => !here.includes(x) && target(placesOf(ctx, x), card));
        const pick = el('div', 'gr-pick');
        if (can.length) {
          pick.append(el('h3', 'gr-ptitle', here.length && card !== 'worn' ? 'Заменить на' : ['main', 'off'].includes(card) ? 'Взять' : 'Надеть'));
          for (const x of can) {
            const r = btn('gr-pick-r', () => run({ t: 'item.wear', uid: x.uid, slot: target(placesOf(ctx, x), card) }));
            r.dataset.uid = x.uid;
            const t = el('span', 'gr-pick-t');
            t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', [
              hintFor(ctx, x, card),
              x.eq !== undefined ? `сейчас: ${(PLACES[x.eq]?.n || '').toLowerCase()}` : '',
            ].filter(Boolean).join(' · ')));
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
function heldBlock(ctx, it, run, named, again = () => {}) {
  const rec = recOf(ctx, it);
  const blk = el('div', 'gr-held');
  blk.dataset.uid = it.uid;
  if (named) blk.append(el('h3', 'gr-held-n', nameOf(ctx, it)));
  const bad = troubleOf(ctx, it);
  if (bad) blk.append(el('p', 'drawer-text gr-bad', bad.text));
  const atk = attackLine(ctx, it);
  // строка размечается до того, как попадёт в шторку: говорим прямо, что она в шторке, иначе слова не открывают правила
  if (atk) blk.append(markHead(el('p', 'drawer-text gr-atk', atk[0].toUpperCase() + atk.slice(1)), true));
  // бой двумя оружиями: бьёт ли вторая рука бонусным действием, а если нет — что сделать
  const row = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.uid === it.uid);
  if (row?.hand === 'off') blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
  else if (row?.twfNo) blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
  blk.append(facts(ctx, it, rec));
  if (rec?.cat === 'focus') say(blk, FOCUS_WORDS[rec.focus] || '');
  textBlock(blk, it, rec);
  const chb = chargeBlock(ctx, it, again);
  if (chb) blk.append(chb);

  const acts = el('div', 'gr-acts');
  // универсальное оружие: одной или двумя руками
  const can = placesOf(ctx, it);
  if (rec?.weapon && can.includes('both') && can.includes('main')) {
    const two = it.eq === 'both';
    const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
    sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
    acts.append(sw);
  }
  if (rec?.magic?.attune) {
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
function readySheet(ctx) {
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

/** Кнопка «Настройка: 0 из 3» (из 4–6, если умение даёт больше). */
function attuneBtn(ctx) {
  const items = ctx.hero.bag?.items || [];
  const on = items.filter((/** @type {any} */ x) => x.att);
  const { max, src } = attuneLimit(ctx);
  const b = btn('gr-att', () => ctx.drawer.show({
    title: 'Настройка', sub: `${on.length} из ${max}`,
    body: (box) => {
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
  }));
  // в одном ряду с «Оружие наготове»: ромбы по пределу героя и так говорят «N из M», число словами — в подписи для чтения вслух
  b.append(el('span', 'gr-att-n', 'Настройка'));
  const pips = el('span', 'gr-att-p' + (max > 3 ? ' is-many' : ''));
  for (let i = 0; i < max; i++) pips.append(el('i', i < on.length ? 'is-on' : ''));
  b.append(pips);
  b.setAttribute('aria-label', `Настройка: ${on.length} из ${max}`);
  return b;
}
