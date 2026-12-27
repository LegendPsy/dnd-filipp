// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/create/quick.js
export const quick = {
    sorcerer: {
        ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
        bg: 'hermit',
        spells: ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile'],
        more: ['fire-bolt', 'mage-hand', 'mage-armor', 'sleep'],
    },
    barbarian: { ab: ['str', 'con', 'dex', 'wis', 'cha', 'int'], bg: 'outlander', skills: ['athletics', 'perception'] },
    bard: {
        ab: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
        bg: 'entertainer',
        spells: ['dancing-lights', 'vicious-mockery', 'charm-person', 'detect-magic', 'healing-word', 'thunderwave'],
        more: ['light', 'mage-hand', 'faerie-fire', 'sleep'],
    },
    fighter: { ab: ['str', 'con', 'dex', 'wis', 'cha', 'int'], bg: 'soldier' },
    monk: { ab: ['dex', 'wis', 'con', 'str', 'int', 'cha'], bg: 'hermit' },
    ranger: { ab: ['dex', 'wis', 'con', 'str', 'int', 'cha'], bg: 'outlander', skills: ['perception', 'stealth', 'survival'] },
    rogue: { ab: ['dex', 'cha', 'con', 'wis', 'int', 'str'], bg: 'charlatan', skills: ['stealth', 'perception', 'acrobatics', 'sleight'] },
    warlock: {
        ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
        bg: 'charlatan',
        spells: ['eldritch-blast', 'chill-touch', 'charm-person', 'witch-bolt'],
        more: ['mage-hand', 'prestidigitation', 'hex', 'armor-of-agathys'],
    },
    cleric: {
        ab: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
        bg: 'acolyte',
        more: ['sacred-flame', 'guidance', 'light', 'thaumaturgy', 'spare-the-dying', 'resistance'],
        prep: ['healing-word', 'bless', 'guiding-bolt', 'cure-wounds', 'shield-of-faith', 'sanctuary', 'command', 'detect-magic'],
    },
    druid: {
        ab: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
        bg: 'hermit',
        more: ['produce-flame', 'guidance', 'shillelagh', 'druidcraft', 'resistance'],
        prep: ['healing-word', 'entangle', 'faerie-fire', 'thunderwave', 'goodberry', 'cure-wounds', 'absorb-elements', 'detect-magic', 'longstrider'],
    },
    wizard: {
        ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
        bg: 'sage',
        spells: ['mage-hand', 'light', 'ray-of-frost', 'burning-hands', 'charm-person', 'feather-fall', 'mage-armor', 'magic-missile', 'sleep'],
        more: ['fire-bolt', 'prestidigitation', 'shield', 'detect-magic'],
        prep: ['shield', 'magic-missile', 'mage-armor', 'sleep', 'thunderwave', 'burning-hands', 'find-familiar', 'absorb-elements', 'detect-magic', 'feather-fall', 'grease', 'identify']
    },
    artificer: {
        ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
        bg: 'guild-artisan',
        more: ['fire-bolt', 'mending', 'guidance', 'mage-hand', 'light'],
        prep: ['cure-wounds', 'faerie-fire', 'grease', 'absorb-elements', 'sanctuary', 'feather-fall', 'detect-magic', 'identify', 'longstrider'],
    },
    paladin: {
        ab: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
        bg: 'noble',
        prep: ['bless', 'cure-wounds', 'shield-of-faith', 'command', 'detect-magic'],
    },
};
