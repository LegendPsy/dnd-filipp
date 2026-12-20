// Окно «Класс доспеха» (Алексей 2026-12-13): нажатие на щит в шапке героя показывает не только число, а всё, что у этого
// героя может поднять КД, — найденное само из его данных (core/acups.js): заклинания, умения, укрытие, щит и доспех в
// сумке, вещи защиты. У каждого пункта честное «станет столько» и цена хода; нажатие открывает уже знакомую шторку
// заклинания, умения или вещи, где пункт применяется (ячейка, реакция, концентрация считаются там же, ядром).
// Описание КД и правила укрытия — внизу. Без эффектов и всплывающих уведомлений.

import { resPipsEl } from '../res.js';
import { BASIC_ACTS } from '../../format/dict.js';
import { acUps } from '../../core/acups.js';
import { signed, roman } from '../words.js';
import { el, btn, say } from './parts.js';
import { costSign, costOpen, spellLack, spellSheet, actSheet, basicSheet, othersSheet, noLine, BASIC_TEXT } from './fight.js';
import { acParts } from './gear.js';
import { formNow } from '../form.js';
import { tipRow } from '../tips.js';
import { descLink, srcRef } from '../desc.js';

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
          for (const u of list) sec.append(upRow(ctx, u));
        }
      } else if (!on.length) say(box, 'Сейчас у героя нет ничего, что поднимет класс доспеха. Укрытие, щит и заклинания защиты появятся здесь сами.');
      const when = ups.filter((u) => u.kind === 'when');
      if (when.length) {
        const sec = group(box, 'Прибавится само, если');
        for (const u of when) {
          const r = el('div', 'ac-up ac-when');
          const t = el('span', 'ac-up-t');
          t.append(descLink(ctx, u.n, srcRef(ctx, u.src), 'src-link'), el('span', '', u.note || ''));
          r.append(t, el('span', 'ac-up-v ac-up-plus', u.plus ? signed(u.plus) : ''));
          sec.append(r);
        }
      }
      const hard = ups.filter((u) => u.kind === 'hard');
      if (hard.length) {
        const sec = group(box, 'КД тот же, но попасть труднее');
        for (const u of hard) sec.append(upRow(ctx, u));
      }
      const others = btn('go go-2', () => othersSheet(ctx, () => acSheet(ctx)));
      others.textContent = 'На меня наложили…';
      others.dataset.stay = ''; // переход к списку, не использование: остаётся под списком
      box.append(others);
      about(ctx, box);
    },
  });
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
  const h = el('div', 'ft-bgroup-h');
  const sign = cost ? costSign(cost) : null;
  if (sign) h.append(sign);
  h.append(el('span', '', n));
  sec.append(h);
  box.append(sec);
  return sec;
}

/** Подпись под именем пункта. @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function hintOf(ctx, u) {
  const w = [].concat(/** @type {any} */ (u.when) || []).map((x) => WHEN[x]).filter(Boolean)[0];
  const r = u.act?.res ? ctx.sheet.res?.[u.act.res] : null;
  return [
    u.kind === 'spell' ? (u.lvl ? `${roman(u.lvl)} круг` : 'заговор') : '',
    w || '',
    u.conc ? 'концентрация' : '',
    r && !r.left ? 'потрачено, вернётся после отдыха' : '',
    u.note || '',
  ].filter(Boolean).join(' · ');
}

