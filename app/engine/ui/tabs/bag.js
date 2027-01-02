// Карточка вещи и дела с вещами: находка, деньги, груз, наборы, компоненты. Сама вкладка «Предметы» — tabs/bag2.js.
// Нажатие на вещь сначала показывает, что это; число, «разобрать набор», «выбросить» — кнопками из шторки.
// Надеть и взять в руки — на вкладке «Экипировка» (tabs/gear.js).
// Вещи берутся из правил (rules/2014/items); своя вещь — по названию.

import { LEAVE } from '../leave.js';
import { resPipsEl, leftOf } from '../res.js';
import { scrollToBook } from '../book.js';
import { bookOnItem } from './spell-book.js';
import { DAMAGE, COINS, CONDITIONS } from '../../format/dict.js';
import { castOf } from '../../format/hero.js';
import { offered, onList } from '../../format/allow.js';
import { sellPrice, priceHint } from '../../core/things.js';
import { storeOnItem } from './store-item.js';
import { infuseOnItem } from './infuse.js';
import { coins, coinsFor, costWords, num, pounds, plural, roman, span, COIN_WORDS } from '../words.js';
import { itemName } from '../../core/item-name.js';
import { compSelf } from '../../core/comp.js';
import { el, btn, useBtn, say, sayMarked } from './parts.js';
import { stepBtn, softBtn, deedBtn, foldBtn, moreBtn } from '../kit.js';
import { holdToPin, goLabel, askNeed, noLine, concAsk, saveWords, actSheet, actRollWords, useHead, useOne, useOneDone, blowCmd, blowNext, blowSteps, masteryWord } from './fight.js';
import { loadOf } from '../../core/load.js';
import { coinBoard, minus } from '../coin-board.js';
import { tipRow } from '../tips.js';
import { itemWords } from '../texts.js';
import { actRef, descSheet } from '../desc.js';
import { tileOf, tileEl, wayTile } from '../tile.js';
import { markPlace, wholeWords } from '../place.js';

import { pickList, setPicked, tray, settle, chooseOne, doneBtn, pickActs } from '../picks.js';
import { actsOf } from '../drawer.js';
import { placesOf, placeSheet, placeOfWorn, gripOf, wornSay, battleList } from './gear.js';
import { chargeBlock, itemSpells, whenLine, daysBack } from './charges.js';
import { tryOn, tryLine } from '../tryon.js';
import { partHead } from '../heads.js';
import { findBox, stepRow, textField, textArea, stepLine } from '../fields.js';
import { keepDraft } from '../draft.js';
import { pickRow, rowList } from '../rows.js';
import { hideRow } from '../party-mates.js';
import { giveSheet, canGive } from '../hand-over.js';
import { itemKey } from '../../core/see.js';
import { shownBy } from '../../core/says.js';
import { modeSwitch } from '../modes.js';
import { sureAsk } from '../ask-box.js';
import { throwOrUse } from '../throw-card.js';
import { addFact, barLine, factBox } from '../nums.js';

/**
 * Полки (вариант А «Полки с фильтром», 2026-12-18): вещь лежит на полке своего вида, надетое — там же, с золотой точкой.
 * Когда вещей много, сверху вкладки полок с числом вещей и лупа: одним нажатием остаётся нужное.
 */
export const GROUPS = [
  { id: 'use', n: 'Расходное', c: 'Расходное' },
  { id: 'magic', n: 'Волшебное', c: 'Волшебное' },
  { id: 'arms', n: 'Оружие и доспехи', c: 'Оружие' },
  { id: 'treasure', n: 'Ценности и находки', c: 'Ценности' },
  { id: 'other', n: 'Прочее', c: 'Прочее' },
];

/** Где вещь на герое — словами. @type {Record<string,string>} */
export const SLOT_WORDS = {
  armor: 'надет', shield: 'в руке', main: 'в основной руке', off: 'во второй руке', both: 'в обеих руках',
  head: 'на голове', neck: 'на шее', cloak: 'на плечах', belt: 'на поясе', hands: 'на руках', feet: 'на ногах',
  ring1: 'на пальце', ring2: 'на пальце', worn: 'надето',
};

/** Свойства оружия словами. @type {Record<string,string>} */
export const PROPS = {
  ammunition: 'боеприпасы', finesse: 'фехтовальное', heavy: 'тяжёлое', light: 'лёгкое', loading: 'перезарядка',
  reach: 'досягаемость', special: 'особое', thrown: 'метательное', 'two-handed': 'двуручное', versatile: 'универсальное',
  firearm: 'огнестрельное', reload: 'боекомплект', burst: 'очередь',
};

/** Что значит свойство, коротко и точно (Книга игрока, «Оружие»). @type {Record<string,string>} */
export const PROP_TEXT = {
  ammunition: 'стреляет боеприпасами: на каждый выстрел уходит один; после боя половину выпущенных можно найти, потратив минуту',
  finesse: 'для атаки и урона можно взять Силу или Ловкость, что больше',
  heavy: 'существа Маленького размера атакуют им с помехой',
  light: 'годится для боя двумя оружиями',
  loading: 'за одно действие, бонусное действие или реакцию из него стреляют только один раз',
  reach: 'достаёт на 5 футов дальше обычного, и для атаки, и для провоцированных атак',
  special: 'есть своё правило, оно записано у оружия',
  thrown: 'можно метнуть и атаковать дальнобойно той же характеристикой, что и в ближнем бою',
  'two-handed': 'нужны обе руки',
  versatile: 'можно держать двумя руками, тогда урон больше',
  firearm: 'владеть им надо отдельно: ни простое, ни воинское оружие его не заменяет. Выпущенные пули не подобрать',
  reload: 'в магазине столько выстрелов, сколько зарядов у оружия; пустой перезаряжают действием или бонусным действием',
  burst: 'может вместо обычной атаки накрыть очередью куб 10 футов: 10 патронов, спасбросок Ловкости Сл 15 или обычный урон',
};

/** Слова свойства, которые зависят от правил стола: что говорит rules.play, то и пишем. @param {any} rules @param {string} p */
const propSay = (rules, p) => (p === 'heavy' && rules.play.heavy === 'score-13' ? 'если Сила (у дальнобойного Ловкость) меньше 13, атакуют им с помехой' : PROP_TEXT[p]);

/** Вид вещи словами. @type {Record<string,string>} */
export const CAT_WORDS = {
  weapon: 'оружие', armor: 'доспех', shield: 'щит', ammo: 'боеприпасы', gear: 'снаряжение', tool: 'инструмент',
  pack: 'набор снаряжения', focus: 'фокусировка', potion: 'зелье', scroll: 'свиток', ring: 'кольцо', wand: 'волшебная палочка',
  rod: 'жезл', staff: 'посох', wondrous: 'чудесный предмет', trinket: 'безделушка',
  gem: 'драгоценный камень', art: 'предмет искусства', trade: 'товар', mount: 'скакуны и повозки',
};

/** Редкость волшебной вещи словами. @type {Record<string,string>} */
export const RARITY_WORDS = {
  common: 'обычная', uncommon: 'необычная', rare: 'редкая', 'very-rare': 'очень редкая', legendary: 'легендарная',
  artifact: 'артефакт', varies: 'бывает разной', unknown: 'не указана в книге',
};

/** Медяки словами: «7 золотых 5 серебряных». @param {number} cp */
export function cpWords(cp) {
  const gp = Math.floor(cp / 100), sp = Math.floor((cp % 100) / 10), c = cp % 10;
  return [gp ? coins(gp, 'gp') : '', sp ? coins(sp, 'sp') : '', c ? coins(c, 'cp') : ''].filter(Boolean).join(' ') || 'ничего';
}

/** Фокусировки: что заменяют. @type {Record<string,string>} */
export const FOCUS_WORDS = {
  arcane: 'Магическая фокусировка: чародей, колдун и волшебник держат её вместо материальных компонентов без цены.',
  druid: 'Фокусировка друидов: друид и следопыт держат её вместо материальных компонентов без цены.',
  holy: 'Священный символ: жрец и паладин держат его в руке или носят на виду вместо материальных компонентов без цены.',
  pouch: 'Мешочек с компонентами: в нём есть всё для заклинаний, кроме компонентов с ценой. Заменяет материальные компоненты без цены.',
};

/**
 * Мягкие переносы в длинных словах для узкой плитки: «Арба-летные», а не «Арбалетны е». Перенос — только по слогу
 * (гласная, согласная, гласная), не ближе трёх букв к краю; дефис виден, лишь когда слово правда не влезло.
 * @param {string} text
 */
export function softBreaks(text) {
  const V = /[аеёиоуыэюяaeiou]/i;
  return text.replace(/[А-Яа-яЁё]{9,}/g, (w) => {
    let out = '';
    for (let i = 0; i < w.length; i++) {
      if (i >= 3 && w.length - i >= 3 && V.test(w[i - 1]) && !V.test(w[i]) && V.test(w[i + 1]) && !/[ьъй]/i.test(w[i])) out += '\u00AD';
      out += w[i];
    }
    return out;
  });
}


/**
 * Закрепить/открепить вещь удержанием (Алексей 2026-12-19): удержание строки сумки или плитки «Под рукой»
 * переключает prefs.pins, короткое нажатие открывает шторку как раньше. Отклик: значок булавки на строке и плитка
 * наверху, на вещи один раз светлое кольцо; лимит полон — записка «что сделать» со кнопкой «Открыть «Под рукой»».
 * @param {HTMLElement} b @param {any} ctx @param {string} uid
 * @param {() => void} draw перерисовать лист: вещь сама переезжает на новое место
 */
export function holdPinItem(b, ctx, uid, draw) {
  let held = false;
  b.addEventListener('pointerdown', () => { held = false; });
  b.addEventListener('click', (e) => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  holdToPin(b, () => {
    held = true;
    const on = (ctx.hero.prefs?.pins || []).some((/** @type {any} */ p) => p.k === 'item' && p.id === uid);
    const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
    if (r.no) {
      ctx.drawer.show({
        title: 'Под рукой полно', sub: 'нельзя закрепить ещё',
        body: (/** @type {HTMLElement} */ box) => {
          say(box, r.no.n);
          const go = deedBtn('Открепить другую вещь', () => handSheet(ctx));
          box.append(go);
        },
      });
      return;
    }
    draw();
  });
}

/** Шторка «Под рукой»: вещи сумки кнопками по полкам; нажатие закрепляет, повторное убирает. */
export function handSheet(ctx) {
  ctx.drawer.show({
    title: 'Под рукой', stay: 'вещи закрепляют подряд',
    sub: `закреплено ${(ctx.hero.prefs?.pins || []).length} из 6`,
    body: (/** @type {HTMLElement} */ box) => {
      /** @type {Array<{k: string, id: string}>} */
      const pins = ctx.hero.prefs?.pins || [];
      say(box, 'Нажмите на вещь, и она встанет на первую полку «Предметов». Закрепить можно до шести. Нажмите ещё раз, чтобы убрать.');
      const out = el('p', 'ft-note');
      /** @type {any[]} */
      const items = [...(ctx.hero.bag?.items || [])].sort((a, b) => COLLATOR.compare(rowName(ctx, a), rowName(ctx, b)));
      const picks = items.map((it) => {
        const on = pins.some((p) => p.k === 'item' && p.id === it.uid);
        const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
          const r = ctx.play({ t: 'pin', k: 'item', id: it.uid, on: !on });
          if (r.no) { out.textContent = r.no.n; out.scrollIntoView({ block: 'nearest' }); return; }
          ctx.redraw();
          handSheet(ctx);
        }, { cls: 'bg-hand-r' });
        t.dataset.uid = it.uid;
        setPicked(t, on);
        return { el: t, n: rowName(ctx, it), g: on ? 'top' : shelfOf(ctx, it) };
      });
      box.append(pickList('bag.hand', picks, { findCls: 'gr-find', groups: [{ key: 'top', title: 'Закреплены' }, ...GROUPS.map((g) => ({ key: g.id, title: g.n }))] }));
      box.append(out);
      actsOf(box).append(doneBtn(ctx));
    },
  });
}

