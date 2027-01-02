// Окна «Призванных»: «Хиты», «Броски» (спасброски и проверки), «Состояния», «О существе», шаги атаки, приказ, призыв.
// Сама вкладка — tabs/summon2.js.
// Экран ничего не считает: ядро решает, можно ли, сколько стоит и что сделать (no.n, no.go, need).

import { CANNON } from '../../core/artificer.js';
import { gunName, isCannon } from '../own.js';
import { gunSheet } from './cannon.js';
import { explainTap } from '../roll-explain.js';
import { CONDITIONS, LANGS, DAMAGE, ABILITY_NAMES, SKILLS } from '../../format/dict.js';
import { beings } from '../../format/kin.js';
import { textsOf } from '../texts.js';
import { descLink, srcRef, originBox, actOrigin, onName } from '../desc.js';
import { signed, roman, spellFacts, kindWords } from '../words.js';
import { partHead } from '../heads.js';
import { el, useBtn, say, sayMarked, vals, modeRow } from './parts.js';
import { throwCard } from '../throw-card.js';
import { spendMarkOf, spellReady } from './charges.js';
import { dice } from './bag.js';
import { dmgPicks } from '../picks.js';
import {
  askNeed, askThen, askOf, pickLabel, noLine, fixLine, castButtons, numField,
  logOf, d20Text, useHead, dmgWord, COST_WORDS, rollOut, useMark, inWin, useTail, saveLine, lateWords,
} from './fight.js';
import { leaveAfter, LEAVE, moreMark } from '../leave.js';
import { actsOf } from '../drawer.js';
import { tileOf, marksOf } from '../tile.js';
import { rollTile, condTile, deedBtn, advSwitch, softBtn } from '../kit.js';
import { modeSwitch, manySwitch } from '../modes.js';
import { sumPick } from './summon2.js';
import { strikeInto, strikeWays } from './strike.js';
import { SENSES, SENSE_TEXT } from './character.js';
import { numTile, addFact, factBox } from '../nums.js';
import { linkBtn } from '../buttons.js';
import { drakeN, drakeOpen, isDrake } from './drake.js';

/** Когда ходит призванный. @type {Record<string,string>} */
const TURN_WORDS = {
  'after-me': 'ходит сразу после вас',
  'own-init': 'ходит в свою очередь инициативы',
  'my-turn': 'действует в ваш ход',
};
/** Чем отдают приказ. @type {Record<string,string>} */
export const ORDER_WORDS = { none: 'слушается сам', bonus: 'приказ бонусным действием', action: 'приказ действием' };
/** Общие действия, которые призванный может сделать сам (без атаки). */
export const SUM_BASIC = ['dodge', 'dash', 'disengage', 'help', 'hide'];
/** Скорости словами. @type {Record<string,string>} */
const SPEED_WORDS = { walk: '', fly: 'полёт', swim: 'плавание', climb: 'лазание', burrow: 'копание' };
/** Скорости по одной: «30», «полёт 60»; hover — не скорость, а признак «парит». @param {any} s @returns {string[]} */
export const speedList = (s) => Object.entries(s.speed || {}).filter(([k]) => k !== 'hover').map(([k, v]) => `${SPEED_WORDS[k] ? SPEED_WORDS[k] + ' ' : ''}${v}`);
/** Чувства словами. @type {Record<string,string>} */
const SENSE_WORDS = { darkvision: 'тёмное зрение', blindsight: 'слепое зрение', tremorsense: 'чувство вибрации', truesight: 'истинное зрение' };

// ——— кто рядом ———

/** Призванные с номером, если одинаковых несколько («Волк 2»). @param {any} ctx */
export function sumList(ctx) {
  /** @type {any[]} */
  const all = ctx.sheet.sum || [];
  /** @type {Record<string, number>} */
  const seen = {};
  const many = (/** @type {string} */ id) => all.filter((x) => x.id === id).length > 1;
  return all.map((s) => {
    // пушку зовут по её виду
    if (isCannon(s)) return { s, name: gunName(ctx, s) };
    seen[s.id] = (seen[s.id] || 0) + 1;
    return { s, name: many(s.id) ? `${s.n} ${seen[s.id]}` : (isDrake(s) && drakeN(ctx)) || s.n || s.id };
  });
}

/** Срок словами: «3 round» → «3 раунда». @param {string} left */
export function leftWord(left) {
  const m = /^(\d+) (round|min|h|d)$/.exec(String(left || ''));
  if (!m) return '';
  let n = Number(m[1]);
  let u = m[2];
  // больше двух суток — днями
  if (u === 'h' && n > 48 && n % 24 === 0) { n /= 24; u = 'd'; }
  const w = { round: ['раунд', 'раунда', 'раундов'], min: ['минута', 'минуты', 'минут'], h: ['час', 'часа', 'часов'], d: ['день', 'дня', 'дней'] }[/** @type {'round'} */ (u)];
  const k = n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2;
  return `${n} ${w[k]}`;
}

// ——— шторка призванного ———

/** @typedef {'act'|'roll'|'hp'|'cond'|'info'} SumMode */

/**
 * Окно призванного: одна часть его листа (броски, хиты, состояния, о существе). Отозвать — tabs/recall.js.
 * @param {any} ctx @param {string} uid @param {{mode?: SumMode, note?: string, adv?: number, magic?: boolean, heal?: boolean, gone?: boolean}} [st] gone — только что погиб, и читать в окне больше нечего
 */
