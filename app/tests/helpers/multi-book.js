// Книга о втором классе: таблицы выписаны заново и с данными приложения не связаны. Общее для правил 2014 и 2024 года
// (tests/core/multiclass.test.js, tests/rules/base-24.test.js): отличается одно — паладин и следопыт 2024 года колдуют с 1 уровня и в
// общей таблице ячеек идут половиной ВВЕРХ.
import { derive } from '../../engine/core/derive.js';
import { checkHero } from '../../engine/format/hero.js';
import { mixHero } from './new-hero.js';

// ——— книга ———
export const HD = /** @type {Record<string, number>} */ ({ barbarian: 12, fighter: 10, paladin: 10, ranger: 10, bard: 8, cleric: 8, druid: 8, monk: 8, rogue: 8, warlock: 8, artificer: 8, sorcerer: 6, wizard: 6 });
const SAVES = /** @type {Record<string, string[]>} */ ({ barbarian: ['str', 'con'], bard: ['dex', 'cha'], cleric: ['wis', 'cha'], druid: ['int', 'wis'], fighter: ['str', 'con'], monk: ['str', 'dex'], paladin: ['wis', 'cha'], ranger: ['str', 'dex'], rogue: ['dex', 'int'], sorcerer: ['con', 'cha'], warlock: ['wis', 'cha'], wizard: ['int', 'wis'], artificer: ['con', 'int'] });
/** Чем колдует класс. */
const AB = /** @type {Record<string, string>} */ ({ bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int', artificer: 'int', fighter: 'int', rogue: 'int' });
/** Ячейки заклинателя по уровню (таблица «Multiclass Spellcaster»). */
const SLOTS = ['2', '3', '42', '43', '432', '433', '4331', '4332', '43331', '43332', '433321', '433321', '4333211', '4333211', '43332111', '43332111', '433321111', '433331111', '433332111', '433332211'].map((x) => [...x].map(Number));
/** Ячейки договора: сколько и какого круга. */
const PACT = [[1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5]];
/** Что даёт класс, взятый вторым: доспехи и оружие (таблица «Multiclassing Proficiencies»; изобретатель — «Котёл Таши»). */
const GIVES = /** @type {Record<string, {armor?: string[], weapons?: string[]}>} */ ({
  barbarian: { armor: ['shield'], weapons: ['simple', 'martial'] }, bard: { armor: ['light'] }, cleric: { armor: ['light', 'medium', 'shield'] },
  druid: { armor: ['light', 'medium', 'shield'] }, fighter: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] },
  monk: { weapons: ['simple', 'shortsword'] }, paladin: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] },
  ranger: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] }, rogue: { armor: ['light'] }, sorcerer: {},
  warlock: { armor: ['light'], weapons: ['simple'] }, wizard: {}, artificer: { armor: ['light', 'medium', 'shield'] },
});
export const CLS = Object.keys(HD);
/** Доля уровня класса в общей таблице: 1, половина вниз, треть вниз; у изобретателя — половина вверх. @param {string} c @param {string|undefined} sub @param {number} n */
const part = (c, sub, n) => (['bard', 'cleric', 'druid', 'sorcerer', 'wizard'].includes(c) ? ['full', n]
  : c === 'paladin' || c === 'ranger' ? n >= 2 ? ['half', Math.floor(n / 2)] : null
    : c === 'artificer' ? ['half-up', Math.ceil(n / 2)]
      : sub === 'eldritch-knight' || sub === 'arcane-trickster' ? n >= 3 ? ['third', Math.floor(n / 3)] : null : null);

/**
 * Сверка героя нескольких классов с книгой.
 * @param {{R: any, L: any, C?: any, edition?: string, late?: boolean}} o C — создание за этим столом, late — паладин и следопыт половиной вверх
 * @returns {(plan: [string, number][]) => string[]} расхождения словами
 */