// ——— вещи: запись правил, вес, группа ———

/** @param {any} ctx @param {any} it */
export const recOf = (ctx, it) => (it.id !== undefined ? ctx.rules.items.get(it.id) : undefined);

/** Название вещи. @param {any} ctx @param {any} it */
export const nameOf = (ctx, it) => itemName(ctx.rules, it);

/** Вес одной записи правил (у набора — по вещам внутри), в фунтах. @param {any} ctx @param {any} rec */
function recWeight(ctx, rec) {
  if (!rec) return 0;
  if (rec.cat === 'pack') {
    return (rec.contains || []).reduce((s, /** @type {any} */ x) => s + (ctx.rules.items.get(x.id)?.lb ?? 0) * (x.n ?? 1), 0);
  }
  return rec.lb ?? 0;
}

/** Вес вещи в сумке: пачка (стрелы по 20) делится на штуки. @param {any} ctx @param {any} it */
function weightOf(ctx, it) {
  const rec = recOf(ctx, it);
  if (!rec) return 0;
  return (recWeight(ctx, rec) / (rec.qty ?? 1)) * (it.n ?? 1);
}

/** Сколько всего несёт герой, в фунтах: ядро (core/load.js) — вещи, монеты, волшебные вместилища не тянут. @param {any} ctx */
export function carried(ctx) {
  return loadOf(ctx.hero, ctx.rules).lb;
}

/** На какой полке вещь. Не изученная находка — в «Ценностях и находках»: что это, пока неизвестно. @param {any} ctx @param {any} it */
export function shelfOf(ctx, it) {
  if (it.hid) return 'treasure';
  const rec = recOf(ctx, it);
  const cat = rec?.cat;
  if (cat === 'potion' || cat === 'scroll' || cat === 'ammo') return 'use';
  if (cat === 'weapon' || cat === 'armor' || cat === 'shield') return 'arms';
  if (['ring', 'wand', 'rod', 'staff', 'wondrous'].includes(cat)) return 'magic';
  if (['gem', 'art', 'trade', 'trinket'].includes(cat)) return 'treasure';
  // фляга алхимического огня, яд, противоядие: тратится при использовании
  if ((rec?.acts || []).some((/** @type {any} */ a) => (a.pay || []).some((/** @type {any} */ p) => p.item))) return 'use';
  return 'other';
}

// ——— деньги ———

/** Деньги в медных. @param {Record<string, number>} money */
export const inCopper = (money) => Object.entries(money || {}).reduce((s, [k, v]) => s + v * (/** @type {any} */ (COINS)[k] || 0), 0);

/** Шторка денег: пять монет, у каждой «−» и «+» по одной и по десять; сумма в золоте. */
export function moneySheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'Деньги',
    sub: `всего на ${num(inCopper(ctx.hero.bag?.money) / 100)} в золоте`,
    body: (box) => {
      /** Лист сразу после обмена: сейчас другой — с тех пор было что-то ещё, и «отменить» вернуло бы не обмен. @type {any} */
      let made = null;
      box.append(coinBoard({
        money: () => ctx.hero.bag?.money || {},
        hint: '«+» и «−» записывают найденное и потраченное. Пятьдесят любых монет весят фунт, это входит в груз.',
        steps: (k) => [-10, -1, 1, 10].map((d) => stepBtn(d, () => {
          const r = ctx.play({ t: 'money.add', [k]: Math.max(d, -(ctx.hero.bag?.money?.[k] || 0)) || d });
          if (r.no) return;
          ctx.redraw();
          show();
        }, { num: true, off: d < 0 && !ctx.hero.bag?.money?.[k] })),
        // обмен поправили ползунком: прежний отменяем и делаем новый, чтобы «↶» вернула всё одним шагом
        swap: (now, was) => ctx.stay('обмены делают подряд', () => {
          const back = !!was && made === ctx.hero;
          if (back) ctx.play({ t: 'undo', here: true });
          const d = back ? now : minus(now, was), r = d ? ctx.play({ t: 'money.add', ...d }) : {};
          made = ctx.hero;
          ctx.redraw();
          return r.no ? 'Не получилось обменять, монеты на месте.' : undefined;
        }),
      }).el);
    },
  });
  show();
}

/**
 * Как заплатить: сначала мелкими монетами, что поместится, потом размен одной монеты покрупнее; сдача медью, серебром, золотом.
 * @param {Record<string, number>} money @param {number} cost в медных
 * @returns {Record<string, number> | null} изменение монет или null, если не хватает
 */
export function payPlan(money, cost) {
  if (inCopper(money) < cost) return null;
  /** @type {Record<string, number>} */
  const d = {};
  const left = (/** @type {string} */ k) => (money[k] || 0) + (d[k] || 0);
  const V = /** @type {Record<string, number>} */ (COINS);
  let need = cost;
  for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) {
    const use = Math.min(left(k), Math.floor(need / V[k]));
    if (use) { d[k] = (d[k] || 0) - use; need -= use * V[k]; }
  }
  if (need > 0) {
    const k = ['cp', 'sp', 'ep', 'gp', 'pp'].find((c) => left(c) > 0 && V[c] >= need);
    if (!k) return null;
    d[k] = (d[k] || 0) - 1;
    let change = V[k] - need;
    for (const c of ['gp', 'sp', 'cp']) {
      const n = Math.floor(change / V[c]);
      if (n) { d[c] = (d[c] || 0) + n; change -= n * V[c]; }
    }
  }
  for (const k of Object.keys(d)) if (!d[k]) delete d[k];
  return d;
}

/** Цена записи правил в медных ('5 gp' → 500). @param {string} cost */
function costCopper(cost) {
  const m = /^([\d.]+) (cp|sp|ep|gp|pp)$/.exec(String(cost || ''));
  return m ? Math.round(Number(m[1]) * /** @type {any} */ (COINS)[m[2]]) : 0;
}

// ——— груз ———

/** Окно «Груз»: сколько можно нести и что считается в вес. @param {any} ctx */
export function loadSheet(ctx) {
  const have = carried(ctx);
  const max = ctx.sheet.carry;
  ctx.drawer.show({
    title: 'Груз', sub: `${pounds(have)} из ${pounds(max)}`,
    body: (/** @type {HTMLElement} */ box) => {
      box.append(barLine(max ? have / max : 0, 'is-top'));
      const why = [...new Set(ctx.sheet.changes.get('carry.mul').map((/** @type {any} */ e) => e.src?.n).filter(Boolean))];
      say(box, `Нести можно до ${pounds(max)}: это Сила × ${num(ctx.sheet.scores.str ? Math.round((max / ctx.sheet.scores.str) * 10) / 10 : 15)}${why.length ? ` (обычно × 15, меняет: ${why.join(', ')})` : ''}. Больше нести нельзя.`);
      say(box, `Толкать или тащить волоком можно вдвое больше, ${pounds(max * 2)}, но скорость падает до 5 футов.`);
      const more = moreBtn(() => {
        more.remove();
        say(whole, 'Считается вес всех вещей в списке, и надетых тоже, и монет: пятьдесят штук весят фунт. Свои вещи веса не имеют: если вещь тяжёлая, скажите мастеру.');
        say(whole, 'Что лежит в сумке хранения или другом волшебном вместилище, веса не прибавляет: такое вместилище весит всегда одинаково.');
      });
      const whole = el('div', '');
      box.append(whole, more);
      tipRow(ctx, box, ['carry', 'box']);
    },
  });
}

// ——— компоненты заклинаний (правило мастера: компонент с ценой — вещь в сумке) ———

/** Заклинания героя с компонентом дороже 1 золотой: что нужно и есть ли в сумке. @param {any} ctx */
export function compNeeds(ctx) {
  /** @type {Map<string, any>} */
  const seen = new Map();
  for (const sp of ctx.sheet.spells || []) {
    const rec = ctx.rules.spells.get(sp.id);
    // меньше золотой — это не компонент, а оружие для удара (Громовой клинок, Клинок зелёного пламени)
    if (!rec?.mat?.gp || rec.mat.gp < 1 || seen.has(rec.id)) continue;
    const items = ctx.hero.bag?.items || [], uid = compSelf(rec, items, ctx.rules);
    const have = uid && items.find((/** @type {any} */ x) => x.uid === uid);
    seen.set(rec.id, { rec, have });
  }
  return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}

/** Что за компонент словами: «алмаз не дешевле 50 золотых». @param {any} rec */
export function compWords(rec) {
  return `${rec.mat.what ? rec.mat.what[0].toUpperCase() + rec.mat.what.slice(1) : 'Компонент'} не дешевле ${coins(rec.mat.gp, 'gp')}`;
}

/** Положить компонент в сумку: вещь сама помнит, для какого она заклинания. @param {any} ctx @param {any} rec */
export function putComp(ctx, rec) {
  const w = rec.mat.what;
  return !ctx.play({ t: 'item.add', name: w ? w[0].toUpperCase() + w.slice(1) : `Компонент для «${rec.n}»`, comp: rec.id }).no;
}

/** Какими монетами заплатить за компонент; нет — денег не хватает. @param {any} ctx @param {any} rec */
export const compPlan = (ctx, rec) => payPlan(ctx.hero.bag?.money || {}, rec.mat.gp * 100);

/** Купить компонент: золото списано, вещь в сумке. @param {any} ctx @param {any} rec */
export function buyComp(ctx, rec) {
  const plan = compPlan(ctx, rec);
  return !!plan && !ctx.play({ t: 'money.add', ...plan }).no && putComp(ctx, rec);
}

/** Окно компонентов: по строке на заклинание — что нужно и есть ли в сумке. Нет — нажатие спрашивает, купить или уже есть. */
export function compSheet(ctx) {
  const show = () => ctx.drawer.show({
    title: 'Компоненты заклинаний',
    body: (box) => {
      say(box, 'Компонент с ценой должен лежать в сумке. Золото за каждое наложение не списывается; вещь пропадает, только если заклинание её расходует.');
      box.append(rowList(compNeeds(ctx).map(({ rec, have }) => {
        const row = pickRow(rec.n, compWords(rec), () => (have ? descSheet(ctx, 'spell:' + rec.id) : missSheet(ctx, rec, show)),
          { go: true, side: have ? ((have.n ?? 1) > 1 ? `в сумке: ${have.n}` : 'в сумке') : 'нет' });
        row.dataset.spell = rec.id;
        row.classList.toggle('is-have', !!have);
        return row;
      })));
    },
  });
  show();
}

/** Компонента нет: те же слова, что в вопросе при накладывании (asks.js), дело одно. @param {any} ctx @param {any} rec @param {() => void} done */
function missSheet(ctx, rec, done) {
  ctx.drawer.push({
    title: rec.n, sub: compWords(rec), stay: { 'item.add': 'компоненты собирают подряд, по списку' },
    body: (/** @type {HTMLElement} */ box) => {
      const plan = compPlan(ctx, rec);
      say(box, rec.mat.eat ? 'Заклинание его расходует: после наложения нужен новый.' : 'Заклинание его не тратит: он остаётся у вас.');
      if (!plan) say(box, 'Чтобы купить, денег не хватает. Если компонент уже есть, положите его в сумку.');
      const ok = (/** @type {boolean} */ yes) => { if (yes) { ctx.redraw(); done(); } };
      const buy = softBtn(`Купить за ${coinsFor(coins(rec.mat.gp, 'gp'))}`, () => ok(buyComp(ctx, rec)));
      buy.disabled = !plan;
      box.append(moreBtn(() => descSheet(ctx, 'spell:' + rec.id), { away: true }), deedBtn('Уже есть, положить в сумку', () => ok(putComp(ctx, rec))), buy);
    },
  });
}

// ——— список ———