/** Пункт «можно сделать»: имя, подпись, каким станет КД. @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function upRow(ctx, u) {
  const r = btn('ac-up', () => open(ctx, u));
  r.dataset.up = `${u.kind}:${u.id}`;
  const t = el('span', 'ac-up-t');
  t.append(el('b', '', u.n), el('span', '', hintOf(ctx, u)));
  const rr = u.act?.res ? ctx.sheet.res?.[u.act.res] : null;
  if (rr && u.act?.res) t.append(resPipsEl(u.act.res, rr));
  const v = el('span', 'ac-up-v');
  if (u.ac !== null && u.ac !== undefined) {
    v.append(el('b', '', `${u.ac}`), el('small', '', signed(u.ac - ctx.sheet.ac)));
    r.setAttribute('aria-label', `${u.n}: класс доспеха станет ${u.ac}`);
  } else if (u.plus) {
    v.append(el('b', '', `${ctx.sheet.ac + u.plus}`), el('small', '', 'на атаку'));
    r.setAttribute('aria-label', `${u.n}: ${u.note || ''}`);
  } else v.classList.add('is-none');
  r.append(t, v, el('span', 'ft-bact-arrow', '›'));
  // не хватает хода или ячейки — пункт тусклее, но нажимается: шторка скажет, что сделать
  const r0 = u.act?.res ? ctx.sheet.res?.[u.act.res] : null;
  if ((u.cost && u.cost !== 'out' && !costOpen(ctx, u.cost)) || (u.kind === 'spell' && u.sp && spellLack(ctx, ctx.rules.spells.get(u.id), u.sp)) || (r0 && !r0.left)) r.classList.add('is-spent');
  return r;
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
    const end = btn('ft-chip', () => {
      const res = ctx.play(a.conc ? { t: 'conc.drop' } : { t: 'act.end', id: a.id });
      ctx.redraw();
      acSheet(ctx, res.no ? res.no.n : `«${u.n}» закончилось. Класс доспеха ${ctx.sheet.ac}.`);
    });
    end.textContent = a.conc ? 'Прекратить' : 'Закончить';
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
  if (u.kind === 'item') itemSheet(ctx, u);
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
      const go = btn('go', () => {
        const r = ctx.play({ t: 'use', act: u.id });
        if (r.no) { noLine(ctx, out, r.no, () => coverSheet(ctx, u)); return; }
        ctx.redraw();
        acSheet(ctx, `${u.n}: класс доспеха ${ctx.sheet.ac}.`);
      });
      go.textContent = 'Встать за укрытие';
      box.append(go, out);
    },
  });
}

/** Вещь из сумки: надеть или взять щит, настроиться. @param {any} ctx @param {import('../../core/acups.js').AcUp} u */
function itemSheet(ctx, u) {
  ctx.drawer.push({
    title: u.n, sub: `класс доспеха станет ${u.ac}`,
    body: (box) => {
      say(box, u.slot === 'shield' ? 'Щит берут в руку для щита действием; что было в этой руке, уйдёт в сумку.'
        : u.slot === 'armor' ? 'Доспех надевают несколько минут, поэтому в бою не успеть. Наденьте его до боя или после.'
          : u.worn ? 'Вещь уже надета. Чтобы она защищала, на неё нужно настроиться: это короткий отдых.'
            : u.attune ? 'Наденьте вещь и настройтесь на неё: настройка занимает короткий отдых, в бою не успеть.' : 'Наденьте вещь, и класс доспеха вырастет сам.');
      const out = el('div', 'ft-note');
      /** @param {any} cmd @param {() => void} next */
      const run = (cmd, next) => {
        const r = ctx.play(cmd);
        if (r.no) { noLine(ctx, out, r.no, () => itemSheet(ctx, u)); return; }
        ctx.redraw();
        next();
      };
      const attune = () => run({ t: 'item.attune', uid: u.id, on: true }, () => acSheet(ctx, `«${u.n}»: готово. Класс доспеха ${ctx.sheet.ac}.`));
      if (!u.worn) {
        const go = btn('go', () => run({ t: 'item.wear', uid: u.id, slot: u.slot }, () => (u.attune ? itemSheet(ctx, { ...u, worn: true }) : acSheet(ctx, `«${u.n}»: готово. Класс доспеха ${ctx.sheet.ac}.`))));
        go.textContent = u.slot === 'shield' ? 'Взять щит' : 'Надеть';
        box.append(go);
      } else {
        const go = btn('go', attune);
        go.textContent = 'Настроиться';
        box.append(go);
      }
      box.append(out);
    },
  });
}
