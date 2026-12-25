// ЖИВЫЕ ЭФФЕКТЫ ИНТЕРФЕЙСА, ВТОРОЙ НАБОР (Алексей 2026-12-25: «я бы хотел, чтобы ты сделал вообще все… только все, что с
// бросками, не надо»). Сами события: tests/helpers/live-more.js.
import { test, before, after } from 'node:test';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { playAll } from '../helpers/live.js';
import { MORE } from '../helpers/live-more.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const part of [0, 1, 2, 3]) {
  test(`второй набор: играет, прерывается нажатием и оставляет лист ровно таким, каким он стал (${part + 1} из 4)`, () => playAll(browser, server, MORE.filter((_, i) => i % 4 === part)));
}
