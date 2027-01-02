// @ts-check
// Время: бой и ходы, отсчёт длительностей, отдыхи, возврат ресурсов (PHB 2014, глава 8 «Приключения»: «Отдых»;
// глава 9 «Бой»: «Порядок боя», «Ваш ход», «Реакции»; глава 10: «Длительность»).
//
// В бою время идёт ходами: в начале своего хода проходит раунд (6 секунд). Вне боя — отдыхами и командой
// «прошло время». Эффект с отсчётом кончается, когда время вышло; состояние с длительностью — тоже.

import { actRec, durSecs, durText } from './ctx.js';
import { chargesOf } from './mods.js';
import { walkHero, alwaysPrepared } from '../format/hero.js';
import { Report } from '../format/check.js';
import { breakConc, endAct, endOn, formOff, healBy, idleEnd, steady, tempBy } from './life.js';
import { surgeTurn } from './surge.js';
import { GIFTS, giftName } from './gifts.js';
import { openPicks } from './repick.js';
import { rageFightEnd, rageTurnEnd } from './rage.js';
import { foesAfterFight, foesForget } from './foes.js';
import { PACT_RES } from './derive.js';
import { restedGone, restKinds } from './rested.js';
import { summonsOnTurn, summonsRecharge, summonsRested, summonsTick } from './summons.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/**
 * Прошло s секунд: отсчёт у действующих эффектов, состояний и облика.
 * @param {Ctx} c @param {number} s
 */
export function tick(c, s) {
  const st = c.st;
  for (const a of [...(st.act || [])]) {
    // «до конца этого хода» и «до конца вашего следующего хода» вне боя: прошло время — кончилось
    if ((a.left === 'next-turn-end' || a.left === 'turn-end') && !c.fight && s > 0) {
      endAct(c, a);
      continue;
    }
    const left = durSecs(a.left);
    if (left === null) continue;
    if (left - s > 0) a.left = durText(left - s);
    else if (a.conc) breakConc(c, 'time');
    else endAct(c, a);
  }
  for (const x of [...(st.cond || [])]) {
    const left = durSecs(x.left);
    if (left === null) continue;
    if (left - s > 0) x.left = durText(left - s);
    else {
      st.cond = st.cond.filter((/** @type {any} */ y) => y !== x);
      // то же состояние от другого источника ещё держится
      if (!st.cond.some((/** @type {any} */ y) => y.id === x.id)) c.emit('cond.off', { id: x.id });
    }
  }
  if (st.form && durSecs(st.form.left) !== null) {
    const left = /** @type {number} */ (durSecs(st.form.left));
    if (left - s > 0) st.form.left = durText(left - s);
    else {
      formOff(c);
    }
  }
  summonsTick(c, s);
  c.emit('time', { s });
  c.dirty();
}

/**
 * Вернуть ресурсы, у которых «когда» совпало (отдых, рассвет, начало хода, событие вроде 'surge').
 * Частичный возврат — back.<ресурс>.<когда> («Чародейское восстановление»: 4 единицы на коротком отдыхе).
 * @param {Ctx} c @param {string[]} when
 */
