// ПУТЬ ГЕРОЯ: карточка по нажатию на имя героя. Весь рост одной лестницей: сверху нынешний уровень, под ним прожитые.
//
// ЗАМЫСЕЛ (Алексей 2026-12-23: «разработать систему повышения уровня… она должна быть идеальной»)
//  • КТО ГЕРОЙ. Сверху раса, класс и подкласс: в шапке их больше нет (Алексей 2026-12-24 вычеркнул), там только имя и
//    уровень, а нажатие на них открывает эту карточку.
//  • ЛЕСТНИЦА. Те же ромбы, что в шапке и в окне уровня (level-sign.js), на одном золотом желобке. У каждой ступени
//    видно, что она дала и что вы тогда выбрали; нажатие открывает её целиком.
//  • ДАЛЬШЕ И НАЗАД рядом внизу: «Взять 6 уровень» открывает окно уровня (level.js), «Отменить 5 уровень» возвращает
//    на ступень ниже. Отменённое не пропадает: окно уровня откроется с прежними выборами, их можно поправить.
//  • ПРАВИЛА СТОЛА, от которых зависит рост (черты, второй класс, средние хиты), живут в «Настройках» (table.js):
//    отсюда к ним ведёт строка.
// Экран ничего не считает: что дала ступень, берётся из листа и записи героя. Опыт не ведём: уровень даёт мастер.
// Вид — level.css, проверка tests/ui/path.test.js.

import { ABILITY_NAMES, optOn } from '../format/dict.js';
import { textsOf } from './texts.js';
import { el, btn } from './tabs/parts.js';
import { settle, tray } from './picks.js';
import { tileOf, tileEl } from './tile.js';
import { descSheet, hasDesc } from './desc.js';
import { raceOf } from './origin.js';
import { deedBtn, riskBtn, softBtn } from './kit.js';
import { medal, takeWords } from './level-sign.js';
import { featRef, stepWords, optionRef } from './level-words.js';
import { levelerOf } from './level.js';
import { partHead } from './heads.js';
import { pickRow, rowList } from './rows.js';
import { sureAsk } from './ask-box.js';
import { hasTable, tableLink } from './table.js';

/**
 * Ступень: что дал уровень и что тогда выбрали.
 * @typedef {{lvl: number, cls: string, k: number, e: any, feats: Array<{id: string, n: string, kind: string, from: string, cls?: string}>, picks: Array<{id: string, n: string, xs: Array<{id: string, n: string, ref: string, spell: boolean}>}>, swaps: Array<{from: string, to: string}>}} Stair
 */

