// @ts-check
// Общее для всех действий ядра (apply): копия героя, лист, события, отказ, броски и журнал бросков, время.
//
// Ядро чистое: герой на входе не меняется, случайность приходит снаружи (env.src — источник честного кубика),
// часы тоже (время в бою идёт ходами, вне боя — командами отдыха и «прошло время»).

import * as D from '../format/dict.js';
import { toDice, evaluate, FormulaError } from '../format/formula.js';
import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { derive, tierOf, attunedCount } from './derive.js';
import { rollInfo, modParts } from './rolls.js';
import { rollD20, rollDie, cryptoSource } from './dice.js';
import { makeSubst } from './mods.js';
import { breakConc, endAct } from './life.js';
import { giftRec } from './gifts.js';
import { mineRec, otherRec } from './onme.js';
import { bestCast } from './whose.js';
import { basicAct } from '../format/basic.js';

/** Сколько бросков держит журнал героя (hero.log). Экран показывает последние 7, переброс ищет здесь. */
export const LOG_MAX = 30;

/**
 * Отказ: команду нельзя выполнить. n — что сделать (завет 9: не «почему нельзя», а «что сделать»);
 * go — куда ведёт нажатие (команда или место экрана); need — чего не хватает в команде (экран спросит).
 */
export class Refuse extends Error {
  /**
   * @param {string} code
   * @param {string} n
   * @param {{go?: string, need?: {field: string, n: string, from?: any[], words?: Record<string, string>, spells?: boolean, sum?: number, max?: number, pay?: boolean, take?: boolean, dmg?: boolean, pick?: string, spell?: string, rest?: any[]}}} [more]
   */
  constructor(code, n, more = {}) {
    super(n);
    this.code = code;
    this.n = n;
    this.go = more.go;
    this.need = more.need;
  }
}

// ——— время ———

const UNIT_S = { round: 6, min: 60, h: 3600, d: 86400 };
const DUR = /^(?:upto )?(\d+) (round|min|h|d)$/;

/** Длительность в секундах; null — без отсчёта ('disp', 'special', 'inst', 'roll'). @param {string|undefined} dur */
export function durSecs(dur) {
  const m = typeof dur === 'string' ? DUR.exec(dur) : null;
  return m ? Number(m[1]) * UNIT_S[/** @type {'round'} */ (m[2])] : null;
}

/** Секунды обратно строкой: целые часы, минуты, иначе раунды. @param {number} s */
export function durText(s) {
  if (s % 3600 === 0) return `${s / 3600} h`;
  if (s % 60 === 0) return `${s / 60} min`;
  return `${Math.ceil(s / 6)} round`;
}

/** Где лежит запись действующего эффекта: заклинание, умение, вещь, общее действие. @param {any} rules @param {any} a */
export function actRec(rules, a) {
  if (a.src === 'spell') return mineRec(rules.spells.get(a.id), a);
  if (a.src === 'other') return a.spell ? otherRec(rules.spells.get(a.spell)) : a.gift ? giftRec(a, rules) : undefined;
  if (a.src === 'basic') return basicAct(rules, a.id);
  return rules.acts.get(a.id)?.a;
}

// ——— контекст одной команды ———

export class Ctx {
  /**
   * @param {any} hero @param {any} rules собранные правила (makeRules)
   * @param {{src?: import('./dice.js').Source32, now?: number}} env now — время нажатия (мс) для истории бросков; ядро само часов не смотрит
   */
  constructor(hero, rules, env) {
    this.rules = rules;
    /** @type {any} копия героя, её и меняют действия */
    this.h = structuredClone(hero);
    const st = this.h.state;
    st.hp = st.hp || { cur: 0, temp: 0 };
    /** @type {any[]} */
    this.events = [];
    /** @type {Record<string, any>} что экрану знать о результате (броски, выборы) */
    this.out = {};
    this.src = env.src || cryptoSource;
    /** Когда нажато (мс от экрана): пишется в журнал бросков для истории за сессию. @type {number|undefined} */
    this.now = Number.isFinite(env.now) ? env.now : undefined;
    /** @type {any} */
    this._sheet = null;
    /** @type {any} */
    this._subst = null;
    /** Наложение изнутри умения (палочка, «Дикий спутник») или волны дикой магии (surge): цена уже заплачена. @type {any} */
    this.viaAct = null;
    /** @type {any} «Условие»: идёт второе заклинание, его откладывают */
    this.hold = null;
    /** команда потратила действие или реакцию: конец эффектов end 'acted' */
    this.acted = false;
    /** то же, но и бонусное действие: конец эффектов end 'acted-any' */
    this.actedAny = false;
    /** команда потратила действие, в бою или вне его: конец эффектов endBy 'other-action' */
    this.deed = false;
    /** команда нанесла урон или вынудила к спасброску: конец эффектов end 'harm' */
    this.harm = false;
    /** команда нанесла урон другому: конец эффектов end 'my-dmg' */
    this.dealt = false;
    // идёт самое начало хода героя: «следующий ход» того, что сейчас кончается, — этот
    this.dawn = false;
    /** реакцией взято сопротивление этому урону (hook res-dmg) */
    this.resHit = false;
    /** реакцией урона нет совсем (hook void-dmg): сколько хитов вернётся @type {'none'|'half'|'all'|null} */
    this.voidHit = null;
    /** умение с less вызвано самой записью урона (hp.damage {by}), а не отдельной кнопкой */
    this.inDmg = false;
    /** Умение-переброс вызвано командой reroll (а не отдельной кнопкой): только так оно тратит цену. */
    this.viaReroll = false;
    /** @type {boolean} событие (попал, промахнулся) назвал экран: умение не спрашивает, была ли атака */
    this.moment = false;
    /** Вещь, у которой сейчас потрачен последний заряд: бросок к20 после действия (И4б). @type {string|undefined} */
    this.lastOf = undefined;
    /** Добавка после попадания (attack {add}): кости урона удваиваются на крите, урон «как у оружия» — вид оружия. @type {{crit: boolean, t?: string, die?: number|string, mod?: number, ab?: string, uid?: string, foe?: string}|null} */
    this.hit = null;
  }

