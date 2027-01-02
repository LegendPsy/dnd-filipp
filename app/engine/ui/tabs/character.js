// Окна «Персонажа»: заклинания, защиты, владения, отдых, состояния. Сама вкладка — tabs/character2.js.
// Нажатие сначала показывает, что это и откуда цифра; действие — кнопкой из окна.

import { ABILITY_NAMES, CONDITIONS, DAMAGE, SIZES } from '../../format/dict.js';
import { rollInfo } from '../../core/rolls.js';
import { condsText } from '../../core/when.js';
import { textsOf } from '../texts.js';
import { surgeTable } from '../surge-result.js';
import { signed, plural } from '../words.js';
import { remind, sayLine } from '../remind.js';
import { el, say, sayMarked, vals, rollSheet } from './parts.js';
import { condTile, deedBtn, softBtn, stepBtn } from '../kit.js';
import { illsSheet } from './ills.js';
import { stockWindow, resFixes } from '../fix.js';
import { dmgMark, condMark, linkDesc } from '../marks.js';
import { onName, fromLine, nameTag } from '../desc.js';
import { fromRoll, abilityFrom } from '../roll-explain.js';
import { numTop } from '../nums.js';
import { leftOf } from '../res.js';
import { noLine } from './fight.js';
import { condCheck } from '../cond-check.js';
import { formNow } from '../form.js';
import { proneWords } from '../now.js';
import { abilityTexts } from '../../../texts/ru/rolls.js';
import { stepRow } from '../fields.js';
import { gmFoot } from '../gm.js';

/**
 * Окно «Заклинания»: сложность и атака заклинанием одного класса, из чего сложены. Открывает
 * там у сложности и у атаки свои ячейки, и каждая открывает только своё (part), чтобы две кнопки не делали одно и то же.
 * @param {any} ctx @param {any} sc запись sheet.spellcasting @param {(box: HTMLElement) => void} [more] что дописать в конце окна
 * @param {'dc' | 'atk'} [part] только сложность или только атака; без него — обе
 */
export function magSheet(ctx, sc, more, part) {
  const s = ctx.sheet;
  // у героя двух классов заклинателей в подписи сказано, чьё это число
  const cls = (s.spellcasting || []).length > 1 ? ctx.rules.classes?.get?.(sc.cls)?.n || '' : '';
  const dc = part === 'dc';
  const own = `бонус мастерства ${s.pb}, ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}`;
  const rest = dc ? sc.dc - 8 - s.pb - sc.mod : sc.atk - s.pb - sc.mod;
  numSheet(ctx, {
    title: dc ? 'Сложность заклинаний' : 'Атака заклинанием', sub: cls || undefined,
    tile: { n: dc ? 'Сложность' : 'Атака', v: dc ? `${sc.dc}` : signed(sc.atk) },
    from: `Откуда ${dc ? sc.dc : signed(sc.atk)}: ${dc ? '8, ' : ''}${own}${rest ? `, прочее ${signed(rest)}` : ''}`,
    text: dc ? 'Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.' : 'Прибавка к к20, когда заклинание бьёт атакой.',
    more,
  });
}

/**
 * Инициатива, скорость и бонус мастерства: подпись, число и окно «что это и откуда». Один список на оба вида вкладки
 * : слова и окна не расходятся. open(more) — more дописывает своё в конец окна.
 * @param {any} ctx
 * @returns {{id: string, n: string, v: string, unit: string, open: (more?: (box: HTMLElement) => void) => void}[]}
 */
