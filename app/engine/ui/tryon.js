// «ПРИМЕРКА»: что изменится в числах героя, если надеть вещь или взять её в руку, — видно ДО того, как надели.
// Ядро примеряет её на копии героя той же командой item.wear, которой вещь надевают на самом деле, и пересчитывает лист
// (derive): «КД 15 → 17» — честное число листа вместе с тем, что при этом уйдёт в сумку, а не прибавка из книги.
// Сам герой не меняется. Неизученную находку примерить нельзя (что она делает, ещё неизвестно), а проклятие, которого
// игрок не видел, примерка не выдаёт.

import { apply } from '../core/apply.js';
import { derive } from '../core/derive.js';
import { ABILITIES, ABILITY_NAMES, DAMAGE } from '../format/dict.js';
import { signed } from './words.js';
import { el } from './tabs/parts.js';
import { dice } from './tabs/bag.js';

/** @typedef {{n: string, was: string, now: string, up: boolean}} Shift число листа: имя, было, станет, к лучшему ли */

const SPEED = /** @type {Record<string, string>} */ ({ walk: 'скорость', fly: 'полёт', swim: 'плавание', climb: 'лазание', burrow: 'копание' });
const SAVE = /** @type {Record<string, string>} */ ({ str: 'спасбросок Силы', dex: 'спасбросок Ловкости', con: 'спасбросок Телосложения', int: 'спасбросок Интеллекта', wis: 'спасбросок Мудрости', cha: 'спасбросок Харизмы' });

const NO_PROF = 'нет владения';

/** Атака этой вещью словами: «1к8 + 3 рубящий». @param {any} sheet @param {string} uid */
function hitOf(sheet, uid) {
  const a = (sheet.attacks || []).find((/** @type {any} */ x) => x.uid === uid && x.kind === 'weapon');
  return a ? { hit: a.hit, dmg: dice(a.dmg).replace(/ - /g, ' − '), t: (DAMAGE[a.t] || '').toLowerCase() } : null;
}

/**
 * Примерить вещь на место; без места — что даст настройка вещи, которая уже надета.
 * @param {any} ctx @param {string} uid @param {string} [slot] место (item.wear)
 * @returns {{shifts: Shift[], hit: string, tune: boolean, off: string[]} | null} null — примерить нельзя (отказ ядра, находка не изучена);
 *   hit — как вещь ударит с этого места; tune — заработает после настройки, числа уже с ней;
 *   off — что при этом уйдёт в сумку (uid)
 */
export function tryOn(ctx, uid, slot) {
  const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === uid);
  if (!it || it.hid) return null;
  const r = slot === undefined ? { hero: ctx.hero, no: null, events: [] } : apply(ctx.hero, { t: 'item.wear', uid, slot }, ctx.rules);
  if (r.no) return null;
  const hero = structuredClone(r.hero);
  const on = hero.bag.items.find((/** @type {any} */ x) => x.uid === uid);
  if (it.cu === undefined) delete on.cu;
  const need = !!ctx.rules.items.get(it.id)?.magic?.attune && !it.att;
  // волшебная вещь без настройки молчит: показываем, что она даст с настройкой, и говорим об этом
  const a = ctx.sheet, bare = need && slot !== undefined ? diff(a, derive(hero, ctx.rules), uid) : null;
  if (need) on.att = true;
  const b = derive(hero, ctx.rules);
  const out = diff(a, b, uid);
  const h = hitOf(b, uid);
  return {
    shifts: out, hit: h ? `попадание ${signed(h.hit)} · ${h.dmg} ${h.t}`.trim() : '',
    tune: !!bare && JSON.stringify(bare) !== JSON.stringify(out),
    off: r.events.filter((/** @type {any} */ e) => e.t === 'item.off').map((/** @type {any} */ e) => e.uid),
  };
}

/**
 * Что изменится, если вещь снять или убрать в сумку. @param {any} ctx @param {string} uid @returns {Shift[]}
 */
export function tryOff(ctx, uid) {
  const r = apply(ctx.hero, { t: 'item.off', uid }, ctx.rules);
  return r.no ? [] : diff(ctx.sheet, derive(r.hero, ctx.rules), uid);
}

/**
 * Примерка словами плитки: «1к8 + 3 рубящий · попадание +5», «КД 14 → 16», «после настройки».
 * off — что изменится и без этой вещи, раз прежняя уйдёт (tryOff): это сказано над списком один раз и на каждой плитке
 * не повторяется; если новая вещь число сохранит, плитка говорит об этом: «КД 20 как сейчас».
 * @param {ReturnType<typeof tryOn>} t @param {Shift[]} [off]
 * @returns {{words: string, dir: 'up' | 'low' | ''}}
 */
