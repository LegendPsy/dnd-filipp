// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/create/quick.js
export const quick = {
    sorcerer: {
        ab: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
        bg: 'hermit',
        spells: ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile'],
    },
    cleric: { prep: ['healing-word', 'bless', 'guiding-bolt', 'cure-wounds', 'shield-of-faith', 'sanctuary', 'command', 'detect-magic'] },
    druid: { prep: ['healing-word', 'entangle', 'faerie-fire', 'thunderwave', 'goodberry', 'cure-wounds', 'absorb-elements', 'detect-magic', 'longstrider'] },
    wizard: {
        ab: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
        bg: 'sage',
        spells: ['mage-hand', 'light', 'ray-of-frost', 'burning-hands', 'charm-person', 'feather-fall', 'mage-armor', 'magic-missile', 'sleep'],
        prep: ['shield', 'magic-missile', 'mage-armor', 'sleep', 'thunderwave', 'burning-hands', 'find-familiar', 'absorb-elements', 'detect-magic', 'feather-fall', 'grease', 'identify']
    },
    artificer: { prep: ['cure-wounds', 'faerie-fire', 'grease', 'absorb-elements', 'sanctuary', 'feather-fall', 'detect-magic', 'identify', 'longstrider'] },
    paladin: { prep: ['bless', 'cure-wounds', 'shield-of-faith', 'command', 'detect-magic'] },
};