export function vitList(ctx) {
  const s = ctx.sheet;
  // в облаке тумана ходьбы нет вовсе (остался полёт): на плитке это «0», а не пустое слово (ОЩ-118)
  const walk = s.speed.walk ?? 0;
  const feet = plural(walk, 'фут', 'фута', 'футов');
  const lvl = (ctx.hero.build?.levels || []).length || s.lvl;
  const own = ownSpeed(ctx);
  const more0 = walk - own.v;
  return [
    { id: 'init', n: 'Инициатива', v: signed(s.init), unit: '', open: (more) => rollSheet(ctx, {
      title: 'Инициатива', sub: 'число героя',
      tile: { n: 'Инициатива', v: signed(s.init) }, from: fromRoll(s, { kind: 'init' }, s.init),
      text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
      rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
      more,
    }) },
    { id: 'speed', n: 'Скорость', v: `${walk}`, unit: feet, open: (more) => numSheet(ctx, {
      title: 'Скорость', tile: { n: 'Скорость', v: `${walk}`, unit: feet },
      from: `Откуда ${walk}: ${own.n}${more0 ? ` ${own.v}, ${more0 > 0 ? 'прибавки' : 'помехи'} ${signed(more0)}` : ''}`,
      text: 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.',
      more: (b) => {
        // размер героя больше нигде не стоит, а за столом его спрашивают: кого схватить, где пройти (проверка promise-kinds, 2027-01-02)
        const why = [...new Set([...s.changes.get('size'), ...s.changes.get('size.min')].filter((/** @type {any} */ e) => e.src.kind !== 'race').map((/** @type {any} */ e) => e.src.n).filter(Boolean))];
        b.append(el('p', 'drawer-foot', `Размер: ${SIZES[/** @type {keyof typeof SIZES} */ (s.size)]}${why.length ? ` (${why.join(', ')})` : ''}.`));
        // скорость меньше обычной из-за доспеха: сказать почему и что сделать (обход 2026-12-19: «15 футов» без объяснения)
        if ((s.warn || []).some((/** @type {string} */ w) => w.startsWith('heavy-armor-str:'))) {
          const p = el('p', 'fix', 'Сейчас скорость меньше на 10 футов: для вашего тяжёлого доспеха не хватает Силы. Наденьте доспех полегче на вкладке «Экипировка», и скорость вернётся.');
          p.dataset.why = 'speed-armor';
          b.append(p);
        }
        // скорость, которая есть не везде (Рождённый бурей: полёт вне помещений): ядро об условии не знает, здесь оно сказано словами
        for (const h of s.hints || []) {
          const k = /^speed\.(\w+)$/.exec(h.k)?.[1], where = (h.ask || []).map((/** @type {string} */ x) => SPEED_WHERE[x]).filter(Boolean);
          const v = k && SPEED_N[k] && where.length ? s.valueOf(h) : 0;
          if (v > 0) b.append(el('p', 'drawer-foot', `${SPEED_N[/** @type {string} */ (k)]} ${v} ${plural(v, 'фут', 'фута', 'футов')} ${where.join(', ')} (${h.src.n}).`));
        }
        // прыжки, лазание без лишнего движения, ходьба по воде: числа скорости их не показывают (ОЩ-78)
        for (const e of s.changes.get('jump.run')) {
          const v = s.valueOf(e);
          if (v > 0) b.append(sayLine(ctx, 'speed', e.src, `прыжок в длину с разбега длиннее на ${v} ${plural(v, 'фут', 'фута', 'футов')}`, e.src?.n));
        }
        remind(ctx, b, 'speed');
        more?.(b);
      },
    }) },
    { id: 'pb', n: 'Мастерство', v: signed(s.pb), unit: '', open: (more) => numSheet(ctx, {
      title: 'Бонус мастерства', tile: { n: 'Мастерство', v: signed(s.pb) }, from: `Откуда ${signed(s.pb)}: ${lvl} уровень героя`,
      text: 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.', more,
    }) },
  ];
}

/** Скорость ходьбы самого тела: раса или облик. @param {any} ctx @returns {{n: string, v: number}} */
function ownSpeed(ctx) {
  const f = formNow(ctx);
  if (f) return { n: `облик «${f.n}»`, v: ctx.rules.creatures?.get?.(f.id)?.speed?.walk ?? ctx.sheet.speed.walk ?? 0 };
  const race = ctx.rules.races?.get?.(ctx.hero.build?.race);
  const sub = (race?.subs || []).find((/** @type {any} */ x) => x.id === ctx.hero.build?.sub);
  return { n: 'раса героя', v: sub?.speed?.walk ?? race?.speed?.walk ?? ctx.sheet.speed.walk ?? 0 };
}

/**
 * ОКНО ЧИСЛА без броска (ОК-16): плитка и откуда, ниже что значит. С броском — rollSheet (parts.js), верх тот же.
 * @param {any} ctx @param {{title: string, sub?: string, tile: any, from: string, text: string, more?: (box: HTMLElement) => void}} o
 */
