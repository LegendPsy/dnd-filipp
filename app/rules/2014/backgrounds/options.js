// Необязательные умения предысторий, которые можно взять вместо своего умения любой предыстории (группа «bg-feature»):
// «Ван Рихтен» (5), «Спасти Драконью королеву» (2), «Из бездны» (2). Привязка к экрану создания — в этапе E6.
// Здесь только названия, книга и числа; тексты пишет E5.

const o = (/** @type {string} */ id, /** @type {string} */ n, /** @type {string} */ en, /** @type {string} */ book, /** @type {any} */ more = {}) => ({ id, n, en, book, grp: 'bg-feature', ...more });

/** @type {any[]} */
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
