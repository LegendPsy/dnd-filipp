// Смысл итога под числом в лотке (проверка 2026-12-18: «17. Бросок сделан» ничего не говорит).
// Ядро уже знает, что значит бросок: события после него (death.save, conc.check) и поля самого броска
// (Сл и успех, крит, единица). Здесь только слова, без расчётов правил.

/**
 * Что значит бросок: одна короткая строка или пусто.
 * @param {any} e событие roll @param {any[]} events все события той же команды (что случилось после броска)
 * @returns {string}
 */
export function rollMeaning(e, events) {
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
      if (e.crit) return 'Критическое попадание';
      if (e.fumble) return '1 на кубике: промах';
      return 'Назовите число мастеру: попали или нет';
    case 'init':
      return 'Назовите мастеру: это ваша инициатива';
    case 'dmg':
      return 'Назовите урон мастеру';
  }
  if (e.fail) return 'Провал сам, без броска';
  if (e.dc !== undefined && e.ok !== undefined) return `Сл ${e.dc}: ${e.ok ? 'успех' : 'провал'}`;
  return '';
}
