// Третий набор живых эффектов: девятнадцать своих механик классов.
import { omenHero, sorcHero, starDruid, runeHero, surgeBarbarian, shadeHero, forgeHero, shelfHero, armorHero, gunHero } from './feature-heroes.js';

const use = (/** @type {string} */ act, o = {}) => ({ t: 'use', act, ...o }), end = (/** @type {string} */ id) => ({ t: 'act.end', id });
const mode = (/** @type {string} */ m, /** @type {string} */ opt) => ({ t: 'mode.set', mode: m, opt }), rune = (/** @type {string} */ uid) => ({ t: 'rune.set', id: 'fire-rune', uid });
const moon = (/** @type {number} */ n, /** @type {string} */ phase) => () => sorcHero(n, 'lunar-sorcery', 3, phase), stars = () => starDruid(10), noSign = () => starDruid(10, '');
const giant = () => runeHero(20), carver = () => runeHero(7), forge = () => forgeHero(), store = () => forgeHero(20), gun = () => gunHero();
/** Тот же рыцарь рун, но с руной мороза вместо облачной. */
const frost = () => { const h = /** @type {any} */ (runeHero(20)); for (const l of h.build.lv) if (l.picks?.runes?.includes('cloud-rune')) l.picks.runes = ['frost-rune']; return h; };
/** Всплеск уже выпал, осталось взять исход. @param {string[]} rows */
const wild = (rows) => () => {
  const h = /** @type {any} */ (surgeBarbarian());
  h.state.act.push({ id: 'barbarian-wild-surge', src: 'act', opts: { rows } });
  h.state.res = { ...h.state.res, 'barbarian-wild-surge': 1 };
  return h;
};
const shelf = (/** @type {string[]} */ ...rows) => () => shelfHero(6, [...rows, 'elixir-healing']), three = shelf('elixir-flight', 'elixir-swiftness');
const drink = (/** @type {string} */ id, o = {}) => use(id, { opts: { self: true, ...o } }), give = (o = {}) => ({ t: 'elixir.give', row: 'elixir-flight', ...o });
const cannon = (/** @type {string} */ k, o = {}) => use('eldritch-cannon', { opts: { pick: { 'cannon-kind': `cannon-${k}` }, ...o } });
const caught = use('mantle-of-whispers-capture', { opts: { name: 'Капитан стражи' } }), blade = use('infuse-enhanced-weapon', { opts: { uid: 'i0' } }), web = { t: 'store.set', spell: 'web', uid: 'i0' };

/** @type {import('./live.js').Play[]} */
export const OWN = [
  ['fate.mine', () => omenHero(), 'fight', [], [use('portent-self', { opts: { v: 17 } })]],
  ['fate.yours', () => omenHero(), 'fight', [], [use('portent', { opts: { v: 4 } })]],
  ['fate.back', () => omenHero(), 'fight', [use('portent-self', { opts: { v: 17 } })], [end('portent-self')]],
  ['fate.moon', moon(10, ''), 'fight', [], [mode('lunar-phase', 'crescent')]],
  ['fate.moon', moon(10, 'new'), 'fight', [], [mode('lunar-phase', 'full')]],
  ['fate.moon', moon(10, 'full'), 'fight', [], [mode('lunar-phase', 'new')]],
  ['fate.light', moon(18, 'full'), 'fight', [], [use('lunar-empowerment-light')]],
  ['fate.swap', stars, 'fight', [use('starry-form-archer')], [use('twinkling-dragon')]],
  ['fate.swap', stars, 'fight', [use('starry-form-archer')], [use('starry-form-chalice')]],
  ['fate.fall', stars, 'fight', [use('starry-form-chalice')], [end('starry-form-chalice')]],
  ...['weal', 'woe'].map((x) => /** @type {import('./live.js').Play} */ (['fate.sign', noSign, 'fight', [], [mode('cosmic-omen', x)]])),
  ...['stone', 'hill', 'cloud', 'storm'].map((x) => /** @type {import('./live.js').Play} */ (['rune.wake', giant, 'fight', [], [use(`${x}-rune`)]])),
  ['rune.wake', frost, 'fight', [], [use('frost-rune')]],
  ['rune.off', giant, 'fight', [use('hill-rune')], [end('hill-rune')]],
  ['rune.set', carver, 'fight', [], [rune('k4')]],
  ['rune.set', carver, 'fight', [], [rune('k2')]],
  ...[6, 7, 5].map((n) => /** @type {import('./live.js').Play} */ (['wild.surge', wild([`barb-surge-${n}`, 'barb-surge-1']), 'fight', [], [{ t: 'row.pick', act: 'barbarian-wild-surge', row: `barb-surge-${n}` }]])),
  ...[2, 4].map((n) => /** @type {import('./live.js').Play} */ (['wild.surge', wild([`barb-surge-${n}`]), 'fight', [], [use(`barb-surge-${n}`)]])),
  ['shade.catch', () => shadeHero(), 'fight', [], [caught]],
  ['shade.wear', () => shadeHero(), 'fight', [caught], [use('mantle-of-whispers')]],
  ['shade.off', () => shadeHero(), 'fight', [caught, use('mantle-of-whispers')], [end('mantle-of-whispers')]],
  ['maker.infuse', forge, 'fight', [], [blade]],
  ['maker.infuse', forge, 'gear', [], [use('infuse-enhanced-defense', { opts: { uid: 'i1' } })]],
  ['maker.free', forge, 'fight', [blade], [end('infuse-enhanced-weapon')]],
  ['maker.copy', forge, 'bag', [], [use('infuse-replicate-bag-of-holding')]],
  ['maker.store', store, 'fight', [], [web]],
  ['maker.unstore', store, 'fight', [web], [{ t: 'store.set' }]],
  ...['swiftness', 'resilience', 'boldness', 'flight', 'transformation'].map((x) => /** @type {import('./live.js').Play} */ (['potion.drink', shelf(`elixir-${x}`), 'fight', [], [drink(`elixir-${x}`, x === 'transformation' ? { way: 'look' } : {})]])),
  ['potion.treat', three, 'fight', [], [use('elixir-flight', { opts: { self: false } })]],
  ['potion.give', three, 'fight', [], [give()]],
  ['potion.back', three, 'fight', [give()], [give({ back: true })]],
  ['potion.brew', shelf(), 'fight', [], [use('experimental-elixir-slot', { opts: { slot: 1, row: 'elixir-resilience' } })]],
  ['suit.on', () => armorHero(6, false), 'fight', [], [use('arcane-armor')]],
  ['suit.off', () => armorHero(), 'fight', [], [end('arcane-armor')]],
  ['suit.model', () => armorHero(), 'fight', [], [mode('armor-model', 'infiltrator')]],
  ['suit.model', () => armorHero(6, true, 'infiltrator'), 'fight', [], [mode('armor-model', 'guardian')]],
  ...['flamethrower', 'force-ballista', 'protector'].map((x) => /** @type {import('./live.js').Play} */ (['gun.on', gun, 'fight', [], [cannon(x)]])),
  ['gun.on', () => gunHero(15), 'fight', [cannon('flamethrower')], [cannon('protector', { alt: true, slot: 1 })]],
  ['gun.on', gun, 'summon', [], [cannon('force-ballista')]],
  ['gun.off', gun, 'summon', [cannon('force-ballista')], (h) => [{ t: 'summon.end', act: true, uid: h.state.sum[0].uid }]],
];
