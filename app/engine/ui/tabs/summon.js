// Вкладка «Призванные» (этап C7): кто сейчас рядом и кого можно призвать — на одном экране без прокрутки.
// Сверху та же строка хода и та же строка хитов героя, что на «Бою» (концентрация держит призыв заклинанием).
// Ниже карточки призванных: хиты, класс доспеха, ход и приказ; под ними — чем призвать (заклинания и умения).
// Нажатие на призванного открывает его шторку: «Действовать» (приказ, атаки, действия), «Броски» (спасброски и проверки
// через лоток), «Хиты», «Состояния», «Сведения».
// Экран ничего не считает: ядро решает, можно ли, сколько стоит и что сделать (no.n, no.go, need).
// Версия 2.0 вкладки — tabs/summon2.js; окна «Хиты», «Броски», «Состояния», «О существе» и шаги атаки у версий общие.

import { resPipsEl, leftOf } from '../res.js';
import { explainTap } from '../roll-explain.js';
import { CONDITIONS, BASIC_ACTS, SIZES, CREATURE_TYPES, LANGS, DAMAGE, ABILITY_NAMES, SKILLS } from '../../format/dict.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { actText } from '../../../texts/ru/describe.js';
import { descLink, srcRef, originBox, actOrigin } from '../desc.js';
import { signed, roman, spellFacts } from '../words.js';
import { el, btn, useBtn, say, sayMarked, vals } from './parts.js';
import { spendMarkOf, spellReady } from './charges.js';
import { dice } from './bag.js';
import { dmgMark, condMark } from '../marks.js';
import { beingTop } from './top.js';
import {
  fightCoins, askNeed, askThen, noLine, fixLine, modeRow, costSign, costOpen, castButtons, numField,
  logOf, d20Text, useHead, dmgWord, COST_WORDS, BASIC_TEXT, rollAt, useMark, inWin, useTail,
} from './fight.js';
import { actsOf } from '../drawer.js';
import { tile, tileOf, marksOf } from '../tile.js';
import { fitPlaces } from '../place.js';
import { summonPlaces } from '../../core/places.js';
import { isV2 } from '../ver.js';
import { mountSummon2, sumPick } from './summon2.js';

/** Когда ходит призванный. @type {Record<string,string>} */
const TURN_WORDS = {
  'after-me': 'ходит сразу после вас',
  'own-init': 'ходит в свою очередь инициативы',
  'my-turn': 'действует в ваш ход',
};
/** Коротко, для карточки. @type {Record<string,string>} */
export const TURN_SHORT = { 'after-me': 'ходит после вас', 'own-init': 'своя очередь', 'my-turn': 'в ваш ход' };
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

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountSummon(pane, ctx) {
  if (isV2()) { mountSummon2(pane, ctx); return; }
  const box = el('div', 'fight summon');
  pane.append(box);
  const main = el('div', 'ft-main');
  // шапку героя рисует лист над вкладкой; под ней те же монеты хода и строка раунда, что у «Боя»
  main.append(fightCoins(ctx));
  const side = el('div', 'ft-side');
  // что стоит в местах, решает ядро (core/places.js); экран рисует и считает, сколько влезло
  const P = summonPlaces(ctx.sheet, ctx.rules);
  const near = nearPlace(ctx, P.near);
  const call = callPlace(ctx, P.call);
  side.append(near.field, call.field);
  box.append(main, side);
  fitPlaces(side, [near, call]);
  if (ctx.ui.hl) box.dataset.hl = ctx.ui.hl;
}

// ——— кто рядом ———

/** Призванные с номером, если одинаковых несколько («Волк 2»). @param {any} ctx */
export function sumList(ctx) {
  /** @type {any[]} */
  const all = ctx.sheet.sum || [];
  /** @type {Record<string, number>} */
  const seen = {};
  const many = (/** @type {string} */ id) => all.filter((x) => x.id === id).length > 1;
  return all.map((s) => {
    seen[s.id] = (seen[s.id] || 0) + 1;
    return { s, name: many(s.id) ? `${s.n} ${seen[s.id]}` : s.n || s.id };
  });
}

/** Место «Рядом с вами» (sum.near). @param {any} ctx @param {import('../../core/places.js').PlaceList} pl @returns {import('../place.js').Place} */
function nearPlace(ctx, pl) {
  const block = el('section', 'ft-block sm-near');
  const head = el('div', 'ft-bhead');
  head.append(el('h2', 'tk-title', 'Рядом с вами'));
  const list = sumList(ctx);
  block.append(head);
  const grid = el('div', 'ft-grid');
  block.append(grid);
  const items = pl.items.map((r) => {
    const x = list.find((y) => y.s.uid === r.id);
    return { key: r.key, cost: r.cost, rank: r.rank, n: x?.name || '', make: () => sumCard(ctx, /** @type {any} */ (x)) };
  }).filter((it) => it.n);
  return {
    id: pl.id, field: block, grid, cols: 2, kind: 'near', items, all: items, picked: false, more: () => nearAllSheet(ctx, list),
    empty: 'Никого нет. Призвать можно заклинанием или умением ниже.',
  };
}

/** Что с призванным сейчас, коротко. @param {any} ctx @param {any} s */
function sumState(ctx, s) {
  if (s.missing) return 'нет в правилах';
  if (s.away) return 'в кармане';
  if (s.free) return `вне контроля, ещё ${leftWord(s.left)}`;
  if (s.wild) return 'власть кончилась, не слушается';
  if (s.loose) return 'вне контроля';
  if (s.cond.length) return s.cond.map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()).join(', ');
  if (s.ride) return 'вы верхом';
  const fight = !!ctx.hero.state?.turn;
  if (fight && s.order !== 'none') return s.ordered ? 'приказ отдан' : 'ждёт приказа';
  if (fight && s.on) return 'его ход';
  if (s.ctrl) return `власть ещё ${leftWord(s.ctrl)}`;
  return TURN_SHORT[s.turn] || '';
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

