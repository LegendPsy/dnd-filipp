// E7. Проверка создания героя по книге: герои, посчитанные ВРУЧНУЮ по «Книге игрока» 2014 (и XGE/TCE для происхождений
// чародея), проходят через настоящее создание (creator) на настоящих данных rules/2014 и дают тот же лист.
// Числа писались до запуска и не подгонялись под ответ. Сверка: английский оригинал (5etools: races.json, backgrounds.json,
// class/class-sorcerer.json, class/fluff-class-sorcerer.json), русские названия — данные E2–E4.
//
// Общее для всех: чародей 1 уровня, бонус мастерства +2, кость хитов к6 (на 1 уровне максимум 6 + мод. Тел),
// спасброски Тел и Хар, 4 заговора и 2 заклинания 1 круга, 2 ячейки 1 круга, Сл заклинаний 8 + 2 + мод. Хар,
// атака заклинанием 2 + мод. Хар, без доспеха КД 10 + мод. Лов. Владение оружием: кинжал, дротик, праща, боевой посох,
// лёгкий арбалет. Навыки чародея: два из Магии, Обмана, Проницательности, Запугивания, Убеждения, Религии.
// Повтор владения (PHB стр. 125, «Предыстории»): если одно владение пришло дважды, берут другое того же рода.
// Золото вместо снаряжения (PHB стр. 143): заменяет снаряжение и класса, и предыстории; чародей 3к4 × 10 зм.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creator } from '../../engine/create/create.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';
import { derive } from '../../engine/core/derive.js';

const C = creator(rules2014(), { quick });

/** Кубик по списку (числа как на гранях); лишний бросок — ошибка. @param {number[]} vals */
const seq = (vals) => {
  let i = 0;
  return () => {
    if (i >= vals.length) throw new Error(`кубиков не хватило: брошено ${i}`);
    return vals[i++] - 1;
  };
};

/**
 * Пройти создание ответами по порядку. ['roll', 'scores'|'gold', [кости]] — бросок.
 * Все вопросы должны быть отвечены, запись — без ошибок.
 * @param {Array<[string, any, any?]>} steps @param {any} [opt]
 */
function make(steps, opt) {
  let d = C.start({ camp: 'any', ...opt });
  for (const [id, v, dice] of steps) d = id === 'roll' ? C.roll(d, v, seq(dice)) : C.answer(d, id, v);
  const left = C.questions(d).filter((q) => q.need && !q.done).map((q) => q.id);
  assert.deepEqual(left, [], 'все вопросы отвечены');
  const { hero, problems } = C.finish(d);
  assert.deepEqual(problems, [], 'запись героя без ошибок');
  return { hero, s: derive(hero, C.rules), d };
}

const sorted = (/** @type {string[]} */ a) => [...a].sort();
/** Навыки с владением. @param {any} s */
const profSkills = (s) => sorted(Object.keys(s.skills).filter((k) => s.skills[k].prof));
/** Значения навыков. @param {any} s @param {string[]} ids */
const sk = (s, ids) => Object.fromEntries(ids.map((k) => [k, s.skills[k].v]));
/** Вещи: id или имя, с числом. @param {any} hero */
const bag = (hero) => sorted(hero.bag.items.map((/** @type {any} */ x) => `${x.id || x.name}${x.n ? '×' + x.n : ''}`));
const WEAPONS = ['dagger', 'dart', 'light-crossbow', 'quarterstaff', 'sling'];
const NAME_VIBE = /** @type {Array<[string, any]>} */ ([['name', 'Проба'], ['vibe', 'yes']]);

