// Облик на экранах: Дикий облик, Превращение и любой облик ядра (state.form), и облики своего тела (sheet.look.own).
// Лист в облике — лист облика (Алексей 2026-12-23): шапку рисует top.js, числа и плитки приходят из ядра уже
// от его тела, здесь знак «снять» с окном последствий, окно «кто я сейчас» и вкладки вещей, которых в облике нет.
// Боковые шторки — исключение (Алексей в тот же день: «шторки — это прям такой оплот твоего понимания, что происходит»):
// они остаются шторками героя, со всем его набором (heroCtx), а чего в облике нельзя, то тускло и ведёт сюда (offSheet).
// Стать зверем: плитка умения («Дикий облик») открывает описание, в нём кнопка «Выбрать облик»: описание закрывается,
// открывается окно выбора (enterSheet). Тем же окном выбирают существо для «Дикого спутника» (creatureSheet).
// Выбор зверя — список с поиском по имени, показателем опасности, хитами и движением (вопрос ядра need: creature).
// Экран ничего не считает: облик ведёт ядро (form.enter через умение, form.leave), лист зверя — derive (sheet.form).

import { el, btn, say, sayMarked } from './tabs/parts.js';
import { plural, kindWords, MOVE_WORDS } from './words.js';
import { tileOf, tileEl, costSign, costOpen } from './tile.js';
import { pickList, chooseOne, pickActs } from './picks.js';
import { LOVED, lovedOf, withStar } from './loved.js';
import { hideGlyph } from './being-signs.js';
import { actsOf } from './drawer.js';
import { leftOf } from './res.js';
import { modeSwitch } from './modes.js';
import { lineIcon } from './icons.js';
import { itemSheet } from './tabs/bag.js';
import { noLine } from './tabs/fight.js';
import { descSheet, hasDesc } from './desc.js';
import { featSheet } from './magic.js';
import { CREATURE_TYPES } from '../format/dict.js';
import { BODY_GO, heroSheet, heroWords } from '../core/forms.js';
import { derive } from '../core/derive.js';
import { summonMeta } from '../core/summons.js';
import { deedBtn } from './kit.js';
import { askActs } from './ask-box.js';

/** Облик сейчас (лист зверя), если он есть. @param {any} ctx */
export function formNow(ctx) {
  const f = ctx.sheet.form;
  return ctx.hero.state?.form && f && !f.missing ? f : null;
}

/** Показатель опасности словами: 1/8, 1/4, 1/2, 1, 2… @param {number|undefined} cr */
export function crText(cr) {
  if (cr === undefined) return '?';
  return cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
}

