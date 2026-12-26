// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/party-code.js
export const CODE_ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const LOOK = ({
    А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', З: '3', Б: '6', Ч: '4',
});
export function normCode(text) {
    const s = String(text || '').toUpperCase().replace(/[А-ЯЁ]/g, (c) => LOOK[c] || c).replace(/[^0-9A-Z]/g, '');
    return s.length === 6 && [...s].every((c) => CODE_ABC.includes(c)) ? s : '';
}
export const showCode = (code) => (code && code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code || '');
export const inviteLink = (code, base) => `${base}?party=${code}`;
export const inviteText = (code, base) => [
    'Зову в нашу партию!',
    `1. Откройте ссылку: ${inviteLink(code, base)}`,
    '2. Выберите своего героя или создайте нового.',
    '3. Нажмите «Играю на сессии», потом «Войти».',
    '',
    `Приложение уже стоит на экране «Домой»? Откройте героя там: «Партия», «Меня позвали», код ${showCode(code)}.`,
].join('\n');
