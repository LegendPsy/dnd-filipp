// Вкладка «Персонаж» (этап C1–C2, новое наполнение 2026-12-12, вариант Д): тело героя на одном экране без прокрутки.
// Броски (характеристики, спасброски, навыки) живут в левой шторке, умения и заклинания — в правой, поэтому здесь их нет:
// шапка, «Без броска» (пассивные числа, чувства, сопротивления, уязвимости, другие скорости, грузоподъёмность),
// ресурсы и кости хитов, владения (языки — на «Отыгрыше»),
// полоса «Партии», отдых и состояния. Нажатие сначала показывает, что это и откуда цифра; действие кнопкой из шторки.

import { ABILITY_NAMES, CONDITIONS, DAMAGE } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural } from '../words.js';
import { el, btn, say, sayMarked, vals, rollSheet, fitLabels } from './parts.js';
import { restLongFlow } from '../prep.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { resFix, timeBlock } from '../fix.js';
import { tipRow } from '../tips.js';
import { dmgMark, condMark } from '../marks.js';
import { walkHero } from '../../format/hero.js';
import { resLook } from '../res.js';
import { Report } from '../../format/check.js';
import { nameNode, onName, fromLine } from '../desc.js';
import { apply } from '../../core/apply.js';
import { noLine } from './fight.js';
import { condCheck } from '../cond-check.js';
import { formNow } from '../form.js';
import { abilityTexts } from '../../../texts/ru/rolls.js';

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountCharacter(pane, ctx) {
  const s = ctx.sheet;
  const grid = el('div', 'char');
  pane.append(grid);

  // 1. Шапку героя рисует лист над вкладкой (tabs/top.js); под ней три плитки: инициатива, скорость, бонус мастерства.
  grid.append(vitRow(ctx));
  // 1б. Значения шести характеристик (Алексей 2026-12-19: прибавки в левой шторке, а самих чисел «сколько Силы» нигде нет).
  grid.append(abilityRow(ctx));
  // 2б. Любимого здесь нет (Алексей 2026-12-19: на «Персонаже» нет ничего, что стоило бы закреплять) — оно на «Бое».

  // 3. Без броска: то, что мастер спрашивает, не прося бросать.
  grid.append(quietCard(ctx));

  // 4. Одна строка плашек: магия (сложность и атака заклинанием, только у заклинателей) и ресурсы
  //    (единицы чародейства, поток хаоса, вдохновение). Кости хитов — в строке Телосложения.
  const res = el('div', 'row res');
  const sc = s.spellcasting?.[0];
  if (sc) {
    // сложность и атака заклинанием одной плашкой в две строки: число справа, подпись целиком
    const m = btn('chip mag', () => magSheet(ctx, sc));
    for (const [n, v] of [['Сложность заклинаний', `${sc.dc}`], ['Атака заклинанием', signed(sc.atk)]]) {
      const line = el('span', 'mag-l');
      line.append(el('span', 'chip-l', n), el('b', 'chip-v', v));
      m.append(line);
    }
    res.append(m);
  }
  // вторая строка: магия и кости хитов (раньше кости жили у Телосложения)
  const res2 = el('div', 'row res res-2');
  if (res.lastChild) res2.append(/** @type {Node} */ (res.lastChild));
  for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
    const b = btn('res-b', () => resSheet(ctx, r.id));
    b.dataset.res = r.id;
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', `Кости хитов к${r.id.slice(2)}`), pipsOf(r));
    b.append(t);
    res2.append(b);
  }
  for (const r of resList(s, ctx.hero).filter((x) => !x.id.startsWith('hd'))) {
    const b = btn('res-b', () => (r.id === 'insp' ? inspSheet(ctx) : r.id === 'tides-of-chaos' && hasSurge(ctx) ? surgeSheet(ctx) : resSheet(ctx, r.id)));
    b.dataset.res = r.id;
    // Вдохновение (Алексей 2026-12-19): квадратная плитка без подписи, одна крупная падающая звезда; есть или нет — яркость
    if (r.id === 'insp') {
      b.classList.add('res-insp');
      b.setAttribute('aria-label', `${r.n}: ${r.sub}`);
      const star = el('i', 'pip pip-' + r.pip + ' ' + resLook(r.id) + ' res-star');
      if (!r.left) star.classList.add('is-spent');
      b.append(star);
      res.append(b);
      continue;
    }
    b.append(icon(r.icon, 'res-ic'));
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', r.n), pipsOf(r));
    b.append(t);
    res.append(b);
  }
  // мало плашек (у друида только вдохновение) — одна строка
  /** @type {(() => void) | undefined} */
  let refit;
  if (res.childElementCount + res2.childElementCount <= 4) {
    const mag = res2.querySelector('.mag');
    const back = [...res2.childNodes];
    if (mag) res.prepend(mag);
    res.append(...res2.childNodes);
    grid.append(res);
    // одна строка, но самое длинное слово подписи не встаёт даже 11-м шрифтом («Вдохновение» рядом с магией и костями
    // хитов 20 уровня наезжало на соседнюю плашку, 2026-12-19): магия и кости хитов возвращаются во вторую строку
    const split = () => {
      if (!res.isConnected || res2.isConnected) return;
      const tight = [.../** @type {NodeListOf<HTMLElement>} */ (res.querySelectorAll('.res-n'))].some((n) => n.scrollWidth > n.clientWidth + 1);
      if (!tight) return;
      res2.append(...back);
      res.after(res2);
      refit?.();
    };
    requestAnimationFrame(split);
    document.fonts?.ready.then(() => requestAnimationFrame(split));
  }
  else grid.append(res, res2);
  // подписи ресурсов переносятся по словам; самое длинное слово («чародейства») целиком — иначе все чуть меньше
  refit = fitLabels(res, '.res-n', '--res-fit', (n) => n.clientWidth);

  // 4б. Владения (языки с 2026-12-18 — на «Отыгрыше»; «Партия» с 2026-12-13 — своя вкладка внизу).
  grid.append(profsCard(ctx));

  // 5. Отдых и состояния одной строкой.
  const rest = el('div', 'row rest');
  rest.append(restBtn(ctx), condBtn(ctx));
  grid.append(rest);
}