/** Подходит ли вещь под поиск: по названию, подписи и английскому имени. @param {any} ctx @param {any} it @param {string} q */
export function matches(ctx, it, q) {
  const rec = recOf(ctx, it);
  const hay = normFind([rowName(ctx, it), tagOf(ctx, it, rec), it.hid ? '' : rec?.en || ''].join(' '));
  return normFind(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

/** Название в списке: у свитка сразу его заклинание («Свиток: Огненный шар»), круг — подписью. @param {any} ctx @param {any} it */
export function rowName(ctx, it) {
  const rec = recOf(ctx, it);
  if (!it.hid && rec?.cat === 'scroll' && it.sp !== undefined) {
    const sp = ctx.rules.spells.get(it.sp);
    if (sp) return `Свиток: ${sp.n}`;
  }
  return nameOf(ctx, it);
}

/** Какой общий значок у вещи. @param {any} it @param {any} rec */
export function iconOf(it, rec) {
  if (it.hid) return 'chest';
  if (!rec) return 'pack';
  if (rec.weapon && rec.cat !== 'staff') return rec.weapon.range && rec.weapon.range !== 'melee' ? 'bow' : 'sword';
  if (/clothes/.test(rec.id)) return 'clothes';
  const k = { weapon: 'sword', armor: 'armor', shield: 'shield', ammo: 'ammo', potion: 'potion', focus: 'focus', tool: 'tool', pack: 'pack', trade: 'chest', gem: 'gem', art: 'art', trinket: 'trinket', wondrous: 'wondrous', rod: 'rod', wand: 'wand', ring: 'ring', staff: 'staff', scroll: 'scroll', gear: 'gear' };
  return /** @type {Record<string,string>} */ (k)[rec.cat] || 'pack';
}

/** Короткая подпись под названием. @param {any} ctx @param {any} it @param {any} rec */
function tagOf(ctx, it, rec) {
  if (it.hid) return it.mg === true ? 'волшебная, не изучено' : it.mg === false ? 'не волшебная, не изучено' : 'не изучено';
  if (it.eq !== undefined) return [SLOT_WORDS[it.eq] || 'надето', it.att ? 'настроено' : ''].filter(Boolean).join(' · ');
  if (it.att) return 'настроено';
  if (it.comp !== undefined) return `для «${ctx.rules.spells.get(it.comp)?.n ?? it.comp}»`;
  if (rec?.box) {
    const b = loadOf(ctx.hero, ctx.rules).boxes[it.uid];
    if (b && (b.n || b.lb)) return b.capN !== undefined ? `внутри ${num(b.n)} из ${num(b.capN)}` : b.cap !== undefined ? `внутри ${pounds(b.lb)} из ${pounds(b.cap)}` : `внутри ${num(b.n)} ${plural(b.n, 'вещь', 'вещи', 'вещей')}`;
    return rec.cat === 'mount' ? 'везёт поклажу' : 'вместилище: можно класть вещи';
  }
  if (it.in !== undefined) {
    const box = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === it.in);
    if (box) return `в «${nameOf(ctx, box)}»`;
  }
  if (rec?.cat === 'scroll' && it.sp !== undefined) return /\(([^)]+)\)/.exec(rec.n)?.[1] || 'свиток заклинания';
  const heal = (rec?.acts || []).find((/** @type {any} */ a) => a.heal && (a.pay || []).some((/** @type {any} */ p) => p.item))?.heal;
  if (heal) return `лечит ${dice(heal)} хитов`;
  if (rec?.cat === 'pack') return `${rec.contains.length} ${plural(rec.contains.length, 'вещь', 'вещи', 'вещей')} внутри: нажмите, чтобы разобрать`;
  if (rec?.weapon) return `${dice(rec.weapon.d)} ${(DAMAGE[rec.weapon.t] || '').toLowerCase()}`;
  if (rec?.armor && rec.cat === 'armor') return `Класс Доспеха ${rec.armor.ac}${rec.armor.dex === true ? ' + Ловкость' : rec.armor.dex ? ' + Ловкость, не больше 2' : ''}`;
  if (rec?.cat === 'shield') return 'Класс Доспеха +2';
  if (rec?.cat === 'focus') return 'вместо компонентов без цены';
  return '';
}

/** «1d6» → «1к6». @param {string} d */
export const dice = (d) => String(d).replace(/d/g, 'к');

/** Что случилось при использовании расходника, на один показ шторки после перерисовки. @type {{uid: string, name: string, text: string}|null} */
let USED = null;

/**
 * Что вышло от расходника, словами: лечение, временные хиты, снятые состояния, сколько продлится, свиток.
 * @param {any} ctx @param {any} a действие вещи из листа @param {any} r ответ ядра @param {any} [cmd] команда: себе или другому
 */
function usedWords(ctx, a, r, cmd = {}) {
  const log = (/** @type {string} */ id) => (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === id);
  const rolls = (r.out?.use?.rolls || []).map(log).filter(Boolean);
  const raw = ctx.rules.acts.get(a.id)?.a || a;
  /** @type {string[]} */
  const bits = [];
  const sc = r.out?.scroll;
  if (sc) {
    const sp = ctx.rules.spells.get(sc.spell);
    if (sc.did === 'failed') bits.push(`Проверка не удалась: Сл ${sc.dc}. Заклинание «${sp?.n ?? sc.spell}» исчезло со свитка, свиток сгорел.`);
    else bits.push(`Заклинание «${sp?.n ?? sc.spell}» наложено со свитка${r.out?.cast?.dc ? `, Сл ${r.out.cast.dc}` : ''}. Свиток рассыпался в пыль.`);
    if (sc.did === 'cast' && sc.roll) bits.push('Заклинание выше ваших ячеек: проверка удалась.');
  }
  const heal = rolls.find((/** @type {any} */ x) => x.kind === 'heal');
  const other = cmd.opts?.self === false;
  if (heal && other) bits.push(`Другому: ${heal.total} ${plural(heal.total, 'хит', 'хита', 'хитов')}, назовите мастеру.`);
  else if (heal) bits.push(`Вы восстановили ${heal.total} ${plural(heal.total, 'хит', 'хита', 'хитов')}. Хитов теперь ${r.hero?.state?.hp?.cur ?? ctx.hero.state.hp.cur}.`);
  const thp = rolls.find((/** @type {any} */ x) => x.kind === 'thp');
  if (thp) bits.push(other ? `Другому: ${thp.total} ${plural(thp.total, 'временный хит', 'временных хита', 'временных хитов')}, назовите мастеру.` : `Временных хитов: ${thp.total}.`);
  const atk = r.out?.attack;
  const dmg = rolls.filter((/** @type {any} */ x) => x.kind === 'dmg');
  // несколько атак или бросок по таблице — словами, как в описании умения
  if (r.out?.attacks?.length > 1 || ctx.rules.acts?.get?.(r.out?.use?.act)?.a?.table) bits.push(actRollWords(ctx, r).trim());
  else {
    if (atk) bits.push(`Бросок атаки: ${atk.total}.`);
    if (dmg.length) bits.push(`Урон: ${dmg.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.total, 0)}.`);
  }
  if (a.save) bits.push(saveWords(ctx, a, r));
  if (r.out?.cured?.length) bits.push(`Снято: ${r.out.cured.map((/** @type {string} */ id) => CONDITIONS[id] || id).join(', ')}.`);
  if (r.out?.durRoll) bits.push(`Длится ${r.out.durRoll.total} ${{ h: plural(r.out.durRoll.total, 'час', 'часа', 'часов'), min: plural(r.out.durRoll.total, 'минуту', 'минуты', 'минут'), d: plural(r.out.durRoll.total, 'день', 'дня', 'дней') }[/** @type {'h'} */ (r.out.durRoll.unit)] || r.out.durRoll.unit}.`);
  else if (raw.eff?.dur && raw.eff.dur !== 'disp') bits.push(`Действует: ${span(raw.eff.dur)}.`);
  if (raw.note && !sc) bits.push(raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
  return bits.join(' ') || 'Готово.';
}

/**
 * Расходник: кнопка «Выпить», «Прочесть», «Бросить»… Штука уходит из сумки, эффект ложится на героя сам (ядро: use).
 * На свитке заклинания сначала выбирают, какое заклинание на нём записано.
 * @param {any} ctx @param {HTMLElement} box @param {any} it @param {any} rec @param {() => void} show @param {HTMLElement} out
 * @param {boolean} [shown] свойства вещи с кнопками уже стоят выше (chargePart): здесь только строка про «Бой»
 */
function useBlock(ctx, box, it, rec, show, out, shown = false) {
  const all = (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.item === it.uid && !a.spell);
  // свойства «по событию» (удар посохом с зарядом, реакция кольца) экран «Бой» предложит сам, когда событие случится
  // (падение, убитый враг, чужой бросок экрану не видны: у таких свойств обычная кнопка, ОЩ-126)
  const by = (/** @type {string} */ who) => all.filter((/** @type {any} */ a) => shownBy(ctx.rules.acts.get(a.id)?.a || a) === who);
  const acts = by('');
  for (const [who, where] of [['fight', 'экран «Бой»'], ['rest', 'окно «Отдых»']]) {
    const names = [...new Set(by(who).map((/** @type {any} */ a) => (ctx.rules.acts.get(a.id)?.a || a).n.replace(/: \d.*$/, '')))];
    if (names.length) say(box, `${names.map((n) => `«${n}»`).join(', ')}: ${where} предложит ${names.length > 1 ? 'их' : 'это'} сам${who === 'rest' ? 'о' : ''}, когда придёт время${who === 'rest' ? '' : ' (после попадания или в ответ на событие)'}.`);
  }
  if (!acts.length || shown) return;
  const wrap = el('div', 'bg-own bg-use');
  // кнопки использования — сверху под названием (полоса действий шторки); пояснения остаются в тексте
  const top = actsOf(box);
  for (const a of acts) {
    const raw = ctx.rules.acts.get(a.id)?.a || a;
    if (raw.when) wrap.append(el('p', 'drawer-text', whenLine(raw)));
    if (raw.scroll !== undefined && !it.sp) {
      scrollPicker(ctx, wrap, it, raw, show, out);
      continue;
    }
    if (raw.scroll !== undefined && it.sp) {
      const sp = ctx.rules.spells.get(it.sp);
      say(wrap, `На свитке записано: «${sp?.n ?? it.sp}». Читать можно, если заклинание есть в списке вашего класса.`);
    } else if (raw.note) say(wrap, raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
    const sv = saveWords(ctx, a);
    if (sv) wrap.append(el('p', 'drawer-foot act-save', sv));
    const left = a.res !== undefined ? ctx.sheet.res?.[a.res] : null;
    const use = () => {
      // проверка героя или атаки за цену вещи — в шторке умения, там кнопки бросков
      if (raw.check || raw.grant) { actSheet(ctx, a); return; }
      let swapOk = false; // смену концентрации уже подтвердили — второй раз не спрашивать
      /** @param {any} cmd */
      const send = (cmd) => {
        if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; send(cmd); })) return;
        // бросок вещи (зелье, масло, метательное) идёт в окне применения, итог словами встаёт там же;
        // «Отменить всё» — шторка вещи рисуется заново
        const name = rec?.n ?? it.name ?? 'Вещь';
        const flow = useOne(ctx, top, {
          name, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a) || ''), steps: blowSteps(ctx, a, cmd),
          undone: show,
        });
        const blow = /** @type {any} */ ({ end: (/** @type {any} */ r1) => useOneDone(flow, usedWords(ctx, a, r1, cmd)) });
        /** итог встал в окне применения; бросок атаки сперва спросит «попал или мимо» @param {any} r1 */
        const shown = (r1) => blowNext(ctx, flow, a, r1, blow) || useOneDone(flow, usedWords(ctx, a, r1, cmd));
        // в окне к броску что-то применили (преимущество словом мастера) или отменили его
        const r = ctx.play(blowCmd(ctx, a, cmd), (/** @type {any} */ r2) => {
          if (r2.cancelled) { ctx.drawer.hide(); ctx.redraw(); return; }
          if (r2.out?.use || blow.ids) shown(r2);
          ctx.redraw();
        });
        if (r.no) {
          useOneDone(flow);
          if (r.no.need) { askNeed(ctx, out, r.no, cmd, send); return; }
          noLine(ctx, out, r.no, show);
          return;
        }
        if (shown(r)) { ctx.redraw(); return; }
        USED = { uid: it.uid, name, text: usedWords(ctx, a, r, cmd) };
        ctx.redraw();
        show();
      };
      send({ t: 'use', act: a.id });
    };
    const mark = () => (left ? resPipsEl(a.res, left) : null);
    const o = { label: goLabel(ctx, a, raw), spent: !!left && !left.left, say: left ? `${a.n || 'применений'}: ${leftOf(left.left, left.max)}` : undefined };
    const go = acts.length > 1 || raw.check || raw.grant ? [useBtn(use, { ...o, mark: mark() })] : throwOrUse(ctx, () => blowCmd(ctx, a, { t: 'use', act: a.id }), use, { ...o, mark });
    go[go.length - 1].dataset.act = a.id;
    // что делает кнопка — словами над ней (у вещи может быть несколько свойств), сама кнопка всегда одна и та же
    if (a.n && acts.length > 1) top.append(el('p', 'drawer-foot bg-use-n', a.n));
    top.append(...go);
    const due = daysBack(ctx, a, show);
    if (due) top.append(due);
  }
  if (wrap.childNodes.length) box.append(wrap);
}

