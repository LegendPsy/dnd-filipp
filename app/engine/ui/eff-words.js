// ЧТО ДАЁТ ЭФФЕКТ, СЛОВАМИ — одно место на всё приложение: подпись плитки (tile.js), усиления левой шторки (side.js) и окно
// «Действует сейчас» (now.js). Навык, характеристика и условие называются всегда: «преимущество на Скрытность», «преимущество
// на спасброски (против: яд)», а не «на проверки навыка» (находка ОЩ-44).
//
// effWords — только то, что меняет ваш следующий бросок (короткие слова для плитки);
// effSays  — всё, что эффект меняет на листе (окно «Действует сейчас»), с числом, посчитанным для этого героя.

import { effMods, NOW_MOD } from '../core/gather.js';
import { condText } from '../core/when.js';
import { SKILLS, DAMAGE, CONDITIONS, SIZES } from '../format/dict.js';

const AB_GEN = /** @type {Record<string, string>} */ ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
const AB_DAT = /** @type {Record<string, string>} */ ({ str: 'Силе', dex: 'Ловкости', con: 'Телосложению', int: 'Интеллекту', wis: 'Мудрости', cha: 'Харизме' });
const AB_NOM = /** @type {Record<string, string>} */ ({ str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' });

/** Склоняется первое слово навыка: «Ловкость рук», «Уход за животными». @param {string} id @param {(w: string) => string} f */
const skillIn = (id, f) => String(/** @type {any} */ (SKILLS)[id]?.n || 'навык').replace(/^\S+/, f);
/** «на Скрытность», «на Атлетику», «на Историю». @param {string} id */
export const skillAcc = (id) => skillIn(id, (w) => w.replace(/а$/, 'у').replace(/я$/, 'ю'));
/** «к Скрытности», «к Атлетике», «к Истории», «к Восприятию», «к Анализу». @param {string} id */
export const skillDat = (id) => skillIn(id, (w) => (/ь$/.test(w) ? w.replace(/ь$/, 'и') : /ия$/.test(w) ? w.replace(/я$/, 'и') : /а$/.test(w) ? w.replace(/а$/, 'е') : /е$/.test(w) ? w.replace(/е$/, 'ю') : w + 'у'));

/** Прибавка: «+4», «−2», «+1к4»; формулу без героя числом не сказать. @param {any} v */
function plus(v) {
  const s = String(v ?? '');
  if (/^-?\d+$/.test(s)) return Number(s) < 0 ? `−${s.slice(1)}` : `+${s}`;
  return /^-?\d*d\d+$/.test(s) ? `${s.startsWith('-') ? '−' : '+'}${s.replace('-', '').replace(/^1?d/, 'к').replace('d', 'к')}` : 'прибавка';
}

/** Условия, которые решает не лист, а то, что происходит за столом: их игроку и называем. */
const SAID_IF = /^!?(vs|target|near):(?!1$)/;
/** «(против: яд)». Условия о самом герое (доспех, облик, меч в руке) лист проверяет сам и здесь молчит. @param {string|undefined} cond */
function ifWords(cond) {
  const said = String(cond || '').split('&').map((x) => x.trim()).filter((x) => SAID_IF.test(x) && x !== 'vs:opportunity')
    // пояснение в скобках у слова правил — для игрока уже лишнее; «вы выдаёте себя за другого» — не «против чего»
    .map((x) => condText(x).replace(/\s*\([^)]*\)$/, '').replace(/^против: (?=вы )/, 'когда '));
  return said.length ? ` (${said.join(', ')})` : '';
}

const ROLLS = /** @type {Record<string, string>} */ ({ d20: 'следующий бросок к20', check: 'проверки', save: 'спасброски', init: 'инициативу', death: 'спасброски от смерти', attack: 'атаки', conc: 'спасброски концентрации' });

/** Преимущество и помеха: что за бросок. @param {string} k 'skill-stealth', 'save-str', 'check' */
function rollOf(k) {
  const r = /^([a-z0-9]+)(?:-([a-z-]+))?$/.exec(k);
  if (!r) return '';
  if (r[1] === 'skill') return r[2] ? skillAcc(r[2]) : ROLLS.check;
  return ROLLS[r[1]] ? `${ROLLS[r[1]]}${r[2] && AB_GEN[r[2]] ? ` ${AB_GEN[r[2]]}` : ''}` : '';
}

/** Изменение броска — словами (то, что решает ближайший бросок). @param {any} m */
function rollWords(m) {
  const k = String(m.k), v = plus(m.v);
  let r;
  if ((r = /^adv\.(.+)$/.exec(k)) && rollOf(r[1].replace('.', '-'))) return `преимущество на ${rollOf(r[1].replace('.', '-'))}`;
  if (/^luck\./.test(k)) return 'ещё один к20, берётся наибольший';
  if (/^fate\./.test(k)) return 'к20 заменяется числом знамения';
  if (/^roll\.min\./.test(k)) return `на к20 не меньше ${m.v}`;
  if (/^total\.min\./.test(k)) return 'итог не меньше значения характеристики';
  if ((r = /^skill\.(prof|exp|or)\.([a-z-]+)$/.exec(k))) return r[1] === 'exp' ? `двойной бонус мастерства к ${skillDat(r[2])}` : r[2] === 'any' ? 'владение навыком на выбор' : `владение навыком «${/** @type {any} */ (SKILLS)[r[2]]?.n || ''}»`;
  if ((r = /^(save|check)\.(all|[a-z]+)$/.exec(k))) return `${v} к ${r[1] === 'save' ? 'спасброскам' : 'проверкам'}${AB_GEN[r[2]] ? ` ${AB_GEN[r[2]]}` : ''}`;
  if ((r = /^skill\.([a-z-]+)$/.exec(k))) return `${v} к ${skillDat(r[1])}`;
  if (k === 'init') return `${v} к инициативе`;
  if ((r = /^ab\.([a-z]+)\.min$/.exec(k))) return `${AB_NOM[r[1]] || r[1]} не меньше ${m.v}`;
  if ((r = /^ab\.([a-z]+)$/.exec(k))) return `${v} к ${AB_DAT[r[1]] || r[1]}`;
  return '';
}

/** Остальное, что эффект меняет на листе. @param {any} m */
function sheetWords(m) {
  const k = String(m.k), v = plus(m.v), n = /^\d+$/.test(String(m.v)) ? Number(m.v) : null;
  let r;
  if (k === 'ac') return `${v} к КД`;
  if (k === 'dis.attacked') return /vs:opportunity/.test(String(m.if)) ? 'провоцированные атаки по вам с помехой' : 'атаки по вам с помехой';
  if (k === 'adv.attacked') return 'атаки по вам с преимуществом';
  if (k === 'noadv.attacked') return 'никто не атакует вас с преимуществом';
  if ((r = /^dis\.(.+)$/.exec(k)) && rollOf(r[1])) return `помеха на ${rollOf(r[1])}`;
  if (/^speed\.mul(\.walk)?$/.test(k)) return n === 0 ? 'скорость 0' : n === 2 ? 'скорость вдвое больше' : '';
  if (k === 'speed.walk.add') return `${v} к скорости`;
  if ((r = /^speed\.(fly|swim|climb)$/.exec(k))) return `${({ fly: 'полёт', swim: 'плавание', climb: 'лазание' })[r[1]]}${n ? ` ${n} футов` : ''}`;
  if (k === 'breathe.water') return 'дыхание под водой';
  if (k === 'size' && n) return 'вы становитесь крупнее на ступень';
  if (k === 'size' && m.v < 0) return 'вы становитесь мельче на ступень';
  if (k === 'size.min' && n !== null) return `размер не меньше, чем «${Object.values(SIZES)[n]}»`;
  if (k === 'no.action') return 'нельзя совершать действия';
  if (k === 'no.bonus') return 'нельзя совершать бонусные действия';
  if (k === 'no.reaction') return 'нельзя совершать реакции';
  if (k === 'no.opportunity') return 'нельзя совершать провоцированные атаки';
  if (k === 'no.cast') return 'нельзя накладывать заклинания';
  if (k === 'no.conc') return 'нельзя держать концентрацию';
  if (k === 'no.attack') return 'нельзя атаковать';
  if (k === 'no.speech') return 'нельзя говорить';
  if ((r = /^atk\.(all|weapon|ranged-weapon|melee-weapon)$/.exec(k))) return `${v} к броскам атаки`;
  if ((r = /^dmg\.(all|weapon|ranged-weapon|melee-weapon)$/.exec(k))) return `${v} к урону`;
  if (k === 'hp.max') return `${v} к максимуму хитов`;
  if ((r = /^cimm\.([a-z]+)$/.exec(k)) && /** @type {any} */ (CONDITIONS)[r[1]]) return `вам не грозит состояние «${/** @type {any} */ (CONDITIONS)[r[1]]}»`;
  return '';
}

/** Защиты одной строкой на род: «сопротивление: огонь, холод». @param {any[]} mods */
function guards(mods) {
  /** @type {string[]} */
  const out = [];
  for (const [key, word] of /** @type {const} */ ([['res', 'сопротивление'], ['imm', 'иммунитет'], ['vuln', 'уязвимость']])) {
    const by = new Map();
    for (const m of mods) {
      const r = new RegExp(`^${key}\\.([a-z]+)$`).exec(String(m.k));
      const n = r && (r[1] === 'all' ? 'любой урон' : String(DAMAGE[r[1]] || '').toLowerCase());
      if (n) { const c = ifWords(m.if); by.set(c, [...(by.get(c) || []), n]); }
    }
    // почти всё — короче назвать, чего нет: «любой урон, кроме психической энергии»
    for (const [c, list] of by) {
      const not = Object.values(DAMAGE).map((n) => String(n).toLowerCase()).filter((n) => !list.includes(n));
      out.push(`${word}: ${list.length > 6 && not.length < 4 ? `любой урон, кроме: ${not.join(', ')}` : list.join(', ')}${c}`);
    }
  }
  return out;
}

/** Изменения эффекта: общие и выбранного варианта; вариант не назван — всех. @param {any} eff @param {string} [way] */
function modsOf(eff, way) {
  const one = way !== undefined && (eff?.pick || []).find((/** @type {any} */ p) => p.id === way);
  return one ? [...(eff.mods || []), ...(one.mods || [])] : effMods(eff);
}

/** Слова, что стоят в конце фразы и складываются: навыки в одну фразу, характеристики — в другую. */
const TAILS = [Object.keys(SKILLS).map(skillAcc), Object.values(AB_GEN), Object.values(AB_DAT)];

/** «Преимущество на Обман и Убеждение», «+2 к спасброскам Силы и Телосложения» — одной фразой. @param {string[]} list */
function join(list) {
  /** @type {{t: string, head?: string, tails?: string[]}[]} */
  const out = [];
  for (const t of new Set(list.filter(Boolean))) {
    const tail = TAILS.flat().find((x) => t.endsWith(' ' + x));
    const head = tail && t.slice(0, -tail.length);
    const kin = head && out.find((x) => x.head === head && TAILS.some((g) => g.includes(tail) && g.includes(x.tails?.[0] || '')));
    if (kin) kin.tails?.push(tail);
    else out.push(head ? { t, head, tails: [tail] } : { t });
  }
  return out.map((x) => (x.tails && x.tails.length > 1 ? `${x.head}${x.tails.slice(0, -1).join(', ')} и ${x.tails[x.tails.length - 1]}` : x.t));
}

/** Много навыков на выбор (Астральный транс) — одной фразой, а не восемнадцатью. @param {any[]} mods */
const fold = (mods) => {
  const many = mods.filter((m) => /^skill\.prof\./.test(String(m.k)));
  return many.length > 2 ? [...mods.filter((m) => !many.includes(m)), { k: 'skill.prof.any' }] : mods;
};

/** Что эффект меняет в броске, без повторов: подпись плитки и усиления. @param {any} eff @returns {string[]} */
export const effWords = (eff) => join(fold(effMods(eff)).filter((m) => NOW_MOD.test(String(m.k)) || m.k === 'skill.prof.any').map(rollWords));

/**
 * Всё, что эффект даёт и чего лишает, по фразе на каждое.
 * @param {any} eff @param {{way?: string, val?: (m: any) => any}} [o] way — выбранный вариант; val — число этого героя вместо формулы
 * @returns {string[]}
 */
export function effSays(eff, o = {}) {
  const mods = fold(modsOf(eff, o.way)).map((m) => ({ ...m, ...(m.v !== undefined && o.val ? { v: o.val(m) } : {}) }));
  return [...join(mods.map((m) => { const w = rollWords(m) || sheetWords(m); return w && w + ifWords(m.if); })), ...guards(mods)];
}

/** Основа слова: «Скрытность» и «Скрытности» — одно. @param {string} w */
const stem = (w) => w.toLowerCase().replace(/ё/g, 'е').slice(0, Math.max(3, Math.min(6, w.length - 2)));
const DULL = new Set(['на', 'к', 'и', 'с', 'не', 'вас', 'вам', 'вы', 'по', 'никто', 'против', 'цель', 'нельзя', 'совершать', 'проверки', 'проверкам', 'футов', 'прибавка', 'сопротивление', 'иммунитет', 'любой']);

/**
 * Сказано ли это уже словами умения: каждое значимое слово и число фразы есть в тексте. Сомневаемся — говорим ещё раз.
 * @param {string} say @param {string} text
 */
export function saidIn(say, text) {
  const t = text.toLowerCase().replace(/ё/g, 'е');
  const words = say.replace(/[():«»,;]/g, ' ').split(/\s+/).filter((w) => w && !DULL.has(w.toLowerCase()));
  return words.length > 0 && words.every((w) => t.includes(/\d/.test(w) ? w : stem(w)));
}
