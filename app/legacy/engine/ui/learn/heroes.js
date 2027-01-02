// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/heroes.js
const lv = (cls, picks, sub, at = 3) => picks.map((p, i) => ({ cls, hp: i ? 'avg' : 'max', ...(i + 1 === at ? { sub } : {}), picks: p }));
const RISE = { asi: { ab: { dex: 1, con: 1 } } };
const STR = { str: 15, dex: 13, con: 14, int: 12, wis: 10, cha: 8 }, WIS = { str: 14, dex: 10, con: 14, int: 10, wis: 15, cha: 8 };
const INT = { str: 8, dex: 14, con: 14, int: 15, wis: 10, cha: 10 }, CHA = { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 };
const hero = (base, levels, state, items, more) => ({
    fmt: 1, id: 'learn', edition: '2014', books: 'all', house: { opt: { tce: true, feats: true } }, who: { name: 'Пробный герой' },
    build: { gen: 'buy', base, race: 'human', bg: 'charlatan', picks: { 'human-language': ['dwarvish'] }, lv: levels, ...more },
    state, bag: { items, money: { gp: 15 } },
});
const it = (id, o = {}) => ({ uid: 'l-' + id, id, ...o });
const HEROES = {
    sorcerer: () => hero(CHA, lv('sorcerer', [
        { 'sorcerer-skills': ['arcana', 'insight'], 'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'prestidigitation', 'minor-illusion'], 'sorcerer-spells': ['chaos-bolt', 'shield'] },
        { 'sorcerer-spells': ['magic-missile'] }, { 'sorcerer-spells': ['scorching-ray'], metamagic: ['quickened', 'twinned'] },
        { 'sorcerer-cantrips': ['light'], 'sorcerer-spells': ['misty-step'], ...RISE }, { 'sorcerer-spells': ['fireball'] },
    ], 'wild-magic', 1), { hp: { cur: 32, temp: 0 }, insp: 0 }, [it('light-crossbow'), it('bolt', { n: 20 }), it('dagger', { n: 2 }), it('component-pouch', { eq: 'belt' }), it('fine-clothes', { eq: 'worn' })], { race: 'tiefling', sub: 'standard', picks: {} }),
    wizard: () => hero(INT, lv('wizard', [
        { 'wizard-skills': ['arcana', 'history'], 'wizard-cantrips': ['fire-bolt', 'light', 'mage-hand'], 'wizard-spellbook': ['magic-missile', 'mage-armor', 'burning-hands', 'shield', 'detect-magic', 'identify'] },
        { 'wizard-spellbook': ['sleep', 'feather-fall'] }, { 'wizard-spellbook': ['web', 'misty-step'] },
        { 'wizard-cantrips': ['minor-illusion'], 'wizard-spellbook': ['scorching-ray', 'invisibility'], ...RISE }, { 'wizard-spellbook': ['fireball', 'haste'] },
    ], 'school-of-evocation', 2), { hp: { cur: 32, temp: 0 }, prep: { wizard: ['magic-missile', 'mage-armor', 'shield', 'web', 'misty-step', 'fireball', 'haste'] } }, [it('quarterstaff', { eq: 'both', rdy: true }), it('spellbook'), it('component-pouch', { eq: 'belt' })]),
    cleric: () => hero(WIS, lv('cleric', [
        { 'cleric-skills': ['history', 'insight'], 'cleric-cantrips': ['sacred-flame', 'guidance', 'light'] }, {}, {}, { 'cleric-cantrips': ['mending'], ...RISE }, {}, {},
    ], 'life-domain', 1), { hp: { cur: 27, temp: 0 }, prep: { cleric: ['healing-word', 'guiding-bolt', 'shield-of-faith', 'aid', 'spiritual-weapon', 'revivify'] } }, [it('mace', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail', { eq: 'armor' }), it('potion-of-healing', { n: 2, rdy: true }), it('emblem', { eq: 'belt' })]),
    druid: () => hero({ str: 8, dex: 14, con: 14, int: 10, wis: 15, cha: 10 }, lv('druid', [
        { 'druid-skills': ['arcana', 'animals'], 'druid-cantrips': ['druidcraft', 'produce-flame'] }, {}, {}, { 'druid-cantrips': ['guidance'], ...RISE }, {}, {},
    ], 'circle-of-the-moon', 2), { hp: { cur: 51, temp: 0 }, prep: { druid: ['cure-wounds', 'entangle', 'goodberry', 'moonbeam', 'conjure-animals', 'healing-word', 'barkskin', 'call-lightning'] } }, [it('quarterstaff', { eq: 'both', rdy: true }), it('leather-armor', { eq: 'armor' })]),
    barbarian: () => hero({ str: 15, dex: 14, con: 14, int: 8, wis: 12, cha: 8 }, lv('barbarian', [
        { 'barbarian-skills': ['animals', 'athletics'] }, {}, { 'primal-knowledge-skill': ['intimidation'] }, RISE, {},
    ], 'berserker'), { hp: { cur: 55, temp: 0 } }, [it('greataxe', { eq: 'both', rdy: true }), it('handaxe', { n: 2, rdy: true })]),
    fighter: () => hero(STR, lv('fighter', [
        { 'fighter-skills': ['acrobatics', 'athletics'], 'fighter-style': ['defense'] }, {}, { maneuvers: ['trip-attack', 'riposte', 'precision-attack'], 'student-of-war': 'smiths-tools' }, RISE, {},
    ], 'battle-master'), { hp: { cur: 30, temp: 0 } }, [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail'), it('longbow', { rdy: true }), it('arrow', { n: 20 }), it('cloak-of-protection'), it('greatsword'), it('potion-of-healing', { n: 2, rdy: true }), it('torch', { n: 5 })]),
    monk: () => hero({ str: 10, dex: 15, con: 13, int: 8, wis: 15, cha: 10 }, lv('monk', [
        { 'monk-skills': ['acrobatics', 'athletics'], 'monk-tool-pick': 'flute' }, {}, {}, RISE, {},
    ], 'way-of-the-open-hand'), { hp: { cur: 38, temp: 0 } }, [it('quarterstaff', { eq: 'both', rdy: true })]),
    paladin: () => hero({ str: 15, dex: 10, con: 13, int: 8, wis: 10, cha: 15 }, lv('paladin', [
        { 'paladin-skills': ['athletics', 'insight'] }, { 'paladin-style': ['defense'] }, {}, RISE, {},
    ], 'oath-of-devotion'), { hp: { cur: 24, temp: 0 }, prep: { paladin: ['bless', 'shield-of-faith', 'cure-wounds', 'divine-favor'] } }, [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail', { eq: 'armor' }), it('emblem', { eq: 'belt' })]),
    ranger: () => hero({ str: 8, dex: 15, con: 13, int: 10, wis: 15, cha: 8 }, lv('ranger', [
        { 'ranger-skills': ['animals', 'survival', 'insight'], 'ranger-favored-enemy-pick': 'favored-enemy', 'ranger-explorer-pick': 'natural-explorer', 'favored-enemy-type': 'favored-enemy-undead', 'favored-enemy-lang': ['abyssal'], 'favored-terrain': 'favored-terrain-forest' },
        { 'ranger-style': ['archery'], 'ranger-spells': ['hunters-mark', 'cure-wounds'] }, { 'ranger-spells': ['goodberry'], 'ranger-awareness-pick': 'primeval-awareness', 'hunters-prey-pick': 'colossus-slayer' },
        RISE, { 'ranger-spells': ['pass-without-trace'] },
    ], 'hunter'), { hp: { cur: 44, temp: 0 } }, [it('longbow', { eq: 'both', rdy: true }), it('shortsword', { rdy: true }), it('arrow', { n: 40 }), it('leather-armor', { eq: 'armor' })]),
    rogue: () => hero({ str: 8, dex: 15, con: 14, int: 14, wis: 10, cha: 10 }, lv('rogue', [
        { 'rogue-skills': ['acrobatics', 'athletics', 'insight', 'intimidation'], 'rogue-expertise-pick': ['rogue-expertise-athletics', 'rogue-expertise-acrobatics'] }, {}, {}, RISE, {},
    ], 'thief'), { hp: { cur: 38, temp: 0 } }, [it('rapier', { eq: 'main', rdy: true }), it('shortbow', { rdy: true }), it('arrow', { n: 20 }), it('leather-armor', { eq: 'armor' })]),
    bard: () => hero(CHA, lv('bard', [
        { 'bard-skills': ['persuasion', 'acrobatics', 'performance'], 'bard-cantrips': ['vicious-mockery', 'minor-illusion'], 'bard-spells': ['healing-word', 'dissonant-whispers', 'charm-person', 'faerie-fire'], 'bard-instruments-pick': ['lute', 'viol', 'drum'] },
        { 'bard-spells': ['sleep'] }, { 'bard-spells': ['invisibility'], 'bard-expertise-pick': ['bard-expertise-persuasion', 'bard-expertise-acrobatics'], 'lore-skills': ['stealth', 'arcana', 'history'] },
        { 'bard-cantrips': ['mage-hand'], 'bard-spells': ['suggestion'], ...RISE }, { 'bard-spells': ['hypnotic-pattern'] },
    ], 'lore'), { hp: { cur: 38, temp: 0 } }, [it('rapier', { eq: 'main', rdy: true }), it('lute')]),
    warlock: () => hero(CHA, lv('warlock', [
        { 'warlock-skills': ['arcana', 'history'], 'warlock-cantrips': ['eldritch-blast', 'mage-hand'], 'warlock-spells': ['hex', 'hellish-rebuke'] },
        { 'warlock-spells': ['armor-of-agathys'], invocations: ['agonizing-blast', 'mask-of-many-faces'] }, { 'warlock-spells': ['misty-step'], 'pact-boon': ['pact-of-the-blade'] },
        { 'warlock-cantrips': ['minor-illusion'], 'warlock-spells': ['invisibility'], ...RISE }, { 'warlock-spells': ['counterspell'], invocations: ['devils-sight'] },
    ], 'fiend', 1), { hp: { cur: 38, temp: 0 } }, [it('dagger', { eq: 'main', rdy: true }), it('leather-armor', { eq: 'armor' })]),
    artificer: () => hero(INT, lv('artificer', [
        { 'artificer-skills': ['arcana', 'history'], 'artificer-cantrips': ['fire-bolt', 'mending'], 'artificer-artisan-tool': 'smiths-tools' },
        { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-arcane-focus', 'enhanced-defense', 'enhanced-weapon'] }, { 'battle-smith-tools-other': 'tinkers-tools' }, RISE, {},
    ], 'battle-smith'), { hp: { cur: 38, temp: 0 }, prep: { artificer: ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'] } }, [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' }), it('smiths-tools')]),
};
const multi = (h) => { h.house.opt.multi = true; return h; };
Object.assign(HEROES, {
    two: () => multi(hero({ str: 13, dex: 10, con: 13, int: 9, wis: 15, cha: 13 }, [...lv('paladin', [
            { 'paladin-skills': ['athletics', 'insight'] }, { 'paladin-style': ['defense'] }, {},
        ], 'oath-of-devotion'), ...lv('cleric', [
            { 'cleric-cantrips': ['sacred-flame', 'guidance', 'light'] }, {}, {},
        ], 'light-domain', 1).map((e) => ({ ...e, hp: 'avg' }))], { hp: { cur: 22, temp: 0 },
        prep: { paladin: ['cure-wounds', 'bless', 'shield-of-faith'], cleric: ['cure-wounds', 'guiding-bolt', 'healing-word', 'aid', 'spiritual-weapon', 'hold-person'] } }, [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('chain-mail', { eq: 'armor' }), it('emblem', { eq: 'belt' })])),
    pacts: () => multi(hero(CHA, [...lv('sorcerer', [
            { 'sorcerer-skills': ['arcana', 'insight'], 'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'prestidigitation', 'minor-illusion'], 'sorcerer-spells': ['magic-missile', 'shield'] },
            { 'sorcerer-spells': ['mage-armor'] }, { 'sorcerer-spells': ['scorching-ray'], metamagic: ['quickened', 'subtle'] },
        ], 'draconic-bloodline', 1).map((e, i) => (i ? e : { ...e, picks: { ...e.picks, 'draconic-ancestor': 'red' } })), ...lv('warlock', [
            { 'warlock-cantrips': ['eldritch-blast', 'chill-touch'], 'warlock-spells': ['hex', 'hellish-rebuke'] },
            { 'warlock-spells': ['armor-of-agathys'], invocations: ['agonizing-blast', 'devils-sight'] }, { 'warlock-spells': ['misty-step'], 'pact-boon': ['pact-of-the-blade'] },
        ], 'fiend', 1).map((e) => ({ ...e, hp: 'avg' }))], { hp: { cur: 38, temp: 0 } }, [it('dagger', { eq: 'main', rdy: true }), it('component-pouch', { eq: 'belt' })])),
});
const maker = (sub, n, tool, prep, items, state = {}) => () => hero(INT, lv('artificer', [
    { 'artificer-skills': ['arcana', 'history'], 'artificer-cantrips': ['fire-bolt', 'mending'], 'artificer-artisan-tool': 'smiths-tools' },
    { 'artificer-infusions': ['armor-of-magical-strength', 'enhanced-arcane-focus', 'enhanced-defense', 'enhanced-weapon'] },
    tool === 'smiths-tools' ? { [`${sub}-tools-other`]: 'tinkers-tools' } : {}, { asi: { ab: { int: 1, con: 1 } } }, {},
    { 'artificer-infusions': ['mind-sharpener', 'repulsion-shield'] }, {}, { asi: { ab: { int: 2 } } }, {},
    { 'artificer-infusions': ['homunculus-servant', 'spell-refueling-ring'], 'artificer-cantrips': ['light'] }, { 'spell-storing-spell': ['cure-wounds'] },
].slice(0, n), sub), { hp: { cur: 8 + 6 * n, temp: 0 }, prep: { artificer: prep }, ...state }, [...items, it(tool)]);
Object.assign(HEROES, {
    alchemist: maker('alchemist', 5, 'alchemists-supplies', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('dagger', { eq: 'main', rdy: true }), it('studded-leather-armor', { eq: 'armor' })]),
    artillerist: maker('artillerist', 5, 'woodcarvers-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('quarterstaff', { eq: 'both', rdy: true }), it('studded-leather-armor', { eq: 'armor' })]),
    armorer: maker('armorer', 5, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('chain-mail', { eq: 'armor' }), it('dagger', { rdy: true })], { modes: { 'armor-model': 'guardian' }, modesOpen: ['armor-model'] }),
    smith7: maker('battle-smith', 7, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('longsword', { eq: 'main', rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' })]),
    smith11: maker('battle-smith', 11, 'smiths-tools', ['cure-wounds', 'faerie-fire', 'sanctuary', 'grease'], [it('longsword', { eq: 'main', rdy: true }), it('dagger', { rdy: true }), it('shield', { eq: 'shield' }), it('studded-leather-armor', { eq: 'armor' })]),
});
const PICKS = {
    zealot: [[3, { 'divine-fury-type': 'divine-fury-rad' }]],
    'storm-herald': [[3, { 'storm-env': 'storm-tundra' }]],
    'rune-knight': [[3, { runes: ['fire-rune', 'stone-rune'] }]],
    'arcane-archer': [[3, { 'arcane-archer-skill': ['nature'], 'arcane-archer-cantrip': ['prestidigitation'], 'arcane-shots': ['grasping-arrow', 'bursting-arrow'] }]],
    samurai: [[3, { 'samurai-prof': 'samurai-prof-persuasion' }]],
    'way-of-the-four-elements': [[3, { 'elemental-disciplines': ['water-whip'] }]],
    'beast-master': [[3, { 'beast-master-companion-pick': 'primal-companion' }]],
    drakewarden: [[3, { 'draconic-gift-lang': ['draconic'] }]],
    'arcane-trickster': [[3, { 'at-cantrips': ['minor-illusion', 'fire-bolt'], 'at-spells': ['charm-person', 'sleep'], 'at-spells-any': ['shield'] }], [4, { 'at-spells': ['silent-image'] }]],
    swords: [[3, { 'swords-style': ['dueling'] }]],
    genie: [[1, { 'genie-kind': 'genie-efreeti' }]],
    'draconic-bloodline': [[1, { 'draconic-ancestor': 'red' }]],
    'divine-soul': [[1, { 'divine-affinity': 'good' }]],
    'circle-of-the-land': [[2, { 'land-cantrip': ['guidance'] }], [3, { 'land-terrain': 'land-forest' }]],
    'peace-domain': [[1, { 'peace-skill': 'peace-skill-insight' }]],
    bladesinging: [[2, { 'bladesong-weapon': 'bladesong-rapier' }]],
};
const SUBS = ['lore-skills', 'maneuvers', 'student-of-war', 'hunters-prey-pick', 'battle-smith-tools-other'];
const LATER = {
    sorcerer: { 6: { 'sorcerer-spells': ['haste'] }, 7: { 'sorcerer-spells': ['counterspell'] }, 8: { 'sorcerer-spells': ['fly'] } },
    fighter: { 6: RISE, 7: { maneuvers: ['disarming-attack', 'menacing-attack'] }, 8: { asi: { ab: { str: 1, dex: 1 } } } },
};
export const trialHero = (who = 'sorcerer') => {
    var _a, _b, _c, _d;
    const [cls, sub, n] = who.split(/[:@]/).length > 1 ? [((_a = who.match(/^\w+/)) === null || _a === void 0 ? void 0 : _a[0]) || '', (_b = who.match(/:([\w-]+)/)) === null || _b === void 0 ? void 0 : _b[1], Number(((_c = who.match(/@(\d+)/)) === null || _c === void 0 ? void 0 : _c[1]) || 0)] : [who, '', 0];
    const h = (HEROES[cls] || HEROES.sorcerer)(), levels = h.build.lv;
    if (sub)
        for (const l of levels) {
            if (l.sub)
                l.sub = sub;
            for (const k of SUBS)
                delete l.picks[k];
        }
    for (const [at, more] of PICKS[sub || ''] || [])
        levels[at - 1].picks = { ...levels[at - 1].picks, ...more };
    if (n) {
        h.state.hp.cur += 6 * Math.max(0, n - levels.length);
        while (levels.length < n) {
            const picks = { ...(_d = LATER[cls]) === null || _d === void 0 ? void 0 : _d[levels.length + 1] };
            if (sub)
                for (const k of SUBS)
                    delete picks[k];
            levels.push({ cls, hp: 'avg', picks });
        }
        levels.length = n;
    }
    return h;
};
export const TRIAL = Object.keys(HEROES);
