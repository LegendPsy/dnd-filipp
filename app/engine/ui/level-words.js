// СЛОВА К НОВОМУ УРОВНЮ: разница двух листов (engine/create/grown.js) → то, что читает игрок в окне уровня (level.js):
// «Бонус мастерства +2 → +3», «Ячейки 3 круга 2 → 3», «Скрытая атака 2к6 → 3к6», «Сопротивление: Огонь».
// Здесь же слова шагов: как зовётся лист («Новое заклинание»), что пишет кнопка («Дальше: заклинание»), что сделать.
// Только слова и порядок, без DOM: проверка tests/create/level-words.test.js проходит все подклассы со 2 по 20 уровень и
// падает, если у какого-то изменения или шага нет имени.

import { ABILITY_NAMES, SKILLS, LANGS, DAMAGE, CONDITIONS } from '../format/dict.js';
import { moved } from '../create/grown.js';
import { featureText } from '../../texts/ru/describe.js';
import { shortStock } from '../../texts/ru/short-names.js';
import { signed, plural, ABILITY_OF } from './words.js';
import { SPEED_N, SENSES, PROF_CAT } from './tabs/character.js';

/** @typedef {import('../create/grown.js').Grown} Grown */
/**
 * Число было → стало. k — ключ (по нему же ячейка на «Персонаже»), ref — что откроет нажатие (desc.js), id — запас.
 * @typedef {{k: string, n: string, from: string, to: string, ref?: string, up: boolean, wide?: boolean}} Gain
 * Метки: чего раньше не было (владение, язык, сопротивление).
 * @typedef {{k: string, n: string, xs: Array<{n: string, d?: string, c?: string}>}} GainTags
 * Новое умение: имя, одно предложение, ссылка на описание; ask — это умение спрашивает (выбор дальше).
 * @typedef {{id: string, n: string, s: string, ref: string, ask: boolean, cls?: string}} GainFeat
 */

/** Кости по-русски: «2d6 + 3» → «2к6 + 3», «1d8» → «1к8». @param {any} d */
export const dice = (d) => String(d ?? '').replace(/d(?=\d)/g, 'к').replace(/×/g, ' × ').replace(/\s+/g, ' ').trim();

/** Опасность существа дробью: 0.25 → «1/4». @param {number} v */
const cr = (v) => (v === 0.125 ? '1/8' : v === 0.25 ? '1/4' : v === 0.5 ? '1/2' : String(v));
/** @param {number} v */
const feet = (v) => (v ? `${v} фт` : 'нет');
/** Критическое попадание: 20 → «20», 19 → «19–20». @param {number} v */
const critW = (v) => (v >= 20 ? '20' : `${v}–20`);

/**
 * Числа листа, которых нет ни в хитах, ни в запасах (sheet.x и колонки таблицы класса): имя и как писать значение.
 * hide — число служебное или уже сказано другой строкой.
 * @type {Record<string, {n: string, v?: (v: number) => string, base?: number, ref?: string, hide?: boolean}>}
 */
const X = {
  'col.rage': { n: 'Урон ярости', v: signed },
  'col.infused': { n: 'Вливаний сразу' },
  armor_infusions: { n: 'Вливаний в доспех' },
  attune: { n: 'Настроенных вещей', base: 3, ref: 'rule:attune' },
  anyitem: { n: '', hide: true },
  aura: { n: 'Аура, футов' },
  glory_aura: { n: 'Аура, футов' },
  destroy_cr: { n: 'Губит нежить: опасность', v: (v) => (v ? `до ${cr(v)}` : 'нет') },
  echo_ac: { n: 'Доспех эха' },
  martial: { n: 'Кость боевых искусств', v: (v) => `к${v}` },
  wild_cr: { n: 'Облик зверя: опасность', v: (v) => (v ? `до ${cr(v)}` : 'нет') },
  wild_fly: { n: '', hide: true },
  wild_swim: { n: '', hide: true },
};

/** Умения облика словами: их нельзя сказать числом. @type {Record<string, string>} */
const FORM_CAN = { wild_swim: 'умеющих плавать', wild_fly: 'умеющих летать' };

/**
 * «Станет больше»: числа, что изменились. Первые — главное для любого героя, дальше запасы и числа умений.
 * @param {any} rules @param {Grown} g
 * @param {{scores?: boolean, many?: boolean}} [o] scores — показать и сами характеристики; many — у героя два класса с заклинаниями
 * @returns {Gain[]}
 */
