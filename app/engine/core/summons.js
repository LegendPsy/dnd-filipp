// @ts-check
// Призванные существа (карта механик П1+П2): призыв заклинанием или умением, хиты и состояния призванного,
// его атаки и действия, его ход в бою, приказ, конец вместе с заклинанием.
//
// Правила (PHB 2014, гл. 10 «Использование заклинаний», гл. 9 «Бой»; «Котёл Таши», «Призыв духа …»;
// «Книга игрока», «Призыв животных»): призванный — союзник со своими хитами; уходит на 0 хитов и когда кончается
// заклинание (концентрация, длительность). Ходит по-разному (state.sum[].turn):
//   after-me — сразу после вашего хода (духи «Котла Таши», стальной защитник, гомункул, дух дикого огня);
//   own-init — своя инициатива (Призыв животных, лесных обитателей, элементалей): кнопка «их ход»;
//   my-turn  — в ваш ход (магическая пушка: вы её задействуете).
// Приказ (order): none — слушается сам; bonus | action — без приказа только Уклоняется (стальной защитник,
// гомункул, оживлённые предметы), пушка без приказа ничего не делает.
//
// Ход призванного в бою: state.sum[].on — его ход идёт; used — что потрачено в его ходу; ord — приказ отдан
// в ваш ход; go — приказ действует в его ходу. Вне боя всё свободно, как в остальном ядре.
// Мастер ведёт врагов: попал ли призванный, решает мастер (КД врага ядро не знает), как и у героя.

import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { makeSubst } from './mods.js';
import { d20Total } from './ctx.js';
import { rollD20 } from './dice.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Как ходят призванные и чего стоит приказ (dict.SUMMON_TURNS, SUMMON_ORDERS). */
const TURN_DEFAULT = 'after-me';
const ORDER_DEFAULT = 'none';

/** Состояния, при которых призванный не действует. */
const NO_ACT = ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
/** Помеха на атаку из своих состояний; преимущество — невидимый. */
const ATK_DIS = ['blinded', 'frightened', 'poisoned', 'prone', 'restrained'];

/** Новый uid из занятых: s1, s2 … @param {string[]} have */
function newUid(have) {
  let i = 1;
  while (have.includes(`s${i}`)) i += 1;
  return `s${i}`;
}

/** Подстановка выборов призванного ($spirit-family.res): у каждого свой выбор. @param {Ctx} c @param {any} s */
export function substOf(c, s) {
  /** @type {Map<string, string[]>} */
  const picked = new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]));
  return makeSubst(c.rules, picked).sub;
}

/** Хозяин формул призванного: круг ячейки, класс заклинателя (Сл и атака заклинаний). @param {any} s */
function ownerOf(s) {
  return { kind: 'creature', id: s.id, cls: s.cls, slot: s.slot };
}

/** Число по формуле призванного. @param {Ctx} c @param {any} s @param {any} f */
function numOf(c, s, f) {
  if (typeof f === 'number') return f;
  return c.num(substOf(c, s)(f), ownerOf(s), { slot: s.slot ?? 0 });
}

/** Найти призванного. @param {Ctx} c @param {string} uid */
function find(c, uid) {
  const s = (c.st.sum || []).find((/** @type {any} */ x) => x.uid === uid);
  if (!s) c.no('none', 'Такого призванного нет. Он уже ушёл');
  return s;
}

// ——— призыв ———

/**
 * Что призывается (до оплаты: если игрок не выбрал существо или выбор существа — отказ need, ничего не тратится).
 * creature — одно существо или список на выбор; from + table — выбор по виду и показателю опасности
 * (Призыв животных: одно ПО 2, два ПО 1, четыре ПО 1/2, восемь ПО 1/4; ×mul от ячейки).
 * @param {Ctx} c @param {any} sum запись summon @param {any} opts {creature?, pick?} @param {any} owner @param {Record<string, number>} more
 * @returns {{creature:string, n:number, pick?:Record<string,string>}}
 */
