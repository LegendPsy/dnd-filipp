// Одно место, где ищется описание чего угодно: умения, действия, варианта выбора, заклинания, вещи,
// языка, вида урона. Окна не ищут тексты сами, а спрашивают здесь, поэтому у одной вещи один текст везде.
// Проверка tests/rules/describe-all.test.js обходит все правила и падает, если чему-то нечего показать.

import { featTexts, featText, optionTexts, conditionTexts } from './features/index.js';
import { raceTexts, raceFeatText } from './races/index.js';
import { backgroundTexts } from './backgrounds/index.js';
import { charFeatTexts } from './feats/index.js';
import { spellTexts } from './spells/index.js';
import { itemText } from './items/index.js';
import { abilityTexts, skillTexts } from './rolls.js';
import { langTexts, damageTexts, sizeTexts, commonTexts, classAboutTexts, landTerrainTexts, vehicleTexts } from './words.js';
import { pickTexts } from './picks.js';

/** @typedef {{s: string, f?: string, up?: string}} Text */

const ABILITY_N = { str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
/** Навык → характеристика (как в engine/format/dict.js SKILLS). */
const SKILL_AB = {
  athletics: 'str', acrobatics: 'dex', sleight: 'dex', stealth: 'dex', arcana: 'int', history: 'int', investigation: 'int',
  nature: 'int', religion: 'int', animals: 'wis', insight: 'wis', medicine: 'wis', perception: 'wis', survival: 'wis',
  deception: 'cha', intimidation: 'cha', performance: 'cha', persuasion: 'cha',
};

/** @param {string} id @returns {Text|undefined} */
const skillText = (id) => {
  const s = /** @type {Record<string,string>} */ (skillTexts)[id];
  const ab = /** @type {Record<string,string>} */ (SKILL_AB)[id];
  return s ? { s, f: `${s}\nХарактеристика навыка: ${/** @type {Record<string,string>} */ (ABILITY_N)[ab]}.` } : undefined;
};
/** @param {string} id @returns {Text|undefined} */
const abilityText = (id) => {
  const a = abilityTexts[id];
  return a ? { s: a.lead, f: `${a.lead}\nПроверка: ${a.chk}\nСпасбросок: ${a.sv}` } : undefined;
};

/** Источники «по id», от самого точного к общему. @type {Array<(id: string) => Text|undefined>} */
const BY_ID = [
  (id) => optionTexts[id] || landTerrainTexts[id],
  (id) => charFeatTexts[id],
  (id) => backgroundTexts[id],
  (id) => featTexts[id],
  (id) => commonTexts[id] || classAboutTexts[id],
  (id) => raceTexts[id],
  (id) => spellTexts[id],
  (id) => itemText(id) || vehicleTexts[id],
  (id) => conditionTexts[id],
  (id) => skillText(id) || abilityText(id),
  (id) => langTexts[id] || damageTexts[id] || sizeTexts[id],
];

/** Текст по одному id из любого источника. @param {string|undefined} id @returns {Text|undefined} */
export const anyText = (id) => {
  if (!id) return undefined;
  for (const get of BY_ID) { const t = get(id); if (t) return t; }
  return undefined;
};

/**
 * Текст варианта, id которого составной: «выбор-навык», «черта-класс», «выбор-оружие».
 * Отрезаем слова слева, пока остаток не найдётся (самый длинный хвост первым).
 * @param {string} id @returns {Text|undefined}
 */
const tailText = (id) => {
  const parts = id.split('-');
  for (let i = 1; i < parts.length; i++) {
    const tail = parts.slice(i).join('-');
    const t = skillText(tail) || abilityText(tail) || classAboutTexts[tail] || sizeTexts[tail] || itemText(tail) || vehicleTexts[tail] || langTexts[tail];
    if (t) return t;
  }
  return undefined;
};

/** Вариант выбора, когда известен только его id: ищем запись «любой выбор/id». @param {string} id @returns {Text|undefined} */
const bySuffix = (id) => {
  const end = '/' + id;
  for (const src of [featTexts, raceTexts, pickTexts]) {
    const k = Object.keys(src).find((x) => x.endsWith(end));
    if (k) return src[k];
  }
  return undefined;
};

/**
 * Описание умения героя (список feats из derive, новые умения уровня, шторка «Особенности»).
 * @param {{id: string, kind?: string, from?: string, cls?: string, ch?: string}} f
 * @returns {Text|undefined}
 */
export const featureText = (f) => {
  const { id, kind, from, cls, ch } = f;
  if (ch && pickTexts[`${ch}/${id}`]) return pickTexts[`${ch}/${id}`];
  switch (kind) {
    case 'race': return raceFeatText(String(from || '').split('/')[0], id) || anyText(id);
    case 'bg': return backgroundTexts[id] || anyText(id);
    case 'feat': return charFeatTexts[id] || anyText(id);
    case 'common': return commonTexts[id] || anyText(id);
    case 'option': return optionTexts[id] || landTerrainTexts[id] || (ch ? pickText(ch, { id }) : undefined) || featText(id, cls) || anyText(id) || bySuffix(id) || tailText(id);
    default: return (cls && featText(id, cls)) || (from && featText(id, from)) || featText(id) || anyText(id);
  }
};

/**
 * Описание действия (кнопки боя, призыва, шторки умений): своё, иначе текст хозяина.
 * @param {{id: string, note?: string, spell?: string, src?: {kind?: string, id?: string, cls?: string}}} a
 * @returns {Text|undefined}
 */
export const actText = (a) => {
  const src = a.src || {};
  const cls = src.cls;
  // у расы, черты и вещи свой текст раньше классовых: одинаковый id у расы и у класса значит разное («Перевёртыш» расы и волшебника)
  const home = a.spell ? undefined : src.kind === 'race' ? raceFeatText(String(src.id || '').split('/')[0], a.id) : src.kind === 'feat' ? charFeatTexts[a.id] || charFeatTexts[src.id || ''] : undefined;
  const own = home || (cls && featText(a.id, cls)) || featText(a.id, src.id) || optionTexts[a.id] || charFeatTexts[a.id];
  if (own) return own;
  if (a.spell && spellTexts[a.spell]) return spellTexts[a.spell];
  switch (src.kind) {
    case 'spell': return spellTexts[src.id || ''] || spellTexts[a.id];
    case 'item': return itemText(src.id || '') || vehicleTexts[src.id || ''];
    case 'race': return raceFeatText(String(src.id || '').split('/')[0], a.id) || raceTexts[src.id || ''];
    case 'bg': return backgroundTexts[a.id] || backgroundTexts[src.id || ''];
    case 'feat': return charFeatTexts[src.id || ''];
    default: break;
  }
  return anyText(a.id) || (src.id ? featureText({ id: src.id, kind: src.kind, cls }) || bySuffix(src.id) : undefined) || (a.note ? { s: a.note } : undefined);
};

/** Числа, которые в описаниях пишут словами: «дважды», «втрое», «четырьмя». @type {Record<string, RegExp>} */
const NUM_WORDS = {
  0: /нол|нул|нет|не /, 1: /один|одн|перв|раз|ещ/, 2: /дв[аеу]|втор|удво|вдвое/, 3: /тр[иёе]/, 4: /четыр/, 5: /пят/, 6: /шест/, 7: /сем|недел/, 8: /вос/, 9: /девят/, 10: /десят/, 24: /сут|день/,
};
/** Стоит ли в описании каждое число пояснения: «с 17 уровня», «Сл 15», «1к6». @param {string} note @param {string} text */
const numsIn = (note, text) => {
  const t = text.toLowerCase();
  return [...note.toLowerCase().matchAll(/\d+(?:к\d+)?/g)].every(([x]) => t.includes(x) || NUM_WORDS[x]?.test(t) || (x.startsWith('1к') && t.includes(x.slice(1))));
};

/**
 * Что делает именно эта кнопка: её пояснение из правил (note). Нужно окну, когда описание одно на несколько кнопок («Посох силы»)
 * или в описании нет числа, которое стоит в пояснении. В остальном описание полнее, и повторять за ним нечего: пустая строка.
 * @param {any} a умение листа @param {string|undefined} note его пояснение в правилах @param {any[]} acts умения того же листа
 * @param {(a: any) => Text|undefined} [textOf] откуда описание: у записи набора бывают свои слова (engine/ui/texts.js)
 * @returns {string}
 */
export const actLine = (a, note, acts, textOf = actText) => {
  if (!note || a.spell) return '';
  const all = (/** @type {any} */ x) => { const t = textOf(x); return t?.f || t?.s || ''; }, text = all(a);
  const kin = acts.some((x) => x.id !== a.id && !x.spell && x.src?.kind === a.src?.kind && x.src?.id === a.src?.id && all(x) === text);
  if (text === note || (text && !kin && numsIn(note, `${text} ${textOf(a)?.up || ''}`))) return '';
  return `${note[0].toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}`;
};

/**
 * Коротко и полностью одним списком строк. У вариантов выбора полный текст сам начинается с короткого (picks.js): дважды его не пишем.
 * @param {{s?: string, f?: string}|undefined} t @returns {string[]}
 */
export const sayLines = (t) => /** @type {string[]} */ ([t?.s && t.f?.startsWith(t.s) ? '' : t?.s, t?.f].filter(Boolean));

/**
 * Описание варианта в выборе (создание героя, рост уровня).
 * @param {string} choiceId id выбора (choose[].id)
 * @param {{id: string, lvl?: number}} o вариант
 * @param {any} [from] из чего выбирают (choose[].from). Язык и навык берут свой текст сразу: у «великаньего» языка, пути
 *   Великана и народа великанов одно имя в правилах, и по одному имени под языком встал бы чужой текст
 * @returns {Text|undefined}
 */
export const pickText = (choiceId, o, from) => {
  const id = o.id;
  if (from?.langs && langTexts[id]) return langTexts[id];
  if (from?.skills && skillText(id)) return skillText(id);
  if (o.lvl !== undefined && spellTexts[id]) return spellTexts[id];
  return pickTexts[`${choiceId}/${id}`]
    || featTexts[`${choiceId}/${id}`]
    || raceTexts[`${choiceId}/${id}`]
    || bySuffix(id)
    || anyText(id)
    || tailText(id);
};
