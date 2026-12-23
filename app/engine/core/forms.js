// ОБЛИКИ: в каком теле герой сейчас и что ему в этом теле можно. Одно правило на всё приложение: лист (derive.js) по нему
// убирает недоступное и кладёт причину в sheet.off, команды (cast, use, attack) по нему отказывают, места окон
// (places.js) и экраны берут готовый лист и сами облик не проверяют. Что разрешает каждый облик — запись набора правил
// (rules/<год>/forms.js), здесь только как её читать.
//
// Почему так: до 2026-12-23 запрет жил в одной команде cast, а «Бой» собирал плитки сам и предлагал в облике заклинания,
// которых накладывать нельзя (Алексей: «нужно найти источник и предотвратить, и для дальнейших тоже»).

import { splitIf } from './mods.js';

/**
 * Тело героя сейчас. kind: wild, poly, shape — чужое тело (state.form); own — своё, но с запретами эффекта (облако).
 *  c — существо; self — умения остаются; mind — свой ум и владения; gear — надетое действует; hold — им можно
 *  пользоваться; hands, voice — есть руки и речь; body — своё ли тело (рога, пасть своей расы); cast — заклинания:
 *  no, list (только класса list, материальные компоненты mat: no — нельзя, free — дешёвые можно не иметь), yes; atk — можно атаковать.
 * @typedef {{kind: string, key: string, n: string, via?: string, c?: any, self: boolean, mind: boolean, gear: boolean, hold: boolean,
 *   ask: boolean, hands: boolean, voice: boolean, body: boolean, cast: string, list?: string, mat?: string, atk: boolean}} Body
 * Почему в этом теле нельзя: cast, list, mat, voice, gear, hands, body, self, atk.
 * @typedef {'cast'|'list'|'mat'|'voice'|'gear'|'hands'|'body'|'self'|'atk'} BodyNo
 */

/**
 * Чужое тело: state.form героя по записи облика. Нет облика (или существа нет в правилах) — null.
 * @param {any} st состояние героя @param {any} rules @returns {Body|null}
 */
export function bodyOf(st, rules) {
  const f = st?.form;
  const c = f && rules.creatures.get(f.id);
  if (!c) return null;
  const kind = formKind(f, rules);
  const k = rules.forms.kinds[kind];
  if (!k) return null;
  const hands = k.hands === 'creature' && rules.forms.handed.includes(c.id);
  const gear = k.gear === 'ask' && (f.gear === undefined ? k.gearOn : f.gear === 'on');
  return {
    kind, key: c.id, n: c.n, via: f.via, c, self: k.self, mind: k.mind, gear, hold: gear && k.hold && hands, ask: k.gear === 'ask',
    hands, voice: k.voice === 'creature' ? !!c.langs?.length : k.voice === 'yes', body: false,
    // «Заклинания зверя» (flag) решает лист, когда собраны изменения: castBody
    cast: k.cast === 'yes' ? 'yes' : 'no', ...(k.list ? { list: k.list } : {}), atk: true,
  };
}

/** Вид чужого тела: у умения или заклинания, которым облик принят (form.kind). @param {any} f state.form @param {any} rules @returns {string} */
export const formKind = (f, rules) => (rules.spells.get(f.via)?.form ?? rules.acts.get(f.via)?.a?.form)?.kind ?? 'wild';

/**
 * Досчитать тело, когда известны изменения героя: можно ли в нём накладывать (cast.form), и запреты эффекта на своём теле.
 * @param {Body|null} body @param {any} rules @param {(k: string) => boolean} flag @param {{free?: boolean, look?: any}} o free — «Архидруид»
 * @returns {Body|null}
 */
