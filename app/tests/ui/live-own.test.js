// ЖИВЫЕ ЭФФЕКТЫ ИНТЕРФЕЙСА, ТРЕТИЙ НАБОР (Алексей 2026-12-25: «Все нравится»): свои механики классов, без бросков.
// Сами события: tests/helpers/live-own.js.
import { test, before, after } from 'node:test';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { playAll } from '../helpers/live.js';
import { OWN } from '../helpers/live-own.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const part of [0, 1, 2, 3]) {
  test(`третий набор: играет, прерывается нажатием и оставляет лист ровно таким, каким он стал (${part + 1} из 4)`, () => playAll(browser, server, OWN.filter((_, i) => i % 4 === part)));
}
