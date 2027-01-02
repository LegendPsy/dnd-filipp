// @ts-check
// Действия героя (PHB 2014, глава 9 «Бой», глава 10 «Использование заклинаний»): заклинание, атака, умение,
// метамагия и особые механики, облик зверя.
//
// Каждое действие: проверить, можно ли (и если нельзя — сказать, что сделать), заплатить (время хода, ячейка,
// ресурс, заряды, компонент), изменить героя, бросить кости, выдать события.

import { ammoFire, ammoNock } from './ammo.js';
import { compFor, compSelf } from './comp.js';
import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { alwaysPrepared, castOf, maxSpellLvl, walkHero } from '../format/hero.js';
import { offered, onList } from '../format/allow.js';
import { beings, versionOf } from '../format/kin.js';
import { Report } from '../format/check.js';
import { slotOwn, ritualsOf, quickRitual, longCast } from './ritual.js';
import { bySlot, byCastSlot, defaultWay, hdWays, slotsBack, BACK_WORDS } from './slots.js';
import { attackCls, bestCast, ownersOf, shotVia, spellRow } from './whose.js';
import { Refuse, actRec, condWhy, d20Total, durSecs, durText } from './ctx.js';
import { PACT_RES, attunedCount, inspReroll } from './derive.js';
import { kindsOf } from './mods.js';
import { actOf, bodyResOff, breakConc, concAfterRoll, copyOut, condAfter, condOff, condOn as condMe, cureList, illOff, damage, endAct, endOn, exhTo, formOff, healBy, formThp, hitBack, missEnd, lessAlone, rooted, askSwap, stayAwake, tempBy } from './life.js';
import { BODY_GO, bodyBasic, bodySpell, bodyWords } from './forms.js';
import { restedOk, restedMark } from './rested.js';
import { summonEnd, summonHeal, summonPlan, summonCast, reviveCheck, revived, takeAttack, touchBy, isSwarm } from './summons.js';
import { cannonFor, overSeat, pickSeat, wornArmor, STORED } from './artificer.js';
import { rollDie } from './dice.js';
import { altOpen } from './spend.js';
import { typeBy } from './item-off.js';
import { rowCtx, triggersOf, whenFits, fitIf, condsText, foeMods, throwRow, dryRow, quickOff, offOpen, kindFits, asHitOf, dieGiven, hitNat, faceWords, onBlow } from './when.js';
import { OTHER, foesOf, markOn, markedBy, pickFoe, pickOther, foeCtx, foeAdv, hurtFoe, foesPlan, foesApply, markTo, foeSaves, condOn, throughOf } from './foes.js';
import { allyTargets, allyGet, healAlly, tempAlly, cureAlly } from './allies.js';
import { recharge } from './time.js';
import { baseFits, basesOf, everFits, lastCharge, itemAdd, itemDrop, itemWear, itemAway, payGold, storeWhy } from './things.js';
import { fullFor, fullOpts, fullWord, rollsHeal, topOfRoll } from './heal-full.js';
import { retotal, healTo, mineOf, rollMoved, rollsOf, lowDice } from './after.js';
import { onSelf, otherRec, ownEff } from './onme.js';
import { rageSaw } from './rage.js';
import { actPick } from './repick.js';
import { wardCheck, wardOnCast, wardTakes } from './ward.js';
import { drakeStrike } from './drake.js';
import { inAttack } from './flow.js';
import { surgeAfter, tame, tameCheck } from './surge.js';
import { shadeTake } from './shades.js';
import { SOULS, soulCheck, soulDrop, soulTake } from './souls.js';
import { basicAct } from '../format/basic.js';
import { grabKind, grabSave } from './grab.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

const CHAOS = ['acid', 'cold', 'fire', 'force', 'elec', 'poi', 'psy', 'snd'];

/** Хвост отказа «Вернётся: …». Запас, который сам не возвращается, копят делами: обещать нечего, хвоста нет. @param {any} on */
const backText = (on) => (on === undefined || [].concat(on).every((/** @type {any} */ x) => x === 'never') ? '' : `. Вернётся: ${onText(on)}`);

/** Пустой запас, который копят (use.gain): откуда он берётся, словами записи. @param {Ctx} c @param {string} id */
const gainText = (c, id) => c.rules.acts.get(id)?.a?.use?.gain;

/** Когда ресурс вернётся — словами. @param {any} on */
function onText(on) {
  const all = Array.isArray(on) ? on : [on];
  // короткий отдых уже назван вместе с продолжительным: второй раз не повторяем
  const list = all.includes('short') ? all.filter((/** @type {string} */ w) => w !== 'long') : all;
  return list.map((/** @type {string} */ w) => D.RECHARGE_NAMES[w] || D.TRIGGERS[w] || w).join(' или ');
}

/** Куда вести за ресурсом: отдых, конец хода (вернётся в начале хода или раунда), конец боя (вернётся с инициативой). @param {any} on */
function onGo(on) {
  const list = Array.isArray(on) ? on : [on];
  if (list.includes('short')) return 'rest.short';
  if (list.includes('long') || list.includes('dawn') || list.includes('dusk')) return 'rest.long';
  if (list.includes('turn') || list.includes('round') || list.includes('each-turn')) return 'turn.end';
  if (list.includes('init')) return 'fight.end';
  return undefined;
}

/** Умение срабатывает, когда герой умер (when: 'dead'). @param {any} raw */
const ifDead = (raw) => [].concat(raw.when ?? []).includes(/** @type {never} */ ('dead'));

/** Нельзя действовать: мёртв, без сознания. @param {Ctx} c */
function alive(c) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
  if ((st.hp.cur ?? 1) <= 0 && !st.form?.hp && !c.sheet().flags.zeroAwake) c.no('zero', 'Герой без сознания: сейчас только спасброски от смерти', { go: 'roll.death' });
}

/** Чей это эффект, по имени для отказа: вещь, заклинание или само умение (внутренний номер на экран не выходит). @param {any} rules @param {string} id */
const ownerN = (rules, id) => {
  const x = rules.acts.get(id), o = x?.owner;
  return (o?.kind === 'item' ? rules.items.get(o.id)?.n : o?.n) ?? x?.a?.n ?? rules.spells.get(id)?.n ?? 'Другое умение';
};

/** Какая вещь накладывает заклинание (вид умения с листа), или undefined. @param {Ctx} c @param {any} view */
function thingFrom(c, view) {
  if (!view?.item) return undefined;
  const own = c.rules.acts.get(view.id)?.owner;
  return own?.kind === 'item' ? own.id : 'item';
}

/**
 * Положить действующий эффект (тот же эффект заново — заменяет прежний).
 * «До конца вашего следующего хода» (left 'next-turn-end') помнит раунд, в котором начался: opts.r.
 * @param {Ctx} c @param {any} a
 */
export function addAct(c, a) {
  const st = c.st;
  if (a.left === 'next-turn-end') a = { ...a, opts: { ...(a.opts || {}), r: st.turn?.round ?? 0 } };
  // облик, который выбирают вместо другого («Лучник» вместо «Чаши»): прежний кончается
  const kin = (c.rules.forms.one || []).find((/** @type {string[]} */ g) => g.includes(a.id));
  if (kin) for (const x of (st.act || []).filter((/** @type {any} */ x) => x.id !== a.id && kin.includes(x.id))) endAct(c, x);
  // эффект сам накладывает состояния (Гипнотический узор: недееспособен): они действуют как любые другие
  const eff = actRec(c.rules, a)?.eff;
  // целое вместо частей (Пробуждение астрального тела): призванное по отдельности кончается
  if (eff?.over) for (const x of (st.act || []).filter((/** @type {any} */ x) => eff.over.includes(x.id))) endAct(c, x);
  // выпил сам, потом дал такое же другому (эликсиры алхимика): своё остаётся, а чужое ведёт тот, на ком оно
  if (a.opts?.self === false && !a.opts.allies && !a.conc && (st.act || []).some((/** @type {any} */ x) => x.id === a.id && x.src === a.src && x.opts?.self === true)) return;
  const conds = !!(eff?.cond?.length || eff?.pick?.some((/** @type {any} */ w) => w.cond));
  const before = conds ? new Set(c.sheet().cond) : null;
  const grew = eff?.grow && (a.src === 'other' || a.opts?.self !== false) ? c.sheet().hp.max : null;
  st.act = (st.act || []).filter((/** @type {any} */ x) => !(x.id === a.id && x.src === a.src && !(typeof eff?.many === 'number' || (eff?.many && x.opts?.way !== a.opts?.way) || (eff?.many === 'foe' && x.opts?.foe !== a.opts?.foe))));
  /** @type {any} */
  const x = {};
  for (const [k, v] of Object.entries(a)) if (v !== undefined) x[k] = v;
  st.act.push(x);
  c.emit('act.on', { id: a.id });
  c.dirty();
  // «раз за Ярость» (Концентрация фанатика): новая Ярость — новое использование
  if (a.id === 'rage') recharge(c, ['rage']);
  if (before) condAfter(c, before);
  if (grew !== null) growHp(c, grew, eff.grow === 'mul');
  // максимум стал меньше (Создание магена, Создание гомункула): текущие хиты не выше него
  else if (st.hp && [...(eff?.mods || []), ...(eff?.pick || []).flatMap((/** @type {any} */ w) => w.mods || [])].some((/** @type {any} */ m) => m.k === 'hp.max')) st.hp.cur = Math.min(st.hp.cur, c.sheet().hp.max);
}

/** Вместе с максимумом растут и текущие хиты (eff.grow: Подмога, Пир героев). @param {Ctx} c @param {number} was прежний максимум @param {boolean} [mul] во столько же раз, а не на столько же (Зелье размеров великана) */
function growHp(c, was, mul) {
  const max = c.sheet().hp.max, up = mul ? Math.floor(c.st.hp.cur * (max / was - 1)) : max - was;
  if (up > 0 && !c.st.form?.hp && !c.st.death?.dead) healBy(c, up);
}

/**
 * Кому этот урон, когда не цели удара: другому врагу или и ему тоже (Могильные вопли), всем рядом, кто провалил
 * спасбросок (появляются руки астрального тела). Пишется в сам бросок: по нему окно броска говорит, что назвать мастеру.
 * @param {Ctx} c @param {any} raw @param {any} view @param {any} d часть урона
 */
function whomOf(c, raw, view, d) {
  if (d.both !== undefined) return { who: (c.sheet().levels[view?.src?.cls ?? ''] ?? 0) >= d.both ? 'both' : 'other', ...(c.hit ? {} : { alone: true }) };
  if (raw.eff && raw.area?.size && view?.save?.dc && !c.hit) return { who: 'near', r: raw.area.size, ab: view.save.ab, dc: view.save.dc, ...(view.save.half ? { half: true } : {}) };
  return undefined;
}

/**
 * Целое уже держится (eff.over: Пробуждение астрального тела — это и руки, и лик): часть отдельно не призвать.
 * @param {Ctx} c @param {any} raw
 */
function overCheck(c, raw) {
  const big = (c.st.act || []).map((/** @type {any} */ a) => actRec(c.rules, a)).find((/** @type {any} */ r) => r?.eff?.over?.includes(raw.id));
  if (big) c.no('already', `«${raw.n}» уже с вами: действует «${big.n}»`);
}

/**
 * Предел одновременных эффектов (eff.cap: вливания изобретателя): если с этим словом уже n эффектов (кроме этого же),
 * самый старый кончается — так в книге («старейшее вливание сразу прекращается»).
 * cap.part — из них столько мест только у частей мистического доспеха (Бронник).
 * @param {Ctx} c @param {any} r запись действия @param {any} owner @param {Record<string, any>} more
 * @param {{uid?: string, part?: string}} [seat] в какую вещь ложится новое (eff.on)
 */
function capEff(c, r, owner, more, seat) {
  const { tag, n, part } = r.eff.cap;
  const max = Math.max(0, c.num(n, owner, more) ?? 0);
  const same = () => (c.st.act || []).filter((/** @type {any} */ a) => a.id !== r.id && (actRec(c.rules, a)?.eff?.tags || []).includes(tag));
  const extra = part === undefined ? 0 : c.num(part, owner, more) || 0;
  for (let old = overSeat(c, r, same(), seat, max, extra); old; old = overSeat(c, r, same(), seat, max, extra)) endAct(c, old);
}

/** Действующие вливания изобретателя. @param {Ctx} c */
const infusionsOn = (c) => (c.st.act || []).filter((/** @type {any} */ a) => (actRec(c.rules, a)?.eff?.tags || []).includes('infusion'));

/** Начать концентрацию (прежняя прерывается). @param {Ctx} c @param {string} id @param {number} [slot] */
function startConc(c, id, slot) {
  if (c.st.conc) breakConc(c, 'new');
  c.st.conc = slot ? { id, slot } : { id };
  c.emit('conc.start', { id });
}

/** Длительность × множитель (Продлённое заклинание), не больше 24 часов. @param {string} dur @param {number} mul */
function scaleDur(dur, mul) {
  const s = durSecs(dur);
  if (s === null || mul === 1) return dur;
  return durText(Math.min(86400, s * mul));
}

// ——— цена ———

/**
 * Цена «одна кость из любого запаса» (res списком): кости превосходства Мастера боевых искусств, «Превосходящей техники»
 * и черты «Воинский адепт» — разные запасы со своим размером кости. opts.pool — какой запас; без него берётся
 * единственный, где хватает; если подходят несколько — спрашивается.
 * @param {Ctx} c @param {string[]} ids @param {number} n @param {any} opts @returns {string}
 */
function poolOf(c, ids, n, opts) {
  const sh = c.sheet();
  const have = ids.filter((id) => sh.res[id]);
  if (!have.length) c.no('no-res', 'У героя нет такого запаса');
  if (opts.pool !== undefined) {
    if (!have.includes(opts.pool)) c.no('bad', 'Такого запаса у героя нет');
    return opts.pool;
  }
  const ok = have.filter((id) => sh.res[id].free || sh.res[id].left >= n);
  if (ok.length > 1) c.no('need', 'Какой костью?', { need: { field: 'pool', n: 'Запас', from: ok } });
  return ok[0] ?? have[0];
}

/**
 * Заплатить по списку цен (Cost[]): ресурс, ячейка, кости хитов, заряды, хиты.
 * @param {Ctx} c @param {any[]|undefined} list
 * @param {{owner?: any, item?: string, opts: any, name: string, slot?: number}} o slot — круг заклинания, чей эффект дал кнопку
 * @returns {{slot?: number, n?: number, die?: number, mix?: string, res?: string}}
 */
function pay(c, list, o) {
  /** @type {{slot?: number, n?: number, die?: number, mix?: string, res?: string}} */
  const paid = {};
  const st = c.st;
  const sh = c.sheet();
  for (const p of list || []) {
    let n = 1;
    // сколько: n, а у зарядов и хитов — само значение цены ({charges: 'n'} — решит игрок)
    const amt = p.n ?? (p.charges ?? p.hp ?? p.item ?? (p.hd === 'n' ? 'n' : undefined));
    if (amt === 'n') {
      // предел может быть формулой («Бальзам Летнего двора»: не больше половины уровня друида; Увядание и цветение: от круга)
      const max = p.max === undefined ? undefined : c.num(p.max, o.owner, { slot: o.slot ?? 0 });
      // lvl: сколько — не выбор игрока, а круг заклинания, к которому умение (Канал жизни: кости хитов по кругу)
      n = (p.lvl ? o.opts.lvl : undefined) ?? o.opts.n ?? (typeof p.max === 'string' && max === (p.min ?? 1) ? max : undefined);
      // посох магов глотает заклинание, арбалет берёт болты в магазин: круг спрашиваем только у первого
      const cir = p.gain && p.max === 9;
      if (!Number.isInteger(n)) c.no('need', cir ? 'Какого круга заклинание?' : p.gain ? 'Сколько положить?' : 'Сколько потратить?', { need: { field: 'n', n: cir ? 'Круг заклинания' : p.gain ? 'Сколько положить' : 'Сколько потратить', ...(p.gain ? {} : { pay: true }), from: range(p.min ?? 1, max ?? 20).filter((v) => !p.step || (v % p.step === 0 && v <= 12 * p.step)) } });
      if ((p.min !== undefined && n < p.min) || (max !== undefined && n > max)) c.no('bad', `${cir ? 'Круг' : p.gain ? 'Можно положить' : 'Можно потратить'} от ${p.min ?? 1} до ${max}`);
      // по 5 за каждую болезнь или яд («Наложение рук»)
      if (p.step && n % p.step) c.no('bad', `Тратится по ${p.step}: ${p.step}, ${2 * p.step}, ${3 * p.step} и так далее`);
      paid.n = n;
    } else if (amt === 'all') {
      // всё, что осталось (осечка огнемёта: до отдыха он молчит); не осталось — и не отказ
      n = sh.res[p.res]?.left ?? 0;
      if (!n) continue;
    } else if (amt !== undefined) n = c.num(amt, o.owner, { slot: o.opts.slot ?? 0 });
    if (p.res) {
      const id = Array.isArray(p.res) ? poolOf(c, p.res, n, o.opts) : p.res;
      // also: сначала из запаса, который годится только на это («Адепт метамагии»: 2 единицы), остальное — из основного
      const own = p.also ? sh.res[p.also] : undefined;
      const first = Math.min(n, own?.left ?? 0);
      if (own && n > first && (sh.res[id]?.left ?? 0) < n - first) {
        const r0 = sh.res[id] ?? own;
        c.no('no-res', `Не хватает: «${r0.n}» осталось ${own.left + (sh.res[id]?.left ?? 0)}, нужно ${n}${backText(r0.on)}`, { go: onGo(r0.on) });
      }
      if (own && first > 0) {
        st.res = { ...(st.res || {}), [p.also]: (st.res?.[p.also] || 0) + first };
        c.emit('res.spend', { res: p.also, n: first });
        n -= first;
      }
      if (own && n <= 0) continue;
      const r = sh.res[id];
      // keep: запас должен быть, но сейчас не тратится («Оруженосец Соламнии»: трата только при попадании)
      if (p.keep && r && r.left >= n) continue;
      if (r?.die !== undefined) paid.die = r.die;
      if (r?.free) continue;
      // soft: засчитать, если ещё есть; уже потрачено — не отказ (кость Предпочтительного противника в ход отметки)
      if (p.soft && (!r || r.left < n)) continue;
      if (r && !r.left && gainText(c, id)) c.no('no-res', gainText(c, id));
      if (!r || r.left < n) c.no('no-res', `Не хватает: «${r?.n ?? id}» осталось ${r?.left ?? 0}, нужно ${n}${backText(r?.on)}`, { go: onGo(r?.on) });
      if (id === SOULS) soulCheck(c, o.opts);
      st.res = { ...(st.res || {}), [id]: (st.res?.[id] || 0) + n };
      // какую душу разбить, выбрал игрок (opts.soul)
      if (id === SOULS) soulDrop(st, n, o.opts.soul);
      if (Array.isArray(p.res)) paid.res = id;
      c.emit('res.spend', { res: id, n });
    } else if (p.slot !== undefined) {
      const min = p.slot === 'any' ? 1 : p.slot;
      const free = (p.own ? sh.slots : sh.slotsPay).filter((/** @type {any} */ s) => s.lvl >= min && s.left > 0).map((/** @type {any} */ s) => s.lvl);
      const lvl = o.opts.slot;
      if (!Number.isInteger(lvl)) c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from: free } });
      if (lvl < min) c.no('bad', `Нужна ячейка не ниже ${min} круга`);
      // ячейка договора того же круга уходит первой: она вернётся уже после короткого отдыха
      if (!p.own && sh.pact?.left > 0 && sh.pact.lvl === lvl) spendPact(c);
      else spendSlot(c, lvl);
      paid.slot = lvl;
    } else if (p.hd !== undefined) {
      Object.assign(paid, spendHd(c, p.hd === 'n' ? n : p.hd, o.opts.hd));
    } else if (p.charges !== undefined) {
      const ch = o.item ? sh.charges[o.item] : undefined;
      // gain: вещь не тратит заряды, а получает (посох магов поглотил заклинание)
      if (p.gain) {
        gainCharges(c, o.item, n, ch);
        continue;
      }
      if (!ch || ch.left < n) c.no('no-charges', `Зарядов осталось ${ch?.left ?? 0}, нужно ${n}.${ch?.on ? ' Вернутся на рассвете' : ''}`, { go: ch?.on ? 'rest.long' : undefined });
      const it = c.h.bag.items.find((/** @type {any} */ x) => x.uid === o.item);
      it.ch = (it.ch || 0) + n;
      c.emit('charge.spend', { uid: o.item, n });
      // последний заряд: бросок к20 — после того, как действие сделано (use)
      if (ch.left - n <= 0) c.lastOf = o.item;
    } else if (p.item !== undefined) {
      spendItem(c, o.item, n, o.name);
    } else if (p.gp !== undefined) {
      payGold(c, p.gp);
    } else if (p.hp !== undefined) {
      if (st.hp.cur <= n) c.no('no-hp', `Нужно ${n} хитов, а их ${st.hp.cur}`);
      st.hp.cur -= n;
      c.emit('hp.hit', { n });
    }
  }
  c.dirty();
  return paid;
}

/**
 * Вещь получила заряды: до предела, лишнее пропадает (об этом говорит сама кнопка).
 * @param {Ctx} c @param {string|undefined} uid @param {number} n @param {any} ch
 */
function gainCharges(c, uid, n, ch) {
  const it = c.h.bag.items.find((/** @type {any} */ x) => x.uid === uid);
  if (it && ch?.ever) everFits(c, ch, n);
  const got = Math.min(n, it?.ch || 0);
  if (!it || !got) c.no('full', `Вещь полна: ${ch?.max ?? 0} из ${ch?.max ?? 0}. ${ch?.full ?? 'Больше она не вместит'}`);
  it.ch -= got;
  if (!it.ch) delete it.ch;
  if (ch.ever) it.sum = (it.sum || 0) + got;
  c.emit('charge.gain', { uid, n: got });
}

/** Боеприпасы этого вида в сумке. @param {Ctx} c @param {string} id @returns {any[]} */
const ammoIn = (c, id) => (c.h.bag?.items || []).filter((/** @type {any} */ x) => x.id === id && !x.away);

/**
 * Израсходовать n штук самой вещи (зелье выпито, свиток прочитан, стрела выпущена). Штук не осталось — вещь уходит из сумки.
 * @param {Ctx} c @param {string|undefined} uid @param {number} n @param {string} name
 */
function spendItem(c, uid, n, name) {
  const items = c.h.bag?.items || [];
  const it = items.find((/** @type {any} */ x) => x.uid === uid);
  if (!it) c.no('no-item', `«${name}» нет в сумке. Положите вещь в сумку`, { go: 'bag' });
  const have = it.n ?? 1;
  if (have < n) c.no('no-item', `Нужно штук: ${n}, а в сумке ${have}`, { go: 'bag' });
  if (have > n) {
    it.n = have - n;
    if (it.n === 1) delete it.n;
  } else {
    c.h.bag.items = items.filter((/** @type {any} */ x) => x !== it);
    for (const x of c.h.bag.items) if (x.in === it.uid) delete x.in;
  }
  c.emit('item.spend', { uid, n });
  c.dirty();
}

/** @param {number} a @param {number} b */
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** Потратить ячейку круга lvl. @param {Ctx} c @param {number} lvl */
function spendSlot(c, lvl) {
  const s = c.sheet().slots[lvl - 1];
  if (!s || s.left <= 0) {
    const up = c.sheet().slots.filter((/** @type {any} */ x) => x.lvl > lvl && x.left > 0).map((/** @type {any} */ x) => x.lvl);
    const sh = c.sheet(), pact = sh.pact?.left > 0 && sh.pact.lvl >= lvl;
    c.no('no-slot', `Ячейки ${lvl} круга кончились. ${up.length ? `Возьмите ячейку ${up[0]} круга` : pact ? 'Возьмите ячейку договора' : BACK_WORDS[slotsBack(sh, lvl)]}`, { go: up.length || pact ? 'slot' : 'rest.long' });
  }
  const st = c.st;
  st.slots = st.slots || {};
  st.slots.used = { ...(st.slots.used || {}), [lvl]: (st.slots.used?.[lvl] || 0) + 1 };
  c.emit('slot.spend', { lvl, extra: s.used >= s.max ? true : undefined });
  c.dirty();
}

/**
 * Круг ячейки договора для заклинания rec; отказ, если ячеек договора нет, их круг ниже или они кончились.
 * @param {Ctx} c @param {any} rec @returns {number}
 */
function pactSlot(c, rec) {
  const sh = c.sheet();
  const p = sh.pact;
  const other = sh.slots.some((/** @type {any} */ s) => s.lvl >= rec.lvl && s.left > 0);
  if (!p || !p.n) c.no('no-pact', 'Ячеек договора у героя нет. Возьмите обычную ячейку', { go: 'slot' });
  if (rec.lvl > p.lvl) c.no('pact-low', `Ячейки договора ${p.lvl} круга, а «${rec.n}» нужна ячейка ${rec.lvl} круга${other ? '. Возьмите обычную ячейку' : ''}`, { go: other ? 'slot' : undefined });
  if (p.left <= 0) {
    c.no('no-slot', other ? 'Ячейки договора кончились. Возьмите обычную ячейку' : 'Ячейки договора кончились. Они вернутся после короткого отдыха', { go: other ? 'slot' : 'rest.short' });
  }
  return p.lvl;
}

/** Потратить одну ячейку договора (ресурс PACT_RES). @param {Ctx} c */
function spendPact(c) {
  const st = c.st;
  st.res = { ...(st.res || {}), [PACT_RES]: (st.res?.[PACT_RES] || 0) + 1 };
  c.emit('res.spend', { res: PACT_RES, n: 1 });
  c.dirty();
}

/**
 * Потратить кости хитов на умение. У героя нескольких классов кости разные, и какие отдать, решает игрок, как и на коротком
 * отдыхе (PHB 2014, гл. 6; в наборе 2024 так же): можно по-разному — вопрос (opts.hd), иначе берутся сами.
 * @param {Ctx} c @param {number} n @param {any} [pick] @returns {{die: number, mix?: string}} размер кости; mix — кости разные: «3d10+1d8»
 */
function spendHd(c, n, pick) {
  const hd = c.sheet().hd, ways = hdWays(hd, n);
  const left = (/** @type {number} */ d) => hd[d].max - hd[d].used;
  if (!ways.size) c.no('no-hd', 'Кости хитов кончились. Они вернутся после продолжительного отдыха', { go: 'rest.long' });
  if (pick === undefined && ways.size > 1) {
    const words = Object.fromEntries([...ways].map(([k, w]) => [k, n > 1 ? w.map(([d, m]) => `${m}к${d}`).join(' и ') : `к${k}, осталось ${left(Number(k))}`]));
    c.no('need', n > 1 ? 'Какие кости хитов потратить?' : 'Какую кость хитов потратить?', { need: { field: 'hd', n: 'Кость хитов', from: [...ways.keys()], words } });
  }
  const way = ways.get(pick ?? [...ways.keys()][0]);
  if (!way) c.no('bad', `Таких костей хитов не хватит: ${Object.keys(hd).map(Number).filter((d) => left(d) > 0).sort((x, y) => y - x).map((d) => `к${d} осталось ${left(d)}`).join(', ')}`);
  c.st.hd = { ...(c.st.hd || {}) };
  for (const [d, k] of way) c.st.hd[d] = (c.st.hd[d] || 0) + k;
  return { die: way[0][0], ...(way.length > 1 ? { mix: way.map(([d, k]) => `${k}d${d}`).join(' + ') } : {}) };
}

// ——— особые механики (hook) ———

/** Умение (hook regain-one) → запас, одну потраченную единицу которого оно возвращает. @type {Record<string, string>} */
const REGAIN_ONE = { 'power-surge-store': 'power-surge', 'psi-replenish': 'psionic-energy', 'psionic-recover': 'soulknife-energy', 'soul-trinket': 'soul-trinkets' };

/** В величине изменения есть кости: 1d4. */
export const DICE_V = /\dd\d/;

/** Заклинания найденной книги (holds вещи, чья это кнопка), которых в книге волшебника ещё нет и чей круг ему по силам. @param {Ctx} c @param {any} a */
function bookNews(c, a) {
  const sh = c.sheet();
  const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'wizard');
  if (!sc || !sh.book?.wizard) c.no('no-book', 'Книга заклинаний есть только у волшебника');
  const max = maxSpellLvl(castOf(c.rules, 'wizard', sh.subs.wizard), c.rules.classes.get('wizard'), sh.levels.wizard);
  const rec = c.rules.items.get(c.rules.acts.get(a.id)?.owner?.id);
  return (rec?.holds || []).filter((/** @type {string} */ id) => !sh.book.wizard.includes(id) && (c.rules.spells.get(id)?.lvl ?? 9) <= max);
}

/**
 * Сколько ячеек и каких кругов возвращает заклинание (Ночные раздумья: до двух не выше 2 круга, с ячейкой старше — выше):
 * act.slotBack {n, top}. Круг самого заклинания (slot в top) помнит его эффект.
 * @param {Ctx} c @param {any} a @param {any} opts @param {any} view
 */
function slotBack(c, a, opts, view) {
  const by = (c.st.act || []).find((/** @type {any} */ x) => x.id === view?.from);
  const top = c.num(a.slotBack.top, {}, { slot: by?.slot ?? 0 }), max = a.slotBack.n;
  const used = c.st.slots?.used || {};
  const from = Object.keys(used).map(Number).filter((l) => l <= top && used[l] > 0).sort((x, y) => x - y);
  if (!from.length) c.no('none', `Потраченных ячеек до ${top} круга нет: возвращать нечего`);
  const list = opts.slots;
  if (!Array.isArray(list) || !list.length) c.no('need', `Какие ячейки вернуть? Не больше ${max}, до ${top} круга`, { need: { field: 'slots', n: `Ячейки до ${top} круга, не больше ${max}`, from, max } });
  if (list.length > max) c.no('bad', `Вернуть можно не больше ${max} ячеек. Уберите лишнюю`);
  for (const l of new Set(list)) {
    if (!from.includes(l)) c.no('bad', `Вернуть можно потраченную ячейку до ${top} круга. Выберите другую`);
    if (list.filter((/** @type {any} */ x) => x === l).length > used[l]) c.no('bad', `Потраченных ячеек ${l} круга: ${used[l]}. Выберите другие`);
  }
}

/**
 * Особые механики, которые ядро уже умеет. Остальные (волна дикой магии, приёмы, архидруид…) добавят треды их классов:
 * до тех пор умение с таким hook честно отказывает, а не тратит ресурс впустую.
 * check — до оплаты (можно ли), run — после.
 * @type {Record<string, {check?: (c:Ctx, a:any, opts:any, view?:any) => void, run?: (c:Ctx, a:any, opts:any, paid:any, rolls?:string[], view?:any) => void}>}
 */
export const HOOK_RUN = {
  // Пылающее возрождение (Круг дикого огня, TCE): дух уходит с 0 хитов — эффект «Дух дикого огня» кончается, призванный исчезает;
  // лечение и «сразу встаёте» (cure prone) — данными умения
  'blazing-revival': {
    run(c) {
      const a = (c.st.act || []).find((/** @type {any} */ x) => x.id === 'wildfire-spirit' || actRec(c.rules, x)?.eff?.id === 'wildfire-spirit');
      if (a) endAct(c, a);
    },
  },
  // Знамение школы Прорицания (PHB 2014): portent-roll — после продолжительного отдыха бросить к20 по числу знамений
  // (ресурс portent: 2, с 14 уровня 3), прежние пропадают; числа лежат в state.dice.portent.
  // portent — отдать число чужому броску (его делает мастер или друг), portent-self — поставить на свой: число (opts.v)
  // ждёт следующего своего к20. По книге решают ДО броска, раз в ход: брошенный кубик знамение не меняет.
  portent: {
    check(c, a, opts) {
      const r = c.sheet().res.portent;
      if (!r) c.no('none', 'У героя нет знамений');
      if (a.id === 'portent-roll') return;
      if (opts.roll !== undefined) c.no('late', 'Знамение решают до броска, а этот кубик уже лёг');
      if (a.id === 'portent-self' && (c.st.act || []).some((/** @type {any} */ x) => x.id === 'portent-self')) c.no('once', 'Знамение уже ждёт вашего броска. Сначала бросьте или отмените его');
      const have = c.st.dice?.portent || [];
      if (!have.length) c.no('empty', 'Знамений нет: они появятся после продолжительного отдыха', { go: 'rest.long' });
      if (!have.includes(opts.v)) c.no('need', 'Какое знамение взять?', { need: { field: 'v', n: 'Число знамения', from: [...new Set(have)] } });
    },
    run(c, a, opts) {
      const st = c.st;
      const r = c.sheet().res.portent;
      if (a.id === 'portent-roll') {
        const ids = [];
        const vals = [];
        for (let i = 0; i < r.max; i++) {
          const e = c.dice('1d20', { kind: 'die', of: 'portent' });
          ids.push(e.id);
          vals.push(e.total);
        }
        st.dice = { ...(st.dice || {}), portent: vals };
        c.out.rolls = ids;
      } else {
        const have = [...st.dice.portent];
        have.splice(have.indexOf(opts.v), 1);
        st.dice = { ...st.dice, portent: have };
        c.out.v = opts.v;
        // своё знамение: число ждёт следующего своего к20 (эффект «до броска» уже добавлен)
        if (a.id === 'portent-self') st.act = (st.act || []).map((/** @type {any} */ x) => (x.id === 'portent-self' ? { ...x, opts: { ...(x.opts || {}), v: opts.v } } : x));
      }
      c.dirty();
    },
  },
  // Проекция защиты (школа Ограждения): урон другого, opts.n, сначала берёт защита; остаток (c.out.ward.rest) получает он.
  // Создание, наполнение и свой урон идут сами: core/ward.js.
  'arcane-ward': {
    check: (c, _a, opts) => wardCheck(c, opts),
    run: (c, _a, opts) => { wardTakes(c, opts.n); },
  },
  // чужая тень поймана: о ней появляется запись
  shade: { run: (c, _a, opts) => { shadeTake(c, opts); } },
  // Наполненные удары дрейка: вид урона даёт его сущность, реакция тоже его
  'drake-strike': {
    check: (c, _a, opts) => { opts.type = drakeStrike(c).type; },
    run: (c) => { const { s } = drakeStrike(c); if (c.fight) s.used = { ...(s.used || {}), reaction: 1 }; c.dirty(); },
  },
  // Высвободиться из захвата (rules.play.grapple.escape): действием навыком из play.grapple.skills (Атлетика или Акробатика).
  // contest — против Силы (Атлетики) схватившего: победа — только больше, при ничьей всё остаётся как было;
  // dc — против сложности его захвата: хватает и ровно столько. opts.skill — чем вырываться; opts.vs — итог схватившего
  // или эта сложность (говорит мастер). Без opts.vs бросок идёт, решает мастер (cond.off).
  'escape-grapple': {
    check(c, a, opts) {
      if (!c.sheet().cond.includes('grappled')) c.no('none', 'Герой не схвачен: вырываться не из чего');
      const skills = c.rules.play.grapple.skills;
      if (!skills.includes(opts.skill)) c.no('need', 'Чем вырываться?', { need: { field: 'skill', n: 'Навык', from: [...skills] } });
      if (opts.vs !== undefined && !Number.isInteger(opts.vs)) c.no('bad', c.rules.play.grapple.escape === 'dc' ? 'Сложность захвата — целое число' : 'Итог схватившего — целое число');
    },
    run(c, a, opts) {
      const sh = c.sheet();
      const f = c.st.form && sh.form && !sh.form.missing ? sh.form : null;
      const e = c.d20({ kind: 'skill', skill: opts.skill }, { of: opts.skill, tags: ['grapple'], kind: 'skill', mod: f ? f.skills[opts.skill].v : undefined });
      /** @type {any} */
      const out = { roll: e.id, total: e.total };
      const dc = c.rules.play.grapple.escape === 'dc';
      if (opts.vs !== undefined) {
        out.vs = opts.vs;
        out.won = !e.fail && (dc ? e.total >= opts.vs : e.total > opts.vs);
        if (out.won) condOff(c, { t: 'cond.off', id: 'grappled' });
      } else out.n = dc ? 'Мастер назовёт сложность захвата: столько же или больше — вырвались, меньше — захват держится' : 'Сравните с Атлетикой схватившего: больше — вырвался, ничья или меньше — захват держится';
      c.out.escape = out;
    },
  },
  // Захват и толчок (rules.play.grapple.how): contest — состязание Атлетики, opts.vs — итог цели; save — бросает цель, спасбросок
  // Силы или Ловкости против сложности героя (core/grab.js), своего кубика у героя нет. Базовые действия стоят одну атаку
  // действия Атака, умения (Драчун, Мастер щитов) — свою цену. opts.how у толчка — prone или push;
  // opts.opp — вдогонку вместо провоцированной атаки, реакцией (play.grapple.opp)
  contest: {
    check(c, a, opts) {
      if (grabKind(a.id) === 'shove' && opts.how !== 'prone' && opts.how !== 'push') c.no('need', 'Что сделать толчком?', { need: { field: 'how', n: 'Толчок', from: ['prone', 'push'] } });
      if (opts.vs !== undefined && !Number.isInteger(opts.vs)) c.no('bad', 'Итог цели — целое число');
      // хватают свободной рукой (PHB гл. 9); двуручное оружие на миг держат одной
      if (a.id === 'grapple' && !c.st.form && !c.sheet().flags.handFree) {
        const eq = (c.h.bag?.items || []).map((/** @type {any} */ x) => x.eq);
        const light = c.sheet().flags.handLight && c.sheet().attacks.some((/** @type {any} */ x) => x.kind === 'weapon' && ['main', 'off'].includes(x.eq) && (x.props || []).includes('light'));
        if (!light && eq.includes('main') && (eq.includes('off') || eq.includes('shield'))) c.no('hands', 'Для захвата нужна свободная рука. Уберите щит или одно оружие в «Экипировке»', { go: 'item.wear' });
      }
      if ((a.id === 'grapple' || a.id === 'shove') && c.fight) {
        const t = c.st.turn;
        if (!t.me && !(opts.opp && c.rules.play.grapple.opp)) c.no('not-my-turn', `${a.n} — вместо атаки в свой ход. Нажмите «Мой ход»`, { go: 'turn.start' });
      }
    },
    run(c, a, opts) {
      const sh = c.sheet();
      const st = c.st;
      // базовый захват или толчок занимает одну атаку действия Атака
      if ((a.id === 'grapple' || a.id === 'shove') && c.fight && opts.opp && c.rules.play.grapple.opp) c.spend('reaction');
      else if ((a.id === 'grapple' || a.id === 'shove') && c.fight) {
        const t = st.turn;
        /** @type {any} */
        const u = (t.used = t.used || {});
        if ((u.atk || 0) > 0) u.atk--;
        else {
          c.spend('action');
          const f0 = st.form && sh.form && !sh.form.missing ? sh.form : null;
          u.atk = (f0 ? Math.max(multiCount(c, f0), sh.attacksPerAction) : sh.attacksPerAction) - 1;
        }
      }
      const kind = grabKind(a.id);
      if (c.rules.play.grapple.how === 'save') {
        c.out.contest = { kind, save: grabSave(sh, a.id, opts.how), ...(opts.how ? { how: opts.how } : {}) };
        return;
      }
      const f = st.form && sh.form && !sh.form.missing ? sh.form : null;
      const e = c.d20({ kind: 'skill', skill: 'athletics' }, { of: a.id, tags: [kind], kind: 'skill', mod: f ? f.skills.athletics.v : undefined });
      /** @type {any} */
      const out = { kind, roll: e.id, total: e.total, ...(opts.how ? { how: opts.how } : {}) };
      if (opts.vs !== undefined) {
        out.vs = opts.vs;
        out.won = !e.fail && e.total > opts.vs;
      } else out.n = 'Цель бросает Атлетику или Акробатику: у вас больше — вышло, ничья или меньше — нет';
      c.out.contest = out;
    },
  },
  // Искажённая метка дракона (ERLW): чётное на кости хитов — столько временных хитов, нечётное — урон случайному соседу (бросок уже есть)
  'aberrant-surge': {
    run(c, _a, _opts, _paid, rolls) {
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls?.at(-1));
      if (e && e.total % 2 === 0) tempBy(c, e.total);
    },
  },
  // «получаете столько временных хитов, сколько выпало» (Большая искажённая метка): бросок уже есть, он же — урон соседу
  'roll-temp': {
    run(c, a, _opts, _paid, rolls) {
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls?.at(-1));
      if (e) tempBy(c, Math.max(0, e.total + (a.thpPlus === undefined ? 0 : c.num(a.thpPlus))));
    },
  },
  // Невероятное уклонение: делит урон в самой записи урона (hp.damage {dodge}), отдельным нажатием — подсказка
  'half-dmg': {
    check(c, a) {
      c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
    },
  },
  // урона нет совсем, иногда с лечением (татуировки поглощения, Маска Шута): тоже вместе с уроном
  'void-dmg': {
    check(c, a) {
      if (!c.inDmg) c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
    },
  },
  // временные хиты принимают сам урон, на который ответили (Гробница Левистуса): тоже вместе с ним
  'soak-dmg': {
    check(c, a) {
      if (!c.inDmg) c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите её там`, { go: 'hp.damage' });
    },
  },
  // сопротивление одному урону: себе — вместе с уроном; союзнику или дрейку («Рефлективное сопротивление») — кнопкой
  'res-dmg': {
    check(c, a) {
      if (!c.inDmg && !/** @type {string[]} */ ([]).concat(a.when ?? []).includes('ally-damage')) c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
    },
  },
  // героическое вдохновение себе: больше одного не держат (правило стола о запасе звёзд мастер меняет сам)
  insp: {
    check(c) {
      if (c.st.insp > 0) c.no('full', 'Вдохновение уже есть: второе держать нельзя');
    },
    run(c) {
      c.st.insp = 1;
      c.emit('insp', { n: 1 });
    },
  },
  // Всплеск действий: ещё одно действие в этот ход, не больше раза за ход
  // вернуть одну потраченную единицу своего запаса (Псионическая сила пси-воина и клинка души, TCE): какой запас — REGAIN_ONE
  'regain-one': {
    check(c, a) {
      const r = c.sheet().res[REGAIN_ONE[a.id]];
      if (r?.gain && r.left >= r.max) c.no('full', `Больше ${r.max} держать нельзя`);
      if (!r || r.left >= r.max) c.no('full', 'Все кости на месте: возвращать нечего');
    },
    run(c, a, opts) {
      const res = REGAIN_ONE[a.id];
      c.st.res = { ...(c.st.res || {}), [res]: (c.sheet().res[res].gain ? Math.min(0, c.st.res?.[res] || 0) : c.st.res?.[res] || 0) - 1 };
      if (!c.st.res[res]) delete c.st.res[res];
      if (res === SOULS) soulTake(c, opts?.name);
      c.emit('res.gain', { res, n: 1 });
      c.dirty();
    },
  },
  'action-surge': {
    check(c) {
      const t = c.st.turn;
      if (!t?.me) c.no('not-my-turn', 'Всплеск действий — в бою, в ваш ход. Нажмите «Мой ход»', { go: 'turn.start' });
      if (t.used?.surged) c.no('once', 'Всплеск действий уже был в этот ход');
    },
    run(c) {
      /** @type {any} */
      const u = (c.st.turn.used = c.st.turn.used || {});
      u.extra = (u.extra || 0) + 1;
      u.surged = true;
    },
  },
  // Обуздание божественной силы (жрец, «Котёл Таши»): вернуть одну потраченную ячейку круга не выше половины бонуса мастерства (вверх).
  // opts.slot — круг возвращаемой ячейки. Канал и раз в день платит само умение (pay, use).
  // Жемчужина силы (DMG) и похожие вещи: вернуть одну потраченную ячейку. Потрачена ячейка 4 круга и выше — приходит ячейка
  // 3 круга: возвращается потраченная 3 круга, а если их нет — лишняя ячейка 3 круга до продолжительного отдыха.
  'item-slot': {
    check(c, a, opts) {
      const used = c.st.slots?.used || {};
      const from = Object.keys(used).map(Number).filter((l) => used[l] > 0).sort((x, y) => x - y);
      if (!from.length) c.no('none', 'Все ячейки целы. Умение вернёт ячейку, когда вы потратите её на заклинание', { go: 'cast' });
      if (!Number.isInteger(opts.slot)) c.no('need', 'Какую потраченную ячейку вернуть? За 4 круг и выше придёт ячейка 3 круга', { need: { field: 'slot', n: 'Круг ячейки', from } });
      if (!((used[opts.slot] || 0) > 0)) c.no('bad', `Ячейки ${opts.slot} круга целы. Выберите потраченную`);
    },
    run(c, a, opts) {
      const st = c.st;
      const used = st.slots.used;
      const l = opts.slot <= 3 ? opts.slot : 3;
      if (opts.slot <= 3 || (used[3] || 0) > 0) {
        used[l] -= 1;
        if (!used[l]) delete used[l];
        c.emit('slot.gain', { lvl: l });
      } else {
        st.slots.extra = { ...(st.slots.extra || {}), 3: (st.slots.extra?.[3] || 0) + 1 };
        c.emit('slot.gain', { lvl: 3, extra: true });
      }
      c.out.slots = [l];
      c.dirty();
    },
  },
  // Жезл поглощения (DMG): накопленные круги вместо своей ячейки. opts.n — круг: не выше 5 и не выше своих ячеек.
  // Возвращается потраченная ячейка этого круга, а если все целы — лишняя до продолжительного отдыха.
  'charge-slot': {
    check(c, a, opts) {
      const top = Math.max(0, ...c.sheet().slots.filter((/** @type {any} */ s) => s.max > 0).map((/** @type {any} */ s) => s.lvl));
      if (!top) c.no('none', 'Своих ячеек заклинаний у вас нет: круги из вещи превращает в ячейки только заклинатель');
      if (Number.isInteger(opts.n) && opts.n > top) c.no('bad', `Ваши ячейки не выше ${top} круга. Выберите круг ниже`);
    },
    run(c, a, opts) {
      const st = c.st;
      st.slots = st.slots || {};
      const used = (st.slots.used = st.slots.used || {});
      const l = opts.n;
      if ((used[l] || 0) > 0) {
        used[l] -= 1;
        if (!used[l]) delete used[l];
        c.emit('slot.gain', { lvl: l });
      } else {
        st.slots.extra = { ...(st.slots.extra || {}), [l]: (st.slots.extra?.[l] || 0) + 1 };
        c.emit('slot.gain', { lvl: l, extra: true });
      }
      c.out.slots = [l];
      c.dirty();
    },
  },
  'harness-divine-power': {
    check(c, a, opts) {
      const cap = Math.ceil(c.sheet().pb / 2);
      const used = c.st.slots?.used || {};
      const from = Object.keys(used).map(Number).filter((l) => l <= cap && used[l] > 0).sort((x, y) => x - y);
      if (!from.length) c.no('none', `Ячейки до ${cap} круга целы. Умение вернёт такую ячейку, когда вы потратите её на заклинание`, { go: 'cast' });
      if (!Number.isInteger(opts.slot)) c.no('need', `Ячейку какого круга вернуть? До ${cap}`, { need: { field: 'slot', n: `Круг ячейки, до ${cap}`, from } });
      if (opts.slot > cap) c.no('bad', `Вернуть можно ячейку до ${cap} круга (половина бонуса мастерства). Выберите круг ниже`);
      if (!((used[opts.slot] || 0) > 0)) c.no('bad', `Ячейки ${opts.slot} круга целы. Выберите потраченную`);
    },
    run(c, a, opts) {
      const used = c.st.slots.used;
      used[opts.slot] -= 1;
      if (!used[opts.slot]) delete used[opts.slot];
      c.emit('slot.gain', { lvl: opts.slot });
      c.out.slots = [opts.slot];
    },
  },
  // Возврат ячеек после короткого отдыха (друид Круга Земли «Естественное восстановление»; так же устроено
  // «Магическое восстановление» волшебника): суммарный круг не больше половины уровня класса (вверх), ячейки 6 круга
  // и выше нельзя. opts.slots — круги возвращаемых ячеек, например [2, 1]. Раз в день — use умения.
  // Таинственный мастер (колдун 20 уровня): вернуть все потраченные ячейки магии договора. Раз до продолжительного отдыха — use умения.
  // жезл хранителя договора (DMG): одна ячейка магии договора; действие и раз в день платит сама кнопка
  'pact-one': {
    check(c, a, opts) { HOOK_RUN['pact-restore'].check?.(c, a, opts); },
    run(c) {
      c.st.res = { ...c.st.res, [PACT_RES]: c.st.res[PACT_RES] - 1 };
      if (!c.st.res[PACT_RES]) delete c.st.res[PACT_RES];
      c.emit('res.gain', { res: PACT_RES, n: 1 });
      c.out.pact = 1;
      c.dirty();
    },
  },
  // вещь возвращает несколько единиц своего запаса (TCE, FTD): барабан — Вдохновение, пояс — ци по кости Боевых искусств,
  // флакон с кровью — 5 единиц чародейства, амулет — использование Божественного канала. regain.n 'roll' — сколько выпало на кости
  regain: {
    check(c, a) {
      const r = c.sheet().res[a.regain.res];
      if (!r) c.no('none', `«${a.n}»: такого запаса у героя нет`);
      if (r.left >= r.max) c.no('full', r.gain ? `Больше ${r.max} держать нельзя. Сначала потратьте` : `«${r.n || r.src.n}»: запас полон, возвращать нечего`);
    },
    run(c, a, opts, paid, rolls) {
      const { res } = a.regain;
      const r = c.sheet().res[res];
      const got = a.regain.n === 'roll' ? (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls?.at(-1))?.total ?? 0 : c.num(a.regain.n ?? 1, {}, { n: paid?.n ?? 0 });
      const n = Math.min(got, r.max - r.left);
      c.st.res = { ...c.st.res, [res]: (r.gain ? Math.min(0, c.st.res?.[res] || 0) : c.st.res[res]) - n };
      if (!c.st.res[res]) delete c.st.res[res];
      c.emit('res.gain', { res, n });
      c.dirty();
    },
  },
  // книги заклинаний «Котла Таши»: минута и заряд — одно подготовленное заклинание меняется на другое из этой книги
  'swap-prep': {
    check(c, a, opts) {
      const { cls, school } = a.swapPrep;
      const have = c.st.prep?.[cls] || [];
      if (!have.length) c.no('none', 'Подготовленных заклинаний нет: сначала подготовьте их', { go: 'prep.set' });
      const spell = (/** @type {string} */ id) => c.rules.spells.get(id);
      const words = (/** @type {string[]} */ list) => Object.fromEntries(list.map((id) => [id, spell(id)?.n ?? id]));
      const own = c.sheet().book?.[cls] || [];
      const top = Math.max(0, ...c.sheet().slots.filter((/** @type {any} */ s) => s.max > 0).map((/** @type {any} */ s) => s.lvl));
      const known = new Set([...have, ...alwaysPrepared(walkHero(c.h, c.rules, new Report()), cls)]);
      const into = own.filter((/** @type {string} */ id) => !known.has(id) && (!school || spell(id)?.school === school) && (spell(id)?.lvl ?? 9) <= top);
      if (!into.length) c.no('none', `В книге нет неподготовленного заклинания${school ? ` школы «${D.SCHOOLS[/** @type {keyof typeof D.SCHOOLS} */ (school)]}»` : ''} по вашим ячейкам. Впишите его в книгу`);
      if (!have.includes(opts.out)) c.no('need', 'Какое подготовленное заклинание убрать?', { need: { field: 'out', n: 'Убрать', from: have, words: words(have) } });
      if (!into.includes(opts.into)) c.no('need', 'Какое подготовить вместо него?', { need: { field: 'into', n: 'Подготовить', from: into, words: words(into) } });
    },
    run(c, a, opts) {
      const { cls } = a.swapPrep;
      c.st.prep = { ...c.st.prep, [cls]: c.st.prep[cls].map((/** @type {string} */ id) => (id === opts.out ? opts.into : id)) };
      c.dirty();
    },
  },
  // потеря сознания отложена (Стойкость перед смертью): как будто герой и не падал
  'zero-awake': {
    run(c) { stayAwake(c); },
  },
  // Душа изобретения: реакцией закончить одно своё вливание, и вместо 0 хитов остаётся 1
  'end-infusion': {
    check(c, a, opts) {
      const list = infusionsOn(c);
      if (!list.length) c.no('none', 'Нет ни одного действующего вливания: заканчивать нечего');
      const ids = list.map((/** @type {any} */ x) => x.id);
      if (list.length > 1 && !ids.includes(opts.end)) c.no('need', 'Какое вливание закончить?', { need: { field: 'end', n: 'Вливание', from: ids, words: Object.fromEntries(ids.map((/** @type {string} */ id) => [id, String(c.rules.acts.get(id)?.a?.n ?? id).replace(/^Вливание: /, '')])) } });
    },
    run(c, a, opts) {
      stayAwake(c);
      const list = infusionsOn(c);
      endAct(c, list.find((/** @type {any} */ x) => x.id === opts.end) || list[0]);
    },
  },
  // выбор делает само умение (Спиритический сеанс): заклинание ваше до следующего продолжительного отдыха
  'pick-spell': {
    check(c, a, opts) { actPick(c, a, opts); },
    run(c, a, opts) {
      c.st.pick = { ...(c.st.pick || {}), [a.pick]: opts.v };
      c.emit('pick', { c: a.pick, v: opts.v });
      c.dirty();
    },
  },
  // найденная книга заклинаний служит вашей: записанное в ней (holds) по вашим кругам — в вашей книге
  'book-take': {
    check(c, a) {
      if (!bookNews(c, a).length) c.no('none', 'Всё, что вам по силам из этой книги, уже ваше. Новый круг ячеек откроет остальное');
    },
    run(c, a) {
      const news = bookNews(c, a);
      const cls = 'wizard';
      c.st.book = { ...(c.st.book || {}), [cls]: [...(c.st.book?.[cls] || []), ...news] };
      for (const id of news) c.emit('book.copy', { spell: id, ok: true, gp: 0, h: 0 });
      c.dirty();
    },
  },
  // вещь делает другую вещь (драконий сосуд наливает зелье): она сразу ложится в сумку. give.from — что можно сделать
  give: {
    check(c, a, opts) {
      const from = giveFrom(c, a);
      // один вид на всё время (Бурлящий котёл): что достали первым, то и в котле
      if (a.give.same) opts.give = giveHome(c, a)?.opts?.give ?? opts.give;
      if (from.length > 1 && !from.includes(opts.give)) c.no('need', a.give.ask ?? 'Что сделать?', { need: { field: 'give', n: 'Что сделать', from, words: Object.fromEntries(from.map((/** @type {string} */ id) => [id, c.rules.items.get(id)?.n ?? id])) } });
      const on = giveOn(c, a, opts);
      if (!on) return;
      const rec = c.rules.items.get(on.id);
      if (!on.list.length) c.no('need-item', `«${rec.n}»: сила ложится на обычную вещь, а подходящей в сумке нет. Добавьте её в «Предметах»`, { go: 'item.add' });
      if (on.list.length > 1 && !on.list.some((/** @type {any} */ x) => x.uid === opts.onto)) {
        c.no('need', 'На какую вещь?', { need: { field: 'onto', n: 'Вещь', from: on.list.map((/** @type {any} */ x) => x.uid), words: Object.fromEntries(on.list.map((/** @type {any} */ x) => [x.uid, x.name ?? c.rules.items.get(x.id)?.n])) } });
      }
    },
    run(c, a, opts) {
      const on = giveOn(c, a, opts);
      const from = giveFrom(c, a), id = from.length > 1 ? opts.give : from[0];
      const n = a.give.n ?? 1;
      // вещь на время (Ремесленник: до следующего продолжительного отдыха) уходит вместе с эффектом (life.copyOut); новая заменяет прежнюю
      if (a.eff) copyOut(c, a.id);
      const home = a.give.same ? giveHome(c, a) : undefined;
      if (home) home.opts = { ...home.opts, give: id };
      const thing = on?.list.find((/** @type {any} */ x) => x.uid === opts.onto) ?? on?.list[0];
      // обычная вещь стала волшебной: одна штука уходит, новая помнит, из чего она сделана
      if (thing) itemDrop(c, { uid: thing.uid, n: 1 });
      itemAdd(c, { id, n: typeof n === 'string' ? c.dice(n, { kind: 'die', of: a.id }).total : n, ...(thing ? { base: thing.id } : {}) });
      if (a.eff) c.h.bag.items.find((/** @type {any} */ x) => x.uid === c.out.uid).via = a.id;
    },
  },
  // таблица безделушек: выпавшее ложится в сумку вместо «безделушки вообще». Вещь с таким же именем есть в правилах — она и ляжет
  'table-item': {
    run(c, a, opts, paid, rolls) {
      const total = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls?.[0])?.total;
      const what = a.table.find((/** @type {any[]} */ t) => total >= t[0] && total <= t[1])?.[2];
      if (!what) return;
      const rec = [...c.rules.items.values()].find((/** @type {any} */ x) => x.n === what);
      itemAdd(c, rec ? { id: rec.id } : { name: what });
    },
  },
  // магазин огнестрельного оружия (заряды вещи): патроны берутся из сумки, сколько не хватает и сколько есть;
  // full — одна энергоячейка наполняет его целиком
  reload: {
    check(c, a, opts, view) {
      const ch = c.sheet().charges[view?.item];
      if (!ch || ch.left >= ch.max) c.no('full', `Магазин полон: ${ch?.max ?? 0} из ${ch?.max ?? 0}`);
      if (!ammoIn(c, a.reload.from).length) c.no('no-item', `В сумке нет боеприпасов. Положите туда «${c.rules.items.get(a.reload.from)?.n}» и перезарядите`, { go: 'bag' });
    },
    run(c, a, opts, paid, rolls, view) {
      const ch = c.sheet().charges[view?.item];
      const need = ch.max - ch.left;
      let got = 0;
      for (const x of ammoIn(c, a.reload.from)) {
        if (got >= need) break;
        const k = a.reload.full ? 1 : Math.min(need - got, x.n ?? 1);
        spendItem(c, x.uid, k, c.rules.items.get(x.id)?.n);
        got += a.reload.full ? need : k;
      }
      gainCharges(c, view.item, got, ch);
    },
  },
  // какая именно эта вещь: мастер сказал один раз, дальше у неё только свои кнопки
  kin: {
    check(c, a, opts) {
      const { n, ask, from } = a.kins;
      if (!(opts.kin in from)) c.no('need', ask, { need: { field: 'kin', n, from: Object.keys(from), words: from } });
    },
    run(c, a, opts) {
      const uid = c.sheet().acts.find((/** @type {any} */ x) => x.id === a.id).item;
      const bag = c.h.bag;
      c.h.bag = { ...bag, items: bag.items.map((/** @type {any} */ x) => (x.uid === uid ? { ...x, kin: opts.kin } : x)) };
      c.dirty();
    },
  },
  'pact-restore': {
    check(c) {
      const p = c.sheet().pact;
      if (!p || !p.n) c.no('none', 'Ячеек договора у героя нет');
      if (!p.used) c.no('none', 'Все ячейки договора целы. Умение вернёт их, когда вы потратите их на заклинания', { go: 'cast' });
    },
    run(c) {
      const n = c.sheet().pact.used;
      delete c.st.res[PACT_RES];
      c.emit('res.gain', { res: PACT_RES, n });
      c.out.pact = n;
      c.dirty();
    },
  },
  'recover-slots': {
    check(c, a, opts, view) {
      if (a.slotBack) { slotBack(c, a, opts, view); return; }
      const sh = c.sheet();
      const cls = sh.acts.find((/** @type {any} */ x) => x.id === a.id)?.src?.cls;
      const cap = Math.ceil((sh.levels[cls] ?? 0) / 2) + (cls === 'wizard' ? sh.x?.recover_add ?? 0 : 0);   // гримуар (TCE): сумма кругов больше на 1, 2, 3
      const used = c.st.slots?.used || {};
      const gone = Object.keys(used).map(Number).filter((l) => used[l] > 0), top = Math.min(5, cap);
      // у героя нескольких классов ячейки бывают старше, чем умение может вернуть: сумма считается по уровню своего класса
      const from = gone.filter((l) => l <= top).sort((x, y) => x - y);
      if (!from.length && gone.length) c.no('none', `Умение возвращает ячейки до ${top} круга, а потрачены только старше. Их вернёт продолжительный отдых`, { go: 'rest.long' });
      if (!from.length) c.no('none', 'Все ячейки целы. Умение вернёт ячейку, когда вы потратите её на заклинание', { go: 'cast' });
      const list = opts.slots;
      if (!Array.isArray(list) || !list.length) c.no('need', `Какие ячейки вернуть? Сумма кругов до ${cap}`, { need: { field: 'slots', n: `Круги ячеек, сумма до ${cap}`, from, sum: cap } });
      /** @type {Record<number, number>} */
      const want = {};
      for (const l of list) {
        if (!Number.isInteger(l) || l < 1) c.no('bad', 'Круг ячейки — целое число от 1');
        if (l > 5) c.no('bad', 'Ячейки 6 круга и выше так не возвращаются. Возьмите ячейку 5 круга или ниже');
        want[l] = (want[l] || 0) + 1;
      }
      const sum = list.reduce((x, y) => x + y, 0);
      if (sum > cap) c.no('bad', `Сумма кругов ${sum}, а можно до ${cap}. Уберите одну ячейку`);
      for (const [l, n] of Object.entries(want)) if ((used[Number(l)] || 0) < n) c.no('bad', `Потраченных ячеек ${l} круга: ${used[Number(l)] || 0}. Выберите другие`);
    },
    run(c, a, opts) {
      const used = c.st.slots.used;
      for (const l of opts.slots) {
        used[l] -= 1;
        if (!used[l]) delete used[l];
        c.emit('slot.gain', { lvl: l });
      }
      c.out.slots = [...opts.slots];
    },
  },
  // Эксперт прорицания (PHB 2014): прорицание 2 круга и выше ячейкой — вернуть одну потраченную ячейку ниже его круга и
  // не выше 5. opts.lvl — круг наложенного прорицания (из события); не назван — предел только 5 круг
  'divination-slot': {
    check(c, _a, opts) {
      const cap = Math.min(5, Number.isInteger(opts.lvl) ? opts.lvl - 1 : 5);
      const used = c.st.slots?.used || {};
      const from = Object.keys(used).map(Number).filter((l) => l <= cap && used[l] > 0).sort((x, y) => x - y);
      if (!from.length) c.no('none', `Потраченных ячеек до ${cap} круга нет. Возвращать нечего`, { go: 'cast' });
      if (!Number.isInteger(opts.slot)) c.no('need', 'Ячейку какого круга вернуть? Она ниже круга прорицания', { need: { field: 'slot', n: 'Круг ячейки', from } });
      if (!from.includes(opts.slot)) c.no('bad', `Вернуть можно потраченную ячейку до ${cap} круга. Выберите другую`);
    },
    run(c, _a, opts) {
      const used = c.st.slots.used;
      used[opts.slot] -= 1;
      if (!used[opts.slot]) delete used[opts.slot];
      c.emit('slot.gain', { lvl: opts.slot });
      c.out.slots = [opts.slot];
      c.dirty();
    },
  },
  // Кольцо восполнения заклинаний (вливание изобретателя, TCE): действием вернуть одну потраченную ячейку 3 круга или ниже
  'refuel-slot': {
    check(c, _a, opts) {
      const used = c.st.slots?.used || {};
      const from = Object.keys(used).map(Number).filter((l) => l <= 3 && used[l] > 0).sort((x, y) => x - y);
      if (!from.length) c.no('none', 'Потраченных ячеек 1–3 круга нет. Кольцо вернёт ячейку, когда вы её потратите', { go: 'cast' });
      if (!Number.isInteger(opts.slot)) c.no('need', 'Ячейку какого круга вернуть?', { need: { field: 'slot', n: 'Круг ячейки', from } });
      if (opts.slot > 3) c.no('bad', 'Кольцо возвращает ячейку 3 круга или ниже. Выберите ячейку пониже');
      if (!from.includes(opts.slot)) c.no('bad', `Потраченных ячеек ${opts.slot} круга нет. Выберите другую`);
    },
    run(c, _a, opts) {
      const used = c.st.slots.used;
      used[opts.slot] -= 1;
      if (!used[opts.slot]) delete used[opts.slot];
      c.emit('slot.gain', { lvl: opts.slot });
      c.out.slots = [opts.slot];
    },
  },
  // Свободное заклинательство (Источник магии): ячейка ↔ единицы чародейства
  'flexible-casting': {
    check(c, a, opts) {
      const sp = c.sheet().res['sorcery-points'];
      if (!sp) c.no('none', 'У героя нет единиц чародейства');
      if (!Number.isInteger(opts.slot)) {
        const from = a.id === 'points-to-slot' ? [1, 2, 3, 4, 5] : c.sheet().slotsPay.filter((/** @type {any} */ s) => s.left > 0).map((/** @type {any} */ s) => s.lvl);
        c.no('need', a.id === 'points-to-slot' ? 'Ячейку какого круга создать?' : 'Какую ячейку превратить в единицы?', { need: { field: 'slot', n: 'Круг ячейки', from } });
      }
      if (a.id === 'points-to-slot' && (opts.slot < 1 || opts.slot > 5)) c.no('bad', 'Создать можно ячейку 1–5 круга');
      // больше максимума единиц не бывает: лишние пропадают, а при полном запасе менять ячейку не на что
      if (a.id === 'slot-to-points' && !sp.used) c.no('full', 'Запас единиц чародейства полон. Обменивать ячейки есть смысл, когда часть единиц потрачена');
    },
    run(c, a, opts, paid) {
      const st = c.st;
      if (a.id === 'slot-to-points') {
        const n = Math.min(paid.slot, st.res['sorcery-points']);
        st.res['sorcery-points'] -= n;
        if (!st.res['sorcery-points']) delete st.res['sorcery-points'];
        c.emit('res.gain', { res: 'sorcery-points', n });
      } else {
        const l = opts.slot;
        st.slots = st.slots || {};
        st.slots.extra = { ...(st.slots.extra || {}), [l]: (st.slots.extra?.[l] || 0) + 1 };
        c.emit('slot.gain', { lvl: l, extra: true });
      }
      c.dirty();
    },
  },
  // эти умения целиком записаны кирпичиками (облик, эффект «до броска»), особого кода не нужно
  'wild-shape': {},
  // Мерцающие созвездия (друид, Круг Звёзд, 10): другой облик на оставшееся время
  'starry-switch': {
    run(c, a) {
      const on = (c.st.act || []).find((/** @type {any} */ x) => x.id.startsWith('starry-form-'));
      on.id = a.id.replace('twinkling-', 'starry-form-');
      c.dirty();
    },
  },
  'tides-of-chaos': {},
  'tamed-surge': { check: (c, _a, opts) => tameCheck(c, opts), run: (c, _a, opts) => tame(c, opts) },
  // кость умения к уже сделанному броску к20 (opts.roll — номер в журнале): «Любимчик богов» к проваленному спасброску
  // или промаху; «Подчинение удачи» — к чужому броску (его нет в журнале: кость просто бросается), opts.sign −1 — вычесть
  'add-to-roll': {
    check(c, a, opts) {
      if (opts.sign === -1 && !/** @type {string[]} */ ([]).concat(a.when ?? []).includes('other-roll')) c.no('bad', 'Это умение только прибавляет');
      if (opts.roll === undefined) return;
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll);
      if (!e || e.nat === undefined) c.no('none', 'Такого броска к20 в журнале нет');
      const when = /** @type {string[]} */ ([]).concat(a.when ?? []);
      // только к такому броску (Благословение бога войны — к броску атаки)
      if (a.kinds && !kindFits(a.kinds, e)) c.no('not-this', `«${a.n || a.id}» — только ${a.kinds.includes('attack') ? 'к броску атаки' : a.kinds.includes('skill') ? 'к проверке навыка' : a.kinds.includes('check') ? 'к проверке характеристики без навыка' : `к проверкам: ${a.kinds.map((/** @type {string} */ k) => /** @type {any} */ (D.SKILLS)[k]?.n || 'Инициатива').join(', ')}`}`);
      if (dieGiven(a, e, c.h.log || [])) c.no('once', `Кость «${a.n || a.id}» к этому броску уже дана`);
      // Сл не названа (ok не записан) — провал решает игрок: ядро не мешает прибавить
      const isCheck = e.kind === 'check' || e.kind === 'skill' || e.kind === 'init';
      // спасбросок концентрации — тоже спасбросок
      const isSave = e.kind === 'save' || e.kind === 'conc';
      const fits = (when.includes('fail-save') && isSave && e.ok !== true) || (when.includes('fail-check') && isCheck && e.ok !== true)
        || ((when.includes('check') || when.includes('check-or-save')) && isCheck) || ((when.includes('save') || when.includes('check-or-save')) && isSave)
        || ((when.includes('miss') || when.includes('attack')) && e.kind === 'attack') || when.includes('other-roll');
      // умение «только к такой-то атаке» (if with:…: Самонаводящиеся удары — к Психическому клинку): бросок другой атаки не подходит
      const only = String(a.if || '').split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('with:')).flatMap((t) => t.slice(5).split('|'));
      if (only.length && e.kind === 'attack' && !only.includes(e.of)) c.no('not-this', `«${a.n || a.id}» — только к атаке «${only.map((id) => c.sheet().acts.find((/** @type {any} */ x) => x.id === id)?.n || c.rules.acts.get(id)?.a?.n || id).join('» или «')}»`);
      const same = a.hitOne && [...(e.one || []), ...(c.st.ride && c.st.ride.with === e.of ? [c.st.ride.by] : [])].map((id) => c.rules.acts.get(id)?.a).find((x) => x?.hitOne === a.hitOne);
      if (same) c.no('combo', `На одну атаку берут что-то одно: «${same.n}» или «${a.n}»`);
      if (!fits) c.no('not-this', when.includes('fail-save') ? 'Это умение — к проваленному спасброску или промаху атакой' : 'Это умение к такому броску не подходит');
    },
    run(c, a, opts) {
      const log = c.h.log || [];
      const die = [...log].reverse().find((/** @type {any} */ x) => x.of === a.id);
      if (opts.roll === undefined || !die) return;
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      const add = (opts.sign === -1 ? -1 : 1) * die.total;
      e.mod += add;
      // разбор броска называет прибавку именем умения, а не «другое» (ПВ-12)
      e.parts = [...(e.parts || []), { n: a.n || a.id, v: add }];
      e.re = (e.re || 0) + 1;
      // на эту атаку приём уже взят (hitOne): к попаданию второй не добавить
      if (a.hitOne || a.check) e.one = [...(e.one || []), a.id];
      d20Total(e);
      // инициатива — тоже проверка (Засада): место в очереди считается по новому итогу
      if (e.kind === 'init' && c.st.turn) c.st.turn = { ...c.st.turn, init: e.total };
      // кость тратится, только если помогла (Самонаводящиеся удары): бросок помнит, что вернуть, если не вышло
      if (a.ifOk) {
        e.back = (a.pay || []).filter((/** @type {any} */ p) => p.res).map((/** @type {any} */ p) => ({ res: p.res, n: p.n ?? 1, by: a.id }));
        if (e.ok === false) dieBack(c, e);
      }
      c.emitRoll(e, true);
      concAfterRoll(c, e);
      c.h.log = [...log];
      c.out.roll = e.id;
    },
  },
  // ещё одна атака после промаха (Странствующая стрела, Охотничья ярость): только сразу после него — последний бросок
  // этого хода был атакой, и урона за ней нет. Сама атака уже оплачена умением: своей цены хода не берёт
  'new-attack': {
    check(c) {
      if (!c.fight) return;
      const last = (c.h.log || []).findLast((/** @type {any} */ x) => x.kind === 'attack' || x.kind === 'dmg');
      if (last?.kind !== 'attack' || !c.st.turn.used?.hitWith?.length) c.no('after-miss', 'Сначала атакуйте. Если промахнётесь, это умение даст ещё одну атаку', { go: 'attack' });
    },
    run(c, a) {
      if (!c.fight) return;
      c.st.turn.used = { ...(c.st.turn.used || {}), grant: { n: 1, only: String(a.if || '').match(/with:[^ &]+/)?.[0] || 'weapon', by: a.id } };
      c.out.grant = { ...c.st.turn.used.grant };
    },
  },
  // перебросить проваленный к20 (Упорный, Алмазная душа, Волшебное указание): сам переброс — команда reroll {via};
  // эта метка только говорит экрану, что умение — переброс
  'reroll-fail': {
    check(c, a) {
      // отдельной кнопкой переброс цену не тратит: он появляется под самим броском (иначе единицы ушли бы впустую)
      if (!c.viaReroll) c.no('after-roll', `«${a.n || c.sheet().acts.find((/** @type {any} */ x) => x.id === a.id)?.src?.n || a.id}» — переброс: сначала бросьте, кнопка появится под броском`);
    },
  },
  // Везунчик (PHB): очко удачи — ещё один к20 к своей проверке, спасброску или атаке; берётся лучший из всех
  lucky: {
    check(c, _a, opts) {
      if (opts.roll === undefined) c.no('need', 'К какому броску?', { need: { field: 'roll', n: 'Бросок к20', from: (c.h.log || []).filter((/** @type {any} */ x) => x.nat !== undefined).slice(-3).map((/** @type {any} */ x) => x.id) } });
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll);
      if (!e || e.nat === undefined || !e.dice.length) c.no('none', 'Такого броска к20 в журнале нет');
      // по книге: одно очко — один дополнительный к20 к этому броску, второе очко к нему же не тратят
      if (e.luck) c.no('once', 'К этому броску очко удачи уже потрачено. Следующее можно потратить на другой бросок');
    },
    run(c, _a, opts) {
      const log = c.h.log || [];
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      e.dice.push({ d: 20, v: rollDie(20, c.src) });
      // свой бросок: сразу берётся наибольший из всех к20 (и при помехе — правило Везунчика);
      // по книге к20 выбирает игрок — другой берётся командой roll.take
      delete e.take;
      e.adv = 1;
      e.luck = true;
      e.re = (e.re || 0) + 1;
      d20Total(e);
      c.emitRoll(e, true);
      concAfterRoll(c, e);
      c.h.log = [...log];
      c.out.roll = e.id;
    },
  },
  // проваленный спасбросок становится успешным (Кольцо уклонения, Маска королевы драконов, Обострить разум)
  'roll-pass': {
    check(c, a, opts) {
      if (opts.roll === undefined) return;
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll);
      if (!e || e.nat === undefined) c.no('none', 'Такого броска к20 в журнале нет');
      // бросок концентрации — тоже спасбросок (Телосложения); умение «только к концентрации» — только к нему
      const onlyConc = /** @type {string[]} */ ([]).concat(a.when ?? []).every((w) => w === 'fail-conc');
      if (onlyConc && e.kind !== 'conc') c.no('not-this', `«${a.n || a.id}» — только к спасброску концентрации`);
      if (e.kind !== 'save' && e.kind !== 'conc') c.no('not-this', `«${a.n || a.id}» — только к спасброску`);
      if (e.ok === true) c.no('not-this', 'Спасбросок и так успешен');
    },
    run(c, _a, opts) {
      if (opts.roll === undefined) return;
      const log = c.h.log || [];
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      e.ok = true;
      e.pass = true;
      e.re = (e.re || 0) + 1;
      c.emitRoll(e, true);
      concAfterRoll(c, e);
      c.h.log = [...log];
      c.out.roll = e.id;
    },
  },
  // «Бдительный» 2024 года: сразу после броска инициативы — поменяться местом в очереди с согласным союзником
  'init-swap': {
    check(c, a, opts) {
      const t = c.st.turn;
      if (!t || t.init === undefined) c.no('no-init', 'Сначала начните бой и бросьте инициативу: меняются сразу после неё');
      if (t.round > 1) c.no('late', 'Меняются сразу после броска инициативы, а бой уже идёт. В следующем бою получится');
      if (c.sheet().cond.includes('incapacitated')) c.no('incapacitated', `Герой недееспособен: ${condWhy(c.sheet())}. Поменяться нельзя`);
      if (c.sheet().res[a.id]?.left === 0) c.no('used', 'В этом бою вы уже поменялись местами');
      if (!Number.isInteger(opts.n)) c.no('need', 'Какая инициатива у союзника?', { need: { field: 'n', n: 'Инициатива союзника', from: range(1, 40) } });
    },
    run(c, a, opts) {
      const was = c.st.turn.init;
      c.st.turn = { ...c.st.turn, init: opts.n };
      // бросок помнит обмен: слова под числом в окне броска
      const e = (c.h.log || []).findLast((/** @type {any} */ x) => x.kind === 'init');
      if (e) { e.swap = opts.n; c.emitRoll(e, true); c.h.log = [...c.h.log]; c.out.roll = e.id; }
      c.out.say = [...(c.out.say || []), { n: a.n || a.id, v: `ваша инициатива теперь ${opts.n}, у союзника ${was}. Скажите мастеру` }];
      c.dirty();
    },
  },
  // Удача плута (20 уровень): проваленная проверка — на к20 считается 20
  'roll-twenty': {
    check(c, _a, opts) {
      if (opts.roll === undefined) return;
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll);
      if (!e || e.nat === undefined || !e.dice.length) c.no('none', 'Такого броска к20 в журнале нет');
      // «Удача» плута — к промаху атакой или к проваленной проверке; спасброскам (и спасброску от смерти) она не помогает
      // «выпала 1 — считайте 20» (Маска Шута, nat: 1) — к любому своему броску, но только к единице
      // «замените выпавшее на 10» (Заводные доспехи, to: 10) — к любому своему броску к20
      if (_a.nat !== undefined && e.nat !== _a.nat) c.no('not-this', `«${_a.n || _a.id}» — только когда на к20 выпало ${_a.nat}`);
      // «считать 10» поднимает только выпавшее ниже (Магическое равновесие, Заводные доспехи)
      if (_a.to !== undefined && e.nat >= _a.to) c.no('not-this', `«${_a.n || _a.id}» — когда на к20 выпало меньше ${_a.to}`);
      if (![...(_a.nat || _a.to ? ['save', 'conc'] : []), 'check', 'skill', 'init', 'attack'].includes(e.kind)) c.no('not-this', `«${_a.n || _a.id}» — к проверке или промаху атакой, не к спасброску`);
    },
    run(c, _a, opts) {
      if (opts.roll === undefined) return;
      const log = c.h.log || [];
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      // промах атакой просто становится попаданием: кубик остаётся каким выпал, мастера не спрашивают. Критом это не бывает
      if (e.kind === 'attack' && _a.nat === undefined && _a.to === undefined) {
        e.sure = true;
        delete e.fumble;
        e.re = (e.re || 0) + 1;
        c.out.hit = true;
        c.emitRoll(e, true);
        c.h.log = [...log];
        c.out.roll = e.id;
        return;
      }
      e.dice = [{ d: 20, v: _a.to ?? 20, was: e.nat }];
      delete e.take;
      e.adv = 0;
      e.re = (e.re || 0) + 1;
      // 20 на к20 проверки — не критическое попадание; у атаки «промах становится попаданием» говорит итог
      const crit = e.crit20;
      if (e.kind !== 'attack') delete e.crit20;
      d20Total(e);
      if (e.kind === 'attack') { if (!_a.nat) e.crit = undefined; if (!_a.to) c.out.hit = true; }
      if (crit !== undefined && !_a.to) e.crit20 = crit;
      c.emitRoll(e, true);
      concAfterRoll(c, e);
      c.h.log = [...log];
      c.out.roll = e.id;
    },
  },
  // «Разрушительные заклинания»: на кости урона заклинания выпал максимум — ещё одна такая кость к урону (раз в ход).
  // Под итогом броска экран присылает броски события (rolls): берётся первый урон заклинания с максимумом на кости
  'spell-bombardment': {
    check(c, _a, opts) {
      const log = c.h.log || [];
      const hasMax = (/** @type {any} */ x) => x.dice.some((/** @type {any} */ d) => d.v === d.d && !d.add);
      if (opts.roll === undefined && opts.rolls) {
        const list = rollsOf(c, opts).filter((x) => x.kind === 'dmg' && c.rules.spells.has(x.of));
        if (!list.length) c.no('not-this', 'Только к урону заклинания');
        const top = list.find(hasMax);
        if (!top) c.no('no-max', 'На костях урона нет максимума: умение не срабатывает. Оно сработает, когда на кости выпадет наибольшее число');
        opts.roll = top.id;
      }
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      if (!e) c.no('need', 'К какому броску урона?', { need: { field: 'roll', n: 'Бросок урона заклинания', ...rollList(c, log.filter((/** @type {any} */ x) => x.kind === 'dmg' && c.rules.spells.has(x.of))) } });
      if (e.kind !== 'dmg' || !c.rules.spells.has(e.of)) c.no('not-this', 'Только к урону заклинания');
      if (!hasMax(e)) c.no('no-max', 'На костях урона нет максимума: умение не срабатывает. Оно сработает, когда на кости выпадет наибольшее число');
    },
    run(c, _a, opts) {
      const log = c.h.log || [];
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      const top = e.dice.find((/** @type {any} */ x) => x.v === x.d && !x.add);
      const v = rollDie(top.d, c.src);
      const was = e.total;
      e.dice.push({ d: top.d, v, add: true });
      e.total += v;
      e.re = (e.re || 0) + 1;
      c.emitRoll(e, true);
      c.h.log = [...log];
      c.out.roll = e.id;
      c.out.after = rollMoved(c, e, was);
    },
  },
  // «Разрушительный гнев» (жрец Бури): урон нужного вида (условие type: умения) — по максимуму, без броска.
  // opts.rolls — броски события; меняются все броски этого вида в нём
  // «Пронзатель»: одна кость урона этого вида бросается заново, новое число остаётся
  'reroll-die': {
    check(c, a, opts) {
      if (!opts.rolls && opts.roll === undefined) c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
      if (!lowOf(c, a, opts)) c.no('nothing', 'Все кости этого урона выпали не ниже среднего: перебрасывать нечего');
    },
    run(c, a, opts) {
      const low = /** @type {NonNullable<ReturnType<typeof lowOf>>} */ (lowOf(c, a, opts));
      const was = low.e.total;
      const old = low.e.dice[low.i];
      low.e.dice[low.i] = { ...old, v: rollDie(old.d, c.src), was: old.v };
      retotal(low.e);
      low.e.re = (low.e.re || 0) + 1;
      c.h.log = [...(c.h.log || [])];
      c.emitRoll(low.e, true);
      c.out.after = rollMoved(c, low.e, was);
    },
  },
  // «Фартук мясника»: кости урона самого оружия — заново, второй итог обязателен; добавки к удару не меняются
  'reroll-dmg': {
    check(c, a, opts) {
      if (!opts.rolls && opts.roll === undefined) c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
      if (!ownDmg(c, opts).length) c.no('not-this', `«${a.n || a.id}» — только к костям урона самого оружия`);
    },
    run(c, a, opts) {
      const list = ownDmg(c, opts);
      const moved = [];
      for (const e of list) {
        const was = e.total;
        e.dice = e.dice.map((/** @type {any} */ x) => ({ ...x, v: rollDie(x.d, c.src), was: x.v }));
        retotal(e);
        e.re = (e.re || 0) + 1;
        c.h.log = [...(c.h.log || [])];
        c.emitRoll(e, true);
        moved.push(rollMoved(c, e, was));
      }
      c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
    },
  },
  // «Дар бурлящей магии»: кости урона заклинания, на которых выпало меньше числа (to), считаются этим числом
  'low-roll': {
    check(c, a, opts) {
      if (!opts.rolls && opts.roll === undefined) c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
      if (!rollsOf(c, opts).some((x) => x.kind === 'dmg' && lows(x, a.to).length)) c.no('nothing', `На костях урона нет чисел меньше ${a.to}: менять нечего`);
    },
    run(c, a, opts) {
      const moved = [];
      for (const e of rollsOf(c, opts).filter((x) => x.kind === 'dmg' && lows(x, a.to).length)) {
        const was = e.total;
        for (const i of lows(e, a.to)) e.dice[i] = { ...e.dice[i], v: a.to, was: e.dice[i].v };
        retotal(e);
        e.re = (e.re || 0) + 1;
        c.h.log = [...(c.h.log || [])];
        c.emitRoll(e, true);
        moved.push(rollMoved(c, e, was));
      }
      c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
    },
  },
  'max-roll': {
    check(c, a, opts) {
      if (!opts.rolls && opts.roll === undefined) c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
      const list = maxable(c, a, opts);
      if (!list.length) {
        const types = typesOfIf(a);
        const fit = rollsOf(c, opts).some((x) => x.kind === 'dmg' && types.includes(x.tags?.[0]));
        c.no(fit ? 'max' : 'not-this', fit ? 'Урон и так наибольший: менять нечего' : `«${a.n || a.id}» — только к урону: ${types.map((t) => String(D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)] || t).toLowerCase()).join(' или ')}`);
      }
    },
    run(c, a, opts) {
      const log = c.h.log || [];
      const moved = [];
      for (const e of maxable(c, a, opts)) {
        const was = e.total;
        e.dice = e.dice.map((/** @type {any} */ x) => (x.v >= x.d ? x : { ...x, v: x.d, was: x.v }));
        e.max = true;
        retotal(e);
        e.re = (e.re || 0) + 1;
        c.emitRoll(e, true);
        moved.push(rollMoved(c, e, was));
      }
      c.h.log = [...log];
      c.out.roll = moved[0]?.roll;
      c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
    },
  },
  // лишняя кость к одному броску урона или лечения заклинания (Спиритическая фокусировка, Мистическое огнестрельное оружие,
  // Усиленная связь): кость умения (roll) бросает use, здесь она ложится в бросок события; к одному броску — один раз
  'add-die': {
    check(c, a, opts) {
      const kind = afterKind(a);
      if (!opts.rolls && opts.roll === undefined) c.no('after-roll', `«${a.n || a.id}» — сразу после броска ${kind === 'heal' ? 'лечения' : 'урона'}: нажмите его под итогом броска`);
      const e = rollsOf(c, opts).find((x) => (kind === 'any' ? x.kind === 'dmg' || x.kind === 'heal' : x.kind === kind));
      if (!e) c.no('not-this', `«${a.n || a.id}» — к броску ${kind === 'heal' ? 'лечения' : 'урона'} заклинания`);
      if ((e.adds || []).includes(a.id)) c.no('once', `«${a.n || a.id}» уже прибавлено к этому броску`);
      opts.roll = e.id;
    },
    run(c, a, opts) {
      const log = c.h.log || [];
      const e = log.find((/** @type {any} */ x) => x.id === opts.roll);
      const die = [...log].reverse().find((/** @type {any} */ x) => x.of === a.id && x.kind === 'die');
      if (!e || !die) return;
      const was = e.total;
      e.dice = [...e.dice, ...die.dice.map((/** @type {any} */ x) => ({ ...x, add: true }))];
      e.mod = (e.mod || 0) + (die.mod || 0);
      e.adds = [...(e.adds || []), a.id];
      retotal(e);
      e.re = (e.re || 0) + 1;
      c.emitRoll(e, true);
      c.h.log = [...log];
      c.out.roll = e.id;
      c.out.after = { ...rollMoved(c, e, was), add: die.total };
    },
  },
  // лишний урон отдельным броском после урона заклинания (Всплеск мощи, Сокрушительная волна): раз в ход;
  // цель — та, по которой ушёл урон (одна — сама, несколько — спросить), урон отнимается у неё сам
  'extra-dmg': {
    check(c, a, opts) {
      if (c.fight && (c.st.turn.used?.once || []).includes(a.id)) c.no('once', `«${a.n || a.id}» — раз в ход. В этот ход уже было`);
      // вне боя ходов нет, но к одному урону — всё равно один раз
      if (rollsOf(c, opts).some((x) => (x.adds || []).includes(a.id))) c.no('once', `«${a.n || a.id}» уже прибавлено к этому урону`);
      const foes = [...new Set(rollsOf(c, opts).flatMap((x) => (x.to?.foes || []).map((/** @type {any} */ f) => f.id)))].filter((id) => foesOf(c.st).some((f) => f.id === id && !f.down));
      if (opts.foe === undefined && foes.length > 1) c.no('need', 'По какой цели?', { need: { field: 'foe', n: 'Цель', from: foes } });
      if (opts.foe === undefined && foes.length === 1) opts.foe = foes[0];
      if (opts.foe !== undefined && !foesOf(c.st).some((f) => f.id === opts.foe)) c.no('no-foe', 'Такой цели нет');
      /** @type {any} */ (c).afterMark = (c.h.log || []).length;
    },
    run(c, a, opts) {
      if (c.fight) {
        /** @type {any} */
        const u = (c.st.turn.used = c.st.turn.used || {});
        u.once = [...(u.once || []), a.id];
      }
      for (const x of rollsOf(c, opts)) x.adds = [...(x.adds || []), a.id];
      const log = c.h.log || [];
      const mine = log.slice(/** @type {any} */ (c).afterMark ?? 0).filter((/** @type {any} */ x) => x.of === a.id && x.kind === 'dmg');
      /** @type {Record<string, number>} */
      const by = {};
      for (const x of mine) by[x.tags?.[0] ?? 'none'] = (by[x.tags?.[0] ?? 'none'] || 0) + x.total;
      /** @type {any} */
      const out = { extra: mine.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + x.total, 0), by };
      if (opts.foe !== undefined && out.extra) {
        delete c.out.hurt;
        out.foes = [hurtFoe(c, opts.foe, by)];
        markTo(c, mine.map((/** @type {any} */ x) => x.id), [{ id: opts.foe }]);
      }
      c.out.after = out;
    },
  },
  // «Мрачная жатва» (школа Некромантии): заклинание 1 круга и выше убило существо — хиты 2 × круг, некромантия — 3 × круг
  'grim-harvest': {
    check(c, a, opts) {
      if (!Number.isInteger(opts.lvl) || opts.lvl < 1 || !opts.spell) c.no('after-roll', `«${a.n || a.id}» — после урона заклинанием 1 круга и выше: нажмите её под итогом броска`);
    },
    run(c, _a, opts) {
      const rec = c.rules.spells.get(opts.spell);
      const n = (rec?.school === 'necromancy' ? 3 : 2) * opts.lvl;
      healBy(c, n);
      c.out.after = { heal: n, healed: c.out.healed ?? 0 };
    },
  },
};

/** Какие кости броска выпали ниже числа. @param {any} e @param {number} to @returns {number[]} */
const lows = (e, to) => (e.dice || []).flatMap((/** @type {any} */ d, /** @type {number} */ i) => (d.v < Math.min(to, d.d) ? [i] : []));

/** Виды урона из условия умения (type:elec|snd). @param {any} a @returns {string[]} */
function typesOfIf(a) {
  const m = String(a.if || '').match(/(?:^|& *)type:([a-z|-]+)/);
  return m ? m[1].split('|') : [];
}

/** Броски события, которые принадлежат самому оружию, а не добавкам к удару (он всегда первый). @param {Ctx} c @param {any} opts */
function ownDmg(c, opts) {
  return rollsOf(c, opts).filter((x) => x.kind === 'dmg' && x.dice?.length && !c.rules.acts.get(x.of) && !c.rules.spells.get(x.of)).slice(0, 1);
}

/** Броски события, которые «Разрушительный гнев» может сделать наибольшими. @param {Ctx} c @param {any} a @param {any} opts */
function maxable(c, a, opts) {
  const types = typesOfIf(a);
  return rollsOf(c, opts).filter((x) => x.kind === 'dmg' && (!types.length || types.includes(x.tags?.[0])) && x.dice.some((/** @type {any} */ d) => d.v < d.d));
}

/** Самая неудачная кость урона вида из условия (ниже среднего). @param {Ctx} c @param {any} a @param {any} opts @returns {{e: any, i: number}|undefined} */
function lowOf(c, a, opts) {
  const types = typesOfIf(a);
  return rollsOf(c, opts).filter((x) => x.kind === 'dmg' && (!types.length || types.includes(x.tags?.[0])))
    .flatMap((e) => lowDice(e).map((i) => ({ e, i, bad: (e.dice[i].d + 1) / 2 - e.dice[i].v })))
    .sort((x, y) => y.bad - x.bad)[0];
}

/** К какому броску умение после броска: урону, лечению или любому из двух. @param {any} a @returns {'dmg'|'heal'|'any'} */
function afterKind(a) {
  const w = /** @type {string[]} */ ([]).concat(a.when ?? []);
  const heal = w.includes('heal-roll');
  const dmg = w.some((x) => x === 'dmg-roll' || x === 'cast-dmg' || x === 'my-dmg');
  return heal && dmg ? 'any' : heal ? 'heal' : 'dmg';
}

/** Удвоить мастерство можно там, где навык освоен и ещё не удвоен. @param {any} k */
const expOk = (k) => k?.prof === 1;

/**
 * Вариант эффекта на выбор (eff.pick: Улучшение характеристики — какая характеристика). Не выбран — отказ need.
 * Навык или инструмент, которым герой уже владеет, не предлагается: владение на время ему ничего не даст.
 * @param {Ctx} c @param {any} rec заклинание или умение с eff.pick @param {any} way @param {string} [field] где ответ (mine — эффект ложится на самого героя: негодные ему варианты не предлагаются): у умения, отмеченного на заклинании, свой (withWay)
 */
export function wayOf(c, rec, way, field = 'way', mine = false) {
  const has = (/** @type {any} */ w) => w.mods?.length > 0 && w.mods.every((/** @type {any} */ m) => (m.k.startsWith('skill.prof.') && c.sheet().skills[m.k.slice(11)]?.prof) || (m.k.startsWith('skill.exp.') && mine && !expOk(c.sheet().skills[m.k.slice(10)])) || (m.k.startsWith('prof.tool.') && c.sheet().prof?.tools?.includes(m.k.slice(10))));
  const list = rec.eff.pick.filter((/** @type {any} */ w) => !has(w));
  if (!list.length) c.no('none', `«${rec.n}»: вам тут нечего усилить. Годится только навык, которым вы владеете и у которого мастерство ещё не удвоено`);
  if (!list.some((/** @type {any} */ w) => w.id === way)) {
    c.no('need', `«${rec.n}»: ${rec.eff.ask || 'какой вариант?'}`, { need: { field, n: 'Вариант', from: list.map((/** @type {any} */ w) => w.id), words: Object.fromEntries(list.map((/** @type {any} */ w) => [w.id, w.n])) } });
  }
  return way;
}

/**
 * Вариант по хитам цели (pick[].upto — «хитов не больше»: Слова силы): хиты известны — выбирает ядро, вопроса нет.
 * @param {any} rec @param {number|undefined} hp @returns {string|undefined}
 */
export function wayByHp(rec, hp) {
  const list = rec?.eff?.pick || [];
  if (hp === undefined || !list.some((/** @type {any} */ w) => w.upto !== undefined)) return undefined;
  return (list.find((/** @type {any} */ w) => hp <= w.upto) || list.find((/** @type {any} */ w) => w.upto === undefined))?.id;
}

/**
 * Заклинание с выбранным вариантом: off — чего у варианта нет (Пиротехника, дым: ни спасброска, ни ослепления), to — какое
 * состояние получает цель (Глухота/слепота), dur 'inst' — ничего не остаётся (Сотворение пламени: бросили сразу).
 * @param {any} rec @param {any} w вариант eff.pick
 */
function sideRec(rec, w) {
  const out = { ...rec };
  for (const k of w.off || []) delete out[k];
  if (w.to) out.cond = w.to.map((/** @type {string} */ id) => ({ id }));
  if (w.dur === 'inst') {
    delete out.eff;
    out.dur = 'inst';
  } else if (!w.mods && !w.cond && !w.thp && !w.turn) {
    // герою от этого варианта ничего (дым, проклятие на враге): вопрос «на кого» не нужен
    const { pick: _, ...eff } = rec.eff;
    out.eff = eff;
  }
  return out;
}

/**
 * Эффект на цели без концентрации (Глухота/слепота на минуту): если врагов на «Поле боя» нет, помнить о нём некому, кроме листа.
 * Короткое (до конца хода) не держим: кончится раньше, чем его откроют. @param {any} dur
 */
const themHeld = (dur) => dur === 'special' || dur === 'disp' || (durSecs(dur) ?? 0) >= 60;

/**
 * Вариант выбирают у самого заклинания, а не у того, на ком эффект (Власть над водами: потоп или водоворот; Символ: какой знак):
 * варианты меняют поля заклинания или сроки, дают свои кнопки либо цифр героя не трогают вовсе. Тогда вопрос задаётся всегда.
 * @param {any} rec
 */
function sidePick(rec) {
  const list = rec.eff?.pick;
  if (!list) return false;
  if (rec.eff.caster) return true; // эффект на самом заклинателе (Создание магена: какой маген)
  if (list.some((/** @type {any} */ w) => w.off || w.to || w.dur === 'inst')) return true;
  if (rec.eff.them) return !!rec.eff.acts?.some((/** @type {any} */ a) => a.way);
  return rec.range !== 'self' && list.every((/** @type {any} */ w) => !w.mods && !w.cond && !w.thp && !w.turn);
}

/** Особые механики заклинаний, которые ядро умеет: вид урона по броску (Снаряд хаоса), Поглощение стихий. */
const SPELL_HOOKS = new Set(['chaos-bolt', 'absorb-elements', 'contingency', 'reroll-fail', 'roll-twenty']);

// ——— заклинание ———

/**
 * Чьё заклинание, которое накладывает не сам герой, а его умение, вещь или волна дикой магии: класс, Сл и атака хозяина.
 * То же заклинание герой может знать и от другого класса, но к чужому накладыванию его числа не относятся.
 * @param {Ctx} c @param {any} rec @param {any[]} known это же заклинание среди своих @returns {any}
 */
function lentEntry(c, rec, known) {
  const sh = c.sheet(), v = c.viaAct;
  const byCls = (/** @type {any} */ sc) => (sc ? { id: rec.id, cls: sc.cls, ab: sc.ab, dc: sc.dc, atk: sc.atk } : null);
  /** @type {any} */
  let entry = null;
  // умение класса без заклинательства (монах за ци): Сл 8 + бонус мастерства + характеристика умения, атака — бонус + она же
  // характеристик названо несколько («Интеллект, Мудрость или Харизма на выбор», учебники Стриксхейвена) — лучшая
  if (v.ab) {
    const ab = [v.ab].flat().sort((/** @type {string} */ a, /** @type {string} */ b) => sh.mod[b] - sh.mod[a])[0];
    const m = sh.mod[ab];
    entry = { id: rec.id, ab, dc: 8 + sh.pb + m, atk: sh.pb + m };
  } else if (v.cls) {
    // умение заклинателя, волна, отложенное заклинание: Сл и атака — его класса (волна — чародея)
    entry = known.find((/** @type {any} */ s) => s.cls === v.cls) || byCls(sh.spellcasting.find((/** @type {any} */ x) => x.cls === v.cls));
  }
  // заклинание из вещи (И4б): Сл и атака вещи, если названы («Сл 15»); остальное — лучшие у героя.
  // Своя Сл вещи — без прибавок класса (entry без cls)
  // и тогда, когда самой вещи уже нет: зелье выпито, а его заклинание ещё час в руках (ОЩ-136)
  const ofItem = v.item || v.ofItem;
  if (ofItem && (v.dc !== undefined || v.atk !== undefined)) {
    const best = entry || bestCast(sh.spellcasting);
    return { id: rec.id, dc: v.dc ?? best?.dc, atk: v.atk ?? best?.atk, fixed: true };
  }
  if (ofItem) return entry || bestCast([...known.filter(slotOwn), ...sh.spellcasting.map(byCls)]) || null;
  return entry || known[0] || null;
}

/**
 * Длительность от круга ячейки (Effect.durUp): Сглаз и Метка охотника ячейкой 3–4 круга — 8 часов, 5 и выше — сутки.
 * @param {any} eff @param {number} slot @returns {string|undefined}
 */
function durBySlot(eff, slot) {
  if (!eff?.durUp) return undefined;
  let best;
  let at = 0;
  for (const [k, v] of Object.entries(eff.durUp)) if (slot >= Number(k) && Number(k) > at) [best, at] = [v, Number(k)];
  return best;
}

/**
 * cast {spell, slot?, via?, cls?, meta?, opts?}.
 * cls: чьим заклинанием накладывают, если его знают два класса (whose.js); без него — тем, у кого числа лучше.
 * via: 'slot' — ячейкой (по умолчанию для известных и подготовленных), 'res' — врождённое с ограничением (раса;
 * res: id запаса, если источников несколько),
 * 'ritual' — ритуалом (без ячейки, +10 минут, не в бою; quick — «Быстрый ритуал» за обычное время), 'free' — заговор или врождённое без ограничения.
 * opts: self (наложено на себя), type (вид урона на выбор), comp (uid вещи-компонента с ценой), res (виды урона).
 * @param {Ctx} c @param {any} cmd
 */
export function cast(c, cmd) {
  if (cmd.held) return castHeld(c, cmd);
  const rules = c.rules;
  const st = c.st;
  let rec = rules.spells.get(cmd.spell);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  // вещь переносит без ошибки (sure): своей кости заклинания и кнопки «неудача» нет (Раковина телепортации, ОЩ-210)
  if (c.viaAct?.sure) rec = { ...rec, roll: undefined, eff: undefined };
  alive(c);
  // Подготовка заклинания (PHB, гл. 9): накладывается сейчас, энергия держится концентрацией до условия
  const ready = cmd.ready !== undefined;
  const when = ready ? String(cmd.ready).trim() : '';
  if (ready) {
    if (c.viaAct) c.no('bad', 'Подготовить можно только своё заклинание');
    if (!c.fight) c.no('fight', 'Подготовка бывает только в бою. Начните бой кнопкой хода', { go: 'turn.start' });
    if (!when) c.no('when', 'Напишите, что должно случиться: например, «гоблин выйдет из-за угла»');
    if (rec.time !== 'action') c.no('ready-time', `Подготовить можно заклинание, которое накладывается одним действием. «${rec.n}» наложите в свой ход как обычно`);
    if ((cmd.meta || []).length || (cmd.opts?.with || []).length) c.no('ready-meta', 'Подготовьте заклинание без метамагии и добавок: их выберете, когда будете накладывать обычно');
  }
  // уменьшает урон (Ответный удар): число вычитает сама запись урона, как у Парирования
  if (rec.less !== undefined && !c.inDmg) c.no('in-damage', `«${rec.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
  // сразу после попадания (кары 2024 года): накладывает сам удар, вместе с уроном (blowCast)
  if (onBlow(rec) && !c.moment) {
    const any = [].concat(rec.when).includes(/** @type {never} */ ('miss')); // и после промаха (Стрела-молния)
    c.no('after-hit', `«${rec.n}» накладывают сразу после ${any ? 'своего выстрела, попали вы или нет' : 'попадания'}. Атакуйте: ${any ? 'когда станет ясно, попали ли вы' : 'когда попадёте'}, заклинание будет среди того, что можно добавить${any ? '' : ' к урону'}`, { go: 'attack' });
  }
  const sh = c.sheet();
  // без метамагии и добавок время известно сразу: чужой ход, потраченное действие и заклинание на час говорятся до вопросов
  const plain = rec;
  c.early = c.fight && !c.viaAct && !c.hold && !ready && rec.lvl > 0 && cmd.via !== 'surge' && !cmd.meta?.length && !cmd.opts?.with?.length && !cmd.quick
    ? () => c.spend(cmd.via === 'ritual' ? '10 min' : sh.spells.find((/** @type {any} */ s) => s.id === plain.id && s.time)?.time ?? plain.time, { spell: { id: plain.id, lvl: plain.lvl, time: plain.time, slot: cmd.via === 'slot' || cmd.via === 'pact' } }) : null;
  const opts = { ...fullOpts(cmd.opts || {}) };
  // «Сжатие магии»: заклинание не срабатывает, а ложится в бусину. Сейчас ячейка, время и компоненты; цели и броски при выпуске (castHeld)
  // «Условие»: второе заклинание откладывают так же, только держит его само «Условие» (c.hold)
  const bead = c.hold ? 'contingency' : c.viaAct ? undefined : (opts.with || []).find((/** @type {string} */ id) => rules.acts.get(id)?.a?.hook === 'bead');
  if (bead && !c.hold) {
    if (ready || (cmd.meta || []).length || opts.with.length > 1) c.no('bead-meta', 'В бусину убирают заклинание без метамагии и других добавок: снимите их');
    if (['ritual', 'res', 'alt'].includes(cmd.via)) c.no('bead-slot', 'В бусину убирают только заклинание, наложенное ячейкой: выберите ячейку');
  }
  // заклинание откладывают: спрашивать о целях и вариантах рано
  const wait = ready || !!bead;
  // тело облика (core/forms.js): заклинание вещи и умения уже проверено в use, волна дикой магии срабатывает сама
  if (sh.body && !c.viaAct && !sh.spells.some((/** @type {any} */ s) => s.id === rec.id)) {
    const why = sh.off.find((/** @type {any} */ x) => x.kind === 'spell' && x.id === rec.id)?.why || bodySpell(sh.body, rec);
    if (why) c.no('form', bodyWords(why, sh.body, rec.n), { go: BODY_GO });
  }
  if (sh.no.cast) {
    // откуда запрет: доспех без владения — снять его; Ярость и подобное — дождаться конца эффекта
    const from = sh.changes.get('no.cast', {}, sh.hpOk).map((/** @type {any} */ e) => e.src).filter(Boolean);
    const eff = from.find((/** @type {any} */ s) => s.kind !== 'armor');
    if (eff && !from.some((/** @type {any} */ s) => s.kind === 'armor')) c.no('no-cast', `Пока действует «${eff.n || eff.id}», заклинания не накладываются. Закончите этот эффект или дождитесь его конца`, { go: 'act.end' });
    c.no('armor', 'В доспехе без владения заклинания не накладываются. Снимите доспех', { go: 'item.off' });
  }
  if (rec.lvl > 0 && cmd.via !== 'surge' && sh.changes.get('only.cantrip', {}, sh.hpOk).length) {
    const src = sh.changes.get('only.cantrip', {}, sh.hpOk)[0].src;
    c.no('only-cantrip', `После «${src?.n || src?.id}» до конца вашего следующего хода накладываются только заговоры`, { go: 'turn.end' });
  }
  if (sh.cond.includes('incapacitated')) c.no('incapacitated', 'Герой недееспособен: заклинания сейчас нельзя. Снимите состояние, когда оно закончится', { go: 'cond' });
  // вредное заклинание (урон, спасбросок, атака) в очаровавшего — нельзя
  if (opts.vs && (rec.dmg || rec.save || rec.atk)) charmedBy(c, opts.vs);
  // цель броска атаки (всех лучей сразу): её состояние даёт преимущество и помеху так же, как удару оружием
  if (cmd.foe !== undefined && rec.atk) {
    const f = foesOf(st).find((x) => x.id === cmd.foe);
    if (!f) c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
    if (!opts.vs) charmedBy(c, f?.n);
  }
  if (rec.hook && !SPELL_HOOKS.has(rec.hook)) c.no('later', `«${rec.n}» лист пока не считает сам: сыграйте по описанию, а ячейку поправьте вручную`);
  // вариант, который меняет само заклинание (Пиротехника: вспышка или дым; Глухота/слепота): спрашивается всегда, до оплаты
  // или даёт свои кнопки (Проклятие: лишняя 1к8)
  // выбор, который что-то значит только со старшей ячейкой (pickAt; Голод Хадара: какой урон вырос): каким кругом накладывают, решается ниже
  const later = rec.eff?.pickAt && opts.way === undefined ? rec : undefined;
  const side = sidePick(rec) && !wait
    ? rec.eff.pick.find((/** @type {any} */ w) => w.id === (c.viaAct?.surge || later ? opts.way ?? rec.eff.pick[0].id : wayOf(c, rec, opts.way ?? wayByHp(rec, foesOf(st).find((x) => x.id === cmd.foe)?.hp?.cur)))) : undefined;
  // длящихся вариантов разом не больше числа many (Лепка земли: два): лишний не ложится, сначала закончить прежний
  if (side && side.dur !== 'inst' && typeof rec.eff.many === 'number' && (st.act || []).filter((/** @type {any} */ x) => x.id === rec.id && x.src === 'spell').length >= rec.eff.many) {
    c.no('many', `«${rec.n}»: уже держится ${rec.eff.many} длящихся эффекта, больше нельзя. Закончите один из них, в бою это действие`, { go: 'act.end' });
  }
  if (side) rec = sideRec(rec, side);
  // лишняя кость урона с видом на выбор (Стихийное оружие): вид выбирают при накладывании и помнят в эффекте
  const pickT = (rec.eff?.mods || []).find((/** @type {any} */ m) => typeof m.k === 'string' && m.k.startsWith('dmg.dice.') && Array.isArray(m.t));
  if (pickT && !wait && !(typeof opts.type === 'string' && pickT.t.includes(opts.type))) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pickT.t } });

  const all = sh.spells.filter((/** @type {any} */ s) => s.id === rec.id);
  // сказано, чьим заклинанием накладывать (его знают два класса): дальше смотрим только на этот класс
  const mine = cmd.cls === undefined || c.viaAct ? all : all.filter((/** @type {any} */ s) => s.cls === cmd.cls);
  // своё заклинание класса или врождённое, которое по книге можно и ячейками («Затронутый феями»)
  const classOwn = slotOwn;
  /** @type {any} */
  let entry = null;
  let slot = rec.lvl;
  let via = cmd.via;
  /** Чьим запасом оплачен «Быстрый ритуал». */
  let quickRes = '';
  if (c.viaAct) {
    via = c.viaAct.surge ? 'surge' : 'act';
    entry = lentEntry(c, rec, all);
    slot = c.viaAct.slot ?? rec.lvl;
  } else {
    // чем накладывается ритуалом; у волшебника — и прямо из книги, без подготовки (ritual.js)
    const rites = ritualsOf(sh, rules, rec, cmd.cls);
    const rit = (cmd.quick && (rites.find((x) => quickRitual(sh, x)?.left > 0) || rites.find((x) => quickRitual(sh, x)))) || rites[0];
    const bookCls = rec.lvl > 0 ? sh.spellcasting.find((/** @type {any} */ x) => sh.book?.[x.cls]?.includes(rec.id)) : null;
    if (!mine.length && !(via === 'ritual' && rit?.book)) {
      // у этого класса его уже нет, а у другого есть (подготовку поменяли, пока окно было открыто)
      const other = cmd.cls !== undefined && all.find((/** @type {any} */ x) => x.cls);
      if (other) c.no('not-prepared', `Класс «${rules.classes.get(cmd.cls)?.n ?? cmd.cls}» сейчас не держит «${rec.n}» готовым. Наложите его как заклинание класса «${rules.classes.get(other.cls)?.n}»`);
      // после долгого отдыха, пока день не начался, подготовить можно прямо сейчас
      const prepNow = c.st.prepOpen ? 'Его ещё можно подготовить: день не начался' : 'Подготовьте его после долгого отдыха';
      const prepGo = c.st.prepOpen ? 'prep.set' : 'rest.long';
      if (bookCls) c.no('not-prepared', `«${rec.n}» в книге, но не подготовлено. ${prepNow}${rec.ritual ? ' или наложите ритуалом' : ''}`, { go: prepGo });
      const prepCls = sh.spellcasting.find((/** @type {any} */ x) => x.prep && onList(c.h, rec, castOf(rules, x.cls, sh.subs[x.cls])?.list, x.adds));
      if (prepCls && sh.book?.[prepCls.cls] && rec.lvl > 0) c.no('not-in-book', `«${rec.n}» нет в книге заклинаний. Перепишите его в книгу, потом подготовьте`, { go: 'book.copy' });
      if (prepCls && rec.lvl > 0) c.no('not-prepared', `«${rec.n}» не подготовлено. ${prepNow}`, { go: prepGo });
      c.no('not-known', `«${rec.n}» нет среди заклинаний героя`);
    }
    // способ не назван: бесплатный раз, ячейка договора или обычная — решает одно место (slots.js)
    via = via || defaultWay(sh, rules, rec, mine, cmd.slot);
    switch (via) {
      case 'free':
        entry = mine.find((/** @type {any} */ s) => rec.lvl === 0 || (s.how === 'innate' && !s.res && s.ritual !== 'only'));
        if (!entry) c.no('need-slot', `«${rec.n}» накладывается ячейкой`, { go: 'slot' });
        slot = entry.slot ?? rec.lvl;
        break;
      case 'slot':
        entry = mine.find(classOwn);
        if (!entry || rec.lvl === 0) c.no('bad', `«${rec.n}» так не накладывается`);
        slot = cmd.slot ?? rec.lvl;
        if (!(Number.isInteger(slot) && slot >= rec.lvl && slot <= 9)) c.no('bad', `Ячейка нужна не ниже ${rec.lvl} круга`);
        break;
      case 'res': {
        // источников «раз до отдыха» может быть несколько (раса и черта) — у каждого свой счёт;
        // cmd.res выбирает, какой тратить, иначе первый, где ещё остался раз
        const withRes = mine.filter((/** @type {any} */ s) => s.res);
        entry = cmd.res ? withRes.find((/** @type {any} */ s) => s.res === cmd.res) : withRes.find((/** @type {any} */ s) => sh.res[s.res]?.left > 0) || withRes[0];
        if (!entry) c.no('bad', `«${rec.n}» так не накладывается`);
        const r = sh.res[entry.res];
        if (!r || r.left <= 0) c.no('used', `«${rec.n}» уже наложено${backText(r?.on)}`, { go: onGo(r?.on) });
        slot = entry.slot ?? rec.lvl;
        // «один раз ячейкой колдуна» (воззвания): ещё и ячейка договора, круг — её
        if (entry.pact) slot = pactSlot(c, rec);
        break;
      }
      case 'pact': {
        // ячейкой магии договора: круг всегда круг ячеек договора (колдун 5 уровня накладывает Ведьмин снаряд на 3 круге)
        entry = mine.find(classOwn);
        if (!entry || rec.lvl === 0) c.no('bad', `«${rec.n}» так не накладывается`);
        slot = pactSlot(c, rec);
        break;
      }
      case 'alt': {
        // другой способ наложить (Grant.payAlt): за единицы чародейства («Глаза тьмы», «Псионическое чародейство»), круг — свой
        entry = mine.find((/** @type {any} */ s) => s.payAlt);
        if (!entry) c.no('no-alt', `«${rec.n}» другой ценой не накладывается`, { go: 'slot' });
        const at = Math.max(0, ...entry.payAlt.map((/** @type {any} */ p) => p.at ?? 0));
        if ((sh.levels[entry.cls] ?? 0) < at) c.no('alt-later', `Так платить можно с ${at} уровня. Пока — ячейкой`, { go: 'slot' });
        slot = rec.lvl;
        // запас идёт за ячейку своего круга («Могучая метка дракона»): заклинание выше него так не наложить
        const as = entry.payAlt.find((/** @type {any} */ p) => p.as !== undefined)?.as;
        if (as !== undefined) {
          if (as < rec.lvl) c.no('low', `Это ячейка ${as} круга, а «${rec.n}» — ${rec.lvl}-го`, { go: 'slot' });
          slot = as;
        }
        break;
      }
      case 'ritual': {
        if (!rec.ritual) c.no('no-ritual', `«${rec.n}» не ритуал: только ячейкой`);
        entry = rit?.entry;
        if (!entry) c.no('no-ritual', 'Класс героя не накладывает заклинания ритуалом');
        if (cmd.quick) {
          const q = quickRitual(sh, rit);
          if (!q) c.no('no-ritual', 'Быстрого ритуала у героя нет: ритуал займёт на 10 минут дольше');
          quickRes = q.id;
          if (q.left <= 0) c.no('used', `«Быстрый ритуал» уже потрачен${backText(q.on)}`, { go: onGo(q.on) });
        } else if (c.fight) c.no('fight', 'Ритуал идёт на 10 минут дольше: в бою не успеть. Закончите бой', { go: 'fight.end' });
        break;
      }
      default:
        c.no('bad', `Способ наложения «${via}» неизвестен`);
    }
  }
  // дар только на себя и только один вариант (Дуэргарская магия): вопросов «на кого» и «какой» нет
  if (!c.viaAct && entry?.self) { opts.self = true; delete opts.allies; }
  if (!c.viaAct && entry?.way) opts.way = entry.way;
  const surge = via === 'surge';
  if (later && side && !surge && !c.viaAct && slot >= later.eff.pickAt) wayOf(c, later, opts.way);
  const owner = spellOwner(entry);
  // заклинание знают два класса: чьим наложено, помнят лучи, сам бросок (урон бросят потом, после «Попал») и ответ экрану
  const whose = entry?.cls && ownersOf(sh, rec.id).length > 1 ? entry.cls : undefined;

  // метамагия: цена единицами, время и длительность меняются, остальное экран показывает.
  // Заклинание волны дикой магии метамагией не меняется.
  // умение меняет само заклинание у этого героя (Круг смертности: «Уход за умирающим» бонусным действием)
  let mineTime = c.viaAct ? undefined : all.find((/** @type {any} */ s) => s.time)?.time;
  // домен ДАЁТ бонусное действие вдобавок к обычному (ОЩ-91): выбрал игрок (cmd.time) или бонусное уже занято
  if (mineTime && mineTime !== rec.time && c.fight && (cmd.time === rec.time || (cmd.time === undefined && mineTime === 'bonus' && (st.turn.used?.bonus || (rules.play.spellsPerTurn === 'bonus-cantrip' && (st.turn.used?.spells || []).some((/** @type {any} */ p) => !(p.time === 'action' && p.lvl === 0))))))) mineTime = undefined;
  let time = mineTime ?? rec.time;
  let durMul = 1;
  let maxDmg = false;
  /** @type {any[]} */
  const alters = [];
  const meta = cmd.meta || [];
  if (surge && meta.length) c.no('meta-surge', 'Заклинание волны дикой магии метамагией не меняется');
  const has = spellHas(rec);
  if (twinOk(c, rec, slot, owner)) has.add('one-target');
  const fits = (/** @type {string|undefined} */ cond) => !cond || castFits(c, cond, rec, has, time, slot, entry, rec.lvl > 0 && bySlot(via, entry));
  /** @type {any[]} */
  const metaActs = [];
  for (const id of meta) {
    const view = sh.acts.find((/** @type {any} */ a) => a.id === id || a.id === `mm-${id}`);
    const raw = view && rules.acts.get(view.id)?.a;
    if (!raw) c.no('none', 'Такого варианта метамагии у героя нет');
    // вариант «после броска» (Ищущее заклинание — после промаха) при накладывании не выбирают
    if (raw.when && !/** @type {string[]} */ ([]).concat(raw.when).includes('cast')) c.no('meta-if', `«${view.src?.n ?? id}» выбирают не при накладывании: кнопка появится под броском`);
    if (raw.if && !fits(raw.if)) c.no('meta-if', `«${view.src?.n ?? id}» к этому заклинанию не подходит`);
    if (rec.atk && (raw.alter || []).some((/** @type {any} */ a) => a.k === 'dmg.reroll' || a.k === 'dmg.type')) {
      c.no('meta-atk', `«${view.src?.n ?? id}» к заклинанию с броском атаки выбирают, когда бросаете урон: сначала атака, потом урон с этим вариантом`);
    }
    metaActs.push({ view, raw });
  }
  if (metaActs.filter((m) => !m.raw.combo).length > 1) c.no('meta-one', 'К одному заклинанию — один вариант метамагии (Усиленное можно вместе с другим)');
  const lone = metaActs.length ? (st.act || []).find((/** @type {any} */ x) => { const e = actRec(rules, x)?.eff; return e?.alone && (e.alter || []).some((/** @type {any} */ al) => fits(al.if)); }) : undefined;
  if (lone) c.no('alone', `«${ownerN(rules, lone.id)}» уже меняет это заклинание, вместе с метамагией нельзя. Уберите метамагию`);
  for (const { raw } of metaActs) {
    for (const al of raw.alter || []) {
      if (al.k === 'time') time = al.v;
      else if (al.k === 'dur') durMul = Number(al.v) || 1;
      else alters.push({ k: al.k, v: typeof al.v === 'string' ? safeNum(c, al.v) : al.v });
    }
  }
  // заклинание с другой оплатой: как оно меняется (без компонентов, видит сквозь свою тьму)
  // или всегда («Подкрепление фей»: без материального компонента)
  for (const al of entry?.alter || []) if (!al.if || (via === 'alt' && al.if === 'pay:alt') || ((via === 'res' || via === 'free') && al.if === 'pay:free')) alters.push({ k: al.k, v: al.v });
  // действующие эффекты меняют заклинания (волна: бонусным действием, по максимуму, с помехой на спасбросок)
  // эффект с изменением, которое к этому заклинанию не подошло (кристалл «Ускоренное» и заклинание бонусным действием),
  // на нём не кончается: ждёт подходящего
  /** @type {Set<string>} */
  const idle = new Set();
  for (const a of st.act || []) {
    const list = actRec(rules, a)?.eff?.alter || [];
    if (list.length && !list.some((/** @type {any} */ al) => fits(al.if))) idle.add(a.id);
    for (const al of list) {
      if (!fits(al.if)) continue;
      if (al.k === 'time') time = al.v;
      else if (al.k === 'dur') durMul = Number(al.v) || 1;
      else if (al.k === 'dmg.max') maxDmg = true;
      else alters.push({ k: al.k, v: al.v, from: a.id });
    }
  }

  // умения «при накладывании» по выбору игрока (opts.with): «Родство со стихией», «Лунные дары»
  /** @type {any[]} */
  const withActs = [];
  let costDown = 0;
  const paySlot = slot;
  for (const id of opts.with || []) {
    const view = sh.acts.find((/** @type {any} */ a) => a.id === id);
    const raw = view && rules.acts.get(id)?.a;
    if (!raw || !/** @type {string[]} */ ([]).concat(raw.when).includes('cast')) c.no('none', 'Такого умения к заклинанию у героя нет');
    if (id === bead && slot > 4) c.no('bead-slot', 'В бусину ложится заклинание ячейкой не выше IV круга: выберите ячейку пониже');
    if (view.ok === false || !fits(raw.if)) c.no('with-if', `«${raw.n ?? view.src?.n ?? id}» к этому заклинанию не подходит`);
    for (const al of raw.alter || []) {
      if (al.k === 'cost.down') costDown += Number(al.v) || 0;
      // «будто ячейкой 9 круга» (вознёсшаяся фокусировка): платят своей ячейкой, а круг у заклинания старше
      else if (al.k === 'slot.as') slot = Math.max(slot, Number(al.v) || 0);
      // остальное меняет само заклинание, как метамагия (Перегрузка — урон по максимуму, Построение заклинаний — защищённые)
      else if (al.k === 'time') time = al.v;
      else if (al.k === 'dur') durMul = Number(al.v) || 1;
      else if (al.k === 'dmg.max') maxDmg = true;
      else alters.push({ k: al.k, v: typeof al.v === 'string' && al.k !== 'no-conc' && al.k !== 'dmg.type' ? safeNum(c, al.v) : al.v, from: raw.id });
    }
    // свойство на выбор («Сменить свойство камня») спрашиваем до оплаты; у самого заклинания может быть свой вариант, поле у ответов разное
    if (raw.eff?.pick) wayOf(c, { n: raw.n, eff: raw.eff }, opts.withWay, 'withWay');
    withActs.push({ view, raw });
  }
  if (costDown && !metaActs.length) c.no('with-meta', 'Скидка — на метамагию: сначала выберите вариант метамагии');

  // голос: без вербального компонента (Неуловимое заклинание, псионика) говорить не нужно
  // хранящий предмет изобретателя даёт сам эффект заклинания: слова, жесты и материалы ему не нужны
  // Архидруид (друид 20): у заклинаний друида V, S и M без цены не нужны
  const noComp = alters.filter((a) => a.k === 'comp').map((a) => String(a.v)).join('') + (sh.hooks?.archdruid && owner.cls === 'druid' ? 'VS' : '') + (entry?.by === STORED && via === 'res' ? 'VSME' : '')
    // «без компонентов, кроме тех, что с ценой или расходуются» (Тонкое очарование): число после букв — предел цены материала
    + (sh.changes.get('cast.nocomp', { spell: true, spellId: rec.id, school: rec.school, lvl: slot || rec.lvl, slotted: rec.lvl > 0 && bySlot(via, entry) }, sh.hpOk).length ? 'VSM0' : '');
  // «без материального компонента до 100 зм» (Кристаллическая хроника): число после букв — предел цены
  const noMat = noComp.includes('M') && !((rec.mat?.gp || 0) > Number(noComp.match(/\d+/)?.[0] ?? Infinity));
  if (rec.comp.includes('V') && !noComp.includes('V') && sh.no.speech) c.no('speech', 'Заклинанию нужен голос, а герой сейчас не может говорить');

  // эффект на цели боя (Сглаз, Метка охотника): на кого — сразу, до оплаты; целей нет — новая одним нажатием
  const foe = !wait && rec.eff?.foe ? pickFoe(c, opts.foe) : undefined;
  // на союзников (Поле боя): лечение, снятие состояний, усиление — их записи; целей не больше, чем у заклинания
  // «Удвоенное заклинание» — вторая цель: на одну больше у лечения, усиления и спасброска, у атаки — второй бросок (ниже)
  const twin = metaActs.reduce((n, { raw }) => n + (raw.alter || []).reduce((/** @type {number} */ s, /** @type {any} */ al) => s + (al.k === 'target' ? Number(al.v) || 0 : 0), 0), 0);
  // метка на двоих: вторая цель называется тоже до оплаты
  const foe2 = foe && twin ? pickOther(c, foe, opts.foe2) : undefined;
  const cap1 = tgtCap(c, rec, owner, { slot });
  // Жнец, «Лунный огонь», «Усиленное очарование»: заклинание на одну цель берёт и вторую в 5 футах от первой
  const two = twoBy(sh, rec, entry?.cls, slot, cap1);
  const cap0 = two ? 2 : cap1;
  const cap = twin ? (cap0 ?? 1) + twin : cap0;
  const allies = wait ? [] : allyTargets(c, opts, rec, cap);
  // спасбросок по целям боя (Порча, Удержание личности, Огненный шар): кто спасся — до оплаты, ответ мастера
  const group = wait ? null : foesPlan(c, rec, opts, cap ?? (rec.area ? 20 : 1), entry?.dc);
  // призыв: кого и сколько — до оплаты (нет выбора — отказ need, ячейка не тратится)
  const sumPlan = rec.summon && !wait ? summonPlan(c, rec.summon, opts, owner, { slot }, rec.id) : null;
  // заклинание касанием передаёт фамильяр (его реакция)
  if (opts.by !== undefined && !wait) touchBy(c, rec, opts.by);
  // облик заклинанием на себя (Превращение, Изменение формы): в кого — до оплаты
  // заклинание облика на другого или на себя — спросить (облик другого существа ведёт мастер)
  if (rec.form && !surge && !c.viaAct && !wait && rec.range !== 'self' && opts.self === undefined) c.no('need', 'На кого накладываете?', { need: { field: 'self', n: 'На кого', from: [true, false] } });
  // вариант на выбор у эффекта на цели (Улучшение характеристики, Защита от энергии): на себя — спросим вариант,
  // и цифры героя поменяются; без ответа «на кого» вариант не узнать, и эффект на себе молча пропал бы
  if (!rec.form && !surge && !c.viaAct && !wait && rec.range !== 'self' && opts.self === undefined && (rec.eff?.pick || (!rec.eff && rec.on?.eff?.pick)) && rec.tgt?.self !== false && !rec.eff?.them && !rec.eff?.caster) c.no('need', 'На кого накладываете?', { need: { field: 'self', n: 'На кого', from: [true, false] } });
  // эффект на выбранную цель, которой может быть и сам заклинатель (Доспехи мага, Ускорение, Благословение): на себя или
  // нет — спросить до оплаты; без ответа эффект считался бы наложенным на другого, и цифры героя не менялись бы
  // из вещи или умения (Посох защиты) ответ ложится в opts.spell той команды; подготовленное — в саму команду
  const askIn = c.viaAct && !c.viaAct.held ? 'spell.' : '';
  if (!surge && !wait && opts.self === undefined && !entry?.self && !allies.length && (mayBeSelf(rec, true) || areaCure(c, rec))) {
    const need = selfNeed(c, rec, owner, slot, `${askIn}self`, twin);
    mayDo(c, () => cast(c, { ...cmd, opts: { ...opts, self: false, by: undefined } })); // by: фамильяр уже отдал реакцию в этом черновике
    c.no('need', whomAsk(rec) || 'На кого накладываете?', need);
  }
  // общий запас хитов на всех (Множественное исцеление) или временных (Слово силы: укрепление): сколько из него себе — до оплаты
  const mineHp = (rec.heal || rec.thp) && rec.tgt?.share && !surge && !wait ? shareMine(c, rec, opts, c.num(rec.heal ?? rec.thp, owner, { slot }), rec.heal ? selfRoom(c) : Infinity, `${askIn}mine`, (n) => cast(c, { ...cmd, opts: { ...opts, mine: n } })) : undefined;
  // «кончается, если наденет доспех» (Доспехи мага): на того, кто уже в доспехе, не ложится, ячейка не тратится
  if (!surge && !wait && (opts.self === true || entry?.self) && [].concat(rec.eff?.end ?? []).includes(/** @type {never} */ ('don-armor')) && (c.h.bag?.items || []).some((/** @type {any} */ x) => x.eq === 'armor')) c.no('armor', `«${rec.n}» ложится только на того, кто без доспеха. Снимите доспех или наложите на другого`, { go: 'item.off' });
  const formSelf = !!rec.form && !surge && !wait && (rec.range === 'self' || opts.self === true);
  if (formSelf) spellFormPick(c, rec, opts.creature, entry?.cr);

  // заклинание-удар бьёт оружием в руке: без него ячейку и действие не тратим
  if (rec.grant && !wait) {
    const inHand = new Set((c.h.bag?.items || []).filter((/** @type {any} */ x) => ['main', 'off', 'both'].includes(x.eq)).map((/** @type {any} */ x) => x.uid));
    if (!sh.attacks.some((/** @type {any} */ a) => a.uid !== undefined && inHand.has(a.uid) && grantFits(rec.grant.only, a))) {
      c.no('need-weapon', `«${rec.n}» бьёт ${rec.grant.only === 'weapon-prof' ? 'оружием, которым вы владеете' : 'рукопашным оружием'}: возьмите его в руку в «Экипировке»`, { go: 'item.wear' });
    }
  }
  // заклинание на оружие в руке (Дубинка: дубинка или боевой посох): без такого оружия оно ни на что не ляжет
  const weaponUid = rec.eff?.weapon && !wait && opts.self !== false ? weaponPick(c, rec, opts, c.viaAct && !c.viaAct.held ? 'spell.uid' : 'uid') : undefined;
  // вид урона на всё заклинание (Дыхание дракона, Духовный покров): выбирают при накладывании
  if (rec.eff?.types && !wait && !rec.eff.types.includes(opts.type)) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: rec.eff.types } });
  const only = wait ? [] : (rec.eff?.mods || []).filter((/** @type {any} */ m) => m.k === 'weapon.die' && String(m.if || '').startsWith('with:')).flatMap((/** @type {any} */ m) => m.if.slice(5).split('|'));
  if (only.length && !(c.h.bag?.items || []).some((/** @type {any} */ x) => {
    if (!['main', 'off', 'both'].includes(x.eq)) return false;
    const of = c.rules.items.get(x.id)?.base?.of;
    return only.includes(x.id) || only.includes(x.base) || (Array.isArray(of) && of.length === 1 && only.includes(of[0]));
  })) {
    const words = only.map((/** @type {string} */ id) => `«${c.rules.items.get(id)?.n || id}»`).join(' или ');
    c.no('need-weapon', `«${rec.n}» ложится только на оружие в руке: ${words}. Возьмите его в руку в «Экипировке»`, { go: 'item.wear' });
  }
  // время хода
  // Песнь клинка: заговор вместо одной атаки действия «Атака», остальные атаки остаются (один такой за действие)
  if (!c.viaAct && !wait && rec.lvl === 0 && time === 'action' && c.fight && st.turn.me && !st.turn.used?.swap?.['cantrip-attack']
    && ((st.turn.used?.atk || 0) > 0 || (st.turn.used?.action || 0) < 1 + (st.turn.used?.extra || 0)) && sh.changes.get('cantrip.attack', {}, sh.hpOk).length) {
    takeAttack(c);
    swapped(st, 'cantrip-attack');
    st.turn.used.spells = [...(st.turn.used.spells || []), { id: rec.id, time, lvl: 0, ...(entry?.cls ? { cls: entry.cls } : {}) }];
  } else if (!c.viaAct && !c.hold && (via !== 'ritual' || cmd.quick)) c.spend(time, { spell: { id: rec.id, lvl: rec.lvl, time, cls: entry?.cls, slot: via === 'slot' || via === 'pact' || (via === 'res' && !!entry?.pact) } });

  // компонент с ценой: вещь должна быть в сумке; золото не списывается (правило мастера и книга),
  // вещь тратится, только если заклинание её расходует
  // у заклинания-удара (Громовой клинок) компонент — само оружие в руке: его проверяет атака
  // дешевле золотой — это не драгоценность, а само оружие для взмаха (Удар стального ветра): лишь бы оно было
  if (rec.mat?.gp && rec.mat.gp < 1 && !c.viaAct && !rec.grant) {
    // by 'weapon' — подойдёт и дальнобойное (Призыв шквала 2024 года)
    const any = rec.mat.by === 'weapon';
    if (!(c.h.bag?.items || []).some((/** @type {any} */ x) => { const w = c.rules.items.get(x.id ?? '')?.weapon; return any ? !!w : w?.range === 'melee'; })) c.no('need-weapon', `«${rec.n}» требует взмаха ${any ? 'оружием' : 'рукопашным оружием'}: добавьте его в сумку`, { go: 'item.add' });
  // «без материального компонента, если он не расходуется» (Псионическое чародейство, Подкрепление фей)
  } else if (rec.mat?.gp && !c.viaAct && !rec.grant && !(noMat && (!rec.mat.eat || noComp.includes('E')))) {
    const items = c.h.bag?.items || [];
    // вещь, отмеченная компонентом этого заклинания, берётся сама; иначе вопрос: подходящее из сумки (from), остальное
    // отдельно (rest) — его берут, только если разрешил мастер; 'gm' — мастер разрешил обойтись без компонента
    const uid = opts.comp ?? compSelf(rec, items, c.rules);
    if (uid === undefined) {
      const { fit, rest } = compFor(rec, items, c.rules);
      c.no('need', `Нужен компонент: ${rec.mat.what || 'вещь'} не дешевле ${rec.mat.gp} зм`, { need: { field: c.hold ? 'innerComp' : 'comp', n: `Компонент не дешевле ${rec.mat.gp} зм`, spell: rec.id, from: [...fit, 'gm'], rest }, go: 'bag' });
    }
    const it = items.find((/** @type {any} */ x) => x.uid === uid);
    if (!it && uid !== 'gm') c.no('no-comp', `Компонента стоимостью ${rec.mat.gp} зм в сумке нет. Добавьте его в сумку`, { go: 'item.add' });
    if (it && rec.mat.eat) {
      if ((it.n ?? 1) > 1) it.n -= 1;
      else c.h.bag.items = items.filter((/** @type {any} */ x) => x !== it);
      c.emit('item.spend', { uid, n: 1 });
    }
  }

  // авторский сбор (royal): уходит из кошелька при каждом накладывании, свитком и вещью тоже (книга, «Компонент авторских отчислений»)
  if (rec.royal !== undefined && !surge) payGold(c, c.num(rec.royal, owner, { slot: slot || rec.lvl }));

  // умения «при накладывании» платят первыми (их скидка идёт на метамагию)
  for (const { raw, view } of withActs) {
    if (raw.use) useWith(c, sh, raw, view, slot);
    pay(c, raw.pay, { owner: { cls: view.src?.cls }, item: view.item, opts: { slot }, name: raw.n ?? raw.id });
    c.emit('use', { act: raw.id });
    if (raw.eff && raw.id !== bead) addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur, opts: { self: true, ...(raw.eff.pick && { way: opts.withWay }) } });
  }
  // метамагия платит после проверки времени
  for (const { raw, view } of metaActs) {
    const list = costDown ? (raw.pay || []).map((/** @type {any} */ p) => (p.res === 'sorcery-points' ? { ...p, n: `max(0, (${p.n}) - ${costDown})` } : p)) : raw.pay;
    pay(c, list, { owner: { cls: view.src?.cls }, opts: { slot }, name: raw.id });
    costDown = 0;
    c.emit('use', { act: raw.id });
  }

  // ячейка, ячейка договора, ресурс или единицы
  // «Дар памяти на заклинания»: ячейка 1–4 круга, к4 показал её круг — ячейка не потрачена (и ячейка договора тоже)
  const paid = via === 'slot' ? paySlot : via === 'pact' || (via === 'res' && entry.pact) ? sh.pact?.lvl ?? slot : 0;
  const keeper = paid >= 1 && paid <= 4 ? sh.acts.find((/** @type {any} */ a) => a.ok !== false && rules.acts.get(a.id)?.a?.hook === 'slot-keep') : undefined;
  const luck = keeper ? c.dice(String(rules.acts.get(keeper.id)?.a?.roll ?? '1d4'), { kind: 'die', of: keeper.id }) : undefined;
  const kept = luck?.total === paid;
  if (luck) c.out.say = [...(c.out.say || []), { n: keeper.n ?? keeper.src?.n, v: `выпало ${luck.total}, ячейка ${paid} круга ${kept ? 'не потрачена' : 'потрачена'}` }];
  if (via === 'slot' && !kept) spendSlot(c, paySlot);
  if ((via === 'pact' || (via === 'res' && entry.pact)) && !kept) spendPact(c);
  if (via === 'res') {
    st.res = { ...(st.res || {}), [entry.res]: (st.res?.[entry.res] || 0) + 1 };
    c.emit('res.spend', { res: entry.res, n: 1 });
  }
  if (via === 'ritual' && cmd.quick) {
    st.res = { ...(st.res || {}), [quickRes]: (st.res?.[quickRes] || 0) + 1 };
    c.emit('res.spend', { res: quickRes, n: 1 });
  }
  if (via === 'alt') pay(c, entry.payAlt, { owner, opts: { slot }, name: rec.id });

  const inner = rec.hook === 'contingency' ? innerSpell(c, opts) : null;
  // к20 своего неудачного броска считается 20 (Миг предвидения): какой бросок — opts.roll; без него дело не в броске героя
  if (rec.hook === 'roll-twenty' && opts.roll !== undefined) {
    HOOK_RUN['roll-twenty'].check?.(c, rec, opts);
    HOOK_RUN['roll-twenty'].run?.(c, rec, opts, {}, []);
  }

  // подготовлено: ячейка потрачена, заклинание держится концентрацией (прежняя прерывается) до начала следующего хода
  if (ready) {
    startConc(c, 'ready', slot || undefined);
    addAct(c, { id: 'ready', src: 'basic', conc: true, slot: slot || undefined, opts: { k: 'spell', when, spell: rec.id, ...(entry?.cls ? { cls: entry.cls } : {}) } });
    c.out.cast = { spell: rec.id, slot, via, rolls: [], ready: true };
    return;
  }
  // в бусине: энергию держит она, а не концентрация героя
  if (c.hold) {
    c.hold.got = { spell: rec.id, slot, ...(entry?.cls ? { cls: entry.cls } : {}) };
    return;
  }
  if (bead) {
    if (st.conc && longCast(rec, { ...cmd, via })) breakConc(c, 'new');
    addAct(c, { id: bead, src: 'act', left: rules.acts.get(bead)?.a.eff.dur, slot, opts: { self: true, spell: rec.id, ...(entry?.cls ? { cls: entry.cls } : {}) } });
    c.out.cast = { spell: rec.id, slot, via, rolls: [], bead: true, alter: [{ k: 'bead' }] };
    return;
  }

  const types = (rec.dmg || []).map((/** @type {any} */ d) => d.t);
  const oneType = types.length === 1 && typeof types[0] === 'string' && D.DAMAGE[types[0]] ? types[0] : opts.type;
  c.emit('cast', { spell: rec.id, slot, school: rec.school, type: oneType });
  // умение, которое возвращает и заклинание (use.cast: Безопасное перемещение после вызова 1 круга и выше)
  for (const v of sh.acts) {
    const u = c.rules.acts.get(v.id)?.a?.use;
    if (!u?.cast || !st.res?.[v.id] || !castFits(c, u.cast, rec, new Set(), rec.time, slot, entry, rec.lvl > 0 && bySlot(via, entry))) continue;
    delete st.res[v.id];
    c.emit('res.gain', { res: v.id, n: 1 });
    c.dirty();
  }

  // концентрация и действующий эффект; заклинание волны без концентрации и на всю длительность
  // вариант со своим сроком (Церемония: свадьба держится неделю, посвящение — сутки)
  const wayDur = side?.dur ?? rec.eff?.pick?.find((/** @type {any} */ w) => w.id === opts.way)?.dur;
  const dur = c.viaAct?.dur ?? alters.find((a) => a.k === 'no-conc')?.v ?? scaleDur(wayDur ?? durBySlot(rec.eff, slot) ?? durBySlot(rec, slot) ?? rec.eff?.dur ?? (opts.self === true ? rec.on?.eff?.dur : undefined) ?? rec.dur, durMul);
  // старшей ячейкой заклинание держится само (Проклятие с 5 круга, Образ с 6): rec.freeAt
  // «Подкрепление фей»: по выбору без концентрации, тогда длительность своя
  const calm = alters.find((a) => a.k === 'no-conc');
  const conc = rec.conc && !surge && !calm && !c.viaAct?.noConc && !(rec.freeAt && slot >= rec.freeAt);
  // наложение дольше действия само держится концентрацией: прежняя кончилась, даже если это заклинание её не требует
  if (!conc && !c.viaAct && st.conc && longCast(rec, { ...cmd, via })) breakConc(c, 'new');
  if (conc) startConc(c, rec.id, slot || undefined);
  if (rec.hook === 'absorb-elements') {
    if (!opts.type || !D.DAMAGE[opts.type]) c.no('need', 'Какой вид урона поглотить?', { need: { field: 'type', n: 'Вид урона', from: ['acid', 'cold', 'fire', 'elec', 'snd'] } });
    addAct(c, { id: rec.id, src: 'spell', slot, left: 'next-turn-end', opts: { res: [opts.type], type: opts.type } });
    c.out.later = `первое попадание рукопашной атакой в ваш следующий ход само добавит ${slot}к6: ${D.DAMAGE[opts.type].toLowerCase()}`;
  } else if ((rec.eff || (dur !== 'inst' && (durSecs(dur) !== null || dur === 'turn-end' || dur === 'next-turn-end')) || rec.conc) && !(rec.eff?.them && !opts.self && !conc && !rec.eff.acts && !rec.freeAt && !(themHeld(dur) && !group)) && !(rec.eff?.hit && !conc)) {
    // эффект на цели (Расщепление разума): наложивший его у себя не держит — разве что наложил на себя
    /** @type {any} */
    // «наложили снова — прежнее сразу кончается» (Предвидение): и то, что было на самом герое
    if (rec.one && !c.viaAct?.surge) c.st.act = (c.st.act || []).filter((/** @type {any} */ y) => !(y.id === rec.id && y.src === 'spell'));
    const a = { id: rec.id, src: 'spell', slot: slot || undefined, left: dur === 'inst' ? undefined : dur, conc: conc || undefined };
    const o2 = {};
    // вариант на выбор (Улучшение характеристики): спрашивается, когда эффект на самом герое
    // на себя без своего эффекта заклинателя — эффект цели (Защита от энергии: какой вид урона)
    const selfRec = !rec.eff && rec.on?.eff && opts.self ? otherRec(rec) : rec;
    // заклинание только на себя (Смена обличья, Заимствованные знания) спрашивает вариант всегда
    if (selfRec.eff?.pick && (opts.self || rec.range === 'self')) /** @type {any} */ (o2).way = wayOf(c, selfRec, opts.way, 'way', true);
    // и на другого вариант выбирает заклинатель (Защита от энергии: какой вид урона; Сглаз: какая характеристика): лист помнит, что
    // выбрано, иначе вспомнить негде (ОЩ-18). Волна дикой магии и вещь не спрашивают
    else if (!side && !c.viaAct && !surge) {
      const theirs = rec.on?.mine || (!rec.eff && conc) ? otherRec(rec) : rec;
      if (theirs.eff?.pick) /** @type {any} */ (o2).way = wayOf(c, theirs, opts.way);
    }
    if (rec.eff?.them && !opts.self) /** @type {any} */ (o2).self = false;
    if (opts.self !== undefined) /** @type {any} */ (o2).self = !!opts.self;
    // только на себя по умению (Доспех теней)
    if (entry?.self) /** @type {any} */ (o2).self = true;
    if (entry?.cls) /** @type {any} */ (o2).cls = entry.cls;
    if (weaponUid === 'other') /** @type {any} */ (o2).self = false;
    else if (weaponUid) /** @type {any} */ (o2).uid = weaponUid;
    if (side) /** @type {any} */ (o2).way = side.id;
    if ((rec.eff?.from || rec.eff?.acts?.some((/** @type {any} */ x) => x.first === 'cast' || x.from === 'next-turn')) && c.fight) /** @type {any} */ (o2).r = st.turn.round;
    // кнопки со своим счётом на одно накладывание (Малые метеоры: шесть): наложено заново — счёт заново
    for (const x of rec.eff?.acts || []) if (x.use?.on === 'never' && st.res?.[x.id]) { st.res = { ...st.res }; delete st.res[x.id]; }
    if (inner) Object.assign(o2, inner);
    if (rec.eff?.types) /** @type {any} */ (o2).type = opts.type;
    if (pickT) /** @type {any} */ (o2).type = opts.type;
    // область с видом урона на выбор (Духовные стражи): вид выбирают при накладывании, потом урон области — им
    if (rec.zone && (rec.dmg || []).some((/** @type {any} */ d) => Array.isArray(d.t))) {
      const from = rec.dmg.find((/** @type {any} */ d) => Array.isArray(d.t)).t;
      if (!(typeof opts.type === 'string' && from.includes(opts.type))) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from } });
      /** @type {any} */ (o2).type = opts.type;
    }
    if (foe) markOn(c, rec.id, foe, o2, foe2);
    if (allies.length) {
      /** @type {any} */ (o2).allies = allies;
      if (opts.self === undefined) /** @type {any} */ (o2).self = false;
    }
    // наложила вещь: партия увидит эффект, только если ей видны вещи (core/see.js)
    if (c.viaAct?.thing) /** @type {any} */ (o2).item = c.viaAct.thing;
    // кончится, если снять вещь (булавка-маска, доспех эфирности): чья кнопка наложила (core/item-off.js)
    if (c.viaAct?.worn) /** @type {any} */ (o2).worn = c.viaAct.worn;
    if (Object.keys(o2).length) a.opts = o2;
    addAct(c, a);
    if (rec.eff?.endBy) held(c, rec.id);
  }

  // облик держится, пока держится заклинание (концентрация): уходит вместе с ним
  if (formSelf) spellFormEnter(c, rec, opts.creature);

  // призванные: уходят вместе с заклинанием (концентрация, длительность)
  if (sumPlan) summonCast(c, rec.summon, sumPlan, rec.id, owner, { slot }, { slot: slot || undefined, ...spellOwner(entry) });

  // броски
  const rep = rec.rep !== undefined ? c.num(rec.rep, owner, { slot }) : 1;
  /** @type {string[]} */
  const rolls = [];
  // прошлые лучи, которые не успели бросить, уходят вместе с новым заклинанием
  delete st.rays;
  delete st.emp;
  delete st.slip;
  if (rec.atk) {
    delete st.shot;
    delete st.hue;
    // вид урона сменили при накладывании, а урон бросают после «Попал»: он запоминается (Пробуждённая книга)
    const tm = alters.find((a) => a.k === 'dmg.type');
    if (tm) st.hue = { spell: rec.id, ...transmuteOf(c, rec, hues(c, rec, tm.v, slot), opts.to, opts, tm.v === 'book' ? 'Пробуждённая книга' : undefined) };
  }
  if (rec.atk) {
    const fixedRow = entry?.fixed && entry.atk !== undefined ? { kind: 'spell', with: rec.id, range: rec.atk.startsWith('melee') ? 'melee' : 'ranged', hit: entry.atk, crit: sh.critSpell ?? 20, lvl: rec.lvl, fixed: true } : null;
    // строка того же источника, чьим заклинанием накладывают: у двух классов и у расы атака разная
    const own = spellRow(sh, rec.id, entry?.cls);
    const row = fixedRow || (own && { ...own, ...(entry?.atk !== undefined ? { hit: entry.atk, cls: entry.cls } : {}) }) ||
      { kind: 'spell', with: rec.id, range: rec.atk.startsWith('melee') ? 'melee' : 'ranged', hit: c.num('spell.atk', owner), crit: sh.critSpell ?? 20, cls: entry?.cls, lvl: rec.lvl };
    // несколько лучей «по одному» (Палящий луч, Мистический заряд): атаки бросаются потом командой attack {ray: true}
    // «Удвоенное заклинание»: по второй цели — своя атака и свой урон, идёт теми же шагами, что второй луч
    // так же вторая цель от умения (Жнец и «Леденящее прикосновение»), когда игрок её взял (opts.two)
    const pair = twin > 0 || !!(two && opts.two);
    const shots = rep + (twin || (pair ? 1 : 0));
    // ячейки не тратили (свиток, свой запас, раз бесплатно): урон бросают потом, и чем заплачено, помнит сам бросок (shotVia)
    const unpaid = rec.lvl > 0 && !bySlot(via, entry) ? { via } : {};
    if (cmd.one && shots > 1) {
      st.rays = { spell: rec.id, left: shots, n: shots, ...(slot ? { slot } : {}), ...(pair ? { twin: true } : {}), ...(whose ? { cls: whose } : {}), ...unpaid };
    } else {
      // слово мастера (цель сбита с ног…) — ко всем лучам; вдохновение — преимущество одному броску, первому лучу
      // (как Везунчик и Знамение, включённые до броска: их тратит первый к20); условия из лотка — ко всем
      const insp = cmd.insp ? inspAdv(c) : 0;
      for (let i = 0; i < shots; i++) {
        // состояние цели и «следующая атака по ней» — каждый луч смотрит заново: одноразовое достаётся только первому
        const f = cmd.foe !== undefined ? foeSides(c, row, pair && i ? OTHER : cmd.foe) : { adv: [], advBy: [], q: row, used: [] };
        const adv = [cmd.adv ?? 0, ...(i === 0 && insp ? [insp] : []), ...f.adv];
        const advBy = [...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...(i === 0 && insp ? [{ d: insp, n: 'вдохновение' }] : []), ...f.advBy];
        const e = c.d20({ kind: 'attack', attack: f.q }, { of: rec.id, adv, advBy, yes: cmd.yes });
        if (slot) e.slot = slot;
        if (whose) e.cls = whose;
        Object.assign(e, unpaid);
        rolls.push(e.id);
        for (const a of f.used) if ((st.act || []).includes(a)) endAct(c, a);
        // «до первой атаки» (Меткий удар) кончается на первом же луче, остальные летят без него
        endOn(c, 'attack', rec.id);
      }
    }
    // заклинание вещи (свиток, диадема): его атаки нет в списке героя — запоминается, чем и каким кругом наложено,
    // чтобы урон после «Попал» шёл той же командой attack (раньше до урона свитка «Палящий луч» было не дойти)
    if (c.viaAct) {
      const { cls, ab, dc, atk, fixed } = entry || {};
      st.shot = { spell: rec.id, slot: slot ?? rec.lvl, own: JSON.parse(JSON.stringify({ cls, ab, dc, atk: row.hit ?? atk, fixed })) };
    }
    if (maxDmg) c.out.maxNext = true; // урон после попадания (attack mode 'dmg') будет по максимуму
  } else if (rec.dmg && rec.hook !== 'absorb-elements' && rec.zone !== true) {
    // Преобразованное заклинание: один вид урона из шести меняется на другой из них (по книге — при накладывании)
    const tm = alters.find((a) => a.k === 'dmg.type');
    const swap = tm ? transmuteOf(c, rec, hues(c, rec, tm.v, slot), opts.to, opts, tm.v === 'book' ? 'Пробуждённая книга' : undefined) : null;
    if (swap) c.out.swap = swap;
    const dopts = swap ? { ...opts, swap } : opts;
    for (let i = 0; i < rep; i++) for (let k = 0; k < rec.dmg.length; k++) {
      // часть, которой на своём круге нет (Небесный огонь: +1к6 огня или излучения за каждый круг выше)
      if (rec.dmg[k].up && slot <= rec.lvl) continue;
      rolls.push(spellDamage(c, rec, entry, slot, dopts, i, k, false, maxDmg, rolls).id);
    }
    const emp = alters.find((a) => a.k === 'dmg.reroll');
    if (emp && !maxDmg) c.out.empowered = empower(c, rolls, Number(emp.v) || 1, rec.id, cmd.redice);
  }
  // кость самого заклинания: на сколько хитов хватает Усыпления, куда сдвинулась цель Нашествия
  if (rec.roll && !rec.hook) {
    const e = c.dice(rec.roll, { kind: 'die', of: rec.id, owner, more: { slot } });
    rolls.push(e.id);
    // выпавшее остаётся числом эффекта (Пир героев: 2к10 к максимуму хитов)
    const kept = rec.eff?.keep ? (st.act || []).find((/** @type {any} */ a) => a.id === rec.id && a.src === 'spell') : undefined;
    if (kept) {
      const was = c.sheet().hp.max;
      kept.opts = { ...kept.opts, n: e.total };
      c.dirty();
      if (rec.eff.grow && opts.self) growHp(c, was);
    }
  }
  // урон самому заклинателю (Передача жизни, Создание гомункула): его ничем не уменьшить
  // расплата за «Исполнение желаний»: каждое заклинание ранит на 1к10 за круг, ничем не уменьшить
  const toll = rec.lvl > 0 && !surge && !c.viaAct?.item ? sh.changes.get('cast.hurts', {}, sh.hpOk) : [];
  for (const x of toll) {
    const e = c.dice(String(x.v).replace(/^1d/, `${slot}d`), { kind: 'dmg', of: x.src?.id ?? rec.id, tags: ['necro'], me: true, owner, more: { slot } });
    rolls.push(e.id);
    damage(c, { n: e.total });
    c.out.selfHurt = { n: e.total, roll: e.id, by: x.src?.id ?? rec.id, t: 'necro' };
  }
  if (rec.hurts) {
    const e = c.dice(rec.hurts.d, { kind: 'dmg', of: rec.id, tags: [rec.hurts.t], me: true, owner, more: { slot } });
    rolls.push(e.id);
    damage(c, { n: e.total });
    c.out.selfHurt = { n: e.total, roll: e.id, by: rec.id, t: rec.hurts.t };
    // цель получает хиты, вдвое больше отданных
    if (rec.hurts.give) {
      c.out.given = e.total * rec.hurts.give;
      if (allies.length) c.out.allyHeal = allies.map((id) => ({ ally: id, n: healAlly(c, id, c.out.given) }));
    }
  }
  if (rec.heal) {
    // Ученик жизни (heal.spell), Высшее исцеление (heal.max), Благословенный целитель (heal.back: лечишь другого — лечишься сам)
    const hctx = { spell: true, spellId: rec.id, cls: entry?.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
    // прибавка костью (лунный серп: +1к4) бросается вместе с лечением, числом — прибавляется к итогу
    const die = (/** @type {any} */ x) => DICE_V.test(String(x.v ?? ''));
    const sum = (/** @type {string} */ k) => sh.changes.get(k, hctx, sh.hpOk).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (die(x) ? 0 : x.v === undefined ? 1 : c.num(x.v, owner, { slot })), 0);
    const full = rollsHeal(rec.heal) ? fullFor(c, true) : null;
    const allMax = sh.changes.get('heal.max', hctx, sh.hpOk).length > 0 || (sh.healMax && opts.self && !allies.length) || (!!opts.full && !!full?.who.length);
    const e = c.dice([rec.heal, ...sh.changes.get('heal.spell', hctx, sh.hpOk).filter(die).map((/** @type {any} */ x) => x.v)].join(' + '), { kind: 'heal', of: rec.id, owner, more: { slot }, plus: sum('heal.spell') || undefined, max: allMax || undefined, reroll: rerollLow(sh, () => true, hctx), min: healLow(sh, hctx) });
    rolls.push(e.id);
    const toAlly = healWho(c, e, full, allMax || oneTold(c, rec, opts, allies, owner, slot, twin));
    if (opts.self) healBy(c, mineHp ?? mineOf(sh, e));
    if (rec.tgt?.share) shareOut(c, rec, allies, e.total, mineHp);
    else if (allies.length) c.out.allyHeal = allies.map((id) => ({ ally: id, n: healAlly(c, id, rec.healAll ? Infinity : toAlly(id)) }));
    healTo(e, opts.self ? c.out.healed ?? 0 : undefined, c.out.allyHeal);
    const back = sum('heal.back');
    if (back && (!opts.self || allies.length)) {
      healBy(c, back);
      c.out.healBack = back;
    }
  }
  // временные хиты: свои у заклинания или у выбранного варианта (Медвежья выносливость, Великое дерево)
  const thp = rec.thp ?? (opts.self || rec.range === 'self' || allies.length ? rec.eff?.pick?.find((/** @type {any} */ w) => w.id === opts.way)?.thp : undefined);
  if (thp) {
    const e = c.dice(String(thp), { kind: 'thp', of: rec.id, owner, more: { slot } });
    rolls.push(e.id);
    if (opts.self || rec.range === 'self') {
      // эффект держится на этих хитах (Доспех Агатиса, Псевдожизнь): прежние хиты его не обрывают; остались прежние — держать нечего.
      // Ради самого эффекта (холод Доспеха Агатиса) берут и меньшие
      const onTemp = [].concat(rec.eff?.end ?? []).includes(/** @type {never} */ ('temp-out'));
      const kept0 = c.out.kept;
      tempBy(c, mineHp ?? e.total, rec.eff?.temp ? rec.id : undefined, rec.id, onTemp && !!(rec.eff.acts || rec.eff.mods));
      const mine0 = onTemp && c.out.kept !== undefined && c.out.kept !== kept0 ? (st.act || []).find((/** @type {any} */ a) => a.id === rec.id && a.src === 'spell') : undefined;
      if (mine0) st.act = st.act.filter((/** @type {any} */ a) => a !== mine0);
    }
    if (rec.tgt?.share) shareOut(c, rec, allies, e.total, mineHp);
    else for (const id of allies) tempAlly(c, id, e.total);
  }
  // снимает состояния (Малое восстановление): с себя или с союзников
  if (rec.cure) {
    if (opts.self) c.out.cured = cureConds(c, rec.cure, rec.cureOne ? cureOne(c, rec, opts) : undefined);
    if (allies.length) c.out.allyCured = allies.map((id) => ({ ally: id, ids: cureAlly(c, id, (rec.cureOne && cureOne(c, rec, opts, id)) || rec.cure) }));
  }

  // умения, которые срабатывают сами при накладывании («Сердце шторма»)
  /** @type {string[]} */
  const auto = [];
  if (!surge) {
    for (const view of sh.acts) {
      const raw = rules.acts.get(view.id)?.a;
      if (!raw || raw.cost !== 'auto' || raw.hook === 'slot-keep' || !/** @type {string[]} */ ([]).concat(raw.when ?? []).includes('cast') || view.ok === false || !fits(raw.if)) continue;
      c.emit('use', { act: raw.id });
      for (const d of raw.dmg || []) {
        const t = Array.isArray(d.t) ? (d.t.includes(opts.type ?? oneType) ? (opts.type ?? oneType) : d.t.find((/** @type {string} */ x) => types.includes(x)) ?? d.t[0]) : c.subst()(d.t);
        rolls.push(c.dice(d.d, { kind: 'dmg', of: raw.id, tags: [t], owner: { cls: view.src?.cls } }).id);
      }
      // и эффект на себя (Адепт преобразования: скорость до конца хода, чем выше круг, тем больше)
      if (raw.eff) addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur, slot: slot || undefined, opts: { self: true } });
      auto.push(raw.id);
    }
  }

  if (group) foesApply(c, rec, group, rolls, spellCtx(rec, entry, slot));
  // что объявить мастеру: умения к этому урону и к любому заклинанию на существо (Гравитационный колодец)
  if (!ready) {
    sayDmg(c, rolls, spellCtx(rec, entry, slot), { foe: !!group });
    if (rec.atk || rec.save || (rec.tgt && rec.range !== 'self')) {
      const own = sh.changes.get('say.spell', spellCtx(rec, entry, slot), sh.hpOk).map((/** @type {any} */ m) => ({ n: m.src.n, v: m.v }));
      if (own.length) c.out.say = [...(c.out.say || []), ...own];
    }
  }

  // заклинание-удар (Громовой клинок, Клинок зелёного пламени): накладывание оплатило атаку оружием — она идёт без своей цены хода
  if (rec.grant && c.fight && !wait) {
    /** @type {any} */
    const u = (st.turn.used = st.turn.used || {});
    u.grant = { n: rec.grant.n, only: rec.grant.only, by: rec.id };
  }

  // заклинание умения обрывает само умение (Чтение мыслей → «Внушение» без ячейки)
  const done = (via === 'res' || via === 'free') && entry?.ends ? (st.act || []).find((/** @type {any} */ a) => a.id === entry.ends) : undefined;
  if (done) endAct(c, done);

  // эффекты, которые кончаются на заклинании (невидимость), и одноразовые изменения (следующее со спасброском, с уроном)
  endOn(c, 'cast', rec.id, idle);
  // заклинание вслух: спрятавшегося слышно; снятый голос (Неуловимое заклинание) не выдаёт
  if (rec.comp.includes('V') && !noComp.includes('V')) endOn(c, 'cast-voice', rec.id, idle);
  // заклинание, которое касается врага (Убежище кончается только на таком, эррата PHB)
  if (rec.save || rec.atk || rec.dmg || rec.later || rec.eff?.foe || rec.eff?.them) endOn(c, 'cast-foe', rec.id, idle);
  if (rec.save) {
    endOn(c, 'cast-save', undefined, idle);
    c.harm = true;
  }
  if (rec.dmg && !rec.atk) endOn(c, 'cast-dmg', undefined, idle);

  /** @type {any} */
  const out = { spell: rec.id, slot, via, rolls, ...(inner ? { inner } : {}), alter: alters.length ? alters.map(({ from, ...a }) => (a.k === 'protect' && typeof a.v === 'string' ? { ...a, v: c.num(a.v, owner, { slot }) } : a)) : undefined, dc: entry?.dc, save: rec.save?.ab };
  if (whose) out.cls = whose;
  if (auto.length) out.auto = auto;
  if (rec.grant && !wait) out.grant = { n: rec.grant.n, only: rec.grant.only };
  if (st.rays) out.rays = st.rays.n;
  if (twin || (rec.atk && two && opts.two)) out.twin = true;
  if (two) out.two = two.src?.n || '';
  // что изменилось сверх книжной записи: экран говорит это словами (engine/ui/tell.js)
  if (durMul !== 1) out.dur = dur;
  if (time !== rec.time) out.time = time;
  if (maxDmg) out.max = true;
  // волна дикой магии: после заклинания чародея бросают к20, или она приходит сама (surge.js)
  if (!surge && entry?.cls === 'sorcerer' && surgeAfter(c, rec, via === 'slot' || via === 'pact' || !!entry.pact)) out.surgeAsk = true;
  // подготовленное своё уже дало при накладывании: выпустить — не наложить снова
  if (!c.viaAct?.held) wardOnCast(c, rec, slot);
  c.out.cast = out;
}

/**
 * zone.hit {id, foe?, save?, type?}: урон своей области (Лунный луч, Духовные стражи, Облако кинжалов): существо вошло в неё
 * впервые за ход или начало там ход. Ячейка не тратится, ход тоже: круг — тот, которым наложено заклинание.
 * save 'ok' — спаслась: половина, если у заклинания «половина», иначе 0. foe с хитами — урон отнимается сам.
 * @param {Ctx} c @param {any} cmd
 */
export function zoneHit(c, cmd) {
  const st = c.st;
  const rec = c.rules.spells.get(cmd.id);
  const a = (st.act || []).find((/** @type {any} */ x) => x.id === cmd.id && x.src === 'spell');
  if (!rec || !a) c.no('none', 'Этой области сейчас нет. Сначала наложите заклинание', { go: 'cast' });
  if (!rec.zone) c.no('no-zone', `У «${rec.n}» нет урона области каждый ход`);
  if (cmd.save !== undefined && cmd.save !== 'ok' && cmd.save !== 'fail') c.no('bad', 'Отметьте, спаслась цель или провалила спасбросок');
  if (rec.save && cmd.save === undefined) c.no('need', 'Цель спаслась?', { need: { field: 'save', n: `Спасбросок ${rec.save.ab}`, from: ['fail', 'ok'] } });
  const sh = c.sheet();
  const entry = sh.spells.find((/** @type {any} */ s) => s.id === rec.id && (!a.opts?.cls || s.cls === a.opts.cls)) || sh.spells.find((/** @type {any} */ s) => s.id === rec.id) || { id: rec.id };
  const slot = a.slot ?? rec.lvl;
  /** @type {string[]} */
  const rolls = [];
  for (let k = 0; k < rec.dmg.length; k++) rolls.push(spellDamage(c, rec, entry, slot, { type: cmd.type ?? a.opts?.type }, 1, k, false, false, rolls).id);
  /** @type {Record<string, number>} */
  const by = {};
  let total = 0;
  for (const id of rolls) {
    const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
    if (!e) continue;
    const t = e.tags?.[0] ?? 'none';
    by[t] = (by[t] || 0) + e.total;
    total += e.total;
  }
  const ok = cmd.save === 'ok';
  // full — урон проходит и при успехе (Раскалённый металл): спасбросок решает остальное
  const none = ok && !rec.save?.half && !rec.save?.full;
  const half = ok && !rec.save?.full;
  c.emit('zone', { id: rec.id, ...(cmd.foe ? { foe: cmd.foe } : {}) });
  c.out.zone = { rolls, total: none ? 0 : half ? Math.floor(total / 2) : total, by, ...(rec.save ? { save: rec.save.ab, dc: entry.dc } : {}), ...(ok ? { saved: true } : {}) };
  if (cmd.foe !== undefined && !none) hurtFoe(c, cmd.foe, by, { half, through: throughOf(c.sheet(), (c.h.log || []).filter((/** @type {any} */ x) => rolls.includes(x.id)), spellCtx(rec, entry, a.slot ?? rec.lvl)) });
}

/**
 * Усиленное заклинание (Чародей, «Метамагия»): перебросить до n костей урона, новое выпавшее берётся всегда.
 * Бросает игрок «разумно»: кости с самым малым выпавшим из тех, что ниже среднего значения грани (среднее у кости
 * с d гранями — (d + 1) / 2; кость выше среднего перебрасывать невыгодно, «до» значит «не больше»). Кости всех
 * бросков урона этого заклинания считаются вместе (у Волшебной стрелы каждый дротик — свой бросок).
 * Игрок может выбрать кости сам (redice): номера костей по порядку, как они лежат на столе, считая только броски урона
 * самого заклинания (кость Сглаза к ним не относится). Не выбрал — берутся слабые, как описано выше.
 * @param {Ctx} c @param {string[]} ids номера бросков урона в журнале @param {number} n сколько костей не больше
 * @param {string} spell чей урон @param {any} [redice] выбранные кости
 * @returns {{n: number, max: number, ids: string[], add: Record<string, number>}} сколько перебросили, сколько можно было, какие броски поменялись и на сколько
 */
function empower(c, ids, n, spell, redice) {
  const log = c.h.log || [];
  const entries = ids.map((id) => log.find((/** @type {any} */ x) => x.id === id)).filter((/** @type {any} */ e) => e && e.of === spell);
  /** @type {{e: any, i: number, v: number, d: number, at: number}[]} */
  const all = [];
  for (const e of entries) e.dice.forEach((/** @type {any} */ x, /** @type {number} */ i) => all.push({ e, i, v: x.v, d: x.d, at: all.length }));
  let pool = all.filter((p) => p.v * 2 < p.d + 1).sort((a, b) => a.v / a.d - b.v / b.d).slice(0, n);
  if (redice !== undefined) {
    if (!Array.isArray(redice) || !redice.length || new Set(redice).size !== redice.length || redice.some((x) => !Number.isInteger(x) || !all[x])) c.no('bad', 'Выберите кубики, которые перебросить');
    if (redice.length > n) c.no('meta-many', `Перебросить можно не больше ${n}: столько даёт модификатор Харизмы`);
    pool = redice.map((/** @type {number} */ x) => all[x]);
  }
  // бросаются по порядку на столе: так окно бросков узнаёт, какое число какой кости досталось
  pool.sort((a, b) => a.at - b.at);
  /** @type {Set<any>} */
  const changed = new Set();
  for (const p of pool) {
    const old = p.e.dice[p.i];
    p.e.dice[p.i] = { d: old.d, v: rollDie(old.d, c.src), was: old.v };
    changed.add(p.e);
  }
  /** @type {Record<string, number>} */
  const add = {};
  for (const e of changed) {
    const was = e.total;
    e.re = (e.re || 0) + 1;
    e.total = Math.max(0, e.dice.reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (e.min && x.v < e.min ? e.min : x.v), 0) + e.mod);
    add[e.id] = e.total - was;
    c.emitRoll(e, true);
  }
  c.h.log = [...log];
  // на переброшенной кости выпало то, за что бросают ещё одну (Чародейский всплеск)
  const rec = c.rules.spells.get(spell);
  if (rec?.dmg?.some((/** @type {any} */ x) => x.more)) {
    const entry = c.sheet().spells.find((/** @type {any} */ s) => s.id === spell);
    // у каждой цели («Удвоенное заклинание») свой бросок и свой счёт добавленных костей: они лежат сразу за ним
    for (const [i, e] of entries.entries()) {
      if (e.extra) continue;
      const next = entries.findIndex((x, k) => k > i && !x.extra);
      const own = entries.slice(i, next < 0 ? undefined : next);
      for (const x of moreDice(c, rec, e, pool.filter((p) => own.includes(p.e)).map((p) => p.e.dice[p.i].v), own.slice(1), { entry })) {
        ids.push(x.id);
        (c.out.rays || []).find((/** @type {any} */ r) => r.rolls.includes(e.id))?.rolls.push(x.id);
        add[x.id] = x.total;
      }
    }
  }
  // и одинаковые числа, от которых снаряд скачет дальше, считаются заново
  if (changed.size && entries.length === 1 && rec?.dmg?.some((/** @type {any} */ x) => x.leap)) leapDice(c, rec, entries[0], c.sheet().spells.find((/** @type {any} */ s) => s.id === spell), castSlot(c, rec));
  return { n: pool.length, max: n, ids: [...changed].map((e) => e.id), add };
}

/**
 * Усиленное заклинание к урону кнопки заклинания: единица и переброс, как при накладывании.
 * @param {Ctx} c @param {string[]} rolls @param {string} of чей урон @param {number|undefined} slot @param {any} [redice]
 */
function empowerAct(c, rolls, of, slot, redice) {
  const view = c.sheet().acts.find((/** @type {any} */ a) => a.id === 'mm-empowered');
  const raw = view && c.rules.acts.get(view.id)?.a;
  if (!raw) c.no('none', 'Такого варианта метамагии у героя нет');
  pay(c, raw.pay, { owner: { cls: view.src?.cls }, opts: { slot }, name: raw.id });
  c.emit('use', { act: raw.id });
  const al = (raw.alter || []).find((/** @type {any} */ a) => a.k === 'dmg.reroll');
  c.out.empowered = empower(c, rolls, Number(safeNum(c, al.v)) || 1, of, redice);
}

/** Круг, которым заклинание с атакой наложено в последний раз. @param {Ctx} c @param {any} rec @returns {number} */
const castSlot = (c, rec) => [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack' && x.of === rec?.id)?.slot ?? rec?.lvl;

/** Урон следующего заклинания по максимуму (строка волны дикой магии) действует сейчас. @param {Ctx} c */
function maxDmgOn(c) {
  return (c.st.act || []).some((/** @type {any} */ a) => (actRec(c.rules, a)?.eff?.alter || []).some((/** @type {any} */ al) => al.k === 'dmg.max'));
}

/**
 * Усиленное заклинание к урону атаки заклинанием: после того как брошены все кости этого шага — и всех попавших лучей
 * сразу (раньше доставалось только первому лучу: выпало на нём высоко — единица уходила, а не менялось ничего).
 * Суммы шага поправляются на разницу. @param {Ctx} c @param {any} cmd @param {any} row @param {boolean} max урон по максимуму
 */
function empowerShot(c, cmd, row, max) {
  const view = c.sheet().acts.find((/** @type {any} */ a) => a.id === 'mm-empowered');
  const raw = view && c.rules.acts.get(view.id)?.a;
  if (!raw) c.no('none', 'Такого варианта метамагии у героя нет');
  if (max) c.no('meta-max', 'Урон и так по максимуму: перебрасывать нечего');
  const slot = cmd.slot ?? castSlot(c, c.rules.spells.get(row.with));
  const al = (raw.alter || []).find((/** @type {any} */ a) => a.k === 'dmg.reroll');
  // лучи по очереди: единица и запас костей одни на всё заклинание (Sage Advice: по одной на каждый из трёх лучей или
  // две и одна), у следующего луча остаётся то, что не перебросили у прошлых
  const was = cmd.from > 0 && c.st.emp?.spell === row.with ? c.st.emp.left : undefined;
  if (was === 0) c.no('meta-many', 'Все кости Усиленного заклинания уже переброшены у прошлых лучей: запас один на всё заклинание');
  if (was === undefined) {
    pay(c, raw.pay, { owner: { cls: view.src?.cls }, opts: { slot }, name: raw.id });
    c.emit('use', { act: raw.id });
  }
  const n = was ?? (Number(safeNum(c, al.v)) || 1);
  const r = (c.out.empowered = empower(c, c.out.dmg || [], n, row.with, cmd.redice));
  c.st.emp = { spell: row.with, left: n - r.n };
  c.dirty();
  for (const [id, d] of Object.entries(r.add)) {
    const t = (c.h.log || []).find((/** @type {any} */ e) => e.id === id)?.tags?.[0];
    const ray = (c.out.rays || []).find((/** @type {any} */ x) => x.rolls.includes(id));
    for (const sum of [c.out.sum, ray]) {
      if (!sum) continue;
      sum.total += d;
      if (t && sum.by) sum.by[t] = (sum.by[t] || 0) + d;
    }
  }
}

/**
 * Годится ли заклинание для «Удвоенного заклинания» этим кругом ячейки: дальность не «на себя» и на этом круге
 * заклинание не может нацелиться больше чем на одно существо (Sage Advice). Лучи и дротики (rep) — больше одного
 * нельзя: Палящий луч, Волшебная стрела, Мистический заряд с 5 уровня. Целей больше с кругом («Удержание личности»:
 * на 3 круге уже две) — только базовый круг. Чего по полям не видно (цель — предмет, призыв; цели словами), решает
 * поле twin из rules/…/spells/twin.js.
 * @param {Ctx} c @param {any} rec @param {number} slot @param {any} owner
 */
export function twinOk(c, rec, slot, owner) {
  if (rec.twin !== undefined) return rec.twin && twinCount(c, rec.rep ?? 1, slot, owner) === 1 && twinCount(c, rec.tgt?.n ?? 1, slot, owner) === 1;
  if (rec.range === 'self' || rec.area) return false;
  if (rec.rep !== undefined && twinCount(c, rec.rep, slot, owner) !== 1) return false;
  return rec.tgt?.n === undefined || twinCount(c, rec.tgt.n, slot, owner) === 1;
}

/**
 * Эффект ложится на выбранную цель, и ею может быть сам герой: тогда при накладывании спрашивается «на себя или нет»
 * (opts.self). Заклинание — если в tgt не сказано «только другие» (self: false); умение — только если в tgt прямо
 * сказано, что можно и на себя (self: true): у умений «одно существо» обычно значит другое существо или врага.
 * Не спрашивается: «только на себя», облик (свой вопрос), вариант на выбор у заклинания (свой вопрос), эффект на враге
 * или цели (foe, them, hit), область, спасбросок, атака.
 * Лечение, временные хиты и снятие недуга спрашивают и без своего эффекта, и когда цели стоят в области: иначе хиты уходят
 * «кому-то», а герой, который лечил себя, остаётся раненым.
 * @param {any} rec @param {boolean} spell
 */
export function mayBeSelf(rec, spell) {
  // лечение, временные хиты и снятие недуга: польза целая и без своего эффекта (Лечение ран, Малое восстановление)
  if (helps(rec) && !rec.form && (spell ? rec.range !== 'self' && rec.tgt && !rec.save && !rec.atk && !rec.eff?.pick : true)) return spell ? rec.tgt.self !== false && rec.tgt.self !== 'only' : rec.tgt?.self === true;
  // своего эффекта нет, но есть эффект цели (Защита от зла и добра, Свобода перемещения): тоже спросить, на кого
  const e = rec?.eff || (spell ? rec?.on?.eff || (rec?.on?.keep && rec.on) : undefined);
  if (!e || e.foe || e.them || e.hit || (spell && e.pick) || e.caster || rec.form) return false;
  if (rec.range === 'self' || !rec.tgt || rec.area || rec.save || rec.atk) return false;
  return spell ? rec.tgt.self !== false && rec.tgt.self !== 'only' : rec.tgt.self === true;
}

/**
 * Вопрос «на кого»: одна цель — «На себя / На другое существо», несколько — «Вы среди целей / Только другие».
 * @param {Ctx} c @param {any} rec @param {any} owner @param {number} slot @param {string} field куда ответ
 * @param {number} [twin] ещё целей от «Удвоенного заклинания»
 */
function selfNeed(c, rec, owner, slot, field, twin = 0, spell = true) {
  const n = twin ? 1 + twin : rec.tgt?.n === undefined ? 1 : twinCount(c, rec.tgt.n, slot, owner);
  /** @type {any} */
  const need = { field, n: 'На кого', from: [true, false] };
  if (rec.endSpell) need.words = { true: 'С себя', false: 'С другого' };
  else if (rec.on?.whom) need.words = { true: 'Мне', false: 'Другому' };
  else if (n !== 1 || rec.tgt?.many) need.words = { true: 'Вы среди целей', false: 'Только другие' };
  else if (rec.heal !== undefined) {
    need.words = { true: 'Себя', false: 'Другого' };
    // кому-то это лечение идёт по максимуму (Круг смертности, Маяк надежды): третий ответ
    const full = rollsHeal(rec.heal) && !c.sheet().changes.get('heal.max', { spell }, c.sheet().hpOk).length ? fullFor(c, spell) : null;
    if (full?.who.length) {
      need.from.push('full');
      need.words.full = fullWord(c, full);
    }
  }
  else if (helps(rec) && !rec.eff) need.words = { true: 'Мне', false: 'Другому' };
  return { need };
}

/**
 * Что объявить мастеру вместе с этим уроном: умения со словами (say.dmg: Громовой удар) и урон, который не смягчается
 * сопротивлением (ignore.res), если цель не отмечена на «Поле боя» — там его считает само ядро. Кладёт в out.say.
 * @param {Ctx} c @param {string[]} ids броски @param {any} ctx какой это бросок @param {{own?: string, foe?: any}} [o] own — вид урона самого удара
 */
function sayDmg(c, ids, ctx, o = {}) {
  const sh = c.sheet();
  /** @type {any[]} */
  const say = c.out.say || [];
  const put = (/** @type {any} */ x) => { if (!say.some((y) => y.n === x.n && y.v === x.v && y.res === x.res)) say.push(x); };
  for (const id of ids) {
    const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
    const t = e?.kind === 'dmg' && !e.me ? e.tags?.[0] ?? o.own : undefined;
    if (!t) continue;
    const at = { ...ctx, type: [t], with: e.of ?? ctx.with };
    for (const m of sh.changes.get('say.dmg', at, sh.hpOk)) put({ n: m.src.n, v: m.v });
    if (!o.foe) for (const m of sh.changes.get(`ignore.res.${t}`, at, sh.hpOk)) put({ n: m.src.n, res: t });
  }
  if (say.length) c.out.say = say;
}

/** Призванные на столе, которых может вылечить это дело (tgt.kin): 'one' — зверь или фея, 'all' — все. @param {Ctx} c @param {any} rec */
function kinOf(c, rec) {
  const all = /** @type {any[]} */ (c.sheet().sum);
  // двух одинаковых волков различают по счёту
  const named = all.map((s, i) => ({ ...s, n: all.filter((x) => x.n === s.n).length > 1 ? `${s.n} ${all.slice(0, i + 1).filter((x) => x.n === s.n).length}` : s.n }));
  return named.filter((s) => (s.hp?.cur ?? 0) < (s.hp?.max ?? 0) && (rec.tgt.kin === 'all' || ['beast', 'fey'].includes(s.type)));
}

/**
 * Прежде чем спросить «на кого», проверить, можно ли это дело вообще: запас потрачен или действие уже ушло — отказ сразу,
 * а не после ответа. Дело делается начерно (черновик c выбрасывается вместе с вопросом), случайность не тратится.
 * @param {Ctx} c @param {() => void} go
 */
function mayDo(c, go) {
  c.src = () => 0;
  try {
    go();
  } catch (err) {
    if (!(err instanceof Refuse) || err.code !== 'need') throw err;
  }
}

/**
 * Цель одна, и кто она, уже сказано: себя, другого, «у кого 0 хитов» или записанный союзник. Напоминать о максимуме незачем.
 * @param {Ctx} c @param {any} rec @param {any} opts @param {string[]} allies @param {any} owner @param {number} slot @param {number} [twin]
 */
function oneTold(c, rec, opts, allies, owner, slot, twin = 0) {
  if (twin || rec.area || rec.tgt?.many || rec.tgt?.share || (rec.tgt?.n !== undefined && twinCount(c, rec.tgt.n, slot, owner) !== 1)) return false;
  return opts.self !== undefined || allies.length > 0;
}

/**
 * Кому лечение идёт по максимуму, хотя кости брошены как обычно: союзнику — сразу верное число, о прочих — слова (out.healFull).
 * @param {Ctx} c @param {any} e бросок лечения @param {ReturnType<typeof fullFor>|null} full @param {boolean} all уже всё по максимуму
 * @returns {(id: string) => number} сколько получает союзник
 */
function healWho(c, e, full, all) {
  const top = topOfRoll(e);
  if (full?.who.length && !all && top > e.total) c.out.healFull = { n: top, who: full.who };
  return (id) => (full?.allies.has(id) ? top : e.total);
}

/** Ниже какого числа кость лечения заклинанием не считается (heal.die.min); undefined — нет такого. @param {any} sh @param {any} ctx */
const healLow = (sh, ctx) => Math.max(0, ...sh.changes.get('heal.die.min', ctx, sh.hpOk).map((/** @type {any} */ x) => sh.valueOf(x))) || undefined;

/** До какого числа перебрасывается выпавшее на кости лечения (heal.reroll); undefined — не перебрасывается. @param {any} sh @param {(x: any) => boolean} mine чьё умение годится @param {any} [ctx] */
const rerollLow = (sh, mine, ctx) => Math.max(0, ...sh.changes.get('heal.reroll', ctx, sh.hpOk).filter(mine).map((/** @type {any} */ x) => sh.valueOf(x))) || undefined;

/** Даёт хиты, временные хиты, снимает недуг или чужое заклинание. @param {any} rec */
export const helps = (rec) => rec?.heal !== undefined || rec?.thp !== undefined || rec?.cure !== undefined || !!rec?.endSpell;

/** Слова вопроса «на кого». @param {any} rec @returns {string|undefined} */
const whomAsk = (rec) => rec.on?.whom || rec.tgt?.ask || (rec.heal !== undefined ? 'Кого лечите?' : rec.eff ? undefined : rec.thp !== undefined ? 'Кому временные хиты?' : rec.cure ? 'Кому помогаете?' : undefined);

/** Область со спасброском, которая снимает недуг (Умиротворение): спрашивать о себе есть смысл, только когда недуг на герое. @param {Ctx} c @param {any} rec */
const areaCure = (c, rec) => !!(rec.cure && rec.save && rec.area) && cureList(c.st, rec.cure).length > 0;

/** Сколько хитов может добрать сам герой (в облике — облик); half — только до половины максимума. @param {Ctx} c @param {boolean} [half] */
function selfRoom(c, half) {
  const st = c.st, sh = c.sheet();
  const b = st.form?.hp && sh.form && !sh.form.missing && !formThp(c) ? { cur: st.form.hp.cur, max: sh.form.hp.max } : { cur: st.hp.cur, max: sh.hp.max };
  return (half ? Math.floor(b.max / 2) : b.max) - b.cur;
}

/**
 * Общий запас (tgt.share: Сохранение жизни, Заводная кавалькада, Вдохновляющая кара): сколько из него берёт сам герой.
 * Себя среди целей нет — undefined; добирать нечего — 0 без вопроса; иначе ответ opts.mine.
 * @param {Ctx} c @param {any} rec @param {any} opts @param {number} total весь запас (у броска — самое большее) @param {number} room
 * @param {string} field куда ответ @param {(n: number) => void} again то же дело с ответом: можно ли его вообще @returns {number|undefined}
 */
function shareMine(c, rec, opts, total, room, field, again) {
  if (!opts.self) return undefined;
  const top = Math.max(0, Math.min(total, room));
  if (!top) return 0;
  if (!Number.isInteger(opts.mine)) {
    mayDo(c, () => again(top));
    const what = rec.heal !== undefined ? 'хитов' : 'временных хитов';
    c.no('need', DICE_V.test(String(rec.heal ?? rec.thp)) ? `Сколько ${what} взять себе? Не больше, чем выпадет` : `Сколько ${what} взять себе? Всего ${total}`, { need: { field, n: 'Сколько себе', take: true, from: range(1, top) } });
  }
  if (opts.mine < 1 || opts.mine > top) c.no('bad', `Себе можно взять от 1 до ${top}`);
  return opts.mine;
}

/**
 * Остаток общего запаса — союзникам по порядку, каждому сколько ему не хватает; что осталось, игрок раздаёт вслух (out.share).
 * @param {Ctx} c @param {any} rec @param {string[]} allies @param {number} total @param {number} [mine] сколько взял герой
 */
function shareOut(c, rec, allies, total, mine = 0) {
  let left = Math.max(0, total - mine);
  /** @type {any[]} */
  const got = [];
  for (const id of allies) {
    const hp = allyGet(c, id).hp;
    const want = !hp ? 0 : rec.thp !== undefined ? Math.max(0, Math.floor(total / (allies.length + (mine ? 1 : 0)))) : (rec.healHalf ? Math.floor(hp.max / 2) : hp.max) - hp.cur;
    const n = Math.max(0, Math.min(left, want));
    if (n && rec.thp !== undefined) tempAlly(c, id, n);
    if (rec.thp === undefined) got.push({ ally: id, n: n ? healAlly(c, id, n) : 0 });
    left -= n;
  }
  if (got.length) c.out.allyHeal = got;
  c.out.share = { total, mine, left, thp: rec.thp !== undefined || undefined };
}

/**
 * Заклинание ложится на одно оружие (eff.weapon: Магическое оружие, Дубинка): на какое. Одно своё подходящее — само; больше
 * или можно и на чужое (other) — вопрос uid. not: 'magic' — только немагическое (PHB, «Магическое оружие», «Стихийное оружие»).
 * @param {Ctx} c @param {any} rec @param {any} opts @param {string} field куда ответ @returns {string|undefined} uid или 'other'
 */
function weaponPick(c, rec, opts, field) {
  const w = rec.eff.weapon;
  const list = (c.h.bag?.items || []).filter((/** @type {any} */ x) => {
    if (!['main', 'off', 'both'].includes(x.eq)) return false;
    const it = c.rules.items.get(x.id ?? x.base);
    const of = it?.base?.of;
    const base = [x.id, x.base, ...(Array.isArray(of) && of.length === 1 ? of : [])];
    if (!it?.weapon && !base.some((/** @type {any} */ id) => c.rules.items.get(id)?.weapon)) return false;
    if (w.only && !base.some((/** @type {any} */ id) => w.only.includes(id))) return false;
    if (w.prop && ![it, ...base.map((/** @type {any} */ id) => c.rules.items.get(id))].some((/** @type {any} */ y) => (y?.weapon?.props || []).includes(w.prop))) return false;
    if (w.not === 'bonus' && (it?.mods || []).some((/** @type {any} */ m) => m.k === 'atk.weapon' || m.k === 'dmg.weapon')) return false;
    // без «двуручного» (Воин проклятий)
    if (w.not === 'two-handed' && [it, ...base.map((/** @type {any} */ id) => c.rules.items.get(id))].some((/** @type {any} */ y) => (y?.weapon?.props || []).includes('two-handed'))) return false;
    // только выбранное: оружие кэнсэя (monk.weapon.<id> даёт сам выбор)
    if (w.mine && !base.some((/** @type {any} */ id) => c.sheet().changes.byKey.has(`${w.mine}.${id}`))) return false;
    return !(w.not === 'magic' && it?.magic);
  });
  const uids = list.map((/** @type {any} */ x) => x.uid);
  // оружие, которое герой создаёт в руке (eff.weapon.make, «Договор клинка»): какое — выбирает сам; волшебное в руке
  // становится оружием договора ритуалом, не исчезая
  if (w.make) {
    const kinds = madeKinds(c, w.make);
    if (kinds.includes(opts.uid)) return opts.uid;
    const mine = list.filter((/** @type {any} */ x) => c.rules.items.get(x.id)?.magic);
    if (opts.uid === undefined) {
      c.no('need', `«${rec.n}»: какое оружие?`, { need: { field, n: 'Оружие', from: [...mine.map((/** @type {any} */ x) => x.uid), ...kinds],
        words: { ...Object.fromEntries(Object.entries(weaponWords(c, mine)).map(([k, v]) => [k, `${v}: ваше, ритуалом за час`])), ...Object.fromEntries(kinds.map((id) => [id, c.rules.items.get(id)?.n])) } } });
    }
  }
  if (opts.uid !== undefined) {
    if (uids.includes(opts.uid) || (w.other && opts.uid === 'other')) return opts.uid;
    c.no('need-weapon', `«${rec.n}» на это оружие не ложится${w.not === 'magic' ? ': нужно обычное, не волшебное' : w.not === 'bonus' ? ': у него уже есть своя прибавка' : ''}. Возьмите подходящее в руку в «Экипировке»`, { go: 'item.wear' });
  }
  if (!w.other) return uids.length > 1 ? c.no('need', `«${rec.n}»: на какое оружие?`, { need: { field, n: 'Оружие', from: uids, words: weaponWords(c, list) } }) : uids[0];
  const kind = w.not === 'magic' ? 'обычное (не волшебное) оружие' : 'оружие';
  c.no('need', uids.length ? `«${rec.n}» ложится на одно ${kind}. На какое?` : `«${rec.n}» ложится на ${kind}, а в руках у вас такого нет. Возьмите его в «Экипировке» или выберите оружие другого существа`,
    { need: { field, n: 'Оружие', from: [...uids, 'other'], words: { ...weaponWords(c, list), other: 'Оружие другого существа' } } });
}

/** Какое оружие можно создать (eff.weapon.make): обычное рукопашное, а с воззванием из also и то, что названо там. @param {Ctx} c @param {any} make @returns {string[]} */
function madeKinds(c, make) {
  const melee = [...c.rules.items.values()].filter((/** @type {any} */ x) => x.cat === 'weapon' && !x.magic && x.book === 'phb' && x.weapon?.range === make.range);
  const more = make.also && c.sheet().feats.some((/** @type {any} */ f) => f.id === make.also.own) ? make.also.ids : [];
  return [...melee.map((/** @type {any} */ x) => x.id), ...more].sort((a, b) => String(c.rules.items.get(a)?.n).localeCompare(String(c.rules.items.get(b)?.n), 'ru'));
}

/** Созданное оружие появляется в руке (двуручное — в обеих) и исчезает вместе с эффектом (life.copyOut). @param {Ctx} c @param {any} rec @param {string} id @returns {string} uid */
function makeIn(c, rec, id) {
  copyOut(c, rec.id);
  const said = c.out.uid;
  itemAdd(c, { id }, true); // созданное уйдёт вместе с эффектом: в стопку к своим не ложится
  const { uid } = c.out;
  c.out.uid = said;
  c.h.bag.items.find((/** @type {any} */ x) => x.uid === uid).via = rec.id;
  itemWear(c, { uid, slot: (c.rules.items.get(id)?.weapon?.props || []).includes('two-handed') ? 'both' : 'main' });
  return uid;
}

/**
 * Вливание «Копия волшебной вещи» (eff.gives): вещь появляется в сумке и пропадает вместе с эффектом (life.copyOut).
 * Нужна настройка — в момент вливания герой настроен сразу, если место есть (TCE, «Вливание»). Прежняя копия исчезает.
 * Вещь поверх обычной (Сверкающий доспех, Осенённый луной меч) ждёт ответа, из чего она: без основы у неё нет ни урона, ни КД (ОЩ-142).
 * @param {Ctx} c @param {any} rec @param {string} [base]
 */
function copyIn(c, rec, base) {
  const item = c.rules.items.get(rec.eff.gives);
  const from = basesOf(c.rules, item);
  if (base === undefined && from.length > 1 && ['weapon', 'armor', 'ammo'].includes(item.base.cat)) {
    c.no('need', `«${item.n}»: из чего она?`, { need: { field: 'base', n: /** @type {Record<string, string>} */ ({ armor: 'Какой доспех', ammo: 'Какие боеприпасы' })[item.base.cat] || 'Какое оружие', from, words: Object.fromEntries(from.map((id) => [id, c.rules.items.get(id).n])) } });
  }
  copyOut(c, rec.id);
  itemAdd(c, { id: item.id, ...(base !== undefined ? { base } : {}) }, true);
  const it = c.h.bag.items.find((/** @type {any} */ x) => x.uid === c.out.uid);
  it.via = rec.id;
  if (c.rules.items.get(it.id)?.magic?.attune && attunedCount(c.h, c.rules) < Math.max(3, c.sheet().x?.attune ?? 0)) it.att = true;
  c.dirty();
}

/** Заклинание, из которого достают вещь (give.same): оно помнит, какую выбрали первой. @param {Ctx} c @param {any} a */
const giveHome = (c, a) => (c.st.act || []).find((/** @type {any} */ x) => actRec(c.rules, x)?.eff?.acts?.some((/** @type {any} */ y) => y.id === a.id));

/**
 * Что герой может сделать сейчас: с give.by — только тем инструментом, который у него в сумке и которым он владеет.
 * @param {Ctx} c @param {any} a @returns {string[]}
 */
function giveFrom(c, a) {
  if (!a.give.by) return a.give.from;
  const tools = Object.keys(a.give.by).filter((t) => c.sheet().prof?.tools?.includes(t));
  const mine = tools.filter((t) => (c.h.bag?.items || []).some((/** @type {any} */ x) => x.id === t || x.base === t));
  if (!mine.length) c.no('no-item', `Нужны инструменты, которыми вы владеете: ${tools.map((t) => c.rules.items.get(t)?.n.toLowerCase()).join(', ') || 'инструменты ремесленника'}. Положите их в сумку в «Предметах»`, { go: 'bag' });
  return mine.flatMap((t) => a.give.by[t]);
}

/**
 * На какие обычные вещи сумки может лечь сила (give.onto): только если у новой вещи есть основа (оружие, доспех, щит);
 * плащ и сапоги в сумку обычно не пишут, их не спрашиваем. give.only — ещё условие к оружию (двуручное рукопашное).
 * @param {Ctx} c @param {any} a @param {any} opts @returns {{id: string, list: any[]}|null}
 */
function giveOn(c, a, opts) {
  if (!a.give.onto) return null;
  const id = a.give.from.length > 1 ? opts.give : a.give.from[0];
  const rec = c.rules.items.get(id);
  if (!rec?.base) return null;
  const fits = (/** @type {any} */ b) => !b?.magic && (b?.cat !== 'weapon' || a.give.onto !== 'two-handed' || (b.weapon?.range === 'melee' && b.weapon.props?.includes('two-handed')));
  return { id, list: (c.h.bag?.items || []).filter((/** @type {any} */ x) => x.id !== undefined && !x.hid && baseFits(c.rules, rec, x.id) && fits(c.rules.items.get(x.id))) };
}

/** Имена оружия для вопроса. @param {Ctx} c @param {any[]} list @returns {Record<string, string>} */
function weaponWords(c, list) {
  return Object.fromEntries(list.map((x) => [x.uid, `${x.name || c.rules.items.get(x.id ?? x.base)?.n || 'Оружие'}${x.eq === 'off' ? ' (вторая рука)' : ''}`]));
}

/** Дело всегда достаётся и самому герою: только ему ('only') или ему вместе с другими ('also': Аура бури). @param {any} rec */
const ownTgt = (rec) => rec.tgt?.self === 'only' || rec.tgt?.self === 'also';

/** Самое большее, что даст формула (кости — их число на число граней). @param {Ctx} c @param {any} f @param {any} owner */
function topOf(c, f, owner) {
  return c.num(String(f).replace(/(\d+)d(\d+)/g, (_, /** @type {string} */ n, /** @type {string} */ d) => String(Number(n) * Number(d))), owner);
}

/** Число целей или лучей на этом круге (tgt.n, rep); не посчиталось — NaN. @param {Ctx} c @param {number|string} f @param {number} slot @param {any} owner */
function twinCount(c, f, slot, owner) {
  if (typeof f === 'number') return f;
  try {
    const n = c.num(f, owner, { slot });
    return typeof n === 'number' ? n : NaN;
  } catch {
    return NaN;
  }
}

/** Сколько целей у заклинания или умения (tgt.n, формула с кругом ячейки); не задано — без предела. @param {Ctx} c @param {any} rec @param {any} owner @param {any} more */
function tgtCap(c, rec, owner, more) {
  if (rec.tgt?.n === undefined) return undefined;
  try {
    const n = c.num(rec.tgt.n, owner, more);
    return typeof n === 'number' && n > 0 ? n : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Умение «заклинание на одну цель берёт две в 5 футах друг от друга» (spell.two: Жнец, «Лунный огонь», «Усиленное очарование»),
 * которое подходит к этому заклинанию; нет такого — undefined.
 * @param {any} sh @param {any} rec @param {string|undefined} cls чьё заклинание @param {number} slot @param {number|undefined} [cap] предел целей по записи
 */
export function twoBy(sh, rec, cls, slot, cap = typeof rec.tgt?.n === 'number' ? rec.tgt.n : undefined) {
  if (rec.area || rec.range === 'self' || (cap !== undefined && cap !== 1) || rec.rep !== undefined || rec.twin === false) return undefined;
  const ctx = { spell: true, spellId: rec.id, cls, lvl: rec.lvl ? slot : 0, school: rec.school };
  return sh.changes.get('spell.two', ctx, sh.hpOk)[0];
}

/**
 * Чьими числами считать наложенное: класса или самой черты. Заклинание черты взято на уровне какого-то класса (entry.cls), но
 * характеристику для него назвала черта (entry.lent): «Лечение ран» волшебника из «Посвящённого в магию» лечит Мудростью.
 * @param {any} entry запись sheet.spells @returns {{cls?: string, ab?: string}}
 */
export const spellOwner = (entry) => ({ cls: entry?.cls, ...(entry?.ab && (entry.lent || !entry.cls) ? { ab: entry.ab } : {}) });
/** Заклинание для слов «бросок» (cls:, lvl:, school:). @param {any} rec @param {any} entry @param {number} slot @returns {import('./mods.js').RollCtx} */
const spellCtx = (rec, entry, slot) => ({ spell: true, spellId: rec.id, cls: entry?.cls, lvl: rec.lvl ? slot : 0, school: rec.school });

/** Число из формулы метамагии; не вышло — строка как есть. @param {Ctx} c @param {string} f */
function safeNum(c, f) {
  try {
    return c.num(f);
  } catch {
    return f;
  }
}

/**
 * Что «есть» у заклинания для слов has:… (метамагия, умения «при накладывании», изменения от эффектов). По книге:
 *   save  — заклинание заставляет существо делать спасбросок: сразу (save) или позже, пока оно действует (saveLater);
 *   atk, dmg, heal, conc — бросок атаки заклинанием, бросок урона, лечение, концентрация;
 *   touch — дальность «касание»;
 *   range — дальность числом от 5 футов (футы или мили). «На себя», «в пределах видимости», «неограниченная» и «особая»
 *           дальностью в футах не считаются: удваивать нечего (Далёкое заклинание);
 *   dur   — длительность от 1 минуты и меньше суток: именно её удваивает «Продлённое заклинание» (не больше 24 часов).
 *           Раунды, «мгновенно», «пока не рассеется», «особая» и от 24 часов — нет: продлевать нечего;
 *   vs    — есть словесный или жестовый компонент (его убирает «Неуловимое заклинание»).
 * Слово one-target («Удвоенное заклинание») зависит от круга ячейки и добавляется в cast.
 * @param {any} rec заклинание @returns {Set<string>}
 */
export function spellHas(rec) {
  const has = new Set();
  if (rec.save || rec.saveLater || rec.later?.save) has.add('save');
  if (rec.atk) has.add('atk');
  if (rec.dmg) has.add('dmg');
  if (rec.heal) has.add('heal');
  if (rec.conc) has.add('conc');
  if (rec.range === 'touch') has.add('touch');
  if ((typeof rec.range === 'number' && rec.range >= 5) || /^\d+ mi$/.test(String(rec.range))) has.add('range');
  // «мгновенно или 1 час» (Лепка земли): срок у длящегося варианта
  const secs = durSecs(rec.dur === 'special' && rec.eff?.many ? rec.eff.dur : rec.dur);
  if (secs !== null && secs >= 60 && secs < 86400) has.add('dur');
  if (/[VS]/.test(rec.comp || '')) has.add('vs');
  if ((rec.comp || '').includes('V')) has.add('voice');
  return has;
}

/**
 * Подходит ли условие к накладываемому заклинанию (метамагия, умения «при накладывании», изменения от эффектов):
 * has:save, time:action, type:fire|cold, lvl:1 (круг не ниже), school:…, cls:…, mode:фаза=…, turn:own.
 * Условия, которые ядро не знает (освещение, цель), не мешают — их показывает экран.
 * @param {Ctx} c @param {string} cond @param {any} rec @param {Set<any>} has @param {string} time @param {number} slot
 */
/**
 * Использование умения «к заклинанию» (opts.with) с запасом раз: тратит раз или, у Перегрузки, ранит героя.
 * @param {Ctx} c @param {any} sh @param {any} raw @param {any} view @param {number} slot
 */
function useWith(c, sh, raw, view, slot) {
  const st = c.st;
  const k = st.res?.[raw.id] || 0;
  const r = sh.res[raw.id];
  // Перегрузка: первый раз до долгого отдыха бесплатно, дальше можно, но каждый раз — некротический урон себе,
  // 2к12 за круг заклинания во второй раз и на 1к12 за круг больше в каждый следующий; сопротивление не уменьшает
  if (raw.hook === 'overchannel' && k >= 1) {
    const e = c.dice(`${(k + 1) * slot}d12`, { kind: 'dmg', of: raw.id, tags: ['necro'], owner: { cls: view.src?.cls } });
    damage(c, { n: e.total });
    c.out.selfHurt = { n: e.total, roll: e.id, by: raw.id };
  } else if (!r || r.left <= 0) {
    c.no('used', `«${raw.n ?? view.src?.n ?? raw.id}» уже использовано${backText(r?.on ?? raw.use.on)}`, { go: onGo(r?.on ?? raw.use.on) });
  }
  st.res = { ...(st.res || {}), [raw.id]: k + 1 };
  c.emit('res.spend', { res: raw.id, n: 1 });
}

/** @param {Ctx} c @param {string} cond @param {any} rec @param {Set<string>} has @param {string} time @param {number} slot @param {any} [entry] запись заклинания у героя (каким классом накладывает) @param {boolean} [slotted] на заклинание потрачена ячейка */
function castFits(c, cond, rec, has, time, slot, entry, slotted) {
  return cond.split(' & ').every((raw) => {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const [key, val = ''] = (neg ? t.slice(1) : t).split(':');
    const vals = c.subst()(val).split('|');
    let ok = true;
    if (key === 'has') ok = vals.some((v) => has.has(v));
    else if (key === 'time') ok = vals.includes(time);
    else if (key === 'type') {
      const ts = (rec.dmg || []).flatMap((/** @type {any} */ d) => (Array.isArray(d.t) ? d.t : [d.t]));
      ok = ts.length > 0 && ts.some((/** @type {string} */ x) => vals.includes(x));
    // круг — тот, которым накладывают: заклинание 5 круга ячейкой 6 круга — уже заклинание 6 круга («Перегрузка»: 1–5 круг)
    } else if (key === 'lvl') ok = (rec.lvl ? Math.max(rec.lvl, Number(slot) || 0) : 0) >= Number(vals[0]);
    else if (key === 'school') ok = vals.includes(rec.school);
    // «заклинание волшебника» — то, что герой накладывает как заклинание этого класса (а не «есть в списке класса»):
    // у чародея-волшебника Огненный шар чародея «Перегрузку» не получает. Класс неизвестен (вещь, раса) — по списку
    else if (key === 'cls') ok = entry?.cls ? vals.includes(entry.cls) : !entry && rec.lists.some((/** @type {string} */ x) => vals.includes(x));
    else if (key === 'mode') {
      const [m, o] = val.split('=');
      ok = c.st.modes?.[m] === o;
    } else if (key === 'spell') ok = !vals[0] || vals.includes(rec.id);
    else if (key === 'pay') ok = vals.includes('slot') && !!slotted;
    else if (key === 'turn') ok = c.fight ? (c.st.turn.me ? 'own' : 'other') === vals[0] : true;
    return neg ? !ok : ok;
  });
}

/**
 * На какие виды можно сменить урон: список метамагии или 'book' — виды из других заклинаний книги того же круга, что и ячейка
 * (Пробуждённая книга заклинаний). @param {Ctx} c @param {any} rec @param {string[]|'book'} v @param {number} slot @returns {string[]}
 */
function hues(c, rec, v, slot) {
  if (v !== 'book') return v;
  const all = (c.sheet().book?.wizard || []).filter((/** @type {string} */ id) => id !== rec.id).map((/** @type {string} */ id) => c.rules.spells.get(id));
  return [...new Set(all.filter((/** @type {any} */ x) => x?.lvl === slot).flatMap((/** @type {any} */ x) => (x.dmg || []).flatMap((/** @type {any} */ d) => d.t)))].filter((t) => t in D.DAMAGE);
}

/**
 * Преобразованное заклинание (Котёл Таши): урон одного из видов списка (звук, кислота, огонь, холод, электричество, яд)
 * становится другим видом из того же списка. Меняется вид, который заклинание наносит (у заклинания с выбором вида —
 * выбранный); нового вида нет — вопрос. @param {Ctx} c @param {any} rec @param {string[]} list @param {any} to
 * @param {any} opts опции заклинания (type — выбранный вид) @returns {{from: string, to: string}}
 */
function transmuteOf(c, rec, list, to, opts, name = 'Преобразованное заклинание') {
  const kinds = (rec.dmg || []).map((/** @type {any} */ d) => (Array.isArray(d.t) ? opts?.type : d.t === 'roll' ? undefined : c.subst()(d.t))).filter(Boolean);
  const from = kinds.find((/** @type {string} */ t) => list.includes(t) || name !== 'Преобразованное заклинание');
  // вид урона на выбор (Дыхание дракона, Огненный щит) ещё не выбран: сначала он
  const pick = (rec.dmg || []).find((/** @type {any} */ d) => Array.isArray(d.t) && d.t.some((/** @type {string} */ t) => list.includes(t)));
  if (!from && pick && !opts?.type) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pick.t } });
  if (!from) c.no('meta-if', `«${name}» к этому заклинанию не подходит: у него нет урона звуком, кислотой, огнём, холодом, электричеством или ядом`);
  const can = list.filter((t) => t !== from);
  if (!can.length) c.no('meta-if', `«${name}»: в вашей книге нет заклинания этого же круга с другим видом урона`);
  if (!to || !can.includes(to)) c.no('need', `${name}: каким станет урон (${String(D.DAMAGE[from] || from).toLowerCase()})?`, { need: { field: 'to', n: 'Новый вид урона', from: can, words: Object.fromEntries(can.map((t) => [t, D.DAMAGE[/** @type {keyof typeof D.DAMAGE} */ (t)] || t])) } });
  return { from, to };
}

/**
 * Урон заклинания одной частью (дротик, луч): кости по кругу ячейки, прибавки героя («Родство со стихией» — один раз),
 * «Стихийный адепт» (кость ниже 2 считается 2).
 * @param {Ctx} c @param {any} rec @param {any} entry @param {number} slot @param {any} opts @param {number} i какой по счёту дротик/луч
 * @param {number} k какая часть урона @param {boolean} crit @param {boolean} [max] урон по максимуму (волна дикой магии)
 * @param {string[]} [sink] куда положить броски лишних костей урона (dmg.dice.*)
 */
function spellDamage(c, rec, entry, slot, opts, i, k, crit, max = false, sink = []) {
  const sh = c.sheet();
  const d = rec.dmg[k];
  let t = d.t;
  if (Array.isArray(t)) {
    if (!opts.type || !t.includes(opts.type)) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
    t = opts.type;
  } else if (t === 'roll') t = opts.type && D.DAMAGE[opts.type] ? opts.type : undefined;
  else t = c.subst()(t);
  // Преобразованное заклинание: этот вид урона заменён выбранным
  if (opts.swap && t === opts.swap.from) t = opts.swap.to;
  // «Погребальный звон»: по уже раненой цели своя кость. Хиты цели известны — ядро решает само, иначе спрашивает
  let hurt = false;
  if (d.hurt) {
    const known = [].concat(opts.foes ?? opts.foe ?? []).map((id) => foesOf(c.st).find((/** @type {any} */ x) => x.id === id)?.hp);
    if (known.length === 1 && known[0]) hurt = known[0].cur < known[0].max;
    else if (typeof opts.hurt === 'boolean') hurt = opts.hurt;
    else c.no('need', 'Цель уже ранена?', { need: { field: 'hurt', n: 'Цель уже ранена', from: [true, false], words: { true: 'Да, хиты не полные', false: 'Нет, цель невредима' } } });
  }
  const range = rec.atk ? (rec.atk.startsWith('melee') ? 'melee' : 'ranged') : undefined;
  const has = new Set([rec.save && 'save', rec.atk && 'atk', 'dmg', rec.conc && 'conc']);
  const ctx = { spell: true, spellId: rec.id, cls: entry?.cls, lvl: rec.lvl, school: rec.school, type: t ? [t] : [], has, atk: range ? new Set(['spell', range]) : undefined };
  const keys = ['all', 'spell', ...(range ? [range, `${range}-spell`] : [])];
  const plus = keys.flatMap((kk) => sh.changes.get(`dmg.${kk}`, ctx, sh.hpOk)).filter((/** @type {any} */ e) => !(e.once === 'cast' && (i > 0 || k > 0))).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + sh.valueOf(e), 0);
  const mins = sh.changes.get('dmg.die.min', ctx, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e));
  // выпавшее не больше числа бросают ещё раз (Пламя Флегетоса: единицы урона огнём)
  const again = sh.changes.get('dmg.reroll', ctx, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e));
  const reroll = again.length ? Math.max(...again) : undefined;
  const owner = spellOwner(entry);
  // на крите своя формула вместо двойных костей (Клинок разрушения: 12к12, Выверенная стрела: 5к4)
  const e = c.dice(crit && d.crit ? d.crit : hurt ? d.hurt : d.d, { kind: 'dmg', of: rec.id, tags: t ? [t] : undefined, owner, more: { slot }, crit: crit && !d.crit && !d.apart, plus, min: mins.length ? Math.max(...mins) : undefined, reroll, max: max || undefined });
  // лишние кости урона (тред Б4: Усиленная связь — +1к8 к одному броску огнём): к первой части первого луча, отдельным броском
  if (i === 0 && k === 0) {
    for (const x of sh.extraDice(keys, ctx)) {
      const ex = c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit, reroll: x.t && x.t !== t ? undefined : reroll, max: max || undefined });
      sink.push(ex.id);
    }
  }
  if (d.more && !max) sink.push(...moreDice(c, rec, e, e.dice.map((/** @type {any} */ x) => x.v), [], { entry, slot }).map((x) => x.id));
  if (rec.hook === 'chaos-bolt') {
    // Снаряд хаоса: вид урона — по одной из двух к8 (на выбор), дубль — снаряд прыгает дальше
    const d8 = e.dice.filter((/** @type {any} */ x) => x.d === 8).slice(0, 2).map((/** @type {any} */ x) => x.v);
    const kinds = [...new Set(d8.map((/** @type {number} */ v) => CHAOS[v - 1]))];
    e.tags = kinds;
    const ev = [...c.events].reverse().find((x) => x.t === 'roll' && x.id === e.id);
    if (ev) ev.tags = kinds;
    const leap = d8.length === 2 && d8[0] === d8[1];
    c.out.chaos = { types: kinds };
    if (leap) leapOn(c, rec, entry, slot);
  }
  if (d.leap) leapDice(c, rec, e, entry, slot);
  return e;
}

/**
 * Снаряд перескакивает: ещё одна атака по другой цели уже оплачена (бросается как следующий луч, attack {ray}).
 * @param {Ctx} c @param {any} rec @param {any} entry @param {number|undefined} slot @param {number} [nth] какой по счёту бросок это был
 */
function leapOn(c, rec, entry, slot, nth = 1) {
  c.out.leap = true;
  const via = shotVia(c.h.log, rec.id);
  if (c.st) c.st.rays = { spell: rec.id, left: 1, n: nth + 1, ...(slot ? { slot } : {}), ...(ownersOf(c.sheet(), rec.id).length > 1 ? { cls: entry?.cls } : {}), ...(via ? { via } : {}) };
}

/**
 * На двух костях урона одно число — снаряд скачет дальше, не больше max раз за заклинание (Damage.leap: Цветной шарик 2024).
 * Какой это по счёту бросок, помнит сама атака в журнале. Зовут и после переброса костей: решает то, что лежит в конце.
 * @param {Ctx} c @param {any} rec @param {any} e бросок урона @param {any} entry @param {number|undefined} slot
 */
function leapDice(c, rec, e, entry, slot) {
  const d = rec.dmg.find((/** @type {any} */ x) => x.leap), vals = e.dice.map((/** @type {any} */ x) => x.v);
  const nth = [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack' && x.of === rec.id)?.ray || 1;
  delete c.out.leap;
  if (c.st?.rays?.spell === rec.id) delete c.st.rays;
  const max = c.num(d.leap.max, entry ? spellOwner(entry) : undefined, { slot }) || 0;
  if (nth <= max && new Set(vals).size < vals.length) leapOn(c, rec, entry, slot, nth);
}

/**
 * Кость, за которую бросают ещё одну такую же (Damage.more: Чародейский всплеск 2024 — за каждую восьмёрку): каждая новая —
 * свой бросок того же урона, выпало нужное число на ней — ещё одна, пока не кончится предел.
 * @param {Ctx} c @param {any} rec @param {any} e основной бросок этой части @param {number[]} vals что выпало сейчас
 * @param {any[]} was сколько таких костей уже добавлено этим же броском @param {{entry?: any, slot?: number}} [o] @returns {any[]} новые броски
 */
function moreDice(c, rec, e, vals, was, o = {}) {
  const m = rec.dmg.find((/** @type {any} */ x) => x.more)?.more;
  const d = e.dice[0]?.d;
  const owner = o.entry ? spellOwner(o.entry) : undefined;
  let left = Math.max(0, c.num(m.max, owner) || 0) - was.length;
  let due = vals.filter((v) => v === m.on).length;
  const out = [];
  while (due > 0 && left > 0) {
    const x = c.dice(`1d${d}`, { kind: 'dmg', of: rec.id, tags: e.tags, owner, more: { slot: o.slot }, min: e.min, extra: true });
    out.push(x);
    due += (x.dice[0].v === m.on ? 1 : 0) - 1;
    left--;
  }
  return out;
}

// ——— атака ———

/** Подготовленное действие (запись «Подготовка» в state.act) или null. @param {Ctx} c */
export function readyAct(c) {
  return (c.st.act || []).find((/** @type {any} */ a) => a.id === 'ready' && a.src === 'basic') || null;
}

/**
 * ready {when, what}: Подготовка действием (PHB 2014, гл. 9). what — attack (одна атака), move (перемещение), other (своими словами).
 * Срабатывает реакцией до начала вашего следующего хода; заклинание готовится иначе — cast {ready}.
 * @param {Ctx} c @param {any} cmd
 */
export function ready(c, cmd) {
  alive(c);
  if (!c.fight) c.no('fight', 'Подготовка бывает только в бою. Начните бой кнопкой хода', { go: 'turn.start' });
  const when = String(cmd.when ?? '').trim();
  if (!when) c.no('when', 'Напишите, что должно случиться: например, «гоблин выйдет из-за угла»');
  if (cmd.what === 'spell') c.no('bad', 'Заклинание готовят наложением: выберите его в «Подготовке» и ячейку');
  if (!['attack', 'move', 'other'].includes(cmd.what)) c.no('need', 'Что сделаете, когда это случится?', { need: { field: 'what', n: 'Что сделать', from: ['attack', 'move', 'other'] } });
  c.spend('action');
  const old = readyAct(c);
  if (old?.conc) breakConc(c, 'new');
  else if (old) endAct(c, old);
  addAct(c, { id: 'ready', src: 'basic', opts: { k: cmd.what, when } });
  c.emit('use', { act: 'ready' });
  c.out.ready = { k: cmd.what, when };
}

/** ready.go: подготовленное перемещение или другое действие случилось — реакция. @param {Ctx} c */
export function readyGo(c) {
  const a = readyAct(c);
  if (!a) c.no('none', 'Подготовленного действия нет. Подготовьте его в свой ход: «Общие действия» → «Подготовка»');
  if (a.opts?.k === 'spell') c.no('bad', 'Подготовлено заклинание: выпустите его кнопкой «Выпустить»');
  if (a.opts?.k === 'attack') c.no('bad', 'Подготовлена атака: выберите, чем бьёте, и бросьте');
  alive(c);
  if (c.fight) c.spend('reaction');
  endAct(c, a);
  c.out.ready = { k: a.opts?.k, when: a.opts?.when, done: true };
}

/**
 * «Условие» (PHB): вместе с ним творят второе заклинание до 5 круга, действием и на себя; ячейки тратятся обе. Какое и при каком
 * условии, спрашиваем до оплаты; ячейка второго самая младшая подходящая. Само второе проходит cast (компоненты, ячейка) и ждёт в «Условии».
 * @param {Ctx} c @param {any} opts @returns {{spell: string, slot: number, when: string, cls?: string}}
 */
function innerSpell(c, opts) {
  const when = String(opts.when ?? '').trim();
  if (!when) c.no('when', 'Напишите, при каком условии сработает второе заклинание: например, «у меня 0 хитов»');
  c.dirty();
  const sh = c.sheet();
  /** @param {any} r */
  const free = (r) => (sh.slots || []).find((/** @type {any} */ x) => x.lvl >= r.lvl && x.left > 0)?.lvl;
  const from = [...new Set(sh.spells.filter((/** @type {any} */ s) => s.how !== 'book' && s.prep !== false).map((/** @type {any} */ s) => s.id))].filter((id) => {
    const r = c.rules.spells.get(id);
    return r && r.lvl >= 1 && r.lvl <= 5 && r.time === 'action' && (r.range === 'self' || (r.tgt && r.tgt.self !== false && !r.save && !r.atk)) && free(r);
  });
  if (!from.length) c.no('no-inner', 'Второго заклинания нет: нужно подготовленное на себя, до V круга, действием, и свободная ячейка для него');
  if (!from.includes(opts.inner)) c.no('need', 'Какое заклинание сработает при условии?', { need: { field: 'inner', n: 'Второе заклинание', from, spells: true, words: Object.fromEntries(from.map((id) => [id, c.rules.spells.get(id).n])) } });
  const hold = /** @type {any} */ ({});
  c.hold = hold;
  try {
    cast(c, { t: 'cast', spell: opts.inner, slot: free(c.rules.spells.get(opts.inner)), opts: { ...(opts.innerComp !== undefined ? { comp: opts.innerComp } : {}) } });
  } finally {
    c.hold = null;
  }
  c.dirty();
  return { ...hold.got, when };
}

/**
 * Заклинание, которое ждёт своего часа в бусине «Сжатия магии» или в «Условии» (запись state.act, в opts заклинание), или null.
 * @param {any} rules @param {any} st @param {string} [spell] какое именно
 */
export const beadAct = (rules, st, spell) => (st?.act || []).find((/** @type {any} */ a) => a.opts?.spell && (spell === undefined || a.opts.spell === spell)
  && ((a.src === 'act' && rules.acts.get(a.id)?.a?.hook === 'bead') || (a.src === 'spell' && rules.spells.get(a.id)?.hook === 'contingency'))) || null;

/**
 * cast {spell, held: true, bead?, opts}: выпустить подготовленное заклинание реакцией; bead — заклинание из бусины, действием. Ячейка уже потрачена, круг — тот же;
 * цели, спасброски и урон — сейчас, как при обычном наложении. Концентрация «Подготовки» уходит
 * (заклинание с концентрацией начинает свою).
 * @param {Ctx} c @param {any} cmd
 */
function castHeld(c, cmd) {
  const st = c.st;
  const inBead = !!cmd.bead;
  const a = inBead ? beadAct(c.rules, st, cmd.spell) : readyAct(c);
  const rec = c.rules.spells.get(cmd.spell);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  if (inBead && !a) c.no('no-bead', `«${rec.n}» нигде не ждёт: его уже выпустили или время вышло. Наложите его обычно`);
  const own = inBead && a.src === 'spell'; // «Условие»: срабатывает само, хода не тратит, ложится на героя
  if (!inBead && (!a || a.opts?.k !== 'spell' || a.opts.spell !== rec.id)) c.no('no-ready', `«${rec.n}» не подготовлено. Подготовьте его в свой ход: «Общие действия» → «Подготовка»`);
  if (cmd.ready !== undefined || cmd.slot !== undefined || (cmd.meta || []).length) c.no('bad', `${inBead ? 'Заклинание из бусины' : 'Подготовленное заклинание'} выпускают как есть: ячейка уже потрачена`);
  alive(c);
  if (c.fight && !own) c.spend(inBead ? 'action' : 'reaction');
  st.act = (st.act || []).filter((/** @type {any} */ x) => x !== a);
  if (!inBead && st.conc?.id === 'ready') st.conc = null;
  c.emit('act.off', { id: a.id });
  c.viaAct = { slot: a.opts.slot ?? a.slot ?? rec.lvl, cls: a.opts.cls, held: true };
  try {
    cast(c, { ...cmd, held: undefined, bead: undefined, ...(own ? { opts: { self: true, ...(cmd.opts || {}) } } : {}) });
  } finally {
    c.viaAct = null;
  }
  if (c.out.cast) c.out.cast.held = true;
}

/**
 * В какую руку взять оружие перед атакой; undefined — брать не нужно. Оружие наготове (и любое из сумки) берётся само,
 * без траты хода: «Экипировка» — список подготовленного, а не руки (Алексей 2026-12-18). По правилам взять или убрать
 * оружие — бесплатное взаимодействие с предметом раз в ход; приложение этим не мешает.
 * Вторая рука (бой двумя оружиями): по просьбе (attack {off}) или когда действие «Атака» уже ударило лёгким оружием,
 * его атаки кончились, а бонусное действие свободно. Двуручное — в обе руки; универсальное — в обе, если вторая свободна.
 * 'swap' — второй удар той же рукой, что и первый: в другой остаётся щит.
 * @param {Ctx} c @param {any} row строка оружия @param {any} cmd
 */
function handFor(c, row, cmd) {
  const items = c.h.bag?.items || [];
  const it = items.find((/** @type {any} */ x) => x.uid === row.uid);
  if (!it) return undefined;
  const props = row.props || [];
  const t = c.fight ? c.st.turn : null;
  const shield = items.some((/** @type {any} */ x) => x.eq === 'shield');
  const quick = quickOff(t?.used, row);
  const twfOpen = !!t?.me && offOpen(t.used, row) && !(t.used?.atk > 0);
  if (cmd.off || (!row.eq && twfOpen && row.twfOff && !cmd.opp && !cmd.ready)) {
    if (row.hand === 'off' && row.eq) return undefined;
    if (t?.me && !t.used?.twf) {
      const m = c.sheet().attacks.find((/** @type {any} */ a) => a.twfMain);
      c.no('twf-first', `Второй рукой бьют ${quick ? 'тем же действием «Атака»' : 'бонусным действием'} после атаки лёгким оружием основной рукой${quick ? '' : ' (действием «Атака»)'}. ${m ? `Сначала атакуйте «${m.n}»` : 'Сначала атакуйте лёгким оружием: кинжалом, коротким мечом, ручным топором'}`, { go: 'attack' });
    }
    if (!row.twfOff) c.no('twf-light', `Второй рукой бьют ${c.rules.play.offhand.melee ? 'лёгким рукопашным' : 'другим лёгким'} оружием: кинжал, короткий меч, ручной топор. «${row.n}» бьёт действием «Атака»`, { go: 'attack' });
    // щит остаётся в руке: первое оружие убирают, второе достают той же рукой частью атаки (rules.play.offhand.swap)
    if (shield && c.rules.play.offhand.swap) return 'swap';
    if (shield) c.no('twf-shield', 'Во второй руке щит: второго оружия не взять. Уберите щит на «Экипировке» (в бою это действие)', { go: 'item.off' });
    return 'off';
  }
  if (row.eq) {
    // вторая рука, а основная пуста (её оружие брошено) и удар второй рукой не открыт — бьёт как основная
    const mainNow = items.some((/** @type {any} */ x) => x !== it && (x.eq === 'main' || x.eq === 'both') && c.rules.items.get(x.id ?? x.base)?.cat === 'weapon');
    if (row.hand === 'off' && !mainNow && !(t?.me && t.used?.twf)) return 'main';
    return undefined;
  }
  if (props.includes('two-handed')) {
    // копьё верхом держат одной рукой: щит остаётся в другой
    if (shield && c.rules.items.get(it.base ?? it.id)?.weapon?.mount) return 'main';
    if (shield) c.no('two-shield', `«${row.n}» держат двумя руками, а во второй руке щит. Уберите щит на «Экипировке» (в бою это действие)`, { go: 'item.off' });
    return 'both';
  }
  if (props.includes('versatile') && !shield && !items.some((/** @type {any} */ x) => x !== it && x.eq === 'off') && !cmd.throw) return 'both';
  return 'main';
}

/**
 * Умение-атака перед броском (строка листа kind 'act'): «только после первого клинка», условие умения, его запас и цена
 * (ячейка, ци) — той же командой use, без броска урона. Цена хода «действие» — одна из атак действия «Атака» (её ведёт attack),
 * бонусное действие и реакцию тратит use.
 * @param {Ctx} c @param {any} row @param {any} cmd
 */
function actAtkPay(c, row, cmd) {
  const st = c.st;
  if (cmd.opp || cmd.ready) {
    if (row.cost !== 'action') c.no('opp-act', `«${row.n}» бьёт ${row.cost === 'bonus' ? 'бонусным действием' : row.cost === 'reaction' ? 'своей реакцией' : 'по своему правилу'}, а не провоцированной или подготовленной атакой`);
    if (row.spell) c.no('opp-spell', 'Атакой заклинанием так не бьют: провоцированная атака — рукопашная атака оружием');
  }
  if (row.follows && c.fight && st.turn.me && !(st.turn.used?.hitWith || []).includes(row.follows)) {
    const first = c.sheet().attacks.find((/** @type {any} */ a) => a.with === row.follows);
    c.no('follows', `«${row.n}» — после атаки «${first?.n || row.follows}» в этот же ход. Сначала атакуйте «${first?.n || row.follows}»`, { go: 'attack' });
  }
  /** @type {any} */ (c).asAtk = true;
  try {
    use(c, { t: 'use', act: row.act, opts: cmd.opts });
  } finally {
    /** @type {any} */ (c).asAtk = false;
  }
  delete c.out.use;
}

/**
 * attack {with, mode?, adv?, tags?, slot?, type?, insp?, throw?, off?}: throw — метнуть оружие (метательное — по его
 * дистанции, без «метательного» — как импровизированное 1к4), оно уходит из руки и лежит до item.pick; off — второй рукой: mode 'hit' — бросок атаки (тратит атаку из действия «Атака»,
 * второй рукой — бонусное действие, в чужой ход — реакция); 'dmg' — урон после попадания; 'crit' — урон критического
 * попадания (кости вдвое, «Свирепые атаки» добавляют кость оружия).
 * @param {Ctx} c @param {any} cmd
 */
export function attack(c, cmd) {
  // оставшиеся лучи вместе: каждый — свой бросок, своё преимущество умения тратится на первом
  if (cmd.ray && cmd.count > 1) {
    const ids = [];
    // две цели «Удвоенного заклинания» всегда разные: отмеченный враг — только первая
    const { twin } = c.st.rays || {};
    for (let i = 0; i < cmd.count; i++) {
      attack(c, { ...cmd, count: undefined, insp: i ? undefined : cmd.insp, ...(twin && i && cmd.foe !== undefined ? { foe: OTHER } : {}) });
      ids.push(c.out.attack?.roll);
    }
    c.out.rayRolls = ids;
    return;
  }
  const st = c.st;
  const mode = cmd.mode || 'hit';
  if (!['hit', 'dmg', 'crit', 'miss'].includes(mode)) c.no('bad', 'Отметьте, чем кончилась атака: попал, крит или мимо');
  // удар заклинания сначала назвали промахом, а потом он попал (Удача): заклинание снова при нём
  if ((mode === 'dmg' || mode === 'crit') && st.slip && c.rules.spells.get(st.slip.act.id)?.grant && !c.rules.spells.has(cmd.with)) hitBack(c, st.slip.act.id);
  let sh = c.sheet();
  if (mode !== 'hit') c.struck();
  const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
  /** @type {any} */
  let row = form ? form.attacks.find((/** @type {any} */ a) => a.with === cmd.with) : null;
  // луч и урон заклинания, наложенного вещью: со Сл и атакой вещи, даже если герой знает это заклинание сам
  if (!row && sh.shot?.with === cmd.with && (mode !== 'hit' || cmd.ray)) row = sh.shot;
  // заклинание двух классов: чьим бросают, говорит команда, у луча помнит state.rays, у урона и промаха — сам бросок атаки
  const whose = attackCls(c.h, cmd);
  if (!row) row = sh.attacks.find((/** @type {any} */ a) => a.uid === cmd.with) || spellRow(sh, cmd.with, whose) || sh.attacks.find((/** @type {any} */ a) => a.with === cmd.with);
  if (!row && sh.body) {
    const x = (c.h.bag?.items || []).find((/** @type {any} */ y) => y.uid === cmd.with || y.id === cmd.with);
    const why = sh.off.find((/** @type {any} */ y) => y.id === cmd.with || (x && y.kind === 'attack' && y.id === x.uid))?.why;
    const n = x ? x.name || c.rules.items.get(x.id ?? x.base)?.n : c.rules.acts.get(cmd.with)?.a?.n || c.rules.spells.get(cmd.with)?.n;
    if (why) c.no('form', bodyWords(why, sh.body, n || 'эта атака'), { go: BODY_GO });
  }
  if (!row) c.no('none', 'Такой атаки у героя нет. Возьмите оружие в руки', { go: 'item.wear' });
  // цель боя: по ней решаются отметки (Сглаз, Клятва вражды); её имя — для «очарованный не бьёт очаровавшего»
  const foeRec = cmd.foe !== undefined ? foesOf(st).find((x) => x.id === cmd.foe) : undefined;
  const foeId = cmd.foe === OTHER ? OTHER : foeRec?.id;
  if (cmd.foe !== undefined && !foeId) c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
  if (cmd.throw && (row.kind === 'weapon' || row.kind === 'act') && !row.throw) c.no('no-throw', `«${row.n}» ${row.range === 'ranged' ? 'стреляет' : 'бьёт вблизи'}, а не метается: атакуйте им как обычно`);
  if (cmd.throw && row.kind !== 'weapon' && row.kind !== 'act') c.no('bad', 'Метают только оружие');
  if (mode === 'hit') {
    alive(c);
    // недееспособный не атакует никак: ни вне боя, ни оставшейся атакой действия «Атака», ни уже оплаченной
    if (sh.cond.includes('incapacitated')) c.no('incapacitated', `Сейчас нельзя атаковать: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
    charmedBy(c, cmd.vs ?? foeRec?.n);
    /** второй удар той же рукой: щит остался, оружие сменили (rules.play.offhand.swap) */
    let swapOff = false;
    if (row.kind === 'weapon') {
      if (row.away) c.no('away', `«${row.n}» брошен и лежит. Поднимите его`, { go: 'item.pick' });
      // оружие наготове берётся в руку само, без траты хода (Алексей 2026-12-18: смена оружия не мешает атаке)
      const how = handFor(c, row, cmd), slot = how === 'swap' ? 'main' : how;
      swapOff = how === 'swap';
      if (slot) {
        itemWear(c, { uid: row.uid, slot });
        sh = c.sheet();
        row = sh.attacks.find((/** @type {any} */ a) => a.uid === row.uid);
        c.out.took = { uid: row.uid, slot };
      }
    }
    if (cmd.throw) row = throwRow(row);
    // огнестрельное с магазином: патрон уходит с выстрелом, пустое сначала перезаряжают
    if (row.mag) {
      const load = sh.acts.find((/** @type {any} */ a) => a.item === row.uid && c.rules.acts.get(a.id)?.a?.reload);
      if (row.mag.left < 1) c.no('reload', `«${row.n}»: магазин пуст. Перезарядите оружие действием или бонусным действием`, { go: load ? `act:${load.id}` : 'item.wear' });
      pay(c, [{ charges: 1 }], { item: row.uid, opts: {}, name: row.n });
      c.lastOf = undefined;
    }
    // стрела уходит с выстрелом (ammo.js)
    if (row.ammo && !cmd.throw) ammoFire(c, row, (uid, n, name) => spendItem(c, uid, n, name));
    delete st.thrown;
    // новая атака: не использованная прибавка оплаченной атаки (Ответный удар промахнулся и не отмечен) уходит
    if (st.turn?.used) delete st.turn.used.gdmg;
    if (st.turn?.used) delete st.turn.used.dry;
    // умение-атака (Психический клинок, когти, Звёздная стрела): условие, цена и запас умения — до броска;
    // вторая атака той же ценой (Два луча сияющего солнца) — без новой оплаты
    const again = row.kind === 'act' && c.fight ? st.turn.used?.again : null;
    const fromAgain = !!again && again.with === row.with && again.n > 0;
    if (fromAgain) {
      again.n -= 1;
      if (!again.n) delete st.turn.used.again;
      c.out.again = true;
    } else if (row.kind === 'act') {
      actAtkPay(c, row, cmd);
      if (row.rep > 1 && c.fight) {
        /** @type {any} */
        const u = (st.turn.used = st.turn.used || {});
        u.again = { with: row.with, n: row.rep - 1 };
      }
    }
    // следующий луч уже наложенного заклинания (cast {one: true}): цена заплачена при накладывании
    const ray = !!cmd.ray;
    /** @type {number|undefined} */
    let raySlot;
    /** @type {string|undefined} */
    let rayCls;
    /** @type {string|undefined} */
    let rayVia;
    if (ray) {
      if (row.kind !== 'spell' || st.rays?.spell !== row.with || !(st.rays.left > 0)) c.no('no-ray', 'Лучей этого заклинания не осталось. Наложите его снова', { go: 'cast' });
      st.rays.left -= 1;
      c.out.ray = st.rays.n - st.rays.left;
      raySlot = st.rays.slot;
      rayCls = st.rays.cls;
      rayVia = st.rays.via;
      if (!st.rays.left) delete st.rays;
    }
    // атака, уже оплаченная умением (Шквал ударов, Атака после заговора): своей цены хода не берёт
    const g = c.fight && !ray && row.kind !== 'spell' ? st.turn.used?.grant : null;
    /** @type {any} оплаченная атака, которой бьём: её преимущество и прибавка к урону */
    let gUsed = null;
    /** удар идёт действием «Атака» (а не второй рукой, бонусным действием или реакцией) */
    let byAttack = false;
    // провоцированная атака (одна рукопашная) и подготовленная атака: реакция, в любой ход
    if (cmd.opp || cmd.ready) {
      if (cmd.opp && cmd.ready) c.no('bad', 'Атака либо провоцированная, либо подготовленная');
      if (row.kind === 'spell') c.no('opp-spell', 'Заклинание так не бросают: подготовьте его в «Действиях» или наложите как обычно');
      if (cmd.opp && row.range !== 'melee') c.no('opp-melee', 'Провоцированная атака только рукопашная: выберите оружие ближнего боя или удар без оружия');
      if (cmd.opp && sh.no.opportunity) c.no('no-opp', `Провоцированную атаку сейчас совершить нельзя: ${[...new Set(sh.changes.get('no.opportunity', {}, sh.hpOk).map((/** @type {any} */ e) => `«${e.src?.n}»`))].join(', ')}. Это ненадолго`, { go: 'act.end' });
      const held = cmd.ready ? readyAct(c) : null;
      if (cmd.ready && held?.opts?.k !== 'attack') c.no('no-ready', 'Подготовленной атаки нет. Подготовьте её действием в свой ход: «Общие действия» → «Подготовка»');
      if (c.fight) c.spend('reaction');
      if (held) endAct(c, held);
      if (cmd.opp) {
        c.out.opp = true;
        if (sh.feats.some((/** @type {any} */ f) => f.id === 'sentinel')) c.out.sentinel = true;
      } else c.out.readyHit = true;
    } else if (g && g.n > 0 && grantFits(g.only, row)) {
      g.n -= 1;
      if (!g.n) delete st.turn.used.grant;
      c.out.granted = g.by;
      gUsed = g;
    } else if (row.kind === 'act' && (row.cost !== 'action' || fromAgain)) {
      // бонусным действием, реакцией или даром: цену уже взяло умение (actAtkPay)
    } else if (c.fight && !ray) {
      const t = st.turn;
      if (row.kind === 'spell') c.spend('action');
      // удар тела бонусным действием: укус после «Прыжка на добычу»
      else if (row.kind === 'creature' && row.cost === 'bonus') c.spend('bonus');
      else if (row.hand === 'off' || swapOff) {
        // бой двумя оружиями: второй рукой — бонусным действием и только после атаки лёгким оружием основной руки
        if (t.me && !t.used?.twf) {
          const m = sh.attacks.find((/** @type {any} */ a) => a.twfMain);
          c.no('twf-first', `Второй рукой бьют бонусным действием после атаки основной рукой. Сначала атакуйте${m ? ` «${m.n}»` : ' оружием основной руки'}`, { go: 'attack' });
        }
        // второй удар за ход один, чем бы его ни оплатили: «Быстрое» меняет цену, а не добавляет ещё один
        const quick = t.me && quickOff(t.used, row);
        if (t.used?.off && !row.twfMore) c.no('once', 'Второй удар двумя оружиями — один за ход, и он уже был', { go: 'attack' });
        if (quick) c.out.quick = true;
        else c.spend('bonus');
        if (t.me && (quick || (!row.twfMore && sh.attacks.some((/** @type {any} */ a) => a.mastery === 'nick')))) st.turn.used = { ...(st.turn.used || {}), off: true };
        if (swapOff && row.dry !== undefined) st.turn.used = { ...(st.turn.used || {}), dry: row.uid };
      } else if (!t.me) c.spend('reaction');
      else {
        // лишняя атака Жаждущего клинка — только тем же оружием
        if ((t.used?.atk || 0) > 0 && (!t.used.per || t.used.per === row.uid)) {
          // «перезарядка» и сеть: из одного действия — один выстрел, сколько бы атак ни было (PHB гл. 5)
          if (row.one && (t.used.one || []).includes(row.uid)) c.no('loading', `«${row.n}» ${row.one === 'net' ? 'бросают один раз за действие' : 'стреляет один раз за действие: его надо перезарядить'}. Оставшуюся атаку сделайте другим оружием`, { go: 'attack' });
          t.used.atk--;
        } else {
          c.spend('action');
          const per = form ? Math.max(multiCount(c, form), sh.attacksPerAction) : row.per ?? sh.attacksPerAction;
          st.turn.used.atk = per - 1;
          if (!form && row.per) st.turn.used.per = row.uid; else delete st.turn.used.per;
          delete st.turn.used.one;
        }
        if (row.one) st.turn.used.one = [...(st.turn.used.one || []), row.uid];
        // ещё атака этим же в том же действии «Атака», раз в ход (когти Пути зверя)
        if (row.moreAtk && !(st.turn.used.more || []).includes(row.with)) {
          st.turn.used.atk = (st.turn.used.atk || 0) + row.moreAtk;
          st.turn.used.more = [...(st.turn.used.more || []), row.with];
          c.out.moreAtk = row.moreAtk;
        }
        // атака действием «Атака» лёгким оружием основной руки открывает удар второй рукой
        if (row.twfMain) {
          st.turn.used.twf = true;
          if (row.mastery === 'nick') st.turn.used.quick = true;
        }
        byAttack = true;
      }
    }
    // чем били в этот ход (второй психический клинок — только после первого)
    if (c.fight && st.turn.me) {
      /** @type {any} */
      const u = (st.turn.used = st.turn.used || {});
      if (!(u.hitWith || []).includes(row.with)) u.hitWith = [...(u.hitWith || []), row.with];
      // чем оплачен этот удар: Рука вреда к удару Шквала ци не берёт
      if (gUsed) u.hitBy = gUsed.by;
      else delete u.hitBy;
      // удар действием «Атака»: по нему решаются paid:attack (росчерки) и afterBy («после безоружного удара действием „Атака“»)
      if (inAttack(u, gUsed, c.rules.acts.get(gUsed?.by)?.a, byAttack)) {
        u.hitIn = 'attack';
        const k = `${row.uid || row.with}${cmd.throw ? '/throw' : ''}`;
        if (!(u.atkWith || []).includes(k)) u.atkWith = [...(u.atkWith || []), k];
      } else delete u.hitIn;
    }
    if (row.kind === 'creature' && row.recharge) bodyRecharge(c, row);
    const adv = [cmd.adv ?? 0];
    if (cmd.insp) adv.push(inspAdv(c));
    // имена этих преимуществ и помех: итог в лотке объясняет, откуда второй к20
    /** @type {Array<{d: number, n: string}>} */
    const advBy = [...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...(cmd.insp ? [{ d: adv[adv.length - 1], n: 'вдохновение' }] : [])];
    // оплаченная атака с преимуществом (Удар по метке) и с прибавкой к урону при попадании (Ответный удар: кость превосходства)
    if (gUsed) {
      const gn = c.rules.acts.get(gUsed.by)?.a?.n || gUsed.by;
      if (gUsed.adv) {
        adv.push(1);
        advBy.push({ d: 1, n: gn });
      }
      if (gUsed.dmg) st.turn.used.gdmg = { with: row.uid || row.with, by: gUsed.by, ...gUsed.dmg };
      // удар без модификатора к урону (Рассекающее: вторая цель): урон бросают потом, ход помнит, чем он
      if (gUsed.noMod && row.dry !== undefined) st.turn.used.dry = row.uid;
    }
    /** @type {any[]} */
    let used = [];
    let q = row;
    if (foeRec) {
      const f = foeSides(c, row, foeRec.id);
      adv.push(...f.adv);
      advBy.push(...f.advBy);
      q = f.q;
      used = f.used;
    }
    // −5 к атаке ради +10 к урону (Мастер большого оружия, Меткий стрелок): тот же power и в команде урона
    if (cmd.power) {
      if (!row.power) c.no('no-power', powerWhy(c, row));
      q = { ...q, hit: q.hit - 5 };
    }
    const e = c.d20({ kind: 'attack', attack: q }, { adv, advBy, of: row.with, tags: cmd.tags, yes: cmd.yes, add: cmd.power ? [{ n: 'мощный удар: −5 к попаданию ради +10 к урону', v: -5 }] : undefined });
    if (raySlot) e.slot = raySlot;
    if (rayVia) e.via = rayVia;
    if (ray) e.ray = c.out.ray;
    // удар оплачен приёмом (Ответный удар): на эту атаку приём уже взят, второго не добавить
    if (gUsed && c.rules.acts.get(gUsed.by)?.a?.hitOne) e.one = [gUsed.by];
    if (row.kind === 'spell' && (rayCls ?? cmd.cls)) e.cls = rayCls ?? cmd.cls; // урон после «Попал» возьмёт тот же класс (shotCls)
    for (const a of used) if ((st.act || []).includes(a)) endAct(c, a);
    rageSaw(c, { atk: row.uid || row.with });
    // облик: был ли разбег и каким было попадание (двумя руками, по испуганной цели) — скажет игрок; «с преимуществом» видно по броску
    const byAdv = e.adv > 0 ? row.hows?.find((/** @type {any} */ h) => h.adv) : null;
    const hits = (row.hows || []).filter((/** @type {any} */ h) => !h.adv).map((/** @type {any} */ h) => ({ id: h.id, n: h.n }));
    c.out.attack = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, ...(cmd.power ? { power: true } : {}), ...(row.charge ? { charge: row.charge.feet } : {}), ...(hits.length ? { hits } : {}), ...(byAdv ? { how: byAdv.id } : {}) };
    // кость, заявленная до броска (Финт, Атака с выпадом): к урону этой атаки, если она попадёт
    delete st.ride;
    const ride = (st.act || []).find((/** @type {any} */ x) => x.opts?.ride && !x.opts.shot)?.opts.ride;
    if (ride && fitIf(ride.if, rowCtx(row)).ok) st.ride = { with: row.uid || row.with, ...ride };
    endOn(c, 'attack'); // невидимость и подобное кончаются на атаке
    if (row.kind === 'weapon' && row.hand === 'both' && !cmd.throw) endOn(c, 'attack-two-hands'); // Песнь клинка
    // брошенное уходит из руки и лежит, пока не поднимут
    // (психический клинок исчезает, рукавица доспеха и оружие с weapon.returns возвращаются сами — не лежат)
    if (cmd.throw && row.kind === 'weapon' && !row.returns) {
      itemAway(c, row.uid);
      st.thrown = c.out.away;
    }
    return;
  }
  // урон и промах броска: оружие брошено (лежит) — числа броска; лежащим иначе не бьют
  if ((cmd.throw || row.away) && row.throw) row = throwRow(row);
  // удар без модификатора к урону: так его оплатили (ход помнит) или так сказал экран (вне боя ходов нет)
  if (row.kind === 'weapon' && (cmd.dry || (c.fight && st.turn.used?.dry === row.uid))) row = dryRow(row);
  // промах (сказал мастер): срабатывают заряды «при промахе» (Стрела-молния — половина урона), урона оружия нет
  if (mode === 'miss') {
    // кость, которая тратится только при попадании, не помогла: она остаётся у героя
    const last = [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack' && x.of === row.with);
    if (last?.back) dieBack(c, last);
    const own = row.kind === 'spell' ? missDmg(c, row, cmd) : null;
    afterHit(c, row, false, own?.ids || [], cmd.add, foeId, 'miss', own?.parts);
    missEnd(c, row.with);
    return;
  }
  // урон нескольких попавших лучей одним шагом: rays — по лучу на попадание, true — крит этого луча
  if (cmd.rays !== undefined) {
    if (row.kind !== 'spell' || mode !== 'dmg') c.no('bad', 'Урон по лучам бросают только у заклинания с лучами: откройте заклинание и бросьте урон там');
    if (!Array.isArray(cmd.rays) || !cmd.rays.length || cmd.rays.some((/** @type {any} */ x) => typeof x !== 'boolean')) c.no('bad', 'Отметьте, какие лучи попали и какие из них критические');
    // foes — лучи летят в разных: по кому каждый
    if (cmd.foes !== undefined && (!Array.isArray(cmd.foes) || cmd.foes.length !== cmd.rays.length)) c.no('bad', 'Скажите про каждый луч, в кого он летит');
    // from — номер первого луча этого шага (урон по очереди: второй луч — from 1)
    const from = cmd.from ?? 0;
    if (!Number.isInteger(from) || from < 0) c.no('bad', 'Выберите луч, с которого бросать урон');
    const wasMax = maxDmgOn(c);
    const all = { dmg: /** @type {string[]} */ ([]), adds: /** @type {any[]} */ ([]), by: /** @type {Record<string, number>} */ ({}), total: 0 };
    /** @type {any[]} */
    const each = [];
    cmd.rays.forEach((/** @type {boolean} */ cr, /** @type {number} */ i) => {
      for (const k of ['dmg', 'adds', 'sum', 'plus', 'apart', 'chaos', 'leap', 'empowered']) delete c.out[k];
      // добавки, которые выбрал игрок, — к первому лучу; то, что срабатывает само (Сглаз), — к каждому
      // урон по максимуму (волна дикой магии) — у всех лучей, уходит после последнего
      const ri = from + i;
      /** @type {any} */ (c).keepMax = i < cmd.rays.length - 1;
      /** @type {any} */ (c).rayIdx = ri;
      try {
        // Преобразованное заклинание меняет вид урона всех лучей, а платится один раз — с первым лучом
        // Усиленное заклинание — после всех лучей этого шага: кости всех лучей лежат на столе вместе (ниже)
        const meta = (cmd.meta || []).filter((/** @type {string} */ m) => (ri ? m === 'transmuted' : m !== 'empowered'));
        attack(c, { ...cmd, rays: undefined, foes: undefined, from: undefined, foe: cmd.foes ? cmd.foes[i] : cmd.foe, mode: cr ? 'crit' : 'dmg', add: ri ? undefined : cmd.add, meta: meta?.length ? meta : undefined });
      } finally {
        /** @type {any} */ (c).keepMax = false;
        /** @type {any} */ (c).rayIdx = 0;
      }
      const sum = c.out.sum || { total: 0, by: {} };
      each.push({ crit: cr, total: sum.total, by: sum.by, rolls: c.out.dmg || [] });
      all.dmg.push(...(c.out.dmg || []));
      all.adds.push(...(c.out.adds || []));
      all.total += sum.total;
      for (const [t, v] of Object.entries(sum.by)) all.by[t] = (all.by[t] || 0) + Number(v);
    });
    c.out.dmg = all.dmg;
    if (all.adds.length) c.out.adds = all.adds; else delete c.out.adds;
    c.out.sum = { total: all.total, by: all.by };
    c.out.rays = each;
    if ((cmd.meta || []).includes('empowered')) empowerShot(c, cmd, row, wasMax);
    return;
  }
  // попадание по застигнутой врасплох цели — критическое (Ликвидация убийцы): умение с crit, условие решено по цели
  let crit = mode === 'crit';
  if (!crit && mode === 'dmg' && foeRec) {
    const auto = autoCrit(c, row, foeRec.id);
    if (auto) {
      crit = true;
      c.out.autoCrit = auto;
    }
  }
  if (row.kind === 'spell') {
    hitBack(c, row.with);
    const rec = c.rules.spells.get(row.with);
    const shot = row === sh.shot;
    const entry = shot ? { id: row.with, ...row.own } : sh.spells.find((/** @type {any} */ s) => s.id === row.with && s.cls === row.cls) || sh.spells.find((/** @type {any} */ s) => s.id === row.with);
    // каким кругом наложено, помнит сам бросок атаки: у ячейки договора экран круга не называет
    const slot = cmd.slot ?? (shot ? row.slot : castSlot(c, rec));
    // волна дикой магии: урон следующего заклинания по максимуму
    const max = maxDmgOn(c);
    /** @type {string[]} */
    const more = [];
    // номер луча: прибавка «раз за заклинание» (Родство со стихией) — только к первому
    const ri = /** @type {any} */ (c).rayIdx || 0;
    // метамагия при броске урона: Усиленное заклинание (перебросить кости) и Преобразованное (другой вид урона)
    const meta = cmd.meta || [];
    if (meta.some((/** @type {string} */ m) => m !== 'empowered' && m !== 'transmuted') || new Set(meta).size !== meta.length) c.no('meta-dmg', 'При броске урона можно добавить только Усиленное и Преобразованное заклинание');
    const metaRaw = (/** @type {string} */ id) => {
      const view = sh.acts.find((/** @type {any} */ a) => a.id === `mm-${id}`);
      const raw = view && c.rules.acts.get(view.id)?.a;
      if (!raw) c.no('none', 'Такого варианта метамагии у героя нет');
      return { view, raw };
    };
    let swap = st.hue?.spell === rec.id ? { from: st.hue.from, to: st.hue.to } : null;
    if (meta.includes('transmuted')) {
      const { view, raw } = metaRaw('transmuted');
      if (raw.if && !castFits(c, raw.if, rec, spellHas(rec), rec.time, slot, entry)) c.no('meta-if', `«${raw.n || view.src?.n}» к этому заклинанию не подходит`);
      swap = transmuteOf(c, rec, (raw.alter || []).find((/** @type {any} */ a) => a.k === 'dmg.type').v, cmd.to, { type: cmd.type });
      // лучи: платится с первым, остальные лучи того же заклинания меняются без новой платы —
      // если урон прошлого луча этого заклинания уже был преобразован в тот же вид
      if (!ri) {
        pay(c, raw.pay, { owner: { cls: view.src?.cls }, opts: { slot }, name: raw.id });
        c.emit('use', { act: raw.id });
      } else {
        const prev = [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'dmg' && x.of === rec.id);
        if (prev?.tags?.[0] !== swap.to) c.no('meta-paid', 'Преобразованное заклинание платится с первым лучом: бросьте урон первого луча с ним');
      }
      c.out.swap = swap;
    }
    const ids = (rec.dmg || []).map((/** @type {any} */ _d, /** @type {number} */ k) => spellDamage(c, rec, entry, slot, { type: cmd.type, ...(swap ? { swap } : {}) }, ri, k, crit, max, more).id);
    ids.push(...more);
    // урон, который лечит нанёсшего (Прикосновение вампира: половина)
    if (rec.drain) drain(c, rec, ids);
    if (max && !(/** @type {any} */ (c).keepMax)) endOn(c, 'cast-dmg');
    afterHit(c, row, crit, ids, cmd.add, foeId, 'my-hit', { apart: ids.filter((_, k) => rec.dmg?.[k]?.apart) });
    if (meta.includes('empowered')) empowerShot(c, cmd, row, max);
    return;
  }
  if (row.kind === 'creature') { strikeDmg(c, row, cmd, crit, foeId); return; }
  const t = Array.isArray(row.t) ? row.t[0] : row.t;
  // умение-атака заклинанием (Звёздная стрела): прибавки к урону — атаки заклинанием, без модификатора характеристики
  const spellAct = row.kind === 'act' && !!row.spell;
  const ctx = spellAct ? rowCtx(row) : { atk: new Set([row.range, row.kind === 'creature' ? 'weapon' : 'weapon', ...(row.kind === 'unarmed' ? ['unarmed'] : [])]), weapon: new Set(row.props || []), type: [t], ab: row.ab, ...(row.kind === 'act' ? { with: row.with } : {}), ...(row.uid !== undefined ? { uid: row.uid } : {}) };
  const rer = sh.changes.get('dmg.reroll', ctx, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e));
  /** Ниже какого числа кость урона не считается: «Сражение большим оружием» держит и лишние кости этой атаки. @param {string | undefined} kind */
  const low = (kind) => Math.max(0, ...sh.changes.get('dmg.die.min', { ...ctx, type: [kind] }, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e))) || undefined;
  if (cmd.power && !row.power) c.no('no-power', powerWhy(c, row));
  if (cmd.savage) {
    const opp = cmd.opp && row.oppTwice;
    if (!row.savage && !opp) c.no('no-savage', 'Перебросить урон можно только рукопашной атакой оружием, если есть черта «Дикий атакующий»');
    if (c.fight && !opp) {
      /** @type {any} */
      const u = (st.turn.used = st.turn.used || {});
      if (u.savage) c.no('once', '«Дикий атакующий» уже был в этот ход. Бросьте урон без переброса');
      u.savage = true;
    }
  }
  // из чего прибавка к урону: модификатор характеристики оружия (у второй руки — только отрицательный), +10 мощного удара
  const dAb = row.abBy ?? row.ab;
  const abDmg = !spellAct && dAb && sh.mod[dAb] !== undefined ? (row.offNoMod ? Math.min(0, sh.mod[dAb]) : sh.mod[dAb]) : 0;
  const AB_OF = /** @type {Record<string, string>} */ ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
  // прибавки к урону оружием по именам (Ярость, Дуэлянт…); что останется — у самого оружия (+1 волшебного)
  const dNamed = row.kind === 'creature' ? [] : (spellAct ? ['all', row.range, `${row.range}-spell`] : ['all', 'weapon', row.range, `${row.range}-weapon`]).filter(Boolean)
    .flatMap((k) => sh.changes.get(`dmg.${k}`, ctx, sh.hpOk)).filter((/** @type {any} */ x) => typeof x.v !== 'string' || !/d/.test(x.v))
    .map((/** @type {any} */ x) => ({ n: x.src?.n || 'прибавка к урону', v: sh.valueOf(x) })).filter((/** @type {any} */ x) => x.v);
  const dParts = [
    ...(abDmg ? [{ n: `модификатор ${AB_OF[dAb] || dAb}`, v: abDmg }] : []),
    ...dNamed,
    ...(cmd.power ? [{ n: 'мощный удар', v: 10 }] : []),
  ];
  const wo = { kind: 'dmg', of: row.with, tags: t ? [t] : undefined, crit, critDice: crit ? row.critDice || 0 : 0, reroll: rer.length ? Math.max(...rer) : undefined, min: low(t), plus: cmd.power ? 10 : 0, parts: dParts, partsRest: row.kind === 'weapon' && row.n ? `бонус самого оружия «${row.n}»` : undefined };
  // кость, которая урон уменьшает (Уменьшение: −1к4), — в том же броске; меньше 1 урон от неё не станет
  const less = (row.extra || []).filter((/** @type {any} */ x) => String(x.d).startsWith('-')).map((/** @type {any} */ x) => ` - ${String(x.d).slice(1)}`).join('');
  const main = less ? `max(1, ${row.dmg}${less})` : row.dmg;
  let e = c.dice(main, wo);
  // Дикий атакующий: кости оружия бросаются ещё раз, берётся больший итог (игрок выбирает любой — разумно взять больший)
  if (cmd.savage) {
    const e2 = c.dice(main, wo);
    c.out.savage = { rolls: [e.id, e2.id], kept: e2.total > e.total ? e2.id : e.id };
    if (e2.total > e.total) e = e2;
  }
  if (cmd.power) c.out.power = 10;
  const ids = [e.id];
  // лишние кости урона (тред Б4): отдельным броском своего вида, на крите вдвое. «Сражение большим оружием» их
  // не перебрасывает: оно только про кости самого оружия (разъяснение правил про Божественную кару)
  for (const x of row.extra || []) if (!String(x.d).startsWith('-')) ids.push(c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit, min: low(x.t || t) }).id);
  afterHit(c, row, crit, ids, cmd.add, foeId);
}

/**
 * Урон удара тела, которое принял герой: каждая часть своим видом; урон спасброска (яд паука) — отдельно от удара и без
 * удвоения на крите; разбег и «каким было попадание» добавляют своё; out.strike — что сказать мастеру. Урона может и не
 * быть (Паутина): тогда только слова. @param {Ctx} c @param {any} row @param {any} cmd @param {boolean} crit @param {string} [foe]
 */
function strikeDmg(c, row, cmd, crit, foe) {
  if (cmd.charge && !row.charge) c.no('bad', `У удара «${row.n}» нет натиска`);
  const how = cmd.how ? row.hows?.find((/** @type {any} */ h) => h.id === cmd.how) : null;
  if (cmd.how && !how) c.no('bad', 'Такого попадания у этого удара нет');
  const parts = [...(how ? how.parts : row.parts || []), ...(cmd.charge ? row.charge.dmg || [] : [])];
  /** @type {string[]} */
  const ids = [];
  /** @type {Record<string, 'none'|'half'>} */
  const late = {};
  parts.forEach((/** @type {any} */ p, /** @type {number} */ i) => {
    const e = c.dice(p.d, { kind: 'dmg', of: row.with, tags: [p.t], crit: crit && !p.late, critDice: crit && !i ? row.critDice || 0 : 0 });
    ids.push(e.id);
    if (p.late) late[e.id] = p.late;
  });
  const t = parts[0]?.t;
  for (const x of row.extra || []) if (!String(x.d).startsWith('-')) ids.push(c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit }).id);
  if (row.say) c.out.strike = { n: row.n, ...row.say };
  if (cmd.charge) {
    const { dmg: _d, ...ch } = row.charge;
    c.out.charge = ch;
  }
  afterHit(c, row, crit, ids, cmd.add, foe, 'my-hit', { apart: Object.keys(late), late });
}

/**
 * Урон заклинания, который идёт и при промахе (часть с miss: холод Ледяного кинжала).
 * @param {Ctx} c @param {any} row @param {any} cmd
 */
function missDmg(c, row, cmd) {
  const rec = c.rules.spells.get(row.with), sh = c.sheet();
  if (!rec?.dmg?.some((/** @type {any} */ d) => d.miss)) return null;
  const shot = row === sh.shot;
  const entry = shot ? { id: row.with, ...row.own } : sh.spells.find((/** @type {any} */ s) => s.id === row.with && s.cls === row.cls) || sh.spells.find((/** @type {any} */ s) => s.id === row.with);
  const slot = cmd.slot ?? (shot ? row.slot : castSlot(c, rec));
  const hue = c.st.hue?.spell === rec.id ? { swap: { from: c.st.hue.from, to: c.st.hue.to } } : {};
  /** @type {string[]} */
  const ids = [], apart = [];
  rec.dmg.forEach((/** @type {any} */ d, /** @type {number} */ k) => {
    if (!d.miss) return;
    const id = spellDamage(c, rec, entry, slot, { type: cmd.type, ...hue }, 1, k, false).id;
    ids.push(id);
    if (d.apart) apart.push(id);
  });
  return { ids, parts: { apart } };
}

/** Умение после удара без кубиков: ядру прибавить нечего, окно говорит его словами («Метка», «Мистический удар»). @param {any} raw */
const saysOnly = (raw) => raw.cost === 'auto' && !raw.dmg && !raw.next && !raw.crit;

/**
 * Заклинание, которое накладывают сразу после своего попадания (when: 'my-hit'; кары 2024 года): бонусное действие и ячейка
 * уходят этим же ударом, а его «следующее попадание» (Act.next) — сам этот удар. К какому попаданию подходит, говорит if.
 * @param {Ctx} c @param {{spell: string, slot?: number, via?: string, cls?: string, opts?: any}} x @param {any} row @param {boolean} crit
 * @param {string|undefined} foe @param {string} ev
 */
function blowCast(c, x, row, crit, foe, ev) {
  const rec = c.rules.spells.get(x.spell);
  if (!rec || !onBlow(rec)) c.no('bad', 'Выберите добавку к попаданию из списка');
  if (![].concat(rec.when).includes(/** @type {never} */ (ev))) c.no('not-this', `«${rec.n}» — не к промаху`);
  const fit = fitIf(rec.if, { ...rowCtx(row), ...(foe ? foeCtx(c.st, foe) : {}) });
  if (!fit.ok) c.no('not-this', `«${rec.n}» к этой атаке не подходит: нужна ${condsText(fit.roll.length ? fit.roll : fit.bad).join(', ')}`);
  const was = c.out.cast;
  c.moment = true;
  try {
    cast(c, { t: 'cast', spell: x.spell, ...(x.slot ? { slot: x.slot } : {}), ...(x.via ? { via: x.via } : {}), ...(x.cls ? { cls: x.cls } : {}), ...(x.opts ? { opts: x.opts } : {}) });
  } finally {
    c.moment = false;
  }
  c.out.blow = [...(c.out.blow || []), { spell: x.spell, ...(c.out.cast?.slot ? { slot: c.out.cast.slot } : {}) }];
  if (was) c.out.cast = was; else delete c.out.cast;
}

/**
 * После попадания одним шагом (тред Б2): к урону атаки — добавки, которые выбрал игрок (attack {add: [{act, opts?}]}),
 * и те, что срабатывают сами (Улучшенная божественная кара). Каждая платит свою цену (ячейка, ресурс, «раз в ход»)
 * той же командой use; на крите их кости тоже удваиваются. Итог — out.sum {total, by: {вид урона: сколько}}.
 * Добавка не к этой атаке (кара — только рукопашная оружием) — отказ с подсказкой, к какой.
 * @param {Ctx} c @param {any} row строка атаки листа @param {boolean} crit @param {string[]} ids броски урона самой атаки
 * @param {any[]} [add] @param {string} [foe] по какой цели боя: добавки по отмеченной цели (Сглаз) — сами
 * @param {'my-hit'|'miss'} [ev] попадание или промах (заряды «при промахе»: Стрела-молния)
 *
 * @param {{apart?: string[], late?: Record<string, 'none'|'half'>}} [parts] броски самого заклинания, которые идут отдельно
 * (Ледяной кинжал); late — какие из них решает спасбросок цели (яд паука в облике)
 *
 * Заряд «следующее попадание» (act.next: кары, Град шипов): срабатывает сам на первой подходящей атаке и уходит; эффект кончается
 * вместе с ним, а с eff.stay остаётся на цели (цель горит, испугана) — out.adds[].spent. Урон части apart (Град шипов по цели
 * и вокруг) — отдельно: на крите не удваивается и в сумму удара не входит (out.apart); half — в сумму половина;
 * swap — урон добавки вместо урона оружия.
 */
function afterHit(c, row, crit, ids, add = [], foe, ev = 'my-hit', parts = {}) {
  // заклинания этого попадания — первыми: их урон срабатывает тем же ударом, как у всякого «следующего попадания»
  const blows = add.filter((/** @type {any} */ x) => x?.spell);
  if (blows.length) {
    add = add.filter((/** @type {any} */ x) => !x?.spell);
    for (const x of blows) blowCast(c, x, row, crit, foe, ev);
  }
  const sh = c.sheet();
  /** @type {import('./mods.js').RollCtx & {full?: boolean}} */
  const ctx = { ...rowCtx(row), ...(foe ? foeCtx(c.st, foe) : {}) };
  const trig = triggersOf({ t: ev, crit }, ctx.atk);
  const own = ids.slice();
  const wt = Array.isArray(row.t) ? row.t[0] : row.t;
  /** @type {Array<{act: string, opts?: any, auto?: boolean}>} */
  const picked = [];
  // добавочный удар тем же оружием (Рассекающее) берут уже после урона: ход помнит, чем попали
  if (ev === 'my-hit' && row.mastery === 'cleave' && c.fight) c.st.turn.used = { ...(c.st.turn.used || {}), hit: row.uid };
  /** Умения без кубиков, которым нужен ответ мастера о цели. @type {any[]} */
  const maybe = [];
  for (const x of add) {
    const a = typeof x === 'string' ? { act: x } : x;
    if (!a || typeof a.act !== 'string' || (a.opts !== undefined && (typeof a.opts !== 'object' || a.opts === null))) c.no('bad', 'Выберите добавку к попаданию из списка');
    if (picked.some((p) => p.act === a.act)) c.no('combo', 'Одну и ту же добавку дважды к одному попаданию не берут');
    picked.push({ act: a.act, opts: a.opts });
  }
  // одно из семьи на одну атаку (приёмы Мастера боевых искусств, техники Открытой ладони): считаются и те, что уже
  // потрачены на этот бросок (Точная атака) или заявлены до него (Финт, Атака с выпадом)
  const at = [...(c.h.log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack');
  const before = [...(at?.one || []), ...(c.st.ride && c.st.ride.with === (row.uid || row.with) ? [c.st.ride.by] : [])];
  const oneOf = [...before, ...picked.map((x) => x.act)].map((id) => c.rules.acts.get(id)?.a).filter((x) => x?.hitOne);
  const pair = oneOf.find((x, i) => oneOf.findIndex((y) => y.hitOne === x.hitOne) < i);
  if (pair) c.no('combo', `На одну атаку берут что-то одно: «${oneOf.find((x) => x.hitOne === pair.hitOne)?.n}» или «${pair.n}»`);
  // само: умения «после попадания» без решения игрока, если условие известно и подходит
  for (const view of sh.acts) {
    const raw = c.rules.acts.get(view.id)?.a;
    // заряд «следующее попадание» срабатывает и без урона (Опутывающий удар — только спасбросок)
    // «попадание — критическое» решено ещё до урона (autoCrit)
    if (!raw || raw.cost !== 'auto' || raw.crit || view.ok === false || !whenFits(raw, trig)) continue;
    if (picked.some((p) => p.act === view.id)) continue;
    // «раз в ход» уже было (Древние защитники): молчит
    if (raw.use && sh.res[view.id]?.left === 0) continue;
    const cond = raw.if ? c.subst().any(raw.if) : undefined;
    if (raw.if && typeof cond !== 'string') continue;
    const fit = fitIf(cond, ctx);
    if (!fit.ok) continue;
    // на ком, не сказано, а врагов на поле несколько: само не ляжет, только слова
    if (raw.eff?.foe && !foe && foesOf(c.st).some((x) => !x.down)) maybe.push({ act: view.id, rolls: [], said: true });
    else if (!fit.ask.length) picked.push({ act: view.id, auto: true });
    // кубиков у умения нет, а подходит ли цель, знает только мастер: слова говорятся с «если» (Смертельный удар)
    else if (saysOnly(raw) && !(fit.ask.includes('target:surprised') && (c.st.turn?.round ?? 1) > 1)) maybe.push({ act: view.id, rolls: [], said: true, ask: fit.ask, ...(view.save ? { save: view.save } : {}) });
  }
  /** @type {any[]} */
  const adds = [];
  // сначала то, без чего другое не срабатывает (Скрытая атака — до Могильных воплей)
  picked.sort((x, y) => Number(!!c.rules.acts.get(x.act)?.a?.needs) - Number(!!c.rules.acts.get(y.act)?.a?.needs));
  /** @type {string[]} */
  const apart = [...(parts.apart || [])];
  if (apart.length) ids = ids.filter((id) => !apart.includes(id));
  /** @type {Set<string>} урон не цели удара, а другому существу (Широкий удар) */
  const others = new Set();
  /** @type {Set<string>} */
  const halves = new Set();
  /** урон, к которому ничего не прибавляется (Act.fixed) @type {Set<string>} */
  const fixed = new Set();
  /** урон, который решает спасбросок цели (яд на клинке): 'none' — при успехе его нет, 'half' — половина @type {Record<string, 'none'|'half'>} */
  const late = { ...(parts.late || {}) };
  let swap = false;
  /** весь урон удара становится этого вида (Планарный воин: силовым полем) @type {string|undefined} */
  let recolor;
  for (const p of picked) {
    const view = c.sheet().acts.find((/** @type {any} */ a) => a.id === p.act);
    const raw = view && (c.rules.acts.get(view.id)?.a || view);
    if (!raw) c.no('none', 'Такого умения у героя нет');
    const name = raw.n || view.src?.n || raw.id;
    if (!whenFits(raw, trig)) c.no('not-this', ev === 'miss' ? `«${name}» — не к промаху` : `«${name}» — не к попаданию атакой`);
    const cond = raw.if ? c.subst().any(raw.if) : undefined;
    const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
    if (!fit.ok) {
      const nameOf = (/** @type {string} */ id) => c.rules.spells.get(id)?.n || c.rules.acts.get(id)?.a?.n || id;
      // не то оружие (не выбранное кэнсэем, не монашеское): так и сказать, вид атаки тут ни при чём
      const item = fit.bad.filter((/** @type {string} */ x) => x.startsWith('item:'));
      const why = item.length ? `нужно бить ${condsText(item).join(', ')}` : fit.roll.length ? `нужна ${condsText(fit.roll).join(', ')}` : condsText(fit.bad, nameOf).join(', ');
      c.no('not-this', `«${name}» к этой атаке не подходит: ${why}`);
    }
    const nat = raw.face !== undefined && ev === 'my-hit' ? hitNat(c.h.log || [], row, crit) : undefined;
    if (nat !== undefined && nat < raw.face) c.no('not-this', `«${name}»: только когда на к20 атаки ${faceWords(raw.face)}, а выпало ${nat}`);
    // только вместе с другой добавкой к этому же попаданию (Могильные вопли — сразу после Скрытой атаки)
    if (raw.needs && !picked.some((x) => x.act === raw.needs)) {
      const what = c.rules.acts.get(raw.needs)?.a?.n || c.sheet().acts.find((/** @type {any} */ x) => x.id === raw.needs)?.n || raw.needs;
      c.no('need-with', `«${name}» срабатывает вместе с «${what}». Отметьте и её`, { go: 'again' });
    }
    c.hit = { crit, t: wt, die: dieOf(row), ...(row.mod !== undefined ? { mod: row.mod, ab: row.abBy ?? row.ab } : {}), ...(row.uid ? { uid: row.uid } : {}), ...(foe ? { foe } : {}) };
    // умение, которое само кладёт отметку на цель попадания (Предпочтительный противник): цель — та, по которой попали
    const opts = foe && raw.eff?.foe && p.opts?.foe === undefined ? { ...(p.opts || {}), foe } : p.opts;
    try {
      use(c, { t: 'use', act: p.act, opts });
    } finally {
      c.hit = null;
    }
    const u = c.out.use;
    delete c.out.use;
    const spent = c.out.spent;
    delete c.out.spent;
    // кости урона по частям: часть apart — отдельно, half — в сумму половина
    const dmgRolls = u.rolls.filter((/** @type {string} */ id) => (c.h.log || []).find((/** @type {any} */ e) => e.id === id)?.kind === 'dmg');
    // попадание проходит точно, а этот урон — только если цель провалит спасбросок: в итог удара он не идёт, его называют отдельно
    // (у Стрелы-молнии спасбросок решает урон вокруг цели, у площади — урон тех, кто рядом: там всё сказано частью apart)
    const bySave = raw.save && !raw.save.full && !raw.area && !(raw.dmg || []).some((/** @type {any} */ d) => d.apart === 'other');
    dmgRolls.forEach((/** @type {string} */ id, /** @type {number} */ i) => {
      const part = (raw.dmg || [])[i] || {};
      if (bySave) late[id] = raw.save.half ? 'half' : 'none';
      if (part.apart) {
        // both — с этого уровня класса тот же урон получает и цель удара (Друг смерти)
        const both = part.both !== undefined && (sh.levels[view.src?.cls ?? ''] ?? 0) >= part.both;
        if (both) {
          ids.push(id);
          c.out.both = [...(c.out.both || []), id];
        } else apart.push(id);
        if (part.apart === 'other') others.add(id);
      }
      else if (late[id]) apart.push(id);
      else {
        ids.push(id);
        if (part.half) halves.add(id);
      }
    });
    if (raw.swap) swap = true;
    if (raw.recolor) recolor = raw.recolor;
    if (raw.fixed) for (const id of dmgRolls) fixed.add(id);
    adds.push({ act: p.act, rolls: u.rolls, ...(u.save ? { save: u.save } : {}), ...(p.auto ? { auto: true } : {}), ...(saysOnly(raw) ? { said: true } : {}), ...(spent ? { spent } : {}) });
  }
  adds.push(...maybe);
  // прибавка оплаченной атаки (Ответный удар, Удар по метке): только если эта атака попала; на крите кости вдвое
  // то же с костью, заявленной до броска атаки (Финт, Атака с выпадом)
  for (const gd of [c.st.turn?.used?.gdmg, c.st.ride]) {
    if (!gd || gd.with !== (row.uid || row.with)) continue;
    if (gd === c.st.ride) delete c.st.ride; else delete c.st.turn.used.gdmg;
    if (ev === 'my-hit') {
      const rolls = gd.d.map((/** @type {any} */ d) => {
        const t = d.t === 'weapon' ? wt : d.t;
        // «ещё одна кость оружия», заявленная до броска: какое оружие, известно только теперь (Меткость линз)
        return c.dice(d.d, { kind: 'dmg', of: gd.by, tags: t ? [t] : undefined, owner: gd.owner, more: d.t === 'weapon' && /\(die\)/.test(String(d.d)) ? { ...gd.more, die: dieOf(row) } : gd.more, crit: crit || undefined }).id;
      });
      ids.push(...rolls);
      adds.push({ act: gd.by, rolls, auto: true });
    }
  }
  // урон добавки вместо урона оружия (Стрела-молния): броски оружия остаются в журнале, в сумму не идут
  if (swap) ids = ids.filter((id) => !own.includes(id));
  /** @type {Record<string, number>} */
  const by = {};
  let total = 0;
  for (const id of ids) {
    const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
    if (!e) continue;
    const t = e.tags?.[0] ?? wt ?? 'none';
    const n = halves.has(id) ? Math.floor(e.total / 2) : e.total;
    // кость, которой на этой ступени ещё нет (Громовой клинок до 5 уровня: 0к8), не показывается видом урона с нулём
    if (!n && !(t in by) && !e.dice?.length && !e.mod) continue;
    by[t] = (by[t] || 0) + n;
    total += n;
  }
  // прибавка к урону по отмеченной цели из изменений эффекта (Проклятие Ведьмовского клинка: + бонус мастерства)
  if (foe && (ev === 'my-hit' || ids.some((id) => !fixed.has(id)))) {
    const keys = ['dmg.all', `dmg.${ctx.spell ? 'spell' : 'weapon'}`, ...(row.range ? [`dmg.${row.range}`, `dmg.${row.range}-${ctx.spell ? 'spell' : 'weapon'}`] : [])];
    /** @type {any[]} */
    const plus = [];
    for (const h of foeMods(sh, keys, ctx)) {
      const n = sh.valueOf(h);
      if (!n) continue;
      by[wt ?? 'none'] = (by[wt ?? 'none'] || 0) + n;
      total += n;
      plus.push({ from: h.src.id, n });
    }
    if (plus.length) c.out.plus = plus;
  }
  // заклинание с эффектом «при попадании» (Направляющий снаряд): эффект ложится на цель только сейчас
  const hitRec = row.kind === 'spell' && ev === 'my-hit' ? c.rules.spells.get(row.with) : undefined;
  if (hitRec?.eff?.hit && foe && foe !== OTHER) addAct(c, { id: hitRec.id, src: 'spell', left: hitRec.eff.dur, opts: { foe } });
  // умения под броском (переброс, «по максимуму») видят и этот урон
  const seen = [...ids, ...apart.filter((id) => late[id])];
  c.out.dmg = seen;
  sayDmg(c, seen, ctx, { own: wt, foe: foe && foe !== OTHER });
  if (adds.length) c.out.adds = adds;
  if (recolor) {
    for (const k of Object.keys(by)) delete by[k];
    by[recolor] = total;
  }
  c.out.sum = { total, by };
  // провал удваивает весь урон удара (Смертельный удар): удвоить цели с хитами — «Провалила» после урона (foe.hurt again)
  const twice = total > 0 && adds.find((x) => c.rules.acts.get(x.act)?.a?.double);
  if (twice) c.out.double = { act: twice.act, by: { ...by }, ...(foe && foe !== OTHER ? { foe } : {}) };
  // броски, от которых в итог идёт половина (Стрела-молния мимо): без этого после переброса кости итог не пересчитать (after.js)
  if (halves.size) c.out.half = [...halves];
  if (apart.length) {
    /** @type {Record<string, number>} */
    const aby = {};
    let atotal = 0;
    for (const id of apart) {
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
      if (!e) continue;
      const t = e.tags?.[0] ?? 'none';
      aby[t] = (aby[t] || 0) + e.total;
      atotal += e.total;
    }
    c.out.apart = { rolls: apart, total: atotal, by: aby, ...(Object.keys(late).length ? { late } : {}) };
  }
  // цель боя с хитами (Поле боя): урон удара отнимается сам, с её сопротивлениями; отдельный урон (Град шипов) — тоже по ней
  const near = apart.filter((id) => !others.has(id));
  if (foe && foe !== OTHER && (total > 0 || near.length)) {
    const all = { ...by };
    for (const id of near) {
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
      if (e) all[e.tags?.[0] ?? 'none'] = (all[e.tags?.[0] ?? 'none'] || 0) + e.total;
    }
    const mine = new Set([...ids, ...near]);
    const through = throughOf(sh, (c.h.log || []).filter((/** @type {any} */ x) => mine.has(x.id)), ctx, wt);
    // «Путь в могилу»: следующая попавшая атака — с уязвимостью ко всему её урону, и проклятие снято
    const curse = (c.st.act || []).filter((/** @type {any} */ a) => markedBy(a).includes(foe) && actRec(c.rules, a)?.eff?.foe?.vul);
    const how = { through, ...(curse.length ? { vul: true } : {}) };
    hurtFoe(c, foe, all, how);
    // число для мастера: проклятие уже снято, и больше о нём никто не напомнит (ОЩ-110)
    for (const x of curse) c.out.say = [...(c.out.say || []), { n: c.rules.acts.get(x.id)?.a?.n || x.id, v: `цель уязвима к этому удару, урон вдвое. Назовите ${2 * Object.values(all).reduce((/** @type {number} */ m, v) => m + Number(v), 0)}` }];
    const thru = Object.keys(through);
    markTo(c, [...ids, ...near], [{ id: foe, ...(thru.length ? { thru } : {}), ...(curse.length ? { vul: true } : {}) }]);
    for (const a of curse) endAct(c, a);
  }
}

/**
 * Умение «попадание по такой цели — критическое» (crit: true; Ликвидация — по застигнутой врасплох), условие решено по цели.
 * @param {Ctx} c @param {any} row @param {string} foe @returns {string|undefined} id умения
 */
function autoCrit(c, row, foe) {
  const sh = c.sheet();
  const ctx = { ...rowCtx(row), ...foeCtx(c.st, foe) };
  const trig = triggersOf({ t: 'my-hit' }, ctx.atk);
  for (const view of sh.acts) {
    const raw = c.rules.acts.get(view.id)?.a;
    if (!raw?.crit || view.ok === false || !whenFits(raw, trig)) continue;
    const cond = raw.if ? c.subst().any(raw.if) : undefined;
    const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
    if (fit.ok && !fit.ask.length) return raw.id;
  }
  return undefined;
}

/**
 * Вернуть кость, потраченную на этот бросок: по правилам она тратится, только если бросок после неё удался
 * (Самонаводящиеся удары, Пси-усиленная сноровка). @param {Ctx} c @param {any} e бросок из журнала
 */
export function dieBack(c, e) {
  for (const x of e.back || []) {
    const left = (c.st.res?.[x.res] || 0) - x.n;
    c.st.res = { ...(c.st.res || {}), [x.res]: left };
    if (left <= 0) delete c.st.res[x.res];
    c.emit('res.gain', { res: x.res, n: x.n });
    c.out.back = { act: x.by, res: x.res, n: x.n };
  }
  delete e.back;
  c.dirty();
}

/** die.back {roll}: проверка всё равно не удалась, а Сл ядро не знало: кость возвращается. @param {Ctx} c @param {any} cmd */
export function dieBackCmd(c, cmd) {
  const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === cmd.roll);
  if (!e?.back) c.no('none', 'К этому броску нет кости, которую можно вернуть');
  dieBack(c, e);
  c.h.log = [...c.h.log];
  c.out.roll = e.id;
}

/** Размер кости урона оружия этой атаки: 2к6 → 6. @param {any} row @returns {number|undefined} */
function dieOf(row) {
  const m = /d(\d+)/.exec(String(row?.dmg ?? ''));
  return m ? Number(m[1]) : undefined;
}

/** Подходит ли атака под оплаченные умением (grant.only). @param {string} only @param {any} a */
export function grantOk(only, a) {
  // то же, что grantFits; метательным — и оружием, которое можно метнуть (метнут при атаке)
  if (only === 'thrown') return a.kind === 'weapon' && ((a.range === 'ranged' && (a.props || []).includes('thrown')) || (!!a.throw && !a.throw.impro));
  return grantFits(only, a);
}

/** Подходит ли атака к оплаченным умением (grant.only). @param {string} only @param {any} row */
export function grantFits(only, row) {
  // удар без оружия — тоже рукопашная атака оружием (PHB 2014, гл. 9, с исправлениями): Ответный удар кулаком можно
  if (only === 'unarmed') return row.kind === 'unarmed';
  // тем же оружием, которым попали (Рассекающее); пока не попали — любым
  if (only.startsWith('uid:')) return row.uid === only.slice(4) && !row.thrown;
  if (only === 'same') return row.kind === 'weapon';
  // безоружный удар или оружие монаха, и дальнобойное, если оно выбрано (Атака, наделённая ци)
  if (only === 'monk') return row.kind === 'unarmed' || (row.kind === 'weapon' && !!row.monk);
  // только этим оружием («Эксперт в арбалетах»: ручной арбалет), и волшебным на его основе
  if (only.startsWith('with:')) return row.kind === 'weapon' && !row.thrown && only.slice(5).split('|').some((x) => x === row.with || x === row.base);
  // умение-оружие, которым бьют действием «Атака» (рукавица доспеха, когти зверя), — такая же атака оружием
  const own = row.kind === 'act' && !row.spell && row.cost === 'action';
  if (only === 'weapon') return row.kind === 'weapon' || row.kind === 'unarmed' || own;
  // «рукопашным оружием в руке» (Громовой клинок): кулак не годится
  // оружием, которым владеешь, любым: кулак не годится (Меткий удар 2024)
  if (only === 'weapon-prof') return row.kind === 'weapon' && !!row.prof;
  if (only === 'melee-held') return row.kind === 'weapon' && row.range === 'melee';
  if (only === 'melee' || only === 'melee-weapon') return row.range === 'melee' && (row.kind === 'weapon' || row.kind === 'unarmed' || own);
  if (only === 'ranged-weapon') return row.range === 'ranged' && row.kind === 'weapon';
  // метательным оружием (Быстрый бросок): брошенное рукопашное или дротик
  if (only === 'thrown') return row.kind === 'weapon' && row.range === 'ranged' && (!!row.thrown || (row.props || []).includes('thrown'));
  return false;
}

/** Помнит, что этим умением заменили атаку или удар (в этом действии или шквале). @param {any} st @param {string} id */
function swapped(st, id) {
  const u = st.turn.used;
  u.swap = { ...(u.swap || {}), [id]: (u.swap?.[id] || 0) + 1 };
}

/** Почему нельзя взять −5/+10: что сделать. @param {Ctx} c @param {any} row */
function powerWhy(c, row) {
  const srcs = (c.sheet().changes.byKey.get('power.attack') || []).map((/** @type {any} */ e) => e.src?.id);
  if (srcs.includes('great-weapon-master') && row.range === 'melee') return '−5/+10 — только рукопашной атакой тяжёлым оружием, которым владеете. Возьмите в руки тяжёлое оружие';
  if (srcs.includes('sharpshooter') && row.range === 'ranged') return '−5/+10 — только дальнобойным оружием, которым владеете';
  return '−5/+10 дают черты «Мастер большого оружия» (тяжёлое рукопашное) и «Меткий стрелок» (дальнобойное оружие)';
}

/** Сколько атак даёт мультиатака облика; из нескольких на выбор — самая длинная. @param {Ctx} c @param {any} form */
function multiCount(c, form) {
  const sizes = (form.multis || []).map((/** @type {any[]} */ list) => list.reduce((/** @type {number} */ n, /** @type {any} */ m) => {
    try {
      return n + (typeof m.n === 'number' ? m.n : c.num(m.n));
    } catch {
      return n + 1;
    }
  }, 0));
  return Math.max(1, ...sizes);
}

/**
 * Атака чужого тела с перезарядкой (Паутина гигантского паука): платится при броске, вернётся на к6 в начале хода.
 * Перезаряжается вся мультиатака (of) — платит её первый удар, остальные удары этого хода идут за него.
 * @param {Ctx} c @param {any} row
 */
function bodyRecharge(c, row) {
  const st = c.st;
  const { at, ready, of } = row.recharge;
  const id = of ?? row.with;
  /** @type {any} */
  const u = c.fight && st.turn.me ? (st.turn.used = st.turn.used || {}) : null;
  if (of && u?.rcMulti === of) return;
  if (!ready) c.no('recharge', `«${row.n}» перезаряжается: к6 в начале вашего хода, на ${at}–6 снова готово`);
  st.form.rc = [...(st.form.rc || []), id];
  if (of && u) u.rcMulti = of;
}

/**
 * Что даёт атаке названная цель: отметка героя (Клятва вражды, Проклятие Ведьмовского клинка), состояния цели и
 * «атаки по цели с преимуществом» (Огонь фей). Одно и то же для удара оружием и для атаки заклинанием.
 * @param {Ctx} c @param {any} row @param {string} foe
 * @returns {{adv: number[], advBy: Array<{d: number, n: string}>, q: any, used: any[]}} used — одноразовое, гаснет с этой атакой
 */
export function foeSides(c, row, foe) {
  const { st } = c;
  const sh = c.sheet();
  /** @type {number[]} */
  const adv = [];
  /** @type {Array<{d: number, n: string}>} */
  const advBy = [];
  let q = row;
  // по отмеченной цели: преимущество (Клятва вражды), крит с меньшего числа (Проклятие Ведьмовского клинка)
  const fctx = { ...rowCtx(row), ...foeCtx(st, foe) };
  const range = row.range;
  const advKeys = ['adv.d20', 'adv.attack', ...(range ? [`adv.attack-${range}`] : [])];
  const disKeys = advKeys.map((k) => k.replace('adv.', 'dis.'));
  const fAdv = foeMods(sh, advKeys, fctx);
  const fDis = foeMods(sh, disKeys, fctx);
  if (fAdv.length) adv.push(1);
  if (fDis.length) adv.push(-1);
  for (const x of fAdv) advBy.push({ d: 1, n: `${x.src?.n || 'отметка'} на цели` });
  for (const x of fDis) advBy.push({ d: -1, n: `${x.src?.n || 'отметка'} на цели` });
  const crit = foeMods(sh, ['crit.range'], fctx).map((/** @type {any} */ x) => sh.valueOf(x));
  if (crit.length) q = { ...row, crit: Math.min(row.crit ?? 20, ...crit) };
  // состояния цели (Поле боя): сбита с ног, опутана, невидима — преимущество или помеха сами
  const fa = foeAdv(st, foe, row, c.rules, sh);
  adv.push(...fa.adv);
  if (fa.why.length) c.out.foeAdv = fa.why;
  fa.adv.forEach((d, i) => advBy.push({ d, n: (fa.why[i] || 'состояние цели').replace(/: (преимущество|помеха)$/, '') }));
  if (fa.critNear) c.out.critNear = true;
  // одноразовое «следующая атака по цели с преимуществом» (Направляющий снаряд) уходит с этой атакой
  return { adv, advBy, q, used: fa.used || [] };
}

/**
 * Преимущество от экрана для броска, который рождается внутри другой команды (концентрация после урона):
 * слово мастера (cmd.adv) и вдохновение по книге (cmd.insp — тратится только здесь, когда бросок правда есть).
 * @param {Ctx} c @param {any} cmd @returns {{adv: number[], advBy: Array<{d: number, n: string}>}}
 */
export function advFrom(c, cmd) {
  const adv = [cmd?.adv ?? 0];
  if (cmd?.insp) adv.push(inspAdv(c));
  const advBy = [...(cmd?.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...(cmd?.insp && adv[1] ? [{ d: adv[1], n: 'вдохновение' }] : [])];
  return { adv, advBy };
}

/**
 * Вдохновение по книге: преимущество на этот бросок (до броска). Переброс (inspReroll) — после броска.
 * @param {Ctx} c @returns {number}
 */
export function inspAdv(c) {
  const st = c.st;
  if (inspReroll(c.h, c.rules)) c.no('insp-reroll', c.h.house?.rules?.insp_any ? 'У мастера вдохновение — переброс: бросьте, потом перебросьте любой кубик' : 'Вдохновение — переброс: бросьте, потом перебросьте любой кубик', { go: 'reroll' });
  if (!(st.insp > 0)) c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
  st.insp--;
  c.emit('insp', { n: st.insp });
  return 1;
}

// ——— умение ———

/** Умения, которые меняют уже сделанный бросок (переброс, ещё к20, кость к итогу, успех, 20). */
const ROLL_FIX_HOOKS = new Set(['reroll-fail', 'lucky', 'add-to-roll', 'roll-pass', 'roll-twenty']);

/**
 * Можно ли умением героя менять бросок другого существа (призванного). По книге — только то, что так и написано:
 * «бросок существа, которое вы видите» (Подчинение удачи, Космическое знамение, Благословение бога войны —
 * when 'other-roll') или «вы или существо в 30 футах» (Проблеск гениальности — anyRoll). Везунчик, Алмазная душа,
 * Упорный, Удача Тёмного и подобные — только к своему броску.
 * @param {any} raw умение @returns {boolean}
 */
export function anyRollOk(raw) {
  return !!raw?.anyRoll || /** @type {string[]} */ ([]).concat(raw?.when ?? []).flatMap((w) => w.split(',')).includes('other-roll');
}

/** Бросок призванного из журнала и умение «только к своему броску»: что сделать словами, или null. @param {any} raw @param {any} e @param {string} name */
function ownRollOnly(raw, e, name) {
  if (!e?.sum || anyRollOk(raw)) return null;
  return `«${name}» — только к своему броску. К броску призванного подходит то, что меняет бросок другого существа`;
}

/**
 * Умение применяют к только что сделанному спасброску от смерти (последний бросок журнала).
 * @param {Ctx} c @param {any} raw @param {any} opts
 */
function onDeathRoll(c, raw, opts) {
  if (!ROLL_FIX_HOOKS.has(raw.hook)) return false;
  const log = c.h.log || [];
  const last = log[log.length - 1];
  if (!last || last.kind !== 'death') return false;
  return c.viaReroll ? true : opts.roll === last.id;
}

/** К каким броскам журнала подходит слово «когда» умения-переброса (hook reroll-fail). */
const REROLL_KINDS = /** @type {Record<string, string[]>} */ ({
  'fail-save': ['save', 'conc', 'death'], save: ['save', 'conc', 'death'], 'fail-check': ['check', 'skill', 'init'], check: ['check', 'skill', 'init'],
  'check-or-save': ['check', 'skill', 'init', 'save', 'conc', 'death'], miss: ['attack'], attack: ['attack'], 'spell-miss': ['attack'],
});

/**
 * Подходит ли умение-переброс к этому броску из журнала: null — да, иначе что сделать словами.
 * «Ищущее заклинание» (when spell-miss) — только бросок атаки заклинанием; «Упорный» (fail-save) — только спасбросок.
 * @param {Ctx} c @param {string} id умение @param {any} e запись журнала
 * @returns {string|null}
 */
export function rerollFits(c, id, e) {
  const raw = c.rules.acts.get(id)?.a ?? c.rules.spells.get(id);
  if (!raw) return null;
  const whens = /** @type {string[]} */ ([]).concat(raw.when ?? []).flatMap((w) => w.split(','));
  const name = raw.n || c.sheet().acts.find((/** @type {any} */ x) => x.id === id)?.src?.n || id;
  if (!whens.length) return null;
  const own = ownRollOnly(raw, e, name);
  if (own) return own;
  if (!whens.some((w) => (REROLL_KINDS[w] || [e.kind]).includes(e.kind))) return `«${name}» к такому броску не подходит`;
  // только маленькое число (Настороженность: 9 и меньше)
  if (raw.to !== undefined && !(e.nat < raw.to)) return `«${name}» — когда на к20 выпало меньше ${raw.to}`;
  // «только Запугивание или Убеждение» (Драконье присутствие): другой проверке не помогает
  if (raw.kinds && !kindFits(raw.kinds, e)) return `«${name}» — только к проверке: ${raw.kinds.map((/** @type {string} */ k) => /** @type {any} */ (D.SKILLS)[k]?.n || k).join(', ')}`;
  if (whens.includes('spell-miss') && !whens.includes('miss') && !c.rules.spells.has(e.of)) return `«${name}» — только к броску атаки заклинанием`;
  return null;
}

/**
 * use {act, opts?}: умение класса, расы, вещи, вариант (метамагия отдельно — в cast) или общее действие боя (Уклонение…).
 * opts: n (сколько потратить), slot (ячейка), alt (заплатить другим способом), self, creature (облик), type, spell (опции заклинания).
 * mode — удар вещью по шагам, как обычная атака (Алексей 2026-12-23: «не спрашивали, попал я или не попал»): 'hit' платит
 * цену и бросает только атаки, 'dmg' — урон попавших (hits: по элементу на попадание, true — крит). Без mode — всё разом.
 * @param {Ctx} c @param {any} cmd
 */
export function use(c, cmd, redo = false) {
  if (cmd.mode === 'dmg') { blowDmg(c, cmd); return; }
  const sh = c.sheet();
  const st = c.st;
  let opts = fullOpts(cmd.opts || {});
  const view = sh.acts.find((/** @type {any} */ a) => a.id === cmd.act);
  const basic = view ? null : basicAct(c.rules, cmd.act);
  if (sh.body && !view) {
    const why = basic ? bodyBasic(sh.body, basic.id, c.rules) : sh.off.find((/** @type {any} */ x) => x.kind === 'act' && x.id === cmd.act)?.why;
    const g = c.rules.acts.get(cmd.act);
    if (why) c.no('form', bodyWords(why, sh.body, basic?.n || g?.a?.n || c.rules.spells.get(g?.a?.spell)?.n || c.rules.items.get(g?.owner?.id)?.n || cmd.act), { go: BODY_GO });
  }
  if (!view && !basic) c.no('none', 'Такого умения у героя нет');
  if (view?.told) c.no('once', `«${view.n}» — один раз, и это уже было`);
  // при скорости 0 «Уклонение» ничего не даёт (PHB гл. 9): действие не пропадёт зря
  if (basic?.id === 'dodge' && rooted(sh) && !sh.cond.includes('incapacitated') && !sh.no.action) c.no('speed', 'Скорость 0: Уклонение сейчас ничего не даст. Сначала верните себе скорость', { go: 'cond' });
  if (view?.recharge && !view.recharge.ready) c.no('recharge', `«${view.n}» ещё не готово: в начале вашего хода бросается к6, на ${view.recharge.at}–6 оно вернётся. Короткий отдых возвращает его сразу`);
  if (basic?.id === 'ready') c.no('bad', 'Подготовка: назовите условие и что сделаете, в «Общих действиях» → «Подготовка»');
  if (basic?.id === 'opportunity') c.no('bad', 'Провоцированная атака — бросок атаки: выберите рукопашную атаку в «Общих действиях» → «Провоцированная атака»');
  /** @type {any} */
  let raw = basic || c.rules.acts.get(view.id)?.a || view;
  // вид урона выбран чертой, и видов два: какой из них, спросят здесь же
  if (raw.dmg?.some((/** @type {any} */ d) => typeof d.t === 'string' && d.t.startsWith('$'))) raw = { ...raw, dmg: raw.dmg.map((/** @type {any} */ d) => ({ ...d, t: Array.isArray(d.t) ? d.t : kindsOf(c.subst(), d.t) })) };
  const name = raw.n || view?.src?.n || raw.id;
  const owner = { cls: view?.src?.cls, ...(view?.item ? { item: view.item } : {}) };
  // чужой ход виден сразу: о нём раньше вопросов
  c.early = c.fight && !st.turn.me && !c.hit && view && !view.from && !view.flow && (raw.cost === 'action' || raw.cost === 'bonus') ? () => c.spend(raw.cost) : null;
  // Дикий инстинкт: застигнут врасплох, но первым делом вошёл в Ярость — ход обычный
  if (raw.id === 'rage' && st.turn?.surp && st.turn.me && sh.changes.get('surprise.rage').length) { delete st.turn.surp; delete st.turn.was; }
  if (raw.cost === 'auto' && !c.hit) c.no('auto', `«${name}» срабатывает само, нажимать не нужно`);
  // к броску призванного — только умения, которые по книге меняют бросок другого существа
  if (ROLL_FIX_HOOKS.has(raw.hook) && opts.roll !== undefined) {
    const own = ownRollOnly(raw, (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll), name);
    if (own) c.no('not-this', own);
  }
  // умение-атака — строка атаки листа: оплату и проверку ведёт attack, урон — после «попал» (PHB гл. 9)
  const asAtk = !!(/** @type {any} */ (c).asAtk);
  if (view?.row && !asAtk) c.no('as-attack', `«${name}» — это атака: бросьте к20 в её шторке атаки, урон — после «Попал»`, { go: 'attack' });
  if (view && view.ok === false) {
    // куда нажать, чтобы стало можно: выбор режима — в «Отдыхе»; умение, которое надо сначала включить, — оно само
    const on = new Set((c.st.act || []).map((/** @type {any} */ x) => x.id));
    const first = String(raw.if).split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('act:')).flatMap((t) => t.slice(4).split('|')).find((id) => !on.has(id) && c.rules.acts.get(id) && !c.rules.acts.get(id)?.a?.eff?.onZero);
    c.no('if', `«${name}» сейчас не подходит: ${ifText(c, raw.if)}`, { go: /(^|& *)mode:/.test(raw.if) ? 'mode.set' : first ? 'act:' + first : ifGo(c, raw.if) });
  }
  // умения «хиты упали до 0» (Пылающее возрождение, Сила перед смертью, Душа артефакта) работают именно без сознания
  if (/** @type {string[]} */ ([]).concat(raw.when ?? []).flatMap((w) => w.split(',')).includes('zero') && !c.st.death?.dead) {
    // можно
  } else if (ifDead(raw)) {
    // умение «вы умерли» (Кольцо временного спасения) работает только у погибшего: при 0 хитов вещь не сгорает зря (ОЩ-147)
    if (!c.st.death?.dead) c.no('not-this', `«${name}» срабатывает, только когда герой умер. Сейчас он жив`);
  } else if (onDeathRoll(c, raw, opts)) {
    // можно: спасбросок от смерти — тоже спасбросок, а Везунчик и перебросы действием не являются. Меняют только что
    // сделанный бросок, даже если он стал третьим провалом (последствие пересчитается)
  } else if (raw.id === 'portent-self' && c.st.death && !c.st.death.dead) {
    // можно: знамение не действие, а спасбросок от смерти такой же спасбросок; решают до броска
  } else alive(c);
  // свиток заклинания: какое заклинание записано и понятно ли оно герою — до оплаты (отказ ничего не стоит)
  const scroll = raw.scroll !== undefined ? scrollPlan(c, raw, view, opts) : null;
  // заклинание, сохранённое в вещи (кольцо хранения заклинаний, самоцвет, татуировка): какое — до оплаты
  const stored = raw.store ? storePlan(c, raw, view, opts) : null;
  // «не чаще раза в ход» (Знамение, Магическая встряска): счёт на ход, у нескольких умений бывает общий; вне боя ходов нет
  // отказ — раньше вопросов «на кого?» и «какой вид?»
  if (raw.turnOnce && c.fight && (c.st.turn.used?.once || []).includes(raw.turnOnce)) c.no('once', `«${name}» — раз в ход. В этот ход уже было`);
  // лишняя кость урона с видом на выбор у эффекта вещи (лук «Крыло дракона»): вид выбирают при включении и помнят
  const pickT = (raw.eff?.mods || []).find((/** @type {any} */ m) => typeof m.k === 'string' && m.k.startsWith('dmg.dice.') && Array.isArray(m.t));
  if (pickT && !(typeof opts.type === 'string' && pickT.t.includes(opts.type))) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pickT.t } });
  const hook = raw.hook ? HOOK_RUN[raw.hook] : null;
  // умение, которое отмечают при наложении заклинания («Перегрузка»), отдельной кнопкой не включается
  if (raw.hook && !hook && /** @type {string[]} */ ([]).concat(raw.when || []).includes('cast')) c.no('with-cast', `«${name}» включается на самом заклинании: откройте заклинание и отметьте «${name}» перед тем, как наложить`);
  if (raw.hook && !hook) c.no('later', `«${name}» лист пока не считает сам: сыграйте по описанию, а запас поправьте вручную`);
  // бесплатный раз потрачен, а запас другой оплаты есть (кость псионики, ци, безделушка души): платить ли, решает игрок
  // так же и умение, которое платит чужим запасом, а он кончился (Аспект вирма: вторая аура — за 3 ци)
  const dry = raw.use ? !((sh.res[raw.id]?.left ?? 0) > 0)
    : (raw.pay || []).some((/** @type {any} */ p) => typeof p.res === 'string' && !!sh.res[p.res] && !sh.res[p.res].free && sh.res[p.res].left < (typeof p.n === 'number' ? p.n : 1));
  if (raw.payAlt && !opts.alt && dry && altOpen(sh, raw, owner.cls)) {
    c.no('need', `${raw.use ? `Бесплатно «${name}» уже было` : `Запас для «${name}» кончился`}. Можно заплатить: ${payText(c, raw.payAlt)}`, { need: { field: 'alt', n: 'Чем заплатить', from: [true], words: { true: `Заплатить: ${payText(c, raw.payAlt)}` } } });
  }
  // другая оплата (payAlt): вместо использования или ячейки — единицы чародейства; у цены бывает уровень «с какого»
  const alt = !!opts.alt;
  if (alt) {
    if (!raw.payAlt) c.no('no-alt', `У «${name}» нет другой оплаты`);
    const lvl = owner.cls ? sh.levels[owner.cls] ?? 0 : sh.lvl;
    const at = Math.max(0, ...raw.payAlt.map((/** @type {any} */ p) => p.at ?? 0));
    if (lvl < at) c.no('alt-later', `Так платить можно с ${at} уровня`);
  }
  // несколько умений одним действием (combo: «Откровение во плоти»)
  /** @type {any[]} */
  const also = [];
  for (const id of opts.also || []) {
    const v2 = sh.acts.find((/** @type {any} */ a) => a.id === id);
    const r2 = v2 && c.rules.acts.get(id)?.a;
    // joins — разные умения, но бонусное действие на них одно (руки и лик астрального тела)
    const joint = !!r2 && joinsAt(raw, sh, view) && raw.joins.includes(id);
    if (!r2 || (!joint && (!raw.combo || !r2.combo || r2.cost !== raw.cost || v2.src?.id !== view?.src?.id))) c.no('combo', `«${r2?.n ?? id}» вместе с «${name}» одним действием нельзя`);
    if (id === raw.id || also.some((x) => x.raw.id === id)) c.no('combo', 'Одно и то же дважды не берут');
    also.push({ view: v2, raw: r2 });
  }
  // Парирование и другие «урон меньше»: число вычитает сама запись урона, отдельным нажатием кость пропала бы зря
  if (raw.less !== undefined && !c.inDmg && !lessAlone(raw, view)) c.no('in-damage', `«${name}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
  momentOk(c, raw, name, opts, sh);
  restedOk(c, raw, name, opts);
  hook?.check?.(c, raw, opts, view);
  for (const x of [raw, ...also.map((y) => y.raw)]) overCheck(c, x);
  if (raw.form && st.form) c.no('form', 'Герой уже в облике. Сначала снимите облик', { go: 'form.leave' });
  // облик один (плащ адского пса) — выбирать нечего
  const body = raw.form ? opts.creature ?? (raw.form.from?.only?.length === 1 ? raw.form.from.only[0] : undefined) : undefined;
  if (raw.form) formPick(c, raw, view, body);
  // призыв: кого и сколько — до оплаты (нет выбора — отказ need, ничего не потрачено)
  const sumPlan = raw.summon ? summonPlan(c, raw.summon, opts, owner, { slot: opts.slot ?? 0 }, raw.id) : null;
  // сила по кругу ячейки наложенного заклинания, а нажали из карточки: круг знает только игрок
  if (byCastSlot(raw) && !Number.isInteger(opts.slot)) c.no('need', `«${name}»: ячейкой какого круга вы наложили заклинание?`, { need: { field: 'slot', n: 'Круг ячейки', from: range(1, 9) } });
  if (raw.revive) reviveCheck(c, raw);
  // кость щита эффекта («Бастион закона»): тратится из запаса эффекта
  const pool = view?.from ? (st.act || []).find((/** @type {any} */ a) => a.id === view.from) : null;
  if (pool && !raw.pay && /\(n\)/.test(String(raw.roll ?? ''))) {
    const left = pool.opts?.n ?? 0;
    if (!Number.isInteger(opts.n)) c.no('need', 'Сколько костей щита потратить?', { need: { field: 'n', n: 'Сколько костей', pay: true, from: range(1, left) } });
    if (opts.n < 1 || opts.n > left) c.no('bad', `В щите осталось костей: ${left}`);
  }

  // cureOne — снимает что-то одно на выбор (Прикосновение целителя)
  // endSpell — кончает одно заклинание на цели (Очищающее касание): какое на герое — до оплаты; на герое пусто — снимают с другого
  const spellsOn = raw.endSpell ? spellsOnMe(c) : [];
  if (raw.endSpell && !spellsOn.length) {
    if (opts.self) c.no('none', 'На вас нет заклинания, которое можно снять. Выберите другого');
    opts = { ...opts, self: false };
  }
  const lifted = opts.self && raw.endSpell ? spellPick(c, spellsOn, opts) : undefined;
  const cureKeys = !raw.cure || !(opts.self || raw.tgt?.self === 'only') ? undefined : raw.cureOne ? cureOne(c, raw, opts) : cureWhat(c, raw, opts);
  // эффект на цели боя (Клятва вражды, Предпочтительный противник): на кого — до оплаты
  const foe = raw.eff?.foe || raw.sameFoe ? pickFoe(c, opts.foe) : undefined;
  // на то же существо второй раз нельзя (Гипнотический взгляд); устояло — эффект не ложится (foes.foeSaves)
  const stood = !!foe && !!raw.sameFoe && foeSaves(c, raw, foe, opts, view?.save?.dc);
  const thpMine = !!raw.thp && (!raw.thpBy || !!view?.thp) && (ownTgt(raw) || !!opts.self || !!raw.thpOwn);
  // урон самой стрелы без броска атаки: нужен лук; если он не в руке, его достают той же атакой
  const asHit = raw.asHit ? asHitOf(raw, sh.attacks) : undefined;
  if (raw.asHit && !asHit) c.no('need-weapon', `«${name}» пускают из лука. Возьмите лук в «Экипировке»`, { go: 'item.wear' });
  const dmgs = /** @type {any[]} */ ([...(asHit?.dmg || []), ...(raw.dmg || [])]);
  // поле доспеха заменяет прежние временные хиты, даже если их было больше: меньше брать себе в убыток, спросить
  if (thpMine && raw.thpSwap && opts.fresh === undefined && st.hp.temp > c.num(raw.thp, owner)) {
    c.no('need', `«${name}» заменит временные хиты: сейчас ${st.hp.temp}, станет ${c.num(raw.thp, owner)}. Всё равно включить?`, { need: { field: 'fresh', n: 'Временные хиты', from: [true], words: { true: 'Заменить' } } });
  }
  if (thpMine) askSwap(c, opts.fresh);
  // только после действия «Атака» или заклинания действием в этот же ход (Боевой священник, Боевая магия барда)
  if (raw.afterAct && c.fight && st.turn.me && !didAct(st.turn.used, raw.afterAct === 'cantrip' && raw.afterAny !== undefined && c.num('clvl', owner) >= raw.afterAny ? 'any-spell' : raw.afterAct, view?.src?.cls)) c.no('act-first', `«${name}» — ${raw.afterAct === 'meta' ? 'сразу после заклинания с метамагией. Сначала наложите его' : raw.afterAct === 'attack' ? 'после действия «Атака» в этот же ход. Сначала атакуйте' : raw.afterAct === 'attack-magic' ? 'сразу после действия «Атака» или заклинания действием. Сначала атакуйте или колдуйте' : raw.afterAct === 'dash' ? 'после действия «Рывок» в этот же ход. Сначала сделайте Рывок' : raw.afterAct === 'help' ? 'после действия «Помощь» в этот же ход. Сначала помогите' : raw.afterAct === 'ki' ? 'если в этот ход вы потратили ци частью своего действия. Сначала потратьте' : raw.afterAct === 'attack-unarmed' ? 'когда все удары действия «Атака» сделаны руками. Сначала сделайте их' : raw.afterAct === 'cantrip' && !(raw.afterAny !== undefined && c.num('clvl', owner) >= raw.afterAny) ? 'после заговора, наложенного действием в этот же ход. Сначала наложите его' : 'после заклинания, наложенного действием в этот же ход. Сначала наложите его'}`, { go: raw.afterAct.startsWith('attack') || raw.afterAct === 'ki' ? 'attack' : raw.afterAct === 'dash' ? 'act:dash' : 'cast' });
  // «Атака» была, но не тем ударом: Ловкому парированию нужен безоружный, Мастеру древкового оружия — только древко
  if (raw.afterBy && c.fight && st.turn.me && !byFits(raw, st.turn.used, sh)) c.no('act-first', `«${name}» — ${raw.afterBy.n}`, { go: 'attack' });
  // кого герой берёт с собой (Сосуд гения): имена
  const who = raw.eff?.guests ? guestsOf(c, raw, opts.who) : undefined;
  const uAllies = allyTargets(c, opts, raw, tgtCap(c, raw, owner, {}));
  // умение ложится на одно оружие в руке (Священное оружие, Заострённый клинок) или с вариантом на выбор (Аспект вирма)
  // вливание ложится в вещь: в какую, до оплаты; прибавка к оружию идёт к атакам этой вещью (derive.js extraOwn)
  const seat = raw.eff?.on ? pickSeat(c, raw, opts) : undefined;
  const onUid = !raw.eff?.weapon || raw.eff.on ? undefined : raw.eff.weapon.other && opts.self === false ? 'other' : weaponPick(c, raw, opts, 'uid');
  if (raw.eff?.weapon && !raw.eff.on && !onUid) c.no('need-weapon', `«${name}» ложится на оружие в руке${raw.eff.weapon.not === 'bonus' ? ' без своей прибавки к атаке' : ''}. Возьмите его в «Экипировке»`, { go: 'item.wear' });
  // эффект на выбранную цель, которой по описанию может быть и сам герой (Воля смотрителя, вливания): на себя или нет
  if (opts.self === undefined && !raw.eff?.on && !uAllies.length && mayBeSelf(raw, false)) {
    const need = selfNeed(c, raw, owner, opts.slot ?? 0, 'self', 0, view?.src?.kind === 'spell');
    mayDo(c, () => use(c, { ...cmd, opts: { ...opts, self: false } }, redo));
    c.no('need', whomAsk(raw) || 'На кого?', need);
  }
  // дух-тотем Пастыря лечит и призванных: одного — кого именно (один раненый — его), всех сразу — стоят ли они в ауре
  const kins = raw.tgt?.kin ? kinOf(c, raw) : [];
  if (opts.kin === undefined && raw.tgt?.kin === 'one' && kins.length > 1) {
    c.no('need', 'Кто закончил ход в ауре духа?', { need: { field: 'kin', n: 'Кого лечит', from: kins.map((/** @type {any} */ s) => s.uid), words: Object.fromEntries(kins.map((/** @type {any} */ s) => [s.uid, `${s.n}: ${s.hp.cur} из ${s.hp.max}`])) } });
  }
  if (opts.kin === undefined && raw.tgt?.kin === 'all' && kins.length) {
    c.no('need', 'Ваши призванные в ауре духа?', { need: { field: 'kin', n: 'Призванные', from: [true, false], words: { true: 'Лечить и их', false: 'Они не в ауре' } } });
  }
  const kinHeal = opts.kin === false ? [] : raw.tgt?.kin === 'one' ? kins.filter((/** @type {any} */ s) => kins.length === 1 || s.uid === opts.kin) : kins;
  // общий запас на всех (Сохранение жизни, Вдохновляющая кара): сколько из него себе — до оплаты
  const mine = raw.tgt?.share ? shareMine(c, raw, opts, topOf(c, raw.heal ?? raw.thp, owner), raw.heal !== undefined ? selfRoom(c, raw.healHalf) : Infinity, 'mine', (n) => use(c, { ...cmd, opts: { ...opts, mine: n } }, redo)) : undefined;
  // вариант нужен листу героя: наложил на другого (Управление тяжестью, эликсир превращения) — его лист ведут без нас
  const way = raw.eff?.pick && !(opts.self === false && mayBeSelf(raw, false)) ? wayOf(c, { n: name, eff: raw.eff }, opts.way) : undefined;
  // сменить вариант эффекта, который идёт (Смена обличья: действием другой облик): какой — до оплаты
  const reway = raw.reway && pool ? wayOf(c, { n: name, eff: actRec(c.rules, pool).eff }, opts.way) : undefined;
  // сменить облик, не накладывая заново (Изменение формы, Животные облики): в кого — до оплаты; облик на других ведут они сами
  const reform = raw.reform && st.form?.via === pool?.id ? c.rules.spells.get(pool.id) : undefined;
  if (reform) spellFormPick(c, reform, opts.creature, undefined, true);

  // то же умение другой ценой (Нестабильная отдача — снова бросок Всплеска дикости; эликсир за ячейку: какой, выбирает игрок)
  const again = raw.redo ? c.rules.acts.get(raw.redo.act)?.a : null;
  if (again && raw.redo.pick) rowOf(c, again, opts.row);
  // действие эффекта на другом существе (Дыхание дракона на союзнике): его действие, герой свой ход не тратит
  // свиток читают столько, сколько накладывают само заклинание («Лечащее слово» — бонусным действием); так же заклинание из кольца
  // хранения и камня Йоун (store.time): оно накладывается, будто его наложили вы
  const held = scroll?.rec ?? (raw.store?.time ? stored?.rec : undefined);
  // внутри оплаченных ударов (Шквал ударов): без своей цены, а с take — вместо одного из них
  const flow = !!view?.flow;
  const cost = held?.time ?? (view?.from || flow ? view.cost : raw.cost);
  // вид урона действия эффекта: выбран при накладывании (view) или спрашивается сейчас (Охранный знак)
  const typeOf = (/** @type {any} */ d, /** @type {number} */ i) => {
    const vt = view?.from ? view.dmg?.[i]?.t : undefined;
    const said = opts.type ?? typeBy(raw, st);
    return typeof vt === 'string' ? vt : Array.isArray(d.t) ? (d.t.includes(said) ? said : undefined) : c.subst()(d.t);
  };
  if (view?.from && !c.hit && c.rules.spells.get(view.from)) {
    const i = (raw.dmg || []).findIndex((/** @type {any} */ d, /** @type {number} */ k) => Array.isArray(d.t) && !typeOf(d, k));
    if (i >= 0) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: raw.dmg[i].t } });
  }
  const needDie = (raw.dmg || []).some((/** @type {any} */ d) => d.t === 'weapon' && /\(die\)/.test(String(d.d))) && !raw.pay && !raw.ride;
  const inHand = needDie ? sh.attacks.find((/** @type {any} */ a) => a.kind === 'weapon' && ['main', 'both', 'off'].includes(a.eq)) : undefined;
  if (needDie && !c.hit?.die && !inHand) c.no('need-weapon', `«${name}» — к попаданию оружием. Возьмите оружие в «Экипировке»`, { go: 'item.wear' });
  // время хода; действие режима в том же бонусном действии, что и смена режима («Лунный феномен» при «Убывании и росте»)
  // атак оплачено столько, сколько назовёт игрок (Залп, Вихревая атака: по атаке на каждую цель) — до оплаты
  // удар этим умением оплачен, а бить нечем (метательного оружия нет и в сумке): отказ до цены
  if (raw.grant && c.fight && !st.form && !sh.attacks.some((/** @type {any} */ a) => a.kind !== 'spell' && grantOk(raw.grant.only, a))) {
    c.no('need-weapon', raw.grant.only === 'thrown' ? `«${name}» — бросок метательным оружием, а у вас его нет ни в руках, ни в сумке. Добавьте его в «Предметах»` : `«${name}» — удар оружием, а у вас его нет. Добавьте его в «Предметах»`, { go: 'item.add' });
  }
  if (raw.grant?.n === 'n' && !(Number.isInteger(opts.n) && opts.n >= 1)) c.no('need', 'Сколько целей атакуете?', { need: { field: 'n', n: 'Сколько целей', from: range(1, 8) } });
  // прибавку к броску называет игрок («Сохранить лицо»: по 1 за видимого союзника) — до оплаты
  // чужой урон принял герой (takes: Аура стража, Защитная связь): сколько — знает стол
  if (raw.takes) {
    if (!(Number.isInteger(opts.n) && opts.n >= 1)) c.no('need', `«${name}»: сколько урона вы приняли?`, { need: { field: 'n', n: 'Сколько урона вы приняли', from: range(1, 200) } });
    const own = ['res', 'imm', 'vuln'].flatMap((k) => sh.defense[k] || []);
    if (raw.takes.ask && own.length && opts.type === undefined) c.no('need', `«${name}»: какой это урон?`, { need: { field: 'type', n: 'Вид урона', from: Object.keys(D.DAMAGE), words: D.DAMAGE, dmg: true } });
  }
  const upTo = raw.upTo ? c.num(raw.upTo.n, owner) : 0;
  const upFrom = raw.upTo?.of ?? range(1, upTo);
  if (raw.upTo && !upFrom.includes(opts.n)) c.no('need', raw.upTo.ask, { need: { field: 'n', n: raw.upTo.ask, from: upFrom } });
  const sameBonus = raw.cost === 'bonus' && c.fight && st.turn.me && st.turn.used?.mode && raw.if === `mode:${st.turn.used.mode}`;
  // то же действие или бонусное, которым в этот ход уже сделано парное умение (руки и лик астрального тела, две пушки)
  const byKey = raw.cost === 'action' ? 'actionBy' : 'bonusBy';
  // мистических пушек бывает две и разных: срабатывает названная (opts.sum), каждая раз за ход
  const gun = cannonFor(c, raw, opts);
  // одно заклинание меняет что-то одно из семьи (кристаллы разума)
  const alone = raw.eff?.alone && (st.act || []).find((/** @type {any} */ x) => x.id !== raw.id && actRec(c.rules, x)?.eff?.alone === raw.eff.alone);
  if (alone) c.no('alone', `Одно заклинание меняет только один кристалл, а «${ownerN(c.rules, alone.id)}» уже ждёт. Сначала наложите заклинание или закончите его в «Действует сейчас»`, { go: 'act.end' });
  // мистическим делают доспех, который сейчас на герое
  if (raw.eff?.suit && !wornArmor(c.h)) c.no('need-armor', `«${name}» делают из доспеха, который на вас. Наденьте его в «Экипировке»`, { go: 'item.wear' });
  const joined = c.fight && st.turn.me && joinsAt(raw, sh, view) && raw.joins.includes(st.turn.used?.[byKey]);
  if (sameBonus) delete st.turn.used.mode;
  else if (joined) delete st.turn.used[byKey];
  // умение-атака ценой «действие» — одна из атак действия «Атака»: её ведёт сама команда attack
  // вместо одной атаки действия «Атака» (Дыхание дракона монаха): одно такое за действие;
  // Командирский удар берёт и атаку, и бонусное действие
  else if (raw.instead && c.fight && st.turn.me) {
    if (raw.cost === 'bonus') c.spend('bonus');
    if ((st.turn.used?.atk || 0) > 0 && st.turn.used.swap?.[raw.id]) c.no('once', `«${name}» — вместо одной атаки за действие «Атака». В этом действии уже было`);
    takeAttack(c);
    swapped(st, raw.id);
  }
  else if (!(asAtk && raw.cost === 'action')) c.spend(cost, { zero: /** @type {string[]} */ ([]).concat(raw.when ?? []).includes('zero') });
  const purse = raw.trial ? { ...(st.res || {}) } : undefined;
  if (raw.use && !alt && !redo) {
    const r = sh.res[raw.id];
    if (!r || r.left <= 0) {
      if (raw.use.gain) c.no('no-res', raw.use.gain);
      const or = raw.payAlt ? `. Или заплатите другим: ${payText(c, raw.payAlt)}` : '';
      const wait = st.wait?.[raw.id];
      c.no('used', `«${name}» уже использовано${wait > 1 ? `. Вернётся: через ${wait} продолжительных отдыха` : backText(r?.on ?? raw.use.on)}${or}`, { go: onGo(r?.on ?? raw.use.on) });
    }
    // потратится ли раз, решит бросок (use.hit: двойник принял удар или нет)
    if (raw.use.hit === undefined) {
      st.res = { ...(st.res || {}), [raw.id]: (st.res?.[raw.id] || 0) + 1 };
      c.emit('res.spend', { res: raw.id, n: 1 });
    }
    // вернётся через 1к4 продолжительных отдыха (Малое желание): сколько — бросаем сразу, считает отдых
    if (raw.use.rests) {
      const e = c.dice(raw.use.rests, { kind: 'die', of: raw.id });
      st.wait = { ...(st.wait || {}), [raw.id]: e.total };
      c.out.rests = e.total;
    }
  }
  if (view?.recharge) st.form.rc = [...(st.form.rc || []), raw.id];
  // урон себе от зарядов вещи (посох сломан: 16 × заряды) считается, пока вещь ещё есть: сама она уходит ценой
  const hurtsD = raw.hurts && /\bcharges\b/.test(String(raw.hurts.d)) ? String(c.num(raw.hurts.d, owner)) : raw.hurts?.d;
  const paid = pay(c, alt ? raw.payAlt : flow ? undefined : raw.pay, { owner, item: view?.item, opts, name, ...(pool?.slot ? { slot: pool.slot } : {}) });
  for (const x of also) pay(c, x.raw.pay, { owner, opts, name: x.raw.id });
  restedMark(c, raw, opts);
  if (raw.nock && view?.src?.kind === 'item') ammoNock(c, view.src.id);
  c.emit('use', { act: raw.id });
  didNote(c, raw, sh);
  joinSay(c, raw, sh);
  rideAlong(c, raw, sh);
  if ((cost === 'bonus' || (cost === 'action' && raw.joins)) && c.fight && !joined && !also.length) st.turn.used = { ...(st.turn.used || {}), [byKey]: raw.id };
  if (gun && raw.id !== 'cannon-detonate' && c.fight) st.turn.used = { ...(st.turn.used || {}), guns: [...(st.turn.used?.guns || []), gun.uid] };
  if (flow && raw.within.take !== undefined) {
    const g = st.turn.used.grant;
    g.n -= 1;
    if (!g.n) delete st.turn.used.grant;
    swapped(st, raw.id);
  }
  // «если вы сделали Рывок действием», «если потратили ци частью действия»: ход помнит, что было (afterAct dash, ki)
  if (c.fight && st.turn.me) {
    /** @type {any} */
    const u = (st.turn.used = st.turn.used || {});
    const kiSpent = [...(raw.pay || []), ...(alt ? raw.payAlt || [] : [])].some((/** @type {any} */ p) => p.res === 'ki') && (cost === 'action' || (cost === 'free' && !u.hitBy));
    const did = raw.id === 'dash' || raw.id === 'haste-dash' ? 'dash' : raw.id === 'help' || raw.help ? 'help' : kiSpent ? 'ki' : undefined;
    if (did && !(u.did || []).includes(did)) u.did = [...(u.did || []), did];
  }
  if (raw.turnOnce && c.fight) st.turn.used = { ...(st.turn.used || {}), once: [...(st.turn.used?.once || []), raw.turnOnce] };
  // умер и тут же вернулся: сначала ступень истощения долой (от неё мог и умереть), потом хиты — обычным лечением
  if (ifDead(raw)) {
    st.death = { ok: 0, fail: 0 };
    st.hp.cur = 0;
    c.dirty();
  }
  if (raw.unexh && st.exh) exhTo(c, st.exh - raw.unexh);
  if (raw.exh && !st.death?.dead) exhTo(c, (st.exh || 0) + raw.exh);
  for (const x of also) c.emit('use', { act: x.raw.id });
  if ((raw.pay || []).some((/** @type {any} */ p) => [].concat(p.res ?? []).includes(/** @type {never} */ ('wild-shape')))) endOn(c, 'wild-shape');
  // атаки, оплаченные этим умением (Шквал ударов — два безоружных удара): следующие такие атаки идут без своей цены хода
  if (raw.grant && c.fight) {
    /** @type {any} */
    const u = (st.turn.used = st.turn.used || {});
    if (raw.grant.plus) {
      // к ещё не сделанным ударам того же приёма (Пьяное неистовство: ещё три к Шквалу ударов)
      u.grant = { n: (u.grant?.n || 0) + raw.grant.n, only: raw.grant.only, by: u.grant?.by ?? u.hitBy ?? raw.id };
    } else {
      delete u.swap;
      // 'same' — тем же оружием, которым только что попали
      const same = c.hit?.uid ?? (c.fight ? st.turn.used?.hit : undefined);
      const only = raw.grant.only === 'same' && same ? `uid:${same}` : raw.grant.only;
      u.grant = { n: raw.grant.n === 'n' ? opts.n : raw.grant.n, only, by: raw.id, ...(raw.grant.adv ? { adv: true } : {}), ...(raw.grant.noMod ? { noMod: true } : {}) };
    }
    c.out.grant = { ...u.grant };
  }
  // действие эффекта заклинания (заряд кары): круг — тот, которым наложено заклинание
  // кость запаса (die): с цены, а если заплатили использованием («Психический шёпот»: первый раз бесплатно, но бросается) — с запаса другой оплаты
  const dieRes = [...(raw.pay || []), ...(raw.payAlt || [])].map((/** @type {any} */ p) => [].concat(p.res ?? [])).flat().find((/** @type {any} */ id) => sh.res[id]?.die !== undefined);
  // своей кости у умения нет, а в уроне она названа: кость оружия, которым попали («Орочье буйство»)
  const wDie = needDie ? c.hit?.die ?? dieOf(inHand) : undefined;
  const more = { ...(c.hit?.mod !== undefined ? { 'hit.mod': c.hit.mod } : {}), slot: paid.slot ?? opts.slot ?? pool?.slot ?? 0, n: paid.n ?? opts.n ?? (pool && (pool.opts?.spent || actRec(c.rules, pool)?.eff?.tally) ? pool.opts?.n : undefined) ?? 0, die: paid.die ?? (dieRes ? sh.res[dieRes].die : wDie ?? 0), ...(paid.mix ? { mix: paid.mix } : {}), ...(raw.usedOf ? { used: st.res?.[raw.usedOf] || 0 } : {}) };
  // спасбросок делает сам герой (тёмные дары: «выпала 1»). Успех: умение ничего не делает и ничего не стоит; «повторяйте
  // спасбросок» — успех заканчивает эффект, который дал эту кнопку
  if (raw.trial) {
    const e = c.d20({ kind: 'save', ab: raw.trial.ab }, { dc: c.num(raw.trial.dc, owner), of: raw.id, yes: cmd.yes, ...(cmd.adv ? { adv: cmd.adv } : {}) });
    c.out.trial = { ok: !!e.ok, roll: e.id };
    if (e.ok) {
      c.st.res = purse;
      if (raw.trial.end && pool) endAct(c, pool);
      c.out.use = { act: raw.id, rolls: [] };
      return;
    }
  }
  // умение обрывает другое (Единство со словом: дух книги уходит)
  if (raw.ends) {
    // кончить можно и одно из нескольких (грань куба силового поля — какая включена)
    const ids = [].concat(raw.ends);
    const on = (st.act || []).filter((/** @type {any} */ a) => ids.includes(/** @type {never} */ (a.id)));
    for (const a of on) endAct(c, a);
    // хвост заклинания с этой же кнопкой (шар взорвался, когда концентрация уже пропала) больше не нужен
    for (const a of (st.act || []).filter((/** @type {any} */ x) => x.gift && /** @type {any} */ (D.GIFTS)[x.gift]?.acts?.includes(raw.id))) endAct(c, a);
  }
  // продлить эффект, который дал эту кнопку (Гипнотический взгляд: действием каждый ход): срок отсчитывается заново
  if (raw.renews && pool) addAct(c, { ...pool, left: actRec(c.rules, pool)?.eff?.dur ?? pool.left });
  // в ту же цену — одна атака умением-атакой (вход в облик Лучника и первый выстрел)
  if (raw.then && c.fight) {
    /** @type {any} */
    const u = (st.turn.used = st.turn.used || {});
    u.again = { with: raw.then, n: 1 };
    c.out.then = raw.then;
  }
  // к урону оплаченной атаки, если попадёт (кость превосходства Ответного удара): формула и числа цены — на момент оплаты
  if (raw.grant?.dmg && c.fight && st.turn.used?.grant?.by === raw.id) st.turn.used.grant.dmg = { d: raw.grant.dmg, owner, more };
  /** @type {string[]} */
  const rolls = [];
  // бросок атаки вещью (зелье, склянка, граната бросается): бонус из hit, дальняя атака
  // несколько атак одним нажатием (rep: Щупальце-жезл — три щупальца, Два луча сияющего солнца): у каждой свой урон
  const blow = !!raw.atk && raw.hit !== undefined && !asAtk;
  const byStep = blow && cmd.mode === 'hit';
  const atkN = blow && raw.rep !== undefined ? Math.max(1, c.num(raw.rep, owner, more)) : 1;
  // умение между атакой и уроном (Везунчик к этому же броску) шаги не рвёт: память сменяет только новый удар вещью
  if (blow) delete st.blow;
  /** кость, что ждёт следующей атаки: её помнит эффект умения @type {any} */
  let rideOpts = null;
  /** крит каждой атаки: кости её урона бросаются дважды @type {boolean[]} */
  const crits = [];
  if (blow) {
    const range = raw.atk.startsWith('melee') ? 'melee' : 'ranged';
    // из чего бонус («мастерство + Ловкость»): под кубиком он назван словами; у вещи со своим числом (+9) — «бонус вещи»
    const abs = [...new Set([...String(raw.hit).matchAll(/\bmod\.(str|dex|con|int|wis|cha)\b/g)].map((m) => m[1]))];
    const row = { kind: 'item', with: raw.id, range, hit: c.num(raw.hit, owner, more), crit: Math.min(raw.critAt ?? 20, raw.atk.endsWith('-spell') ? sh.critSpell ?? 20 : sh.crit), ...(abs.length === 1 ? { ab: abs[0] } : {}), ...(/\bpb\b/.test(String(raw.hit)) ? { prof: true } : {}) };
    for (let i = 0; i < atkN; i++) {
      // слово мастера и вдохновение по книге — у первого броска тратится, действует на него же (как у лучей)
      const e = c.d20({ kind: 'attack', attack: row }, { of: raw.id, yes: cmd.yes, ...(byStep ? advFrom(c, i ? { adv: cmd.adv } : cmd) : { adv: opts.adv }) });
      rolls.push(e.id);
      crits.push(!!e.crit);
      const one = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble };
      if (!i) c.out.attack = one;
      if (atkN > 1) (c.out.attacks = c.out.attacks || []).push(one);
    }
    if (byStep) st.blow = { act: raw.id, n: atkN, more, ...(typeof (opts.type ?? pool?.opts?.type) === 'string' ? { type: opts.type ?? pool.opts.type } : {}) };
  }
  if (raw.heal) {
    // лечит только тех, у кого не больше половины хитов (Переломить ход); о других существах знает игрок
    if (raw.tgt?.half && opts.self && st.hp.cur > Math.floor(sh.hp.max / 2)) c.no('not-you', `«${name}» помогает только тем, у кого не больше половины хитов: у вас ${st.hp.cur} из ${sh.hp.max}. Лечите других`);
    // поднимает только до половины максимума (Сохранение жизни): себе — не больше, чем до неё не хватает
    const room = raw.healHalf ? selfRoom(c, true) : Infinity;
    if (opts.self && room <= 0) c.no('not-you', `«${name}» поднимает хиты только до половины: у вас уже не меньше. Лечите других`);
    const onlyMe = (ownTgt(raw) || !!opts.self) && !uAllies.length;
    const bySpell = view?.src?.kind === 'spell';
    const full = rollsHeal(raw.heal) && !ownTgt(raw) ? fullFor(c, bySpell) : null;
    const allMax = (sh.healMax && onlyMe) || !!view?.healFull || (!!opts.full && !!full?.who.length);
    // переброс единиц черты «Лекарь» — у заклинаний и у её же кнопок
    const low = rerollLow(sh, (x) => view?.src?.kind === 'spell' || (x.src.kind === view?.src?.kind && x.src.id === view.src.id));
    const e = c.dice(raw.heal, { kind: 'heal', of: raw.id, owner, more, ...(view?.healPlus ? { plus: view.healPlus } : {}), ...(allMax ? { max: true } : {}), ...(low ? { reroll: low } : {}) });
    const toAlly = healWho(c, e, full, allMax || oneTold(c, raw, opts, uAllies, owner, opts.slot ?? 0));
    // «не меньше N» (Вызов смерти: 1к8 + Телосложение, минимум 1): кости бросает ядро, предел — после броска
    if (raw.healMin !== undefined && e.total < raw.healMin) e.total = raw.healMin;
    rolls.push(e.id);
    const selfHeal = ownTgt(raw) || !!opts.self;
    if (selfHeal) healBy(c, mine ?? Math.min(mineOf(sh, e), room));
    if (raw.tgt?.share) shareOut(c, raw, uAllies, e.total, mine);
    else if (uAllies.length) c.out.allyHeal = uAllies.map((id) => ({ ally: id, n: healAlly(c, id, raw.healAll ? Infinity : toAlly(id)) }));
    healTo(e, selfHeal ? c.out.healed ?? 0 : undefined, c.out.allyHeal);
    if (kinHeal.length) {
      const own = c.out.healed;
      c.out.kin = kinHeal.map((/** @type {any} */ s) => { summonHeal(c, { uid: s.uid, n: e.total }); return { uid: s.uid, name: s.n, n: c.out.healed }; });
      if (own === undefined) delete c.out.healed; else c.out.healed = own;
    }
  }
  if (raw.thp && (!raw.thpBy || view?.thp)) {
    const e = c.dice(raw.thp, { kind: 'thp', of: raw.id, owner, more });
    rolls.push(e.id);
    // thpOwn — временные хиты берёт сам герой, хотя умение бьёт других или зовёт союзников (Теневые щупальца, Зов охоты)
    const took = mine === undefined ? e.total : Math.min(mine, e.total);
    if (thpMine && opts.fresh !== false) tempBy(c, took, raw.eff?.temp ? raw.id : undefined, undefined, raw.thpSwap);
    if (raw.tgt?.share) shareOut(c, raw, uAllies, e.total, opts.fresh === false ? 0 : mine === undefined ? 0 : took);
    else if (!raw.thpOwn) for (const id of uAllies) tempAlly(c, id, e.total);
    // волна пушки-защитника даёт их и самой пушке (TCE): меньшие прежних не меняют
    if (gun) gun.hp.temp = Math.max(gun.hp.temp || 0, e.total);
  }
  // умение-атака (Психический клинок): урон — после «попал», командой attack
  // ride — кость к урону той атаки, ради которой умение заявлено: к брошенной (opts.roll) или к следующей
  if (raw.ride) {
    const last = opts.roll !== undefined ? (c.h.log || []).find((/** @type {any} */ x) => x.id === opts.roll && x.kind === 'attack') : undefined;
    const x = { d: dmgs.map((/** @type {any} */ d) => ({ d: d.d, t: d.t })), owner, more, by: raw.id, ...(raw.if ? { if: raw.if } : {}) };
    if (last) {
      const at = c.sheet().attacks.find((/** @type {any} */ y) => y.uid === last.of || y.with === last.of);
      st.ride = { with: at?.uid || last.of, ...x };
    } else rideOpts = x;
  } else if (!asAtk && !byStep) for (let i = 0; i < atkN; i++) for (const [k, d] of dmgs.entries()) {
    let t = typeOf(d, k);
    // добавка после попадания: урон «как у оружия» — вид урона этой атаки; на крите кости удваиваются (PHB гл. 9)
    if (t === 'weapon' && c.hit?.t) t = c.hit.t;
    // к уже брошенному урону заклинания (Разъярённая мелкота, Канал жизни): вид урона — его же
    if (t === 'weapon' && ((!c.hit && opts.rolls) || raw.hook === 'extra-dmg')) t = rollsOf(c, opts).find((/** @type {any} */ x) => x.kind === 'dmg')?.tags?.[0] ?? t;
    // отдельный урон (Град шипов вокруг цели) на крите не удваивается
    const cr = c.hit?.crit || crits[i];
    // своя формула крита (Клинок разрушения: 12к12) вместо двойных костей
    rolls.push(c.dice(cr && d.crit ? d.crit : d.d, { kind: 'dmg', of: raw.id, tags: t ? [t] : undefined, owner, more, crit: (cr && !d.crit && !d.apart) || undefined, whom: whomOf(c, raw, view, d) }).id);
  }
  // Усиленное заклинание к урону, который заклинание наносит позже своей кнопкой (Пылающая сфера, Лунный луч)
  if ((cmd.meta || []).length) {
    const by = view?.from && (st.act || []).find((/** @type {any} */ x) => x.id === view.from && x.src === 'spell');
    if (cmd.meta.length > 1 || cmd.meta[0] !== 'empowered' || !by || !raw.dmg) c.no('meta-if', 'Метамагией здесь меняют только урон своего заклинания, и только «Усиленным заклинанием»');
    empowerAct(c, rolls, raw.id, by.slot, cmd.redice);
  }
  if (!asAtk && !byStep) drain(c, raw, rolls, opts, view?.from);
  // урон самому герою, когда случилось то, что сказано в кнопке (камень, в котором он укрылся, раскололи)
  if (raw.takes) {
    if (raw.takes.half && c.num(raw.takes.half, owner) > 0) c.resHit = true;
    damage(c, { n: opts.n, ...(raw.takes.flat ? { flat: true } : {}), type: raw.takes.t ?? opts.type });
    c.out.took = { n: c.out.taken, of: opts.n };
  }
  if (raw.hurts) {
    const e = c.dice(hurtsD, { kind: 'dmg', of: raw.id, tags: [raw.hurts.t], me: true, owner, more });
    rolls.push(e.id);
    // half — та же кнопка для удавшегося спасброска героя (жало Скорпионьего доспеха): урона вдвое меньше
    const n = raw.hurts.half ? Math.floor(e.total / 2) : e.total;
    damage(c, { n, type: raw.hurts.t, ...(raw.hurts.flat ? { flat: true } : {}) });
    c.out.selfHurt = { n, roll: e.id, by: raw.id };
  }
  // действие облика на себя (бес и квазит: «Невидимость»): состояние встаёт само, снимут его атака, заклинание или конец облика
  if (view?.src?.kind === 'creature' && !raw.save) for (const x of raw.cond || []) condMe(c, { id: x.id, src: 'look', ...(x.dur ? { dur: x.dur } : {}) });
  // состояние самому герою: вместе с уроном или без него (Облачение камня: вытолкнуло из камня — ошеломлён)
  if (raw.hurts || (view?.from && raw.tgt?.self === 'only')) for (const x of raw.cond || []) condMe(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}) });
  const drawn = raw.eff?.rows ? drawRows(c, raw, opts, owner, more, rolls) : null;
  if (raw.roll && !byStep && !drawn) {
    const e = c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more });
    rolls.push(e.id);
    if (raw.use?.hit !== undefined) {
      const yes = e.dice.some((/** @type {any} */ x) => x.v >= raw.use.hit);
      if (yes) {
        st.res = { ...(st.res || {}), [raw.id]: (st.res?.[raw.id] || 0) + 1 };
        c.emit('res.spend', { res: raw.id, n: 1 });
        c.dirty();
      }
      c.out.say = [...(c.out.say || []), { n: name, v: raw.use.say[yes ? 0 : 1] }];
    }
  }
  if (lifted) {
    lifted.end();
    c.out.say = [...(c.out.say || []), { n: 'Закончилось', v: lifted.n }];
  } else if (raw.endSpell) c.out.say = [...(c.out.say || []), { n: 'Скажите мастеру', v: 'на цели заканчивается одно заклинание, какое — выбираете вы' }];
  // снимает состояния: болезнь и яд (эликсир здоровья), истощение целиком (зелье живучести)
  if (raw.cure && uAllies.length) c.out.allyCured = uAllies.map((id) => ({ ally: id, ids: cureAlly(c, id, (raw.cureOne && cureOne(c, raw, opts, id)) || raw.cure) }));
  // «на себя или на другого» (Наложение рук): снял с другого — своё остаётся
  else if (raw.cure && !(raw.tgt?.self === true && !opts.self)) c.out.cured = cureConds(c, raw.cure, cureKeys, raw.cureOne === 'all');
  if (pool && !raw.pay && /\(n\)/.test(String(raw.roll ?? ''))) {
    pool.opts = { ...pool.opts, n: pool.opts.n - opts.n };
    c.out.left = pool.opts.n;
    if (pool.opts.n <= 0) endAct(c, pool);
    c.dirty();
  }
  for (const x of [{ raw }, ...also]) {
    const r = x.raw;
    if (!r.eff || (stood && r === raw) || (basic && r.rolls?.eff)) continue; // rolls.eff: эффект решает проверка (life.js deedRoll)
    // погибший встаёт через минуту: в бою её отсчитывают ходы, вне боя она проходит сразу
    if (r.revive && !c.fight) { revived(c, r.revive); continue; }
    // кость уже легла к брошенной атаке: ждать следующей нечего
    if (r.ride && !rideOpts) continue;
    // временные хиты этого умения не взяты (есть не меньше от другого): и держать нечего
    const was = (c.st.act || []).find((/** @type {any} */ a) => a.id === r.id);
    if (r.eff.temp && c.out.kept !== undefined && !was) continue;
    // ложится, только если урон сбит до 0 (снаряд пойман): это решает сама запись урона (life.lessen)
    if (r.eff.onZero) continue;
    // новая строка таблицы вместо прежней: всё, что держалось на прежней, кончается
    if (r.eff.rows === 'one' && was) endAct(c, was);
    let left = r.eff.dur === 'inst' ? 'roll' : r.eff.dur;
    // длительность бросается («1к4 часа»): бросок идёт в журнал, эффект получает выпавшее
    if (r.eff.rolled) {
      const [f, unit] = r.eff.rolled.split(' ');
      const e = c.dice(f, { kind: 'die', of: r.id, owner, more });
      rolls.push(e.id);
      left = `${e.total} ${unit}`;
      c.out.durRoll = { roll: e.id, total: e.total, unit };
    }
    if (r.eff.cap) capEff(c, r, owner, more, r === raw ? seat : undefined);
    // кнопки, которые даёт эффект, со своим счётом на один раз («выдохнуть три раза» зелья огненного дыхания): новый эффект — счёт заново
    for (const a of r.eff.acts || []) if (a.use?.on === 'never' && c.st.res?.[a.id]) { c.st.res = { ...c.st.res }; delete c.st.res[a.id]; }
    // вещь с вливанием, которой нужна настройка, на себе: место настройки должно быть свободно (TCE, «Вливание»)
    if (r.eff.att && (seat?.self || (!r.eff.on && opts.self === true) || (onUid && onUid !== 'other')) && !(c.st.act || []).some((/** @type {any} */ a) => a.id === r.id && a.opts?.self === true)) {
      const max = Math.max(3, c.sheet().x?.attune ?? 0);
      if (attunedCount(c.h, c.rules) >= max) c.no('three', `Настроено уже ${max} вещей: этой вещи нужна настройка. Снимите настройку с одной вещи или отдайте эту вещь союзнику`, { go: 'bag' });
    }
    if (r.eff.conc) startConc(c, r.id);
    /** @type {any} */
    const o2 = {};
    if (opts.self !== undefined) o2.self = !!opts.self;
    if (seat && r === raw) Object.assign(o2, seat);
    if (r.eff.suit) o2.uid = wornArmor(c.h).uid;
    // запас эффекта, оплаченный игроком (кости щита «Бастиона закона»)
    if (paid.n !== undefined && r === raw) o2.n = paid.n;
    // оружие другого существа: на атаки героя эффект не ложится
    if (onUid === 'other' && r === raw) o2.self = false;
    else if (onUid && r === raw) Object.assign(o2, { uid: r.eff.weapon?.make && c.rules.items.has(onUid) ? makeIn(c, r, onUid) : onUid, ...(r.eff.att ? { self: true } : {}) });
    // выпавшее остаётся числом эффекта (кость превосходства к КД); на крите — сама кость, без удвоения. Не добавка к удару
    // (карта «Начало»: 2к10 хитов) — весь итог
    if (r.eff.keep && r === raw) {
      const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls[0]);
      o2.n = (raw.dmg ? e?.dice?.[0]?.v : e?.total) ?? 0;
    }
    // хиты, которыми герой поделился с призванным (Создание гомункула): себе меньше максимум, ему больше хитов и максимум
    if (raw.share && r === raw) {
      o2.n = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls[0])?.total ?? 0;
      for (const s of (c.st.sum || []).filter((/** @type {any} */ x) => x.via === raw.share)) {
        s.plus = o2.n;
        s.hp.cur += o2.n;
      }
    }
    if (r.eff.gives) copyIn(c, r, opts.base);
    if (way !== undefined && r === raw) o2.way = way;
    if (drawn && r === raw) {
      // запас (эликсиры) копится, выпавшая строка (Всплеск дикости) заменяет прежнюю
      const had = r.eff.rows === 'stock' ? (c.st.act || []).find((/** @type {any} */ a) => a.id === r.id)?.opts?.rows || [] : [];
      o2.rows = [...had, ...drawn];
    }
    if (pickT && r === raw) o2.type = opts.type;
    if (rideOpts && r === raw) o2.ride = rideOpts;
    if (foe && r === raw && r.eff.foe) {
      markOn(c, r.id, foe, o2);
      if (raw.sameFoe || !raw.save) condOn(c, raw, foe, o2);
    }
    if (who && r === raw) o2.who = who;
    if (uAllies.length && r === raw) {
      o2.allies = uAllies;
      if (opts.self === undefined) o2.self = false;
    }
    // укрытие одно: встал за укрытие на три четверти — наполовину уже не считается (и наоборот), прибавки не складываются
    if (basic && (r.id === 'cover-half' || r.id === 'cover-three')) c.st.act = (c.st.act || []).filter((/** @type {any} */ x) => !(x.src === 'basic' && x.id !== r.id && (x.id === 'cover-half' || x.id === 'cover-three')));
    addAct(c, { id: r.id, src: basic ? 'basic' : view?.item ? 'item' : 'act', left, conc: r.eff.conc || undefined, opts: Object.keys(o2).length ? o2 : undefined });
  }
  // призыв умением («Гончая дурного знамения», стальной защитник): существо, иногда с временными хитами
  // кого — решил бросок самого умения (сумка фокусов: к8 по списку)
  const thrown = (c.h.log || []).find((/** @type {any} */ x) => x.id === rolls[rolls.length - 1])?.total;
  if (sumPlan?.die) sumPlan.creature = raw.summon.creature[thrown - 1];
  // сколько — тоже он (рог Валгаллы)
  if (sumPlan && raw.summon.n === 'roll') sumPlan.n = Math.max(1, thrown ?? 1);
  if (sumPlan && raw.summon.n === 'n') sumPlan.n = Math.max(1, more.n);
  if (sumPlan) summonCast(c, raw.summon, sumPlan, raw.id, owner, more, { cls: view?.src?.cls });
  // переброс костей лечения из журнала («Усиленное лечение»)
  if ((raw.alter || []).some((/** @type {any} */ a) => a.k === 'heal.reroll')) rerollHeal(c, opts);
  if (raw.form) enterForm(c, raw, view, /** @type {string} */ (body));
  // преимущество словом мастера, вдохновение и ответы из окна броска — к броскам атаки самого заклинания
  const said = { ...(cmd.adv ? { adv: cmd.adv } : {}), ...(cmd.insp ? { insp: true } : {}), ...(cmd.yes ? { yes: cmd.yes } : {}) };
  if (again) {
    use(c, { t: 'use', act: raw.redo.act, opts: again.eff.rows ? (raw.redo.pick ? { row: opts.row } : {}) : opts }, true);
    c.out.use.by = raw.id;
    return;
  }
  if (raw.spell) {
    // заклинание из вещи: своя Сл и атака вещи (dc, hit), иначе — героя
    // вещь может держать заклинание без концентрации (noConc) и со своей длительностью (spellDur): «Стена огня на минуту без концентрации»
    c.viaAct = { slot: raw.slot !== undefined ? c.num(raw.slot, owner, more) : undefined, ab: view?.ab ?? raw.ab, cls: owner.cls, item: view?.item, ofItem: view?.src?.kind === 'item', thing: thingFrom(c, view), worn: raw.worn ? raw.id : undefined, sure: raw.sure, dc: raw.dc, atk: raw.hit, noConc: raw.noConc, dur: raw.spellDur, formKind: raw.formKind, creature: raw.set?.creature };
    // заклинание умения «только на себя» (Стойка тумана, Оседлать ветер): спрашивать, на кого, незачем
    // выбор, который сделала сама вещь (жаровня вызывает только огненного элементаля): raw.set
    cast(c, { t: 'cast', spell: raw.spell, opts: raw.tgt?.self === 'only' || raw.set ? { ...(raw.tgt?.self === 'only' ? { self: true } : {}), ...(ownSpell(opts) || {}), ...(raw.set || {}) } : ownSpell(opts), ...said });
    c.viaAct = null;
  }
  if (scroll) scrollRun(c, raw, scroll, view, opts, said);
  if (stored) storeRun(c, raw, stored, view, opts, said);
  hook?.run?.(c, raw, opts, paid, rolls, view);
  if (reform) spellFormEnter(c, reform, opts.creature, true);
  if (reway !== undefined) {
    pool.opts = { ...pool.opts, way: reway };
    c.dirty();
  }
  if (raw.next && pool) spendCharge(c, pool);
  if (pool) rowUsed(c, raw, pool);
  // счёт кнопки вышел (последний двойник Отражений, последний метеор): кончилось и заклинание
  if (pool && (c.st.act || []).includes(pool)) {
    const own = (actRec(c.rules, pool)?.eff?.acts || []).filter((/** @type {any} */ a) => a.use?.on === 'never' && (a.id === raw.id || (raw.pay || []).some((/** @type {any} */ p) => p.res === a.id)));
    if (own.some((/** @type {any} */ a) => c.sheet().res[a.id]?.left === 0)) usedUp(c, pool);
  }
  if (c.lastOf) {
    const uid = c.lastOf;
    c.lastOf = undefined;
    lastCharge(c, uid);
  }
  if (raw.save && raw.tgt?.self !== 'only') c.harm = true;
  if (gun && raw.id === 'cannon-detonate') summonEnd(c, { uid: gun.uid });
  sayDmg(c, rolls, {});
  // последним: умение само кладёт сюда итог, до которого дошло
  // Сл по этой самой атаке (Опрокидывающее: 8 + модификатор удара + бонус мастерства)
  const save = view?.save && c.hit?.mod !== undefined && /\bhit\.mod\b/.test(String(raw.save?.dc)) ? { ...view.save, dc: c.num(raw.save.dc, owner, { 'hit.mod': c.hit.mod }) } : view?.save;
  c.out.use = { act: raw.id, rolls, save, also: also.length ? also.map((x) => x.raw.id) : undefined, ...(drawn ? { rows: drawn } : {}) };
  if (drawn?.length === 1 && raw.eff.rows === 'one') rowLand(c, drawn[0]);
}

/**
 * Выпала строка, которая просто начинает действовать (Защитные огни: +1 к КД до конца Ярости): нажимать нечего, эффект
 * ложится сам, тем же шагом. Строку с броском, спасброском или временем хода и строку, где надо выбрать оружие, делает игрок.
 * @param {Ctx} c @param {string} id
 */
function rowLand(c, id) {
  const a = c.rules.acts.get(id)?.a;
  if (!a?.eff || a.first !== 'only' || a.cost !== 'free' || a.save || a.roll || a.dmg) return;
  if (a.eff.weapon) {
    const held = (c.h.bag?.items || []).filter((/** @type {any} */ x) => ['main', 'off', 'both'].includes(x.eq) && (c.rules.items.get(x.id)?.weapon || c.rules.items.get(x.base)?.weapon));
    if (held.length !== 1) return;
  }
  const said = c.out.use;
  use(c, { t: 'use', act: id });
  c.out.use = said;
}

/** row.pick {act, row}: из выпавших на выбор строк берут эту (Контролируемый всплеск). @param {Ctx} c @param {any} cmd */
export function rowPick(c, cmd) {
  const on = (c.st.act || []).find((/** @type {any} */ x) => x.id === cmd.act), rows = on?.opts?.rows;
  if (!rows || actRec(c.rules, on)?.eff?.rows !== 'one') c.no('none', 'Выбирать не из чего: сначала бросьте кубик');
  if (!rows.includes(cmd.row)) c.no('bad', 'Этот исход не выпал');
  on.opts = { ...on.opts, rows: [cmd.row] };
  c.dirty();
  c.emit('row.pick', { act: cmd.act, row: cmd.row });
  rowLand(c, cmd.row);
}

/** Вопросы заклинания, на которые отвечают прямо умению вещи: вид урона, вариант, кого призвать и чем платить. */
const SPELL_ASKS = ['type', 'way', 'creature', 'creature2', 'creature3', 'pick', 'what', 'ab', 'skill', 'as', 'to', 'comp', 'move'];

/**
 * Ответы самому заклинанию вещи: в opts.spell или рядом, как спросило заклинание (свиток «Оживления мёртвых» спрашивает,
 * кого поднять, — ответ приходит в opts.creature). «Себе», сказанное про всё дело (opts.self: окно «Вылечили»), доходит и до него.
 * @param {any} opts
 */
function ownSpell(opts) {
  /** @type {any} */
  const out = {};
  for (const k of SPELL_ASKS) if (opts[k] !== undefined) out[k] = opts[k];
  if (opts.self === true) out.self = true;
  Object.assign(out, opts.spell || {});
  return Object.keys(out).length ? out : undefined;
}

/**
 * Было ли в этот ход действие, после которого положен бонус: 'attack' — действие «Атака», 'attack-unarmed' — «Атака», где все удары безоружные, 'spell' — заклинание класса cls действием,
 * 'dash' — действие «Рывок», 'ki' — ци потрачено частью действия (Атака, наделённая ци),
 * 'cantrip' — заговор действием, 'any-spell' — любое заклинание действием (Боевая магия мистического рыцаря: класс не важен).
 * @param {any} used st.turn.used @param {string} what @param {string} [cls]
 */
function didAct(used, what, cls) {
  if (what === 'attack') return used?.atk !== undefined || !!used?.atkWith;
  if (what === 'attack-magic') return didAct(used, 'attack', undefined) || didAct(used, 'any-spell', undefined);
  if (what === 'dash' || what === 'ki' || what === 'help') return !!used?.did?.includes(what);
  // все удары действия «Атака» уже сделаны, и все руками (Астральный натиск: три атаки вместо двух)
  if (what === 'attack-unarmed') return used?.atk === 0 && (used.hitWith || []).every((/** @type {string} */ w) => w === 'unarmed');
  if (what === 'meta') return !!used?.meta;
  if (what === 'cantrip' || what === 'any-spell') return (used?.spells || []).some((/** @type {any} */ x) => x.time === 'action' && (what === 'any-spell' || x.lvl === 0));
  return (used?.spells || []).some((/** @type {any} */ x) => x.time === 'action' && (!cls || !x.cls || x.cls === cls));
}

/** Моменты своей атаки: бросок, попадание, крит, промах. */
const BLOW = new Set(['attack', 'my-hit', 'crit', 'miss']);
/** Запас возвращается сам каждый ход: нажали зря — ничего не потеряно. */
const EACH_TURN = new Set(['turn', 'each-turn']);
/**
 * Момент умения (when) спрашивает и нажатие из карточки, а не только окно броска: «когда вы попали» без единой атаки тратило
 * запас впустую (Касание смерти, Направленный удар). Вне боя лист не мешает; умения без запаса и реакции (там бьёт другой) сюда не входят.
 * @param {Ctx} c @param {any} raw @param {string} name @param {any} opts @param {any} sh лист
 */
function momentOk(c, raw, name, opts, sh) {
  const when = /** @type {string[]} */ ([]).concat(raw.when ?? []);
  // событие назвал экран (offers): момент уже есть
  if (!c.fight || c.hit || c.moment || !when.length || raw.cost === 'reaction' || !when.every((w) => BLOW.has(w))) return;
  const lasts = (/** @type {any} */ on) => !/** @type {any[]} */ ([]).concat(on ?? []).some((x) => EACH_TURN.has(x));
  if (!(raw.use && lasts(raw.use.on)) && !(raw.pay || []).some((/** @type {any} */ p) => !p.res || (!p.soft && lasts(sh.res[p.res]?.on)))) return;
  const struck = !!c.st.turn.used?.struck || !!c.st.turn.used?.hitWith?.length;
  // к самому броску: без него прибавлять не к чему
  if (raw.hook === 'add-to-roll' && opts.roll === undefined) c.no('after-roll', `«${name}» прибавляется к броску атаки${struck ? ': нажмите его под итогом броска' : '. Сначала атакуйте'}`, { go: 'attack' });
  // «когда вы атакуете» без прибавки к броску берут и до него (Выпад)
  if (struck || when.includes('attack')) return;
  c.no('after-hit', `«${name}» — ${when.includes('my-hit') ? 'когда вы попали' : when.includes('crit') ? 'когда вы попали критически' : 'когда вы промахнулись'}. Сначала атакуйте`, { go: 'attack' });
}

/**
 * Чем били действием «Атака»: подходит ли это умению (Act.afterBy). if — слова об атаке, хватит любой строки списка;
 * all — такими должны быть все удары действия («только глефой…»). Оружия уже нет в листе — верим игроку.
 * @param {any} raw @param {any} used st.turn.used @param {any} sh лист
 */
function byFits(raw, used, sh) {
  const by = raw.afterBy;
  const fits = (/** @type {string} */ k) => {
    const [id, thrown] = k.split('/');
    const row = sh.attacks.find((/** @type {any} */ a) => a.uid === id) || sh.attacks.find((/** @type {any} */ a) => a.with === id);
    if (!row) return true;
    const ctx = rowCtx(thrown && row.throw ? throwRow(row) : row);
    return /** @type {string[]} */ ([]).concat(by.if).some((w) => fitIf(w, ctx).ok);
  };
  const hits = used?.atkWith || [];
  return by.all ? hits.every(fits) : hits.some(fits);
}

/** id умений, вместе с которыми это применяют (слова did: условия). @param {any} raw @returns {string[]} */
export const withOf = (raw) => String(raw?.if || '').split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('did:')).flatMap((t) => t.slice(4).split('|'));

/**
 * «Вместе со Вторым дыханием»: умение применили — то, что идёт вместе с ним, стало можно, один раз (state.did). Само такое
 * умение повод забирает. Повод уходит с концом хода и с отдыхом (time.js). @param {Ctx} c @param {any} raw @param {any} sh
 */
export function didNote(c, raw, sh) {
  const st = c.st;
  const took = withOf(raw);
  const left = (st.did || []).filter((/** @type {string} */ id) => !took.includes(id) && id !== raw.id);
  if (sh.acts.some((/** @type {any} */ a) => withOf(c.rules.acts.get(a.id)?.a).includes(raw.id))) left.push(raw.id);
  if (left.length) st.did = left; else delete st.did;
}

/**
 * Ярость началась — «Аура бури» срабатывает тут же, бонусное действие второй раз не нужно (act.joins в одну сторону):
 * без этих слов игрок об ауре не узнает (ОЩ-23). @param {Ctx} c @param {any} raw @param {any} sh
 */
function joinSay(c, raw, sh) {
  if (raw.joins || (c.fight && !c.st.turn.me)) return;
  for (const view of sh.acts) {
    const a = c.rules.acts.get(view.id)?.a;
    if (a?.joins?.includes(raw.id) && joinsAt(a, sh, view)) c.out.say = [...(c.out.say || []), { n: a.n, v: 'срабатывает сразу, вместе с этим же бонусным действием: нажмите её плитку, второй раз оно не тратится' }];
  }
}

/**
 * Умение, которое книга даёт вместе с другим без нажатия (rides: «Техника пьяницы» при каждом Шквале): его эффект ложится
 * сам, а игроку сказано, что он есть (ОЩ-76). @param {Ctx} c @param {any} raw @param {any} sh
 */
function rideAlong(c, raw, sh) {
  for (const view of sh.acts) {
    const a = c.rules.acts.get(view.id)?.a;
    if (a?.rides !== raw.id || !a.eff) continue;
    addAct(c, { id: a.id, src: 'act', left: a.eff.dur });
    c.out.say = [...(c.out.say || []), { n: a.n, v: a.note }];
  }
}

/** Строка таблицы, которую называет сам игрок (эликсир за ячейку). @param {Ctx} c @param {any} raw @param {any} row @returns {string} */
function rowOf(c, raw, row) {
  const from = raw.table.map((/** @type {any[]} */ t) => t[3]);
  if (!from.includes(row)) {
    const words = Object.fromEntries(raw.table.map((/** @type {any[]} */ t) => [t[3], c.rules.acts.get(t[3])?.a?.n || t[2]]));
    c.no('need', `«${raw.n}»: что выбираете?`, { need: { field: 'row', n: 'Что выбираете', from, words } });
  }
  return row;
}

/**
 * Делится ли действие или бонусное действие с парным умением (Act.joins); joinsAt — с этого уровня класса (вторая пушка).
 * @param {any} raw @param {any} sh @param {any} view
 */
function joinsAt(raw, sh, view) {
  return !!raw.joins && (sh.levels?.[view?.src?.cls] ?? 0) >= (raw.joinsAt ?? 0);
}

/**
 * Строки таблицы, которые достались герою (eff.rows): названная игроком, выпавшая на кости, а с умением raw.twice
 * (Контролируемый всплеск) — две выпавшие на выбор; выпало одинаковое — выбор из всей таблицы.
 * @param {Ctx} c @param {any} raw @param {any} opts @param {any} owner @param {any} more @param {string[]} rolls
 * @returns {string[]}
 */
function drawRows(c, raw, opts, owner, more, rolls) {
  if (opts.row !== undefined) return [rowOf(c, raw, opts.row)];
  const at = () => {
    const e = c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more });
    rolls.push(e.id);
    return raw.table.find((/** @type {any[]} */ t) => e.total >= t[0] && e.total <= t[1])[3];
  };
  const one = at();
  if (!raw.twice || !c.sheet().feats.some((/** @type {any} */ f) => f.id === raw.twice)) return [one];
  const two = at();
  return one === two ? raw.table.map((/** @type {any[]} */ t) => t[3]) : [one, two];
}

/** В этот ход заклинание наложили или удержали: в конце хода оно не гаснет (endBy 'turn-idle'). @param {Ctx} c @param {string} id */
function held(c, id) {
  const t = c.st.turn;
  if (!t?.me) return;
  t.used = { ...(t.used || {}), held: [...new Set([...(t.used?.held || []), id])] };
}

/**
 * Кнопка из эффекта нажата: из запаса уходит одна такая же (выпили эликсир), из выпавших строк остаётся выбранная;
 * нажатое хоть раз помнится (act.first: первый раз даром или только раз).
 * @param {Ctx} c @param {any} raw @param {any} pool эффект, который дал кнопку
 */
function rowUsed(c, raw, pool) {
  const rows = pool.opts?.rows;
  const eff = actRec(c.rules, pool)?.eff;
  if (eff?.endBy) held(c, pool.id);
  if (!raw.first && !rows) return;
  if (!(c.st.act || []).includes(pool)) return;
  const o = { ...pool.opts };
  if (raw.first && !o.did?.includes(raw.id)) o.did = [...(o.did || []), raw.id];
  if (rows?.includes(raw.id)) {
    if (eff?.rows === 'stock') {
      const i = rows.indexOf(raw.id);
      o.rows = [...rows.slice(0, i), ...rows.slice(i + 1)];
    } else o.rows = [raw.id];
  }
  pool.opts = o;
  if (o.rows && !o.rows.length) endAct(c, pool);
  c.dirty();
}

/**
 * Запас эффекта кончился (eff.end 'used-up'): кончается и он сам, а концентрация на нём свободна.
 * @param {Ctx} c @param {any} a запись state.act
 */
function usedUp(c, a) {
  if (![].concat(actRec(c.rules, a)?.eff?.end ?? []).includes(/** @type {never} */ ('used-up'))) return;
  if (a.conc) breakConc(c, 'drop');
  else endAct(c, a);
}

/**
 * Урон удара вещью после «Попал» (use {mode: 'dmg'}): цена уже уплачена шагом 'hit', он же запомнил числа цены (st.blow).
 * Кость самой вещи (масть карты) бросается вместе с уроном.
 * @param {Ctx} c @param {any} cmd {act, hits: boolean[]} по элементу на попадание, true — крит
 */
function blowDmg(c, cmd) {
  const b = c.st.blow;
  if (!b || b.act !== cmd.act) c.no('no-blow', 'Сначала бросьте атаку этой вещью', { go: 'act:' + cmd.act });
  const view = c.sheet().acts.find((/** @type {any} */ a) => a.id === cmd.act);
  /** @type {any} */
  const raw = c.rules.acts.get(cmd.act)?.a;
  const hits = Array.isArray(cmd.hits) && cmd.hits.length ? cmd.hits.slice(0, b.n) : [false];
  const owner = { cls: view?.src?.cls, ...(view?.item ? { item: view.item } : {}) };
  delete c.st.blow;
  /** @type {string[]} */
  const rolls = [];
  for (const crit of hits) for (const d of raw.dmg || []) {
    const t = Array.isArray(d.t) ? (d.t.includes(b.type) ? b.type : undefined) : c.subst()(d.t);
    rolls.push(c.dice(crit && d.crit ? d.crit : d.d, { kind: 'dmg', of: raw.id, tags: t ? [t] : undefined, owner, more: b.more, crit: (crit && !d.crit && !d.apart) || undefined }).id);
  }
  drain(c, raw, rolls);
  if (raw.roll) rolls.push(c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more: b.more }).id);
  c.out.use = { act: raw.id, rolls, save: view?.save };
  c.dirty();
}

/**
 * Урон, который лечит нанёсшего (Татуировка кровавой ярости: на столько же): act.drain 'all' или 'half' от выпавшего.
 * @param {Ctx} c @param {any} raw @param {string[]} ids броски этого умения @param {any} [opts] @param {string} [from] чей это эффект: 'last' у кнопки заклинания со своим уроном — урон
 * этого заклинания, хотя после него мастер уже бросал за врагов
 */
function drain(c, raw, ids, opts = {}, from = '') {
  if (!raw.drain) return;
  const log = c.h.log || [];
  // 'last' — урон самого удара (Сеющий разорение: добили — вернули столько же): его броски присылает экран, иначе последние в журнале
  // last-quarter — цель спаслась: ей половина урона, герою половина этой половины (Обессиливание)
  const last = raw.drain.startsWith('last');
  const own = last && c.rules.spells.get(from)?.dmg ? log.findLastIndex((/** @type {any} */ e) => e.kind === 'dmg' && e.of === from) : -1;
  const hit = !last ? log.filter((/** @type {any} */ e) => ids.includes(e.id)) : opts.rolls?.length ? rollsOf(c, opts) : own >= 0 ? [log[own]] : log.slice(log.findLastIndex((/** @type {any} */ e) => e.kind !== 'dmg') + 1);
  // drainT — только добавочный урон этого вида от самой вещи (Хрустальный клинок: его к8 излучением)
  const n = hit.filter((/** @type {any} */ e) => e.kind === 'dmg' && (!raw.drainT || (e.tags?.includes(raw.drainT) && e.of === hit[0].of))).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + e.total, 0);
  if (last && !n) c.no('need-roll', 'Сначала бросьте урон удара: столько хитов и вернётся');
  healBy(c, raw.drain.endsWith('quarter') ? Math.floor(Math.floor(n / 2) / 2) : raw.drain.endsWith('half') ? Math.floor(n / 2) : n);
}

/** Сл спасброска и бонус атаки заклинания со свитка по кругу свитка (DMG, «Spell Scrolls»). */
const SCROLL_DC = [13, 13, 13, 15, 15, 17, 17, 18, 18, 19];
const SCROLL_ATK = [5, 5, 5, 7, 7, 9, 9, 10, 10, 11];

/**
 * Какое заклинание на свитке и понятно ли оно герою: записано в вещи (sp) или названо при чтении (opts.scroll);
 * заклинание должно быть в списке одного из классов героя, иначе свиток для него шифровка (DMG).
 * @param {Ctx} c @param {any} raw @param {any} view @param {any} opts
 */
function scrollPlan(c, raw, view, opts) {
  const rules = c.rules;
  const sh = c.sheet();
  const it = view?.item ? (c.h.bag?.items || []).find((/** @type {any} */ x) => x.uid === view.item) : null;
  const id = it?.sp ?? opts.scroll;
  if (id === undefined) {
    const from = offered(rules.spells).filter((/** @type {any} */ s) => s.lvl === raw.scroll).map((/** @type {any} */ s) => s.id);
    c.no('need', 'Какое заклинание записано на свитке?', { need: { field: 'scroll', n: 'Заклинание на свитке', from, words: Object.fromEntries(from.map((/** @type {string} */ x) => [x, rules.spells.get(x)?.n ?? x])), spells: true } });
  }
  const rec = rules.spells.get(id);
  if (!rec || rec.lvl !== raw.scroll) c.no('bad', raw.scroll ? `На этом свитке заклинание ${raw.scroll} круга` : 'На этом свитке заговор');
  const mine = sh.spellcasting.filter((/** @type {any} */ x) => onList(c.h, rec, castOf(rules, x.cls, sh.subs[x.cls])?.list, x.adds));
  // вор и изобретатель (x.anyitem) не смотрят на список класса; без своей магии проверка — голый к20
  if (!mine.length && sh.x?.anyitem) mine.push(...(sh.spellcasting.length ? sh.spellcasting : [{ mod: 0 }]));
  if (!mine.length) c.no('unreadable', `«${rec.n}» нет в списках заклинаний ваших классов: для вас это нечитаемая шифровка. Отдайте свиток тому, чей это список`);
  return { rec, mine };
}

/**
 * Прочитать свиток: заклинание выше своих ячеек — проверка характеристики Сл 10 + круг (провал: заклинание исчезло, свиток сгорел);
 * иначе заклинание накладывается без ячейки, компонентов и цены, со Сл и атакой свитка. Свиток уже потрачен ценой.
 * @param {Ctx} c @param {any} raw @param {{rec:any, mine:any[]}} plan @param {any} view @param {any} opts @param {any} said преимущество и ответы из окна броска
 */
function scrollRun(c, raw, plan, view, opts, said) {
  const sh = c.sheet();
  const { rec } = plan;
  const top = Math.max(0, ...sh.slots.filter((/** @type {any} */ s) => s.max > 0).map((/** @type {any} */ s) => s.lvl), sh.pact?.n ? sh.pact.lvl : 0);
  /** @type {any} */
  const out = { spell: rec.id, lvl: rec.lvl, did: 'cast' };
  c.out.scroll = out;
  if (rec.lvl > top) {
    const best = [...plan.mine].sort((/** @type {any} */ x, /** @type {any} */ y) => y.mod - x.mod)[0];
    const dc = 10 + rec.lvl;
    const e = c.d20({ kind: 'check', ab: best.ab }, { of: raw.id, dc });
    out.roll = e.id;
    out.dc = dc;
    if (e.total < dc) {
      out.did = 'failed';
      return;
    }
  }
  c.viaAct = { slot: rec.lvl, item: view?.item, thing: thingFrom(c, view), dc: SCROLL_DC[rec.lvl], atk: SCROLL_ATK[rec.lvl], scroll: true };
  try {
    cast(c, { t: 'cast', spell: rec.id, opts: ownSpell(opts), ...said });
  } finally {
    c.viaAct = null;
  }
}

/**
 * Заклинание, сохранённое в вещи (Act.store): записано в вещи (it.sp, item.write) или названо при накладывании (opts.scroll).
 * store.max — самый высокий круг, store.min — самый низкий (0 — заговор); store.lvl — только этого круга (татуировка заклинания).
 * store.cls — только из списков этих классов (учебники Стриксхейвена); без него список не важен: вещь накладывает сама.
 * store.again — тот же заговор, который вы наложили в этот ход (Наручи иллюзиониста); вне боя ходов нет — любой ваш.
 * store.bySlot — вещь даёт знать заклинание, а накладываете вы своей ячейкой: её круг не ниже круга заклинания (Рубин плетения).
 * @param {Ctx} c @param {any} raw @param {any} view @param {any} opts
 */
function storePlan(c, raw, view, opts) {
  const rules = c.rules;
  const s = raw.store;
  const it = view?.item ? (c.h.bag?.items || []).find((/** @type {any} */ x) => x.uid === view.item) : null;
  const sh = c.sheet();
  const said = s.again && c.fight ? (c.st.turn.used?.spells || []).filter((/** @type {any} */ x) => x.lvl === 0 && x.id).map((/** @type {any} */ x) => x.id) : null;
  if (said && !said.length) c.no('not-now', 'Сначала наложите в этот ход заговор: вещь повторит его');
  const mine = s.again ? new Set(said ?? sh.spells.map((/** @type {any} */ x) => x.id)) : null;
  const slots = s.bySlot ? sh.slotsPay.filter((/** @type {any} */ x) => x.left > 0).map((/** @type {any} */ x) => x.lvl) : null;
  const fits = (/** @type {any} */ x) => !storeWhy(c, s, x) && (!mine || mine.has(x.id)) && (!slots || slots.some((/** @type {number} */ l) => l >= x.lvl));
  const id = it?.sp ?? opts.scroll ?? (said?.length === 1 ? said[0] : undefined);
  if (id === undefined) {
    const from = offered(rules.spells).filter(fits).map((/** @type {any} */ x) => x.id);
    c.no('need', it ? 'Какое заклинание хранится в вещи?' : 'Какое заклинание накладываете?', { need: { field: 'scroll', n: it ? 'Заклинание в вещи' : 'Заклинание', from, words: Object.fromEntries(from.map((/** @type {string} */ x) => [x, rules.spells.get(x)?.n ?? x])), spells: true } });
  }
  const rec = rules.spells.get(id);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  const why = storeWhy(c, s, rec);
  if (why) c.no('bad', why);
  if (mine && !mine.has(rec.id)) c.no('bad', said ? `«${rec.n}» вы в этот ход не накладывали: вещь повторяет только наложенный заговор` : 'Вещь повторяет только ваш заговор');
  if (slots) {
    const from = slots.filter((/** @type {number} */ l) => l >= rec.lvl);
    if (opts.slot === undefined && from.length) c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from } });
    if (opts.slot !== undefined && opts.slot < rec.lvl) c.no('bad', `«${rec.n}» — ${rec.lvl} круг: нужна ячейка не ниже`);
  }
  return { rec, it };
}

/**
 * Наложить заклинание из вещи: без ячейки и без компонентов; Сл и атака — вещи (dc, hit), иначе героя.
 * store.check — круг выше ваших ячеек: проверка заклинательной характеристики Сл 10 + круг, провал — заклинание пропало (самоцвет).
 * После накладывания заклинание уходит из вещи (it.sp стирается); store.keep — остаётся (вещь накладывает его снова).
 * @param {Ctx} c @param {any} raw @param {{rec:any, it:any}} plan @param {any} view @param {any} opts @param {any} said преимущество и ответы из окна броска
 */
function storeRun(c, raw, plan, view, opts, said) {
  const sh = c.sheet();
  const { rec, it } = plan;
  /** @type {any} */
  const out = { spell: rec.id, lvl: rec.lvl, did: 'cast' };
  c.out.stored = out;
  const gone = () => {
    if (it && it.sp !== undefined && !raw.store.keep) {
      delete it.sp;
      c.dirty();
    }
  };
  if (raw.store.check) {
    const top = Math.max(0, ...sh.slots.filter((/** @type {any} */ s) => s.max > 0).map((/** @type {any} */ s) => s.lvl), sh.pact?.n ? sh.pact.lvl : 0);
    const best = [...sh.spellcasting].sort((/** @type {any} */ x, /** @type {any} */ y) => y.mod - x.mod)[0];
    if (rec.lvl > top && best) {
      const dc = 10 + rec.lvl;
      const e = c.d20({ kind: 'check', ab: best.ab }, { of: raw.id, dc });
      out.roll = e.id;
      out.dc = dc;
      if (e.total < dc) {
        out.did = 'failed';
        gone();
        return;
      }
    }
  }
  // bySlot: заклинание накладывает сам герой ячейкой, которую назвал, и круг у него — круг ячейки
  c.viaAct = { slot: raw.store.bySlot ? opts.slot : Math.max(rec.lvl, raw.slot === undefined ? 0 : c.num(raw.slot)), item: view?.item, thing: thingFrom(c, view), ab: view?.ab ?? raw.ab, dc: raw.dc, atk: raw.hit, scroll: true };
  try {
    cast(c, { t: 'cast', spell: rec.id, opts: ownSpell(opts), ...said });
  } finally {
    c.viaAct = null;
  }
  gone();
}

/**
 * Снять с героя состояния и болезни из списка умения. keys — только эти (ключи cureList); без них всё подходящее.
 * @param {Ctx} c @param {string[]} list @param {string[]} [keys] @param {boolean} [whole] истощение уходит со всеми ступенями, а не одной (Амулет предательства)
 * @returns {string[]} что снято
 */
function cureConds(c, list, keys, whole) {
  /** @type {string[]} */
  const done = [];
  for (const x of cureList(c.st, list)) {
    if (keys && !keys.includes(x.key)) continue;
    if (x.id === 'disease') illOff(c, { n: x.by });
    else if (cureList(c.st, [x.id]).some((y) => y.key === x.key)) condOff(c, { id: x.id, by: x.by ?? null });
    done.push(x.id);
  }
  // «что-то одно» снимает с истощения одну ступень (Высшее восстановление), зелье живучести — всё
  if (list.includes('exhaustion') && c.st.exh && (!keys || keys.includes('exhaustion'))) {
    condOff(c, { t: 'cond.off', id: 'exhaustion', n: keys && !whole ? 1 : c.st.exh });
    done.push('exhaustion');
  }
  return [...new Set(done)];
}

/**
 * Что из ядов и болезней героя снимает умение, у которого плата за каждый (Наложение рук: по 5 из запаса): opts.what —
 * ключи cureList; не названо — подряд, сколько оплачено.
 * @param {Ctx} c @param {any} raw @param {any} opts @returns {string[]|undefined}
 */
function cureWhat(c, raw, opts) {
  const step = (raw.pay || []).find((/** @type {any} */ p) => p.step)?.step;
  const all = cureList(c.st, raw.cure).map((x) => x.key);
  if (opts.what === undefined) return step && Number.isInteger(opts.n) ? all.slice(0, opts.n / step) : undefined;
  const want = [...new Set(/** @type {string[]} */ ([]).concat(opts.what))];
  if (!want.length || want.some((k) => !all.includes(k))) c.no('none', 'Этого на герое уже нет. Отметьте, что снять');
  if (step && opts.n !== want.length * step) c.no('bad', `Каждый яд и каждая болезнь стоят ${step} из запаса: нужно ${want.length * step}`);
  return want;
}

/** Заклинания, которые сейчас на герое, и состояния (их тоже мог наложить враг). @param {Ctx} c @returns {{key:string, n:string, end:()=>any}[]} */
function spellsOnMe(c) {
  const st = c.st;
  // своё заклинание — только лёгшее на самого героя (Сглаз лежит на враге, Огненная стена — на поле); чужое — записанное вручную
  const mine = (/** @type {any} */ a) => { const r = c.rules.spells.get(a.id); return !!ownEff(r) && !ownEff(r).foe && !ownEff(r).caster && onSelf(r, a); };
  const acts = (st.act || []).filter((/** @type {any} */ a) => (a.src === 'spell' ? mine(a) : a.src === 'other' && !a.gift));
  return [
    ...acts.map((/** @type {any} */ a) => ({ key: a.id, n: c.rules.spells.get(a.src === 'spell' ? a.id : a.spell)?.n || a.n || a.id, end: () => (a.conc ? breakConc(c, 'drop') : endAct(c, a)) })),
    ...cureList(st, Object.keys(D.CONDITIONS)).filter((/** @type {any} */ x) => x.id !== 'exhaustion' && !['prone', 'grappled'].includes(x.id)).map((/** @type {any} */ x) => ({ key: x.key, n: `Состояние от заклинания: ${x.n}`, end: () => cureConds(c, [x.id], [x.key]) })),
  ];
}

/** Какое из заклинаний на герое закончить: одно — оно само, несколько — вопрос. @param {Ctx} c @param {any[]} list @param {any} opts */
function spellPick(c, list, opts) {
  const one = list.length === 1 ? list[0] : list.find((x) => x.key === opts.what);
  return one || c.no('need', 'Какое заклинание закончить?', { need: { field: 'what', n: 'Что снять', from: list.map((x) => x.key), words: Object.fromEntries(list.map((x) => [x.key, x.n])) } });
}

/**
 * Заклинание избавляет от одного на выбор (Малое восстановление: болезнь или состояние; Высшее — ещё и ступень истощения).
 * Подходит несколько — вопрос. ally — снимают с союзника: выбор из того, что записано у него.
 * @param {Ctx} c @param {any} rec @param {any} opts @param {string} [ally] @returns {string[]|undefined}
 */
function cureOne(c, rec, opts, ally) {
  const all = ally
    ? (allyGet(c, ally).cond || []).filter((/** @type {string} */ x) => rec.cure.includes(x)).map((/** @type {string} */ x) => ({ key: x, n: D.CONDITIONS[/** @type {keyof typeof D.CONDITIONS} */ (x)] ?? x }))
    : [...cureList(c.st, rec.cure), ...(rec.cure.includes('exhaustion') && c.st.exh ? [{ key: 'exhaustion', n: rec.cureOne === 'all' ? 'Истощение: все ступени' : 'Истощение: одна ступень' }] : [])];
  if (all.length < 2) return all.length ? [all[0].key] : undefined;
  if (opts.what !== undefined && all.some((x) => x.key === opts.what)) return [opts.what];
  return c.no('need', 'От чего избавить? Снимается что-то одно', { need: { field: 'what', n: 'Что снять', from: all.map((x) => x.key), words: Object.fromEntries(all.map((x) => [x.key, x.n])) } });
}

/**
 * Заряд «следующее попадание» сработал (кары): эффект с eff.stay остаётся на цели до конца заклинания (opts.spent, цель — opts.foe),
 * без stay — кончается (концентрация на нём — тоже). out.spent: 'stay' | 'end'.
 * @param {Ctx} c @param {any} a действующий эффект
 */
function spendCharge(c, a) {
  const rec = actRec(c.rules, a);
  if (rec?.eff?.stay) {
    const o2 = { ...(a.opts || {}), spent: true };
    if (c.hit?.foe && c.hit.foe !== OTHER && !o2.foe) markOn(c, a.id, c.hit.foe, o2);
    a.opts = o2;
    c.out.spent = 'stay';
    c.dirty();
    return;
  }
  if (a.conc && c.st.conc?.id === a.id) breakConc(c);
  else endAct(c, a);
  c.out.spent = 'end';
}

/**
 * Кто вошёл вместе с героем (Сосуд гения с 10 уровня): имена, не больше, чем позволяет умение (eff.guests).
 * @param {Ctx} c @param {any} raw @param {any} list @returns {string[]|undefined}
 */
function guestsOf(c, raw, list) {
  if (list === undefined) return undefined;
  if (!Array.isArray(list) || list.some((x) => typeof x !== 'string' || !x.trim())) c.no('bad', 'Отметьте, кого берёте с собой');
  const g = raw.eff.guests;
  const max = c.sheet().feats.some((/** @type {any} */ f) => f.id === g.feat) ? g.n : 0;
  const who = [...new Set(list.map((/** @type {string} */ x) => x.trim().slice(0, 40)))];
  if (who.length > max) c.no('too-many', max ? `С собой можно взять не больше ${max}. Снимите лишние отметки` : 'Брать с собой других можно с 10 уровня колдуна. Войдите без них');
  return who.length ? who : undefined;
}

/**
 * act.leave {id, who?}: выйти из места, куда привело умение (Сосуд гения), бонусным действием. who — выпустить только их,
 * герой остаётся внутри; без who выходят все, и эффект кончается.
 * @param {Ctx} c @param {any} cmd
 */
export function actLeave(c, cmd) {
  const a = actOf(c.st, cmd);
  const eff = a && actRec(c.rules, a)?.eff;
  // закончить раньше срока стоит хода (Призрачная походка)
  if (eff?.quit && cmd.who === undefined) { c.spend(eff.quit, { quit: true }); endAct(c, a); return; }
  const g = eff?.guests;
  if (!g) c.no('none', 'Герой сейчас не внутри');
  const in_ = a.opts?.who || [];
  if (cmd.who !== undefined && (!Array.isArray(cmd.who) || !cmd.who.length || cmd.who.some((/** @type {string} */ x) => !in_.includes(x)))) c.no('bad', 'Отметьте, кого выпустить');
  c.spend('bonus');
  if (cmd.who === undefined) { endAct(c, a); return; }
  const left = in_.filter((/** @type {string} */ x) => !cmd.who.includes(x));
  const { who: _w, ...rest } = a.opts;
  const opts = { ...rest, ...(left.length ? { who: left } : {}) };
  c.st.act = c.st.act.map((/** @type {any} */ x) => {
    if (x !== a) return x;
    const { opts: _o, ...y } = x;
    return Object.keys(opts).length ? { ...y, opts } : y;
  });
  c.dirty();
}

/** Цена словами: «5 единиц чародейства». @param {any[]} list */
function payText(c, list) {
  const sh = c.sheet();
  return list.map((/** @type {any} */ p) => (p.res === 'sorcery-points' ? `${p.n} ед. чародейства` : p.res ? `${p.n ?? 1} — «${sh.res?.[p.res]?.n || c.rules.acts.get(p.res)?.a?.n || 'запас'}»` : p.slot !== undefined ? (typeof p.slot === 'number' && p.slot > 1 ? `ячейка ${p.slot} круга или выше` : 'ячейка') : 'цена')).join(', ');
}

/** Броски на выбор: что это было и сколько выпало, а не внутреннее имя броска. @param {any} c @param {any[]} list */
const rollList = (c, list) => ({ from: list.map((x) => x.id), words: Object.fromEntries(list.map((x) => [x.id, `${c.rules.spells.get(x.of)?.n || c.rules.acts.get(x.of)?.a.n || 'Бросок'}: ${x.total}`])) });
/**
 * Перебросить кости лечения броска из журнала (opts.roll; opts.dice — какие, по умолчанию все). Один раз.
 * @param {Ctx} c @param {any} opts
 */
function rerollHeal(c, opts) {
  const log = c.h.log || [];
  // под итогом броска экран присылает броски события (rolls): берётся бросок лечения из них
  const e = opts.roll !== undefined ? log.find((/** @type {any} */ x) => x.id === opts.roll) : rollsOf(c, opts).find((x) => x.kind === 'heal');
  if (!e || e.kind !== 'heal') c.no('need', 'Какой бросок лечения перебросить?', { need: { field: 'roll', n: 'Бросок лечения', ...rollList(c, log.filter((/** @type {any} */ x) => x.kind === 'heal')) } });
  if (e.re && e.rerolledBy?.includes('heal')) c.no('once', 'Этот бросок лечения уже перебрасывали: второй раз нельзя');
  const idx = Array.isArray(opts.dice) ? opts.dice : e.dice.map((/** @type {any} */ _x, /** @type {number} */ i) => i);
  if (!idx.length) c.no('nothing', 'Все кости лечения выпали не ниже среднего: перебрасывать нечего');
  const was = e.total;
  for (const i of idx) {
    const old = e.dice[i];
    if (!old) c.no('bad', 'Такого кубика в броске нет');
    e.dice[i] = { d: old.d, v: rollDie(old.d, c.src), was: old.v };
  }
  e.re = (e.re || 0) + 1;
  e.rerolledBy = [...(e.rerolledBy || []), 'heal'];
  retotal(e);
  c.emitRoll(e, true);
  c.h.log = [...log];
  c.out.roll = e.id;
  c.out.after = rollMoved(c, e, was);
}

/** Условия броска и заклинания: проверяются у самого броска, в «сейчас не подходит» не пишутся. */
const ROLL_IF = new Set(['type', 'school', 'lvl', 'has', 'time', 'spell', 'cls', 'atk', 'weapon', 'ab', 'prof']);

/** Условие умения словами: что сделать. @param {Ctx} c @param {string} cond */
function ifText(c, cond) {
  // про цель, местность и свет решает стол (вид 'ask'): отказа они не дают, поэтому и в «что сделать» их не пишем
  const ours = (/** @type {string} */ k) => !ROLL_IF.has(k) && (k === 'foe' || D.IF[k]?.kind !== 'ask');
  // что уже выполнено с доспехом, щитом и чей ход, не пишем: «уберите щит», а не «снимите доспех, уберите щит»
  const worn = (/** @type {string} */ eq) => { const x = (c.h.bag?.items || []).find((/** @type {any} */ y) => y.eq === eq); return x && c.rules.items.get(x.id ?? x.base); };
  const armor = worn('armor')?.armor?.cat ?? 'none';
  const met = (/** @type {string} */ raw) => {
    const t = raw.trim(), neg = t.startsWith('!'), [k, v] = (neg ? t.slice(1) : t).split(':');
    const ok = k === 'shield' ? !!worn('shield') : k === 'armor' ? v.split('|').some((x) => x === armor || (x === 'any' && armor !== 'none')) : k === 'turn' && c.st.turn && (v === 'own' || v === 'other') ? !!c.st.turn.me === (v === 'own') : undefined;
    return ok !== undefined && ok !== neg;
  };
  const list = cond.split(' & ').filter((raw) => ours(raw.trim().replace(/^!/, '').split(':')[0]));
  const left = list.filter((raw) => !met(raw));
  return (left.length ? left : list).map((raw) => {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const [k, v] = (neg ? t.slice(1) : t).split(':');
    if (k === 'mode') {
      const [m, o] = v.split('=');
      const md = c.rules.modes.get(m)?.m;
      const on = md?.opts.find((/** @type {any} */ x) => x.id === o)?.n ?? o;
      return `выберите «${on}» (${(md?.n ?? 'режим').toLowerCase()}) в «Отдыхе»`;
    }
    if (k === 'hp' && v === 'temp') return neg ? 'нужно, чтобы временных хитов не было' : 'нужны временные хиты';
    if (k === 'hp' && v === 'under') return 'только когда хитов меньше половины';
    if (k === 'hp' && v === 'half') return 'только когда хитов не больше половины';
    if (k === 'armor' && v === 'none') return neg ? 'нужен доспех' : 'снимите доспех';
    if (k === 'armor') {
      const has = v.split('|');
      const bad = ['light', 'medium', 'heavy'].filter((x) => (has.includes(x) || has.includes('any')) === neg);
      const word = { light: 'лёгкий', medium: 'средний', heavy: 'тяжёлый' };
      const say = (/** @type {string[]} */ l) => l.map((x) => /** @type {any} */ (word)[x]).join(' или ');
      // без доспеха тоже можно: лишнее снять; без него нельзя: подходящее надеть
      return has.includes('none') || neg ? `снимите ${bad.length === 3 ? '' : say(bad) + ' '}доспех` : `наденьте ${bad.length ? say(['light', 'medium', 'heavy'].filter((x) => !bad.includes(x))) + ' ' : ''}доспех`;
    }
    if (k === 'shield') return neg ? 'уберите щит' : 'возьмите щит';
    // имя эффекта по id: «Ярость», «Сглаз», «Проклятие Ведьмовского клинка» (раньше в отказ попадало служебное «действует эффект (id)»)
    const nm = (/** @type {string} */ id) => `«${c.rules.spells.get(id)?.n || c.rules.acts.get(id)?.a?.n || c.rules.items?.get?.(id)?.n || c.rules.creatures?.get?.(id)?.n || id}»`;
    const vals = (v || '').split('|');
    if (k === 'gear') return `${neg ? 'снимите' : (v || '').split('|').some((id) => c.rules.items.get(id)?.attune) ? 'наденьте и настройте' : 'наденьте'} ${(v || '').split('|').slice(0, 2).map((id) => `«${c.rules.items.get(id)?.n || id}»`).join(' или ')}${(v || '').split('|').length > 2 ? ' (подойдёт любая из таких вещей)' : ''}`;
    if (k === 'bag') return neg ? `уберите из сумки ${vals.map(nm).join(' и ')}` : `нужно с собой: ${vals.map(nm).join(' или ')}. Положите вещь в сумку`;
    if (k === 'form') return neg ? 'снимите облик' : 'только в облике зверя';
    if (k === 'conc') return neg ? 'нужна свободная концентрация' : 'только при концентрации';
    if (k === 'sum') return neg ? `пока рядом ${vals.map(nm).join(' или ')}, нельзя` : `сначала призовите: ${vals.map(nm).join(' или ')}`;
    // не «включить», а сделать: снаряд сначала ловят, сбив урон до 0 (Отражение снарядов)
    const zero = k === 'act' && !neg ? vals.find((id) => c.rules.acts.get(id)?.a?.eff?.onZero) : undefined;
    if (zero) return `сначала уменьшите урон до 0 умением ${nm(zero)} в «Меня ранили»`;
    if (k === 'paid' && vals.includes('attack')) return neg ? 'только не ударом действия «Атака»' : 'только ударом действия «Атака», а не бонусным действием';
    if (k === 'did') return `сначала примените ${vals.map(nm).join(' или ')}: это вместе с ним, один раз`;
    if (k === 'turn' && v === 'fight') return 'только в бою';
    if (k === 'act') return neg ? `пока действует ${vals.map(nm).join(' или ')}, нельзя` : `сначала включите ${vals.map(nm).join(' или ')}`;
    if (k === 'paid') return neg ? `не ударами умения ${vals.map(nm).join(' или ')}` : `сначала примените ${vals.map(nm).join(' или ')}: это вместе с его ударами`;
    if (k === 'turn') return v === 'round1' ? (neg ? 'только после первого раунда боя' : 'только в первом раунде боя') : v === 'first' ? (neg ? 'только не в первый ход боя' : 'только в свой первый ход боя') : v === 'own' ? (neg ? 'только не в свой ход' : 'только в свой ход') : (neg ? 'только в свой ход' : 'только в чужой ход');
    if (k === 'foe') return `${neg ? 'цель — не та' : 'выберите цель'}, на ком ${vals.map(nm).join(' или ')}`;
    if (k === 'cond') return `${neg ? 'только без состояния' : 'только в состоянии'} ${vals.map((x) => `«${D.CONDITIONS[/** @type {keyof typeof D.CONDITIONS} */ (x)] || x}»`).join(' или ')}`;
    if (k === 'see') return 'источник состояния должен быть в поле зрения';
    if (k === 'hp' && v === 'zero') return neg ? 'только пока хитов больше 0' : 'только при 0 хитов';
    if (k === 'with') return `только этой вещью: ${vals.map(nm).join(' или ')}`;
    if (k === 'wield') {
      const W = /** @type {Record<string, string>} */ ({ melee: 'рукопашное оружие в руке', guard: 'щит или оружие в руке', kensei: 'рукопашное оружие кэнсэя в руке', ranged: 'дальнобойное оружие в руке', one: 'оружие в одной руке', two: 'оружие двумя руками', dual: 'по рукопашному оружию в каждой руке', none: 'пустые руки' });
      return `${neg ? 'нужно не' : 'нужно'}: ${vals.map((x) => W[x] || nm(x)).join(' или ')}`;
    }
    return D.IF[k]?.n || t;
  }).join(', ');
}

/**
 * Куда вести, когда условие умения не выполнено (кроме режима и «сначала включите», их ведёт сам отказ):
 * первое невыполненное условие, которое решается нажатием.
 * @param {Ctx} c @param {string} cond @returns {string}
 */
function ifGo(c, cond) {
  const sh = c.sheet();
  const on = new Set((c.st.act || []).map((/** @type {any} */ x) => x.id));
  for (const raw of String(cond).split(' & ')) {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const [k, v] = (neg ? t.slice(1) : t).split(':');
    const vals = (v || '').split('|');
    if (k === 'did') return 'act:' + (vals.find((id) => sh.acts.some((/** @type {any} */ a) => a.id === id)) ?? vals[0]);
    if (k === 'turn' && v === 'fight') {
      if (!c.st.turn) return 'fight.start';
      continue;
    }
    if (k === 'turn') {
      const mine = !!c.st.turn?.me;
      const want = (v === 'own') !== neg;
      if (want && !mine) return c.st.turn ? 'turn.start' : 'fight.start';
      if (!want && mine) return 'turn.end';
    }
    if (k === 'cond' && vals.some((x) => sh.cond.includes(x)) === neg) return 'cond';
    if (k === 'act' && !neg && vals.some((id) => c.rules.acts.get(id)?.a?.eff?.onZero)) return 'hp.damage';
    if (k === 'bag' && !neg && !(c.h.bag?.items || []).some((/** @type {any} */ x) => vals.includes(x.id) || vals.includes(x.base))) return 'bag';
    if (k === 'form' && !!c.st.form === neg) return neg ? 'form.leave' : 'form.take';
    if (k === 'conc' && !!c.st.conc === neg) return neg ? 'conc' : 'cast';
    if (k === 'hp') return 'hp.damage';
    // призвать: умением, которое его приводит
    if (k === 'sum' && !neg && !(c.st.sum || []).some((/** @type {any} */ x) => vals.includes(x.id) || vals.includes(x.via))) {
      const by = sh.acts.find((/** @type {any} */ a) => vals.includes(a.id) || [].concat(a.summon?.creature ?? []).some((x) => vals.includes(x)));
      return by ? 'act:' + by.id : 'cast';
    }
    if (k === 'act' && neg && vals.some((x) => on.has(x))) return 'act:' + vals.find((x) => on.has(x));
    // «сначала включите» заклинание (Дух дикого огня): его накладывают из заклинаний
    if (k === 'act' && !neg && !vals.some((x) => on.has(x)) && vals.some((x) => c.rules.spells.has(x))) return 'cast';
    if (k === 'armor' || k === 'shield' || k === 'wield' || k === 'with') return 'item.wear';
    if (k === 'foe') return 'foe';
  }
  return 'again';
}

// ——— облик зверя ———

/** Какие виды существ разрешает облик умения. @param {any} raw @returns {string[]} */
const formTypes = (raw) => raw.form.from?.types ?? (raw.form.from?.type ? [raw.form.from.type] : []);
/** @param {any} raw @param {any} x существо */
const formType = (raw, x) => !formTypes(raw).length || formTypes(raw).includes(x.type);

/**
 * В кого можно превратиться этим умением: вид, показатель опасности, плавание и полёт по уровню.
 * @param {any} rules @param {any} raw умение из правил @param {any} f границы на этом уровне (sheet.acts[].form) @returns {any[]}
 */
export function formBeasts(rules, raw, f = {}) {
  return beings(rules, raw.form.from).filter((/** @type {any} */ x) => formType(raw, x) && !isSwarm(x) && x.cr !== null && (x.cr ?? 0) <= (f.cr ?? 0) &&
    (f.swim || !x.speed?.swim) && (f.fly || !x.speed?.fly) && (!raw.form.from?.only || raw.form.from.only.includes(x.id)));
}

/**
 * Проверить выбранного зверя для облика (Дикий облик): вид, показатель опасности, плавание и полёт по уровню.
 * @param {Ctx} c @param {any} raw @param {any} view @param {string|undefined} id
 */
function formPick(c, raw, view, id) {
  const f = view?.form || {};
  id = versionOf(c.rules, id, raw.form.from);
  if (!id) {
    const from = formBeasts(c.rules, raw, f).map((x) => x.id);
    c.no('need', 'В кого превратиться?', { need: { field: 'creature', n: 'Зверь', from } });
  }
  const x = c.rules.creatures.get(id);
  if (!x) c.no('none', 'Такого существа нет в правилах');
  if (!formType(raw, x)) c.no('form-type', `«${raw.n}» превращает только в такой вид: ${formTypes(raw).map((t) => (D.CREATURE_TYPES[t] || t).toLowerCase()).join(', ')}`);
  if (isSwarm(x)) c.no('form-type', `«${x.n}» — это много существ, а облик бывает только одним`);
  // существо, которое бывает только призванным (духи заклинаний): показателя опасности у него нет, облик в него не принимают
  if (x.cr === null) c.no('form-type', `«${x.n}» бывает только призванным, в него не превращаются. Выберите другого`);
  if ((x.cr ?? 0) > (f.cr ?? 0)) c.no('form-cr', `«${x.n}» слишком сильный: можно с показателем опасности до ${f.cr}`);
  if (x.speed?.swim && !f.swim) c.no('form-swim', 'Зверя с плаванием можно с 4 уровня');
  if (x.speed?.fly && !f.fly) c.no('form-fly', 'Зверя с полётом можно с 8 уровня');
}

/** Хиты нового тела — его максимум (истощение 4 делит вдвое и его). @param {Ctx} c */
function formFull(c) {
  c.dirty();
  const f = c.sheet().form;
  if (f && !f.missing && c.st.form.hp) c.st.form.hp.cur = Math.min(c.st.form.hp.cur, f.hp.max);
}

/** @param {Ctx} c @param {any} raw @param {any} view @param {string} id */
function enterForm(c, raw, view, id) {
  id = versionOf(c.rules, id, raw.form.from);
  const x = c.rules.creatures.get(id);
  const hp = x.hpAvg ?? Math.floor(average(x.hp, () => 0));
  const hours = view?.form?.hours;
  // хиты остались свои, хиты облика — обычные временные («Дар текучих обликов»): облик сняли, а они при герое
  const own = typeof raw.form.thp === 'string';
  /** @type {any} */
  const f = { id, via: raw.id, ...(own ? {} : { hp: { cur: hp, temp: 0 } }) };
  if (hours) f.left = durText(Math.floor(hours * 3600));
  c.st.form = f;
  bodyResOff(c, id);
  c.emit('form.in', { creature: id });
  if (own) tempBy(c, hp + (raw.form.more ?? 0));
  formFull(c);
}

/**
 * Облик заклинанием на себя: Превращение и Истинный полиморф (poly — тело и ум существа), Изменение формы (shape — свой ум).
 * Показатель опасности не выше уровня героя; вид существа — по заклинанию.
 * cr — свой предел опасности (Перевёртыш: без ячейки только в зверя до 1).
 * @param {Ctx} c @param {any} rec @param {string} [id] @param {number} [cr]
 */
export function spellFormPick(c, rec, id, cr, again = false) {
  if (c.st.form && !again) c.no('form', 'Герой уже в облике. Сначала снимите облик', { go: 'form.leave' });
  // облик назвала сама вещь (доспех стража: волк-страж, не зверь): вид и показатель опасности заклинания ей не помеха
  if (id && id === c.viaAct?.creature) return;
  const f = rec.form;
  id = versionOf(c.rules, id, f.from);
  const max = Math.min(cr ?? Infinity, Number(c.num(f.cr, { kind: 'spell', id: rec.id })) || 0);
  const fits = (/** @type {any} */ x) => (!f.from?.type || x.type === f.from.type) && !isSwarm(x) && !(f.from?.not || []).includes(x.type) && !(f.from?.notSize || []).includes(x.size) && (!f.from?.only || f.from.only.includes(x.id));
  const what = `${f.from?.type ? (D.CREATURE_TYPES[f.from.type] || 'существо').toLowerCase() : 'существо'}${f.from?.notSize ? ' Большого размера или меньше' : ''}`;
  if (!id) {
    const from = beings(c.rules, f.from).filter((x) => fits(x) && x.cr !== null && (x.cr ?? 0) <= max).map((x) => x.id);
    c.no('need', 'В кого превратиться?', { need: { field: 'creature', n: `${what[0].toUpperCase()}${what.slice(1)} с показателем опасности до ${max}`, from } });
  }
  const x = c.rules.creatures.get(id);
  if (!x) c.no('none', 'Такого существа нет в правилах');
  if (isSwarm(x)) c.no('form-type', `«${x.n}» — это много существ, а облик бывает только одним`);
  if (!fits(x)) c.no('form-type', f.from?.type ? `«${rec.n}» превращает только в такой вид: ${what}` : `«${rec.n}» не превращает в ${(D.CREATURE_TYPES[x.type] || x.type).toLowerCase()}`);
  if (x.cr === null) c.no('form-type', `«${x.n}» бывает только призванным, в него не превращаются. Выберите другого`);
  if ((x.cr ?? 0) > max) c.no('form-cr', `«${x.n}» слишком сильный: можно с показателем опасности до ${max}${f.cr === 'lvl' && cr === undefined ? ' (ваш уровень)' : ''}`);
}

/**
 * again — облик меняют на ходу. У «Изменения формы» хиты нового облика больше нынешних не становятся (PHB, стр. 253).
 * form.thp 'own' | 'out' — хиты героя остаются при нём, а хиты облика приходят обычными временными, один раз: следующий облик их не даёт.
 * @param {Ctx} c @param {any} rec @param {string} id @param {boolean} [again]
 */
export function spellFormEnter(c, rec, id, again = false) {
  if (id !== c.viaAct?.creature) id = versionOf(c.rules, id, rec.form.from);
  const x = c.rules.creatures.get(id);
  const full = x.hpAvg ?? Math.floor(average(x.hp, () => 0));
  const own = typeof rec.form.thp === 'string';
  const hp = again && rec.form.kind === 'shape' ? Math.min(full, c.st.form.hp?.cur ?? full) : full;
  c.st.form = { id, via: rec.id, ...(own ? {} : { hp: { cur: hp, temp: 0 } }), ...(c.viaAct?.formKind ? { kind: c.viaAct.formKind } : {}) };
  bodyResOff(c, id);
  c.emit('form.in', { creature: id });
  if (own && !again) tempBy(c, full, rec.id, rec.id);
  formFull(c);
}

/** form.enter {creature, via}: принять облик умением via. @param {Ctx} c @param {any} cmd */
export function formEnter(c, cmd) {
  use(c, { t: 'use', act: cmd.via, opts: { creature: cmd.creature } });
}

/** form.leave: вернуть свой облик (в бою — бонусное действие). @param {Ctx} c */
export function formLeave(c) {
  if (!c.st.form) c.no('none', 'Герой и так в своём облике');
  // облик заклинания уходит вместе с заклинанием: прервать концентрацию можно в любой момент, без действия
  if (c.rules.spells.get(c.st.form.via)) {
    if (c.st.conc?.id === c.st.form.via) {
      breakConc(c, 'drop');
      return;
    }
    // без концентрации облик кончают ценой хода, если заклинание её назвало (Животные облики: бонусное действие)
    if (c.rules.spells.get(c.st.form.via).form?.leave) c.spend(c.rules.spells.get(c.st.form.via).form.leave);
    formOff(c);
    return;
  }
  c.spend(c.rules.acts.get(c.st.form.via)?.a?.form?.leave ?? 'bonus');
  formOff(c);
}

/**
 * form.gear {on}: вещи в облике — надеты и действуют или слились с телом (SRD 5.1, Wild Shape и Shapechange: решает
 * игрок, может ли это тело их носить — мастер). Надетое у зверя действует само, а пользоваться им (палочка, зелье,
 * оружие) зверю нечем; доспех в класс доспеха зверя не идёт.
 * @param {Ctx} c @param {any} cmd
 */
export function formGear(c, cmd) {
  const b = c.sheet().body;
  if (!c.st.form || !b) c.no('none', 'Герой в своём облике');
  if (!b.ask) c.no('melt', `В облике «${b.n}» вещи слились с телом: так действует заклинание`);
  c.st.form.gear = cmd.on ? 'on' : 'melt';
  c.dirty();
}

/**
 * Очарованный не атакует очаровавшего и не целит в него вредом (state.cond[].by — кто очаровал).
 * @param {Ctx} c @param {string|undefined} vs в кого цель
 */
export function charmedBy(c, vs) {
  if (!vs) return;
  const ch = (c.st.cond || []).find((/** @type {any} */ x) => x.id === 'charmed' && x.by === vs);
  if (ch) c.no('charmed', `Герой очарован «${vs}»: вредить ему нельзя. Выберите другую цель`);
}
