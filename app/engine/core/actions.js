// @ts-check
// Действия героя (PHB 2014, глава 9 «Бой», глава 10 «Использование заклинаний»): заклинание, атака, умение,
// метамагия и особые механики, облик зверя.
//
// Каждое действие: проверить, можно ли (и если нельзя — сказать, что сделать), заплатить (время хода, ячейка,
// ресурс, заряды, компонент), изменить героя, бросить кости, выдать события.

import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { castOf } from '../format/hero.js';
import { durSecs, durText } from './ctx.js';
import { breakConc, healBy, tempBy } from './life.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

const CHAOS = ['acid', 'cold', 'fire', 'force', 'elec', 'poi', 'psy', 'snd'];

/** Когда ресурс вернётся — словами. @param {any} on */
function onText(on) {
  const list = Array.isArray(on) ? on : [on];
  return list.map((/** @type {string} */ w) => D.RECHARGE_NAMES[w] || D.TRIGGERS[w] || w).join(' или ');
}

/** Куда вести за ресурсом. @param {any} on */
function onGo(on) {
  const list = Array.isArray(on) ? on : [on];
  return list.includes('short') ? 'rest.short' : list.includes('long') || list.includes('dawn') ? 'rest.long' : undefined;
}

/** Нельзя действовать: мёртв, без сознания. @param {Ctx} c */
function alive(c) {
  const st = c.st;
  if (st.death?.dead) c.no('dead', 'Герой мёртв');
  if ((st.hp.cur ?? 1) <= 0 && !st.form) c.no('zero', 'Герой без сознания: сейчас только спасброски от смерти', { go: 'roll.death' });
}

/** Положить действующий эффект (тот же эффект заново — заменяет прежний). @param {Ctx} c @param {any} a */
function addAct(c, a) {
  const st = c.st;
  st.act = (st.act || []).filter((/** @type {any} */ x) => !(x.id === a.id && x.src === a.src));
  /** @type {any} */
  const x = {};
  for (const [k, v] of Object.entries(a)) if (v !== undefined) x[k] = v;
  st.act.push(x);
  c.emit('act.on', { id: a.id });
  c.dirty();
}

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
 * Заплатить по списку цен (Cost[]): ресурс, ячейка, кости хитов, заряды, хиты.
 * @param {Ctx} c @param {any[]|undefined} list
 * @param {{owner?: any, item?: string, opts: any, name: string}} o
 * @returns {{slot?: number, n?: number}}
 */
function pay(c, list, o) {
  /** @type {{slot?: number, n?: number}} */
  const paid = {};
  const st = c.st;
  const sh = c.sheet();
  for (const p of list || []) {
    let n = 1;
    // сколько: n, а у зарядов и хитов — само значение цены ({charges: 'n'} — решит игрок)
    const amt = p.n ?? (p.charges ?? p.hp);
    if (amt === 'n') {
      n = o.opts.n;
      if (!Number.isInteger(n)) c.no('need', 'Сколько потратить?', { need: { field: 'n', n: 'Сколько потратить', from: range(p.min ?? 1, p.max ?? 20) } });
      if ((p.min !== undefined && n < p.min) || (p.max !== undefined && n > p.max)) c.no('bad', `Можно потратить от ${p.min ?? 1} до ${p.max}`);
      paid.n = n;
    } else if (amt !== undefined) n = c.num(amt, o.owner, { slot: o.opts.slot ?? 0 });
    if (p.res) {
      const r = sh.res[p.res];
      if (!r || r.left < n) c.no('no-res', `Не хватает: «${r?.n ?? p.res}» осталось ${r?.left ?? 0}, нужно ${n}. Вернётся: ${onText(r?.on)}`, { go: onGo(r?.on) });
      st.res = { ...(st.res || {}), [p.res]: (st.res?.[p.res] || 0) + n };
      c.emit('res.spend', { res: p.res, n });
    } else if (p.slot !== undefined) {
      const min = p.slot === 'any' ? 1 : p.slot;
      const free = sh.slots.filter((/** @type {any} */ s) => s.lvl >= min && s.left > 0).map((/** @type {any} */ s) => s.lvl);
      const lvl = o.opts.slot;
      if (!Number.isInteger(lvl)) c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from: free } });
      if (lvl < min) c.no('bad', `Нужна ячейка не ниже ${min} круга`);
      spendSlot(c, lvl);
      paid.slot = lvl;
    } else if (p.hd !== undefined) {
      spendHd(c, p.hd);
    } else if (p.charges !== undefined) {
      const ch = o.item ? sh.charges[o.item] : undefined;
      if (!ch || ch.left < n) c.no('no-charges', `Зарядов осталось ${ch?.left ?? 0}, нужно ${n}. Вернутся на рассвете`, { go: 'rest.long' });
      const it = c.h.bag.items.find((/** @type {any} */ x) => x.uid === o.item);
      it.ch = (it.ch || 0) + n;
      c.emit('charge.spend', { uid: o.item, n });
    } else if (p.hp !== undefined) {
      if (st.hp.cur <= n) c.no('no-hp', `Нужно ${n} хитов, а их ${st.hp.cur}`);
      st.hp.cur -= n;
      c.emit('hp.hit', { n });
    }
  }
  c.dirty();
  return paid;
}