// ——— «Быстрое создание» чародея (PHB 2014, стр. 101) ———
// Английский оригинал дословно: «First, Charisma should be your highest ability score, followed by Constitution. Second, choose
// the hermit background. Third, choose the light, prestidigitation, ray of frost, and shocking grasp cantrips, along with the
// 1st-level spells shield and magic missile.»
test('Б0 «Быстрое создание» чародея: советы совпадают с книгой', () => {
  const q = quick.sorcerer;
  assert.deepEqual((q.ab || []).slice(0, 2), ['cha', 'con']);
  assert.equal(q.bg, 'hermit');
  assert.deepEqual(sorted(q.spells || []), sorted(['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'shield', 'magic-missile']));
  // каждый совет существует в правилах и годится чародею
  for (const id of q.spells || []) assert.ok(C.rules.spells.get(id)?.lists?.includes('sorcerer'), id);
  assert.ok(C.rules.backgrounds.has('hermit'));
  // совет ставится в вопросах: предыстория, заговоры (4 штуки), заклинания 1 круга (2 штуки)
  let d = C.answer(C.start(), 'class', 'sorcerer');
  d = C.answer(d, 'sub', 'wild-magic');
  d = C.answer(d, 'race', 'human');
  d = C.answer(d, 'bg', 'hermit');
  const qs = Object.fromEntries(C.questions(d).map((x) => [x.id, x]));
  assert.equal(qs.bg.rec, 'hermit');
  assert.deepEqual(sorted(qs['sorcerer-cantrips'].rec), ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']);
  assert.deepEqual(sorted(qs['sorcerer-spells'].rec), ['magic-missile', 'shield']);
});

// Б1. Человек, отшельник, Наследие драконьей крови (красный), всё по советам «Быстрого создания», стандартный набор.
// Набор по совету: Хар 15, Тел 14, Лов 13, Мдр 12, Инт 10, Сил 8. Человек +1 ко всем: Сил 9, Лов 14, Тел 15, Инт 11, Мдр 13, Хар 16.
// Хиты 6 + 2 + 1 (Драконья устойчивость) = 9. КД 13 + 2 = 15 (Драконья устойчивость). Скорость 30.
// Языки: общий + 1 человека + 1 отшельника + драконий (Предок-дракон). Навыки: Медицина, Религия (отшельник) + 2 чародея.
// Медицина 1 + 2 = 3, Религия 0 + 2 = 2, Обман/Запугивание 3 + 2 = 5. Сл 13, атака +5. Отшельник: травничество, 5 зм.
test('Б1 человек-отшельник, драконья кровь, «Быстрое создание»', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'draconic-bloodline'], ['draconic-ancestor', 'red'], ['race', 'human'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 }],
    ['bg', 'hermit'], ['human-language', 'dwarvish'], ['hermit-lang', 'elvish'],
    ['sorcerer-skills', ['deception', 'intimidation']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 9, dex: 14, con: 15, int: 11, wis: 13, cha: 16 });
  assert.equal(s.hp.max, 9);
  assert.equal(hero.state.hp.cur, 9);
  assert.equal(s.ac, 15);
  assert.equal(s.speed.walk, 30);
  assert.equal(s.init, 2);
  assert.deepEqual(sorted(s.langs), ['common', 'draconic', 'dwarvish', 'elvish']);
  assert.deepEqual(profSkills(s), ['deception', 'intimidation', 'medicine', 'religion']);
  assert.deepEqual(sk(s, ['medicine', 'religion', 'deception', 'intimidation', 'persuasion']), { medicine: 3, religion: 2, deception: 5, intimidation: 5, persuasion: 3 });
  assert.equal(s.passive.perception, 11);
  assert.deepEqual(sorted(s.prof.saves), ['cha', 'con']);
  assert.deepEqual({ con: s.saves.con.v, cha: s.saves.cha.v, dex: s.saves.dex.v }, { con: 4, cha: 5, dex: 2 });
  assert.deepEqual(sorted(s.prof.weapons), WEAPONS);
  assert.deepEqual(s.prof.armor, []);
  assert.deepEqual(s.prof.tools, ['herbalism-kit']);
  assert.equal(s.spellcasting[0].dc, 13);
  assert.equal(s.spellcasting[0].atk, 5);
  assert.deepEqual(s.slots.map((/** @type {any} */ x) => [x.lvl, x.max]), [[1, 2]]);
  assert.deepEqual(hero.bag.money, { gp: 5 });
  // лёгкий арбалет + 20 болтов, мешочек с компонентами, набор исследователя подземелий, два кинжала; отшельник
  // (кинжалы двумя строками: один сразу в руке, второй в сумке)
  assert.deepEqual(bag(hero), sorted(['light-crossbow', 'bolt×20', 'component-pouch', 'dungeoneers-pack', 'dagger', 'dagger',
    'Контейнер для свитков с молитвами и изысканиями', 'blanket', 'common-clothes', 'herbalism-kit']));
});

