// @ts-check
// Изменения листа (Mod из формата A3): собрать все, что действуют на героя, и решить, когда какое работает.
//
// Каждое изменение приходит со своим «хозяином» (умение класса, раса, вещь, состояние, заклинание…),
// потому что формулы считаются от его уровня (clvl) и его выборов ($выбор.поле).
//
// Условие if делится на три вида слов (dict.IF):
//   «состояние» — ядро знает само прямо сейчас: какой доспех, щит, облик, концентрация, состояния, режимы;
//   «бросок»    — зависит от конкретного броска: оружие, вид атаки, заклинание, вид урона;
//   «спросить»  — ядро не знает (vs, near, light…): такое изменение никогда не применяется молча, оно
//                 уходит в подсказки листа (sheet.hints), экран покажет его словами.

import * as D from '../format/dict.js';
import { evaluate } from '../format/formula.js';
import { modRule } from '../format/check.js';

/**
 * Заряды записи вещи: у волшебной `magic.charges`, у обычной с батареей или обоймой — просто `charges: {max}`.
 * @param {any} rec @returns {any}
 */
export const chargesOf = (rec) => rec?.magic?.charges ?? rec?.charges;

/** Слова условий, которые зависят от конкретного броска. */
export const ROLL_WORDS = new Set(['weapon', 'mastery', 'atk', 'ab', 'spell', 'cls', 'lvl', 'cantrip', 'school', 'type', 'prof', 'has', 'time', 'pay', 'with', 'magic', 'bonus', 'skill', 'tool']);
/** Слова условий, которые ядро знает о герое прямо сейчас. */
export const STATE_WORDS = new Set(['armor', 'shield', 'wield', 'form', 'conc', 'hp', 'cond', 'act', 'mode', 'turn', 'see', 'paid']);

const PLACE = /\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?/g;

/** Подстановка: сама — первый ответ; any — любой из ответов (условия); each — все варианты строки (ключи). @typedef {((v: any) => any) & {any?: (v: any) => any, each?: (v: any) => any[]}} Subst */

/**
 * Подстановки «$выбор.поле» по ответам героя.
 * @param {any} rules собранные правила (makeRules)
 * @param {Map<string, string[]>} picked что герой выбрал (walkHero.picked и выборы при создании)
 */
