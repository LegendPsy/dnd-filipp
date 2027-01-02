// @ts-check
// Хиты и жизнь героя (PHB 2014, глава 9 «Бой»: «Урон и лечение», «Опускание до 0 хитов», «Концентрация»):
// «меня ранили» → сопротивления → временные хиты → облик зверя → 0 хитов → спасброски от смерти;
// лечение, временные хиты, концентрация, состояния, истощение.

import * as D from '../format/dict.js';
import { actRec, Refuse } from './ctx.js';
import { addAct, cast, wayOf, wayByHp, spellFormPick, spellFormEnter, advFrom, use, didNote } from './actions.js';
import { hpMaxOf, propsOf, revived, summonsAsleep, summonsDead, summonsGone } from './summons.js';
import { hardy } from './being.js';
import { foesEffGone } from './foes.js';
import { GIFTS, giftName } from './gifts.js';
import { onMeOk, otherRec } from './onme.js';
import { HOLD } from './freed.js';
import { fitIf } from './when.js';
import { fitsRoll } from './mods.js';
import { concPlus, rollCtx } from './rolls.js';
import { rageSaw } from './rage.js';
import { hpIn } from './forms.js';
import { wardTakes } from './ward.js';
import { payWith } from './slots.js';
import { itemDrop } from './things.js';
import { basicAct } from '../format/basic.js';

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
  delete st.concDue;
  c.emit('conc.break', { id: conc.id });
  for (const a of gone) c.emit('act.off', { id: a.id });
  formGone(c, [conc.id, ...gone.map((/** @type {any} */ a) => a.id)]);
  // призванные этим заклинанием уходят вместе с ним
  // early — оборвалась раньше срока (не кончилось время): по правилу «вне контроля» призванный может остаться
  /** @type {Record<string, string|undefined>} */
  const left = {};
  for (const a of gone) left[a.id] = a.left;
  summonsGone(c, [conc.id, ...gone.map((/** @type {any} */ a) => a.id)], { early: why !== 'time', left });
  foesEffGone(c, gone);
  // что держалось на ушедшем (Чувства двойника на Фальшивом двойнике), кончается вместе с ним
  for (const x of [...st.act]) if (st.act.includes(x) && gone.some((/** @type {any} */ a) => actRec(c.rules, x)?.eff?.with === a.id)) endAct(c, x);
  const over = gone.map((/** @type {any} */ a) => effOver(c, a)).reduce((/** @type {any} */ s, /** @type {any} */ x) => ({ ...s, ...x }), {});
  if (why) c.out.concWhy = why;
  c.dirty();
  // «Аура жизни» держала максимум хитов: он снова меньше, и текущие хиты не выше него
  const hp = st.hp?.cur ?? 0;
  hpFit(c, gone);
  if (st.hp && st.hp.cur < hp) over.hp = hp - st.hp.cur;
  return { conc, acts: gone, ...(Object.keys(over).length ? { over } : {}) };
}

/**
 * Облик заклинания (Превращение, Изменение формы) уходит вместе с заклинанием.
 * @param {Ctx} c @param {string[]} ids какие заклинания и эффекты кончились
 */
function formGone(c, ids) {
  const st = c.st;
  if (!st.form || !ids.includes(st.form.via) || !c.rules.spells.get(st.form.via)) return;
  formOff(c);
}

/**
 * Своё тело возвращается: одно место на все выходы из облика (сам, хиты существа кончились, вышло время, упала
 * концентрация). Запас действий существа (Чернильное облако) уходит вместе с ним.
 * @param {Ctx} c @param {number} [over] сколько урона перешло на своё тело
 */
export function formOff(c, over = 0) {
  const st = c.st;
  // временные хиты от заклинания облика уходят вместе с ним
  if (!st.form.hp && st.hp?.temp && st.hp.from === st.form.via) {
    st.hp.temp = 0;
    delete st.hp.from;
    c.emit('hp.temp', { n: 0 });
  }
  bodyResOff(c, st.form.id);
  if (st.cond) st.cond = st.cond.filter((/** @type {any} */ x) => x.src !== 'look');
  st.form = null;
  c.emit('form.out', { over });
  c.dirty();
}

/** Запас действий существа — заново: у нового тела он полный, у ушедшего его нет. @param {Ctx} c @param {string} id */
export function bodyResOff(c, id) {
  const x = c.rules.creatures.get(id);
  for (const a of [...(x?.actions || []), ...(x?.bonus || []), ...(x?.reactions || [])]) if (a.use && c.st.res) delete c.st.res[a.id];
}

/**
 * Проверка концентрации после урона: спасбросок Телосложения, Сл 10 или половина урона, если она больше.
 * cmd — команда урона: слово мастера (adv), вдохновение (insp) и подтверждённые в лотке условия (yes) идут в этот бросок.
 * @param {Ctx} c @param {number} dmg @param {any} [cmd]
 */
export function concCheck(c, dmg, cmd) {
  const st = c.st;
  if (!st.conc || dmg <= 0) return;
  // «урон не прерывает концентрацию на таком заклинании» (Фокусированный вызов, Хватающие щупальца)
  const sp = c.rules.spells.get(st.conc.id);
  if (sp && c.sheet().changes.get('conc.keep', { spell: true, spellId: sp.id, school: sp.school }, c.sheet().hpOk).length) return;
  const top = c.rules.play.concMax;
  const half = Math.max(10, Math.floor(dmg / 2));
  const dc = top ? Math.min(top, half) : half;
  // урон уже нанесён, а кубик ещё не брошен: спасбросок ждёт своей командой (conc.check {due}). Так закрытое окно броска
  // или перезапуск приложения не уносит урон вместе с собой и не прощает спасбросок
  if (cmd?.later) {
    st.concDue = [...(st.concDue || []), dc];
    c.out.concDue = dc;
    c.dirty();
    return;
  }
  concRoll(c, dc, cmd);
}

/**
 * conc.check {dc?}: мастер просит спасбросок концентрации без урона (PHB: «волна захлёстывает корабль» — Сл 10).
 * due — бросить тот, что ждёт после урона (state.concDue): за каждый урон свой, сначала самый давний.
 * @param {Ctx} c @param {any} cmd
 */
export function concAsk(c, cmd) {
  if (!c.st.conc) c.no('none', 'Концентрации сейчас нет: бросать нечего');
  if (cmd.due) {
    const [first, ...rest] = c.st.concDue || [];
    if (first === undefined) c.no('none', 'Спасбросок концентрации уже брошен');
    if (rest.length) c.st.concDue = rest;
    else delete c.st.concDue;
    concRoll(c, first, cmd);
    return;
  }
  const dc = cmd.dc ?? 10;
  if (!(Number.isInteger(dc) && dc >= 1)) c.no('bad', 'Сложность — целое число от 1');
  concRoll(c, dc, cmd);
}

/**
 * Спасбросок Телосложения на концентрацию со сложностью dc; провал — концентрация уходит.
 * Это спасбросок, как любой другой (Алексей 2026-12-20: лоток «не всё собирает… перед броском»): слово мастера,
 * вдохновение по книге и ответы «Да» из лотка приходят с командой, что его вызвала (hp.damage, conc.check).
 * @param {Ctx} c @param {number} dc @param {any} [cmd]
 */
function concRoll(c, dc, cmd = {}) {
  const st = c.st;
  const sh = c.sheet();
  const form = sh.form && !sh.form.missing ? sh.form : null;
  const { adv, advBy } = advFrom(c, cmd);
  // «против концентрации» (Песнь клинка: + Интеллект к спасброскам концентрации) — это и есть такой спасбросок: условие выполнено
  const e = c.d20({ kind: 'conc' }, { dc, adv, advBy, of: st.conc.id, mod: form ? form.saves.con.v + concPlus(sh, rollCtx({ kind: 'conc' }, sh)) : undefined, yes: ['vs:concentration', ...(cmd.yes || [])] });
  c.emit('conc.check', { dc, ok: !!e.ok });
  if (!e.ok) e.then = { k: 'conc', lost: breakConc(c, 'damage') };
  else e.then = { k: 'conc', lost: null };
  c.out.conc = { dc, ok: !!e.ok, roll: e.id };
}

/**
 * Недееспособный теряет концентрацию. «Дар железного разума» держит её, пока герой в сознании и не окаменел.
 * @param {Ctx} c
 */
export function concAsleep(c) {
  const sh = c.sheet();
  if (!c.st.conc || !sh.cond.includes('incapacitated')) return;
  if (!sh.cond.some((/** @type {string} */ k) => k === 'unconscious' || k === 'petrified') && sh.changes.get('conc.awake', undefined, sh.hpOk).length) return;
  breakConc(c, 'incapacitated');
}

/**
 * Бросок концентрации изменили после броска (переброс, кость к броску, ещё к20, «провал стал успехом» — Обостритель разума):
 * итог снова решает, держится ли концентрация. Стал успехом — ушедшее возвращается; стал провалом — уходит.
 * @param {Ctx} c @param {any} e запись броска из журнала
 */
export function concAfterRoll(c, e) {
  // инициативу перебросили сразу после броска: в бою стоит новое число
  if (e?.kind === 'init' && c.st.turn && [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'init') === e) {
    c.st.turn = { ...c.st.turn, init: e.total };
    c.dirty();
  }
  if (e?.then?.k === 'deed') { deedRoll(c, e); return; }
  // то же для спасброска от смерти (Везунчик, переброс, кость союзника, Знамение): итог решается заново от счёта до броска
  if (e?.then?.k === 'death') {
    const st0 = c.st;
    const unc = (st0.cond || []).some((/** @type {any} */ x) => x.id === 'unconscious');
    if (st0.hp.cur > 0) {
      // прошлый бросок был 20 и поднял героя: вернуть как было до него
      st0.hp.cur = 0;
      if (!unc) st0.cond = [...(st0.cond || []), { id: 'unconscious', src: 'zero' }];
    }
    st0.death = { ...e.then.before.death };
    c.dirty();
    deathOutcome(c, e.nat, e.total, !!e.fail);
    return;
  }
  if (e?.then?.k !== 'conc') return;
  const st = c.st;
  if (!e.then.lost && !e.ok) e.then.lost = breakConc(c, 'damage');
  else if (e.then.lost && e.ok) {
    const { conc, acts } = e.then.lost;
    if (st.conc) breakConc(c, 'new');
    st.conc = conc;
    st.act = [...(st.act || []), ...acts];
    // и то, что пришло с концом заклинания, отменяется: вялости нет, временные хиты на месте
    const over = e.then.lost.over;
    if (over?.tail) st.act = st.act.filter((/** @type {any} */ a) => a.id !== over.tail);
    if (over?.temp && over.temp > st.hp.temp) Object.assign(st.hp, { temp: over.temp, from: acts.find((/** @type {any} */ a) => actRec(c.rules, a)?.eff?.temp)?.id });
    c.emit('conc.start', { id: conc.id });
    for (const a of acts) c.emit('act.on', { id: a.id });
    e.then.lost = null;
    c.dirty();
    if (over?.hp) st.hp.cur = Math.min(c.sheet().hp.max, st.hp.cur + over.hp);
  }
  c.emit('conc.check', { dc: e.dc, ok: !!e.ok });
}