export function recharge(c, when) {
  const sh = c.sheet();
  const st = c.st;
  st.res = st.res || {};
  for (const r of Object.values(sh.res)) {
    const on = Array.isArray(r.on) ? r.on : [r.on];
    const used = st.res[r.id] || 0;
    // запас, который копят (r.gain): «если не осталось ни одной, после отдыха появляется одна» (Друг смерти)
    if (r.gain) {
      const empty = r.left <= 0;
      let n = when.includes('long') && empty ? Math.min(r.max, r.back?.['long-empty'] ?? 0) : 0;
      // «после короткого отдыха, если пусто» и «после продолжительного ровно столько» (Магические всплески)
      if (when.includes('short') && empty) n = Math.max(n, Math.min(r.max, r.back?.['short-empty'] ?? 0));
      const set = when.includes('long') ? r.back?.['long-set'] : undefined;
      if (set !== undefined) {
        st.res[r.id] = -Math.min(r.max, set);
        if (r.left < set) c.emit('res.gain', { res: r.id, n: set - r.left });
      } else if (n > 0) {
        st.res[r.id] = -n;
        c.emit('res.gain', { res: r.id, n });
      }
      continue;
    }
    if (!used) continue;
    // «снова через 1к4 продолжительных отдыха» (Малое желание): этот отдых считается, но запас ещё не вернулся
    if (st.wait?.[r.id] && when.includes('long')) {
      const n = st.wait[r.id] - 1;
      const { [r.id]: _w, ...rest } = st.wait;
      if (n > 0) st.wait = { ...rest, [r.id]: n };
      else if (Object.keys(rest).length) st.wait = rest;
      else delete st.wait;
      if (n > 0) continue;
    }
    let back = 0;
    // «на рассвете возвращается 1к6 зарядов» (вещи изобретателя): бросок, но не больше потраченного
    if (on.some((/** @type {string} */ w) => when.includes(w))) back = r.roll ? Math.min(used, c.dice(String(r.roll), { kind: 'charges', of: r.id }).total) : used;
    else for (const w of when) back = Math.max(back, Math.min(used, r.back?.[w] ?? 0));
    // «когда бросаете инициативу, а запас пуст» (Неутомимость, Неутомимый дух, Всегда готовый выстрел)
    if (when.includes('init') && r.left <= 0) back = Math.max(back, Math.min(used, r.back?.['init-empty'] ?? 0));
    // «короткий отдых закончен, а запас пуст» (Магический всплеск Военной магии)
    if (when.includes('short') && r.left <= 0) back = Math.max(back, Math.min(used, r.back?.['short-empty'] ?? 0));
    if (back <= 0) continue;
    const left = used - back;
    if (left) st.res[r.id] = left;
    else delete st.res[r.id];
    c.emit('res.gain', { res: r.id, n: back });
  }
  // перезарядка действий тела облика (Вихрь, 4–6): отдых возвращает её без броска
  if (st.form?.rc && when.includes('short')) delete st.form.rc;
  if (st.form?.hardy && when.includes('short')) delete st.form.hardy;
  summonsRecharge(c, when);
  c.dirty();
}

// ——— бой и ходы ———

/** Первый ход ещё не начат или в нём ничего не потрачено: «меня застали врасплох» сказать не поздно. @param {any} t state.turn */
export const surpOpen = (t) => !!t && !t.surp && !t.second && (t.round === 0 || (t.round === 1 && !!t.me && !Object.values(t.used || {}).some((x) => (Array.isArray(x) ? x.length : x))));

/**
 * fight.start {surp?}: начался бой; свой ход ещё не пришёл. Кубик не бросается.
 * surp — героя застигли врасплох. Что это значит, говорит play.surprise: 2014 (PHB гл. 9 «Внезапность») — в первый ход
 * ни действий, ни передвижения, реакции нет до конца этого хода; 2024 — помеха на бросок инициативы. Кого нельзя застать врасплох (черта Бдительный, immune.surprised), того surp не касается: out.alert.
 * @param {Ctx} c @param {any} [cmd]
 */
export function fightStart(c, cmd = {}) {
  // «Начать бой» сразу открывает ход героя, а мастер говорит о внезапности следом: пока в первый ход ничего не сделано,
  // отметить её ещё можно
  const late = !!c.st.turn && !!cmd.surp && surpOpen(c.st.turn);
  if (c.st.turn && !late) c.no('already', 'Бой уже идёт');
  if (!late) {
    c.st.turn = { round: 0, me: false, used: {} };
    delete c.st.did;
    restedGone(c);
    delete c.st.shots; // стрелы прошлого боя остались там, где тот бой был
    // бой начинается броском инициативы: что возвращается с ней (Совершенство, Неутомимая душа), приходит, даже если кубик бросили не здесь
    recharge(c, ['init']);
  }
  // play.surprise 'skip-turn': первый ход пропадает — ctx.spend отказывает, пока стоит turn.surp;
  // 'init-dis': ход обычный, с помехой бросают инициативу (derive.js); уже брошенной второй кубик докидывает apply.js
  if (cmd.surp) {
    if (c.sheet().defense.immune.includes('surprised')) c.out.alert = true;
    else {
      c.st.turn.surp = true;
      if (c.st.turn.me) c.st.turn.was = 'surp';
    }
  }
  if (late) { c.dirty(); return; }
  summonsOnTurn(c, 'fight');
  c.emit('turn', { phase: 'fight', round: 0 });
}