/** «ходит 40, плавает 30, летает 60». @param {Record<string, number>} sp */
function moveText(sp) {
  return Object.entries(sp || {}).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${MOVE_WORDS[k] || k} ${v}`).join(', ');
}

/** «Осталось 2 ч» по state.form.left. @param {any} ctx */
export const leftText = (ctx) => leftWords(ctx.hero.state?.form?.left);

/** «осталось 2 ч» по записи времени ядра ('7200 s', '2 h', '9 min'). @param {any} v */
function leftWords(v) {
  const m = /^(\d+(?:\.\d+)?) (\w+)$/.exec(String(v || ''));
  if (!m) return '';
  const n = Number(m[1]);
  const unit = m[2];
  const sec = unit === 'h' ? n * 3600 : unit === 'min' ? n * 60 : unit === 'round' ? n * 6 : n;
  if (sec >= 3600) return `осталось ${Math.round((sec / 3600) * 10) / 10}\u00a0ч`;
  if (sec >= 60) return `осталось ${Math.round(sec / 60)}\u00a0мин`;
  const r = Math.max(1, Math.round(sec / 6));
  return `осталось ${r}\u00a0${plural(r, 'раунд', 'раунда', 'раундов')}`;
}

/** «Большой зверь»: размер и вид существа. @param {any} c */
const kindText = (c) => kindWords(c?.size, c?.type);

/**
 * Чем принят облик: имя умения или заклинания и сколько таких превращений ещё есть.
 * @param {any} ctx @param {string} via
 */
function viaOf(ctx, via) {
  const spell = ctx.rules.spells.get(via);
  if (spell) return { n: spell.n, spell, left: null };
  const a = ctx.rules.acts.get(via)?.a;
  const id = a?.pay?.find((/** @type {any} */ p) => typeof p.res === 'string')?.res || via;
  const r = ctx.sheet.own ? ctx.sheet.res?.[id] : null;
  return { n: a?.n || '', spell: null, left: r && r.max > 0 ? { left: r.left, max: r.max } : null };
}

/**
 * ОБЛИК НА ЛИСТЕ (Алексей 2026-12-23: широкую строку «В облике» убрать, «просто добавить где-то отдельную кнопочку,
 * может быть, под сердцем»). Малый знак в шапке, под сердцем: шкура, которую сбрасывают. Слово под знаком называет дело.
 * На круглую стрелку «отменить» под портретом не похож: та возвращает ошибочное нажатие, этот — своё тело.
 * Знак один на все облики: чужое тело (зверь, элементаль, дракон) и своё тело с новыми силами («Звёздный облик»).
 * @param {any} ctx @returns {HTMLElement | null}
 */
export function formMark(ctx) {
  const look = ctx.sheet.look;
  if (!look) return null;
  const b = btn('fm-off', () => leaveSheet(ctx));
  b.setAttribute('aria-label', `Снять облик: ${look.n}`);
  const i = el('i', 'fm-off-i');
  i.innerHTML = hideGlyph();
  b.append(i, el('span', 'fm-off-n', 'Снять'));
  return b;
}

/**
 * Что будет, если снять облик: строки последствий, команда и цена. Считает по листу, а не по имени умения, поэтому
 * верно для любого облика.
 * @param {any} ctx @returns {{n: string, rows: {k: string, v: string}[], cmd: any, cost?: 'bonus'|'action', again: string} | null}
 */
export function leavePlan(ctx) {
  const s = ctx.sheet;
  const look = s.look;
  if (!look) return null;
  const st = ctx.hero.state || {};
  const f = formNow(ctx);
  /** @type {{k: string, v: string}[]} */
  const rows = [];
  if (!f) {
    const a = (st.act || []).find((/** @type {any} */ x) => x.id === look.id);
    const left = leftWords(a?.left);
    if (left) rows.push({ k: 'Время', v: `${left[0].toUpperCase() + left.slice(1)}. Оно пропадёт.` });
    if (a?.conc) rows.push({ k: 'Концентрация', v: 'Закончится вместе с обликом.' });
    rows.push({ k: 'Вы', v: 'Всё, что давал облик, уйдёт. На «Бой» вернутся ваши обычные плитки.' });
    return { n: look.n, rows, cmd: { t: 'act.end', id: look.id }, again: 'То, что вы потратили на облик, не вернётся.' };
  }
  const own = s.hp;
  const via = viaOf(ctx, f.via);
  const spare = f.hp.own && st.hp?.from === f.via ? f.hp.temp : 0;
  rows.push({ k: 'Хиты', v: !f.hp.own ? `Станут вашими: ${own.cur} из ${own.max}. Хиты облика (${f.hp.cur}) пропадут.` : `Они и так ваши: ${own.cur} из ${own.max}.${spare ? ` Временные хиты облика (${spare}) пропадут.` : ''}` });
  const left = leftText(ctx);
  if (left) rows.push({ k: 'Время', v: `${left[0].toUpperCase() + left.slice(1)}. Оно пропадёт.` });
  if (st.conc?.id === f.via) rows.push({ k: 'Концентрация', v: `Закончится: ею держится «${via.n}».` });
  rows.push({ k: 'Вернётся', v: [s.off.some((/** @type {any} */ x) => x.kind === 'spell') ? 'заклинания' : '', 'умения', s.shows.gear ? '' : 'вещи', 'ваши плитки на «Бое»'].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.' });
  const again = via.spell ? `Чтобы превратиться снова, «${via.n}» придётся наложить ещё раз.`
    : via.left ? (via.left.left > 0 ? `Чтобы превратиться снова, потратите ещё один «${via.n}»: ${leftOf(via.left.left, via.left.max)}.` : `Превратиться снова не выйдет до отдыха: «${via.n}» потрачен весь.`)
      : 'То, что вы потратили на облик, не вернётся.';
  return { n: f.n, rows, cmd: { t: 'form.leave' }, ...(via.spell && !(via.spell.form?.leave && st.conc?.id !== f.via) ? {} : { cost: via.spell?.form?.leave ?? 'bonus' }), again };
}

/** Окно «Снять облик?»: последствия и одно согласие. @param {any} ctx */
export function leaveSheet(ctx) {
  const p = leavePlan(ctx);
  if (!p) return;
  const cost = ctx.hero.state?.turn ? p.cost : undefined;
  ctx.drawer.show({
    title: 'Снять облик?', sub: p.n,
    body: (/** @type {HTMLElement} */ box) => {
      const list = el('dl', 'fm-then');
      for (const r of p.rows) list.append(el('dt', '', r.k), el('dd', '', r.v));
      box.append(list);
      const out = el('div', 'ft-note');
      say(box, [cost ? 'Тратит бонусное действие.' : '', p.again].filter(Boolean).join(' '));
      const b = deedBtn('', () => {
        const r = ctx.play(p.cmd);
        if (r.no) { out.replaceChildren(el('p', 'gr-todo', r.no.n)); return; }
        ctx.redraw();
        ctx.drawer.hide();
      });
      const c = cost ? costSign(cost) : null;
      if (c) b.append(c);
      b.append(el('span', '', 'Снять облик'));
      if (cost && !costOpen(ctx, cost)) b.classList.add('is-spent');
      b.dataset.cmd = p.cmd.t;
      actsOf(box).append(askActs({ no: 'Остаться', onNo: () => ctx.drawer.hide(), yes: b }), out);
    },
  });
}

/**
 * Экран глазами самого героя: тот же ctx, а лист — без облика, с пометками, чего сейчас нельзя (core/forms.js
 * heroSheet). По нему боковые шторки собирают состав; нажатия на доступное идут обычным ctx. Облика нет — тот же ctx.
 * @param {any} ctx @returns {any}
 */
export function heroCtx(ctx) {
  const own = heroSheet(ctx.sheet, ctx.rules);
  return own === ctx.sheet ? ctx : Object.create(ctx, { sheet: { value: own } });
}

/**
 * Плитка шторки, которую в этом облике не применить: описание целиком, а под названием — почему и кнопка «Снять облик».
 * @param {any} ctx @param {any} h heroCtx(ctx)
 * @param {{no: any, n: string, refs?: string[], f?: any, note?: string}} o no — причина из листа; refs — где искать
 *   описание, по порядку; f — особенность без кнопки
 */
export function offSheet(ctx, h, o) {
  const act = (/** @type {HTMLElement} */ box) => {
    const out = el('div', 'ft-note ft-lack');
    noLine(ctx, out, { n: heroWords(ctx.sheet, o.no, o.n), go: BODY_GO }, () => {});
    box.append(out);
  };
  if (o.f) { featSheet(h, o.f, act); return; }
  const ref = (o.refs || []).find((r) => hasDesc(h, r));
  if (ref) { descSheet(h, ref, act); return; }
  ctx.drawer.show({ title: o.n, body: (/** @type {HTMLElement} */ box) => { act(actsOf(box)); if (o.note) say(box, o.note); } });
}

/**
 * Кто я сейчас: окно по имени облика в шапке. Чем принят, сколько ещё держится, кто под обликом и что умеет само тело
 * (острый нюх, тактика стаи). Числа тела здесь не повторяются: ими занят весь лист.
 * @param {any} ctx
 */
export function formInfo(ctx) {
  const f = formNow(ctx);
  if (!f) return;
  const c = ctx.rules.creatures.get(f.id);
  const via = viaOf(ctx, f.via);
  const own = ctx.sheet.own || {};
  ctx.drawer.show({
    title: f.n, sub: ['ваш облик', leftText(ctx)].filter(Boolean).join(' · '),
    body: (/** @type {HTMLElement} */ box) => {
      const list = el('dl', 'fm-then');
      const row = (/** @type {string} */ k, /** @type {string} */ v) => { if (v) list.append(el('dt', '', k), el('dd', '', v)); };
      row('Кто это', [kindText(c), c?.cr !== undefined && c?.cr !== null ? `опасность ${crText(c.cr)}` : ''].filter(Boolean).join(' · '));
      row('Движение', moveText(f.speed));
      row('Чем принят', via.n ? `«${via.n}»` : '');
      row('Под обликом', `${ctx.hero.who?.name || 'Герой'}: хиты ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}, класс доспеха ${own.ac ?? '—'}`);
      box.append(list);
      say(box, f.kind === 'poly'
        ? 'Вкладки сейчас показывают это существо: его характеристики, ум, спасброски и атаки. Боковые шторки по-прежнему ваши: умения, заклинания и вещи стоят там тусклыми и вернутся вместе с вашим телом.'
        : 'Вкладки сейчас показывают этот облик и то, что в этом теле можно. Сила, Ловкость и Телосложение его; Интеллект, Мудрость, Харизма и ваши владения остались с вами. Боковые шторки по-прежнему ваши: чего в этом теле нельзя, там тускло.');
      const thp = (ctx.rules.spells.get(f.via)?.form ?? ctx.rules.acts.get(f.via)?.a?.form)?.thp;
      say(box, !f.hp.own ? 'Урон сначала снимает хиты облика. Когда они кончатся, облик спадёт сам, а лишний урон перейдёт на ваши хиты.'
        : `Хиты в этом облике ваши собственные, а хиты облика пришли временными: урон сначала снимает их. ${thp === 'out' ? 'Когда временные кончатся, облик спадёт сам.' : 'Кончатся временные — облик останется, пока длится заклинание.'}`);
      if (thp === true && !f.hp.own) say(box, 'Хиты облика здесь временные: лечение идёт вашим собственным хитам, а другие временные хиты эти не заменят.');
      const traits = (c?.traits || []).filter((/** @type {any} */ t) => t.n && t.note);
      if (traits.length) {
        box.append(el('h3', 'fm-traits', 'Особенности облика'));
        for (const t of traits) {
          const d = el('div', 'fm-trait');
          d.append(el('b', '', t.n));
          sayMarked(d, t.note);
          box.append(d);
        }
      }
    },
  });
}

/**
 * «Предметы» и «Экипировка» в облике, где вещами не пользуются: вместо полок и мест, на которых ничего нельзя, — где вещи
 * сейчас. Если правила дают выбор, слились вещи с телом или надеты, он стоит здесь: на «Экипировке», одним переключателем.
 * null — вещи в руках, вкладка обычная.
 * @param {any} ctx @param {'bag'|'gear'} tab @returns {HTMLElement | null}
 */
export function bodyThings(ctx, tab) {
  const s = ctx.sheet;
  const f = formNow(ctx);
  if (!f || s.shows.gear) return null;
  const box = el('div', 'fm-things ft-new');
  const worn = !!s.shows.worn;
  if (tab === 'gear' && s.body?.ask) {
    box.append(modeSwitch([{ v: 'melt', n: 'Слились с телом' }, { v: 'on', n: 'Надеты' }], worn ? 'on' : 'melt', (v) => {
      const r = ctx.play({ t: 'form.gear', on: v === 'on' });
      if (!r.no) setTimeout(() => ctx.redraw(), 180); // пластинка сначала доезжает до упора
    }, { label: 'Что с вещами в облике', key: 'form-gear' }));
  }
  const plate = el('section', 'fm-where');
  const i = el('i', 'fm-where-i');
  i.append(lineIcon('tab-bag')); // тот же знак, что у вкладки «Предметы»
  plate.append(i);
  const on = worn ? (ctx.hero.bag?.items || []).filter((/** @type {any} */ x) => x.eq) : [];
  const t = el('div', 'fm-where-t');
  if (worn && tab === 'gear') {
    t.append(el('b', '', on.length ? 'Надетое работает само' : 'Ничего не надето'), el('p', '', 'Может ли это тело носить ваши вещи, решает мастер. Взять что-то в руки или применить в облике нельзя.'));
  } else {
    t.append(el('b', '', worn ? 'Сумка на вас, но открыть её нечем' : 'Вещи слились с телом'), el('p', '', 'Они целы и вернутся вместе с вашим обликом.'));
  }
  plate.append(t);
  box.append(plate);
  if (tab === 'gear' && on.length) {
    const grid = el('div', 'fm-worn');
    for (const it of on) grid.append(tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid)));
    box.append(grid);
  }
  return box;
}

/** Слова мультиатаки, которые меняют ход дела; простой пересказ состава («два когтя и укус») уже сказан самим составом. */
const MULTI_IF = /вместо|замен|помех|только|перед этим|до или после|если|попал|столько|сразу|ещё одн|и ещё|Ослабляющ|по одной цели|каждая оживл|каждый/i;

/**
 * Подпись над действиями существа: «За одно действие: 2 × Клешня и Жало». Одна и та же у призванного и у облика.
 * Мультиатак на выбор бывает несколько: «2 × Меч, или 2 × Длинный лук».
 * @param {{a: string, n: any}[][]|null|undefined} lists составы мультиатак @param {(id: string) => string|undefined} nameOf
 * @param {(string|undefined)[]} [notes] слова самих мультиатак: «вторая атака с помехой»
 * @returns {HTMLElement|null} null — за действие одна атака
 */
export function multiCap(lists, nameOf, notes = []) {
  // удар, которого у существа сейчас нет (фамильяр сам не атакует), в счёт не идёт: имени у него нет, а служебное слово не имя (ОЩ-192)
  const all = (lists || []).filter((list) => list.every((m) => nameOf(m.a))).map((list) => list.map((m) => ({ a: m.a, n: Math.floor(Number(m.n)) || 1 }))).filter((l) => l.reduce((k, m) => k + m.n, 0) > 1);
  if (!all.length) return null;
  return el('p', 'sm2-cap', `За одно действие: ${all.map((l) => l.map((m) => `${m.n > 1 ? `${m.n}\u00a0×\u00a0` : ''}${nameOf(m.a)}`).join(' и ')).join(', или ')}${[...new Set(notes.filter((t) => t && MULTI_IF.test(t)))].map((/** @type {any} */ t) => `. ${t[0].toUpperCase()}${t.slice(1)}`).join('')}`);
}

/**
 * Окно выбора существа: встаёт на место описания умения (оно закрылось), под словами — список.
 * @param {any} ctx
 * @param {{title: string, pips?: {id: string, r: any}|null, text?: string, from: string[], go?: string, loved?: boolean, cmd?: any, pick: (id: string, out: HTMLElement) => void}} o
 *   go — слово на главной кнопке («Принять облик»); pick — выбрали и нажали её; out — куда ответить отказом или следующим вопросом
 */
export function creatureSheet(ctx, o) {
  ctx.drawer.show({
    title: o.title, pips: o.pips || null,
    body: (box) => {
      if (o.text) say(box, o.text);
      const out = el('div', 'ft-note');
      const list = el('div', 'fm-out');
      box.append(out, list);
      creatureChooser(ctx, list, o.from, (id) => o.pick(id, out), { acts: actsOf(box), go: o.go, loved: o.loved, cmd: o.cmd });
    },
  });
}

/**
 * Принять облик: какие звери доступны, на сколько, и сами звери. Список даёт ядро (вопрос need к умению без зверя).
 * @param {import('./sheet.js').SheetCtx} ctx @param {any} act умение листа с form @param {string[]} from
 */
export function enterSheet(ctx, act, from) {
  const res = act.pay?.[0]?.res || act.id;
  const r = ctx.sheet.res?.[res];
  const fm = act.form || {};
  const hours = fm.hours ? `на ${fm.hours} ${plural(fm.hours, 'час', 'часа', 'часов')}` : '';
  // стихии названы поимённо: опасность и движение для них не выбирают
  const only = ctx.rules.acts.get(act.id)?.a?.form?.from?.only;
  const limits = only ? [hours] : [`опасность до ${crText(fm.cr)}`, fm.swim ? 'можно плавающих' : 'без плавающих', fm.fly ? 'можно летающих' : 'без летающих', hours];
  creatureSheet(ctx, {
    title: act.n, pips: r ? { id: res, r } : null, from, go: 'Принять облик', loved: !only,
    text: `${only ? 'Стать элементалем' : fm.types ? `Принять облик: ${fm.types.map((/** @type {keyof typeof CREATURE_TYPES} */ t) => CREATURE_TYPES[t].toLowerCase()).join(', ')}` : 'Стать зверем, которого вы видели'}: ${limits.filter(Boolean).join(', ')}.`,
    pick: (id, out) => {
      const r1 = ctx.play({ t: 'form.enter', via: act.id, creature: id });
      if (r1.no) { out.replaceChildren(el('p', 'gr-todo', r1.no.n)); return; }
      ctx.redraw();
      ctx.drawer.hide();
    },
  });
}

/**
 * Хиты и класс доспеха тех, кого сейчас выбирают, посчитанные ядром для этого героя: у спутников и духов в книге стоит
 * формула («13 + бонус мастерства»), а дрессированный зверь следопыта крепче обычного. Пробный призыв всех разом по копии
 * героя, ничего не тратится.
 * @param {any} ctx @param {string[]} ids @param {any} [cmd] @returns {Map<string, {ac: number, hp: number}>}
 */
function beingNums(ctx, ids, cmd) {
  const via = cmd?.spell || cmd?.act || cmd?.via;
  const spell = via ? ctx.rules.spells.get(via) : null;
  const raw = spell?.summon ?? (via ? ctx.rules.acts.get(via)?.a?.summon : null);
  if (!raw) return new Map();
  const slot = cmd.slot ?? ctx.hero.state?.sumRoll?.[via]?.slot ?? spell?.lvl ?? 0;
  const sum = ids.map((id) => ({ ...summonMeta(raw), uid: `see:${id}`, id, via, slot, hp: { cur: 0 } }));
  const seen = derive({ ...ctx.hero, state: { ...ctx.hero.state, sum } }, ctx.rules).sum;
  return new Map(seen.map((/** @type {any} */ s) => [s.id, { ac: s.ac, hp: s.hp?.max }]));
}

/**
 * Выбор существа из списка ядра (need: creature): плитки по две в ряд, группы по опасности, поиск.
 * Нажали — галочка, дело делает кнопка внизу: в полосе окна (acts) или прямо под списком.
 * @param {any} ctx @param {HTMLElement} out куда @param {string[]} ids @param {(id: string) => void} pick
 * @param {{acts?: HTMLElement, go?: string, loved?: boolean, cmd?: any}} [o] loved — у плиток звезда, любимые облики стоят
 * первыми; cmd — команда призыва: по ней хиты и КД считаются для этого героя
 */
export function creatureChooser(ctx, out, ids, pick, o = {}) {
  const loved = o.loved ? lovedOf(ctx) : null;
  const nums = beingNums(ctx, ids, o.cmd);
  const recs = ids.map((id) => ctx.rules.creatures.get(id)).filter(Boolean)
    .sort((/** @type {any} */ a, /** @type {any} */ b) => (b.cr ?? 0) - (a.cr ?? 0) || String(a.n).localeCompare(String(b.n), 'ru'));
  const acts = o.acts || pickActs();
  const mark = chooseOne(acts, { wait: 'Выберите существо', word: (/** @type {any} */ c) => [o.go || 'Выбрать', c.n], run: (c) => pick(c.id) });
  const picks = recs.map((/** @type {any} */ c) => {
    const t = tileEl(tileOf(ctx, { kind: 'being', c, own: nums.get(c.id) }), () => mark(t, c), { cls: 'gr-opt fm-c' });
    t.dataset.creature = c.id;
    return { el: loved ? withStar(ctx, t, c) : t, n: c.n, g: loved?.has(c.id) ? LOVED : c.cr === null ? '' : crText(c.cr) };
  });
  const groups = [...new Set(picks.map((p) => p.g))].sort((a, b) => Number(b === LOVED) - Number(a === LOVED));
  out.append(pickList('being.pick', picks, { findCls: 'gr-find', groups: groups.map((g) => ({ key: g, title: g === LOVED || !g ? g : `Опасность ${g}` })) }));
  if (!o.acts) out.append(acts);
}
