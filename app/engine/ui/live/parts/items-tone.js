// ВЕЩЕСТВО ВЕЩИ. Рисунок у рода один, а вещество у каждой вещи своё: что в склянке, чем горит камень, чем пахнет дым. Узнаётся по урону,
// по стихии сопротивления и по словам в названии; не сказано ничего, значит, цвет камня выбран раз и навсегда по самой вещи.

/** @typedef {{id: string, deep: string, mid: string, lite: string, rgb: string, m: string, spark: string}} Tone
 *   deep, mid, lite — густое, само вещество, блик; rgb — свет; m — клуб дыма (roll-fx/tex.js), spark — искра (SPARK и RAMP) */
const T = (/** @type {string} */ id, /** @type {string} */ deep, /** @type {string} */ mid, /** @type {string} */ lite, /** @type {string} */ rgb, /** @type {string} */ m, /** @type {string} */ spark) => [id, { id, deep, mid, lite, rgb, m, spark }];
/** @type {Record<string, Tone>} */
export const TONES = Object.fromEntries([
  T('fire', '#6e1c08', '#e8641e', '#ffe39a', '255, 170, 80', 'fire', 'fire'),
  T('cold', '#1d4470', '#7fb9ea', '#f0f9ff', '170, 210, 255', 'cold', 'cold'),
  T('elec', '#1a2f86', '#5b9cff', '#eef6ff', '140, 190, 255', 'elec', 'elec'),
  T('acid', '#38520a', '#a6d02c', '#f3ffb8', '190, 236, 70', 'acid', 'acid'),
  T('poi', '#2c4417', '#7fa83e', '#dff0a4', '160, 200, 90', 'poi', 'poi'),
  T('snd', '#3a4660', '#9fb2cf', '#f4f9ff', '200, 216, 240', 'snd', 'snd'),
  T('force', '#36228a', '#8f7af2', '#efeaff', '170, 150, 255', 'force', 'force'),
  T('necro', '#271a38', '#7a5f9c', '#dccdee', '170, 140, 210', 'necro', 'necro'),
  T('rad', '#8a5a14', '#f2c558', '#fffbe6', '255, 226, 150', 'rad', 'rad'),
  T('psy', '#631050', '#df55ba', '#ffe0f5', '255, 130, 215', 'psy', 'psy'),
  T('ruby', '#6a1020', '#d8404a', '#ffd2c4', '255, 120, 110', 'blood', 'blood'),
  T('water', '#0e4a66', '#3f9fc6', '#dff6ff', '120, 205, 240', 'water', 'water'),
  T('leaf', '#1e4a22', '#5fae4a', '#e0f7b4', '150, 220, 120', 'fey', 'leaf'),
  T('fey', '#0d5040', '#38c295', '#dcfff0', '110, 235, 190', 'fey', 'mana'),
  T('gold', '#6a4412', '#d9a444', '#fff2c8', '255, 214, 130', 'rad', 'gold'),
  T('steel', '#3b4452', '#a9b6c6', '#ffffff', '214, 226, 244', 'snd', 'steel'),
  T('dark', '#120e1c', '#4a3f66', '#b3a6d6', '120, 100, 180', 'necro', 'necro'),
]);
const BY_DMG = /** @type {Record<string, string>} */ ({ fire: 'fire', cold: 'cold', elec: 'elec', acid: 'acid', poi: 'poi', snd: 'snd', force: 'force', necro: 'necro', rad: 'rad', psy: 'psy' });
/** Слова названия; порядок важен. @type {[RegExp, string][]} */
const WORDS = [
  [/^масл|свеч/i, 'gold'], [/сумерек|рассвет|восторж|нимб/i, 'rad'], [/^лом|неподвиж|инструмент|арбалет|пистолет|аппарат|ключ лазут|увелич|механи|молоток|крюк|наручник|ножниц/i, 'steel'],
  [/огн|огон|плам|пыла|феникс|адск|динамит|порох|горя|гор(ю|я)ч|лав|дракон.*красн|красн.*дракон|углей|факел|кузн/i, 'fire'], [/лёд|льд|ледян|холод|мороз|снеж|зим|иней|белого дракона/i, 'cold'], [/молни|электр|гроз|шторм|бур[яи]|синего дракона/i, 'elec'], [/кислот|чёрного дракона|желч|слиз/i, 'acid'],
  [/лечен|кров|сердц|жизн|живуч|здоров|рубин|вампир|мяс|плот/i, 'ruby'], [/яд|отрав|змей|змеи|паук|зелёного дракона|противояд|гриб/i, 'poi'], [/звук|гром|колокол|барабан|рог |ветр|ветер|воздух|облак|облач/i, 'snd'], [/невидим|тень|теней|тьм|ноч|исчез|маскиров|ускольз/i, 'dark'], [/некро|смерт|череп|муми|призрак|кост|душ|могил|склеп|прах|лич|нежит/i, 'necro'],
  [/свят|солн|рассвет|свет|небес|ангел|звёзд|звезд|священ|благочест|икон/i, 'rad'], [/разум|псион|мысл|сон|снов|грёз|очаров|любов|безум|чувств/i, 'psy'], [/мор[ея]|морск|глубин|волн|вод[ыан]|подводн|русал|туман|рыб/i, 'water'], [/природ|дерев|древ|лист|трав|ягод|друид|корен|корн|цвет|роз|лес|плющ|чай|фе[йи]|кувшинк/i, 'leaf'], [/золот|монет|удач|судьб|лев|корон/i, 'gold'], [/сил[аы]|магич|волшеб|аркан|тайн|щит/i, 'force'], [/стал|желез|мифрил|адамант|серебр/i, 'steel'],
];
const REST = ['force', 'fey', 'gold', 'water', 'psy', 'rad', 'ruby', 'elec'];
/** @param {any} it вещь @param {any} a умение @returns {Tone} */
export function toneOf(it, a) {
  const t = [a.dmg].flat().find((/** @type {any} */ d) => BY_DMG[d?.t])?.t || JSON.stringify(a.eff?.mods || a.if || '').match(/(?:res|imm|type)[.:](fire|cold|elec|acid|poi|snd|force|necro|rad|psy)/)?.[1];
  if (t) return TONES[BY_DMG[t]];
  if (a.heal || a.healHalf || a.healMin) return TONES.ruby;
  const by = WORDS.find(([re]) => re.test(a.n || '')) || WORDS.find(([re]) => re.test(it.n));
  if (by) return TONES[by[1]];
  if (/^(weapon|ammo|armor|shield)$/.test(it.cat)) return TONES.steel;
  let s = 0; for (const c of it.id) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return TONES[REST[s % REST.length]];
}