// Б2. Холмовой дварф, прислужник, Дикая магия, покупка очками.
// Покупка: Сил 8 (0), Лов 14 (7), Тел 15 (9), Инт 8 (0), Мдр 10 (2), Хар 15 (9) = 27 очков.
// Дварф Тел +2, холмовой Мдр +1: Сил 8, Лов 14, Тел 17, Инт 8, Мдр 11, Хар 15 (моды −1, +2, +3, −1, 0, +2).
// Хиты 6 + 3 + 1 (Дварфийская выдержка) = 10. КД 12. Скорость 25, тёмное зрение 60, сопротивление яду.
// Оружие дварфа: боевой топор, ручной топор, лёгкий молот, боевой молот. Инструмент на выбор: кузнеца.
// Прислужник: Проницательность 0 + 2 = 2, Религия −1 + 2 = 1, два языка. Чародей: Магия −1 + 2 = 1, Убеждение 2 + 2 = 4.
// Спасброски: Тел 3 + 2 = 5, Хар 2 + 2 = 4. Сл 8 + 2 + 2 = 12, атака +4. Прислужник: 15 зм.
test('Б2 холмовой дварф-прислужник, дикая магия, покупка очками', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'wild-magic'], ['race', 'dwarf'], ['race-sub', 'hill'],
    ['gen', 'buy'], ['scores', { str: 8, dex: 14, con: 15, int: 8, wis: 10, cha: 15 }],
    ['bg', 'acolyte'], ['acolyte-langs', ['elvish', 'giant']], ['dwarf-tool', 'smiths-tools'],
    ['sorcerer-skills', ['arcana', 'persuasion']],
    ['sorcerer-cantrips', ['fire-bolt', 'mage-hand', 'message', 'mending']], ['sorcerer-spells', ['sleep', 'chromatic-orb']],
    ['gear-mode', 'kit'], ['gear:cls:0', '1'], ['gear:cls:0.1.0', 'quarterstaff'], ['gear:cls:1', '1'], ['gear:cls:1.1.0', 'crystal'],
    ['gear:cls:2', '1'], ['gear:bg:0', 'amulet'], ['gear:bg:1', '1'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 8, dex: 14, con: 17, int: 8, wis: 11, cha: 15 });
  assert.equal(s.hp.max, 10);
  assert.equal(s.ac, 12);
  assert.equal(s.speed.walk, 25);
  assert.equal(s.senses.darkvision, 60);
  assert.ok(s.defense.res.includes('poi'), 'яд');
  assert.deepEqual(sorted(s.langs), ['common', 'dwarvish', 'elvish', 'giant']);
  assert.deepEqual(profSkills(s), ['arcana', 'insight', 'persuasion', 'religion']);
  assert.deepEqual(sk(s, ['insight', 'religion', 'arcana', 'persuasion']), { insight: 2, religion: 1, arcana: 1, persuasion: 4 });
  assert.deepEqual({ con: s.saves.con.v, cha: s.saves.cha.v }, { con: 5, cha: 4 });
  assert.deepEqual(sorted(s.prof.weapons), sorted([...WEAPONS, 'battleaxe', 'handaxe', 'light-hammer', 'warhammer']));
  assert.deepEqual(s.prof.tools, ['smiths-tools']);
  assert.equal(s.spellcasting[0].dc, 12);
  assert.equal(s.spellcasting[0].atk, 4);
  assert.deepEqual(hero.bag.money, { gp: 15 });
  assert.ok(bag(hero).includes('quarterstaff') && bag(hero).includes('crystal') && bag(hero).includes('explorers-pack') && bag(hero).includes('amulet'));
  // прислужник: молитвенник ИЛИ молитвенный барабан (выбор, PHB стр. 127)
  assert.ok(bag(hero).includes('Молитвенный барабан') && !bag(hero).includes('Молитвенник'));
  assert.ok(!bag(hero).includes('light-crossbow'));
});