  get st() {
    return this.h.state;
  }

  /** Лист героя прямо сейчас (пересчитывается после изменений). */
  sheet() {
    if (!this._sheet) this._sheet = derive(this.h, this.rules);
    return this._sheet;
  }

  /** Герой изменился: лист посчитать заново. */
  dirty() {
    this._sheet = null;
  }

  /** Подстановки «$выбор.поле» по ответам героя (mods.js, makeSubst). @returns {((v: any) => any) & {any: (v: any) => any, each: (v: any) => any[]}} */
  subst() {
    if (!this._subst) this._subst = makeSubst(this.rules, walkHero(this.h, this.rules, new Report()).picked).sub;
    return this._subst;
  }

  /** Событие для живой панели; пустые поля не пишутся. @param {string} t @param {Record<string, any>} [f] */
  emit(t, f = {}) {
    /** @type {Record<string, any>} */
    const ev = { t };
    for (const [k, v] of Object.entries(f)) if (v !== undefined) ev[k] = v;
    this.events.push(ev);
  }

  /** Проверка времени хода, которая идёт раньше вопросов игроку: ставят cast и use. @type {(() => void) | null} */
  early = null;

  /**
   * Отказ. @param {string} code @param {string} n что сделать
   * @param {{go?: string, need?: {field: string, n: string, from?: any[], words?: Record<string, string>, spells?: boolean, sum?: number, max?: number, pay?: boolean, take?: boolean, dmg?: boolean, pick?: string, spell?: string, rest?: any[]}}} [more]
   * @returns {never}
   */
  no(code, n, more) {
    // сначала то, что видно сразу (чужой ход, потраченное действие, заклинание на час), и только потом вопросы (ПМ-7)
    if (code === 'need' && this.early) {
      const f = this.early;
      this.early = null;
      f();
    }
    throw new Refuse(code, n, more);
  }

  /**
   * Переменные формул для хозяина (умение класса — его уровень, заклинание — круг ячейки).
   * @param {{cls?: string, ab?: string, item?: string}} [owner] @param {Record<string, any>} [more]
   */
  vars(owner = {}, more = {}) {
    const sh = this.sheet();
    const clvl = owner.cls ? sh.levels[owner.cls] ?? 0 : sh.lvl;
    const cast = (owner.cls && sh.spellcasting.find((/** @type {any} */ c) => c.cls === owner.cls)) || bestCast(sh.spellcasting);
    return (/** @type {string} */ name) => {
      if (name in more) return more[name];
      switch (name) {
        case 'lvl': return sh.lvl;
        case 'clvl': return clvl;
        case 'pb': return sh.pb;
        case 'tier': return tierOf(sh.lvl);
        case 'pact': return sh.pact?.lvl ?? 0;
        case 'hp.max': return sh.hp.max;
        case 'attuned': return attunedCount(this.h, this.rules);
        // сколько зарядов осталось у вещи, которой принадлежит кнопка
        case 'charges': return owner.item ? sh.charges[owner.item]?.left : undefined;
        // нет заклинательной характеристики (воин колдует из вещи): модификатор +0, бонус мастерства остаётся (DMG 141)
        case 'spell.mod': return owner.ab ? sh.mod[owner.ab] : cast?.mod ?? 0;
        case 'spell.dc': return owner.ab ? 8 + sh.pb + sh.mod[owner.ab] : cast?.dc ?? 8 + sh.pb;
        case 'spell.atk': return owner.ab ? sh.pb + sh.mod[owner.ab] : cast?.atk ?? sh.pb;
      }
      const m = /^(mod|score|save|lvl|col|speed|x)\.(.+)$/.exec(name);
      if (!m) return undefined;
      switch (m[1]) {
        case 'mod': return sh.mod[m[2]];
        case 'score': return sh.scores[m[2]];
        case 'save': return sh.saves[m[2]]?.v;
        case 'lvl': return sh.levels[m[2]] ?? 0;
        case 'col': return owner.cls ? this.rules.classes.get(owner.cls)?.cols?.[m[2]]?.[clvl - 1] : undefined;
        case 'speed': return sh.speed[m[2]] ?? 0;
        case 'x': return sh.x[m[2]] ?? 0;
      }
      return undefined;
    };
  }