export function summonPlan(c, sum, opts, owner, more) {
  const rules = c.rules;
  const list = sum.creature ? /** @type {string[]} */ ([]).concat(sum.creature) : null;
  /** @type {string|undefined} */
  let id = list && list.length === 1 ? list[0] : opts.creature;
  /** @type {any[]} */
  let from = [];
  if (list) from = list;
  else if (sum.from) {
    const cap = sum.from.cr !== undefined ? c.num(sum.from.cr, owner, more) : Math.max(...(sum.table || [{ cr: 30 }]).map((/** @type {any} */ t) => t.cr));
    from = [...rules.creatures.values()].filter((/** @type {any} */ x) => x.type === sum.from.type && x.cr !== null && x.cr <= cap).map((/** @type {any} */ x) => x.id);
  }
  if (!id) c.no('need', 'Кого призвать?', { need: { field: 'creature', n: 'Существо', from } });
  if (!from.includes(id)) {
    const x = rules.creatures.get(id);
    if (!x) c.no('unknown', 'Такого существа нет в правилах');
    c.no('bad-creature', `«${x.n}» этим заклинанием не призвать. Выбери из списка`, { need: { field: 'creature', n: 'Существо', from } });
  }
  const x = rules.creatures.get(id);
  let n = sum.n !== undefined ? c.num(sum.n, owner, more) : 1;
  if (sum.table) {
    // строка таблицы: самое большое число существ, которым это существо по силам
    const rows = sum.table.filter((/** @type {any} */ t) => (x.cr ?? 0) <= t.cr);
    n = rows.length ? Math.max(...rows.map((/** @type {any} */ t) => t.n)) : 0;
    if (!n) c.no('bad-creature', `«${x.n}» слишком сильный для этого призыва`);
  }
  if (sum.mul !== undefined) n *= c.num(sum.mul, owner, more);
  // выборы существа (семейство дракона, вид духа): у каждого призыва свои
  /** @type {Record<string,string>} */
  const pick = {};
  for (const ch of x.choose || []) {
    const v = opts.pick?.[ch.id];
    const vals = ch.from?.opts ? ch.from.opts.map((/** @type {any} */ o) => o.id) : null;
    if (vals && !vals.includes(v)) c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: vals } });
    if (!vals && (v === undefined || v === null)) {
      // выбор из списка, который зависит от другого выбора ('$spirit-family.res')
      const sub = makeSubst(rules, new Map(Object.entries(pick).map(([k, w]) => [k, [w]]))).sub;
      const fromList = ch.from?.dmg !== undefined ? sub(ch.from.dmg) : undefined;
      c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: Array.isArray(fromList) ? fromList : [] } });
    }
    pick[ch.id] = v;
  }
  return Object.keys(pick).length ? { creature: id, n, pick } : { creature: id, n };
}

/**
 * Положить призванных в state.sum. Общая дорога для заклинания, умения и команды summon.add.
 * @param {Ctx} c
 * fresh — прежние призванные тем же заклинанием или умением уходят (второй стальной защитник, новый фамильяр).
 * @param {{creature:string, n?:number, via:string, slot?:number, cls?:string, pick?:Record<string,string>, turn?:string, order?:string, thp?:number, hp?:number, opts?:any, fresh?:boolean}} o
 */
export function putSummons(c, o) {
  const x = c.rules.creatures.get(o.creature);
  if (!x) c.no('unknown', 'Такого существа нет в правилах');
  const st = c.st;
  if (o.fresh) summonsGone(c, [o.via]);
  st.sum = st.sum || [];
  /** @type {any} */
  const proto = { id: x.id, via: o.via };
  if (o.slot) proto.slot = o.slot;
  if (o.cls) proto.cls = o.cls;
  if (o.pick) proto.pick = o.pick;
  const turn = o.turn ?? TURN_DEFAULT;
  const order = o.order ?? ORDER_DEFAULT;
  if (turn !== TURN_DEFAULT) proto.turn = turn;
  if (order !== ORDER_DEFAULT) proto.order = order;
  if (o.opts) proto.opts = o.opts;
  let hp = o.hp ?? x.hpAvg;
  if (o.hp !== undefined) proto.hpMax = o.hp;
  if (hp === undefined) {
    try {
      hp = Math.floor(average(substOf(c, proto)(x.hp), c.vars(ownerOf(proto), { slot: proto.slot ?? 0 })));
    } catch {
      hp = 1;
    }
  }
  /** @type {string[]} */
  const uids = [];
  for (let i = 0; i < (o.n ?? 1); i++) {
    const uid = newUid(st.sum.map((/** @type {any} */ s) => s.uid));
    const one = { uid, ...structuredClone(proto), hp: { cur: hp, temp: o.thp ?? 0 } };
    // в бою призванный приходит без своего хода: его ход начнётся по правилу хода
    st.sum.push(one);
    uids.push(uid);
    c.emit('summon.in', { uid, creature: x.id });
  }
  c.out.uids = uids;
  c.dirty();
  return uids;
}