export function castBody(body, rules, flag, o) {
  if (body) {
    if (rules.forms.kinds[body.kind].cast === 'flag' && flag('cast.form')) return { ...body, cast: 'list', mat: o.free ? 'free' : 'no' };
    return body;
  }
  // своё тело: ограничивает только облик (облако, лужа, «Боевое преображение»). Запрет без облика (Ярость, доспех без
  // владения) — не тело: заклинания на виду, а команда cast скажет, что мешает
  if (!o.look?.own) return null;
  const no = { cast: flag('no.cast'), atk: flag('no.attack'), item: flag('no.item'), voice: flag('no.speech') };
  if (!no.cast && !no.atk && !no.item && !no.voice) return null;
  return {
    kind: 'own', key: o.look.key, n: o.look.n, self: true, mind: true, gear: true, hold: !no.item, ask: false,
    hands: !no.item, voice: !no.voice, body: true, cast: no.cast ? 'no' : 'yes', atk: !no.atk,
  };
}

/** Что умению нужно от тела (rules.forms.needs). @param {any} rules @param {string} id @returns {BodyNo|''} */
export function needOf(rules, id) {
  for (const k of /** @type {BodyNo[]} */ (['gear', 'hands', 'voice', 'body'])) {
    for (const x of rules.forms.needs[k] || []) if (fitsId(x, id)) return k;
  }
  return '';
}

/**
 * Можно ли в этом теле наложить заклинание; '' — можно.
 * @param {Body|null} body @param {any} rec запись заклинания @param {{cls?: string}} [s] чьё оно у героя @returns {BodyNo|''}
 */
export function bodySpell(body, rec, s) {
  if (!body) return '';
  if (body.cast === 'no') return 'cast';
  if (body.cast === 'list') {
    if (s?.cls !== body.list) return 'list';
    if (rec.comp?.includes('M') && !(body.mat === 'free' && !rec.mat?.gp && !rec.mat?.eat)) return 'mat';
    return '';
  }
  // колдовать можно, но голос и вещи — по телу
  if (rec.comp?.includes('V') && !body.voice) return 'voice';
  if (rec.comp?.includes('M') && !body.gear) return 'mat';
  return '';
}

/**
 * Можно ли в этом теле умение, вещь или строка атаки; '' — можно.
 * @param {Body|null} body @param {any} a запись действия (Act) @param {{kind?: string}} owner чьё оно @param {any} rules @param {any} sctx для условий
 * @param {{from?: boolean, spells?: boolean}} [o] from — действие уже идущего эффекта; spells — есть что наложить
 * @returns {BodyNo|''}
 */
export function bodyAct(body, a, owner, rules, sctx, o = {}) {
  if (!body || owner?.kind === 'creature') return '';
  if (a.atk && !body.atk) return 'atk';
  // то, что наложено раньше, продолжается: облик не мешает действовать уже идущим эффектам (SRD 5.1, Wild Shape: Call Lightning)
  // только бросить камень рукой или прочесть вслух новое тело должно уметь
  if (o.from) return lacks(body, needOf(rules, a.id));
  // уже в чужом теле: принять другое — сначала вернуться в своё
  if (a.form && body.kind !== 'own') return 'self';
  if (owner?.kind === 'item') return body.hold ? (a.spell && body.cast === 'no' ? 'cast' : '') : 'gear';
  if (!body.self) return 'self';
  // «в диком облике» — а тело чужое по-другому (Изменение формы)
  if (body.kind !== 'own' && a.if && /(^|& *)form\b/.test(a.if) && splitIf(a.if, sctx, (/** @type {any} */ x) => x) === null) return 'self';
  // умение, которое само накладывает заклинание (стихии монаха, «Дикий спутник» друида)
  const spell = a.spell || rules.forms.casts.includes(a.id);
  if (spell && body.cast !== 'yes') return 'cast';
  // добавка к заклинанию (метамагия, «Усиленное лечение») без заклинаний ни к чему
  if (!o.spells && spellAddon(a)) return 'cast';
  const need = lacks(body, needOf(rules, a.id));
  if (need) return need;
  // условие «с оружием в руках», «в доспехе» решает splitIf: в облике руки пусты
  if (a.if && a.cost !== 'auto' && !body.hold && splitIf(a.if, sctx, (/** @type {any} */ x) => x) === null && /(^|& *)(armor|wield|with|shield)\b/.test(a.if)) return 'gear';
  return '';
}