/** @param {number} a @param {number} b */
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** Потратить ячейку круга lvl. @param {Ctx} c @param {number} lvl */
function spendSlot(c, lvl) {
  const s = c.sheet().slots[lvl - 1];
  if (!s || s.left <= 0) {
    const up = c.sheet().slots.filter((/** @type {any} */ x) => x.lvl > lvl && x.left > 0).map((/** @type {any} */ x) => x.lvl);
    c.no('no-slot', up.length ? `Ячейки ${lvl} круга кончились. Возьми ячейку ${up[0]} круга` : `Ячейки ${lvl} круга кончились. Они вернутся после продолжительного отдыха`, { go: up.length ? 'slot' : 'rest.long' });
  }
  const st = c.st;
  st.slots = st.slots || {};
  st.slots.used = { ...(st.slots.used || {}), [lvl]: (st.slots.used?.[lvl] || 0) + 1 };
  c.emit('slot.spend', { lvl, extra: s.used >= s.max ? true : undefined });
  c.dirty();
}

/** Потратить кости хитов (сначала большие). @param {Ctx} c @param {number} n */
function spendHd(c, n) {
  const sh = c.sheet();
  const st = c.st;
  const dice = Object.entries(sh.hd).map(([d, v]) => ({ d, left: /** @type {any} */ (v).max - /** @type {any} */ (v).used })).sort((a, b) => Number(b.d) - Number(a.d));
  if (dice.reduce((s, x) => s + x.left, 0) < n) c.no('no-hd', 'Кости хитов кончились. Они вернутся после продолжительного отдыха', { go: 'rest.long' });
  for (const x of dice) {
    while (n > 0 && x.left > 0) {
      st.hd = { ...(st.hd || {}), [x.d]: (st.hd?.[x.d] || 0) + 1 };
      x.left--;
      n--;
    }
  }
}

// ——— особые механики (hook) ———

/**
 * Особые механики, которые ядро уже умеет. Остальные (волна дикой магии, приёмы, архидруид…) добавят треды их классов:
 * до тех пор умение с таким hook честно отказывает, а не тратит ресурс впустую.
 * check — до оплаты (можно ли), run — после.
 * @type {Record<string, {check?: (c:Ctx, a:any, opts:any) => void, run?: (c:Ctx, a:any, opts:any, paid:any) => void}>}
 */