// Б3. Высший эльф, мореход, Теневая магия (XGE), бросок 4к6, золото вместо снаряжения.
// Кости: [6,6,5,1] 17, [6,5,5,2] 16, [5,5,4,3] 14, [4,4,4,1] 12, [4,3,3,2] 10, [3,3,2,1] 8.
// Раздача: Хар 17, Лов 16, Тел 14, Инт 12, Мдр 10, Сил 8. Эльф Лов +2, высший Инт +1: Лов 18, Инт 13.
// Моды: Сил −1, Лов +4, Тел +2, Инт +1, Мдр 0, Хар +3. Хиты 6 + 2 = 8. КД 10 + 4 = 14. Инициатива +4.
// Тёмное зрение: эльф 60, Глаза тьмы (Теневая магия, 1 ур.) 120 → 120.
// Обострённые чувства: Восприятие. Мореход: Атлетика, Восприятие → Восприятие повторилось, взамен любой навык (Скрытность).
// Чародей: Обман, Убеждение (3 + 2 = 5). Восприятие 0 + 2 = 2, пассивное 12; Скрытность 4 + 2 = 6; Атлетика −1 + 2 = 1.
// Заговор высшего эльфа (список волшебника, Инт): огненный снаряд, атака 1 + 2 = 3, Сл 8 + 2 + 1 = 11.
// Языки: общий, эльфийский, +1 высшего эльфа. Мореход: инструменты навигатора, водный транспорт.
// Золото: 3к4 = 2 + 3 + 4 = 9 → 90 зм; вещей нет и 10 зм морехода тоже нет.
test('Б3 высший эльф-мореход, теневая магия, бросок 4к6, золото вместо набора, повтор навыка', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'shadow-magic'], ['race', 'elf'], ['race-sub', 'high'],
    ['gen', 'roll'], ['roll', 'scores', [6, 6, 5, 1, 6, 5, 5, 2, 5, 5, 4, 3, 4, 4, 4, 1, 4, 3, 3, 2, 3, 3, 2, 1]],
    ['scores', { cha: 17, dex: 16, con: 14, int: 12, wis: 10, str: 8 }],
    ['bg', 'sailor'], ['high-elf-language', 'dwarvish'],
    ['sorcerer-skills', ['deception', 'persuasion']], ['dup-skill', ['stealth']],
    ['high-elf-cantrip', 'fire-bolt'],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'gold'], ['roll', 'gold', [2, 3, 4]], ...NAME_VIBE,
  ]);
  assert.deepEqual(hero.build.base, { cha: 17, dex: 16, con: 14, int: 12, wis: 10, str: 8 });
  assert.deepEqual(s.scores, { str: 8, dex: 18, con: 14, int: 13, wis: 10, cha: 17 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 14);
  assert.equal(s.init, 4);
  assert.equal(s.senses.darkvision, 120);
  assert.deepEqual(profSkills(s), ['athletics', 'deception', 'perception', 'persuasion', 'stealth']);
  assert.deepEqual(sk(s, ['perception', 'stealth', 'athletics', 'deception']), { perception: 2, stealth: 6, athletics: 1, deception: 5 });
  assert.equal(s.passive.perception, 12);
  assert.deepEqual(sorted(s.langs), ['common', 'dwarvish', 'elvish']);
  assert.ok(s.prof.tools.includes('navigators-tools'));
  assert.ok(s.prof.tools.includes('vehicles-water'));
  assert.deepEqual(sorted(s.prof.weapons), sorted([...WEAPONS, 'longsword', 'shortsword', 'shortbow', 'longbow']));
  const fb = s.spells.find((/** @type {any} */ x) => x.id === 'fire-bolt');
  assert.deepEqual({ ab: fb.ab, atk: fb.atk, dc: fb.dc }, { ab: 'int', atk: 3, dc: 11 });
  assert.equal(s.spells.filter((/** @type {any} */ x) => x.lvl === 0).length, 5, '4 заговора чародея + 1 эльфа');
  assert.deepEqual(hero.bag, { items: [], money: { gp: 90 } });
});

// Б4. Вариант человека, солдат, Божественная душа (XGE, склонность «добро»), черта Устойчивый (Лов), стандартный набор.
// Набор: Хар 15, Тел 14, Лов 13, Мдр 12, Инт 10, Сил 8. Вариант человека +1 Хар, +1 Тел; Устойчивый +1 Лов и спасбросок Лов.
// Итог: Сил 8, Лов 14, Тел 15, Инт 10, Мдр 12, Хар 16 (моды −1, +2, +2, 0, +1, +3). Хиты 6 + 2 = 8. КД 12.
// Спасброски: Лов 2 + 2 = 4, Тел 4, Хар 5. Навыки: солдат Атлетика (1), Запугивание (5); человек Восприятие (1 + 2 = 3, пассивное 13);
// чародей Обман, Убеждение (5). Языки: общий + 1. Солдат: игровой набор (кости), наземный транспорт, 10 зм.
// Божественная магия: склонность «добро» даёт лечение ран, не в счёт известных.
test('Б4 вариант человека-солдат, божественная душа, черта Устойчивый', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'divine-soul'], ['divine-affinity', 'good'], ['race', 'human-variant'],
    ['plus:variant-human-asi', ['cha', 'con']], ['variant-human-feat', 'resilient'], ['plus:variant-human-feat', 'dex'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 }],
    ['bg', 'soldier'], ['variant-human-skill', 'perception'], ['variant-human-language', 'elvish'], ['soldier-gaming', 'dice-set'],
    ['sorcerer-skills', ['deception', 'persuasion']],
    ['sorcerer-cantrips', ['light', 'sacred-flame', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'bless']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ['gear:bg:2', '0'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 8, dex: 14, con: 15, int: 10, wis: 12, cha: 16 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 12);
  assert.deepEqual(sorted(s.prof.saves), ['cha', 'con', 'dex']);
  assert.deepEqual({ dex: s.saves.dex.v, con: s.saves.con.v, cha: s.saves.cha.v }, { dex: 4, con: 4, cha: 5 });
  assert.deepEqual(profSkills(s), ['athletics', 'deception', 'intimidation', 'perception', 'persuasion']);
  assert.deepEqual(sk(s, ['athletics', 'intimidation', 'perception', 'deception']), { athletics: 1, intimidation: 5, perception: 3, deception: 5 });
  assert.equal(s.passive.perception, 13);
  assert.deepEqual(sorted(s.langs), ['common', 'elvish']);
  assert.ok(s.prof.tools.includes('dice-set'));
  assert.ok(s.prof.tools.includes('vehicles-land'));
  assert.ok(s.spells.some((/** @type {any} */ x) => x.id === 'cure-wounds'), 'лечение ран от склонности');
  assert.equal(s.spellcasting[0].known.have, 2, 'лечение ран не в счёт известных');
  assert.deepEqual(hero.bag.money, { gp: 10 });
  assert.ok(bag(hero).includes('dice-set'));
});

