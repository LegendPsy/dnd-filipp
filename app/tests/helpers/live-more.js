// Второй набор живых эффектов: что прошло и закончилось, общие действия, вещи, запас заклинаний, призванные.
import { rageHero, wardHero } from './feature-heroes.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { PALADIN, FAMILIAR } from '../../stand/sheet/companions.js';
import { DRUID14 } from '../../samples/druid14.js';
import { WIZ20 } from '../../samples/wiz20.js';

const lira = () => FIXTURE.hero, druid = () => DRUID14, wiz = () => WIZ20, ward = () => wardHero(20), horse = () => PALADIN, owl = () => FAMILIAR;
const use = (/** @type {string} */ act, o = {}) => ({ t: 'use', act, ...o }), hit = (/** @type {number} */ n) => ({ t: 'hp.damage', n });
const it = (/** @type {any} */ h, k = 1) => h.bag.items.at(-k).uid, pal = (/** @type {any} */ h) => h.state.sum[0].uid, act = (/** @type {any} */ h) => h.state.act.at(-1).id;
const bears = { t: 'cast', spell: 'conjure-animals', slot: 3, opts: { creature: 'brown-bear' } }, armor = { t: 'cast', spell: 'mage-armor', slot: 1, opts: { self: true } };
const FIGHT = [{ t: 'fight.start' }, { t: 'turn.start' }], READY = { t: 'ready', what: 'move', when: 'враг откроет дверь' };
const add = (/** @type {string} */ id) => ({ t: 'item.add', id });
/** @param {string[]} ids @param {(id: string) => any} f @returns {any[]} */
const each = (ids, f) => ids.map(f);