export function makeSubst(rules, picked) {
  /**
   * Значение ссылки целиком: '$dragon-ancestry.area' → {shape:'cone', size:15}; '$elemental-adept-type' → 'fire'.
   * undefined — выбор ещё не сделан.
   * @param {string} choice @param {string} [field]
   */
  const ref = (choice, field) => {
    const got = picked.get(choice);
    if (!got || !got.length) return undefined;
    if (!field) return got[0];
    const c = rules.choices.get(choice)?.c;
    const opt = c?.from?.opts?.find((/** @type {any} */ o) => o.id === got[0]);
    return opt?.data?.[field];
  };
  /**
   * Подставить в строку. Возвращает null, если чего-то не хватает.
   * Если строка — ровно одна ссылка, возвращает значение как есть (объект, список).
   * @param {any} v
   * @returns {any}
   */
  const sub = (v) => {
    if (typeof v !== 'string' || !v.includes('$')) return v;
    const whole = /^\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?$/.exec(v);
    if (whole) return ref(whole[1], whole[2]) ?? null;
    let miss = false;
    const out = v.replace(PLACE, (_m, ch, field) => {
      const x = ref(ch, field);
      if (x === undefined || typeof x === 'object') {
        miss = true;
        return '';
      }
      return String(x);
    });
    return miss ? null : out;
  };
  /** Все ответы на выбор, а не только первый: выбрали два вида урона или взяли черту второй раз. @param {string} ch @param {string} [field] */
  const all = (ch, field) => {
    const opts = rules.choices.get(ch)?.c?.from?.opts;
    return (picked.get(ch) || []).map((id) => (field ? opts?.find((/** @type {any} */ o) => o.id === id)?.data?.[field] : id)).filter((x) => x !== undefined && typeof x !== 'object');
  };
  /** Условие: годится любой из ответов («Стихийный адепт», взятый дважды: 'type:fire|cold'). @param {any} v */
  const any = (v) => {
    if (typeof v !== 'string' || !v.includes('$')) return v;
    let miss = false;
    const out = v.replace(PLACE, (_m, ch, field) => {
      const list = all(ch, field);
      if (!list.length) miss = true;
      return list.join('|');
    });
    return miss ? null : out;
  };
  /** Ключ изменения: по одному на каждый ответ ('res.$вид' с двумя видами — два сопротивления). @param {any} v @returns {any[]} */
  const each = (v) => {
    const m = typeof v === 'string' ? /\$([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.([a-z_]+))?/.exec(v) : null;
    return m ? all(m[1], m[2]).flatMap((x) => each(v.replace(m[0], x))) : [v];
  };
  return { ref, sub: Object.assign(sub, { any, each }) };
}

/**
 * Хозяин изменения: откуда оно и от какого уровня считать.
 * @typedef {Object} Owner
 * @property {string} kind   class, subclass, option, feat, race, bg, common, item, cond, spell, act, armor, over
 * @property {string} id
 * @property {string} [cls]  класс-владелец (для clvl и col.*)
 * @property {string} [n]    имя для экрана «откуда»
 * @property {string} [ab]   характеристика заклинания, которое пришло не от класса (черта, раса): spell.mod, spell.dc, spell.atk считают от неё
 * @property {number} [slot] круг ячейки (эффект заклинания)
 * @property {number} [paid] сколько заплатили за эффект (переменная формул n: Заострённый клинок)
 * @property {number} [die]  кость запаса, которым платят (приём: кость превосходства)
 * @property {string} [uid]  вещь в сумке
 * @property {boolean} [once] эффект на один следующий бросок (Act.eff.once): пассивные числа не меняет
 * @property {string} [onUid] оружие, на котором лежит эффект (Магическое оружие): другим оно не помогает
 * @property {string} [type] вид урона, выбранный при накладывании (Стихийное оружие: для лишней кости с t списком)
 */

/**
 * Одно изменение у героя.
 * @typedef {Object} Entry
 * @property {string} k            ключ после подстановок
 * @property {any} v               величина (формула, число, строка) после подстановок
 * @property {string} op           способ сложения из dict.MODS
 * @property {Owner} src
 * @property {string[]} roll       слова условия, зависящие от броска (пусто — всегда)
 * @property {string[]} ask        слова условия, которые ядро не знает (непусто — только подсказка)
 * @property {string[]} hp         слова условия про хиты (проверяются после счёта хитов)
 * @property {string} [once]
 * @property {string} [if]         исходное условие (для подсказки)
 * @property {string|string[]} [t]  вид урона лишней кости (dmg.dice.*)
 * @property {string} [uid]         только этим оружием (src.onUid)
 */

/**
 * Разобрать одно слово условия.
 * @param {string} raw
 * @returns {{neg:boolean, key:string, val:string|undefined, vals:string[]}}
 */
export function parseToken(raw) {
  const t = raw.trim();
  const neg = t.startsWith('!');
  const body = neg ? t.slice(1) : t;
  const i = body.indexOf(':');
  const key = i < 0 ? body : body.slice(0, i);
  const val = i < 0 ? undefined : body.slice(i + 1);
  return { neg, key, val, vals: val === undefined ? [] : val.split('|') };
}

/**
 * Что ядро знает о герое прямо сейчас (для слов «состояние»).
 * @typedef {Object} StateCtx
 * @property {'none'|'light'|'medium'|'heavy'} armor
 * @property {boolean} shield
 * @property {Set<string>} wield     melee, ranged, one, two, none
 * @property {string} [form] чужое тело: wild, poly, shape (core/forms.js); нет — своё
 * @property {boolean} conc
 * @property {Set<string>} cond
 * @property {Set<string>} act       id действующих эффектов
 * @property {Set<string>} [did]     умения, которые только что применили (state.did): к ним можно «вместе с»
 * @property {Set<string>} [sum]     кто призван и рядом: вид существа и чем призван
 * @property {Set<string>} [have]    запасы, которые копят, где есть хоть один
 * @property {Set<string>} [spent]   запасы, из которых уже тратили
 * @property {Set<string>} [bag]     вещи, которые герой носит с собой
 * @property {Set<string>} [paid]    умения, чьими уже оплаченными ударами герой бьёт в этот ход (Шквал ударов); вне боя не знаем
 * @property {Record<string,string>} modes
 * @property {string|undefined} turn  own | other | не знаем
 * @property {number} [round]        какой раунд боя: turn:first — первый ход героя в бою, turn:round1 — весь первый раунд
 * @property {Set<string>} [see]     состояния, источник которых в поле зрения
 * @property {Set<string>} [own]     умения и варианты героя (own:pact-of-the-blade)
 * @property {Set<string>} [gear]    id вещей, которые сейчас работают на героя
 * @property {string} [align]        мировоззрение героя (код ALIGNMENTS); не записано — undefined
 * @property {Set<string>} [race]    раса героя и раса-разновидность (dwarf, dwarf-mark-of-warding)
 */

/**
 * Проверка одного слова «состояние». undefined — ядро сейчас не знает (тогда изменение уходит в подсказки).
 * @param {{neg:boolean, key:string, val:string|undefined, vals:string[]}} t @param {StateCtx} s
 * @returns {boolean|undefined}
 */
export function stateToken(t, s) {
  /** @type {boolean|undefined} */
  let ok;
  switch (t.key) {
    case 'armor':
      ok = t.vals.some((v) => (v === 'any' ? s.armor !== 'none' : s.armor === v));
      break;
    case 'shield': ok = s.shield; break;
    case 'wield': ok = t.vals.some((v) => s.wield.has(v)); break;
    case 'form': ok = !!s.form && t.vals.includes(String(s.form)); break;
    case 'conc': ok = s.conc; break;
    case 'cond': ok = t.vals.some((v) => s.cond.has(v)); break;
    case 'act': ok = t.vals.some((v) => s.act.has(v)); break;
    case 'did': ok = t.vals.some((v) => !!s.did?.has(v)); break;
    case 'sum': ok = t.vals.some((v) => !!s.sum?.has(v)); break;
    // вне боя ходов не считают: удар оплачен заклинанием, пока оно действует (Меткий удар 2024)
    case 'paid': ok = s.paid ? t.vals.some((v) => !!s.paid?.has(v)) : t.vals.some((v) => s.act.has(v)) || undefined; break;
    case 'have': ok = t.vals.some((v) => !!s.have?.has(v)); break;
    case 'unspent': ok = t.vals.some((v) => !s.spent?.has(v)); break;
    case 'bag': ok = t.vals.some((v) => !!s.bag?.has(v)); break;
    case 'mode': ok = t.vals.some((v) => {
      const [m, o] = v.split('=');
      return o === undefined ? m in s.modes : s.modes[m] === o;
    });
      break;
    case 'turn': ok = t.val === 'fight' ? s.turn !== undefined : s.turn === undefined ? undefined : t.vals.includes(s.turn) || ((s.round ?? 1) <= 1 && (t.vals.includes('round1') || (t.vals.includes('first') && s.turn === 'own') || (t.vals.includes('before') && s.round === 0))); break;
    case 'see': ok = t.vals.some((v) => !!s.see?.has(v)); break;
    case 'own': ok = t.vals.some((v) => !!s.own?.has(v)); break;
    case 'gear': ok = t.vals.some((v) => !!s.gear?.has(v)); break;
    case 'align': ok = s.align ? t.vals.includes(s.align) : undefined; break;
    case 'race': ok = s.race ? t.vals.some((v) => !!s.race?.has(v)) : undefined; break;
    default: return undefined;
  }
  return ok === undefined ? undefined : t.neg ? !ok : ok;
}

/**
 * Что известно о конкретном броске (для слов «бросок»).
 * @typedef {Object} RollCtx
 * @property {Set<string>} [atk]      melee, ranged, weapon, spell, unarmed
 * @property {Set<string>} [weapon]   свойства оружия
 * @property {string} [ab]
 * @property {string} [skill]         навык этой проверки
 * @property {boolean} [spell]        бросок от заклинания
 * @property {string} [spellId]
 * @property {string} [cls]
 * @property {number} [lvl]           круг заклинания
 * @property {string} [school]
 * @property {string[]} [type]        виды урона этого броска
 * @property {boolean} [prof]
 * @property {Set<string>} [has]      что есть у заклинания: save, atk, dmg …
 * @property {string} [time]
 * @property {boolean} [magic]        атака волшебным оружием
 * @property {boolean} [bonus]        у самого оружия есть своя прибавка к атаке или урону
 * @property {Record<string, boolean>} [item]  слова item:, о которых ядро знает само (pact — это оружие договора)
 * @property {boolean} [alt]          оплачено другим способом
 * @property {boolean} [gratis]       заклинание наложено бесплатным разом
 * @property {boolean} [slotted]      на заклинание потрачена ячейка
 * @property {string} [uid]           какое оружие из сумки: эффект на одном оружии (eff.weapon)
 * @property {string} [with]          чем атака: id вещи из сумки (with:<id> — «этой вещью»: удар посохом с зарядом)
 * @property {string} [tool]          проверка инструментом (id вещи), которым герой владеет
 * @property {string} [mastery]       свойство мастерства этого оружия, если герой его освоил (mastery:topple)
 * @property {string} [base]          основа волшебного оружия (with:longbow подходит и к «Оружию +1: длинный лук»)
 * @property {string} [foe]           по какой цели боя (state.foes): для слова foe:<эффект>
 * @property {Record<string, string[]>} [marks]  отметки героя: id эффекта → цели (foes.marksOf)
 * @property {{tags: string[], known: string[]}} [ftags]  что известно о цели боя для слов target: (foes.foeTags)
 */

/**
 * Проверка слова «бросок». Если о броске этого не знаем — не подходит.
 * @param {{neg:boolean, key:string, val:string|undefined, vals:string[]}} t @param {RollCtx} c
 */
export function rollToken(t, c) {
  /** @type {boolean} */
  let ok = false;
  switch (t.key) {
    case 'atk': ok = !!c.atk && t.vals.some((v) => c.atk?.has(v)); break;
    case 'weapon': ok = !!c.weapon && t.vals.some((v) => c.weapon?.has(v)); break;
    case 'mastery': ok = !!c.mastery && t.vals.includes(c.mastery); break;
    case 'ab': ok = !!c.ab && t.vals.includes(c.ab); break;
    case 'skill': ok = !!c.skill && t.vals.includes(c.skill); break;
    case 'tool': ok = !!c.tool; break;
    case 'spell': ok = t.val === undefined ? !!c.spell : !!c.spellId && t.vals.includes(c.spellId); break;
    case 'cls': ok = !!c.cls && t.vals.includes(c.cls); break;
    case 'lvl': ok = c.lvl !== undefined && c.lvl >= Number(t.val); break;
    case 'cantrip': ok = c.lvl === 0; break;
    case 'school': ok = !!c.school && t.vals.includes(c.school); break;
    case 'type': ok = !!c.type && c.type.length > 0 && c.type.every((x) => t.vals.includes(x)); break;
    case 'prof': ok = !!c.prof; break;
    case 'has': ok = !!c.has && t.vals.some((v) => c.has?.has(v)); break;
    case 'time': ok = !!c.time && t.vals.includes(c.time); break;
    case 'pay': ok = (t.vals.includes('alt') && !!c.alt) || (t.vals.includes('free') && !!c.gratis) || (t.vals.includes('slot') && !!c.slotted); break;
    case 'magic': ok = !!c.magic; break;
    case 'bonus': ok = !!c.bonus; break;
    case 'with': ok = (!!c.with && t.vals.includes(c.with)) || (!!c.base && t.vals.includes(c.base)); break;
  }
  return t.neg ? !ok : ok;
}

/**
 * Подходит ли изменение к броску.
 * @param {Entry} e @param {RollCtx} [c]
 */
export function fitsRoll(e, c = {}) {
  // эффект на одном оружии (Магическое оружие): другим оружием и ударом без оружия он не действует
  if (e.uid !== undefined && c.uid !== e.uid) return false;
  return e.roll.every((raw) => rollToken(parseToken(raw), c));
}

/**
 * Разложить условие изменения. null — изменение сейчас не действует (слово «состояние» ложно или ссылка не раскрылась).
 * @param {string|undefined} cond @param {StateCtx} s @param {Subst} sub
 * @returns {{roll:string[], ask:string[], hp:string[]}|null}
 */
export function splitIf(cond, s, sub) {
  /** @type {{roll:string[], ask:string[], hp:string[]}} */
  const out = { roll: [], ask: [], hp: [] };
  if (cond === undefined) return out;
  const full = (sub.any ?? sub)(cond);
  if (full === null || typeof full !== 'string') return null;
  for (const raw of full.split(' & ')) {
    const t = parseToken(raw);
    const rule = D.IF[t.key];
    if (!rule) return null;
    if (rule.kind === 'ask') {
      out.ask.push(raw.trim());
      continue;
    }
    if (t.key === 'hp') {
      out.hp.push(raw.trim());
      continue;
    }
    if (ROLL_WORDS.has(t.key)) {
      out.roll.push(raw.trim());
      continue;
    }
    const ok = stateToken(t, s);
    if (ok === false) return null;
    if (ok === undefined) out.ask.push(raw.trim());
  }
  return out;
}

/**
 * Сборщик изменений героя.
 */
export class ModBag {
  constructor() {
    /** @type {Entry[]} все, что действуют (и с условием броска) */
    this.all = [];
    /** @type {Entry[]} только подсказки: условие «спросить» */
    this.hints = [];
    /** @type {Map<string, Entry[]>} */
    this.byKey = new Map();
  }

  /** @param {Entry} e */
  push(e) {
    if (e.ask.length) {
      this.hints.push(e);
      return;
    }
    this.all.push(e);
    const list = this.byKey.get(e.k);
    if (list) list.push(e);
    else this.byKey.set(e.k, [e]);
  }

  /**
   * Изменения по ключу, которые действуют без условия броска (или подходят к броску c).
   * @param {string} k @param {RollCtx} [c] @param {(e:Entry) => boolean} [hpOk]
   */
  get(k, c, hpOk) {
    return (this.byKey.get(k) || []).filter((e) => (c ? fitsRoll(e, c) : e.roll.length === 0 && e.uid === undefined) && (!hpOk || hpOk(e)));
  }

  /**
   * Ключи, которые начинаются с приставки (например 'skill.prof.').
   * @param {string} prefix
   */
  keys(prefix) {
    return [...this.byKey.keys()].filter((k) => k.startsWith(prefix));
  }
}

/**
 * Вид урона умения: '$вид' с одним ответом — он сам, с двумя — список на выбор (Дар стойкости к стихиям).
 * @param {Subst} sub @param {any} t @returns {any}
 */
export function kindsOf(sub, t) {
  const l = typeof t === 'string' && sub.each ? sub.each(t) : [];
  return l.length > 1 ? l : sub(t);
}

/**
 * Посчитать величину изменения.
 * @param {Entry} e @param {(name:string) => number|undefined} vars
 * @returns {number}
 */
export function valueOf(e, vars) {
  if (typeof e.v === 'number') return e.v;
  if (typeof e.v === 'boolean') return e.v ? 1 : 0;
  if (e.v === undefined) return 1;
  return evaluate(e.v, vars);
}

/**
 * Превратить изменение правил в запись сборщика (подстановки, способ сложения, условие).
 * null — не действует.
 * @param {any} m @param {Owner} src @param {StateCtx} s @param {Subst} sub
 * @returns {Entry|null}
 */
export function toEntry(m, src, s, sub) {
  const k = sub(m.k);
  if (typeof k !== 'string') return null;
  const rule = modRule(k);
  if (!rule) return null;
  const parts = splitIf(m.if, s, sub);
  if (!parts) return null;
  const v = sub(m.v);
  if (v === null) return null;
  return { k, v, op: rule.op, src, roll: parts.roll, ask: parts.ask, hp: parts.hp, once: m.once, if: m.if, ...(m.t !== undefined ? { t: m.t } : {}), ...(src?.onUid !== undefined ? { uid: src.onUid } : {}) };
}

/** То же, но ответов на выбор в ключе может быть несколько: по записи на каждый. @param {any} m @param {Owner} src @param {StateCtx} s @param {Subst} sub @returns {Entry[]} */
export function toEntries(m, src, s, sub) {
  const keys = (sub.each ?? ((/** @type {any} */ v) => [v]))(m.k);
  return /** @type {Entry[]} */ (keys.map((/** @type {any} */ k) => toEntry(k === m.k ? m : { ...m, k }, src, s, sub)).filter(Boolean));
}

/** Каким заклинанием призван: для условий изменений призванного (sum.hp, sum.res). @param {any} rules @param {string} via @returns {RollCtx} */
export const sumCtx = (rules, via) => {
  const by = rules.acts.get(via)?.a;
  return { spell: true, spellId: by?.spell ?? by?.summon?.like ?? via };
};

/** Сопротивления, которые призванному даёт умение героя. @param {ModBag} bag @param {any} rules @param {string} via @param {(e:Entry) => boolean} [hpOk] @returns {string[]} */
export const sumRes = (bag, rules, via, hpOk) => Object.keys(D.DAMAGE).filter((t) => bag.get(`sum.res.${t}`, sumCtx(rules, via), hpOk).length);
