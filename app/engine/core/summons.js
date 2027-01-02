// @ts-check
// Призванные существа (карта механик П1+П2): призыв заклинанием или умением, хиты и состояния призванного,
// его атаки и действия, его ход в бою, приказ, конец вместе с заклинанием.
//
// Правила (PHB 2014, гл. 10 «Использование заклинаний», гл. 9 «Бой»; «Котёл Таши», «Призыв духа …»;
// «Книга игрока», «Призыв животных»): призванный — союзник со своими хитами; уходит на 0 хитов и когда кончается
// заклинание (концентрация, длительность). Ходит по-разному (state.sum[].turn):
//   after-me — сразу после вашего хода (духи «Котла Таши», стальной защитник, гомункул, дух дикого огня);
//   own-init — своя инициатива (Призыв животных, лесных обитателей, элементалей): кнопка «их ход»;
//   my-turn  — в ваш ход (магическая пушка: вы её задействуете).
// Приказ (order): none — слушается сам; bonus | action — без приказа только Уклоняется (стальной защитник,
// гомункул, оживлённые предметы), пушка без приказа ничего не делает.
//
// Ход призванного в бою: state.sum[].on — его ход идёт; used — что потрачено в его ходу; ord — приказ отдан
// в ваш ход; go — приказ действует в его ходу. Вне боя всё свободно, как в остальном ядре.
// Мастер ведёт врагов: попал ли призванный, решает мастер (КД врага ядро не знает), как и у героя.
//
// Особые призванные (state.sum[].kind, волна 2):
//   familiar  — фамильяр (Поиск фамильяра, Дикий спутник друида): сам не атакует; передаёт ваше заклинание с дальностью
//               «касание» своей реакцией (cast opts.by); прячется в карманное измерение (summon.away). С Договором цепи
//               (chain) атакует реакцией, если вы откажетесь от одной своей атаки (summon.order how 'forgo'); с Наделением
//               повелителя цепи (invest) — по приказу бонусным действием в свой ход (how 'bonus').
//   steed     — скакун (Поиск скакуна и высшего скакуна): верхом (summon.ride) ходит в ваш ход и только Рывок, Отход, Уклонение.
//   companion — спутник следопыта: Повелитель зверей PHB (приказ действием; бонус мастерства к цифрам pb; хиты не ниже
//               hpMin; Исключительная дрессировка — бонусным действием Рывок, Отход, Помощь) и Первичный спутник
//               «Котла Таши» (приказ бонусным действием или вместо одной своей атаки). atks — сколько атак по приказу Атака
//               (Звериная ярость: две).
// group — одновременно один из группы (скакун и высший скакун, один фамильяр, один спутник).
//
// Бросок при призыве (summon.roll, «Призыв низших демонов»): к6 по строкам table {lo, hi, cr, n} решает, сколько и какой силы;
// заклинание накладывается без выбора существа, выпавшее лежит в state.sumRoll[via], а кого призвать, игрок выбирает
// следующей командой summon.add (ядро кладёт подсказку в c.out.ask).
// Вне контроля (summon.loose, state.sum[].loose): призванный не слушается приказов.
//   start — сразу (низшие демоны враждебны всем, даже вам);
//   save  — в конце каждого своего хода спасбросок этой характеристикой против Сл ваших заклинаний, успех — вне контроля
//           до конца заклинания (высший демон);
//   conc  — концентрация прервалась раньше срока: вне контроля (элементаль);
//   cmd   — вне контроля по команде summon.loose (дьявол Адского зова: проверка Харизмы против его Проницательности провалена);
//   stay  — сколько вышедший из-под контроля остаётся, если концентрация кончилась раньше срока: '1d6 round', '3d6 min'
//           или 'left' (сколько оставалось заклинанию). Такой призванный free: заклинания уже нет, он уходит по своему left.

import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { beings, kinId } from '../format/kin.js';
import { makeSubst, sumCtx, sumRes } from './mods.js';
import { d20Total, durSecs, durText } from './ctx.js';
import { rollD20 } from './dice.js';
import { foesOf, foeAdv, foeTags, hurtFoe } from './foes.js';
import { breakConc, endAct } from './life.js';
import { lateOf, chargeOf, chargeSay, strikeSay, strikeParts, nowAct } from './strike.js';
import { hardy, poolLeft, poolOf } from './being.js';
import { basicAct } from '../format/basic.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Как ходят призванные и чего стоит приказ (dict.SUMMON_TURNS, SUMMON_ORDERS). */
const TURN_DEFAULT = 'after-me';
const ORDER_DEFAULT = 'none';

/** Состояния, при которых призванный не действует. */
const NO_ACT = ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
/** Помеха на атаку из своих состояний; преимущество — невидимый. */
const ATK_DIS = ['blinded', 'frightened', 'poisoned', 'prone', 'restrained'];

/** Новый uid из занятых: s1, s2 … @param {string[]} have */
function newUid(have) {
  let i = 1;
  while (have.includes(`s${i}`)) i += 1;
  return `s${i}`;
}

/** Подстановка выборов призванного ($spirit-family.res): у каждого свой выбор. @param {Ctx} c @param {any} s */
export function substOf(c, s) {
  /** @type {Map<string, string[]>} */
  const picked = new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]));
  return makeSubst(c.rules, picked).sub;
}

/** Хозяин формул призванного: круг ячейки, класс заклинателя (Сл и атака заклинаний). @param {any} s */
function ownerOf(s) {
  return { kind: 'creature', id: s.id, cls: s.cls, ...(s.ab ? { ab: s.ab } : {}), slot: s.slot };
}

/**
 * Сл спасброска, к которому вынуждает призванный: своя или того, кто призвал. Фамильяр повелителя цепи — всегда по Сл
 * заклинаний колдуна (TCE; ОЩ-30). @param {Ctx} c @param {any} s @param {any} dc
 */
function dcOf(c, s, dc) {
  if (s.invest) return c.num('spell.dc', { ...ownerOf(s), cls: 'warlock' });
  return dc === undefined || dc === 'spell' ? c.num('spell.dc', ownerOf(s)) : numOf(c, s, dc);
}

/** Число по формуле призванного. @param {Ctx} c @param {any} s @param {any} f */
function numOf(c, s, f) {
  if (typeof f === 'number') return f;
  return c.num(substOf(c, s)(f), ownerOf(s), { slot: s.slot ?? 0 });
}

/** Прибавка к каждой проверке и спасброску (prop.every: половина круга ячейки). @param {Ctx} c @param {any} s @param {any} x */
function everyOf(c, s, x) {
  const f = propsOf(x).every;
  return f === undefined ? 0 : numOf(c, s, f);
}

/** Найти призванного. @param {Ctx} c @param {string} uid */
function find(c, uid) {
  const s = (c.st.sum || []).find((/** @type {any} */ x) => x.uid === uid);
  if (!s) c.no('none', 'Такого призванного нет. Он уже ушёл');
  return s;
}

/** Есть ли у героя умение или вариант (Договор цепи, Исключительная дрессировка). @param {Ctx} c @param {string} id */
export function hasFeat(c, id) {
  return (c.sheet().feats || []).some((/** @type {any} */ f) => f.id === id || f.from === id);
}

/** Поля записи призыва, которые призванный уносит с собой. @param {any} sum */
export function summonMeta(sum) {
  /** @type {any} */
  const out = {};
  for (const k of ['kind', 'group', 'pb', 'hpMin', 'atks', 'add', 'hitAdd', 'dmgT']) if (sum[k] !== undefined) out[k] = sum[k];
  return out;
}

/**
 * Общие свойства существа (traits[].prop, dict.CREATURE_PROPS): сопротивление немагическому оружию, сопротивление магии,
 * магическое оружие, стойкость нежити, натиск, взрыв при смерти, кровавое бешенство, раскалённое тело.
 * @param {any} x существо @returns {any}
 */
export function propsOf(x) {
  /** @type {any} */
  const out = {};
  for (const t of x?.traits || []) if (t.prop) Object.assign(out, t.prop);
  return out;
}

/** Счёт «Неутомимого» кабана среди использований существа. */
const HARDY = 'hardy';

/** Срок власти над призванным (Восставший труп — 24 часа; Планарные узы — по кругу ячейки). @param {any} ctrl @param {number} slot */
function ctrlFor(ctrl, slot) {
  if (typeof ctrl === 'string') return ctrl;
  let best;
  let at = -1;
  for (const [k, v] of Object.entries(ctrl || {})) if (slot >= Number(k) && Number(k) > at) [best, at] = [v, Number(k)];
  return best;
}

/** Призванные этим заклинанием, над которыми власть ещё держится (ctrl). @param {Ctx} c @param {string} via */
function ruled(c, via) {
  return (c.st.sum || []).filter((/** @type {any} */ s) => s.via === via && s.ctrl !== undefined);
}

const SIZE_ORDER = Object.keys(D.SIZES);

/** Правило «вне контроля» заклинания или умения, которым призван. @param {Ctx} c @param {string} via */
export function looseRule(c, via) {
  return c.rules.spells.get(via)?.summon?.loose ?? c.rules.acts.get(via)?.a?.summon?.loose;
}

/** Рой: много существ, а не одно, поэтому ни в «любого зверя», ни в облик не годится; зовёт его только та вещь, что сама его называет. @param {any} x */
export const isSwarm = (x) => x.sub === 'swarm';

/** Существа на выбор: вид, подвид, размер и ПО не выше cap. @param {Ctx} c @param {any} sum @param {number} cap */
function fromList(c, sum, cap) {
  const big = sum.from.size !== undefined ? SIZE_ORDER.indexOf(sum.from.size) : SIZE_ORDER.length;
  const types = /** @type {string[]} */ ([]).concat(sum.from.type);
  return beings(c.rules, sum.from)
    .filter((/** @type {any} */ x) => types.includes(x.type) && (sum.from.sub === undefined ? !isSwarm(x) : x.sub === sum.from.sub) && x.cr !== null && x.cr <= cap && SIZE_ORDER.indexOf(x.size) <= big)
    .map((/** @type {any} */ x) => x.id);
}

/** Скорость, которую «Наделение повелителя цепи» даёт фамильяру на выбор. */
const MOVES = ['fly', 'swim'];

/** ПО словами: 0.25 → «1/4». @param {number} cr */
function crWord(cr) {
  return cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
}

// ——— призыв ———

/**
 * Что призывается (до оплаты: если игрок не выбрал существо или выбор существа — отказ need, ничего не тратится).
 * creature — одно существо или список на выбор; from + table — выбор по виду и показателю опасности
 * (Призыв животных: одно ПО 2, два ПО 1, четыре ПО 1/2, восемь ПО 1/4; ×mul от ячейки).
 * n: 'roll' — сколько придёт, решает бросок roll самого умения; 'n' — сколько потрачено (по рою крыс за заряд свирели).
 * by — строки «какое существо и сколько» ({creature, n, min}): Восставший труп (скелет или зомби, 1 + 2 за круг выше 3),
 * Оживление вещей (крошечных и маленьких 10, средних 5 …), Сотворение нежити (вурдалаки и мумии — с круга min).
 * renew — продлить власть над прежними вместо новых (Восставший труп: до 4 + 2 за круг выше 3): спросит, если есть над кем.
 * @param {Ctx} c @param {any} sum запись summon @param {any} opts {creature?, pick?, renew?} @param {any} owner @param {Record<string, number>} more
 * @param {string} [via] чем призван (для продления власти)
 * @returns {{creature:string, n:number, pick?:Record<string,string>, roll?:boolean, renew?:boolean, die?:boolean}}
 */
