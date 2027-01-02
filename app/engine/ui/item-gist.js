// ПОДПИСЬ ПЛИТКИ ВЕЩИ (tile.js kind 'item'): одна короткая строка — что вещь даёт этому герою.
// Одна вещь — одна и та же плитка везде (Алексей 2026-12-23): в сумке, «Под рукой», на «Экипировке», в ряду «Настройка».
// Поэтому подпись зависит только от самой вещи, а не от места, где плитка стоит.
// Урон оружия — посчитанный ядром для этого героя (как на «Бое»), прибавки волшебных вещей — из записи вещи (mods):
// руками слова ни к одной вещи не написаны, новая вещь подпишется сама.

import { ABILITY_NAMES, SKILLS, DAMAGE } from '../format/dict.js';
import { loadOf } from '../core/load.js';
import { num, plural, span, roman } from './words.js';
import { recOf, nameOf, dice, SLOT_WORDS, CAT_WORDS } from './tabs/bag.js';

/** Прибавка числом: «+1», «−2»; у формул слов нет. @param {any} v */
const plus = (v) => (typeof v === 'number' && v ? (v > 0 ? `+${v}` : `−${-v}`) : '');

/**
 * Что вещь даёт, пока она на герое, словами плитки: «КД +1 · спасброски +1», «Сила 19», «сопротивление: огонь».
 * Самое важное впереди: что не вошло в плитку, отпадает с конца (place.js hintAlts), полностью — в описании.
 * @param {any} rec запись правил
 * @returns {string[]}
 */
export function gainWords(rec) {
  /** @type {any[]} */
  const mods = rec?.mods || [];
  /** @type {string[]} */
  const out = [];
  // число не отрывается от своего слова при переносе
  const put = (/** @type {string} */ w) => { w = w.replace(/ ([+−]\d+)$/, '\u00A0$1'); if (w && !out.includes(w)) out.push(w); };
  const get = (/** @type {string} */ k) => mods.find((m) => m.k === k);
  const every = (/** @type {RegExp} */ re) => mods.map((m) => re.exec(String(m.k))).filter(Boolean).map((r) => /** @type {RegExpExecArray} */ (r)[1]);
  const bare = (/** @type {any} */ m) => (/armor:none/.test(m?.if || '') ? ' без доспеха' : '');
  const ac = get('ac');
  const all = get('save.all');
  if (plus(ac?.v)) put(`КД ${plus(ac.v)}${bare(ac)}`);
  const calc = /^(\d+)( \+ mod\.dex)?$/.exec(String(get('ac.calc')?.v ?? ''));
  if (calc) put(`КД ${calc[1]}${calc[2] ? ' + Ловкость' : ''}`);
  if (plus(all?.v)) put(`спасброски ${plus(all.v)}`);
  for (const m of mods) {
    const to = /^ab\.([a-z]+)\.min$/.exec(m.k);
    if (to && typeof m.v === 'number') put(`${ABILITY_NAMES[to[1]]} ${m.v}`);
    const by = /^ab\.([a-z]+)$/.exec(m.k);
    if (by && plus(m.v)) put(`${ABILITY_NAMES[by[1]]} ${plus(m.v)}`);
  }
  const sp = get('spell.atk') || get('spell.dc');
  if (plus(sp?.v)) put(`заклинания ${plus(sp.v)}`);
  if (plus(get('atk.weapon')?.v)) put(`попадание ${plus(get('atk.weapon').v)}`);
  if (plus(get('dmg.weapon')?.v)) put(`урон ${plus(get('dmg.weapon').v)}`);
  if (get('speed.fly')) put('полёт');
  if (plus(get('speed.walk.add')?.v)) put(`скорость ${plus(get('speed.walk.add').v)}`);
  if (get('speed.climb')) put('лазание');
  if (get('breathe.water')) put('дыхание под водой');
  else if (get('speed.swim')) put('плавание');
  const imm = every(/^imm\.([a-z]+)$/).filter((t) => DAMAGE[t]), res = every(/^res\.([a-z]+)$/);
  if (imm.length === 1) put(`иммунитет: ${DAMAGE[imm[0]].toLowerCase()}`);
  else if (imm.length) put('иммунитет к урону');
  if (res.length === 1 && DAMAGE[res[0]]) put(`сопротивление: ${DAMAGE[res[0]].toLowerCase()}`);
  else if (res.length) put('сопротивление урону');
  if (get('adv.save')) put('преимущество: спасброски');
  if (get('dis.attacked')) put('атаки по вам с помехой');
  if (get('adv.init')) put('преимущество: инициатива');
  for (const s of every(/^adv\.skill-([a-z]+)$/)) if (/** @type {any} */ (SKILLS)[s]) put(`преимущество: ${/** @type {any} */ (SKILLS)[s].n}`);
  if (get('sense.darkvision') || get('sense.darkvision.or')) put('тёмное зрение');
  return out;
}