// Б5. Тифлинг, шарлатан, Штормовое колдовство (XGE), характеристики вручную (назвал мастер).
// Вручную: Сил 10, Лов 12, Тел 14, Инт 10, Мдр 10, Хар 16. Тифлинг Инт +1, Хар +2: Инт 11, Хар 18 (+4).
// Хиты 6 + 2 = 8. КД 11. Тёмное зрение 60, сопротивление огню. Чудотворство (Хар): Сл 8 + 2 + 4 = 14.
// Языки: общий, инфернальный + первичный (Говорящий с ветром). Шарлатан: Обман (6), Ловкость рук (1 + 2 = 3),
// набор для грима и для фальсификации; чародей: Обман уже есть → Убеждение (6), Проницательность (0 + 2 = 2). 15 зм.
test('Б5 тифлинг-шарлатан, штормовое колдовство, характеристики вручную', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'storm-sorcery'], ['race', 'tiefling'], ['race-sub', 'standard'],
    ['gen', 'manual'], ['sum', false], ['scores', { str: 10, dex: 12, con: 14, int: 10, wis: 10, cha: 16 }],
    ['bg', 'charlatan'], ['sorcerer-skills', ['persuasion', 'insight']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ['gear:bg:2', '2'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 10, dex: 12, con: 14, int: 11, wis: 10, cha: 18 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 11);
  assert.equal(s.senses.darkvision, 60);
  assert.ok(s.defense.res.includes('fire'));
  assert.deepEqual(sorted(s.langs), ['common', 'infernal', 'primordial']);
  assert.deepEqual(profSkills(s), ['deception', 'insight', 'persuasion', 'sleight']);
  assert.deepEqual(sk(s, ['deception', 'sleight', 'persuasion', 'insight']), { deception: 6, sleight: 3, persuasion: 6, insight: 2 });
  assert.deepEqual(sorted(s.prof.tools), ['disguise-kit', 'forgery-kit']);
  const th = s.spells.find((/** @type {any} */ x) => x.id === 'thaumaturgy');
  assert.ok(th, 'чудотворство тифлинга');
  assert.equal(th.dc, 14);
  assert.equal(s.spellcasting[0].dc, 14);
  assert.equal(s.spellcasting[0].atk, 6);
  assert.deepEqual(hero.bag.money, { gp: 15 });
  assert.ok(bag(hero).includes('Колода краплёных карт'));
});