export function sumSheet(ctx, uid, st = {}) {
  const list = sumList(ctx);
  const x = list.find((y) => y.s.uid === uid);
  if (!x) {
    // окно уже уходит само (leave.js), а слова о погибшем ещё не прочитаны: их говорит лист следующего существа
    if (st.gone && list.length) { sumPick(ctx, '', st.note || ''); return; }
    ctx.drawer.show({ title: 'Призванный ушёл', body: (box) => { if (st.note) box.append(moreMark(el('p', 'ft-note', st.note), 'ушёл последний, вкладки больше нет: что случилось, читают здесь')); say(box, 'Его больше нет рядом. Вернуть последний шаг можно кнопкой «Отменить» вверху экрана.'); } });
    return;
  }
  const s = x.s;
  const mode = st.mode || 'act';
  if (mode === 'act' || s.missing) { sumPick(ctx, uid, st.note); return; }
  // сам лист существа стоит на вкладке, окно — одна его часть, без переключателя
  ctx.drawer.show({
    title: { roll: 'Броски', hp: 'Хиты', cond: 'Состояния', info: 'О существе' }[/** @type {'hp'} */ (mode)], sub: x.name + (mode === 'hp' && s.hp && !s.noHarm ? `, ${s.hp.cur} из ${s.hp.max}` : ''),
    body: (box) => {
      if (st.note) box.append(el('p', 'ft-note sm-note', st.note));
      if (mode === 'roll') rollPart(ctx, box, x, st);
      else if (mode === 'hp') hpPart(ctx, box, x, st);
      else if (mode === 'cond') condPart(ctx, box, x);
      else { infoPart(ctx, box, x); loosePart(ctx, box, x); }
    },
  });
}

/**
 * Шаг через ядро для призванного: отказ — «что сделать» (приказ, его ход, состояния — прямо здесь), вопрос — кнопками.
 * @param {any} ctx @param {HTMLElement} out @param {any} cmd @param {(r: any) => void} done @param {() => void} again
 */
export function sumPlay(ctx, out, cmd, done, again) {
  /** Итог броска — по самому броску в журнале: в лотке к нему могли применить Знамение, Проблеск гениальности… @param {any} r0 */
  const fresh = (r0) => {
    const o = structuredClone(r0.out || {});
    const logE = (/** @type {string} */ id) => (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === id);
    for (const k of ['save', 'check']) {
      const e = o[k]?.roll ? logE(o[k].roll) : null;
      if (e) { o[k].total = e.total; if (e.ok !== undefined) o[k].ok = !!e.ok; }
    }
    const e = o.roll && o.total !== undefined ? logE(o.roll) : null;
    if (e) { o.total = e.total; o.crit = !!e.crit; o.fumble = !!e.fumble; }
    return { ...r0, out: o };
  };
  const send = (/** @type {any} */ c) => {
    /** @type {any} */
    let first;
    const r = ctx.play(c, (r2) => {
      if (r2.cancelled) { ctx.redraw(); again(); return; }
      if (r2.no || !first) return;
      ctx.redraw();
      done(fresh(first));
    });
    if (!r.no) first = r;
    if (r.no) {
      if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
      /** @type {Record<string, [string, () => void]>} */
      const HERE = {
        'summon.order': ['Отдать приказ', () => ctx.stay('приказ отдан, а само дело ещё впереди', () => sumPlay(ctx, out, { t: 'summon.order', uid: cmd.uid }, () => again(), again))],
        'summon.turn': ['Его ход', () => ctx.stay('его ход начат, а само дело ещё впереди', () => sumPlay(ctx, out, { t: 'summon.turn', uid: cmd.uid }, () => again(), again))],
        'summon.cond': ['Открыть «Состояния»', () => sumSheet(ctx, cmd.uid, { mode: 'cond' })],
        'summon.attack': ['Открыть атаки', () => sumSheet(ctx, cmd.uid, { mode: 'act' })],
      };
      const h = HERE[r.no.go];
      if (!h) { noLine(ctx, out, r.no, again); return; }
      fixLine(out, r.no.n, h[0], () => { h[1](); ctx.redraw(); });
      return;
    }
    ctx.redraw();
    done(r);
  };
  send(cmd);
}

/** Сумма бросков урона по видам: {total, by}. @param {any} ctx @param {string[]} ids */
export function sumRolls(ctx, ids) {
  /** @type {Record<string, number>} */
  const by = {};
  let total = 0;
  for (const id of ids || []) {
    const r = logOf(ctx, id);
    if (!r) continue;
    total += r.total;
    const t = r.tags?.[0] || '';
    by[t] = (by[t] || 0) + r.total;
  }
  return { total, by };
}

/** «огонь 10, колющий 4». @param {Record<string, number>} by */
export const byWords = (by) => Object.entries(by).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');

/** «2к6 + 3 колющий». @param {any[]} dmg */
export const dmgLine = (dmg) => (dmg || []).map((d) => `${dice(d.d)}${dmgWord(d.t) ? ' ' + dmgWord(d.t) : ''}`).join(' + ');

/**
 * Кнопка броска атаки призванного и всё после неё («попал / мимо», урон) в узле шагов flow.
 * @param {any} ctx @param {HTMLElement} flow @param {{s:any,name:string}} x @param {any} a
 * @param {() => any} [more] что добавить к команде (союзник рядом с целью) — спрашивается в миг нажатия
 * @param {string} [near] черта, которая даёт преимущество рядом с союзником: её имя под словом «Преимущество»
 */
export function atkStart(ctx, flow, x, a, more, near) {
  const start = () => {
    flow.replaceChildren();
    useMark(flow, true, 0);
    const out = el('div', 'ft-note');
    const cmdOf = () => {
      const m = more?.() || {};
      // преимущество дала Тактика стаи (near): второй раз его не называем
      return { t: 'summon.attack', uid: x.s.uid, with: a.with, ...(ctx.adv && !m.near ? { adv: ctx.adv } : {}), ...(a.cost === 'reaction' ? { react: true } : {}), ...m };
    };
    const fire = () => {
      useNow(ctx, flow, x, a.n, ['Попадание', 'Урон'], a);
      sumPlay(ctx, out, cmdOf(), (r) => hitResult(ctx, flow, x, a, logOf(ctx, r.out.attack?.roll), r.out.attack), start);
    };
    // низ карточки тот же, что у атаки героя (throw-card.js): слово мастера, умения и «Бросить 1к20 + 5»
    const T = throwCard(ctx, { cmds: () => [cmdOf()], fire, by: () => (near && more?.().near ? [near] : []) });
    if (T.draw()) { flow.append(T.zone, T.row, out); return; }
    flow.append(modeRow(ctx, start), deedBtn(`Бросить атаку ${signed(a.hit ?? 0)}`, fire), out);
  };
  start();
}

