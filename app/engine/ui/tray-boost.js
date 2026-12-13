// Что можно применить к броску, пока кубик лежит в лотке (Алексей 2026-12-13): «либо сообщение, что никак
// воздействовать на бросок ты не можешь, либо все возможные штуки… из того, что он на самом деле может конкретно
// сейчас, конкретно на этот бросок использовать».
//
// Как честно: ядро уже бросило, но число ещё никто не видел — кубик в руке. Применить умение до броска — значит
// так, как если бы его включили перед нажатием: лист возвращается к герою до броска, умение тратится один раз,
// бросок идёт заново с ним (sheet.js redoRoll). Отменить применённое — то же без него, использование вернётся.
//
// Что подходит именно к этому броску, ядро решает само: каждое умение примеряется на копии героя, и если от него
// у этого броска меняется преимущество, помеха, прибавка костью или наименьшее на к20, оно в списке.

import { play } from '../core/journal.js';
import { derive } from '../core/derive.js';
import { rollInfo } from '../core/rolls.js';
import { AFTER_ROLL } from '../core/offers.js';
import { actText } from '../../texts/ru/describe.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { el, btn } from './tabs/parts.js';
import { rollActs } from './side.js';

/** Броски к20, к которым можно что-то применить до броска. */
const KIND_OF = /** @type {Record<string, string>} */ ({ 'roll.check': 'check', 'roll.save': 'save', 'roll.init': 'init', 'roll.death': 'death', attack: 'attack' });

/**
 * Какой это бросок для ядра (rollInfo), или null — к нему до броска ничего не применяется (урон, кости хитов…).
 * @param {any} cmd @param {any} [sheet] @returns {any}
 */
export function rollQuery(cmd, sheet) {
  const k = KIND_OF[cmd?.t];
  if (!k) return null;
  if (k === 'check') return cmd.skill ? { kind: 'skill', skill: cmd.skill, ab: cmd.ab } : { kind: 'check', ab: cmd.ab };
  if (k === 'save') return { kind: 'save', ab: cmd.ab };
  if (k === 'attack') {
    // только бросок попадания (урон, промах и лучи идут своим путём)
    if ((cmd.mode && cmd.mode !== 'hit') || cmd.ray || cmd.rays) return null;
    const a = sheet?.attacks?.find((/** @type {any} */ x) => x.uid === cmd.with) || sheet?.attacks?.find((/** @type {any} */ x) => x.with === cmd.with);
    return { kind: 'attack', attack: a };
  }
  return { kind: k };
}

/**
 * @typedef {object} BoostItem
 * @property {string} key
 * @property {string} n        название
 * @property {string} what     что даст этому броску: «преимущество», «+к4»
 * @property {string} [left]   сколько осталось: «1 из 1»
 * @property {string} text     описание
 * @property {any[]} [pre]     команды до броска (умение тратится)
 * @property {Record<string, any>} [patch]  что меняется в самом броске (вдохновение)
 */

/**
 * Список для лотка.
 * @param {any} rules
 * @param {{cmd: any, base: any, on: BoostItem[], adv?: number}} spec  base — журнал до броска; on — уже применённое в лотке
 * @returns {{q: any, items: BoostItem[], on: BoostItem[], adv: number, active: string[], after: string[]}|null}
 */
