// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/forms.js
export const needs24 = {
    voice: ['rook-rallying-cry'],
    gear: [
        'healer-self', 'crafter-make', 'musician-song', 'polearm-master-meet',
        ...['healing', 'hospitality', 'making', 'scribing', 'storm', 'warding'].flatMap((x) => [`dragonmark-${x}-tool`, `greater-mark-of-${x}-tool`]),
    ],
    hands: ['grappler-grab'],
};