/** Общее действие, у которого эффект решает проверка (rolls.eff), по меткам броска. @param {Ctx} c @param {string[]|undefined} tags */
export const deedOf = (c, tags) => (tags || []).map((t) => basicAct(c.rules, t)).find((a) => a?.rolls?.eff);

/**
 * Проверка общего действия, от которой ложится его эффект («Засада» 2024: удалась, и вы невидимы). Действие уже оплачено командой use,
 * эффект решает итог: хватило — лёг и помнит число (по нему вас ищут), не хватило — не лёг. Бросок помнит, что было до него
 * (then.was): переброс, кость к броску и слово мастера решают заново.
 * @param {Ctx} c @param {any} e запись броска
 */
export function deedRoll(c, e) {
  const a = e.then?.k === 'deed' ? basicAct(c.rules, e.then.act) : deedOf(c, e.tags);
  if (!a?.rolls?.eff) return;
  const st = c.st;
  const mine = (/** @type {any} */ x) => x.id === a.id && x.src === 'basic';
  if (e.then?.k === 'deed') st.act = [...(st.act || []).filter((/** @type {any} */ x) => !mine(x)), ...(e.then.was ? [e.then.was] : [])];
  else e.then = { k: 'deed', act: a.id, was: (st.act || []).find(mine) || null };
  if (!e.fail && e.total >= a.rolls.dc) addAct(c, { id: a.id, src: 'basic', left: a.eff.dur, opts: { n: e.total } });
  c.dirty();
}

/**
 * Концентрация на заклинании невозможна (Ярость варвара, PHB: «не можете накладывать заклинания и концентрироваться на них»):
 * держимое заклинание прерывается. Умения «как будто концентрируетесь на заклинании» Ярость не трогает: это не заклинания.
 * Зовётся после каждой команды.
 * @param {Ctx} c
 */
export function concTidy(c) {
  const st = c.st;
  dodgeTidy(c);
  if (!st.conc) {
    delete st.concDue; // держать больше нечего: и спасбросок за прошлый урон не нужен
    return;
  }
  const sh = c.sheet();
  if (!sh.no?.conc) return;
  const spellId = st.conc.id === 'ready' ? (st.act || []).find((/** @type {any} */ a) => a.id === 'ready')?.opts?.spell : st.conc.id;
  if (spellId && c.rules.spells.get(spellId)) breakConc(c, 'no-conc');
}

// ——— урон ———

/**
 * «Меня ранили»: hp.damage {n, type?, crit?}.
 * Порядок по PHB: прибавки и вычеты к урону → сопротивление (половина вниз) → уязвимость (вдвое); иммунитет — 0.
 * Магическая защита волшебника берёт урон раньше всего этого, герою остаётся остаток (core/ward.js).
 * Временные хиты гасят урон первыми. В облике зверя урон идёт зверю, лишнее — герою.
 * @param {Ctx} c @param {any} cmd
 */
export function damage(c, cmd) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if (cmd.n < 0) c.no('bad', 'Урон — число не меньше 0');
  const sh = c.sheet();
  const type = cmd.type;
  const ctx = type ? { type: [type] } : {};
  // flat — принятый за другого урон «нельзя уменьшить или предотвратить» (Аура стража): ни вычетов, ни защиты, ни сопротивлений
  const flat = !!cmd.flat;
  let n = flat ? cmd.n : halved(c, sh, cmd);
  // урона не будет вовсе (Татуировка поглощения): защите брать нечего
  const ward = c.voidHit || flat ? 0 : wardTakes(c, n);
  n -= ward;
  const taken = flat ? [] : [...sh.changes.get('dmg.taken', ctx, sh.hpOk), ...askTaken(c, sh, cmd, ctx)];
  const plus = taken.reduce((s, e) => s + sh.valueOf(e), 0);
  if (n > 0 && plus) {
    const from = n;
    n = Math.max(0, n + plus);
    // постоянный вычет (Мастер тяжёлых доспехов) пишется рядом с Парированием: окно говорит, кто и сколько снял
    if (n < from) c.out.less = [...(c.out.less || []), { n: taken.map((e) => e.src?.n).filter(Boolean).join(', '), v: -plus, cut: from - n, from }];
  }
  /** @type {string|undefined} */
  let res;
  const resHit = c.resHit;
  c.resHit = false;
  const gone = c.voidHit;
  c.voidHit = null;
  // вид урона не назван: сопротивление и уязвимость «всему урону» (Окаменевший) работают и без него
  if (!type && !flat) {
    const every = (/** @type {string} */ k) => sh.changes.get(`${k}.all`, undefined, sh.hpOk).length > 0;
    const half = resHit || every('res');
    if (half) n = Math.floor(n / 2);
    if (every('vuln')) n *= 2;
    if (half !== every('vuln')) res = half ? 'res' : 'vuln';
  }
  if (type) {
    const form = sh.form && !sh.form.missing ? sh.form : null;
    const ask = askDefense(c, sh, cmd);
    const has = (/** @type {string} */ k) => sh.defense[k].includes(type) || ask.has(k) || (form && (Array.isArray(form[k]) ? form[k].includes(type) : false));
    if (has('imm')) {
      // иммунитет уже был, а маска дракона его повторяет: половина пришедшего возвращается хитами (defense.absorb)
      const back = sh.defense.absorb?.includes(type) ? Math.floor(n / 2) : 0;
      n = 0;
      res = 'imm';
      if (back) { healBy(c, back); c.out.absorbed = back; }
    } else {
      if (resHit || has('res')) {
        n = Math.floor(n / 2);
        res = 'res';
      }
      if (has('vuln')) {
        n *= 2;
        res = res ? undefined : 'vuln'; // сопротивление и уязвимость вместе: урон половина × 2
      }
    }
  }
  // урон исчез целиком (Татуировка поглощения, Маска Шута): хиты возвращаются от того, что пришло бы после сопротивлений
  if (gone) {
    c.emit('hp.hit', { n: 0, type, crit: cmd.crit || undefined, res: 'imm' });
    c.out.taken = 0;
    c.out.gone = n;
    const back = gone === 'all' ? n : gone === 'half' ? Math.floor(n / 2) : 0;
    if (back) healBy(c, back);
    return;
  }
  // роза рассыпается вместо раны: смотрим на урон после сопротивления (dmg.void.<вид>, ОЩ-183)
  const shell = n > 0 && type ? sh.changes.get(`dmg.void.${type}`, undefined, sh.hpOk).find((/** @type {any} */ e) => n > sh.valueOf(e) && e.src?.uid) : undefined;
  if (shell) {
    c.out.crumb = shell.src.n;
    c.out.taken = 0;
    c.emit('hp.hit', { n: 0, type, crit: cmd.crit || undefined, res: 'imm' });
    itemDrop(c, { uid: shell.src.uid, n: 1 });
    return;
  }
  // less — сколько сняли умения (Парирование): окно броска пишет это под кубиком
  const cut = (c.out.less || []).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.cut, 0);
  c.emit('hp.hit', { n, type, crit: cmd.crit || undefined, res, less: c.out.less ? cut : undefined, ward: ward || undefined });
  c.out.taken = n;
  // что сработало из защиты и откуда: экран пишет «Сопротивление огню (Тифлинг): урон вдвое меньше»
  if (type && (res || (sh.defense.res.includes(type) && sh.defense.vuln.includes(type)))) {
    const from = (/** @type {string} */ k) => sh.defense.from?.[`${k}.${type}`] || [];
    const src = (/** @type {string} */ k) => sh.defense.src?.[`${k}.${type}`] || [];
    c.out.def = res ? { k: res, type, from: from(res), src: src(res), back: c.out.absorbed } : { k: 'both', type, from: [...from('res'), ...from('vuln')], src: [...src('res'), ...src('vuln')] };
  }
  if (n <= 0) return;
  rageSaw(c, { hurt: true });
  wokeUp(c);

  // облик зверя: урон сначала зверю; на 0 — свой облик, лишнее переходит герою
  let rest = n;
  if (st.form?.hp) {
    const f = st.form;
    const t = Math.min(f.hp.temp, rest);
    f.hp.temp -= t;
    rest -= t;
    const b = Math.min(f.hp.cur, rest);
    f.hp.cur -= b;
    rest -= b;
    // «Неутомимый» у тела кабана: 1 хит вместо 0, раз до короткого отдыха
    if (f.hp.cur <= 0 && hardy(propsOf(c.rules.creatures.get(f.id)), n, f.hardy)) {
      f.hp.cur = 1;
      f.hardy = true;
      c.out.hardy = true;
    }
    if (f.hp.cur > 0) {
      c.dirty();
      concCheck(c, n, cmd);
      return;
    }
    const via = st.form.via;
    formOff(c, rest);
    // облик заклинания кончился на 0 хитов — заклинание кончается тоже (Превращение)
    if (st.conc?.id === via) breakConc(c, 'form');
    if (rest <= 0) {
      concCheck(c, n, cmd);
      return;
    }
  }
  hurt(c, rest, !!cmd.crit, { type, taken: n, ask: cmd.t === 'hp.damage' && cmd.crit === undefined });
  if (st.wake) st.wake.dmg = n;
  if (st.hp.cur > 0 || (c.sheet().flags.zeroAwake && !c.sheet().cond.includes('unconscious'))) concCheck(c, n, cmd);
}

/** Урон будит: «Усыпление», «Дрёма», «Гипнотический узор» (on.wake) кончаются сами, экран говорит об этом (out.woke). @param {Ctx} c */
function wokeUp(c) {
  const st = c.st;
  const wakes = (/** @type {string|undefined} */ id) => (id ? c.rules.spells.get(id)?.on?.wake : false);
  const ids = new Set();
  for (const x of [...(st.cond || [])]) if (wakes(x.sp)) { ids.add(x.sp); condOff(c, { id: x.id, by: x.by }); }
  for (const a of [...(st.act || [])]) if (a.src === 'other' && wakes(a.spell)) { ids.add(a.spell); endAct(c, a); }
  if (ids.size) c.out.woke = [...ids].map((id) => c.rules.spells.get(id)?.n);
}

/** Умения, которые отмечают вместе с уроном: урон вдвое, сопротивление ему, урона нет совсем или его примут временные хиты. */
export const HALVES = new Set(['half-dmg', 'res-dmg', 'void-dmg', 'soak-dmg']);

/**
 * Отмечают ли это умение вместе с уроном: делит его (HALVES) или уменьшает на число (less: Парирование, Отражение снарядов).
 * @param {any} raw
 */
export const withDamage = (raw) => !!raw && (HALVES.has(raw.hook) || raw.less !== undefined);

/**
 * Можно ли нажать «уменьшить урон» и отдельно от своего урона: умение помогает и другим (союзнику, к чужому броску)
 * или идёт от эффекта (кости «Бастиона закона» бывают и на другом). Только своё отмечают в «Меня ранили».
 * @param {any} raw @param {any} view
 */
export const lessAlone = (raw, view) => !!view?.from || /** @type {string[]} */ ([]).concat(raw?.when ?? []).some((w) => w.startsWith('ally-') || w === 'other-roll');