export function gainCells(rules, g, o = {}) {
  /** @type {Gain[]} */
  const out = [];
  /** @param {string} k @param {string} n @param {{from: number, to: number}} p @param {(v: number) => string} [w] @param {string} [ref] */
  const put = (k, n, p, w = String, ref) => { if (moved(p)) out.push({ k, n, from: w(p.from), to: w(p.to), up: k === 'crit' ? p.to < p.from : p.to > p.from, ...(ref ? { ref } : {}) }); };
  if (o.scores) for (const s of g.scores) put('ab.' + s.id, ABILITY_NAMES[/** @type {keyof typeof ABILITY_NAMES} */ (s.id)], s, String);
  put('per', 'Атак за действие', g.per);
  put('pb', 'Бонус мастерства', g.pb, signed);
  put('ac', 'Класс доспеха', g.ac);
  put('init', 'Инициатива', g.init, signed, 'rule:init');
  put('crit', 'Крит при', g.crit, critW, 'rule:crit');
  for (const s of g.slots) put('slot.' + s.lvl, `Ячейки ${s.lvl} круга`, s, String, 'rule:slots');
  if (g.pact) {
    put('pact.n', 'Ячейки договора', g.pact.n, String, 'rule:slots');
    put('pact.lvl', 'Круг ячеек', g.pact.lvl, (v) => (v ? String(v) : ''), 'rule:slots'); // нулевого круга ячеек не бывает
  }
  for (const c of g.cast) {
    const of = o.many ? `: ${(rules.classes.get(c.cls)?.n || '').toLowerCase()}` : '';
    // у нового заклинателя сложность и атака не «выросли с нуля», а появились
    if (c.fresh) {
      out.push({ k: 'dc.' + c.cls, n: 'Сложность заклинаний' + of, from: '', to: String(c.dc.to), up: true });
      out.push({ k: 'atk.' + c.cls, n: 'Атака заклинанием' + of, from: '', to: signed(c.atk.to), up: true });
    } else {
      put('dc.' + c.cls, 'Сложность заклинаний' + of, c.dc);
      put('atk.' + c.cls, 'Атака заклинанием' + of, c.atk, signed);
    }
    if (c.known) put('known.' + c.cls, 'Знаете заклинаний' + of, c.known);
    if (c.prep) put('prep.' + c.cls, 'Готовите заклинаний' + of, c.prep);
    if (c.cantrips) put('cantrips.' + c.cls, 'Заговоров' + of, c.cantrips);
  }
  if (g.dc && !g.cast.some((c) => moved(c.dc) && c.dc.to === g.dc?.to)) put('dc', 'Сложность умений', g.dc);
  for (const r of g.res) {
    // запас из костей: «4к6 → 4к8»; ячейки договора и хиты защиты уже сказаны своими словами
    if (r.id === 'pact-slots') continue;
    // «раз в отдых» у нового умения — это само умение, оно уже стоит в новых
    if (r.fresh && r.to <= 1 && !r.die) continue;
    const n = shortStock(r.n) || r.n;
    const w = r.die ? (/** @type {'from'|'to'} */ k) => (r[k] ? `${r[k]}к${/** @type {any} */ (r.die)[k]}` : '0') : (/** @type {'from'|'to'} */ k) => String(r[k]);
    out.push({ k: 'res.' + r.id, n, from: w('from'), to: w('to'), up: r.to > r.from || !!(r.die && r.die.to > r.die.from) });
  }
  for (const h of g.hd) out.push({ k: 'hd' + h.d, n: 'Кости хитов', from: h.from ? `${h.from}к${h.d}` : '0', to: `${h.to}к${h.d}`, up: h.to > h.from, ref: 'rule:hd' });
  for (const s of g.speed) put(s.id === 'walk' ? 'speed' : 'speed.' + s.id, s.id === 'walk' ? 'Скорость' : SPEED_N[s.id] || 'Скорость', s, feet);
  for (const s of g.senses) if (SENSES[s.id]) put('sense.' + s.id, SENSES[s.id], s, feet);
  for (const x of g.x) {
    const w = X[x.id];
    if (!w || w.hide) continue;
    put('x.' + x.id, w.n, w.base && !x.from ? { from: w.base, to: x.to } : x, w.v || String, w.ref);
  }
  // безоружный удар растёт вместе с костью монаха; у остальных он сам по себе
  if (!g.x.some((x) => x.id === 'martial')) for (const a of g.weapon) if (a.uid === 'unarmed') out.push({ k: 'unarmed', n: 'Удар рукой', from: dice(a.dmg.from), to: dice(a.dmg.to), up: true, ref: 'rule:unarmed' });
  return out;
}

