// Экраны создания героя (этап E6), облик «Ночь и свеча».
// Девять шагов, на экране всегда один вопрос. Экран ничего не решает сам: вопросы, варианты, советы и проверку даёт
// механика создания (engine/create/create.js), экран только показывает вопрос и передаёт ответ.
//
//   mountCreate(root, { rules, quick, saved, onSave, onMenu, onDone })
//     onMenu — кнопка «← В меню» на каждом шаге (черновик сохраняется перед выходом)
//     saved  — {d, cur, up} из прошлого раза (черновик живёт на телефоне, перезагрузка ничего не теряет); up — уровни выше первого
//     onSave — вызывается после каждого ответа: {d, cur, up}
//     onDone — готовая запись героя (problems пусто), её сохраняет store.createHero; ответ строкой: не вышло, показать её

import { skinClass } from '../skin.js';
import * as D from '../../format/dict.js';
import { nowCreator, fromUp } from '../../create/now.js';
import { modeSwitch } from '../modes.js';
import { STEPS } from '../../create/steps.js';
import { GEN, buyCost } from '../../create/scores.js';
import { createDrawer } from '../drawer.js';
import { enablePress } from '../press.js';
import { el, btn, sayMarked } from '../tabs/parts.js';
import { stepBtn, goldBtn, softBtn } from '../kit.js';
import { signed, plural } from '../words.js';
import { heroCard as cardOf } from './hero-card.js';
import { shrink } from '../portrait.js';
import { aboutOf, factsOf, gistOf, lookOf } from './about.js';
import { raceGroups } from '../../../texts/ru/create.js';
import { deskNote } from './desks.js';
import { numTile } from '../nums.js';
import { partHead, stepHead } from '../heads.js';
import { lvlTitle, pickList, sayCard, setPicked, OUT_GROUP, OUT_SAY } from '../picks.js';
import { tileEl, tileOf } from '../tile.js';
import { pickRow } from '../rows.js';
import { stepRow, textField } from '../fields.js';
import { sureAsk } from '../ask-box.js';
import { deedBtn } from '../buttons.js';
import { raceOf } from '../origin.js';
import { wide, wideOf, setWide } from '../wide-mode.js';
import { closeTop } from '../win-back.js';
import { enterIsTabbed } from '../tabbed.js';

/** Сколько вариантов, чтобы появился поиск по названию. */
const SEARCH_FROM = 14;
/** Имя длиннее в плитку не входит. */
const LONG_NAME = 40;
/** Подписи групп в списке миров. @type {Record<string, string>} */
const CAMP_GROUP = { world: 'Миры', adv: 'Приключения' };

/** «3d4 * 10» → «3к4 × 10»: кубики по-русски. @param {string} s */
export const ruDice = (s) => String(s).replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ');

/** Первая буква заглавная («любое простое оружие» → «Любое…»). @param {string} s */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** «к трём характеристикам». @param {number} n */
const toWhat = (n) => `${['', 'одной', 'двум', 'трём'][n] || n} ${plural(n, 'характеристике', 'характеристикам', 'характеристикам')}`;

/** Предыстории и черты: те, что в «Книге игрока», первыми, остальные по алфавиту. Названий книг над списком нет: новичок читал их как обязательство («выберу, и меня привяжут к приключению», 02.01). */
const KNOWN = 'Самые известные', REST = 'Остальные';
/** @param {string|undefined} b */
const isMain = (b) => b === 'phb' || b === 'phb24';
/** @param {string|undefined} b */
const bookName = (b) => (b && /** @type {Record<string, {n: string}>} */ (D.BOOKS)[b]?.n) || '';

/**
 * @param {HTMLElement} root
 * @typedef {{d: any, cur: string, up?: any}} Saved up — уровни, взятые по одному (черновик, начатый до 2027-01-02)
 */

/**
 * @param {HTMLElement} root
 * @param {{ rules: any, quick?: any, saved?: Saved | null, onSave?: (s: Saved) => void, onMenu?: () => void,
 *           desks?: import('../../create/create.js').Desk[],
 *           onDone: (hero: any) => string | void }} opts
 */
