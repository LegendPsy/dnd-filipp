// @ts-check
// Хиты и жизнь героя (PHB 2014, глава 9 «Бой»: «Урон и лечение», «Опускание до 0 хитов», «Концентрация»):
// «меня ранили» → сопротивления → временные хиты → облик зверя → 0 хитов → спасброски от смерти;
// лечение, временные хиты, концентрация, состояния, истощение.

import * as D from '../format/dict.js';
import { actRec } from './ctx.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

// ——— концентрация ———

/**
 * Концентрация прервана: эффект с концентрацией уходит. why — почему (урон, новое заклинание, недееспособность).
 * @param {Ctx} c @param {string} [why]
 * @returns {any|null} что ушло (для переброса проверки)
 */
export function breakConc(c, why) {
  const st = c.st;
  if (!st.conc) return null;
  const conc = st.conc;
  const gone = (st.act || []).filter((/** @type {any} */ a) => a.conc);
  st.act = (st.act || []).filter((/** @type {any} */ a) => !a.conc);
  st.conc = null;
  c.emit('conc.break', { id: conc.id });
  for (const a of gone) c.emit('act.off', { id: a.id });
  if (why) c.out.concWhy = why;
  c.dirty();
  return { conc, acts: gone };
}

/**
 * Проверка концентрации после урона: спасбросок Телосложения, Сл 10 или половина урона, если она больше.
 * @param {Ctx} c @param {number} dmg
 */
export function concCheck(c, dmg) {
  const st = c.st;
  if (!st.conc || dmg <= 0) return;
  const dc = Math.max(10, Math.floor(dmg / 2));
  const sh = c.sheet();
  const form = sh.form && !sh.form.missing ? sh.form : null;
  const e = c.d20({ kind: 'conc' }, { dc, of: st.conc.id, mod: form ? form.saves.con.v : undefined });
  c.emit('conc.check', { dc, ok: !!e.ok });
  if (!e.ok) e.then = { k: 'conc', lost: breakConc(c, 'damage') };
  else e.then = { k: 'conc', lost: null };
  c.out.conc = { dc, ok: !!e.ok, roll: e.id };
}

/** Состояние недееспособности прерывает концентрацию (PHB, «Концентрация»). @param {Ctx} c */
function concIfIncapacitated(c) {
  c.dirty();
  if (c.st.conc && c.sheet().cond.includes('incapacitated')) breakConc(c, 'incapacitated');
}

// ——— урон ———

/**
 * «Меня ранили»: hp.damage {n, type?, crit?}.
 * Порядок по PHB: прибавки и вычеты к урону → сопротивление (половина вниз) → уязвимость (вдвое); иммунитет — 0.
 * Временные хиты гасят урон первыми. В облике зверя урон идёт зверю, лишнее — герою.
 * @param {Ctx} c @param {any} cmd
 */
export function damage(c, cmd) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв. Вернуть может только мастер (воскрешение)');
  if (cmd.n < 0) c.no('bad', 'Урон — число не меньше 0');
  const sh = c.sheet();
  const type = cmd.type;
  const ctx = type ? { type: [type] } : {};
  let n = cmd.n;
  const plus = sh.changes.get('dmg.taken', ctx, sh.hpOk).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + sh.valueOf(e), 0);
  if (n > 0 && plus) n = Math.max(0, n + plus);
  /** @type {string|undefined} */
  let res;
  if (type) {
    const form = sh.form && !sh.form.missing ? sh.form : null;
    const has = (/** @type {string} */ k) => sh.defense[k].includes(type) || (form && (Array.isArray(form[k]) ? form[k].includes(type) : false));
    if (has('imm')) {
      n = 0;
      res = 'imm';
    } else {
      if (has('res')) {
        n = Math.floor(n / 2);
        res = 'res';
      }
      if (has('vuln')) {
        n *= 2;
        res = res ? undefined : 'vuln'; // сопротивление и уязвимость вместе: урон половина × 2
      }
    }
  }
  c.emit('hp.hit', { n, type, crit: cmd.crit || undefined, res });
  c.out.taken = n;
  if (n <= 0) return;

  // облик зверя: урон сначала зверю; на 0 — свой облик, лишнее переходит герою
  let rest = n;
  if (st.form) {
    const f = st.form;
    const t = Math.min(f.hp.temp, rest);
    f.hp.temp -= t;
    rest -= t;
    const b = Math.min(f.hp.cur, rest);
    f.hp.cur -= b;
    rest -= b;
    if (f.hp.cur > 0) {
      c.dirty();
      concCheck(c, n);
      return;
    }
    st.form = null;
    c.emit('form.out', { over: rest });
    c.dirty();
    if (rest <= 0) {
      concCheck(c, n);
      return;
    }
  }
  hurt(c, rest, !!cmd.crit, { type, taken: n });
  if (st.hp.cur > 0) concCheck(c, n);
}