/** summon.add {creature, n?, via, slot?, pick?, opts?}: призванный «вручную» (мастер дал). @param {Ctx} c @param {any} cmd */
export function summonAdd(c, cmd) {
  const sh = c.sheet();
  const rec = c.rules.spells.get(cmd.via);
  const act = sh.acts.find((/** @type {any} */ a) => a.id === cmd.via);
  if (!rec && !act) c.no('none', 'Призвать можно только своим заклинанием или умением');
  const raw = rec?.summon ?? c.rules.acts.get(cmd.via)?.a?.summon;
  if (!raw && !(rec?.tags || []).includes('summon')) c.no('none', `«${rec?.n ?? act?.n}» никого не призывает. Выбери заклинание или умение призыва`);
  const x = c.rules.creatures.get(cmd.creature);
  if (!x) c.no('unknown', 'Такого существа нет в правилах');
  /** @type {Record<string,string>} */
  const pick = {};
  for (const ch of x.choose || []) {
    const v = cmd.pick?.[ch.id];
    if (v === undefined) c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: ch.from?.opts?.map((/** @type {any} */ o) => o.id) ?? [] } });
    pick[ch.id] = v;
  }
  putSummons(c, {
    creature: x.id, n: cmd.n ?? 1, via: cmd.via, slot: cmd.slot ?? rec?.lvl, cls: act?.src?.cls,
    pick: Object.keys(pick).length ? pick : undefined, turn: raw?.turn, order: raw?.order, opts: cmd.opts,
  });
}

/** summon.end {uid}: призванный ушёл (отпустили, исчез по слову мастера). @param {Ctx} c @param {any} cmd */
export function summonEnd(c, cmd) {
  find(c, cmd.uid);
  dropOne(c, cmd.uid, 'gone');
}

/** Убрать одного призванного. @param {Ctx} c @param {string} uid @param {string} why */
function dropOne(c, uid, why) {
  const st = c.st;
  st.sum = (st.sum || []).filter((/** @type {any} */ s) => s.uid !== uid);
  if (!st.sum.length) delete st.sum;
  c.emit('summon.out', { uid, why });
  c.dirty();
}

/**
 * Заклинание или умение кончилось (концентрация, длительность): его призванные уходят вместе с ним.
 * @param {Ctx} c @param {string[]} ids id действующих эффектов, которые ушли
 */
export function summonsGone(c, ids) {
  for (const s of [...(c.st.sum || [])]) if (ids.includes(s.via)) dropOne(c, s.uid, 'spell');
}

// ——— хиты и состояния ———

/** Список видов урона из записи существа (строка с выбором '$spirit-family.res' или список). @param {Ctx} c @param {any} s @param {any} v */
function dmgList(c, s, v) {
  if (v === undefined) return [];
  const out = substOf(c, s)(v);
  return Array.isArray(out) ? out : out ? [out] : [];
}

/**
 * summon.hurt {uid, n, type?}: призванного ранили. Иммунитет → сопротивление (половина вниз) → уязвимость;
 * временные хиты первыми; на 0 хитов призванный уходит.
 * @param {Ctx} c @param {any} cmd
 */