  /** Число по формуле (без костей). @param {any} f @param {any} [owner] @param {Record<string, any>} [more] */
  num(f, owner, more) {
    if (typeof f === 'number') return f;
    return evaluate(this.subst()(f), this.vars(owner, more));
  }

  // ——— журнал бросков ———

  /** Следующий номер броска. */
  nextRollId() {
    const log = this.h.log || [];
    const last = log.length ? Number(String(log[log.length - 1].id).replace(/^r/, '')) || 0 : 0;
    return `r${last + 1}`;
  }

  /** В этот ход уже бросали атаку или урон: к ним идут умения «когда вы попали» и «когда промахнулись» (actions.momentOk). */
  struck() {
    if (!this.fight) return;
    /** @type {any} */
    const u = (this.st.turn.used = this.st.turn.used || {});
    u.struck = true;
  }

  /** Записать бросок в журнал героя и выдать событие roll. @param {any} e */
  logRoll(e) {
    e.id = this.nextRollId();
    if (this.now !== undefined && e.at === undefined) e.at = this.now;
    this.h.log = [...(this.h.log || []), e].slice(-LOG_MAX);
    if (e.kind === 'attack' || e.kind === 'dmg') this.struck();
    this.emitRoll(e);
    return e;
  }

  /** Имена умений «выпало 1 или 20 на к20 атаки или спасброска» к этому броску. @param {any} e @returns {string|undefined} */
  edgeActs(e) {
    return onEdge(e) ? this.whenNames(e, 'edge') : undefined;
  }

  /** Имена умений, которым нужен этот бросок, по слову «когда». @param {any} e @param {string} t @returns {string|undefined} */
  whenNames(e, t) {
    if (e.sum) return undefined;
    const list = this.sheet().acts.filter((/** @type {any} */ v) => v.ok !== false && [].concat(this.rules.acts.get(v.id)?.a?.when || []).includes(/** @type {never} */ (t)));
    return list.map((/** @type {any} */ v) => this.rules.acts.get(v.id)?.a?.n || v.src?.n).join(', ') || undefined;
  }

  /** @param {any} e @param {boolean} [re] */
  emitRoll(e, re) {
    this.emit('roll', {
      kind: e.kind, dice: e.dice.map((/** @type {any} */ x) => ({ ...x })), mod: e.mod, total: e.total, adv: e.adv || undefined,
      crit: e.crit || undefined, fumble: e.fumble || undefined, tags: e.tags, id: e.id, of: e.of, re: re || undefined,
      fail: e.fail || undefined, ok: e.ok, dc: e.dc, plus: e.plus?.map((/** @type {any} */ x) => ({ ...x })),
      parts: e.parts?.map((/** @type {any} */ x) => ({ ...x })), why: e.why ? structuredClone(e.why) : undefined,
      min: e.min || undefined, low: e.low || undefined, luck: e.luck || undefined, fate: e.fate || undefined, max: e.max || undefined, extra: e.extra || undefined,
      // бросок призванного (uid): к нему из умений героя подходит только то, что по книге меняет бросок другого существа
      sum: e.sum || undefined,
      // слово мастера, сказанное уже к лежащему кубику (roll.adv)
      ...(e.word !== undefined ? { word: e.word } : {}),
      // кому этот урон, когда не цели удара (actions.js whomOf)
      whom: e.whom ? { ...e.whom } : undefined,
      // число волны дикой магии за этим столом; e.at занято: это время броска
      wave: e.wave,
      // инициативой поменялись с союзником (Бдительный): его число теперь у героя; промах стал попаданием сам (Удача)
      swap: e.swap, sure: e.sure,
      // на к20 крайнее число, и у героя есть умение на него (Хаотическая вспышка): окно броска назовёт его само
      edge: this.edgeActs(e),
      // выпала 1, и у героя тёмный дар: он выходит из-под контроля, это не выбор
      one: onOne(e) ? this.whenNames(e, 'one') : undefined,
    });
  }

