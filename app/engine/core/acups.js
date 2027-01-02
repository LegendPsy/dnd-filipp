// @ts-check
// Что может поднять класс доспеха героя (Алексей 2026-12-13: «список всего, что можно активировать, нажать, сделать,
// чтобы повлияло на твоё КД… из всего, что есть у персонажа, чтобы всё выискивалось и показывалось»).
//
// Ядро только ищет и считает, ничего не меняет: каждое найденное примеряется на копии героя (тот же derive),
// поэтому «КД станет 17» — честное число листа, а не догадка. Применяют пункт уже существующие команды
// (cast, use, item.wear, item.attune) через свои шторки на экране.
//
// Что ищется:
//  — заклинания героя (свои, из вещей) с эффектом на КД: Щит, Щит веры, Доспехи мага, Дубовая кора, Ускорение…
//  — умения классов, рас, черт и вещей с эффектом на КД (Песнь клинка, Ловкое парирование, Защита панциря…);
//    умения, где прибавка к КД только словами (Оборонительный дуэлянт: +бонус мастерства против одной атаки);
//  — укрытие наполовину и на три четверти (общие действия);
//  — вещи в сумке: щит, доспех получше, кольцо и плащ защиты; надетая вещь, которой нужна настройка;
//  — свои умения, которые прибавляют к КД сами, но сейчас не работают из-за условия (Оборона без доспеха);
//  — что не меняет КД, но по вам труднее попасть: атаки с помехой (Уклонение, Размытый образ).

import * as D from '../format/dict.js';
import { derive } from './derive.js';
import { naturalSlot } from './wear.js';
import { condsText } from './when.js';
import { basicAct } from '../format/basic.js';

/** Ключи, которые меняют класс доспеха. */
const AC_KEYS = new Set(['ac', 'ac.calc', 'ac.natural', 'ac.min']);
/** «По вам труднее попасть», но КД тот же. */
const HARD_KEYS = new Set(['dis.attacked', 'noadv.attacked']);

/** @param {any[]|undefined} mods @param {Set<string>} keys */
const hasKey = (mods, keys) => (mods || []).some((m) => m && typeof m.k === 'string' && keys.has(m.k));

/** Эффект меняет КД (сам или в одном из вариантов на выбор). @param {any} eff */
const effAc = (eff) => !!eff && (hasKey(eff.mods, AC_KEYS) || (eff.pick || []).some((/** @type {any} */ p) => hasKey(p.mods, AC_KEYS)));
/** @param {any} eff */
const effHard = (eff) => !!eff && hasKey(eff.mods, HARD_KEYS);
/** @param {any} eff */
const hardNote = (eff) => (hasKey(eff.mods, new Set(['dis.attacked'])) ? 'атаки по вам с помехой' : 'никто не атакует вас с преимуществом');

/** Прибавка к КД словами в описании: «+бонус мастерства к КД», «+4 к КД». @param {string|undefined} note @param {number} pb */
function noteGain(note, pb) {
  if (!note || !/КД/.test(note)) return null;
  if (/бонус мастерства к КД/.test(note)) return pb;
  const m = /\+(\d+) к КД/.exec(note);
  return m ? Number(m[1]) : 0;
}

/** Условия своих прибавок к КД, по-русски (что должно быть, чтобы заработало). @type {Record<string, string>} */
const IF_WORDS = {
  'armor:any': 'когда на вас доспех',
  'armor:none': 'когда на вас нет доспеха',
  'armor:heavy': 'в тяжёлом доспехе',
  '!armor:heavy': 'не в тяжёлом доспехе',
  'armor:none|light & !shield': 'без доспеха или в лёгком, без щита',
  'wield:dual': 'когда в каждой руке по рукопашному оружию',
  conc: 'пока держите концентрацию',
  'wield:double-bladed-scimitar & wield:two': 'когда держите двухклинковый скимитар двумя руками',
};

/**
 * @typedef {object} AcUp
 * @property {'spell'|'act'|'basic'|'item'|'when'|'hard'} kind откуда пункт
 * @property {string} id id заклинания, умения, общего действия или вещи (uid у вещи)
 * @property {string} n имя
 * @property {string} [cost] цена хода: action | bonus | reaction | free | out (вне боя: надеть доспех)
 * @property {number|null} ac каким станет КД (null — зависит от атаки или не меняется)
 * @property {number} [plus] на сколько вырастет КД (только словами: «против одной атаки»)
 * @property {boolean} [on] уже действует
 * @property {boolean} [conc] держится концентрацией
 * @property {number} [lvl] круг заклинания
 * @property {string|string[]} [when] когда берут реакцию
 * @property {string} [note] коротко: условие, «против одной атаки», «атаки по вам с помехой»
 * @property {any} [sp] запись заклинания героя (sheet.spells)
 * @property {any} [act] умение героя (sheet.acts)
 * @property {string} [slot] куда надеть вещь
 * @property {boolean} [attune] вещи нужна настройка
 * @property {boolean} [worn] вещь уже надета (нужна только настройка)
 * @property {{kind: string, id: string, n?: string}} [src] умение героя (пункт «when»): экран открывает его описание
 */

