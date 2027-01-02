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

import { upLine } from './up-line.js';
import { askWords } from './foes-lands.js';
import { soulPick, wailWords } from './souls.js';
import { SOULS, soulsOf } from '../core/souls.js';
import { play } from '../core/journal.js';
import { derive } from '../core/derive.js';
import { rollInfo } from '../core/rolls.js';
import { onOne } from '../core/ctx.js';
import { AFTER_ROLL, fixOf, foeSaid, offers, slotTo } from '../core/offers.js';
import { sayLines } from '../../texts/ru/describe.js';
import { textsOf } from './texts.js';
import { numField } from './fields.js';
import { el } from './tabs/parts.js';
import { advSwitch, deedBtn, softBtn } from './kit.js';
import { plural, roman, ABILITY_OF } from './words.js';
import { RECHARGE_NAMES, DAMAGE } from '../format/dict.js';
import { rollOffers, REST_WHEN } from '../core/gather.js';
import { tileOf, tileEl, wayTile } from './tile.js';
import { markPlace, wholeWords } from './place.js';
import { markInto } from './marks.js';
import { descOf, srcLinks, originBox, actOrigin } from './desc.js';
import { tipOf } from './tips.js';
import { condsText, kindFits, nextBlow } from '../core/when.js';
import { attackCls, spellRow } from '../core/whose.js';
import { spendable, spendName } from '../core/spend.js';
import { GIFTS } from '../format/dict.js';
import { modeSwitch } from './modes.js';
import { liftText } from './lifts.js';
import { workRow } from './rows.js';

/**
 * Броски к20, к которым можно что-то применить до броска. Спасбросок концентрации рождается из урона («Меня ранили»)
 * или из просьбы мастера: это тоже спасбросок, и к нему всё то же, что к любому (вдохновение, Везунчик до броска,
 * слово мастера); будет ли он вообще, решает sheet.js по событиям броска.
 */
const KIND_OF = /** @type {Record<string, string>} */ ({ 'roll.check': 'check', 'roll.save': 'save', 'roll.init': 'init', 'roll.death': 'death', attack: 'attack', 'hp.damage': 'conc', 'conc.check': 'conc' });

/**
 * Какой это бросок для ядра (rollInfo), или null — к нему до броска ничего не применяется (кости хитов…).
 * Заклинание (cast) само ничего не говорит о броске: что выпало, решают его броски (rolled — виды бросков из событий):
 * атака заклинанием (Огненный снаряд, Палящий луч «все сразу») — как атака, урон без атаки (Огненный шар) — урон заклинания.
 * @param {any} cmd @param {any} [sheet] @param {string[]} [rolled] @param {any} [rules]
 * @param {any} [hero] герой до броска: чьим классом идёт луч или урон, помнит он @returns {any}
 */
