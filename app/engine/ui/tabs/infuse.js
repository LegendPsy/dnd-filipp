// ВЛИВАНИЯ (изобретатель): мастерская (показ одобрен Алексеем 2026-12-25). Слева выученное, справа вещи, в которых оно
// лежит, и свободные места. У Бронника с 9 уровня мистический доспех считается четырьмя вещами: его части стоят своим
// разделом, в том же виде. Сколько мест, куда что ложится и что уйдёт, считает ядро (core/artificer.js).
import { ARMOR_PARTS } from '../../format/dict.js';
import { goesOut, infusions, seatName, seats, suitParts, wornArmor } from '../../core/artificer.js';
import { partHead } from '../heads.js';
import { nameOf } from './bag.js';
import { storeRow } from './store-item.js';
import { armorSheet } from './arcane-armor.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, row, rows, cap, low, optText, relabel, actOf } from './own-kit.js';
import { sayMarked } from './parts.js';
import { restSheet } from '../rest.js';

const HOMUNCULUS = 'homunculus-servant';
/**
 * Вливание по записи правил. «Копия: обычная волшебная вещь» — одно вливание с вопросом «какая?»: имя и умение берём у
 * выбранной вещи; пока она не выбрана, умения нет (acts пуст).
 * @param {any} ctx @param {string} id
 */
const optOf = (ctx, id) => {
  const o = ctx.rules.options.get(id);
  if (!o || o.acts) return o;
  const own = (/** @type {any} */ y) => ctx.rules.acts.get(y.id)?.owner?.id === id;
  const y = (ctx.sheet.acts || []).find(own) || (ctx.hero.state?.act || []).find(own), a = y && ctx.rules.acts.get(y.id).a;
  return { ...o, n: a ? a.n.replace(/^Вливание: /, '') : o.n, acts: a ? [a] : [] };
};
/** Выученные вливания. @param {any} ctx @returns {any[]} */
const known = (ctx) => (ctx.sheet.feats || []).filter((/** @type {any} */ f) => f.kind === 'option' && optOf(ctx, f.id)?.grp === 'artificer-infusion').map((/** @type {any} */ f) => optOf(ctx, f.id));
export const hasInfuse = (/** @type {any} */ ctx) => !!actOf(ctx, 'infuse-item');
/** Умение «вложить» этого вливания. @param {any} o */
const deedOf = (o) => o.acts.find((/** @type {any} */ a) => a.eff?.tags?.includes('infusion'));
/** Копия волшебной вещи и гомункул появляются сами, в обычную вещь их не вкладывают. @param {any} o */
const made = (o) => !!deedOf(o)?.eff.gives || o.id === HOMUNCULUS;
const shortN = (/** @type {any} */ o) => o.n.replace(/^Копия: /, '');

/** Наковальня с искрой: рисунок плитки «Запасов». */
export const forgePic = () => svg('ow-ic', '0 0 24 24', '<path d="M3 7h13c0 3-2 5-5 5.500V16h3v3H5v-3h3v-3.500C5 12 3 10 3 7z"/><path d="M19 4l.8 2.200L22 7l-2.200.8L19 10l-.8-2.200L16 7l2.200-.8z"/>');
/** Место под вливание: гнездо с камнем, пустое или занятое. @param {boolean} on */
export const seatPic = (on) => svg('ow-seat' + (on ? ' is-on' : ''), '0 0 28 28', '<path d="M14 2l10 6v12l-10 6-10-6V8z"/><path class="i" d="M14 8l5 3v6l-5 3-5-3v-6z"/>');

/**
 * Строка места: занятое нажимается, пустое тоже, если в него можно вложить отсюда.
 * @param {string} n @param {string} text @param {boolean} on @param {(() => void) | null} [tap]
 */
function seatRow(n, text, on, tap) {
  const x = row(n, '', text, tap, 'is-seat' + (on ? ' is-on' : ' is-empty') + (text ? '' : ' is-one'));
  x.prepend(seatPic(on));
  return x;
}

/** В чём лежит вливание, словами. @param {any} ctx @param {any} x запись из infusions() */
function whereOf(ctx, x) {
  const items = ctx.hero.bag?.items || [], it = items.find((/** @type {any} */ y) => y.via === x.id) || items.find((/** @type {any} */ y) => y.uid === x.opts.uid), on = deedOf(optOf(ctx, x.inf)).eff.on;
  return x.opts.part ? /** @type {any} */ (ARMOR_PARTS)[x.opts.part] : it ? nameOf(ctx, it) : x.inf === HOMUNCULUS ? 'Гомункул' : x.opts.self ? on?.loose || cap(on?.n || 'Ваша вещь') : 'Вещь друга';
}
/** «в вещи: длинный меч», «в доспехе: сапоги», «в вещи друга». @param {any} ctx @param {any} x */
const inWhere = (ctx, x) => { const w = low(whereOf(ctx, x)); return x.opts.part ? `в доспехе: ${w}` : w === 'вещь друга' ? 'в вещи друга' : `в вещи: ${w}`; };
/** Молчит: доспех или щит с вливанием сейчас не на герое. @param {any} ctx @param {any} x */
const idleWord = (ctx, x) => ((ctx.sheet.idle || []).includes(x.id) ? ' · сейчас не на вас' : '');