/**
 * Всё, что может поднять КД героя, с честным «станет столько».
 * @param {any} hero @param {any} rules собранные правила (makeRules) @param {any} [sheet] лист этого героя (derive)
 * @returns {{ now: number, ups: AcUp[] }}
 */
export function acUps(hero, rules, sheet = derive(hero, rules)) {
  const now = sheet.ac;
  /** @type {AcUp[]} */
  const ups = [];
  const st = hero.state || {};
  /** @type {any[]} */
  const acts = st.act || [];
  /** КД героя, если на нём действует ещё и это (drop — что при этом перестаёт действовать). @param {any} a @param {string[]} [drop] */
  const withAct = (a, drop = []) => {
    const h = structuredClone(hero);
    h.state = h.state || {};
    h.state.act = [...(h.state.act || []).filter((/** @type {any} */ x) => !(x.id === a.id && x.src === a.src) && !(x.src === a.src && drop.includes(x.id))), a];
    return derive(h, rules).ac;
  };
  /** Действует ли уже на герое. @param {string} id @param {string[]} srcs */
  const isOn = (id, srcs) => acts.some((x) => (x.id === id && srcs.includes(x.src)) || (x.src === 'other' && x.spell === id));
  const seen = new Set();

  // ——— заклинания героя ———
  for (const sp of sheet.spells || []) {
    if (seen.has(`s:${sp.id}`)) continue;
    const rec = rules.spells.get(sp.id);
    if (!rec) continue;
    const base = { id: rec.id, n: rec.n, cost: rec.time, lvl: rec.lvl, conc: !!rec.conc || undefined, when: rec.when, sp };
    if (effAc(rec.eff)) {
      seen.add(`s:${sp.id}`);
      if (isOn(rec.id, ['spell'])) { ups.push({ kind: 'spell', ...base, ac: now, on: true }); continue; }
      const ac = withAct({ id: rec.id, src: 'spell', slot: rec.lvl || undefined, opts: { self: true } });
      if (ac > now) ups.push({ kind: 'spell', ...base, ac });
    } else if (effHard(rec.eff)) {
      seen.add(`s:${sp.id}`);
      ups.push({ kind: 'hard', ...base, ac: null, on: isOn(rec.id, ['spell']) || undefined, note: hardNote(rec.eff) });
    }
  }

  // ——— умения: класс, раса, черты, вещи ———
  for (const a of sheet.acts || []) {
    if (!a?.id || seen.has(`a:${a.id}`)) continue;
    // метамагия и прочие варианты выбираются при другом действии; «само» и «по броску» не нажимаются
    if (a.src?.kind === 'option' || a.cost === 'auto' || !['action', 'bonus', 'reaction', 'free'].includes(a.cost)) continue;
    const raw = rules.acts.get(a.id)?.a;
    // заклинание из вещи (жезл, посох): эффект — эффект заклинания
    const spell = a.spell ? rules.spells.get(a.spell) : null;
    const eff = spell ? spell.eff : raw?.eff;
    const base = { id: a.id, n: a.n || spell?.n || raw?.n || a.id, cost: a.cost, when: a.when, act: a, conc: !!(spell?.conc || eff?.conc) || undefined };
    if (effAc(eff)) {
      seen.add(`a:${a.id}`);
      if (spell && seen.has(`s:${spell.id}`)) continue;
      const src = spell ? 'spell' : a.item ? 'item' : 'act';
      const id = spell ? spell.id : a.id;
      if (isOn(id, [src, 'act', 'item'])) { ups.push({ kind: 'act', ...base, ac: now, on: true }); continue; }
      const ac = withAct({ id, src, opts: { self: true } });
      if (ac > now) ups.push({ kind: 'act', ...base, ac });
      continue;
    }
    if (effHard(eff)) {
      seen.add(`a:${a.id}`);
      ups.push({ kind: 'hard', ...base, ac: null, note: hardNote(eff) });
      continue;
    }
    // прибавка только словами (реакция против одной атаки)
    const plus = noteGain(raw?.note, sheet.pb);
    if (plus) {
      seen.add(`a:${a.id}`);
      ups.push({ kind: 'act', ...base, ac: null, plus, note: `+${plus} к КД против этой атаки` });
    }
  }

  // ——— укрытие и Уклонение (общие действия) ———
  for (const id of ['cover-half', 'cover-three']) {
    const b = basicAct(rules, id);
    if (!b) continue;
    if (isOn(id, ['basic'])) { ups.push({ kind: 'basic', id, n: b.n, cost: b.cost, ac: now, on: true }); continue; }
    // укрытие одно: другое укрытие при этом не считается
    const ac = withAct({ id, src: 'basic' }, ['cover-half', 'cover-three']);
    if (ac > now) ups.push({ kind: 'basic', id, n: b.n, cost: b.cost, ac, note: id === 'cover-half' ? 'низкая стена, мебель, другое существо' : 'бойница, толстый ствол дерева' });
  }
  const dodge = basicAct(rules, 'dodge');
  if (dodge) ups.push({ kind: 'hard', id: 'dodge', n: dodge.n, cost: dodge.cost, ac: null, on: isOn('dodge', ['basic']) || undefined, note: 'атаки по вам с помехой до вашего хода' });

  // ——— вещи в сумке: надеть, взять щит, настроиться ———
  /** @type {any[]} */
  const items = hero.bag?.items || [];
  const ringFree = () => (items.some((x) => x.eq === 'ring1') ? 'ring2' : 'ring1');
  for (const it of items) {
    const rec = rules.items.get(it.id ?? it.base);
    if (!rec) continue;
    const base = rec.base ? rules.items.get(rec.base) : null;
    const cat = rec.cat === 'armor' || rec.cat === 'shield' ? rec.cat : base?.cat === 'armor' || base?.cat === 'shield' ? base.cat : rec.cat;
    const armorLike = !!(rec.armor || base?.armor) && (cat === 'armor' || cat === 'shield');
    if (!armorLike && !hasKey(rec.mods, AC_KEYS)) continue;
    const attune = !!rec.magic?.attune;
    const worn = it.eq !== undefined;
    if (worn && (!attune || it.att)) continue;
    const slot = worn ? it.eq : cat === 'armor' ? 'armor' : cat === 'shield' ? 'shield' : rec.cat === 'ring' || naturalSlot(rec) === 'ring' ? ringFree() : rec.slot || naturalSlot(rec) || 'worn';
    const h = structuredClone(hero);
    const mine = h.bag.items.find((/** @type {any} */ x) => x.uid === it.uid);
    if (!worn) {
      // что занимает то же место — снимается (как item.wear): щит — вторая рука, двуручное оружие — обе
      const clash = slot === 'shield' ? ['shield', 'off', 'both'] : [slot];
      for (const x of h.bag.items) if (x !== mine && clash.includes(x.eq)) delete x.eq;
      mine.eq = slot;
    }
    if (attune) mine.att = true;
    const ac = derive(h, rules).ac;
    if (ac <= now) continue;
    ups.push({
      kind: 'item', id: it.uid, n: it.name || rec.n, ac, slot,
      cost: worn || (attune && !it.att) ? 'out' : cat === 'shield' ? 'action' : cat === 'armor' ? 'out' : 'free',
      attune: attune && !it.att ? true : undefined, worn: worn || undefined,
      note: worn ? 'надета, нужна настройка (короткий отдых)' : cat === 'armor' ? 'надевается минуты: вне боя' : cat === 'shield' ? 'взять в руку действием' : attune && !it.att ? 'надеть и настроиться (короткий отдых)' : 'надеть',
    });
  }

  // ——— свои прибавки к КД, которые сейчас не работают из-за условия ———
  const counted = new Set((sheet.acParts || []).map((/** @type {any} */ p) => p.src?.id).filter(Boolean));
  for (const f of sheet.feats || []) {
    const raw = rules.features.get(f.id)?.f ?? rules.feats?.get?.(f.id);
    for (const m of raw?.mods || []) {
      if (!m || m.k !== 'ac' || !m.if || counted.has(f.id) || seen.has(`f:${f.id}`)) continue;
      seen.add(`f:${f.id}`);
      ups.push({ kind: 'when', id: f.id, n: f.n, src: { kind: f.kind, id: f.id, n: f.n }, ac: null, plus: typeof m.v === 'number' ? m.v : undefined, note: IF_WORDS[m.if] || 'при особом условии' });
    }
  }
  // то же от вещей и эффектов, когда условие знает только стол: «Ловящий стрелы щит» против стрел, «Свадьба» рядом с супругом
  for (const h of sheet.hints || []) {
    if (h.k !== 'ac' || !h.ask?.length || seen.has(`f:${h.src?.id}`)) continue;
    seen.add(`f:${h.src?.id}`);
    ups.push({ kind: 'when', id: h.src?.id, n: h.src?.n, src: h.src, ac: null, plus: sheet.valueOf(h), note: condsText(h.ask).join(' и ') });
  }
  // стиль боя и черты лежат в выборах героя: их записи — в правилах вариантов
  return { now, ups };
}