/**
 * Половина урона только от атаки (Невероятное уклонение), а не от любого удара (Теневая защита татуировки):
 * со спасброском Ловкости такое вместе не бывает. @param {any} raw
 */
export const onlyFromAttack = (raw) => {
  const when = /** @type {string[]} */ ([]).concat(raw?.when ?? []);
  return when.length > 0 && when.every((w) => w === 'hit' || w === 'hit-melee' || w === 'ally-hit');
};

/**
 * Урон делится до прибавок и сопротивлений.
 * dex: 'ok'|'fail' — спасбросок Ловкости от эффекта «при успехе половина урона», n — полный урон.
 *   Увёртливость (when half-save, само): успех — 0, провал — половина; без неё: успех — половина, провал — весь.
 *   Круг силы (okOnly): успех — 0, провал — весь.
 *   Мастер щитов (реакция, со щитом): при успехе 0 — если реакция ещё есть, тратится сама.
 * dodge: true (by — каким умением, если их несколько) — реакцией урон вдвое (hook half-dmg, Невероятное уклонение) или сопротивление ему
 *   (hook res-dmg, Спектральная защита, Растворение в рое), или урона нет совсем (hook void-dmg, татуировки поглощения); тратит и своё использование.
 *   by бывает и умением с less (Парирование): его цена и бросок идут обычной командой use, число вычитается первым.
 *   also — ещё умения, которые реакцию не тратят (кости «Бастиона закона» рядом с реакцией). opts — ответы умению: ячейка slot, запас pool, сколько костей dice.
 * @param {Ctx} c @param {any} sh @param {any} cmd
 */
function halved(c, sh, cmd) {
  let n = cmd.n;
  const acts = (/** @type {(raw:any) => boolean} */ f) => sh.acts.filter((/** @type {any} */ a) => a.ok !== false && f(c.rules.acts.get(a.id)?.a || a));
  if (cmd.dex !== undefined) {
    if (cmd.dex !== 'ok' && cmd.dex !== 'fail') c.no('bad', 'Отметьте, спасся ли герой: спасбросок Ловкости успешен или провален');
    if (cmd.dodge && cmd.by === undefined) c.no('bad', 'Невероятное уклонение — от атаки, а не от спасброска');
    const half = (/** @type {any} */ raw) => /** @type {string[]} */ ([]).concat(raw.when).includes('half-save');
    const evade = acts((raw) => half(raw) && raw.cost === 'auto' && !raw.okOnly)[0];
    // Круг силы: спасся — урона нет, провалил — весь
    const calm = acts((raw) => half(raw) && raw.okOnly)[0];
    const shield = acts((raw) => half(raw) && raw.cost === 'reaction')[0];
    const ok = cmd.dex === 'ok';
    if (evade && !sh.cond.includes('incapacitated')) {
      n = ok ? 0 : Math.floor(n / 2);
      c.emit('use', { act: evade.id });
    } else if (ok && calm) {
      n = 0;
      c.emit('use', { act: calm.id });
    } else if (ok && shield && !sh.no.reaction && !c.st.turn?.used?.reaction) {
      c.spend('reaction');
      c.emit('use', { act: shield.id });
      n = 0;
    } else if (ok) n = Math.floor(n / 2);
  }
  if (!cmd.dodge) return n;
  const by = /** @type {(string|undefined)[]} */ ([cmd.by, ...(cmd.also || [])]);
  const picked = by.map((id) => {
    const sp = id !== undefined && !c.rules.acts.get(id) && c.rules.spells.get(id);
    if (sp && sp.less !== undefined) return { id, spell: sp };
    const a = acts((raw) => (id === undefined ? HALVES.has(raw.hook) : withDamage(raw) && raw.id === id))[0];
    if (!a) c.no('none', 'У героя нет умения, которое уменьшает этот урон');
    return a;
  });
  const isLess = (/** @type {any} */ a) => !!a.spell || c.rules.acts.get(a.id)?.a?.less !== undefined;
  // сначала вычеты, потом «вдвое»: сопротивление и половина считаются от уже уменьшенного урона (PHB гл. 9)
  picked.sort((a, b) => Number(isLess(b)) - Number(isLess(a)));
  for (const a of picked) {
    if (a.spell) {
      n -= lessSpell(c, a.spell, n, cmd.opts || {});
      continue;
    }
    const raw = c.rules.acts.get(a.id)?.a || a;
    // только к урону своего вида («Дар цветного дракона»: стихии и яд)
    if (raw.if && cmd.type && !fitIf(String(c.subst().any(raw.if)), { type: [cmd.type] }).ok) c.no('type', `«${raw.n || a.n}» не помогает от урона этого вида`);
    if (raw.less !== undefined) {
      n -= lessen(c, raw, n, cmd.opts || {});
      continue;
    }
    // временные хиты умения встают до урона и принимают его (Гробница Левистуса): цена, запас и эффект — обычной командой use
    if (raw.hook === 'void-dmg' && raw.eff) {
      // урона нет, и неуязвимость остаётся дальше (Первородный страж): эффект и цена — обычной командой use
      c.inDmg = true;
      try {
        use(c, { t: 'use', act: raw.id });
      } finally {
        c.inDmg = false;
      }
      c.voidHit = raw.back || 'none';
      continue;
    }
    // сопротивление остаётся и после этого удара (Сияющие сферы: до начала вашего следующего хода): цена, запас и эффект — командой use
    if (raw.hook === 'res-dmg' && raw.eff) {
      if (!cmd.type) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: Object.keys(D.DAMAGE) } });
      c.inDmg = true;
      try {
        use(c, { t: 'use', act: raw.id });
      } finally {
        c.inDmg = false;
      }
      const held = (c.st.act || []).find((/** @type {any} */ x) => x.id === (raw.eff.id || raw.id));
      if (held) held.opts = { ...held.opts, res: [cmd.type] };
      c.dirty();
      c.resHit = true;
      continue;
    }
    if (raw.hook === 'soak-dmg') {
      c.inDmg = true;
      try {
        use(c, { t: 'use', act: raw.id, opts: { fresh: true } });
      } finally {
        c.inDmg = false;
      }
      c.out.soak = { act: raw.id, thp: c.st.hp.temp };
      continue;
    }
    // «Растворение в рое» — столько раз, каков бонус мастерства
    if (raw.use) {
      const r = sh.res[raw.id];
      if (!r || r.left <= 0) c.no('used', `«${raw.n}» уже использовано: вернётся после отдыха`, { go: 'rest.long' });
    }
    c.spend(raw.cost);
    if (raw.use) {
      c.st.res = { ...(c.st.res || {}), [raw.id]: (c.st.res?.[raw.id] || 0) + 1 };
      c.emit('res.spend', { res: raw.id, n: 1 });
      c.dirty();
    }
    c.emit('use', { act: a.id });
    // сопротивление этому урону считается вместе с остальными: два сопротивления урон вчетверо не делят
    if (raw.hook === 'half-dmg') n = Math.floor(n / 2);
    else if (raw.hook === 'void-dmg') c.voidHit = raw.back || 'none';
    else c.resHit = true;
  }
  return n;
}

/**
 * Умение уменьшает урон на число: цену, запас и бросок ведёт обычная команда use, а здесь выпавшее вычитается.
 * less: 'roll' — на итог броска умения; 'all' — весь урон; иначе формула (Песнь защиты: 5 × круг ячейки).
 * @param {Ctx} c @param {any} raw @param {number} n сколько урона пришло @param {any} o ответы: slot, pool, dice (сколько костей)
 * @returns {number} сколько урона снято (не больше пришедшего)
 */
function lessen(c, raw, n, o) {
  const { dice, ...rest } = o;
  c.inDmg = true;
  try {
    use(c, { t: 'use', act: raw.id, opts: { ...rest, ...(dice !== undefined ? { n: dice } : {}) } });
  } catch (err) {
    // n команды — сам урон: «сколько костей» спрашивается под своим именем
    if (err instanceof Refuse && err.need?.field === 'n') err.need = { ...err.need, field: 'dice' };
    throw err;
  } finally {
    c.inDmg = false;
  }
  const rolled = (c.h.log || []).find((/** @type {any} */ e) => e.id === c.out.use.rolls.at(-1));
  const v = raw.less === 'all' ? n : raw.less === 'roll' ? rolled.total : c.num(raw.less, { cls: c.sheet().acts.find((/** @type {any} */ x) => x.id === raw.id)?.src?.cls }, { slot: o.slot ?? 0 });
  const cut = Math.min(n, Math.max(0, v));
  c.out.less = [...(c.out.less || []), { act: raw.id, v, cut, from: n }];
  // урона не осталось: снаряд пойман, и его можно бросить обратно (Отражение снарядов)
  if (raw.eff?.onZero && n > 0 && cut === n) addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur });
  return cut;
}

/**
 * То же у заклинания-реакции (less у заклинания: Ответный удар): ячейку, реакцию и бросок ведёт обычное накладывание.
 * @param {Ctx} c @param {any} rec @param {number} n сколько урона пришло @param {any} o ответы: slot
 * @returns {number} сколько урона снято
 */
function lessSpell(c, rec, n, o) {
  const pay = payWith(c.sheet(), c.rules, rec);
  if (o.slot === undefined && (pay.slots?.length ?? 0) > 1) c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from: pay.slots } });
  const was = c.out.cast;
  c.inDmg = true;
  try {
    cast(c, { t: 'cast', spell: rec.id, ...pay.cmd, ...(o.slot ? { slot: o.slot } : {}) });
  } finally {
    c.inDmg = false;
  }
  if (was) c.out.cast = was; else delete c.out.cast;
  const v = (c.h.log || []).filter((/** @type {any} */ e) => e.of === rec.id && e.kind === 'die').at(-1)?.total ?? 0;
  const cut = Math.min(n, Math.max(0, v));
  c.out.less = [...(c.out.less || []), { act: rec.id, n: rec.n, v, cut, from: n }];
  return cut;
}

/** Условия защиты, которые решает сам удар: немагический он или нет, от атаки оружием, от заклинания, от ловушки, от выдоха. calm: спрашивать только вне боя. */
const HIT_ASK = {
  'vs:nonmagical': { field: 'magic', ok: (/** @type {any} */ cmd) => cmd.magic === false, n: 'Удар был магическим (волшебное оружие или заклинание)?', name: 'Магический удар' },
  'vs:no-silver': { field: 'silver', ok: (/** @type {any} */ cmd) => cmd.silver === false, n: 'Удар был магическим (волшебное оружие или заклинание) или посеребрённым?', name: 'Магический или серебряный удар' },
  'vs:no-adamantine': { field: 'adamantine', ok: (/** @type {any} */ cmd) => cmd.adamantine === false, n: 'Удар был магическим (волшебное оружие или заклинание) или адамантиновым?', name: 'Магический или адамантиновый удар' },
  'vs:no-bane-weapon': { field: 'bane', ok: (/** @type {any} */ cmd) => cmd.bane === false, n: 'Вас ударили магическим или посеребрённым оружием?', name: 'Магическое или серебряное оружие' },
  'vs:weapon-attack': { field: 'weapon', ok: (/** @type {any} */ cmd) => cmd.weapon === true, n: 'Это урон от атаки оружием?', name: 'Атака оружием' },
  'vs:spell': { field: 'spell', ok: (/** @type {any} */ cmd) => cmd.spell === true, n: 'Это урон от заклинания?', name: 'Заклинание' },
  'vs:unharmed': { field: 'unharmed', ok: (/** @type {any} */ cmd) => cmd.unharmed === true, n: 'Урон нанесло существо, которому вы сами не вредили с последнего долгого отдыха? Ловушка и падение не считаются', name: 'Существо, которому вы не вредили' },
  'vs:ranged': { field: 'ranged', ok: (/** @type {any} */ cmd) => cmd.ranged === true, n: 'Это урон от дальнобойной атаки оружием?', name: 'Дальнобойная атака' },
  'vs:breath': { field: 'breath', ok: (/** @type {any} */ cmd) => cmd.breath === true, n: 'Это урон от драконьего дыхания?', name: 'Дыхание дракона' },
  'vs:trap': { field: 'trap', ok: (/** @type {any} */ cmd) => cmd.trap === true, n: 'Это урон от ловушки?', name: 'Ловушка', calm: true },
};