/**
 * Окно «Заклинания»: сложность и атака заклинанием одного класса, из чего сложены. Его же открывает версия 2.0:
 * там у сложности и у атаки свои ячейки, и каждая открывает только своё (part), чтобы две кнопки не делали одно и то же.
 * @param {any} ctx @param {any} sc запись sheet.spellcasting @param {(box: HTMLElement) => void} [more] что дописать в конце окна
 * @param {'dc' | 'atk'} [part] только сложность или только атака; без него — обе, как в нынешнем виде
 */
export function magSheet(ctx, sc, more, part) {
  const s = ctx.sheet;
  const dc = `Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.\nОткуда: 8 + бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`;
  const atk = `Прибавка к к20, когда заклинание бьёт атакой.\nОткуда: бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`;
  if (part) {
    // у героя двух классов заклинателей в подписи сказано, чьё это число
    const cls = (s.spellcasting || []).length > 1 ? ctx.rules.classes?.get?.(sc.cls)?.n || '' : '';
    const v = part === 'dc' ? `${sc.dc}` : signed(sc.atk);
    ctx.drawer.show({
      title: part === 'dc' ? 'Сложность заклинаний' : 'Атака заклинанием', sub: cls ? `${cls} · ${v}` : v,
      body: (b) => { say(b, part === 'dc' ? dc : atk); more?.(b); },
    });
    return;
  }
  ctx.drawer.show({
    title: 'Заклинания', sub: `сложность ${sc.dc} · атака ${signed(sc.atk)}`,
    body: (b) => {
      b.append(el('h3', 'rest-h', 'Сложность заклинаний'));
      say(b, dc);
      b.append(el('h3', 'rest-h', 'Атака заклинанием'));
      say(b, atk);
      more?.(b);
    },
  });
}

/**
 * Инициатива, скорость и бонус мастерства: подпись, число и окно «что это и откуда». Один список на оба вида вкладки
 * (нынешний и версия 2.0): слова и окна не расходятся. open(more) — more дописывает своё в конец окна.
 * @param {any} ctx
 * @returns {{id: string, n: string, v: string, unit: string, open: (more?: (box: HTMLElement) => void) => void}[]}
 */