/**
 * Урон по хитам героя (после облика): временные хиты, 0 хитов, смерть.
 * @param {Ctx} c @param {number} n @param {boolean} crit @param {{type?: string, taken?: number}} [hit] вид урона и сколько пришло всего
 */
function hurt(c, n, crit, hit = {}) {
  const st = c.st;
  const hp = st.hp;
  const t = Math.min(hp.temp, n);
  hp.temp -= t;
  n -= t;
  if (n <= 0) return;
  const max = c.sheet().hp.max;
  const before = hp.cur ?? max;
  if (before === 0) {
    // урон по лежащему без сознания: провал спасброска от смерти, крит — два; урон не меньше максимума — смерть
    st.death = { ok: st.death?.ok ?? 0, fail: st.death?.fail ?? 0 };
    if (n >= max) return die(c, 'massive');
    st.death.fail = Math.min(3, st.death.fail + (crit ? 2 : 1));
    c.emit('death.save', { ok: false, v: 0 });
    if (st.death.fail >= 3) die(c, 'fails');
    c.dirty();
    return;
  }
  if (n < before) {
    hp.cur = before - n;
    c.dirty();
    return;
  }
  const over = n - before;
  if (over >= max) {
    hp.cur = 0;
    return die(c, 'massive');
  }
  // Непоколебимая стойкость и подобное: вместо 0 остаётся 1
  const keep = c.sheet().acts.find((/** @type {any} */ a) => a.hook === 'relentless' && a.res && (c.sheet().res[a.res]?.left ?? 0) > 0 && keepOk(c, a, crit, hit.type));
  if (keep && keep.save && !graveSave(c, keep, hit.taken ?? n)) {
    hp.cur = 0;
    zero(c);
    return;
  }
  if (keep) {
    hp.cur = 1;
    st.res = st.res || {};
    st.res[keep.res] = (st.res[keep.res] || 0) + 1;
    c.emit('res.spend', { res: keep.res, n: 1 });
    c.emit('use', { act: keep.id });
    c.out.kept = keep.id;
    c.dirty();
    return;
  }
  hp.cur = 0;
  zero(c);
}

/**
 * Подходит ли «вместо 0 остаётся 1» к этому удару: условие вида урона у умения (`!type:rad` — не от излучения)
 * и «не от критического попадания» у умений со спасброском («Сила могилы»).
 * @param {Ctx} c @param {any} view @param {boolean} crit @param {string} [type]
 */
function keepOk(c, view, crit, type) {
  const raw = c.rules.acts.get(view.id)?.a;
  if (raw?.save && crit) return false;
  for (const part of String(raw?.if || '').split(' & ')) {
    const m = /^(!?)type:(.+)$/.exec(part.trim());
    if (!m) continue;
    const has = !!type && m[2].split('|').includes(type);
    if (m[1] ? has : !has) return false;
  }
  return true;
}

/**
 * Спасбросок «Силы могилы»: Харизма, Сл 5 + полученный урон. Провал — хиты 0 и использование не тратится.
 * @param {Ctx} c @param {any} view @param {number} taken
 */
function graveSave(c, view, taken) {
  const raw = c.rules.acts.get(view.id)?.a;
  const ab = raw?.save?.ab || 'cha';
  const dc = 5 + taken;
  const e = c.d20({ kind: 'save', ab }, { dc, of: view.id });
  return !!e.ok;
}

/** Хиты упали до 0: без сознания, спасброски от смерти с нуля, концентрация прерывается. @param {Ctx} c */
function zero(c) {
  const st = c.st;
  st.death = { ok: 0, fail: 0 };
  st.cond = (st.cond || []).filter((/** @type {any} */ x) => x.id !== 'unconscious');
  st.cond.push({ id: 'unconscious', src: 'zero' });
  c.emit('hp.zero');
  c.emit('cond.on', { id: 'unconscious' });
  c.dirty();
  breakConc(c, 'zero');
  endOn(c, 'zero'); // эффекты «пока хиты не упадут до 0» (горшок с цветами волны)
}

