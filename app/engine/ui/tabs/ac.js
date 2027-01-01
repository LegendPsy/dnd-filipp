// Окно «Класс доспеха» (Алексей 2026-12-13): нажатие на щит в шапке героя показывает не только число, а всё, что у этого
// героя может поднять КД, — найденное само из его данных (core/acups.js): заклинания, умения, укрытие, щит и доспех в
// сумке, вещи защиты. У каждого пункта честное «станет столько» и цена хода; нажатие открывает уже знакомую шторку
// заклинания, умения или вещи, где пункт применяется (ячейка, реакция, концентрация считаются там же, ядром).
// Описание КД и правила укрытия — внизу. Без эффектов и всплывающих уведомлений.

import { BASIC_ACTS } from '../../format/dict.js';
import { acUps } from '../../core/acups.js';
import { signed } from '../words.js';
import { el, useBtn, say } from './parts.js';
import { costSign, costOpen, spellSheet, actSheet, basicSheet, noLine, BASIC_TEXT } from './fight.js';
import { acParts } from './gear.js';
import { itemSheet } from './bag.js';
import { formNow } from '../form.js';
import { tipRow } from '../tips.js';
import { descLink, srcRef, srcLinks } from '../desc.js';
import { remind } from '../remind.js';
import { condsText } from '../../core/when.js';
import { tile, actTile, basicLive } from '../tile.js';
import { wholeWords, markPlace } from '../place.js';
import { softBtn } from '../kit.js';
import { footRow, onMeBtn } from '../foot.js';
import { partHead } from '../heads.js';

/** Группы по цене хода: реакция первой (по вам попали — решать сразу). */
const GROUPS = [
  { k: 'reaction', n: 'Реакцией' },
  { k: 'free', n: 'Без траты действия' },
  { k: 'bonus', n: 'Бонусным действием' },
  { k: 'action', n: 'Действием' },
  { k: 'out', n: 'Вне боя' },
];

/** Когда берут реакцию, коротко. @type {Record<string, string>} */
const WHEN = { hit: 'когда по вам попали', 'hit-melee': 'когда по вам попали в ближнем бою', 'magic-missile': 'в вас Волшебная стрела', attacked: 'когда вас атакуют', damage: 'когда вас ранили' };

/**
 * Окно класса доспеха.
 * @param {any} ctx @param {string} [note] строка сверху: что только что вышло
 */
export function acSheet(ctx, note) {
  const s = ctx.sheet;
  const form = formNow(ctx);
  const v = form ? form.ac : s.ac;
  ctx.drawer.show({
    title: 'Класс доспеха', sub: `${v}`,
    body: (box) => {
      box.classList.add('ac-box');
      if (note) box.append(el('p', 'ft-note', note));
      if (form) {
        say(box, `Это класс доспеха зверя «${form.n}» с вашими эффектами заклинаний.`);
        about(ctx, box);
        return;
      }
      // откуда число сейчас
      const parts = acParts(ctx);
      if (parts.length) {
        const dl = el('dl', 'tk-facts ac-now');
        // источник числа нажимается: доспех, щит, умение (Алексей 2026-12-18: «откуда — и почитать»)
        for (const [k, x, ref] of parts) { const dt = el('dt', ''); dt.append(descLink(ctx, k, ref, 'src-link')); dl.append(dt, el('dd', '', x)); }
        box.append(dl);
      }
      const { ups } = acUps(ctx.hero, ctx.rules, s);
      const raise = ups.filter((u) => u.kind !== 'when' && u.kind !== 'hard');
      const on = raise.filter((u) => u.on);
      const can = raise.filter((u) => !u.on);
      if (on.length) {
        const sec = group(box, 'Уже действует');
        for (const u of on) sec.append(onRow(ctx, u));
      }
      if (can.length) {
        for (const g of GROUPS) {
          const list = can.filter((u) => (u.cost || 'free') === g.k).sort((a, b) => (b.ac ?? s.ac + (b.plus || 0)) - (a.ac ?? s.ac + (a.plus || 0)));
          if (!list.length) continue;
          const sec = group(box, g.n, g.k === 'out' ? '' : g.k);
          sec.append(...upTiles(ctx, list));
        }
      } else if (!on.length) say(box, 'Сейчас у героя нет ничего, что поднимет класс доспеха. Укрытие, щит и заклинания защиты появятся здесь сами.');
      const when = ups.filter((u) => u.kind === 'when');
      if (when.length) {
        const sec = group(box, 'Прибавится само, если');
        for (const u of when) {
          const r = el('div', 'ac-when');
          const t = el('span', 'ac-up-t');
          t.append(descLink(ctx, u.n, srcRef(ctx, u.src), 'src-link'), el('span', '', u.note || ''));
          r.append(t, el('span', 'ac-up-v ac-up-plus', u.plus ? signed(u.plus) : ''));
          sec.append(r);
        }
      }
      const hard = ups.filter((u) => u.kind === 'hard');
      // что уже мешает попасть само, без кнопки: Неуловимость, Чистота духа, Побег от орды, Защитный ветер
      const self = el('div', 'ac-hard');
      for (const x of attackedWords(ctx.sheet)) {
        const p = el('p', 'drawer-foot say-line');
        p.append(srcLinks(ctx, [x.src]), `: ${x.t}.`);
        self.append(p);
      }
      remind(ctx, self, 'attacked');
      if (hard.length || self.childElementCount) {
        const sec = group(box, 'КД тот же, но попасть труднее');
        if (self.childElementCount) sec.append(self);
        if (hard.length) sec.append(...upTiles(ctx, hard));
      }
      box.append(footRow(onMeBtn(ctx, () => acSheet(ctx)))); // тот же переход, что внизу «Боя»
      about(ctx, box);
    },
  });
}