  /**
   * Бросок к20 по правилам: бонус, преимущество и помеха (rollInfo), «не ниже», переброс единицы.
   * Эффекты «до следующего броска» (Поток хаоса) гаснут сразу после броска.
   * @param {import('./rolls.js').RollQuery} q
   * @param {{adv?: number|number[], of?: string, dc?: number, tags?: string[], mod?: number, kind?: string, fail?: boolean, yes?: string[],
   *   advBy?: Array<{d: number, n: string}>, add?: Array<{n: string, v: number}>}} [o]
   *   adv — ещё источники от экрана (цель сбита с ног…, вдохновение): 1 или −1, можно списком; mod — свой бонус вместо листа (облик зверя);
   *   yes — условия, которые игрок подтвердил в лотке («против: яд» — да); advBy — имена тех источников adv для объяснения итога;
   *   add — уже вошедшие в бонус части со своим именем (−5 за мощный удар), чтобы итог объяснился без остатка
   */
  d20(q, o = {}) {
    const sh = this.sheet();
    if (o.yes?.length) q = { ...q, yes: [...(q.yes || []), ...o.yes] };
    const info = rollInfo(sh, q);
    const extra = /** @type {number[]} */ ([]).concat(o.adv ?? []);
    const advAny = (info.why.adv.length > 0 && info.why.noadv.length === 0) || extra.some((x) => x > 0);
    const disAny = !info.nodis && (info.why.dis.length > 0 || extra.some((x) => x < 0));
    const adv = advAny && disAny ? 0 : advAny ? 1 : disAny ? -1 : 0;
    const mod = o.mod ?? info.mod;
    const kind = o.kind ?? q.kind;
    /** @type {any} */
    let e;
    if (info.fail || o.fail) {
      e = { kind, dice: [], mod, total: 0, fail: true, of: o.of, tags: o.tags };
      if (o.dc !== undefined) {
        e.dc = o.dc;
        e.ok = false;
      }
    } else {
      // Знамение на свой бросок: число выбрано заранее и встаёт вместо к20 (преимущество и помеха уже не важны)
      // то же с числом, которое назвала книга (eff.d20: Механистический амулет — «выпало 10»)
      const own = info.fate ? (this.st.act || []).find((/** @type {any} */ a) => a.id === 'portent-self' && a.opts?.v !== undefined) : undefined;
      const set = info.fate && !own ? (this.st.act || []).map((/** @type {any} */ a) => actRec(this.rules, a)?.eff?.d20).find((/** @type {any} */ v) => v !== undefined) : undefined;
      const fate = own ? own.opts.v : set ?? info.fixed;
      /** @type {{dice: number[], re?: number}} */
      const r = fate !== undefined ? { dice: [fate] } : rollD20({ adv, min: info.min, reroll1: !!info.reroll1 }, this.src);
      // «Эльфийская точность»: атака с преимуществом — одну из костей перебрасывают; выгодно всегда меньшую, это третий к20 и лучший из трёх
      if (info.third && adv > 0 && fate === undefined) r.dice.push(rollDie(20, this.src));
      // прибавки костями (Благословение +к4, Порча −к4) бросаются сразу после к20 и входят в бонус броска
      const plus = this.plusDice(info.dice);
      const add = plus.reduce((s, x) => s + (x.neg ? -x.v : x.v), 0);
      e = { kind, dice: r.dice.map((v, i) => ({ d: 20, v, ...(i === r.re ? { was: 1, by: info.reroll1 } : {}) })), mod: mod + add, adv: fate !== undefined ? 0 : adv, min: info.min || undefined, ...(info.low ? { low: info.low } : {}), crit20: info.crit, of: o.of, tags: o.tags, dc: o.dc };
      // из чего сложен бонус и откуда преимущество или помеха (Алексей 2026-12-19: «откуда эти 17?», «почему 3 не в счёт?»)
      e.parts = partsOf(sh, q, info, o, mod);
      const why = whyOf(info, o);
      if (why) e.why = why;
      if (fate !== undefined) e.fate = own ? true : 'set';
      if (plus.length) e.plus = plus;
      // преимущество могут назвать и после броска (roll.adv): тогда «Эльфийская точность» добавит свой третий к20
      if (info.third && fate === undefined) e.third = true;
      // Везунчик, включённый до броска: ещё один к20, из всех берётся наибольший (и при помехе — правило Везунчика)
      if (info.luck && fate === undefined) {
        e.dice.push({ d: 20, v: rollDie(20, this.src) });
        e.adv = 1;
        e.luck = true;
      }
      d20Total(e);
    }
    // что бросали — для истории бросков: характеристика и навык
    const ab = q.ab ?? (q.kind === 'skill' ? D.SKILLS[q.skill || '']?.ab : q.attack?.ab);
    if (ab) e.ab = ab;
    if (q.skill) e.skill = q.skill;
    if (q.tool) e.tool = q.tool;
    // «потрачено, только если проверка удалась» (Острый глаз: преимущество взяли до броска): бросок помнит, что вернуть
    const back = this.endOnRoll(info, !!(info.fail || o.fail)).filter((id) => this.rules.acts.get(id)?.a?.ifOk);
    if (back.length) e.back = back.map((id) => ({ res: id, n: 1, by: id }));
    return this.logRoll(e);
  }

  /**
   * Бросить прибавки костями из rollInfo.dice. @param {Array<{f: string, src: any}>} list
   * @returns {Array<{d: number, v: number, n: string, of: string, neg?: boolean}>}
   */
  plusDice(list) {
    /** @type {any[]} */
    const out = [];
    for (const x of list || []) {
      // «−1к4» (Порча): кость вычитается
      const f = String(this.subst()(x.f)).trim();
      const minus = f.startsWith('-');
      const plan = toDice(minus ? f.slice(1) : f, this.vars({}));
      if (plan.floor !== undefined) throw new FormulaError('«не меньше N» бывает только у отдельного броска, не у прибавки к к20');
      for (const { n, d } of plan.dice) {
        const neg = minus !== n < 0;
        for (let i = 0; i < Math.abs(n); i++) out.push({ d, v: rollDie(d, this.src), n: x.src?.n || x.src?.id || '', of: x.src?.id || '', ...(neg ? { neg: true } : {}) });
      }
    }
    return out;
  }

