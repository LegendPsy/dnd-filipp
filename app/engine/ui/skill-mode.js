// @ts-check
// Режим листа (Алексей 2026-12-25: «на место вопросика поместим кнопку переключения режимов про и новичок»).
//   'novice' — «Новичок»: у полей «Боя» слова, что это и сколько раз за ход; описание открывается сразу целиком;
//   'pro'    — «Про»: на листе только числа и знаки; в карточке числа и дело, текст за «Читать целиком».
// Правила, числа и состав листа в обоих режимах одни и те же: меняется только, сколько лист объясняет.
// Выбор помнит устройство (ключ app-skill). На стенде и в проверках можно задать адресом: ?skill=pro.

/** @typedef {'novice'|'pro'} Skill */

const KEY = 'app-skill';
/** @type {Skill | ''} */
let now = '';

/** @param {unknown} v @returns {Skill} */
const clean = (v) => (v === 'pro' ? 'pro' : 'novice');

/** Какой режим сейчас. @returns {Skill} */
export function skill() {
  if (now) return now;
  try {
    now = clean(new URLSearchParams(globalThis.location?.search || '').get('skill') || globalThis.localStorage?.getItem(KEY));
  } catch { now = 'novice'; }
  return now;
}

/** Выбрать режим: запомнить на устройстве. @param {Skill} v */
export function setSkill(v) {
  now = clean(v);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
}

/** Имена режимов на экране. @type {Record<Skill, string>} */
export const SKILL_NAMES = { novice: 'Новичок', pro: 'Про' };

/** Знаки: росток у новичка, корона у «Про». @type {Record<Skill, string>} */
const SIGNS = {
  novice: '<path d="M12 21.5V11.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
    + '<path d="M11.8 13.6C5.6 13.9 2.6 10.4 2.6 5.2c5.6-.3 9.2 2.6 9.2 8.4z" fill="currentColor"/>'
    + '<path d="M12.6 10.6c0-4.9 3.1-7.7 8.8-7.6.1 5-2.9 8-8.8 7.6z" fill="currentColor"/>',
  pro: '<path d="M3.4 17.2 2 6.6l5.6 4.2L12 3.6l4.4 7.2L22 6.6l-1.4 10.6z" fill="currentColor"/>'
    + '<path d="M4 20.4h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};

/** Рисунок знака режима. @param {Skill} v */
export const skillSign = (v) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[v]}</svg>`;