export function boostModel(rules, spec) {
  const sh0 = derive(spec.base.hero, rules);
  const q = rollQuery(spec.cmd, sh0);
  if (!q) return null;
  // герой с уже применённым в лотке
  let jj = spec.base;
  for (const it of spec.on) for (const p of it.pre || []) {
    const r = play(jj, p, rules, {});
    if (!r.no) jj = r.journal;
  }
  const hero = jj.hero;
  const sh = derive(hero, rules);
  const info = rollInfo(sh, q);
  const sig = (/** @type {any} */ i) => `${i.adv}|${i.dice.map((/** @type {any} */ d) => d.f).sort().join(',')}|${i.min}|${i.mod}`;
  const s0 = sig(info);
  const onKeys = new Set(spec.on.map((x) => x.key));
  const patch = Object.assign({}, ...spec.on.map((x) => x.patch || {}));
  /** @type {BoostItem[]} */
  const items = [];

  // вдохновение по книге: преимущество к атаке, спасброску или проверке (по правилу мастера — переброс после броска)
  const inspAny = !!hero.house?.rules?.insp_any;
  if (!inspAny && (sh.insp ?? 0) > 0 && ['check', 'skill', 'save', 'attack'].includes(q.kind) && !spec.cmd.insp && !patch.insp) {
    items.push({ key: 'insp', n: 'Вдохновение', what: 'преимущество', left: String(sh.insp), text: ruleTips.insp.f || ruleTips.insp.s, patch: { insp: true } });
  }

  // умения и вещи: каждое примеряется на копии героя
  const armed = new Set((hero.state?.act || []).map((/** @type {any} */ a) => a.id));
  for (const a of sh.acts || []) {
    if (onKeys.has('act:' + a.id) || armed.has(a.id)) continue;
    const def = rules.acts?.get?.(a.id)?.a;
    if (!def || def.cost === 'auto' || !def.eff) continue;
    if (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook)) continue;
    const cmd = { t: 'use', act: a.id };
    const r = play(jj, cmd, rules, {});
    if (r.no) continue;
    const i1 = rollInfo(derive(r.journal.hero, rules), q);
    if (sig(i1) === s0) continue;
    const res = sh.res?.[a.res || a.id];
    const item = a.src?.kind === 'item';
    const t = actText(a);
    items.push({
      key: 'act:' + a.id,
      n: (item ? a.src.n : def.n) || def.n || a.n || a.src?.n || a.id,
      what: whatOf(info, i1),
      left: res?.left !== undefined ? `${res.left}${res.max ? ` из ${res.max}` : ''}` : undefined,
      text: t ? [t.s, t.f].filter(Boolean).filter((x, k, all) => all.indexOf(x) === k).join('\n') : (def.note || ''),
      pre: [cmd],
    });
  }

  // уже действует на этот бросок (Благословение от союзника, Поток хаоса, включённый в шторке)
  const active = [...new Set([...info.why.adv, ...info.why.dis, ...info.dice].map((/** @type {any} */ x) => x.src?.n || x.src?.id).filter(Boolean))];
  // предложат себя после броска (переброс провала, Везунчик) — здесь только названием
  const WHEN = /** @type {Record<string, string[]>} */ ({ check: ['после проваленной проверки', 'к проверке или спасброску', 'к проверке'], skill: ['после проваленной проверки', 'к проверке или спасброску', 'к проверке'], save: ['после проваленного спасброска', 'к проверке или спасброску', 'к спасброску'] });
  const after = rollActs(rules, sh).filter((a) => !a.now && (WHEN[q.kind] || []).includes(a.when) && a.left !== 0).map((a) => a.n);
  if (inspAny && (sh.insp ?? 0) > 0) after.push('Вдохновение (переброс)');
  return { q, items, on: spec.on, adv: spec.adv ?? spec.cmd.adv ?? 0, active, after: [...new Set(after)] };
}