// Б6. Полуэльф, дворянин, Аберрантный разум (TCE), покупка очками, Разносторонность в навыках.
// Покупка: Сил 8 (0), Лов 14 (7), Тел 14 (7), Инт 10 (2), Мдр 10 (2), Хар 15 (9) = 27.
// Полуэльф Хар +2, +1 Лов, +1 Тел: Сил 8, Лов 15, Тел 15, Инт 10, Мдр 10, Хар 17 (моды −1, +2, +2, 0, 0, +3).
// Хиты 6 + 2 = 8. КД 12. Тёмное зрение 60. Разносторонность: Восприятие (0 + 2 = 2), Скрытность (2 + 2 = 4).
// Дворянин: История (2), Убеждение (5), игровой набор (карты), язык. Чародей: Обман, Запугивание (5).
// Языки: общий, эльфийский, +1 полуэльфа, +1 дворянина. Пассивное Восприятие 12. Дворянин: 25 зм.
// Псионические заклинания (1 ур.): руки Хадара, диссонирующий шёпот, расщепление разума — не в счёт известных.
test('Б6 полуэльф-дворянин, аберрантный разум, покупка очками', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'aberrant-mind'], ['race', 'half-elf'],
    ['plus:half-elf-asi', ['dex', 'con']], ['half-elf-heritage', 'skill-versatility'],
    ['gen', 'buy'], ['scores', { str: 8, dex: 14, con: 14, int: 10, wis: 10, cha: 15 }],
    ['bg', 'noble'], ['half-elf-language', 'dwarvish'], ['noble-lang', 'gnomish'], ['noble-gaming', 'playing-card-set'],
    ['half-elf-skills', ['perception', 'stealth']], ['sorcerer-skills', ['deception', 'intimidation']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 8, dex: 15, con: 15, int: 10, wis: 10, cha: 17 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 12);
  assert.equal(s.senses.darkvision, 60);
  assert.deepEqual(profSkills(s), ['deception', 'history', 'intimidation', 'perception', 'persuasion', 'stealth']);
  assert.deepEqual(sk(s, ['perception', 'stealth', 'history', 'persuasion', 'deception']), { perception: 2, stealth: 4, history: 2, persuasion: 5, deception: 5 });
  assert.equal(s.passive.perception, 12);
  assert.deepEqual(sorted(s.langs), ['common', 'dwarvish', 'elvish', 'gnomish']);
  assert.deepEqual(s.prof.tools, ['playing-card-set']);
  for (const id of ['arms-of-hadar', 'dissonant-whispers', 'mind-sliver']) assert.ok(s.spells.some((/** @type {any} */ x) => x.id === id), id);
  assert.deepEqual([s.spellcasting[0].cantrips.have, s.spellcasting[0].known.have], [4, 2], 'псионические не в счёт');
  assert.deepEqual(hero.bag.money, { gp: 25 });
});

// Б7. Лесной гном, народный герой, Заводная душа (TCE), стандартный набор по порядку Хар, Тел, Лов, Мдр, Инт, Сил.
// Набор: Хар 15, Тел 14, Лов 13, Мдр 12, Инт 10, Сил 8. Гном Инт +2, лесной Лов +1: Лов 14, Инт 12.
// Моды: −1, +2, +2, +1, +1, +2. Хиты 8. КД 12. Скорость 25, размер Маленький, тёмное зрение 60.
// Природный иллюзионист: малая иллюзия (Инт), Сл 8 + 2 + 1 = 11. Языки: общий, гномий.
// Народный герой: Уход за животными, Выживание (1 + 2 = 3), инструменты ремесленника (ремонтника), наземный транспорт.
// Чародей: Магия (1 + 2 = 3), Проницательность (3). Сл чародея 8 + 2 + 2 = 12, атака +4.
// Заводная магия (1 ур.): тревога и защита от зла и добра, не в счёт известных. Восстановление равновесия: 2 раза (бонус мастерства).
// Народный герой: 10 зм, инструменты ремесленника (те же ремонтника), лопата, железный котелок, обычная одежда.
test('Б7 лесной гном, народный герой, заводная душа', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'clockwork-soul'], ['race', 'gnome'], ['race-sub', 'forest'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 }],
    ['bg', 'folk-hero'], ['folk-hero-tool', 'tinkers-tools'], ['sorcerer-skills', ['arcana', 'insight']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ['gear:bg:0', 'tinkers-tools'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 8, dex: 14, con: 14, int: 12, wis: 12, cha: 15 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 12);
  assert.equal(s.speed.walk, 25);
  assert.equal(s.senses.darkvision, 60);
  assert.deepEqual(sorted(s.langs), ['common', 'gnomish']);
  assert.deepEqual(profSkills(s), ['animals', 'arcana', 'insight', 'survival']);
  assert.deepEqual(sk(s, ['animals', 'survival', 'arcana', 'insight']), { animals: 3, survival: 3, arcana: 3, insight: 3 });
  assert.deepEqual(sorted(s.prof.tools), ['tinkers-tools', 'vehicles-land']);
  const mi = s.spells.find((/** @type {any} */ x) => x.id === 'minor-illusion');
  assert.deepEqual({ ab: mi?.ab, dc: mi?.dc }, { ab: 'int', dc: 11 });
  for (const id of ['alarm', 'protection-from-evil-and-good']) assert.ok(s.spells.some((/** @type {any} */ x) => x.id === id), id);
  assert.equal(s.spellcasting[0].known.have, 2);
  assert.equal(s.spellcasting[0].dc, 12);
  assert.deepEqual(hero.bag.money, { gp: 10 });
  assert.ok(['tinkers-tools', 'shovel', 'iron-pot', 'common-clothes'].every((x) => bag(hero).includes(x)));
});