/** Слово из списка набора правил подходит к id: звёздочка — любое начало или конец. @param {string} x @param {string} id */
const fitsId = (x, id) => (x === id || (x.endsWith('*') && id.startsWith(x.slice(0, -1))) || (x.startsWith('*') && id.endsWith(x.slice(1))));

/** Условие — о вещи в руках или на теле: в облике, где вещи слиты, такое умение молчит. */
const GEAR_IF = /(^|[&|] *)(with|wield|weapon|shield|mode:dedicated-weapon|armor:(any|light|medium|heavy))\b/;

/**
 * Умение без кнопки («работает само») в этом теле: чего ему не хватает; '' — работает.
 * @param {Body|null} body @param {any} f запись умения @param {string} kind чьё: class, race, bg, feat…
 * @param {any} rules @param {boolean} casts есть ли что наложить @returns {BodyNo|''}
 */
export function bodyFeat(body, f, kind, rules, casts) {
  if (!body) return '';
  if (!body.self) return 'self';
  const mods = f.mods || [];
  const only = (/** @type {RegExp} */ re) => mods.length > 0 && !f.acts?.length && mods.every((/** @type {any} */ m) => re.test(m.k));
  /** @type {string} */
  let need = '';
  for (const [k, l] of Object.entries(rules.forms.passive || {})) if (l.some((/** @type {string} */ x) => fitsId(x, f.id))) need = k;
  // звания, связи и приют предыстории: о них надо сказать
  if (!need && kind === 'bg') need = 'voice';
  if (!need && !mods.length && !f.acts?.length && (f.spells?.length || (f.choose?.length && f.choose.every((/** @type {any} */ c) => c.from?.spells)))) need = 'cast';
  if (!need && only(/^sense\./)) need = 'body';
  if (!need && only(/^prof\.(weapon|armor|tool)\b/)) need = 'gear';
  if (!need && mods.length && !f.acts?.length && mods.every((/** @type {any} */ m) => GEAR_IF.test(m.if || ''))) need = 'gear';
  if (need === 'self') return body.kind === 'own' ? '' : 'self';
  if (need === 'cast') return casts ? '' : 'cast';
  return lacks(body, /** @type {BodyNo|''} */ (need));
}

/**
 * Что из листа в этом теле на виду целиком: spells — сложность и атака заклинаний; slots — ячейки; gear — вещами
 * пользуются (сумка, владение оружием и инструментами); worn — надетое действует.
 * @param {Body|null} body @param {{spells: boolean, conc: boolean, slots: boolean}} o
 */
export const bodyShows = (body, o) => ({
  spells: !body || o.spells || o.conc, slots: !body || o.spells || o.slots, gear: !body || body.hold, worn: !body || body.gear, voice: !body || body.voice,
});

/** Чего из нужного у тела нет. @param {Body} body @param {BodyNo|''} need @returns {BodyNo|''} */
const lacks = (body, need) => ((need === 'gear' && !body.hold) || (need === 'hands' && !body.hands) || (need === 'voice' && !body.voice) || (need === 'body' && !body.body) ? need : '');

/**
 * Можно ли в этом теле общее действие боя (Захват, «Использование предмета»); '' — можно.
 * @param {Body|null} body @param {string} id действие D.BASIC_ACTS @param {any} rules @returns {BodyNo|''}
 */
export function bodyBasic(body, id, rules) {
  if (!body) return '';
  if (!body.atk && ['grapple', 'shove', 'opportunity'].includes(id)) return 'atk';
  return needOf(rules, id) === 'hands' && !body.hands ? 'hands' : '';
}

/** Добавка к заклинанию: условие умения — о заклинании. @param {any} a */
const spellAddon = (a) => (typeof a.if === 'string' && /(^|& *)(has|cls|lvl|school):/.test(a.if)) || [a.when].flat().includes('cast');