export function tryWords(t, off = []) {
  if (!t) return { words: '', dir: '' };
  const news = t.shifts.filter((s) => !off.some((o) => o.n === s.n && o.now === s.now));
  const kept = off.filter((o) => o.was && !t.shifts.some((s) => s.n === o.n));
  const say = (/** @type {Shift} */ s) => [s.n, s.was ? `${s.was} → ${s.now}` : s.now].filter(Boolean).join(' ');
  // урон первым: он главное, а при тесноте с конца отпадает меньшее
  const hit = t.hit.split(' · ').reverse().filter(Boolean);
  const bad = news.filter((s) => !s.up), good = news.filter((s) => s.up);
  // без владения вещь мешает всему герою: об этом раньше чисел, конец строки может не войти
  const no = bad.findIndex((s) => s.n === NO_PROF);
  return {
    words: [...(no >= 0 ? bad.splice(no, 1).map(say) : []), ...hit, ...good.map(say), ...kept.map((o) => `${o.n} ${o.was} как сейчас`), ...bad.map(say), t.tune ? 'после настройки' : ''].filter(Boolean).join(' · '),
    dir: no >= 0 ? 'low' : good.length && !bad.length ? 'up' : bad.length && !good.length ? 'low' : '',
  };
}

/** Чем лист b отличается от листа a. @param {any} a @param {any} b @param {string} uid вещь, которую примеряют */
function diff(a, b, uid) {
  /** @type {Shift[]} */
  const out = [];
  /** @param {string} n @param {number|undefined} was @param {number|undefined} now @param {(v: number) => string} [say] */
  const put = (n, was, now, say = String) => {
    const x = was ?? 0, y = now ?? 0;
    if (x !== y) out.push({ n, was: say(x), now: say(y), up: y > x });
  };
  put('КД', a.ac, b.ac);
  for (const k of ABILITIES) put(ABILITY_NAMES[k], a.scores[k], b.scores[k]);
  // прибавка ко всем шести сразу — одной строкой
  const d = ABILITIES.map((k) => b.saves[k].v - a.saves[k].v);
  if (d[0] && d.every((v) => v === d[0])) out.push({ n: 'все спасброски', was: '', now: signed(d[0]), up: d[0] > 0 });
  else ABILITIES.forEach((k) => put(SAVE[k], a.saves[k].v, b.saves[k].v, signed));
  for (const k of Object.keys(SPEED)) put(SPEED[k], a.speed?.[k], b.speed?.[k]);
  put('инициатива', a.init, b.init, signed);
  put('хиты', a.hp?.max, b.hp?.max);
  (b.spellcasting || []).forEach((/** @type {any} */ sc, /** @type {number} */ i) => {
    put('сложность заклинаний', a.spellcasting?.[i]?.dc, sc.dc);
    put('атака заклинанием', a.spellcasting?.[i]?.atk, sc.atk, signed);
  });
  const quiet = (/** @type {any} */ s) => s.changes.get('dis.skill-stealth', undefined, s.hpOk).length > 0;
  if (quiet(a) !== quiet(b)) out.push({ n: quiet(b) ? 'Скрытность с помехой' : 'Скрытность без помехи', was: '', now: '', up: !quiet(b) });
  if ((b.warn || []).includes(`no-prof-armor:${uid}`)) out.push({ n: NO_PROF, was: '', now: '', up: false });
  return out;
}

/**
 * Примерка строкой плашек: «КД 15 → 17 ▲». Ничего не меняется — строки нет.
 * @param {ReturnType<typeof tryOn>} t @returns {HTMLElement | null}
 */
export function tryLine(t) {
  if (!t || !t.shifts.length) return null;
  const row = el('span', 'try-row');
  for (const s of t.shifts) {
    const c = el('span', 'try-c ' + (s.up ? 'is-up' : 'is-low'));
    c.append(el('span', 'try-n', s.n));
    if (s.was) c.append(el('span', 'try-was', s.was), el('span', 'try-to', '→'));
    if (s.now) c.append(el('b', '', s.now));
    c.append(el('i', 'try-a', s.up ? '▲' : '▼'));
    row.append(c);
  }
  if (t.tune) row.append(el('span', 'try-tune', 'после настройки'));
  return row;
}