  /**
   * Одноразовые эффекты сделали своё. «До следующего броска» (Поток хаоса: длительность inst) и «один раз»
   * (eff.once: Указание, Сопротивление) гаснут после первого броска, к которому они подошли: Поток хаоса — к любому к20,
   * Указание — только к проверке; спасбросок его не тратит.
   * @param {any} [info] rollInfo броска; без него гаснет всё «до следующего броска» @param {boolean} [failed] бросок провален сам, кубика не было
   * @returns {string[]} что погасло
   */
  endOnRoll(info, failed) {
    const st = this.st;
    /** @type {Set<string>} */
    const keys = new Set();
    if (info) {
      for (const k of info.keys) keys.add(`adv.${k}`).add(`dis.${k}`).add(`noadv.${k}`).add(`nodis.${k}`).add(`roll.min.${k}`).add(`luck.${k}`).add(`fate.${k}`);
      for (const k of info.plus || []) keys.add(k);
    }
    const gone = (st.act || []).filter((/** @type {any} */ a) => {
      const rec = actRec(this.rules, a);
      // кость «потрачу сам», которую на этот бросок не тратили, ждёт дальше (core/spend.js)
      if (rec?.eff?.spend && !a.go) return false;
      if (a.left !== 'roll' && !rec?.eff?.once) return false;
      if (!info) return a.left === 'roll';
      if (failed && rec?.eff?.once) return false;
      const mods = rec?.eff?.mods || [];
      // эффект без изменений бросков «до следующего броска» — гаснет на любом
      if (!mods.length) return a.left === 'roll';
      return mods.some((/** @type {any} */ m) => typeof m.k === 'string' && keys.has(m.k));
    });
    // повторяемая кость «потрачу сам» (Ободряющая связь: раз в ход) после броска снова ждёт нажатия
    if (info && (st.act || []).some((/** @type {any} */ a) => a.go)) {
      st.act = st.act.map((/** @type {any} */ a) => {
        if (!a.go || actRec(this.rules, a)?.eff?.once) return a;
        const { go, ...rest } = a;
        return rest;
      });
      this.dirty();
    }
    for (const a of gone) {
      if (a.conc && st.conc?.id === a.id) breakConc(this, 'used');
      else endAct(this, a);
    }
    return gone.map((/** @type {any} */ a) => a.id);
  }

  /**
   * Бросок костей урона, лечения и прочего по формуле.
   * @param {string} f формула с костями: '2d6 + 4', '(slot+5)d6'
   * @param {{kind: string, of?: string, tags?: string[], owner?: any, more?: Record<string, any>, crit?: boolean,
   *   critDice?: number, min?: number, reroll?: number, plus?: number, max?: boolean, adv?: boolean, parts?: Array<{n: string, v: number}>, partsRest?: string, whom?: any, me?: boolean, wave?: number, extra?: boolean}} o
   *   wave — число, на котором случается волна дикой магии (его показывает экран); crit — кости удваиваются; critDice — ещё столько костей оружия; min — кость ниже числа считается им (Стихийный адепт);
   *   reroll — кости не выше числа перебрасываются один раз (Сражение большим оружием); plus — прибавка к итогу;
   *   adv — бросок самой вещи или умения с преимуществом (act.rollAdv): к20 бросают два, в счёт больший;
   *   extra — кость добавлена выпавшей (Damage.more);
   *   max — урон по максимуму: кубик не бросается, каждая кость — наибольшая (волна дикой магии)
   */
  dice(f, o) {
    // кости хитов разных размеров одним броском (герой нескольких классов): «(n)d(die)» — это они
    if (o.more?.mix) f = String(f).replaceAll('(n)d(die)', String(o.more.mix));
    const plan = toDice(this.subst()(f), this.vars(o.owner, o.more));
    let dice = plan.dice.filter((q) => q.n);
    if (o.crit) {
      dice = dice.map((q) => ({ n: q.n * 2, d: q.d }));
      if (o.critDice && dice.length) dice.push({ n: o.critDice, d: dice[0].d });
    }
    /** @type {Array<{d:number, v:number, was?:number}>} */
    const out = [];
    let total = plan.k + (o.plus || 0);
    if (o.kind === 'dmg' && !(o.of && this.rules.acts.get(o.of)?.a?.tgt?.self === 'only')) {
      this.harm = true;
      if (!o.me) this.dealt = true;
    }
    for (const { n, d } of dice) {
      const sign = n < 0 ? -1 : 1;
      for (let i = 0; i < Math.abs(n); i++) {
        let v = o.max ? d : rollDie(d, this.src);
        /** @type {{d:number, v:number, was?:number}} */
        const x = { d, v };
        if (o.reroll && v <= o.reroll && !o.max) {
          x.was = v;
          v = rollDie(d, this.src);
          x.v = v;
        }
        out.push(x);
        // преимущество у броска самой вещи («Пусть говорит книга»): второй к20 рядом, в счёт больший
        if (o.adv && d === 20 && out.length === 1) {
          const two = rollDie(20, this.src);
          out.push({ d, v: two });
          v = Math.max(v, two);
        }
        total += sign * (o.min && v < o.min ? o.min : v);
      }
    }
    /** @type {any} */
    const e = { kind: o.kind, dice: out, mod: plan.k + (o.plus || 0), total: Math.max(plan.floor ?? 0, total), of: o.of, tags: o.tags, crit: o.crit || undefined, min: o.min };
    if (o.max) e.max = true;
    if (o.extra) e.extra = true;
    if (o.adv && out.length > 1 && out[0].d === 20) e.adv = 1;
    if (o.whom) e.whom = o.whom;
    if (o.wave) e.wave = o.wave;
    // из чего прибавка: названное вызывающим (модификатор Силы, +10 мощного удара) или видное в формуле
    // («2d8 + mod.cha», «(slot)d8 + spell.mod»); остаток — числом из формулы
    const fromF = o.parts ? [] : [...String(f).matchAll(/\+\s*(spell\.mod|mod\.(str|dex|con|int|wis|cha)|clvl|lvl|pb)\b(?!\s*[*/.])/g)].map((m) => {
      const v = Number(this.vars(o.owner, o.more)(m[1])) || 0;
      const WORD = { 'spell.mod': 'модификатор заклинательной характеристики', lvl: 'уровень героя', clvl: o.owner?.cls ? `уровень в классе «${this.rules.classes.get(o.owner.cls)?.n || o.owner.cls}»` : 'уровень героя', pb: 'бонус мастерства' };
      return { n: /** @type {Record<string, string>} */ (WORD)[m[1]] || `модификатор ${AB_GEN[m[2]]}`, v };
    });
    // урон, равный модификатору самой атаки («Задевающее»)
    if (!o.parts && /\bhit\.mod\b/.test(String(f)) && this.hit?.mod && this.hit.ab) fromF.push({ n: `модификатор ${AB_GEN[this.hit.ab]}`, v: this.hit.mod });
    const given = o.parts || fromF;
    if (e.mod && given.length) {
      const named = given.filter((x) => x.v);
      const rest = e.mod - named.reduce((s, x) => s + x.v, 0);
      e.parts = rest ? [...named, { n: o.partsRest || (o.kind === 'dmg' ? 'другие прибавки к урону' : o.kind === 'heal' ? 'другие прибавки к лечению' : 'другие прибавки'), v: rest }] : named;
    }
    return this.logRoll(e);
  }