/**
 * Что сейчас мешает попасть по герою само, со словами условия: «провоцированные атаки по вам с помехой».
 * @param {any} sheet @returns {{src: any, t: string}[]}
 */
export function attackedWords(sheet) {
  /** @type {Map<string, {src: any, t: string}>} */
  const out = new Map();
  for (const e of [...(sheet.changes?.all || []), ...(sheet.hints || [])]) {
    const r = /^(dis|noadv)\.attacked(?:-(ranged|melee))?$/.exec(e.k);
    if (!r || !e.src) continue;
    const ask = (e.ask || []).filter((/** @type {string} */ a) => a !== 'vs:opportunity');
    const who = ask.length !== (e.ask || []).length ? 'провоцированные атаки по вам' : r[2] === 'ranged' ? 'дальнобойные атаки по вам' : r[2] === 'melee' ? 'рукопашные атаки по вам' : 'атаки по вам';
    const t = `${who} ${r[1] === 'dis' ? 'с помехой' : 'не бывают с преимуществом'}${ask.length ? `, если ${condsText(ask).map((w) => w.replace(/^цель — /, 'бьёт ')).join(' и ')}` : ''}`;
    out.set(`${e.src.id}:${t}`, { src: e.src, t });
  }
  return [...out.values()];
}

/** Описание КД и правила укрытия и крита — внизу окна. @param {any} ctx @param {HTMLElement} box */
function about(ctx, box) {
  const p = el('p', 'drawer-foot ac-about', 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
  box.append(p);
  tipRow(ctx, box, ['cover', 'crit']);
}

/** Заголовок группы. @param {HTMLElement} box @param {string} n @param {string} [cost] */
function group(box, n, cost) {
  const sec = el('div', 'ft-bgroup ac-group');
  sec.append(partHead(n, { s: true, sign: cost ? costSign(cost) : null }));
  box.append(sec);
  return sec;
}

/**
 * Подпись под плиткой: каким станет класс доспеха и при каком условии. На самой плитке этого нет: плитка заклинания,
 * умения или общего действия одна и та же во всех окнах.
 * @param {any} ctx @param {import('../../core/acups.js').AcUp} u
 */
function upWords(ctx, u) {
  const w = [].concat(/** @type {any} */ (u.when) || []).map((x) => WHEN[x]).filter(Boolean)[0];
  const box = el('span', 'ac-up-v');
  const n = u.ac ?? (u.plus ? ctx.sheet.ac + u.plus : null);
  if (n !== null && n !== undefined) box.append(el('b', '', `${n}`), el('small', '', u.ac !== null && u.ac !== undefined ? signed(n - ctx.sheet.ac) : 'на атаку'));
  // у укрытия пример («низкая стена») уже в его описании; у вещи слова стоят на самой плитке
  const t = [w || '', u.kind === 'basic' || u.kind === 'item' ? '' : u.note || ''].filter(Boolean).join(' · ');
  if (t) box.append(el('span', '', t));
  return box;
}

/** Пункты группы: общими плитками, под каждой — каким станет КД. @param {any} ctx @param {import('../../core/acups.js').AcUp[]} list @returns {HTMLElement[]} */
function upTiles(ctx, list) {
  const out = [];
  const basic = list.filter(isBasic), rest = list.filter((u) => !isBasic(u));
  /** @param {import('../../core/acups.js').AcUp} u @param {HTMLElement} t */
  const cell = (u, t) => {
    const c = el('div', 'ac-up');
    c.dataset.up = `${u.kind}:${u.id}`;
    c.append(t, upWords(ctx, u));
    return c;
  };
  if (rest.length) {
    const box = el('div', 'ft-new');
    const grid = markPlace(el('div', 'm2-grid ac-ups'), 'ac.ups');
    for (const u of rest) grid.append(cell(u, tile(ctx, tileX(ctx, u), () => open(ctx, u))));
    box.append(grid);
    requestAnimationFrame(() => wholeWords(box));
    out.push(box);
  }
  if (basic.length) {
    const grid = el('div', 'k-acts ac-ups');
    for (const u of basic) grid.append(cell(u, actTile({ id: u.id, n: u.n }, () => open(ctx, u), { cost: u.id === 'dodge' ? 'action' : 'free', spent: u.id === 'dodge' && !costOpen(ctx, 'action'), live: basicLive(ctx, u.id) })));
    out.push(grid);
  }
  return out;
}

/** Общее действие (укрытие, Уклонение)? @param {import('../../core/acups.js').AcUp} u */
const isBasic = (u) => u.kind === 'basic' || (u.kind === 'hard' && u.id === 'dodge');

/** Что за плитка у пункта: заклинание, умение или вещь. @param {any} ctx @param {import('../../core/acups.js').AcUp} u @returns {any} */
function tileX(ctx, u) {
  if (u.kind === 'spell' || (u.kind === 'hard' && u.sp)) return { kind: 'spell', rec: ctx.rules.spells.get(u.id), sp: u.sp };
  if (u.act) return { kind: 'act', act: u.act };
  return { kind: 'item', it: ctx.hero.bag.items.find((/** @type {any} */ i) => i.uid === u.id) };
}

/** Уже действует: имя и «Закончить». @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function onRow(ctx, u) {
  const r = el('div', 'ft-act ac-on');
  const t = el('div', 'ft-act-t');
  t.append(descLink(ctx, u.n, upRef(u), 'src-link'), el('span', '', u.conc ? 'концентрация' : 'действует'));
  const st = ctx.hero.state || {};
  const a = (st.act || []).find((/** @type {any} */ x) => x.id === u.id || x.spell === u.id || x.id === u.act?.spell);
  r.append(t);
  if (a) {
    const end = softBtn(a.conc ? 'Прекратить' : 'Закончить', () => {
      const res = ctx.play(a.conc ? { t: 'conc.drop' } : { t: 'act.end', id: a.id });
      ctx.redraw();
      acSheet(ctx, res.no ? res.no.n : `«${u.n}» закончилось. Класс доспеха ${ctx.sheet.ac}.`);
    });
    r.append(end);
  }
  return r;
}