export const HOOK_RUN = {
  // Всплеск действий: ещё одно действие в этот ход, не больше раза за ход
  'action-surge': {
    check(c) {
      const t = c.st.turn;
      if (!t?.me) c.no('not-my-turn', 'Всплеск действий — в бою, в твой ход. Нажми «Мой ход»', { go: 'turn.start' });
      if (t.used?.surged) c.no('once', 'Всплеск действий уже был в этот ход');
    },
    run(c) {
      /** @type {any} */
      const u = (c.st.turn.used = c.st.turn.used || {});
      u.extra = (u.extra || 0) + 1;
      u.surged = true;
    },
  },
  // Свободное заклинательство (Источник магии): ячейка ↔ единицы чародейства
  'flexible-casting': {
    check(c, a, opts) {
      const sp = c.sheet().res['sorcery-points'];
      if (!sp) c.no('none', 'У героя нет единиц чародейства');
      if (!Number.isInteger(opts.slot)) {
        const from = a.id === 'points-to-slot' ? [1, 2, 3, 4, 5] : c.sheet().slots.filter((/** @type {any} */ s) => s.left > 0).map((/** @type {any} */ s) => s.lvl);
        c.no('need', a.id === 'points-to-slot' ? 'Ячейку какого круга создать?' : 'Какую ячейку превратить в единицы?', { need: { field: 'slot', n: 'Круг ячейки', from } });
      }
      if (a.id === 'points-to-slot' && (opts.slot < 1 || opts.slot > 5)) c.no('bad', 'Создать можно ячейку 1–5 круга');
      if (a.id === 'slot-to-points' && sp.used < opts.slot) c.no('full', `Единиц чародейства почти полный запас: ячейка ${opts.slot} круга даст больше, чем помещается. Сначала потрать единицы`);
    },
    run(c, a, opts, paid) {
      const st = c.st;
      if (a.id === 'slot-to-points') {
        const n = paid.slot;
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
  'tides-of-chaos': {},
};

/** Особые механики заклинаний, которые ядро умеет: вид урона по броску (Снаряд хаоса), Поглощение стихий. */
const SPELL_HOOKS = new Set(['chaos-bolt', 'absorb-elements']);

// ——— заклинание ———

/**
 * cast {spell, slot?, via?, meta?, opts?}.
 * via: 'slot' — ячейкой (по умолчанию для известных и подготовленных), 'res' — врождённое с ограничением (раса),
 * 'ritual' — ритуалом (без ячейки, +10 минут, не в бою), 'free' — заговор или врождённое без ограничения.
 * opts: self (наложено на себя), type (вид урона на выбор), comp (uid вещи-компонента с ценой), res (виды урона).
 * @param {Ctx} c @param {any} cmd
 */
export function cast(c, cmd) {
  const rules = c.rules;
  const st = c.st;
  const rec = rules.spells.get(cmd.spell);
  if (!rec) c.no('unknown', 'Такого заклинания нет в правилах');
  alive(c);
  const sh = c.sheet();
  const opts = cmd.opts || {};
  if (st.form && !sh.flags.castForm) c.no('form', 'В облике зверя заклинания не накладываются. Сначала верни свой облик', { go: 'form.leave' });
  if (sh.no.cast) c.no('armor', 'В доспехе без владения заклинания не накладываются. Сними доспех', { go: 'item.off' });
  if (rec.comp.includes('V') && sh.no.speech) c.no('speech', 'Заклинанию нужен голос, а герой сейчас не может говорить');
  if (sh.cond.includes('incapacitated')) c.no('incapacitated', 'Герой недееспособен: заклинания сейчас нельзя. Сними состояние, когда оно закончится', { go: 'cond' });
  if (rec.hook && !SPELL_HOOKS.has(rec.hook)) c.no('later', `Особую механику «${rec.n}» добавит тред её класса`);

  const mine = sh.spells.filter((/** @type {any} */ s) => s.id === rec.id);
  const classOwn = (/** @type {any} */ s) => s.how !== 'innate';
  /** @type {any} */
  let entry = null;
  let slot = rec.lvl;
  let via = cmd.via;
  if (c.viaAct) {
    via = 'act';
    entry = mine[0] || null;
    slot = c.viaAct.slot ?? rec.lvl;
  } else {
    if (!mine.length) {
      const prepCls = sh.spellcasting.find((/** @type {any} */ x) => x.prep && rec.lists.includes(castOf(rules, x.cls, sh.subs[x.cls])?.list));
      if (prepCls && rec.lvl > 0) c.no('not-prepared', `«${rec.n}» не подготовлено. Подготовь его после продолжительного отдыха`, { go: 'rest.long' });
      c.no('not-known', `«${rec.n}» нет среди заклинаний героя`);
    }
    via = via || (rec.lvl === 0 ? 'free' : mine.some(classOwn) ? 'slot' : mine.some((/** @type {any} */ s) => s.res) ? 'res' : 'free');
    switch (via) {
      case 'free':
        entry = mine.find((/** @type {any} */ s) => rec.lvl === 0 || (s.how === 'innate' && !s.res));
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
        entry = mine.find((/** @type {any} */ s) => s.res);
        if (!entry) c.no('bad', `«${rec.n}» так не накладывается`);
        const r = sh.res[entry.res];
        if (!r || r.left <= 0) c.no('used', `«${rec.n}» уже наложено. Вернётся: ${onText(r?.on)}`, { go: onGo(r?.on) });
        slot = entry.slot ?? rec.lvl;
        break;
      }
      case 'ritual': {
        if (!rec.ritual) c.no('no-ritual', `«${rec.n}» не ритуал: только ячейкой`);
        entry = mine.find((/** @type {any} */ s) => classOwn(s) && castOf(rules, s.cls, sh.subs[s.cls])?.ritual);
        if (!entry) c.no('no-ritual', 'Класс героя не накладывает заклинания ритуалом');
        if (c.fight) c.no('fight', 'Ритуал идёт на 10 минут дольше: в бою не успеть. Закончи бой', { go: 'fight.end' });
        break;
      }
      default:
        c.no('bad', `Способ наложения «${via}» неизвестен`);
    }
  }

  // метамагия: цена единицами, время и длительность меняются, остальное экран показывает
  let time = rec.time;
  let durMul = 1;
  /** @type {any[]} */
  const alters = [];
  const meta = cmd.meta || [];
  const has = new Set([rec.save && 'save', rec.atk && 'atk', rec.dmg && 'dmg', rec.heal && 'heal', rec.conc && 'conc', rec.range === 'touch' && 'touch',
    rec.range !== undefined && rec.range !== 'self' && 'range', rec.dur !== 'inst' && 'dur', (rec.tgt?.n === 1 || (!rec.area && rec.tgt === undefined && rec.range !== 'self')) && 'one-target'].filter(Boolean));
  /** @type {any[]} */
  const metaActs = [];
  for (const id of meta) {
    const view = sh.acts.find((/** @type {any} */ a) => a.id === id || a.id === `mm-${id}`);
    const raw = view && rules.acts.get(view.id)?.a;
    if (!raw) c.no('none', 'Такого варианта метамагии у героя нет');
    if (raw.if && !spellFits(raw.if, rec, has, time)) c.no('meta-if', `«${view.src?.n ?? id}» к этому заклинанию не подходит`);
    metaActs.push({ view, raw });
  }
  if (metaActs.filter((m) => !m.raw.combo).length > 1) c.no('meta-one', 'К одному заклинанию — один вариант метамагии (Усиленное можно вместе с другим)');
  for (const { raw } of metaActs) {
    for (const al of raw.alter || []) {
      if (al.k === 'time') time = al.v;
      else if (al.k === 'dur') durMul = Number(al.v) || 1;
      else alters.push({ k: al.k, v: typeof al.v === 'string' ? safeNum(c, al.v) : al.v });
    }
  }

  // время хода
  if (!c.viaAct && via !== 'ritual') c.spend(time, { spell: { lvl: rec.lvl, time } });

  // компонент с ценой: вещь должна быть в сумке; золото не списывается (правило мастера и книга),
  // вещь тратится, только если заклинание её расходует
  if (rec.mat?.gp && !c.viaAct) {
    const items = c.h.bag?.items || [];
    const uid = opts.comp;
    if (uid === undefined) {
      const from = items.filter((/** @type {any} */ x) => x.eq === undefined).map((/** @type {any} */ x) => x.uid);
      c.no('need', `Нужен компонент стоимостью ${rec.mat.gp} зм: выбери его в сумке`, { need: { field: 'comp', n: `Компонент не дешевле ${rec.mat.gp} зм`, from }, go: 'bag' });
    }
    const it = items.find((/** @type {any} */ x) => x.uid === uid);
    if (!it) c.no('no-comp', `Компонента стоимостью ${rec.mat.gp} зм в сумке нет. Добавь его в сумку`, { go: 'item.add' });
    if (rec.mat.eat) {
      if ((it.n ?? 1) > 1) it.n -= 1;
      else c.h.bag.items = items.filter((/** @type {any} */ x) => x !== it);
      c.emit('item.spend', { uid, n: 1 });
    }
  }

  // метамагия платит после проверки времени
  for (const { raw, view } of metaActs) {
    pay(c, raw.pay, { owner: { cls: view.src?.cls }, opts: { slot }, name: raw.id });
    c.emit('use', { act: raw.id });
  }

  // ячейка или ресурс
  if (via === 'slot') spendSlot(c, slot);
  if (via === 'res') {
    st.res = { ...(st.res || {}), [entry.res]: (st.res?.[entry.res] || 0) + 1 };
    c.emit('res.spend', { res: entry.res, n: 1 });
  }

  const types = (rec.dmg || []).map((/** @type {any} */ d) => d.t);
  const oneType = types.length === 1 && typeof types[0] === 'string' && D.DAMAGE[types[0]] ? types[0] : opts.type;
  c.emit('cast', { spell: rec.id, slot, school: rec.school, type: oneType });

  // концентрация и действующий эффект
  const owner = { cls: entry?.cls, ab: entry && !entry.cls ? entry.ab : undefined };
  const dur = scaleDur(rec.eff?.dur ?? rec.dur, durMul);
  if (rec.conc) startConc(c, rec.id, slot || undefined);
  if (rec.hook === 'absorb-elements') {
    if (!opts.type || !D.DAMAGE[opts.type]) c.no('need', 'Какой вид урона поглотить?', { need: { field: 'type', n: 'Вид урона', from: ['acid', 'cold', 'fire', 'elec', 'snd'] } });
    addAct(c, { id: rec.id, src: 'spell', slot, left: '1 round', opts: { res: [opts.type] } });
    c.out.later = `к первой рукопашной атаке до конца следующего хода +${slot}к6 ${D.DAMAGE[opts.type].toLowerCase()}`;
  } else if (rec.eff || (dur !== 'inst' && durSecs(dur) !== null) || rec.conc) {
    /** @type {any} */
    const a = { id: rec.id, src: 'spell', slot: slot || undefined, left: dur === 'inst' ? undefined : dur, conc: rec.conc || undefined };
    const o2 = {};
    if (opts.self !== undefined) /** @type {any} */ (o2).self = !!opts.self;
    if (entry?.cls) /** @type {any} */ (o2).cls = entry.cls;
    if (Object.keys(o2).length) a.opts = o2;
    addAct(c, a);
  }

  // броски
  const rep = rec.rep !== undefined ? c.num(rec.rep, owner, { slot }) : 1;
  /** @type {string[]} */
  const rolls = [];
  if (rec.atk) {
    const row = sh.attacks.find((/** @type {any} */ a) => a.kind === 'spell' && a.with === rec.id) ||
      { kind: 'spell', with: rec.id, range: rec.atk.startsWith('melee') ? 'melee' : 'ranged', hit: c.num('spell.atk', owner), crit: sh.crit, cls: entry?.cls, lvl: rec.lvl };
    for (let i = 0; i < rep; i++) rolls.push(c.d20({ kind: 'attack', attack: row }, { of: rec.id }).id);
  } else if (rec.dmg && rec.hook !== 'absorb-elements') {
    for (let i = 0; i < rep; i++) for (let k = 0; k < rec.dmg.length; k++) rolls.push(spellDamage(c, rec, entry, slot, opts, i, k, false).id);
  }
  if (rec.heal) {
    const e = c.dice(rec.heal, { kind: 'heal', of: rec.id, owner, more: { slot } });
    rolls.push(e.id);
    if (opts.self) healBy(c, e.total);
  }
  if (rec.thp) {
    const e = c.dice(rec.thp, { kind: 'thp', of: rec.id, owner, more: { slot } });
    rolls.push(e.id);
    if (opts.self) tempBy(c, e.total);
  }
  c.out.cast = { spell: rec.id, slot, via, rolls, alter: alters.length ? alters : undefined, dc: entry?.dc, save: rec.save?.ab };
}

/** Число из формулы метамагии; не вышло — строка как есть. @param {Ctx} c @param {string} f */
function safeNum(c, f) {
  try {
    return c.num(f);
  } catch {
    return f;
  }
}

/**
 * Условие метамагии к заклинанию (has:save, time:action, type:fire…).
 * @param {string} cond @param {any} rec @param {Set<any>} has @param {string} time
 */
function spellFits(cond, rec, has, time) {
  return cond.split(' & ').every((raw) => {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const [key, val = ''] = (neg ? t.slice(1) : t).split(':');
    const vals = val.split('|');
    let ok = true;
    if (key === 'has') ok = vals.some((v) => has.has(v));
    else if (key === 'time') ok = vals.includes(time);
    else if (key === 'type') {
      const ts = (rec.dmg || []).flatMap((/** @type {any} */ d) => (Array.isArray(d.t) ? d.t : [d.t]));
      ok = ts.length > 0 && ts.some((/** @type {string} */ x) => vals.includes(x));
    }
    return neg ? !ok : ok;
  });
}

/**
 * Урон заклинания одной частью (дротик, луч): кости по кругу ячейки, прибавки героя («Родство со стихией» — один раз),
 * «Стихийный адепт» (кость ниже 2 считается 2).
 * @param {Ctx} c @param {any} rec @param {any} entry @param {number} slot @param {any} opts @param {number} i какой по счёту дротик/луч
 * @param {number} k какая часть урона @param {boolean} crit
 */
function spellDamage(c, rec, entry, slot, opts, i, k, crit) {
  const sh = c.sheet();
  const d = rec.dmg[k];
  let t = d.t;
  if (Array.isArray(t)) {
    if (!opts.type || !t.includes(opts.type)) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
    t = opts.type;
  } else if (t === 'roll') t = opts.type && D.DAMAGE[opts.type] ? opts.type : undefined;
  else t = c.subst()(t);
  const range = rec.atk ? (rec.atk.startsWith('melee') ? 'melee' : 'ranged') : undefined;
  const has = new Set([rec.save && 'save', rec.atk && 'atk', 'dmg', rec.conc && 'conc']);
  const ctx = { spell: true, spellId: rec.id, cls: entry?.cls, lvl: rec.lvl, school: rec.school, type: t ? [t] : [], has, atk: range ? new Set(['spell', range]) : undefined };
  const keys = ['all', 'spell', ...(range ? [range, `${range}-spell`] : [])];
  const plus = keys.flatMap((kk) => sh.changes.get(`dmg.${kk}`, ctx, sh.hpOk)).filter((/** @type {any} */ e) => !(e.once === 'cast' && (i > 0 || k > 0))).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + sh.valueOf(e), 0);
  const mins = sh.changes.get('dmg.die.min', ctx, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e));
  const owner = { cls: entry?.cls, ab: entry && !entry.cls ? entry.ab : undefined };
  const e = c.dice(d.d, { kind: 'dmg', of: rec.id, tags: t ? [t] : undefined, owner, more: { slot }, crit, plus, min: mins.length ? Math.max(...mins) : undefined });
  if (rec.hook === 'chaos-bolt') {
    // Снаряд хаоса: вид урона — по одной из двух к8 (на выбор), дубль — снаряд прыгает дальше
    const d8 = e.dice.filter((/** @type {any} */ x) => x.d === 8).slice(0, 2).map((/** @type {any} */ x) => x.v);
    const kinds = [...new Set(d8.map((/** @type {number} */ v) => CHAOS[v - 1]))];
    e.tags = kinds;
    const ev = [...c.events].reverse().find((x) => x.t === 'roll' && x.id === e.id);
    if (ev) ev.tags = kinds;
    c.out.chaos = { types: kinds, leap: d8.length === 2 && d8[0] === d8[1] };
  }
  return e;
}