/** Что умение меняет в броске, коротко. @param {any} a было @param {any} b стало */
function whatOf(a, b) {
  const out = [];
  if (b.adv > a.adv) out.push('преимущество');
  if (b.adv < a.adv) out.push('помеха');
  const was = a.dice.map((/** @type {any} */ d) => d.f);
  for (const d of b.dice) {
    const i = was.indexOf(d.f);
    if (i >= 0) { was.splice(i, 1); continue; }
    const neg = String(d.f).startsWith('-');
    out.push((neg ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
  }
  if (b.min > a.min) out.push(`на к20 не меньше ${b.min}`);
  if (b.mod !== a.mod) out.push(`${b.mod > a.mod ? '+' : '−'}${Math.abs(b.mod - a.mod)}`);
  return out.join(', ') || 'меняет бросок';
}

/**
 * Нарисовать зону под лотком.
 * @param {HTMLElement} zone
 * @param {ReturnType<typeof boostModel>} m  null — бросок не к20
 * @param {{apply: (it: BoostItem) => string|void, drop: (key: string) => string|void, mode: (v: number) => string|void}} act
 *   каждый возвращает текст отказа, если не вышло
 */
export function drawBoost(zone, m, act) {
  zone.replaceChildren();
  zone.classList.remove('is-desc');
  if (!m) {
    zone.append(el('p', 'tb-calm', 'На этот бросок ничего не влияет'));
    return;
  }
  // режим от мастера: хуже — обычно — лучше
  const mode = el('div', 'tb-mode');
  mode.setAttribute('role', 'radiogroup');
  mode.setAttribute('aria-label', 'Мастер сказал');

  for (const [v, n] of /** @type {[number, string][]} */ ([[-1, 'Помеха'], [0, 'Обычно'], [1, 'Преимущество']])) {
    const b = btn('tb-mode-b' + (v > 0 ? ' is-adv' : v < 0 ? ' is-dis' : ''), () => {
      if (m.adv === v) return;
      const no = act.mode(v);
      if (no) say(no);
    });
    b.textContent = n;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(m.adv === v));
    if (m.adv === v) b.classList.add('is-on');
    mode.append(b);
  }
  zone.append(el('p', 'tb-mode-l', 'Мастер сказал'), mode);

  const list = el('div', 'tb-list');
  for (const it of m.on) list.append(card(it, true));
  for (const it of m.items) list.append(card(it, false));
  if (list.children.length) zone.append(list);
  else zone.append(el('p', 'tb-calm', 'Умений и вещей, которые меняют этот бросок, сейчас нет'));
  const quiet = [];
  const mine = new Set(m.on.map((x) => x.n));
  const active = m.active.filter((n) => !mine.has(n));
  if (active.length) quiet.push(`Уже в броске: ${active.join(', ')}`);
  if (m.after.length) quiet.push(`После броска можно: ${m.after.join(', ')}`);
  for (const q of quiet) zone.append(el('p', 'tb-note', q));
  const out = el('p', 'tb-no');
  out.setAttribute('aria-live', 'polite');
  zone.append(out);

  /** @param {string} t */
  function say(t) { out.textContent = t; }

  /** @param {BoostItem} it @param {boolean} on */
  function card(it, on) {
    const b = btn('tb-item' + (on ? ' is-on' : ''), () => desc(it, on));
    b.dataset.key = it.key;
    const top = el('span', 'tb-item-t');
    top.append(el('b', 'tb-item-n', it.n));
    if (it.left && !on) top.append(el('span', 'tb-item-left', it.left));
    b.append(top, el('span', 'tb-item-w', on ? `применено · ${it.what}` : it.what));
    return b;
  }

  /** Описание и «Применить» прямо в зоне (лоток остаётся на месте). @param {BoostItem} it @param {boolean} on */
  function desc(it, on) {
    zone.replaceChildren();
    zone.classList.add('is-desc');
    const head = el('div', 'tb-desc-h');
    head.append(el('b', 'tb-desc-n', it.n), el('span', 'tb-desc-w', it.what + (it.left && !on ? ` · осталось ${it.left}` : '')));
    const body = el('div', 'tb-desc-t');
    for (const line of String(it.text || '').split('\n').filter(Boolean)) body.append(el('p', '', line.replace(/\{[a-z]+\|([^}]*)\}/g, '$1')));
    const row = el('div', 'tb-desc-go');
    const no = el('p', 'tb-no');
    const back = btn('tb-back', () => drawBoost(zone, m, act));
    back.textContent = 'Назад';
    const go = btn('tb-apply', () => {
      const r = on ? act.drop(it.key) : act.apply(it);
      if (r) no.textContent = r;
    });
    go.textContent = on ? 'Отменить' : 'Применить';
    row.append(back, go);
    zone.append(head, body, no, row);
  }
}

/**
 * Зона после броска: что было применено (или ничего).
 * @param {HTMLElement} zone @param {ReturnType<typeof boostModel>} m
 */
export function drawBoostDone(zone, m) {
  zone.replaceChildren();
  zone.classList.remove('is-desc');
  const used = [...(m?.on || []).map((x) => x.n), ...(m && m.adv ? [m.adv > 0 ? 'преимущество от мастера' : 'помеха от мастера'] : [])];
  zone.append(el('p', 'tb-calm', used.length ? `В этом броске: ${used.join(', ')}` : 'Бросок сделан'));
}