export function summonHurt(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  if (cmd.n < 0) c.no('bad', 'Урон — число не меньше 0');
  let n = cmd.n;
  /** @type {string|undefined} */
  let res;
  if (cmd.type) {
    if (dmgList(c, s, x.imm).includes(cmd.type)) {
      n = 0;
      res = 'imm';
    } else {
      if (dmgList(c, s, x.res).includes(cmd.type)) {
        n = Math.floor(n / 2);
        res = 'res';
      }
      if (dmgList(c, s, x.vuln).includes(cmd.type)) {
        n *= 2;
        res = res ? undefined : 'vuln';
      }
    }
  }
  const t = Math.min(s.hp.temp || 0, n);
  s.hp.temp = (s.hp.temp || 0) - t;
  s.hp.cur = Math.max(0, s.hp.cur - (n - t));
  c.emit('summon.hp', { uid: s.uid, n: -n, cur: s.hp.cur, res });
  c.out.taken = n;
  c.dirty();
  if (s.hp.cur <= 0) dropOne(c, s.uid, 'zero');
}

/** Максимум хитов призванного. @param {Ctx} c @param {any} s */
export function hpMaxOf(c, s) {
  const x = c.rules.creatures.get(s.id);
  if (s.hpMax !== undefined) return s.hpMax;
  if (x.hpAvg !== undefined) return x.hpAvg;
  try {
    return Math.floor(average(substOf(c, s)(x.hp), c.vars(ownerOf(s), { slot: s.slot ?? 0 })));
  } catch {
    return s.hp.cur;
  }
}

/** summon.heal {uid, n}: вылечить призванного (не выше максимума). @param {Ctx} c @param {any} cmd */
export function summonHeal(c, cmd) {
  const s = find(c, cmd.uid);
  if (!(cmd.n >= 0)) c.no('bad', 'Лечение — число не меньше 0');
  const max = hpMaxOf(c, s);
  const before = s.hp.cur;
  s.hp.cur = Math.min(max, before + cmd.n);
  c.emit('summon.hp', { uid: s.uid, n: s.hp.cur - before, cur: s.hp.cur });
  c.out.healed = s.hp.cur - before;
  c.dirty();
}

/** summon.cond {uid, id, off?}: состояние призванного (иммунитет к состоянию — отказ). @param {Ctx} c @param {any} cmd */
export function summonCond(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const has = (s.cond || []).includes(cmd.id);
  if (cmd.off) {
    if (!has) c.no('none', 'Этого состояния у него нет');
    s.cond = s.cond.filter((/** @type {string} */ k) => k !== cmd.id);
    if (!s.cond.length) delete s.cond;
  } else {
    if ((x.cimm || []).includes(cmd.id)) c.no('immune', `«${x.n}» не может быть: ${D.CONDITIONS[cmd.id].toLowerCase()}. Состояние не действует`);
    if (has) c.no('already', 'Это состояние уже есть');
    s.cond = [...(s.cond || []), cmd.id];
  }
  c.emit('summon.cond', { uid: s.uid, id: cmd.id, on: !cmd.off });
  c.dirty();
}

// ——— ход и приказ ———

/** Как ходит и чего стоит приказ. @param {any} s */
const turnOf = (s) => s.turn ?? TURN_DEFAULT;
const orderOf = (/** @type {any} */ s) => s.order ?? ORDER_DEFAULT;

/** Начать ход призванного: всё потраченное вернулось, приказ из вашего хода действует, перезарядка. @param {Ctx} c @param {any} s */
function startOwnTurn(c, s) {
  s.on = true;
  s.used = {};
  if (orderOf(s) !== 'none') {
    if (s.ord) s.go = true;
    else delete s.go;
    delete s.ord;
  }
  // перезарядка (Перезарядка 5–6): к6 в начале его хода
  const x = c.rules.creatures.get(s.id);
  for (const id of [...(s.rc || [])]) {
    const a = actOf(x, id);
    const e = c.dice('1d6', { kind: 'recharge', of: id });
    if (a && e.total >= a.recharge) s.rc = s.rc.filter((/** @type {string} */ k) => k !== id);
  }
  if (s.rc && !s.rc.length) delete s.rc;
}

/** Ход призванного кончился. @param {any} s */
function endOwnTurn(s) {
  delete s.on;
  if (s.used?.reaction) s.used = { reaction: 1 };
  else delete s.used;
  if (turnOf(s) !== 'my-turn') delete s.go;
}