/** fight.end: бой окончен; короткие эффекты хода (Уклонение, Рывок) и Ярость уходят. @param {Ctx} c */
export function fightEnd(c) {
  if (!c.st.turn) c.no('none', 'Боя сейчас нет');
  c.st.turn = null;
  rageFightEnd(c);
  delete c.st.rays; // лучи, которые не бросили, сгорают вместе с ходом
  delete c.st.shot;
  delete c.st.thrown;
  delete c.st.ride;
  delete c.st.emp;
  delete c.st.blow; // и урон удара вещью, до которого не дошли
  delete c.st.did; // и умения «вместе с»: повод прошёл
  endOn(c, 'turn-end');
  endOn(c, 'turn-start');
  for (const a of [...(c.st.act || [])]) if (a.left === 'next-turn-end' || a.left === 'turn-end') endAct(c, a);
  // бой кончился: минута, за которую встаёт погибший, проходит вместе с ним
  for (const a of [...(c.st.act || [])]) if (c.rules.acts.get(a.id)?.a?.revive) endAct(c, a);
  foesAfterFight(c); // цели без отметок уходят вместе с боем
  summonsOnTurn(c, 'over');
  c.emit('turn', { phase: 'over' });
  c.dirty();
}

/**
 * turn.start: мой ход. Новый раунд (6 секунд): отсчёт длительностей, реакция возвращается,
 * эффекты «до начала вашего следующего хода» (Щит) кончаются, ресурсы «каждый ход» возвращаются.
 * Без боя — бой начинается сам.
 * second — второй ход в первом раунде (Воровские рефлексы, PHB стр. 97: на инициативе − 10; не если застигнут врасплох):
 * раунд тот же, время не идёт, ход и бонусное действие новые.
 * @param {Ctx} c @param {any} [cmd]
 */