/**
 * Свиток без записи: какое заклинание на нём. Список — заклинания круга свитка из списков классов героя;
 * поиск по названию; выбранное записывается на свиток (item.write).
 * @param {any} ctx @param {HTMLElement} wrap @param {any} it @param {any} raw @param {() => void} show @param {HTMLElement} out
 */
function scrollPicker(ctx, wrap, it, raw, show, out) {
  const lvl = raw.scroll;
  wrap.append(el('span', 'tk-field-n', lvl ? `Какое заклинание ${roman(lvl)} круга записано на свитке?` : 'Какой заговор записан на свитке?'));
  say(wrap, 'Это решает мастер или находка. Читать свиток можно, только если заклинание есть в списке вашего класса.');
  const lists = (ctx.sheet.spellcasting || []).map((/** @type {any} */ x) => [castOf(ctx.rules, x.cls, ctx.sheet.subs?.[x.cls])?.list, x.adds]).filter((/** @type {any[]} */ x) => x[0]);
  const mine = /** @type {any[]} */ (offered(ctx.rules.spells)).filter((s) => s.lvl === lvl && lists.some((/** @type {any[]} */ [l, adds]) => onList(ctx.hero, s, l, adds))).sort((a, b) => a.n.localeCompare(b.n, 'ru'));
  if (!mine.length) { wrap.append(el('p', 'drawer-text', 'В списках ваших классов заклинаний этого круга нет: этот свиток вам не прочесть.')); return; }
  const acts = pickActs();
  const mark = chooseOne(acts, {
    wait: 'Выберите заклинание', word: (/** @type {any} */ s) => ['Записать на свиток', s.n],
    run: (s) => {
      const r = ctx.play({ t: 'item.write', uid: it.uid, spell: s.id });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      show();
    },
  });
  wrap.append(pickList('bag.scroll', mine.map((s) => {
    const t = tileEl(tileOf(ctx, { kind: 'book', rec: s }), () => mark(t, s), { cls: 'bg-pick-r', lit: true });
    t.dataset.id = s.id;
    return { el: t, n: s.n };
  }), { find: 'Название заклинания', findCls: 'bg-find', none: 'Такого заклинания в ваших списках нет.' }), acts);
}

/** Чем снимают проклятие: команда item.uncurse {how}. */
const UNCURSE = [['spell', 'Снято «Снятием проклятия»'], ['wish', 'Снято «Исполнением желаний»'], ['dm', 'Мастер сказал: снято']];
/** Что проклятие запрещает, словами. @type {Record<string, string>} */
const LOCK_WORDS = { attune: 'снять настройку', wear: 'снять вещь с себя', part: 'выбросить, продать или отдать вещь' };

/**
 * Проклятие вещи (И9). Пока не сработало — ни слова о нём (тайна мастера): только тихая кнопка «Мастер говорит: вещь проклята»
 * у любой волшебной вещи. Сработало — что делает, что запрещает и чем снимается.
 * @param {any} ctx @param {HTMLElement} box @param {any} it @param {any} rec @param {() => void} show @param {HTMLElement} out
 */
function curseBlock(ctx, box, it, rec, show, out) {
  if (!rec?.magic) return;
  /** @param {any} cmd */
  const send = (cmd) => {
    const r = ctx.play(cmd);
    if (r.no) { noLine(ctx, out, r.no, show); return; }
    ctx.redraw(); show();
  };
  if (!it.cu) {
    box.append(pickRow('Мастер говорит: вещь проклята', '', () => send({ t: 'item.curse', uid: it.uid }), { cls: 'bg-curse-tell' }));
    return;
  }
  const cu = rec.curse && rec.curse !== true ? rec.curse : {};
  const wrap = el('div', 'bg-own bg-curse');
  wrap.append(el('b', 'bg-curse-h', 'Проклятие'));
  // своё описание проклятия (поле c текста вещи) есть только у проклятых вещей и видно лишь после срабатывания
  const own = itemWords(rec)?.c;
  if (own) sayItem(wrap, own);
  else say(wrap, cu.note ? cu.note[0].toUpperCase() + cu.note.slice(1) + '.' : 'Что делает проклятие, скажет мастер.');
  const lock = (cu.lock || []).map((/** @type {string} */ k) => LOCK_WORDS[k]).filter(Boolean);
  if (lock.length) say(wrap, `Пока проклятие не снято, нельзя ${lock.join(', ')}.`);
  const end = cu.end ?? 'spell';
  for (const [how, word] of UNCURSE) {
    if (end === 'wish' && how === 'spell') continue;
    if (end === 'dm' && how !== 'dm') continue;
    const b = softBtn(word, () => send({ t: 'item.uncurse', uid: it.uid, how }));
    wrap.append(b);
  }
  box.append(wrap);
}

/** Какие тексты вещей уже развёрнуты «Читать целиком» (id вещи): после перерисовки шторки остаются развёрнутыми. */
const OPEN_TEXT = new Set();
/** Текст длиннее этого прячется за «Читать целиком», чтобы кнопки вещи не уезжали далеко вниз. */
export const TEXT_ROOM = 420;

/** Абзацы своего текста вещи: строка «ТАБЛИЦА …» становится заголовком таблицы, остальное с разметкой важного. @param {HTMLElement} box @param {string} text */
function sayItem(box, text) {
  for (const line of text.split('\n')) {
    if (line.startsWith('ТАБЛИЦА ')) box.append(el('p', 'drawer-text bg-text-tab', line.slice(8)));
    else sayMarked(box, line);
  }
}

/**
 * Что вещь делает, своим текстом (И5, texts/ru/items/): коротко или целиком; длинный — коротко и «Читать целиком».
 * Не изученная находка текста не показывает: что это, пока неизвестно. Своя вещь без записи в правилах — без текста.
 * Если текста нет, остаётся старая заметка из правил.
 * @param {HTMLElement} box @param {any} it вещь из сумки (или заготовка из поиска) @param {any} rec её запись в правилах
 * @param {string[]} [mean] что значат дальность и свойства оружия (meanOf): всегда под «Читать целиком»
 */
export function textBlock(box, it, rec, mean = []) {
  if (!rec || it?.hid) return;
  const t = itemWords(rec);
  const wrap = el('div', 'bg-text');
  wrap.dataset.text = rec.id;
  const full = t ? t.f || t.s : rec.note ? rec.note[0].toUpperCase() + rec.note.slice(1) + '.' : '';
  if (!full && !mean.length) return;
  /** @param {string} text */
  const whole = (text) => { sayItem(wrap, text); for (const m of mean) sayMarked(wrap, m); };
  const long = !!t && full.length > TEXT_ROOM;
  if (!full || OPEN_TEXT.has(rec.id) || (!long && !mean.length)) whole(full);
  else {
    sayItem(wrap, long ? /** @type {any} */ (t).s : full);
    wrap.append(moreBtn(() => {
      OPEN_TEXT.add(rec.id);
      wrap.replaceChildren();
      whole(full);
    }, { cls: 'bg-text-more' }));
  }
  box.append(wrap);
}

/**
 * Что значат дальность и свойства оружия: в плашках только числа и слова, объяснение под «Читать целиком».
 * Оружие своё или то, на основе которого сделана волшебная вещь.
 * @param {any} ctx @param {any} it @param {any} rec @returns {string[]}
 */
function meanOf(ctx, it, rec) {
  const wp = rec?.weapon || (it?.base !== undefined ? ctx.rules.items.get(it.base)?.weapon : undefined);
  if (!wp) return [];
  const out = (wp.props || []).filter((/** @type {string} */ p) => PROP_TEXT[p])
    .map((/** @type {string} */ p) => `${PROPS[p][0].toUpperCase()}${PROPS[p].slice(1)}: ${propSay(ctx.rules, p)}.`);
  if (wp.rng) out.unshift(`Дальность: до ${wp.rng[0]} футов обычная атака, от ${wp.rng[0]} до ${wp.rng[1]} футов атака с помехой, дальше не достать.`);
  return out;
}

/**
 * Шторка вещи: что это, число, кнопки. Одно окно для сумки, экипировки и класса доспеха.
 * o.ac — открыто из окна класса доспеха: строка «класс доспеха станет N» и кнопки «Надеть» / «Взять щит» / «Настроиться»
 * ({ac, slot, attune}); o.done(text) — куда вернуться после надевания.
 * @param {any} ctx @param {string} uid @param {{ac?: {ac: number | null, slot?: string, attune?: boolean}, done?: (text: string) => void}} [o]
 */
export function itemSheet(ctx, uid, o = {}) {
  // первый показ ложится поверх открытой шторки («Любимое» → вещь → «Назад»), обновления заменяют страницу
  let first = true;
  // какая часть строки ухода раскрыта (переживает перерисовку после нажатия)
  const care = { open: '' };
  const show = () => {
    const page = first ? ctx.drawer.push : ctx.drawer.show;
    first = false;
    const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
    // вещь только что использована целиком: покажем, что вышло, а не закроем шторку молча
    if (!it && USED?.uid === uid) {
      const u = /** @type {{uid: string, name: string, text: string}} */ (USED);
      USED = null;
      ctx.drawer.show({ title: u.name, sub: 'использовано', body: (box) => { say(box, u.text); } });
      return;
    }
    if (!it) { ctx.drawer.hide(); return; }
    const rec = recOf(ctx, it);
    page({
      title: nameOf(ctx, it),
      sub: o.ac ? `класс доспеха станет ${o.ac.ac}`
        : [it.hid ? 'не изучено' : rec ? CAT_WORDS[rec.cat] : 'своя вещь', it.eq !== undefined ? SLOT_WORDS[it.eq] : '', it.cu ? 'проклята' : ''].filter(Boolean).join(' · '),
      body: (box) => {
        // что ответили кнопки — в полосе действий, где его видно при любой прокрутке
        const out = el('p', 'drawer-foot bg-out');
        /** @type {ItemParts} */
        const P = { ctx, it, rec, uid, o, show, out };
        bodyV2(box, P, care);
      },
    });
  };
  show();
}

/**
 * Части шторки вещи; порядок — bodyV2.
 * @typedef {{ ctx: any, it: any, rec: any, uid: string, o: {ac?: {ac: number | null, slot?: string, attune?: boolean}, done?: (text: string) => void}, show: () => void, out: HTMLElement }} ItemParts
 */