/**
 * Ход героя начался или кончился, бой начался или кончился: призванные по своему правилу хода.
 * @param {Ctx} c @param {'start'|'end'|'fight'|'over'} phase
 */
export function summonsOnTurn(c, phase) {
  for (const s of c.st.sum || []) {
    const t = turnOf(s);
    if (phase === 'fight' || phase === 'over') {
      for (const k of ['on', 'used', 'ord', 'go']) delete s[k];
      continue;
    }
    if (phase === 'start') {
      if (t === 'my-turn') {
        startOwnTurn(c, s);
        delete s.go;
      } else if (s.on) endOwnTurn(s);
      // приказ прошлого хода истёк: новый — в этом ходу
      delete s.ord;
      if (t !== 'my-turn') delete s.go;
    } else {
      if (t === 'my-turn' && s.on) endOwnTurn(s);
      if (t === 'own-init' && s.on) endOwnTurn(s);
      if (t === 'after-me') startOwnTurn(c, s);
    }
  }
  c.dirty();
}

/** summon.turn {uid}: пришёл ход призванных со своей инициативой (все призванные тем же заклинанием). @param {Ctx} c @param {any} cmd */
export function summonTurn(c, cmd) {
  const s = find(c, cmd.uid);
  if (!c.fight) c.no('no-fight', 'Ход бывает только в бою. Начни бой', { go: 'fight.start' });
  if (turnOf(s) === 'after-me') c.no('after-me', 'Он ходит сам, сразу после тебя. Закончи свой ход', { go: 'turn.end' });
  if (turnOf(s) === 'my-turn') c.no('my-turn', 'Он действует в твой ход. Начни свой ход', { go: 'turn.start' });
  if (c.st.turn.me) c.no('my-turn-now', 'Сейчас твой ход. Закончи его, потом ход призванных', { go: 'turn.end' });
  for (const o of c.st.sum) if (o.via === s.via && turnOf(o) === 'own-init') startOwnTurn(c, o);
  c.emit('summon.turn', { uid: s.uid });
  c.dirty();
}

/**
 * summon.order {uid}: приказ призванному (стальной защитник, гомункул — бонусным действием; пушка — задействовать).
 * Один приказ — всем призванным тем же заклинанием или умением.
 * @param {Ctx} c @param {any} cmd
 */
export function summonOrder(c, cmd) {
  const s = find(c, cmd.uid);
  const order = orderOf(s);
  if (order === 'none') c.no('no-order', 'Ему не нужен приказ: он слушается сам');
  if (c.fight) {
    if (!c.st.turn.me) c.no('not-my-turn', 'Приказ отдают в свой ход. Нажми «Мой ход», когда очередь дойдёт до тебя', { go: 'turn.start' });
    if (s.ord || (turnOf(s) === 'my-turn' && s.go)) c.no('already', 'Приказ в этом ходу уже отдан');
    c.spend(order);
  }
  for (const o of c.st.sum) {
    if (o.via !== s.via) continue;
    if (turnOf(o) === 'my-turn') o.go = true;
    else o.ord = true;
  }
  c.emit('summon.order', { uid: s.uid });
  c.dirty();
}

// ——— действия призванного ———

/** Действие существа по id: свои actions, bonus, reactions. @param {any} x @param {string} id */
function actOf(x, id) {
  for (const k of ['actions', 'bonus', 'reactions']) {
    const a = (x[k] || []).find((/** @type {any} */ y) => y.id === id);
    if (a) return a;
  }
  return null;
}

/** Мультиатака существа, в которой есть эта атака. @param {any} x @param {string} id */
function multiWith(x, id) {
  return (x.actions || []).find((/** @type {any} */ a) => (a.multi || []).some((/** @type {any} */ m) => m.a === id));
}

/**
 * Может ли призванный действовать сейчас и что это стоит (только в бою). Тратит время его хода.
 * @param {Ctx} c @param {any} s @param {any} x существо @param {any} a действие @param {{react?:boolean, basic?:boolean}} o
 */