export function turnStart(c, cmd = {}) {
  const st = c.st;
  if (!st.turn) fightStart(c);
  if (st.turn.me) c.no('already', 'Ваш ход уже идёт. Закончите его кнопкой хода', { go: 'turn.end' });
  if (cmd.second) {
    const why = secondWhy(c);
    if (why) c.no('no-second', why);
    st.turn = { ...st.turn, me: true, used: {}, second: true };
    c.emit('turn', { phase: 'start', round: st.turn.round });
    recharge(c, ['turn', 'each-turn']);
    return;
  }
  // был ли первый ход застигнутым врасплох: второго хода тогда нет
  const was = st.turn.surp ? { was: 'surp' } : {};
  st.turn = { ...st.turn, round: st.turn.round + 1, me: true, used: {}, ...was };
  if (st.turn.surp && c.rules.play.surprise === 'skip-turn') c.out.surp = true; // застигнут врасплох: этот ход пропускается
  c.emit('turn', { phase: 'start', round: st.turn.round });
  // кончилось в самом начале хода: «следующий ход» цели — этот, вялость после Ускорения уйдёт в его конце
  c.dawn = true;
  if (st.turn.round > 1) tick(c, 6);
  c.dawn = false;
  endOn(c, 'turn-start');
  recharge(c, ['turn', 'each-turn', 'round']);
  // Вихрь и подобное в чужом теле: к6 в начале своего хода, на 4–6 (или как у действия) снова готово
  for (const id of [...(st.form?.rc || [])]) {
    const e = c.dice('1d6', { kind: 'recharge', of: id });
    if (e.total >= (c.rules.acts.get(id)?.a?.recharge ?? 6)) st.form.rc = st.form.rc.filter((/** @type {string} */ k) => k !== id);
  }
  if (st.form?.rc && !st.form.rc.length) delete st.form.rc;
  summonsOnTurn(c, 'start');
  // что случается в начале хода, пока эффект идёт: лечение, снова волна дикой магии
  for (const a of [...(st.act || [])]) {
    const eff = actRec(c.rules, a)?.eff;
    // своё у выбранного варианта (Героизм от другого: модификатор заклинателя назван при наложении)
    const t = eff?.turn || eff?.pick?.find((/** @type {any} */ w) => w.id === a.opts?.way)?.turn;
    if (!t || !(st.act || []).includes(a)) continue;
    // временные хиты каждый ход (Героизм): не складываются, остаётся большее. Своё заклинание на другом героя не касается
    if (t.thp !== undefined && (a.src === 'other' || a.opts?.self || (a.src === 'act' && a.opts?.self !== false)) && !st.death?.dead) {
      tempBy(c, c.num(t.thp, { kind: 'spell', id: a.id, cls: a.opts?.cls }, { slot: a.slot }), eff.temp ? a.id : undefined);
    }
    if (t.heal !== undefined) {
      const e = c.dice(String(t.heal), { kind: 'heal', of: a.id, ...(c.sheet().healMax ? { max: true } : {}) });
      healBy(c, e.total);
    }
    if (t.hook === 'wild-surge') surgeTurn(c);
  }
  // умения, которые сами лечат в начале хода (Уцелевший Чемпиона: хитов не больше половины и не 0)
  for (const v of (st.hp.cur ?? 1) > 0 && !st.death?.dead ? c.sheet().acts : []) {
    const a = c.rules.acts.get(v.id)?.a;
    if (a?.cost !== 'auto' || a.when !== 'turn-start' || a.tgt?.self !== 'only' || !a.heal || v.ok === false) continue;
    const sh = c.sheet();
    healBy(c, c.dice(a.heal, { kind: 'heal', of: a.id, owner: { cls: v.src?.cls }, ...(sh.healMax ? { max: true } : {}) }).total);
  }
  // медальон затягивающихся ран: умирая, в начале хода герой стабилизируется сам
  if ((st.hp.cur ?? 1) <= 0 && !st.form?.hp && !st.death?.dead && !st.death?.stable && c.sheet().flags.autoStable) {
    steady(c);
  }
}

/**
 * Почему второго хода нет; пусто — можно. Только у Вора с Воровскими рефлексами, только в первом раунде после первого хода.
 * @param {Ctx} c @returns {string}
 */
export function secondWhy(c) {
  const t = c.st.turn;
  if (!c.sheet().feats.some((/** @type {any} */ f) => f.id === 'thiefs-reflexes')) return 'Второй ход в первом раунде даёт умение Вора «Воровские рефлексы» (17 уровень)';
  if (!t || t.round !== 1 || t.me) return 'Второй ход — только в первом раунде боя, после вашего первого хода';
  if (t.second) return 'Второй ход в этом бою уже был';
  if (t.was === 'surp') return 'Вас застали врасплох: второго хода в этом бою нет';
  return '';
}

/** turn.end {rage?}: ход окончен, ожидание. Реакция не возвращается до своего хода. @param {Ctx} c @param {any} [cmd] */
export function turnEnd(c, cmd = {}) {
  const st = c.st;
  if (!st.turn) c.no('none', 'Боя сейчас нет');
  if (!st.turn.me) c.no('not-my-turn', 'Сейчас не ваш ход');
  rageTurnEnd(c, cmd);
  const round = st.turn.round;
  idleEnd(c, st.turn.used?.held || []);
  st.turn = { ...st.turn, me: false, used: st.turn.used?.reaction ? { reaction: 1 } : {} };
  delete st.turn.surp; // первый ход прошёл: внезапность кончилась, реакция снова есть
  delete st.rays; // лучи, которые не бросили, сгорают вместе с ходом
  delete st.shot;
  delete st.blow;
  delete st.ride;
  delete st.emp;
  delete st.slip;
  delete st.did;
  // «в конце каждого вашего хода ещё 1к6» (Замедленный огненный шар): эффект сам считает ходы
  for (const a of st.act || []) if (actRec(c.rules, a)?.eff?.tally) a.opts = { ...a.opts, n: (a.opts?.n ?? 0) + 1 };
  endOn(c, 'turn-end');
  // дальше чужие ходы: «раз в ход» (Скрытая атака, Убийца колоссов) можно снова — провоцированной атакой
  recharge(c, ['each-turn']);
  // «до конца этого хода» (Эфирный шаг) и «до конца вашего следующего хода»: второе кончается в конце хода, начатого после эффекта
  for (const a of [...(st.act || [])]) if (a.left === 'turn-end' || (a.left === 'next-turn-end' && round > (a.opts?.r ?? -1))) endAct(c, a);
  c.emit('turn', { phase: 'end', round: st.turn.round });
  // ход призванных «сразу после вас»
  summonsOnTurn(c, 'end');
}

