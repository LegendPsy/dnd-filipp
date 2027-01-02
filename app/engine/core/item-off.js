// @ts-check
// СНЯЛ ВЕЩЬ — ЕЁ ДЕЙСТВИЕ КОНЧИЛОСЬ (находка ОЩ-127, 2027-01-01).
//
// Действие вещи держится, пока сама вещь работает: надета, в руке, настроена (rec.when). Раньше снятая вещь свои действия
// не трогала: доспех снят, а неуязвимость ещё десять минут на герое. Теперь после каждой команды (apply.js) смотрим, какая
// вещь работала до неё и перестала, и её действия кончаются, как бы она ни ушла: сняли, убрали, сменили оружие, метнули,
// выбросили, отдали, разорвали настройку.
//
// Что со снятой вещью делает её эффект, говорит поле eff.off (список — rules/2014/items/check-promise.js):
//   нет поля — кончается; 'stay' — живёт сам (карта колоды, клич рога, жезл, воткнутый в землю);
//   'idle' — это настройка вещи (язык камня Йоун, руны клинка): молчит, пока вещь не работает, и вернётся вместе с ней.
// Заклинание, наложенное через вещь, от неё не зависит (DMG, «Накладывание заклинания»): его не трогаем. Кроме вещей, чья
// книга говорит обратное (act.worn: булавка-маска, доспех эфирности, ОЩ-202); 'spent' — и магия вещи уходит вместе с ним.

import { actRec } from './ctx.js';
import { onSelf } from './onme.js';

const HANDS = ['main', 'off', 'both', 'shield'];

/** Вещь сейчас работает: где должна быть и настроена ли. Без облика: в нём вещи только слились с телом. @param {any} rec @param {any} it */
export function thingOn(rec, it) {
  if (!rec || (rec.magic?.attune && !it.att)) return false;
  if (rec.when === 'carried') return true;
  if (rec.when === 'attuned') return !!it.att;
  return rec.when === 'held' ? HANDS.includes(it.eq) : it.eq !== undefined;
}

/** Какой вещи этот эффект и что с ним, когда вещь сняли; null — от места вещи не зависит. @param {any} rules @param {any} a запись state.act */
function bond(rules, a) {
  if (a.src !== 'item') return null;
  const own = rules.acts.get(a.id);
  const rec = own?.owner?.kind === 'item' ? rules.items.get(own.owner.id) : undefined;
  const act = own?.a;
  if (!rec || !act?.eff || act.summon || act.eff.foe || act.eff.off === 'stay' || rec.when === 'carried') return null;
  // расходник уже израсходован: держаться не за что
  if ([].concat(act.pay || []).some((/** @type {any} */ p) => p.item !== undefined)) return null;
  return onSelf(act, a) ? { rec, off: act.eff.off || 'end' } : null;
}

/** Вид урона, который уже выбран другой кнопкой (act.typeBy); undefined — не выбран. @param {any} a умение @param {any} st state @returns {string|undefined} */
export const typeBy = (a, st) => (a.typeBy ? (st.act || []).find((/** @type {any} */ x) => x.id === a.typeBy)?.opts?.type : undefined);

const bagOf = (/** @type {any} */ hero) => hero.bag?.items || [];
/** Хоть одна такая вещь работает. @param {any} hero @param {any} rec */
const works = (hero, rec) => bagOf(hero).some((/** @type {any} */ it) => it.id === rec.id && thingOn(rec, it));

/** Настройка вещи, которая сейчас не работает: эффект есть, но молчит. @param {any} hero @param {any} rules @param {any} a */
export function offIdle(hero, rules, a) {
  const b = bond(rules, a);
  return b?.off === 'idle' && !works(hero, b.rec);
}

/**
 * Вещь перестала работать этой командой: её действия кончаются. Зовётся из apply после каждой команды.
 * @param {import('./ctx.js').Ctx} c @param {any} was герой до команды @param {(c: any, a: any) => void} endAct
 */
export function itemOffTidy(c, was, endAct) {
  const st = c.h.state;
  if (st?.act?.length) offs(c, was, endAct);
  spent(c, was);
}

/** @param {import('./ctx.js').Ctx} c @param {any} was @param {(c: any, a: any) => void} endAct */
function offs(c, was, endAct) {
  const st = c.h.state;
  const old = new Set((was.state?.act || []).map((/** @type {any} */ a) => a.id));
  for (const a of [...st.act]) {
    if (!st.act.includes(a)) continue;
    // оружие, на котором держится заклинание (Дубинка): выпустили из руки — кончилось
    if (a.src === 'spell' && actRec(c.rules, a)?.eff?.grip) {
      const held = (/** @type {any} */ h) => bagOf(h).some((/** @type {any} */ it) => HANDS.includes(it.eq) && (a.opts?.uid === undefined || it.uid === a.opts.uid));
      if (old.has(a.id) && a.opts?.uid !== undefined && held(was) && !held(c.h)) endAct(c, a);
      continue;
    }
    if (a.src === 'spell' && a.opts?.worn) {
      const own = c.rules.acts.get(a.opts.worn)?.owner;
      const rec = own?.kind === 'item' ? c.rules.items.get(own.id) : undefined;
      if (rec && old.has(a.id) && works(was, rec) && !works(c.h, rec)) endAct(c, a);
      continue;
    }
    const b = old.has(a.id) ? bond(c.rules, a) : null;
    if (!b || !works(was, b.rec) || works(c.h, b.rec)) continue;
    // последний заряд рассыпал вещь: начатое ею действие идёт своим чередом
    if (b.off === 'idle' ? !bagOf(c.h).some((/** @type {any} */ it) => it.id === b.rec.id) : !c.out.last) endAct(c, a);
  }
}

/**
 * Заклинание кончилось, и вещь навсегда теряет магию (Маскировка на 6 часов из булавки): она остаётся обычной вещью.
 * @param {import('./ctx.js').Ctx} c @param {any} was
 */
function spent(c, was) {
  for (const a of was.state?.act || []) {
    const act = a.src === 'spell' && a.opts?.worn ? c.rules.acts.get(a.opts.worn) : undefined;
    if (act?.a.worn !== 'spent' || (c.h.state?.act || []).some((/** @type {any} */ x) => x.id === a.id && x.opts?.worn === a.opts.worn)) continue;
    const i = bagOf(c.h).findIndex((/** @type {any} */ it) => it.id === act.owner?.id);
    if (i < 0) continue;
    const { uid } = c.h.bag.items[i], rec = c.rules.items.get(act.owner?.id);
    c.h.bag.items = c.h.bag.items.map((/** @type {any} */ it, /** @type {number} */ k) => (k === i ? { uid, name: `${rec?.n}, магия ушла` } : it));
    c.out.say = [...(c.out.say || []), { n: rec?.n, v: 'заклинание кончилось, и магия вещи ушла навсегда: теперь это простая вещь' }];
    c.dirty();
  }
}