/** Изменение из sheet.x, у которого нет имени (проверка: такого быть не должно). @param {Grown} g @returns {string[]} */
export const nameless = (g) => g.x.filter((x) => !X[x.id]).map((x) => x.id);

/**
 * Что стало бить, лечить и защищать сильнее: одна строка на умение, «2к6 → 3к6».
 * @param {any} rules @param {Grown} g @returns {Gain[]}
 */
export function gainPower(rules, g) {
  // приёмы, чья кость — кость запаса («Кости превосходства 5к8 → 5к10»), своей строки не требуют
  const dies = g.res.filter((r) => r.die && r.die.from !== r.die.to).map((r) => [`1d${r.die?.from}`, `1d${r.die?.to}`]);
  const same = (/** @type {{from: string, to: string}} */ a) => dies.some(([f, t]) => a.from.startsWith(f) && a.to.startsWith(t));
  /** @type {Gain[]} */
  const out = [];
  for (const c of g.cantrips) out.push({ k: 'cantrip.' + c.id, n: rules.spells.get(c.id)?.n || c.id, from: dice(c.from), to: dice(c.to), up: true, wide: true, ref: 'spell:' + c.id });
  for (const a of g.acts) {
    if (same(a) || out.some((x) => x.n === a.n && x.from === dice(a.from) && x.to === dice(a.to))) continue;
    out.push({ k: `act.${a.id}.${a.part}`, n: a.n, from: a.from === '0' ? '' : dice(a.from), to: dice(a.to), up: true, wide: true, ref: 'act:' + a.id });
  }
  return out;
}

/** Имя владения. @param {any} rules @param {string} k @param {string} id */
const profN = (rules, k, id) => (k === 'skills' ? SKILLS[id]?.n : k === 'saves' ? ABILITY_NAMES[/** @type {keyof typeof ABILITY_NAMES} */ (id)] : PROF_CAT[id] || rules.items?.get?.(id)?.n) || id;
/** Заголовок рода владений. @type {Record<string, string>} */
const PROF_H = { skills: 'Навыки', saves: 'Спасброски', weapons: 'Оружие', armor: 'Доспехи', tools: 'Инструменты' };
/** Род защиты. @type {Record<string, string>} */
const DEF_H = { res: 'Сопротивление', imm: 'Иммунитет', cimm: 'Иммунитет', immune: 'Не страшны' };
/** Чего больше не боится герой (defense.immune). @type {Record<string, string>} */
const IMMUNE_N = { aging: 'Старение', disease: 'Болезни', 'sleep-magic': 'Магический сон', sleep: 'Магический сон' };

/**
 * Чего раньше не было совсем: владения, языки, защиты, чувства без числа.
 * @param {any} rules @param {Grown} g @returns {GainTags[]}
 */
export function gainTags(rules, g) {
  /** @type {GainTags[]} */
  const out = [];
  /** @param {string} n @param {{n: string, d?: string, c?: string}} x @param {string} k */
  const put = (n, x, k) => {
    let one = out.find((t) => t.n === n);
    if (!one) out.push((one = { k, n, xs: [] }));
    if (!one.xs.some((y) => y.n === x.n)) one.xs.push(x);
  };
  for (const p of g.prof) put(PROF_H[p.k] || 'Владения', { n: profN(rules, p.k, p.id) }, 'prof');
  for (const l of g.langs) put('Языки', { n: LANGS[l] || l }, 'langs');
  for (const r of g.res2) {
    if (r.k === 'cimm') put(DEF_H.cimm, { n: /** @type {Record<string, string>} */ (CONDITIONS)[r.id] || r.id, c: r.id }, 'def');
    else if (r.k === 'immune') put(DEF_H.immune, { n: IMMUNE_N[r.id] || r.id }, 'def');
    else put(DEF_H[r.k], { n: /** @type {Record<string, string>} */ (DAMAGE)[r.id] || r.id, d: r.id }, 'def');
  }
  for (const s of g.senses) if (!SENSES[s.id] && s.to > s.from) put('Чувства', { n: s.id === 'invisible' ? `чуете невидимых за ${s.to} футов` : s.id }, 'sense');
  for (const x of g.x) if (FORM_CAN[x.id] && x.to > x.from) put('Облик зверей', { n: FORM_CAN[x.id] }, 'form');
  return out;
}