// Б8. Драконорождённый (золотой), чужеземец, Наследие драконьей крови (золотой), свой порядок стандартного набора.
// Набор: Хар 15, Тел 14, Лов 13, Сил 12, Мдр 10, Инт 8. Драконорождённый Сил +2, Хар +1: Сил 14, Хар 16.
// Моды: +2, +1, +2, −1, 0, +3. Хиты 6 + 2 + 1 = 9. КД 13 + 1 = 14. Сопротивление огню (золотой дракон).
// Оружие дыхания: Сл 8 + мод. Тел 2 + мастерство 2 = 12. Языки: общий, драконий, +1 чужеземца; драконий от
// Предка-дракона уже есть (замены языку книга не даёт). Чужеземец: Атлетика (2 + 2 = 4), Выживание (0 + 2 = 2),
// музыкальный инструмент (лютня), 10 зм. Чародей: Запугивание, Убеждение (5).
test('Б8 драконорождённый-чужеземец, драконья кровь', () => {
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'draconic-bloodline'], ['draconic-ancestor', 'gold'], ['race', 'dragonborn'], ['dragon-ancestry', 'gold'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, str: 12, wis: 10, int: 8 }],
    ['bg', 'outlander'], ['outlander-music', 'lute'], ['outlander-lang', 'giant'], ['sorcerer-skills', ['intimidation', 'persuasion']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'fire-bolt', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'burning-hands']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ...NAME_VIBE,
  ]);
  assert.deepEqual(s.scores, { str: 14, dex: 13, con: 14, int: 8, wis: 10, cha: 16 });
  assert.equal(s.hp.max, 9);
  assert.equal(s.ac, 14);
  assert.ok(s.defense.res.includes('fire'));
  assert.deepEqual(sorted(s.langs), ['common', 'draconic', 'giant']);
  assert.deepEqual(profSkills(s), ['athletics', 'intimidation', 'persuasion', 'survival']);
  assert.deepEqual(sk(s, ['athletics', 'survival', 'intimidation']), { athletics: 4, survival: 2, intimidation: 5 });
  assert.deepEqual(s.prof.tools, ['lute']);
  // золотой: огонь, конус 15 футов, спасбросок Ловкости, 2к6 на 1 уровне
  const breath = s.acts.find((/** @type {any} */ a) => a.id === 'breath-weapon');
  assert.deepEqual(breath.save, { ab: 'dex', dc: 12, half: true });
  assert.deepEqual(breath.dmg, [{ d: '2d6', t: 'fire' }]);
  assert.deepEqual(breath.area, { shape: 'cone', size: 15 });
  assert.deepEqual(hero.bag.money, { gp: 10 });
});