/** Окно «Вливания». @param {any} ctx */
export function infuseSheet(ctx) {
  const l = known(ctx), { list, max, extra, free } = infusions(ctx.hero, ctx.rules, ctx.sheet), full = suitParts(ctx.hero, ctx.rules, ctx.sheet);
  win(ctx, 'Вливания', `вложено ${list.length} из ${max}`, (box) => {
    const two = el('div', 'ow-forge'), a = el('div', 'ow-fg'), b = el('div', 'ow-fg');
    two.dataset.stay = '';
    a.append(partHead('Выучено', { s: true, cls: 'ps-h', count: l.length }));
    for (const o of l) {
      if (!deedOf(o)) { a.append(row(shortN(o), '', 'какая именно, выберите в «Отдыхе»', () => restSheet(ctx))); continue; }
      const x = list.find((/** @type {any} */ y) => y.inf === o.id);
      a.append(row(shortN(o), '', x ? (whereOf(ctx, x) === shortN(o) ? 'вещь создана' : inWhere(ctx, x)) : made(o) ? (o.id === HOMUNCULUS ? 'появится помощник' : 'появится новая вещь') : cap(deedOf(o).eff.on?.n || ''), () => infuseOne(ctx, o), x ? 'is-on' : ''));
    }
    const put = (/** @type {any} */ x) => {
      const w = whereOf(ctx, x), n = shortN(optOf(ctx, x.inf));
      // копия зовётся так же, как сама вещь: второй раз имя не пишем
      b.append(seatRow(w, (w === n ? 'копия, лежит в «Предметах»' : n) + idleWord(ctx, x), true, () => infuseOne(ctx, optOf(ctx, x.inf))));
    };
    const others = list.filter((/** @type {any} */ x) => !x.suit);
    if (extra) {
      b.append(head('Мистический доспех'));
      if (full) {
        for (const part of Object.keys(ARMOR_PARTS)) {
          const x = list.find((/** @type {any} */ y) => y.suit && (y.opts.part || 'chest') === part), n = /** @type {any} */ (ARMOR_PARTS)[part];
          b.append(seatRow(n, x ? shortN(optOf(ctx, x.inf)) : 'Свободно', !!x, () => (x ? infuseOne(ctx, optOf(ctx, x.inf)) : partSheet(ctx, part))));
        }
      } else {
        for (const x of list) if (x.suit) put(x);
        b.append(row('Сейчас не на вас', '', 'Наденьте, и в нём появятся четыре места.', () => armorSheet(ctx)));
      }
    }
    b.append(head(extra ? 'Другие вещи' : 'В вещах'));
    others.forEach(put);
    for (let i = 0; i < free; i++) b.append(seatRow('Свободно', '', false));
    if (!others.length && !free) b.append(note('Все вливания сейчас в доспехе.'));
    const store = storeRow(ctx);
    if (store) b.append(head('Хранит заклинание'), store);
    two.append(a, b);
    box.append(two, note(`Вкладывают после долгого отдыха, касаясь вещи. Держится, пока вы сами не уберёте.${extra ? ' Два места из всех годятся только для частей мистического доспеха.' : ''}`));
  });
}

/** Пустая часть мистического доспеха: что из выученного в неё ложится. @param {any} ctx @param {string} part */
function partSheet(ctx, part) {
  const n = /** @type {any} */ (ARMOR_PARTS)[part], { list } = infusions(ctx.hero, ctx.rules, ctx.sheet);
  win(ctx, n, 'мистический доспех', (box) => {
    const l = known(ctx).filter((o) => deedOf(o)?.eff.on?.part === part);
    if (l.length) {
      box.append(head('Что вложить'), rows(l.map((o) => {
        const x = list.find((/** @type {any} */ y) => y.inf === o.id);
        return row(shortN(o), '', x ? `сейчас ${inWhere(ctx, x)}` : optText(ctx, o.id).s || '', () => infuseOne(ctx, o, part), x ? 'is-on' : '');
      })));
    } else box.append(note('Среди выученных вливаний для этой части ничего нет. Новые учат, когда растёт уровень.'));
    box.append(note(part === 'weapon' ? 'Вливание останется на месте, даже если вы перестроите доспех: оно ляжет на оружие новой модели.' : 'В каждую часть помещается одно вливание. Оно работает, пока доспех на вас.'));
  });
}