/** @type {import('./live.js').Play[]} */
export const MORE = [
  ...each(['blinded', 'charmed', 'deafened', 'frightened', 'grappled', 'incapacitated', 'invisible', 'paralyzed', 'petrified', 'poisoned', 'prone', 'restrained', 'stunned'],
    (id) => ['cond.off', lira, 'fight', [{ t: 'cond.on', id }], [{ t: 'cond.off', id }]]),
  ['cond.off', lira, 'fight', [{ t: 'exh.set', n: 2 }], [{ t: 'exh.set', n: 1 }]],
  ['cond.wake', lira, 'fight', [{ t: 'cond.on', id: 'unconscious' }], [{ t: 'cond.off', id: 'unconscious' }]],
  ...each(['dodge', 'dash', 'disengage', 'help', 'cover-half', 'cover-three'], (id) => ['basic', lira, 'fight', [], [use(id)]]),
  ['basic', lira, 'fight', [use('cover-half')], [{ t: 'act.end', id: 'cover-half' }]],
  ['basic', lira, 'fight', FIGHT, [READY]],
  ['basic', lira, 'fight', [...FIGHT, READY], [{ t: 'ready.go' }]],
  ['over.rage', rageHero, 'fight', [use('rage')], [{ t: 'act.leave', id: 'rage' }]],
  ['over.laid', lira, 'fight', [{ t: 'eff.add', spell: 'bless' }], (h) => [{ t: 'act.end', id: act(h) }]],
  ['over.laid', lira, 'fight', [{ t: 'eff.add', spell: 'bane' }], (h) => [{ t: 'act.end', id: act(h) }]],
  ['over.act', ward, 'fight', [armor], [{ t: 'act.end', id: 'mage-armor' }]],
  ['over.ward', ward, 'fight', [armor], [hit(12)]],
  ['over.ward', ward, 'fight', [armor, hit(30)], [hit(30)]],
  ['over.temp', lira, 'fight', [{ t: 'hp.temp', n: 12 }], [hit(5)]],
  ['life.stable', lira, 'fight', [hit(20), hit(20)], [{ t: 'death.stable' }]],
  ['life.dead', lira, 'fight', [hit(20)], [hit(90)]],
  ['life.revive', lira, 'fight', [hit(20), hit(90)], [{ t: 'death.revive', n: 1 }]],
  ['life.ill', lira, 'fight', [], [{ t: 'ill.on', n: 'Болотная лихорадка' }]],
  ['life.well', lira, 'fight', [{ t: 'ill.on', n: 'Болотная лихорадка' }], [{ t: 'ill.off', n: 'Болотная лихорадка' }]],
  ['spells.slot', wiz, 'fight', [{ t: 'slot.set', lvl: 2, used: 2 }], [{ t: 'slot.set', lvl: 2, used: 0 }]],
  ['spells.slot', wiz, 'fight', [{ t: 'slot.set', lvl: 2, used: 2 }, { t: 'slot.set', lvl: 1, used: 2 }, { t: 'rest.short' }], [use('arcane-recovery', { opts: { slots: [1, 2] } })]],
  ['spells.prep', druid, 'fight', [{ t: 'rest.long' }], (h) => [{ t: 'prep.set', prep: { ...h.state.prep, druid: [...h.state.prep.druid.slice(2), 'longstrider', 'thunderwave'] } }]],
  ['spells.book', wiz, 'fight', [], [{ t: 'book.copy', spell: 'fortunes-favor', cls: 'wizard', free: true }]],
  ['goods.spark', lira, 'bag', [add('wand-of-magic-missiles')], (h) => [{ t: 'item.charges', uid: it(h), n: 1 }]],
  ['goods.charge', lira, 'bag', [add('wand-of-magic-missiles'), (/** @type {any} */ h) => ({ t: 'item.charges', uid: it(h), n: 3 })], (h) => [{ t: 'item.charges', uid: it(h), n: -1 }]],
  ['goods.curse', lira, 'bag', [add('cloak-of-protection')], (h) => [{ t: 'item.curse', uid: it(h) }]],
  ['goods.uncurse', lira, 'bag', [add('cloak-of-protection'), (/** @type {any} */ h) => ({ t: 'item.curse', uid: it(h) })], (h) => [{ t: 'item.uncurse', uid: it(h), how: 'spell' }]],
  ['goods.study', lira, 'bag', [{ t: 'item.add', name: 'Странное кольцо' }], (h) => [{ t: 'item.study', uid: it(h), how: 'rest', as: 'ring-of-protection' }]],
  ['goods.sell', lira, 'bag', [add('longsword')], (h) => [{ t: 'item.sell', uid: it(h), n: 1 }]],
  ['goods.unpack', lira, 'bag', [add('explorers-pack')], (h) => [{ t: 'item.unpack', uid: h.bag.items.find((/** @type {any} */ x) => x.id === 'explorers-pack').uid }]],
  ['goods.put', lira, 'bag', [add('backpack'), add('hempen-rope')], (h) => [{ t: 'item.put', uid: it(h), into: it(h, 2) }]],
  ['goods.take', lira, 'bag', [add('backpack'), add('hempen-rope'), (/** @type {any} */ h) => ({ t: 'item.put', uid: it(h), into: it(h, 2) })], (h) => [{ t: 'item.put', uid: it(h) }]],
  ['goods.spend', lira, 'bag', [{ t: 'item.add', id: 'torch', n: 5 }], (h) => [{ t: 'item.n', uid: it(h), n: 4 }]],
  ['goods.unattune', lira, 'gear', [add('cloak-of-protection'), (/** @type {any} */ h) => ({ t: 'item.attune', uid: it(h), on: true })], (h) => [{ t: 'item.attune', uid: it(h), on: false }]],
  ['goods.scribe', wiz, 'bag', [add('spell-scroll-1st-level')], (h) => [{ t: 'item.write', uid: it(h), spell: 'shield' }]],
  ['pals.hurt', druid, 'summon', [bears], (h) => [{ t: 'summon.hurt', uid: pal(h), n: 9 }]],
  ['pals.hurt', druid, 'summon', [bears], (h) => [{ t: 'summon.hurt', uid: h.state.sum[1].uid, n: 9 }]],
  ['pals.heal', druid, 'summon', [bears, (/** @type {any} */ h) => ({ t: 'summon.hurt', uid: pal(h), n: 20 })], (h) => [{ t: 'summon.heal', uid: pal(h), n: 12 }]],
  ['pals.down', druid, 'summon', [bears], (h) => [{ t: 'summon.hurt', uid: pal(h), n: 90 }]],
  ['pals.ride', horse, 'summon', [], (h) => [{ t: 'summon.ride', uid: pal(h) }]],
  ['pals.off', horse, 'summon', [(/** @type {any} */ h) => ({ t: 'summon.ride', uid: pal(h) })], (h) => [{ t: 'summon.ride', uid: pal(h), off: true }]],
  ['pals.away', owl, 'summon', [], (h) => [{ t: 'summon.away', uid: pal(h) }]],
  ['pals.back', owl, 'summon', [(/** @type {any} */ h) => ({ t: 'summon.away', uid: pal(h) })], (h) => [{ t: 'summon.away', uid: pal(h), off: true }]],
];
