// @ts-check
// Окно «Отдых» заново (Алексей 2026-12-23: «очень громоздко, как-то все прям тяжеловесно»), в одном духе с «Действует
// сейчас». Раньше: три абзаца правил, две большие кнопки и четыре кнопки времени в два ряда.
//
// Устройство: сверху две плитки, короткий и долгий. Под ними про выбранный: не правило вообще, а что вернётся и что
// закончится у ЭТОГО героя (проба отдыха ядром без записи, лист до и после), и одна кнопка в строке названия.
// Правило целиком — по нажатию на название. «Прошло время» — одна строка из четырёх кнопок.
// Обе панели лежат в одной ячейке: при переключении окно не меняет высоту.

import { apply } from '../core/apply.js';
import { derive, PACT_RES } from '../core/derive.js';
import { signed, roman, plural } from './words.js';
import { remind } from './remind.js';
import { el } from './tabs/parts.js';
import { stepBtn, deedBtn } from './kit.js';
import { modeSwitch } from './modes.js';
import { noLine } from './tabs/fight.js';
import { endsOf } from './ends.js';
import { itemName } from '../core/item-name.js';
import { dayBlock, prepRow, seenPicks, unseePicks } from './repick.js';
import { restedBlock, restingBlock } from './rested.js';
import { nameNode } from './desc.js';
import { timeBlock } from './fix.js';
import { tileEl } from './tile.js';
import { partHead } from './heads.js';
import { stepRow } from './fields.js';
import { markPlace } from './place.js';

/** Виды отдыха. */
const RESTS = [
  { kind: 'short', n: 'Короткий отдых', tile: 'Короткий', span: '1 час', go: 'Отдохнуть час' },
  { kind: 'long', n: 'Долгий отдых', tile: 'Долгий', span: '8 часов', go: 'Отдохнуть ночь' },
];
/** Сколько длится долгий отдых у этого героя: «8 часов», у эльфа «4 часа» (rest.long.h). @param {any} sheet */
export function longSpan(sheet) {
  const h = Math.min(8, ...(sheet.changes?.get('rest.long.h') || []).map((/** @type {any} */ e) => Number(e.v)));
  return `${h} ${plural(h, 'час', 'часа', 'часов')}`;
}
/** Какой отдых сейчас выбран в окне. @param {HTMLElement} root */
const ROOT_KIND = (root) => /** @type {HTMLElement | null} */ (root.querySelector('[data-rest][aria-pressed="true"]'))?.dataset.rest || 'long';
/** Отдых невозможен вовсе: вместо кнопки слова «что сделать». */
const STOP = ['fight', 'zero', 'dead'];

/** Имя запаса для строки «Вернётся»: своё, иначе умения или заклинания, которое он питает. @param {any} ctx @param {string} id @param {any} y */
function resWord(ctx, id, y) {
  const own = id.split('@')[0];
  const n = y.n || ctx.sheet.acts.find((/** @type {any} */ x) => x.id === own || x.pay?.some?.((/** @type {any} */ p) => p.res === id))?.n
    || ctx.rules.acts.get(own)?.a?.n || ctx.rules.spells.get(own)?.n || y.src?.n;
  return n ? `«${n}»` : 'умения';
}

/**
 * Что изменит отдых у этого героя: проба ядром, запись не меняется.
 * @param {any} ctx @param {string} kind
 * @returns {{no?: any, back: string[], ends: string[]}}
 */