/** Ссылка на описание пункта (что уже действует): заклинание, общее действие, умение, вещь. @param {import('../../core/acups.js').AcUp} u */
function upRef(u) {
  if (u.kind === 'spell' || (u.kind === 'hard' && u.sp)) return 'spell:' + u.id;
  if (u.kind === 'basic' || u.id === 'dodge') return 'basic:' + u.id;
  if (u.act) return u.act.spell ? 'spell:' + u.act.spell : 'act:' + u.act.id;
  return undefined;
}

/** Нажатие на пункт: шторка, где он применяется. @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function open(ctx, u) {
  if (u.kind === 'spell' || (u.kind === 'hard' && u.sp)) { spellSheet(ctx, { rec: ctx.rules.spells.get(u.id), sp: u.sp }); return; }
  if (u.act) { actSheet(ctx, u.act); return; }
  if (u.kind === 'basic') { coverSheet(ctx, u); return; }
  if (u.kind === 'hard' && u.id === 'dodge') { basicSheet(ctx, undefined, 'dodge'); return; }
  if (u.kind === 'item') itemSheet(ctx, u.id, { ac: { ac: u.ac, slot: u.slot, attune: u.attune }, done: (t) => acSheet(ctx, t) });
}

/** Укрытие: что это и «Встать за укрытие» одним нажатием. @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function coverSheet(ctx, u) {
  const a = BASIC_ACTS.find((x) => x.id === u.id);
  ctx.drawer.push({
    title: u.n, sub: `класс доспеха станет ${u.ac}`,
    body: (box) => {
      say(box, /** @type {any} */ (BASIC_TEXT)[u.id] || a?.note || '');
      say(box, 'Укрытие держится, пока вы стоите за преградой. Вышли — нажмите «Закончить» в окне класса доспеха.');
      const out = el('div', 'ft-note');
      const go = useBtn(() => {
        const r = ctx.play({ t: 'use', act: u.id });
        if (r.no) { noLine(ctx, out, r.no, () => coverSheet(ctx, u)); return; }
        ctx.redraw();
        acSheet(ctx, `${u.n}: класс доспеха ${ctx.sheet.ac}.`);
      }, { say: 'встать за укрытие' });
      box.append(go, out);
    },
  });
}
