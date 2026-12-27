// СНИМОК ДОЛИНЫ. Долину видеокарта строит пару секунд. Чтобы при следующем открытии их не ждать, меню запоминает последний кадр
// и показывает его сразу, а живая долина незаметно встаёт на его место. Снимок лежит отдельно от героев и места у них не занимает.
// Подходит только точно такой же: тот же размер экрана, то же созвездие, та же долина (look). Нет снимка или негде хранить: просто строим.
const BOX = 'home-still';
const url = (/** @type {string} */ key) => `${location.origin}/${BOX}/${encodeURIComponent(key)}`;

/** @param {string} key @returns {Promise<HTMLImageElement | null>} */
export async function stillOf(key) {
  try {
    const hit = await (await caches.open(BOX)).match(url(key)); if (!hit) return null;
    const img = new Image(), at = URL.createObjectURL(await hit.blob()); img.src = at; img.alt = '';
    try { await img.decode(); } finally { URL.revokeObjectURL(at); }
    return img;
  } catch { return null; }
}

/** Запомнить кадр; лежат три последних. @param {string} key @param {Blob | null} pic */
export async function keepStill(key, pic) {
  if (!pic) return;
  try {
    const c = await caches.open(BOX), to = url(key);
    await c.delete(to); await c.put(to, new Response(pic));
    for (const r of (await c.keys()).slice(0, -3)) await c.delete(r);
  } catch { /* негде хранить: в следующий раз долина построится заново */ }
}