export function restGain(ctx, kind) {
  // спасбросок перед отдыхом (sheet.restSave) пробой не бросаем: показываем, что вернётся, если он удался
  const r = apply(ctx.hero, kind === 'short' ? { t: 'rest.short', far: true } : { t: 'rest.long' }, ctx.rules);
  if (r.no) return { no: r.no, back: [], ends: [] };
  const a = ctx.sheet, b = derive(r.hero, ctx.rules);
  /** @type {string[]} */
  const back = [];
  if (b.hp.cur > a.hp.cur) back.push(`хиты ${a.hp.cur} → ${b.hp.cur}`);
  const used = (/** @type {any} */ s) => Object.values(s.hd || {}).reduce((/** @type {number} */ k, /** @type {any} */ h) => k + h.used, 0);
  if (used(a) > used(b)) back.push(`кости хитов +${used(a) - used(b)}`);
  const lv = (b.slots || []).filter((/** @type {any} */ y) => y.left > ((a.slots || []).find((/** @type {any} */ x) => x.lvl === y.lvl)?.left ?? 0)).map((/** @type {any} */ y) => roman(y.lvl));
  const temp = r.hero.state.hp?.temp || 0;
  if (temp > (ctx.hero.state?.hp?.temp || 0)) back.push(`временные хиты ${temp}`);
  if (lv.length) back.push(`ячейки ${lv.join(', ')} круга`);
  if ((b.pact?.left ?? 0) > (a.pact?.left ?? 0)) back.push('ячейки договора');
  // ячейки договора уже названы строкой выше: в запасах листа они лежат ещё раз
  for (const [id, y] of Object.entries(/** @type {Record<string, any>} */ (b.res || {}))) if (id !== PACT_RES && y.left > (a.res?.[id]?.left ?? 0)) back.push(resWord(ctx, id, y));
  if ((a.exh || 0) > (b.exh || 0)) back.push(`истощение ${a.exh} → ${b.exh || 0}`);
  // заряды вещей возвращает рассвет: сколько, решит кубик, поэтому только имя вещи (ОЩ-50)
  /** @type {string[]} */
  const full = [];
  for (const [uid, y] of Object.entries(/** @type {Record<string, any>} */ (b.charges || {}))) {
    const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
    if (it && y.left > (a.charges?.[uid]?.left ?? 0)) full.push(itemName(ctx.rules, it));
  }
  if (full.length) back.push(`заряды: ${[...new Set(full)].join(', ')}`);
  return { back: [...new Set(back)], ends: endsOf(ctx, ctx.hero.state || {}, r.hero.state || {}) };
}

/**
 * Сколько костей хитов бросить на коротком отдыхе (раньше бросить их было негде, 2026-12-23), их кидают в том же окне
 * бросков. Кости одного размера — один счёт. У героя нескольких классов кости разные, и какие тратить, решает игрок
 * (к6 сейчас, к10 поберечь): у каждого размера свой счёт.
 * @param {any} ctx @returns {{node: HTMLElement, cmd: () => {hd?: number, dice?: Record<string, number>}}}
 */
function hdPick(ctx) {
  const s = ctx.sheet;
  const left = Object.entries(s.hd || {}).map(([d, h]) => ({ d: Number(d), n: /** @type {any} */ (h).max - /** @type {any} */ (h).used })).filter((x) => x.n > 0).sort((a, b) => b.d - a.d);
  if (!left.length) return { node: el('p', 'rs-line rest-hd-no', 'Костей хитов не осталось: вернутся после долгого отдыха.'), cmd: () => ({}) };
  const many = left.length > 1, con = `к каждой ${signed(s.mod?.con ?? 0)}`;
  const box = el('div', 'rest-hds');
  const rows = left.map((x) => {
    const row = hdRow(many ? `Кости хитов к${x.d}` : 'Кости хитов', x.n, many ? `есть ${x.n}, ${con}` : `есть ${x.n}к${x.d}, ${con}`);
    box.append(row.node);
    return { d: x.d, n: row.n };
  });
  return {
    node: box,
    cmd: () => {
      const took = rows.filter((x) => x.n());
      if (!took.length) return {};
      return many ? { dice: Object.fromEntries(took.map((x) => [x.d, x.n()])) } : { hd: took[0].n() };
    },
  };
}

