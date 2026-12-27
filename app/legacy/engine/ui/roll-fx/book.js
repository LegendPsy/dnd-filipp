// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/book.js
import { PART_BOOK } from '../live/parts/rolls.js';
export const BOOK = {
    ...PART_BOOK,
    'fire-bolt': ['bolt', { pow: 1.05 }], 'produce-flame': ['bolt', { pow: .8 }], 'create-bonfire': ['pillar', { w: 30, held: 760 }], 'scorching-ray': ['ray'], 'hellish-rebuke': ['pillar', { w: 30 }],
    'burning-hands': ['cone', { wide: .62 }], 'aganazzars-scorcher': ['line', { w: 20 }], fireball: ['burst', { r: 150 }], 'heat-metal': ['heat'], 'wall-of-fire': ['wall'], immolation: ['pillar', { w: 44, held: 700 }],
    'flame-strike': ['column', { w: 40, held: 320 }], 'fire-storm': ['rain', { size: 1.15, small: 34, bits: 'fire' }], 'incendiary-cloud': ['cloud', { pow: 1.2 }], 'meteor-swarm': ['rain', { size: 1.7, small: 40, bits: 'blunt', m: 'fire' }],
    frostbite: ['freeze'], 'ray-of-frost': ['ray', { w: 8 }], 'ice-knife': ['knife'], 'frost-fingers': ['cone', { wide: .6 }], 'rimes-binding-ice': ['cone', { wide: .5, bind: 1 }], 'snillocs-snowball-swarm': ['rain', { size: .9, small: 40, bits: 'cold' }],
    'cone-of-cold': ['cone', { wide: .5, pow: 1.4 }], 'ice-storm': ['rain', { size: 1.1, small: 60, bits: 'cold', m: 'cold' }], 'otilukes-freezing-sphere': ['burst', { r: 170 }], 'wall-of-ice': ['wall'],
    'shocking-grasp': ['touch'], 'lightning-lure': ['whip', { pull: 1 }], 'witch-bolt': ['tether'], 'lightning-bolt': ['line'], 'call-lightning': ['strike'], 'chain-lightning': ['chain'],
    'acid-splash': ['bolt'], 'primal-savagery': ['touch'], 'melfs-acid-arrow': ['arrow', { wood: '#a9d23c', quill: '#e4ff8e', quill2: '#7fa526' }], 'vitriolic-sphere': ['burst', { r: 130 }], 'poison-spray': ['cone', { wide: .42 }], 'ray-of-sickness': ['ray', { w: 8 }], cloudkill: ['cloud', { pow: 1.3 }], infestation: ['swarm', { kind: 'fly', n: 26 }],
    thunderclap: ['burst', { r: 90 }], thunderwave: ['wave'], shatter: ['burst', { r: 120 }], 'thunder-step': ['burst', { r: 130 }], 'storm-of-vengeance': ['strike', { m: 'snd' }], 'destructive-wave': ['wave'],
    catapult: ['big'], 'earth-tremor': ['quake'], 'maximilians-earthen-grasp': ['grip', { c: ['#8a7762', '#d8c6a8', '#3a2f26'] }], 'tidal-wave': ['wave', { m: 'water' }], tsunami: ['wave', { m: 'water', pow: 1.4 }], 'erupting-earth': ['quake', { up: 1 }], 'wind-wall': ['twist', { flat: 1 }], 'conjure-barrage': ['volley', { cone: 1 }], 'conjure-volley': ['volley'], 'evards-black-tentacles': ['grip'],
    'storm-sphere': ['twist'], maelstrom: ['twist', { m: 'water' }], whirlwind: ['twist', { pow: 1.4 }],
    'sword-burst': ['blades'], 'eldritch-blast': ['ray', { w: 8 }], 'magic-missile': ['dart'], 'jims-magic-missile': ['dart'], 'magnify-gravity': ['sink'], 'spray-of-cards': ['cards'], 'spiritual-weapon': ['saber'], 'pulse-wave': ['wave'], 'gravity-sinkhole': ['sink', { pow: 1.3 }], 'steel-wind-strike': ['saber', { fast: 1 }], disintegrate: ['ray', { w: 15, m: 'acid', core: '226, 255, 196', dust: 1 }], 'gravity-fissure': ['line', { w: 26 }], 'draconic-transformation': ['cone', { pow: 1.3 }], 'mordenkainens-sword': ['saber', { big: 1 }], 'dark-star': ['sink', { pow: 1.6 }], 'blade-of-disaster': ['saber', { big: 1, rift: 1 }],
    'chill-touch': ['hand'], 'toll-the-dead': ['bell'], 'sapping-sting': ['sink', { pow: .7, small: 1 }], 'arms-of-hadar': ['grip'], 'inflict-wounds': ['touch'], 'vampiric-touch': ['touch', { drain: 1 }], blight: ['wither'], 'wither-and-bloom': ['wither', { bloom: 1 }], 'negative-energy-flood': ['ray', { w: 15 }], 'circle-of-death': ['burst', { r: 190 }], harm: ['wither', { pow: 1.2 }], 'finger-of-death': ['ray', { w: 7 }], 'abi-dalzims-horrid-wilting': ['wither', { pow: 1.3, dry: 1 }], 'time-ravage': ['wither', { pow: 1.4, dry: 1 }],
    'sacred-flame': ['column', { w: 20, held: 200 }], 'word-of-radiance': ['burst', { r: 100 }], moonbeam: ['column', { w: 40, held: 620, boom: 0, ink: 'moon' }], 'spirit-guardians': ['spirits'], 'sickening-radiance': ['cloud', { ink: 'sick' }], 'wall-of-light': ['wall'], dawn: ['column', { w: 70, held: 560 }], sunbeam: ['line', { w: 30 }], forbiddance: ['burst', { r: 140 }], sunburst: ['burst', { r: 210 }],
    'mind-sliver': ['mind', { needle: 1 }], 'vicious-mockery': ['mind', { mock: 1 }], 'dissonant-whispers': ['mind', { whisper: 1 }], 'mind-spike': ['mind', { needle: 1, pow: 1.1 }], 'tashas-mind-whip': ['whip', { m: 'psy' }], antagonize: ['mind'], 'raulothims-psychic-lance': ['ray', { w: 9 }], 'synaptic-static': ['burst', { r: 140 }], 'mental-prison': ['cage'], feeblemind: ['mind', { crack: 1 }], 'maddening-darkness': ['cloud'], 'psychic-scream': ['burst', { r: 200 }],
    'thorn-whip': ['whip'], 'spike-growth': ['spikes'], 'cloud-of-daggers': ['swarm', { kind: 'blade', n: 16 }], 'insect-plague': ['swarm', { kind: 'fly', n: 60 }], 'blade-barrier': ['wall'], 'wall-of-thorns': ['wall'],
    'chaos-bolt': ['bolt', { chaos: 1 }], 'chromatic-orb': ['orb'],
    'cure-wounds': ['mend'], 'healing-word': ['mend', { word: 1 }], 'prayer-of-healing': ['mend', { many: 1 }], 'mass-healing-word': ['mend', { word: 1, many: 1 }], 'mass-cure-wounds': ['mend', { many: 1 }], heal: ['mend', { big: 1 }], 'mass-heal': ['mend', { big: 1, many: 1 }], regenerate: ['mend', { knit: 1 }],
    'hunters-mark-hit': ['mark'], 'favored-foe-hit': ['mark'], 'slayers-prey-hit': ['mark'], 'hex-hit': ['curse'], 'hexblades-curse': ['curse'], 'sneak-attack': ['bleed'], 'sudden-strike-sneak': ['bleed'], 'divine-smite': ['smite'], 'divine-smite-undead': ['smite'], 'improved-divine-smite': ['smite', { pow: .8 }], 'colossus-slayer': ['bleed'], 'dread-ambusher': ['bleed'], 'psionic-strike': ['burst', { r: 60 }], 'divine-fury': ['smite', { pow: .8 }], 'orcish-fury-die': ['blunt'], 'gathered-swarm-bite': ['swarm', { kind: 'fly', n: 30 }], 'genies-wrath': ['twist', { small: 1 }], 'giants-might-hit': ['fist', { pow: 1.3 }],
    unarmed: ['fist'], claws: ['claws'], 'beast-claws': ['claws'], 'claws-2022': ['claws'], bite: ['bite'], 'beast-bite': ['bite'], 'hungry-jaws': ['bite'], 'hungry-jaws-2022': ['bite'], 'vampiric-bite': ['bite'], 'longtooth-fangs': ['bite'], whip: ['whip', { c: ['#6b4a32', '#caa27c', '#2a1b12'] }], sling: ['big', { r: 9 }], net: ['cage', { net: 1 }],
    'psychic-blade': ['saber', { thin: 1 }], 'psychic-blade-bonus': ['saber', { thin: 1 }], 'psychic-blades': ['saber', { thin: 1 }],
};
const BOWS = /bow$|bow-|^blowgun|^longbow|^shortbow|crossbow/;
const GUNS = /^(pistol|musket|rifle|shotgun|revolver|laser|antimatter|cannon|automatic|palm|badluck|mystic-gun)/;
const SPARKS = { slash: ['cut'], pierce: ['bolt'], blunt: ['blunt'] };
const beast = (n) => (/укус|пасть|клюв|клык/i.test(n) ? ['bite'] : /когт|лап/i.test(n) ? ['claws'] : /хвост|кулак|копыт|таран|рог|удар/i.test(n) ? ['fist'] : /щупал/i.test(n) ? ['grip'] : /плюн|плевок/i.test(n) ? ['bolt'] : null);
export function lineOf(e, rules, name = '', active = []) {
    var _a, _b, _c, _d, _e, _f, _g;
    const id = String(e.of || ''), sp = (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, id), act = (_e = (_d = (_c = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, id)) === null || _e === void 0 ? void 0 : _e.a;
    let m = e.kind === 'heal' || e.kind === 'hd' ? 'heal' : (e.tags || []).find((t) => /^(fire|cold|elec|acid|poi|snd|force|necro|rad|psy|slash|pierce|blunt)$/.test(t)) || 'blunt';
    const plain = (x) => x.replace(/-(2022|2024)$/, ''), base = plain(id);
    const own = id === 'unarmed' ? ((_f = active.find((x) => x.startsWith('body:'))) === null || _f === void 0 ? void 0 : _f.slice(5)) || '' : '';
    let line = (own && (BOOK[own] || BOOK[plain(own)])) || BOOK[id] || BOOK[base] || null;
    const phys = m === 'slash' || m === 'pierce' || m === 'blunt';
    if (!line && m === 'heal')
        line = ['mend'];
    if (!line && /^cons-|potion/.test(id))
        line = ['splash'];
    if (!line && (sp || act))
        line = area((sp === null || sp === void 0 ? void 0 : sp.area) || (act === null || act === void 0 ? void 0 : act.area), (sp === null || sp === void 0 ? void 0 : sp.atk) || (act === null || act === void 0 ? void 0 : act.atk));
    if (!line && BOWS.test(id))
        line = ['arrow', /crossbow|blowgun/.test(id) ? { len: 48, quill: '#8a5b3a', quill2: '#5f3d27' } : {}];
    if (!line && GUNS.test(id))
        line = ['shot'];
    if (!line && phys)
        line = beast(name) || (SPARKS)[m];
    if (!line)
        line = ['bolt'];
    const p = { ...(line[1] || {}) };
    if (typeof (act === null || act === void 0 ? void 0 : act.area) === 'string')
        p.area = ((_g = active.find((x) => x.startsWith(`area:${id}:`))) === null || _g === void 0 ? void 0 : _g.split(':')[2]) || '';
    if (typeof p.m === 'function')
        p.m = m === 'blunt' ? p.m(active) : '';
    if (p.m)
        m = p.m;
    return { form: line[0], m, p };
}
function area(a, atk) {
    const s = a === null || a === void 0 ? void 0 : a.shape;
    if (s === 'cone')
        return ['cone'];
    if (s === 'line')
        return ['line'];
    if (s === 'sphere' || s === 'emanation' || s === 'cube' || s === 'square')
        return ['burst', { r: 110 }];
    if (s === 'cylinder')
        return ['column'];
    if (s === 'wall')
        return ['wall'];
    return atk === 'melee-spell' ? ['touch'] : null;
}