// ——— атака ———

/**
 * attack {with, mode?, adv?, tags?, slot?, type?, insp?}: mode 'hit' — бросок атаки (тратит атаку из действия «Атака»,
 * второй рукой — бонусное действие, в чужой ход — реакция); 'dmg' — урон после попадания; 'crit' — урон критического
 * попадания (кости вдвое, «Свирепые атаки» добавляют кость оружия).
 * @param {Ctx} c @param {any} cmd
 */
export function attack(c, cmd) {
  const sh = c.sheet();
  const st = c.st;
  const mode = cmd.mode || 'hit';
  if (!['hit', 'dmg', 'crit'].includes(mode)) c.no('bad', "Вид атаки: 'hit', 'dmg' или 'crit'");
  const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
  /** @type {any} */
  let row = form ? form.attacks.find((/** @type {any} */ a) => a.with === cmd.with) : null;
  if (!row) row = sh.attacks.find((/** @type {any} */ a) => a.uid === cmd.with) || sh.attacks.find((/** @type {any} */ a) => a.with === cmd.with);
  if (!row) c.no('none', 'Такой атаки у героя нет. Возьми оружие в руки', { go: 'item.wear' });
  if (form && row.kind === 'weapon') c.no('form', 'В облике зверя оружие не держат: атакуй как зверь');
  if (mode === 'hit') {
    alive(c);
    if (row.kind === 'weapon' && !row.eq) c.no('not-held', `«${row.n}» не в руках. Возьми его в руки`, { go: 'item.wear' });
    if (c.fight) {
      const t = st.turn;
      if (row.kind === 'spell') c.spend('action');
      else if (row.hand === 'off') c.spend('bonus');
      else if (!t.me) c.spend('reaction');
      else if ((t.used?.atk || 0) > 0) t.used.atk--;
      else {
        c.spend('action');
        const per = form ? multiCount(c, form) : sh.attacksPerAction;
        st.turn.used.atk = per - 1;
      }
    }
    const adv = [cmd.adv ?? 0];
    if (cmd.insp) adv.push(inspAdv(c));
    const e = c.d20({ kind: 'attack', attack: row }, { adv, of: row.with, tags: cmd.tags });
    c.out.attack = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble };
    return;
  }
  const crit = mode === 'crit';
  if (row.kind === 'spell') {
    const rec = c.rules.spells.get(row.with);
    const entry = sh.spells.find((/** @type {any} */ s) => s.id === row.with && s.cls === row.cls) || sh.spells.find((/** @type {any} */ s) => s.id === row.with);
    const slot = cmd.slot ?? rec.lvl;
    const ids = (rec.dmg || []).map((/** @type {any} */ _d, /** @type {number} */ k) => spellDamage(c, rec, entry, slot, { type: cmd.type }, 0, k, crit).id);
    c.out.dmg = ids;
    return;
  }
  const t = Array.isArray(row.t) ? row.t[0] : row.t;
  const ctx = { atk: new Set([row.range, row.kind === 'creature' ? 'weapon' : 'weapon', ...(row.kind === 'unarmed' ? ['unarmed'] : [])]), weapon: new Set(row.props || []), type: [t], ab: row.ab };
  const rer = sh.changes.get('dmg.reroll', ctx, sh.hpOk).map((/** @type {any} */ e) => sh.valueOf(e));
  const e = c.dice(row.dmg, { kind: 'dmg', of: row.with, tags: t ? [t] : undefined, crit, critDice: crit ? row.critDice || 0 : 0, reroll: rer.length ? Math.max(...rer) : undefined });
  c.out.dmg = [e.id];
}