/** Что это: как нашли, цифры, для чего, свой текст. @param {HTMLElement} box @param {ItemParts} P */
function aboutPart(box, { ctx, it, rec }) {
  if (it.found) say(box, `Нашли как «${it.found}».`);
  box.append(facts(ctx, it, rec));
  if (rec?.cat === 'focus') say(box, FOCUS_WORDS[rec.focus] || '');
  if (it.comp !== undefined) {
    const sp = ctx.rules.spells.get(it.comp);
    if (sp) say(box, `Компонент для заклинания «${sp.n}»: заклинание возьмёт его из сумки само. ${sp.mat.eat ? 'Заклинание его расходует.' : 'Заклинание его не тратит.'}`);
  }
  textBlock(box, it, rec, meanOf(ctx, it, rec));
  // своими словами: описание, которое игрок дал вещи сам
  if (it.note) say(box, it.note);
}

/** Из окна класса доспеха: надеть или взять щит, настроиться. Кнопка ложится в go. @param {HTMLElement} box @param {ItemParts} P @param {HTMLElement} go */
function acPart(box, { ctx, it, uid, o, show, out }, go) {
  if (!o.ac) return;
  const w = o.ac, worn = it.eq !== undefined, name = nameOf(ctx, it);
  say(box, w.slot === 'shield' ? 'Щит берут в руку для щита действием; что было в этой руке, уйдёт в сумку.'
    : w.slot === 'armor' ? 'Доспех надевают несколько минут, поэтому в бою не успеть. Наденьте его до боя или после.'
      : worn ? 'Вещь уже надета. Чтобы она защищала, на неё нужно настроиться: это короткий отдых.'
        : w.attune ? 'Наденьте вещь и настройтесь на неё: настройка занимает короткий отдых, в бою не успеть.' : 'Наденьте вещь, и класс доспеха вырастет сам.');
  const ready = () => o.done?.(`«${name}»: готово. Класс доспеха ${ctx.sheet.ac}.`);
  const run = (/** @type {any} */ cmd, /** @type {() => void} */ next) => {
    const r = ctx.play(cmd);
    if (r.no) { noLine(ctx, out, r.no, show); return; }
    ctx.redraw();
    next();
  };
  const b = deedBtn(worn ? 'Настроиться' : w.slot === 'shield' ? 'Взять щит' : 'Надеть', worn
    ? () => run({ t: 'item.attune', uid, on: true }, ready)
    : () => run({ t: 'item.wear', uid, slot: w.slot }, () => (w.attune ? show() : ready())));
  go.append(b);
}

/** Сколько штук. @param {HTMLElement} box @param {ItemParts} P */
function countPart(box, { ctx, it, rec, uid, show, out }) {
  if (it.eq !== undefined || rec?.cat === 'pack') return;
  const have = it.n ?? 1;
  // стрелы и болты лежат пачками, а находят и теряют их по одной: те же шаги, что у монет (ВП-39)
  const many = (rec?.qty || 1) > 1;
  const by = (/** @type {number} */ d) => stepBtn(d, () => {
    const r = ctx.play({ t: 'item.n', uid, n: have + d });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  }, { num: many, off: have + d < 1, say: many ? `${d < 0 ? 'Меньше' : 'Больше'} на ${Math.abs(d)}` : d < 0 ? 'Меньше' : 'Больше' });
  box.append(many ? stepRow([-10, -1, 1, 10].map(by), num(have), { w: 'штук в сумке', cls: 'bg-count' }) : stepLine('Сколько штук', [by(-1), by(1)], num(have), 'bg-count'));
}

/** Набор: разобрать на вещи. @param {HTMLElement} box @param {ItemParts} P */
function unpackPart(box, { ctx, rec, uid, out }) {
  if (rec?.cat !== 'pack') return;
  const unpack = deedBtn('Разобрать набор на вещи', () => {
    const r = ctx.play({ t: 'item.unpack', uid });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    ctx.drawer.hide();
  });
  box.append(unpack);
}

/** Надетое: снять (надеть — на «Экипировке»). @param {HTMLElement} box @param {ItemParts} P @param {string} [label] */
function offPart(box, { ctx, it, uid, show, out }, label = 'Снять и убрать в сумку') {
  if (it.eq === undefined) return;
  const off = softBtn(label, () => {
    const r = ctx.play({ t: 'item.off', uid });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  }, 'bg-off');
  box.append(off);
}

/** Надетое или в руке: чем заменить — окно места с примеркой. @param {HTMLElement} box @param {ItemParts} P */
function swapPart(box, { ctx, it }) {
  if (it.eq === undefined) return;
  box.append(softBtn('Заменить', () => placeSheet(ctx, placeOfWorn(ctx, it)), 'it-swap'));
}

/**
 * Взять к бою или убрать из боя (core/ready.js): оружие и то, чем пользуются из сумки. Вещь в руках и так на «Бое»:
 * отметка ей не нужна.
 * @param {HTMLElement} box @param {ItemParts} P
 */
function readyPart(box, { ctx, it, uid, show, out }) {
  const x = it.eq === undefined ? battleList(ctx).find((/** @type {any} */ y) => y.it.uid === uid) : undefined;
  if (!x) return;
  const b = softBtn(x.on ? '✓ К бою' : 'К бою', () => {
    const r = ctx.play({ t: 'item.ready', uid, on: !x.on });
    if (r.no) { noLine(ctx, out, r.no, show); return; }
    ctx.redraw(); show();
  }, 'it-ready');
  b.classList.toggle('is-on', x.on);
  b.setAttribute('aria-pressed', String(x.on));
  b.setAttribute('aria-label', x.on ? 'К бою: убрать' : 'Взять к бою');
  box.append(b);
}

/** Под рукой: закрепить сверху «Предметов» и в «Любимом». short — короткая подпись (строка ухода). @param {HTMLElement} box @param {ItemParts} P @param {boolean} [short] */
function pinPart(box, { ctx, it, uid, show, out }, short = false) {
  if (it.hid) return;
  const on = (ctx.hero.prefs?.pins || []).some((/** @type {any} */ p) => p.k === 'item' && p.id === uid);
  const pin = softBtn('', () => {
    const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  }, 'bg-pin');
  pin.classList.toggle('is-on', on);
  pin.textContent = short ? (on ? '★ Под рукой' : '☆ Под рукой') : on ? '★ Под рукой: убрать' : '☆ Закрепить под рукой';
  if (short) {
    pin.setAttribute('aria-pressed', String(on));
    pin.setAttribute('aria-label', on ? 'Под рукой: убрать' : 'Закрепить под рукой');
  }
  box.append(pin);
}

/** Выбросить: спросит. @param {HTMLElement} box @param {ItemParts} P */
function dropPart(box, { ctx, it, uid, out }) {
  const many = (it.n ?? 1) > 1;
  const drop = pickRow(many ? `Выбросить все ${num(it.n)}` : 'Выбросить', '', () => sureAsk(drop, {
    title: many ? `Выбросить все ${num(it.n)}?` : 'Выбросить?', sub: nameOf(ctx, it), text: 'Вещь уйдёт из сумки.', yes: 'Выбросить',
    run: () => {
      const r = ctx.play({ t: 'item.drop', uid });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      ctx.drawer.hide();
    },
  }), { go: true, cls: 'is-risk bg-drop' });
  box.append(drop);
}

/** Сервер прежнего вида знает у вещи в запасах только название и число: описание туда не попадает, и об этом говорим до того, как отдать. */
export const NOTE_STAYS = 'Описание вещи в запасы не перейдёт, только название.';

/** Отдать другу или в общие запасы партии (hand-over.js): герой в партии, вещь не надета. @param {HTMLElement} box @param {ItemParts} P */
function givePart(box, { ctx, it }) {
  const hand = ctx.partyHand?.();
  if (!hand || !canGive(it) || (it.hid && !hand.mates.length)) return;
  box.append(pickRow('Отдать', hand.mates.length ? 'другу или в запасы партии' : 'в запасы партии', () => giveSheet(ctx, it, hand), { go: true, cls: 'it-give' }));
}

/**
 * РЯД УХОДА ЗА ВЕЩЬЮ (каталог, ОК-3, Алексей 2026-12-24): наверху то, что нужно часто, — «Снять», «Заменить», «К бою»,
 * «Под рукой», — а редкое лежит строками под «Ещё»: сколько штук, вместилище, цена, запасы партии, настройка,
 * проклятие, выбросить. Было до пяти рядов кнопок, стало два.
 * @param {{ open: string }} state раскрыто ли «Ещё» (живёт, пока открыта шторка вещи)
 */
function careBar(state) {
  const wrap = el('div', 'it-care');
  wrap.dataset.stay = '1';
  const row = el('div', 'it-care-row');
  const more = rowList();
  more.classList.add('it-care-more');
  const sync = () => {
    const on = state.open === 'more';
    fold.classList.toggle('is-on', on);
    fold.setAttribute('aria-expanded', String(on));
    more.hidden = !on;
  };
  const fold = foldBtn('Ещё', () => { state.open = state.open === 'more' ? '' : 'more'; sync(); }, 'it-care-f');
  fold.dataset.care = 'more';
  return {
    row, more,
    /** @param {HTMLElement} box */
    mount(box) {
      if (more.childNodes.length) row.append(fold);
      wrap.append(row, more);
      sync();
      if (row.childNodes.length) box.append(wrap);
    },
  };
}

/** Какими словами вещь берут на место. @param {string} slot */
const takeWords = (slot) => (/** @type {Record<string, string>} */ ({ main: 'Взять в руку', off: 'Взять во вторую руку', both: 'Взять в обе руки', shield: 'Взять щит' })[slot] || 'Надеть');

/**
 * Надеть вещь или взять её в руку прямо из карточки, настроиться на неё. Над кнопкой примерка (tryon.js): что
 * изменится в числах героя. Место занято — кнопка сразу говорит, что уйдёт в сумку («Надеть вместо «Кираса»»); мест
 * несколько (две руки, два кольца) — по кнопке на каждое.
 * @param {HTMLElement} box @param {HTMLElement} acts полоса действий карточки @param {ItemParts} P
 */
function wearPart(box, acts, { ctx, it, rec, uid, o, show, out }) {
  if (o.ac || it.hid || !rec) return;
  const run = (/** @type {any} */ cmd) => {
    const r = ctx.play(cmd);
    if (r.no) { noLine(ctx, out, r.no, show); return; }
    ctx.redraw();
    show();
  };
  // дело у карточки одно: есть «Использовать» — надевание тише
  const soft = !!acts.querySelector('.use-btn, .go:not(.go-soft)');
  const put = (/** @type {string} */ label, /** @type {any} */ cmd, /** @type {boolean} */ quiet) => {
    acts.append((quiet ? softBtn : deedBtn)(label, () => run(cmd), 'it-wear'));
  };
  const tune = !!rec.magic?.attune && !it.att;
  const worn = it.eq !== undefined;
  const can = worn || rec.cat === 'mount' || ['ammo', 'pack', 'potion', 'scroll', 'gear', 'tool'].includes(rec.cat) && !placesOf(ctx, it).some((s) => !['main', 'off'].includes(s)) ? [] : placesOf(ctx, it);
  const fits = can.map((slot) => ({ slot, t: tryOn(ctx, uid, slot) }));
  const free = fits.find((x) => x.t && !x.t.off.length);
  /** @type {typeof fits} */
  const ways = [];
  if (free) ways.push(free);
  else for (const x of fits) if (!ways.some((w) => String(w.t?.off) === String(x.t?.off))) ways.push(x);
  const gone = (/** @type {typeof fits[0]} */ w) => (w.t?.off || []).map((id) => (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === id)).filter(Boolean).map((x) => `«${nameOf(ctx, x)}»`).join(' и ');
  const say1 = (/** @type {string} */ head, /** @type {HTMLElement | null} */ line) => {
    if (!line) return;
    const p = el('div', 'it-try');
    p.append(el('span', 'it-try-n', head), line);
    box.append(p);
  };
  if (worn) wornSay(box, ctx, it);
  if (worn && tune) say1('С настройкой:', tryLine(tryOn(ctx, uid)));
  for (const w of ways) {
    const hand = ['main', 'off', 'both', 'shield'].includes(w.slot);
    // мест несколько — у каждого своя примерка: вместо одного кольца уйдёт защита, вместо другого нет
    say1(ways.length > 1 ? `Вместо ${gone(w)}:` : hand ? 'Если взять:' : 'Если надеть:', tryLine(w.t));
    put(takeWords(w.slot) + (gone(w) ? ` вместо ${gone(w)}` : ''), { t: 'item.wear', uid, slot: w.slot }, soft || ways.length > 1);
  }
  const grip = gripOf(ctx, it);
  if (grip) put(grip.n, { t: 'item.wear', uid, slot: grip.slot }, true);
  // настройка может убить (Палочка демона-повелителя нежити): сказать до кнопки, а не после
  if (tune && rec.magic.risk) box.append(el('p', 'drawer-text it-risk', rec.magic.risk));
  if (tune) put('Настроиться', { t: 'item.attune', uid, on: true }, soft || !worn && ways.length > 0);
}