/**
 * Сопротивление, иммунитет и уязвимость с условием про сам удар («Каменная кожа» — немагический урон,
 * «Защита от оружия» — урон атакой оружием). Ядро про удар не знает: если такое условие есть, а в команде
 * нет ответа (magic, weapon), — отказ need, экран спросит и повторит команду.
 * Условия, которые ядро не может решить и по ответу (другие vs:), остаются подсказкой листа.
 * @param {Ctx} c @param {any} sh лист @param {any} cmd hp.damage
 * @returns {Set<string>} какие из res, imm, vuln включились
 */
function askDefense(c, sh, cmd) {
  /** @type {Set<string>} */
  const on = new Set();
  for (const h of sh.hints) {
    const m = /^(res|imm|vuln)\.(.+)$/.exec(h.k);
    if (!m || (m[2] !== cmd.type && !(m[2] === 'all' && m[1] !== 'imm'))) continue;
    if (hitFits(c, h, cmd)) on.add(m[1]);
  }
  return on;
}

/**
 * Подходит ли сам удар под условия подсказки. Нет ответа в команде — отказ need: экран спросит.
 * Условие, которое и ответом не решить (другие vs:), — «не подходит»: остаётся подсказкой листа.
 * @param {Ctx} c @param {any} h подсказка листа @param {any} cmd hp.damage
 */
function hitFits(c, h, cmd) {
  if (!h.ask.every((/** @type {string} */ a) => a in HIT_ASK)) return false;
  let ok = true;
  for (const a of h.ask) {
    const q = /** @type {any} */ (HIT_ASK)[a];
    if (cmd[q.field] === undefined && q.calm && c.fight) { ok = false; continue; }
    if (cmd[q.field] === undefined) c.no('need', q.n, { need: { field: q.field, n: q.name, from: [true, false] } });
    if (!q.ok(cmd)) ok = false;
  }
  return ok;
}

/**
 * Прибавки и вычеты к урону с условием про сам удар: «Мастер тяжёлых доспехов» снимает 3 только с немагического удара.
 * @param {Ctx} c @param {any} sh лист @param {any} cmd hp.damage @param {Record<string, any>} ctx вид урона
 * @returns {any[]} записи подсказок, которые подошли
 */
function askTaken(c, sh, cmd, ctx) {
  return sh.hints.filter((/** @type {any} */ h) => h.k === 'dmg.taken' && h.ask.length && fitsRoll(h, ctx) && hitFits(c, h, cmd));
}

/**
 * Урон по хитам героя (после облика): временные хиты, 0 хитов, смерть.
 * @param {Ctx} c @param {number} n @param {boolean} crit
 * @param {{type?: string, taken?: number, ask?: boolean}} [hit] вид урона, сколько пришло всего, спросить ли про крит, когда он важен
 */
function hurt(c, n, crit, hit = {}) {
  const st = c.st;
  const hp = st.hp;
  // весь пришедший урон: временные хиты принимают его, но герой всё равно ранен (Советы мудреца)
  const came = n;
  const t = Math.min(hp.temp, n);
  hp.temp -= t;
  n -= t;
  if (t && !hp.temp) {
    delete hp.from;
    endOn(c, 'temp-out');
    // облик, который держат его временные хиты (Превращение 2024): кончились они — кончилось заклинание
    if (st.form && !st.form.hp && formRule(c)?.thp === 'out') {
      const via = st.form.via;
      formOff(c);
      if (st.conc?.id === via) breakConc(c, 'form');
    }
  }
  const max = c.sheet().hp.max;
  const before = hp.cur ?? max;
  // при 0 хитов любой урон — провал спасброска от смерти, и тот, что приняли временные хиты
  if (n <= 0 && before > 0) return;
  if (before === 0) {
    // урон по лежащему без сознания: провал спасброска от смерти, крит — два; урон не меньше максимума — смерть
    st.death = { ok: st.death?.ok ?? 0, fail: st.death?.fail ?? 0 };
    if (came >= max) return die(c, 'massive');
    if (hit.ask && st.death.fail < 2) askCrit(c);
    st.death.fail = Math.min(3, st.death.fail + (crit ? 2 : 1));
    c.emit('death.save', { ok: false, v: 0 });
    if (st.death.fail >= 3 && !c.sheet().flags.zeroHold) die(c, 'fails');
    c.dirty();
    return;
  }
  if (n < before) {
    hp.cur = before - n;
    c.dirty();
    return;
  }
  const over = n - before;
  // Защита от смерти, своя или наложенная другим: вместо 0 остаётся 1 хит (и вместо мгновенной смерти), защита кончается
  const ward = (st.act || []).find((/** @type {any} */ a) => (a.src === 'other' ? a.spell : a.src === 'spell' && a.opts?.self === true) && actRec(c.rules, a)?.on?.keep);
  if (ward) {
    hp.cur = 1;
    endAct(c, ward);
    c.out.kept = ward.spell ?? ward.id;
    c.dirty();
    return;
  }
  // Непоколебимая стойкость и подобное: вместо 0 остаётся 1
  // условие умения (Непреклонная ярость — только в Ярости: act:rage) решено в листе: view.ok
  // запас — использования умения или цена из общего запаса («Власть над смертью» монаха: 1 ци)
  const resOf = (/** @type {any} */ a) => a.res ?? (a.pay || []).find((/** @type {any} */ p) => typeof p.res === 'string')?.res;
  const rawOf = (/** @type {any} */ a) => c.rules.acts.get(a.id)?.a;
  // смертельный урон (лишнего не меньше максимума) переживёт только то, что отменяет само падение до 0 (heal: Дар восстановления)
  const mass = over >= max;
  const ready = c.sheet().acts.filter((/** @type {any} */ a) => a.hook === 'relentless' && a.ok !== false && resOf(a) && (c.sheet().res[resOf(a)]?.left ?? 0) > 0 && keepOk(c, a, crit, hit.type));
  const found = ready.find((/** @type {any} */ a) => !mass || rawOf(a)?.heal !== undefined);
  if (mass && !found) {
    hp.cur = 0;
    return die(c, 'massive');
  }
  if (found && hit.ask && c.rules.acts.get(found.id)?.a?.noCrit) askCrit(c);
  const keep = found ? { ...found, res: resOf(found) } : undefined;
  if (keep && keep.save && !graveSave(c, keep, hit.taken ?? n)) {
    // Сл растёт с каждой попыткой, удачной или нет (Непреклонная ярость)
    if (/\bused\b/.test(String(c.rules.acts.get(keep.id)?.a?.save?.dc))) st.res = { ...(st.res || {}), [keep.res]: (st.res?.[keep.res] || 0) + 1 };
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
    didNote(c, { id: keep.id }, c.sheet());
    c.dirty();
    // и сразу лечит (Дар восстановления: 1 хит и ещё половина максимума)
    const more = rawOf(keep)?.heal;
    if (more !== undefined) { healBy(c, c.num(more, keep.src ?? {})); c.out.keptHeal = c.out.healed; }
    return;
  }
  hp.cur = 0;
  zero(c);
}

/** Крит решает: два проваленных спасброска от смерти вместо одного или «Сила могилы» не спасёт. @param {Ctx} c */
function askCrit(c) {
  const near = c.sheet().flags.critTakenNear;
  c.no('need', `Это было критическое попадание?${near ? ' Атака с 5 футов и ближе по вам сейчас всегда критическая.' : ''}`, { need: { field: 'crit', n: 'Критическое попадание', from: [true, false] } });
}

/**
 * Подходит ли «вместо 0 остаётся 1» к этому удару: условие вида урона у умения (`!type:rad` — не от излучения)
 * и «не от критического попадания» (noCrit: «Сила могилы»).
 * @param {Ctx} c @param {any} view @param {boolean} crit @param {string} [type]
 */
function keepOk(c, view, crit, type) {
  const raw = c.rules.acts.get(view.id)?.a;
  if (raw?.noCrit && crit) return false;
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
  // Сл формулой: dmg — полученный урон («Сила могилы»: 5 + dmg), used — сколько раз умение уже сработало
  // с отдыха («Непреклонная ярость»: 10 + 5 × used); без формулы — 5 + урон
  const used = c.st.res?.[view.res] ?? 0;
  const f = raw?.save?.dc;
  const dc = f === undefined ? 5 + taken : c.num(f, c.rules.acts.get(view.id)?.owner, { dmg: taken, used });
  const e = c.d20({ kind: 'save', ab }, { dc, of: view.id });
  return !!e.ok;
}

/** Хиты упали до 0: без сознания, спасброски от смерти с нуля, концентрация прерывается. @param {Ctx} c */
function zero(c) {
  const st = c.st;
  st.death = { ok: 0, fail: 0 };
  // Ярость превыше смерти (Фанатик, 14 уровень): 0 хитов не лишает сознания; то, что держит сознание, идёт дальше
  if (c.sheet().flags.zeroAwake && !c.sheet().cond.includes('unconscious')) {
    c.emit('hp.zero');
    c.dirty();
    const hold = (st.act || []).filter((/** @type {any} */ a) => [].concat(actRec(c.rules, a)?.eff?.end ?? []).includes(/** @type {never} */ ('unconscious')));
    endOn(c, 'zero', undefined, new Set(hold.map((/** @type {any} */ a) => a.id)));
    return;
  }
  c.emit('hp.zero');
  // Стойкость перед смертью: реакцией героя сознание не теряют. До ответа игрока помним, что было до потери сознания
  const wake = c.sheet().acts.some((/** @type {any} */ a) => a.ok !== false && AWAKE.has(c.rules.acts.get(a.id)?.a?.hook) && (!a.res || (c.sheet().res[a.res]?.left ?? 0) > 0));
  const was = wake ? { st: structuredClone(Object.fromEntries(WAKE.filter((k) => st[k] !== undefined).map((k) => [k, st[k]]))), eq: Object.fromEntries((c.h.bag?.items || []).filter((/** @type {any} */ x) => x.eq).map((/** @type {any} */ x) => [x.uid, x.eq])), dmg: 0 } : null;
  faint(c);
  if (was) st.wake = was;
}

