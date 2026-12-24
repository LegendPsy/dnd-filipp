// Врождённая магия существ (сверка с правилами, часть 6): у каждого заклинания своя плитка с настоящей ценой хода
// (действие, бонусное действие, реакция), счётом «раз в день» и Сл самого существа. Имя, время, дальность, область,
// спасбросок и пояснение берутся из записи заклинания, поэтому не расходятся с тем же заклинанием у героя.
// Источник — «Бестиарий» 2014 и другие книги существ; заговор без названного уровня считается по показателю опасности
// существа, у всех здешних это первая ступень.
import { spells } from '../spells/index.js';

const BY_ID = new Map(spells.map((s) => [s.id, s]));
const AB = { int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' };
const PER_DAY = ['', 'раз в день', 'дважды в день', 'трижды в день'];

/** Кости заклинания на его собственном круге: существо накладывает его наименьшим. @param {string} f @param {any} s @param {number} mod */
const dice = (f, s, mod) => f.replace(/\(slot\)/g, String(s.lvl)).replace(/\(tier\)/g, '1').replace(/spell\.mod/g, String(mod));

/**
 * Врождённые заклинания существа: что положить в его actions, bonus, reactions и traits.
 * @param {string} who id существа
 * @param {{ab: 'int'|'wis'|'cha', dc: number, mod: number, comp?: string}} how чем накладывает, Сл, модификатор, какие компоненты нужны
 * @param {Record<number, string[]>} list заклинания по числу раз в день; 0 — сколько угодно
 * @param {Record<string, string>} [note] своё пояснение вместо слов заклинания
 */
export function innate(who, how, list, note = {}) {
  /** @type {{actions: any[], bonus: any[], reactions: any[], traits: any[]}} */
  const out = { actions: [], bonus: [], reactions: [], traits: [] };
  /** Накладываются дольше действия: в бою плитки у них нет. @type {string[]} */
  const slow = [];
  for (const [per, ids] of Object.entries(list)) {
    const n = Number(per);
    for (const id of ids) {
      const s = BY_ID.get(id);
      if (!s) throw new Error(`врождённая магия ${who}: заклинания «${id}» нет`);
      const often = n ? PER_DAY[n] : 'сколько угодно раз';
      if (!['action', 'bonus', 'reaction'].includes(s.time)) { slow.push(`«${s.n}» (${often})`); continue; }
      const group = s.time === 'action' ? 'actions' : s.time === 'bonus' ? 'bonus' : 'reactions';
      const words = [`врождённая магия, ${often}`, s.conc ? 'держит концентрацию' : '', note[id] ?? s.note ?? ''].filter(Boolean);
      out[group].push({
        id: `${who}-${id}`, n: s.n, cost: s.time, ...(s.when ? { when: s.when } : {}),
        ...(s.range !== undefined ? { range: s.range } : {}), ...(s.area ? { area: s.area } : {}),
        ...(s.save ? { save: { ab: s.save.ab, dc: how.dc, ...(s.save.half ? { half: true } : {}) } } : {}),
        ...(s.dmg ? { dmg: s.dmg.map((/** @type {any} */ d) => ({ d: dice(d.d, s, how.mod), t: d.t })) } : {}),
        ...(typeof s.heal === 'string' ? { heal: dice(s.heal, s, how.mod) } : {}),
        ...(n ? { use: { n, on: 'long' } } : {}),
        note: words.join('; '),
      });
    }
  }
  out.traits.push({
    id: `${who}-innate`, n: 'Врождённая магия',
    note: `накладывает без ячеек (${AB[how.ab]}, Сл ${how.dc}, ${how.comp ?? 'без материальных компонентов'}): заклинания стоят плитками среди его действий${slow.length ? `; дольше действия, поэтому вне боя: ${slow.join(', ')}` : ''}`,
  });
  return out;
}