/** Снять настройку — строкой под «Ещё». @param {HTMLElement} box @param {ItemParts} P */
function untunePart(box, { ctx, it, uid, show, out }) {
  if (!it.att) return;
  box.append(pickRow('Снять настройку', 'место освободится сразу', () => {
    const r = ctx.play({ t: 'item.attune', uid, on: false });
    if (r.no) { noLine(ctx, out, r.no, show); return; }
    ctx.redraw(); show();
  }, { cls: 'it-untune' }));
}

/**
 * Заряды, заклинания и свойства вещи на зарядах — в её карточке. Карточка одна, откуда ни открыть: из
 * сумки, из окна места на «Экипировке», из «Любимого». Вещь ещё не
 * работает (не настроены, не в руке, не надета) — строка, что сделать; кнопка для этого внизу карточки.
 * @param {HTMLElement} box @param {ItemParts} P @returns {boolean} свойства вещи уже показаны здесь: второй раз их кнопки не ставить
 */
function chargePart(box, { ctx, it, rec, show }) {
  const charged = !!ctx.sheet.charges?.[it.uid] || itemSpells(ctx, it.uid).length > 0;
  const idle = !!rec?.magic && !!rec.acts?.length && !(ctx.sheet.acts || []).some((/** @type {any} */ a) => a.item === it.uid);
  if (!charged && !idle) return false;
  const b = chargeBlock(ctx, it, show);
  if (!b) return false;
  b.dataset.stay = '';
  // одно и то же дважды не говорим: где стоит живой счёт зарядов и сами заклинания, строки о них в цифрах вещи лишние
  const told = [ctx.sheet.charges?.[it.uid] && 'Заряды', b.querySelector('.ch-spell') && 'Заклинания'];
  for (const dt of box.querySelectorAll('.tk-facts > dt')) if (told.includes(dt.textContent || '')) { dt.nextElementSibling?.remove(); dt.remove(); }
  box.append(b);
  return charged;
}

/**
 * Порядок в карточке вещи. Сверху вниз: что это (цифры плашками, текст) → что с ней сейчас (сработавшее
 * проклятие, что внутри, пояснения к использованию, книга, изучение находки) → ряд ухода и «Ещё» (careBar).
 * Кнопка дела («Использовать», «Надеть») стоит на нижнем краю карточки.
 * @param {HTMLElement} box @param {ItemParts} P @param {{ open: string }} care
 */
function bodyV2(box, P, care) {
  const { ctx, it, rec, show, out } = P;
  aboutPart(box, P);
  if (!it.hid && it.cu) curseBlock(ctx, box, it, rec, show, out);
  boxBlock(ctx, box, it, rec, show, out, null);
  if (!it.hid) {
    const charged = chargePart(box, P);
    useBlock(ctx, box, it, rec, show, out, charged);
  }
  // своя поделка (Ремесленник) живёт до следующего ночлега: вещь говорит об этом сама
  if (it.via && ctx.rules.acts.get(it.via)?.a?.eff?.end === 'rest-long' && (ctx.hero.state?.act || []).some((/** @type {any} */ x) => x.id === it.via)) {
    box.append(el('p', 'drawer-foot', 'Ваша поделка: развалится, когда закончите следующий долгий отдых.'));
  }
  if (!it.hid) { storeOnItem(ctx, box, it); infuseOnItem(ctx, box, it); }
  if (!it.hid && rec?.id === 'spellbook') bookOnItem(ctx, box);
  else if (!it.hid) scrollToBook(ctx, box, it, out);
  if (it.hid) studyBlock(ctx, box, it, rec, show, out);
  acPart(box, P, actsOf(box));
  unpackPart(box, P);
  wearPart(box, actsOf(box), P);
  const bar = careBar(care);
  offPart(bar.row, P, ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать' : 'Снять');
  swapPart(bar.row, P);
  readyPart(bar.row, P);
  pinPart(bar.row, P, true);
  countPart(bar.more, P);
  boxBlock(ctx, bar.more, it, rec, show, out, 'put');
  pricePart(bar.more, P);
  givePart(bar.more, P);
  untunePart(bar.more, P);
  if (!it.hid && !it.cu) curseBlock(ctx, bar.more, it, rec, show, out);
  const secret = hideRow(ctx, itemKey(it));
  if (secret) bar.more.append(secret);
  dropPart(bar.more, P);
  bar.mount(box);
  actsOf(box).append(out);
}

/**
 * Вместилища (идея 8 из сравнения с Foundry): что внутри и сколько влезает; положить вещь в рюкзак или сумку хранения, достать.
 * part (блок стоит в двух местах): null — что внутри, в тексте карточки; 'put' — куда убрать, строками под «Ещё».
 * @param {any} ctx @param {HTMLElement} box @param {any} it @param {any} rec @param {() => void} show @param {HTMLElement} out @param {'put'|null} part
 */
function boxBlock(ctx, box, it, rec, show, out, part) {
  /** @type {any[]} */
  const items = ctx.hero.bag?.items || [];
  const load = loadOf(ctx.hero, ctx.rules);
  /** @param {any} cmd */
  const go = (cmd) => {
    const r = ctx.play(cmd);
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  };
  // само вместилище: сколько внутри
  if (rec?.box && part !== 'put') {
    const b = load.boxes[it.uid];
    const cap = rec.box.n !== undefined ? `влезает ${num(rec.box.n)} ${plural(rec.box.n, 'штука', 'штуки', 'штук')}${rec.box.cat?.includes('ammo') ? ' боеприпасов' : ''}`
      : rec.box.lb !== undefined ? `влезает ${pounds(rec.box.lb)}` : '';
    const inside = b && (b.n || b.lb) ? (rec.box.n !== undefined ? `внутри ${num(b.n)}` : `внутри ${pounds(b.lb)}`) : 'пока пусто';
    if (rec.cat === 'mount') say(box, [rec.box.lb !== undefined ? `Везёт до ${pounds(rec.box.lb)}.` : 'Везёт столько, сколько тянет упряжка.', `Сейчас ${inside}.`, 'Эта поклажа не идёт в вашу ношу.'].join(' '));
    else say(box, [cap && `Вместилище: ${cap}${rec.box.vol ? ` (${rec.box.vol})` : ''}.`, `Сейчас ${inside}.`, rec.box.fixed ? 'Весит всегда одинаково: что внутри, веса не прибавляет.' : ''].filter(Boolean).join(' '));
    if (b?.over) say(box, 'Положено больше, чем влезает: выньте что-нибудь.');
  }
  if (it.eq !== undefined || part === null) return;
  /** @param {string} n @param {any} cmd */
  const move = (n, cmd) => box.append(pickRow(n, '', () => go(cmd), { cls: 'bg-box' }));
  if (it.in !== undefined) {
    const from = items.find((x) => x.uid === it.in);
    move(`Достать из «${from ? nameOf(ctx, from) : 'вместилища'}»`, { t: 'item.put', uid: it.uid });
  }
  for (const x of items) {
    if (x === it || x.uid === it.in || !recOf(ctx, x)?.box || rec?.cat === 'mount') continue;
    move(`Положить в «${nameOf(ctx, x)}»`, { t: 'item.put', uid: it.uid, into: x.uid });
  }
}

/** Цифры вещи списком: цена, вес, урон, свойства, Класс Доспеха, что внутри. @param {any} ctx @param {any} it @param {any} rec */
export function facts(ctx, it, rec) {
  const dl = factBox();
  /** @param {string} k @param {string} v */
  const add = (k, v) => addFact(dl, k, v);
  if (rec && !it.hid && rec.magic) {
    add('Редкость', RARITY_WORDS[rec.magic.rarity] || '');
    const at = rec.magic.attune;
    if (at) add('Настройка', at === true ? 'нужна' : `нужна, только ${at}`);
    const ch = rec.magic.charges;
    if (ch) add('Заряды', `${ch.max}${ch.on ? `, восстанавливаются: ${{ dawn: 'на рассвете', dusk: 'на закате', short: 'после отдыха', long: 'после продолжительного отдыха' }[/** @type {'dawn'} */ (ch.on)] || ''}${ch.back ? ` (${dice(ch.back)})` : ''}` : ''}`);
    if (rec.acts?.length) add('Заклинания', rec.acts.filter((/** @type {any} */ a) => a.spell).map((/** @type {any} */ a) => `${ctx.rules.spells.get(a.spell)?.n ?? a.spell} (${actPrice(a)})`).join('; '));
  }
  if (rec?.charges && !it.hid) add('Заряды', `${rec.charges.max}, сами не возвращаются`);
  // найденная книга заклинаний: что в ней записано (И12); переписать заклинание в свою книгу — команда book.copy
  if (rec?.holds?.length && !it.hid) add('В книге', rec.holds.map((/** @type {string} */ id) => ctx.rules.spells.get(id)?.n ?? id).join(', '));
  if (rec && it.base !== undefined && !rec.weapon && !rec.armor) {
    const b = ctx.rules.items.get(it.base);
    if (b) return factsBase(ctx, it, rec, b, dl, add);
  }
  if (rec) {
    const wp = rec.weapon;
    // сначала то, чем вещь дерётся, вес и цена после (ОК-3)
    if (wp) {
      add('Урон', `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${wp.vers ? `, двумя руками ${dice(wp.vers)}` : ''}`);
      if (wp.rng) add('Дальность', `${wp.rng[0]} / ${wp.rng[1]} футов`);
    }
    // цены в правилах нет (свитки, волшебное): плашки тоже нет, а не «Цена: за штуку» (ВП-20)
    if (!it.hid && costWords(rec.cost)) add('Цена', costWords(rec.cost) + (rec.qty > 1 ? ` за ${rec.qty} ${plural(rec.qty, 'штуку', 'штуки', 'штук')}` : (it.n ?? 1) > 1 ? ' за штуку' : ''));
    const w = weightOf(ctx, it);
    add('Вес', w ? pounds(w) + ((it.n ?? 1) > 1 ? ` за ${num(it.n)} ${plural(it.n, 'штуку', 'штуки', 'штук')}` : '') : '');
    if (wp) {
      add('Оружие', `${wp.cat === 'martial' ? 'воинское' : 'простое'}, ${wp.range === 'melee' ? 'рукопашное' : 'дальнобойное'}`);
      if (wp.props?.length) add('Свойства', wp.props.map((/** @type {string} */ p) => PROPS[p] || p).join(', '));
      if (wp.mastery) addFact(dl, 'Мастерство', masteryFact(ctx, it, wp.mastery));
    }
    const ar = rec.armor;
    if (ar && rec.cat === 'armor') {
      add('Класс Доспеха', `${ar.ac}${ar.dex === true ? ' + модификатор Ловкости' : ar.dex ? ' + модификатор Ловкости, не больше 2' : ''}`);
      add('Доспех', { light: 'лёгкий', medium: 'средний', heavy: 'тяжёлый' }[/** @type {'light'|'medium'|'heavy'} */ (ar.cat)] || '');
      if (ar.str) add('Сила', `нужна ${ar.str}, иначе скорость меньше на 10 футов`);
      if (ar.stealth === 'dis') add('Скрытность', 'с помехой');
    }
    if (ar && rec.cat === 'shield') add('Класс Доспеха', '+2, пока щит в руке');
    if (rec.cat === 'pack') {
      add('Внутри', rec.contains.map((/** @type {any} */ x) => {
        const one = ctx.rules.items.get(x.id);
        return `${one?.n ?? x.id}${x.n > 1 ? ` × ${x.n}` : ''}`;
      }).join(', '));
    }
  } else add('Вес', 'не считается');
  return dl;
}

/** Цена заклинания из вещи по правилам вещи: «1 заряд», «1–7 зарядов», «раз в день», «сколько угодно». @param {any} a */
function actPrice(a) {
  const p = (a.pay || [])[0];
  /** @param {number} n */
  const ch = (n) => plural(n, 'заряд', 'заряда', 'зарядов');
  if (p?.charges === 'n') return `${p.min}–${p.max} ${ch(p.max)}, круг растёт`;
  if (p?.charges !== undefined) return `${p.charges} ${ch(Number(p.charges))}`;
  if (p?.res) return 'из общего запаса';
  if (a.use) {
    const on = [].concat(a.use.on);
    const times = a.use.n === 1 ? 'раз' : `${a.use.n} ${plural(a.use.n, 'раз', 'раза', 'раз')}`;
    return `${times} ${on.includes('never') ? 'всего' : on.includes('days') ? 'за срок из описания' : on.includes('dawn') ? 'в день' : 'до отдыха'}`;
  }
  return 'сколько угодно';
}

/** Свойство мастерства вещи: у своего оружия сказано и то, освоил ли его герой. @param {any} ctx @param {any} it @param {string} id */
function masteryFact(ctx, it, id) {
  const row = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.kind === 'weapon' && a.uid === it.uid);
  const n = document.createElement('span');
  n.append(masteryWord(ctx, id), ...(row && !row.mastery ? [', не освоено'] : []));
  return n;
}

