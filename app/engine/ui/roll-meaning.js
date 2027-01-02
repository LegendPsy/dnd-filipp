// Смысл итога под числом в лотке (проверка 2026-12-18: «17. Бросок сделан» ничего не говорит).
// Ядро уже знает, что значит бросок: события после него (death.save, conc.check) и поля самого броска
// (Сл и успех, крит, единица). Здесь только слова, без расчётов правил.

import { ABILITY_OF } from './words.js';

/** Вид броска словами: заголовок окна броска, строка «Истории бросков», лоток. Новый вид броска дописывать сюда. */
export const ROLL_NAMES = /** @type {Record<string, string>} */ ({
  check: 'Проверка', save: 'Спасбросок', skill: 'Проверка', attack: 'Атака', dmg: 'Урон', heal: 'Лечение', init: 'Инициатива',
  conc: 'Концентрация', death: 'Спасбросок от смерти', hd: 'Кость хитов', lvhp: 'Хиты нового уровня', thp: 'Временные хиты', charges: 'Заряды',
  surge: 'К20 на волну дикой магии', 'surge-table': 'Таблица волн', recharge: 'Перезарядка',
});

/**
 * Что значит бросок и что на него откликнулось (на к20 1 или 20: Хаотическая вспышка): короткая строка или пусто.
 * @param {any} e событие roll @param {any[]} events все события той же команды (что случилось после броска)
 * @returns {string}
 */
export function rollMeaning(e, events) {
  return [meaning(e, events), e.one ? `Выпала 1: «${e.one}»` : '', e.edge ? `Можно «${e.edge}»` : ''].filter(Boolean).join('. ');
}

/** Смысл самого броска. @param {any} e @param {any[]} events @returns {string} */
function meaning(e, events) {
  const after = events.slice(events.indexOf(e) + 1);
  const next = (/** @type {string} */ t) => after.find((x) => x.t === t);
  switch (e.kind) {
    case 'death': {
      const s = next('death.save');
      if (!s) return '';
      if (s.up) return '20: вы приходите в себя с 1 хитом';
      if (next('death.dead')) return 'Третий провал: герой погиб';
      if (next('death.stable')) return 'Третий успех: вы стабильны';
      if (s.ok) return `Успех, ${s.okN ?? 1} из 3`;
      return s.v === 1 ? `1 на кубике: два провала, ${s.failN ?? 2} из 3` : `Провал, ${s.failN ?? 1} из 3`;
    }
    case 'conc': {
      const c = next('conc.check');
      const ok = c ? c.ok : e.ok;
      if (ok === undefined) return '';
      return ok ? `Сл ${c?.dc ?? e.dc}: концентрация удержана` : `Сл ${c?.dc ?? e.dc}: концентрация потеряна`;
    }
    case 'attack':
      if (e.sure) return 'Промах стал попаданием';
      if (e.crit) return 'Критическое попадание';
      if (e.fumble) return '1 на кубике: промах';
      return e.fate === true ? `${e.dice[0].v} из знамения. Скажите мастеру итог: попали или нет` : 'Назовите число мастеру: попали или нет';
    case 'init':
      return e.swap === undefined ? 'Назовите мастеру: это ваша инициатива' : `Поменялись: ваша инициатива ${e.swap}, у союзника ${e.total}. Скажите мастеру`;
    case 'dmg':
      return whomWords(e.whom) || 'Назовите урон мастеру';
    case 'heal':
      return 'Столько хитов лечит';
    case 'hd':
      return 'Столько хитов вернулось';
    case 'lvhp':
      return 'Телосложение прибавится само';
    case 'thp':
      return 'Столько временных хитов';
    case 'die': {
      // кость сняла урон (Парирование): тут же видно, сколько осталось
      const h = next('hp.hit');
      if (h?.less !== undefined) return `Урон меньше на ${h.less}: получено ${h.n}`;
      return e.of === 'portent-roll' || e.of === 'portent' ? 'Запомнено: подставите вместо любого к20' : '';
    }
    case 'surge':
      return e.total === (e.wave ?? 1) ? `${e.wave ?? 'Единица'}: волна дикой магии` : `Волны нет: она только на ${e.wave ?? 'единице'}`;
  }
  if (e.fail) return 'Провал сам, без броска';
  // спасбросок призванного, которым он рвётся из-под вашей власти: успех тут против вас (ОЩ-186)
  // спасбросок перед коротким отдыхом (Ходок туманов): от него зависит, дал ли отдых что-нибудь
  if (e.of === 'rest-short' && e.dc !== undefined) return e.ok ? `Сл ${e.dc}: успех, отдых удался` : `Сл ${e.dc}: провал, отдых ничего не дал`;
  if (e.tags?.includes('loose') && e.dc !== undefined) return e.ok ? `Сл ${e.dc}: успех, он выходит из-под контроля` : `Сл ${e.dc}: провал, он слушается вас`;
  // спрятались по сложности: итог — число, с которым вас ищут
  if (e.tags?.includes('hide') && e.dc !== undefined) return e.ok ? `Сл ${e.dc}: вы спрятались и невидимы. Найти вас: Сл ${e.total}` : `Сл ${e.dc}: спрятаться не вышло`;
  if (e.dc !== undefined && e.ok !== undefined) return `Сл ${e.dc}: ${e.ok ? 'успех' : 'провал'}`;
  // проверка и спасбросок без известной Сл: удалось ли, решает мастер
  if (e.kind === 'check' || e.kind === 'skill' || e.kind === 'save') return e.fate === true ? `${e.dice[0].v} из знамения. Назовите итог мастеру` : 'Назовите число мастеру';
  return '';
}

/** Урон не цели удара, а кому-то ещё: кому именно (core/actions.js whomOf). @param {any} w @returns {string} */
function whomWords(w) {
  if (w?.who === 'near') return `Врагам в ${w.r} футах, кто провалит спасбросок ${ABILITY_OF[/** @type {'dex'} */ (w.ab)]}, сложность ${w.dc}${w.half ? '. Остальным половина' : ''}`;
  if (!w?.alone) return '';
  return w.who === 'both' ? 'Урон воплей: и раненому, и ещё одному врагу' : 'Урон воплей: другому врагу в 30 футах от раненого';
}

/** Имя строки такого урона среди других бросков. @param {any} e */
export const whomRow = (e) => (e.whom?.who === 'both' ? 'Вопли: и второму столько же' : e.whom?.who === 'other' ? 'Вопли: другому врагу' : '');