// Б9. Легконогий полурослик, беспризорник, Дикая магия, только «Книга игрока».
// Набор: Хар 15, Тел 14, Лов 13, Мдр 12, Инт 10, Сил 8. Полурослик Лов +2, легконогий Хар +1: Лов 15, Хар 16.
// Моды: −1, +2, +2, 0, +1, +3. Хиты 8. КД 12. Скорость 25. Языки: общий, полуросликов.
// Беспризорник: Ловкость рук, Скрытность (2 + 2 = 4), набор для грима, воровские инструменты, 10 зм.
// Чародей: Запугивание, Убеждение (5). Только PHB: расы других книг закрыты, заговоров других книг нет в списке.
test('Б9 легконогий полурослик-беспризорник, только «Книга игрока»', () => {
  const opt = { books: ['phb'] };
  let d = C.answer(C.start(opt), 'class', 'sorcerer');
  const races = C.questions(d).find((x) => x.id === 'race');
  assert.equal(races?.options.find((o) => o.id === 'aasimar')?.ok, false, 'аасимар из другой книги закрыт');
  assert.equal(races?.options.find((o) => o.id === 'halfling')?.ok, true);
  d = C.answer(d, 'sub', 'wild-magic');
  const cantrips = C.questions(d).find((x) => x.id === 'sorcerer-cantrips');
  assert.ok(cantrips?.options.some((o) => o.id === 'fire-bolt'));
  assert.ok(!cantrips?.options.some((o) => o.id === 'booming-blade' || o.id === 'mind-sliver'), 'заговоры других книг скрыты');
  assert.deepEqual(cantrips?.options.map((o) => o.id).sort(), ['acid-splash', 'blade-ward', 'chill-touch', 'dancing-lights', 'fire-bolt', 'friends', 'light', 'mage-hand', 'mending', 'message', 'minor-illusion', 'poison-spray', 'prestidigitation', 'ray-of-frost', 'shocking-grasp', 'true-strike'], 'заговоры чародея в PHB: 16');
  const { hero, s } = make([
    ['class', 'sorcerer'], ['sub', 'wild-magic'], ['race', 'halfling'], ['race-sub', 'lightfoot'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 }],
    ['bg', 'urchin'], ['sorcerer-skills', ['intimidation', 'persuasion']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ...NAME_VIBE,
  ], opt);
  assert.deepEqual(s.scores, { str: 8, dex: 15, con: 14, int: 10, wis: 12, cha: 16 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 12);
  assert.equal(s.speed.walk, 25);
  assert.deepEqual(sorted(s.langs), ['common', 'halfling']);
  assert.deepEqual(profSkills(s), ['intimidation', 'persuasion', 'sleight', 'stealth']);
  assert.deepEqual(sk(s, ['sleight', 'stealth', 'persuasion']), { sleight: 4, stealth: 4, persuasion: 5 });
  assert.deepEqual(sorted(s.prof.tools), ['disguise-kit', 'thieves-tools']);
  assert.deepEqual(hero.bag.money, { gp: 10 });
});

// Б10. Полуорк, преступник, Дикая магия, свой порядок стандартного набора.
// Набор: Хар 15, Тел 14, Лов 13, Сил 12, Мдр 10, Инт 8. Полуорк Сил +2, Тел +1: Сил 14, Тел 15.
// Моды: +2, +1, +2, −1, 0, +2. Хиты 6 + 2 = 8. КД 11. Тёмное зрение 60. Языки: общий, орочий.
// Угрожающий вид: Запугивание (2 + 2 = 4). Преступник: Обман (4), Скрытность (1 + 2 = 3), воровские инструменты, игровой набор.
// Чародей: Запугивание и Обман уже есть → Магия (−1 + 2 = 1), Убеждение (4). Сл 12, атака +4. Преступник: 15 зм.
test('Б10 полуорк-преступник, дикая магия: навыки класса, которые уже есть, закрыты', () => {
  const { hero, s, d } = make([
    ['class', 'sorcerer'], ['sub', 'wild-magic'], ['race', 'half-orc'],
    ['gen', 'array'], ['scores', { cha: 15, con: 14, dex: 13, str: 12, wis: 10, int: 8 }],
    ['bg', 'criminal'], ['criminal-gaming', 'dice-set'], ['sorcerer-skills', ['arcana', 'persuasion']],
    ['sorcerer-cantrips', ['light', 'prestidigitation', 'ray-of-frost', 'shocking-grasp']], ['sorcerer-spells', ['shield', 'magic-missile']],
    ['gear-mode', 'kit'], ['gear:cls:0', '0'], ['gear:cls:1', '0'], ['gear:cls:2', '0'], ...NAME_VIBE,
  ]);
  const opts = C.questions(d).find((x) => x.id === 'sorcerer-skills')?.options || [];
  assert.deepEqual(opts.filter((o) => !o.ok).map((o) => o.id).sort(), ['deception', 'intimidation']);
  assert.deepEqual(s.scores, { str: 14, dex: 13, con: 15, int: 8, wis: 10, cha: 15 });
  assert.equal(s.hp.max, 8);
  assert.equal(s.ac, 11);
  assert.equal(s.senses.darkvision, 60);
  assert.deepEqual(sorted(s.langs), ['common', 'orc']);
  assert.deepEqual(profSkills(s), ['arcana', 'deception', 'intimidation', 'persuasion', 'stealth']);
  assert.deepEqual(sk(s, ['intimidation', 'deception', 'stealth', 'arcana', 'persuasion']), { intimidation: 4, deception: 4, stealth: 3, arcana: 1, persuasion: 4 });
  assert.deepEqual(sorted(s.prof.tools), ['dice-set', 'thieves-tools']);
  assert.equal(s.spellcasting[0].dc, 12);
  assert.deepEqual(hero.bag.money, { gp: 15 });
});