export function numSheet(ctx, o) {
  ctx.drawer.show({ title: o.title, sub: o.sub ?? 'число героя', body: (b) => { b.append(numTop(o.tile, o.from)); say(b, o.text); o.more?.(b); } });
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
      title: name, sub: 'характеристика',
      tile: { n: name, v: `${v}`, mod: signed(m), ab: true }, from: abilityFrom(v, m),
      text: abilityTexts[a]?.lead || '',
      rows: [{ n: `Проверка: ${name}`, v: check, cmd: { t: 'roll.check', ab: a } }],
      more,
    }) };
  });
}

/**
 * Числа «без броска» списком: пассивные, чувства, другие скорости. Сколько герой несёт, видно на «Предметах» (груз). Один список на оба вида вкладки.
 * kind: pas — пассивное число, sense — чувство, speed — другая скорость. unit — слово при числе.
 * @param {any} ctx
 * @returns {{id: string, kind: string, n: string, v: string, unit?: string, title: string, text: string, from?: string}[]}
 */
export function quietList(ctx) {
  const s = ctx.sheet;
  /** @type {{id: string, kind: string, n: string, v: string, unit?: string, title: string, text: string, from?: string}[]} */
  const out = [];
  out.push({ id: 'pas.perception', kind: 'pas', n: 'Восприятие', v: `${s.passive.perception}`, title: 'Пассивное восприятие',
    text: 'Замечаете без броска: спрятавшегося врага, ловушку, тихие шаги. Мастер сравнивает с этим числом Скрытность противника.', from: `Откуда ${s.passive.perception}: 10 + Восприятие ${signed(s.skills.perception.v)}${tail(s.passive.perception, s.skills.perception.v)}` });
  out.push({ id: 'pas.insight', kind: 'pas', n: 'Чутьё на ложь', v: `${s.passive.insight}`, title: 'Пассивная проницательность',
    text: 'Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.', from: `Откуда ${s.passive.insight}: 10 + Проницательность ${signed(s.skills.insight.v)}${tail(s.passive.insight, s.skills.insight.v)}` });
  out.push({ id: 'pas.investigation', kind: 'pas', n: 'Анализ', v: `${s.passive.investigation}`, title: 'Пассивный анализ',
    text: 'Замечаете без броска: тайник, подделку, след механизма.', from: `Откуда ${s.passive.investigation}: 10 + Анализ ${signed(s.skills.investigation.v)}${tail(s.passive.investigation, s.skills.investigation.v)}` });
  for (const [k, v] of Object.entries(s.senses || {})) {
    const n = SENSES[k];
    if (!n || !v) continue;
    out.push({ id: 'sense.' + k, kind: 'sense', n, v: `${v}`, unit: plural(v, 'фут', 'фута', 'футов'), title: n, text: `${SENSE_TEXT[k]} Дальность ${v} ${plural(v, 'фут', 'фута', 'футов')}.` });
  }
  for (const [k, v] of Object.entries(s.speed || {})) {
    if (k === 'walk' || !SPEED_N[k] || !v) continue;
    out.push({ id: 'speed.' + k, kind: 'speed', n: SPEED_N[k], v: `${v}`, unit: plural(v, 'фут', 'фута', 'футов'), title: `Скорость: ${SPEED_N[k].toLowerCase()}`, text: `${SPEED_TEXT[k]} За ход до ${v} ${plural(v, 'фута', 'футов', 'футов')}.` });
  }
  return out;
}

/**
 * Защиты героя по родам: сопротивление, иммунитет, уязвимость; в каждом виды урона и состояния. Один список на оба вида вкладки.
 * @param {any} ctx
 * @returns {{n: string, what: string, text: string, xs: Array<DefX>}[]}
 */
