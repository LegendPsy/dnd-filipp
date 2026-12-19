// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/wear.js
const BY_NAME = [
    [/\b(helm|hat|cap|circlet|crown|coronet|headband|mask|goggles|visor|lenses|eye patch|wreath|diadem|tiara)\b|^eyes of/i, 'head'],
    [/\b(amulet|necklace|periapt|medallion|scarab|talisman|scarf)\b/i, 'neck'],
    [/\b(cloak|cape|mantle|robe|shroud|piwafwi|verminshroud|wingwear)\b|^wings of flying/i, 'cloak'],
    [/\b(gloves|gauntlets|wraps of)\b|^claws of|delver's claws/i, 'hands'],
    [/\b(bracers?|bracelet)\b/i, 'wrists'],
    [/\b(belt|girdle|stormgirdle)\b/i, 'belt'],
    [/\b(boots|slippers|greaves|horseshoes)\b/i, 'feet'],
    [/\bring\b/i, 'ring'],
];
const NOT_WORN = /spelljamming helm|flying citadel helm/i;
export function naturalSlot(rec) {
    if (!rec || rec.cat !== 'wondrous')
        return undefined;
    const en = String(rec.en || '');
    if (NOT_WORN.test(en))
        return undefined;
    for (const [re, slot] of BY_NAME)
        if (re.test(en))
            return slot;
    return undefined;
}
const BAGS = new Set(['backpack', 'quiver', 'pouch', 'component-pouch', 'crossbow-bolt-case', 'map-scroll-case', 'sack', 'waterskin']);
const CLOTHES = new Set(['travelers-clothes', 'costume-clothes', 'common-clothes', 'fine-clothes', 'robes', 'vestments']);
const CLOTHES_RE = /\b(clothes|ensemble|glamerweave|shiftweave|suit|bib)\b/i;
const JEWEL_RE = /\b(tattoo|brooch|earring|medal|badge|insignia|ioun stone|charm|pin)\b/i;
export const KINDS = ['weapon', 'protect', 'clothes', 'jewel', 'bags'];
export const SLOT_KIND = {
    main: 'weapon', off: 'weapon', both: 'weapon',
    armor: 'protect', shield: 'protect',
    head: 'clothes', cloak: 'clothes', hands: 'clothes', wrists: 'clothes', belt: 'clothes', feet: 'clothes',
    neck: 'jewel', ring1: 'jewel', ring2: 'jewel', ring: 'jewel',
};
export function wornKind(rec) {
    if (!rec)
        return 'bags';
    const nat = naturalSlot(rec);
    if (nat)
        return (SLOT_KIND[nat]);
    if (CLOTHES.has(rec.id))
        return 'clothes';
    if (BAGS.has(rec.id))
        return 'bags';
    if (rec.id === 'emblem' || rec.id === 'amulet' || rec.cat === 'ring')
        return 'jewel';
    const en = String(rec.en || '');
    if (CLOTHES_RE.test(en))
        return 'clothes';
    if (JEWEL_RE.test(en))
        return 'jewel';
    return 'bags';
}
export const kindAt = (eq, rec) => { var _a; return (BAGS.has(rec === null || rec === void 0 ? void 0 : rec.id) && !((_a = SLOT_KIND[eq]) === null || _a === void 0 ? void 0 : _a.startsWith('weapon')) ? 'bags' : eq === 'worn' ? wornKind(rec) : SLOT_KIND[eq]); };
