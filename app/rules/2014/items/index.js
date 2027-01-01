// Обычное снаряжение редакции 2014 как данные (тред E4): оружие, доспехи, снаряжение, инструменты, наборы.
// Этап И1: волшебные вещи всех книг 2014 (magic.js), сокровища (treasure.js), обычные вещи других книг (gear-more.js).

import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';
import { magicItems } from './magic.js';
import { treasure } from './treasure.js';
import { gearMore } from './gear-more.js';
import { USE } from './use.js';
import { CURSE, PROPS } from './special.js';
import { BUTTONS } from './buttons.js';
import { campaignItems } from './campaign.js';
import { MORE } from './more.js';
import { LAST } from './last.js';
import { BOXES } from './boxes.js';
import { FIX } from './fix.js';
import { withRolls } from './rolls.js';
import { ADV } from './adv.js';
import { ANSWERS } from './answers.js';
import { DMG } from './check-dmg.js';
import { BOOKS } from './check-books.js';
import { GEAR } from './check-gear.js';
import { ADVENTURES } from './check-adv.js';
import { KIN } from './check-kin.js';
import { PROMISE } from './check-promise.js';
import { firearms } from './firearms.js';
import { mounts } from './mounts.js';
import { magicMore } from './magic-more.js';
import { runedItems } from './runed.js';
import { trinketTables } from './trinket-tables.js';

/**
 * Расходники (этап И8): действия «выпить», «прочесть», «применить» из use.js ложатся на записи вещей. Зелье, свиток или боеприпас,
 * которому особого действия не писали, получает общую кнопку «Использовать»: штука уходит, а что вещь делает, мастер решает по описанию.
 * @param {any[]} list @returns {any[]}
 */
const withUse = (list) => list.map((it) => {
  if (it.sp && it.acts) return it;   // свиток книги приключения: заклинание уже записано, кнопка готова (campaign.js)
  const u = USE[it.id];
  if (u) return { ...it, ...u };
  // выстрел — часть атаки, а не действие
  if (it.cat === 'ammo') return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Выстрелить', cost: 'free', pay: [{ item: 1 }], note: 'кладёте на тетиву именно этот: следующая атака его и выпустит. Обычные боеприпасы уходят сами с каждой атакой' }] };
  if (it.cat === 'potion' || it.cat === 'scroll') {
    return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Использовать', cost: 'action', pay: [{ item: 1 }], note: 'что вещь делает, сказано в её описании; мастер решает остальное' }] };
  }
  return it;
});

/**
 * Вещи, которые раньше работали «только текстом» (этап И13): изменения листа, основа «оружие +1», оружейные числа и кнопки из more.js.
 * Изменения и кнопки дописываются к тому, что уже есть у вещи.
 * @param {any[]} list @returns {any[]}
 */
const withMore = (list) => list.map((it) => {
  const m = MORE[it.id];
  if (!m) return it;
  const out = { ...it };
  if (m.mods) out.mods = [...(it.mods || []), ...m.mods];
  if (m.acts) out.acts = [...(it.acts || []), ...m.acts];
  for (const k of /** @type {const} */ (['when', 'base', 'cat', 'weapon'])) if (m[k] !== undefined) out[k] = m[k];
  if (!out.when && (out.mods || out.acts)) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
  return out;
});

/**
 * Последние вещи без механики (этап И15, last.js): как withMore, плюс заряды (поле charges ложится в magic.charges)
 * и base: null — у вещи своё оружие, основу выбирать не нужно.
 * @param {any[]} list @returns {any[]}
 */
const withLast = (list) => list.map((it) => {
  const m = LAST[it.id];
  if (!m) return it;
  const out = { ...it };
  if (m.mods) out.mods = [...(it.mods || []), ...m.mods];
  if (m.acts) out.acts = [...(it.acts || []), ...m.acts];
  for (const k of /** @type {const} */ (['when', 'cat', 'weapon'])) if (m[k] !== undefined) out[k] = m[k];
  if (m.base === null) delete out.base;
  else if (m.base !== undefined) out.base = m.base;
  if (m.charges) out.magic = { ...(it.magic || {}), charges: { ...(it.magic?.charges || {}), ...m.charges } };
  if (!out.when && (out.mods || out.acts)) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
  return out;
});