export function defGroups(ctx) {
  const def = ctx.sheet.defense || {};
  // защита от состояния с условием, которое знает только игрок («очаровать и испугать не могут феи и элементали»)
  /** @type {Map<string, {c: string, w: string, key: string, src: any[]}>} */
  const some = new Map();
  for (const h of ctx.sheet.hints || []) {
    const m = /^cimm\.(.+)$/.exec(h.k);
    if (!m || !h.ask?.length || (def.cimm || []).includes(m[1])) continue;
    const w = condsText(h.ask).join(', ');
    some.set(`${m[1]}|${w}`, { c: m[1], w, key: `cimm.${m[1]}|${w}`, src: [h.src] });
  }
  /** @type {any[]} */
  const groups = [];
  /** @param {string} n @param {string} what @param {string} text @param {Array<DefX>} xs */
  const group = (n, what, text, xs) => { if (xs.length) groups.push({ n, what, text, xs }); };
  group('Сопротивление', 'Сопротивление', 'Урон этих видов по вам уменьшается вдвое.', (def.res || []).map((/** @type {string} */ d) => ({ d, key: 'res.' + d })));
  group('Иммунитет', 'Иммунитет', 'Урон этих видов вас не ранит, а эти состояния на вас не действуют: что бы ни случилось, они не включаются.', [
    ...(def.imm || []).map((/** @type {string} */ d) => ({ d, key: 'imm.' + d })),
    ...(def.cimm || []).map((/** @type {string} */ c) => ({ c, key: 'cimm.' + c })),
    ...[...new Set((def.immune || []).map((/** @type {string} */ i) => (i === 'sleep' ? 'sleep-magic' : i)))].filter((i) => IMMUNE_N[i]).map((i) => ({ t: IMMUNE_N[i], key: 'immune.' + i })),
    ...some.values(),
  ]);
  group('Уязвимость', 'Уязвимость', 'Урон этих видов по вам удваивается.', (def.vuln || []).map((/** @type {string} */ d) => ({ d, key: 'vuln.' + d })));
  return groups;
}

/** Чего ещё не боится герой: не вид урона и не состояние (defense.immune). @type {Record<string, string>} */
export const IMMUNE_N = {
  'sleep-magic': 'Магический сон', sleep: 'Магический сон', disease: 'Болезни', aging: 'Магическое старение', surprised: 'Внезапность',
  'magic-slow': 'Магическое замедление', falling: 'Урон от падения', airless: 'Дыхание не нужно', gas: 'Ядовитые газы', alcohol: 'Опьянение',
  divination: 'Магия прорицания', 'mind-read': 'Чтение мыслей', sunlight: 'Чувствительность к солнцу', 'magic-missile': 'Волшебная стрела', crit: 'Критические удары',
  'turn-undead': 'Изгнание нежити', illusion: 'Иллюзии', form: 'Смена облика против воли',
};

/** Одна защита: вид урона d, состояние c или слова t; w — при каком условии; src — откуда, если это не лежит в defense.src.
 * @typedef {{d?: string, c?: string, t?: string, w?: string, key: string, src?: any[]}} DefX */

/** Имя метки защиты: вид урона, состояние или слова. @param {{d?: string, c?: string, t?: string}} x */
export const defName = (x) => x.t || (x.d ? DAMAGE[x.d] || x.d : CONDITIONS[/** @type {string} */ (x.c)] || x.c || '');

/**
 * Метка вида урона или состояния: тот же цвет и значок, что в описаниях и на «Бое».
 * Метка нажимается и открывает описание вида урона или состояния.
 * @param {{d?: string, c?: string, t?: string, w?: string}} x
 */
export function defTag(x) {
  const t = nameTag(defName(x), 'ch-qt');
  if (x.w) t.append(el('span', 'ch-qt-w', ` · ${x.w}`));
  if (x.d) dmgMark(t, x.d); else if (x.c) condMark(t);
  return t;
}

/**
 * Окно рода защиты: что он значит и откуда каждый вид.
 * @param {any} ctx @param {{n: string, what: string, text: string, xs: Array<DefX>}} g
 * @param {(box: HTMLElement) => void} [more] что дописать в конце окна
 */