/** Смерть. @param {Ctx} c @param {string} why */
function die(c, why) {
  const st = c.st;
  st.hp.cur = 0;
  st.death = { ok: st.death?.ok ?? 0, fail: Math.max(st.death?.fail ?? 0, why === 'fails' ? 3 : 0), dead: true };
  breakConc(c, 'dead');
  c.emit('death.dead');
  c.out.dead = why;
  c.dirty();
}

// ——— спасброски от смерти ———

/** roll.death: к20 без характеристики; 10+ успех, 1 — два провала, 20 — 1 хит. @param {Ctx} c */
export function deathSave(c) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв. Вернуть может только мастер (воскрешение)');
  if ((st.hp.cur ?? 1) > 0) c.no('awake', 'Герой в сознании: спасброски от смерти не нужны');
  if (st.death?.stable) c.no('stable', 'Герой стабилизирован: бросать не нужно. Вылечи его, чтобы очнулся', { go: 'hp.heal' });
  const before = { death: { ...(st.death || { ok: 0, fail: 0 }) } };
  const e = c.d20({ kind: 'death' });
  e.then = { k: 'death', before };
  deathOutcome(c, e.nat ?? 0, e.total, !!e.fail);
}

/**
 * Итог спасброска от смерти (и после переброса).
 * @param {Ctx} c @param {number} nat выпало на к20 @param {number} total с прибавками @param {boolean} fail провален сам
 */
export function deathOutcome(c, nat, total, fail) {
  const st = c.st;
  /** @type {any} */
  const d = (st.death = { ok: st.death?.ok ?? 0, fail: st.death?.fail ?? 0 });
  if (!fail && nat === 20) {
    c.emit('death.save', { ok: true, v: 20 });
    revive(c, 1);
    return;
  }
  const ok = !fail && total >= 10;
  if (ok) d.ok++;
  else d.fail = Math.min(3, d.fail + (nat === 1 ? 2 : 1));
  c.emit('death.save', { ok, v: nat });
  if (d.fail >= 3) die(c, 'fails');
  else if (d.ok >= 3) {
    d.stable = true;
    c.emit('death.stable');
  }
  c.dirty();
}

/** death.stable: стабилизировали (Медицина Сл 10, «Уход за умирающим», лечащий набор). @param {Ctx} c */
export function stabilize(c) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв. Вернуть может только мастер (воскрешение)');
  if ((st.hp.cur ?? 1) > 0) c.no('awake', 'Герой в сознании: стабилизировать не нужно');
  st.death = { ok: st.death?.ok ?? 0, fail: st.death?.fail ?? 0, stable: true };
  c.emit('death.stable');
}

/** С 0 хитов снова в строю: спасброски сбрасываются, «без сознания» от 0 хитов снимается. @param {Ctx} c @param {number} hpNow */
function revive(c, hpNow) {
  const st = c.st;
  const was = st.hp.cur;
  st.hp.cur = hpNow;
  st.death = { ok: 0, fail: 0 };
  c.emit('hp.heal', { n: hpNow - was });
  const unc = (st.cond || []).find((/** @type {any} */ x) => x.id === 'unconscious' && x.src === 'zero');
  if (unc) {
    st.cond = st.cond.filter((/** @type {any} */ x) => x !== unc);
    c.emit('cond.off', { id: 'unconscious' });
  }
  c.dirty();
}

// ——— лечение ———

/** «Меня вылечили»: hp.heal {n}. Не выше максимума; в облике зверя лечится зверь. @param {Ctx} c @param {any} cmd */
export function heal(c, cmd) {
  healBy(c, cmd.n);
}

/** @param {Ctx} c @param {number} n */
export function healBy(c, n) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Героя нельзя вылечить: он мёртв. Вернуть может только мастер (воскрешение)');
  if (n < 0) c.no('bad', 'Лечение — число не меньше 0');
  const sh = c.sheet();
  if (st.form && sh.form && !sh.form.missing) {
    const before = st.form.hp.cur;
    st.form.hp.cur = Math.min(sh.form.hp.max, before + n);
    c.emit('hp.heal', { n: st.form.hp.cur - before });
    c.out.healed = st.form.hp.cur - before;
    c.dirty();
    return;
  }
  const before = st.hp.cur;
  const now = Math.min(sh.hp.max, before + n);
  if (before === 0 && now > 0) revive(c, now);
  else {
    st.hp.cur = now;
    c.emit('hp.heal', { n: now - before });
  }
  c.out.healed = now - before;
  c.dirty();
}