export function rollQuery(cmd, sheet, rolled, rules, hero) {
  if (cmd?.t === 'cast') {
    // выпустить подготовленное — ячейка и выбор уже сделаны при подготовке
    if (cmd.held || !Array.isArray(rolled)) return null;
    if (rolled.includes('attack')) {
      const a = spellRow(sheet, cmd.spell, cmd.cls) || { kind: 'spell', with: cmd.spell, range: 'ranged', hit: 0 };
      return { kind: 'attack', attack: a, cast: true };
    }
    if (rolled.includes('dmg')) return { kind: 'sdmg', spell: cmd.spell };
    return null;
  }
  // удар вещью по шагам (алхимический огонь, щит-бумеранг): бросок атаки — как у обычной атаки
  if (cmd?.t === 'use' && cmd.mode === 'hit') {
    const a = rules?.acts?.get?.(cmd.act)?.a;
    return { kind: 'attack', attack: { kind: 'item', with: cmd.act, range: String(a?.atk).startsWith('melee') ? 'melee' : 'ranged', hit: 0 } };
  }
  // заклинание из вещи с броском атаки (свиток «Палящий луч», диадема)
  if (cmd?.t === 'use' && !cmd.mode && rolled?.includes('attack')) {
    const id = rules?.acts?.get?.(cmd.act)?.a?.spell ?? cmd.opts?.scroll ?? sheet?.shot?.with ?? '';
    return { kind: 'attack', attack: { kind: 'spell', with: id, range: String(rules?.spells?.get?.(id)?.atk).startsWith('melee') ? 'melee' : 'ranged', hit: 0 }, cast: true };
  }
  // урон, который своё заклинание наносит потом своей кнопкой (Взрывная сфера, Лунный луч): к нему идёт Усиленное заклинание
  if (cmd?.t === 'use' && !cmd.mode && rolled?.includes('dmg')) {
    const by = (sheet?.acts || []).find((/** @type {any} */ a) => a.id === cmd.act);
    const mine = by?.src?.kind === 'spell' && by.from && sheet.acts.some((/** @type {any} */ a) => a.id === 'mm-empowered');
    return mine ? { kind: 'sdmg', spell: by.src.id, act: cmd.act } : null;
  }
  const k = KIND_OF[cmd?.t];
  if (!k) return null;
  if (k === 'check') return cmd.skill ? { kind: 'skill', skill: cmd.skill, ab: cmd.ab } : { kind: 'check', ab: cmd.ab, ...(cmd.tool ? { tool: cmd.tool } : {}) };
  if (k === 'save') return { kind: 'save', ab: cmd.ab };
  // «против концентрации» (Песнь клинка) ядро считает подтверждённым само: лоток об этом не спрашивает
  if (k === 'conc') return { kind: 'conc', yes: ['vs:concentration'] };
  if (k === 'attack') {
    // луч заклинания (Палящий луч «по одному») — та же атака заклинанием; урон попавших лучей (rays) — урон
    // заклинание двух классов: строка того, чьим оно брошено (attackCls — то же место, что у ядра)
    const a = sheet?.shot?.with === cmd.with ? sheet.shot : sheet?.attacks?.find((/** @type {any} */ x) => x.uid === cmd.with) || spellRow(sheet, cmd.with, attackCls(hero, cmd)) || sheet?.attacks?.find((/** @type {any} */ x) => x.with === cmd.with);
    // урон после «Попал» (Алексей 2026-12-19): готовится в том же лотке — что кидается и почему, что можно добавить
    if (cmd.mode === 'dmg' || cmd.mode === 'crit') return { kind: 'dmg', attack: a };
    if (cmd.mode && cmd.mode !== 'hit') return null;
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
 * @property {{id: string, r: any}} [res]  свой запас умения: остаток рисуется его значками
 * @property {string} [back]   когда вернётся: «Продолжительный отдых»
 * @property {string[]} [cost] что потратится: «бонусное действие», «1 единица чародейства» (то, что реально списала проба)
 * @property {string} text     описание
 * @property {boolean} [card]  уже стоит переключателем на карточке заклинания: окно броска его не рисует
 * @property {any[]} [pre]     команды до броска (умение тратится)
 * @property {Record<string, any>} [patch]  что меняется в самом броске (вдохновение)
 * @property {number} [dir]    1 — даёт преимущество, −1 — помеху (переключатель «Мастер сказал» горит по нему)
 * @property {boolean} [mute]  кубиков и чисел не прибавляет (Раздирание разума): его сцена играет на листе, когда окно закрылось
 * @property {boolean} [hide]  служебный пункт (снять включённое заранее «на следующий бросок»): карточкой не рисуется
 * @property {string} [ask]    вопрос игроку «Против: яд?» — прибавка с условием, которое знает только он (patch.yes); рисуется строкой «Да / Нет»
 * @property {string} [from]   у вопроса: чьё это (Мантия архимага)
 * @property {any} [src]      у вопроса: источник целиком (вид и id) — имя нажимается, описание в зоне лотка
 * @property {import('./tile.js').Tile} [tile]  общая плитка умения или заклинания (tile.js): имя, круг, цена хода, запас
 * @property {string} [way]    вариант этого пункта: число знамения, характеристика («Знамение» · 17)
 * @property {any} [osrc]     у умения: его хозяин (Owner) — в описании «откуда это» (вид, цепочка, уровень)
 * @property {string} [econ]  цена хода (action/bonus/reaction): рамка карточки её цветом, как у плиток «Боя»
 * @property {{max: number, of?: string}} [pick] нужны выбранные кубики: сколько не больше и чьего урона
 * @property {{names: string[], src: any}} [souls] платят безделушкой души: какой, отмечают перед «Применить»
 * @property {number[]} [slots] ячейки, которыми это можно оплатить, когда их несколько (кара сильнее): круг выбирают перед «Применить»
 * @property {(slot: number) => {what: string, cost: string[], patch: Record<string, any>}} [slotAt] тот же пункт ячейкой этого круга
 * @property {boolean} [spend] кость, которую игрок тратит сам (Вдохновение барда): «Добавить» вместо «Применить»
 */

/** Ответ «Нет» на вопрос лотка: помнится, пока этот бросок в руке (база броска — тот же журнал). */
const NOS = /** @type {WeakMap<object, Set<string>>} */ (new WeakMap());

/** Условия, подтверждённые в лотке: из всех применённых пунктов вместе. @param {Array<{patch?: Record<string, any>}>} on @param {any} [cmd] */
export function yesOf(on, cmd) {
  return [...new Set([...(cmd?.yes || []), ...on.flatMap((x) => x.patch?.yes || [])])];
}

/**
 * Команда броска с применённым в лотке: поля пунктов поверх, а списки складываются, а не перекрывают друг друга —
 * добавки к урону (кары, Скрытая атака), ответы «Да», метамагия и умения «к заклинанию» (Усиленное + Перегрузка).
 * @param {any} cmd @param {Array<{patch?: Record<string, any>}>} on @returns {any}
 */
export function withOn(cmd, on) {
  const out = { ...cmd, ...Object.assign({}, ...on.map((x) => x.patch || {})) };
  const adds = [...(cmd.add || []), ...on.flatMap((x) => x.patch?.add || [])];
  if (adds.length) out.add = adds;
  const meta = [...new Set([...(cmd.meta || []), ...on.flatMap((x) => x.patch?.meta || [])])];
  if (meta.length) out.meta = meta;
  const wth = [...new Set([...(cmd.opts?.with || []), ...on.flatMap((x) => x.patch?.opts?.with || [])])];
  if (cmd.opts || on.some((x) => x.patch?.opts)) out.opts = { ...(cmd.opts || {}), ...Object.assign({}, ...on.map((x) => x.patch?.opts || {})), ...(wth.length ? { with: wth } : {}) };
  const yes = yesOf(on, cmd);
  if (yes.length) out.yes = yes; else delete out.yes;
  return out;
}

/** Бросок не луч заклинания. */
const NO_RAY = { ray: false, twin: false, twice: '', both: false, kept: false };

/**
 * Список для лотка.
 * @param {any} rules
 * @param {{cmd: any, base: any, on: BoostItem[], adv?: number, rolled?: string[]}} spec  base — журнал до броска; on — уже применённое в лотке;
 *   rolled — виды бросков, что выпали (у заклинания по ним видно, атака это или урон)
 *   ray — луч заклинания: twice — почему второе преимущество не предложено, both — преимущество и помеха гасят друг друга,
 *   kept — слово мастера осталось от прошлого луча (ставит окно)
 * @returns {{ray: boolean, twin: boolean, twice: string, both: boolean, kept: boolean, q: any, items: BoostItem[], asks: BoostItem[], no: Set<string>, on: BoostItem[], adv: number, eff: number, by: string[], armed: {id: string, n: string, dir: number}[], active: string[], activeSrc: any[], after: string[], afterInfo: Array<{n: string, cost: string, text: string, src?: any}>, rules: any, sheet: any}|null}
 */
export function boostModel(rules, spec) {
  const sh0 = derive(spec.base.hero, rules);
  const q0 = rollQuery(spec.cmd, sh0, spec.rolled, rules, spec.base.hero);
  if (!q0) return null;
  if (q0.kind === 'dmg') return { ...NO_RAY, ...dmgModel(rules, spec, q0, sh0) };
  if (q0.kind === 'sdmg') return { ...NO_RAY, ...spellDmgModel(rules, spec, q0, sh0) };
  // условия, на которые игрок уже ответил «Да» (бросок идёт с ними)
  const yes = yesOf(spec.on, spec.cmd);
  const q = yes.length ? { ...q0, yes: [...(q0.yes || []), ...yes] } : q0;
  // герой с уже применённым в лотке
  let jj = spec.base;
  for (const it of spec.on) for (const p of it.pre || []) {
    const r = play(jj, p, rules, {});
    if (!r.no) jj = r.journal;
  }
  const hero = jj.hero;
  const sh = derive(hero, rules);
  const info = rollInfo(sh, q);
  // Везунчик до броска (ещё к20) и Знамение тоже меняют бросок: без них в подписи Везунчик в лотке не предлагался до броска
  // слово мастера и вдохновение считаются вместе с умениями (как ядро, ctx.d20): преимущество уже есть — второе ничего
  // не даст, а потратится (Алексей 2026-12-24: «не было двойного преимущества»)
  const patch = Object.assign({}, ...spec.on.map((x) => x.patch || {}));
  const said = spec.adv ?? spec.cmd.adv ?? 0;
  // отмеченная цель (опутана, лежит, «Огонь фей») меняет бросок так же, как умение
  const foeBy = q.kind === 'attack' ? foeSaid(hero, rules, q.attack, spec.cmd.foe) : [];
  const effOf = (/** @type {any} */ i, insp = !!(patch.insp || spec.cmd.insp)) => {
    const up = (i.why.adv.length > 0 && i.why.noadv.length === 0) || said > 0 || insp || foeBy.some((x) => x.d > 0);
    const down = !i.nodis && (i.why.dis.length > 0 || said < 0 || foeBy.some((x) => x.d < 0));
    return up === down ? 0 : up ? 1 : -1;
  };
  const sig = (/** @type {any} */ i) => `${effOf(i)}|${i.dice.map((/** @type {any} */ d) => d.f).sort().join(',')}|${i.min}|${i.mod}|${i.luck ? 1 : 0}|${i.fate ? 1 : 0}|${i.fail ? 1 : 0}`;
  const s0 = sig(info);
  const onKeys = new Set(spec.on.map((x) => x.key));
  // «Применить» — это умение, а потом сам бросок заново: если после умения бросок уже не сделать (в свой ход действие ушло
  // на заклинание, а бросок — атака действием), предлагать нечего. Ответ «нужно уточнить» (цель, вид) отказом не считается.
  const stillRolls = (/** @type {any} */ j1) => {
    const r1 = play(j1, { ...spec.cmd, ...patch }, rules, {});
    return !r1.no || r1.no.code === 'need';
  };
  /** @type {BoostItem[]} */
  const items = [];
  // лист «как сейчас» для общей плитки (tile.js): имя, круг, цена хода и запас решает она
  const tctx = { rules, sheet: sh, hero };

  // вдохновение по книге: преимущество к атаке, спасброску или проверке (по правилу мастера — переброс после броска)
  const inspAny = !!sh.inspReroll;
  // инициатива — проверка Ловкости, спасбросок от смерти — спасбросок: вдохновение к ним тоже (раньше лоток их пропускал)
  if (!inspAny && (sh.insp ?? 0) > 0 && ['check', 'skill', 'save', 'attack', 'init', 'death', 'conc'].includes(q.kind) && !spec.cmd.insp && !patch.insp && effOf(info, true) !== effOf(info)) {
    items.push({ key: 'insp', n: 'Вдохновение', what: 'преимущество', left: String(sh.insp), cost: ['вдохновение'], text: textsOf(rules).rule('insp')?.f || '', patch: { insp: true } });
  }

  // один список «что применить к броску» из ядра (gather.rollOffers), общий с левой шторкой; здесь каждое примеряется на копии героя
  const offered = rollOffers(sh, rules, hero);
  // умения и вещи
  const armed = new Set((hero.state?.act || []).map((/** @type {any} */ a) => a.id));
  for (const { a, def } of offered.acts) {
    if (armed.has(a.id) || spec.on.some((x) => x.key === 'act:' + a.id || x.key.startsWith('act:' + a.id + ':'))) continue;
    const res = sh.res?.[a.res || a.id];
    const item = a.src?.kind === 'item';
    const t = textsOf(rules).act(a);
    for (const v of actWays(jj, { t: 'use', act: a.id }, rules)) {
      const sh2 = derive(v.r.journal.hero, rules);
      const i1 = rollInfo(sh2, q);
      if (sig(i1) === s0 || !stillRolls(v.r.journal)) continue;
      const cost = costOf(def, sh, sh2, hero, v.r.journal.hero, a.res || a.id);
      const n = (item ? a.src.n : def.n) || def.n || a.n || a.src?.n || a.id;
      items.push({
        key: 'act:' + a.id + (v.tag ? ':' + v.tag : ''),
        n: v.word ? `${n} ${v.word}` : n,
        what: def.hook === 'portent' && v.word ? `к20 станет ${v.word}` : whatOf(info, i1),
        left: res?.left !== undefined ? `${res.left}${res.max ? ` из ${res.max}` : ''}` : undefined,
        res: res ? { id: a.res || a.id, r: res } : undefined,
        cost,
        back: res?.on ? [res.on].flat().map((/** @type {string} */ w) => /** @type {any} */ (RECHARGE_NAMES)[w] || '').filter(Boolean).join(' или ') || undefined : undefined,
        text: t ? [liftText({ sheet: sh, rules }, a), ...sayLines(t)].filter(Boolean).join('\n') : (def.note || ''),
        pre: [v.cmd],
        dir: Math.sign(i1.adv - info.adv),
        osrc: a.src,
        econ: def.cost,
        tile: tileOf(tctx, { kind: 'act', act: a }),
        way: v.word || undefined,
      });
    }
  }

  // заклинания на себя, которые помогают этому броску (Указание, Улучшение характеристики, Ускорение, Аура очищения…).
  // Раньше лоток их не предлагал вовсе (Алексей 2026-12-20: в «Усилениях бросков» шесть, в лотке два и те «после»).
  // Тот же список, что в левой шторке (rollActs), каждое накладывается на копии героя той же ячейкой, что и по нажатию в шторке;
  // заклинание с вариантами (Улучшение характеристики) — вариант, который меняет именно этот бросок.
  for (const a of offered.spells) {
    if (!a.now || a.on || a.lack || !a.cmd || onKeys.has('act:' + a.id)) continue;
    const rec = rules.spells?.get?.(a.spell);
    const ways = rec?.eff?.pick?.length ? rec.eff.pick.map((/** @type {any} */ p) => p.id) : [undefined];
    for (const way of ways) {
      const cmd = way ? { ...a.cmd, opts: { ...a.cmd.opts, way } } : a.cmd;
      const r = play(jj, cmd, rules, {});
      if (r.no) continue;
      const pre = [cmd];
      let j2 = r.journal;
      // кость «потрачу сам» (Указание, Сопротивление): после наложения её надо ещё добавить к броску — это та же кнопка
      for (const { a: e } of spendable(rules, j2.hero.state)) {
        if (e.id !== rec.id) continue;
        const r2 = play(j2, { t: 'eff.spend', id: e.id }, rules, {});
        if (!r2.no) { j2 = r2.journal; pre.push({ t: 'eff.spend', id: e.id }); }
      }
      const sh2 = derive(j2.hero, rules);
      const i1 = rollInfo(sh2, q);
      if (sig(i1) === s0 || !stillRolls(j2)) continue;
      const pick = way ? rec.eff.pick.find((/** @type {any} */ p) => p.id === way) : undefined;
      const cost = costOf({ cost: rec.time }, sh, sh2, hero, j2.hero, '');
      if (rec.conc || rec.eff?.conc) cost.push('концентрация');
      items.push({
        key: 'act:' + a.id,
        n: pick?.n ? `${rec.n}: ${pick.n}` : rec.n,
        what: whatOf(info, i1),
        cost,
        text: [rec.note || '', 'Заклинание накладывается на вас: как если бы вы сотворили его перед броском.'].filter(Boolean).join('\n'),
        pre,
        dir: Math.sign(i1.adv - info.adv),
        osrc: { kind: 'spell', id: rec.id, n: rec.n },
        econ: rec.time,
        tile: tileOf(tctx, { kind: 'spell', rec, sp: (sh.spells || []).find((/** @type {any} */ x) => x.id === rec.id) }),
        way: pick?.n || undefined,
      });
      break;
    }
  }

  // кости, которые герой тратит сам (Вдохновение барда, Указание, зелье преимущества; eff.spend): по книге игрок решает,
  // к какому броску их добавить, — здесь «Добавить», бросок пойдёт с ними, и эффект уйдёт (тред 2026-12-19)
  for (const { a, rec } of spendable(rules, hero.state)) {
    if (onKeys.has('spend:' + a.id)) continue;
    const cmd = { t: 'eff.spend', id: a.id };
    const r = play(jj, cmd, rules, {});
    if (r.no) continue;
    const i1 = rollInfo(derive(r.journal.hero, rules), q);
    if (sig(i1) === s0) continue;
    const n = spendName(a, rec, rules);
    items.push({
      key: 'spend:' + a.id,
      n,
      what: whatOf(info, i1),
      ...(rec.eff.once ? { cost: [n] } : {}),
      text: [a.by ? `Наложил: ${a.by}.` : '', giftOrSpellText(rules, a)].filter(Boolean).join('\n'),
      pre: [cmd],
      dir: Math.sign(i1.adv - info.adv),
      spend: true,
    });
  }

  // вопросы: прибавки с условием, которое знает только игрок (Мантия архимага — «против заклинания?», дварф — «против яда?»).
  // Алексей 2026-12-15: «когда уже на экране лоток, с кубиком… задать вопрос… "да" или "нет". Чтобы уже бросок прошёл
  // с преимуществом или без» — и так для всех подобных. «Да» = бросок заново с этим условием (ядро: roll.* yes).
  /** @type {BoostItem[]} */
  const asks = [];
  const onKeysAll = new Set(spec.on.map((x) => x.key));
  /** @type {Map<string, any[]>} */
  const groups = new Map();
  for (const h of info.hints) {
    if (!h.ask?.length) continue;
    // ослеплён или оглох: проваливается само только то, что требует зрения или слуха. Спрашиваем там, где это
    // обычно и решается, — у Восприятия и Анализа; остальным проверкам лишний вопрос ни к чему (ОЩ-103)
    if (h.k === 'check.fail' && !(q.kind === 'skill' && /^(perception|investigation)$/.test(q.skill || ''))) continue;
    // спасбросок концентрации вызван уроном: ни яд, ни очарование тут ни при чём (ПМ-5)
    if (q.kind === 'conc' && h.ask.some((/** @type {string} */ a) => a.startsWith('vs:') && a !== 'vs:concentration')) continue;
    // спасбросок от смерти ни против чего не бросают: «Против: очарование?» к нему не относится (проверка 2026-12-18)
    if (q.kind === 'death') continue;
    const g = `yes:${h.src?.kind || ''}:${h.src?.id || h.src?.n || ''}:${h.k}`;
    const list = groups.get(g) || [];
    list.push(h);
    groups.set(g, list);
  }
  for (const [key, hs] of groups) {
    if (onKeysAll.has(key)) continue;
    const words = [...new Set(hs.flatMap((h) => h.ask.map((/** @type {string} */ a) => a.trim())))];
    const i1 = rollInfo(sh, { ...q, yes: [...yes, ...words] });
    if (sig(i1) === s0) continue;
    // «против заклинания» и «против магии» у одной вещи — одним вопросом: «Против: заклинания или магия?»
    const vs = words.every((w) => w.startsWith('vs:') && !w.includes('&')) && hs.every((h) => h.ask.length === 1);
    const phrase = vs
      ? condsText([`vs:${[...new Set(words.flatMap((w) => w.slice(3).split('|')))].join('|')}`])[0]
      : [...new Set(hs.map((h) => condsText(h.ask).join(' и ')))].join(' или ');
    const from = hs[0].src?.n || hs[0].src?.id || '';
    const what = whatOf(info, i1);
    asks.push({
      key,
      n: from,
      ask: askWords(sh, words) || (words.length === 1 && /^near:\d+$/.test(words[0]) ? `Цель не дальше ${words[0].slice(5)} футов?` : '') || phrase.charAt(0).toUpperCase() + phrase.slice(1) + '?',
      from,
      src: hs[0].src,
      what,
      text: `${from}: ${what}, если ${phrase}. Это знает только игрок (или скажет мастер), поэтому лист спрашивает.`,
      patch: { yes: words },
      dir: Math.sign(i1.adv - info.adv),
    });
  }
  let no = NOS.get(spec.base);
  if (!no) NOS.set(spec.base, (no = new Set()));

  // уже действует на этот бросок (Благословение от союзника, Поток хаоса, включённый в шторке)
  const active = [...new Set([...info.why.adv, ...info.why.dis, ...info.dice].map((/** @type {any} */ x) => x.src?.n || x.src?.id).filter(Boolean))];
  // те же источники целиком: имя в «Уже в броске» нажимается и открывает описание (Алексей 2026-12-18)
  /** @type {Map<string, any>} */
  const activeSrc = new Map();
  for (const x of [...info.why.adv, ...info.why.dis, ...info.dice]) if (x.src && (x.src.n || x.src.id) && !activeSrc.has(x.src.n || x.src.id)) activeSrc.set(x.src.n || x.src.id, x.src);
  // предложат себя после броска (переброс провала, Везунчик) — здесь только названием. Список — тот же ответ ядра
  // (offers), по которому лоток предложит их, когда кубики лягут: раньше здесь была своя таблица слов «когда», и
  // инициатива, спасбросок от смерти и атака в неё не входили
  /** @type {string[]} */
  const after = [];
  /** @type {Array<{n: string, cost: string, text: string, src?: any}>} */
  const afterInfo = [];
  for (const o of afterWill(rules, hero, sh, q)) {
    const def = rules.acts?.get?.(o.id)?.a;
    const c = payWords(def, sh, o.id);
    // название нажимается: описание умения (Алексей 2026-12-14: «Волшебное указание» в лотке не нажималось)
    const view = (sh.acts || []).find((/** @type {any} */ x) => x.id === o.id);
    const t = view ? textsOf(rules).act(view) : undefined;
    const n = (view?.src?.kind === 'item' ? view.src.n : def?.n) || o.n;
    afterInfo.push({ n, cost: c.join(', '), src: view?.src, text: t ? [liftText({ sheet: sh, rules }, view), t.f || t.s, t.up].filter(Boolean).join('\n') : (def?.note || '') });
    after.push(c.length ? `${n} (${c.join(', ')})` : n);
  }
  // кость «потрачу сам» можно прибавить и после броска, пока мастер не объявил итог (Вдохновение барда, Указание)
  for (const it of items) {
    if (!it.spend || it.dir) continue;
    after.push(it.n);
    afterInfo.push({ n: it.n, cost: (it.cost || []).join(', '), text: `${it.text}\nМожно добавить и после броска, пока мастер не объявил итог: кнопка будет под броском.` });
  }
  if (inspAny && (sh.insp ?? 0) > 0) {
    after.push('Вдохновение, переброс (вдохновение)');
    afterInfo.push({ n: 'Вдохновение, переброс', cost: 'вдохновение', text: textsOf(rules).rule('insp')?.f || '' });
  }
  // то, что уже предложено до броска кнопкой (Везунчик: очко удачи и до, и после), второй раз в «После броска» не пишется —
  // как в левой шторке
  const seen = new Set(items.map((x) => x.n));
  const info2 = afterInfo.filter((x) => !seen.has(x.n) && seen.add(x.n));
  const afterL = after.filter((x) => !items.some((it) => x === it.n || x.startsWith(it.n + ' (')));
  // каким на самом деле пойдёт бросок: слово мастера вместе с умениями (как ядро, ctx.d20): есть и то и другое — обычный.
  // Переключатель «Мастер сказал» горит по нему (Алексей 2026-12-14: «включил Поток хаоса, а на преимущество не переключилось»).
  const adv = said;
  const eff = effOf(info);
  const src = eff > 0 ? info.why.adv : eff < 0 ? info.why.dis : [];
  const by = [...new Set([...src.map((/** @type {any} */ x) => x.src?.n).filter(Boolean), ...(eff > 0 && patch.insp ? ['Вдохновение'] : []), ...foeBy.filter((x) => x.d === eff).map((x) => x.n)])];
  // своё, включённое заранее «на следующий бросок» (Поток хаоса из левой шторки; не то, что применено в самом лотке):
  // другой режим в лотке его снимает
  const armedOwn = (spec.base.hero.state?.act || []).filter((/** @type {any} */ a) => a.src !== 'other' && (a.left === 'roll' || rules.acts?.get?.(a.id)?.a?.eff?.once));
  const armedDir = (/** @type {string} */ id) => (info.why.adv.some((/** @type {any} */ x) => x.src?.id === id) ? 1 : info.why.dis.some((/** @type {any} */ x) => x.src?.id === id) ? -1 : 0);
  const armedL = armedOwn.map((/** @type {any} */ a) => ({ id: a.id, n: rules.acts?.get?.(a.id)?.a?.n || a.id, dir: armedDir(a.id) })).filter((/** @type {any} */ a) => a.dir);
  // Луч заклинания (лучи по одному, tabs/rays.js). Преимущество не складывается: оно уже есть — другие способы его
  // получить не предлагаются. Слово мастера умения не снимает: преимущество и помеха гасят друг друга, как в книге.
  // Везунчик — только после броска: ещё один к20 к тому, что выпало.
  const ray = !!spec.cmd.ray;
  const advAny = info.why.adv.length > 0 || said > 0 || !!patch.insp || foeBy.some((x) => x.d > 0);
  const disAny = !info.nodis && (info.why.dis.length > 0 || said < 0 || foeBy.some((x) => x.d < 0));
  let twice = '';
  if (ray) {
    // (преимущество «до броска» у другой версии черты — такое же, как от прочих: его предлагаем)
    const lucky = (/** @type {BoostItem} */ x) => /^act:lucky/.test(x.key) && !x.dir;
    const drop = items.filter((x) => (advAny && ((x.dir || 0) > 0 || x.key === 'insp')) || (disAny && (x.dir || 0) < 0) || lucky(x));
    if (drop.some((x) => (x.dir || 0) > 0 || x.key === 'insp')) twice = 'Преимущество уже есть. Второе ничего не добавит, поэтому другие способы скрыты.';
    for (const x of drop) items.splice(items.indexOf(x), 1);
    const own = spec.on.find((/** @type {any} */ x) => x.dir > 0 || x.key === 'insp');
    if (own && adv > 0) twice = `Преимущество уже дал мастер. Отмените «${own.n}», чтобы не тратить впустую.`;
    for (const x of drop.filter(lucky)) {
      const y = info2.some((z) => z.n === x.n) ? null : afterInfo.find((z) => z.n === x.n);
      if (y) { info2.push(y); afterL.push(y.n); }
    }
  }
  return { ray, twin: ray && !!spec.base.hero.state?.rays?.twin, twice, both: ray && advAny && disAny, kept: false, q, items, asks, no, on: spec.on, adv, eff, by, armed: armedL, active, activeSrc: [...activeSrc.values()], after: [...new Set(afterL)], afterInfo: info2, rules, sheet: sh };
}

/** Какое событие ядра (offers) отвечает за бросок после того, как кубики легли. */
/**
 * Плитка окна бросков: ровно та же, что на «Бое» и в шторках — размер, места круга, концентрации и запаса, подпись
 * (Алексей 2026-12-23: «везде плитки шли одинаковые, если мы об одной и той же говорим»). Что умение даст этому броску
 * и что потратит, написано в описании по нажатию. Своё здесь только «применено» и вариант («Бычья сила»).
 * У пункта без общей плитки (вдохновение, «Взять к20») подпись — что он сделает.
 * @param {{key: string, n: string, what: string, tile?: import('./tile.js').Tile, way?: string, same?: string}} it
 * @param {(e: Event) => void} onTap @param {{on?: boolean, cls?: string}} [o]
 */
function trayTile(it, onTap, o = {}) {
  /** @type {import('./tile.js').Tile} */
  const t = it.tile || { kind: 'basic', id: it.key, n: it.n, lvl: 0, cost: '', gist: '', res: null, spent: false };
  // вариант числом (Знамение 17) важнее общей подписи: плиток с одним именем бывает две
  const num = /^\d+$/.test(it.way || '');
  // к какому лучу — главное слово плитки: рядом с общей подписью оно на узком телефоне срезалось
  const state = o.on ? 'применено' : it.same ? it.way : num || !t.gist ? it.what : undefined;
  const b = tileEl(t, onTap, { cls: 'tb-item' + (o.cls ? ' ' + o.cls : '') + (o.on ? ' is-on' : ''), state, note: num || it.same ? undefined : it.way, lit: true });
  b.dataset.key = it.key;
  return b;
}

/** «1 · Единицы чародейства» → «Единицы чародейства: 1»: на плитке сначала то, что тратится. @param {string} c */
function costSay(c) {
  const [n, what] = c.split(' · ');
  return what ? `${what}: ${n}` : c;
}

/**
 * Одно дело — одна плитка (Алексей 2026-12-23: «не должно быть так, что две кнопки на экране делают одно и то же»).
 * Везунчика и кость «потрачу сам» ядро знает дважды: до броска и после. Когда кубики легли, это одно и то же.
 * Остаётся пункт «до броска»: его можно отменить, и к броску после него можно применить остальное; слова у него —
 * от пункта «после», знаки плитки свои (у Везунчика весь запас очков, как на «Бое»). Уже применённое второй раз не предлагается.
 * @template {{key: string, n: string, what: string, text: string, tile?: any, way?: string, same?: string}} T
 * @param {{items: BoostItem[], on: BoostItem[]} | null} m @param {T[]} list что можно после броска @returns {T[]}
 */
export function pairAfter(m, list) {
  if (!m) return list;
  // к какому лучу: у каждого своя плитка с номером, а общая «до броска» (она знает только первый луч) уходит
  const many = new Set(list.filter((a) => a.same).map((a) => a.same));
  if (many.size) m.items = m.items.filter((x) => !many.has(x.n));
  return list.filter((a) => {
    if (a.same) return true;
    if (m.on.some((x) => !x.ask && x.n === a.n)) return false;
    const i = m.items.findIndex((x) => x.n === a.n);
    if (i < 0) return true;
    const x = m.items[i];
    m.items[i] = { ...x, what: a.what, text: a.text || x.text, tile: x.tile && a.tile ? { ...x.tile, gist: a.tile.gist } : x.tile || a.tile };
    return false;
  });
}

/** Слова «когда» умений, которые применяют только на отдыхе: к броску в лотке не предлагаются. */
export { REST_WHEN };

export const AFTER_EVENT = /** @type {Record<string, 'fail-check'|'fail-save'>} */ ({ check: 'fail-check', skill: 'fail-check', init: 'fail-check', save: 'fail-save', death: 'fail-save', conc: 'fail-save' });

/**
 * Что ядро предложит к этому броску, когда кубики лягут (до броска — только назвать): перебросы, ещё к20, кость или
 * число к итогу, «считать успехом», «считать 20»; у атаки — и то, что можно до ответа мастера и после промаха.
 * @param {any} rules @param {any} hero @param {any} sh @param {any} q @returns {Array<{id: string, n: string}>}
 */
export function afterWill(rules, hero, sh, q) {
  const evs = q.kind === 'attack'
    ? [{ t: 'attack', with: q.attack?.uid ?? q.attack?.with }, { t: 'miss', with: q.attack?.uid ?? q.attack?.with }]
    : AFTER_EVENT[q.kind] ? [{ t: AFTER_EVENT[q.kind] }] : [];
  /** @type {Array<{id: string, n: string}>} */
  const out = [];
  for (const ev of evs) {
    for (const o of offers(hero, /** @type {any} */ (ev), rules).list) {
      const fix = o.kind === 'act' || o.kind === 'spell' ? fixOf(rules, o) : undefined;
      if ((o.kind !== 'act' && !fix) || o.auto || out.some((x) => x.id === o.id)) continue;
      const { hook, kinds } = fix || {};
      // «только Запугивание или Убеждение»: перед другой проверкой об умении не напоминаем
      if (kinds && q.kind !== 'attack' && !kindFits(kinds, { kind: q.kind, of: q.skill ?? q.ab })) continue;
      const fits = q.kind === 'attack' ? true : hook === 'reroll-fail' || AFTER_ROLL.has(hook);
      if (!fits) continue;
      // броска ещё нет: «к какому броску?» и «без сознания» (спасбросок от смерти) отказом не считаются
      const ok = o.can || !!o.need || o.no?.code === 'need' || (q.kind === 'death' && o.no?.code === 'zero');
      if (ok) out.push({ id: o.id, n: o.n });
    }
  }
  return out;
}

/**
 * Способы применить умение: само по себе, а если ядро спрашивает, чем именно (число знамения, вариант), — каждый ответ
 * отдельно. Раньше такой вопрос считался отказом, и Знамение до броска в лотке не предлагалось вовсе.
 * «На кого?» — на себя: бросок свой.
 * @param {any} jj журнал @param {any} cmd @param {any} rules
 * @returns {Array<{cmd: any, r: any, tag?: string, word?: string}>}
 */
export function actWays(jj, cmd, rules) {
  const r = play(jj, cmd, rules, {});
  if (!r.no) return [{ cmd, r }];
  const need = r.no.code === 'need' ? r.no.need : undefined;
  if (!need?.field || !Array.isArray(need.from)) return [];
  if (need.field === 'self') {
    const c2 = { ...cmd, opts: { ...(cmd.opts || {}), self: true } };
    const r2 = play(jj, c2, rules, {});
    return r2.no ? [] : [{ cmd: c2, r: r2 }];
  }
  /** @type {Array<{cmd: any, r: any, tag?: string, word?: string}>} */
  const out = [];
  for (const v of need.from.slice(0, 8)) {
    const id = v && typeof v === 'object' ? v.id : v;
    const c2 = { ...cmd, opts: { ...(cmd.opts || {}), [need.field]: id } };
    const r2 = play(jj, c2, rules, {});
    if (!r2.no) out.push({ cmd: c2, r: r2, tag: String(id), word: String((v && typeof v === 'object' ? v.n : need.words?.[String(v)]) ?? v) });
  }
  return out;
}

/** Описание кости «потрачу сам»: дар (что он делает с вами) или заклинание. @param {any} rules @param {any} a */
function giftOrSpellText(rules, a) {
  const g = a.gift ? /** @type {any} */ (GIFTS)[a.gift] : undefined;
  if (g) return g.note.charAt(0).toUpperCase() + g.note.slice(1) + '.';
  const sp = rules.spells?.get?.(a.spell || a.id);
  if (sp?.note) return sp.note.charAt(0).toUpperCase() + sp.note.slice(1) + '.';
  return rules.acts?.get?.(a.id)?.a?.note || '';
}

/** Кости строкой: «2к6 + 3». @param {any} e событие броска */
const diceLine = (e) => {
  /** @type {Map<number, number>} */
  const by = new Map();
  for (const d of e.dice || []) by.set(d.d ?? d.f ?? d, (by.get(d.d ?? d.f ?? d) || 0) + 1);
  const parts = [...by].map(([f, n]) => `${n}к${f}`);
  if (e.mod) parts.push(String(Math.abs(e.mod)));
  return parts.join(e.mod < 0 && parts.length > 1 ? ' − ' : ' + ') || '0';
};

/** Заметка умения предложением. @param {string|undefined} n */
const noteLine = (n) => (n ? `${n[0].toUpperCase()}${n.slice(1)}${/[.!?]$/.test(n) ? '' : '.'}` : '');

/**
 * Урон после попадания в лотке (Алексей 2026-12-19: «после того, как я нажимаю, что попал, тут же в этом же лотке всё
 * подготавливается под бросок урона: что кидается, почему, могу ли я что-то использовать»). Что кидается — из пробы ядра
 * (та же команда урона), что можно добавить — ответ offers на my-hit (кары, Скрытая атака, приёмы), каждое примеряется:
 * цена — то, что реально спишет «Применить». Применить = бросок урона заново с добавкой (patch.add, sheet.js redoRoll).
 * @param {any} rules @param {any} spec @param {any} q @param {any} sh0
 */
function dmgModel(rules, spec, q, sh0) {
  const hero = spec.base.hero;
  const cmd0 = spec.cmd;
  const onKeys = new Set(spec.on.map((/** @type {any} */ x) => x.key));
  const adds0 = [...(cmd0.add || []), ...spec.on.flatMap((/** @type {any} */ x) => x.patch?.add || [])];
  const cur = withOn(cmd0, spec.on);
  const r0 = play(spec.base, cur, rules, {});
  const crit = cmd0.mode === 'crit';
  const o = offers(hero, { t: 'my-hit', with: cmd0.with, crit, ...(cmd0.foe ? { foe: cmd0.foe } : {}) }, rules);
  const wName = q.attack?.n || q.attack?.name || '';
  /** @type {string[]} что кидается: строка на бросок */
  const lines = [];
  if (!r0.no) {
    // Снаряд хаоса: вид урона решают сами кубики, а здесь они брошены понарошку — настоящий вид покажет бросок
    const byDice = !!r0.out?.chaos;
    for (const e of (r0.events || []).filter((/** @type {any} */ x) => x.t === 'roll' && !x.re)) {
      const kind = byDice ? '· вид урона решат к8' : (e.tags || []).map((/** @type {string} */ t) => dmgW(t)).filter(Boolean).join(', ');
      lines.push(`${diceLine(e)}${kind ? ' ' + kind : ''}`);
    }
  }
  /** @type {string[]} почему так: что уже в броске само */
  const why = [];
  if (crit) why.push('крит: кости урона удвоены');
  for (const x of o.list) if (x.auto && x.can) why.push(x.n);
  for (const p of o.plus || []) why.push(`${p.n} +${p.v}`);
  if (cur.power) why.push('−5 к атаке, +10 к урону');
  /** @type {BoostItem[]} */
  const items = [];
  /** @type {{n: string, no: string}[]} нельзя сейчас — с причиной */
  const nope = [];
  const sh1 = r0.no ? sh0 : derive(r0.journal.hero, rules);
  const done = new Set(adds0.map((/** @type {any} */ c) => JSON.stringify(c)));
  for (const x of o.list.flatMap((/** @type {any} */ v) => byType(v, rules))) {
    if (x.auto || nextBlow(rules, x.id) || onKeys.has('add:' + x.id) || done.has(JSON.stringify(x.cmd))) continue;
    if (!x.can) { if (x.no?.n) nope.push({ n: x.n, no: x.no.n }); continue; }
    const r1 = play(spec.base, { ...cur, add: [...adds0, x.cmd] }, rules, {});
    if (r1.no) { nope.push({ n: x.n, no: r1.no.n }); continue; }
    // кара 2024 года — заклинание, наложенное этим попаданием; остальное — умения
    const id = x.cmd?.spell || x.cmd?.act || x.id;
    const def = (x.cmd?.spell ? rules.spells?.get?.(id) : rules.acts?.get?.(id)?.a || rules.spells?.get?.(id)) || {};
    const t = x.cmd?.spell ? textsOf(rules).spell(id) : textsOf(rules).act({ id });
    // вопли ранят другого врага: сразу видно, кому урон
    const cry = wailWords(sh0, id);
    // костей на этом уровне ещё нет («Изгоняющая стрела» до 18): «+0» не пишем
    const dice = (x.dmg || []).filter((/** @type {any} */ d) => String(d.d) !== '0');
    const whatOf = (/** @type {any[]} */ list) => [list.length ? list.map((/** @type {any} */ d) => `+${String(d.d).replace(/^1d/, 'к').replace(/(\d+)d/, '$1к')} ${dmgW(d.t)}`.trim()).join(', ') : '', x.save ? 'цель делает спасбросок' : ''].filter(Boolean).join(' · ');
    const what = whatOf(dice);
    const costBy = (/** @type {any} */ r) => costOf({ cost: x.cost || def.cost }, sh1, derive(r.journal.hero, rules), r0.no ? hero : r0.journal.hero, r.journal.hero, id);
    items.push({
      key: 'add:' + x.id,
      n: x.n,
      what: cry?.what || what || addWord(def, x),
      cost: costBy(r1),
      text: cry?.text || [x.ask?.length ? `Только если ${x.ask.join('; ')}.` : '', t ? sayLines(t).join('\n') : noteLine(x.note || def.note)].filter(Boolean).join('\n'),
      patch: { add: [x.cmd] },
      // к кубикам ничего не прибавило — в окне броска ему сыграть нечем, своя сцена ждёт плитку (live/deed.js)
      ...(dice.length || cry ? {} : { mute: true }),
      // ячейкой какого круга: кубиков больше у старшей — считает ядро, когда круг выбрали
      ...(x.slots?.length > 1 ? {
        slots: x.slots,
        slotAt: (/** @type {number} */ s) => {
          const add = slotTo(x.cmd, s);
          const r = play(spec.base, { ...cur, mode: 'dmg', add: [...adds0, add] }, rules, {});
          const mine = r.no ? [] : (r.out?.adds || []).filter((/** @type {any} */ y) => y.act === id || def.eff?.acts?.some((/** @type {any} */ a) => a.id === y.act)).flatMap((/** @type {any} */ y) => y.rolls);
          const rolls = r.no ? [] : (r.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && mine.includes(e.id));
          return { what: whatOf(rolls.map((/** @type {any} */ e) => ({ d: `${e.dice.length}d${e.dice[0]?.d}`, t: e.tags?.[0] }))) || what, cost: r.no ? [] : costBy(r), patch: { add: [add] } };
        },
      } : {}),
      // платят безделушкой души: какой, отметит игрок
      ...(def.pay?.some((/** @type {any} */ p) => p.res === SOULS) ? { souls: { names: soulsOf(hero, sh0), src: sh0.res[SOULS]?.src } } : {}),
    });
  }
  // Усиленное и Преобразованное заклинание к урону атаки заклинанием (луч попал): выбирают, когда бросают урон — до броска
  if (q.attack?.kind === 'spell') {
    for (const mm of ['empowered', 'transmuted']) {
      if ((cur.meta || []).includes(mm) || [...onKeys].some((k) => k === 'meta:' + mm || k.startsWith(`meta:${mm}:`))) continue;
      items.push(...metaItem(rules, spec.base, cur, sh0, r0, 'mm-' + mm, { meta: [mm] }, nope));
    }
  }
  // Дикий атакующий: раз в ход кости урона оружия дважды, берётся лучшее
  if (q.attack?.savage && !cur.savage && !onKeys.has('savage')) {
    items.push({ key: 'savage', n: 'Дикий атакующий', what: 'кости оружия дважды, лучшее', text: 'Перебросить кости урона оружия и взять лучший результат. Раз в ход.', patch: { savage: true } });
  }
  items.push(...inspDmg(sh0, spec, r0));
  return { kind: 'dmg', q, items, asks: [], no: new Set(), on: spec.on, adv: 0, eff: 0, by: [], armed: [], active: [], activeSrc: [], after: [], afterInfo: [], rules, sheet: sh0, lines, why, nope, wName, crit };
}

/**
 * Добавка к урону, чей вид выбирает игрок («Божественный удар» домена Природы: холод, огонь или электричество): каждый вид
 * своим пунктом. Вид уже назван или он один — пункт один.
 * @param {any} x пункт из offers @param {any} rules @returns {any[]}
 */
function byType(x, rules) {
  const kinds = x.can && x.cmd?.act && !x.cmd.opts?.type ? (rules.acts?.get?.(x.cmd.act)?.a?.dmg || []).find((/** @type {any} */ d) => Array.isArray(d.t))?.t : null;
  if (!kinds || x.auto || (x.dmg || []).some((/** @type {any} */ d) => typeof d.t === 'string')) return [x];
  return kinds.map((/** @type {string} */ t) => ({ ...x, id: `${x.id}:${t}`, n: `${x.n}: ${dmgW(t)}`, dmg: x.dmg?.map((/** @type {any} */ d) => ({ ...d, t })), cmd: { ...x.cmd, opts: { ...x.cmd.opts, type: t } } }));
}

/** Изменения заклинания, которые меняют его бросок урона: перебросить кости (Усиленное), урон по максимуму (Перегрузка),
 * другой вид урона (Преобразованное). */
const DMG_ALTER = new Set(['dmg.reroll', 'dmg.max', 'dmg.type']);

/**
 * Пункт «изменить урон заклинания» (метамагия или умение «к заклинанию»), примеренный на копии: цена — что реально
 * спишет «Применить». Не подходит к этому заклинанию — молча нет; подходит, но нельзя сейчас — в «Сейчас нельзя».
 * @param {any} rules @param {any} base журнал до броска @param {any} cur команда с уже применённым @param {any} sh0
 * @param {any} r0 проба без пункта @param {string} id умение (mm-empowered, overchannel) @param {any} patch @param {{n: string, no: string}[]} nope
 * Вопрос ядра «каким станет урон» (Преобразованное заклинание) — каждый ответ своим пунктом: «в холод», «в звук».
 * @returns {BoostItem[]}
 */
function metaItem(rules, base, cur, sh0, r0, id, patch, nope) {
  const view = (sh0.acts || []).find((/** @type {any} */ a) => a.id === id);
  const def = rules.acts?.get?.(id)?.a;
  if (!view || !def) return [];
  const n = def.n || view.src?.n || id;
  const r1 = play(base, withOn(cur, [{ patch }]), rules, {});
  if (r1.no) {
    // новый вид урона: у заклинания — в opts.to, у урона атаки — в команде
    if (r1.no.code === 'need' && r1.no.need?.field === 'to' && !patch.to && !patch.opts?.to) {
      return (r1.no.need.from || []).flatMap((/** @type {string} */ to) => metaItem(rules, base, cur, sh0, r0, id, cur.t === 'cast' ? { ...patch, opts: { ...(patch.opts || {}), to } } : { ...patch, to }, nope));
    }
    if (!['meta-if', 'meta-atk', 'with-if', 'none', 'meta-one', 'meta-dmg'].includes(r1.no.code)) nope.push({ n, no: r1.no.n });
    return [];
  }
  const alter = (def.alter || []).find((/** @type {any} */ a) => DMG_ALTER.has(a.k));
  const t = textsOf(rules).act(view);
  const h0 = r0.no ? base.hero : r0.journal.hero;
  const to = patch.to || patch.opts?.to;
  const toW = to ? dmgW(to) : '';
  // Усиленное заклинание на следующем луче: заплачено один раз, костей осталось столько
  const emp = alter?.k === 'dmg.reroll' && cur.t === 'attack' && cur.from > 0 ? base.hero.state?.emp : null;
  const left = emp && emp.spell === cur.with ? emp.left : 0;
  return [{
    key: (patch.meta ? 'meta:' : 'with:') + (patch.meta?.[0] || id) + (to ? ':' + to : ''), n: to ? `${n}: ${toW}` : n,
    what: alter?.k === 'dmg.max' ? 'урон по максимуму' : alter?.k === 'dmg.type' ? `вид урона станет: ${toW}` : left ? `уже оплачено, осталось костей: ${left}` : 'перебросить кубики урона',
    cost: costOf({ cost: def.cost }, derive(h0, rules), derive(r1.journal.hero, rules), h0, r1.journal.hero, view.res || id),
    text: t ? sayLines(t).join('\n') : def.note || '',
    osrc: view.src,
    patch,
    ...(to ? { tile: { kind: 'basic', id: id + ':' + to, n: `${n}: ${toW}`, lvl: 0, cost: '', gist: '', res: null, spent: false, dmg: to } } : {}),
    // кости выбирает игрок, нажимая на них (Усиленное заклинание): сколько можно и чей это урон
    ...(alter?.k === 'dmg.reroll' && r1.out?.empowered ? { pick: { max: r1.out.empowered.max, of: cur.id || cur.act || cur.with } } : {}),
  }];
}

/**
 * Урон заклинания без броска атаки (Огненный шар, Волшебная стрела, Громовая волна): что кидается и почему, что можно
 * изменить до броска — метамагия и умения «к заклинанию», меняющие урон (Усиленное, Перегрузка), — и что предложит
 * себя после броска (Всплеск мощи, Разрушительный гнев). Применить = заклинание заново с этим (sheet.js redoRoll).
 * @param {any} rules @param {any} spec @param {any} q @param {any} sh0
 */
function spellDmgModel(rules, spec, q, sh0) {
  const rec = rules.spells.get(q.spell);
  const onKeys = new Set(spec.on.map((/** @type {any} */ x) => x.key));
  const cur = withOn(spec.cmd, spec.on);
  const r0 = play(spec.base, cur, rules, {});
  const rolls = r0.no ? [] : (r0.events || []).filter((/** @type {any} */ x) => x.t === 'roll' && x.kind === 'dmg' && !x.re);
  /** @type {string[]} */
  const lines = [];
  for (const e of rolls) {
    const kind = (e.tags || []).map((/** @type {string} */ t) => dmgW(t)).filter(Boolean).join(', ');
    lines.push(`${diceLine(e)}${kind ? ' ' + kind : ''}`);
  }
  const c0 = r0.no ? {} : r0.out?.cast || {};
  /** @type {string[]} */
  const why = [];
  if (c0.max) why.push('урон по максимуму');
  if (!r0.no && r0.out?.swap) why.push(`вид урона: ${dmgW(r0.out.swap.to)} вместо «${dmgW(r0.out.swap.from)}»`);
  for (const id of c0.auto || []) why.push(rules.acts?.get?.(id)?.a?.n || id);
  /** @type {BoostItem[]} */
  const items = [];
  /** @type {{n: string, no: string}[]} */
  const nope = [];
  const seen = new Set();
  for (const v of sh0.acts || []) {
    const def = rules.acts?.get?.(v.id)?.a;
    if (q.act && v.id !== 'mm-empowered') continue;
    if (seen.has(v.id) || !(def?.alter || []).some((/** @type {any} */ a) => DMG_ALTER.has(a.k))) continue;
    seen.add(v.id);
    const meta = v.id.startsWith('mm-');
    if (!meta && !/** @type {string[]} */ ([]).concat(def.when || []).includes('cast')) continue;
    const key = meta ? v.id.slice(3) : v.id;
    const k0 = (meta ? 'meta:' : 'with:') + key;
    if ([...onKeys].some((k) => k === k0 || k.startsWith(k0 + ':')) || (meta ? cur.meta || [] : cur.opts?.with || []).includes(key)) continue;
    // «по максимуму» (Перегрузка) решают, накладывая: переключатель уже стоит на карточке заклинания, и окно второго не рисует (ОЩ-92)
    const card = !meta && def.alter.some((/** @type {any} */ x) => x.k === 'dmg.max');
    items.push(...metaItem(rules, spec.base, cur, sh0, r0, v.id, meta ? { meta: [key] } : { opts: { with: [v.id] } }, nope).map((x) => (card ? { ...x, card } : x)));
  }
  // после броска: умения, которые меняют уже брошенный урон заклинания — только назвать, кнопка будет под итогом
  /** @type {Array<{n: string, cost: string, text: string, src?: any}>} */
  const afterInfo = [];
  if (!r0.no && rolls.length && !q.act) {
    const sh1 = derive(r0.journal.hero, rules);
    for (const o of offers(r0.journal.hero, { t: 'my-dmg', rolls: rolls.map((/** @type {any} */ e) => e.id), spell: q.spell, ...(c0.cls ? { cls: c0.cls } : {}), ...(c0.slot ? { slot: c0.slot } : {}) }, rules).list) {
      if (o.auto || (!o.can && !o.need && o.no?.code !== 'need') || afterInfo.some((x) => x.n === o.n)) continue;
      const def = rules.acts?.get?.(o.id)?.a;
      const view = (sh1.acts || []).find((/** @type {any} */ a) => a.id === o.id);
      const t = view ? textsOf(rules).act(view) : undefined;
      afterInfo.push({ n: o.n, cost: payWords(def, sh1, view?.res || o.id).join(', '), text: t ? [liftText({ sheet: sh1, rules }, view), t.f || t.s, t.up].filter(Boolean).join('\n') : def?.note || '', src: view?.src });
    }
  }
  items.push(...inspDmg(sh0, spec, r0));
  return { kind: 'dmg', q, items, asks: [], no: new Set(), on: spec.on, adv: 0, eff: 0, by: [], armed: [], active: [], activeSrc: [], after: afterInfo.map((x) => x.n), afterInfo, rules, sheet: sh0, lines, why, nope, wName: rec?.n || '', crit: false, spell: true };
}

/** Вид урона словом (словарь), «колющий». @param {string} t */
const dmgW = (t) => (/** @type {any} */ (DAMAGE)[t] || '').toLowerCase();

const ECON = /** @type {Record<string, string>} */ ({ action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' });

/**
 * Что потратит умение: ход (действие, бонусное, реакция) и всё, что проба реально списала —
 * использования, очки, ячейки, заряды, сами вещи (зелье, свиток), хиты, кости хитов.
 * Считается по разнице «до» и «после» пробы, поэтому совпадает с тем, что спишет «Применить».
 * @param {any} def @param {any} sh @param {any} sh2 @param {any} h @param {any} h2 @param {string} own ресурс самого умения
 * @returns {string[]}
 */
export function costOf(def, sh, sh2, h, h2, own) {
  /** @type {string[]} */
  const out = [];
  if (ECON[def.cost]) out.push(ECON[def.cost]);
  for (const [id, r] of Object.entries(sh.res || {})) {
    const d = (/** @type {any} */ (r).left ?? 0) - (sh2.res?.[id]?.left ?? 0);
    if (!(d > 0)) continue;
    const rr = /** @type {any} */ (r);
    if (id === own) out.push(`${d} ${plural(d, 'использование', 'использования', 'использований')}`);
    else out.push(`${d} · ${rr.n || id}`);
  }
  const lv = (/** @type {any} */ s) => (s.slots || []).map((/** @type {any} */ x) => x.left);
  const s0 = lv(sh), s1 = lv(sh2);
  (sh.slots || []).forEach((/** @type {any} */ x, /** @type {number} */ k) => {
    const d = s0[k] - (s1[k] ?? 0);
    if (d > 0) out.push(`${d > 1 ? d + ' ' : ''}${plural(d, 'ячейка', 'ячейки', 'ячеек')} ${roman(x.lvl)} круга`);
  });
  for (const [uid, c] of Object.entries(sh.charges || {})) {
    const d = (/** @type {any} */ (c).left ?? 0) - (sh2.charges?.[uid]?.left ?? 0);
    if (d > 0) out.push(`${d} ${plural(d, 'заряд', 'заряда', 'зарядов')}`);
  }
  const bag = (/** @type {any} */ x) => new Map((x.bag?.items || []).map((/** @type {any} */ i) => [i.uid, i.n ?? 1]));
  const b0 = bag(h), b1 = bag(h2);
  for (const [uid, n] of b0) {
    const d = n - (b1.get(uid) ?? 0);
    if (d > 0) out.push(`вещь расходуется${b1.has(uid) ? `, останется ${b1.get(uid)}` : ', это последняя'}`);
  }
  const hp = (h.state?.hp?.cur ?? 0) - (h2.state?.hp?.cur ?? 0);
  if (hp > 0) out.push(`${hp} ${plural(hp, 'хит', 'хита', 'хитов')}`);
  return [...new Set(out)];
}

/**
 * Цена по описанию умения (без пробы): для того, что предложит себя после броска.
 * @param {any} def @param {any} sh @param {string} own @returns {string[]}
 */
export function payWords(def, sh, own) {
  if (!def) return [];
  /** @type {string[]} */
  const out = [];
  if (ECON[def.cost]) out.push(ECON[def.cost]);
  if (sh.res?.[def.res || own]?.max !== undefined) out.push('1 использование');
  for (const p of def.pay || []) {
    const n = typeof p.n === 'number' ? p.n : typeof p.charges === 'number' ? p.charges : typeof p.hp === 'number' ? p.hp : undefined;
    if (p.soft || p.gain) continue;
    if (p.res && !Array.isArray(p.res)) {
      const r = sh.res?.[p.res] ?? sh.res?.[p.also];
      if (r?.free) continue;
      out.push(`${n ?? ''}${n !== undefined ? ' · ' : ''}${r?.n || p.res}`);
    } else if (p.slot !== undefined) out.push(p.slot === 'any' ? 'ячейка' : `ячейка ${roman(p.slot)} круга`);
    else if (p.charges !== undefined) out.push(n !== undefined ? `${n} ${plural(n, 'заряд', 'заряда', 'зарядов')}` : 'заряды');
    else if (p.item !== undefined) out.push('вещь расходуется');
    else if (p.gp !== undefined) out.push(`${p.gp} зм`);
    else if (p.hd !== undefined) out.push('кость хитов');
    else if (p.hp !== undefined) out.push(n !== undefined ? `${n} ${plural(n, 'хит', 'хита', 'хитов')}` : 'хиты');
  }
  return [...new Set(out)];
}

/** Что умение меняет в броске, коротко. @param {any} a было @param {any} b стало */
function whatOf(a, b) {
  const out = [];
  if (b.fail && !a.fail) return 'провал без броска';
  if (b.adv > a.adv) out.push(a.adv < 0 && b.why.dis.length < a.why.dis.length ? 'без помехи' : 'преимущество');
  if (b.adv < a.adv) out.push('помеха');
  const was = a.dice.map((/** @type {any} */ d) => d.f);
  for (const d of b.dice) {
    const i = was.indexOf(d.f);
    if (i >= 0) { was.splice(i, 1); continue; }
    const neg = String(d.f).startsWith('-');
    out.push((neg ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
  }
  if (b.min > a.min) out.push(`на к20 не меньше ${b.min}`);
  if (b.luck && !a.luck) out.push('ещё один к20, берётся наибольший');
  if (b.fate && !a.fate) out.push('к20 не бросается: число уже выбрано');
  if (b.mod !== a.mod) out.push(`${b.mod > a.mod ? '+' : '−'}${Math.abs(b.mod - a.mod)}`);
  return out.join(', ') || 'меняет бросок';
}

/**
 * Нарисовать зону под лотком.
 * @param {HTMLElement} zone
 * @param {ReturnType<typeof boostModel>} m  null — бросок не к20
 * @param {{apply: (it: BoostItem) => string|void, drop: (key: string) => string|void, mode: (v: number, o?: {drop?: string[], end?: string[]}) => string|void, again?: () => void,
 *   pick?: (it: BoostItem, go: HTMLButtonElement) => void}} act
 *   pick — пункту нужны выбранные кубики (it.pick): окно включает выбор на стекле и само подписывает кнопку go;
 *   каждый возвращает текст отказа, если не вышло; again — нарисовать зону заново целиком («Назад» из описания)
 */
export function drawBoost(zone, m, act) {
  const again = act.again || (() => drawBoost(zone, m, act));
  if (m) { readLinks(zone, m.rules); ZONE_CTX.set(zone, { rules: m.rules, sheet: m.sheet }); }
  zone.replaceChildren();
  zone.classList.remove('is-desc', 'has-why');
  if (!m) {
    zone.append(el('p', 'tb-calm', 'На этот бросок ничего не влияет'));
    return;
  }
  const out = el('p', 'tb-no');
  out.setAttribute('aria-live', 'polite');
  if ((/** @type {any} */ (m)).kind === 'dmg') { drawDmg(); return; }
  // режим от мастера — та же деталь, что в левой шторке (kit.js). Горит то, каким бросок пойдёт на самом деле (слово
  // мастера вместе с применёнными умениями); режим дало умение — его имя под словом. Выбрал другой режим или погасил
  // горящий — умение, которое ему мешает, снимается (использование вернётся).
  const eff = m.eff ?? m.adv;
  const mode = m.ray ? advSwitch({ on: m.adv, by: [] }, (v) => { const no = act.mode(v, {}); if (no) say(no); }) : advSwitch({ on: eff, by: eff && m.adv !== eff ? m.by : [] }, (v) => {
    const clash = (/** @type {number|undefined} */ d) => !!d && d !== v;
    const drop = m.on.filter((it) => clash(it.dir)).map((it) => it.key);
    const end = (m.armed || []).filter((a) => clash(a.dir)).map((a) => a.id);
    const no = act.mode(v, { drop, end });
    if (no) say(no);
  });
  zone.append(el('p', 'tb-mode-l', m.ray ? (m.twin ? 'Мастер сказал про эту цель' : 'Мастер сказал про этот луч') : 'Мастер сказал'), mode);
  if (m.ray) {
    if (m.kept) zone.append(el('p', 'tb-calm ray-kept', m.twin ? 'Осталось от прошлой цели. К этой не относится? Нажмите ещё раз, чтобы снять.' : 'Осталось от прошлого луча. Этот летит в другую цель? Нажмите ещё раз, чтобы снять.'));
    if (m.both) zone.append(el('p', 'ray-say', 'Преимущество и помеха гасят друг друга: обычный бросок'));
    else if (m.twice) zone.append(el('p', 'tb-calm', m.twice));
  }

  // вопросы «Да / Нет»: сначала те, на которые уже ответили «Да» (бросок идёт с ними), потом новые
  const asksOn = m.on.filter((it) => it.ask);
  const asksNew = (m.asks || []).filter((it) => !m.no?.has(it.key));
  if (asksOn.length || asksNew.length) {
    const box = el('div', 'tb-asks');
    for (const it of [...asksOn, ...asksNew]) box.append(askRow(it, asksOn.includes(it)));
    zone.append(box);
  }

  const list = markPlace(el('div', 'tb-list'), 'tray.before');
  for (const it of m.on) if (!it.hide && !it.ask) list.append(card(it, true));
  for (const it of m.items) list.append(card(it, false));
  if (list.children.length) zone.append(list);
  else if (!asksOn.length && !asksNew.length && !m.twice) zone.append(el('p', 'tb-calm', 'Умений и вещей, которые меняют этот бросок, сейчас нет'));
  const mine = new Set(m.on.map((x) => x.n));
  const active = (m.activeSrc || []).filter((x) => !mine.has(x.n || x.id));
  if (active.length) {
    // источники нажимаются: описание здесь же, в зоне лотка (Алексей 2026-12-18)
    const p = el('p', 'tb-note src-of');
    p.append('Уже в броске: ', srcLinks(ZONE_CTX.get(zone) || { rules: m.rules }, active));
    zone.append(p);
  }
  // что предложит себя после броска — отдельной тихой ячейкой (затемнённая, пунктир — как пассивные заклинания)
  // строка нажимается: описание прямо в зоне лотка, «Назад» сюда же
  if (m.after.length) zone.append(afterBox(m.afterInfo || m.after.map((x) => ({ n: x, cost: '', text: '', src: undefined }))));
  zone.append(out);
  wholeWords(zone);

  /** @param {string} t */
  function say(t) { out.textContent = t; }

  /** Урон после попадания: что кидается и почему, что можно добавить (применённое сверху), чего нельзя и почему. */
  function drawDmg() {
    const dm = /** @type {any} */ (m);
    const head = el('div', 'tb-dmg');
    head.append(el('p', 'tb-mode-l', dm.crit ? 'Бросок урона крита' : 'Бросок урона'));
    const what = el('p', 'tb-dmg-what');
    what.append(el('b', '', dm.lines.join(' + ') || '—'));
    if (dm.wName) what.append(el('span', '', ` · ${dm.wName}`));
    head.append(what);
    if (dm.why.length) head.append(el('p', 'tb-note', 'Уже в броске: ' + dm.why.join(', ')));
    zone.append(head);
    const list = markPlace(el('div', 'tb-list'), 'tray.before');
    for (const it of dm.on) if (!it.hide) list.append(card(it, true));
    for (const it of dm.items) list.append(card(it, false));
    if (list.children.length) {
      zone.append(el('p', 'tb-mode-l', dm.spell ? 'Можно изменить урон' : 'Можно добавить к урону'), list);
    } else zone.append(el('p', 'tb-calm', dm.spell ? 'Изменить этот урон сейчас нечем' : 'Добавить к этому урону сейчас нечего'));
    if (dm.nope.length) {
      const box = el('div', 'tb-after');
      box.append(el('p', 'tb-after-h', 'Сейчас нельзя'));
      for (const x of dm.nope) {
        box.append(workRow(x.n, x.no, []));
      }
      zone.append(box);
    }
    if (dm.afterInfo?.length) zone.append(afterBox(dm.afterInfo));
    zone.append(out);
    wholeWords(zone);
  }

  /** Тихая ячейка «После броска можно»: строки нажимаются, описание в зоне лотка. @param {Array<{n: string, cost: string, text: string, src?: any}>} list */
  function afterBox(list) {
    // tb-later: «Бросок на листе» прячет эту ячейку, когда кубики легли — там это уже плитки «Можно ещё»
    const box = el('div', 'tb-after tb-later');
    box.append(el('p', 'tb-after-h', 'После броска можно'));
    for (const a of list) {
      const row = wayTile(a.n, a.cost ? costSay(a.cost) : 'после броска', () => { const c0 = ZONE_CTX.get(zone) || { rules: m?.rules, sheet: m?.sheet }; read(zone, { title: a.n, sub: a.cost ? `после броска · тратит: ${a.cost}` : 'после броска', text: a.text || 'Предложит себя после броска.', origin: a.src ? actOrigin(c0, { src: a.src }, a.n) : undefined, kind: true }, m?.rules); });
      box.append(row);
    }
    return box;
  }

  /** Вопрос лотка: «Против: заклинания?» — Да / Нет. @param {BoostItem} it @param {boolean} on ответили «Да» */
  function askRow(it, on) {
    const w = el('span', 'tb-ask-w');
    // чьё это (Мантия архимага) нажимается: описание вещи или умения в зоне лотка
    if (it.src) w.append(srcLinks(ZONE_CTX.get(zone) || { rules: m?.rules }, [it.src]), `: ${it.what}`);
    else w.textContent = `${it.from || it.n}: ${it.what}`;
    const sw = modeSwitch([{ v: 'yes', n: 'Да' }, { v: 'no', n: 'Нет' }], on ? 'yes' : undefined, (v) => {
      if (v === 'no' && !on) { m?.no?.add(it.key); again(); return; }
      const r = v === 'yes' ? act.apply(it) : act.drop(it.key);
      if (r) say(r);
    }, { label: it.ask || it.n, hide: true, key: 'ask' });
    const row = workRow(it.ask || it.n, w, [sw], 'tb-ask' + (on ? ' is-yes' : ''));
    row.dataset.key = it.key;
    return row;
  }

  /** @param {BoostItem} it @param {boolean} on */
  function card(it, on) {
    const b = trayTile(it, () => desc(it, on), { on });
    return b;
  }

  /** Описание и «Применить» прямо в зоне (лоток остаётся на месте). @param {BoostItem} it @param {boolean} on */
  function desc(it, on) {
    zone.replaceChildren();
    zone.classList.add('is-desc');
    const head = el('div', 'tb-desc-h');
    const gives = el('span', 'tb-desc-w', it.what + (it.left && !on ? ` · осталось ${it.left}` : ''));
    head.append(el('b', 'tb-desc-n', it.n), gives);
    const body = el('div', 'tb-desc-t');
    const costSays = (/** @type {string[]} */ c) => (on ? 'Потрачено: ' : 'Тратит: ') + c.join(', ') + (on ? '. «Отменить» вернёт.' : '.') + (it.back && !on ? ` Вернётся: ${it.back.toLowerCase()}.` : '');
    const price = it.cost?.length ? el('p', 'tb-desc-c', costSays(it.cost)) : null;
    if (price) body.append(price);
    // описание с разметкой: игровые слова нажимаются и открываются здесь же, в зоне лотка (readLinks)
    const ctx0 = ZONE_CTX.get(zone) || { rules: m?.rules, sheet: m?.sheet };
    const og = it.osrc ? originBox(ctx0, actOrigin(ctx0, { src: it.osrc }, it.n), it.n, true) : null;
    if (og) body.append(og);
    markInto(body, String(it.text || ''));
    const row = el('div', 'tb-desc-go');
    const no = el('p', 'tb-no');
    const back = zoneUp(again);
    let one = it;
    const go = (on ? softBtn : deedBtn)(on ? 'Отменить' : it.spend ? 'Добавить' : 'Применить', () => {
      const r = on ? act.drop(it.key) : act.apply(one);
      if (r) no.textContent = r;
    }, 'tb-apply');
    row.append(go);
    // выбор кубиков: дело сразу под названием, описание ниже — кнопка видна без прокрутки
    if (!on && it.pick && act.pick) {
      zone.append(back, head, el('p', 'tb-pick', pickWords(it.pick.max)), row, no, body);
      act.pick(it, /** @type {HTMLButtonElement} */ (go));
    } else {
      const soul = !on && it.souls ? soulPick(it.souls.names, it.souls.src, /** @type {HTMLButtonElement} */ (go), (i) => {
        one = { ...it, patch: { add: (it.patch?.add || []).map((/** @type {any} */ c) => ({ ...c, opts: { ...(c.opts || {}), soul: i } })) } };
      }) : null;
      // ячейкой какого круга платить: кубики и цена в описании меняются сразу
      const cell = !on && it.slots && it.slotAt ? slotSwitch(it.slots, (s) => {
        const x = /** @type {NonNullable<BoostItem['slotAt']>} */ (it.slotAt)(s);
        one = { ...it, ...x };
        gives.textContent = x.what;
        if (price && x.cost.length) price.textContent = costSays(x.cost);
      }) : null;
      // под ценой, внутри прокрутки: на низком экране начало описания остаётся видно
      if (cell) { if (price) price.after(cell); else body.prepend(cell); }
      zone.append(back, head, body, ...(soul ? [soul] : []), no, row);
    }
  }
}

/** Ячейкой какого круга оплатить добавку к попаданию: сначала наименьшая. @param {number[]} slots @param {(slot: number) => void} set */
export const slotSwitch = (slots, set) => modeSwitch(slots.map((s) => ({ v: s, n: `${roman(s)} круг` })), slots[0], set, { label: 'Ячейкой', key: 'slot', cols: Math.min(slots.length, 5) });

/**
 * Зона после броска: что было применено (или ничего).
 * @param {HTMLElement} zone @param {ReturnType<typeof boostModel>} m
 */
export function drawBoostDone(zone, m) {
  zone.replaceChildren();
  zone.classList.remove('is-desc', 'has-why');
  const used = [...(m?.on || []).filter((x) => !x.hide).map((x) => (x.ask ? `${x.from} (${x.ask.replace(/\?$/, '').toLowerCase()})` : x.n)), ...(m && m.adv ? [m.adv > 0 ? 'преимущество от мастера' : 'помеха от мастера'] : [])];
  zone.append(el('p', 'tb-calm', used.length ? `В этом броске: ${used.join(', ')}` : 'Бросок сделан'));
}

/** Шаг назад из описания в окне броска: та же строка «‹ откуда пришли», что у карточек. @param {() => void} onTap @param {string} [from] */
export function zoneUp(onTap, from = 'К броску') {
  const { b, say } = upLine('tb-back', onTap);
  say(from);
  return b;
}

/**
 * Чтение прямо в зоне лотка (лоток лежит поверх шторок, поэтому справка открывается здесь, а не шторкой):
 * прошлый вид откладывается целиком, «Назад» возвращает ровно его. Слова в тексте тоже нажимаются — шаг глубже.
 * @param {HTMLElement} zone @param {{title: string, sub?: string, text: string, ref?: string, origin?: import('./origin.js').Origin, kind?: boolean}} d @param {any} rules
 */
export function read(zone, d, rules) {
  readLinks(zone, rules);
  const from = zone.querySelector(':scope > .tb-desc-h > .tb-desc-n')?.textContent || undefined;
  // это же объяснение уже открыто (второй раз нажали на сумму броска): второй такой же слой не кладём (ЛМ-3)
  const same = `${d.title}|${d.sub || ''}|${d.text}`;
  if (zone.classList.contains('is-desc') && from && OPEN_DESC.get(zone) === same) return;
  const before = OPEN_DESC.get(zone);
  OPEN_DESC.set(zone, same);
  const prev = [...zone.childNodes];
  const wasDesc = zone.classList.contains('is-desc');
  zone.replaceChildren();
  zone.classList.add('is-desc');
  const head = el('div', 'tb-desc-h');
  head.append(el('b', 'tb-desc-n', d.title));
  if (d.sub) head.append(el('span', 'tb-desc-w', d.sub));
  const body = el('div', 'tb-desc-t');
  // откуда это: вид (подпись), цепочка родителей с нажатием, когда получено
  const og = originBox(ZONE_CTX.get(zone) || { rules }, d.origin, d.title, !!d.kind);
  if (og) body.append(og);
  markInto(body, d.text, d.ref ? { self: d.ref } : {});
  const back = zoneUp(() => {
    zone.replaceChildren(...prev);
    zone.classList.toggle('is-desc', wasDesc);
    if (before) OPEN_DESC.set(zone, before); else OPEN_DESC.delete(zone);
  }, from);
  back.classList.add('tb-read-back');
  zone.append(back, head, body);
  zone.scrollTop = 0;
}

/** Какое объяснение сейчас открыто в зоне: название, подпись и слова. @type {WeakMap<HTMLElement, string>} */
const OPEN_DESC = new WeakMap();

/** Лист героя для справки в зоне лотка: источник «own:…» ищется среди умений героя. @type {WeakMap<HTMLElement, {rules: any, sheet: any}>} */
const ZONE_CTX = new WeakMap();

/** Нажатие на слово в тексте зоны: описание открывается в зоне же. @param {HTMLElement} zone @param {any} rules */
function readLinks(zone, rules) {
  if (zone.dataset.read) return;
  zone.dataset.read = '1';
  zone.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc]')) : null;
    if (!t) return;
    e.stopPropagation();
    readLink(zone, t, rules);
  });
}

/**
 * Описание нажатого названия (data-desc) или состояния (data-tip) — в зоне окна бросков, «Назад» возвращает зону как была.
 * Так же открываются названия из шагов окна применения (roll2.js): карточка под окном не трогается.
 * @param {HTMLElement} zone @param {HTMLElement} t нажатый узел @param {any} rules @returns {boolean} нашлось ли описание
 */
export function readLink(zone, t, rules) {
  const ref = t.dataset.tip ? 'cond:' + t.dataset.tip : String(t.dataset.desc);
  const ctx = ZONE_CTX.get(zone) || { rules }, tip = t.dataset.tip ? tipOf(ctx, t.dataset.tip) : undefined;
  const d = descOf(ctx, ref) || (tip ? { title: tip.n, sub: '', text: tip.f } : undefined);
  if (d) read(zone, { title: d.title, sub: d.sub, text: d.text, ref, origin: 'origin' in d ? d.origin : undefined }, rules);
  return !!d;
}

/** к4, +5 — что прибавит умение. @param {any} f */
function rollW(f) {
  const s = String(f ?? '').replace(/(\d*)d(?=\d|\()/g, (_m, n) => `${n === '1' ? '' : n}к`).replace(/\s+/g, ' ').trim();
  return /^\d+$/.test(s) ? `+${s}` : s || 'кость';
}

/**
 * @typedef {object} AfterItem
 * @property {string} key @property {string} n @property {string} what что сделает с броском
 * @property {{id: string, r: any}} [res] запас умения (значками) @property {string[]} cost что потратит
 * @property {string} text описание @property {any} [src] откуда умение (описание «что это и откуда»)
 * @property {any} cmd команда ядру @property {boolean} throw бросает новый кубик (переброс, ещё к20, кость умения)
 * @property {import('./tile.js').Tile} [tile] общая плитка умения (tile.js) @property {string} [way] вариант (число знамения)
 * @property {string} [same] имя без номера луча: пункт к одному из нескольких лучей
 * @property {{n: string, min: number, max: number}} [num] число, которое называет игрок (инициатива союзника): уходит в команду как opts.n
 * @property {() => void} [then] что сделать после применения (ещё одна атака: лоток закрывается, шторка открывает новый бросок)
 */

/**
 * Что можно сделать с уже брошенной проверкой или спасброском, пока лоток открыт (Алексей 2026-12-19): переброс
 * (Упорный, Алмазная душа, Волшебное указание), кость или число к итогу (Проблеск гениальности, Удача Тёмного),
 * ещё к20 (Везунчик), провал стал успехом (Кольцо уклонения), 20 на к20 (Удача плута), Знамение прорицателя.
 * Тот же отбор, что был строкой под броском в шторке (parts.js rerollOffer).
 * После промаха атакой (t 'miss', extra {with, foe}): Мастер дуэлянт, Безошибочная точность, Фокусировка на цели, Самонаводящиеся
 * удары, Странствующая стрела и Охотничья ярость (then — открыть новый бросок атаки).
 * @param {any} ctx лист (sheet.js) @param {string} roll номер броска в журнале @param {'fail-save'|'fail-check'|'miss'|'other-roll'} t
 * @param {Record<string, any>} [extra] @param {() => void} [then]
 * @returns {AfterItem[]}
 */
export function afterItems(ctx, roll, t, extra = {}, then) {
  /** @type {AfterItem[]} */
  const out = [];
  const sh = ctx.sheet;
  for (const o of offers(ctx.hero, { t, roll, ...extra }, ctx.rules).list) {
    // кость, которую тратите сами (Вдохновение барда, Указание, Острые слова): к этому броску, пока мастер не объявил итог
    if (o.kind === 'spend' && o.can) {
      out.push(spendItem(ctx, o));
      continue;
    }
    // кость не помогла (Пси-усиленная сноровка): по правилам она не тратится
    if (o.kind === 'back' && !o.auto) {
      out.push({ key: 'die-back', n: o.n, what: 'проверка всё равно не удалась', cost: [], text: o.note || '', cmd: o.cmd, throw: false });
      continue;
    }
    const spell = o.kind === 'spell';
    const def = o.kind === 'act' || spell ? fixOf(ctx.rules, o) : undefined;
    if ((o.kind !== 'act' && !def) || !o.can) continue;
    const hook = def?.hook;
    const re = hook === 'reroll-fail';
    const next = hook === 'new-attack' && !!then;
    if (!re && !next && !(AFTER_ROLL.has(hook) && o.cmd?.opts?.roll === roll)) continue;
    const rid = (sh.acts || []).find((/** @type {any} */ a) => a.id === o.id)?.res || o.id;
    const rr = sh.res?.[rid];
    const view = (sh.acts || []).find((/** @type {any} */ x) => x.id === o.id);
    const tx = spell ? textsOf(ctx.rules).spell(o.id) : view ? textsOf(ctx.rules).act(view) : undefined;
    // сколько прибавить, называет игрок («Сохранить лицо»: по 1 за союзника): каждое число — свой пункт
    const nums = hook === 'add-to-roll' && o.need?.field === 'n' ? /** @type {number[]} */ (o.need.from) : [undefined];
    const what = next ? 'ещё одна атака, бросок откроется следом'
      : re ? (def?.advReroll ? 'перебросить к20 с преимуществом, берётся лучший' : 'если провал: перебросить к20, берётся новый')
      : hook === 'lucky' ? 'ещё к20, берётся больший'
        : hook === 'roll-pass' ? 'если провал: считать успехом'
          : hook === 'roll-twenty' ? (def?.to ? `на к20 считать ${def.to}` : t === 'miss' ? 'промах станет попаданием' : 'если провал: на к20 считать 20')
            : `прибавить ${rollW(o.roll)}`;
    for (const v of nums) out.push({
      key: v === undefined ? o.id : `${o.id}:${v}`, n: v === undefined ? o.n : `${o.n} +${v}`, what: v === undefined ? what : `прибавить ${v}`, res: rr ? { id: rid, r: rr } : undefined, cost: spell ? payWords({ cost: o.cost, pay: o.slots?.length ? [{ slot: o.slots[0] }] : [] }, sh, rid) : payWords(def, sh, rid),
      text: tx ? [view && liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : def?.note || '', src: view?.src,
      cmd: spell ? o.cmd : re ? { t: 'reroll', roll, via: o.id } : next ? { t: 'use', act: o.id, ...(o.cmd?.opts ? { opts: o.cmd.opts } : {}) } : { t: 'use', ...o.cmd, ...(v === undefined ? {} : { opts: { ...o.cmd?.opts, n: v } }) },
      ...(v === undefined ? {} : { way: String(v) }),
      ...(next ? { then } : {}),
      tile: spell ? tileOf(ctx, { kind: 'spell', rec: def, sp: (sh.spells || []).find((/** @type {any} */ x) => x.id === o.id) }) : view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
      throw: re || hook === 'lucky' || (hook === 'add-to-roll' && /d/.test(String(o.roll ?? ''))),
    });
  }
  return oneItems(ctx, roll).concat(out, initItems(ctx, roll), t === 'miss' ? [] : inspItems(ctx, roll), takeItems(ctx, roll));
}

/**
 * На к20 выпала 1, а у героя тёмный дар: сделать свой спасбросок (act.trial). Это не выбор, поэтому первым в списке;
 * сделали — пункт уходит: спасбросок дара в журнале уже стоит после этого броска.
 * @param {any} ctx @param {string} roll @returns {AfterItem[]}
 */
export function oneItems(ctx, roll) {
  const cap = (/** @type {string} */ s) => s.slice(0, 1).toUpperCase() + s.slice(1);
  const log = ctx.hero.log || [], i = log.findIndex((/** @type {any} */ x) => x.id === roll);
  if (!onOne(log[i])) return [];
  return offers(ctx.hero, { t: 'one' }, ctx.rules).list.filter((/** @type {any} */ o) => o.kind === 'act' && o.can && !log.slice(i + 1).some((/** @type {any} */ e) => e.of === o.id)).map((/** @type {any} */ o) => {
    const view = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === o.id), tr = view?.trial;
    return {
      key: o.id, n: o.n, what: tr ? `выпала 1: спасбросок ${/** @type {any} */ (ABILITY_OF)[tr.ab]}, Сл ${tr.dc}` : 'на к20 выпала 1', cost: [], text: cap(view?.note || o.note || ''), src: view?.src,
      cmd: { t: 'use', act: o.id }, tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined, throw: false,
    };
  });
}

/**
 * Везунчик по книге: «вы сами выбираете, какой из к20 использовать». Лист сразу берёт наибольший; здесь каждый
 * другой к20 этого броска — свой пункт «Взять к20: 7» (бывает нужно, например, при своём броске против атаки).
 * @param {any} ctx @param {string} roll @returns {AfterItem[]}
 */
export function takeItems(ctx, roll) {
  const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
  if (!e?.luck || !(e.dice?.length > 1)) return [];
  /** @type {AfterItem[]} */
  const out = [];
  const seen = new Set([e.nat]);
  e.dice.forEach((/** @type {any} */ d, /** @type {number} */ i) => {
    if (!d.off || seen.has(d.v)) return;
    seen.add(d.v);
    out.push({
      key: `take:${i}:${e.re || 0}`, n: `Взять к20: ${d.v}`, what: `вместо ${e.nat}`, cost: [],
      text: `Везунчик: вы сами выбираете, какой из к20 использовать. Сейчас взят ${e.nat}. Очко удачи уже потрачено, выбор ничего не стоит.`,
      cmd: { t: 'roll.take', roll, die: i }, throw: false,
    });
  });
  return out;
}

/** Добавка, которая к кубикам ничего не прибавляет: что она даёт на самом деле. @param {any} def @param {any} x */
const addWord = (def, x) => (def.grant ? 'ещё одна атака' : def.thp !== undefined ? 'временные хиты вам' : def.heal !== undefined || def.drain ? 'хиты вам' : def.hook === 'contest' ? 'попытка захвата' : x.save ? 'цель делает спасбросок' : 'добавка к попаданию');

/** Что сделать на шаге выбора кубиков. @param {number} max */
const pickWords = (max) => (max === 1 ? 'Нажмите на кубик, который перебросить' : `Нажмите на кубики, которые перебросить: до ${max}`);

/** Одни слова о вдохновении-перебросе у к20 и у урона. */
const INSP_TEXT = 'Кубик бросается заново. Новое число берётся обязательно, даже если оно хуже.';

/**
 * Вдохновение-переброс после броска к20 (правило мастера insp_any или набор правил): каждый лежащий к20 — свой пункт
 * (при преимуществе перебросить можно любой). Бросок призванного вдохновением героя не перебросить. Урон — inspDmg.
 * Алексей 2026-12-24: «вдохновение даёт переброс одного любого кубика без возможности выбрать между ними».
 * @param {any} ctx @param {string} roll @returns {AfterItem[]}
 */
export function inspItems(ctx, roll) {
  if (!ctx.sheet?.inspReroll || !(ctx.sheet.insp > 0)) return [];
  const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
  if (!e || e.sum || e.nat === undefined || !e.dice?.length) return [];
  return e.dice.map((/** @type {any} */ d, /** @type {number} */ i) => ({
    key: `insp:${i}`, n: 'Вдохновение', what: `перебросить ${d.v}`, cost: ['вдохновение'], text: `На к20 выпало ${d.v}. ${INSP_TEXT}`,
    cmd: { t: 'reroll', roll, via: 'insp', die: i }, throw: true,
  }));
}

/**
 * Вдохновение-переброс к урону: один любой кубик, его выбирают на стекле (как у Усиленного заклинания).
 * @param {any} sh лист до броска @param {any} spec @param {any} r0 проба этого урона @returns {BoostItem[]}
 */
function inspDmg(sh, spec, r0) {
  if (!sh.inspReroll || !(sh.insp > 0) || r0.no || spec.on.some((/** @type {any} */ x) => x.key === 'insp-die')) return [];
  const rolls = (r0.events || []).filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg');
  if (!rolls.some((/** @type {any} */ e) => e.dice?.length) || rolls.some((/** @type {any} */ e) => e.sum)) return [];
  return [{ key: 'insp-die', n: 'Вдохновение', what: 'перебросить один кубик', cost: ['вдохновение'], text: INSP_TEXT, pick: { max: 1 } }];
}

/**
 * Инициатива брошена, и сразу после неё можно: поменяться местом в очереди с союзником (Бдительный; число союзника называет
 * игрок здесь же), вдохновить своих (Новобранец Пурпурных Драконов). Окно хода после броска закрывается, поэтому предлагаем тут.
 * @param {any} ctx @param {string} roll @returns {AfterItem[]}
 */
function initItems(ctx, roll) {
  const e = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === roll);
  if (e?.kind !== 'init') return [];
  return offers(ctx.hero, { t: 'init' }, ctx.rules).list.filter((/** @type {any} */ o) => o.kind === 'act' && o.can).map((/** @type {any} */ o) => {
    const swap = ctx.rules.acts.get(o.id)?.a?.hook === 'init-swap';
    const view = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === o.id);
    const tx = view ? textsOf(ctx.rules).act(view) : undefined;
    return {
      key: o.id, n: o.n, what: swap ? 'поменяться местом с союзником' : 'сразу после инициативы', cost: [], src: view?.src, throw: false,
      text: tx?.f || tx?.s || '', cmd: { t: 'use', act: o.id }, ...(swap ? { num: { n: 'Инициатива союзника', min: 1, max: 40 } } : {}),
      tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
    };
  });
}

/**
 * Кость «потрачу сам» пунктом «Можно ещё»: прибавить или вычесть (Острые слова), кость бросает палец.
 * @param {any} ctx @param {any} o предложение offers kind 'spend' @returns {AfterItem}
 */
function spendItem(ctx, o) {
  const neg = String(o.roll ?? '').startsWith('-');
  const f = neg ? String(o.roll).slice(1) : o.roll;
  const view = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === o.id);
  const tx = view ? textsOf(ctx.rules).act(view) : undefined;
  return {
    key: 'spend:' + o.id, n: o.n, what: neg ? `вычесть ${rollW(f).replace(/^\+/, '')}` : `прибавить ${rollW(f)}`, cost: /уйдёт/.test(String(o.note || '')) ? ['уйдёт с этим броском'] : [],
    text: tx ? [liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : o.note || '', src: view?.src,
    cmd: o.cmd, throw: /d/.test(String(o.roll ?? '')),
    tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
  };
}

/**
 * То же для броска атаки, пока мастер не ответил «попал / мимо» (Направляемый удар, Точная атака, Убийца врагов):
 * те же предложения, что были блоком «До ответа мастера можно» в шторке атаки (fight.js hitResult).
 * @param {any} ctx @param {any} ev событие offers {t: 'attack', with, roll, foe?} @returns {AfterItem[]}
 */
export function attackItems(ctx, ev) {
  const sh = ctx.sheet;
  return offers(ctx.hero, ev, ctx.rules).list.filter((/** @type {any} */ x) => x.can && !x.auto && x.cmd?.t).map((/** @type {any} */ x) => {
    if (x.kind === 'spend') return spendItem(ctx, x);
    const def = ctx.rules.acts.get(x.id)?.a;
    const view = (sh.acts || []).find((/** @type {any} */ a) => a.id === x.id);
    const rid = view?.res || x.id;
    const rr = sh.res?.[rid];
    const tx = view ? textsOf(ctx.rules).act(view) : undefined;
    const lucky = def?.hook === 'lucky';
    const what = lucky ? 'ещё к20, берётся больший' : x.roll ? `прибавить ${rollW(x.roll)}` : x.note || 'к этому броску атаки';
    return {
      key: x.id + (x.cmd.slot ? ':' + x.cmd.slot : ''), n: x.n + (x.slots?.length ? `, ячейкой ${roman(x.cmd.slot)} круга` : x.cmd.via === 'pact' ? ', ячейкой договора' : ''), what,
      res: rr ? { id: rid, r: rr } : undefined, cost: payWords(def, sh, rid),
      text: tx ? [liftText(ctx, view), tx.f || tx.s, tx.up].filter(Boolean).join('\n') : def?.note || x.note || '', src: view?.src,
      cmd: x.cmd, throw: lucky || /d/.test(String(x.roll ?? '')),
      tile: view ? tileOf(ctx, { kind: 'act', act: view }) : undefined,
    };
  }).concat(ev.roll ? [...inspItems(ctx, ev.roll), ...takeItems(ctx, ev.roll)] : []);
}

/**
 * «Можно ещё к этому броску» в зоне под лотком, когда кубики легли: карточки как до броска, нажатие — описание
 * и «Применить» здесь же (тап по умению сначала описание). Итог пересчитывает лоток.
 * Ставится наверх зоны, над «Откуда число».
 * @param {HTMLElement} zone @param {AfterItem[]} list @param {(it: AfterItem) => string|undefined} apply текст отказа или ничего
 */
export function drawAfter(zone, list, apply, pick = /** @type {any} */ (null)) {
  if (!list.length) return;
  // всё, что можно применить к броску, — один список. Новые плитки встают в его конец: когда кубик лёг,
  // то, что уже было на панели, не сдвигается
  let grid = /** @type {HTMLElement | null} */ (zone.querySelector('.tb-list'));
  if (!grid) {
    grid = markPlace(el('div', 'tb-list'), 'tray.more');
    const calm = zone.querySelector('.tb-calm');
    if (calm) calm.replaceWith(grid); else zone.append(grid);
  }
  for (const it of list) grid.append(trayTile(it, () => desc(it), { cls: 'tb-more-i' }));
  wholeWords(zone);

  /** Описание и «Применить» прямо в зоне; «Назад» возвращает зону как была. @param {AfterItem} it */
  function desc(it) {
    const prev = [...zone.childNodes];
    const cls = zone.className;
    zone.replaceChildren();
    zone.classList.remove('has-why');
    zone.classList.add('is-desc');
    const head = el('div', 'tb-desc-h');
    head.append(el('b', 'tb-desc-n', it.n), el('span', 'tb-desc-w', it.what));
    const body = el('div', 'tb-desc-t');
    if (it.cost.length) body.append(el('p', 'tb-desc-c', 'Тратит: ' + it.cost.join(', ') + '.'));
    const c0 = ZONE_CTX.get(zone);
    const og = it.src && c0 ? originBox(c0, actOrigin(c0, { src: it.src }, it.n), it.n, true) : null;
    if (og) body.append(og);
    markInto(body, it.text || it.what);
    const no = el('p', 'tb-no');
    const row = el('div', 'tb-desc-go');
    const back = zoneUp(() => {
      zone.replaceChildren(...prev);
      zone.className = cls;
    });
    const num = it.num ? numField(it.num.n) : null;
    const go = deedBtn('Применить', () => {
      if (num && it.num) {
        const v = Number(num.inp.value);
        if (!num.inp.value || v < it.num.min || v > it.num.max) { no.textContent = `Впишите число: ${it.num.n.toLowerCase()}`; num.inp.focus(); return; }
        it = { ...it, cmd: { ...it.cmd, opts: { ...it.cmd.opts, n: v } } };
      }
      const r = apply(it);
      if (r) no.textContent = r;
    }, 'tb-apply');
    if (/** @type {any} */ (it).pick && pick) {
      // кубик выбирают на столе: дело сразу под названием, описание ниже
      const max = /** @type {any} */ (it).pick.max;
      const do1 = deedBtn('Выберите кубик', () => { const r = pick.apply(); if (r) no.textContent = r; }, 'tb-apply');
      row.append(do1);
      zone.append(zoneUp(pick.again), head, el('p', 'tb-pick', pickWords(max)), row, no, body);
      pick.on(it, do1);
      zone.scrollTop = 0;
      return;
    }
    row.append(go);
    // число называют сразу под названием: на низком экране клавиатура закрыла бы его под описанием
    zone.append(back, head, ...(num ? [num.lab] : []), body, no, row);
    zone.scrollTop = 0;
  }
}