export function defSheet(ctx, g, more) {
  const src = ctx.sheet.defense?.src || {};
  ctx.drawer.show({
    title: g.what,
    body: (x) => {
      say(x, g.text);
      // виды с одним и тем же «откуда» — одной строкой меток и одним «Откуда» (ярость медведя: всё, кроме психического)
      /** @type {Map<string, Array<DefX>>} */
      const bySrc = new Map();
      for (const v of g.xs) {
        const k = JSON.stringify(v.src || src[v.key] || []);
        bySrc.set(k, [...(bySrc.get(k) || []), v]);
      }
      for (const vs of bySrc.values()) {
        const tags = el('p', 'drawer-text ch-qtags');
        vs.forEach((v, i) => { tags.append(defTag(v)); if (i < vs.length - 1) tags.append(el('span', 'val-sep', ', ')); });
        x.append(tags);
        const f = fromLine(ctx, vs[0].src || src[vs[0].key] || []);
        if (f) x.append(f);
      }
      more?.(x);
    },
  });
}

/** Прибавка к пассивному числу сверх 10 + навык (например, наблюдательность). @param {number} pas @param {number} v */
const tail = (pas, v) => (pas - 10 - v ? `, прочее ${signed(pas - 10 - v)}` : '');


/** Скорости, кроме ходьбы (она плиткой под шапкой). */
export const SPEED_N = /** @type {Record<string, string>} */ ({ fly: 'Полёт', swim: 'Плавание', climb: 'Лазание', burrow: 'Копание' });
export /** Где действует скорость с условием. @type {Record<string, string>} */
const SPEED_WHERE = { 'terrain:outdoors': 'под открытым небом, не в помещении и не под землёй', 'terrain:water': 'в воде' };
const SPEED_TEXT = /** @type {Record<string, string>} */ ({
  fly: 'Летаете с этой скоростью.',
  swim: 'Плывёте с этой скоростью, без лишней траты движения в воде.',
  climb: 'Лазаете с этой скоростью, без лишней траты движения.',
  burrow: 'Прокапываете ход в земле с этой скоростью.',
});

/** Чувства героя, о которых стоит помнить без броска. */
export const SENSES = /** @type {Record<string, string>} */ ({ darkvision: 'Тёмное зрение', blindsight: 'Слепое зрение', tremorsense: 'Чувство вибрации', truesight: 'Истинное зрение', devil: 'Дьявольское зрение' });
export const SENSE_TEXT = /** @type {Record<string, string>} */ ({
  darkvision: 'Тусклый свет для вас как яркий, а тьма как тусклый свет. Цвета в темноте не различаете, только оттенки серого.',
  blindsight: 'Чувствуете всё вокруг, не глядя: невидимость и темнота не мешают.',
  tremorsense: 'Чувствуете дрожь земли: замечаете всех, кто касается той же поверхности.',
  devil: 'Темнота вам не мешает, даже магическая: видите в ней как при обычном свете.',
  truesight: 'Видите в любой темноте, видите невидимое, замечаете иллюзии и истинный облик.',
});

/** Категории владений словами. */
export const PROF_CAT = Object.assign(/** @type {Record<string, string>} */ (Object.create(null)), { light: 'Лёгкие доспехи', medium: 'Средние доспехи', heavy: 'Тяжёлые доспехи', shield: 'Щиты', simple: 'Простое оружие', martial: 'Воинское оружие', firearm: 'Огнестрельное оружие' });

/**
 * Владения по группам: инструменты, оружие, доспехи (имена словами) и что значит владеть. Один список на оба вида вкладки.
 * @param {any} ctx @returns {[string, string[], string][]}
 */
export function profGroups(ctx) {
  const s = ctx.sheet;
  const name = (/** @type {string} */ id) => PROF_CAT[id] || ctx.rules.items?.get?.(id)?.n || id;
  return [
    ['Инструменты', (s.prof?.tools || []).map((/** @type {string} */ id) => name(id) + (s.prof?.toolsExp?.includes(id) ? ' (бонус мастерства вдвое)' : '')), 'К проверке с этим инструментом прибавляется бонус мастерства.'],
    ['Оружие', (s.prof?.weapons || []).map(name), 'К атаке этим оружием прибавляется бонус мастерства.'],
    ['Доспехи', (s.prof?.armor || []).map(name), 'В этих доспехах нет помехи на броски и можно колдовать.'],
  ];
}

/**
 * Владения плитками числа: одно слово или счёт, весь список в окне плитки. Инструментов нет — нет и плитки, а оружие и
 * доспехи есть всегда: «Нет» у доспехов тоже ответ.
 * @param {any} ctx @returns {{id: string, n: string, v: string, unit?: string}[]}
 */
