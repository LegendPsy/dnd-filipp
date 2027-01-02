// @ts-check
// Куда ведёт кнопка «что сделать» у отказа (Алексей: вместо «почему нельзя» писать «что сделать»; обход 2026-12-19:
// ~400 отказов ядра были без кнопки). Отказ ядра без своего go получает его здесь: по коду отказа и по команде,
// которую нажали. Свой go у отказа всегда точнее и остаётся как есть.
//
// Каждое слово из GO_KNOWN экран превращает в кнопку (noLine в engine/ui/tabs/fight.js, таблица GO).
// Проверка tests/core/refuse-go.test.js: каждый отказ, до которого доходят нажатия, — с go, и каждый go экран знает.

/** Все go, которые понимает экран. `act:<id>` — открыть это умение. */
export const GO_KNOWN = [
  // ход и бой
  'turn.start', 'turn.end', 'fight.start', 'fight.end', 'fight', 'attack',
  // отдых, «Персонаж», режимы, уровень
  'rest.short', 'rest.long', 'char', 'mode.set', 'prep.set', 'grow', 'talk',
  // хиты, смерть, состояния, облик, концентрация, действующие эффекты
  'hp.heal', 'hp.damage', 'roll.death', 'cond', 'form.leave', 'form.take', 'conc', 'onme', 'act.end',
  // магия
  'cast', 'slot', 'slot.make', 'surge',
  // вещи
  'bag', 'item.add', 'item.wear', 'item.off', 'money.add',
  // цели, союзники, призванные
  'foe', 'foe.add', 'party', 'summon', 'summon.order', 'summon.turn', 'summon.cond', 'summon.attack', 'summon.away',
  // общие: отменить шаг; выбрать другое (закрыть записку и выбрать заново)
  'undo', 'again',
];

/** Старые слова go внутри ядра, которые экран показывает тем же, что и новое. */
export const GO_SAME = /** @type {Record<string, string>} */ ({
  'foe.set': 'foe', 'foe.down': 'foe', 'ally.set': 'party', 'ally.add': 'party', 'summon.ride': 'summon',
  reroll: 'fight', 'item.uncurse': 'bag', 'item.pick': 'fight', 'book.copy': 'bag', 'surge.pick': 'surge',
});

/**
 * go для отказа без своего go.
 * @param {string} code код отказа
 * @param {any} cmd команда, которую нажали
 * @param {{fight?: any}} [st] что сейчас с героем
 * @returns {string}
 */
export function goFor(code, cmd, st = {}) {
  const t = String(cmd?.t || '');
  // герой мёртв: вернуть может только мастер, а если это ошибка нажатия — отменить последний шаг
  if (code === 'dead') return 'undo';
  if (code === 'not-my-turn') return st.fight ? 'turn.start' : 'fight.start';
  if (code === 'no-action' || code === 'no-bonus' || code === 'once' || code === 'no-second') return st.fight ? 'turn.end' : 'again';
  if (code === 'no-reaction') return 'turn.start';
  if (code === 'after-roll' || code === 'after' || code === 'late') return 'fight';
  if (code === 'with-cast' || code === 'speech' || code === 'no-ward') return 'cast';
  if (code === 'no-insp' || code === 'book') return 'char';
  if (code === 'incapacitated' && !t.startsWith('summon.')) return 'cond';
  if (code === 'immune') return t.startsWith('summon.') ? 'summon' : 'cond';
  if (code === 'charmed') return 'foe';
  // само умение кнопкой не открываем: отказ обычно и показан в его шторке, кнопка вела бы по кругу
  if (code === 'auto' || code === 'later' || code === 'used' || code === 'empty') return t === 'cast' ? 'cast' : 'again';
  // по команде: туда, где это решается
  if (t === 'use') return 'again';
  if (t === 'cast' || t === 'ready' || t === 'ready.go' || t === 'slot.set' || t === 'book.copy') return t === 'book.copy' ? 'bag' : 'cast';
  if (t === 'attack' || t === 'reroll' || t === 'zone.hit' || t === 'mark.move' || t.startsWith('roll.')) return t === 'roll.death' ? 'hp.heal' : 'fight';
  if (t === 'item.wear' || t === 'item.off' || t === 'item.ready' || t === 'item.attune') return 'item.wear';
  if (t.startsWith('item.') || t === 'money.add') return 'bag';
  if (t.startsWith('foe.')) return 'foe';
  if (t.startsWith('ally.')) return 'party';
  if (t.startsWith('summon.')) return 'summon';
  if (t.startsWith('hp.') || t === 'death.stable' || t === 'death.revive') return t === 'hp.damage' ? 'hp.damage' : 'hp.heal';
  if (t.startsWith('cond.') || t === 'stand' || t === 'exh.set') return 'cond';
  if (t === 'conc.drop' || t === 'conc.check' || t === 'act.end' || t === 'eff.add' || t === 'eff.spend') return 'onme';
  if (t === 'die.back') return 'fight';
  if (t.startsWith('form.')) return t === 'form.leave' ? 'again' : 'form.take';
  if (t.startsWith('rest.') || t === 'time.pass' || t === 'res.set' || t === 'hd.set' || t === 'insp.set' || t === 'house.set' || t === 'table.set' || t === 'mode.set' || t === 'pick.set' || t === 'prep.set') return 'char';
  if (t.startsWith('level.') || t.startsWith('gm.')) return 'grow';
  if (t.startsWith('note.') || t.startsWith('who.')) return 'talk';
  if (t.startsWith('fight.') || t.startsWith('turn.')) return 'fight';
  if (t.startsWith('surge')) return 'surge';
  return 'again';
}
