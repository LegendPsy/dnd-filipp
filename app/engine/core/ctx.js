// @ts-check
// Общее для всех действий ядра (apply): копия героя, лист, события, отказ, броски и журнал бросков, время.
//
// Ядро чистое: герой на входе не меняется, случайность приходит снаружи (env.src — источник честного кубика),
// часы тоже (время в бою идёт ходами, вне боя — командами отдыха и «прошло время»).

import * as D from '../format/dict.js';
import { toDice, evaluate } from '../format/formula.js';
import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { derive, tierOf } from './derive.js';
import { rollInfo } from './rolls.js';
import { rollD20, rollDie, cryptoSource } from './dice.js';
import { makeSubst } from './mods.js';
import { breakConc, endAct } from './life.js';
import { giftRec } from './gifts.js';
import { otherRec } from './onme.js';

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
   * @param {{go?: string, need?: {field: string, n: string, from?: any[], words?: Record<string, string>}}} [more]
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
  if (a.src === 'spell') return rules.spells.get(a.id);
  if (a.src === 'other') return a.spell ? otherRec(rules.spells.get(a.spell)) : a.gift ? giftRec(a) : undefined;
  if (a.src === 'basic') return D.BASIC_ACTS.find((x) => x.id === a.id);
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
    /** Вещь, у которой сейчас потрачен последний заряд: бросок к20 после действия (И4б). @type {string|undefined} */
    this.lastOf = undefined;
    /** Добавка после попадания (attack {add}): кости урона удваиваются на крите, урон «как у оружия» — вид оружия. @type {{crit: boolean, t?: string, foe?: string}|null} */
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

  /** Подстановки «$выбор.поле» по ответам героя. @returns {(v:any) => any} */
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

  /**
   * Отказ. @param {string} code @param {string} n что сделать
   * @param {{go?: string, need?: {field: string, n: string, from?: any[], words?: Record<string, string>}}} [more]
   * @returns {never}
   */
  no(code, n, more) {
    throw new Refuse(code, n, more);
  }

  /**
   * Переменные формул для хозяина (умение класса — его уровень, заклинание — круг ячейки).
   * @param {{cls?: string, ab?: string}} [owner] @param {Record<string, number>} [more]
   */
  vars(owner = {}, more = {}) {
    const sh = this.sheet();
    const clvl = owner.cls ? sh.levels[owner.cls] ?? 0 : sh.lvl;
    const cast = (owner.cls && sh.spellcasting.find((/** @type {any} */ c) => c.cls === owner.cls)) || sh.spellcasting[0];
    return (/** @type {string} */ name) => {
      if (name in more) return more[name];
      switch (name) {
        case 'lvl': return sh.lvl;
        case 'clvl': return clvl;
        case 'pb': return sh.pb;
        case 'tier': return tierOf(sh.lvl);
        case 'pact': return sh.pact?.lvl ?? 0;
        case 'hp.max': return sh.hp.max;
        case 'attuned': return (this.h.bag?.items || []).filter((/** @type {any} */ x) => x.att).length;
        case 'spell.mod': return owner.ab ? sh.mod[owner.ab] : cast?.mod;
        case 'spell.dc': return owner.ab ? 8 + sh.pb + sh.mod[owner.ab] : cast?.dc;
        case 'spell.atk': return owner.ab ? sh.pb + sh.mod[owner.ab] : cast?.atk;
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

  /** Число по формуле (без костей). @param {any} f @param {any} [owner] @param {Record<string, number>} [more] */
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

  /** Записать бросок в журнал героя и выдать событие roll. @param {any} e */
  logRoll(e) {
    e.id = this.nextRollId();
    if (this.now !== undefined && e.at === undefined) e.at = this.now;
    this.h.log = [...(this.h.log || []), e].slice(-LOG_MAX);
    this.emitRoll(e);
    return e;
  }

  /** @param {any} e @param {boolean} [re] */
  emitRoll(e, re) {
    this.emit('roll', {
      kind: e.kind, dice: e.dice.map((/** @type {any} */ x) => ({ ...x })), mod: e.mod, total: e.total, adv: e.adv || undefined,
      crit: e.crit || undefined, fumble: e.fumble || undefined, tags: e.tags, id: e.id, of: e.of, re: re || undefined,
      fail: e.fail || undefined, ok: e.ok, dc: e.dc, plus: e.plus?.map((/** @type {any} */ x) => ({ ...x })),
    });
  }

  /**
   * Бросок к20 по правилам: бонус, преимущество и помеха (rollInfo), «не ниже», переброс единицы.
   * Эффекты «до следующего броска» (Поток хаоса) гаснут сразу после броска.
   * @param {import('./rolls.js').RollQuery} q
   * @param {{adv?: number|number[], of?: string, dc?: number, tags?: string[], mod?: number, kind?: string, fail?: boolean, yes?: string[]}} [o]
   *   adv — ещё источники от экрана (цель сбита с ног…, вдохновение): 1 или −1, можно списком; mod — свой бонус вместо листа (облик зверя);
   *   yes — условия, которые игрок подтвердил в лотке («против: яд» — да)
   */
  d20(q, o = {}) {
    const sh = this.sheet();
    if (o.yes?.length) q = { ...q, yes: [...(q.yes || []), ...o.yes] };
    const info = rollInfo(sh, q);
    const extra = /** @type {number[]} */ ([]).concat(o.adv ?? []);
    const advAny = (info.why.adv.length > 0 && info.why.noadv.length === 0) || extra.some((x) => x > 0);
    const disAny = info.why.dis.length > 0 || extra.some((x) => x < 0);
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
      const fate = info.fate ? (this.st.act || []).find((/** @type {any} */ a) => a.id === 'portent-self' && a.opts?.v !== undefined) : undefined;
      const r = fate ? { dice: [fate.opts.v] } : rollD20({ adv, min: info.min, reroll1: info.reroll1 }, this.src);
      // прибавки костями (Благословение +к4, Порча −к4) бросаются сразу после к20 и входят в бонус броска
      const plus = this.plusDice(info.dice);
      const add = plus.reduce((s, x) => s + (x.neg ? -x.v : x.v), 0);
      e = { kind, dice: r.dice.map((v) => ({ d: 20, v })), mod: mod + add, adv: fate ? 0 : adv, min: info.min || undefined, crit20: info.crit, of: o.of, tags: o.tags, dc: o.dc };
      if (fate) e.fate = true;
      if (plus.length) e.plus = plus;
      // Везунчик, включённый до броска: ещё один к20, из всех берётся наибольший (и при помехе — правило Везунчика)
      if (info.luck && !fate) {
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
    this.endOnRoll(info, !!(info.fail || o.fail));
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
   */
  endOnRoll(info, failed) {
    const st = this.st;
    /** @type {Set<string>} */
    const keys = new Set();
    if (info) {
      for (const k of info.keys) keys.add(`adv.${k}`).add(`dis.${k}`).add(`noadv.${k}`).add(`roll.min.${k}`).add(`luck.${k}`).add(`fate.${k}`);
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
    if (!gone.length) return;
    for (const a of gone) {
      if (a.conc && st.conc?.id === a.id) breakConc(this, 'used');
      else endAct(this, a);
    }
  }

  /**
   * Бросок костей урона, лечения и прочего по формуле.
   * @param {string} f формула с костями: '2d6 + 4', '(slot+5)d6'
   * @param {{kind: string, of?: string, tags?: string[], owner?: any, more?: Record<string, number>, crit?: boolean,
   *   critDice?: number, min?: number, reroll?: number, plus?: number, max?: boolean}} o
   *   crit — кости удваиваются; critDice — ещё столько костей оружия; min — кость ниже числа считается им (Стихийный адепт);
   *   reroll — кости не выше числа перебрасываются один раз (Сражение большим оружием); plus — прибавка к итогу;
   *   max — урон по максимуму: кубик не бросается, каждая кость — наибольшая (волна дикой магии)
   */
  dice(f, o) {
    const plan = toDice(this.subst()(f), this.vars(o.owner, o.more));
    let dice = plan.dice.filter((q) => q.n);
    if (o.crit) {
      dice = dice.map((q) => ({ n: q.n * 2, d: q.d }));
      if (o.critDice && dice.length) dice.push({ n: o.critDice, d: dice[0].d });
    }
    /** @type {Array<{d:number, v:number, was?:number}>} */
    const out = [];
    let total = plan.k + (o.plus || 0);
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
        total += sign * (o.min && v < o.min ? o.min : v);
      }
    }
    const e = { kind: o.kind, dice: out, mod: plan.k + (o.plus || 0), total: Math.max(0, total), of: o.of, tags: o.tags, crit: o.crit || undefined, min: o.min };
    return this.logRoll(e);
  }

  // ——— время хода ———

  /** Идёт ли бой. */
  get fight() {
    return !!this.st.turn;
  }

  /**
   * Потратить время хода. Вне боя ничего не считается.
   * @param {string} time action | bonus | reaction | free | auto | '1 min' …
   * @param {{spell?: {lvl:number, time:string}, what?: string}} [o]
   */
  spend(time, o = {}) {
    if (!this.fight) return;
    const t = this.st.turn;
    /** @type {any} */
    const u = (t.used = t.used || {});
    const sh = this.sheet();
    if (time === 'free' || time === 'auto') return;
    // застигнут врасплох (Внезапность): в первый свой ход ничего, реакции до конца этого хода нет
    if (t.surp && (time === 'action' || time === 'bonus' || time === 'reaction')) {
      this.no('surprised', t.me ? 'Героя застигли врасплох: в этот ход ни действий, ни передвижения. Закончите ход' : 'Героя застигли врасплох: реакции нет до конца его первого хода', { go: 'turn.end' });
    }
    if (time === 'action' || time === 'bonus') {
      if (sh.no.action) this.no('incapacitated', `Сейчас нельзя действовать: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
      if (!t.me) this.no('not-my-turn', 'Сейчас ход другого. Нажмите «Мой ход», когда очередь дойдёт до вас', { go: 'turn.start' });
    } else if (time === 'reaction') {
      if (sh.no.reaction) this.no('incapacitated', `Сейчас нельзя реагировать: ${condWhy(sh)}`, { go: 'cond' });
    } else {
      this.no('long', `Это занимает ${timeText(time)}: в бою не успеть. Закончите бой, потом используйте`, { go: 'fight.end' });
    }
    if (o.spell && t.me) {
      const was = u.spells || [];
      const cantripAction = o.spell.time === 'action' && o.spell.lvl === 0;
      if (o.spell.time === 'bonus' && was.some((/** @type {any} */ p) => !(p.time === 'action' && p.lvl === 0))) {
        this.no('bonus-spell', 'В этот ход уже наложено заклинание: бонусным действием теперь нельзя. Его можно в следующий ход', { go: 'turn.end' });
      }
      if (was.some((/** @type {any} */ p) => p.time === 'bonus') && !cantripAction) {
        this.no('bonus-spell', 'Бонусным действием уже наложено заклинание: в этот ход можно ещё только заговор действием', { go: 'turn.end' });
      }
    }
    if (time === 'action') {
      if ((u.action || 0) >= 1 + (u.extra || 0)) this.no('no-action', 'Действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
      u.action = (u.action || 0) + 1;
    } else if (time === 'bonus') {
      if (u.bonus) this.no('no-bonus', 'Бонусное действие в этом ходу уже потрачено. Закончите ход', { go: 'turn.end' });
      u.bonus = 1;
    } else if (time === 'reaction') {
      if (u.reaction) this.no('no-reaction', 'Реакция уже потрачена. Она вернётся в начале вашего хода', { go: 'turn.start' });
      u.reaction = 1;
    }
    if (o.spell && t.me) u.spells = [...(u.spells || []), { time: o.spell.time, lvl: o.spell.lvl }];
    this.emit('cost', { what: time });
  }
}

/** Пересчитать итог броска к20 после броска или переброса. @param {any} e */
export function d20Total(e) {
  const vals = e.dice.map((/** @type {any} */ x) => x.v);
  const pick = e.adv > 0 ? Math.max(...vals) : e.adv < 0 ? Math.min(...vals) : vals[0];
  const at = vals.indexOf(pick);
  e.dice.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    if (i === at) delete x.off;
    else x.off = true;
  });
  e.nat = pick;
  const kept = e.min && pick < e.min ? e.min : pick;
  e.total = kept + e.mod;
  e.crit = e.crit20 !== undefined && pick >= e.crit20 ? true : undefined;
  e.fumble = pick === 1 ? true : undefined;
  if (e.dc !== undefined) e.ok = e.total >= e.dc;
}

/** Какие состояния мешают (для подсказки). @param {any} sh */
function condWhy(sh) {
  const names = sh.cond.filter((/** @type {string} */ c) => c !== 'incapacitated').map((/** @type {string} */ c) => D.CONDITIONS[c]?.toLowerCase());
  return names.length ? names.join(', ') : D.CONDITIONS.incapacitated.toLowerCase();
}

/** '1 min' → «1 минуту». @param {string} t */
function timeText(t) {
  const m = /^(\d+) (min|h)$/.exec(t);
  if (!m) return t;
  return m[2] === 'h' ? `${m[1]} ч` : `${m[1]} мин`;
}