/** Одно вливание: что делает, в какую вещь вложить или убрать. @param {any} ctx @param {any} o @param {string} [part] откуда пришли: часть доспеха отмечена сразу */
export function infuseOne(ctx, o, part) {
  const deed = deedOf(o), aid = deed.id, { list, max, free } = infusions(ctx.hero, ctx.rules, ctx.sheet), used = list.find((/** @type {any} */ x) => x.id === aid);
  win(ctx, shortN(o), used ? `вложено: ${low(whereOf(ctx, used))}` : 'вливание', (box, top, out) => {
    const t = optText(ctx, o.id);
    sayMarked(box, t.f || t.s || '');
    if (t.up) sayMarked(box, t.up);
    if (used) {
      const gone = deed.eff.gives ? 'Убрать: вещь исчезнет' : o.id === HOMUNCULUS ? 'Убрать: гомункул исчезнет' : 'Убрать из вещи';
      top.append(useBtn(() => go(ctx, out, { t: 'act.end', id: aid }, { why: 'место освободили под другое вливание', stay: () => infuseSheet(ctx) }), { label: gone }), foot('Место освободится сразу.'));
      return;
    }
    const on = deed.eff.on, all = on ? seats(ctx.hero, ctx.rules, ctx.sheet, on) : [], solo = made(o), suitUid = wornArmor(ctx.hero)?.uid;
    const nOf = (/** @type {any} */ s) => (s.part ? /** @type {any} */ (ARMOR_PARTS)[s.part] : nameOf(ctx, s.it));
    /** @type {string | undefined} '' — копия сама по себе */
    let pick = part && all.some((s) => s.part === part && !s.by) ? all.find((s) => s.part === part)?.key : solo ? '' : undefined;
    const f = foot('');
    const b = useBtn(() => {
      if (pick === undefined) { out.textContent = 'Сначала отметьте вещь.'; return; }
      go(ctx, out, { t: 'use', act: aid, ...(pick ? { opts: { uid: pick } } : {}) }, { why: 'вливают подряд, в несколько вещей', stay: () => infuseSheet(ctx), again: () => infuseOne(ctx, o, part) });
    });
    const word = () => {
      const s = all.find((x) => x.key === pick);
      relabel(b, pick === undefined ? 'Выберите вещь' : pick === '' ? (o.id === HOMUNCULUS ? 'Создать гомункула' : 'Создать вещь')
        : pick === 'other' ? 'Вложить в вещь друга' : `Вложить: ${low(s ? nOf(s) : on.loose)}`);
      const old = pick === undefined && list.length < max ? undefined : goesOut(ctx.hero, ctx.rules, ctx.sheet, aid, s?.part ? { uid: s.uid, part: s.part } : s ? { uid: s.uid } : undefined);
      f.textContent = old ? `Места для этой вещи заняты. Уйдёт самое старое: ${low(shortN(optOf(ctx, /** @type {any} */ (old).inf)))}.` : `Свободных мест: ${s?.part || !free ? max - list.length : free}. После долгого отдыха.`;
    };
    if (all.length || !solo) {
      box.append(head(solo ? 'Куда' : 'В какую вещь'), pickGrid([
        ...(solo ? [{ v: '', n: 'Отдельная вещь', s: 'в «Предметы»' }] : []),
        ...all.map((s) => ({ v: s.key, n: nOf(s), off: !!s.by, s: s.by ? `занято: ${low(shortN(optOf(ctx, ctx.rules.acts.get(s.by).owner.id)))}` : s.part ? 'мистический доспех' : s.it.eq || s.uid === suitUid ? 'на вас' : 'в сумке', say: s.part ? seatName(ctx.rules, s.it, s.part) : '' })),
        ...(on?.loose ? [{ v: 'mine', n: on.loose, s: 'на вас' }] : []),
        ...(solo ? [] : [{ v: 'other', n: 'Вещь друга', s: 'она у друга, ему и служит' }]),
      ], pick, (v) => { pick = v; word(); }, { cols: 2, label: 'Куда вложить' }));
    }
    top.append(b, f);
    word();
  });
}

/** Вливание на карточке самой вещи. @param {any} ctx @param {HTMLElement} box @param {any} it */
export function infuseOnItem(ctx, box, it) {
  const l = infusions(ctx.hero, ctx.rules, ctx.sheet).list.filter((/** @type {any} */ x) => x.opts.uid === it.uid || it.via === x.id);
  if (!l.length) return;
  box.append(head(l.length > 1 ? 'Вливания' : 'Вливание'), rows(l.map((/** @type {any} */ x) => {
    const o = optOf(ctx, x.inf);
    return row(shortN(o), x.opts.part ? low(/** @type {any} */ (ARMOR_PARTS)[x.opts.part]) : '', (optText(ctx, o.id).s || '') + idleWord(ctx, x), () => infuseOne(ctx, o), 'is-on');
  })));
}