/**
 * Проклятые и особые вещи (этап И9): проклятие подробно (CURSE) вместо простого curse: true; изменения проклятия уходят из mods вещи
 * (доспех уязвимости: уязвимость — проклятие, сопротивление — сама вещь); свойства на зарядах (PROPS) — к действиям вещи.
 * @param {any[]} list @returns {any[]}
 */
const withSpecial = (list) => list.map((it) => {
  const cu = CURSE[it.id];
  const pr = PROPS[it.id];
  const bt = BUTTONS[it.id];
  if (!cu && !pr && !bt) return it;
  const out = { ...it };
  if (cu) {
    if (!it.curse) throw new Error(`special.js: у вещи ${it.id} нет проклятия в базе`);
    out.curse = cu;
    const keys = new Set((cu.mods || []).map((/** @type {any} */ m) => m.k));
    if (it.mods && keys.size) {
      out.mods = it.mods.filter((/** @type {any} */ m) => !keys.has(m.k));
      if (!out.mods.length) { delete out.mods; if (!out.acts) delete out.when; }
    }
  }
  if (pr) {
    out.acts = [...(it.acts || []), ...pr.acts];
    if (!out.when) out.when = pr.when || (['staff', 'wand', 'rod', 'weapon'].includes(it.cat) ? 'held' : 'worn');
  }
  if (bt) {
    out.acts = [...(out.acts || []), ...bt.acts];
    if (!out.when) out.when = bt.when;
  }
  return out;
});

/**
 * Вместилища (boxes.js): рюкзак, мешок, сумка хранения — поле box, во что можно класть вещи.
 * @param {any[]} list @returns {any[]}
 */
const withBox = (list) => list.map((it) => (BOXES[it.id] ? { ...it, box: BOXES[it.id] } : it));

/**
 * Преимущество от вещей (adv.js): изменения листа, новые кнопки и дописки к готовым кнопкам (eff, note).
 * Идёт после withSpecial и withUse, чтобы дописать и к их кнопкам (зелья, свойства на зарядах).
 * @param {any[]} list @returns {any[]}
 */
const withAdv = (list) => list.map((it) => {
  const a = ADV[it.id];
  if (!a) return it;
  const out = { ...it };
  let mods = [...(it.mods || [])];
  if (a.drop) mods = mods.filter((/** @type {any} */ m) => !a.drop?.includes(m.k));
  if (a.mods) mods = [...mods, ...a.mods];
  if (mods.length) out.mods = mods; else delete out.mods;
  let acts = (it.acts || []).filter((/** @type {any} */ x) => !a.dropActs?.includes(x.id));
  if (a.patch) {
    for (const id of Object.keys(a.patch)) if (!acts.some((/** @type {any} */ x) => x.id === id)) throw new Error(`adv.js: у вещи ${it.id} нет кнопки ${id}`);
    acts = acts.map((/** @type {any} */ x) => {
      const p = a.patch?.[x.id];
      if (!p) return x;
      const eff = p.eff ? { ...(x.eff || {}), ...p.eff, mods: [...(x.eff?.mods || []), ...(p.eff.mods || [])] } : x.eff;
      return { ...x, ...(eff ? { eff } : {}), ...(p.note ? { note: p.note } : {}) };
    });
  }
  if (a.acts) acts = [...acts, ...a.acts];
  if (acts.length) out.acts = acts; else delete out.acts;
  if (a.when) out.when = a.when;
  else if (!out.when && (out.mods || out.acts)) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
  return out;
});

/**
 * Поправки данных после сверки с книгой (fix.js): неверные изменения листа и цена хода кнопок. Идёт последней перед бросками.
 * @param {any[]} list @returns {any[]}
 */