/** Умения, которые не дают потерять сознание от 0 хитов: «остаться в сознании» и «1 хит вместо 0». */
const AWAKE = new Set(['zero-awake', 'end-infusion']);
/** Что теряют вместе с сознанием: концентрация, эффекты, призванные, метки на целях, облик, состояния. */
const WAKE = ['conc', 'act', 'sum', 'foes', 'form', 'cond'];

/**
 * Потеря сознания отложена (Стойкость перед смертью): герой не падал, ничего не ронял, концентрация цела, и урон
 * проверяет её как обычно.
 * @param {Ctx} c
 */
export function stayAwake(c) {
  const st = c.st, was = st.wake;
  if (!was) return;
  const lost = !!was.st.conc && !st.conc;
  // само умение уже легло эффектом: оно остаётся
  const mine = (st.act || []).filter((/** @type {any} */ a) => !(was.st.act || []).some((/** @type {any} */ x) => x.id === a.id));
  for (const k of WAKE) if (was.st[k] === undefined) delete st[k]; else st[k] = was.st[k];
  if (mine.length) st.act = [...(st.act || []), ...mine];
  for (const it of c.h.bag?.items || []) if (was.eq[it.uid] && !it.eq) it.eq = was.eq[it.uid];
  delete st.wake;
  c.dirty();
  c.emit('cond.off', { id: 'unconscious' });
  if (lost) c.emit('conc.start', { id: st.conc.id });
  concCheck(c, was.dmg);
}

/** Ответ на 0 хитов не дан, а игра пошла дальше: откладывать потерю сознания уже поздно. @param {Ctx} c @param {any} cmd */
export function wakeTidy(c, cmd) {
  if (c.st.wake && (c.st.hp.cur > 0 || ['turn.start', 'turn.end', 'roll.death', 'fight.end', 'rest.short', 'rest.long'].includes(cmd.t))) delete c.st.wake;
}

/** Без сознания от 0 хитов: падает, роняет вещи, концентрация и эффекты «пока в сознании» кончаются. @param {Ctx} c */
function faint(c) {
  const st = c.st;
  st.cond = (st.cond || []).filter((/** @type {any} */ x) => x.id !== 'unconscious');
  const before = new Set(c.sheet().cond);
  st.cond.push({ id: 'unconscious', src: 'zero' });
  c.emit('cond.on', { id: 'unconscious' });
  fallProne(c);
  c.dirty();
  breakConc(c, 'zero');
  condAfter(c, before);
  endOn(c, 'zero'); // эффекты «пока хиты не упадут до 0» (горшок с цветами волны)
}

/** Смерть. @param {Ctx} c @param {string} why */
function die(c, why) {
  const st = c.st;
  st.hp.cur = 0;
  st.death = { ok: st.death?.ok ?? 0, fail: Math.max(st.death?.fail ?? 0, why === 'fails' ? 3 : 0), dead: true };
  breakConc(c, 'dead');
  if (st.form) formOff(c); // мёртвый возвращается в своё тело (Дикий облик, Превращение)
  // смерть кончает и то, что держится, пока герой в себе: Ярость, астральные руки; и то, что только до смерти (сосуд гения)
  for (const t of ['zero', 'unconscious', 'incapacitated', 'dead']) endOn(c, t);
  summonsDead(c);
  c.emit('death.dead');
  c.out.dead = why;
  c.dirty();
}

// ——— спасброски от смерти ———

/**
 * roll.death: к20 без характеристики; 10+ успех, 1 — два провала, 20 — 1 хит.
 * @param {Ctx} c @param {{adv?: number|number[], advBy?: Array<{d: number, n: string}>, yes?: string[]}} [o] слово мастера, вдохновение
 */
export function deathSave(c, o = {}) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if ((st.hp.cur ?? 1) > 0) c.no('awake', 'Герой в сознании: спасброски от смерти не нужны');
  if (st.death?.stable) c.no('stable', 'Герой стабилизирован: бросать не нужно. Вылечите его, чтобы очнулся', { go: 'hp.heal' });
  const before = { death: { ...(st.death || { ok: 0, fail: 0 }) } };
  const e = c.d20({ kind: 'death' }, o);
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
    c.emit('death.save', { ok: true, v: 20, up: true });
    revive(c, 1);
    return;
  }
  // 1 на кубике — два провала, с какими бы прибавками ни вышел итог (аура паладина, Благословение)
  const ok = !fail && nat !== 1 && total >= 10;
  if (ok) d.ok++;
  else d.fail = Math.min(3, d.fail + (nat === 1 ? 2 : 1));
  c.emit('death.save', { ok, v: nat, okN: d.ok, failN: d.fail });
  // Ярость превыше смерти: от проваленных спасбросков умирают, только когда Ярость кончится
  if (d.fail >= 3 && !c.sheet().flags.zeroHold) die(c, 'fails');
  else if (d.ok >= 3) {
    steady(c);
  }
  c.dirty();
}

/** death.stable: стабилизировали (Медицина Сл 10, «Уход за умирающим», лечащий набор). @param {Ctx} c */
export function stabilize(c) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if ((st.hp.cur ?? 1) > 0) c.no('awake', 'Герой в сознании: стабилизировать не нужно');
  steady(c);
}

/**
 * Стабилен: успехи и провалы обнуляются (PHB гл. 9: «The number of both is reset to zero when you regain any hit points
 * or become stable»). Ранили снова — счёт идёт с нуля. @param {Ctx} c
 */
export function steady(c) {
  c.st.death = { ok: 0, fail: 0, stable: true };
  c.emit('death.stable');
  c.dirty();
}

/**
 * death.revive {n}: «Меня воскресил мастер» — вернуть мёртвого героя. Механику воскрешения (штрафы и т.п.) не ведём:
 * снимается смерть, спасброски сбрасываются, хиты = n (по умолчанию 1), не выше максимума.
 * @param {Ctx} c @param {any} cmd
 */
