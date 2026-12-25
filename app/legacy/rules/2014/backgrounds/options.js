// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/options.js
const o = (id, n, en, book, more = {}) => ({ id, n, en, book, grp: 'bg-feature', ...more });
export const bgFeatureOptions = [
    o('vrgr-heir', 'Наследник', 'Heir', 'vrgr'),
    o('vrgr-mist-wanderer', 'Странник тумана', 'Mist Wanderer', 'vrgr'),
    o('vrgr-spirit-medium', 'Духовный медиум', 'Spirit Medium', 'vrgr', { mods: [{ k: 'adv.skill-arcana', if: 'vs:spirits' }, { k: 'adv.skill-religion', if: 'vs:spirits' }], note: 'Преимущество на проверки Магии и Религии о духах и загробной жизни; бонус мастерства к проверкам со своим средством общения с духами' }),
    o('vrgr-trauma-survivor', 'Переживший травму', 'Trauma Survivor', 'vrgr'),
    o('vrgr-traveler', 'Путешественник', 'Traveler', 'vrgr'),
    o('hotdq-cult-spy', 'Шпион в Драконьем Культе', 'Cult Spy', 'hotdq'),
    o('hotdq-dragonologist', 'Драконолог', 'Dragonologist', 'hotdq'),
    o('oota-deep-delver', 'Обитатель глубин', 'Deep Delver', 'oota'),
    o('oota-underdark-experience', 'Опыт спуска в Подземье', 'Underdark Experience', 'oota'),
];