/** Счёт костей одного размера: «− Кости хитов: 2 +». @param {string} name @param {number} have @param {string} w @returns {{node: HTMLElement, n: () => number}} */
function hdRow(name, have, w) {
  let n = 0;
  const minus = stepBtn(-1, () => step(-1), { say: `${name}: бросить на одну меньше` });
  const plus = stepBtn(1, () => step(1), { say: `${name}: бросить на одну больше` });
  const num = el('b', 'rest-hd-n');
  num.setAttribute('aria-live', 'polite');
  const mid = el('b');
  mid.append(`${name}: `, num);
  const node = stepRow([minus, plus], mid, { w, cls: 'rest-hd' });
  /** @param {number} d */
  const step = (d) => {
    n = Math.max(0, Math.min(have, n + d));
    num.textContent = String(n);
    num.setAttribute('aria-label', `${name}, бросить: ${n}`);
    minus.disabled = !n;
    plus.disabled = n >= have;
  };
  step(0);
  return { node, n: () => n };
}

/**
 * Окно «Отдых». Сразу выбран долгий (Алексей 2026-12-25: «хочу чтобы по умолчанию был длинный»), короткий — нажатием на плитку.
 * @param {any} ctx @param {{kind: string, no: any, time?: string}} [note] отказ ядра на этот вид отдыха
 */
export function restSheet(ctx, note) {
  /** @param {string} kind @param {any} [no] */
  const again = (kind, no) => restSheet(ctx, { kind, no });
  ctx.drawer.show({
    title: 'Отдых', body: (/** @type {HTMLElement} */ box) => {
      const root = el('div', 'nw rs');
      root.dataset.stay = '';
      const tiles = markPlace(el('div', 'nw-tiles ft-new is-roomy'), 'rest.kinds');
      const panes = el('div', 'nw-panes');
      /** @type {Array<{kind: string, tile: HTMLElement, pane: HTMLElement}>} */
      const all = [];
      const pick = (/** @type {string} */ kind) => {
        for (const x of all) {
          const on = x.kind === kind;
          x.tile.setAttribute('aria-pressed', String(on));
          x.pane.classList.toggle('is-off', !on);
          x.pane.inert = !on;
        }
      };
      for (const r of RESTS) {
        const tile = tileEl({ kind: 'sign', id: r.kind, n: r.tile, lvl: 0, cost: '', gist: r.kind === 'long' ? longSpan(ctx.sheet) : r.span, res: null, spent: false, sign: `rest-${r.kind}` }, () => pick(r.kind), { cls: 'nw-tile rs-tile' });
        tile.dataset.rest = r.kind;
        tiles.append(tile);
        const pane = restPane(ctx, r, note?.kind === r.kind ? note.no : undefined, (no) => again(r.kind, no));
        panes.append(pane);
        all.push({ kind: r.kind, tile, pane });
      }
      root.append(tiles, panes);
      box.append(root);
      pick(note?.kind || 'long');
      // что можно сменить прямо сейчас — первым: ради этого на луне горел знак. Остальное, что выбрано на день, под отдыхом
      const back = () => restSheet(ctx, note);
      const prep = ctx.hero.state?.prepOpen ? prepRow(ctx, false, (res) => { ctx.redraw(); if (res.no) again('long', res.no); else ctx.drawer.hide(); }) : null;
      const now = dayBlock(ctx, true, back, prep), day = dayBlock(ctx, false, back);
      if (now) root.prepend(now);
      const deeds = restedBlock(ctx), start = restingBlock(ctx);
      if (deeds) root.prepend(deeds);
      if (start) root.append(start);
      if (day) root.append(day);
      seenPicks(ctx);
      // в бою и время, и отдых ждут одного: конца боя. Кнопка для этого уже есть в панели, второй такой же не нужно
      if (!ctx.hero.state?.turn) timeBlock(ctx, box, note?.time, (time) => restSheet(ctx, { kind: ROOT_KIND(root), no: undefined, time }));
    },
  });
}

