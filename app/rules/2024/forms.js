// @ts-check
// Что умению 2024 года нужно от тела в чужом облике: то же, что `needs` в ../2014/forms.js, только о новых кнопках. Стол получает
// оба списка вместе (rules/table.js). Кнопка, оставшаяся с 2014 года под тем же именем, стоит в списке 2014.

/** @type {Record<string, string[]>} */
export const needs24 = {
  // речь, клич
  voice: ['rook-rallying-cry'],
  // вещь в руках: набор целителя, инструмент, древковое оружие
  gear: [
    'healer-self', 'crafter-make', 'musician-song', 'polearm-master-meet',
    ...['healing', 'hospitality', 'making', 'scribing', 'storm', 'warding'].flatMap((x) => [`dragonmark-${x}-tool`, `greater-mark-of-${x}-tool`]),
  ],
  // свободная рука
  hands: ['grappler-grab'],
};