export function summonPlan(c, sum, opts, owner, more, via) {
  const rules = c.rules;
  // сколько и какой силы — решает бросок после оплаты (summonRoll), кого — следующая команда summon.add
  if (sum.roll) return { creature: '', n: 0, roll: true };
  if (sum.die) return { creature: '', n: 1, die: true };
  // стоит столько, сколько можно (мистическая пушка: одна, с 15 уровня две): новой не поставить, пока прежнюю не убрали (TCE)
  if (sum.max !== undefined && via) {
    const here = (c.st.sum || []).filter((/** @type {any} */ s) => s.via === via), max = c.num(sum.max, owner, more);
    if (here.length >= max) {
      const n = c.rules.creatures.get(here[0].id)?.n;
      c.no('full', max > 1 ? `«${n}»: стоит уже ${here.length}, больше нельзя. Уберите одну из них действием` : `«${n}» уже стоит. Чтобы поставить другую, сначала уберите её действием`, { go: 'summon' });
    }
  }
  if (sum.renew !== undefined && via) {
    const mine = ruled(c, via);
    if (mine.length && opts.renew === undefined) {
      c.no('need', `Поднять новых или продлить власть над прежними (${mine.length})?`, { need: { field: 'renew', n: 'Продлить власть над прежними', from: [false, true] } });
    }
    if (opts.renew === true) {
      if (!mine.length) c.no('none', 'Продлевать некого: сейчас под вашей властью никого нет. Поднимите новых');
      return { creature: '', n: Math.max(0, Math.floor(c.num(sum.renew, owner, more))), renew: true };
    }
  }
  /** @type {any[]|null} */
  // строка by: с круга min; on — формула от призвавшего, строка годится, когда она больше нуля (дрейк растёт с 7 и 15 уровня)
  const rows = sum.by ? sum.by.filter((/** @type {any} */ r) => (r.min ?? 0) <= (more.slot ?? 0) && (r.on === undefined || c.num(r.on, owner, more) > 0)) : null;
  /** @type {string[]|null} */
  let list = rows ? rows.flatMap((/** @type {any} */ r) => /** @type {string[]} */ ([]).concat(r.creature)) : sum.creature ? /** @type {string[]} */ ([]).concat(sum.creature) : null;
  // облики, которые даёт умение героя (Договор цепи: бес, псевдодракон, квазит, спрайт)
  if (list) for (const m of sum.more || []) if (hasFeat(c, m.has)) list = [...list, ...[].concat(m.creature)];
  /** @type {string|undefined} */
  let id = list && list.length === 1 ? list[0] : opts.creature;
  /** @type {any[]} */
  let from = [];
  if (list) from = list;
  else if (sum.from) {
    const cap = sum.from.cr !== undefined ? c.num(sum.from.cr, owner, more) : Math.max(...(sum.table || [{ cr: 30 }]).map((/** @type {any} */ t) => t.cr));
    from = fromList(c, sum, cap);
  }
  const twin = (/** @type {any} */ v) => twinIn(from, v);
  if (!id) c.no('need', 'Кого призвать?', { need: { field: 'creature', n: 'Существо', from } });
  id = /** @type {string} */ (twin(id));
  if (!from.includes(id)) {
    const x = rules.creatures.get(id);
    if (!x) c.no('unknown', 'Такого существа нет в правилах');
    c.no('bad-creature', `«${x.n}» этим заклинанием не призвать. Выберите из списка`, { need: { field: 'creature', n: 'Существо', from } });
  }
  const x = rules.creatures.get(id);
  // 'roll' и 'n' — сколько, станет ясно после броска или оплаты, число подставит use
  let n = sum.n !== undefined && sum.n !== 'roll' && sum.n !== 'n' ? c.num(sum.n, owner, more) : 1;
  if (rows) {
    const row = rows.find((/** @type {any} */ r) => /** @type {string[]} */ ([]).concat(r.creature).includes(id));
    n = Math.floor(c.num(row.n, owner, more));
    // Неживые рабы: «Восставший труп» поднимает ещё одного
    if (via === 'animate-dead' && hasFeat(c, 'undead-thralls')) n++;
    if (n < 1) c.no('bad-creature', `«${x.n}» этой ячейкой не призвать: нужна ячейка выше`);
  }
  if (sum.table) {
    // строка таблицы: самое большое число существ, которым это существо по силам
    const rows = sum.table.filter((/** @type {any} */ t) => (x.cr ?? 0) <= t.cr);
    n = rows.length ? Math.max(...rows.map((/** @type {any} */ t) => t.n)) : 0;
    if (!n) c.no('bad-creature', `«${x.n}» слишком сильный для этого призыва`);
  }
  if (sum.mul !== undefined) n *= c.num(sum.mul, owner, more);
  // «если у вас уже есть фамильяр, новых на одного меньше» (Стая фамильяров)
  if (sum.less) n -= (c.st.sum || []).filter((/** @type {any} */ s) => s.via === sum.less && !s.down).length ? 1 : 0;
  // каждого выбирают отдельно («каждый в облике на ваш выбор»): остальных — по одному вопросу, «такой же» — одним нажатием
  const each = [id];
  if (sum.each) {
    for (let i = 2; i <= n; i++) {
      const v = twin(opts[`creature${i}`]);
      if (v !== 'same' && !from.includes(v)) {
        c.no('need', `«${x.n}» и ещё ${n - i + 1}. ${i === 2 ? 'Кто второй' : i === 3 ? 'Кто третий' : 'Кто следующий'}?`, { need: { field: `creature${i}`, n: 'Существо', from: ['same', ...from], words: { same: `Такой же: ${x.n}`, ...Object.fromEntries(from.map((y) => [y, rules.creatures.get(y)?.n ?? y])) } } });
      }
      each.push(v === 'same' ? id : v);
    }
  }
  // выборы существа (семейство дракона, вид духа): у каждого призыва свои
  /** @type {Record<string,string>} */
  const pick = {};
  for (const ch of x.choose || []) {
    const v = opts.pick?.[ch.id];
    const vals = ch.from?.opts ? ch.from.opts.map((/** @type {any} */ o) => o.id) : null;
    if (vals && !vals.includes(v)) c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: vals } });
    if (!vals && (v === undefined || v === null)) {
      // выбор из списка, который зависит от другого выбора ('$spirit-family.res')
      const sub = makeSubst(rules, new Map(Object.entries(pick).map(([k, w]) => [k, [w]]))).sub;
      const fromList = ch.from?.dmg !== undefined ? sub(ch.from.dmg) : undefined;
      c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: Array.isArray(fromList) ? fromList : [] } });
    }
    pick[ch.id] = v;
  }
  /** @type {{creature:string, n:number, pick?:Record<string,string>, as?:string, move?:string, roll?:boolean, die?:boolean}} */
  const out = { creature: id, n };
  if (new Set(each).size > 1) /** @type {any} */ (out).each = each;
  if (Object.keys(pick).length) out.pick = pick;
  // дух в облике зверя: небожитель, фея или исчадие (у фамильяра — только звериные облики)
  if (sum.as && (sum.kind !== 'familiar' || x.type === 'beast')) {
    const v = sum.as.length === 1 ? sum.as[0] : opts.as;
    if (!sum.as.includes(v)) c.no('need', 'Каким духом он будет?', { need: { field: 'as', n: 'Вид духа', from: sum.as } });
    if (v !== x.type) out.as = v;
  }
  // «Наделение повелителя цепи»: полёт или плавание 40 футов на выбор; одно у него уже есть — прибавится другое
  if (sum.kind === 'familiar' && hasFeat(c, 'investment-of-the-chain-master')) {
    const from = MOVES.filter((k) => (x.speed?.[k] || 0) < 40);
    const v = from.length === 1 ? from[0] : opts.move;
    if (from.length) {
      if (!from.includes(v)) c.no('need', 'Что получит фамильяр: полёт или плавание?', { need: { field: 'move', n: 'Скорость фамильяра', from, words: { fly: 'Полёт 40 футов', swim: 'Плавание 40 футов' } } });
      out.move = v;
    }
  }
  return out;
}

/**
 * Бросок призыва после оплаты (Призыв низших демонов): к6 по таблице — сколько существ и какого ПО. Выпавшее ждёт
 * в state.sumRoll[via], пока игрок не выберет существо командой summon.add; c.out.ask — готовый вопрос для экрана.
 * @param {Ctx} c @param {any} sum @param {string} via @param {any} owner @param {Record<string, number>} more
 * @param {{slot?:number, cls?:string, ab?:string}} meta
 */
export function summonRoll(c, sum, via, owner, more, meta) {
  const e = c.dice(String(sum.roll), { kind: 'summon', of: via });
  const row = (sum.table || []).find((/** @type {any} */ t) => e.total >= t.lo && e.total <= t.hi);
  if (!row) c.no('bad', 'Выпавшего числа нет в таблице заклинания');
  let n = row.n;
  if (sum.mul !== undefined) n *= c.num(sum.mul, owner, more);
  /** @type {any} */
  const got = { d: e.total, cr: row.cr, n };
  if (meta.slot) got.slot = meta.slot;
  if (meta.cls) got.cls = meta.cls;
  c.st.sumRoll = { ...(c.st.sumRoll || {}), [via]: got };
  c.out.ask = {
    n: `Выпало ${e.total}: придут ${n} с показателем опасности не выше ${crWord(row.cr)}. Кого призвать? (по книге выбирает мастер)`,
    need: { field: 'creature', n: 'Существо', from: fromList(c, sum, row.cr) },
    cmd: { t: 'summon.add', via },
  };
  c.dirty();
}

/**
 * Положить призванных в state.sum. Общая дорога для заклинания, умения и команды summon.add.
 * @param {Ctx} c
 * fresh — прежние призванные тем же заклинанием или умением уходят (второй стальной защитник, новый фамильяр).
 * group — одновременно один из группы: прежний уходит (скакун и высший скакун).
 * @param {{creature:string, n?:number, via:string, slot?:number, cls?:string, ab?:string, pick?:Record<string,string>, turn?:string, order?:string, thp?:number, hp?:number, opts?:any, fresh?:boolean, max?:number,
 *   kind?:string, group?:string, as?:string, pb?:boolean, hpMin?:any, atks?:any, add?:any, hitAdd?:any, ctrl?:string}} o
 */