export function profList(ctx) {
  const { weapons = [], armor = [], tools = [] } = ctx.sheet.prof || {};
  /** @param {string[]} xs @returns {{v: string, unit?: string}} */
  const count = (xs) => (xs.length ? { v: `${xs.length}`, unit: plural(xs.length, 'вид', 'вида', 'видов') } : { v: 'Нет' });
  // всё простое и ещё несколько видов: считаем и простые виды из книги правил, чтобы число было честным
  /** @type {any[]} */
  const all = weapons.includes('simple') && weapons.length > 1 ? [...ctx.rules.items.values()] : []; // закон находки: здесь только счёт, самих вещей не видно
  const simple = all.filter((it) => it.cat === 'weapon' && it.weapon?.cat === 'simple' && it.book === 'phb').map((it) => it.id);
  const w = weapons.includes('martial') && weapons.includes('simple') ? { v: 'Всё' }
    : weapons.includes('simple') && !simple.length ? { v: 'Простое' }
      : count([...new Set([...simple, ...weapons.filter((/** @type {string} */ x) => x !== 'simple')])]);
  const has = (/** @type {string} */ a) => armor.includes(a);
  const a = has('heavy') ? (has('medium') && has('light') && has('shield') ? 'Все' : 'Тяжёлые') : has('medium') ? 'Средние' : has('light') ? 'Лёгкие' : has('shield') ? 'Щиты' : 'Нет';
  return [{ id: 'weapons', n: 'Оружие', ...w }, { id: 'armor', n: 'Доспехи', v: a }, ...(tools.length ? [{ id: 'tools', n: 'Инструменты', ...count(tools) }] : [])];
}

/**
 * Проверка инструментом: какой характеристикой, говорит мастер (взлом замка — Ловкость, оценить изделие — Интеллект), а
 * бонус мастерства, компетентность и «Надёжный талант» прибавляет ядро (ОЩ-63). @param {any} ctx @param {string} id
 */
export function toolSheet(ctx, id) {
  const s = ctx.sheet, rec = ctx.rules.items.get(id), n = rec?.n || 'Инструмент';
  // у инструмента бывает своя характеристика: она первой, но последнее слово за мастером
  const abs = Object.entries(ABILITY_NAMES).sort(([a], [b]) => (b === rec?.ab ? 1 : 0) - (a === rec?.ab ? 1 : 0));
  rollSheet(ctx, {
    title: n, sub: 'проверка инструментом', mode: true,
    text: `${rec?.ab ? `Обычно это ${ABILITY_NAMES[rec.ab]}, но последнее слово за мастером.` : 'Какую характеристику бросать, скажет мастер.'} ${s.prof.toolsExp?.includes(id) ? 'Бонус мастерства прибавлен дважды.' : 'Бонус мастерства уже прибавлен.'}`,
    rows: abs.map(([ab, name]) => ({ n: name, v: rollInfo(s, { kind: 'check', ab, tool: id }).mod, prof: 1, cmd: { t: 'roll.check', ab, tool: id } })),
  });
}

/** Окно одного рода владений: список целиком, каждое название нажимается, и что значит владеть. @param {any} ctx @param {string} kind «Оружие» */
export function profsSheet(ctx, kind) {
  const [n, v, t] = /** @type {[string, string[], string]} */ (profGroups(ctx).find((g) => g[0] === kind));
  ctx.drawer.show({
    title: n, sub: 'чем герой владеет',
    body: (x) => {
      if (v.length) x.append(vals('drawer-vals', v), el('p', 'drawer-foot', t));
      else say(x, n === 'Доспехи' ? `Доспехам и щитам герой не обучен. ${ctx.rules.play.shieldNoProf === 'no-ac' ? 'Наденете доспех: помеха на броски Силы и Ловкости, и колдовать нельзя. Щит просто не прибавит к классу доспеха.' : 'Наденете их: помеха на броски Силы и Ловкости, и колдовать нельзя.'}` : 'Ничем из этого герой не владеет: бонус мастерства не прибавляется.');
      if (n === 'Инструменты') for (const id of ctx.sheet.prof?.tools || []) if (ctx.rules.items.get(id)) x.append(softBtn(`Бросить: ${ctx.rules.items.get(id).n}`, () => toolSheet(ctx, id)));
      const gm = gmFoot(ctx, n === 'Доспехи' ? 'armor' : n === 'Оружие' ? 'weapon' : 'tool');
      if (gm) x.append(gm);
    },
  });
}