const withFix = (list) => list.map((it) => {
  const f = FIX[it.id];
  if (!f) return it;
  const out = { ...it };
  let mods = (it.mods || []).filter((/** @type {any} */ m) => !f.drop?.includes(m.k));
  if (f.mods) mods = [...mods, ...f.mods];
  if (mods.length) out.mods = mods; else delete out.mods;
  if (f.cost) {
    for (const id of Object.keys(f.cost)) if (!(it.acts || []).some((/** @type {any} */ x) => x.id === id)) throw new Error(`fix.js: у вещи ${it.id} нет кнопки ${id}`);
    out.acts = it.acts.map((/** @type {any} */ x) => (f.cost?.[x.id] ? { ...x, cost: f.cost[x.id] } : x));
  }
  // сверка «что к чему применимо» (2026-12-19): поля кнопок, новые кнопки, когда работает, оружие, кто настраивается
  if (f.act) {
    for (const id of Object.keys(f.act)) if (!(out.acts || []).some((/** @type {any} */ x) => x.id === id)) throw new Error(`fix.js: у вещи ${it.id} нет кнопки ${id}`);
    out.acts = out.acts.map((/** @type {any} */ x) => (f.act?.[x.id] ? { ...x, ...f.act[x.id] } : x));
  }
  if (f.acts) out.acts = [...(out.acts || []), ...f.acts];
  if (f.when) out.when = f.when;
  if (f.weapon) {
    out.weapon = f.weapon;
    delete out.base;
  }
  if (f.by !== undefined) out.magic = { ...out.magic, by: f.by };
  if (!out.when && (out.mods || out.acts)) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
  return out;
});

/**
 * Реакции и свойства «когда вы накладываете» (answers.js): поправки готовых кнопок и новые. undefined в поправке убирает поле.
 * @param {any[]} list @returns {any[]}
 */
const withAnswers = (list) => {
  const left = new Set(Object.keys(ANSWERS));
  const res = list.map((it) => {
    const f = ANSWERS[it.id];
    if (!f) return it;
    left.delete(it.id);
    const out = { ...it };
    for (const id of Object.keys(f.act || {})) if (!(it.acts || []).some((/** @type {any} */ x) => x.id === id)) throw new Error(`answers.js: у вещи ${it.id} нет кнопки ${id}`);
    const acts = (it.acts || []).map((/** @type {any} */ x) => (f.act?.[x.id] ? Object.fromEntries(Object.entries({ ...x, ...f.act[x.id] }).filter(([, v]) => v !== undefined)) : x));
    out.acts = [...acts, ...(f.acts || [])];
    if (f.charges) out.magic = { ...(it.magic || {}), charges: f.charges };
    if (f.when) out.when = f.when;
    if (!out.when) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
  });
  if (left.size) throw new Error(`answers.js: нет таких вещей: ${[...left].join(', ')}`);
  return res;
};

/**
 * Последняя сверка с книгой (check-dmg.js и такие же слои других книг): ложится поверх всего, и поверх бросков.
 * Поля записи: check-dmg.js. Ошибка, если вещи или кнопки нет.
 * @param {any[]} list @param {Record<string, any>} book @returns {any[]}
 */
