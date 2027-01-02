// Стол, где открыты обе основы: пока «Правила 2024» закрыты (rules/table.js, READY), проверки экранов открывают их сами, в браузере.
// Классам, у которых ещё нет записи 2024 года, подкладываются пробные (tests/rules/late-classes.js), как в проверках чисел.
// Откроют основу на сайте — первая замена станет ненужной, проверки останутся верными.

/** @param {import('playwright').BrowserContext} ctx */
export const bothYears = (ctx) => ctx.route('**/rules/table.js*', async (route) => {
  const res = await route.fetch(), code = await res.text();
  await route.fulfill({ response: res, body: "import '../tests/rules/late-classes.js';\n" + code.replace('const READY = [BASE];', "const READY = [BASE, '2024'];") });
});