/**
 * Что даст расходник: «лечит 2к4 + 2», «1к4 огонь», «полёт · 1 час», «действует 1 час». @param {any} a действие вещи
 * @returns {string}
 */
function useWords(a) {
  if (a.heal) return `лечит ${dice(a.heal)}`;
  const d = [].concat(a.dmg || [])[0];
  if (d?.d) return `${dice(d.d)} ${(DAMAGE[d.t] || '').toLowerCase()}`.trim();
  const long = /^\d+ (min|h|d|round)$/.test(String(a.eff?.dur || '')) ? span(a.eff.dur) : '';
  const what = /^\d+$/.test(String(a.thp ?? '')) ? `${a.thp} временных хитов` : gainWords(a.eff)[0] || '';
  // «сопротивление: огонь» — уже целая строка: срок к ней не входит, он в описании
  return what.includes(':') ? what : what ? [what, long].filter(Boolean).join(' · ') : long && `действует ${long}`;
}

/** Имя на плитке: у свитка — само заклинание (что это свиток, говорят значок и подпись). @param {any} ctx @param {any} it */
export function itemTitle(ctx, it) {
  const sp = !it.hid && it.sp !== undefined && recOf(ctx, it)?.cat === 'scroll' ? ctx.rules.spells.get(it.sp) : null;
  return sp ? sp.n : nameOf(ctx, it);
}

/** Вещи, что действуют, только когда надеты. */
const WEAR = ['ring', 'wondrous', 'armor', 'shield'];

/** Сколько волшебный доспех или щит прибавляет к КД сверх основы. @param {any} rec @returns {number} */
export const acMore = (rec) => (rec?.mods || []).find((/** @type {any} */ m) => m.k === 'ac' && typeof m.v === 'number' && !m.if)?.v || 0;

/**
 * Что вещь даёт сама по себе, по записи правил: действие расходника, урон, Класс Доспеха, прибавки. Нечего сказать — ''.
 * @param {any} rules @param {any} rec @param {string} [baseId] основа волшебной вещи
 * @returns {string}
 */
function whatGives(rules, rec, baseId) {
  const use = (rec?.acts || []).find((/** @type {any} */ a) => (a.pay || []).some((/** @type {any} */ p) => p.item));
  if (use) { const w = useWords(use); if (w) return w; }
  if (rec?.cat === 'pack') return `внутри ${rec.contains.length} ${plural(rec.contains.length, 'вещь', 'вещи', 'вещей')}`;
  // у волшебного оружия и доспеха основа своя («Доспех +1» на кирасе): цифры от основы, прибавка вещи сверху
  const base = baseId !== undefined ? rules?.items.get(baseId) : undefined;
  const wp = rec?.weapon || base?.weapon;
  if (wp) return `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}`;
  const body = rec?.armor && rec.cat === 'armor' ? rec.armor : base?.armor && base.cat === 'armor' ? base.armor : null;
  const more = acMore(rec);
  // чем доспех мешает, сказано сразу за тем, что он даёт
  if (body) return `КД ${body.ac + more}${body.dex ? ' + Ловкость' : ''}${body.stealth === 'dis' && !(rec?.mods || []).some((/** @type {any} */ m) => m.k === 'stealth.armor') ? ' · помеха Скрытности' : body.dex && body.dex !== true ? ' · до 2' : ''}`;
  const shield = rec?.cat === 'shield' && rec.armor ? rec.armor : base?.cat === 'shield' ? base.armor : null;
  if (shield) return `КД +${shield.ac + more}`;
  return gainWords(rec).join(' · ');
}

/**
 * Что вещь позволяет делать: заклинание по имени, несколько — числом, иначе название её действия. Расходник сюда не
 * идёт (его действие и есть он сам), «сработает само» — тоже.
 * @param {any} rules @param {any} rec
 */