/** Сколько атак даёт мультиатака облика. @param {Ctx} c @param {any} form */
function multiCount(c, form) {
  if (!form.multi) return 1;
  let n = 0;
  for (const m of form.multi) {
    try {
      n += typeof m.n === 'number' ? m.n : c.num(m.n);
    } catch {
      n += 1;
    }
  }
  return Math.max(1, n);
}

/**
 * Вдохновение по книге: преимущество на этот бросок (до броска). По правилу мастера (insp_any) — переброс после.
 * @param {Ctx} c @returns {number}
 */
export function inspAdv(c) {
  const st = c.st;
  if (c.h.house?.rules?.insp_any) c.no('insp-reroll', 'У мастера вдохновение — переброс: брось, потом перебрось любой кубик', { go: 'reroll' });
  if (!(st.insp > 0)) c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
  st.insp--;
  c.emit('insp', { n: st.insp });
  return 1;
}

// ——— умение ———

/**
 * use {act, opts?}: умение класса, расы, вещи, вариант (метамагия отдельно — в cast) или общее действие боя (Уклонение…).
 * opts: n (сколько потратить), slot (ячейка), alt (заплатить другим способом), self, creature (облик), type, spell (опции заклинания).
 * @param {Ctx} c @param {any} cmd
 */
export function use(c, cmd) {
  const sh = c.sheet();
  const st = c.st;
  const opts = cmd.opts || {};
  const view = sh.acts.find((/** @type {any} */ a) => a.id === cmd.act);
  const basic = view ? null : D.BASIC_ACTS.find((x) => x.id === cmd.act);
  if (!view && !basic) c.no('none', 'Такого умения у героя нет');
  /** @type {any} */
  const raw = basic || c.rules.acts.get(view.id)?.a || view;
  const name = raw.n || view?.src?.n || raw.id;
  const owner = { cls: view?.src?.cls };
  if (raw.cost === 'auto') c.no('auto', `«${name}» срабатывает само, нажимать не нужно`);
  if (view && view.ok === false) c.no('if', `«${name}» сейчас не подходит: ${ifText(raw.if)}`);
  alive(c);
  const hook = raw.hook ? HOOK_RUN[raw.hook] : null;
  if (raw.hook && !hook) c.no('later', `Особую механику «${name}» добавит тред её класса`);
  hook?.check?.(c, raw, opts);
  if (raw.form && st.form) c.no('form', 'Герой уже в облике. Сначала верни свой облик', { go: 'form.leave' });
  if (raw.form) formPick(c, raw, view, opts.creature);

  c.spend(raw.cost);
  if (raw.use) {
    const r = sh.res[raw.id];
    if (!r || r.left <= 0) c.no('used', `«${name}» уже использовано. Вернётся: ${onText(r?.on ?? raw.use.on)}`, { go: onGo(r?.on ?? raw.use.on) });
    st.res = { ...(st.res || {}), [raw.id]: (st.res?.[raw.id] || 0) + 1 };
    c.emit('res.spend', { res: raw.id, n: 1 });
  }
  const paid = pay(c, opts.alt ? raw.payAlt : raw.pay, { owner, item: view?.item, opts, name });
  c.emit('use', { act: raw.id });
  const more = { slot: paid.slot ?? opts.slot ?? 0, n: paid.n ?? opts.n ?? 0 };
  /** @type {string[]} */
  const rolls = [];
  if (raw.heal) {
    const e = c.dice(raw.heal, { kind: 'heal', of: raw.id, owner, more });
    rolls.push(e.id);
    if (raw.tgt?.self === 'only' || opts.self) healBy(c, e.total);
  }
  if (raw.thp) {
    const e = c.dice(raw.thp, { kind: 'thp', of: raw.id, owner, more });
    rolls.push(e.id);
    if (raw.tgt?.self === 'only' || opts.self) tempBy(c, e.total);
  }
  for (const d of raw.dmg || []) {
    const t = Array.isArray(d.t) ? opts.type : c.subst()(d.t);
    rolls.push(c.dice(d.d, { kind: 'dmg', of: raw.id, tags: t ? [t] : undefined, owner, more }).id);
  }
  if (raw.roll) rolls.push(c.dice(raw.roll, { kind: 'die', of: raw.id, owner, more }).id);
  if (raw.eff) {
    const left = raw.eff.dur === 'inst' ? 'roll' : raw.eff.dur;
    if (raw.eff.conc) startConc(c, raw.id);
    addAct(c, { id: raw.id, src: basic ? 'basic' : view?.item ? 'item' : 'act', left, conc: raw.eff.conc || undefined, opts: opts.self !== undefined ? { self: !!opts.self } : undefined });
  }
  if (raw.form) enterForm(c, raw, view, opts.creature);
  if (raw.spell) {
    c.viaAct = { slot: raw.slot !== undefined ? c.num(raw.slot, owner, more) : undefined };
    cast(c, { t: 'cast', spell: raw.spell, opts: opts.spell });
    c.viaAct = null;
  }
  hook?.run?.(c, raw, opts, paid);
  c.out.use = { act: raw.id, rolls, save: view?.save };
}