/** Цифры волшебной вещи с основой: урон и Класс Доспеха — от основы. */
function factsBase(ctx, it, rec, b, dl, add) {
  add('Основа', b.n);
  const sub = facts(ctx, { ...it, id: b.id, base: undefined, hid: undefined }, b);
  const kids = [...sub.children];
  for (let i = 0; i + 1 < kids.length; i += 2) if (kids[i].textContent !== 'Цена') dl.append(kids[i], kids[i + 1]);
  if (rec.cost) add('Цена', costWords(rec.cost));
  return dl;
}

/**
 * Находка не изучена: как узнать, что это (DMG, «Опознание волшебного предмета»).
 * Короткий отдых, «Опознание» или глоток зелья раскрывают вещь; «Обнаружение магии» говорит только, волшебная ли. Проклятие так не узнать.
 */
function studyBlock(ctx, box, it, rec, show, out) {
  const wrap = el('div', 'bg-own bg-study');
  wrap.append(el('span', 'tk-field-n', 'Не изучено'));
  say(wrap, 'Что это и волшебная ли, пока неизвестно. Короткий отдых с вещью в руках занимает час и идёт по-настоящему: вернётся то, что возвращается после него. «Опознание» герой может наложить сам ячейкой или ритуалом (нужна жемчужина в сумке) или попросить другого, тогда оно ничего не стоит. Зелье можно пригубить. «Обнаружение магии» скажет только, волшебная ли она.');
  let mode = 'rest';
  /** Как изучаем: id → [название, что добавить к команде]. */
  const HOW = /** @type {Array<[string, string, any]>} */ ([
    ['rest', 'Короткий отдых', { how: 'rest' }],
    ['rested', 'Отдых уже был', { how: 'rest', rest: false }],
    ['spell-me', '«Опознание» ячейкой', { how: 'spell', by: 'me', via: 'slot' }],
    ['spell-ritual', '«Опознание» ритуалом', { how: 'spell', by: 'me', via: 'ritual' }],
    ['spell', '«Опознание» наложил другой', { how: 'spell' }],
    ['taste', 'Пригубить', { how: 'taste' }],
  ]);
  const how = modeSwitch(HOW.map(([v, n]) => ({ v, n })), mode, (v) => { mode = v; }, { label: 'Как изучаем', hide: true, key: 'study', cols: 2 });
  wrap.append(how, el('span', 'tk-field-n', 'Что сказал мастер: чем она оказалась?'));
  /** @param {any} cmd */
  const study = (cmd) => {
    const extra = HOW.find((x) => x[0] === mode)?.[2] ?? { how: mode };
    // жемчужина для «Опознания»: берём из сумки сами, иначе ядро спросит
    const pearl = extra.by === 'me' ? (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.id === 'pearl' || x.comp === 'identify') : undefined;
    const r = ctx.play({ t: 'item.study', uid: it.uid, ...extra, ...(pearl ? { comp: pearl.uid } : {}), ...cmd });
    // «Опознание» спросит компонент: ответ в окошке, и изучение идёт дальше
    if (r.no?.need?.field === 'comp') { askNeed(ctx, out, r.no, { t: 'item.study', ...cmd }, study); return; }
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  };
  if (rec) {
    const yes = deedBtn(`Изучить: это ${rec.n}`, () => study({ as: rec.id }));
    wrap.append(yes);
  } else {
    const find = exactFinder(ctx, 'bag.study', (r) => study({ as: r.id }));
    const plain = softBtn('Обычная вещь, не волшебная', () => study({ magic: false }));
    wrap.append(find.el, plain);
  }
  wrap.append(el('span', 'tk-field-n', '«Обнаружение магии»: что увидел мастер?'));
  wrap.append(modeSwitch([{ v: true, n: 'Волшебная' }, { v: false, n: 'Не волшебная' }], it.mg, (v) => {
    const r = ctx.play({ t: 'item.study', uid: it.uid, how: 'detect', magic: v });
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw(); show();
  }, { label: 'Что увидел мастер', hide: true, key: 'detect' }));
  box.append(wrap);
}

/** Можно ли купить ещё такую же: обычная вещь с ценой из книги. @param {any} it @param {any} rec */
const buyable = (it, rec) => !it.hid && !rec?.magic && !!costCopper(rec?.cost);

/** Цена и продажа: строкой под «Ещё», дальше своё окно. @param {HTMLElement} box @param {ItemParts} P */
function pricePart(box, { ctx, it, rec, uid }) {
  const sp = sellPrice(ctx.rules, it);
  box.append(pickRow(buyable(it, rec) ? 'Продать или купить ещё' : 'Цена и продажа',
    sp.cp === undefined ? 'цену назовёт мастер' : `${cpWords(sp.cp)}${(it.n ?? 1) > 1 ? ' за штуку' : ''}`, () => priceSheet(ctx, uid), { go: true, cls: 'it-price' }));
}

/**
 * Окно «Цена и продажа» (PHB, «Продажа сокровищ»): снаряжение за половину цены, камни, искусство и товары за полную,
 * волшебное и не изученное — сколько скажет мастер или торговец. Деньги ложатся в кошелёк сами.
 * @param {any} ctx @param {string} uid @param {string} [said] что только что вышло
 */
function priceSheet(ctx, uid, said) {
  const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
  if (!it) { ctx.drawer.hide(); return; }
  const rec = it.id !== undefined ? ctx.rules.items.get(it.id) : undefined;
  const sp = sellPrice(ctx.rules, it);
  const n = it.n ?? 1, each = n > 1 ? ' за штуку' : '';
  const show = (/** @type {string} */ t) => priceSheet(ctx, uid, t);
  ctx.drawer.show({
    title: 'Цена и продажа', stay: { 'item.n': LEAVE, 'money.add': LEAVE }, sub: nameOf(ctx, it) + (n > 1 ? ` · ${num(n)} шт.` : ''),
    body: (/** @type {HTMLElement} */ box) => {
      const out = el('p', 'drawer-foot bg-out', said || '');
      if (sp.why === 'ask') say(box, 'Сколько за неё дадут, скажет мастер или торговец. Впишите цену за штуку в золотых.');
      else if (sp.why === 'price') say(box, `Мастер назвал цену: ${cpWords(sp.cp)}${each}.`);
      else if (sp.why === 'full') say(box, `Камни, украшения, искусство и товары продаются за полную цену: ${cpWords(sp.cp)}${each}.`);
      else say(box, `Снаряжение продаётся за половину цены: ${cpWords(sp.cp)}${each}. Если торговец даёт другую цену, впишите её.`);
      const hint = !it.hid && it.price === undefined ? priceHint(rec) : undefined;
      if (hint) say(box, `Ориентир по книге мастера: ${hint.to === null ? `от ${num(hint.from)} зм` : `${num(hint.from)}–${num(hint.to)} зм`}${hint.half ? ' (расходуемая вещь стоит вдвое меньше обычной)' : ''}. Это не цена: последнее слово за мастером.`);
      const row = el('div', 'bg-price ctl-row');
      const gp = textField({ hint: 'Цена, зм', label: 'Цена за штуку в золотых', num: { step: 0.01 }, cls: 'bg-price-in', ...(it.price !== undefined ? { value: String(it.price) } : {}) });
      row.append(gp, softBtn('Записать цену', () => {
        const v = gp.value.trim() === '' ? undefined : Number(gp.value.replace(',', '.'));
        const r = ctx.play({ t: 'item.price', uid, ...(v === undefined ? {} : { gp: v }) });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw(); show('Цена записана.');
      }));
      box.append(row);
      const acts = el('div', 'bg-sell');
      if (sp.cp !== undefined) {
        /** @param {number} k @param {string} label @param {typeof deedBtn} make */
        const sell = (k, label, make) => {
          const b = make(label, () => sureAsk(b, {
            title: `Продать за ${coinsFor(cpWords(sp.cp * k))}?`, sub: nameOf(ctx, it) + (n > 1 ? ` · ${num(k)} шт.` : ''), text: 'Деньги лягут в ваш кошелёк.', yes: 'Продать', no: 'Не продавать',
            run: () => {
              const r = ctx.play({ t: 'item.sell', uid, n: k });
              if (r.no) { out.textContent = r.no.n; return; }
              ctx.redraw();
              if (k < n) show(`Продано за ${coinsFor(cpWords(sp.cp * k))}.`); else ctx.drawer.hide();
            },
          }));
          acts.append(b);
        };
        if (n > 1) sell(1, `Продать одну за ${coinsFor(cpWords(sp.cp))}`, softBtn);
        sell(n, n > 1 ? `Продать все ${num(n)} за ${coinsFor(cpWords(sp.cp * n))}` : `Продать за ${coinsFor(cpWords(sp.cp))}`, deedBtn);
      }
      if (buyable(it, rec)) {
        const cost = costCopper(rec.cost), pack = rec.qty > 1 ? rec.qty : 1;
        const plan = payPlan(ctx.hero.bag?.money || {}, cost);
        const buy = softBtn(`Купить ещё ${pack > 1 ? num(pack) : 'одну'} за ${coinsFor(costWords(rec.cost))}`, () => {
          if (!plan || ctx.play({ t: 'money.add', ...plan }).no) return;
          ctx.play({ t: 'item.n', uid, n: n + pack });
          ctx.redraw(); show(`Куплено за ${coinsFor(costWords(rec.cost))}.`);
        }, 'bg-buy');
        buy.disabled = !plan;
        acts.append(buy);
        if (!plan) out.textContent ||= 'Чтобы купить ещё, денег не хватает.';
      }
      actsOf(box).append(acts, out);
    },
  });
}