/**
 * Новые умения уровня: имя, одно предложение и ссылка на описание. «Увеличение характеристик» — это шаг выбора, а не умение.
 * @param {any} rules @param {Grown} g @param {Set<string>} [asks] умения, которые спрашивают на этом уровне
 * @returns {GainFeat[]}
 */
export function gainFeats(rules, g, asks = new Set()) {
  return g.feats.filter((f) => f.kind !== 'common').map((f) => ({
    id: f.id, n: f.n, s: featureText(/** @type {any} */ (f))?.s || '', ref: featRef(f), ask: asks.has(f.id), ...(f.cls ? { cls: f.cls } : {}),
  }));
}
/** Ссылка на описание умения (desc.js). @param {{id: string, kind: string, from: string, cls?: string}} f */
export const featRef = (f) => (f.kind === 'race' ? `rf:${String(f.from).split('/')[0]}:${f.id}` : `cf:${f.kind === 'subclass' ? f.from : f.cls || f.from}:${f.id}`);

/** Ссылка на описание варианта по тому, откуда его выбирают (from выбора). @param {any} from @param {string} id */
export const optionRef = (from, id) => `${from?.spells ? 'spell' : from?.feats ? 'feat' : from?.skills ? 'skill' : from?.langs ? 'lang' : from?.tools ? 'item' : from?.dmg ? 'dmg' : 'opt'}:${id}`;

/**
 * Какой круг открылся на этом уровне (0 — никакой). learn — заклинания этого круга класс теперь может брать или готовить;
 * slots — появились ячейки круга, до которого ни один класс героя ещё не дорос (ячейки у классов общие, а заклинания у
 * каждого свои): на них усиливают младшие. @param {Grown} g @returns {{learn: number, slots: number}}
 */
export function newCircle(g) {
  const fresh = Math.max(0, ...g.slots.filter((x) => !x.from && x.to).map((x) => x.lvl));
  return { learn: g.circle.cls.to > g.circle.cls.from ? g.circle.cls.to : 0, slots: fresh > g.circle.top ? fresh : 0 };
}

/**
 * Что изменит один ответ («Харизма +2»): короткие плашки. Навыки и спасброски одной характеристики — одной плашкой.
 * @param {any} rules @param {Grown | null} g @returns {Gain[]}
 */
export function effectChips(rules, g) {
  if (!g) return [];
  /** @type {Gain[]} */
  const out = [];
  if (moved(g.hp)) out.push({ k: 'hp', n: 'Хиты', from: String(g.hp.from), to: String(g.hp.to), up: g.hp.to > g.hp.from });
  const cells = gainCells(rules, g).filter((c) => !c.k.startsWith('hd'));
  out.push(...cells);
  // оружие: одинаковая прибавка у всего оружия — одной плашкой
  const hits = g.weapon.filter((w) => w.uid !== 'unarmed' && moved(w.hit));
  if (hits.length) out.push({ k: 'hit', n: hits.length === 1 ? hits[0].n || 'Оружие' : 'Атаки оружием', from: hits.length === 1 ? signed(hits[0].hit.from) : '', to: hits.length === 1 ? signed(hits[0].hit.to) : signed(g.hit), up: g.hit > 0 });
  for (const s of g.saves) out.push({ k: 'save.' + s.id, n: `Спасбросок ${ABILITY_OF[s.id]}`, from: signed(s.from), to: signed(s.to), up: s.to > s.from });
  /** @type {Map<string, typeof g.skills>} */
  const by = new Map();
  for (const s of g.skills) { const ab = SKILLS[s.id]?.ab || ''; by.set(ab, [...(by.get(ab) || []), s]); }
  for (const [ab, xs] of by) {
    if (xs.length === 1) out.push({ k: 'skill.' + xs[0].id, n: SKILLS[xs[0].id]?.n || '', from: signed(xs[0].from), to: signed(xs[0].to), up: xs[0].to > xs[0].from });
    else out.push({ k: 'skills.' + ab, n: `Навыки ${ABILITY_OF[ab] || ''}`.trim(), from: '', to: signed(Math.max(...xs.map((x) => x.to - x.from))), up: true });
  }
  for (const p of gainPower(rules, g)) out.push(p);
  return out;
}

/** «+3», «7 хитов»: сколько хитов даёт уровень словами. @param {number} n */
export const hpWord = (n) => `${n} ${plural(n, 'хит', 'хита', 'хитов')}`;