function spendSum(c, s, x, a, o) {
  const name = x.n;
  if ((s.cond || []).some((/** @type {string} */ k) => NO_ACT.includes(k))) c.no('incapacitated', `«${name}» сейчас не может действовать. Сними состояние, когда оно закончится`, { go: 'summon.cond' });
  if (!c.fight) return;
  /** @type {any} */
  const u = (s.used = s.used || {});
  const cost = o.react ? 'reaction' : a.cost;
  if (cost === 'reaction') {
    if (u.reaction) c.no('no-reaction', `Реакция «${name}» уже потрачена. Она вернётся в начале его хода`);
    u.reaction = 1;
    return;
  }
  if (!s.on) {
    const t = turnOf(s);
    if (t === 'after-me') c.no('wait', `«${name}» ходит сразу после тебя. Закончи свой ход`, { go: 'turn.end' });
    if (t === 'my-turn') c.no('wait', `«${name}» действует в твой ход. Начни свой ход`, { go: 'turn.start' });
    c.no('wait', `Сейчас не его ход. Когда придёт очередь призванных, нажми «Их ход»`, { go: 'summon.turn' });
  }
  // без приказа — только Уклонение (стальной защитник, гомункул); пушка без приказа ничего не делает
  if (orderOf(s) !== 'none' && !s.go && !(o.basic && a.id === 'dodge')) {
    c.no('order', `Сначала прикажи «${name}» (${orderOf(s) === 'bonus' ? 'бонусное действие' : 'действие'}). Без приказа он только уклоняется`, { go: 'summon.order' });
  }
  if (cost === 'bonus') {
    if (u.bonus) c.no('no-bonus', `Бонусное действие «${name}» уже потрачено`);
    u.bonus = 1;
    return;
  }
  // действие: мультиатака даёт несколько атак за одно действие
  const m = o.basic ? null : multiWith(x, a.id);
  if (m) {
    const allow = (m.multi.find((/** @type {any} */ y) => y.a === a.id)?.n);
    const n = Math.floor(numOf(c, s, allow)); // «половина круга, вниз»
    if (u.action && u.multi !== m.id) c.no('no-action', `Действие «${name}» уже потрачено`);
    const done = u.atk?.[a.id] || 0;
    if (u.action && done >= n) c.no('no-action', `Все атаки «${name}» в этом ходу сделаны`);
    u.action = 1;
    u.multi = m.id;
    u.atk = { ...(u.atk || {}), [a.id]: done + 1 };
    return;
  }
  if (u.action) c.no('no-action', `Действие «${name}» уже потрачено`);
  u.action = 1;
}

/** Ограниченные использования и перезарядка действия существа. @param {Ctx} c @param {any} s @param {any} a */
function payUses(c, s, a) {
  if (a.recharge) {
    if ((s.rc || []).includes(a.id)) c.no('recharge', `«${a.n}» перезаряжается: к6 в начале его хода, на ${a.recharge}–6 снова готово`);
    s.rc = [...(s.rc || []), a.id];
  }
  if (a.use) {
    const n = numOf(c, s, a.use.n);
    const used = s.uses?.[a.id] || 0;
    if (used >= n) c.no('no-uses', `«${a.n}» больше нельзя до отдыха`, { go: /** @type {string[]} */ ([]).concat(a.use.on).includes('short') ? 'rest.short' : 'rest.long' });
    s.uses = { ...(s.uses || {}), [a.id]: used + 1 };
  }
}

/** Вид урона части: выбор существа, выбор игрока (список). @param {Ctx} c @param {any} s @param {any} d @param {string|undefined} type */
function dmgType(c, s, d, type) {
  const t = substOf(c, s)(d.t);
  if (Array.isArray(t)) {
    if (!type || !t.includes(type)) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
    return type;
  }
  return t;
}

/** Бросить урон действия существа. @param {Ctx} c @param {any} s @param {any} a @param {{crit?:boolean, type?:string}} o */
function rollDmg(c, s, a, o) {
  const sub = substOf(c, s);
  return (a.dmg || []).map((/** @type {any} */ d) => c.dice(sub(String(d.d)), {
    kind: 'dmg', of: a.id, tags: [dmgType(c, s, d, o.type)], owner: ownerOf(s), more: { slot: s.slot ?? 0 }, crit: o.crit,
  }).id);
}