/** Лестница героя снизу вверх. @param {any} ctx @returns {Stair[]} */
export function stairs(ctx) {
  const R = ctx.rules, L = levelerOf(R), hero = ctx.hero;
  /** @type {Record<string, number>} */
  const at = {};
  /**
   * Герой собран сразу на уровне now (create/now.js): замены уровней до него расставило приложение, чтобы запись сошлась с книгой.
   * Игрок их не делал, поэтому вместо временного заклинания стоит то, которое он выбрал. @param {number} lvl @param {string} c выбор @param {string} id
   */
  const chosen = (lvl, c, id) => hero.build.lv.slice(lvl, now).reduce((/** @type {string} */ x, /** @type {any} */ e) => (e.swap || []).find((/** @type {any} */ s) => s.c === c && s.out === x)?.in || x, id);
  const now = hero.build.now > 1 ? hero.build.now : 0;
  return hero.build.lv.map((/** @type {any} */ e, /** @type {number} */ i) => {
    const k = (at[e.cls] = (at[e.cls] || 0) + 1);
    const lvl = i + 1;
    const feats = ctx.sheet.feats.filter((/** @type {any} */ f) => ((f.kind === 'class' || f.kind === 'subclass') && f.cls === e.cls && f.k === k) || (lvl > 1 && f.kind === 'race' && f.k === lvl));
    const name = (/** @type {any} */ from, /** @type {string} */ id) => L.nameOf(from, id) || id;
    /** @type {Stair['picks']} */
    const picks = [];
    if (e.sub && R.subclasses.has(e.sub)) picks.push({ id: 'sub', n: R.classes.get(e.cls)?.sub.n || '', xs: [{ id: e.sub, n: R.subclasses.get(e.sub).n, ref: 'sub:' + e.sub, spell: false }] });
    for (const [id, v] of Object.entries(e.picks || {})) {
      const c = R.choices.get(id)?.c;
      if (id === 'asi' || /** @type {any} */ (v)?.ab || /** @type {any} */ (v)?.feat) {
        const x = /** @type {any} */ (v);
        picks.push({ id, n: x.feat ? 'Черта' : 'Характеристики', xs: x.feat ? [{ id: x.feat, n: R.feats.get(x.feat)?.n || x.feat, ref: 'feat:' + x.feat, spell: false }]
          : Object.entries(x.ab || {}).map(([a, n]) => ({ id: a, n: `${ABILITY_NAMES[/** @type {'str'} */ (a)]} +${n}`, ref: 'ab:' + a, spell: false })) });
        continue;
      }
      // навыки класса выбирают при создании: своей записи у этого выбора нет
      if (!c && id === `${e.cls}-skills`) picks.push({ id, n: 'Навыки', xs: [v].flat().map((/** @type {any} */ x) => ({ id: x, n: name({ skills: 'any' }, x), ref: 'skill:' + x, spell: false })) });
      if (!c) continue;
      const ids = /** @type {string[]} */ ([v].flat()).filter((x) => typeof x === 'string').map((x) => chosen(lvl, id, x));
      if (ids.length) picks.push({ id, n: stepWords(/** @type {any} */ ({ title: c.n || '', n: ids.length, kind: 'pick', data: c })).title, xs: ids.map((x) => ({ id: x, n: name(c.from, x), ref: optionRef(c.from, x), spell: !!c.from?.spells })) });
    }
    const swaps = (lvl <= now ? [] : e.swap || []).map((/** @type {any} */ s) => { const c = R.choices.get(s.c)?.c; return { from: name(c?.from, s.out), to: name(c?.from, s.in) }; });
    return { lvl, cls: e.cls, k, e, feats, picks: picks.filter((p) => p.xs.length), swaps };
  });
}

/** Сколько хитов дала кость, словами. @param {any} ctx @param {Stair} s */
function hpText(ctx, s) {
  const die = ctx.rules.classes.get(s.cls)?.hd || 0;
  const con = ctx.sheet.mod?.con ?? 0;
  const v = s.e.hp === 'max' ? die : s.e.hp === 'avg' ? die / 2 + 1 : Number(s.e.hp);
  const how = s.e.hp === 'max' ? 'вся кость' : s.e.hp === 'avg' ? 'среднее' : 'бросок';
  return `${v} (${how} к${die})${con ? ` ${con > 0 ? '+' : '−'} ${Math.abs(con)} от Телосложения` : ''}`;
}

/**
 * @param {any} ctx @param {string} [note] строка сверху: что только что случилось или что помешало
 * @param {{now?: boolean}} [o] now — сразу на месте (карточка ждёт под окном уровня, пока оно в неё стягивается)
 */
export function pathSheet(ctx, note, o = {}) {
  const s = ctx.sheet, lv = ctx.hero.build.lv;
  const next = s.lvl + 1;
  ctx.drawer.show({
    title: 'Путь героя', sub: `${s.lvl} уровень`, now: o.now,
    body: (/** @type {HTMLElement} */ box) => {
      if (note) { const p = el('p', 'pt-note', note); p.setAttribute('role', 'status'); box.append(p); }
      const who = rowList();
      const race = raceOf(ctx.rules, ctx.hero.build);
      if (race) who.append(pickRow(race.n, '', () => descSheet(ctx, race.ref), { side: 'Раса', go: true }));
      for (const [cls, k] of Object.entries(s.levels || {})) {
        const c = ctx.rules.classes.get(cls), sub = ctx.rules.subclasses.get(s.subs?.[cls]);
        who.append(pickRow(c?.n || cls, '', () => descSheet(ctx, 'cls:' + cls), { side: `${k} уровень`, go: true }));
        if (sub) who.append(pickRow(sub.n, '', () => descSheet(ctx, 'sub:' + sub.id), { side: c?.sub.n || '', go: true }));
      }
      if (hasTable(ctx)) who.append(tableLink(ctx));
      const h = partHead('Уровни');
      h.classList.add('pt-h');
      box.append(who, h);

      const list = el('div', 'pt');
      list.dataset.stay = '';
      for (const x of stairs(ctx).reverse()) list.append(stairRow(ctx, x));
      box.append(list);

      // дальше и назад: обе кнопки рядом, внизу карточки и всегда на виду, какой бы длинной ни была лестница
      const acts = el('div', 'pt-acts');
      acts.dataset.acts = '';
      const go = s.lvl < 20 ? takeWords(deedBtn('', () => ctx.level(go?.querySelector('.lv-m')), 'lv-go'), next) : null;
      if (lv.length > 1) acts.append(downBtn(ctx));
      if (go) acts.append(go);
      box.append(acts);
    },
  });
}