  // ——— время хода ———

  /** Идёт ли бой. */
  get fight() {
    return !!this.st.turn;
  }

  /**
   * Действовать запретило не состояние, а то, что действует (Вялость после Ускорения, Защита панциря). Своё прекращают в
   * «Действует сейчас», а то, что пройдёт само через ход, прекращать нечестно: остаётся закончить ход (ПМ-9).
   * @param {{id?: string, n: string}} shut @param {string} what @returns {never}
   */
  shutNo(shut, what) {
    const a = (this.st.act || []).find((/** @type {any} */ x) => [x.id, x.gift, x.spell].includes(shut.id)), left = String(a?.left ?? '');
    if (!/turn-end$|^\d+ round$/.test(left)) this.no('incapacitated', `Сейчас нельзя ${what}: «${shut.n}». Закончите это в «Действует сейчас»`, { go: 'act.end' });
    const t = this.st.turn, now = left === 'turn-end' || (left === 'next-turn-end' && (t?.round ?? 0) > (a.opts?.r ?? -1));
    const till = !t ? 'Это пройдёт само' : now ? 'Это пройдёт в конце вашего хода' : left === 'next-turn-end' ? 'Это пройдёт в конце вашего следующего хода' : 'Это пройдёт само';
    return this.no('incapacitated', `Сейчас нельзя ${what}: «${shut.n}». ${till}${t?.me ? '. Закончите ход' : ''}`, t?.me ? { go: 'turn.end' } : {});
  }