export function vitList(ctx) {
  const s = ctx.sheet;
  return [
    { id: 'init', n: 'Инициатива', v: signed(s.init), unit: '', open: (more) => rollSheet(ctx, {
      title: 'Инициатива', sub: signed(s.init),
      text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
      rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
      more,
    }) },
    { id: 'speed', n: 'Скорость', v: `${s.speed.walk}`, unit: plural(s.speed.walk, 'фут', 'фута', 'футов'), open: (more) => ctx.drawer.show({
      title: 'Скорость', sub: `${s.speed.walk} ${plural(s.speed.walk, 'фут', 'фута', 'футов')}`,
      body: (b) => {
        say(b, 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.');
        // скорость меньше обычной из-за доспеха: сказать почему и что сделать (обход 2026-12-19: «15 футов» без объяснения)
        if ((s.warn || []).some((/** @type {string} */ w) => w.startsWith('heavy-armor-str:'))) {
          const p = el('p', 'fix', 'Сейчас скорость меньше на 10 футов: для вашего тяжёлого доспеха не хватает Силы. Наденьте доспех полегче на вкладке «Экипировка», и скорость вернётся.');
          p.dataset.why = 'speed-armor';
          b.append(p);
        }
        more?.(b);
      },
    }) },
    { id: 'pb', n: 'Бонус мастерства', v: signed(s.pb), unit: '', open: (more) => ctx.drawer.show({
      title: 'Бонус мастерства', sub: signed(s.pb),
      body: (b) => { say(b, 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.'); more?.(b); },
    }) },
  ];
}

/** Три плитки под шапкой героя: инициатива, скорость, бонус мастерства. @param {any} ctx */
function vitRow(ctx) {
  const vit = el('div', 'vit');
  for (const x of vitList(ctx)) vit.append(tile('vit-' + x.id, x.n, x.v, x.unit, () => x.open()));
  fitLabels(vit, '.tile-l', '--tl-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);
  return vit;
}

/**
 * Шесть характеристик: значение, прибавка и окно «что это» с проверкой. Один список на оба вида вкладки.
 * В облике зверя числа зверя, как в левой шторке.
 * @param {any} ctx
 * @returns {{a: string, n: string, v: number, m: number, open: (more?: (box: HTMLElement) => void) => void}[]}
 */
export function abilityList(ctx) {
  const s = ctx.sheet;
  const f = formNow(ctx);
  const n = f || s;
  return ['str', 'dex', 'con', 'int', 'wis', 'cha'].map((a) => {
    const v = n.scores?.[a] ?? 10;
    const m = n.mod?.[a] ?? Math.floor((v - 10) / 2);
    const check = f ? f.mod[a] + ((s.checks?.[a] ?? s.mod[a]) - s.mod[a]) : s.checks?.[a] ?? m;
    const name = ABILITY_NAMES[a];
    return { a, n: name, v, m, open: (/** @type {((box: HTMLElement) => void) | undefined} */ more) => rollSheet(ctx, {
      title: name, sub: `${v} · прибавка ${signed(m)}`,
      text: `${abilityTexts[a]?.lead || ''}\nЗначение ${v} даёт прибавку ${signed(m)} к броскам этой характеристики: (${v} − 10) ÷ 2, с округлением вниз. Все броски с прибавками есть в левой шторке.`,
      rows: [{ n: `Проверка: ${name}`, v: check, cmd: { t: 'roll.check', ab: a } }],
      more,
    }) };
  });
}

/**
 * Шесть характеристик значениями (Сила 18), две строки по три плитки, как плитки под шапкой. Прибавки и броски — в левой шторке;
 * нажатие — что это за характеристика, какая из значения прибавка, и проверка тут же.
 * @param {any} ctx
 */
function abilityRow(ctx) {
  const row = el('div', 'vit ch-abs');
  for (const x of abilityList(ctx)) {
    const t = tile('ch-ab', x.n, `${x.v}`, '', () => x.open());
    t.dataset.ab = x.a;
    row.append(t);
  }
  fitLabels(row, '.tile-l', '--tl-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);
  return row;
}

/** Камешки ресурса: сколько осталось. @param {{pip: string, max: number, left: number, id?: string}} r */
export function pipsOf(r) {
  const pips = el('div', 'pips');
  // больше десяти знаков (кости хитов на высоких уровнях) — в два ряда, иначе вылезают за плитку (айфон, 2026-12-14)
  if (r.max > 10) { pips.classList.add('is-many'); pips.style.setProperty('--cols', `${Math.ceil(r.max / 2)}`); }
  for (let i = 0; i < r.max; i++) {
    const p = el('i', 'pip pip-' + r.pip + ' ' + resLook(r.id));
    if (i >= r.left) p.classList.add('is-spent');
    pips.append(p);
  }
  return pips;
}

/**
 * Числа «без броска» списком: пассивные, чувства, другие скорости, грузоподъёмность. Один список на оба вида вкладки.
 * kind: pas — пассивное число, sense — чувство, speed — другая скорость, carry — сколько несёте.
 * @param {any} ctx
 * @returns {{id: string, kind: string, n: string, v: string, title: string, text: string}[]}
 */
export function quietList(ctx) {
  const s = ctx.sheet;
  /** @type {{id: string, kind: string, n: string, v: string, title: string, text: string}[]} */
  const out = [];
  out.push({ id: 'pas.perception', kind: 'pas', n: 'Восприятие', v: `${s.passive.perception}`, title: 'Пассивное восприятие',
    text: `Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.\nОткуда: 10 + Восприятие ${signed(s.skills.perception.v)}${tail(s.passive.perception, s.skills.perception.v)}.` });
  out.push({ id: 'pas.insight', kind: 'pas', n: 'Чутьё на ложь', v: `${s.passive.insight}`, title: 'Пассивная проницательность',
    text: `Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.\nОткуда: 10 + Проницательность ${signed(s.skills.insight.v)}${tail(s.passive.insight, s.skills.insight.v)}.` });
  out.push({ id: 'pas.investigation', kind: 'pas', n: 'Анализ', v: `${s.passive.investigation}`, title: 'Пассивный анализ',
    text: `Замечаете без броска: тайник, подделку, след механизма.\nОткуда: 10 + Анализ ${signed(s.skills.investigation.v)}${tail(s.passive.investigation, s.skills.investigation.v)}.` });
  for (const [k, v] of Object.entries(s.senses || {})) {
    const n = SENSES[k];
    if (!n || !v) continue;
    out.push({ id: 'sense.' + k, kind: 'sense', n, v: `${v} фт`, title: n, text: `${SENSE_TEXT[k]} Дальность ${v} ${plural(v, 'фут', 'фута', 'футов')}.` });
  }
  for (const [k, v] of Object.entries(s.speed || {})) {
    if (k === 'walk' || !SPEED_N[k] || !v) continue;
    out.push({ id: 'speed.' + k, kind: 'speed', n: SPEED_N[k], v: `${v} фт`, title: `Скорость: ${SPEED_N[k].toLowerCase()}`, text: `${SPEED_TEXT[k]} За ход до ${v} ${plural(v, 'фута', 'футов', 'футов')}.` });
  }
  if (s.carry) out.push({ id: 'carry', kind: 'carry', n: 'Несёте до', v: `${s.carry} ${plural(s.carry, 'фунт', 'фунта', 'фунтов')}`, title: 'Грузоподъёмность',
    text: `Столько фунтов вы можете нести без помех. Сколько уже несёте, видно на вкладке «Предметы».\nСчитается так: Сила ${s.scores?.str ?? ''} × 15${s.carry !== (s.scores?.str ?? 0) * 15 ? ', с поправкой на размер и умения' : ''}.` });
  return out;
}

/**
 * Защиты героя по родам: сопротивление, иммунитет, уязвимость; в каждом виды урона и состояния. Один список на оба вида вкладки.
 * @param {any} ctx
 * @returns {{n: string, what: string, text: string, xs: Array<{d?: string, c?: string, key: string}>}[]}
 */
export function defGroups(ctx) {
  const def = ctx.sheet.defense || {};
  /** @type {any[]} */
  const groups = [];
  /** @param {string} n @param {string} what @param {string} text @param {Array<{d?: string, c?: string, key: string}>} xs */
  const group = (n, what, text, xs) => { if (xs.length) groups.push({ n, what, text, xs }); };
  group('Сопротивление', 'Сопротивление', 'Урон этих видов по вам уменьшается вдвое.', (def.res || []).map((/** @type {string} */ d) => ({ d, key: 'res.' + d })));
  group('Иммунитет', 'Иммунитет', 'Урон этих видов вас не ранит, а эти состояния на вас не действуют: что бы ни случилось, они не включаются.', [
    ...(def.imm || []).map((/** @type {string} */ d) => ({ d, key: 'imm.' + d })),
    ...(def.cimm || []).map((/** @type {string} */ c) => ({ c, key: 'cimm.' + c })),
  ]);
  group('Уязвимость', 'Уязвимость', 'Урон этих видов по вам удваивается.', (def.vuln || []).map((/** @type {string} */ d) => ({ d, key: 'vuln.' + d })));
  return groups;
}

/** «Без броска»: пассивные числа, чувства и сопротивления — их мастер спрашивает, не прося бросать. @param {any} ctx */
function quietCard(ctx) {
  const box = el('section', 'ch-card ch-quiet');
  box.append(el('h2', 'ch-h', 'Без броска'));
  const list = el('div', 'ch-qgrid');
  for (const q of quietList(ctx)) {
    const b = btn('ch-q', () => ctx.drawer.show({ title: q.title, sub: q.v, body: (x) => say(x, q.text) }));
    b.append(el('span', 'ch-q-n', q.n), el('i', 'ab-dot'), el('b', 'ch-q-v', q.v));
    list.append(b);
  }
  // сопротивления, иммунитеты, уязвимости (Алексей 2026-12-19): каждое имеющееся видно, полным названием, цветом и значком вида
  // урона, как везде в приложении, — глаз привыкает и потом сразу находит. Одна плитка на всю ширину на каждый род защиты,
  // внутри метки видов; нажатие — что это значит и откуда каждое. Сворачивания «всё, кроме …» больше нет.
  for (const g of defGroups(ctx)) list.append(defTile(ctx, g));
  evenRows(list);
  box.append(list);
  return box;
}

/** Имя метки защиты: вид урона или состояние. @param {{d?: string, c?: string}} x */
export const defName = (x) => (x.d ? DAMAGE[x.d] || x.d : CONDITIONS[/** @type {string} */ (x.c)] || x.c || '');

/**
 * Метка вида урона или состояния: тот же цвет и значок, что в описаниях и на «Бое».
 * В шторке (link) метка нажимается и открывает описание вида урона или состояния.
 * @param {{d?: string, c?: string}} x @param {boolean} [link]
 */
export function defTag(x, link = false) {
  const n = link ? nameNode(defName(x), 'val ch-qt') : null;
  const t = n instanceof HTMLElement ? n : el('span', 'val ch-qt', defName(x));
  if (x.d) dmgMark(t, x.d); else condMark(t);
  return t;
}

/**
 * Окно рода защиты: что он значит и откуда каждый вид. Его же открывает версия 2.0.
 * @param {any} ctx @param {{n: string, what: string, text: string, xs: Array<{d?: string, c?: string, key: string}>}} g
 * @param {(box: HTMLElement) => void} [more] что дописать в конце окна
 */
export function defSheet(ctx, g, more) {
  const src = ctx.sheet.defense?.src || {};
  ctx.drawer.show({
    title: g.what,
    body: (x) => {
      say(x, g.text);
      // виды с одним и тем же «откуда» — одной строкой меток и одним «Откуда» (ярость медведя: всё, кроме психического)
      /** @type {Map<string, Array<{d?: string, c?: string, key: string}>>} */
      const bySrc = new Map();
      for (const v of g.xs) {
        const k = JSON.stringify(src[v.key] || []);
        bySrc.set(k, [...(bySrc.get(k) || []), v]);
      }
      for (const vs of bySrc.values()) {
        const tags = el('p', 'drawer-text ch-qtags');
        vs.forEach((v, i) => { tags.append(defTag(v, true)); if (i < vs.length - 1) tags.append(el('span', 'val-sep', ', ')); });
        x.append(tags);
        const f = fromLine(ctx, src[vs[0].key] || []);
        if (f) x.append(f);
      }
      more?.(x);
    },
  });
}

/**
 * Плитка рода защиты во всю ширину «Без броска»: подпись и метки видов; нажатие — смысл и откуда каждое.
 * @param {any} ctx @param {{n: string, what: string, text: string, xs: Array<{d?: string, c?: string, key: string}>}} g
 */
function defTile(ctx, g) {
  const b = btn('ch-q is-all ch-qdef', () => defSheet(ctx, g));
  b.dataset.def = g.n;
  const tags = el('span', 'ch-q-v vals ch-qtags');
  g.xs.forEach((v, i) => { tags.append(defTag(v)); if (i < g.xs.length - 1) tags.append(el('span', 'val-sep', ', ')); });
  b.append(el('span', 'ch-q-n', g.n), tags);
  return b;
}

/**
 * Ровные ряды «Без броска» (Алексей 2026-12-19: блок «несимметричный, глазу сложно»): ячейки по 3 в ряд, ряды поровну
 * (4 → 2+2, 5 → 3+2, 7 → 3+2+2), каждая ячейка тянется на всю долю ряда — пустых дыр и одиноких ячеек сбоку нет.
 * Длинная плашка («всё, кроме …») всегда последней, на всю ширину. Сетка из 6 колонок: 3 в ряд = по 2, 2 = по 3, 1 = 6.
 * @param {HTMLElement} list
 */
function evenRows(list) {
  for (const w of /** @type {HTMLElement[]} */ ([...list.children].filter((c) => c.classList.contains('is-all')))) {
    w.style.gridColumn = '1 / -1';
    list.append(w);
  }
  const short = /** @type {HTMLElement[]} */ ([...list.children].filter((c) => !c.classList.contains('is-all')));
  const rows = Math.ceil(short.length / 3);
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const k = Math.floor(short.length / rows) + (r < short.length % rows ? 1 : 0);
    for (let j = 0; j < k; j++) short[i++].style.gridColumn = `span ${6 / k}`;
  }
}

/** Прибавка к пассивному числу сверх 10 + навык (например, наблюдательность). @param {number} pas @param {number} v */
const tail = (pas, v) => (pas - 10 - v ? `, прочее ${signed(pas - 10 - v)}` : '');


/** Скорости, кроме ходьбы (она плиткой под шапкой). */
export const SPEED_N = /** @type {Record<string, string>} */ ({ fly: 'Полёт', swim: 'Плавание', climb: 'Лазание', burrow: 'Копание' });
export const SPEED_TEXT = /** @type {Record<string, string>} */ ({
  fly: 'Летаете с этой скоростью.',
  swim: 'Плывёте с этой скоростью, без лишней траты движения в воде.',
  climb: 'Лазаете с этой скоростью, без лишней траты движения.',
  burrow: 'Прокапываете ход в земле с этой скоростью.',
});

/** Чувства героя, о которых стоит помнить без броска. */
export const SENSES = /** @type {Record<string, string>} */ ({ darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение' });
export const SENSE_TEXT = /** @type {Record<string, string>} */ ({
  darkvision: 'Тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.',
  blindsight: 'Чувствуете всё вокруг, не глядя: невидимость и темнота не мешают.',
  tremorsense: 'Чувствуете дрожь земли: замечаете всех, кто касается той же поверхности.',
  truesight: 'Видите в любой темноте, видите невидимое, замечаете иллюзии и истинный облик.',
});

/** Категории владений словами. */
export const PROF_CAT = /** @type {Record<string, string>} */ ({ light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие' });

/**
 * Владения по группам: инструменты, оружие, доспехи (имена словами) и что значит владеть. Один список на оба вида вкладки.
 * @param {any} ctx @returns {[string, string[], string][]}
 */
export function profGroups(ctx) {
  const s = ctx.sheet;
  const name = (/** @type {string} */ id) => PROF_CAT[id] || ctx.rules.items?.get?.(id)?.n || id;
  return [
    ['Инструменты', (s.prof?.tools || []).map(name), 'К проверке с этим инструментом прибавляется бонус мастерства.'],
    ['Оружие', (s.prof?.weapons || []).map(name), 'К атаке этим оружием прибавляется бонус мастерства.'],
    ['Доспехи', (s.prof?.armor || []).map(name), 'В этих доспехах нет помехи на броски и можно колдовать.'],
  ];
}

/** Окно «Владения»: списки целиком, каждое название нажимается. Его же открывает версия 2.0. @param {any} ctx */
export function profsSheet(ctx) {
  ctx.drawer.show({
    title: 'Владения',
    body: (x) => {
      for (const [n, v, t] of profGroups(ctx)) {
        x.append(el('h3', 'rest-h', n));
        x.append(vals('drawer-vals', v));
        x.append(el('p', 'drawer-foot', t));
      }
    },
  });
}

/** Владения: чем вы умеете пользоваться. Списки целиком, по нажатию — что значит владеть. Языки — на «Отыгрыше» (2026-12-18). @param {any} ctx */
function profsCard(ctx) {
  const b = btn('ch-card ch-profs', () => profsSheet(ctx));
  b.append(el('h2', 'ch-h', 'Владения'));
  for (const [n, v] of profGroups(ctx)) {
    const r = el('div', 'ch-pr');
    r.dataset.prof = n;
    r.append(el('span', 'ch-pr-n', n), vals('ch-pr-v', v, 'нет', false));
    b.append(r);
  }
  return b;
}

/** Плитка с подписью и числом. */
function tile(cls, label, value, unit, onTap) {
  const b = btn('tile ' + cls, onTap);
  b.append(el('span', 'tile-l', label));
  const v = el('span', 'tile-v');
  v.append(el('b', '', value));
  if (unit) v.append(el('small', '', unit));
  b.append(v);
  return b;
}

/** Короткая плашка «подпись число». */
function chip(label, value, onTap) {
  const b = btn('chip', onTap);
  b.append(el('b', 'chip-v', value), el('span', 'chip-l', label));
  return b;
}

/** Шторка ресурса: что это, и правка вручную. @param {any} ctx @param {string} id */
export function resSheet(ctx, id) {
  const r = resList(ctx.sheet, ctx.hero).find((x) => x.id === id);
  if (!r) return;
  ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => { sayMarked(box, r.text); resFix(ctx, box, id, () => resSheet(ctx, id)); } });
}

/** Ресурсы на «Персонаже». */
export function resList(s, hero) {
  /** @type {{id:string,n:string,sub:string,icon:string,pip:string,max:number,left:number,text:string}[]} */
  const out = [];
  const sp = s.res?.['sorcery-points'];
  if (sp) out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: `${sp.left} из ${sp.max}`, icon: 'points', pip: 'star', max: sp.max, left: sp.left,
    text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
  const tc = s.res?.['tides-of-chaos'];
  if (tc) out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
    text: 'Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.' });
  for (const [die, h] of Object.entries(s.hd || {})) {
    const left = h.max - h.used;
    out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die}: ${left} из ${h.max}`, icon: 'hd', pip: 'gem', max: h.max, left,
      text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха возвращается половина костей, не меньше одной.` });
  }
  const insp = hero.state?.insp ? 1 : 0;
  out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
    text: hero.house?.rules?.insp_any
      ? 'Даёт мастер. По правилу вашего мастера можно перебросить один любой уже брошенный кубик.'
      : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
  return out;
}

/** Виды отдыха: что даёт, и кнопка «отдохнуть». */
const RESTS = [
  { kind: 'short', n: 'Короткий отдых', go: 'Отдохнуть час', text: 'Не меньше часа покоя. Можно бросить кости хитов и вылечиться: кость + Телосложение за каждую.' },
  { kind: 'long', n: 'Долгий отдых', go: 'Отдохнуть ночь', text: 'Не меньше 8 часов. Хиты полностью, вернётся половина костей хитов (не меньше одной), ячейки заклинаний и умения «до долгого отдыха».' },
];

/**
 * Режимы, которые выбирают после отдыха (Фаза луны, Знамение, Сопротивление урону Исчадия, Модель доспеха, Звериная душа,
 * Выбранное оружие монаха): от выбранного варианта зависят умения, без выбора они не работают. Первый выбор — в любой момент,
 * дальше — после отдыха (ядро помнит, какие режимы открылись) или ценой, что сказана в умении.
 * @param {any} ctx @param {HTMLElement} box
 */
export function modesBlock(ctx, box) {
  const w = walkHero(ctx.hero, ctx.rules, new Report());
  const list = w.owned.flatMap((o) => o.f.modes || []);
  if (!list.length) return;
  const wrap = el('div', 'rest-kind rest-modes');
  wrap.append(el('h3', 'rest-h', 'Выбор после отдыха'));
  const out = el('p', 'drawer-foot');
  const draw = () => {
    wrap.querySelectorAll('.rest-mode').forEach((x) => x.remove());
    const st = ctx.hero.state || {};
    for (const m of list) {
      const now = st.modes?.[m.id];
      const open = now === undefined || (st.modesOpen || []).includes(m.id);
      const part = el('div', 'rest-mode');
      part.dataset.mode = m.id;
      const when = m.set === 'short' ? 'после короткого или продолжительного отдыха' : 'после продолжительного отдыха';
      part.append(el('b', '', m.n));
      say(part, now === undefined ? 'Ещё не выбрано: выберите, иначе умения, которые от этого зависят, не работают.'
        : open ? `Можно выбрать заново (меняется ${when}).` : `Меняется ${when}${m.change ? ` или умением «${m.change.n}»` : ''}.`);
      const chips = el('div', 'ft-types');
      for (const o of m.opts) {
        const b = btn('ft-chip', () => {
          const r = ctx.play({ t: 'mode.set', mode: m.id, opt: o.id });
          out.textContent = r.no ? r.no.n : `${m.n}: ${o.n}.`;
          if (!r.no) { ctx.redraw(); draw(); }
        });
        b.textContent = o.n;
        if (now === o.id) { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
        chips.append(b);
      }
      part.append(chips);
      wrap.insertBefore(part, out);
    }
  };
  wrap.append(out);
  draw();
  box.append(wrap);
}

/**
 * Сколько костей хитов бросить на коротком отдыхе. Раньше окно только обещало «можно бросить кости хитов», а бросить их
 * было негде (2026-12-23). Большие кости тратятся первыми, их кидают в том же окне бросков.
 * @param {any} ctx @param {(n: number) => void} set выбрали другое число
 * @returns {{node: HTMLElement, n: () => number}}
 */
function hdPick(ctx, set) {
  const s = ctx.sheet;
  const left = Object.entries(s.hd || {}).map(([d, h]) => ({ d: Number(d), n: /** @type {any} */ (h).max - /** @type {any} */ (h).used })).filter((x) => x.n > 0).sort((a, b) => b.d - a.d);
  const have = left.reduce((k, x) => k + x.n, 0);
  let n = 0;
  if (!have) return { node: el('p', 'gr-note rest-hd-no', 'Костей хитов не осталось: вернутся после долгого отдыха.'), n: () => 0 };
  const row = el('div', 'fx-row rest-hd');
  const minus = btn('cond-b fx-b', () => step(-1));
  minus.textContent = '−';
  minus.setAttribute('aria-label', 'Бросить на одну кость хитов меньше');
  const plus = btn('cond-b fx-b', () => step(1));
  plus.textContent = '+';
  plus.setAttribute('aria-label', 'Бросить на одну кость хитов больше');
  const mid = el('span', 'fx-mid');
  const num = el('b', '');
  mid.append(num, el('small', 'rest-hd-of', `${left.map((x) => `${x.n}к${x.d}`).join(', ')} в запасе, к каждой ${signed(s.mod?.con ?? 0)}`));
  row.append(minus, mid, plus);
  /** @param {number} d */
  const step = (d) => {
    n = Math.max(0, Math.min(have, n + d));
    num.textContent = n ? `Костей хитов: ${n}` : 'Костей хитов: не бросать';
    minus.disabled = !n;
    plus.disabled = n >= have;
    if (d) set(n);
  };
  step(0);
  return { node: row, n: () => n };
}

/**
 * Окно «Отдых»: оба вида, сначала описание, сам отдых — кнопкой под ним. Его же открывает версия 2.0.
 * @param {any} ctx @param {{kind: string, no: any}} [note] отказ ядра на этот вид отдыха
 */
export function restSheet(ctx, note) {
  /** @param {string} [kind] @param {any} [no] отказ ядра на этот вид отдыха */
  const again = (kind, no) => restSheet(ctx, kind ? { kind, no } : undefined);
  ctx.drawer.show({
    title: 'Отдых', body: (box) => {
      for (const r of RESTS) {
        const part = el('div', 'rest-kind');
        part.dataset.rest = r.kind;
        const rh = el('h3', 'rest-h');
        rh.append(nameNode(r.n));
        part.append(rh);
        sayMarked(part, r.text);
        // слова «что сделать», если отдохнуть сейчас не выйдет (бой, 0 хитов): записка на месте кнопки, шторка остаётся
        const out = el('div', 'ft-note rest-no');
        const after = (/** @type {any} */ res) => {
          if (res.no) { ctx.redraw(); again(r.kind, res.no); return; }
          ctx.drawer.hide();
          if (!res.no) ctx.redraw();
          // отдых открыл режимы (Фаза луны, Знамение…): сразу спросить, что выбрать
          if (!res.no && ctx.hero.state?.modesOpen?.length) ctx.drawer.show({ title: 'После отдыха', body: (/** @type {HTMLElement} */ box2) => modesBlock(ctx, box2) });
        };
        const hd = r.kind === 'short' ? hdPick(ctx, (n) => { go.textContent = n ? `Отдохнуть час и бросить ${n} ${plural(n, 'кость', 'кости', 'костей')} хитов` : r.go; }) : null;
        const go = btn('go', () => {
          if (r.kind !== 'short') { restLongFlow(ctx, after); return; }
          const n = hd?.n() || 0;
          // в «Бросаю сам» бросок можно отменить: отдыха тогда не было, лист как до нажатия
          const res = ctx.play({ t: 'rest.short', ...(n ? { hd: n } : {}) }, () => ctx.redraw());
          after(res);
          if (res.out?.rested) ctx.trayTotal?.({ total: res.out.rested.healed });
        });
        go.textContent = r.go;
        // отдых невозможен уже сейчас — говорим до нажатия (проба шага без записи: ядро отвечает, лист не меняется)
        const no = (note?.kind === r.kind && note.no) || apply(ctx.hero, { t: r.kind === 'short' ? 'rest.short' : 'rest.long' }, ctx.rules).no;
        if (no && ['fight', 'zero', 'dead'].includes(no.code)) { noLine(ctx, out, no, () => again()); part.append(out); } else part.append(...(hd ? [hd.node] : []), go, out);
        box.append(part);
      }
      modesBlock(ctx, box);
      timeBlock(ctx, box);
      tipRow(ctx, box, ['short', 'long']);
    },
  });
}

/** Кнопка отдыха: открывает окно «Отдых». */
function restBtn(ctx) {
  const b = btn('rest-b', () => restSheet(ctx));
  b.append(icon('rest-long', 'rest-ic'), el('span', '', 'Отдых'));
  return b;
}

/** Кнопка состояний: включённые видны сразу, все — в шторке. */
function condBtn(ctx) {
  const s = ctx.sheet;
  const on = (ctx.hero.state?.cond || []).map((c) => c.id);
  const all = btn('cond-all', () => condSheet(ctx));
  all.append(icon('cond', 'cond-ic'), el('span', 'cond-l', 'Состояния'));
  const list = el('span', 'cond-on');
  if (on.length || s.exh) all.classList.add('has-on');
  list.textContent = on.length || s.exh ? [...on.map((id) => CONDITIONS[id]), s.exh ? `Истощение ${s.exh}` : ''].filter(Boolean).join(', ') : 'нет';
  all.append(list, el('span', 'cond-more', 'все ›'));
  return all;
}

/** Что даёт каждая ступень истощения (PHB): эффекты складываются. */
const EXH_STEPS = ['помеха на проверки характеристик', 'скорость вдвое меньше', 'помеха на атаки и спасброски', 'максимум хитов вдвое меньше', 'скорость 0', 'смерть'];

/**
 * Истощение ступенями 0–6 в черновике окна: ступень меняется сразу на экране, а на героя — только по «Применить».
 * @param {{exh:number}} d черновик @param {number} now сколько ступеней у героя сейчас @param {() => void} draw
 */
function exhRow(d, now, draw) {
  const n = d.exh;
  const row = el('div', `cond-b cond-exh${n ? ' is-on' : ''}`);
  const list = n ? EXH_STEPS.slice(0, n).join(', ') : 'нет. Мастер скажет, когда получить ступень';
  // название нажимается: правило истощения целиком (справка)
  const nm = condMark(el('b', 'mk-desc', n ? `${CONDITIONS.exhaustion}: ${n} из 6` : CONDITIONS.exhaustion));
  nm.dataset.tip = 'exhaustion';
  nm.setAttribute('role', 'button');
  nm.dataset.small = 'название в плитке';
  row.append(nm, el('span', '', n ? `${n === now ? 'Сейчас' : 'Будет'}: ${list}.` : `Ступеней ${list}.`));
  const set = (/** @type {number} */ v) => { d.exh = Math.max(0, Math.min(6, v)); draw(); };
  const pm = el('div', 'cond-exh-pm');
  const minus = btn('ft-chip', () => set(n - 1));
  minus.textContent = 'Снять ступень';
  minus.disabled = n <= 0;
  const plus = btn('ft-chip ft-chip-go', () => set(n + 1));
  plus.textContent = n === 5 ? 'Шестая ступень: смерть' : 'Ещё ступень';
  plus.disabled = n >= 6;
  pm.append(minus, plus);
  row.append(pm);
  return row;
}

/**
 * Шторка всех состояний плитками (Алексей 2026-12-19): все видны сразу, нажатие только отмечает,
 * на героя идёт одним «Применить». Закрыли шторку без «Применить» — у героя ничего не поменялось.
 * Значок «i» в углу плитки открывает правило целиком (справка, «Назад» сюда). Отмеченное ядро пробует заранее
 * (cond-check.js): красный «!» — не включится (иммунитет и т.п.), золотой — что учесть; нажатие — шторка с объяснением.
 */
export function condSheet(ctx) {
  const ids = Object.keys(CONDITIONS).filter((id) => id !== 'exhaustion');
  const had = () => new Set((ctx.hero.state?.cond || []).map((/** @type {any} */ c) => c.id));
  const d = { on: had(), exh: ctx.hero.state?.exh || 0, last: '' };
  /** Объяснение под «!»: что скажет ядро, откуда, и правило коротко. @param {string} id @param {any} n */
  const why = (id, n) => ctx.drawer.push({
    title: CONDITIONS[id], sub: n.no ? 'не включится' : 'что учесть',
    body: (box) => {
      for (const l of n.lines) {
        box.append(el('p', 'drawer-text cond-why', l.t));
        const f = fromLine(ctx, l.src || []);
        if (f) box.append(f);
      }
      const rule = el('p', 'drawer-text cond-why-rule');
      const nm = condMark(el('b', 'mk-desc', CONDITIONS[id]));
      nm.dataset.tip = id;
      nm.setAttribute('role', 'button');
      rule.append(nm, `: ${conditionTexts[id]?.s || ''}`);
      box.append(rule);
    },
  });
  ctx.drawer.show({
    title: 'Состояния', sub: 'отметьте нужные и нажмите «Применить»',
    body: (box) => {
      const grid = el('div', 'cond-tiles');
      const hint = el('p', 'cond-hint');
      const exh = el('div', 'cond-exh-box');
      const stick = el('div', 'ft-sticky cond-foot');
      const sum = el('p', 'cond-sum');
      const out = el('p', 'ft-note');
      const go = btn('go cond-apply', () => applyDraft());
      go.textContent = 'Применить';
      stick.append(sum, go, out);
      const draw = () => {
        const now = had();
        const nowExh = ctx.hero.state?.exh || 0;
        const chk = condCheck(ctx.hero, ctx.rules, ids, d);
        grid.replaceChildren();
        for (const id of ids) {
          const n = chk.notes[id];
          const held = !!n?.held && !d.on.has(id);
          const t = btn('cond-tile', (e) => {
            if (onName(e)) return;
            // «!» или плитка, которая держится от другого состояния, — объяснение, а не отметка
            if (n && (held || (e.target instanceof Element && e.target.closest('.cond-tile-w')))) { why(id, n); return; }
            if (d.on.has(id)) d.on.delete(id); else d.on.add(id);
            d.last = id;
            out.replaceChildren();
            draw();
          });
          t.dataset.cond = id;
          const on = d.on.has(id) || held;
          t.setAttribute('aria-pressed', String(on));
          if (on) t.classList.add('is-on');
          if (held) t.classList.add('is-held');
          // отметка отличается от того, что на герое сейчас: плитка помечена, пока не нажали «Применить»
          if (d.on.has(id) !== now.has(id)) t.classList.add('is-changed');
          if (n?.no) t.classList.add('is-no');
          t.append(el('b', 'cond-tile-n', CONDITIONS[id]));
          if (n && (d.on.has(id) || held)) {
            const w = el('span', `cond-tile-w${n.no ? ' is-no' : ''}`, '!');
            w.setAttribute('role', 'button');
            w.setAttribute('aria-label', n.no ? `Не включится: ${CONDITIONS[id]}` : `Что учесть: ${CONDITIONS[id]}`);
            w.dataset.small = 'знак в углу плитки, своя зона нажатия 44 точки';
            t.append(w);
          }
          const i = condMark(el('span', 'mk-desc cond-tile-i', 'i'));
          i.dataset.tip = id;
          i.setAttribute('role', 'button');
          i.setAttribute('aria-label', `Правило: ${CONDITIONS[id]}`);
          i.dataset.small = 'значок правила в углу плитки, вся плитка нажимается';
          t.append(i);
          grid.append(t);
        }
        const ln = d.last && chk.notes[d.last];
        hint.classList.toggle('is-no', !!(ln && ln.no && d.on.has(d.last)));
        hint.textContent = !d.last ? 'Нажмите плитку, чтобы отметить. «i» — правило целиком, «!» — что важно знать.'
          : ln && d.on.has(d.last) ? `${CONDITIONS[d.last]}: ${ln.lines[0].t}${ln.lines.length > 1 ? ' Ещё — под «!».' : ''}`
            : `${CONDITIONS[d.last]}: ${conditionTexts[d.last]?.s || ''}`;
        exh.replaceChildren(exhRow(d, nowExh, draw));
        const add = ids.filter((id) => d.on.has(id) && !now.has(id) && !chk.skip.has(id)).map((id) => CONDITIONS[id]);
        const off = ids.filter((id) => !d.on.has(id) && now.has(id)).map((id) => CONDITIONS[id]);
        const no = [...chk.skip].map((id) => CONDITIONS[id]);
        const parts = [];
        if (add.length) parts.push(`Включится: ${add.join(', ')}.`);
        if (off.length) parts.push(`Снимется: ${off.join(', ')}.`);
        if (d.exh !== nowExh) parts.push(`Истощение: ${nowExh} → ${d.exh}.`);
        if (no.length) parts.push(`Не включится: ${no.join(', ')}.`);
        sum.textContent = parts.length ? parts.join(' ') : 'Отметьте состояния, затем «Применить».';
        stick.classList.toggle('has-change', add.length + off.length > 0 || d.exh !== nowExh);
      };
      /** Отмеченное — на героя тем же порядком, что проба. Отказ ядра всё же случился — слова и «что сделать» под кнопкой. */
      const applyDraft = () => {
        const { cmds } = condCheck(ctx.hero, ctx.rules, ids, d);
        for (const [k, cmd] of cmds.entries()) {
          const r = ctx.play(cmd);
          if (!r.no) continue;
          ctx.redraw();
          // что уже вышло — на герое; черновик = герой сейчас + ещё не применённые отметки (кроме отказанной)
          const rest = cmds.slice(k + 1).filter((c) => c.t === 'cond.on').map((c) => c.id);
          d.on = new Set([...had(), ...rest]);
          if (cmd.t === 'exh.set') d.exh = ctx.hero.state?.exh || 0;
          draw();
          noLine(ctx, out, r.no, () => { out.replaceChildren(); draw(); });
          return;
        }
        ctx.redraw();
        ctx.drawer.hide();
      };
      draw();
      box.append(grid, hint, exh, stick);
    },
  });
}