export function putSummons(c, o) {
  const x = c.rules.creatures.get(o.creature);
  if (!x) c.no('unknown', 'Такого существа нет в правилах');
  const st = c.st;
  // max — столько могут стоять вместе (две пушки артиллериста с 15 уровня): уходит только лишний, самый старый
  const same = (c.st.sum || []).filter((/** @type {any} */ s) => s.via === o.via);
  if (o.fresh && (o.max ?? 1) > 1) for (const s of same.slice(0, Math.max(0, same.length + (o.n ?? 1) - /** @type {number} */ (o.max)))) dropOne(c, s.uid, 'gone');
  else if (o.fresh) summonsGone(c, [o.via]);
  if (o.group) for (const s of [...(st.sum || [])]) if (s.group === o.group) dropOne(c, s.uid, 'gone');
  // на место погибшего пришёл новый: прежнего уже не вернуть
  for (const [via, s] of Object.entries(st.fallen || {})) if (via === o.via || (o.group && /** @type {any} */ (s).group === o.group)) forget(c, via);
  st.sum = st.sum || [];
  /** @type {any} */
  const proto = { id: x.id, via: o.via };
  if (o.slot) proto.slot = o.slot;
  if (o.cls) proto.cls = o.cls;
  // заклинание черты: класса у него нет, а характеристика своя (Воинственный фамильяр)
  else if (o.ab) proto.ab = o.ab;
  if (o.pick) proto.pick = o.pick;
  const turn = o.turn ?? TURN_DEFAULT;
  const order = o.order ?? ORDER_DEFAULT;
  if (turn !== TURN_DEFAULT) proto.turn = turn;
  if (order !== ORDER_DEFAULT) proto.order = order;
  if (o.opts) proto.opts = o.opts;
  for (const k of /** @type {const} */ (['kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'add', 'hitAdd', 'dmgT', 'ctrl', 'move'])) if (o[k] !== undefined) proto[k] = o[k];
  if (looseRule(c, o.via)?.start) proto.loose = true;
  if (o.kind === 'familiar') {
    if (hasFeat(c, 'pact-of-the-chain')) proto.chain = true;
    if (hasFeat(c, 'investment-of-the-chain-master')) proto.invest = true;
  }
  let hp = o.hp ?? x.hpAvg;
  if (o.hp !== undefined) proto.hpMax = o.hp;
  if (hp === undefined) {
    try {
      hp = Math.floor(average(substOf(c, proto)(x.hp), c.vars(ownerOf(proto), { slot: proto.slot ?? 0 })));
    } catch {
      hp = 1;
    }
  }
  if (proto.hpMin !== undefined) hp = Math.max(hp, numOf(c, proto, proto.hpMin));
  const more = summonBoost(c, x, o.via, o.as);
  const thp = Math.max(o.thp ?? 0, more.thp ?? 0);
  if (more.hp) {
    hp += more.hp;
    proto.hpMax = hp;
  }
  if (more.dmgAdd) proto.dmgAdd = more.dmgAdd;
  /** @type {string[]} */
  const uids = [];
  for (let i = 0; i < (o.n ?? 1); i++) {
    const uid = newUid(st.sum.map((/** @type {any} */ s) => s.uid));
    const one = { uid, ...structuredClone(proto), hp: { cur: hp, temp: thp } };
    // в бою призванный приходит без своего хода: его ход начнётся по правилу хода. Кто ходит в ваш ход, а ход уже ваш,
    // действует сразу: иначе приказ отдан и оплачен, а кусать нельзя, и «Мой ход» нажать незачем (ПВ-5)
    if (c.fight && st.turn?.me && turnOf(one) === 'my-turn') Object.assign(one, { on: true, used: {} });
    st.sum.push(one);
    uids.push(uid);
    c.emit('summon.in', { uid, creature: x.id });
  }
  c.out.uids = uids;
  c.dirty();
  return uids;
}

/**
 * Чем призванный сильнее от умений героя: Могучий призыватель (друид, Круг Пастыря: +2 хита за каждую кость хитов зверю
 * или фее, призванным заклинанием), Неживые рабы (волшебник, школа Некромантии: нежити, созданной заклинанием некромантии,
 * + уровень волшебника к хитам и бонус мастерства к урону оружием).
 * @param {Ctx} c @param {any} x существо @param {string} via @param {string} [as] вид духа вместо своего @returns {{hp: number, dmgAdd?: string, thp?: number}}
 */
function summonBoost(c, x, via, as) {
  const sp = c.rules.spells.get(c.rules.acts.get(via)?.a?.spell ?? via);
  // Надёжный призыв (школа Вызова): созданное или призванное заклинанием вызова — с 30 временными хитами
  const thp = sp?.school === 'conjuration' && hasFeat(c, 'durable-summons') ? { thp: 30 } : {};
  const one = summonHp(c, x, via, as);
  // «у призванного этим заклинанием хитов больше на…» (Друг-фамильяр)
  const sh = c.sheet();
  const plus = sh.changes.get('sum.hp', sumCtx(c.rules, via), sh.hpOk).reduce((/** @type {number} */ s, /** @type {any} */ e) => s + sh.valueOf(e), 0);
  return { ...one, hp: one.hp + plus, ...thp };
}

/** @param {Ctx} c @param {any} x @param {string} via @param {string} [as] @returns {{hp:number, dmgAdd?:any, thp?:number}} */
function summonHp(c, x, via, as) {
  const by = c.rules.acts.get(via)?.a;
  const sp = c.rules.spells.get(by?.spell ?? by?.summon?.like ?? via);
  const type = as ?? x.type;
  if (sp && (type === 'beast' || type === 'fey') && hasFeat(c, 'mighty-summoner')) {
    const dice = [...String(x.hp).matchAll(/(\d+)d\d+/g)].reduce((s, m) => s + Number(m[1]), 0);
    return { hp: 2 * dice };
  }
  if (sp?.school === 'necromancy' && type === 'undead' && hasFeat(c, 'undead-thralls')) return { hp: c.sheet().levels.wizard ?? 0, dmgAdd: 'pb' };
  return { hp: 0 };
}

/**
 * Призыв заклинанием или умением после оплаты: бросок призыва (низшие демоны), продление власти (Восставший труп)
 * или новые призванные. keep — прежние остаются (поднятая нежить копится); ctrl — срок власти, потом он сам по себе.
 * @param {Ctx} c @param {any} sum @param {any} plan итог summonPlan @param {string} via @param {any} owner @param {Record<string, any>} more
 * @param {{slot?:number, cls?:string, ab?:string}} meta
 */
export function summonCast(c, sum, plan, via, owner, more, meta) {
  if (plan.roll) {
    summonRoll(c, sum, via, owner, more, meta);
    return;
  }
  const slot = more.slot ?? 0;
  if (plan.renew) {
    renewRule(c, via, plan.n, ctrlFor(sum.ctrl, slot));
    return;
  }
  const { each, ...one } = plan;
  if (each) {
    const kinds = /** @type {string[]} */ ([...new Set(each)]);
    kinds.forEach((id, i) => summonCast(c, i ? { ...sum, keep: true } : sum, { ...one, creature: id, n: each.filter((/** @type {string} */ y) => y === id).length, ...(one.as && c.rules.creatures.get(id)?.type !== 'beast' ? { as: undefined } : {}) }, via, owner, more, meta));
    return;
  }
  putSummons(c, {
    ...plan, ...summonMeta(sum), via, slot: meta.slot, cls: meta.cls, ab: meta.ab, turn: sum.turn, order: sum.order, fresh: !sum.keep, max: sum.max !== undefined ? c.num(sum.max, owner, more) : undefined,
    thp: sum.thp !== undefined ? c.num(sum.thp, owner, more) : undefined,
    hp: sum.hp !== undefined ? c.num(sum.hp, owner, more) : undefined,
    ctrl: sum.ctrl !== undefined ? ctrlFor(sum.ctrl, slot) : undefined,
  });
}

/**
 * Продлить власть (Восставший труп: «повторно наложив до конца 24 часов, удерживаешь власть ещё на сутки»): до n призванных
 * этим заклинанием, у кого власть кончается раньше — первыми. @param {Ctx} c @param {string} via @param {number} n @param {string|undefined} ctrl
 */
function renewRule(c, via, n, ctrl) {
  const mine = ruled(c, via).sort((/** @type {any} */ a, /** @type {any} */ b) => (durSecs(a.ctrl) ?? 0) - (durSecs(b.ctrl) ?? 0));
  const take = mine.slice(0, n);
  for (const s of take) s.ctrl = ctrl;
  c.out.renewed = take.map((/** @type {any} */ s) => s.uid);
  if (mine.length > n) c.out.renewLeft = mine.slice(n).map((/** @type {any} */ s) => s.uid);
  c.dirty();
}

/** summon.add {creature, n?, via, slot?, pick?, opts?}: призванный «вручную» (мастер дал). @param {Ctx} c @param {any} cmd */
export function summonAdd(c, cmd) {
  const sh = c.sheet();
  const rec = c.rules.spells.get(cmd.via);
  const act = sh.acts.find((/** @type {any} */ a) => a.id === cmd.via);
  if (!rec && !act) c.no('none', 'Призвать можно только своим заклинанием или умением');
  const raw = rec?.summon ?? c.rules.acts.get(cmd.via)?.a?.summon;
  if (!raw && !(rec?.tags || []).includes('summon')) c.no('none', `«${rec?.n ?? act?.n}» никого не призывает. Выберите заклинание или умение призыва`);
  if (raw?.roll) {
    rolledAdd(c, cmd, raw);
    return;
  }
  const x = c.rules.creatures.get(cmd.creature);
  if (!x) c.no('unknown', 'Такого существа нет в правилах');
  /** @type {Record<string,string>} */
  const pick = {};
  for (const ch of x.choose || []) {
    const v = cmd.pick?.[ch.id];
    if (v === undefined) c.no('need', ch.n || 'Что выбрать?', { need: { field: `pick.${ch.id}`, n: ch.n || ch.id, from: ch.from?.opts?.map((/** @type {any} */ o) => o.id) ?? [] } });
    pick[ch.id] = v;
  }
  putSummons(c, {
    creature: x.id, n: cmd.n ?? 1, via: cmd.via, slot: cmd.slot ?? rec?.lvl, cls: act?.src?.cls,
    pick: Object.keys(pick).length ? pick : undefined, turn: raw?.turn, order: raw?.order, opts: cmd.opts, ...(raw ? summonMeta(raw) : {}),
  });
}

/** Игрок (или прежняя команда) назвал существо, а зовут его другую версию: придёт она. @param {string[]} from @param {any} v */
const twinIn = (from, v) => (from.includes(v) ? v : from.find((y) => kinId(y) === kinId(v)) ?? v);

/** summon.add после броска призыва: существо из выпавшей строки, число — по броску. @param {Ctx} c @param {any} cmd @param {any} raw */
function rolledAdd(c, cmd, raw) {
  const got = c.st.sumRoll?.[cmd.via];
  if (!got) c.no('no-roll', 'Сначала наложите заклинание: кубик решит, сколько их придёт', { go: 'cast' });
  const from = fromList(c, raw, got.cr);
  const id = twinIn(from, cmd.creature);
  if (!id || !from.includes(id)) {
    c.no('need', `Выпало ${got.d}: нужен один вид с показателем опасности не выше ${crWord(got.cr)}`, { need: { field: 'creature', n: 'Существо', from } });
  }
  const rest = { ...c.st.sumRoll };
  delete rest[cmd.via];
  if (Object.keys(rest).length) c.st.sumRoll = rest;
  else delete c.st.sumRoll;
  putSummons(c, { creature: id, n: got.n, via: cmd.via, slot: got.slot, cls: got.cls, turn: raw.turn, order: raw.order, fresh: true, ...summonMeta(raw) });
}

/**
 * summon.end {uid, act?, all?}: призванный ушёл (отпустили, исчез по слову мастера).
 * act — отпускает сам хозяин и это стоит действия (фамильяр, скакун: PHB, «Поиск фамильяра», «Поиск скакуна») или того,
 *   что названо в правиле призыва (summon.out: эхо — бонусным действием), в бою оно тратится;
 * all — уходят все, кто пришёл тем же заклинанием или умением.
 * @param {Ctx} c @param {any} cmd
 */
export function summonEnd(c, cmd) {
  const s = find(c, cmd.uid);
  if (cmd.act && c.fight) {
    if (!c.st.turn.me) c.no('not-my-turn', 'Это делают в свой ход. Нажмите «Мой ход»', { go: 'turn.start' });
    c.spend(ruleOf(c, s)?.out ?? 'action');
  }
  const gone = cmd.all ? c.st.sum.filter((/** @type {any} */ o) => o.via === s.via) : [s];
  for (const o of gone) dropOne(c, o.uid, 'gone');
}

/** Кого поднимает умение act.revive: запись призванного, каким он встанет снова (без хода, приказов, состояний и потраченного). */
const BODY = ['id', 'via', 'slot', 'cls', 'pick', 'turn', 'order', 'opts', 'hpMax', 'kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'chain', 'invest', 'move', 'add', 'hitAdd', 'dmgAdd', 'dmgT'];

/** Погибшего можно вернуть (Оживить защитника, Вернуть спутника): час лист помнит, кто это был. @param {Ctx} c @param {any} s */
function fell(c, s) {
  if (!c.sheet().acts.some((/** @type {any} */ a) => c.rules.acts.get(a.id)?.a?.revive === s.via)) return;
  c.st.fallen = { ...(c.st.fallen || {}), [s.via]: { ...Object.fromEntries(BODY.filter((k) => s[k] !== undefined).map((k) => [k, s[k]])), left: '1 h' } };
}

/** Погибшего больше не вернуть: прошёл час или на его место пришёл новый. @param {Ctx} c @param {string} via */
function forget(c, via) {
  if (!c.st.fallen?.[via]) return;
  const { [via]: _, ...rest } = c.st.fallen;
  if (Object.keys(rest).length) c.st.fallen = rest;
  else delete c.st.fallen;
  c.st.act = (c.st.act || []).filter((/** @type {any} */ a) => c.rules.acts.get(a.id)?.a?.revive !== via);
  c.dirty();
}

/**
 * Можно ли поднять погибшего (act.revive): спрашивается до оплаты, чтобы ячейка не ушла ни на что.
 * @param {Ctx} c @param {any} raw умение
 */
export function reviveCheck(c, raw) {
  const via = raw.revive;
  const live = (c.st.sum || []).find((/** @type {any} */ s) => s.via === via);
  if (live) c.no('alive', `«${c.rules.creatures.get(live.id)?.n}» жив: оживлять некого`, { go: 'summon' });
  const s = c.st.fallen?.[via];
  if (!s) c.no('none', `Оживлять некого: оживить можно погибшего не больше часа назад. Новый появится кнопкой «${c.rules.acts.get(via)?.a?.n}»`);
  if ((c.st.act || []).some((/** @type {any} */ a) => a.id === raw.id)) c.no('already', `«${c.rules.creatures.get(s.id)?.n}» уже оживает: встанет через минуту`);
}

/** Погибший встал: тот же самый, со всеми хитами. @param {Ctx} c @param {string} via */
export function revived(c, via) {
  const f = c.st.fallen?.[via];
  if (!f) return;
  const { left: _, ...body } = f;
  forget(c, via);
  const s = { uid: newUid((c.st.sum || []).map((/** @type {any} */ x) => x.uid)), ...body, hp: { cur: 1, temp: 0 } };
  s.hp.cur = hpMaxOf(c, s);
  c.st.sum = [...(c.st.sum || []), s];
  c.emit('summon.in', { uid: s.uid, creature: s.id });
  c.out.uids = [s.uid];
  c.dirty();
}

/** Убрать одного призванного. @param {Ctx} c @param {string} uid @param {string} why */
function dropOne(c, uid, why) {
  const st = c.st, was = (st.sum || []).find((/** @type {any} */ s) => s.uid === uid);
  if (was) fell(c, was);
  st.sum = (st.sum || []).filter((/** @type {any} */ s) => s.uid !== uid);
  if (!st.sum.length) delete st.sum;
  c.emit('summon.out', { uid, why });
  c.dirty();
  // ушёл последний, и умение, которое его держало, кончилось (мистическая пушка)
  if (was && c.rules.acts.get(was.via)?.a?.summon?.hold && !(st.sum || []).some((/** @type {any} */ s) => s.via === was.via)) {
    const a = (st.act || []).find((/** @type {any} */ x) => x.src === 'act' && x.id === was.via);
    if (a) endAct(c, a);
  }
  // заклинание с концентрацией держало только их, а последнего не стало (Могучая рука на 0 хитов, звери убиты или
  // отпущены): держать больше нечего, концентрация свободна (ОЩ-191). why 'spell' — концентрация и так кончается
  if (was && !was.free && (why === 'zero' || why === 'gone') && st.conc?.id === was.via && st.conc.src !== 'other' && c.rules.spells.get(was.via)?.summon
    && !st.sumRoll?.[was.via] && !(st.sum || []).some((/** @type {any} */ s) => s.via === was.via && !s.free)) breakConc(c, 'gone');
  // что держится на нём (Аватар эха: смотреть больше неоткуда), кончается, когда ушёл последний такой
  const here = new Set((st.sum || []).flatMap((/** @type {any} */ s) => [s.id, s.via]));
  for (const a of [...(st.act || [])]) {
    const need = /(?:^|& )sum:([^ ]+)/.exec(String(c.rules.acts.get(a.id)?.a?.if ?? ''));
    // заклинание, эффект которого живёт, пока жив созданный (Создание гомункула)
    const sp = a.src === 'spell' ? c.rules.spells.get(a.id) : undefined;
    if (sp?.summon && sp.eff?.dur === 'special' && !here.has(a.id) && st.act.includes(a)) { endAct(c, a); continue; }
    if (a.src === 'act' && need && !need[1].split('|').some((v) => here.has(v)) && st.act.includes(a)) endAct(c, a);
  }
}

/** Правило призыва, которым он пришёл. @param {Ctx} c @param {any} s */
const ruleOf = (c, s) => c.rules.spells.get(s.via)?.summon ?? c.rules.acts.get(s.via)?.a?.summon;

/** Герой недееспособен: уходят те, кто держится, пока он в себе (summon.awake: эхо). @param {Ctx} c */
export function summonsAsleep(c) {
  for (const s of [...(c.st.sum || [])]) if (ruleOf(c, s)?.awake) dropOne(c, s.uid, 'gone');
}

/** Герой умер: уходит и эхо, и те, кто с ним «пока вы не умрёте» (summon.mortal: дрейк). @param {Ctx} c */
export function summonsDead(c) {
  for (const s of [...(c.st.sum || [])]) { const r = ruleOf(c, s); if (r?.awake || r?.mortal) dropOne(c, s.uid, 'gone'); }
}

/**
 * Уровень сменился: призванный, который растёт вместе с героем (строки summon.by с on: дрейк с 7 и 15 уровня), сразу
 * становится таким, каким был бы при новом призыве; выбранное при призыве (вид урона) остаётся. @param {Ctx} c
 */
export function summonsGrown(c) {
  const R = c.rules.creatures;
  c.st.sum = (c.st.sum || []).map((/** @type {any} */ s) => {
    const by = /** @type {any[]} */ (ruleOf(c, s)?.by || []).filter((r) => r.on !== undefined && typeof r.creature === 'string');
    const now = by.find((r) => c.num(r.on, ownerOf(s), {}) > 0);
    if (!now || now.creature === s.id || !by.some((r) => r.creature === s.id)) return s;
    const was = R.get(s.id).choose || [];
    /** @type {Record<string, string>} */
    const pick = {};
    for (const [i, ch] of (R.get(now.creature).choose || []).entries()) {
      const k = was[i]?.from.opts.findIndex((/** @type {any} */ o) => o.id === s.pick?.[was[i].id]) ?? -1;
      pick[ch.id] = ch.from.opts[Math.max(0, k)].id;
    }
    const next = { ...s, id: now.creature, ...(s.pick ? { pick } : {}) };
    c.dirty();
    return { ...next, hp: { ...s.hp, cur: Math.min(s.hp.cur, hpMaxOf(c, next)) } };
  });
}

/** Герой проспал ночь: эхо без него не живёт, остальные отдохнули и сами (продолжительный отдых возвращает все хиты). @param {Ctx} c */
export function summonsRested(c) {
  summonsAsleep(c);
  for (const s of c.st.sum || []) {
    if (s.wild || s.loose || !s.hp) continue;
    const max = hpMaxOf(c, s);
    if (s.hp.cur >= max && !s.hp.temp) continue;
    s.hp = { ...s.hp, cur: Math.max(max, s.hp.cur), temp: 0 };
    c.dirty();
  }
}

/**
 * Заклинание или умение кончилось (концентрация, длительность): его призванные уходят вместе с ним.
 * early — концентрация прервалась раньше срока: по правилу «вне контроля» (loose) призванный выходит из-под контроля
 * (элементаль) и, если уже вне контроля, остаётся на время stay (высший демон 1к6 раундов, дьявол 3к6 минут, элементаль —
 * сколько оставалось заклинанию). left — сколько оставалось заклинанию.
 * @param {Ctx} c @param {string[]} ids id действующих эффектов, которые ушли @param {{early?: boolean, left?: Record<string, string|undefined>}} [o]
 */
export function summonsGone(c, ids, o = {}) {
  if (c.st.sumRoll) {
    for (const id of ids) delete c.st.sumRoll[id];
    if (!Object.keys(c.st.sumRoll).length) delete c.st.sumRoll;
  }
  /** @type {Record<string, string|undefined>} */
  const stayBy = {};
  for (const s of [...(c.st.sum || [])]) {
    // поднятая и связанная нежить живёт своим сроком власти (ctrl), а не заклинанием
    if (s.free || s.ctrl !== undefined || s.wild || !ids.includes(s.via)) continue;
    const rule = o.early ? looseRule(c, s.via) : undefined;
    if (rule?.conc && !s.loose) {
      s.loose = true;
      c.emit('summon.loose', { uid: s.uid, on: true });
    }
    if (rule?.stay && s.loose) {
      // один бросок на всех призванных этим заклинанием
      if (!(s.via in stayBy)) stayBy[s.via] = stayTime(c, rule.stay, o.left?.[s.via], s.via);
      const left = stayBy[s.via];
      if (left) {
        s.free = true;
        s.left = left;
        c.dirty();
        continue;
      }
    }
    dropOne(c, s.uid, 'spell');
  }
}

/** Сколько остаётся вышедший из-под контроля: 'left' — остаток заклинания, иначе бросок '1d6 round'. @param {Ctx} c @param {string} stay @param {string|undefined} left @param {string} via */
function stayTime(c, stay, left, via) {
  if (stay === 'left') return durSecs(left) ? left : undefined;
  const m = /^(.+) (round|min|h)$/.exec(stay);
  if (!m) return undefined;
  const n = c.dice(m[1], { kind: 'summon', of: via }).total;
  return n > 0 ? `${n} ${m[2]}` : undefined;
}

/** Прошло время: оставшиеся без заклинания (free) уходят по своему сроку. @param {Ctx} c @param {number} secs */
export function summonsTick(c, secs) {
  for (const [via, s] of Object.entries(c.st.fallen || {})) {
    const left = durSecs(/** @type {any} */ (s).left) ?? 0;
    if (left - secs > 0) c.st.fallen[via] = { .../** @type {any} */ (s), left: durText(left - secs) };
    else forget(c, via);
  }
  for (const s of [...(c.st.sum || [])]) {
    // срок власти кончился: существо остаётся, но больше не слушается (Восставший труп, Планарные узы)
    if (s.ctrl !== undefined) {
      const left = durSecs(s.ctrl);
      if (left !== null && left - secs > 0) s.ctrl = durText(left - secs);
      else {
        delete s.ctrl;
        s.wild = true;
        s.loose = true;
        for (const k of ['ord', 'go', 'lim']) delete s[k];
        c.emit('summon.loose', { uid: s.uid, on: true });
      }
      c.dirty();
      continue;
    }
    if (!s.free) continue;
    const left = durSecs(s.left);
    if (left === null) continue;
    if (left - secs > 0) s.left = durText(left - secs);
    else dropOne(c, s.uid, 'time');
  }
}

/**
 * summon.loose {uid, off?}: призванный вышел из-под контроля (дьявол Адского зова: проверка Харизмы против его Мудрости
 * (Проницательности) провалена — он больше не обязан слушаться). off — ошибка, вернуть. name — названо истинное имя (высший демон). Все призванные тем же заклинанием.
 * @param {Ctx} c @param {any} cmd
 */
export function summonLoose(c, cmd) {
  const s = find(c, cmd.uid);
  const rule = looseRule(c, s.via);
  if (!rule) c.no('no-loose', 'Этот призванный всегда слушается вас');
  if (rule.start) c.no('always', 'Он враждебен всем с самого призыва');
  // истинное имя: спасбросок вне контроля идёт с помехой, пока его называют
  if (cmd.name !== undefined) {
    if (!rule.save) c.no('no-loose', 'Истинное имя этому призванному не помеха');
    if (cmd.name) s.named = true;
    else delete s.named;
    c.dirty();
    return;
  }
  for (const o of c.st.sum) {
    if (o.via !== s.via || o.free) continue;
    if (cmd.off) delete o.loose;
    else o.loose = true;
    delete o.ord;
    delete o.go;
  }
  c.emit('summon.loose', { uid: s.uid, on: !cmd.off });
  c.dirty();
}

/**
 * Конец хода призванного: спасбросок «вне контроля» (высший демон — Харизмой против Сл ваших заклинаний; успех —
 * вне контроля до конца заклинания). @param {Ctx} c @param {any} s
 */
function looseSave(c, s) {
  const rule = looseRule(c, s.via);
  if (!rule?.save || s.loose || s.free) return;
  const x = c.rules.creatures.get(s.id);
  const ab = rule.save;
  const mod = x.saves?.[ab] ?? Math.floor(((x.ab?.[ab] ?? 10) - 10) / 2);
  // названо истинное имя (summon.loose {name}) — помеха
  const adv = s.named ? -1 : 0;
  const r = rollD20({ adv }, c.src);
  /** @type {any} */
  const e = { kind: 'save', ab, dice: r.dice.map((v) => ({ d: 20, v })), mod, adv, of: s.id, tags: [s.uid, 'loose'], sum: s.uid, dc: numOf(c, s, 'spell.dc') };
  d20Total(e);
  c.logRoll(e);
  c.out.looseSave = { uid: s.uid, roll: e.id, ok: e.ok };
  if (e.ok) {
    s.loose = true;
    c.emit('summon.loose', { uid: s.uid, on: true });
  }
}

// ——— хиты и состояния ———

/** Список видов урона из записи существа (строка с выбором '$spirit-family.res' или список). @param {Ctx} c @param {any} s @param {any} v */
function dmgList(c, s, v) {
  if (v === undefined) return [];
  const out = substOf(c, s)(v);
  return Array.isArray(out) ? out : out ? [out] : [];
}

/** Сопротивления призванного: свои и данные умением героя (sum.res: Стихийный фамильяр). @param {Ctx} c @param {any} s @param {any} x */
const resGiven = (c, s, x) => [...dmgList(c, s, x.res), ...sumRes(c.sheet().changes, c.rules, s.via, c.sheet().hpOk)];

/** Виды урона, которые «немагическое оружие» (dict.DAMAGE): дробящий, колющий, рубящий. */
const WEAPON_DMG = ['blunt', 'pierce', 'slash'];

/**
 * summon.hurt {uid, n, type?, magic?, crit?, melee?}: призванного ранили. Иммунитет → сопротивление (половина вниз) → уязвимость;
 * временные хиты первыми; на 0 хитов призванный уходит.
 * Общие свойства существа (propsOf): сопротивление или иммунитет к немагическому оружию — нужен ответ magic (удар магический,
 * посеребрённый или адамантиновый, если кожа этого боится); стойкость нежити — на 0 хитов спасбросок Телосложения
 * Сл 5 + урон (не излучение и не крит), успех — 1 хит; взрыв при смерти — бросок урона и спасбросок для тех, кто рядом;
 * раскалённое тело — кто ударил вблизи (melee), получает урон.
 * @param {Ctx} c @param {any} cmd
 */
export function summonHurt(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  if (x.noHarm) c.no('no-harm', `«${x.n}» нельзя ранить: это создание заклинания`);
  if (cmd.n < 0) c.no('bad', 'Урон — число не меньше 0');
  const p = propsOf(x);
  let n = cmd.n;
  // своя стихия голема не ранит, а лечит (Поглощение огня)
  if (p.absorb && cmd.type === p.absorb.t) {
    c.emit('summon.hp', { uid: s.uid, n: 0, cur: s.hp.cur, res: 'imm' });
    c.out.taken = 0;
    c.out.absorb = healSum(c, s, p.absorb.half ? Math.floor(n / 2) : n);
    c.dirty();
    return;
  }
  /** @type {string|undefined} */
  let res;
  // окаменевший: сопротивление любому урону (PHB, приложение A), назван вид или нет
  const stone = (s.cond || []).includes('petrified');
  if (!cmd.type && stone) { n = Math.floor(n / 2); res = 'res'; }
  if (cmd.type) {
    const nm = p.nm && /** @type {string[]} */ (p.nm.t || WEAPON_DMG).includes(cmd.type) ? p.nm : null;
    if (nm && cmd.magic === undefined) {
      const but = nm.but === 'silver' ? ' или посеребрённым' : nm.but === 'adamantine' ? ' или адамантиновым' : '';
      c.no('need', `Удар был магическим${but} (волшебное оружие или заклинание)?`, { need: { field: 'magic', n: 'Магический удар', from: [true, false] } });
    }
    const nmOn = nm && cmd.magic === false;
    if (dmgList(c, s, x.imm).includes(cmd.type) || (nmOn && nm.imm)) {
      n = 0;
      res = 'imm';
    } else {
      if (stone || resGiven(c, s, x).includes(cmd.type) || (nmOn && !nm.imm)) {
        n = Math.floor(n / 2);
        res = 'res';
      }
      if (dmgList(c, s, x.vuln).includes(cmd.type)) {
        n *= 2;
        res = res ? undefined : 'vuln';
      }
    }
  }
  // стойкость нежити на крите не спасает: был ли крит, знает стол
  if (p.fort && n > 0 && s.hp.cur + (s.hp.temp || 0) <= n && cmd.type !== 'rad' && cmd.crit === undefined) {
    c.no('need', `Хиты «${x.n}» на нуле. Это было критическое попадание?`, { need: { field: 'crit', n: 'Критическое попадание', from: [false, true], words: { true: 'Да, крит', false: 'Нет' } } });
  }
  const t = Math.min(s.hp.temp || 0, n);
  s.hp.temp = (s.hp.temp || 0) - t;
  s.hp.cur = Math.max(0, s.hp.cur - (n - t));
  // стойкость нежити (зомби): урон не излучением и не критический — спасбросок Телосложения Сл 5 + полученный урон
  if (s.hp.cur <= 0 && n > 0 && p.fort && cmd.type !== 'rad' && !cmd.crit) {
    const e = sumSave(c, s, x, 'con', 5 + n, {});
    c.out.fort = { roll: e.id, ok: !!e.ok, dc: 5 + n };
    if (e.ok) s.hp.cur = 1;
  }
  if (s.hp.cur <= 0 && hardy(p, n, s.uses?.[HARDY])) {
    s.hp.cur = 1;
    s.uses = { ...(s.uses || {}), [HARDY]: 1 };
    c.out.hardy = true;
  }
  c.emit('summon.hp', { uid: s.uid, n: -n, cur: s.hp.cur, res });
  c.out.taken = n;
  // раскалённое тело: ударивший вблизи получает урон
  if (p.heat && cmd.melee) c.out.heat = c.dice(String(p.heat.d), { kind: 'dmg', of: s.id, tags: [p.heat.t] }).id;
  c.dirty();
  // создание, которое тает от любого урона (Призрачный скакун): заклинание кончается
  if (n > 0 && s.hp.cur > 0 && ruleOf(c, s)?.frail) { c.out.frail = true; dropOne(c, s.uid, 'zero'); return; }
  if (s.hp.cur <= 0) {
    // взрыв при смерти: урон тем, кто рядом (спасбросок решает мастер)
    if (p.burst) {
      /** @type {any} */
      const b = { near: p.burst.near ?? 5 };
      if (p.burst.save) {
        b.save = p.burst.save.ab;
        b.dc = dcOf(c, s, p.burst.save.dc);
        if (p.burst.save.half) b.half = true;
      }
      if (p.burst.cond) b.cond = p.burst.cond;
      if (p.burst.dmg) b.rolls = p.burst.dmg.map((/** @type {any} */ d) => c.dice(String(d.d), { kind: 'dmg', of: s.id, tags: [d.t], owner: ownerOf(s), more: { slot: s.slot ?? 0 } }).id);
      c.out.burst = b;
    }
    dropOne(c, s.uid, 'zero');
  }
}

/**
 * Спасбросок призванного: бонус существа (и бонус мастерства спутника), сопротивление магии — преимущество против
 * заклинаний и магии, состояния (парализован, ошеломлён, без сознания, окаменел — провал Силы и Ловкости;
 * опутан — помеха Ловкости). @param {Ctx} c @param {any} s @param {any} x @param {string} ab @param {number|undefined} dc
 * @param {{magic?: boolean, adv?: number}} o
 */
function sumSave(c, s, x, ab, dc, o) {
  const conds = s.cond || [];
  const auto = ['str', 'dex'].includes(ab) && conds.some((/** @type {string} */ k) => ['paralyzed', 'stunned', 'unconscious', 'petrified'].includes(k));
  const base = x.saves?.[ab] !== undefined ? numOf(c, s, x.saves[ab]) : Math.floor(((x.ab?.[ab] ?? 10) - 10) / 2);
  const mod = base + (s.pb ? c.num('pb', ownerOf(s)) : 0) + everyOf(c, s, x);
  const adv = [o.adv ?? 0];
  if (o.magic && propsOf(x).magicRes) adv.push(1);
  if (ab === 'dex' && conds.includes('restrained')) adv.push(-1);
  const up = adv.some((v) => v > 0);
  const down = adv.some((v) => v < 0);
  const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
  const r = rollD20({ adv: how }, c.src);
  /** @type {any} */
  const e = { kind: 'save', dice: r.dice.map((v) => ({ d: 20, v })), mod, adv: how, of: s.id, tags: [s.uid, ab], sum: s.uid };
  if (dc !== undefined) e.dc = dc;
  d20Total(e);
  if (auto) {
    e.ok = false;
    e.fail = true;
  }
  c.logRoll(e);
  return e;
}

/**
 * summon.save {uid, ab, dc?, magic?, adv?}: спасбросок призванного (против заклинания врага, дыхания, яда).
 * magic — против заклинания или другой магии: сопротивление магии даёт преимущество. @param {Ctx} c @param {any} cmd
 */
export function summonSave(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  if (!D.ABILITIES.includes(cmd.ab)) c.no('bad', 'Выберите характеристику: Сила, Ловкость, Телосложение, Интеллект, Мудрость или Харизма');
  const e = sumSave(c, s, x, cmd.ab, cmd.dc, { magic: !!cmd.magic, adv: cmd.adv });
  c.out.save = { roll: e.id, total: e.total, ...(e.ok !== undefined ? { ok: !!e.ok } : {}), ...(e.fail ? { auto: true } : {}), ...(e.adv ? { adv: e.adv } : {}) };
  c.dirty();
}

/**
 * summon.check {uid, skill?, ab?, sense?, adv?}: проверка призванного (Восприятие, Скрытность, Атлетика при захвате).
 * Острые чувства (trait.mods adv.skill-perception if sense:…) — преимущество, если проверка полагается на это чувство.
 * @param {Ctx} c @param {any} cmd
 */
export function summonCheck(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  if (x.noCheck) c.no('no-check', `«${x.n}» проверок не делает: только спасброски`);
  const skill = cmd.skill;
  if (skill !== undefined && !(skill in D.SKILLS)) c.no('bad', 'Такого навыка нет');
  const ab = skill !== undefined ? D.SKILLS[skill].ab : cmd.ab;
  if (!D.ABILITIES.includes(ab)) c.no('bad', 'Какая характеристика или навык?');
  // скакун Поиска скакуна: Интеллект не ниже 6 (как в листе)
  const score = s.kind === 'steed' && ab === 'int' ? Math.max(6, x.ab?.int ?? 10) : x.ab?.[ab] ?? 10;
  const base = Math.floor((score - 10) / 2);
  const mod = (skill !== undefined && x.skills?.[skill] !== undefined ? numOf(c, s, x.skills[skill]) + (s.pb ? c.num('pb', ownerOf(s)) : 0) : base) + everyOf(c, s, x);
  const adv = [cmd.adv ?? 0];
  /** @type {string[]} */
  const why = [];
  for (const t of x.traits || []) {
    for (const m of t.mods || []) {
      if (m.k !== `adv.skill-${skill}`) continue;
      const want = /^sense:(.+)$/.exec(m.if || '')?.[1]?.split('|') || [];
      if (cmd.sense && want.includes(cmd.sense)) { adv.push(1); why.push(t.n); }
    }
  }
  const conds = s.cond || [];
  if (conds.includes('poisoned') || conds.includes('frightened')) adv.push(-1);
  // ослеплённый проваливает проверки на зрение, оглохший — на слух: на что проверка, знает стол
  const lost = [['blinded', 'sight', 'зрение'], ['deafened', 'hear', 'слух']].filter(([k]) => conds.includes(k));
  let fail = '';
  if (lost.length && ['perception', 'investigation'].includes(skill ?? '')) {
    if (cmd.sense === undefined) c.no('need', `«${x.n}»: на что опирается эта проверка?`, { need: { field: 'sense', n: 'Каким чувством', from: [...lost.map(([, v]) => v), 'other'], words: { ...Object.fromEntries(lost.map(([, v, w]) => [v, `На ${w}`])), other: 'На другое' } } });
    fail = lost.find(([, v]) => v === cmd.sense)?.[0] || '';
  }
  const up = adv.some((v) => v > 0);
  const down = adv.some((v) => v < 0);
  const how = up && down ? 0 : up ? 1 : down ? -1 : 0;
  const r = rollD20({ adv: how }, c.src);
  /** @type {any} */
  const e = { kind: 'check', dice: r.dice.map((v) => ({ d: 20, v })), mod, adv: how, of: s.id, tags: [s.uid, skill ?? ab], sum: s.uid };
  if (cmd.dc !== undefined) e.dc = cmd.dc;
  d20Total(e);
  if (fail) { e.ok = false; e.fail = true; }
  c.logRoll(e);
  c.out.check = { roll: e.id, total: e.total, ...(fail ? { auto: fail } : {}), ...(e.ok !== undefined ? { ok: !!e.ok } : {}), ...(why.length ? { why } : {}) };
  c.dirty();
}

/** Максимум хитов призванного. @param {Ctx} c @param {any} s */
export function hpMaxOf(c, s) {
  const x = c.rules.creatures.get(s.id);
  let max = s.hpMax ?? x.hpAvg;
  if (max === undefined) {
    try {
      max = Math.floor(average(substOf(c, s)(x.hp), c.vars(ownerOf(s), { slot: s.slot ?? 0 })));
    } catch {
      max = s.hp.cur;
    }
  }
  // спутник Повелителя зверей: хиты не ниже 4 × уровень следопыта
  // plus — хиты, которыми поделился герой (гомункул)
  return (s.hpMin !== undefined ? Math.max(max, numOf(c, s, s.hpMin)) : max) + (s.plus || 0);
}

/** Прибавить хитов, не выше максимума: сколько прибавилось. @param {Ctx} c @param {any} s @param {number} n */
function healSum(c, s, n) {
  const before = s.hp.cur;
  s.hp.cur = Math.min(hpMaxOf(c, s), before + n);
  c.emit('summon.hp', { uid: s.uid, n: s.hp.cur - before, cur: s.hp.cur });
  return s.hp.cur - before;
}

/** summon.heal {uid, n}: вылечить призванного (не выше максимума). @param {Ctx} c @param {any} cmd */
export function summonHeal(c, cmd) {
  const s = find(c, cmd.uid);
  if (!(cmd.n >= 0)) c.no('bad', 'Лечение — число не меньше 0');
  const x = c.rules.creatures.get(s.id);
  if (propsOf(x).noHeal) c.no('no-heal', `«${x.n}» хитов не восстанавливает: лечение на рой не действует`);
  c.out.healed = healSum(c, s, cmd.n);
  c.dirty();
}

/** summon.cond {uid, id, off?}: состояние призванного (иммунитет к состоянию — отказ). @param {Ctx} c @param {any} cmd */
export function summonCond(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const has = (s.cond || []).includes(cmd.id);
  if (cmd.off) {
    if (!has) c.no('none', 'Этого состояния у него нет');
    s.cond = s.cond.filter((/** @type {string} */ k) => k !== cmd.id);
    if (!s.cond.length) delete s.cond;
  } else {
    if ((x.cimm || []).includes(cmd.id)) c.no('immune', `«${x.n}» не может быть: ${D.CONDITIONS[cmd.id].toLowerCase()}. Состояние не действует`);
    if (has) c.no('already', 'Это состояние уже есть');
    s.cond = [...(s.cond || []), cmd.id];
  }
  c.emit('summon.cond', { uid: s.uid, id: cmd.id, on: !cmd.off });
  c.dirty();
}

// ——— ход и приказ ———

/** Как ходит и чего стоит приказ. @param {any} s */
const turnOf = (s) => (s.ride ? 'my-turn' : s.turn ?? TURN_DEFAULT);
const orderOf = (/** @type {any} */ s) => (s.ride ? 'none' : s.order ?? ORDER_DEFAULT);

/** Начать ход призванного: всё потраченное вернулось, приказ из вашего хода действует, перезарядка. @param {Ctx} c @param {any} s */
function startOwnTurn(c, s) {
  s.on = true;
  s.used = {};
  if (orderOf(s) !== 'none') {
    if (s.ord) s.go = true;
    else delete s.go;
    delete s.ord;
  }
  // перезарядка (Перезарядка 5–6): к6 в начале его хода
  const x = c.rules.creatures.get(s.id);
  if (x.legendary) delete s.pool;
  for (const id of [...(s.rc || [])]) {
    const a = actOf(x, id);
    const e = c.dice('1d6', { kind: 'recharge', of: id });
    if (a && e.total >= a.recharge) s.rc = s.rc.filter((/** @type {string} */ k) => k !== id);
  }
  if (s.rc && !s.rc.length) delete s.rc;
}

/** Ход призванного кончился. @param {Ctx} c @param {any} s */
function endOwnTurn(c, s) {
  looseSave(c, s);
  delete s.on;
  if (s.used?.reaction) s.used = { reaction: 1 };
  else delete s.used;
  if (turnOf(s) !== 'my-turn') delete s.go;
  if (s.atkOk === 'turn') delete s.atkOk;
}

/**
 * Ход героя начался или кончился, бой начался или кончился: призванные по своему правилу хода.
 * @param {Ctx} c @param {'start'|'end'|'fight'|'over'} phase
 */
export function summonsOnTurn(c, phase) {
  for (const s of c.st.sum || []) {
    const t = turnOf(s);
    if (phase === 'fight' || phase === 'over') {
      for (const k of ['on', 'met', 'used', 'ord', 'go', 'lim', 'atkOk']) delete s[k];
      continue;
    }
    if (s.away) continue;
    if (phase === 'start') {
      if (t === 'my-turn') {
        startOwnTurn(c, s);
        delete s.go;
      } else if (s.on) endOwnTurn(c, s);
      // «Его ход» не нажимали, а раунд прошёл: ход у него был, и спасбросок в конце этого хода никто не отменял (ОЩ-186)
      else if (t === 'own-init' && s.met) looseSave(c, s);
      delete s.met;
      // приказ прошлого хода истёк: новый — в этом ходу
      delete s.ord;
      if (t !== 'my-turn') delete s.go;
    } else {
      if (t === 'my-turn' && s.on) endOwnTurn(c, s);
      if (t === 'own-init' && s.on) endOwnTurn(c, s);
      // ваш ход кончился: до следующего он точно походит, даже если об этом не нажмут
      if (t === 'own-init' && !s.loose && looseRule(c, s.via)?.save) s.met = true;
      if (t === 'after-me') startOwnTurn(c, s);
      // фамильяр Договора цепи: отказ от атаки действует только в этом ходу
      if (s.atkOk === 'react') delete s.atkOk;
    }
    if (!s.go && !s.ord) delete s.lim;
  }
  c.dirty();
}

/** summon.turn {uid}: пришёл ход призванных со своей инициативой (все призванные тем же заклинанием). @param {Ctx} c @param {any} cmd */
export function summonTurn(c, cmd) {
  const s = find(c, cmd.uid);
  if (!c.fight) c.no('no-fight', 'Ход бывает только в бою. Начните бой', { go: 'fight.start' });
  if (turnOf(s) === 'after-me') c.no('after-me', 'Он ходит сам, сразу после вас. Закончите свой ход', { go: 'turn.end' });
  if (turnOf(s) === 'my-turn') c.no('my-turn', 'Он действует в ваш ход. Начните свой ход', { go: 'turn.start' });
  if (c.st.turn.me) c.no('my-turn-now', 'Сейчас ваш ход. Закончите его, потом ход призванных', { go: 'turn.end' });
  for (const o of c.st.sum) if (o.via === s.via && turnOf(o) === 'own-init') startOwnTurn(c, o);
  c.emit('summon.turn', { uid: s.uid });
  c.dirty();
}

/** Отказаться от одной своей атаки действием Атака (Договор цепи, Первичный спутник). @param {Ctx} c */
export function takeAttack(c) {
  const t = c.st.turn;
  if ((t.used?.atk || 0) > 0) t.used.atk--;
  else {
    c.spend('action');
    t.used.atk = Math.max(0, (c.sheet().attacksPerAction || 1) - 1);
  }
}

/**
 * summon.order {uid, how?}: приказ призванному (стальной защитник, гомункул — бонусным действием; пушка — задействовать;
 * спутник Повелителя зверей — действием). Один приказ — всем призванным тем же заклинанием или умением.
 * how 'bonus' — Исключительная дрессировка: бонусным действием только Рывок, Отход или Помощь; Наделение повелителя цепи:
 * фамильяр атакует в свой ход. how 'forgo' — вместо одной своей атаки: Первичный спутник атакует, фамильяр Договора цепи
 * атакует реакцией.
 * @param {Ctx} c @param {any} cmd
 */
export function summonOrder(c, cmd) {
  const s = find(c, cmd.uid);
  const how = cmd.how;
  if (how !== undefined && !(how in D.SUMMON_HOW)) c.no('bad', 'Выберите приказ: обычный, вместо своей атаки или бонусным действием');
  if (s.away) c.no('away', 'Фамильяр спрятан. Сначала позовите его обратно', { go: 'summon.away' });
  if (c.fight && !c.st.turn.me) c.no('not-my-turn', 'Приказ отдают в свой ход. Нажмите «Мой ход», когда очередь дойдёт до вас', { go: 'turn.start' });
  if (s.loose) c.no('loose', 'Он вышел из-под контроля и не слушается приказов. Что он делает, решает мастер');
  if (s.kind === 'familiar') {
    familiarOrder(c, s, how);
    return;
  }
  const order = orderOf(s);
  if (order === 'none') c.no('no-order', s.ride ? 'Под вами он слушается сам: Рывок, Отход или Уклонение' : 'Ему не нужен приказ: он слушается сам');
  if (how === 'bonus' && !(order === 'action' && hasFeat(c, 'exceptional-training'))) {
    c.no('no-how', 'Бонусным действием приказывают с Исключительной дрессировкой (следопыт 7 уровня). Отдайте приказ действием');
  }
  if (how === 'forgo' && !(s.kind === 'companion' && order === 'bonus')) c.no('no-how', 'Вместо своей атаки этому призванному не приказывают. Отдайте обычный приказ');
  if (c.fight) {
    if (s.ord || (turnOf(s) === 'my-turn' && s.go)) c.no('already', 'Приказ в этом ходу уже отдан');
    if (how === 'forgo') takeAttack(c);
    else c.spend(how === 'bonus' ? 'bonus' : order);
    // Повелитель зверей с Дополнительной атакой: приказав Атаку действием, вы сами атакуете оружием один раз
    if (!how && order === 'action' && s.kind === 'companion' && (c.sheet().attacksPerAction || 1) > 1) c.st.turn.used.atk = 1;
  }
  const lim = how === 'bonus' ? 'move' : how === 'forgo' ? 'attack' : undefined;
  for (const o of c.st.sum) {
    if (o.via !== s.via) continue;
    if (turnOf(o) === 'my-turn') o.go = true;
    else o.ord = true;
    if (lim) o.lim = lim;
    else delete o.lim;
  }
  c.emit('summon.order', { uid: s.uid, ...(how ? { how } : {}) });
  c.dirty();
}

/** Приказ фамильяру атаковать (Договор цепи, Наделение повелителя цепи). @param {Ctx} c @param {any} s @param {string|undefined} how */
function familiarOrder(c, s, how) {
  if (how === 'forgo') {
    if (!s.chain) c.no('no-how', 'Фамильяр не атакует. Атаковать вместо вас может только фамильяр Договора цепи');
  } else if (how === 'bonus') {
    if (!s.invest) c.no('no-how', 'Приказ бонусным действием даёт воззвание «Наделение повелителя цепи»');
  } else {
    c.no('no-order', s.chain
      ? 'Фамильяр слушается сам. Чтобы он атаковал, откажитесь от одной своей атаки'
      : 'Фамильяр слушается сам и не атакует: он помогает, разведывает и передаёт заклинания касанием');
  }
  if (s.atkOk) c.no('already', 'Приказ атаковать уже отдан');
  if (c.fight) {
    if (how === 'forgo') takeAttack(c);
    else c.spend('bonus');
  }
  s.atkOk = how === 'forgo' ? 'react' : 'turn';
  c.emit('summon.order', { uid: s.uid, how });
  c.dirty();
}

/** summon.ride {uid, off?}: сесть на скакуна или спешиться. Верхом он ходит в ваш ход: Рывок, Отход, Уклонение. @param {Ctx} c @param {any} cmd */
export function summonRide(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  // скакун или существо, которое возит хозяина (mount: дрейк с 7 уровня)
  if (s.kind !== 'steed' && s.kind !== 'mount' && !x.mount) c.no('not-steed', `На «${x.n}» верхом не ездят: это не скакун`);
  if (cmd.off) {
    if (!s.ride) c.no('already', 'Вы и так не верхом');
    delete s.ride;
    delete s.on;
    delete s.used;
  } else {
    if (s.ride) c.no('already', 'Вы уже верхом');
    if ((s.cond || []).some((/** @type {string} */ k) => NO_ACT.includes(k))) c.no('incapacitated', `«${x.n}» сейчас не может везти. Снимите состояние, когда оно закончится`, { go: 'summon.cond' });
    s.ride = true;
    for (const k of ['ord', 'go', 'lim']) delete s[k];
    // в бою: его инициатива теперь ваша; в ваш ход он действует сразу
    if (c.fight && c.st.turn.me) {
      s.on = true;
      s.used = {};
    } else delete s.on;
  }
  c.emit('summon.ride', { uid: s.uid, on: !cmd.off });
  c.dirty();
}

/** summon.away {uid, off?}: фамильяр уходит в карманное измерение или возвращается (в бою — ваше действие). @param {Ctx} c @param {any} cmd */
export function summonAway(c, cmd) {
  const s = find(c, cmd.uid);
  if (s.kind !== 'familiar') c.no('not-familiar', 'Спрятать на время можно только фамильяра');
  if (!cmd.off === !!s.away) c.no('already', s.away ? 'Фамильяр уже спрятан' : 'Фамильяр уже рядом');
  if (c.fight) {
    if (!c.st.turn.me) c.no('not-my-turn', 'Это делают в свой ход. Нажмите «Мой ход»', { go: 'turn.start' });
    c.spend('action');
  }
  if (cmd.off) delete s.away;
  else {
    s.away = true;
    for (const k of ['on', 'used', 'ord', 'go', 'lim', 'atkOk']) delete s[k];
  }
  c.emit('summon.away', { uid: s.uid, on: !cmd.off });
  c.dirty();
}

/**
 * Заклинание с дальностью «касание» передаёт фамильяр (Поиск фамильяра): он должен быть в 100 футах от вас, тратит свою
 * реакцию. Бросок атаки заклинанием — ваш.
 * @param {Ctx} c @param {any} rec заклинание @param {string} uid
 */
export function touchBy(c, rec, uid) {
  const s = find(c, uid);
  const x = c.rules.creatures.get(s.id);
  if (s.kind !== 'familiar') c.no('bad', `«${x.n}» не фамильяр: заклинание касанием передаёт только фамильяр`);
  if (rec.range !== 'touch') c.no('not-touch', `У «${rec.n}» дальность не «касание»: фамильяр передаёт только такие заклинания`);
  if (s.away) c.no('away', 'Фамильяр спрятан. Сначала позовите его обратно', { go: 'summon.away' });
  if ((s.cond || []).some((/** @type {string} */ k) => NO_ACT.includes(k))) c.no('incapacitated', `«${x.n}» сейчас не может действовать. Наложите заклинание сам`);
  if (c.fight) {
    /** @type {any} */
    const u = (s.used = s.used || {});
    if (u.reaction) c.no('no-reaction', 'Реакция фамильяра уже потрачена. Она вернётся в начале его хода');
    u.reaction = 1;
  }
  c.emit('summon.touch', { uid: s.uid, spell: rec.id });
  c.out.by = s.uid;
}

// ——— действия призванного ———

/** Действие существа по id: свои actions, bonus, reactions и легендарные. @param {any} x @param {string} id */
function actOf(x, id) {
  for (const list of [x.actions, x.bonus, x.reactions, x.legendary?.acts]) {
    const a = (list || []).find((/** @type {any} */ y) => y.id === id);
    if (a) return a;
  }
  return null;
}

/**
 * Помещается ли ещё одна такая атака в мультиатаку: сделанные в этом ходу и новая не выходят за её состав.
 * @param {Array<{a: string, n: number}>} list состав @param {Record<string, number>} done сделано за ход @param {string} id
 */
export function multiFits(list, done, id) {
  const now = { ...done, [id]: (done[id] || 0) + 1 };
  return Object.entries(now).every(([k, n]) => n <= (list.find((m) => m.a === k)?.n || 0));
}

/** Сколько атак уже сделано за ход. @param {Record<string, number>} done */
const madeAll = (done) => Object.values(done).reduce((k, n) => k + n, 0);

/**
 * Мультиатаки существа, в которых есть это действие, с посчитанным составом. Их бывает несколько: «две атаки мечом
 * или две луком» — две записи, и ходу подходит любая, в которую укладывается сделанное.
 * @param {Ctx} c @param {any} s @param {any} x @param {string} id
 */
function multisWith(c, s, x, id) {
  return (x.actions || []).filter((/** @type {any} */ a) => (a.multi || []).some((/** @type {any} */ m) => m.a === id))
    .map((/** @type {any} */ a) => ({ rec: a, list: a.multi.map((/** @type {any} */ m) => ({ a: m.a, n: Math.floor(numOf(c, s, m.n)) })) }));
}

/**
 * Может ли призванный действовать сейчас и что это стоит (только в бою). Тратит время его хода.
 * @param {Ctx} c @param {any} s @param {any} x существо @param {any} a действие @param {{react?:boolean, basic?:boolean}} o
 */
function spendSum(c, s, x, a, o) {
  const name = x.n;
  if (s.away) c.no('away', `«${name}» спрятан. Сначала позовите его обратно`, { go: 'summon.away' });
  // последствие сделанного раньше (цель горит, рана кровоточит, проглоченного жжёт кислота): своего хода оно не тратит и идёт,
  // даже если само существо сейчас действовать не может
  if (a.cost === 'free' && !o.react) return;
  if ((s.cond || []).some((/** @type {string} */ k) => NO_ACT.includes(k))) c.no('incapacitated', `«${name}» сейчас не может действовать. Снимите состояние, когда оно закончится`, { go: 'summon.cond' });
  // верхом: управляемый скакун — только Рывок, Отход, Уклонение
  if (s.ride && !o.react && !(o.basic && ['dash', 'disengage', 'dodge'].includes(a.id))) {
    c.no('ride', `Пока вы верхом, «${name}» только бежит, отходит или уклоняется. Спешьтесь, чтобы он действовал сам`, { go: 'summon.ride' });
  }
  if (!c.fight) return;
  // легендарное действие — в конце чужого хода
  if (s.on && x.legendary?.acts.includes(a)) c.no('wait', `Легендарное действие «${name}» делает в конце чужого хода, а сейчас идёт его ход`);
  /** @type {any} */
  const u = (s.used = s.used || {});
  const cost = o.react ? 'reaction' : a.cost;
  // срабатывает само, в любой ход (Страж веры, Верный пёс, Исцеляющий дух): время хода не тратится
  if (cost === 'auto') return;
  if (cost === 'reaction') {
    if (u.reaction) c.no('no-reaction', `Реакция «${name}» уже потрачена. Она вернётся в начале его хода`);
    u.reaction = 1;
    return;
  }
  if (!s.on) {
    const t = turnOf(s);
    if (t === 'after-me') c.no('wait', `«${name}» ходит сразу после вас. Закончите свой ход`, { go: 'turn.end' });
    if (t === 'my-turn') c.no('wait', `«${name}» действует в ваш ход. Начните свой ход`, { go: 'turn.start' });
    c.no('wait', `Сейчас не его ход. Когда придёт очередь призванных, нажмите «Их ход»`, { go: 'summon.turn' });
  }
  // без приказа — только Уклонение (стальной защитник, гомункул); пушка без приказа ничего не делает
  if (orderOf(s) !== 'none' && !s.go && !(o.basic && a.id === 'dodge')) {
    c.no('order', `Сначала прикажите «${name}» (${orderOf(s) === 'bonus' ? 'бонусное действие' : 'действие'}). Без приказа он только уклоняется`, { go: 'summon.order' });
  }
  // приказ бонусным действием (Исключительная дрессировка): Рывок, Отход или Помощь; вместо вашей атаки — только атака
  if (s.go && s.lim === 'move' && !(o.basic && ['dash', 'disengage', 'help', 'dodge'].includes(a.id))) {
    c.no('order-move', `Приказ бонусным действием: «${name}» бежит, отходит или помогает. Чтобы он атаковал, прикажите действием`, { go: 'summon.order' });
  }
  if (s.go && s.lim === 'attack' && !a.atk && !a.multi && !(o.basic && a.id === 'dodge')) {
    c.no('order-attack', `Вместо вашей атаки «${name}» только атакует. Для другого действия прикажите бонусным действием`, { go: 'summon.order' });
  }
  if (cost === 'bonus') {
    if (u.bonus) c.no('no-bonus', `Бонусное действие «${name}» уже потрачено`);
    u.bonus = 1;
    return;
  }
  // действие: мультиатака даёт несколько атак за одно действие
  const ms = o.basic ? [] : multisWith(c, s, x, a.id);
  // Звериная ярость: по приказу Атака спутник бьёт дважды
  const fury = !ms.length && !o.basic && a.atk && s.atks !== undefined ? Math.floor(numOf(c, s, s.atks)) : 0;
  if (ms.length || fury > 1) {
    /** @type {Record<string, number>} */
    const done = u.atk || {};
    if (u.action && !u.multi) c.no('no-action', `Действие «${name}» уже потрачено`);
    // первая атака хода проходит всегда: одиночной атакой, даже если мультиатаки пока нет («половина круга, вниз»)
    const m = ms.find((/** @type {any} */ y) => multiFits(y.list, done, a.id)) ?? (u.action ? null : ms[0]);
    if (ms.length ? !m : madeAll(done) >= fury) c.no('no-action', `Все атаки «${name}» в этом ходу сделаны`);
    // перезаряжается вся мультиатака (Огненные удары мирмидона): платится один раз, первой атакой
    if (m?.rec.recharge && !u.action) payUses(c, s, m.rec);
    u.action = 1;
    u.multi = m ? m.rec.id : 'fury';
    u.atk = { ...done, [a.id]: (done[a.id] || 0) + 1 };
    return;
  }
  if (u.action) c.no('no-action', `Действие «${name}» уже потрачено`);
  u.action = 1;
}

/**
 * Может ли призванный сделать это прямо сейчас — для вида плитки (горит или погашена), без пробного хода. Условия те же,
 * что в spendSum и payUses; решает всё равно команда. Сверка с ней: tests/rules/summon-free.test.js.
 * @param {any} s призванный листа (derive sheet.sum[]) @param {any} a его атака, действие или общее действие
 * @param {{fight: boolean, basic?: boolean}} o идёт ли бой; basic — общее действие (Уклонение, Рывок…)
 */
export function sumFree(s, a, o) {
  const id = a.with ?? a.id;
  const atk = a.with !== undefined;
  if (s.missing || s.away) return false;
  if (a.left !== undefined && a.left <= 0) return false;
  if (a.stays) return true;
  if ((s.cond || []).some((/** @type {string} */ k) => NO_ACT.includes(k))) return false;
  // перезарядка целой мультиатаки (of): начатую в этом ходу добивают, хотя новая ещё не готова
  if (a.recharge && !a.recharge.ready && !(a.recharge.of && o.fight && (s.used?.atk?.[id] || 0) > 0)) return false;
  if (atk && s.kind === 'familiar' && !s.atkOk) return false;
  const react = atk && s.kind === 'familiar' && s.atkOk === 'react';
  if (s.ride && !react && !(o.basic && ['dash', 'disengage', 'dodge'].includes(id))) return false;
  if (!o.fight) return true;
  if (a.legend && s.on) return false;
  const u = s.used || {};
  const cost = react ? 'reaction' : a.cost ?? 'action';
  if (cost === 'auto') return true;
  if (cost === 'reaction') return !u.reaction;
  if (!s.on) return false;
  const dodge = !!o.basic && id === 'dodge';
  if (s.order !== 'none' && !s.go && !dodge) return false;
  if (s.go && s.lim === 'move' && !(o.basic && ['dash', 'disengage', 'help', 'dodge'].includes(id))) return false;
  if (s.go && s.lim === 'attack' && !atk && !dodge) return false;
  if (cost === 'bonus') return !u.bonus;
  if (!u.action) return true;
  // действие начато мультиатакой (или Звериной яростью): остались ли в нём такие атаки
  const done = u.atk || {};
  if (o.basic || !Object.keys(done).length) return false;
  const ms = (s.multis || []).filter((/** @type {any} */ m) => m.list.some((/** @type {any} */ y) => y.a === id));
  return ms.length ? ms.some((/** @type {any} */ m) => multiFits(m.list, done, id)) : atk && madeAll(done) < (s.fury || 0);
}

/** Ограниченные использования и перезарядка действия существа. @param {Ctx} c @param {any} s @param {any} a */
function payUses(c, s, a) {
  const p = poolOf(c.rules.creatures.get(s.id), a.id);
  if (p) {
    if (poolLeft(s, p) < 1) c.no('spent', `На «${a.n}» очков не хватает: легендарные действия вернутся в начале его хода`);
    s.pool = (s.pool || 0) + p.cost;
  }
  if (a.recharge) {
    if ((s.rc || []).includes(a.id)) c.no('recharge', `«${a.n}» перезаряжается: к6 в начале его хода, на ${a.recharge}–6 снова готово`);
    s.rc = [...(s.rc || []), a.id];
  }
  if (a.use) {
    const n = numOf(c, s, a.use.n);
    const used = s.uses?.[a.id] || 0;
    if (used >= n) c.no('no-uses', `«${a.n}» больше нельзя до отдыха`, { go: /** @type {string[]} */ ([]).concat(a.use.on).includes('short') ? 'rest.short' : 'rest.long' });
    s.uses = { ...(s.uses || {}), [a.id]: used + 1 };
  }
}

/** Вид урона части: выбор существа, выбор игрока (список). @param {Ctx} c @param {any} s @param {any} d @param {string|undefined} type */
function dmgType(c, s, d, type) {
  const t = substOf(c, s)(d.t);
  if (Array.isArray(t)) {
    if (!type || !t.includes(type)) c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
    return type;
  }
  return t;
}

/**
 * Бросить урон действия существа. Часть apart — урон спасброска, а не удара (яд паука): на крите не удваивается.
 * @param {Ctx} c @param {any} s @param {any} a @param {{crit?:boolean, type?:string, how?:string}} o
 */
function rollDmg(c, s, a, o) {
  const sub = substOf(c, s);
  // спутник Повелителя зверей: бонус мастерства к урону (к первой части); Пляска смерти: модификатор заклинателя (add)
  // bare — без прибавок (Наполненные удары дрейка: ровно 1к6)
  // Неживые рабы (dmgAdd): прибавка только к урону атак оружием
  const plus = a.bare ? '' : (s.pb ? ' + pb' : '') + (s.add !== undefined ? ` + (${s.add})` : '') + (s.dmgAdd !== undefined && a.atk?.endsWith('-weapon') ? ` + ${s.dmgAdd}` : '');
  return strikeParts(a, o.how).map((/** @type {any} */ d, /** @type {number} */ i) => c.dice(sub(String(d.d)) + (i === 0 ? plus : ''), {
    kind: 'dmg', of: a.id, tags: [s.dmgT && a.atk && !d.apart ? s.dmgT : dmgType(c, s, d, o.type)], owner: ownerOf(s), more: { slot: s.slot ?? 0 }, crit: o.crit && !d.apart,
  }).id);
}

/** Урон бросков по видам (для цели боя с хитами). @param {Ctx} c @param {string[]} ids */
function byType(c, ids) {
  /** @type {Record<string, number>} */
  const by = {};
  for (const id of ids) {
    const e = (c.h.log || []).find((/** @type {any} */ x) => x.id === id);
    if (!e) continue;
    const t = e.tags?.[0] ?? 'none';
    by[t] = (by[t] || 0) + e.total;
  }
  return by;
}

/**
 * Преимущество и помеха атаки призванного: его состояния, состояния цели боя (foe), общие свойства и умения
 * (Тактика стаи — союзник рядом: near; Кровавое бешенство — у цели хитов меньше максимума; «цель испугана»).
 * @param {Ctx} c @param {any} s @param {any} x @param {any} a @param {any} cmd
 * @returns {{how: number, why: string[], ask: string[], used: any[]}}
 */
function atkAdv(c, s, x, a, cmd) {
  const conds = s.cond || [];
  const adv = [cmd.adv ?? 0];
  /** @type {string[]} */
  const why = [];
  /** @type {string[]} */
  const ask = [];
  if (conds.some((/** @type {string} */ k) => ATK_DIS.includes(k))) adv.push(-1);
  if (conds.includes('invisible')) adv.push(1);
  /** @type {any[]} */
  let usedAdv = [];
  const melee = String(a.atk).startsWith('melee');
  /** @type {any} */
  const foe = cmd.foe !== undefined ? foesOf(c.st).find((/** @type {any} */ f) => f.id === cmd.foe) : null;
  if (cmd.foe !== undefined && !foe) c.no('none', 'Такой цели нет на поле боя');
  if (foe) {
    // Огонь фей и Направляющий снаряд героя помогают и его призванным
    const fa = foeAdv(c.st, foe.id, { range: melee ? 'melee' : 'ranged' }, c.rules);
    adv.push(...fa.adv);
    why.push(...fa.why);
    usedAdv = fa.used || [];
  }
  const tags = foe ? foeTags(c.st, foe.id)?.tags || [] : [];
  for (const t of x.traits || []) {
    for (const m of t.mods || []) {
      if (m.k !== 'adv.attack') continue;
      const w = String(m.if || '');
      if (!w) { adv.push(1); why.push(t.n); } else if (w === 'ally:near') {
        if (cmd.near === true) { adv.push(1); why.push(`${t.n}: союзник рядом с целью`); }
        else if (cmd.near === undefined) ask.push('near');
      } else if (w === 'hp:half') {
        if (s.hp.cur * 2 <= hpMaxOf(c, s)) { adv.push(1); why.push(`${t.n}: хитов половина или меньше`); }
      } else if (w.startsWith('target:')) {
        const want = w.slice(7).split('|');
        if (foe && want.some((k) => tags.includes(k))) { adv.push(1); why.push(`${t.n}`); }
      }
    }
  }
  if (propsOf(x).frenzy && melee && foe?.hp && foe.hp.cur < foe.hp.max) { adv.push(1); why.push('Кровавое бешенство: цель ранена'); }
  const up = adv.some((v) => v > 0);
  const down = adv.some((v) => v < 0);
  return { how: up && down ? 0 : up ? 1 : down ? -1 : 0, why, ask, used: usedAdv };
}

/**
 * summon.attack {uid, with, mode?, adv?, react?, type?, how?}: атака призванного.
 * mode 'hit' (по умолчанию) — бросок атаки; 'dmg' — урон после попадания; 'crit' — урон критического попадания.
 * how — каким было попадание (onHit): двумя руками, по испуганной цели. В ответе на бросок out.attack.hits — что спросить
 * у игрока, out.attack.how — что ядро знает само (бросок был с преимуществом).
 * react — атака реакцией (провоцированная атака). Попал ли — говорит мастер.
 * @param {Ctx} c @param {any} cmd
 */
export function summonAttack(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const a0 = actOf(x, cmd.with);
  if (!a0 || !a0.atk) c.no('bad', 'У него нет такой атаки');
  const a = nowAct(a0, { cur: s.hp.cur, max: hpMaxOf(c, s) });
  const mode = cmd.mode ?? 'hit';
  const p = propsOf(x);
  if (mode === 'dmg' || mode === 'crit') {
    const rolls = rollDmg(c, s, a, { crit: mode === 'crit', type: cmd.type, how: cmd.how });
    // натиск и прыжок на добычу: пробежал к цели не меньше feet футов по прямой и попал этой атакой
    const ch = chargeOf(x, a.id);
    const dc = (/** @type {any} */ v) => dcOf(c, s, v);
    // урон спасброска (яд паука) — отдельно от удара, слова цели — те же, что в облике (strike.js)
    const apart = strikeParts(a, cmd.how).map((/** @type {any} */ d, /** @type {number} */ i) => (d.apart ? rolls[i] : '')).filter(Boolean);
    if (ch && cmd.charge) {
      const sub = substOf(c, s);
      for (const d of ch.dmg || []) rolls.push(c.dice(String(d.d), { kind: 'dmg', of: a.id, tags: [String(sub(d.t))], owner: ownerOf(s), more: { slot: s.slot ?? 0 }, crit: mode === 'crit' }).id);
      c.out.charge = chargeSay(ch, dc);
    }
    const say = strikeSay(a, dc);
    if (say) c.out.strike = { n: a.n, ...say };
    c.out.rolls = rolls;
    if (apart.length) {
      const by = byType(c, apart);
      c.out.apart = { rolls: apart, by, total: Object.values(by).reduce((n, v) => n + v, 0), late: Object.fromEntries(apart.map((/** @type {string} */ id) => [id, lateOf(a)])) };
    }
    if (p.magicAtk) c.out.magic = true;
    // цель боя с хитами: урон отнимается сам, с её сопротивлениями
    if (cmd.foe !== undefined) hurtFoe(c, cmd.foe, byType(c, rolls));
    return;
  }
  // фамильяр сам не атакует: только по приказу Договора цепи (реакцией) или Наделения повелителя цепи (в свой ход)
  let react = !!cmd.react;
  if (s.kind === 'familiar') {
    if (s.away) c.no('away', `«${x.n}» спрятан. Сначала позовите его обратно`, { go: 'summon.away' });
    if (!s.atkOk) {
      c.no('no-attack', s.chain || s.invest ? 'Фамильяр атакует только по приказу. Отдайте приказ' : 'Фамильяр не атакует: он помогает, разведывает и передаёт заклинания касанием', s.chain || s.invest ? { go: 'summon.order' } : {});
    }
    if (s.atkOk === 'react') react = true;
  }
  spendSum(c, s, x, a, { react });
  payUses(c, s, a);
  if (s.kind === 'familiar') delete s.atkOk;
  const hit = numOf(c, s, a.hit) + (s.pb ? c.num('pb', ownerOf(s)) : 0) + (s.add !== undefined ? numOf(c, s, s.add) : 0) + (s.hitAdd !== undefined ? numOf(c, s, s.hitAdd) : 0);
  const { how, why, ask, used } = atkAdv(c, s, x, a, cmd);
  const r = rollD20({ adv: how }, c.src);
  for (const u of used) if ((c.st.act || []).includes(u)) endAct(c, u);
  /** @type {any} */
  const e = { kind: 'attack', dice: r.dice.map((v) => ({ d: 20, v })), mod: hit, adv: how, crit20: 20, of: a.id, tags: [s.uid], sum: s.uid };
  d20Total(e);
  c.logRoll(e);
  /** @type {any} */
  const out = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, with: a.id, uid: s.uid };
  if (why.length) out.why = why;
  // что ядро не знает и экран может спросить: союзник рядом с целью (Тактика стаи), пробежал ли для натиска
  if (ask.length) out.ask = ask;
  const run = chargeOf(x, a.id);
  if (run) out.charge = run.feet ?? 20;
  if (p.magicAtk) out.magic = true;
  const hits = (a.onHit || []).filter((/** @type {any} */ y) => !y.adv).map((/** @type {any} */ y) => ({ id: y.id, n: y.n }));
  if (hits.length) out.hits = hits;
  const own = how > 0 && (a.onHit || []).find((/** @type {any} */ y) => y.adv);
  if (own) out.how = own.id;
  c.out.attack = out;
  c.dirty();
}

/**
 * summon.use {uid, act, type?}: действие призванного без броска атаки (дыхание со спасброском, лечение, Уклонение,
 * Рывок, Отход, Помощь, Засада). Урон и лечение бросаются; кому — решает игрок (summon.heal, hp.heal).
 * @param {Ctx} c @param {any} cmd
 */
export function summonUse(c, cmd) {
  const s = find(c, cmd.uid);
  const x = c.rules.creatures.get(s.id);
  const basic = ['dodge', 'dash', 'disengage', 'help', 'hide'].includes(cmd.act) ? basicAct(c.rules, cmd.act) : undefined;
  const a = actOf(x, cmd.act) ?? basic;
  if (!a) c.no('bad', 'У него нет такого действия');
  if (!basic && a.atk) c.no('bad', 'Это атака: бросок атаки', { go: 'summon.attack' });
  if (!basic && a.multi) c.no('bad', 'Мультиатака — это несколько атак: бросайте каждую', { go: 'summon.attack' });
  spendSum(c, s, x, a, { basic: !!basic });
  if (!basic) payUses(c, s, a);
  /** @type {any} */
  const out = { act: a.id, uid: s.uid };
  if (!basic) {
    if (a.save) {
      out.save = a.save.ab;
      out.dc = dcOf(c, s, a.save.dc);
      if (a.save.half) out.half = true;
    }
    if (a.dmg) out.rolls = rollDmg(c, s, a, { type: cmd.type });
    if (a.heal) out.heal = c.dice(substOf(c, s)(String(a.heal)), { kind: 'heal', of: a.id, owner: ownerOf(s), more: { slot: s.slot ?? 0 } }).id;
    if (a.thp) out.thp = c.dice(substOf(c, s)(String(a.thp)), { kind: 'thp', of: a.id, owner: ownerOf(s), more: { slot: s.slot ?? 0 } }).id;
  }
  c.emit('use', { act: a.id });
  c.out.use = out;
  c.dirty();
  // запас создания кончился (Страж веры нанёс 60 урона): оно исчезает
  const p = basic ? null : poolOf(x, a.id);
  if (p?.end && poolLeft(s, p) < 1) dropOne(c, s.uid, 'gone');
}

/**
 * Отдых: ограниченные использования действий призванных возвращаются (стальной защитник: «Починка» 3 раза до
 * продолжительного отдыха).
 * @param {Ctx} c @param {string[]} when
 */
export function summonsRecharge(c, when) {
  for (const s of c.st.sum || []) {
    if (!s.uses) continue;
    const x = c.rules.creatures.get(s.id);
    for (const id of Object.keys(s.uses)) {
      if (id === HARDY && (when.includes('short') || when.includes('long'))) { delete s.uses[id]; continue; }
      const a = actOf(x, id);
      if (a?.use && /** @type {string[]} */ ([]).concat(a.use.on).some((w) => when.includes(w))) delete s.uses[id];
    }
    if (!Object.keys(s.uses).length) delete s.uses;
  }
}