/** Окно запаса героя: что это и правка вручную. @param {any} ctx @param {string} id */
export function resSheet(ctx, id) {
  const r = resList(ctx).find((x) => x.id === id);
  if (!r) return;
  const die = id.startsWith('hd') ? Number(id.slice(2)) : 0;
  stockWindow(ctx, {
    title: r.n, sub: r.sub, body: (box) => sayMarked(box, r.text), again: () => resSheet(ctx, id),
    fix: die ? [{ id, left: r.left, max: r.max, send: (used) => ctx.play({ t: 'hd.set', die, used }) }] : resFixes(ctx, id),
  });
}

/** Ресурсы на «Персонаже». @param {any} ctx */
export function resList(ctx) {
  const { sheet: s, hero } = ctx;
  /** @type {{id:string,n:string,sub:string,icon:string,pip:string,max:number,left:number,text:string}[]} */
  const out = [];
  const sp = s.res?.['sorcery-points'];
  if (sp) out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: leftOf(sp.left, sp.max), icon: 'points', pip: 'star', max: sp.max, left: sp.left,
    text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
  const tc = s.res?.['tides-of-chaos'];
  if (tc) out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
    text: `Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. ${surgeTable(ctx)?.auto ? 'Вернётся после долгого отдыха или раньше, с вашим заклинанием чародея на ячейке: тогда волна придёт сама.' : 'Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.'}` });
  for (const [die, h] of Object.entries(s.hd || {})) {
    const left = h.max - h.used;
    out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die} · ${leftOf(left, h.max)}`, icon: 'hd', pip: 'gem', max: h.max, left,
      text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха ${ctx.rules.play?.longRest?.hd === 'all' ? 'возвращаются все кости' : 'возвращается половина костей, не меньше одной'}.` });
  }
  const insp = hero.state?.insp ? 1 : 0;
  out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
    text: s.inspReroll
      ? 'Даёт мастер. По правилам вашего стола можно перебросить один любой уже брошенный кубик.'
      : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
  return out;
}

/** Что значит состояние, с поправкой на умения героя («Атлетичный»: встать стоит 5 футов). @param {any} ctx @param {string} id */
const condWords = (ctx, id) => { const t = textsOf(ctx.rules).cond(id)?.s || ''; return id === 'prone' ? proneWords(ctx.sheet, t) : t; };

/** Что даёт каждая ступень истощения (PHB): эффекты складываются. */
const EXH_STEPS = ['помеха на проверки характеристик', 'скорость вдвое меньше', 'помеха на атаки и спасброски', 'максимум хитов вдвое меньше', 'скорость 0', 'смерть'];

/** Что добавила последняя ступень, коротко для плитки «Действует». */
const EXH_SHORT = ['помеха проверкам', 'скорость пополам', 'помеха броскам', 'хиты пополам', 'скорость 0', 'смерть'];
/**
 * Истощение словами: что действует на ступени n (целиком и коротко) и чем ступень снимается. У записи состояния могут быть
 * свои слова ступеней (say): тогда они говорят про всю ступень сразу, а не складываются. @param {any} rules @param {number} n
 */
export function exhWords(rules, n) {
  const say = rules.conditions?.get?.('exhaustion')?.say, own = say?.steps[n - 1];
  return { all: own ? [own] : EXH_STEPS.slice(0, n), short: own ?? EXH_SHORT[n - 1], rest: say?.rest ?? 'Долгий отдых с едой и водой снимает одну ступень.' };
}

/**
 * Истощение ступенями 0–6 в черновике окна: ступень меняется сразу на экране, а на героя — только по «Применить».
 * @param {any} rules @param {{exh:number}} d черновик @param {number} now сколько ступеней у героя сейчас @param {() => void} draw
 */