/** Временные хиты: не складываются, остаётся большее (PHB). @param {Ctx} c @param {any} cmd */
export function temp(c, cmd) {
  tempBy(c, cmd.n);
}

/** @param {Ctx} c @param {number} n */
export function tempBy(c, n) {
  const st = c.st;
  if (n < 0) c.no('bad', 'Временные хиты — число не меньше 0');
  const hp = st.form ? st.form.hp : st.hp;
  if (n > hp.temp) {
    hp.temp = n;
    c.emit('hp.temp', { n });
  } else c.out.kept = hp.temp;
  c.dirty();
}

// ——— состояния и истощение ———

/** cond.on {id, src?, dur?}. @param {Ctx} c @param {any} cmd */
export function condOn(c, cmd) {
  const st = c.st;
  if (cmd.id === 'exhaustion') c.no('bad', 'Истощение ставится ступенями: «Истощение» в состояниях', { go: 'exh.set' });
  const sh = c.sheet();
  if (sh.defense.cimm.includes(cmd.id)) c.no('immune', `У героя иммунитет к состоянию «${D.CONDITIONS[cmd.id]}»: оно не действует`);
  st.cond = (st.cond || []).filter((/** @type {any} */ x) => x.id !== cmd.id);
  /** @type {any} */
  const x = { id: cmd.id };
  if (cmd.src) x.src = cmd.src;
  if (cmd.dur) x.left = cmd.dur;
  st.cond.push(x);
  c.emit('cond.on', { id: cmd.id });
  concIfIncapacitated(c);
}

/** cond.off {id}. @param {Ctx} c @param {any} cmd */
export function condOff(c, cmd) {
  const st = c.st;
  if (!(st.cond || []).some((/** @type {any} */ x) => x.id === cmd.id)) c.no('none', `Состояния «${D.CONDITIONS[cmd.id]}» на герое нет`);
  st.cond = st.cond.filter((/** @type {any} */ x) => x.id !== cmd.id);
  c.emit('cond.off', { id: cmd.id });
  c.dirty();
}

/** exh.set {n}: ступень истощения 0–6; на 6 — смерть. @param {Ctx} c @param {any} cmd */
export function exhSet(c, cmd) {
  const n = Math.max(0, Math.min(6, cmd.n));
  c.st.exh = n;
  c.emit('exh', { n });
  c.dirty();
  if (n >= 6) die(c, 'exhaustion');
}

/** Эффект закончился сам (время, событие) или его сняли. @param {Ctx} c @param {any} a запись state.act */
export function endAct(c, a) {
  const st = c.st;
  st.act = (st.act || []).filter((/** @type {any} */ x) => x !== a);
  c.emit('act.off', { id: a.id });
  if (a.conc && st.conc?.id === a.id) st.conc = null;
  c.dirty();
}

/** act.end {id}: снять действующий эффект. @param {Ctx} c @param {any} cmd */
export function actEnd(c, cmd) {
  const a = (c.st.act || []).find((/** @type {any} */ x) => x.id === cmd.id);
  if (!a) c.no('none', 'Такого действующего эффекта нет');
  if (a.conc) {
    breakConc(c, 'drop');
    return;
  }
  endAct(c, a);
}

/** conc.drop: прекратить концентрацию (без действия, в любой момент). @param {Ctx} c */
export function concDrop(c) {
  if (!c.st.conc) c.no('none', 'Концентрации сейчас нет');
  breakConc(c, 'drop');
}

/**
 * Эффекты, которые кончаются по событию (Щит — в начале вашего хода; Рывок — в конце хода).
 * @param {Ctx} c @param {string} trigger
 */
export function endOn(c, trigger) {
  for (const a of [...(c.st.act || [])]) {
    const rec = actRec(c.rules, a);
    const end = rec?.eff?.end;
    const list = Array.isArray(end) ? end : end ? [end] : [];
    if (!list.includes(trigger)) continue;
    if (a.conc) breakConc(c, trigger);
    else endAct(c, a);
  }
}