function doWords(rules, rec) {
  const acts = (rec?.acts || []).filter((/** @type {any} */ a) => !a.when && a.cost !== 'auto' && !(a.pay || []).some((/** @type {any} */ p) => p.item));
  const spells = [...new Set(acts.filter((/** @type {any} */ a) => a.spell).map((/** @type {any} */ a) => rules.spells.get(a.spell)?.n).filter(Boolean))];
  if (spells.length) return spells.length === 1 ? `заклинание «${spells[0]}»` : `${spells.length} ${plural(spells.length, 'заклинание', 'заклинания', 'заклинаний')}`;
  const own = acts.find((/** @type {any} */ a) => a.n && !/^(Использовать|Применить)$/.test(a.n));
  if (own?.heal) return `лечит ${dice(own.heal)}`;
  if (!own) return '';
  // длинное название в строку под именем в две строки не войдёт: говорим, что оно делает («удар 1 огонь»), а остальное скажет карточка
  return own.n.length > 16 ? (own.atk && own.dmg ? 'удар ' : '') + useWords(own) || 'особое умение' : own.n;
}

/** Чем вещь на герое мешает, в два слова; что с этим делать — в её карточке. @param {any} ctx @param {any} it */
export function itemBad(ctx, it) {
  const warn = ctx.sheet.warn || [];
  if (it.hid) return '';
  if (warn.includes(`no-prof-armor:${it.uid}`)) return 'нет владения';
  if (warn.includes(`heavy-armor-str:${it.uid}`)) return 'скорость −10';
  return it.cu ? 'проклята' : '';
}

/** Вещь из правил, пока она не в сумке («Добавить вещь»): что даёт, иначе какого она вида
 * (у снаряжения и чудесных вещей вид ничего не прибавляет). @param {any} rec */
export function recGist(rec) {
  return whatGives(null, rec) || (['gear', 'wondrous'].includes(rec.cat) ? '' : CAT_WORDS[rec.cat] || '');
}

/**
 * Одна строка под именем вещи. Порядок — от того, что мешает вещи работать, к тому, что она даёт, потом где она.
 * @param {any} ctx @param {any} it
 */
export function itemGist(ctx, it) {
  return [itemBad(ctx, it), gistOf(ctx, it)].filter(Boolean).join(' · ');
}

/** Подпись без беды. @param {any} ctx @param {any} it @returns {string} */
function gistOf(ctx, it) {
  if (it.hid) return it.mg === true ? 'не изучено · волшебная' : 'не изучено';
  const rec = recOf(ctx, it);
  const where = it.eq !== undefined ? SLOT_WORDS[it.eq] || 'надето' : '';
  if (rec?.magic?.attune && !it.att) return 'нужна настройка';
  if (it.att && !where && WEAR.includes(rec?.cat)) return 'не надето';
  if (it.comp !== undefined) return `для «${ctx.rules.spells.get(it.comp)?.n ?? it.comp}»`;
  // убрано в рюкзак: сначала достать, поэтому место важнее урона
  if (it.in !== undefined) {
    const box = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === it.in);
    if (box) return `в «${nameOf(ctx, box)}»`;
  }
  const atk = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.uid === it.uid && a.kind === 'weapon');
  if (atk?.away) return 'брошено · поднять';
  if (atk) return [`${dice(atk.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[atk.t] || '').toLowerCase()}`, doWords(ctx.rules, rec)].filter(Boolean).join(' · ');
  if (rec?.box) {
    const b = loadOf(ctx.hero, ctx.rules).boxes[it.uid];
    if (b && (b.n || b.lb)) return b.capN !== undefined ? `внутри ${num(b.n)} из ${num(b.capN)}` : `внутри ${num(b.n)} ${plural(b.n, 'вещь', 'вещи', 'вещей')}`;
    return rec.cat === 'mount' ? 'везёт поклажу' : 'вместилище';
  }
  if (rec?.cat === 'scroll' && it.sp !== undefined) return ['свиток', (/\(([^)]+)\)/.exec(rec.n)?.[1] || '').replace(/\d/, (d) => roman(Number(d)))].filter(Boolean).join(' · ');
  const given = [whatGives(ctx.rules, rec, it.base), doWords(ctx.rules, rec)].filter(Boolean).join(' · ');
  if (given) return given;
  if (where) return where;
  if (rec?.cat === 'focus') return 'фокусировка';
  if (!rec) return 'своя вещь';
  return rec.cat === 'gear' ? '' : CAT_WORDS[rec.cat] || '';
}