/** Условие умения словами. @param {string} cond */
function ifText(cond) {
  return cond.split(' & ').map((raw) => {
    const t = raw.trim();
    const neg = t.startsWith('!');
    const [k, v] = (neg ? t.slice(1) : t).split(':');
    if (k === 'armor' && v === 'none') return neg ? 'нужен доспех' : 'сними доспех';
    if (k === 'shield') return neg ? 'убери щит' : 'возьми щит';
    if (k === 'form') return neg ? 'верни свой облик' : 'только в облике зверя';
    if (k === 'conc') return neg ? 'нужна свободная концентрация' : 'только при концентрации';
    return D.IF[k]?.n || t;
  }).join(', ');
}

// ——— облик зверя ———

/**
 * Проверить выбранного зверя для облика (Дикий облик): вид, показатель опасности, плавание и полёт по уровню.
 * @param {Ctx} c @param {any} raw @param {any} view @param {string|undefined} id
 */
function formPick(c, raw, view, id) {
  const f = view?.form || {};
  const ok = (/** @type {any} */ x) => x.type === (raw.form.from?.type ?? x.type) && (x.cr ?? 0) <= (f.cr ?? 0) &&
    (f.swim || !x.speed?.swim) && (f.fly || !x.speed?.fly) && (!raw.form.from?.only || raw.form.from.only.includes(x.id));
  if (!id) {
    const from = [...c.rules.creatures.values()].filter(ok).map((/** @type {any} */ x) => x.id);
    c.no('need', 'В кого превратиться?', { need: { field: 'creature', n: 'Зверь', from } });
  }
  const x = c.rules.creatures.get(id);
  if (!x) c.no('none', 'Такого существа нет в правилах');
  if (x.type !== (raw.form.from?.type ?? x.type)) c.no('form-type', 'Этот облик — только зверь');
  if ((x.cr ?? 0) > (f.cr ?? 0)) c.no('form-cr', `«${x.n}» слишком сильный: можно с показателем опасности до ${f.cr}`);
  if (x.speed?.swim && !f.swim) c.no('form-swim', 'Зверя с плаванием можно с 4 уровня');
  if (x.speed?.fly && !f.fly) c.no('form-fly', 'Зверя с полётом можно с 8 уровня');
}

/** @param {Ctx} c @param {any} raw @param {any} view @param {string} id */
function enterForm(c, raw, view, id) {
  const x = c.rules.creatures.get(id);
  const hp = x.hpAvg ?? Math.floor(average(x.hp, () => 0));
  const hours = view?.form?.hours;
  /** @type {any} */
  const f = { id, via: raw.id, hp: { cur: hp, temp: 0 } };
  if (hours) f.left = durText(Math.floor(hours * 3600));
  c.st.form = f;
  c.emit('form.in', { creature: id });
  c.dirty();
}

/** form.enter {creature, via}: принять облик умением via. @param {Ctx} c @param {any} cmd */
export function formEnter(c, cmd) {
  use(c, { t: 'use', act: cmd.via, opts: { creature: cmd.creature } });
}

/** form.leave: вернуть свой облик (в бою — бонусное действие). @param {Ctx} c */
export function formLeave(c) {
  if (!c.st.form) c.no('none', 'Герой и так в своём облике');
  c.spend('bonus');
  c.st.form = null;
  c.emit('form.out', { over: 0 });
  c.dirty();
}