export function multiBook({ R, L, C, edition, late }) {
  const D = (/** @type {any} */ h) => derive(h, R);
  /** @param {Record<string, number>} lv @param {Record<string, string>} subs */
  function bookSlots(lv, subs) {
    const from = Object.entries(lv).map(([c, n]) => ({ n, p: late && (c === 'paladin' || c === 'ranger') ? ['half-up', Math.ceil(n / 2)] : part(c, subs[c], n) })).filter((x) => x.p);
    if (!from.length) return [];
    // заклинателем делает один класс: его собственная таблица (у половинных и третных — вверх)
    const one = from.length === 1 ? { full: 1, half: 2, 'half-up': 2, third: 3 }[/** @type {'full'} */ (from[0].p?.[0])] : 0;
    return SLOTS[(one ? Math.ceil(from[0].n / one) : from.reduce((s, x) => s + Number(x.p?.[1]), 0)) - 1] || [];
  }
  /** Атак за действие «Атака» (умения не складываются). @param {string} c @param {string|undefined} sub @param {number} n */
  const hits = (c, sub, n) => (c === 'fighter' ? 1 + Number(n >= 5) + Number(n >= 11) + Number(n >= 20)
    : ['barbarian', 'monk', 'paladin', 'ranger'].includes(c) || ['armorer', 'battle-smith'].includes(String(sub)) ? 1 + Number(n >= 5)
      : ['valor', 'swords', 'bladesinging'].includes(String(sub)) ? 1 + Number(n >= 6) : 1);

  return (plan) => {
    const h = mixHero(L, plan, { C, edition }), s = D(h);
    const tag = plan.map(([id, n]) => `${id} ${n}`).join(' + ');
    /** @type {string[]} */
    const bad = [];
    const eq = (/** @type {string} */ what, /** @type {any} */ book, /** @type {any} */ sheet) => { if (JSON.stringify(book) !== JSON.stringify(sheet)) bad.push(`${tag}: ${what} по книге ${JSON.stringify(book)}, в листе ${JSON.stringify(sheet)}`); };
    eq('запись', [], checkHero(h, R).slice(0, 1));
    /** @type {Record<string, number>} */
    const lv = {};
    /** @type {Record<string, string>} */
    const subs = {};
    for (const [id, n] of plan) {
      const c = R.subclasses.get(id).cls;
      lv[c] = (lv[c] || 0) + n;
      if (lv[c] >= R.classes.get(c).sub.at) subs[c] = id;
    }
    const first = R.subclasses.get(plan[0][0]).cls, all = plan.reduce((a, [, n]) => a + n, 0), pb = 2 + Math.floor((all - 1) / 4);
    eq('бонус мастерства', pb, s.pb);
    eq('хиты', Object.entries(lv).reduce((a, [c, n]) => a + n * (HD[c] / 2 + 1 + s.mod.con), HD[first] / 2 - 1) + (subs.sorcerer === 'draconic-bloodline' ? lv.sorcerer : 0), s.hp.max);
    /** @type {Record<string, number>} */
    const hd = {};
    for (const [c, n] of Object.entries(lv)) hd[HD[c]] = (hd[HD[c]] || 0) + n;
    eq('кости хитов', hd, Object.fromEntries(Object.entries(s.hd).map(([d, x]) => [d, /** @type {any} */ (x).max])));
    eq('спасброски', [...SAVES[first]].sort(), [...new Set(s.prof.saves)].sort());
    eq('ячейки', bookSlots(lv, subs), s.slots.map((/** @type {any} */ x) => x.max));
    eq('договор', lv.warlock ? PACT[lv.warlock - 1] : null, s.pact ? [s.pact.n, s.pact.lvl] : null);
    eq('атак', Math.max(...Object.entries(lv).map(([c, n]) => hits(c, subs[c], n))), s.attacksPerAction);
    for (const x of s.spellcasting) eq(`колдовство (${x.cls})`, [AB[x.cls], 8 + pb + s.mod[AB[x.cls]], pb + s.mod[AB[x.cls]]], [x.ab, x.dc, x.atk]);
    for (const c of Object.keys(lv)) if (c !== first) for (const k of /** @type {['armor', 'weapons']} */ (['armor', 'weapons'])) for (const x of GIVES[c][k] || []) {
      // «воинское» включает в себя отдельное оружие, «простое» — тоже
      if (!s.prof[k].includes(x) && !(x === 'shortsword' && s.prof.weapons.includes('martial'))) bad.push(`${tag}: ${c} вторым даёт ${x}, в листе нет`);
    }
    return bad;
  };
}
