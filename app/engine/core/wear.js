// Куда носят вещь и к какому виду она относится на «Экипировке» (Алексей 2026-12-19, вариант А «Образ в центре»).
// Места не по частям тела, а по видам вещей: Оружие, Защита, Одежда, Украшения, Сумки.
// Правило книги мастера («Ношение и использование предметов»): одна вещь каждого вида — одни сапоги, один плащ,
// один шлем, два кольца; волшебная вещь сама подстраивается под тело носящего. Одежды и сумок сколько угодно.
// У волшебных вещей в данных места нет: оно узнаётся по английскому названию (Boots of…, Cloak of…).

/** Слова названия → место. Порядок важен: «Gloves of…» раньше «…of the Bat». @type {Array<[RegExp, string]>} */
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
/** Не носятся, хоть и зовутся шлемом: кресло корабля, шлем летающей цитадели. */
const NOT_WORN = /spelljamming helm|flying citadel helm/i;

/**
 * Своё место волшебной вещи на теле (ring — любое из двух колец) или undefined (носят «на себе» или держат в руке).
 * @param {any} rec запись вещи из правил
 * @returns {string | undefined}
 */
export function naturalSlot(rec) {
  if (!rec || rec.cat !== 'wondrous') return undefined;
  const en = String(rec.en || '');
  if (NOT_WORN.test(en)) return undefined;
  for (const [re, slot] of BY_NAME) if (re.test(en)) return slot;
  return undefined;
}

/** Обычные сумки: где бы ни висели (на поясе, на плече), это «Сумки». */
const BAGS = new Set(['backpack', 'quiver', 'pouch', 'component-pouch', 'crossbow-bolt-case', 'map-scroll-case', 'sack', 'waterskin']);

/** Обычная одежда. */
const CLOTHES = new Set(['travelers-clothes', 'costume-clothes', 'common-clothes', 'fine-clothes', 'robes', 'vestments']);
const CLOTHES_RE = /\b(clothes|ensemble|glamerweave|shiftweave|suit|bib)\b/i;
const JEWEL_RE = /\b(tattoo|brooch|earring|medal|badge|insignia|ioun stone|charm|pin)\b/i;

/** Виды вещей «Экипировки». */
export const KINDS = ['weapon', 'protect', 'clothes', 'jewel', 'bags'];

/** К какому виду относится место. @type {Record<string, string>} */
export const SLOT_KIND = {
  main: 'weapon', off: 'weapon', both: 'weapon',
  armor: 'protect', shield: 'protect',
  head: 'clothes', cloak: 'clothes', hands: 'clothes', wrists: 'clothes', belt: 'clothes', feet: 'clothes',
  neck: 'jewel', ring1: 'jewel', ring2: 'jewel', ring: 'jewel',
};

/**
 * Вид вещи, которую носят «на себе» (место worn): одежда, украшение или сумка (и всё прочее, что носят при себе).
 * @param {any} rec запись вещи из правил или undefined (своя вещь)
 * @returns {'clothes' | 'jewel' | 'bags'}
 */
export function wornKind(rec) {
  if (!rec) return 'bags';
  const nat = naturalSlot(rec);
  if (nat) return /** @type {any} */ (SLOT_KIND[nat]);
  if (CLOTHES.has(rec.id)) return 'clothes';
  if (BAGS.has(rec.id)) return 'bags';
  if (rec.id === 'emblem' || rec.id === 'amulet' || rec.cat === 'ring') return 'jewel';
  const en = String(rec.en || '');
  if (CLOTHES_RE.test(en)) return 'clothes';
  if (JEWEL_RE.test(en)) return 'jewel';
  return 'bags';
}

/**
 * Вид надетой вещи по месту; «на себе» — по самой вещи.
 * @param {string} eq место (dict.EQ_SLOTS) @param {any} rec
 */
export const kindAt = (eq, rec) => (BAGS.has(rec?.id) && !SLOT_KIND[eq]?.startsWith('weapon') ? 'bags' : eq === 'worn' ? wornKind(rec) : SLOT_KIND[eq]);