/** Карточка призванного: имя, хиты полосой, класс доспеха, что с ним. @param {any} ctx @param {{s: any, name: string}} x */
function sumCard(ctx, x) {
  const s = x.s;
  const b = btn('ft-card sm-card', () => sumSheet(ctx, s.uid));
  b.dataset.uid = s.uid;
  const n = el('span', 'ft-card-n');
  n.append(el('span', 'ft-card-nm', x.name));
  const st = sumState(ctx, s);
  // создание заклинания без хитов (Божественное оружие, Страж веры): ни хитов, ни КД
  if (s.noHarm) {
    const h = el('span', 'ft-card-h', ['создание заклинания', st].filter(Boolean).join(' · '));
    if (st === 'ждёт приказа') h.classList.add('is-ask');
    b.append(n, h);
    return b;
  }
  const hp = el('span', 'sm-hp');
  hp.append(el('b', '', `${s.hp.cur}`), el('small', '', `/${s.hp.max}`));
  if (s.hp.temp) hp.append(el('small', 'ft-temp', ` +${s.hp.temp}`));
  n.append(hp);
  const bar = el('div', 'hp-bar sm-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, s.hp.cur / (s.hp.max || 1))) * 100}%`;
  bar.append(fill);
  const h = el('span', 'ft-card-h', [`КД ${s.ac}`, st].filter(Boolean).join(' · '));
  if (st === 'ждёт приказа' || s.cond?.length) h.classList.add('is-ask');
  b.append(n, bar, h);
  return b;
}

/** Все призванные (когда не влезли). @param {any} ctx @param {any[]} list */
function nearAllSheet(ctx, list) {
  ctx.drawer.show({
    title: 'Рядом с вами', sub: `${list.length}`,
    body: (box) => {
      const g = el('div', 'tk-list');
      for (const x of list) g.append(sumCard(ctx, x));
      box.append(g);
    },
  });
}

// ——— шторка призванного ———

/** @typedef {'act'|'roll'|'hp'|'cond'|'info'} SumMode */

/**
 * Шторка призванного: четыре части переключателем, внизу «Отпустить».
 * @param {any} ctx @param {string} uid @param {{mode?: SumMode, note?: string, adv?: number, magic?: boolean}} [st]
 */
export function sumSheet(ctx, uid, st = {}) {
  const x = sumList(ctx).find((y) => y.s.uid === uid);
  if (!x) {
    ctx.drawer.show({ title: 'Призванный ушёл', body: (box) => { if (st.note) box.append(el('p', 'ft-note', st.note)); say(box, 'Его больше нет рядом. Вернуть последний шаг можно кнопкой «Отменить» вверху экрана.'); } });
    return;
  }
  const s = x.s;
  const mode = st.mode || 'act';
  if (isV2() && (mode === 'act' || s.missing)) { sumPick(ctx, uid, st.note); return; }
  const via = ctx.rules.spells.get(s.via)?.n || ctx.sheet.acts.find((/** @type {any} */ a) => a.id === s.via)?.n || ctx.rules.acts.get(s.via)?.a?.n || '';
  if (isV2()) {
    // версия 2.0: сам лист существа стоит на вкладке, окно — одна его часть, без переключателя
    ctx.drawer.show({
      title: { roll: 'Броски', hp: 'Хиты', cond: 'Состояния', info: 'О существе' }[/** @type {'hp'} */ (mode)], sub: x.name,
      body: (box) => {
        if (st.note) box.append(el('p', 'ft-note sm-note', st.note));
        if (mode === 'roll') rollPart(ctx, box, x, st);
        else if (mode === 'hp') hpPart(ctx, box, x);
        else if (mode === 'cond') condPart(ctx, box, x);
        else { infoPart(ctx, box, x); loosePart(ctx, box, x); endPart(ctx, box, x); }
      },
    });
    return;
  }
  ctx.drawer.show({
    title: x.name,
    sub: [`хиты ${s.hp.cur} из ${s.hp.max}${s.hp.temp ? `, временные ${s.hp.temp}` : ''}`, `КД ${s.ac}`, via && `${via}${s.slot ? `, ${roman(s.slot)} круг` : ''}`].filter(Boolean).join(' · '),
    body: (box) => {
      // та же шапка, что у героя: знак существа со щитом КД, хиты сердцем; нажатие на хиты — вкладка «Хиты»
      if (!s.missing) box.append(beingTop({ id: s.id, n: x.name, hp: s.hp, ac: s.ac }, () => sumSheet(ctx, uid, { mode: 'hp' })));
      const seg = el('div', 'row mode ft-seg');
      seg.setAttribute('role', 'tablist');
      /** @type {[SumMode, string][]} */
      // создание заклинания без хитов не делает бросков: вкладки «Броски» у него нет
      const modes = s.noHarm ? [['act', 'Действовать'], ['hp', 'Хиты'], ['cond', 'Состояния'], ['info', 'Сведения']]
        : [['act', 'Действовать'], ['roll', 'Броски'], ['hp', 'Хиты'], ['cond', 'Состояния'], ['info', 'Сведения']];
      // пять частей на узком телефоне: длинное «Действовать» берёт ширину по слову, остальным поровну
      seg.style.gridTemplateColumns = `repeat(${modes.length}, minmax(min-content, 1fr))`;
      for (const [k, n] of modes) {
        const b = btn('mode-b', () => sumSheet(ctx, uid, { mode: k }));
        b.textContent = n;
        b.dataset.mode = k;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(mode === k));
        if (mode === k) b.classList.add('is-on');
        seg.append(b);
      }
      box.append(seg);
      if (st.note) box.append(el('p', 'ft-note sm-note', st.note));
      if (s.missing) { say(box, 'Этого существа нет в правилах приложения. Его можно только отпустить.'); endPart(ctx, box, x); return; }
      if (mode === 'act') actPart(ctx, box, x);
      else if (mode === 'roll') rollPart(ctx, box, x, st);
      else if (mode === 'hp') hpPart(ctx, box, x);
      else if (mode === 'cond') condPart(ctx, box, x);
      else infoPart(ctx, box, x);
      endPart(ctx, box, x);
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
        'summon.order': ['Отдать приказ', () => sumPlay(ctx, out, { t: 'summon.order', uid: cmd.uid }, () => again(), again)],
        'summon.turn': ['Его ход', () => sumPlay(ctx, out, { t: 'summon.turn', uid: cmd.uid }, () => again(), again)],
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
export const dmgLine = (dmg) => (dmg || []).map((d) => `${dice(d.d)}${d.t && d.t !== 'roll' ? ' ' + dmgWord(d.t) : ''}`).join(' + ');

/** Часть «Действовать»: ход и приказ, атаки, действия, общие действия. @param {any} ctx @param {HTMLElement} box @param {{s: any, name: string}} x */
function actPart(ctx, box, x) {
  const s = x.s;
  const again = (/** @type {string} */ note) => sumSheet(ctx, s.uid, { mode: 'act', note });
  // ход и приказ
  const turn = el('div', 'sm-turn');
  turn.append(el('p', 'drawer-text', s.loose ? `${cap(TURN_WORDS[s.turn] || '')}.` : `${cap(TURN_WORDS[s.turn] || '')}; ${ORDER_WORDS[s.order] || ''}.`));
  const out = el('div', 'ft-note');
  // фамильяр, скакун, спутник следопыта: свои кнопки
  if (s.kind === 'familiar') familiarPart(ctx, turn, out, x, again);
  if (s.kind === 'steed') steedPart(ctx, turn, out, x, again);
  const loose = ctx.rules.spells.get(s.via)?.summon?.loose ?? ctx.rules.acts.get(s.via)?.a?.summon?.loose;
  if (s.loose) {
    turn.append(el('p', 'drawer-text', s.free
      ? `Вне контроля: заклинания уже нет, а он здесь ещё ${leftWord(s.left)}. Что он делает, решает мастер.`
      : 'Вне контроля: приказов не слушается. Что он делает, решает мастер.'));
  } else if (loose?.cmd) {
    const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => again('Отмечено: он больше не обязан слушаться.'), () => again('')));
    b.textContent = 'Проверка Харизмы провалена';
    turn.append(b, el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'));
  }
  if (s.order !== 'none' && !s.loose) {
    const b = btn('go', () => sumPlay(ctx, out, { t: 'summon.order', uid: s.uid }, () => again('Приказ отдан: в этот ход он делает то, что вы сказали.'), () => again('')));
    const sign = costSign(s.order);
    if (sign) b.append(sign, ' ');
    b.append(s.ordered ? 'Приказ уже отдан' : `Отдать приказ · ${COST_WORDS[s.order]}`);
    if (s.ordered || !costOpen(ctx, s.order)) b.classList.add('is-spent');
    turn.append(b);
    if (!s.ordered) turn.append(el('p', 'drawer-foot', 'Без приказа он только уклоняется (действие Уклонение) и двигается сам.'));
    if (s.kind === 'companion') companionMore(ctx, turn, out, x, again);
  }
  if (s.turn === 'own-init') {
    const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.turn', uid: s.uid }, () => again('Его ход: действие, бонусное действие и передвижение у него свои.'), () => again('')));
    b.textContent = s.on ? 'Сейчас его ход' : 'Его ход';
    turn.append(b);
  }
  turn.append(out);
  box.append(turn);
  // атаки (фамильяр сам не атакует: без Договора цепи атак не показываем; скакун под всадником не атакует)
  if (s.attacks.length && !s.ride && !(s.kind === 'familiar' && !s.chain && !s.invest)) {
    box.append(el('h3', 'ft-h3', 'Атаки'));
    if (s.multi && s.multi.list.reduce((/** @type {number} */ k, /** @type {any} */ m) => k + m.n, 0) > 1) {
      const parts = s.multi.list.map((/** @type {any} */ m) => `${m.n} × ${[...s.attacks, ...(s.acts || [])].find((/** @type {any} */ a) => (a.with ?? a.id) === m.a)?.n || m.a}`);
      box.append(el('p', 'drawer-foot', `${s.multi.n}: за одно действие ${parts.join(', ')}. Бросайте каждую атаку отдельно.`));
    }
    // версия 2.0: преимущество и помеху выбирают в окне применения у кубика («Мастер сказал») — второй такой ряд не нужен
    if (!ctx.useOn?.()) box.append(modeRow(ctx, () => sumSheet(ctx, s.uid, { mode: 'act' })));
    for (const a of s.attacks) box.append(atkRow(ctx, x, a));
  }
  // действия
  if (s.acts.length) {
    box.append(el('h3', 'ft-h3', 'Действия'));
    for (const a of s.acts) box.append(useRow(ctx, x, a));
  }
  // общие действия
  box.append(el('h3', 'ft-h3', 'Общие действия'));
  const basic = el('div', 'ft-types');
  const bout = el('div', 'ft-note');
  for (const id of SUM_BASIC) {
    const a = BASIC_ACTS.find((b) => b.id === id);
    if (!a) continue;
    const b = btn('ft-chip', () => sumPlay(ctx, bout, { t: 'summon.use', uid: s.uid, act: id }, () => again(`${a.n}: готово. ${BASIC_TEXT[id] || ''}`.trim()), () => again('')));
    b.textContent = a.n;
    b.dataset.basic = id;
    basic.append(b);
  }
  box.append(basic, bout);
}

/** Строка атаки призванного: нажал — бросок, «попал / мимо», урон. @param {any} ctx @param {{s:any,name:string}} x @param {any} a */
function atkRow(ctx, x, a) {
  const row = el('div', 'ft-bact sm-atk');
  row.dataset.atk = a.with;
  const head = el('div', 'ft-bact-h');
  const n = el('b', '');
  const sign = costSign(a.cost || 'action');
  if (sign) n.append(sign, ' ');
  n.append(a.n);
  head.append(n);
  row.append(head);
  const facts = [a.hit !== null && a.hit !== undefined ? `${signed(a.hit)} к попаданию` : '', a.feet ? `${a.range === 'melee' ? 'досягаемость' : 'дальность'} ${a.feet} футов` : '', dmgLine(a.dmg)].filter(Boolean);
  row.append(el('p', 'drawer-text', facts.join(' · ')));
  if (a.note) row.append(el('p', 'drawer-foot', a.note));
  const flow = el('div', 'ft-flow');
  row.append(flow);
  atkStart(ctx, flow, x, a);
  return row;
}

/**
 * Кнопка броска атаки призванного и всё после неё («попал / мимо», урон) в узле шагов flow.
 * @param {any} ctx @param {HTMLElement} flow @param {{s:any,name:string}} x @param {any} a
 * @param {() => any} [more] что добавить к команде (союзник рядом с целью) — спрашивается в миг нажатия
 */
export function atkStart(ctx, flow, x, a, more) {
  const start = () => {
    flow.replaceChildren();
    useMark(flow, true, 0);
    const out = el('div', 'ft-note');
    const go = btn('go', () => {
      useNow(ctx, flow, x, a.n, ['Попадание', 'Урон'], a);
      sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(a.cost === 'reaction' ? { react: true } : {}), ...(more?.() || {}) },
        (r) => hitResult(ctx, flow, x, a, logOf(ctx, r.out.attack?.roll), r.out.attack), start);
    });
    go.textContent = `Бросить атаку ${signed(a.hit ?? 0)}`;
    flow.append(go, out);
  };
  start();
}

/**
 * Окно применения версии 2.0 для дела призванного (атака, действие с кубиком). В листе существа дел много, поэтому
 * узел шагов называют в миг нажатия: бросок из него переедет в окно применения и останется там до конца. Плитки у
 * дел существа нет — сверху окна имя существа и дела. После конца лист существа рисуется заново (after), а не
 * закрывается: у существа бывает несколько атак за ход.
 * @param {any} ctx @param {HTMLElement} flow @param {{s: any, name: string}} x @param {string} n @param {string[]} [steps]
 * @param {any} [a] строка атаки или действия: сверху окна та же плитка, что нажали на вкладке
 */
export function useNow(ctx, flow, x, n, steps, a) {
  if (!ctx.useOn?.()) return;
  ctx.useFlow?.(flow, { name: `${x.name}: ${n}`, steps, ...(a ? { tile: useHead(tileOf(ctx, { kind: 'sum', s: x.s, a })) } : {}), after: () => sumSheet(ctx, x.s.uid, { mode: 'act' }) });
}

/** Итог броска атаки и вопрос мастеру. @param {any} roll @param {any} at */
function hitResult(ctx, flow, x, a, roll, at) {
  flow.replaceChildren();
  useMark(flow, true, 0);
  // окно применения (версия 2.0): число, «из чего сложено» и слова «назовите мастеру» уже стоят под кубиком —
  // в панели остаются только кнопки шага (их двойники встают вниз окна)
  const win = inWin(flow);
  if (!win) {
    const res = el('div', 'ft-roll');
    res.append(rollAt(el('b', 'ft-roll-v', `${at?.total ?? roll?.total ?? '?'}`), roll?.id), roll ? explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : el('span', '', ''));
    flow.append(res);
  }
  const dmgGo = (/** @type {boolean} */ crit, charge = false) => {
    const out = el('div', 'ft-note');
    useMark(flow, true, 1);
    sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, mode: crit ? 'crit' : 'dmg', ...(charge ? { charge: true } : {}) }, (r) => {
      const sum = sumRolls(ctx, r.out.rolls);
      flow.replaceChildren();
      useMark(flow, false, 1);
      const ran = charge ? chargeNote(r.out.charge) : '';
      if (inWin(flow)) { if (ran) flow.append(el('p', 'ft-note', ran)); return; }
      const d = el('div', 'ft-roll');
      d.append(rollAt(el('b', 'ft-roll-v', `${sum.total}`), r.out.rolls), el('span', '', byWords(sum.by)));
      flow.append(d, el('p', 'drawer-foot', 'Назовите урон мастеру.'));
      if (ran) flow.append(el('p', 'ft-note', ran));
    }, () => {});
    flow.append(out);
  };
  // версия 2.0: натиск и прыжок на добычу — ядро знает, что даёт разбег, а был ли он, знает игрок
  const run = isV2() && at?.charge ? (/** @type {boolean} */ crit) => {
    const b = btn('go go-2', () => dmgGo(crit, true));
    b.textContent = `${crit ? 'Урон крита' : 'Попал'} с разбега ${at.charge} футов`;
    return b;
  } : null;
  if (at?.crit) {
    if (!win) flow.append(el('p', 'ft-note', '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
    const c = btn('go', () => dmgGo(true));
    c.textContent = 'Бросить урон крита';
    flow.append(c);
    if (run) flow.append(run(true));
    // ответ прямо в лотке (Алексей 2026-12-18, вариант В)
    ctx.trayAsk?.([{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
    return;
  }
  if (!win) flow.append(el('p', 'ft-note', at?.fumble ? '1 на кубике: промах, что бы ни было.' : 'Назовите число мастеру. Что он скажет?'));
  const two = el('div', 'ft-two');
  if (!at?.fumble) {
    const hit = btn('go', () => dmgGo(false));
    hit.textContent = 'Попал';
    two.append(hit);
  }
  if (run && !at?.fumble) flow.append(run(false));
  const miss = btn('go go-2', () => {
    flow.replaceChildren(el('p', 'ft-note', 'Мимо.'));
    useMark(flow, false);
    // в окне применения «Мимо» уже ответ: окно уходит само, лист существа рисуется заново
    useTail(ctx, flow, true);
  });
  miss.textContent = 'Мимо';
  two.append(miss);
  flow.append(two);
  const hitB = /** @type {HTMLButtonElement|null} */ (two.querySelector('.go:not(.go-2)'));
  if (hitB) ctx.trayAsk?.([{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}

/** Что даёт разбег, словами: спасбросок цели, состояние, вторая атака. @param {any} o r.out.charge */
function chargeNote(o) {
  if (!o) return '';
  const cond = o.cond ? (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (/** @type {string[]} */ ([]).concat(o.cond)[0])] || '').toLowerCase() : '';
  const bonus = o.bonus ? 'Цель сбита с ног — он может сразу ударить её ещё раз бонусным действием.' : '';
  return [o.save ? `С разбега: цель делает спасбросок ${abWord(o.save)}, Сл ${o.dc}${cond ? `. Провал — она ${cond}` : ''}.` : '', bonus].filter(Boolean).join(' ');
}

/** Строка действия призванного без броска атаки: спасбросок, урон, лечение. @param {any} ctx @param {{s:any,name:string}} x @param {any} a */
function useRow(ctx, x, a) {
  const row = el('div', 'ft-bact sm-use');
  row.dataset.act = a.id;
  const head = el('div', 'ft-bact-h');
  const n = el('b', '');
  const sign = costSign(a.cost || 'action');
  if (sign) n.append(sign, ' ');
  n.append(a.n);
  head.append(n);
  const out = el('div', 'ft-note');
  const spent = (a.left !== undefined && a.left <= 0) || (a.recharge && !a.recharge.ready);
  // версия 2.0: действие с кубиком (урон, лечение) идёт в окне применения — итог словами встаёт там же
  const flow = ctx.useOn?.() ? el('div', 'ft-flow') : null;
  const go = btn('ft-chip ft-chip-go', () => {
    if (flow) { useMark(flow, true); useNow(ctx, flow, x, a.n); }
    sumPlay(ctx, out, { t: 'summon.use', uid: x.s.uid, act: a.id }, (r) => {
      if (flow && inWin(flow)) {
        flow.replaceChildren(el('p', 'ft-note', useNote(ctx, a, r.out.use)));
        useMark(flow, false);
        return;
      }
      sumSheet(ctx, x.s.uid, { mode: 'act', note: useNote(ctx, a, r.out.use) });
    }, () => {});
  });
  go.textContent = 'Сделать';
  if (spent) go.classList.add('is-spent');
  head.append(go);
  row.append(head);
  const facts = [
    a.save ? `спасбросок ${abWord(a.save.ab)}, Сл ${a.save.dc}${a.save.half ? ', при успехе половина' : ''}` : '',
    a.dmg ? dmgLine(a.dmg) : '', a.heal ? `лечит ${dice(a.heal)}` : '', a.thp ? `временные хиты ${dice(a.thp)}` : '',
    a.left !== undefined ? leftOf(a.left) : '', a.recharge ? (a.recharge.ready ? `перезарядка ${a.recharge.at}–6` : `ждёт перезарядки ${a.recharge.at}–6`) : '',
  ].filter(Boolean);
  if (facts.length) row.append(el('p', 'drawer-text', facts.join(' · ')));
  if (a.note) row.append(el('p', 'drawer-foot', a.note));
  row.append(out);
  if (flow) row.append(flow);
  return row;
}

/** Итог действия словами. @param {any} ctx @param {any} a @param {any} u */
export function useNote(ctx, a, u) {
  if (!u) return `${a.n}: готово.`;
  const p = [`${a.n}: готово.`];
  if (u.save) p.push(`Цели делают спасбросок ${abWord(u.save)}, Сл ${u.dc}${u.half ? ', при успехе половина урона' : ''}.`);
  if (u.rolls?.length) { const sum = sumRolls(ctx, u.rolls); p.push(`Урон ${sum.total} (${byWords(sum.by)}).`); }
  if (u.heal) p.push(`Лечение ${logOf(ctx, u.heal)?.total ?? '?'}: запишите тому, кого лечили.`);
  if (u.thp) p.push(`Временные хиты ${logOf(ctx, u.thp)?.total ?? '?'}.`);
  return p.join(' ');
}

/**
 * Кнопка шага призванного в его шторке: знак цены, подпись, «потрачено», итог — заметкой.
 * @param {any} ctx @param {HTMLElement} out @param {string} label @param {string|null} cost @param {any} cmd @param {string} note @param {(n: string) => void} again @param {string} [cls]
 */
function stepBtn(ctx, out, label, cost, cmd, note, again, cls = 'go') {
  const b = btn(cls, () => sumPlay(ctx, out, cmd, () => again(note), () => again('')));
  const sign = cost ? costSign(cost) : null;
  if (sign) b.append(sign, ' ');
  b.append(label);
  if (cost && !costOpen(ctx, cost)) b.classList.add('is-spent');
  return b;
}

/**
 * Фамильяр: не атакует, передаёт заклинания касанием, карман; Договор цепи — атака вместо вашей.
 * @param {any} ctx @param {HTMLElement} box @param {HTMLElement} out @param {{s:any,name:string}} x @param {(n: string) => void} again
 */
function familiarPart(ctx, box, out, x, again) {
  const s = x.s;
  const fight = !!ctx.hero.state?.turn;
  if (s.away) {
    box.append(el('p', 'drawer-foot', 'Он в кармане: его не ранить и не увидеть, но и он ничего не делает. Позовёте — появится рядом, в 30 футах от вас.'));
    box.append(stepBtn(ctx, out, 'Позвать из кармана', fight ? 'action' : null, { t: 'summon.away', uid: s.uid, off: true }, 'Фамильяр снова рядом.', again));
    return;
  }
  box.append(el('p', 'drawer-foot', s.chain || s.invest
    ? 'Сам не атакует, только по вашему приказу. Заклинание с дальностью «касание» может передать он: при накладывании включите «Через фамильяра».'
    : 'Фамильяр не атакует. Он помогает, разведывает и передаёт ваше заклинание с дальностью «касание»: при накладывании включите «Через фамильяра».'));
  if (s.chain) {
    box.append(stepBtn(ctx, out, s.atkOk ? 'Приказ атаковать отдан' : 'Атака вместо вашей · одна ваша атака', null, { t: 'summon.order', uid: s.uid, how: 'forgo' },
      'Вы отказались от одной своей атаки: фамильяр атакует реакцией. Бросайте его атаку ниже.', again));
  }
  if (s.invest) {
    box.append(stepBtn(ctx, out, s.atkOk ? 'Приказ атаковать отдан' : `Приказ атаковать · ${COST_WORDS.bonus}`, 'bonus', { t: 'summon.order', uid: s.uid, how: 'bonus' },
      'Приказ отдан: в свой ход фамильяр атакует.', again, 'go go-2'));
  }
  box.append(stepBtn(ctx, out, 'Спрятать в карман', fight ? 'action' : null, { t: 'summon.away', uid: s.uid }, 'Фамильяр в кармане. Позвать его можно здесь же.', again, 'go go-2'));
}

/**
 * Скакун: сесть верхом и спешиться.
 * @param {any} ctx @param {HTMLElement} box @param {HTMLElement} out @param {{s:any,name:string}} x @param {(n: string) => void} again
 */
function steedPart(ctx, box, out, x, again) {
  const s = x.s;
  if (s.ride) {
    box.append(el('p', 'drawer-foot', 'Вы верхом: он ходит в ваш ход и только бежит (Рывок), отходит (Отход) или уклоняется (Уклонение).'));
    box.append(stepBtn(ctx, out, 'Спешиться', null, { t: 'summon.ride', uid: s.uid, off: true }, 'Вы спешились: он снова ходит в свою очередь.', again, 'go go-2'));
    return;
  }
  box.append(el('p', 'drawer-foot', 'Сесть и слезть стоит половину вашей скорости. Верхом он ходит в ваш ход.'));
  box.append(stepBtn(ctx, out, 'Сесть верхом', null, { t: 'summon.ride', uid: s.uid }, 'Вы верхом.', again));
}

/**
 * Спутник следопыта: приказ вместо своей атаки (Первичный спутник) или бонусным действием (Исключительная дрессировка).
 * @param {any} ctx @param {HTMLElement} box @param {HTMLElement} out @param {{s:any,name:string}} x @param {(n: string) => void} again
 */
function companionMore(ctx, box, out, x, again) {
  const s = x.s;
  if (s.ordered) return;
  if (s.order === 'bonus') {
    box.append(stepBtn(ctx, out, 'Атака вместо вашей · одна ваша атака', null, { t: 'summon.order', uid: s.uid, how: 'forgo' },
      'Вы отказались от одной своей атаки: спутник атакует. Бросайте его атаку ниже.', again, 'go go-2'));
  }
  if (s.order === 'action' && (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === 'exceptional-training')) {
    box.append(stepBtn(ctx, out, `Рывок, Отход или Помощь · ${COST_WORDS.bonus}`, 'bonus', { t: 'summon.order', uid: s.uid, how: 'bonus' },
      'Приказ отдан: спутник бежит, отходит или помогает. Выберите ниже в «Общих действиях».', again, 'go go-2'));
  }
}

/** Характеристика в родительном падеже. @param {string} ab */
export function abWord(ab) {
  return { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' }[ab] || ab;
}

/** Первая буква заглавная. @param {string} t */
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

/** Часть «Хиты»: ранили (с видом урона, если важен) и вылечили. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x */
function hpPart(ctx, box, x) {
  const s = x.s;
  if (s.noHarm) {
    say(box, 'Это создание заклинания: ранить его нельзя. Оно исчезает, когда кончается заклинание.');
    return;
  }
  const again = (/** @type {string} */ note) => sumSheet(ctx, s.uid, { mode: 'hp', note });
  // какие виды урона важны: у него сопротивление, иммунитет или уязвимость
  // сопротивление немагическому оружию: дробящий, колющий, рубящий тоже важны (ядро спросит, магический ли удар)
  const nm = s.props?.nm ? (s.props.nm.t || ['blunt', 'pierce', 'slash']) : [];
  const kinds = [...new Set([...s.res, ...s.imm, ...s.vuln, ...nm])].filter((t) => DAMAGE[/** @type {keyof typeof DAMAGE} */ (t)]);
  // версия 2.0: число одно, под ним «Ранили» и «Вылечили»; в стае урон можно записать сразу нескольким
  const v2 = isV2();
  const hurt = numField(v2 ? 'Сколько хитов' : 'Ранили на');
  const pack = v2 && !nm.length ? packPart(ctx, box, x) : null;
  box.append(hurt.lab);
  /** @type {string|undefined} */
  let type;
  if (kinds.length) {
    const nmWord = nm.length ? `${s.props.nm.imm ? 'иммунитет' : 'сопротивление'} к немагическому оружию${s.props.nm.but === 'silver' ? ' (кроме посеребрённого)' : s.props.nm.but === 'adamantine' ? ' (кроме адамантинового)' : ''}` : '';
    box.append(el('p', 'drawer-foot', `Вид урона важен: ${[resWords(s), nmWord].filter(Boolean).join('; ')}. Если урон другой, не выбирайте.`));
    const wrap = el('div', 'ft-types');
    for (const t of kinds) {
      const b = btn('ft-chip', () => {
        type = type === t ? undefined : t;
        for (const c of wrap.children) c.classList.toggle('is-on', /** @type {HTMLElement} */ (c).dataset.type === type);
      });
      b.dataset.type = t;
      b.textContent = DAMAGE[/** @type {keyof typeof DAMAGE} */ (t)];
      dmgMark(b, t);
      wrap.append(b);
    }
    box.append(wrap);
  }
  const out = el('div', 'ft-note');
  const go = btn('go', () => {
    const n = Math.floor(Number(hurt.inp.value));
    if (!(n > 0)) { out.textContent = 'Впишите, сколько урона.'; return; }
    if (pack && pack.others().length) {
      const note = pack.hurt(n, type);
      sumSheet(ctx, s.uid, { note });
      return;
    }
    sumPlay(ctx, out, { t: 'summon.hurt', uid: s.uid, n, ...(type ? { type } : {}) }, (r) => {
      const hp = r.events.find((/** @type {any} */ e) => e.t === 'summon.hp');
      const gone = r.events.some((/** @type {any} */ e) => e.t === 'summon.out');
      const how = { res: 'сопротивление, вдвое меньше', imm: 'иммунитет, урона нет', vuln: 'уязвимость, вдвое больше' }[/** @type {'res'|'imm'|'vuln'} */ (hp?.res)] || '';
      const got = hp ? -hp.n : n;
      const note = `Урон ${got}${how ? ` (${how})` : ''}.${gone ? ` Хиты на нуле: ${x.name} исчезает.` : ` Осталось ${hp?.cur ?? '?'} хитов.`}`;
      sumSheet(ctx, s.uid, { mode: v2 ? 'act' : 'hp', note });
    }, () => again(''));
  });
  go.textContent = v2 ? 'Ранили' : 'Записать урон';
  const heal = v2 ? hurt : numField('Вылечили на');
  if (!v2) box.append(go, heal.lab);
  const hgo = btn('go go-2', () => {
    const n = Math.floor(Number(heal.inp.value));
    if (!(n > 0)) { out.textContent = 'Впишите, сколько лечения.'; return; }
    sumPlay(ctx, out, { t: 'summon.heal', uid: s.uid, n }, () => (v2 ? (/** @type {string} */ t) => sumSheet(ctx, s.uid, { note: t }) : again)(`Вылечили. Хиты: ${(ctx.sheet.sum || []).find((/** @type {any} */ y) => y.uid === s.uid)?.hp.cur ?? '?'} из ${s.hp.max}.`), () => again(''));
  });
  hgo.textContent = v2 ? 'Вылечили' : 'Записать лечение';
  if (v2) { const two = el('div', 'ft-two'); two.append(go, hgo); box.append(two, out); } else box.append(hgo, out);
}

/**
 * Версия 2.0, стая одинаковых существ: кого ещё задело тем же уроном (огненный шар по восьми волкам). Свой уже отмечен.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x
 */
function packPart(ctx, box, x) {
  const all = sumList(ctx).filter((y) => y.s.id === x.s.id && (y.s.uid === x.s.uid || !y.s.away));
  if (all.length < 2) return null;
  const mates = all.filter((y) => y.s.uid !== x.s.uid);
  /** @type {Set<string>} */
  const on = new Set();
  const wrap = el('div', 'ft-types sm2-hit');
  for (const y of all) {
    if (y.s.uid === x.s.uid) { wrap.append(el('span', 'ft-chip is-on', x.name)); continue; }
    const b = btn('ft-chip', () => {
      if (on.has(y.s.uid)) on.delete(y.s.uid); else on.add(y.s.uid);
      b.classList.toggle('is-on', on.has(y.s.uid));
      b.setAttribute('aria-pressed', String(on.has(y.s.uid)));
    });
    b.dataset.uid = y.s.uid;
    b.setAttribute('aria-pressed', 'false');
    b.textContent = y.name;
    wrap.append(b);
  }
  box.append(el('p', 'tk-field-n', 'Кого задело тем же уроном'), wrap);
  return {
    others: () => [...on],
    /** @param {number} n @param {string|undefined} type */
    hurt: (n, type) => {
      const hit = [x, ...mates.filter((y) => on.has(y.s.uid))];
      /** @type {string[]} */
      const gone = [];
      let got = n; // сопротивление, иммунитет и уязвимость у одинаковых существ одинаковые
      for (const y of hit) {
        const r = ctx.play({ t: 'summon.hurt', uid: y.s.uid, n, ...(type ? { type } : {}) });
        if (r.no) continue;
        const hp = r.events.find((/** @type {any} */ e) => e.t === 'summon.hp');
        if (hp?.res) got = -hp.n;
        if (r.events.some((/** @type {any} */ e) => e.t === 'summon.out')) gone.push(y.name);
      }
      return `Урон ${got}: ${hit.map((y) => y.name).join(', ')}.${gone.length ? ` ${gone.length > 1 ? 'Исчезли' : 'Исчез'}: ${gone.join(', ')}.` : ''}`;
    },
  };
}

/** На что опирается проверка (Острые чувства). @type {Record<string,string>} */
const SENSE_BY = { smell: 'на нюх', hear: 'на слух', sight: 'на зрение' };

/**
 * Часть «Броски»: спасброски и проверки призванного. Мастер говорит «пусть волк спасается Ловкостью» — одно нажатие,
 * кубик катится в лотке. Ядро само учитывает состояния (парализован — провал Силы и Ловкости, отравлен — помеха),
 * сопротивление магии и острые чувства; здесь только выбор режима и чем бросать.
 * @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x @param {{adv?: number, magic?: boolean}} st
 */
function rollPart(ctx, box, x, st) {
  const s = x.s;
  const adv = st.adv ?? 0;
  const magic = !!st.magic;
  const again = (/** @type {string} */ note, /** @type {any} */ more = {}) => sumSheet(ctx, s.uid, { mode: 'roll', note, adv, magic, ...more });
  // режим броска: помеха — обычный — преимущество (только для призванного, не для героя)
  const mode = el('div', 'row mode ft-mode sm-adv');
  mode.setAttribute('role', 'radiogroup');
  for (const [v, n] of /** @type {[number, string][]} */ ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
    const b = btn('mode-b' + (v > 0 ? ' mode-adv' : v < 0 ? ' mode-dis' : ''), () => sumSheet(ctx, s.uid, { mode: 'roll', adv: v, magic }));
    b.textContent = n;
    b.dataset.adv = String(v);
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(adv === v));
    if (adv === v) b.classList.add('is-on');
    mode.append(b);
  }
  box.append(mode);
  const out = el('div', 'ft-note');
  const advOpt = adv ? { adv } : {};
  // спасброски
  box.append(el('h3', 'ft-h3', 'Спасбросок'));
  if (s.props?.magicRes) {
    const m = btn('ft-chip sm-magic' + (magic ? ' is-on' : ''), () => sumSheet(ctx, s.uid, { mode: 'roll', adv, magic: !magic }));
    m.textContent = 'Против заклинания или магии';
    m.setAttribute('aria-pressed', String(magic));
    box.append(m, el('p', 'drawer-foot', 'Сопротивление магии: против заклинаний и магии спасается с преимуществом.'));
  }
  const saves = el('div', 'sm-rolls');
  for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
    const b = btn('sm-roll', () => sumPlay(ctx, out, { t: 'summon.save', uid: s.uid, ab, ...advOpt, ...(magic ? { magic: true } : {}) }, (r) => {
      const v = r.out.save;
      again(v.auto ? `Спасбросок ${abWord(ab)}: провал сам (${(s.cond || []).map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()).join(', ')}).`
        : `Спасбросок ${abWord(ab)}: ${v.total}${v.adv > 0 ? ', с преимуществом' : v.adv < 0 ? ', с помехой' : ''}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')));
    b.dataset.save = ab;
    b.append(el('span', 'sm-roll-n', n), el('b', '', signed(s.saves?.[ab] ?? 0)));
    saves.append(b);
  }
  box.append(saves);
  // проверки
  if (s.noCheck) {
    box.append(el('p', 'drawer-foot', `${x.name} проверок не делает: только спасброски.`));
    box.append(out);
    return;
  }
  box.append(el('h3', 'ft-h3', 'Проверка'));
  const chips = el('div', 'ft-types sm-skills');
  /** @param {string} label @param {number} v @param {any} cmd @param {string} what @param {string} [mark] */
  const chip = (label, v, cmd, what, mark) => {
    const b = btn('ft-chip sm-skill', () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ...cmd, ...advOpt }, (r) => {
      const c = r.out.check;
      again(`${what}: ${c.total}${c.why ? ` (преимущество: ${c.why.join(', ')})` : ''}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')));
    b.append(el('span', '', label), el('b', '', signed(v)));
    if (mark) b.append(el('small', 'sm-skill-why', mark));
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
    const v = s.skills?.[k] ?? s.mod?.[sk.ab] ?? 0;
    chip(sk.n, v, { skill: k }, sk.n);
    if (k === 'perception') for (const sense of keen) chip(SENSE_BY[sense] || sense, v, { skill: k, sense }, `${sk.n} ${SENSE_BY[sense] || sense}`);
  }
  if (keen.length) box.append(el('p', 'drawer-foot', `Острые чувства: Восприятие ${keen.map((k) => SENSE_BY[k] || k).join(' или ')} — с преимуществом.`));
  if (chips.children.length) box.append(chips);
  const checks = el('div', 'sm-rolls');
  for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
    const b = btn('sm-roll', () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ab, ...advOpt }, (r) => {
      again(`Проверка ${abWord(ab)}: ${r.out.check.total}. Сравните со Сл, которую назовёт мастер.`);
    }, () => again('')));
    b.dataset.check = ab;
    b.append(el('span', 'sm-roll-n', n), el('b', '', signed(s.mod?.[ab] ?? 0)));
    checks.append(b);
  }
  box.append(checks, out);
}

/** «сопротивление: огонь; иммунитет: яд». @param {any} s */
function resWords(s) {
  const w = (/** @type {string[]} */ l) => l.map((t) => dmgWord(t) || t).join(', ');
  return [s.res.length && `сопротивление: ${w(s.res)}`, s.imm.length && `иммунитет: ${w(s.imm)}`, s.vuln.length && `уязвимость: ${w(s.vuln)}`].filter(Boolean).join('; ');
}

/** Часть «Состояния»: включить и снять; иммунитет ядро не пустит. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x */
function condPart(ctx, box, x) {
  const s = x.s;
  say(box, 'Отметьте, что с ним сделали: приложение учтёт это в его бросках (Сбитый с ног атакует с помехой, Ошеломлённый не действует). Снять — нажать ещё раз.');
  const wrap = el('div', 'ft-types');
  const out = el('div', 'ft-note');
  for (const [k, n] of Object.entries(CONDITIONS)) {
    if (k === 'exhaustion') continue;
    const on = s.cond.includes(k);
    const b = btn('ft-chip', () => sumPlay(ctx, out, { t: 'summon.cond', uid: s.uid, id: k, ...(on ? { off: true } : {}) },
      () => sumSheet(ctx, s.uid, { mode: 'cond', note: `${n}: ${on ? 'снято' : 'отмечено'}.` }), () => {}));
    b.textContent = n;
    b.dataset.cond = k;
    condMark(b);
    if (on) b.classList.add('is-on');
    if (s.cimm.includes(k)) b.classList.add('is-spent');
    b.setAttribute('aria-pressed', String(on));
    wrap.append(b);
  }
  box.append(wrap, out);
}

/** Часть «Сведения»: вид, скорость, характеристики, чувства, особенности. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x */
function infoPart(ctx, box, x) {
  const s = x.s;
  const facts = el('dl', 'tk-facts');
  /** @param {string} k @param {string} v */
  const fact = (k, v) => { if (v) facts.append(el('dt', '', k), el('dd', '', v)); };
  /** Перечень: каждое значение отдельной меткой. @param {string} k @param {string[]} v */
  const factList = (k, v) => { if (v.length) { const dd = el('dd', ''); dd.append(vals('', v)); facts.append(el('dt', '', k), dd); } };
  fact('Существо', s.made ? `${SIZES[/** @type {keyof typeof SIZES} */ (s.size)] || ''} ${ctx.rules.spells.has(s.via) ? 'создание заклинания' : 'создание умения'}`.trim()
    : [SIZES[/** @type {keyof typeof SIZES} */ (s.size)], (CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (s.type)] || '').toLowerCase()].filter(Boolean).join(' '));
  // чем призван: нажимается, описание заклинания или умения (Алексей 2026-12-18: источник всегда можно почитать)
  const viaN = ctx.rules.spells.get(s.via)?.n || ctx.sheet.acts.find((/** @type {any} */ a) => a.id === s.via)?.n || ctx.rules.acts.get(s.via)?.a?.n;
  if (viaN) {
    const dd = el('dd', '');
    dd.append(descLink(ctx, viaN, srcRef(ctx, { kind: ctx.rules.spells.has(s.via) ? 'spell' : 'act', id: s.via }), 'src-link'));
    facts.append(el('dt', '', 'Призван'), dd);
  }
  if (s.ctrl) fact('Власть', `ещё ${leftWord(s.ctrl)}; чтобы продлить, наложите заклинание снова до конца срока`);
  if (s.wild) fact('Власть', 'кончилась: он больше не слушается, но остаётся');
  fact('Класс доспеха', `${s.ac}${s.acNote ? ` (${s.acNote})` : ''}`);
  fact('Скорость', speedList(s).map((v) => `${v} футов`).join(', ') + (s.speed?.hover ? ', парит' : ''));
  fact('Кто это', { familiar: 'фамильяр', steed: 'скакун', companion: 'спутник' }[/** @type {'familiar'} */ (s.kind)] || '');
  fact('Ход', cap(TURN_WORDS[s.turn] || ''));
  fact('Приказ', cap(ORDER_WORDS[s.order] || ''));
  fact('Защита', cap(resWords(s)));
  factList('Не бывает', s.cimm.map((/** @type {string} */ k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase()));
  fact('Чувства', Object.entries(s.senses || {}).map(([k, v]) => (k === 'pp' ? `пассивное Восприятие ${v}` : `${SENSE_WORDS[k] || k} ${v} футов`)).join(', '));
  factList('Языки', (s.langs || []).map((/** @type {string} */ l) => LANGS[/** @type {keyof typeof LANGS} */ (l)] || l));
  box.append(facts);
  const ab = el('div', 'sm-abs');
  for (const [k, n] of [['str', 'Сил'], ['dex', 'Лов'], ['con', 'Тел'], ['int', 'Инт'], ['wis', 'Мдр'], ['cha', 'Хар']]) {
    const c = el('div', 'sm-ab');
    c.append(el('span', 'sm-ab-n', n), el('b', '', `${s.scores?.[k] ?? '—'}`), el('small', '', `спас ${signed(s.saves?.[k] ?? 0)}`));
    ab.append(c);
  }
  box.append(ab);
  for (const t of s.traits || []) {
    const p = el('p', 'drawer-text');
    p.append(el('b', '', `${t.n}. `), t.note || '');
    box.append(p);
  }
}

/**
 * Версия 2.0, «О существе»: призванный, который может выйти из-под контроля (элементаль, планарный союзник): приказ
 * против его желаний и чем кончилась проверка. @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x
 */
function loosePart(ctx, box, x) {
  const s = x.s;
  const loose = ctx.rules.spells.get(s.via)?.summon?.loose ?? ctx.rules.acts.get(s.via)?.a?.summon?.loose;
  if (s.loose || !loose?.cmd) return;
  const out = el('div', 'ft-note');
  const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => sumSheet(ctx, s.uid, { note: 'Отмечено: он больше не обязан слушаться.' }), () => sumSheet(ctx, s.uid, { mode: 'info' })));
  b.textContent = 'Проверка Харизмы провалена';
  box.append(el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'), b, out);
}

/** «Отпустить»: призванный уходит (заклинание с концентрацией при этом не кончается само). @param {any} ctx @param {HTMLElement} box @param {{s:any,name:string}} x */
function endPart(ctx, box, x) {
  const out = el('div', 'ft-note');
  const b = btn('go go-2 sm-end', () => sumPlay(ctx, out, { t: 'summon.end', uid: x.s.uid }, () => {
    if (isV2()) { sumPick(ctx, '', `${x.name}: ушёл. Ошиблись — «Отменить» вверху.`); return; }
    ctx.drawer.show({ title: x.name, sub: 'ушёл', body: (bx) => say(bx, `${x.name} уходит. Если это была ошибка, нажмите «Отменить» вверху экрана.`) });
  }, () => {}));
  b.textContent = 'Отпустить';
  if (!isV2()) box.append(el('h3', 'ft-h3', 'Конец'));
  box.append(b, out);
}

// ——— чем призвать ———

/** Место «Призвать» (sum.call): чем призвать, плитки общего вида. @param {any} ctx @param {import('../../core/places.js').PlaceList} pl @returns {import('../place.js').Place} */
function callPlace(ctx, pl) {
  const block = el('section', 'ft-block sm-call');
  const head = el('div', 'ft-bhead');
  head.append(el('h2', 'tk-title', 'Призвать'));
  block.append(head);
  const grid = el('div', 'ft-grid');
  block.append(grid);
  const list = pl.items.map((r) => (r.kind === 'spell' ? { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost } : { kind: 'act', act: r.act, cost: r.cost }));
  const items = pl.items.map((r, i) => ({ key: r.key, cost: r.cost, rank: r.rank, n: r.rec?.n || r.act?.n || '', make: () => callCard(ctx, list[i]) }));
  return {
    id: pl.id, field: block, grid, cols: 2, kind: 'call', items, all: items, picked: false, more: () => callAllSheet(ctx, list),
    empty: 'Заклинаний и умений призыва у героя нет.',
  };
}

/** Карточка призыва: общая плитка (tile.js); подпись «кто придёт» даёт она же. @param {any} ctx @param {any} x */
export function callCard(ctx, x) {
  return tile(ctx, x, () => (x.kind === 'spell' ? callSpellSheet(ctx, x) : callActSheet(ctx, x.act)));
}

/** Все призывы (когда не влезли). */
function callAllSheet(ctx, list) {
  ctx.drawer.show({
    title: 'Призвать', sub: `${list.length}`,
    body: (box) => {
      const g = el('div', 'tk-list');
      for (const x of list) g.append(callCard(ctx, x));
      box.append(g);
    },
  });
}

/** После призыва: открыть первого пришедшего. @param {any} ctx @param {any} r @param {string} name */
function afterCall(ctx, r, name) {
  if (r.out?.renewed) {
    const left = r.out.renewLeft?.length || 0;
    const uid0 = r.out.renewed[0];
    const note = `${name}: власть продлена над ${r.out.renewed.length} на сутки.${left ? ` Ещё ${left} — без продления: когда срок выйдет, перестанут слушаться.` : ''}`;
    if (uid0) { sumSheet(ctx, uid0, { note }); return; }
  }
  const uid = r.out?.uids?.[0];
  const n = r.out?.uids?.length || 0;
  if (uid) sumSheet(ctx, uid, { note: `${name}: ${n > 1 ? `пришли ${n}, у каждого ${isV2() ? 'свои хиты' : 'своя карточка'}` : 'пришёл'}.` });
  else ctx.drawer.hide();
}

/** Шторка заклинания призыва: текст, ячейки, выбор существа — вопросом ядра. */
function callSpellSheet(ctx, x) {
  const { rec, sp } = x;
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far);
  // версия 2.0: список «Призвать» остаётся под описанием, «Назад» вернёт к нему
  ctx.drawer[isV2() ? 'push' : 'show']({
    title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
    marks: marksOf(ctx, { kind: 'spell', rec, sp }),
    body: (box) => {
      const facts = el('dl', 'tk-facts');
      for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]) if (v) facts.append(el('dt', '', k), el('dd', '', v));
      box.append(facts);
      const t = spellTexts[rec.id];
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
        const from = [...ctx.rules.creatures.values()].filter((/** @type {any} */ c) => c.type === sum.from.type && (!sum.from.sub || c.sub === sum.from.sub) && c.cr !== null && c.cr <= got.cr).map((/** @type {any} */ c) => c.id);
        askThen(ctx, out, { n: `Выпало ${got.d}: придут ${got.n}. Кого призвать?`, need: { field: 'creature', n: 'Существо', from }, cmd: { t: 'summon.add', via: rec.id } }, (r) => afterCall(ctx, r, rec.n));
        return;
      }
      castButtons(ctx, flow, rec, sp, (r) => afterCall(ctx, r, rec.n));
    },
  });
}

/** Шторка умения призыва. @param {any} ctx @param {any} a */
function callActSheet(ctx, a) {
  const t = actText(a);
  ctx.drawer[isV2() ? 'push' : 'show']({
    title: a.n, sub: COST_WORDS[a.cost] || '',
    marks: marksOf(ctx, { kind: 'act', act: a }),
    body: (box) => {
      const og = originBox(ctx, actOrigin(ctx, a), a.n, true);
      if (og) box.append(og);
      if (t?.f) sayMarked(box, t.f); else if (t?.s) sayMarked(box, t.s); else if (a.note) say(box, a.note);
      if (t?.up) sayMarked(box, t.up);
      const out = el('div', 'ft-note');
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
      actsOf(box).append(useBtn(() => send({ t: 'use', act: a.id }), { mark: spendMarkOf(ctx, a), spent: !spellReady(ctx, a) }), out);
    },
  });
}