/**
 * Что тело существа меняет само: защиты и особенности (Острое чутьё, Тактика стаи, стойкость стихий) — теми же
 * изменениями, что у умений героя: их видят броски, «Меня ранили» и лист.
 * @param {any} c существо @returns {Array<{n?: string, mods: any[]}>}
 */
export function bodyMods(c) {
  const words = (/** @type {any} */ l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string' && !x.startsWith('$')) : []);
  const out = [{ mods: ['res', 'imm', 'vuln', 'cimm'].flatMap((k) => words(c[k]).map((t) => ({ k: `${k}.${t}` }))) }];
  for (const t of c.traits || []) {
    const mods = [...(t.mods || [])];
    const nm = t.prop?.nm;
    if (nm) for (const d of ['blunt', 'pierce', 'slash']) mods.push({ k: `${nm.imm ? 'imm' : 'res'}.${d}`, if: 'vs:nonmagical' });
    if (t.prop?.magicRes) mods.push({ k: 'adv.save', if: 'vs:spell' }, { k: 'adv.save', if: 'vs:magic' });
    if (t.prop?.magicAtk) mods.push({ k: 'atk.magic' });
    if (mods.length) out.push({ n: t.n, mods });
  }
  return out;
}

/**
 * Почему нельзя — словами «что сделать» (отказ команды). @param {BodyNo} why @param {Body} body @param {string} n имя умения или заклинания
 */
export function bodyWords(why, body, n) {
  const back = body.kind === 'own' ? 'Сначала закончите этот эффект' : 'Сначала снимите облик';
  const who = body.kind === 'own' ? `Пока действует «${body.n || 'этот облик'}»` : `В облике «${body.n}»`;
  switch (why) {
    case 'cast': return `${who} заклинания не накладываются. ${back}`;
    case 'list': return `${who} накладываются только заклинания друида. «${n}» — в своём облике. ${back}`;
    case 'mat': return `${who} материальный компонент «${n}» достать нечем. ${back}`;
    case 'voice': return `${who} вы не говорите, а «${n}» требует голоса. ${back}`;
    case 'gear': return `${who} вещами не пользуются, а «${n}» без них не сделать. ${back}`;
    case 'hands': return `${who} нет рук, а «${n}» без них не сделать. ${back}`;
    case 'body': return `«${n}» — это ваше тело, а сейчас вы «${body.n}». ${back}`;
    case 'atk': return `${who} атаковать нельзя. ${back}`;
    default: return `${who} своих умений нет. ${back}`;
  }
}

/** Куда вести отказ: вернуть облик или закончить эффект. @param {Body} body */
export const bodyGo = (body) => (body.kind === 'own' ? `act:${body.key}` : 'form.leave');

/** Умение, которым принят нынешний облик: он уже на герое, повторять нечего, и плитки у него нет. @param {any} sheet @param {string} id */
export const wornAct = (sheet, id) => !!sheet.look?.own && sheet.look.id === id;

/**
 * Облик, у которого свой набор плиток «Боя»: чужое тело (ключ — существо) или последний включённый облик своего тела.
 * @param {any} hero @param {any} rules @param {Array<{a: any, rec: any, eff?: any}>} selfEff эффекты на самом герое
 * @returns {{key: string, n: string, own: boolean, id?: string}|null}
 */
export function lookOf(hero, rules, selfEff) {
  const f = hero.state?.form;
  const c = f && rules.creatures.get(f.id);
  if (c) return { key: c.id, n: c.n, own: false };
  for (let i = selfEff.length - 1; i >= 0; i--) {
    const e = selfEff[i];
    const id = [e.a.spell, e.a.id, e.eff?.id].find((x) => x && rules.forms.looks.includes(x));
    if (id) return { key: id, n: e.rec?.n ?? rules.spells.get(id)?.n ?? rules.acts.get(id)?.a?.n ?? id, own: true, id: e.a.id };
  }
  return null;
}
