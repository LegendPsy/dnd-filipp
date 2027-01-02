// Врождённая магия существ (сверка с правилами, часть 6): у каждого заклинания своя плитка с настоящей ценой хода
// (действие, бонусное действие, реакция), счётом «раз в день» и Сл самого существа. Имя, время, дальность, область,
// спасбросок и пояснение берутся из записи заклинания, поэтому не расходятся с тем же заклинанием у героя.
// Источник — «Бестиарий» 2014 и другие книги существ; заговор без названного уровня считается по показателю опасности
// существа, у всех здешних это первая ступень.
import { spells } from '../spells/index.js';

const BY_ID = new Map(spells.map((s) => [s.id, s]));
const AB = { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
const PER_DAY = ['', 'раз в день', 'дважды в день', 'трижды в день'];

/**
 * Кости заклинания: существо накладывает его на lvl круге (без слов — на собственном, наименьшем), заговор бросает tier костей.
 * @param {string} f @param {number} lvl @param {number} mod @param {number} tier
 */
const dice = (f, lvl, mod, tier) => f
  .replace(/\((?:(\d+)\*)?(slot|tier)([+-]\d+)?\)/g, (_, k, w, add) => String(Number(k ?? 1) * (w === 'slot' ? lvl : tier) + Number(add ?? 0)))
  .replace(/spell\.mod/g, String(mod));

/** Чем накладывает: характеристика, Сл, модификатор, компоненты; hit — бонус атаки заклинаниями; tier — ступень заговоров.
 * @typedef {{ab: 'int'|'wis'|'cha', dc: number, mod: number, comp?: string, hit?: number, tier?: number}} How */

/**
 * Плитка одного заклинания: куда её положить и сама запись; null — накладывается дольше действия, в бою плитки нет.
 * @param {string} who @param {any} s @param {How} how @param {{lvl?: number, use?: any, words: string, note?: string, quick?: boolean}} o
 */
export function plate(who, s, how, o) {
  const time = o.quick ? 'action' : s.time;
  if (!['action', 'bonus', 'reaction'].includes(time)) return null;
  const group = time === 'action' ? 'actions' : time === 'bonus' ? 'bonus' : 'reactions';
  const lvl = o.lvl ?? s.lvl;
  const words = [o.words, s.conc ? 'держит концентрацию' : '', o.note ?? s.note ?? ''].filter(Boolean);
  return {
    group,
    act: {
      id: `${who}-${s.id}`, n: s.n, cost: time, ...(s.when ? { when: s.when } : {}),
      ...(s.atk && how.hit !== undefined ? { atk: s.atk, hit: how.hit } : {}),
      ...(s.range !== undefined ? { range: s.range } : {}), ...(s.area ? { area: s.area } : {}),
      ...(s.save ? { save: { ab: s.save.ab, dc: how.dc, ...(s.save.half ? { half: true } : {}) } } : {}),
      ...(s.dmg ? { dmg: s.dmg.map((/** @type {any} */ d) => ({ d: dice(d.d, lvl, how.mod, how.tier ?? 1), t: d.t })) } : {}),
      ...(typeof s.heal === 'string' ? { heal: dice(s.heal, lvl, how.mod, how.tier ?? 1) } : {}),
      ...(o.use ? { use: o.use } : {}),
      note: words.join('; '),
    },
  };
}

/** @param {string} who @param {string} id */
const spellOf = (who, id) => {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`магия ${who}: заклинания «${id}» нет`);
  return s;
};

/**
 * Врождённые заклинания существа: что положить в его actions, bonus, reactions и traits.
 * @param {string} who id существа
 * @param {How} how чем накладывает
 * @param {Record<number, string[]>} list заклинания по числу раз в день; 0 — сколько угодно
 * @param {Record<string, string>} [note] своё пояснение вместо слов заклинания
 * @param {string[]} [quick] эти заклинания существо накладывает действием, хотя обычно они дольше
 */
export function innate(who, how, list, note = {}, quick = []) {
  /** @type {{actions: any[], bonus: any[], reactions: any[], traits: any[]}} */
  const out = { actions: [], bonus: [], reactions: [], traits: [] };
  /** Накладываются дольше действия: в бою плитки у них нет. @type {string[]} */
  const slow = [];
  for (const [per, ids] of Object.entries(list)) {
    const n = Number(per);
    const often = n ? PER_DAY[n] : 'сколько угодно раз';
    for (const id of ids) {
      const s = spellOf(who, id);
      const p = plate(who, s, how, { words: `врождённая магия, ${often}`, note: note[id], quick: quick.includes(id), ...(n ? { use: { n, on: 'long' } } : {}) });
      if (p) out[/** @type {'actions'|'bonus'|'reactions'} */ (p.group)].push(p.act);
      else slow.push(`«${s.n}» (${often})`);
    }
  }
  out.traits.push({
    id: `${who}-innate`, n: 'Врождённая магия',
    note: `накладывает без ячеек (${AB[how.ab]}, Сл ${how.dc}, ${how.comp ?? 'без материальных компонентов'}): заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
  });
  return out;
}

/**
 * Заклинатель с ячейками (маг, жрец, арканалот): те же плитки, а ячейки общие на круг, их счёт на словах.
 * @param {string} who @param {How & {lvl: number, pact?: boolean}} how lvl — уровень заклинателя; pact — ячейки договора: все
 *   одного круга и возвращаются после короткого отдыха
 * @param {Record<number, {n?: number, ids: string[]}>} list по кругам: сколько ячеек и какие заклинания; 0 — заговоры
 * @param {Record<string, string>} [note]
 */
export function caster(who, how, list, note = {}) {
  /** @type {{actions: any[], bonus: any[], reactions: any[], traits: any[]}} */
  const out = { actions: [], bonus: [], reactions: [], traits: [] };
  /** @type {string[]} */
  const slow = [];
  /** @type {string[]} */
  const slots = [];
  const by = { ...how, tier: how.lvl >= 17 ? 4 : how.lvl >= 11 ? 3 : how.lvl >= 5 ? 2 : 1 };
  for (const [lv, row] of Object.entries(list)) {
    const lvl = Number(lv);
    if (lvl) slots.push(`${lvl} круга ${row.n}`);
    for (const id of row.ids) {
      const s = spellOf(who, id);
      const p = plate(who, s, by, { lvl, words: lvl ? `ячейка ${lvl} круга` : 'заговор', note: note[id] });
      if (p) out[/** @type {'actions'|'bonus'|'reactions'} */ (p.group)].push(p.act);
      else slow.push(`«${s.n}»`);
    }
  }
  out.traits.push({
    id: `${who}-casts`, n: 'Заклинания',
    note: `заклинатель ${how.lvl} уровня (${AB[how.ab]}, Сл ${how.dc}); ячейки: ${slots.join(', ')}, счёт за вами, возвращаются после ${how.pact ? 'короткого' : 'продолжительного'} отдыха; заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
  });
  return out;
}