/**
 * Окно применения для дела призванного (атака, действие с кубиком). В листе существа дел много, поэтому
 * узел шагов называют в миг нажатия: бросок из него переедет в окно применения и останется там до конца. Плитки у
 * дел существа нет — сверху окна имя существа и дела. После конца лист существа рисуется заново (after), а не
 * закрывается: у существа бывает несколько атак за ход.
 * @param {any} ctx @param {HTMLElement} flow @param {{s: any, name: string}} x @param {string} n @param {string[]} [steps]
 * @param {any} [a] строка атаки или действия: сверху окна та же плитка, что нажали на вкладке
 */
export function useNow(ctx, flow, x, n, steps, a) {
  if (!ctx.useOn?.()) return;
  ctx.useFlow?.(flow, { name: `${x.name}: ${n}`, steps, ...(a ? { tile: useHead(tileOf(ctx, { kind: 'sum', s: x.s, a })) } : {}) });
}

/** Итог броска атаки и вопрос мастеру. @param {any} roll @param {any} at */
function hitResult(ctx, flow, x, a, roll, at) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  // окно применения: число, «из чего сложено» и слова «назовите мастеру» уже стоят под кубиком —
  // в панели остаются только кнопки шага (их двойники встают вниз окна)
  const win = inWin(flow);
  if (!win) {
    flow.append(rollOut(at?.total ?? roll?.total ?? '?', roll?.id, roll ? explainTap(ctx, el('small', 'tot-s', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : ''));
  }
  // каким было попадание: с преимуществом ядро знает само (how), про две руки и испуганную цель отвечает игрок (hits)
  const dmgGo = (/** @type {boolean} */ crit, charge = false, how = at?.how) => {
    const out = el('div', 'ft-note');
    useMark(flow, true, 1);
    sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, mode: crit ? 'crit' : 'dmg', ...(charge ? { charge: true } : {}), ...(how ? { how } : {}) }, (r) => {
      const late = r.out.apart?.rolls || [];
      const sum = sumRolls(ctx, r.out.rolls.filter((/** @type {string} */ id) => !late.includes(id)));
      flow.replaceChildren();
      useMark(flow, false, 1);
      // урон спасброска (яд паука) в сумму удара не идёт; удара без урона (Паутина) «0» не называют
      if (inWin(flow)) {
        if (!r.out.rolls.length) ctx.trayMean?.('Попал');
        else if (late.length) ctx.trayTotal?.({ total: sum.total, apart: late, late: lateWords(ctx, r) });
      } else if (r.out.rolls.length) {
        flow.append(rollOut(sum.total, r.out.rolls, byWords(sum.by)), el('p', 'drawer-foot', 'Назовите урон мастеру.'));
        if (late.length) flow.append(el('p', 'ft-note', lateWords(ctx, r)));
      }
      strikeInto(flow, r);
    }, () => {});
    flow.append(out);
  };
  // натиск и прыжок на добычу — ядро знает, что даёт разбег, а был ли он, знает игрок
  const ways = (/** @type {boolean} */ crit) => strikeWays(at || {}, crit, (o) => dmgGo(crit, !!o.charge, o.how));
  if (at?.crit) {
    if (!win) flow.append(el('p', 'ft-note', '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
    const c = deedBtn('Бросить урон крита', () => dmgGo(true));
    flow.append(c);
    flow.append(...ways(true));
    // ответ прямо в лотке (Алексей 2026-12-18, вариант В)
    ctx.trayAsk?.([{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
    return;
  }
  if (!win) flow.append(el('p', 'ft-note', at?.fumble ? '1 на кубике: промах, что бы ни было.' : 'Назовите число мастеру. Что он скажет?'));
  const two = el('div', 'ft-two');
  if (!at?.fumble) {
    const hit = deedBtn('Попал', () => dmgGo(false));
    two.append(hit);
  }
  if (!at?.fumble) flow.append(...ways(false));
  const miss = softBtn('Мимо', () => {
    flow.replaceChildren(el('p', 'ft-note', 'Мимо.'));
    useMark(flow, false);
    // в окне применения «Мимо» уже ответ: окно уходит само, лист существа рисуется заново
    useTail(ctx, flow, true);
  });
  two.append(miss);
  flow.append(two);
  const hitB = /** @type {HTMLButtonElement|null} */ (two.querySelector('.go:not(.go-soft)'));
  if (hitB) ctx.trayAsk?.([{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}

/**
 * Что случилось с ним вместе с уроном: удержался на 1 хите (стойкость нежити, «Неутомимый»), взорвался, умирая.
 * @param {any} ctx @param {any} out ответ ядра на summon.hurt
 */
export function hurtNote(ctx, out) {
  /** @type {string[]} */
  const p = [];
  if (out.absorb !== undefined) p.push(out.absorb ? `Этот урон его не ранит, а лечит: +${out.absorb} хитов.` : 'Этот урон его не ранит, а лечит, но хиты и так полны.');
  if (out.frail) p.push('Он тает от любого урона: заклинание кончилось, у ездока минута, чтобы спешиться.');
  if (out.fort) p.push(`Стойкость нежити: спасбросок Телосложения ${logOf(ctx, out.fort.roll)?.total ?? '?'} против ${out.fort.dc}, ${out.fort.ok ? 'остался 1 хит' : 'не удержался'}.`);
  if (out.hardy) p.push('Неутомимый: остался 1 хит. Снова так сможет после отдыха.');
  const b = out.burst;
  if (b) {
    const sum = b.rolls ? sumRolls(ctx, b.rolls) : null;
    const conds = (b.cond || []).map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()).join(', ');
    const what = [sum ? `урон ${sum.total} (${byWords(sum.by)})` : '', conds].filter(Boolean).join(', ');
    if (what) p.push(`Умирая, задевает всех в ${b.near} футах: ${b.save ? `спасбросок ${abWord(b.save)}, Сл ${b.dc}, провал: ` : ''}${what}${b.half ? ', успех: половина урона' : ''}.`);
  }
  return p.length ? ` ${p.join(' ')}` : '';
}

/** Погиб или ранен просто так: читать в окне нечего, и оно уходит само (leave.js). @param {any} r ответ ядра на summon.hurt */
const quiet = (r) => leaveAfter({ t: 'summon.hurt' }, r, false, null) === LEAVE;

/** Бросок без вида урона: сколько хитов засыпает, сколько минут, сколько крови выпито. @param {any[]|undefined} dmg */
export const justNumber = (dmg) => !!dmg?.length && dmg.every((/** @type {any} */ d) => d.t === 'none');

/** Итог действия словами. @param {any} ctx @param {any} a @param {any} u */
export function useNote(ctx, a, u) {
  if (!u) return `${a.n}: готово.`;
  const p = [`${a.n}: готово.`];
  if (u.save) p.push(`Цели делают спасбросок ${abWord(u.save)}, Сл ${u.dc}${u.half ? ', при успехе половина урона' : ''}.`);
  // без вида урона — просто число: сколько хитов засыпает, сколько минут, сколько крови выпито
  if (u.rolls?.length) { const sum = sumRolls(ctx, u.rolls); p.push(justNumber(a.dmg) ? `Выпало ${sum.total}.` : `Урон ${sum.total} (${byWords(sum.by)}).`); }
  if (u.heal) p.push(`Лечение ${logOf(ctx, u.heal)?.total ?? '?'}: запишите тому, кого лечили.`);
  if (u.thp) p.push(`Временные хиты ${logOf(ctx, u.thp)?.total ?? '?'}.`);
  return p.join(' ');
}

/** Характеристика в родительном падеже. @param {string} ab */
export function abWord(ab) {
  return { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' }[ab] || ab;
}

/** Первая буква заглавная. @param {string} t */
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

/**
 * Часть «Хиты»: ранили (с видом урона, если важен) или вылечили.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x @param {{heal?: boolean}} st
 */
function hpPart(ctx, box, x, st) {
  const s = x.s;
  if (s.noHarm) {
    say(box, 'Это создание заклинания: ранить его нельзя. Оно исчезает, когда кончается заклинание.');
    return;
  }
  // то же окно, что у героя (fight.js hpSheet): сверху что случилось, внизу одна кнопка с самим делом
  const heal = !!st.heal;
  const again = (/** @type {string} */ note) => sumSheet(ctx, s.uid, { mode: 'hp', note, heal });
  box.append(modeSwitch([{ v: 'hurt', n: 'Ранили' }, { v: 'heal', n: 'Вылечили' }], heal ? 'heal' : 'hurt',
    (v) => sumSheet(ctx, s.uid, { mode: 'hp', heal: v === 'heal' }), { label: 'Что случилось', hide: true, key: 'hp' }));
  const out = el('div', 'ft-note');
  if (heal) {
    const f = numField('Сколько вылечили');
    const go = deedBtn('Вылечить', () => {
      const n = Math.floor(Number(f.inp.value));
      if (!(n > 0)) { out.textContent = 'Впишите, сколько лечения.'; return; }
      sumPlay(ctx, out, { t: 'summon.heal', uid: s.uid, n }, () => sumSheet(ctx, s.uid, { note: `Вылечили. Хиты: ${(ctx.sheet.sum || []).find((/** @type {any} */ y) => y.uid === s.uid)?.hp.cur ?? '?'} из ${s.hp.max}.` }), () => again(''));
    });
    box.append(f.lab, go, out);
    return;
  }
  // какие виды урона важны: у него сопротивление, иммунитет или уязвимость
  // сопротивление немагическому оружию: дробящий, колющий, рубящий тоже важны (ядро спросит, магический ли удар)
  const nm = s.props?.nm ? (s.props.nm.t || ['blunt', 'pierce', 'slash']) : [];
  // стойкость нежити: от урона излучением она не спасает (MM, Undead Fortitude), поэтому излучение тоже важно
  const fort = !!s.props?.fort;
  const kinds = [...new Set([...s.res, ...s.imm, ...s.vuln, ...nm, ...(fort ? ['rad'] : [])])].filter((t) => DAMAGE[/** @type {keyof typeof DAMAGE} */ (t)]);
  // в стае урон можно записать сразу нескольким
  const hurt = numField('Сколько урона');
  const pack = !nm.length ? packPart(ctx, box, x) : null;
  box.append(hurt.lab);
  /** @type {string|undefined} */
  let type;
  if (kinds.length) {
    const nmWord = nm.length ? `${s.props.nm.imm ? 'иммунитет' : 'сопротивление'} к немагическому оружию${s.props.nm.but === 'silver' ? ' (кроме посеребрённого)' : s.props.nm.but === 'adamantine' ? ' (кроме адамантинового)' : ''}` : '';
    box.append(el('p', 'drawer-foot', `Вид урона важен: ${[resWords(s), nmWord, fort ? 'излучение: стойкость нежити от него не спасает' : ''].filter(Boolean).join('; ')}. Если урон другой, не выбирайте.`));
    box.append(dmgPicks(kinds, { label: 'Вид урона', set: (t, on) => { type = on ? t : undefined; } }));
  }
  const go = deedBtn('Записать урон', () => {
    const n = Math.floor(Number(hurt.inp.value));
    if (!(n > 0)) { out.textContent = 'Впишите, сколько урона.'; return; }
    if (pack && pack.others().length) {
      pack.hurt({ t: 'summon.hurt', n, ...(type ? { type } : {}) }, out, again);
      return;
    }
    sumPlay(ctx, out, { t: 'summon.hurt', uid: s.uid, n, ...(type ? { type } : {}) }, (r) => {
      const hp = r.events.find((/** @type {any} */ e) => e.t === 'summon.hp');
      const gone = r.events.some((/** @type {any} */ e) => e.t === 'summon.out');
      const how = { res: 'сопротивление, вдвое меньше', imm: 'иммунитет, урона нет', vuln: 'уязвимость, вдвое больше' }[/** @type {'res'|'imm'|'vuln'} */ (hp?.res)] || '';
      const got = hp ? -hp.n : n;
      const note = `${r.out.absorb !== undefined ? '' : `Урон ${got}${how ? ` (${how})` : ''}.`}${gone ? r.out.frail ? '' : ` Хиты на нуле: ${x.name} исчезает.` : ` Осталось ${hp?.cur ?? '?'} хитов.`}${hurtNote(ctx, r.out)}`;
      sumSheet(ctx, s.uid, { note, gone: quiet(r) });
    }, () => again(''));
  });
  box.append(go, out);
}

/**
 * Стая одинаковых существ: кого ещё задело тем же уроном (огненный шар по восьми волкам). Свой уже отмечен.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x
 */
function packPart(ctx, box, x) {
  const all = sumList(ctx).filter((y) => y.s.id === x.s.id && (y.s.uid === x.s.uid || !y.s.away));
  if (all.length < 2) return null;
  const mates = all.filter((y) => y.s.uid !== x.s.uid);
  /** @type {Set<string>} */
  const on = new Set();
  const wrap = manySwitch(all.map((y) => ({ v: y.s.uid, n: y.name, fix: y.s.uid === x.s.uid, data: { uid: y.s.uid } })), (uid, yes) => { if (yes) on.add(uid); else on.delete(uid); }, { label: 'Кого задело тем же уроном', hide: true, key: 'hit' });
  box.append(el('p', 'tk-field-n', 'Кого задело тем же уроном'), wrap);
  return {
    others: () => [...on],
    /**
     * Один и тот же урон каждому отмеченному. Сначала все вопросы ядра (стойкость нежити: был ли крит), и только потом
     * запись: ответ один на всю стаю, удар общий. В итоге названы только те, кому урон записан (ОБ-2).
     * @param {any} cmd summon.hurt без uid @param {HTMLElement} out куда спросить @param {(note: string) => void} again
     */
    hurt: (cmd, out, again) => {
      const hit = [x, ...mates.filter((y) => on.has(y.s.uid))];
      const send = (/** @type {any} */ c) => {
        for (const y of hit) {
          const q = askOf(ctx, { ...c, uid: y.s.uid });
          if (q.need) { askNeed(ctx, out, q.no, c, send); return; }
        }
        /** @type {Array<{y: {s: any, name: string}, r: any}>} */
        const all = [];
        let over = false;
        const hpOf = (/** @type {string} */ uid) => (ctx.hero.state?.sum || []).find((/** @type {any} */ v) => v.uid === uid)?.hp?.cur;
        const was = new Map(hit.map((h) => [h.s.uid, hpOf(h.s.uid)]));
        const tell = () => {
          ctx.redraw();
          const done = all.filter((e) => !e.r.no);
          const gone = done.filter((e) => e.r.events.some((/** @type {any} */ v) => v.t === 'summon.out')).map((e) => e.y.name);
          // сопротивление, иммунитет и уязвимость у одинаковых существ одинаковые
          const hp = done.map((e) => e.r.events.find((/** @type {any} */ v) => v.t === 'summon.hp')).find((v) => v?.res);
          const said = done.map((e) => { const more = hurtNote(ctx, e.r.out); return more ? ` ${e.y.name}:${more}` : ''; }).join('');
          const not = all.filter((e) => e.r.no).map((e) => ` ${e.y.name}: урон не записан. ${e.r.no.n}.`).join('');
          const note = `${done.length ? `Урон ${hp ? -hp.n : c.n}: ${done.map((e) => e.y.name).join(', ')}.` : ''}${gone.length ? ` ${gone.length > 1 ? 'Исчезли' : 'Исчез'}: ${gone.join(', ')}.` : ''}${said}${not}`.trim();
          sumSheet(ctx, x.s.uid, { note, gone: all.every((e) => e.r.no || quiet(e.r)) });
        };
        for (const y of hit) {
          const e = { y, r: /** @type {any} */ (null) };
          e.r = ctx.play({ ...c, uid: y.s.uid }, (/** @type {any} */ r2) => {
            if (over) return;
            if (r2.cancelled) {
              over = true;
              ctx.redraw();
              // бросок вернули в руку: кому урон остался записан, скажем по самому герою
              const left = hit.filter((h) => hpOf(h.s.uid) !== was.get(h.s.uid)).map((h) => h.name);
              again(left.length ? `Бросок отменён. Урон записан: ${left.join(', ')}. Остальным запишите заново.` : '');
              return;
            }
            if (r2.no) return;
            if (r2.out?.taken !== undefined) e.r = r2;
            tell();
          });
          all.push(e);
        }
        tell();
      };
      send(cmd);
    },
  };
}

/** На что опирается проверка (Острые чувства). @type {Record<string,string>} */
const SENSE_BY = { smell: 'на нюх', hear: 'на слух', sight: 'на зрение' };

/**
 * Часть «Броски»: спасброски и проверки призванного. Мастер говорит «пусть волк спасается Ловкостью» — одно нажатие,
 * кубик катится в лотке. Ядро само учитывает состояния (парализован — провал Силы и Ловкости, отравлен — помеха),
 * сопротивление магии и острые чувства; здесь только выбор режима и чем бросать.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x @param {{adv?: number, magic?: boolean, again?: (note: string, more?: any) => void}} st again — рисовать заново не окно, а шторку
 */
export function rollPart(ctx, box, x, st) {
  const s = x.s;
  const adv = st.adv ?? 0;
  const magic = !!st.magic;
  const again = st.again || ((/** @type {string} */ note, /** @type {any} */ more = {}) => sumSheet(ctx, s.uid, { mode: 'roll', note, adv, magic, ...more }));
  // режим броска призванного, не героя: та же деталь, что в левой шторке
  box.append(advSwitch({ on: adv }, (v) => (st.again ? st.again('', { adv: v }) : sumSheet(ctx, s.uid, { mode: 'roll', adv: v, magic }))));
  const out = el('div', 'ft-note');
  const advOpt = adv ? { adv } : {};
  // спасброски
  box.append(partHead('Спасброски', { s: true, cls: 'sm-rh' }));
  if (s.props?.magicRes) {
    const m = manySwitch([{ v: 'magic', n: 'Против заклинания или магии', on: magic }], () => again('', { magic: !magic }), { label: 'Против заклинания или магии', hide: true, key: 'magic' });
    box.append(m, el('p', 'drawer-foot', 'Сопротивление магии: против заклинаний и магии спасается с преимуществом.'));
  }
  // владеет: число больше голой характеристики (щиток у спасброска, кружок у навыка — как в левой шторке)
  const own = (/** @type {number|undefined} */ v, /** @type {string} */ ab) => ((v ?? 0) > (s.mod?.[ab] ?? 0) ? 1 : 0);
  const saves = el('div', 'k-rolls');
  for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
    const b = rollTile('save', n, s.saves?.[ab] ?? 0, () => sumPlay(ctx, out, { t: 'summon.save', uid: s.uid, ab, ...advOpt, ...(magic ? { magic: true } : {}) }, (r) => {
      const v = r.out.save;
      again(v.auto ? `Спасбросок ${abWord(ab)}: провал сам (${(s.cond || []).map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()).join(', ')}).`
        : `Спасбросок ${abWord(ab)}: ${v.total}${v.adv > 0 ? ', с преимуществом' : v.adv < 0 ? ', с помехой' : ''}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')), { prof: own(s.saves?.[ab], ab) });
    b.dataset.save = ab;
    saves.append(b);
  }
  box.append(saves);
  // проверки
  if (s.noCheck) {
    box.append(el('p', 'drawer-foot', `${x.name} проверок не делает: только спасброски.`));
    box.append(out);
    return;
  }
  box.append(partHead('Проверки', { s: true, cls: 'sm-rh' }));
  const chips = el('div', 'k-rolls');
  /** @param {string} label @param {number} v @param {any} cmd @param {string} what @param {string} [sub] каким чувством */
  const chip = (label, v, cmd, what, sub) => {
    const b = rollTile('skill', label, v, () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ...cmd, ...advOpt }, (r) => {
      const c = r.out.check;
      if (c.auto) { again(`${what}: провал сам (${CONDITIONS[/** @type {'blinded'} */ (c.auto)].toLowerCase()}).`); return; }
      again(`${what}: ${c.total}${c.why ? ` (преимущество: ${c.why.join(', ')})` : ''}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')), { sub, prof: own(v, SKILLS[/** @type {keyof typeof SKILLS} */ (cmd.skill)]?.ab) });
    b.dataset.check = cmd.skill ?? cmd.ab;
    if (cmd.sense) b.dataset.sense = cmd.sense;
    chips.append(b);
  };
  const keen = /** @type {string[]} */ (s.keen || []);
  const skills = Object.keys(s.skills || {});
  // Восприятие нужно всегда, когда есть острые чувства: преимущество, если проверка полагается на это чувство
  if (keen.length && !skills.includes('perception')) skills.unshift('perception');
  for (const k of skills) {
    const sk = SKILLS[/** @type {keyof typeof SKILLS} */ (k)];
    if (!sk) continue;
    const v = s.skills?.[k] ?? (s.mod?.[sk.ab] ?? 0) + (s.every || 0);
    chip(sk.n, v, { skill: k }, sk.n);
    if (k === 'perception') for (const sense of keen) chip(sk.n, v, { skill: k, sense }, `${sk.n} ${SENSE_BY[sense] || sense}`, SENSE_BY[sense] || sense);
  }
  if (keen.length) box.append(el('p', 'drawer-foot', `Острые чувства: Восприятие ${keen.map((k) => SENSE_BY[k] || k).join(' или ')} — с преимуществом.`));
  if (chips.children.length) box.append(chips);
  // особенности, которые меняют его броски, а ядро само не знает, когда они в силе (маскировка под водой, стойкость нежити)
  for (const t of s.traits || []) if (!t.prop && /преимуществ|помех/i.test(t.note || '') && !/острые/i.test(t.n)) box.append(el('p', 'drawer-foot sm-why', `${t.n}: ${t.note}.`));
  const checks = el('div', 'k-rolls');
  for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
    const b = rollTile('check', n, (s.mod?.[ab] ?? 0) + (s.every || 0), () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ab, ...advOpt }, (r) => {
      again(`Проверка ${abWord(ab)}: ${r.out.check.total}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')));
    b.dataset.check = ab;
    checks.append(b);
  }
  box.append(checks, out);
}

/** «сопротивление: огонь; иммунитет: яд». @param {any} s */
function resWords(s) {
  const w = (/** @type {string[]} */ l) => l.map((t) => dmgWord(t) || t).join(', ');
  return [s.res.length && `сопротивление: ${w(s.res)}`, s.imm.length && `иммунитет: ${w(s.imm)}`, s.vuln.length && `уязвимость: ${w(s.vuln)}`].filter(Boolean).join('; ');
}

/**
 * Часть «Состояния»: те же плитки и тот же порядок, что у героя (tabs/character.js condSheet): отметить нужные, потом
 * «Применить». Чего у этого существа не бывает (иммунитет), отмечено «!»: нажатие говорит почему.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x
 */
function condPart(ctx, box, x) {
  const s = x.s;
  const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
  const word = (/** @type {string} */ id) => CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (id)] || id;
  const had = new Set(/** @type {string[]} */ (s.cond || []));
  const on = new Set(had);
  let last = '';
  const grid = el('div', 'cond-tiles');
  const hint = el('p', 'cond-hint');
  const stick = el('div', 'ft-sticky cond-foot');
  const sum = el('p', 'cond-sum');
  const out = el('p', 'ft-note');
  const never = (/** @type {string} */ id) => s.cimm.includes(id) && !had.has(id);
  const draw = () => {
    grid.replaceChildren(...ids.map((id) => condTile(id, (e) => {
      if (onName(e)) return;
      last = id;
      if (!never(id)) { if (on.has(id)) on.delete(id); else on.add(id); }
      draw();
    }, { on: on.has(id), changed: on.has(id) !== had.has(id), no: never(id), warn: never(id) })));
    hint.classList.toggle('is-no', !!last && never(last));
    hint.textContent = !last ? '«i»: правило целиком, красный «i»: этого у него не бывает.'
      : never(last) ? `${word(last)}: у него иммунитет, это состояние на него не действует.` : `${word(last)}: ${textsOf(ctx.rules).cond(last)?.s || ''}`;
    const add = ids.filter((id) => on.has(id) && !had.has(id)).map(word);
    const off = ids.filter((id) => !on.has(id) && had.has(id)).map(word);
    sum.textContent = [add.length ? `Включится: ${add.join(', ')}.` : '', off.length ? `Снимется: ${off.join(', ')}.` : ''].filter(Boolean).join(' ');
    const change = add.length + off.length > 0;
    stick.classList.toggle('has-change', change);
    go.disabled = !change;
  };
  const go = deedBtn('Применить', () => {
    const cmds = [...ids.filter((id) => !on.has(id) && had.has(id)).map((id) => ({ t: 'summon.cond', uid: s.uid, id, off: true })), ...ids.filter((id) => on.has(id) && !had.has(id)).map((id) => ({ t: 'summon.cond', uid: s.uid, id }))];
    /** @param {number} k */
    const next = (k) => {
      if (k >= cmds.length) { ctx.redraw(); ctx.drawer.hide(); return; }
      sumPlay(ctx, out, cmds[k], () => next(k + 1), () => {});
    };
    next(0);
  }, 'cond-apply');
  stick.append(sum, go, out);
  draw();
  box.append(grid, hint, stick);
}

/** Часть «Сведения»: вид, скорость, характеристики, чувства, особенности. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x */
export function infoPart(ctx, box, x) {
  const s = x.s;
  const facts = factBox();
  /** @param {string} k @param {string} v */
  const fact = (k, v) => addFact(facts, k, v);
  /** Перечень: каждое значение отдельной меткой. @param {string} k @param {string[]} v */
  const factList = (k, v) => { if (v.length) addFact(facts, k, vals('', v)); };
  fact('Существо', s.made ? kindWords(s.size, '', ctx.rules.spells.has(s.via) ? 'создание заклинания' : 'создание умения') : kindWords(s.size, s.type));
  // чем призван: нажимается, описание заклинания или умения (Алексей 2026-12-18: источник всегда можно почитать)
  const viaN = ctx.rules.spells.get(s.via)?.n || ctx.sheet.acts.find((/** @type {any} */ a) => a.id === s.via)?.n || ctx.rules.acts.get(s.via)?.a?.n;
  if (viaN) {
    addFact(facts, 'Призван', descLink(ctx, viaN, srcRef(ctx, { kind: ctx.rules.spells.has(s.via) ? 'spell' : 'act', id: s.via }), 'src-link'));
  }
  if (s.ctrl) fact('Власть', `ещё ${leftWord(s.ctrl)}; чтобы продлить, наложите заклинание снова до конца срока`);
  if (s.wild) fact('Власть', 'кончилась: он больше не слушается, но остаётся');
  fact('Класс доспеха', `${s.ac}${s.acNote ? ` (${s.acNote})` : ''}`);
  fact('Скорость', speedList(s).map((v) => `${v} футов`).join(', ') + (s.speed?.hover ? ', парит' : ''));
  fact('Кто это', { familiar: 'фамильяр', steed: 'скакун', companion: 'спутник' }[/** @type {'familiar'} */ (s.kind)] || '');
  fact('Ход', cap(TURN_WORDS[s.turn] || ''));
  fact('Чем приказать', cap(ORDER_WORDS[s.order] || ''));
  fact('Защита', cap(resWords(s)));
  factList('Не бывает', s.cimm.map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()));
  // чувство нажимается и открывает своё объяснение: «тёмное зрение» здесь чувство, а не одноимённое заклинание
  const senses = Object.entries(s.senses || {});
  if (senses.length) {
    const dd = el('dd', '');
    senses.forEach(([k, v], i) => {
      if (i) dd.append(', ');
      if (k === 'pp') { dd.append(`пассивное Восприятие ${v}`); return; }
      if (!SENSE_TEXT[k]) { dd.append(`${SENSE_WORDS[k] || k} ${v} футов`); return; }
      const w = linkBtn(SENSE_WORDS[k], () => ctx.drawer.push({ title: SENSES[k], sub: 'чувство', read: true, body: (/** @type {HTMLElement} */ b) => say(b, SENSE_TEXT[k]) }));
      dd.append(w, ` ${v} футов`);
    });
    facts.append(el('dt', '', 'Чувства'), dd);
  }
  factList('Языки', (s.langs || []).map((/** @type {string} */ l) => LANGS[/** @type {keyof typeof LANGS} */ (l)] || l));
  box.append(facts);
  // понимает ли приказы, чем живёт: слова самой записи существа
  const own = ctx.rules.creatures.get(s.id)?.note || s.note;
  if (own) say(box, `${own[0].toUpperCase()}${own.slice(1)}${/[.!?]$/.test(own) ? '' : '.'}`);
  const ab = el('div', 'sm-abs');
  for (const [k, n] of Object.entries(ABILITY_NAMES)) {
    const score = s.scores?.[k], mod = Math.floor(((score ?? 10) - 10) / 2), save = s.saves?.[k] ?? mod;
    // спасбросок пишем, когда он не равен прибавке: иначе одно число стояло бы дважды
    ab.append(numTile({ n, v: `${score ?? '—'}`, mod: signed(mod), note: save !== mod ? `спас ${signed(save)}` : undefined, sm: true }, null, 'sm-ab'));
  }
  box.append(ab);
  for (const t of s.traits || []) {
    const p = el('p', 'drawer-text');
    p.append(el('b', '', `${t.n}. `), t.note || '');
    box.append(p);
  }
}

/** «спасбросок Харизмы» @type {Record<string, string>} */
const SAVE_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/**
 * «О существе»: призванный, который может выйти из-под контроля (элементаль, планарный союзник): приказ
 * против его желаний и чем кончилась проверка. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x
 */
export function loosePart(ctx, box, x) {
  const s = x.s;
  const loose = ctx.rules.spells.get(s.via)?.summon?.loose ?? ctx.rules.acts.get(s.via)?.a?.summon?.loose;
  if (s.loose) return;
  if (loose?.save) {
    const no = el('div', 'ft-note');
    box.append(el('p', 'drawer-foot', `В конце каждого своего хода он делает спасбросок ${SAVE_OF[loose.save]}: успех, и он выходит из-под контроля. Если вы называете его истинное имя, спасбросок с помехой.`),
      softBtn(s.named ? 'Больше не называю истинное имя' : 'Называю истинное имя', () => sumPlay(ctx, no, { t: 'summon.loose', uid: s.uid, name: !s.named }, () => sumSheet(ctx, s.uid, { mode: 'info' }), () => sumSheet(ctx, s.uid, { mode: 'info' }))), no);
  }
  if (!loose?.cmd) return;
  const out = el('div', 'ft-note');
  const b = softBtn('Проверка Харизмы провалена', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => sumSheet(ctx, s.uid, { note: 'Отмечено: он больше не обязан слушаться.' }), () => sumSheet(ctx, s.uid, { mode: 'info' })));
  box.append(el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'), b, out);
}

// ——— чем призвать ———

/** Карточка призыва: заклинание или умение. @param {any} ctx @param {any} x */
export function callSheet(ctx, x) {
  if (x.act?.id === CANNON) gunSheet(ctx); else if (x.kind === 'spell') callSpellSheet(ctx, x); else callActSheet(ctx, x.act);
}

/** После призыва: показать на вкладке первого пришедшего. @param {any} ctx @param {any} r @param {string} name */
function afterCall(ctx, r, name) {
  if (r.out?.renewed) {
    const left = r.out.renewLeft?.length || 0;
    const uid0 = r.out.renewed[0];
    const note = `${name}: власть продлена над ${r.out.renewed.length} на сутки.${left ? ` Ещё ${left} — без продления: когда срок выйдет, перестанут слушаться.` : ''}`;
    if (uid0) { sumSheet(ctx, uid0, { note }); return; }
  }
  const uid = r.out?.uids?.[0];
  // окна ушли, пришедший стоит на вкладке со своим листом
  if (uid) { sumPick(ctx, uid, ''); ctx.go('summon'); } else ctx.drawer.hide();
}

/** Шторка заклинания призыва: текст, ячейки, выбор существа — вопросом ядра. */
function callSpellSheet(ctx, x) {
  const { rec, sp } = x;
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far, ctx.sheet);
  // список «Призвать» остаётся под описанием, «Назад» вернёт к нему
  ctx.drawer.push({
    title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
    marks: marksOf(ctx, { kind: 'spell', rec, sp }),
    body: (box) => {
      box.append(factBox([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp], ['Спасбросок', saveLine(rec, sp)]]));
      const t = textsOf(ctx.rules).spell(rec.id);
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s);
      if (t?.up) sayMarked(box, t.up);
      if (rec.conc) box.append(el('p', 'drawer-foot', rec.summon?.loose?.stay ? 'Пока держится концентрация, призванные рядом. Прервётся раньше срока — вышедший из-под контроля останется ещё на время.' : 'Пока держится концентрация, призванные рядом. Прервётся концентрация — они уйдут.'));
      const flow = el('div', 'ft-flow');
      actsOf(box).append(flow); // чем наложить — сверху под названием (полоса действий шторки)
      // заклинание уже наложено, кубик брошен, а кого призвать — ещё не выбрано (Призыв низших демонов)
      const got = ctx.hero.state?.sumRoll?.[rec.id];
      if (got) {
        const out = el('div', 'ft-note');
        flow.append(out);
        const sum = rec.summon;
        const from = beings(ctx.rules, sum.from).filter((/** @type {any} */ c) => c.type === sum.from.type && (sum.from.sub ? c.sub === sum.from.sub : c.sub !== 'swarm') && c.cr !== null && c.cr <= got.cr).map((/** @type {any} */ c) => c.id);
        askThen(ctx, out, { n: `Выпало ${got.d}: придут ${got.n}. Кого призвать?`, need: { field: 'creature', n: 'Существо', from }, cmd: { t: 'summon.add', via: rec.id } }, (r) => afterCall(ctx, r, rec.n));
        return;
      }
      castButtons(ctx, flow, rec, sp, (r) => afterCall(ctx, r, rec.n));
    },
  });
}

/** Шторка умения призыва. @param {any} ctx @param {any} a */
function callActSheet(ctx, a) {
  if (drakeOpen(ctx, a)) return;
  const t = textsOf(ctx.rules).act(a);
  ctx.drawer.push({
    title: a.n, sub: COST_WORDS[a.cost] || '',
    marks: marksOf(ctx, { kind: 'act', act: a }),
    body: (box) => {
      const og = originBox(ctx, actOrigin(ctx, a), a.n, true);
      if (og) box.append(og);
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s); else if (a.note) say(box, a.note);
      if (t?.up) sayMarked(box, t.up);
      let out = el('div', 'ft-note');
      const send = (/** @type {any} */ c) => {
        const r = ctx.play(c);
        if (r.no) {
          if (r.no.need) { askNeed(ctx, out, r.no, c, send); return; }
          noLine(ctx, out, r.no, () => callActSheet(ctx, a));
          return;
        }
        ctx.redraw();
        afterCall(ctx, r, a.n);
      };
      const cmd = { t: 'use', act: a.id };
      const { need } = askOf(ctx, cmd);
      // выбор существа — своим окном на месте описания, как у «Дикого облика» (fight.js askNeed)
      actsOf(box).append(useBtn(() => send(cmd), { label: pickLabel(need, a.n), mark: spendMarkOf(ctx, a), spent: !spellReady(ctx, a) }), out);
    },
  });
}
