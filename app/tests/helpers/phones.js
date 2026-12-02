// Четыре телефона для проверок. Размеры это видимая часть экрана в браузере
// (без адресной строки), как их даёт Playwright: так проверка строже, чем «весь экран».
import { devices } from 'playwright';

/** @typedef {{ name: string, file: string, options: import('playwright').BrowserContextOptions }} Phone */

/** @param {string} name @param {string} file */
const phone = (name, file) => {
  const { defaultBrowserType, ...options } = devices[name];
  return { name, file, options };
};

/** @type {Phone[]} */
export const PHONES = [
  phone('Galaxy S8', 'galaxy-s8'), //          360 × 740, маленький Android
  phone('iPhone SE (3rd gen)', 'iphone-se'), // 375 × 667, самый низкий экран
  phone('iPhone 14', 'iphone-14'), //          390 × 664 в Safari с панелями
  phone('Pixel 7', 'pixel-7'), //              412 × 839, большой Android
];
