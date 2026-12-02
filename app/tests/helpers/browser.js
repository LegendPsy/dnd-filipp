// Запуск браузера для проверок. Здесь и в CI один и тот же Chromium от Playwright.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Папка для снимков проверок (в git не попадает). */
export const OUT_DIR = fileURLToPath(new URL('../out/', import.meta.url));
mkdirSync(OUT_DIR, { recursive: true });

export function launch() {
  return chromium.launch();
}

/**
 * Собирает ошибки страницы: исключения и console.error.
 * @param {import('playwright').Page} page
 * @returns {string[]} массив, который пополняется сам
 */
export function watchErrors(page) {
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (e) => errors.push('исключение: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console.error: ' + m.text());
  });
  return errors;
}

/**
 * Ждёт, пока приложение покажет экран (boot.js ставит data-ready="1").
 * @param {import('playwright').Page} page
 */
export async function waitReady(page) {
  await page.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 15000 });
  return page.evaluate(() => document.documentElement.dataset.ready);
}

/**
 * Ждёт, пока страницей управляет сервис-воркер (значит, приложение уже лежит на телефоне).
 * @param {import('playwright').Page} page
 */
export async function waitWorker(page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });
}