/**
 * Слова шага. Имя выбора в правилах называет весь список («Известные заклинания»), а игрок на новом уровне берёт одно
 * новое: лист зовётся по тому, что берут. t — заголовок, когда берут одно и когда несколько; s — слово кнопки «Дальше: …»;
 * a — «Выберите …»; w — строка замены.
 * @type {Record<string, {t?: [string, string], s?: [string, string], a?: string, w?: string}>}
 */
const STEP = {
  'Известные заклинания': { t: ['Новое заклинание', 'Новые заклинания'], w: 'Заменить заклинание' },
  'Тайны магии': { w: 'Заменить заклинание из «Тайн магии»' },
  'Дополнительные тайны магии': { w: 'Заменить заклинание из дополнительных тайн' },
  'Книга заклинаний': { t: ['Новое заклинание в книгу', 'Новые заклинания в книгу'] },
  Заговоры: { t: ['Новый заговор', 'Новые заговоры'], w: 'Заменить заговор' },
  'Заговоры волшебника': { t: ['Новый заговор', 'Новые заговоры'], w: 'Заменить заговор' },
  'Заклинание волшебника любой школы': { t: ['Новое заклинание любой школы', ''], w: 'Заменить заклинание любой школы' },
  'Заклинания волшебника (ограждение, воплощение)': { t: ['Новое заклинание: ограждение или воплощение', 'Новые заклинания: ограждение или воплощение'], w: 'Заменить заклинание (ограждение, воплощение)' },
  'Заклинания волшебника (очарование, иллюзия)': { t: ['Новое заклинание: очарование или иллюзия', 'Новые заклинания: очарование или иллюзия'], w: 'Заменить заклинание (очарование, иллюзия)' },
  'Заводная магия': { w: 'Заменить заклинание заводной магии' },
  'Псионические заклинания': { w: 'Заменить псионическое заклинание' },
  Добро: { w: 'Заменить заклинание сродства' },
  Зло: { w: 'Заменить заклинание сродства' },
  Закон: { w: 'Заменить заклинание сродства' },
  Хаос: { w: 'Заменить заклинание сродства' },
  Нейтральность: { w: 'Заменить заклинание сродства' },
  Вливания: { t: ['Новое вливание', 'Новые вливания'], s: ['вливание', 'вливания'], a: 'вливание', w: 'Заменить вливание' },
  Воззвания: { t: ['Новое воззвание', 'Новые воззвания'], s: ['воззвание', 'воззвания'], a: 'воззвание', w: 'Заменить воззвание' },
  Приёмы: { t: ['Новый приём', 'Новые приёмы'], s: ['приём', 'приёмы'], a: 'приём', w: 'Заменить приём' },
  'Варианты метамагии': { t: ['Новый вид метамагии', 'Метамагия: два вида'], s: ['метамагия', 'метамагия'], a: 'метамагию', w: 'Заменить метамагию' },
  'Варианты магического выстрела': { t: ['Новый магический выстрел', 'Магические выстрелы'], s: ['выстрел', 'выстрелы'], a: 'выстрел' },
  'Стихийные дисциплины': { t: ['Новая стихийная дисциплина', 'Новые стихийные дисциплины'], s: ['дисциплина', 'дисциплины'], a: 'дисциплину', w: 'Заменить стихийную дисциплину' },
  'Боевой стиль': { a: 'боевой стиль', w: 'Сменить боевой стиль' },
  'Дополнительный боевой стиль': { t: ['Ещё один боевой стиль', ''], s: ['боевой стиль', ''], a: 'боевой стиль', w: 'Сменить дополнительный боевой стиль' },
  'Дар договора': { a: 'дар договора', w: 'Сменить дар договора' },
  'Избранный враг': { a: 'избранного врага' },
  'Избранная местность': { s: ['местность', ''], a: 'местность' },
  Местность: { a: 'местность' },
  'Компетентность: навыки': { s: ['компетентность', 'компетентность'], a: 'навык', w: 'Сменить навык компетентности' },
  'Компетентность: навыки или воровские инструменты': { s: ['компетентность', 'компетентность'], a: 'навык или инструменты' },
  'Свойство камня': { a: 'свойство камня', w: 'Сменить свойство камня' },
  'Среда бури': { a: 'среду бури', w: 'Сменить среду бури' },
  'Рукопашное оружие кэнсэя': { s: ['оружие вблизи', ''], a: 'оружие' },
  'Дальнобойное оружие кэнсэя': { s: ['оружие издали', ''], a: 'оружие' },
  'Ещё оружие кэнсэя': { s: ['оружие кэнсэя', ''], a: 'оружие' },
  'Улучшенная защита охотника': { s: ['защита охотника', ''], a: 'защиту' },
  Оружие: { a: 'оружие' },
  Руны: { t: ['Новая руна', 'Новые руны'], s: ['руна', 'руны'], a: 'руну', w: 'Заменить руну' },
  'Навык или язык': { a: 'навык или язык' },
  'Какое умение взять': { s: ['умение', ''], a: 'умение' },
  'Добыча охотника': { s: ['добыча охотника', ''], a: 'умение' },
  'Оборонительная тактика': { s: ['тактика', ''], a: 'тактику' },
  Мультиатака: { a: 'вид атаки' },
  'Тотемный дух': { s: ['тотем', ''], a: 'тотем' },
  'Аспект зверя': { a: 'зверя' },
  'Гармония тотема': { s: ['тотем', ''], a: 'тотем' },
  'Вид урона': { a: 'вид урона' },
  Спутник: { a: 'спутника' },
  // выборы внутри черт
  Класс: { t: ['Заклинания какого класса?', ''], s: ['класс заклинаний', ''], a: 'класс' },
  'Два ритуала 1 круга': { s: ['ритуал', 'ритуалы'], a: 'ритуал' },
  'Два приёма': { s: ['приём', 'приёмы'], a: 'приём' },
  'Навыки или инструменты на выбор': { t: ['', 'Навыки или инструменты'], s: ['навыки', 'навыки'], a: 'навык или инструмент' },
  'Оружие на выбор': { s: ['оружие', 'оружие'], a: 'оружие' },
  'Компетентность в навыке, которым вы владеете': { t: ['Компетентность: навык', ''], s: ['компетентность', ''], a: 'навык' },
  'Характеристика заклинаний': { s: ['характеристика', ''], a: 'характеристику' },
  Факультет: { a: 'факультет' },
  'Какой удар': { s: ['удар', ''], a: 'удар' },
  Мировоззрение: { a: 'мировоззрение' },
  'Внешний План': { s: ['внешний план', ''], a: 'план' },
  Воззвание: { a: 'воззвание' },
  'Два варианта метамагии': { t: ['', 'Метамагия: два вида'], s: ['метамагия', 'метамагия'], a: 'метамагию', w: 'Заменить метамагию от черты' },
  Руна: { t: ['Руна', 'Руны'], s: ['руна', 'руны'], a: 'руну' },
  Луна: { a: 'луну' },
  'Туз в рукаве: из какого списка': { s: ['список карты', ''], a: 'список' },
  'Заклинание в карте': { s: ['заклинание карты', ''], a: 'заклинание' },
};

