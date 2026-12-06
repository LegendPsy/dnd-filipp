// @ts-check
// «Когда срабатывает» (Act.when, Spell.when) и условия умения к конкретному событию боя (тред Б1+Б2, карта механик К1).
//
// Чистые помощники без действий: какие слова dict.TRIGGERS подходят к событию, подходит ли условие умения `if`
// к этой атаке, и что спросить у игрока словами, если ядро само знать не может («цель — нежить?»).
// Ими пользуются offers.js («что можно сейчас») и attack с добавками («после попадания»).

import * as D from '../format/dict.js';
import { parseToken, rollToken, ROLL_WORDS } from './mods.js';

/** Виды урона «стихии» для слова damage-elemental (Поглощение стихий): звук, кислота, огонь, холод, электричество. */
export const ELEMENTAL = ['acid', 'cold', 'fire', 'elec', 'snd'];

/**
 * Событие боя, к которому ищут ответ.
 * @typedef {Object} FightEvent
 * @property {string} t           слово из dict.TRIGGERS: hit, attacked, damage, my-hit, miss, attack, fail-save, zero, see-cast …
 * @property {string} [with]      (my-hit, attack, miss) какой атакой героя: id из листа (attacks[].with или uid)
 * @property {boolean} [crit]     (my-hit) критическое попадание
 * @property {string[]} [atk]     (hit, attacked, missed-me) вид чужой атаки, если игрок его знает: melee, ranged, weapon, spell
 * @property {string} [type]      (damage) вид урона
 * @property {number} [n]         (damage) сколько урона
 */

/** Слова «когда» умения или заклинания списком. @param {any} raw @returns {string[]} */
export function whenOf(raw) {
  return /** @type {string[]} */ ([]).concat(raw?.when ?? []);
}

/**
 * Какие слова TRIGGERS подходят к событию. Одно событие бывает сразу несколькими словами:
 * попадание рукопашной — и «hit», и «hit-melee»; урон огнём — и «damage», и «damage-elemental»; крит — и «my-hit», и «crit».
 * @param {FightEvent} ev @param {Set<string>} [atk] вид атаки (для своей атаки — из листа)
 * @returns {Set<string>}
 */
export function triggersOf(ev, atk) {
  const set = new Set([ev.t]);
  const kind = atk || new Set(ev.atk || []);
  if (ev.t === 'hit' && kind.has('melee')) set.add('hit-melee');
  if (ev.t === 'damage' && ev.type && ELEMENTAL.includes(ev.type)) set.add('damage-elemental');
  if (ev.t === 'my-hit' && ev.crit) set.add('crit');
  if (ev.t === 'miss' && kind.has('spell')) set.add('spell-miss');
  return set;
}

/** Подходит ли умение к словам события. @param {any} raw @param {Set<string>} trig */
export function whenFits(raw, trig) {
  return whenOf(raw).some((w) => trig.has(w));
}

/**
 * Что известно о броске атаки из строки листа (attacks[] или облик): для слов условия «бросок».
 * Знаем всё: full = true. Для чужой атаки (по герою попали) знаем только то, что сказал игрок (atk).
 * @param {any} row строка атаки листа
 * @returns {import('./mods.js').RollCtx & {full?: boolean}}
 */
export function rowCtx(row) {
  if (row.kind === 'spell') {
    return {
      full: true, atk: new Set(['spell', row.range].filter(Boolean)), weapon: new Set(), spell: true, spellId: row.with,
      cls: row.cls, lvl: row.lvl, type: [row.t].flat(),
    };
  }
  const atk = new Set(['weapon', row.range].filter(Boolean));
  if (row.kind === 'unarmed') atk.add('unarmed');
  return { full: true, atk, weapon: new Set(row.props || []), ab: row.ab, prof: !!row.prof, type: [row.t].flat(), spell: false };
}

/** Какое поле RollCtx отвечает за слово условия (чтобы понять, знаем ли мы его). */
const FIELD = /** @type {Record<string, string>} */ ({
  atk: 'atk', weapon: 'weapon', ab: 'ab', spell: 'spell', cls: 'cls', lvl: 'lvl', cantrip: 'lvl', school: 'school',
  type: 'type', prof: 'prof', has: 'has', time: 'time', pay: 'alt',
});

/**
 * Подходит ли условие умения к этой атаке или событию.
 * Слова «состояние» здесь не смотрятся: их уже решил лист (acts[].ok). Слова «бросок» сверяются с ctx,
 * а если ctx их не знает (чужая атака без подробностей), становятся вопросом. Слова «спросить» — всегда вопрос.
 * @param {string|undefined} cond условие после подстановок
 * @param {import('./mods.js').RollCtx & {full?: boolean}} ctx
 * @returns {{ok: boolean, ask: string[], bad: string[], roll: string[]}} ok — не противоречит; ask — что спросить; bad — что не подошло;
 *   roll — все слова «бросок» условия (для подсказки «нужна рукопашная атака оружием»)
 */
