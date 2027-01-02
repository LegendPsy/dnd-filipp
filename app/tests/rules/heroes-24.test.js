// @ts-check
// Ручной счёт героев за основой «Правила 2024», как у 26 героев 2014 года (heroes-26.js): прибавки и черта от предыстории, раса не
// прибавляет, подкласс с 3 уровня, эпический дар на 19, паладин считается половиной вверх. Числа посчитаны руками по книге.
// Раса здесь 2014 года нарочно (mix): её числа не сдвинутся, когда внесут расы 2024. Новому классу — свой герой сюда.
import { test } from 'node:test';
import './late-classes.js';
import { makeTables } from '../../rules/table.js';
import { build, sheet } from './heroes-26-kit.js';

const T = makeTables(), mix = { 'race:human': '2014' }, R = T.of({ edition: '2024', house: { mix } });
const human = { race: 'human', mix };

/** @type {Array<{n: string, make: () => any, want: any}>} */
const HEROES = [
  {
    // 15 13 14 8 12 10; Солдат: Сил +2, Тел +1; на 4 уровне Сил +1 и Тел +1. Человек 2014 за этой основой не прибавляет ничего
    n: 'Воин 5, Чемпион, Солдат',
    make: () => build({
      ...human, n: 'Ратник', bg: 'soldier', base: [15, 13, 14, 8, 12, 10], lv: [['fighter', 5]], subs: { fighter: 'champion' },
      born: { 'bg-asi': { str: 2, con: 1 }, 'soldier-feat': 'savage-attacker' },
      at: { 1: { 'fighter-skills': ['perception', 'survival'], 'fighter-style': 'dueling' }, 4: { asi: { ab: { str: 1, con: 1 } } } }, items: [['chain-mail', 'armor'], ['longsword', 'main'], ['shield', 'shield']],
    }, R),
    want: {
      scores: [18, 13, 16, 8, 12, 10], mods: [4, 1, 3, -1, 1, 0], pb: 3,
      saves: [7, 1, 6, -1, 1, 0],
      hp: 49, // 10 + 4 × 6 + 5 × 3
      ac: 18, init: 1, speed: 30, per: 2, crit: 19, passive: { perception: 14, investigation: 9, insight: 11 }, // 10 + Мдр 1 + мастерство 3; 10 − 1; 10 + 1
    },
  },
  {
    // 10 12 14 8 15 13; Прислужник: Мдр +2, Хар +1; на 4 уровне Мдр +1 и Тел +1
    n: 'Жрец 5, Домен войны, Прислужник',
    make: () => build({
      ...human, n: 'Послушница', bg: 'acolyte', base: [10, 12, 14, 8, 15, 13], lv: [['cleric', 5]], subs: { cleric: 'war-domain' },
      born: { 'bg-asi': { wis: 2, cha: 1 }, 'acolyte-feat': 'magic-initiate', 'magic-initiate-class': 'magic-initiate-cleric', 'magic-initiate-cleric-ab': 'magic-initiate-cleric-ab-wis' },
      at: { 1: { 'cleric-skills': ['medicine', 'persuasion'] }, 4: { asi: { ab: { wis: 1, con: 1 } } } }, items: [['scale-mail', 'armor'], ['mace', 'main'], ['shield', 'shield']],
    }, R),
    want: {
      scores: [10, 12, 15, 8, 18, 14], mods: [0, 1, 2, -1, 4, 2], pb: 3,
      saves: [0, 1, 2, -1, 7, 5],
      hp: 38, // 8 + 4 × 5 + 5 × 2
      ac: 17, // чешуя 14 + Лов 1 + щит 2
      slots: [4, 3, 2], passive: { perception: 14, investigation: 9, insight: 17 }, cast: { cleric: { dc: 15, atk: 7 } },
    },
  },
  {
    // ячейки: паладин 5 — половина вверх 3, да чародей 4, вместе строка 7 уровня: 4 3 3 1 (в 2014 году было бы 4 3 3)
    n: 'Паладин 5 и чародей 4',
    make: () => build({
      ...human, n: 'Клинок и искра', bg: 'soldier', base: [15, 10, 14, 8, 10, 14], lv: [['paladin', 5], ['sorcerer', 4]], subs: { paladin: 'oath-of-devotion', sorcerer: 'wild-magic' },
      born: { 'bg-asi': { str: 2, con: 1 }, 'soldier-feat': 'savage-attacker' },
      at: { 1: { 'paladin-skills': ['insight', 'persuasion'] }, 2: { 'paladin-style': 'defense' }, 4: { asi: { ab: { str: 1, con: 1 } } }, 9: { asi: { ab: { cha: 2 } } } }, items: [['chain-mail', 'armor'], ['longsword', 'main'], ['shield', 'shield']],
    }, R),
    want: {
      scores: [18, 10, 16, 8, 10, 16], mods: [4, 0, 3, -1, 0, 3], pb: 4,
      saves: [4, 0, 3, -1, 4, 7],
      hp: 77, // 10 + 4 × 6 + 4 × 4 + 9 × 3
      ac: 19, // кольчуга 16 + щит 2 + стиль «Оборона» 1
      per: 2, slots: [4, 3, 3, 1], cast: { paladin: { dc: 15, atk: 7 }, sorcerer: { dc: 15, atk: 7 } },
    },
  },
  {
    // 8 14 14 15 12 10; Прислужник: Инт +2, Мдр +1; 4: Инт +1, Мдр +1; 8: Инт +2; 12: Тел +2; 16: Лов +2; 19: дар, Инт +1, выше 20
    n: 'Волшебник 20, эпический дар поднимает Интеллект до 21',
    make: () => build({
      ...human, n: 'Старый книжник', bg: 'acolyte', base: [8, 14, 14, 15, 12, 10], lv: [['wizard', 20]], subs: { wizard: 'school-of-evocation' },
      born: { 'bg-asi': { int: 2, wis: 1 }, 'acolyte-feat': 'magic-initiate', 'magic-initiate-class': 'magic-initiate-cleric', 'magic-initiate-cleric-ab': 'magic-initiate-cleric-ab-int' },
      at: {
        1: { 'wizard-skills': ['arcana', 'history'], 'wizard-spellbook': ['shield', 'magic-missile', 'sleep', 'mage-armor', 'detect-magic', 'identify'] },
        3: { 'wizard-spellbook': ['misty-step', 'web'] }, 5: { 'wizard-spellbook': ['fireball', 'counterspell'] }, 4: { asi: { ab: { int: 1, wis: 1 } } }, 8: { asi: { ab: { int: 2 } } }, 12: { asi: { ab: { con: 2 } } }, 16: { asi: { ab: { dex: 2 } } },
        18: { 'spell-mastery-1': 'shield', 'spell-mastery-2': 'misty-step' }, 20: { 'signature-spells': ['fireball', 'counterspell'] },
        19: { asi: { feat: 'boon-of-fate', ab: { int: 1 } } },
      },
    }, R),
    want: {
      scores: [8, 16, 16, 21, 14, 10], mods: [-1, 3, 3, 5, 2, 0], pb: 6,
      saves: [-1, 3, 3, 11, 8, 0],
      hp: 142, // 6 + 19 × 4 + 20 × 3
      ac: 13, slots: [4, 3, 3, 3, 3, 2, 2, 1, 1], cast: { wizard: { dc: 19, atk: 11 } },
    },
  },
];

for (const x of HEROES) test(x.n, () => sheet(x.make(), x.want, R));
