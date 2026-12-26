// @ts-check
// Код партии и ссылка-приглашение: шесть знаков, которые говорят вслух. Отдельно от party.js, чтобы главная не тянула ядро.

/** Знаки кода партии: без 0 O 1 I L. */
export const CODE_ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Русские буквы, похожие на латинские (игрок набрал код на русской раскладке). */
const LOOK = /** @type {Record<string, string>} */ ({
  А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', З: '3', Б: '6', Ч: '4',
});

/**
 * Код, как его понимает сервер: заглавные латинские, без пробелов и чёрточек; русские двойники заменены.
 * @param {string} text @returns {string} шесть знаков или '' (так код не бывает)
 */
export function normCode(text) {
  const s = String(text || '').toUpperCase().replace(/[А-ЯЁ]/g, (c) => LOOK[c] || c).replace(/[^0-9A-Z]/g, '');
  return s.length === 6 && [...s].every((c) => CODE_ABC.includes(c)) ? s : '';
}

/** Код для глаз: K7M-4PX. @param {string} code */
export const showCode = (code) => (code && code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code || '');

/** Ссылка-приглашение: открыл, и приложение спросит, войти ли в партию. @param {string} code @param {string} base адрес приложения */
export const inviteLink = (code, base) => `${base}?party=${code}`;

/**
 * Приглашение другу: что сделать, по шагам. Ссылка внутри слов, чтобы любой мессенджер отправил всё вместе.
 * @param {string} code @param {string} base
 */
export const inviteText = (code, base) => [
  'Зову в нашу партию!',
  `1. Откройте ссылку: ${inviteLink(code, base)}`,
  '2. Выберите своего героя или создайте нового.',
  '3. Нажмите «Играю на сессии», потом «Войти».',
  '',
  `Приложение уже стоит на экране «Домой»? Откройте героя там: «Партия», «Меня позвали», код ${showCode(code)}.`,
].join('\n');