export function raise(c, cmd) {
  const st = c.st;
  if (!st.death?.dead) c.no('alive', 'Герой жив: воскрешать не нужно');
  const n = cmd.n ?? 1;
  if (!Number.isInteger(n) || n < 1) c.no('bad', 'Хитов после воскрешения — целое число не меньше 1');
  const max = c.sheet().hp.max;
  st.hp.cur = 0;
  // умер от истощения: на ступени смерти живых не бывает, остаётся ступень ниже
  if ((st.exh || 0) >= c.rules.play.exhaustion.death) {
    st.exh = c.rules.play.exhaustion.death - 1;
    c.emit('exh', { n: st.exh });
    c.dirty();
  }
  revive(c, Math.min(max, c.sheet().hp.max, n));
  c.out.healed = st.hp.cur;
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

/** Запись облика: у заклинания, которое его держит, или у умения, которым он принят. @param {Ctx} c */
const formRule = (c) => c.st.form && (c.rules.spells.get(c.st.form.via)?.form ?? c.rules.acts.get(c.st.form.via)?.a?.form);
/** Хиты облика — временные хиты (form.thp: true, Множественное превращение): лечат своё тело, чужие временные их не заменяют. @param {Ctx} c */
export const formThp = (c) => !!c.st.form?.hp && formRule(c)?.thp === true;

/**
 * «Восстанавливая хиты, восстанавливаете ещё» (heal.more: Дар крепости). Раз до начала своего следующего хода: в бою — запас
 * `<черта>-more`, который возвращается в начале хода; вне боя ходов нет, и прибавка есть у каждого лечения.
 * @param {Ctx} c @param {number} n @param {any} sh @returns {number}
 */
function moreHeal(c, n, sh) {
  const e = n > 0 ? sh.changes.get('heal.more', undefined, sh.hpOk)[0] : undefined;
  const plus = e ? Math.max(0, sh.valueOf(e)) : 0;
  const res = e ? `${e.src.id}-more` : '';
  if (!e || !plus || (c.fight && !(sh.res[res]?.left > 0))) return 0;
  if (c.fight) c.st.res = { ...(c.st.res || {}), [res]: (c.st.res?.[res] || 0) + 1 };
  c.out.healMore = { n: plus, by: e.src.n ?? '' };
  return plus;
}

/** @param {Ctx} c @param {number} n */
export function healBy(c, n) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: лечение уже не поможет, вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if (n < 0) c.no('bad', 'Лечение — число не меньше 0');
  const sh = c.sheet();
  n += moreHeal(c, n, sh);
  if (st.form?.hp && sh.form && !sh.form.missing && !formThp(c)) {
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

/**
 * Временные хиты: не складываются, остаётся большее (PHB). Держится ли на прежних заклинание (Доспех Агатиса), решает герой:
 * fresh — взять новые. @param {Ctx} c @param {any} cmd {n, fresh?}
 */
export function temp(c, cmd) {
  if (cmd.n > (c.st.hp.temp || 0)) askSwap(c, cmd.fresh);
  if (cmd.fresh === false) c.out.kept = c.st.hp.temp;
  else tempBy(c, cmd.n);
}

/**
 * Новые временные хиты заменят прежние, и то, что на прежних держалось, кончится: по книге берёт их герой или нет, решает
 * игрок (PHB, «Временные хиты»). Терять нечего — вопроса нет.
 * @param {Ctx} c @param {boolean|undefined} fresh ответ
 */
export function askSwap(c, fresh) {
  if (fresh !== undefined || c.st.form?.hp || !(c.st.hp.temp > 0)) return;
  const on = (c.st.act || []).find((/** @type {any} */ a) => a.opts?.self !== false && [].concat(actRec(c.rules, a)?.eff?.end ?? []).includes(/** @type {never} */ ('temp-out')));
  if (!on) return;
  const n = c.rules.spells.get(on.id)?.n || c.rules.acts.get(on.id)?.a?.n || on.id;
  c.no('need', `Взять новые временные хиты вместо прежних (${c.st.hp.temp})? «${n}» держится на прежних и кончится`, { need: { field: 'fresh', n: 'Новые временные хиты', from: [true, false], words: { true: 'Взять новые', false: 'Оставить прежние' } } });
}

/**
 * @param {Ctx} c @param {number} n
 * @param {string} [from] от какого эффекта: у «Героизма» они пропадают с концом заклинания, но не те, что пришли потом от другого
 * @param {string} [keep] только что наложенное заклинание, которое держится на этих самых хитах (Доспех Агатиса)
 * @param {boolean} [force] взять новые, даже если их меньше: по книге решает герой, а накладывая «Доспех Агатиса», он хочет именно их
 */
export function tempBy(c, n, from, keep, force) {
  const st = c.st;
  if (n < 0) c.no('bad', 'Временные хиты — число не меньше 0');
  if (formThp(c)) {
    c.out.kept = st.form.hp.cur;
    return;
  }
  // «получая временные хиты, получаете на 5 больше» (Дар щедрого здоровья)
  if (n > 0) for (const x of c.sheet().changes.get('thp.add', undefined, c.sheet().hpOk)) {
    const more = c.sheet().valueOf(x);
    n += more;
    c.out.say = [...(c.out.say || []), { n: x.src.n, v: `временных хитов на ${more} больше` }];
  }
  const hp = hpIn(st), own = hp === st.hp;
  if (n > hp.temp || (force && n > 0)) {
    // прежние временные хиты заменены новыми: то, что держалось на них (Доспех Агатиса), кончается (Советы мудреца)
    if (hp.temp > 0 && own) endOn(c, 'temp-out', keep);
    hp.temp = n;
    if (from && own) hp.from = from;
    else delete hp.from;
    c.emit('hp.temp', { n });
  } else c.out.kept = hp.temp;
  c.dirty();
}

// ——— состояния и истощение ———
// Книга игрока 2014, приложение «Состояния». Цифры и связи — rules/2014/conditions.js, здесь то, что делается кодом.

/** Имя состояния для подсказки. @param {string} id */
const cname = (id) => `«${D.CONDITIONS[id] ?? id}»`;

/**
 * Что тянет за собой состояние, которое героя меняет сразу: концентрация, «Уклонение», хиты, вещи из рук.
 * Зовётся после любого изменения состояний и истощения (и после 0 хитов).
 * @param {Ctx} c @param {Set<string>} before состояния листа до команды
 */
export function condAfter(c, before) {
  c.dirty();
  const st = c.st;
  const sh = c.sheet();
  const now = new Set(sh.cond);
  // Недееспособный (и всё, что его включает) прерывает концентрацию
  concAsleep(c);
  if (now.has('incapacitated')) summonsAsleep(c);
  dodgeTidy(c);
  // Дикий облик спадает, когда герой без сознания (PHB, «Дикий облик»); облик заклинания держит само заклинание
  if (st.form && now.has('unconscious') && !c.rules.spells.get(st.form.via)) formOff(c);
  // Без сознания: роняет то, что держит в руках (щит на руке остаётся)
  if (now.has('unconscious') && !before.has('unconscious')) {
    for (const it of c.h.bag?.items || []) {
      if (!['main', 'off', 'both'].includes(it.eq)) continue;
      delete it.eq;
      c.emit('item.off', { uid: it.uid });
      (c.out.dropped = c.out.dropped || []).push(it.uid);
    }
  }
  // Ярость кончается, когда герой без сознания, хоть бы и от сна; Контрочарование — когда недееспособен
  for (const id of ['unconscious', 'incapacitated']) if (now.has(id) && !before.has(id)) endOn(c, id);
  // максимум хитов меньше (истощение 4): текущие хиты не выше максимума
  const hp = st.hp;
  if (hp && hp.cur > sh.hp.max) hp.cur = sh.hp.max;
  const fm = st.form?.hp ? c.sheet().form : null;
  if (fm && !fm.missing && st.form.hp.cur > fm.hp.max) st.form.hp.cur = fm.hp.max;
  // что изменилось в листе целиком (с подразумеваемыми): экрану
  const after = new Set(c.sheet().cond);
  const on = [...after].filter((x) => !before.has(x));
  const off = [...before].filter((x) => !after.has(x));
  if (on.length || off.length) c.out.cond = { on, off };
  c.dirty();
}

/** Скорость 0 у всех способов передвижения. @param {any} sh */
export const rooted = (sh) => Math.max(0, ...Object.values(sh.speed).map(Number)) === 0;

/** «Уклонение» пропадает, если герой недееспособен или его скорость 0 (PHB гл. 9). @param {Ctx} c */
function dodgeTidy(c) {
  const dodge = (c.st.act || []).find((/** @type {any} */ a) => a.id === 'dodge' && a.src === 'basic');
  if (!dodge) return;
  const sh = c.sheet();
  if (sh.cond.includes('incapacitated') || rooted(sh)) endAct(c, dodge);
}

/** Без сознания падает ничком: «Сбит с ног» отдельной записью — очнувшись, герой всё ещё лежит. @param {Ctx} c */
function fallProne(c) {
  const st = c.st;
  if ((st.cond || []).some((/** @type {any} */ x) => x.id === 'prone')) return;
  st.cond = [...(st.cond || []), { id: 'prone' }];
  c.emit('cond.on', { id: 'prone' });
}

/**
 * cond.on {id, src?, dur?, by?, far?, n?}: наложить состояние. То же от того же — заменяет прежнее (новая длительность);
 * от другого источника (by) — отдельная запись со своей длительностью: короткое не обрывает долгое, а действие не усиливается (PHB, приложение А).
 * by — кто наложил (очаровал, испугал, схватил); far — источник страха вне поля зрения.
 * Истощение — ступени: +n (по умолчанию 1).
 * @param {Ctx} c @param {any} cmd
 */
export function condOn(c, cmd) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if (cmd.id === 'exhaustion') {
    exhTo(c, (st.exh || 0) + (cmd.n ?? 1));
    return;
  }
  const sh = c.sheet();
  if (sh.defense.cimm.includes(cmd.id)) c.no('immune', `У героя иммунитет к состоянию ${cname(cmd.id)}: оно не действует. Скажите мастеру`);
  if (cmd.far !== undefined && cmd.id !== 'frightened') c.no('bad', 'Видит ли герой источник, важно только для «Испуганного»');
  const before = new Set(sh.cond);
  st.cond = (st.cond || []).filter((/** @type {any} */ x) => x.id !== cmd.id || (x.src === 'zero' && cmd.src !== 'zero') || (cmd.by && x.by && x.by !== cmd.by));
  /** @type {any} */
  const x = { id: cmd.id };
  if (cmd.src) x.src = cmd.src;
  if (cmd.dur) x.left = cmd.dur;
  if (cmd.by) x.by = cmd.by;
  if (cmd.far) x.far = true;
  if (cmd.sp) x.sp = cmd.sp; // каким заклинанием: его слова и изменения (on.mods) живут, пока держится состояние
  st.cond.push(x);
  c.emit('cond.on', { id: cmd.id });
  if (cmd.id === 'unconscious') fallProne(c);
  condAfter(c, before);
}

/**
 * cond.off {id, n?, by?}: снять состояние (все его записи; by — только от этого источника). Истощение — на n ступеней (по умолчанию 1).
 * Состояние, которое держит другое (Недееспособный при Параличе), само не снимается: подсказка, что снять.
 * @param {Ctx} c @param {any} cmd
 */
export function condOff(c, cmd) {
  const st = c.st;
  if (cmd.id === 'exhaustion') {
    if (!st.exh) c.no('none', 'Истощения у героя нет');
    exhTo(c, st.exh - (cmd.n ?? 1));
    return;
  }
  const sh = c.sheet();
  const mine = (/** @type {any} */ x) => x.id === cmd.id && (cmd.by === undefined || (x.by ?? null) === cmd.by);
  if (!(st.cond || []).some(mine)) {
    if (sh.cond.includes(cmd.id)) {
      const by = holders(c, cmd.id);
      c.no('implied', `${cname(cmd.id)} держится, пока на герое ${by.map(cname).join(', ')}. Снимите сначала его`, { go: 'cond' });
    }
    if (sh.paused.includes(cmd.id)) {
      c.no('implied', `${cname(cmd.id)} сейчас приостановлено, его можно снять как обычно`);
    }
    c.no('none', `Состояния ${cname(cmd.id)} на герое нет`);
  }
  const before = new Set(sh.cond);
  st.cond = st.cond.filter((/** @type {any} */ x) => !mine(x));
  if (!st.cond.some((/** @type {any} */ x) => x.id === cmd.id)) c.emit('cond.off', { id: cmd.id });
  condAfter(c, before);
}

/** Самое длинное название яда или болезни. */
const ILL_N_MAX = 40;

/**
 * ill.on {n}: герой заболел. У болезни нет своего состояния в правилах, что она делает, говорит мастер: лист помнит название.
 * Яд — состояние «Отравленный» с названием в by. Список: state.ills.
 * @param {Ctx} c @param {any} cmd
 */
export function illOn(c, cmd) {
  const st = c.st;
  const n = String(cmd.n ?? '').trim();
  if (!n) c.no('bad', 'Напишите название болезни');
  if (n.length > ILL_N_MAX) c.no('long', `Сократите до ${ILL_N_MAX} знаков`);
  if (c.sheet().defense.immune.includes('disease')) c.no('immune', 'Герой не болеет: у него иммунитет к болезням. Скажите мастеру', { go: 'cond' });
  if ((st.ills || []).includes(n)) c.no('already', `«${n}» уже записана`);
  st.ills = [...(st.ills || []), n];
  c.emit('ill.on', { n });
  c.dirty();
}

/** ill.off {n}: болезнь прошла. @param {Ctx} c @param {any} cmd */
export function illOff(c, cmd) {
  const st = c.st;
  if (!(st.ills || []).includes(cmd.n)) c.no('none', 'Такой болезни на герое нет');
  st.ills = st.ills.filter((/** @type {string} */ x) => x !== cmd.n);
  if (!st.ills.length) delete st.ills;
  c.emit('ill.off', { n: cmd.n });
  c.dirty();
}

/**
 * Что из списка умения (cure: состояния и 'disease') сейчас на герое, по одному: у каждого яда своя запись. by — от чего
 * состояние, у болезни её название.
 * @param {any} st @param {string[]} list @returns {Array<{key: string, id: string, by?: string, n: string}>}
 */
export function cureList(st, list) {
  return [
    ...(st.cond || []).filter((/** @type {any} */ x) => list.includes(x.id)).map((/** @type {any} */ x) => {
      const n = D.CONDITIONS[/** @type {keyof typeof D.CONDITIONS} */ (x.id)];
      return { key: x.by ? `${x.id}:${x.by}` : x.id, id: x.id, ...(x.by ? { by: x.by } : {}), n: !x.by ? n : `${x.id === 'poisoned' ? 'Яд' : n}: ${x.by}` };
    }),
    ...(list.includes('disease') ? st.ills || [] : []).map((/** @type {string} */ n) => ({ key: `disease:${n}`, id: 'disease', by: n, n: `Болезнь: ${n}` })),
  ];
}

/** Какие состояния героя (записанные или от эффектов) включают это. @param {Ctx} c @param {string} id */
function holders(c, id) {
  const sh = c.sheet();
  return sh.cond.filter((/** @type {string} */ o) => o !== id && (c.rules.conditions.get(o)?.implies || []).includes(id));
}

/**
 * stand: встать, когда сбит с ног. Стоит половину скорости ходьбы; при скорости 0 встать нельзя.
 * @param {Ctx} c
 */
export function stand(c) {
  const st = c.st;
  const sh = c.sheet();
  if (!sh.cond.includes('prone')) c.no('none', 'Герой и так стоит');
  if (!(st.cond || []).some((/** @type {any} */ x) => x.id === 'prone')) {
    c.no('implied', `Встать не получится, пока на герое ${holders(c, 'prone').map(cname).join(', ')}`, { go: 'cond' });
  }
  if (sh.cond.includes('unconscious')) c.no('implied', 'Герой без сознания: встать нельзя. Сначала приведите его в чувство', { go: 'hp.heal' });
  const walk = sh.speed.walk ?? 0;
  if (walk <= 0) {
    const why = sh.cond.filter((/** @type {string} */ x) => ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned'].includes(x));
    c.no('speed', why.length ? `Скорость 0: встать нельзя. Сначала снимите ${why.map(cname).join(', ')}` : 'Скорость 0: встать нельзя. Подождите, пока скорость вернётся', { go: 'cond' });
  }
  const before = new Set(sh.cond);
  st.cond = st.cond.filter((/** @type {any} */ x) => x.id !== 'prone');
  c.emit('cond.off', { id: 'prone' });
  const ft = standCost(sh);
  c.out.move = ft;
  if (c.fight) c.emit('cost', { what: 'move' });
  condAfter(c, before);
}

/** Сколько футов стоит встать: половина скорости, у «Атлетичного» и «Пьяной походки» 5 (stand.cost). @param {any} sh лист */
export function standCost(sh) {
  const half = Math.floor((sh.speed?.walk ?? 0) / 2);
  return Math.min(half, ...(sh.changes?.get('stand.cost') || []).map((/** @type {any} */ e) => Number(e.v)));
}

/** Ступень истощения стала n (0 – play.exhaustion.max): на ступени death — смерть. @param {Ctx} c @param {number} to */
export function exhTo(c, to) {
  const st = c.st;
  const ex = c.rules.play.exhaustion;
  const n = Math.max(0, Math.min(ex.max, to));
  const before = new Set(c.sheet().cond);
  st.exh = n;
  c.emit('exh', { n });
  c.dirty();
  if (n >= ex.death) die(c, 'exhaustion');
  else condAfter(c, before);
}

/** exh.set {n}: ступень истощения прямо (правка); на ступени смерти (play.exhaustion.death) — смерть. @param {Ctx} c @param {any} cmd */
export function exhSet(c, cmd) {
  exhTo(c, cmd.n);
}

/**
 * Копия волшебной вещи исчезает вместе с вливанием (eff.gives), где бы она ни была; что лежало внутри, остаётся в сумке.
 * @param {Ctx} c @param {string} id эффект
 */
export function copyOut(c, id) {
  const items = c.h.bag?.items || [];
  const gone = items.filter((/** @type {any} */ x) => x.via === id);
  if (!gone.length) return;
  c.h.bag.items = items.filter((/** @type {any} */ x) => x.via !== id);
  for (const it of gone) {
    if (it.eq) c.emit('item.off', { uid: it.uid });
    for (const x of c.h.bag.items) if (x.in === it.uid) delete x.in;
    c.emit('item.drop', { uid: it.uid, n: 1 });
  }
  c.dirty();
}

/**
 * Что уходит и что остаётся, когда эффект кончился — сам, вместе с концентрацией или его сняли.
 * @param {Ctx} c @param {any} a запись state.act @returns {{temp?: number, tail?: string}} на случай, если конец отменят
 */
function effOver(c, a) {
  const st = c.st;
  /** @type {{temp?: number, tail?: string}} */
  const out = {};
  // временные хиты, которые живут только вместе с эффектом (Полное безрассудство: до конца Ярости). Эффект, который без них
  // продолжается (Героизм), снимает только свои: hp.from
  const ef = actRec(c.rules, a)?.eff;
  if (ef?.temp && !st.form?.hp && st.hp?.temp && (st.hp.from === a.id || (!st.hp.from && [].concat(ef.end ?? []).includes(/** @type {never} */ ('temp-out'))))) {
    out.temp = st.hp.temp;
    st.hp.temp = 0;
    delete st.hp.from;
    c.emit('hp.temp', { n: 0 });
  }
  // что остаётся после эффекта (Ускорение: вялость до конца следующего хода): дар из format/gifts.js
  const rec = actRec(c.rules, a);
  const tail = ef?.tail && !st.death?.dead && (a.src === 'other' || a.opts?.self || rec?.range === 'self' || /** @type {any} */ (GIFTS)[ef.tail].acts) ? /** @type {any} */ (GIFTS)[ef.tail] : undefined;
  if (tail) {
    out.tail = `o-${ef.tail}`;
    addAct(c, {
      id: out.tail, src: 'other', gift: ef.tail, n: tail.n, left: tail.dur,
      // кнопки хвоста — кнопки того же заклинания: круг ячейки и класс прежние
      ...(tail.acts ? { slot: a.slot, opts: { spent: true, ...(a.opts?.n !== undefined ? { n: a.opts.n } : {}), ...(a.opts?.cls ? { cls: a.opts.cls } : {}) } } : {}),
    });
    if (c.dawn) { const x = st.act.find((/** @type {any} */ y) => y.id === out.tail); x.opts = { ...x.opts, r: (st.turn?.round ?? 1) - 1 }; }
  }
  return out;
}

/** Кончился эффект, который поднимал максимум (Подмога): текущие хиты не выше максимума. @param {Ctx} c @param {any[]} gone */
function hpFit(c, gone) {
  const lifts = (/** @type {any} */ e) => [...(e?.mods || []), ...(e?.pick || []).flatMap((/** @type {any} */ w) => w.mods || [])].some((/** @type {any} */ m) => m.k.startsWith('hp.max'));
  if (c.st.hp && gone.some((a) => lifts(actRec(c.rules, a)?.eff))) c.st.hp.cur = Math.min(c.st.hp.cur, c.sheet().hp.max);
}

/** Эффект закончился сам (время, событие) или его сняли. @param {Ctx} c @param {any} a запись state.act */
export function endAct(c, a) {
  const st = c.st;
  // уже кончилось вместе с другим (минута Ярости и Бешенства вышла разом): второй раз не кончать, цену второй раз не брать
  if (!(st.act || []).includes(a)) return;
  st.act = st.act.filter((/** @type {any} */ x) => x !== a);
  c.emit('act.off', { id: a.id });
  if (a.conc && st.conc?.id === a.id) st.conc = null;
  summonsGone(c, [a.id]);
  formGone(c, [a.id]);
  foesEffGone(c, [a]);
  copyOut(c, a.id);
  // минута прошла: погибший встаёт (Оживить защитника, Вернуть спутника)
  const back = a.src === 'act' && c.rules.acts.get(a.id)?.a?.revive;
  if (back) revived(c, back);
  // хиты, которыми поделились с призванным, возвращаются (Создание гомункула)
  const share = c.rules.acts.get(a.id)?.a?.share;
  for (const s of share ? st.sum || [] : []) {
    if (s.via !== share || !s.plus) continue;
    delete s.plus;
    s.hp.cur = Math.min(s.hp.cur, hpMaxOf(c, s));
  }
  c.dirty();
  // что держалось на этом эффекте, кончается вместе с ним (Форма зверя, Бешенство — вместе с Яростью)
  for (const x of [...(st.act || [])]) if (st.act.includes(x) && actRec(c.rules, x)?.eff?.with === a.id) endAct(c, x);
  effOver(c, a);
  hpFit(c, [a]);
  // цена, которая приходит, когда эффект кончился (Бешенство: степень истощения)
  const exh = actRec(c.rules, a)?.eff?.exh;
  if (exh && !st.death?.dead) exhTo(c, (st.exh || 0) + exh);
  // в сознании при 0 хитов держал этот эффект (Ярость превыше смерти): теперь беспамятство или смерть
  if (st.hp?.cur === 0 && !st.form?.hp && !st.death?.dead && !(st.cond || []).some((/** @type {any} */ x) => x.id === 'unconscious') && !c.sheet().flags.zeroAwake) {
    if ((st.death?.fail ?? 0) >= 3) die(c, 'fails');
    else faint(c);
  }
}

/** Эффект, о котором команда: at — который по счёту в state.act, когда одинаковых несколько (две «Лепки земли»). @param {any} st @param {any} cmd */
export const actOf = (st, cmd) => (cmd.at !== undefined && st.act?.[cmd.at]?.id === cmd.id ? st.act[cmd.at] : (st.act || []).find((/** @type {any} */ x) => x.id === cmd.id));

/**
 * act.end {id, also, at}: снять действующий эффект; at — который, когда одинаковых несколько; also — вместе с ним и эти, одним шагом (10 минут рук и лика прошли).
 * @param {Ctx} c @param {any} cmd
 */
export function actEnd(c, cmd) {
  if (cmd.also) {
    for (const id of [cmd.id, ...cmd.also]) actEnd(c, { id });
    return;
  }
  const a = actOf(c.st, cmd);
  if (!a) c.no('none', 'Такого действующего эффекта нет');
  // «до следующего броска» (Поток хаоса), а броска ещё не было: передумал — использование возвращается
  if (a.left === 'roll' && a.src !== 'other') {
    const rec = actRec(c.rules, a);
    const st = c.st;
    // что вернуть: своё использование (Поток хаоса) или очко из цены (Везунчик — очко удачи)
    const back = rec?.use ? rec.id : [].concat(rec?.pay || []).map((/** @type {any} */ p) => p.res).find((/** @type {any} */ r) => typeof r === 'string');
    if (back && (st.res?.[back] || 0) > 0) {
      st.res = { ...st.res, [back]: st.res[back] - 1 };
      if (!st.res[back]) delete st.res[back];
      c.emit('res.gain', { res: back, n: 1 });
    }
    // своё знамение: число возвращается к остальным
    if (a.id === 'portent-self' && a.opts?.v !== undefined) {
      st.dice = { ...(st.dice || {}), portent: [...(st.dice?.portent || []), a.opts.v] };
    }
  }
  if (a.conc) {
    breakConc(c, 'drop');
    return;
  }
  // мистический доспех снимают действием, как и надевают (TCE, «Мистический доспех»)
  if (actRec(c.rules, a)?.eff?.suit) c.spend('action');
  endAct(c, a);
}

/** conc.drop: прекратить концентрацию (без действия, в любой момент). @param {Ctx} c */
export function concDrop(c) {
  if (!c.st.conc) c.no('none', 'Концентрации сейчас нет');
  breakConc(c, 'drop');
}

/**
 * Эффекты, которые кончаются по событию (Щит — в начале вашего хода; Рывок — в конце хода).
 * @param {Ctx} c @param {string} trigger @param {string} [keep] id заклинания, которое сейчас наложено: его эффект не обрывать
 * @param {Set<string>} [idle] эффекты, чьё изменение к этому заклинанию не подошло: их не обрывать
 */
export function endOn(c, trigger, keep, idle) {
  // состояние, которое дало действие облика (бес невидим, «пока не атакует»)
  const off = (c.st.cond || []).filter((/** @type {any} */ x) => x.src === 'look' && x.id === 'invisible' && (trigger === 'attack' || trigger === 'cast'));
  if (off.length) {
    c.st.cond = c.st.cond.filter((/** @type {any} */ x) => !off.includes(x));
    c.emit('cond.off', { id: 'invisible' });
    c.dirty();
  }
  const clock = CLOCK.test(trigger);
  for (const a of [...(c.st.act || [])]) {
    // изменение следующего заклинания, которое к этому заклинанию не подошло, остаётся ждать подходящего
    if (idle?.has(a.id)) continue;
    // только что наложенное заклинание само себя не обрывает (Невидимость на себя кончается на следующем заклинании, не на этом)
    if (keep && a.id === keep && a.src === 'spell') continue;
    const rec = actRec(c.rules, a);
    if (endByOf(a, rec).includes(trigger)) { effEnd(c, a, trigger); continue; }
    // заклинание лежит на другом: атаковал, упал или надел доспех герой, а не тот, на ком оно (Невидимость на союзнике)
    if (!clock && a.src === 'spell' && a.opts?.self === false) continue;
    // само заклинание держится, а его состояние кончилось (Фальшивый двойник: вас снова видно, двойник остался)
    if ([].concat(rec?.eff?.condEnd ?? []).includes(/** @type {never} */ (trigger)) && !a.opts?.bare) {
      a.opts = { ...(a.opts || {}), bare: true };
      c.dirty();
    }
    // изменение «до следующей атаки» (Точное прицеливание): преимущество ушло, а сам эффект (скорость 0) держится
    if (!a.opts?.shot && (rec?.eff?.mods || []).some((/** @type {any} */ m) => m.once === 'attack' && trigger === 'attack')) {
      a.opts = { ...(a.opts || {}), shot: true };
      c.dirty();
    }
    const end = rec?.eff?.end;
    const list = Array.isArray(end) ? end : end ? [end] : [];
    if (!list.includes(trigger)) continue;
    // временные хиты кончились у героя, а эффект лежит на союзнике: его хиты — его дело
    if (trigger === 'temp-out' && a.opts?.self === false) continue;
    effEnd(c, a, trigger);
  }
}

/** События времени: они общие для всех, на ком бы ни лежал эффект. Остальные — дела того, на ком он. */
const CLOCK = /^(turn|rest|mode|used)/;

/** Эффект кончился по событию. @param {Ctx} c @param {any} a @param {string} why */
function effEnd(c, a, why) {
  if (a.conc) breakConc(c, why);
  else endAct(c, a);
}

/** Какие дела заклинателя обрывают его заклинание (eff.endBy). Наложил другой — это его дела, а не героя. @param {any} a @param {any} rec @returns {string[]} */
const endByOf = (a, rec) => (a.src === 'other' ? [] : [].concat(rec?.eff?.endBy ?? []));

/**
 * Действующее заклинание, которое кончится, если мастер скажет «Мимо»: само брошенное или то, чей это удар оружием (Меткий удар 2024).
 * Его запись или undefined. @param {any} hero @param {any} rules @param {string} id чем бросали
 */
export const missEnds = (hero, rules, id) => {
  const u = hero.state.turn?.used;
  const its = (/** @type {any} */ x) => x.id === id || (!!rules.spells.get(x.id)?.grant && !rules.spells.has(id) && (!hero.state.turn || u?.hitBy === x.id));
  return (hero.state.act || []).find((/** @type {any} */ x) => x.src === 'spell' && its(x) && endByOf(x, actRec(rules, x)).includes('miss'));
};

/**
 * Заклинание само промахнулось (сказал мастер): держать нечего (Ведьмин снаряд, Луч слабости). Что ушло, помнится:
 * переброс или прибавка к тому же броску ещё могут сделать из промаха попадание (hitBack).
 * @param {Ctx} c @param {string} id
 */
export function missEnd(c, id) {
  const st = c.st, a = missEnds(c.h, c.rules, id);
  if (!a) return;
  st.slip = structuredClone({ act: a, ...(a.conc ? { conc: st.conc } : {}) });
  effEnd(c, a, 'miss');
}

/** Промах стал попаданием (Ищущее заклинание, Удача): заклинание держится, как держалось. @param {Ctx} c @param {string} id */
export function hitBack(c, id) {
  const st = c.st, was = st.slip;
  if (was?.act.id !== id) return;
  delete st.slip;
  c.dirty();
  if ((st.act || []).some((/** @type {any} */ x) => x.id === id) || (was.conc && st.conc)) return;
  if (was.conc) {
    st.conc = was.conc;
    c.emit('conc.start', { id: was.conc.id });
  }
  st.act = [...(st.act || []), was.act];
  c.emit('act.on', { id });
}

/**
 * Герой потратил действие не на заклинание, которое этого не терпит (Ведьмин снаряд, Обессиливание).
 * @param {Ctx} c @param {Set<any>} had что действовало до команды: только что наложенное себя не обрывает @param {string} [act] какое умение сделано
 */
export function otherDeed(c, had, act) {
  for (const a of [...(c.st.act || [])]) {
    const rec = had.has(a) ? actRec(c.rules, a) : undefined;
    if (!endByOf(a, rec).includes('other-action') || (rec.eff.acts || []).some((/** @type {any} */ x) => x.id === act)) continue;
    effEnd(c, a, 'other-action');
  }
}

/**
 * Ход кончился, а действие на удержание в него не потратили (Корона безумия). В ход накладывания держать ещё не нужно.
 * @param {Ctx} c @param {string[]} held что в этот ход наложили или удержали
 */
export function idleEnd(c, held) {
  for (const a of [...(c.st.act || [])]) if (!held.includes(a.id) && endByOf(a, actRec(c.rules, a)).includes('turn-idle')) effEnd(c, a, 'turn-idle');
}

/** Самое длинное название своего эффекта и имени того, кто наложил. */
const EFF_N_MAX = 60;

/**
 * eff.add {spell?, gift?, die?, n?, by?, slot?}: эффект, который на героя наложил кто-то другой (Благословение от жреца, Щит веры от паладина).
 * Заклинание из правил меняет цифры листа само (его eff.mods), как своё; эффект без заклинания — только название в «Действует».
 * Концентрацию держит тот, кто наложил: урон по герою её не проверяет, кончится — игрок нажмёт «Закончить».
 * Срок пишется словами из заклинания; в бою идёт раундами, вне боя снимает кнопка или продолжительный отдых.
 * То же заклинание второй раз не складывается (PHB, «Совмещение магических эффектов»): запись заменяется.
 * @param {Ctx} c @param {any} cmd
 */
export function effAdd(c, cmd) {
  // дар, не заклинание (Вдохновение барда от другого героя): кость, раз к броску, срок дара
  if (cmd.gift !== undefined) {
    const g = /** @type {any} */ (GIFTS)[cmd.gift];
    if (!g) c.no('none', 'Такого дара нет. Найдите его по названию');
    const gby = cmd.by === undefined ? '' : String(cmd.by).trim();
    if (gby.length > EFF_N_MAX) c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
    // мгновенное (лечение, временные хиты) — в окне хитов
    if (g.go) c.no('go', g.note, { go: g.go === 'temp' ? 'hp.temp' : 'hp.heal' });
    // только состояния (Оглушающий удар): в «Состояниях», кто наложил — по названию
    if (g.cond) {
      for (const x of g.cond) condOn(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}), by: gby || g.n });
      return;
    }
    // мгновенное без цифр (Знамение, Духовный щит): записывать нечего — подсказка, что сделать
    if (g.dur === 'inst' && !g.mods && !g.dice && !g.nums) c.no('info', g.note);
    if (g.dice && !g.dice.includes(Number(cmd.die))) c.no('need', 'Какая кость?', { need: { field: 'die', n: 'Кость', from: g.dice } });
    if (g.nums && !g.nums.includes(Number(cmd.num))) c.no('need', 'Какое число?', { need: { field: 'num', n: 'Число', from: g.nums } });
    // у существа один такой дар за раз: новый заменяет прежний (одна кость Вдохновения барда)
    addAct(c, {
      id: `o-${cmd.gift}`, src: 'other', gift: cmd.gift, n: giftName(g, cmd), by: gby || undefined,
      ...(g.dice ? { die: Number(cmd.die) } : {}), ...(g.nums ? { num: Number(cmd.num) } : {}),
      ...(g.dur && g.dur !== 'inst' ? { left: g.dur } : {}),
    });
    return;
  }
  const raw = cmd.spell !== undefined ? c.rules.spells.get(cmd.spell) : undefined;
  if (cmd.spell !== undefined && !raw) c.no('none', 'Такого заклинания нет в правилах. Найдите его по названию');
  if (raw && !onMeOk(raw)) c.no('self', `«${raw.n}» действует только на того, кто его наложил`);
  // мгновенное: лечение, снятие, возвращение к жизни — делается в своём окне
  if (raw?.on?.go) c.no('go', raw.on.note, { go: raw.on.go === 'cure' ? 'cond' : 'hp.heal' });
  const n0 = cmd.by === undefined ? '' : String(cmd.by).trim();
  if (n0.length > EFF_N_MAX) c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
  // заклинание только накладывает состояния (Удержание личности): они включаются в «Состояниях», кто наложил — по названию
  if (raw?.on?.cond) {
    const free = c.sheet().freed ? raw.on.cond.filter((/** @type {any} */ x) => !HOLD.has(x.id)) : raw.on.cond;
    if (!free.length) c.no('immune', `Магия не может вас парализовать, опутать или замедлить: ${c.sheet().freed}. «${raw.n}» не действует, скажите мастеру`);
    for (const x of free) condOn(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}), by: n0 || raw.n, sp: raw.id });
    return;
  }
  // облик на другого (Превращение): в кого — спросит лист; облик уходит, когда его снимут или кончатся хиты облика
  if (raw?.form && raw.range !== 'self') {
    spellFormPick(c, raw, cmd.creature);
    spellFormEnter(c, raw, cmd.creature);
    // облик наложил другой: концентрацию держит он (кончилась — «Снять облик»)
    c.st.form.by = n0 || 'другой';
    return;
  }
  const sp = otherRec(raw);
  const n = cmd.n === undefined ? '' : String(cmd.n).trim();
  const by = n0;
  if (!sp && !n) c.no('bad', 'Найдите заклинание по названию');
  if (n.length > EFF_N_MAX) c.no('long', `Сократите до ${EFF_N_MAX} знаков`);
  const st = c.st;
  const others = (st.act || []).filter((/** @type {any} */ a) => a.src === 'other');
  let id;
  if (sp) id = `o-${sp.id}`;
  else {
    const same = others.find((/** @type {any} */ a) => !a.spell && a.n === n);
    let k = 1;
    while (others.some((/** @type {any} */ a) => a.id === `o${k}`)) k++;
    id = same ? same.id : `o${k}`;
  }
  // вариант на выбор (Улучшение характеристики: какая характеристика; Проклятие: какая)
  const way = sp?.eff?.pick ? wayOf(c, sp, cmd.way ?? wayByHp(sp, c.st.hp.cur), 'way', true) : undefined;
  // у варианта бывает свой срок (Божественное слово: глухота на минуту, слепота на 10 минут)
  const wayDur = way ? sp?.eff?.pick?.find((/** @type {any} */ w) => w.id === way)?.dur : undefined;
  const dur = sp ? (wayDur ?? sp.eff?.dur ?? sp.dur) : undefined;
  // «до конца следующего хода» и подобное — словами из заклинания; inst у эффекта на цели (Злая насмешка) — до броска
  const left = dur === 'inst' && sp?.eff?.once ? 'roll' : dur && dur !== 'inst' && dur !== 'disp' ? dur : undefined;
  addAct(c, {
    id, src: 'other', spell: sp?.id, n: sp ? undefined : n, by: by || undefined, left,
    slot: sp && Number.isInteger(cmd.slot) && cmd.slot > sp.lvl ? cmd.slot : undefined,
    held: sp && (sp.conc || sp.eff?.conc) ? true : undefined,
    ...(way ? { opts: { way } } : {}),
  });
  if (raw?.on?.unconc) breakConc(c, 'spell');
}