/** Панель одного вида отдыха. @param {any} ctx @param {typeof RESTS[number]} r @param {any} no0 @param {(no?: any) => void} again */
function restPane(ctx, r, no0, again) {
  const pane = el('div', 'nw-pane ft-act rest-kind');
  pane.dataset.rest = r.kind;
  const h = el('div', 'nw-h');
  h.append(partHead(nameNode(r.n)));
  pane.append(h);
  const gain = restGain(ctx, r.kind);
  // отдых невозможен уже сейчас — говорим до нажатия, на месте кнопки
  const no = no0 || gain.no;
  if (no && STOP.includes(no.code)) {
    const out = el('div', 'ft-note rest-no');
    noLine(ctx, out, no, () => again());
    pane.append(out);
    return pane;
  }
  remind(ctx, pane, r.kind === 'long' ? 'rest-long' : 'rest-short');
  const line = (/** @type {string} */ k, /** @type {string[]} */ v) => {
    const p = el('p', 'rs-line');
    p.append(el('span', 'rs-k', k), ` ${v.join(', ')}`);
    pane.append(p);
  };
  if (gain.back.length) line('Вернётся:', gain.back);
  if (gain.ends.length) line('Закончится:', gain.ends);
  if (!gain.back.length && !gain.ends.length) pane.append(el('p', 'rs-line', 'Умения и ячейки, которые он возвращает, и так полны.'));
  // «Ходок туманов»: рядом с ночлегом отдых со спасброском, вдали обычный. Где герой, знает игрок; чаще всего он рядом
  const guard = r.kind === 'short' ? ctx.sheet.restSave : null;
  let far = false;
  if (guard) {
    pane.append(modeSwitch([{ v: false, n: 'Рядом' }, { v: true, n: 'Дальше 10\u00a0миль' }], far, (v) => { far = v; tell(); }, { label: 'От последнего ночлега', key: 'far' }));
    const why = el('p', 'rs-line');
    const tell = () => { why.textContent = far ? `«${guard.n}»: земля здесь не тянет сил, отдых обычный.` : `«${guard.n}»: сначала спасбросок Телосложения, Сл ${guard.dc}. Провал: час прошёл, а отдых ничего не дал.`; };
    tell();
    pane.append(why);
  }
  const hd = r.kind === 'short' ? hdPick(ctx) : null;
  if (hd) pane.append(hd.node);
  const after = (/** @type {any} */ res) => {
    ctx.redraw();
    if (res.no) { again(res.no); return; }
    unseePicks(ctx);
    ctx.redraw();
    // ничего не спрашиваем: заклинания и выбор (Фаза луны, Знамение…) остаются прежними. Что их можно сменить,
    // говорит кнопка «Отдых» на «Персонаже» (character2.js), сама смена — в этом же окне
    ctx.drawer.hide();
  };
  if (r.kind === 'long' && !ctx.hero.state?.prepOpen && ctx.sheet.spellcasting.some((/** @type {any} */ x) => x.prep)) pane.append(prepRow(ctx, true, after));
  const go = deedBtn(r.go, () => {
    if (r.kind !== 'short') { after(ctx.play({ t: 'rest.long' })); return; }
    // в «Бросаю сам» бросок можно отменить: отдыха тогда не было, лист как до нажатия
    const res = ctx.play({ t: 'rest.short', ...hd?.cmd(), ...(far ? { far: true } : {}) }, () => ctx.redraw());
    after(res);
    if (res.out?.rested) ctx.trayTotal?.({ total: res.out.rested.healed, apart: (res.out.gifts || []).map((/** @type {any} */ g) => `${g.n}: ещё ${g.v}${g.temp ? ' временных' : ''}`) });
  });
  h.append(go);
  // прочий отказ (не «бой» и не «0 хитов»): слова под строкой
  if (no) { const out = el('div', 'ft-note rest-no'); noLine(ctx, out, no, () => again()); pane.append(out); }
  return pane;
}