/** Отменить последний уровень: спросит. Выборы остаются в записи героя (prefs.back), их не придётся вспоминать. @param {any} ctx @returns {HTMLElement} */
function downBtn(ctx) {
  const was = ctx.sheet.lvl;
  const b = riskBtn(`Отменить ${was}`, () => sureAsk(b, {
    title: `Отменить ${was} уровень?`, text: 'Всё, что он дал, уйдёт. Ваши выборы сохранятся: возьмёте уровень снова, и они уже будут стоять. Можно взять его и в другом классе.', yes: 'Отменить уровень',
    run: () => {
      const r = ctx.play({ t: 'level.down' });
      if (r.no) { pathSheet(ctx, r.no.n); return; }
      ctx.levelUndone?.();
      ctx.redraw();
      pathSheet(ctx, `${was} уровень отменён. Ваши выборы сохранены: возьмите его снова, и они уже будут стоять.${asideWords(ctx, was)}`);
    },
  }), 'pt-down');
  b.setAttribute('aria-label', `Отменить ${was} уровень`);
  return b;
}

/** Что с уровнем не поместилось и ждёт его (prefs.back, core/level-fit.js) — игроку, иначе он решит, что оно пропало. @param {any} ctx @param {number} lvl */
function asideWords(ctx, lvl) {
  const x = (ctx.hero.prefs?.back || []).find((/** @type {any} */ b) => b.lvl === lvl);
  const what = [x?.parts?.prep && 'подготовленные заклинания', x?.book && 'переписанное в книгу', x?.att && 'настройка на вещи'].filter(Boolean);
  return what.length ? ` С ним вернётся и то, на что сейчас не хватает уровня: ${what.join(', ')}.` : '';
}

/** Можно ли на взятом уровне что-то сменить: правила книги или разрешение мастера. @param {any} ctx @param {number} lvl */
function canSwap(ctx, lvl) {
  if (lvl < 2) return false;
  const L = levelerOf(ctx.rules), p = L.past(ctx.hero, lvl), dr = p.start();
  return p.questions(dr).some((q) => q.kind === 'swap') || L.offer(p.hero, dr).length > 0;
}

/** Ступень: ромб, что дала, что выбрано. @param {any} ctx @param {Stair} x */
function stairRow(ctx, x) {
  const b = btn('pt-row', () => stairSheet(ctx, x));
  b.dataset.lvl = String(x.lvl);
  if (x.lvl === ctx.sheet.lvl) b.classList.add('is-now');
  const m = el('span', 'pt-m');
  m.append(medal(x.lvl));
  const t = el('span', 'pt-t');
  const many = Object.keys(ctx.sheet.levels || {}).length > 1;
  const names = x.feats.map((f) => f.n).join(', ');
  const chosen = [...x.picks.flatMap((p) => p.xs.map((v) => v.n)), ...x.swaps.map((v) => `${v.from} → ${v.to}`)].join(', ');
  if (many) t.append(el('span', 'pt-c', `${ctx.rules.classes.get(x.cls)?.n || x.cls}, ${x.k} уровень`));
  t.append(el('b', '', names || chosen || 'Выросли хиты и числа'));
  if (names && chosen) t.append(el('span', '', chosen));
  b.append(m, t, el('span', 'pt-go', '›'));
  b.setAttribute('aria-label', `${x.lvl} уровень: ${[names, chosen].filter(Boolean).join('. ') || 'выросли хиты'}`);
  return b;
}

