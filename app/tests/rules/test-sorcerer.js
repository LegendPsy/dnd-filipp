// Тестовый чародей приложения (тред D1): запись героя для проверок и будущих экранов.
// Склад похож на привычного Алексею чародея дикой магии, но это только данные для проверок.
// Раса и предыстория пока бумажные (тифлинг, шарлатан): свои расы и предыстории внесут их треды.
// Лист посчитан руками по «Книге игрока» 2014 — см. TEST_SORCERER_SHEET.

/** Тестовый чародей Дикой магии 5 уровня. Каждый вызов — свежая копия. */
export function testSorcerer() {
  return {
    fmt: 1, id: 'test-sorcerer', edition: '2014', books: 'all',
    who: { name: 'Тестовый чародей', align: 'cn' },
    house: { opt: { tce: true, feats: true }, rules: { comp_no_gold: true, insp_any: true, feet: true } },
    build: {
      gen: 'buy', base: { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 },
      race: 'tiefling', bg: 'charlatan', picks: {},
      lv: [
        {
          cls: 'sorcerer', hp: 'max', sub: 'wild-magic',
          picks: {
            'sorcerer-skills': ['arcana', 'insight'],
            'sorcerer-cantrips': ['fire-bolt', 'mage-hand', 'prestidigitation', 'minor-illusion'],
            'sorcerer-spells': ['chaos-bolt', 'shield'],
          },
        },
        { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['magic-missile'] } },
        { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['scorching-ray'], metamagic: ['quickened', 'twinned'] } },
        { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-cantrips': ['light'], 'sorcerer-spells': ['misty-step'], asi: { ab: { cha: 1, con: 1 } } } },
        { cls: 'sorcerer', hp: 'avg', picks: { 'sorcerer-spells': ['fireball'] } },
      ],
    },
    state: { hp: { cur: 32, temp: 0 }, res: {}, insp: 0 },
    bag: {
      items: [
        { uid: 't1', id: 'light-crossbow' },
        { uid: 't2', id: 'bolt', n: 20 },
        { uid: 't3', id: 'dagger', n: 2 },
        { uid: 't4', id: 'component-pouch', eq: 'belt' },
        { uid: 't5', id: 'explorers-pack' },
        { uid: 't6', id: 'fine-clothes', eq: 'worn' },
      ],
      money: { gp: 15 },
    },
  };
}

/**
 * Лист тестового чародея, посчитанный руками.
 * Характеристики: покупка 8/14/14/10/10/15; тифлинг +2 Хар, +1 Инт; 4 уровень +1 Хар, +1 Тел →
 * Сил 8, Лов 14, Тел 15, Инт 11, Мдр 10, Хар 18 (мод −1, +2, +2, 0, 0, +4).
 * Бонус мастерства 5 уровня +3.
 * Хиты: 1 уровень 6 + 2; уровни 2–5 по (к6 среднее 4) + 2 → 8 + 4 × 6 = 32.
 * КД без доспеха: 10 + Лов 2 = 12. Инициатива +2.
 * Сл заклинаний 8 + 3 + 4 = 15; атака заклинанием +3 + 4 = +7.
 * Спасброски с владением: Тел +2 + 3 = +5, Хар +4 + 3 = +7.
 * Ячейки 5 уровня: 4 / 3 / 2. Единицы чародейства: 5. Заговоров 5, заклинаний 6.
 * Навыки: Магия (Инт 0 + 3) = +3, Проницательность (Мдр 0 + 3) = +3, Обман и Ловкость рук от шарлатана:
 * Обман (Хар 4 + 3) = +7.
 */
export const TEST_SORCERER_SHEET = {
  scores: { str: 8, dex: 14, con: 15, int: 11, wis: 10, cha: 18 },
  pb: 3, hpMax: 32, ac: 12, init: 2, dc: 15, atk: 7,
  saves: { con: 5, cha: 7, dex: 2, wis: 0 },
  skills: { arcana: 3, insight: 3, deception: 7, persuasion: 4 },
  slots: [4, 3, 2], points: 5, cantrips: 5, known: 6,
};