export function mountCreate(root, opts) {
  enablePress(document);
  const c = nowCreator(opts.rules, { quick: opts.quick || {}, ...(opts.desks ? { desks: opts.desks } : {}) });
  /** Правила стола этого черновика: записи для экрана берутся отсюда. */
  const known = () => c.rulesOf(d);

  /** @type {any} */
  let d = opts.saved?.d && opts.saved.d.v === 1 ? fromUp(opts.saved.d, opts.saved.up) : c.start();
  // черновик начат, когда о правилах не спрашивали или спрашивали иначе: его год уже известен
  if (opts.desks && d.cls && !opts.desks.some((x) => x.id === d.desk)) d = { ...d, desk: known().table.base(d) };
  /** @type {string} id вопроса на экране или 'done' — итог */
  let cur = opts.saved?.cur || '';
  /** С какого уровня начинает. */
  const aim = () => d.lvl ?? 1;
  /** Характеристика, выбранная первой для обмена чисел. @type {string|null} */
  let swapA = null;
  /** Второе нажатие «Начать заново». */
  /** Поиск по длинному списку: id вопроса → строка. @type {Record<string, string>} */
  const search = {};
  /** Прокрутка списка: id вопроса → место (после ответа список строится заново, место сохраняется). @type {Record<string, number>} */
  const scrollAt = {};

  root.replaceChildren();
  root.classList.add('is-sheet');
  const app = el('div', 'sheet make ' + skinClass());
  const head = el('header', 'mk-head');
  const body = el('div', 'mk-body');
  const foot = el('footer', 'mk-foot');
  // планшет и компьютер (wide-mode.js): рядом лежит вторая страница — что даёт нажатый вариант и каким выходит герой
  const page2 = el('aside', 'mk-side');
  page2.setAttribute('aria-label', 'О выбранном и ваш герой');
  app.append(head, body, foot, page2);
  root.append(app);
  const fit = () => {
    const was = wide(), m = wideOf(innerWidth, innerHeight);
    setWide(m);
    if (m) { app.dataset.wide = m; app.dataset.hand = 'r'; } else { delete app.dataset.wide; delete app.dataset.hand; }
    return was !== m;
  };
  fit();
  const drawer = createDrawer(app);

  /** Вопросы, которые показываются по одному (портрет необязателен, но спрашивается). */
  const list = () => c.questions(d).filter((q) => q.need || q.kind === 'portrait');

  const save = () => opts.onSave?.({ d, cur });

  /** Ответить и перерисовать. @param {string} id @param {any} v */
  const put = (id, v) => {
    d = c.answer(d, id, v);
    save();
    draw();
  };

  /** Перейти к вопросу. @param {string} id */
  const go = (id) => {
    if (cur && body.querySelector('.mk-list')) scrollAt[cur] = /** @type {HTMLElement} */ (body.querySelector('.mk-list')).scrollTop;
    cur = id;
    fresh = null;
    swapA = null;
    save();
    draw();
  };

  /** Нарисованный список вариантов: на ответ в нём меняются только отметки. @type {{id: string, mark: (q: any) => void} | null} */
  let fresh = null;
  /** Значение ответа как id варианта. @param {any} v */
  const idOf = (v) => (v === true ? 'yes' : v === false ? 'no' : v === null || v === undefined ? '' : String(v));
  /** Что выбрано в вопросе. @param {any} q @returns {string[]} */
  const chosenOf = (q) => (Array.isArray(q.value) ? q.value : [q.value]).map(idOf).filter(Boolean);

  /** Что мешает создать героя (итог). @type {any[]} */
  let stops = [];

  function draw() {
    let qs = list();
    if (cur !== 'done' && !qs.some((q) => q.id === cur)) cur = (qs.find((q) => !q.done) || qs[0]).id;
    if (cur !== 'done') {
      // совет ставится сам, когда игрок впервые пришёл к вопросу (план: «рекомендуемый ответ уже стоит»)
      const next = c.advise(d, cur);
      if (next !== d) { d = next; save(); qs = list(); }
    }
    const q = cur === 'done' ? null : /** @type {any} */ (qs.find((x) => x.id === cur));
    const st = c.status(d);
    stops = q ? [] : c.stops(d);
    drawHead(qs, q, st);
    page2.replaceChildren();
    if (wide() && q) page2.append(partHead('Ваш герой'), d.cls || d.race ? heroCard(st, qs) : el('p', 'mk-hint', 'Здесь соберётся всё, что вы выберете: класс, род, числа.'));
    if (q && fresh && fresh.id === q.id) { fresh.mark(q); drawFoot(qs, q, st); return; }
    fresh = null;
    body.replaceChildren();
    body.dataset.kind = q ? q.kind : 'done';
    if (!q) drawDone(st);
    else drawQuestion(q);
    drawFoot(qs, q, st);
  }

  // ——— шапка: шаги, вопрос ———
  /** @param {any[]} qs @param {any} q @param {any} st */
  function drawHead(qs, q, st) {
    head.replaceChildren();
    const steps = st.steps.filter((/** @type {any} */ s) => !s.skip);
    const stepId = q ? q.step : 'done';
    const at = steps.findIndex((/** @type {any} */ s) => s.id === stepId);
    const row = el('nav', 'mk-steps');
    row.setAttribute('aria-label', 'Шаги создания');
    steps.forEach((/** @type {any} */ s, i) => {
      const first = qs.find((x) => x.step === s.id);
      const b = btn('mk-step', () => { if (first) go(first.id); });
      b.dataset.step = s.id;
      // до тринадцати шагов в ряд на телефоне 360 точек: по ширине 44 точки не помещаются (зона по высоте 44, make.css);
      // шаги — запасной путь, основной — «Назад» и «Дальше»
      b.dataset.small = 'шаги в ряд';
      b.setAttribute('aria-label', `${i + 1}. ${s.n}`);
      if (s.done) b.classList.add('is-done');
      if (i === at) { b.classList.add('is-on'); b.setAttribute('aria-current', 'step'); }
      b.append(el('span', 'mk-step-i', String(i + 1)), el('span', 'mk-step-n', s.n));
      if (!first) b.disabled = true;
      row.append(b);
    });
    const reset = softBtn('Начать заново', () => sureAsk(reset, {
      title: 'Начать заново?', text: 'Всё, что вы уже выбрали, сотрётся.', yes: 'Стереть и начать',
      run: () => {
        d = c.start();
        cur = '';
        fresh = null;
        save();
        draw();
      },
    }), 'mk-reset');
    const top = el('div', 'mk-top');
    if (opts.onMenu) {
      const menu = softBtn('В меню', () => { save(); opts.onMenu?.(); }, 'mk-menu');
      menu.title = 'Выбор сохранится: в меню будет «Продолжить создание героя»';
      top.append(menu);
    }
    top.append(reset);
    head.append(row, top);
    if (!q) {
      head.append(stepHead('Ваш герой', stops.length ? `Осталось вопросов: ${stops.length}` : 'Всё готово'));
      return;
    }
    head.append(stepHead(q.ask || /** @type {string} */ (STEPS.find((s) => s.id === q.step)?.q),
      [`Шаг ${at + 1} из ${steps.length}`, subTitle(q), countText(q)].filter(Boolean).join(' · ')));
    const about = q.about || (list()[0]?.id === q.id ? deskNote(known(), d, !!opts.desks) : '');
    if (about) head.append(el('p', 'mk-about', about));
  }

  /** Подзаголовок вопроса. @param {any} q */
  function subTitle(q) {
    if (q.kind === 'plus') return q.title;
    if (q.kind === 'scores') return GEN[/** @type {keyof typeof GEN} */ (d.gen)]?.n || q.title;
    if (q.kind === 'gear-or') return 'Выберите одно из двух';
    if (q.kind === 'gear-any') return 'Выберите вещь';
    if (q.kind === 'text') return 'Имя героя';
    if (q.kind === 'level') return ''; // всё сказано вопросом
    if (q.kind === 'yesno') return q.title;
    return q.title;
  }

  /** «выбрано 1 из 2». @param {any} q */
  function countText(q) {
    if (q.kind !== 'pick' || q.n < 2) return '';
    const have = Array.isArray(q.value) ? q.value.length : q.value ? 1 : 0;
    return `выбрано ${have} из ${q.n}`;
  }

  // ——— низ: что сделать, назад, дальше ———
  /** @param {any[]} qs @param {any} q @param {any} st */
  function drawFoot(qs, q, st) {
    foot.replaceChildren();
    const i = q ? qs.findIndex((x) => x.id === q.id) : qs.length;
    const todo = el('div', 'mk-todo');
    if (q && q.need && !q.done) todo.textContent = q.todo || 'Выберите ответ.';
    const back = softBtn('Назад', () => { if (i > 0) go(qs[i - 1].id); }, 'mk-back');
    back.disabled = i <= 0;
    const next = goldBtn('', () => {
      if (!q) { finish(); return; }
      const after = list();
      const k = after.findIndex((x) => x.id === q.id);
      const fresh = after[k];
      if (fresh && fresh.need && !fresh.done) return;
      go(k >= 0 && k + 1 < after.length ? after[k + 1].id : 'done');
    }, 'mk-next');
    next.textContent = q ? (q.kind === 'portrait' && !q.value ? 'Без портрета' : 'Дальше') : 'Создать героя';
    next.disabled = q ? q.need && !q.done : !!stops.length;
    const row = el('div', 'mk-btns');
    row.append(back, next);
    foot.append(todo, row);
  }

  function finish() {
    const { hero, problems } = c.finish(d);
    if (problems.length || !hero) { draw(); return; }
    tell(opts.onDone(hero));
  }
  /** Почему герой не записан. @param {string | void} no */
  function tell(no) {
    const todo = foot.querySelector('.mk-todo');
    if (no && todo) todo.textContent = no;
  }

  // ——— вопрос ———
  /** @param {any} q */
  function drawQuestion(q) {
    if (q.kind === 'level') return drawLevel(q);
    if (q.kind === 'scores') return drawScores(q);
    if (q.kind === 'mix') return drawMix(q);
    if (q.kind === 'hp-all') return drawHp(q);
    if (q.kind === 'plus') return drawPlus(q);
    if (q.kind === 'gold') return drawGold(q);
    if (q.kind === 'text') return drawName(q);
    if (q.kind === 'portrait') return drawPortrait(q);
    return drawOptions(q);
  }

  /** Полное описание в шторке. @param {any} o @param {ReturnType<typeof aboutOf>} a */
  function showAbout(o, a) {
    drawer.show({ title: o.n, sub: whereOf(a) || undefined, body: (box) => aboutText(box, a) });
  }

  /** Книга и страница. @param {ReturnType<typeof aboutOf>} a */
  const whereOf = (a) => {
    const n = bookName(a.book);
    return n ? `Источник описания: книга ${n.includes('«') ? n : `«${n}»`}${a.page ? `, стр. ${a.page}` : ''}` : '';
  };

  /** Описание варианта целиком. @param {HTMLElement} box @param {ReturnType<typeof aboutOf>} a */
  function aboutText(box, a) {
    if (a.f) sayMarked(box, a.f);
    else if (a.s) sayMarked(box, a.s);
    for (const p of a.parts || []) {
      box.append(partHead(p.n));
      if (p.f || p.s) sayMarked(box, /** @type {string} */ (p.f || p.s));
    }
  }

  /**
   * По чему вариант находят, кроме имени: английское имя, у расы ещё облик и разновидности («дроу» → Эльф). @param {any} q @param {any} o
   * @returns {import('../picks.js').PickWord[]}
   */
  function moreWords(q, o) {
    const R = known();
    const from = { race: R.races, bg: R.backgrounds, class: R.classes, sub: R.subclasses }[/** @type {'race'} */ (q.kind)]
      || (q.kind === 'pick' ? [R.feats, R.spells, R.options].find((m) => m?.has(o.id)) : null);
    const r = q.kind === 'race-sub' ? R.races.get(d.race)?.subs?.find((/** @type {any} */ s) => s.id === o.id) : from?.get(o.id);
    const look = q.kind === 'race' ? lookOf(o.id) : null;
    return [
      ...(r?.en ? [{ w: r.en }] : []),
      ...(look ? [{ w: `${look[1]} ${look[2]}` }] : []),
      ...(q.kind === 'race' ? (r?.subs || []).filter((/** @type {any} */ s) => !s.archive).map((/** @type {any} */ s) => ({ w: `${s.n} ${s.en || ''}`, say: `есть: ${s.n}` })) : []),
    ];
  }

  /**
   * Варианты плитками по две в ряд, как в новом уровне; под списком — слова о том, что нажато. Длинное имя в плитку не
   * входит: такие варианты строками. @param {any} q
   */
  function drawOptions(q) {
    const multi = q.n > 1;
    const rec = (Array.isArray(q.rec) ? q.rec : [q.rec]).map(idOf);
    const items = [...q.options, ...c.outside(d, q.id).map((/** @type {any} */ o) => ({ ...o, out: true }))]
      .map((/** @type {any} */ o, /** @type {number} */ i) => ({ o, a: aboutOf(known(), d, q, o), i }));
    const spells = items.some((/** @type {any} */ x) => x.o.lvl !== undefined);
    const races = q.kind === 'race';
    /** Вариант один: ни группы над ним, ни совета. */
    const lone = items.length === 1;
    const byFame = !lone && (q.kind === 'bg' || (q.kind === 'pick' && items.some((/** @type {any} */ x) => known().feats.get(x.o.id))));
    /** Ключ и место группы варианта. @param {any} x @returns {[string, number]} */
    const placeOf = (x) => {
      if (x.o.out) return [OUT_GROUP.key, 99];
      if (x.o.id === 'inc') return ['', -2];
      if (races) { const k = lookOf(x.o.id)[0]; return [k, raceGroups.findIndex((g) => g.key === k)]; }
      if (spells) return [lvlTitle(x.o.lvl), x.o.lvl];
      if (x.o.top) return ['Эпические дары', -1];
      if (byFame) return isMain(x.a.book) ? [KNOWN, 0] : [REST, 1];
      return [q.kind === 'camp' ? CAMP_GROUP[known().campaigns?.get(x.o.id)?.kind] || '' : '', 0];
    };
    const groupOf = (/** @type {any} */ x) => placeOf(x)[0];
    const byName = (/** @type {any} */ x) => (byFame && groupOf(x) === REST) || x.o.out;
    items.sort((/** @type {any} */ x, /** @type {any} */ y) => placeOf(x)[1] - placeOf(y)[1] || (x.o.lvl ?? 0) - (y.o.lvl ?? 0)
      || (byName(x) ? x.o.n.localeCompare(y.o.n, 'ru') : 0) || x.i - y.i);
    const nameOf = (/** @type {any} */ o) => cap(q.kind === 'gear-mode' ? o.n.replace(/ \(.*\)$/, '') : ruDice(o.n));
    const rows = q.kind === 'table' || items.some((/** @type {any} */ x) => nameOf(x.o).length > LONG_NAME);
    // плитке заклинания нужен герой: от него сложность и урон
    const ctx = spells ? { rules: known(), sheet: c.preview(d), hero: { state: {} } } : { rules: known() };

    /** Чьи слова под списком. */
    let look = '';
    /** @param {any} x */
    const tap = (x) => {
      look = x.o.id;
      const now = /** @type {any} */ (list().find((y) => y.id === q.id)) || q;
      const have = chosenOf(now);
      const on = have.includes(x.o.id);
      if (!x.o.ok || (on && !multi && q.need)) { draw(); return; }
      if (!multi) { put(q.id, on ? null : q.kind === 'yesno' ? x.o.id === 'yes' : x.o.id); return; }
      if (!on && have.length >= q.n) { draw(); fullHint(q); return; }
      put(q.id, on ? have.filter((y) => y !== x.o.id) : [...have, x.o.id]);
    };
    /** @type {Array<{b: HTMLElement, x: any}>} */
    const tiles = items.map((/** @type {any} */ x) => {
      const n = nameOf(x.o);
      const gist = q.kind === 'table' ? x.o.s : [gistOf(known(), d, q, x.o), rec.includes(x.o.id) && !x.o.why && !lone ? 'советуем' : ''].filter(Boolean).join(' · ');
      const sp = spells ? known().spells.get(x.o.id) : null;
      const ware = q.kind === 'gear-any' ? known().items?.get(x.o.id) : null;
      const b = rows ? pickRow(n, gist, () => tap(x), { cls: 'mk-opt' })
        : tileEl(tileOf(ctx, sp ? { kind: 'book', rec: sp } : ware ? { kind: 'ware', rec: ware } : { kind: 'opt', id: x.o.id, n, gist }), () => tap(x), { cls: 'mk-opt', lit: true });
      b.dataset.id = x.o.id;
      b.classList.toggle('is-off', !x.o.ok);
      if (!x.o.ok) b.setAttribute('aria-disabled', 'true');
      return { b, x };
    });
    // чужая для мира раса уже выбрана или своих вариантов нет вовсе: группа сразу раскрыта
    const openOut = items.every((/** @type {any} */ x) => x.o.out) || items.some((/** @type {any} */ x) => x.o.out && chosenOf(q).includes(x.o.id));
    const pk = pickList(`mk.${q.kind}`, tiles.map(({ b, x }) => ({ el: b, n: x.o.n, g: groupOf(x), more: moreWords(q, x.o) })), {
      rows, findFrom: SEARCH_FROM, ...(races ? { find: 'Имя или облик: кот, лягушка' } : {}),
      groups: [...new Set(items.map(groupOf))].map((g) => (g === OUT_GROUP.key ? { ...OUT_GROUP, fold: !openOut } : { key: g, title: races ? raceGroups.find((x) => x.key === g)?.title : g })),
    });
    const listEl = el('div', 'mk-list');
    listEl.setAttribute('role', 'group');
    listEl.append(pk);
    const say = el('div', 'mk-say');
    const wrap = el('div', 'mk-opts');
    // поиск стоит над списком и не катается вместе с ним
    const find = pk.querySelector('.fld-find');
    if (find) wrap.append(find);
    wrap.append(listEl, say);
    body.append(wrap);

    const inp = /** @type {HTMLInputElement | null} */ (wrap.querySelector('.fld-find input'));
    if (inp) {
      inp.addEventListener('input', () => { search[q.id] = inp.value; });
      if (search[q.id]) { inp.value = search[q.id]; inp.dispatchEvent(new Event('input')); }
    }
    // выбрал из найденного: клавиатура уходит, под списком снова слова о выборе и «Дальше» (айфон сам её не убирает)
    listEl.addEventListener('click', () => { if (document.activeElement === inp) inp?.blur(); });
    listEl.addEventListener('scroll', () => { scrollAt[q.id] = listEl.scrollTop; }, { passive: true });

    /** Почему нельзя или что герой и так это знает. @param {any} o */
    const stopWords = (o) => (o.out ? OUT_SAY : !o.ok ? `Сейчас нельзя: ${o.why}.` : o.why && q.kind === 'pick' ? `${cap(o.why)}.` : '');
    /** Отметки и слова под списком; сам список стоит на месте. @param {any} now */
    const mark = (now) => {
      const have = chosenOf(now);
      for (const { b, x } of tiles) setPicked(b, have.includes(x.o.id));
      if (q.kind === 'table') { say.remove(); return; } // всё сказано в самих строках
      const x = items.find((/** @type {any} */ y) => y.o.id === (look || have[have.length - 1]));
      const long = x && (x.a.f || (x.a.parts || []).length);
      if (wide()) {
        // места хватает: всё о нажатом сразу целиком на соседней странице, под списком ничего нет
        say.hidden = true;
        const about = el('section', 'mk-about2');
        if (x) {
          about.append(stepHead(nameOf(x.o), whereOf(x.a)));
          if (stopWords(x.o)) about.append(el('p', 'mk-stop', stopWords(x.o)));
          aboutText(about, x.a);
          if (!long && !x.a.s && q.kind === 'gen' && x.o.why) about.append(el('p', 'mk-hint', x.o.why));
        } else about.append(el('p', 'mk-hint', 'Нажмите на вариант: здесь будет сказано, что он даёт.'));
        page2.querySelector('.mk-about2')?.remove();
        page2.prepend(about);
        page2.scrollTop = 0;
        return;
      }
      say.replaceChildren(!x ? sayCard({ hint: 'Нажмите на вариант: здесь будет сказано, что он даёт.' })
        : sayCard({ n: nameOf(x.o), ...(factsOf(known(), q, x.o) ? { facts: factsOf(known(), q, x.o) } : {}), s: [stopWords(x.o), x.a.s || (q.kind === 'gen' ? x.o.why : '')].filter(Boolean).join(' '), onTap: long ? () => showAbout(x.o, x.a) : null }));
    };
    mark(q);
    fresh = { id: q.id, mark };
    const keep = scrollAt[q.id];
    if (keep) listEl.scrollTop = keep;
    else {
      // выбранное раньше или по совету видно сразу, даже если оно в глубине списка
      const on = tiles.find(({ b }) => b.classList.contains('is-on'))?.b;
      // место в самом списке: offsetTop считает от всей страницы и прокручивал то, что и так видно
      const y = on ? on.getBoundingClientRect().top - listEl.getBoundingClientRect().top : 0;
      if (on && y + on.offsetHeight > listEl.clientHeight) requestAnimationFrame(() => { listEl.scrollTop = Math.max(0, y - listEl.clientHeight / 2); });
    }
  }

  /** Все места заняты: подсказка «что сделать» в нижней строке. @param {any} q */
  function fullHint(q) {
    const t = /** @type {HTMLElement|null} */ (foot.querySelector('.mk-todo'));
    if (!t) return;
    t.textContent = q.kind === 'plus'
      ? 'Прибавки уже расставлены. Чтобы поставить сюда, сначала снимите прибавку с другой характеристики.'
      : `Уже выбрано ${q.n}. Чтобы взять другой, сначала нажмите на выбранный и снимите его.`;
  }

  // ——— с какого уровня ———
  /** Все двадцать на одном листе; первый уже стоит, поэтому новичок просто идёт дальше. @param {any} q */
  function drawLevel(q) {
    const box = el('div', 'mk-scores');
    const grid = el('div', 'mk-lvls');
    for (const o of q.options) {
      const b = numTile({ n: '', v: o.n }, () => put(q.id, o.id), 'mk-lv');
      b.dataset.lvl = o.id;
      b.setAttribute('aria-label', `${o.n} уровень`);
      setPicked(b, String(q.value) === o.id);
      grid.append(b);
    }
    const n = q.value;
    box.append(grid, sayCard({ n: `${n} уровень`, s: n === 1 ? 'Самое начало. Так начинают новую игру. Мастер назвал другой уровень? Нажмите его.'
      : `Соберёте героя сразу таким, какой он на ${n} уровне. По уровням идти не нужно.` }));
    const rich = (known().play?.riches || []).filter((/** @type {[number, string]} */ [l]) => l <= n).at(-1)?.[1];
    if (n > 1) box.append(el('p', 'mk-hint', 'Какой уровень брать, скажет мастер. Вещи и золото сверх обычных тоже от него' + (rich ? `: по книге на этом уровне дают ${rich}.` : '.')));
    body.append(box);
  }
  /** Плитка варианта: имя и чем он отличается. @param {any} q @param {any} o @param {() => void} onTap */
  const optTile = (q, o, onTap) => {
    const b = tileEl(tileOf({ rules: known() }, { kind: 'opt', id: o.id, n: cap(o.n), gist: gistOf(known(), d, q, o) }), onTap, { cls: 'mk-opt', lit: true });
    b.dataset.id = o.id;
    return b;
  };
  /** Один класс или два, и сколько уровней у второго. @param {any} q */
  function drawMix(q) {
    const box = el('div', 'mk-scores'), n = aim(), R = known(), own = R.classes.get(d.cls), two = q.value !== 'one', k = q.count;
    box.append(modeSwitch([{ v: false, n: 'Один класс' }, { v: true, n: 'Два класса' }], two, (v) => put('mix', v ? 'two' : 'one'), { label: 'Сколько классов', hide: true, key: 'mix' }));
    if (!two) box.append(sayCard({ n: `${own.n}, ${n} уровень`, s: 'Все уровни в одном классе. Так у большинства героев.' }));
    else {
      const other = R.classes.get(q.value);
      if (other) {
        const pair = el('div', 'mk-two');
        pair.append(numTile({ n: own.n, v: String(n - k) }, null), numTile({ n: other.n, v: String(k) }, null));
        box.append(pair);
        if (n > 2) {
          const to = (/** @type {number} */ x) => () => { if (x > 0 && x < n) put('mixn', x); };
          const less = stepBtn(-1, to(k - 1), { say: 'Меньше уровней второго класса', off: k <= 1 }), more = stepBtn(1, to(k + 1), { say: 'Больше уровней второго класса', off: k >= n - 1 });
          box.append(stepRow([less, more], String(k), { w: `${plural(k, 'уровень', 'уровня', 'уровней')} второго класса` }));
        }
      } else box.append(el('p', 'mk-hint', `${own.n} у вас первый. Нажмите второй класс, потом поделите уровни.`));
      const grid = el('div', 'mk-list');
      grid.append(pickList('mk.mix', q.options.map((/** @type {any} */ o) => {
        const b = optTile({ ...q, kind: 'class' }, o, () => { if (o.ok) put('mix', o.id); });
        setPicked(b, o.id === q.value);
        b.classList.toggle('is-off', !o.ok);
        return { el: b, n: o.n, g: '', more: [] };
      }), { groups: [{ key: '' }] }));
      box.append(grid);
    }
    body.append(box);
  }
  /** Хиты всех уровней разом. @param {any} q */
  function drawHp(q) {
    const box = el('div', 'mk-scores'), { how } = q.value, hp = q.hp;
    const set = (/** @type {number} */ v) => put('hp@', { how: 'sum', v });
    if (!hp.only) box.append(modeSwitch([{ v: 'avg', n: 'Средние' }, { v: 'sum', n: 'Свои' }, { v: 'roll', n: 'Бросок' }], how, (v) => (v === 'sum' ? set(q.total) : put('hp@', { how: v })), { label: 'Откуда хиты', hide: true, key: 'hp' }));
    if (how === 'sum') {
      const inp = textField({ num: { min: hp.lo, max: hp.hi }, label: 'Хиты', value: String(q.value.v), cls: 'mk-num-in' });
      typed(inp, set);
      const less = stepBtn(-1, () => set(q.value.v - 1), { say: 'Меньше', off: q.value.v <= hp.lo }), more = stepBtn(1, () => set(q.value.v + 1), { say: 'Больше', off: q.value.v >= hp.hi });
      box.append(stepRow([less, more], inp), el('p', 'mk-hint', q.done ? 'Впишите максимум хитов с вашего листа.'
        : `При вашем Телосложении на этом уровне бывает от ${hp.lo} до ${hp.hi}. Проверьте число и характеристики.`));
    } else {
      box.append(sayCard({ n: `${q.total} ${plural(q.total, 'хит', 'хита', 'хитов')}`, s: how === 'roll' ? `Кости выпали так: ${q.rolls.join(', ')}. Телосложение уже прибавлено.`
        : `Посчитано по классу и Телосложению.${hp.only ? '' : ' Если на бумаге другое число, нажмите «Свои».'}` }));
    }
    body.append(box);
  }
  /**
   * Вписанное число: берётся, когда закончили писать. Экран после ответа рисуется заново, поэтому поле, куда перешли, получает место обратно.
   * @param {HTMLInputElement} inp @param {(v: number) => void} set
   */
  function typed(inp, set) {
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('change', () => {
      const v = Math.round(Number(inp.value));
      if (!inp.value || !Number.isFinite(v)) return;
      // ответ после перехода в соседнее поле: иначе экран сотрёт его раньше, чем в него попадут
      setTimeout(() => {
        const to = /** @type {HTMLElement | null} */ (document.activeElement)?.dataset?.ab;
        set(v);
        if (to) /** @type {HTMLElement | null} */ (body.querySelector(`input[data-ab="${to}"]`))?.focus();
      });
    });
  }
  // ——— характеристики ———
  /** @param {any} q */
  function drawScores(q) {
    const first = { ...d, lvl: 1 }; // числа показываем с прибавкой расы, но без роста: о нём спросят дальше
    const sheet = c.preview(first);
    const box = el('div', 'mk-scores');
    if (d.gen === 'roll' && !d.rolls) {
      const r = deedBtn('Бросить кубики', () => { d = c.roll(d, 'scores'); save(); draw(); }, 'mk-big');
      box.append(el('p', 'mk-hint', 'Шесть раз по четыре к6, младший кубик откладывается. Бросок один, переиграть нельзя.'), r);
      body.append(box);
      return;
    }
    if (d.gen === 'roll' && d.rolls) {
      const dice = el('div', 'mk-rolls');
      for (const r of d.rolls) {
        const one = el('div', 'mk-roll');
        r.dice.forEach((/** @type {number} */ v, /** @type {number} */ i) => one.append(el('span', 'mk-die' + (i === r.drop ? ' is-drop' : ''), String(v))));
        one.append(el('b', 'mk-roll-t', String(r.total)));
        dice.append(one);
      }
      box.append(dice);
    }
    const base = q.value || {};
    const buy = d.gen === 'buy';
    const manual = d.gen === 'manual', whole = !!d.sum;
    if (manual) box.append(modeSwitch([{ v: true, n: 'Готовые' }, { v: false, n: 'До прибавок' }], whole, (v) => put('sum', v), { label: 'Какие это числа', hide: true, key: 'sum' }));
    if (buy) {
      const cost = buyCost(base);
      box.append(el('p', 'mk-hint', cost === null ? 'Каждая характеристика от 8 до 15.' : `Осталось очков: ${D.POINT_BUY_TOTAL - cost} из ${D.POINT_BUY_TOTAL}`));
    } else if (!manual) {
      box.append(el('p', 'mk-hint', swapA ? `Выбрано: ${D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (swapA)]}. Теперь нажмите ту, с которой поменять.` : 'Нажмите две характеристики, чтобы поменять их числа местами.'));
    } else box.append(el('p', 'mk-hint', whole ? `Впишите числа, какие они сейчас${aim() > 1 ? `, на ${aim()} уровне` : ''}. Приложение ничего не прибавит.`
      : `Числа до прибавок. ${known().play?.origin === 'bg' ? 'Предысторию' : 'Расу'}${aim() > 1 ? ' и уровни' : ''} приложение прибавит само.`));
    const bonus = manual ? c.preview({ ...first, base: null }) : null; // лист при всех десятках: видно, что прибавила раса или предыстория
    const grid = el('div', 'mk-abs' + (buy || manual ? ' is-steps' : ''));
    for (const a of D.ABILITIES) {
      const v = base[a];
      const fin = sheet?.scores?.[a];
      const plus = typeof v === 'number' && typeof fin === 'number' ? fin - v : 0;
      const abN = D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)];
      const num = el('b', 'num-n mk-ab-v', v === undefined ? '—' : String(v));
      const mod = typeof fin === 'number' && v !== undefined ? signed(Math.floor((fin - 10) / 2)) : '';
      // прибавка упёрлась в 20: сказать, куда она делась
      const lost = manual && typeof v === 'number' && typeof fin === 'number' && v + (bonus?.scores?.[a] ?? 10) - 10 > fin;
      const race = lost ? `${fin} это предел` : plus ? `${signed(plus)} от ${known().play?.origin === 'bg' ? 'предыстории' : 'расы'}: ${fin}` : '';
      /** @type {HTMLElement} */
      let tile;
      if (buy || manual) {
        const lo = buy ? 8 : 3, hi = buy ? 15 : whole ? 30 : 20;
        const step = (/** @type {number} */ k) => {
          const nv = (typeof v === 'number' ? v : buy ? 8 : 10) + k;
          if (nv < lo || nv > hi) return;
          const next = { ...(buy ? defaults() : {}), ...base, [a]: nv };
          if (buy) { const cst = buyCost(next); if (cst === null || cst > D.POINT_BUY_TOTAL) return; }
          put('scores', next);
        };
        const minus = stepBtn(-1, () => step(-1), { say: `${abN} меньше` });
        const plusB = stepBtn(1, () => step(1), { say: `${abN} больше` });
        const inp = textField({ num: { min: lo, max: hi }, label: abN, value: v === undefined ? '' : String(v), cls: 'mk-num-in' });
        inp.dataset.ab = a;
        typed(inp, (n) => put('scores', { ...d.base, [a]: Math.max(lo, Math.min(hi, n)) }));
        const ctl = stepRow([minus, plusB], manual ? inp : num, { cls: 'mk-ab-ctl' });
        tile = numTile({ n: abN, v: ctl, note: [race, mod && `прибавка ${mod}`].filter(Boolean).join(', ') || ' ', ab: true }, null, 'mk-ab');
      } else {
        tile = numTile({ n: abN, v: num, mod, note: race, ab: true }, () => {
          if (!swapA) { swapA = a; draw(); return; }
          if (swapA === a) { swapA = null; draw(); return; }
          const next = { ...base, [a]: base[swapA], [swapA]: base[a] };
          swapA = null;
          put('scores', next);
        }, 'mk-ab');
      }
      tile.dataset.ab = a;
      tile.classList.toggle('is-on', swapA === a);
      grid.append(tile);
    }
    box.append(grid);
    body.append(box);

    /** Пустая покупка — все по 8, вручную — по 10. */
    function defaults() {
      return Object.fromEntries(D.ABILITIES.map((x) => [x, buy ? 8 : 10]));
    }
  }

  /** Прибавки к характеристикам от расы, предыстории или черты. @param {any} q */
  function drawPlus(q) {
    const v = q.value && typeof q.value === 'object' ? q.value : {};
    const box = el('div', 'mk-scores');
    box.append(el('p', 'mk-hint', q.two ? 'Одна характеристика +2 или две по +1. Второе нажатие делает из +1 два.' : q.flex
      ? `Прибавьте +1 к ${toWhat(q.n)} или +2 к одной и +1 к другой. Нажимайте: +1, ещё раз +2, ещё раз сброс.`
      : `Прибавьте +1 к ${toWhat(q.n)}.`));
    const grid = el('div', 'mk-abs');
    for (const o of q.options) {
      const have = Number(v[o.id] || 0);
      const tile = numTile({ n: o.n, v: el('b', 'num-n mk-ab-v', have ? signed(have) : '—'), ab: true }, () => {
        const nv = q.flex ? (have + 1) % 3 : have ? 0 : 1;
        const next = { ...v };
        if (nv) next[o.id] = nv; else delete next[o.id];
        const vals = Object.values(next).map(Number);
        const sumN = vals.reduce((s2, x) => s2 + x, 0);
        const twos = vals.filter((x) => x === 2).length;
        const fits = sumN <= q.n && twos <= 1 && (!twos || vals.length <= 2);
        if (!fits) {
          if (have) delete next[o.id];
          else { fullHint(q); return; }
        }
        put(q.id, Object.keys(next).length ? next : null);
      }, 'mk-ab' + (have ? ' is-on' : ''));
      tile.dataset.ab = o.id;
      grid.append(tile);
    }
    box.append(grid);
    body.append(box);
  }

  // ——— золото ———
  /** @param {any} q */
  function drawGold(q) {
    const cls = known().classes.get(d.cls);
    const box = el('div', 'mk-scores');
    if (!q.value) {
      box.append(el('p', 'mk-hint', `Начальное золото: ${ruDice(cls?.gold || '')} золотых. Бросок один, переиграть нельзя.`));
      const r = deedBtn('Бросить кубики', () => { d = c.roll(d, 'gold'); save(); draw(); }, 'mk-big');
      box.append(r);
    } else {
      const dice = el('div', 'mk-roll is-gold');
      for (const v of q.value.dice) dice.append(el('span', 'mk-die', String(v)));
      box.append(dice, el('p', 'mk-gold', `${q.value.gp} ${plural(q.value.gp, 'золотой', 'золотых', 'золотых')}`));
    }
    body.append(box);
  }

  // ——— имя и портрет ———
  /** @param {any} q */
  function drawName(q) {
    const box = el('div', 'mk-name');
    const inp = textField({ max: 60, label: 'Имя героя', hint: 'Например, Мирра', value: q.value || '', cls: 'mk-input' });
    inp.addEventListener('input', () => {
      d = c.answer(d, 'name', inp.value);
      save();
      const nq = list().find((x) => x.id === 'name');
      const nx = /** @type {HTMLButtonElement} */ (foot.querySelector('.mk-next'));
      nx.disabled = !nq?.done;
      /** @type {HTMLElement} */ (foot.querySelector('.mk-todo')).textContent = nq?.todo || '';
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') /** @type {HTMLButtonElement} */ (foot.querySelector('.mk-next')).click(); });
    box.append(inp, el('p', 'mk-hint', 'Имя можно будет поменять потом в листе.'));
    body.append(box);
  }

  /** @param {any} q */
  function drawPortrait(q) {
    const box = el('div', 'mk-name');
    const pic = el('div', 'mk-portrait');
    if (q.value) pic.style.backgroundImage = `url("${q.value}")`;
    else pic.textContent = (d.name || '?').trim().charAt(0).toUpperCase();
    const file = /** @type {HTMLInputElement} */ (el('input'));
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (!f) return;
      const url = await shrink(f, 384);
      if (url) put('portrait', url);
    });
    const pickB = deedBtn(q.value ? 'Выбрать другую картинку' : 'Выбрать картинку', () => file.click(), 'mk-big');
    box.append(pic, pickB, file, el('p', 'mk-hint', 'Портрет необязателен: его можно добавить потом.'));
    if (q.value) {
      box.append(softBtn('Убрать портрет', () => put('portrait', null), 'mk-plain'));
    }
    body.append(box);
  }

  // ——— итог ———
  /** Герой, каким он выходит. @param {any} st @param {any[] | null} [qs] вопросы, если герой ещё не готов */
  function heroCard(st, qs = null) {
    // готовый герой с вещами: класс доспеха и хиты те же, что откроются в листе
    const sheet = c.preview(d, { full: st.ready });
    const cls = known().classes.get(d.cls);
    const sub = known().subclasses.get(d.sub);
    const bg = known().backgrounds.get(d.bg);
    // пока числа не расставлены, в карточке только слова
    const ready = d.cls && (!qs || qs.some((/** @type {any} */ x) => x.kind === 'scores' && x.done));
    return cardOf({ name: d.name, sheet: ready ? sheet : null,
      sub: [cls && `${cls.n}, ${aim()} уровень`, sub?.n || known().subclasses.get(d.g?.subs?.[d.cls])?.n, raceOf(known(), { race: d.race, sub: d.rsub })?.n, bg?.n].filter(Boolean).join(' · ') });
  }

  /** Итог: герой и что осталось ответить. @param {any} st */
  function drawDone(st) {
    const box = el('div', 'mk-done');
    const card = heroCard(st);
    box.append(card);
    if (stops.length) {
      box.append(el('p', 'mk-hint', st.ready ? 'Эти ответы не подходят друг к другу, поменяйте их:' : 'Осталось ответить:'));
      const todo = el('div', 'mk-left');
      for (const q of stops) {
        todo.append(softBtn([STEPS.find((s) => s.id === q.step)?.n, q.kind === 'text' ? '' : subTitle(q)].filter(Boolean).join(': '), () => go(q.id), 'mk-plain'));
      }
      box.append(todo);
    } else {
      for (const x of c.notes(d)) box.append(el('p', 'mk-hint', x));
      box.append(el('p', 'mk-hint', 'Проверьте и нажмите «Создать героя». Любой шаг можно открыть сверху и поменять.'));
    }
    body.append(box);
  }

  draw();
  // клавиши: Enter ведёт дальше (в открытой карточке нажимает её кнопку), Esc закрывает карточку
  addEventListener('keydown', (e) => {
    if (!app.isConnected || e.defaultPrevented || e.repeat) return;
    if (e.key === 'Escape') { if (closeTop(app)) e.preventDefault(); return; }
    if (e.key !== 'Enter' || enterIsTabbed() || (e.target instanceof Element && e.target.matches('input, textarea'))) return;
    const card = app.querySelector('.drawer-layer .drawer.is-in, .app-notice:not(.is-off)');
    const b = /** @type {HTMLButtonElement[]} */ ([...(card || foot).querySelectorAll(card ? '.go:not(.go-soft)' : '.mk-next')]).find((x) => x.offsetParent && !x.disabled);
    e.preventDefault();
    b?.click();
  });
  addEventListener('resize', () => { if (app.isConnected && fit()) { fresh = null; draw(); } });
  // Клавиатура открыта ради поиска: на маленьком телефоне карточка и «Назад», «Дальше» закрывали найденное (ТЛ-4). Пока она
  // поднята, их нет, а уходят и возвращаются они только вместе с ней, не под пальцем. Клавиатуру выдаёт высота: окно той же
  // ширины стало сильно ниже (полоса адреса занимает меньше).
  const vv = window.visualViewport;
  let tall = 0, broad = 0;
  const keys = () => {
    if (!vv || !app.isConnected) return;
    if (Math.abs(vv.width - broad) > 1) { broad = vv.width; tall = 0; }
    tall = Math.max(tall, vv.height);
    app.classList.toggle('is-finding', tall - vv.height > 120 && !!document.activeElement?.matches('.mk-opts > .fld-find input'));
  };
  keys();
  vv?.addEventListener('resize', keys);
  return {
    get draft() { return d; },
    get cur() { return cur; },
    redraw: draw,
  };
}