/** time.pass {min}: прошло время вне боя. @param {Ctx} c @param {any} cmd */
export function timePass(c, cmd) {
  if (c.st.turn) c.no('fight', 'В бою время идёт ходами. Закончите бой, потом отмечайте время', { go: 'fight.end' });
  if (!(cmd.min > 0)) c.no('bad', 'Сколько минут прошло: число больше 0');
  delete c.st.did;
  restedGone(c);
  tick(c, cmd.min * 60);
}

// ——— отдыхи ———

/** Нельзя отдыхать в бою и без сознания. @param {Ctx} c */
function canRest(c) {
  if (c.st.turn) c.no('fight', 'В бою не отдохнуть. Сначала закончите бой', { go: 'fight.end' });
  if (c.st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if ((c.st.hp.cur ?? 1) <= 0 && c.st.death?.stable) c.no('zero', 'Стабилизированный герой сам очнётся с 1 хитом через 1к4 часа. Когда мастер скажет, что он очнулся, впишите лечение на 1 хит и отдыхайте', { go: 'hp.heal' });
  if ((c.st.hp.cur ?? 1) <= 0) c.no('zero', 'Отдых даёт силы, только если хитов хотя бы 1. Сначала вылечите героя', { go: 'hp.heal' });
}

/**
 * rest.short {hd?, dice?, far?}: короткий отдых (1 час); far — дальше 10 миль от последнего ночлега (sheet.restSave не нужен). Кости хитов: каждая — бросок + модификатор Телосложения
 * (не меньше 0). hd — сколько всего (сначала большие), dice — сколько каких: {10: 1, 6: 2}. У героя двух классов кости
 * разные, считаются порознь, и какие потратить, решает игрок (PHB, гл. 6 «Кости хитов»). Возвращаются ресурсы «короткий отдых».
 * @param {Ctx} c @param {any} cmd
 */
export function restShort(c, cmd) {
  canRest(c);
  const sh = c.sheet();
  const left = Object.entries(sh.hd).map(([d, v]) => ({ d: Number(d), left: /** @type {any} */ (v).max - /** @type {any} */ (v).used, n: 0 })).sort((a, b) => b.d - a.d);
  const have = left.reduce((s, x) => s + x.left, 0);
  for (const [d, n] of Object.entries(cmd.dice || {})) {
    const x = left.find((y) => y.d === Number(d));
    if (!Number.isInteger(n) || n < 0 || (!x && n)) c.no('bad', `Костей хитов к${d} у героя нет: выберите из тех, что есть`);
    if (x && n > x.left) c.no('no-hd', x.left ? `Костей к${d} осталось ${x.left}: потратьте не больше` : `Кости к${d} кончились. Возьмите другие или закончите отдых без них`);
    if (x) x.n = n;
  }
  const want = cmd.dice ? left.reduce((s, x) => s + x.n, 0) : cmd.hd ?? 0;
  if (want < 0 || want > have) c.no('no-hd', have ? `Костей хитов осталось ${have}: потратьте не больше` : 'Кости хитов кончились. Они вернутся после продолжительного отдыха', { go: 'rest.long' });
  delete c.st.did;
  tick(c, 3600);
  // «Ходок туманов»: рядом с местом последнего ночлега отдых даёт что-то, только если удался спасбросок. Час прошёл, кости хитов целы
  if (sh.restSave && !cmd.far) {
    const e = c.d20({ kind: 'save', ab: 'con' }, { dc: sh.restSave.dc, of: 'rest-short' });
    c.out.restSave = { ok: !!e.ok, roll: e.id };
    if (!e.ok) {
      endOn(c, 'rest-end');
      endOn(c, 'rest-short');
      c.out.say = [...(c.out.say || []), { n: sh.restSave.n || 'Короткий отдых', v: 'отдых ничего не дал: земля вытянула силы. Кости хитов целы' }];
      c.emit('rest', { kind: 'short', lost: true });
      return;
    }
  }
  let healed = 0;
  let need = want;
  const st = c.st;
  for (const x of left) {
    for (let k = cmd.dice ? x.n : Math.min(need, x.left); k > 0; k--) {
      const e = c.dice(`1d${x.d} + mod.con`, { kind: 'hd', of: 'rest-short', ...(sh.hdMax ? { max: true } : {}), ...(sh.hdReroll ? { reroll: sh.hdReroll } : {}) });
      // «Стойкий»: не меньше удвоенного модификатора Телосложения;
      // медальон затягивающихся ран: кость хитов лечит вдвое больше
      const gain = Math.max(sh.hdHealMin ?? 0, 0, e.total) * (sh.hdHealMul ?? 1);
      healed += gain;
      st.hd = { ...(st.hd || {}), [x.d]: (st.hd?.[x.d] || 0) + 1 };
      need--;
    }
  }
  if (want) {
    // отдых внутри сосуда гения: ко всему вылеченному костями раз прибавляется бонус мастерства
    healed += sh.hdHealAdd ?? 0;
    healBy(c, healed);
    c.out.rested = { hd: want, healed };
  }
  // «Неутомимый» следопыта: короткий отдых снимает ступень истощения
  const less = st.exh ? sh.exhShort : 0;
  if (less) {
    st.exh = Math.max(0, st.exh - less);
    c.emit('exh', { n: st.exh });
    c.dirty();
  }
  endOn(c, 'rest-end');
  endOn(c, 'rest-short');
  recharge(c, ['short', 'rest-short']);
  openModes(c, ['short']);
  restGifts(c, 'short', want);
  c.emit('rest', { kind: 'short' });
}

/**
 * Отдых закончился: повод для умений «в конце отдыха» (rested.js). То, что по книге приходит само и не спрашивает (act.auto:
 * Небесная стойкость, Песнь отдыха), герой получает тут же.
 * @param {Ctx} c @param {string} k @param {number} hd сколько костей хитов потрачено
 */
function restGifts(c, k, hd) {
  c.st.rest = { k, ...(hd ? { hd } : {}) };
  const done = [];
  for (const view of c.sheet().acts) {
    const raw = c.rules.acts.get(view.id)?.a;
    if (!raw?.auto || !restKinds(raw).includes(k) || (raw.restHd && !hd)) continue;
    const e = c.dice(raw.heal ?? raw.thp, { kind: raw.heal ? 'heal' : 'thp', of: raw.id, owner: view.src });
    if (raw.heal) healBy(c, e.total); else tempBy(c, e.total);
    (c.out.gifts ??= []).push({ n: raw.n, v: e.total, temp: !raw.heal });
    done.push(raw.id);
  }
  if (done.length) c.st.rest.done = done;
}

/**
 * После отдыха режимы, выбираемые «после короткого или продолжительного отдыха» (Фаза луны, Знамение, Сопротивление урону
 * Исчадия, Модель доспеха…), можно выбрать заново: mode.set примет новый вариант без цены. Пока не выбрали — действует прежний.
 * @param {Ctx} c @param {string[]} kinds какие set открываются: 'short' — коротким отдыхом, 'long' — продолжительным
 */
function openModes(c, kinds) {
  const w = walkHero(c.h, c.rules, new Report());
  const ids = w.owned.flatMap((o) => (o.f.modes || []).filter((/** @type {any} */ m) => kinds.includes(m.set ?? 'long')).map((/** @type {any} */ m) => m.id));
  if (!ids.length) return;
  c.st.modesOpen = [...new Set([...(c.st.modesOpen || []), ...ids])];
}

/** Шаги, с которых день начался: подготовку заклинаний после них уже не сменить. */
const DAY_BEGINS = ['fight.start', 'turn.start', 'rest.short', 'time.pass'];

/**
 * Выбор подготовленного не больше предела на листе (с вещами: обруч интеллекта, камни Йоун, гримуар). Тот же список,
 * что уже готов, проходит всегда: вещь могли снять, а подготовленное держится до новой подготовки.
 * @param {Ctx} c @param {Record<string, string[]>} prep
 */
function prepFits(c, prep) {
  const sh = c.sheet(), w = walkHero(c.h, c.rules, new Report());
  for (const [cid, list] of Object.entries(prep)) {
    const max = sh.spellcasting.find((/** @type {any} */ x) => x.cls === cid)?.prep?.max;
    if (max === undefined || !Array.isArray(list)) continue;
    const was = new Set(c.st.prep?.[cid] || []);
    if (list.length === was.size && list.every((id) => was.has(id))) continue;
    const always = new Set(alwaysPrepared(w, cid));
    const n = list.filter((id) => !always.has(id)).length;
    if (n > max) c.no('prep-max', `${c.rules.classes.get(cid)?.n}: подготовить можно ${max}, а выбрано ${n}. Снимите ${n - max}`, { go: 'prep.set' });
  }
}

/**
 * prep.set {prep}: сменить подготовленные заклинания после долгого отдыха. По правилам список меняют, закончив отдых,
 * поэтому можно передумать, пока день не начался: до боя, потраченной ячейки, короткого отдыха и отмеченного времени.
 * @param {Ctx} c @param {any} cmd
 */
export function prepSet(c, cmd) {
  if (!c.st.prepOpen) c.no('rest', 'Сменить подготовленные заклинания можно после долгого отдыха', { go: 'rest.long' });
  prepFits(c, cmd.prep);
  c.st.prep = { ...(c.st.prep || {}), ...cmd.prep };
  c.dirty();
}

/** День начался — подготовка закрыта. Ячейка, поправленная рукой (slot.set, res.set), дня не начинает. @param {Ctx} c @param {any} cmd */
export function prepTidy(c, cmd) {
  if (!c.st.prepOpen && !c.st.pickOpen) return;
  const spent = cmd.t !== 'slot.set' && cmd.t !== 'res.set'
    && c.events.some((/** @type {any} */ e) => e.t === 'slot.spend' || (e.t === 'res.spend' && e.res === PACT_RES));
  if (spent || DAY_BEGINS.includes(cmd.t)) { delete c.st.prepOpen; delete c.st.pickOpen; }
}

/**
 * rest.long {prep?, modes?}: продолжительный отдых (8 часов). Хиты до максимума, временные уходят,
 * кости хитов и истощение по правилам набора (rules.play: 2014 — половина костей, не меньше одной, истощение −1),
 * все ячейки, ресурсы, рассвет (заряды вещей).
 * Ячейки, созданные «Источником магии», исчезают. Можно заново подготовить заклинания и выбрать режимы.
 * @param {Ctx} c @param {any} cmd
 */
export function restLong(c, cmd) {
  canRest(c);
  const st = c.st;
  delete st.did;
  tick(c, 8 * 3600);
  const play = c.rules.play;
  if (st.exh) {
    st.exh = Math.max(0, st.exh - play.exhaustion.longRest);
    c.emit('exh', { n: st.exh });
    c.dirty();
  }
  const sh = c.sheet();
  const hpBefore = st.hp.cur;
  st.hp = { cur: sh.hp.max, temp: 0 };
  if (sh.hp.max > hpBefore) c.emit('hp.heal', { n: sh.hp.max - hpBefore });
  // кости хитов: вернуть долю от всех (play.longRest: половину, не меньше одной), сначала большие
  const total = Object.values(sh.hd).reduce((/** @type {number} */ s, /** @type {any} */ v) => s + v.max, 0);
  let back = Math.max(play.longRest.hdMin, play.longRest.hd === 'all' ? total : Math.floor(total / 2));
  for (const d of Object.keys(st.hd || {}).sort((a, b) => Number(b) - Number(a))) {
    const n = Math.min(back, st.hd[d]);
    st.hd[d] -= n;
    back -= n;
    if (!st.hd[d]) delete st.hd[d];
  }
  // ячейки
  for (const [l, used] of Object.entries(st.slots?.used || {})) if (used) c.emit('slot.gain', { lvl: Number(l) });
  st.slots = {};
  // ресурсы: всё, что возвращается отдыхом, рассветом, закатом или ходом
  endOn(c, 'rest-end');
  endOn(c, 'rest-long-end');
  endOn(c, 'rest-long');
  // взятое на один бросок и не потраченное («Поток хаоса», Везунчик заранее) за ночь гаснет: запас вернулся, и утром было
  // бы два преимущества вместо одного (СМ-10)
  for (const a of (st.act || []).filter((/** @type {any} */ x) => x.left === 'roll')) endAct(c, a);
  delete st.flasks; // эликсиры у друзей выдохлись вместе с полкой
  // эффект, который менял максимум, кончился вместе с отдыхом (Создание гомункула): хиты полные по новому максимуму
  if (st.hp) st.hp.cur = c.sheet().hp.max;
  // дар, который сам слабеет (Слабость воскрешённого: −4, потом −3…)
  for (const a of [...(st.act || [])].filter((/** @type {any} */ x) => x.gift && /** @type {any} */ (GIFTS)[x.gift]?.fade)) {
    if (a.num > 1) {
      a.num -= 1;
      a.n = giftName(/** @type {any} */ (GIFTS)[a.gift], a);
      c.dirty();
    } else endAct(c, a);
  }
  recharge(c, ['short', 'long', 'dawn', 'dusk', 'turn', 'each-turn', 'round', 'init', 'rest-short', 'rest-long']);
  summonsRested(c);
  // заряды вещей: на рассвете по формуле вещи. Вещь без правила возврата (on) отдыхом заряды не получает:
  // одноразовые запасы, возврат «через 24 часа после последнего» или «в узле стихии» лист не считает.
  for (const it of c.h.bag?.items || []) {
    const ch = chargesOf(c.rules.items.get(it.id));
    if (!ch || !it.ch || !ch.on) continue;
    const got = ch.back ? c.dice(String(ch.back), { kind: 'charges', of: it.uid }).total : it.ch;
    const n = Math.min(it.ch, got);
    it.ch -= n;
    if (!it.ch) delete it.ch;
    c.emit('charge.gain', { uid: it.uid, n });
  }
  st.death = { ok: 0, fail: 0 };
  foesForget(c, 'long');
  if (cmd.prep) prepFits(c, cmd.prep);
  if (cmd.prep) st.prep = { ...(st.prep || {}), ...cmd.prep };
  // отдых не спрашивает про заклинания: остаются прежние, а сменить их можно, пока день не начался (prepSet)
  if (sh.spellcasting.some((/** @type {any} */ x) => x.prep)) st.prepOpen = true;
  openModes(c, ['short', 'long']);
  openPicks(c);
  if (cmd.modes) {
    st.modes = { ...(st.modes || {}), ...cmd.modes };
    if (st.modesOpen) st.modesOpen = st.modesOpen.filter((/** @type {string} */ id) => !(id in cmd.modes));
    if (!st.modesOpen?.length) delete st.modesOpen;
  }
  // Знамение школы Прорицания: после продолжительного отдыха числа бросаются сами, прежние пропадают
  const pr = sh.res?.portent;
  if (pr?.max) {
    const vals = [];
    for (let i = 0; i < pr.max; i++) vals.push(c.dice('1d20', { kind: 'die', of: 'portent' }).total);
    st.dice = { ...(st.dice || {}), portent: vals };
    st.act = (st.act || []).filter((/** @type {any} */ a) => a.id !== 'portent-self');
    if (!st.act.length) delete st.act;
    if (st.res?.portent) {
      st.res = { ...st.res };
      delete st.res.portent;
    }
  }
  restGifts(c, 'long', 0);
  c.emit('rest', { kind: 'long' });
  c.dirty();
}