export function fitIf(cond, ctx) {
  /** @type {{ok: boolean, ask: string[], bad: string[], roll: string[]}} */
  const out = { ok: true, ask: [], bad: [], roll: [] };
  if (!cond) return out;
  for (const raw of cond.split(' & ')) {
    const t = parseToken(raw);
    const rule = D.IF[t.key];
    if (!rule) continue;
    if (rule.kind === 'ask') {
      out.ask.push(raw.trim());
      continue;
    }
    if (!ROLL_WORDS.has(t.key)) continue;
    out.roll.push(raw.trim());
    const field = FIELD[t.key];
    const known = ctx.full || (field !== undefined && /** @type {any} */ (ctx)[field] !== undefined);
    if (!known) {
      out.ask.push(raw.trim());
      continue;
    }
    if (!rollToken(t, ctx)) {
      out.ok = false;
      out.bad.push(raw.trim());
    }
  }
  return out;
}

const ATK_WORDS = /** @type {Record<string, string>} */ ({
  melee: 'рукопашная', ranged: 'дальнобойная', weapon: 'оружием', spell: 'заклинанием', unarmed: 'безоружный удар',
});
const PROP_WORDS = /** @type {Record<string, string>} */ ({
  finesse: 'фехтовальное оружие', ammunition: 'стрелковое оружие (лук, арбалет, праща)', thrown: 'метательное оружие',
  heavy: 'тяжёлое оружие', light: 'лёгкое оружие', reach: 'оружие с досягаемостью', 'two-handed': 'двуручное оружие', versatile: 'универсальное оружие',
});
const ITEM_WORDS = /** @type {Record<string, string>} */ ({
  magic: 'волшебной вещью', infused: 'вещью с вашим вливанием', alchemist: 'через инструменты алхимика', pact: 'оружием договора',
});

/**
 * Несколько слов условия словами; слова о виде атаки складываются в одно: 'atk:melee', 'atk:weapon' → «рукопашная атака оружием».
 * @param {string[]} list @returns {string[]}
 */
export function condsText(list) {
  const atk = list.map(parseToken).filter((t) => t.key === 'atk' && !t.neg && t.vals.length === 1);
  const rest = list.filter((raw) => !atk.some((t) => raw.trim() === `atk:${t.val}`));
  if (!atk.length) return rest.map(condText);
  const has = (/** @type {string} */ v) => atk.some((t) => t.val === v);
  let phrase;
  if (has('unarmed')) phrase = 'безоружный удар';
  else {
    const adj = has('melee') ? 'рукопашная ' : has('ranged') ? 'дальнобойная ' : '';
    const how = has('weapon') ? ' оружием' : has('spell') ? ' заклинанием' : '';
    phrase = `${adj}атака${how}`;
  }
  return [phrase, ...rest.map(condText)];
}

/** Имя слова TAGS или вида существа. @param {string} v */
function tagName(v) {
  const ct = /** @type {Record<string, string>} */ (D.CREATURE_TYPES)[v];
  if (ct) return ct.toLowerCase();
  const sz = /** @type {Record<string, string>} */ (D.SIZES)[v];
  if (sz) return sz.toLowerCase();
  return D.TAGS[v] || v;
}

/**
 * Слово условия — по-русски, как вопрос игроку или как подсказка «только к …».
 * @param {string} raw одно слово условия ('target:undead|fiend', 'atk:melee', 'near:5')
 */
export function condText(raw) {
  const t = parseToken(raw);
  const not = t.neg ? 'не ' : '';
  const or = (/** @type {(v:string) => string} */ f) => t.vals.map(f).join(' или ');
  switch (t.key) {
    case 'atk': return t.vals.length === 1 && t.val === 'unarmed' ? `${not}безоружный удар` : `${not}атака: ${or((v) => ATK_WORDS[v] || v)}`;
    case 'weapon': return `${not}${or((v) => PROP_WORDS[v] || v)}`;
    case 'target': return `цель — ${not}${or(tagName)}`;
    case 'near': return `в ${t.val} футах`;
    case 'item': return `${not}${or((v) => ITEM_WORDS[v] || v)}`;
    case 'vs': return `против: ${or(tagName)}`;
    case 'light': return `свет: ${or((v) => ({ bright: 'яркий', dim: 'тусклый', dark: 'темнота', sun: 'солнечный' })[v] || v)}`;
    case 'type': return `урон: ${or((v) => (D.DAMAGE[v] || v).toLowerCase())}`;
    case 'lvl': return t.neg ? 'заговор или не заклинание' : `заклинание ${t.val} круга и выше`;
    case 'cantrip': return `${not}заговор`;
    case 'spell': return t.neg ? 'не заклинание' : 'заклинание';
    case 'moved': return t.val === 'none' ? 'в этот ход не перемещались' : 'в этот ход прошли не больше половины скорости';
    case 'ally': return 'рядом с целью ваш союзник';
  }
  return `${not}${D.IF[t.key]?.n || raw}`;
}
