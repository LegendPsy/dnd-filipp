// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b.js
import { arcaneHand, conjureElemental, danseMacabre, infernalCalling, raiseDead, reincarnate, summonCelestial } from './spells5b-call.js';
import { antilifeShell, circleOfPower, dawn, dispelEvilAndGood, hallow, maelstrom, passwall, spelljammingHelm, transmuteRock } from './spells5b-ward.js';
import { banishingSmite, commune, contactMad, contactPlane, contagion, holyWeapon, legendLore, modifyMemory, swiftQuiver, telepathicBond, temporalShunt } from './spells5b-mind.js';
import { calmHold } from './guests2.js';
export const HOLDS = {
    'antilife-shell': antilifeShell, 'circle-of-power': circleOfPower, dawn, maelstrom, 'dispel-evil-and-good': dispelEvilAndGood, 'conjure-elemental': conjureElemental, 'danse-macabre': danseMacabre,
    'infernal-calling': calmHold(infernalCalling, 2280, 1.3), 'bigbys-hand': arcaneHand, 'summon-celestial': summonCelestial, 'modify-memory': modifyMemory, 'swift-quiver': swiftQuiver, 'holy-weapon': holyWeapon, 'banishing-smite': banishingSmite,
};
export const WAYS = {
    hallow: [hallow, 2700], 'transmute-rock': [transmuteRock, 3200], passwall: [passwall, 2440], 'create-spelljamming-helm': [spelljammingHelm, 2740], 'raise-dead': [raiseDead, 2940], reincarnate: [reincarnate, 3020],
    'legend-lore': [legendLore, 2860], 'contact-other-plane': [contactPlane, 2720], 'contact-other-plane-mad': [contactMad, 2060], contagion: [contagion, 2560], 'rarys-telepathic-bond': [telepathicBond, 2700], commune: [commune, 2760],
    'temporal-shunt': [temporalShunt, 2440],
};
export const AFTER = ['contagion'];
