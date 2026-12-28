// Краски драконьих предков (порция 6.6): одни и те же у сцены, у броска и у живого стекла. Никого не импортирует: стёкла собираются раньше сцен.

/** Стихия: три краски вещества, цвет света, чем искрит и чем дымит. @type {Record<string, {n: number, c: {CD: number[], CM: number[], CL: number[]}, rgb: string, spark: string, puff: string}>} */
export const ELEM = {
  fire: { n: 0, c: { CD: [.42, .05, .02], CM: [.95, .36, .07], CL: [1, .86, .45] }, rgb: '255, 140, 50', spark: 'fire', puff: 'fire' },
  cold: { n: 1, c: { CD: [.12, .26, .45], CM: [.5, .75, .95], CL: [.93, .98, 1] }, rgb: '180, 226, 255', spark: 'cold', puff: 'cold' },
  acid: { n: 2, c: { CD: [.14, .22, .02], CM: [.55, .74, .12], CL: [.92, 1, .6] }, rgb: '196, 230, 70', spark: 'acid', puff: 'poi' },
  elec: { n: 3, c: { CD: [.06, .1, .32], CM: [.4, .62, 1], CL: [.85, .94, 1] }, rgb: '150, 200, 255', spark: 'elec', puff: 'elec' },
  poi: { n: 4, c: { CD: [.07, .13, .05], CM: [.34, .52, .17], CL: [.75, .92, .5] }, rgb: '150, 200, 70', spark: 'poi', puff: 'poi' },
};
/** Предок хроматического дракона → стихия. @type {Record<string, string>} */
export const CHROMA = { black: 'acid', blue: 'elec', green: 'poi', red: 'fire', white: 'cold' };
/** Камень самоцветного предка: тень, свет, цвет света. @type {Record<string, {DK: number[], LT: number[], rgb: string}>} */
export const GEMS = {
  amethyst: { DK: [.24, .08, .5], LT: [.85, .66, 1], rgb: '180, 130, 255' }, crystal: { DK: [.46, .44, .5], LT: [1, .97, .88], rgb: '255, 244, 214' }, emerald: { DK: [.02, .3, .16], LT: [.5, 1, .7], rgb: '90, 230, 150' },
  sapphire: { DK: [.05, .18, .55], LT: [.6, .85, 1], rgb: '110, 180, 255' }, topaz: { DK: [.42, .24, .03], LT: [1, .82, .36], rgb: '255, 196, 90' },
};