/** Одна ступень целиком: умения строками, выбранное плитками. @param {any} ctx @param {Stair} x */
function stairSheet(ctx, x) {
  const c = ctx.rules.classes.get(x.cls);
  ctx.drawer.push({
    title: `${x.lvl} уровень`, sub: `${c?.n || x.cls}, ${x.k} уровень класса`,
    body: (/** @type {HTMLElement} */ host) => {
      const box = el('div', 'lv-page');
      host.append(box);
      if (x.feats.length) {
        const rows = rowList();
        for (const f of x.feats) {
          const ref = featRef(f.kind === 'subclass' ? { ...f, from: ctx.sheet.subs?.[x.cls] || f.from } : f);
          rows.append(pickRow(f.n, textsOf(ctx.rules).feature(f.kind === 'subclass' ? { ...f, from: ctx.sheet.subs?.[x.cls] } : f)?.s || '', () => descSheet(ctx, ref), { go: hasDesc(ctx, ref) }));
        }
        box.append(partHead(x.feats.length > 1 ? 'Новые умения' : 'Новое умение'), rows);
      }
      // заклинание, которое у героя сейчас есть, выглядит как на «Бое»; ждущее в книге или уже заменённое — как в книге
      const has = new Set((ctx.sheet.spells || []).map((/** @type {any} */ s) => s.id));
      for (const p of x.picks) {
        const t = tray('path.' + p.id, p.xs.map((v) => {
          const rec = v.spell ? ctx.rules.spells.get(v.id) : null;
          return tileEl(tileOf(ctx, rec ? { kind: has.has(v.id) ? 'spell' : 'book', rec } : { kind: 'opt', id: v.id, n: v.n, gist: '' }), () => { if (hasDesc(ctx, v.ref)) descSheet(ctx, v.ref); }, { lit: true });
        }));
        box.append(partHead(p.n), t);
        settle(t);
      }
      if (x.swaps.length) {
        const rows = el('div', 'lv-tags');
        for (const v of x.swaps) rows.append(el('p', 'lv-tag', `${v.from} → ${v.to}`));
        box.append(partHead('Заменено'), rows);
      }
      if (canSwap(ctx, x.lvl)) {
        const b = softBtn(x.swaps.length ? 'Изменить замену' : 'Заменить выбранное раньше', () => ctx.level(b, x.lvl), 'pt-swap');
        b.dataset.swapat = String(x.lvl);
        box.append(b);
      }
      box.append(partHead('Хиты'), el('p', 'lv-note', `${hpText(ctx, x)}.`));
      const top = ctx.sheet.lvl;
      if (x.lvl === top && top > 1) {
        // «взяла не тем классом» чинится там, где это видно, одним нажатием; до конца выбора уровень остаётся прежним
        const b = softBtn('Отдать другому классу', () => {
          if (!optOn(ctx.hero.house, 'multi') && ctx.play({ t: 'house.set', opt: 'multi', on: true }).no) return;
          ctx.level(b, 0, '', true);
        }, 'pt-swap');
        b.dataset.recls = String(x.lvl);
        box.append(b, el('p', 'lv-note', 'Ошиблись с выбором? Отмените этот уровень и возьмите снова: прежние выборы уже будут стоять, поправите нужный.'));
      } else {
        // другому классу отдают последний уровень: сумма та же, в каком порядке их ни бери. Молчать здесь нельзя: ищут именно тут
        box.append(el('p', 'lv-note', x.lvl > 1 || top > 1
          ? `${x.lvl > 1 ? 'Нужен другой класс?' : 'Первый класс у героя навсегда. Нужен ещё один?'} Отдайте ему последний уровень, ${top}-й. Порядок уровней силу героя не меняет.`
          : 'Первый класс у героя навсегда. Второй можно взять на следующем уровне.'));
        if (top > 1) {
          const b = softBtn(`Открыть ${top} уровень`, () => stairSheet(ctx, stairs(ctx)[top - 1]), 'pt-swap');
          b.dataset.toTop = String(top);
          box.append(b);
        }
      }
    },
  });
}