// ——— добавить вещь ———

/** Строка для сличения и поиска: без регистра, «ё» как «е», апостроф не мешает («Player's» и «players» одно и то же). @param {string} s */
export const normFind = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '');

export const COLLATOR = new Intl.Collator('ru');

/** Название целиком для сличения: пробелы по краям и двойные не в счёт, кавычки и чёрточки телефона как в книге. @param {string} s */
const wholeName = (s) => normFind(s).replace(/[«»„“”"]/g, '"').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();

/** @type {WeakMap<object, Map<string, any>>} */
const NAMES = new WeakMap();

/**
 * ЗАКОН НАХОДКИ (Алексей 2026-12-23, просил не раз: «только тогда, когда я полностью, от начала до конца, букву в букву,
 * введу целиком все название… Если я написал 4 буквы из 5 совпадающие, он не отображается»).
 * Вещь из правил находится, только когда её название введено целиком, по-русски или по-английски. Похожих, списков,
 * полок и числа «найдено» приложение не показывает нигде: иначе игрок узнаёт о вещах, которых герой не видел.
 * Другого пути искать вещи по правилам в приложении нет; проверка tests/ui/bag-find.test.js.
 * @param {Map<string, any>} items @param {string} q @returns {any | undefined}
 */
export function findExact(items, q) {
  let names = NAMES.get(items);
  if (!names) {
    names = new Map();
    // русское имя главнее: английское не перебивает его, если вдруг совпали
    for (const r of offered(items)) if (r.en && !names.has(wholeName(r.en))) names.set(wholeName(r.en), r);
    for (const r of offered(items)) names.set(wholeName(r.n), r);
    NAMES.set(items, names);
  }
  return names.get(wholeName(q));
}

/** Вещь из правил плиткой: что даёт и цена. @param {any} ctx @param {any} r @param {() => void} onTap */
function wareTile(ctx, r, onTap) {
  const t = tileEl(tileOf(ctx, { kind: 'ware', rec: r }), onTap, { cls: 'bg-pick-r', ...(r.magic?.attune ? { note: 'настройка' } : {}) });
  t.dataset.id = r.id;
  return t;
}

/**
 * Что попросить у мастера, поле «название целиком» и место под ним, где появляется плитка вещи. Пока название не совпало полностью, в месте одни
 * и те же слова, что бы ни было набрано: они не говорят, есть ли похожая вещь. Место одной высоты, окно не прыгает.
 * @param {any} ctx @param {string} place имя места (place.js) @param {(rec: any) => void} onPick
 * @returns {{el: HTMLElement, inp: HTMLInputElement}}
 */
function exactFinder(ctx, place, onPick) {
  const wrap = el('div', 'fx');
  const { el: look, inp } = findBox('Название вещи целиком', () => {}, { max: 120, cls: 'bg-find' });
  inp.type = 'text';
  inp.setAttribute('autocorrect', 'off');
  inp.spellcheck = false;
  const spot = markPlace(el('div', 'fx-spot ft-new'), place);
  const words = el('p', 'fx-words', 'Вещь появится здесь, когда название совпадёт полностью.');
  // инструкция игроку и мастеру (Алексей 2026-12-23: «чтобы игрок понимал, что ему делать… и мастер чтобы тоже понимал»)
  const steps = el('ol', 'fx-steps');
  steps.append(el('li', '', 'Попросите мастера сказать точное название вещи из книги, слово в слово.'), el('li', '', 'Впишите его сюда целиком, буква в букву.'));
  const forDm = el('p', 'fx-dm');
  forDm.append(el('b', '', 'Мастеру: '), 'приложение узнаёт вещь только по названию из книги, со всеми словами, запятыми и скобками. Например: «Верёвка, шёлковая (50 футов)». Если по-русски не сходится, назовите вещь по-английски.');
  /** @type {any} */
  let now;
  const draw = () => {
    const rec = findExact(ctx.rules.items, inp.value);
    if (rec === now && spot.childNodes.length) return;
    now = rec;
    if (!rec) { spot.replaceChildren(words); return; }
    const t = wareTile(ctx, rec, () => onPick(rec));
    spot.replaceChildren(t);
    requestAnimationFrame(() => { if (t.isConnected) wholeWords(spot); });
  };
  inp.addEventListener('input', draw);
  draw();
  wrap.append(steps, look, spot, forDm);
  return { el: wrap, inp };
}

/**
 * «ДОБАВИТЬ ВЕЩЬ»: два пути. Вещь из книги — название целиком, под полем её плитка (закон находки выше).
 * Чего в книге нет — «Своя вещь» и «Неизученная»: поиск им не нужен, у них своё окно (ownSheet).
 * @param {any} ctx
 */
export function addSheet(ctx) {
  ctx.drawer.show({
    title: 'Добавить вещь',
    body: (box) => {
      const find = exactFinder(ctx, 'bag.found', (rec) => pickSheet(ctx, rec));
      const own = el('div', 'bg-own bg-own-add');
      own.append(partHead('Вещи нет в книге'), el('p', 'fx-own', 'Её придумали вы или мастер? Назовите и опишите её сами, искать не нужно.'));
      // что уже вписали в поиск, переходит в название: второй раз не печатать
      const mine = wayTile('Своя вещь', 'назову и опишу', () => ownSheet(ctx, find.inp.value.trim()));
      // находка: что это и сколько стоит, пока неизвестно
      const secret = wayTile('Неизученная', 'что это, пока неясно', () => ownSheet(ctx, find.inp.value.trim(), true));
      const two = tray('bag.find.way', [mine, secret]);
      two.classList.add('fx-two');
      settle(two);
      own.append(two);
      box.append(find.el, own);
    },
  });
}

/**
 * «СВОЯ ВЕЩЬ» (Алексей 2026-12-27: «я должен мочь сам создать вещь без поиска, которую я придумал»): название, описание
 * своими словами, сколько штук. Неизученная находка — то же окно: пишут, как она выглядит. С правилами ничего не
 * сличается, и окно не говорит, есть ли такая вещь в книге.
 * @param {any} ctx @param {string} name что уже вписали в поиск @param {boolean} [hid] находка не изучена
 */
function ownSheet(ctx, name, hid = false) {
  ctx.drawer.push({
    title: hid ? 'Неизученная находка' : 'Своя вещь',
    body: (/** @type {HTMLElement} */ box) => {
      const form = el('div', 'tk-form rp-form');
      const ni = textField({ name: 'n', max: 120, hint: hid ? 'Кольцо из шкатулки' : 'Серебряные иглы' });
      const ta = textArea({ name: 'note', max: 2000, hint: hid ? 'Тусклый камень, внутри надпись' : 'Что это, как выглядит, что умеет' });
      /** @param {string} n @param {HTMLElement} f */
      const field = (n, f) => { const l = el('label', 'tk-field'); l.append(el('span', 'tk-field-n', n), f); return l; };
      form.append(field('Название', ni), field(hid ? 'Как выглядит (можно не писать)' : 'Описание (можно не писать)', ta));
      const key = hid ? 'item.hid' : 'item.own';
      // в поиск вписали другое название: это уже другая вещь, прежнее недописанное к ней не относится
      if (name && ctx.ui.drafts?.[key]?.n !== name) delete ctx.ui.drafts?.[key];
      const draft = keepDraft(ctx, key, form, { n: name, note: '' }, () => ({ n: ni.value, note: ta.value }), (d) => { ni.value = d.n; ta.value = d.note; });
      let n = 1;
      const count = el('div');
      const paint = () => {
        const by = (/** @type {number} */ d) => stepBtn(d, () => { n += d; paint(); }, { off: n + d < 1, say: d < 0 ? 'Меньше' : 'Больше' });
        count.replaceChildren(stepLine('Сколько штук', [by(-1), by(1)], num(n), 'bg-count'));
      };
      paint();
      const out = el('p', 'drawer-foot');
      const put = deedBtn('Положить в сумку', () => {
        const nm = ni.value.trim();
        if (!nm) { out.textContent = 'Напишите название.'; ni.focus(); return; }
        const r = ctx.play({ t: 'item.add', name: nm, ...(ta.value.trim() ? { note: ta.value.trim() } : {}), ...(n > 1 ? { n } : {}), ...(hid ? { hid: true } : {}) });
        if (r.no) { out.textContent = r.no.n; return; }
        draft.drop();
        ctx.redraw();
      });
      ni.addEventListener('input', () => { out.textContent = ''; });
      form.append(count);
      box.append(form, put, out);
    },
  });
}

/** Шторка выбранной вещи из правил: цифры, «Положить в сумку», «Купить». */
function pickSheet(ctx, rec, baseId) {
  if (rec.base && baseId === undefined) return baseSheet(ctx, rec);
  const n = rec.qty > 1 ? rec.qty : 1;
  const extra = baseId !== undefined ? { base: baseId } : {};
  ctx.drawer.push({
    title: rec.n,
    sub: CAT_WORDS[rec.cat] || '',
    body: (box) => {
      box.append(facts(ctx, { id: rec.id, n: n > 1 ? n : undefined, ...extra }, rec));
      if (rec.cat === 'focus') say(box, FOCUS_WORDS[rec.focus] || '');
      textBlock(box, {}, rec, meanOf(ctx, extra, rec));
      const out = el('p', 'drawer-foot bg-out');
      const put = softBtn(n > 1 ? `Положить в сумку (${n} ${plural(n, 'штука', 'штуки', 'штук')})` : 'Положить в сумку', () => {
        const r = ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        out.textContent = `${rec.n}: в сумке.`;
      });
      const cost = costCopper(rec.cost);
      const plan = cost ? payPlan(ctx.hero.bag?.money || {}, cost) : null;
      const buy = deedBtn(`Купить за ${coinsFor(costWords(rec.cost))}`, () => {
        if (!plan) return;
        if (ctx.play({ t: 'money.add', ...plan }).no) return;
        ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
        ctx.redraw();
        out.textContent = `${rec.n}: куплено, в сумке.`;
        buy.disabled = !payPlan(ctx.hero.bag?.money || {}, cost);
      });
      // купить и положить — сверху под названием (полоса действий шторки)
      const top = actsOf(box);
      if (cost) {
        buy.disabled = !plan;
        top.append(buy);
      }
      top.append(put);
      if (cost && !plan) top.append(el('p', 'drawer-foot', `Денег на это нет: в кошельке ${num(inCopper(ctx.hero.bag?.money) / 100)} в золоте. Если вещь у вас уже есть, нажмите «Положить в сумку».`));
      top.append(out);
    },
  });
}

/** Волшебная вещь поверх обычной (оружие +1, доспех из драконьей чешуи): сначала выбрать, из чего она. */
function baseSheet(ctx, rec) {
  const all = /** @type {any[]} */ (offered(ctx.rules.items)); // закон находки: сама вещь уже найдена, здесь выбирают, из чего она
  const of = rec.base.of ? rec.base.of.map((/** @type {string} */ id) => ctx.rules.items.get(id)).filter(Boolean)
    : all.filter((b) => !b.magic && b.cat === rec.base.cat);
  if (of.length === 1) return pickSheet(ctx, rec, of[0].id);
  ctx.drawer.push({
    title: rec.n,
    sub: 'из чего она?',
    body: (box) => {
      say(box, `Это волшебная вещь поверх обычной: ${{ weapon: 'выберите оружие', armor: 'выберите доспех', shield: 'это щит', ammo: 'выберите боеприпасы', focus: 'выберите фокусировку' }[/** @type {'weapon'} */ (rec.base.cat)] || 'выберите основу'}.`);
      of.sort((/** @type {any} */ a, /** @type {any} */ c) => a.n.localeCompare(c.n, 'ru'));
      box.append(pickList('bag.base', of.map((/** @type {any} */ b) => ({ el: wareTile(ctx, b, () => pickSheet(ctx, rec, b.id)), n: b.n })), { findCls: 'bg-find' }));
    },
  });
}
