// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/rolls.js
export const ITEM_ROLLS = {
    'assassins-blood-use': { save: { ab: 'con', dc: 10, half: true }, dmg: [{ d: '1d12', t: 'poi' }] },
    'burnt-othur-fumes-use': { save: { ab: 'con', dc: 13 }, dmg: [{ d: '3d6', t: 'poi' }] },
    'drow-poison-use': { save: { ab: 'con', dc: 13 } },
    'midnight-tears-use': { save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '9d6', t: 'poi' }] },
    'pale-tincture-use': { save: { ab: 'con', dc: 16 }, dmg: [{ d: '1d6', t: 'poi' }] },
    'purple-worm-poison-use': { save: { ab: 'con', dc: 19, half: true }, dmg: [{ d: '12d6', t: 'poi' }] },
    'serpent-venom-use': { save: { ab: 'con', dc: 11, half: true }, dmg: [{ d: '3d6', t: 'poi' }] },
    'wyvern-poison-use': { save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '7d6', t: 'poi' }] },
    'amethyst-lodestone-p2': { save: { ab: 'str', dc: 18 } },
    'blasted-goggles-p1': { save: { ab: 'dex', dc: 15 }, dmg: [{ d: '3d6', t: 'fire' }] },
    'gem-of-brightness-p1': { save: { ab: 'con', dc: 15 } },
    'gem-of-brightness-p2': { save: { ab: 'con', dc: 15 } },
    'hammer-of-thunderbolts-p1': { save: { ab: 'con', dc: 17 } },
    'mace-of-terror-p1': { save: { ab: 'wis', dc: 15 } },
    'mizzium-mortar-p1': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d4', t: 'fire' }] },
    'mizzium-mortar-p2': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d8', t: 'fire' }] },
    'pipes-of-haunting-p1': { save: { ab: 'wis', dc: 15 } },
    'ring-of-shooting-stars-p2': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d4', t: 'fire' }] },
    'robe-of-scintillating-colors-p1': { save: { ab: 'wis', dc: 15 } },
    'rod-of-retribution-p1': { save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '2d10', t: 'elec' }] },
    'staff-of-the-forgotten-one-p1': { save: { ab: 'con', dc: 'spell' } },
    'staff-of-withering-p1': { save: { ab: 'con', dc: 15 } },
    'talisman-of-pure-good-p1': { save: { ab: 'dex', dc: 20 } },
    'talisman-of-ultimate-evil-p1': { save: { ab: 'dex', dc: 20 } },
    'wand-of-fear-p1': { save: { ab: 'wis', dc: 15 } },
    'wand-of-paralysis-p1': { save: { ab: 'con', dc: 15 } },
    'wand-of-scowls-p1': { save: { ab: 'cha', dc: 10 } },
    'wand-of-smiles-p1': { save: { ab: 'cha', dc: 10 } },
    'iron-bands-of-bilarro-b1': { atk: 'ranged-weapon', hit: 'pb + mod.dex' },
    'ring-of-the-ram-p1': { atk: 'ranged-spell', hit: 7, dmg: [{ d: '2d10', t: 'force' }] },
    'amulet-of-the-planes-b1': { check: { skill: 'int', dc: 15 } },
    'cartographers-map-case-b1': { check: { skill: 'perception', dc: 15 } },
    'cartographers-map-case-b2': { check: { skill: 'perception', dc: 15 } },
    'coin-of-decisionry-b2': { check: { skill: 'arcana', dc: 15 } },
    'dark-shard-amulet-l1': { check: { skill: 'arcana', dc: 10 } },
    'hat-of-wizardry-l1': { check: { skill: 'arcana', dc: 10 } },
    'living-loot-satchel-b1': { check: { skill: 'sleight', dc: 15 } },
    'living-loot-satchel-b2': { check: { skill: 'sleight', dc: 15 } },
    'spyglass-of-clairvoyance-b1': { check: { skill: 'wis', dc: 15 } },
};
export function withRolls(list) {
    const seen = new Set();
    const out = list.map((it) => {
        var _a;
        if (!((_a = it.acts) === null || _a === void 0 ? void 0 : _a.some((a) => ITEM_ROLLS[a.id])))
            return it;
        return { ...it, acts: it.acts.map((a) => { if (!ITEM_ROLLS[a.id])
                return a; seen.add(a.id); return { ...a, ...ITEM_ROLLS[a.id] }; }) };
    });
    for (const id of Object.keys(ITEM_ROLLS))
        if (!seen.has(id))
            throw new Error(`items/rolls.js: нет действия вещи ${id}`);
    return out;
}
