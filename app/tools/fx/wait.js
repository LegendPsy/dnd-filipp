// НАРИСОВАНО, НО ЕЩЁ НЕ В ПРИЛОЖЕНИИ. Алексей одобрил эти эффекты 2026-12-26 и просил пока не вливать: они войдут вместе с общей
// работой над всеми эффектами. Лежат в ветке claude/live-fx-conc-2. Рисовать их заново не надо. Когда ветка вольётся, список сам
// увидит их в коде, и этот файл можно опустошить.
export const WAIT = new Set([
  // концентрация, части 1 и 2, и заклинания со своим способом
  'friends', 'true-strike', 'guidance', 'resistance', 'bane', 'bless', 'detect-magic', 'expeditious-retreat', 'fog-cloud', 'protection-from-evil-and-good', 'silent-image', 'entangle',
  'faerie-fire', 'hex', 'hunters-mark', 'searing-smite', 'cause-fear', 'tashas-hideous-laughter', 'divine-favor', 'shield-of-faith', 'compelled-duel', 'ensnaring-strike', 'hold-person',
  'invisibility', 'web', 'moonbeam', 'daylight', 'haste', 'hypnotic-pattern', 'sleet-storm', 'dimension-door', 'wall-of-force',
  // умения со своим способом: крылья, дым, тень, дверь
  'tinker-light', 'dragon-wings', 'otherworldly-wings', 'hidden-paths-self', 'arcane-charge', 'benign-transposition', 'corona-of-light', 'steps-of-night', 'elemental-gift-flight',
  'turn-the-unholy', 'turn-the-faithless', 'shadow-step', 'infectious-inspiration',
]);