  /**
   * Потратить время хода. Вне боя ничего не считается.
   * @param {string} time action | bonus | reaction | free | auto | '1 min' …
   * @param {{spell?: {lvl:number, time:string, cls?:string, id?:string, slot?:boolean}, what?: string, zero?: boolean, quit?: boolean}} [o] quit — закончить своё умение, которое и запретило действия; zero — реакция на «хиты опустились до 0»
   *   (Душа изобретения): она раньше беспамятства от этих нуля хитов, поэтому беспамятство ей не мешает
   */
  spend(time, o = {}) {
    this.early = null; // время уже проверено и потрачено: второй раз раньше вопроса не спрашиваем
    const lies = !!o.zero && time === 'reaction' && (this.st.cond || []).some((/** @type {any} */ x) => x.id === 'unconscious' && x.src === 'zero')
      && !(this.st.cond || []).some((/** @type {any} */ x) => x.src !== 'zero' && this.rules.conditions.get(x.id)?.implies?.includes('incapacitated'));
    if (!this.fight) {
      // недееспособный не совершает действий и реакций и вне боя (SRD 5.1, «Недееспособный»)
      if ((time === 'action' || time === 'bonus' || time === 'reaction') && !lies) {
        const sh = this.sheet();
        const shut = actWhy(sh, time === 'reaction' ? 'reaction' : 'action');
        if (shut && !o.quit) this.shutNo(shut, time === 'reaction' ? 'реагировать' : 'действовать');
        if (!shut && (time === 'reaction' ? sh.no.reaction : sh.no.action)) this.no('incapacitated', `Сейчас нельзя ${time === 'reaction' ? 'реагировать' : 'действовать'}: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
      }
      if (time === 'action') this.deed = true;
      return;
    }
    const t = this.st.turn;
    /** @type {any} */
    const u = (t.used = t.used || {});
    const sh = this.sheet();
    // «Особое» — время не этого хода: срок назван в пометке умения (победа над элементалем, 80 часов чтения), в бою его и отмечают
    if (time === 'free' || time === 'auto' || time === 'special') return;
    // застигнут врасплох (Внезапность): в первый свой ход ничего, реакции до конца этого хода нет
    if (t.surp && this.rules.play.surprise === 'skip-turn' && (time === 'action' || time === 'bonus' || time === 'reaction')) {
      this.no('surprised', t.me ? 'Героя застигли врасплох: в этот ход ни действий, ни передвижения. Закончите ход' : 'Героя застигли врасплох: реакции нет до конца его первого хода', { go: 'turn.end' });
    }
    if (time === 'action' || time === 'bonus') {
      const shut = sh.no.action && !o.quit ? actWhy(sh, 'action') : null;
      if (shut) this.shutNo(shut, 'действовать');
      if (sh.no.action && !(o.quit && actWhy(sh, 'action'))) this.no('incapacitated', `Сейчас нельзя действовать: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
      if (!t.me) this.no('not-my-turn', 'Сейчас ход другого. Нажмите «Мой ход», когда очередь дойдёт до вас', { go: 'turn.start' });
    } else if (time === 'reaction') {
      const shut = sh.no.reaction ? actWhy(sh, 'reaction') : null;
      if (shut) this.shutNo(shut, 'реагировать');
      if (sh.no.reaction && !lies) this.no('incapacitated', `Сейчас нельзя реагировать: ${condWhy(sh)}`, { go: 'cond' });
    } else {
      this.no('long', `Это занимает ${timeText(time)}: в бою не успеть. Закончите бой, потом используйте`, { go: 'fight.end' });
    }
    // заклинания за ход (play.spellsPerTurn 'bonus-cantrip', 2014): бонусное заклинание и рядом только заговор действием
    if (o.spell && t.me && this.rules.play.spellsPerTurn === 'bonus-cantrip') {
      const was = u.spells || [];
      const cantripAction = o.spell.time === 'action' && o.spell.lvl === 0;
      if (o.spell.time === 'bonus' && was.some((/** @type {any} */ p) => !(p.time === 'action' && p.lvl === 0))) {
        this.no('bonus-spell', 'В этот ход уже наложено заклинание: бонусным действием теперь нельзя. Его можно в следующий ход', { go: 'turn.end' });
      }
      if (was.some((/** @type {any} */ p) => p.time === 'bonus') && !cantripAction) {
        this.no('bonus-spell', 'Бонусным действием уже наложено заклинание: в этот ход можно ещё только заговор действием', { go: 'turn.end' });
      }
    }
    // 'one-slot' (2024): за ход на заклинания уходит одна ячейка; заговоры и наложенное без ячейки не в счёт
    if (o.spell?.slot && t.me && this.rules.play.spellsPerTurn === 'one-slot' && (u.spells || []).some((/** @type {any} */ p) => p.slot)) {
      this.no('one-slot', 'В этот ход ячейка на заклинание уже потрачена, вторую можно в следующий ход. Заговоры и заклинания без ячейки можно и сейчас', { go: 'turn.end' });
    }
    if (time === 'action') {
      if ((u.action || 0) >= 1 + (u.extra || 0)) {
        // ещё одно действие есть в запасе (Всплеск действий): звать заканчивать ход рано (ПВ-9)
        const more = u.surged ? null : sh.acts.find((/** @type {any} */ a) => this.rules.acts.get(a.id)?.a?.hook === 'action-surge' && a.ok !== false && (!a.res || sh.res[a.res]?.left > 0));
        if (more) this.no('no-action', `Действие в этом ходу уже потрачено. «${more.n}» даст ещё одно`, { go: `act:${more.id}` });
        this.no('no-action', 'Действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
      }
      u.action = (u.action || 0) + 1;
    } else if (time === 'bonus') {
      if (u.bonus) this.no('no-bonus', 'Бонусное действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
      u.bonus = 1;
    } else if (time === 'reaction') {
      if (u.reaction) this.no('no-reaction', 'Реакция уже потрачена. Она вернётся в начале вашего хода', { go: 'turn.start' });
      u.reaction = 1;
    }
    if (o.spell && t.me) u.spells = [...(u.spells || []), { ...(o.spell.id ? { id: o.spell.id } : {}), time: o.spell.time, lvl: o.spell.lvl, ...(o.spell.cls ? { cls: o.spell.cls } : {}), ...(o.spell.slot && this.rules.play.spellsPerTurn === 'one-slot' ? { slot: true } : {}) }];
    if (time === 'action' || time === 'reaction') this.acted = true;
    if (time === 'action' || time === 'reaction' || time === 'bonus') this.actedAny = true;
    if (time === 'action') this.deed = true;
    this.emit('cost', { what: time });
  }
}

/** Родительный падеж характеристик. @type {Record<string, string>} */
const AB_GEN = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/**
 * Части бонуса броска к20 с именами. Свой бонус облика (зверь) — одной строкой.
 * @param {any} sh @param {any} q @param {any} info @param {any} o @param {number} mod
 * @returns {Array<{n: string, v: number, k?: string}>}
 */
function partsOf(sh, q, info, o, mod) {
  if (o.mod !== undefined && o.mod !== info.mod) return mod ? [{ n: 'бонус в облике зверя', v: mod }] : [];
  const add = (o.add || []).filter((/** @type {any} */ x) => x.v);
  const own = modParts(sh, q, { ...info, mod: mod - add.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.v, 0) });
  return [...own, ...add];
}

/**
 * Кто дал преимущество и помеху этому броску: имена из правил и от экрана; noadv — что преимущество гасит.
 * @param {any} info @param {any} o
 * @returns {{adv?: string[], dis?: string[], no?: string[]} | undefined}
 */
function whyOf(info, o) {
  const names = (/** @type {any[]} */ l) => [...new Set(l.map((x) => x.src?.n).filter(Boolean))];
  const adv = names(info.why.adv);
  const dis = names(info.why.dis);
  const no = names(info.why.noadv);
  for (const w of o.advBy || []) {
    if (!w?.n) continue;
    const l = w.d > 0 ? adv : dis;
    if (!l.includes(w.n)) l.push(w.n);
  }
  /** @type {any} */
  const out = {};
  if (adv.length) out.adv = adv;
  if (dis.length && !info.nodis) out.dis = dis;
  if (no.length) out.no = no;
  return Object.keys(out).length ? out : undefined;
}

/** Любой свой бросок к20, где выпала 1: атака, проверка, инициатива, спасбросок. @param {any} e бросок из журнала */
export const onOne = (e) => !e?.sum && e?.nat === 1;

/** Атака или спасбросок, где на к20 лежит 1 или 20. @param {any} e бросок из журнала */
export const onEdge = (e) => ['attack', 'save', 'conc', 'death'].includes(e?.kind) && (e.nat === 1 || e.nat === 20);

/** Пересчитать итог броска к20 после броска или переброса. @param {any} e */
export function d20Total(e) {
  const vals = e.dice.map((/** @type {any} */ x) => x.v);
  // Везунчик: игрок сам выбрал, какой из к20 взять (команда roll.take) — берётся он, а не наибольший
  const taken = e.luck && Number.isInteger(e.take) && e.take >= 0 && e.take < vals.length;
  if (!taken) delete e.take;
  const pick = taken ? vals[e.take] : e.adv > 0 ? Math.max(...vals) : e.adv < 0 ? Math.min(...vals) : vals[0];
  const at = taken ? e.take : vals.indexOf(pick);
  e.dice.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    if (i === at) delete x.off;
    else x.off = true;
  });
  e.nat = pick;
  const kept = e.min && pick < e.min ? e.min : pick;
  e.total = Math.max(kept + e.mod, e.low ?? -Infinity);
  e.crit = e.crit20 !== undefined && pick >= e.crit20 ? true : undefined;
  e.fumble = pick === 1 ? true : undefined;
  if (e.dc !== undefined) e.ok = e.total >= e.dc;
}

/**
 * Умение, которое само запретило действия или реакции («Панцирная защита» тортла), если состояний-виновников нет.
 * @param {any} sh @param {'action'|'reaction'} what @returns {{id?: string, n: string}|null}
 */
function actWhy(sh, what) {
  if (sh.cond.includes('incapacitated')) return null;
  return sh.changes.get(`no.${what}`, {}, sh.hpOk).find((/** @type {any} */ e) => e.src?.kind === 'act' || e.src?.kind === 'spell')?.src ?? null;
}

/** Какие состояния мешают (для подсказки). @param {any} sh */
export function condWhy(sh) {
  // очарованный, ослеплённый и лежащий действовать могут: называем только то, что действия и правда отнимает (ОЩ-158)
  const names = sh.cond.filter((/** @type {string} */ c) => STOPS.has(c)).map((/** @type {string} */ c) => D.CONDITIONS[c]?.toLowerCase());
  return names.length ? names.join(', ') : D.CONDITIONS.incapacitated.toLowerCase();
}
/** Состояния, которые делают героя недееспособным (SRD 5.1). */
const STOPS = new Set(['paralyzed', 'petrified', 'stunned', 'unconscious']);

/** '1 min' → «1 минуту». @param {string} t */
function timeText(t) {
  const m = /^(\d+) (min|h)$/.exec(t);
  if (!m) return t;
  return m[2] === 'h' ? `${m[1]} ч` : `${m[1]} мин`;
}