function exhRow(rules, d, now, draw) {
  const n = d.exh;
  const row = el('div', `cond-b cond-exh${n ? ' is-on' : ''}`);
  const list = n ? exhWords(rules, n).all.join(', ') : 'нет. Мастер скажет, когда получить ступень';
  // название нажимается: правило истощения целиком (справка)
  const nm = linkDesc(condMark(el('b', '', n ? `${CONDITIONS.exhaustion}: ${n} из 6` : CONDITIONS.exhaustion)), 'cond:exhaustion');
  nm.dataset.small = 'название в плитке';
  const set = (/** @type {number} */ v) => { d.exh = Math.max(0, Math.min(6, v)); draw(); };
  const minus = stepBtn(-1, () => set(n - 1), { off: n <= 0, say: 'Снять ступень истощения' });
  const plus = stepBtn(1, () => set(n + 1), { off: n >= 6, say: n === 5 ? 'Шестая ступень истощения: смерть' : 'Ещё ступень истощения' });
  row.append(stepRow([minus, plus], nm, { w: n ? `${n === now ? 'Сейчас' : 'Будет'}: ${list}.` : `Ступеней ${list}.` }));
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
      const nm = linkDesc(condMark(el('b', '', CONDITIONS[id])), 'cond:' + id);
      rule.append(nm, `: ${condWords(ctx, id)}`);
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
      const go = deedBtn('Применить', () => applyDraft(), 'cond-apply');
      stick.append(sum, go, out);
      const draw = () => {
        const now = had();
        const nowExh = ctx.hero.state?.exh || 0;
        const chk = condCheck(ctx.hero, ctx.rules, ids, d);
        grid.replaceChildren();
        for (const id of ids) {
          const n = chk.notes[id];
          const held = !!n?.held && !d.on.has(id);
          const on = d.on.has(id) || held;
          // отметка отличается от того, что на герое сейчас: плитка помечена, пока не нажали «Применить»
          const t = condTile(id, (e) => {
            if (onName(e)) return;
            // закрашенный «i» или плитка, которая держится от другого состояния, — объяснение, а не отметка
            if (n && (held || (e.target instanceof Element && e.target.closest('.i-b.is-must')))) { why(id, n); return; }
            if (d.on.has(id)) d.on.delete(id); else d.on.add(id);
            d.last = id;
            out.replaceChildren();
            draw();
          }, { on, held, changed: d.on.has(id) !== now.has(id), no: !!n?.no, warn: !!n && on });
          grid.append(t);
        }
        const ln = d.last && chk.notes[d.last];
        hint.classList.toggle('is-no', !!(ln && ln.no && d.on.has(d.last)));
        hint.textContent = !d.last ? '«i»: правило целиком, золотой «i»: что учесть.'
          : ln && d.on.has(d.last) ? `${CONDITIONS[d.last]}: ${ln.lines[0].t}${ln.lines.length > 1 ? ' Ещё под золотым «i».' : ''}`
            : `${CONDITIONS[d.last]}: ${condWords(ctx, d.last)}`;
        exh.replaceChildren(exhRow(ctx.rules, d, nowExh, draw));
        const add = ids.filter((id) => d.on.has(id) && !now.has(id) && !chk.skip.has(id)).map((id) => CONDITIONS[id]);
        const off = ids.filter((id) => !d.on.has(id) && now.has(id)).map((id) => CONDITIONS[id]);
        const no = [...chk.skip].map((id) => CONDITIONS[id]);
        const parts = [];
        if (add.length) parts.push(`Включится: ${add.join(', ')}.`);
        if (off.length) parts.push(`Снимется: ${off.join(', ')}.`);
        if (d.exh !== nowExh) parts.push(`Истощение: ${nowExh} → ${d.exh}.`);
        if (no.length) parts.push(`Не включится: ${no.join(', ')}.`);
        sum.textContent = parts.length ? parts.join(' ') : '';
        const change = add.length + off.length > 0 || d.exh !== nowExh;
        stick.classList.toggle('has-change', change);
        go.disabled = !change; // отметить ещё нечего: кнопка тусклая (kit.css)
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
      // яд и болезнь с названием: одно снимут, другое останется (ills.js)
      const ills = softBtn('Яды и болезни', () => illsSheet(ctx));
      ills.dataset.stay = '';
      box.append(grid, hint, exh, ills, stick);
    },
  });
}