const withCheck = (list, book) => {
  /** plus — дописать к эффекту кнопки, а не заменить его. @param {any} a */
  const withPlus = ({ plus, ...a }) => {
    if (!plus) return a;
    if (!a.eff) throw new Error(`сверка: у кнопки ${a.id} нет эффекта, дописывать не к чему`);
    return { ...a, eff: { ...a.eff, ...plus, ...(plus.mods ? { mods: [...(a.eff.mods || []), ...plus.mods] } : {}) } };
  };
  const left = new Set(Object.keys(book));
  const clean = (/** @type {any} */ o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const res = list.map((it) => {
    const f = book[it.id];
    if (!f) return it;
    left.delete(it.id);
    /** @type {any} */
    const out = { ...it };
    for (const k of f.drop || []) if (!(it.mods || []).some((/** @type {any} */ m) => m.k === k)) throw new Error(`сверка: у вещи ${it.id} нет изменения ${k}`);
    const mods = [...(it.mods || []).filter((/** @type {any} */ m) => !f.drop?.includes(m.k)), ...(f.mods || [])];
    if (mods.length) out.mods = mods; else delete out.mods;
    for (const id of [...Object.keys(f.act || {}), ...(f.dropActs || [])]) if (!(it.acts || []).some((/** @type {any} */ x) => x.id === id)) throw new Error(`сверка: у вещи ${it.id} нет кнопки ${id}`);
    const acts = [...(it.acts || []).filter((/** @type {any} */ x) => !f.dropActs?.includes(x.id)).map((/** @type {any} */ x) => (f.act?.[x.id] ? clean(withPlus({ ...x, ...f.act[x.id] })) : x)), ...(f.acts || [])];
    if (acts.length) out.acts = acts; else delete out.acts;
    for (const k of /** @type {const} */ (['when', 'base', 'cat', 'weapon', 'armor', 'contains', 'charges', 'lb', 'holds', 'inForm', 'near'])) if (f[k] === null) delete out[k]; else if (f[k] !== undefined) out[k] = f[k];
    if (f.magic) out.magic = clean({ ...it.magic, ...f.magic });
    if (f.curse) out.curse = { ...(it.curse === true ? {} : it.curse), ...f.curse };
    if (!out.mods && !out.acts) delete out.when;
    else if (!out.when) out.when = ['staff', 'wand', 'rod', 'weapon'].includes(out.cat) ? 'held' : 'worn';
    return out;
  });
  if (left.size) throw new Error(`сверка: нет таких вещей: ${[...left].join(', ')}`);
  return res;
};

/** Кому достаётся лишний урон: слово цели → «по кому». @type {Record<string, string>} */
const FOE = { aberration: 'аберрации', construct: 'конструкту', dragon: 'дракону', fiend: 'исчадию', giant: 'великану', good: 'доброму существу', human: 'человеку', plant: 'растению', undead: 'нежити' };
/**
 * Лишний урон оружия только по своей цели (Убийца драконов: +3к6 по дракону) игрок бросает кнопкой после попадания:
 * кого он ударил, приложение знает не всегда, а изменение с таким условием осталось бы словами.
 * @param {any[]} list @returns {any[]}
 */
const withFoeDice = (list) => list.map((it) => {
  if (!it.weapon && it.base?.cat !== 'weapon') return it;
  const mine = (it.mods || []).filter((/** @type {any} */ m) => /^dmg(\.dice)?\.weapon$/.test(m.k) && /target:/.test(m.if || ''));
  if (!mine.length) return it;
  const out = { ...it, acts: [...(it.acts || [])], mods: it.mods.filter((/** @type {any} */ m) => !mine.includes(m)) };
  for (const [i, m] of mine.entries()) {
    const [, not, words] = /** @type {RegExpExecArray} */ (/(!?)target:([\w|]+)/.exec(m.if));
    const who = words.split('|').map((w) => FOE[w]);
    if (who.some((w) => !w)) throw new Error(`лишний урон: у вещи ${it.id} цель ${words} без названия`);
    const thrown = /atk:throw/.test(m.if);
    out.acts.push({
      id: `${it.id}-foe${i ? i + 1 : ''}`, n: not ? 'Урон по живым' : `Урон по ${who.join(' или ')}`, cost: 'free', when: 'my-hit',
      if: /with:/.test(m.if) ? m.if : `with:${it.id} & ${m.if}`,
      dmg: [{ d: String(m.v), t: m.t ?? 'weapon' }],
      note: `${thrown ? 'метнули это оружие и попали' : 'попали этим оружием'} ${not ? `не по ${who.join(' и не по ')}` : `по ${who.join(' или ')}`}: добавьте этот урон`,
    });
  }
  if (!out.mods.length) delete out.mods;
  return out;
});

/** Обычное снаряжение книги игрока (E4) без вещей этапа И. @type {any[]} */
export const basicItems = withBox(withUse([...weapons, ...armor, ...gear, ...tools, ...packs]));

/**
 * Вещи шага 6 последней сверки: огнестрельное оружие, скакуны и повозки, волшебные вещи сетевых выпусков, таблицы безделушек.
 * Записаны сразу целиком, слои поправок им не нужны.
 * @type {any[]}
 */
const late = [...firearms, ...mounts, ...magicMore, ...runedItems, ...trinketTables];

/** @type {any[]} */
/** Кнопка «Выстрелить» у боеприпаса кладёт его на тетиву: следующая атака обычную стрелу не тратит (core/ammo.js). @param {any[]} list @returns {any[]} */
const withNock = (list) => list.map((it) => (it.cat !== 'ammo' || !it.acts ? it
  : { ...it, acts: it.acts.map((/** @type {any} */ a) => (a.id === `${it.id}-use` ? { ...a, nock: true } : a)) }));

export const items = [...withNock(withFoeDice([DMG, BOOKS, ADVENTURES, GEAR, KIN, PROMISE].reduce(withCheck, withRolls(withAnswers(withFix(withBox(withAdv(withSpecial(withUse([...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...withLast(withMore(magicItems)), ...campaignItems])))))))))), ...late];