/** Первая буква строчная: «Метамагия» → «метамагия». @param {string} s */
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Как зовётся шаг окна уровня: title — заголовок листа, short — слово для кнопки «Дальше: …», todo — что сделать, пока шаг
 * не сделан, swap — как назвать замену по желанию.
 * @param {import('../create/levelup.js').Question} q @returns {{title: string, short: string, todo: string, swap: string}}
 */
export function stepWords(q) {
  const w = STEP[q.title] || {};
  const f = q.data?.from || {};
  const i = q.n > 1 ? 1 : 0;
  const had = w.t?.[i] || q.title;
  // [слово кнопки, во множественном, что выбрать]
  const [one, many, what] = q.kind === 'sub' ? ['подкласс', '', 'подкласс']
    : q.kind === 'asi' ? ['характеристики', '', 'характеристики']
      : w.s || w.a ? [w.s?.[0] || low(q.title), w.s?.[1] || '', w.a || '']
        : f.spells ? ([f.spells.lvl].flat().every((/** @type {any} */ l) => l === 0) ? ['заговор', 'заговоры', 'заговор'] : ['заклинание', 'заклинания', 'заклинание'])
          : f.skills ? ['навык', 'навыки', 'навык']
            : f.langs ? ['язык', 'языки', 'язык']
              : f.tools ? ['инструмент', 'инструменты', 'инструмент']
                : f.feats ? ['черта', 'черты', 'черту']
                  : f.dmg ? ['вид урона', '', 'вид урона']
                    : [low(q.title), '', ''];
  return { title: had, short: i && many ? many : one, todo: what ? `Выберите ${what}` : 'Сделайте выбор', swap: w.w || `Заменить: ${low(q.title)}` };
}
