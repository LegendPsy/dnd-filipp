// Картинка портрета с телефона: уменьшается до size точек по большей стороне (герой хранится целиком на телефоне
// и на сервере). Нужна созданию героя и «Настройкам» (смена портрета потом).

/** Уже готовая картинка поменьше: портрет для карточки у соратников (квадрат, как в кружке). @param {string} src data:image/… @param {number} size @returns {Promise<string | null>} */
export async function shrinkUrl(src, size) {
  const img = new Image();
  img.src = src;
  try { await img.decode(); } catch { return null; }
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  if (!g) return null;
  cv.width = cv.height = size;
  const k = size / Math.min(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
  g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  // айфон в webp не умеет и отдал бы тяжёлый png
  const webp = cv.toDataURL('image/webp', .82);
  return webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/jpeg', .82);
}

/** Самый тяжёлый портрет, который получается у приложения, в знаках: запас до предела сервера (500 тысяч) большой. */
export const PIC_MAX = 150_000;
/** Тяжелее этого сервер не берёт героя вместе с портретом: такой портрет, сделанный прежней версией, ужимается при открытии. */
export const PIC_HEAVY = 400_000;

/**
 * Картинка строкой, всегда не тяжелее PIC_MAX. Айфон в webp не умеет и молча отдаёт png: лёгкий (рисунок с прозрачным
 * краем) годится, тяжёлый (фотография) — в jpeg. Не влезло — сначала хуже качество, потом меньше размер.
 * @param {HTMLCanvasElement} cv
 */
function light(cv) {
  let out = cv.toDataURL('image/webp', .85);
  const type = out.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
  for (const k of [1, .75, .5, .25]) {
    let c = cv;
    if (k < 1) {
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(cv.width * k));
      c.height = Math.max(1, Math.round(cv.height * k));
      c.getContext('2d')?.drawImage(cv, 0, 0, c.width, c.height);
    }
    for (const q of [.85, .7, .55]) {
      if (out.length <= PIC_MAX) return out;
      out = c.toDataURL(type, q);
    }
  }
  return out;
}

/** Тяжёлый портрет прежней версии — полегче, вид тот же. @param {string} src @param {number} size @returns {Promise<string | null>} */
export async function refit(src, size) {
  const img = new Image();
  img.src = src;
  try { await img.decode(); } catch { return null; }
  return draw(img, img.naturalWidth, img.naturalHeight, size);
}

/** @param {CanvasImageSource} pic @param {number} w @param {number} h @param {number} size */
function draw(pic, w, h, size) {
  const k = Math.min(1, size / Math.max(w, h)), cv = document.createElement('canvas'), g = cv.getContext('2d');
  if (!g) return null;
  cv.width = Math.round(w * k);
  cv.height = Math.round(h * k);
  g.drawImage(pic, 0, 0, cv.width, cv.height);
  return light(cv);
}

/**
 * @param {File} f @param {number} size @returns {Promise<string|null>} data:image/… или null, если картинка не читается
 */
export async function shrink(f, size) {
  try {
    const bmp = await createImageBitmap(f);
    return draw(bmp, bmp.width, bmp.height, size);
  } catch {
    return null;
  }
}