/**
 * summon.attack {uid, with, mode?, adv?, react?, type?}: атака призванного.
 * mode 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон критического попадания.
 * react — атака реакцией (провоцированная атака). Попал ли — говорит мастер.
 * @param {Ctx} c @param {any} cmd
 */
export function summonAttack(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const a = actOf(x, cmd.with);
  if (!a || !a.atk) c.no('bad', 'У него нет такой атаки');
  const mode = cmd.mode ?? 'hit';
  if (mode === 'dmg' || mode === 'crit') {
    c.out.rolls = rollDmg(c, s, a, { crit: mode === 'crit', type: cmd.type });
    return;
  }
  spendSum(c, s, x, a, { react: !!cmd.react });
  const hit = numOf(c, s, a.hit);
  const conds = s.cond || [];
  const adv = [cmd.adv ?? 0];
  if (conds.some((/** @type {string} */ k) => ATK_DIS.includes(k))) adv.push(-1);
  if (conds.includes('invisible')) adv.push(1);
  const up = adv.some((v) => v > 0);
  const down = adv.some((v) => v < 0);
  const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
  const r = rollD20({ adv: how }, c.src);
  /** @type {any} */
  const e = { kind: 'attack', dice: r.dice.map((v) => ({ d: 20, v })), mod: hit, adv: how, crit20: 20, of: a.id, tags: [s.uid] };
  d20Total(e);
  c.logRoll(e);
  c.out.attack = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, with: a.id, uid: s.uid };
  c.dirty();
}

/**
 * summon.use {uid, act, type?}: действие призванного без броска атаки (дыхание со спасброском, лечение, Уклонение,
 * Рывок, Отход, Помощь, Засада). Урон и лечение бросаются; кому — решает игрок (summon.heal, hp.heal).
 * @param {Ctx} c @param {any} cmd
 */
export function summonUse(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const basic = D.BASIC_ACTS.find((/** @type {any} */ b) => b.id === cmd.act && ['dodge', 'dash', 'disengage', 'help', 'hide'].includes(b.id));
  const a = actOf(x, cmd.act) ?? basic;
  if (!a) c.no('bad', 'У него нет такого действия');
  if (!basic && a.atk) c.no('bad', 'Это атака: бросок атаки', { go: 'summon.attack' });
  if (!basic && a.multi) c.no('bad', 'Мультиатака — это несколько атак: бросай каждую', { go: 'summon.attack' });
  spendSum(c, s, x, a, { basic: !!basic });
  if (!basic) payUses(c, s, a);
  /** @type {any} */
  const out = { act: a.id, uid: s.uid };
  if (!basic) {
    if (a.save) {
      out.save = a.save.ab;
      out.dc = a.save.dc === undefined || a.save.dc === 'spell' ? c.num('spell.dc', ownerOf(s)) : numOf(c, s, a.save.dc);
      if (a.save.half) out.half = true;
    }
    if (a.dmg) out.rolls = rollDmg(c, s, a, { type: cmd.type });
    if (a.heal) out.heal = c.dice(substOf(c, s)(String(a.heal)), { kind: 'heal', of: a.id, owner: ownerOf(s), more: { slot: s.slot ?? 0 } }).id;
    if (a.thp) out.thp = c.dice(substOf(c, s)(String(a.thp)), { kind: 'thp', of: a.id, owner: ownerOf(s), more: { slot: s.slot ?? 0 } }).id;
  }
  c.emit('use', { act: a.id });
  c.out.use = out;
  c.dirty();
}

/**
 * Отдых: ограниченные использования действий призванных возвращаются (стальной защитник: «Починка» 3 раза до
 * продолжительного отдыха).
 * @param {Ctx} c @param {string[]} when
 */
export function summonsRecharge(c, when) {
  for (const s of c.st.sum || []) {
    if (!s.uses) continue;
    const x = c.rules.creatures.get(s.id);
    for (const id of Object.keys(s.uses)) {
      const a = actOf(x, id);
      if (a?.use && /** @type {string[]} */ ([]).concat(a.use.on).some((w) => when.includes(w))) delete s.uses[id];
    }
    if (!Object.keys(s.uses).length) delete s.uses;
  }
}
