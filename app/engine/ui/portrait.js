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

/**
 * @param {File} f @param {number} size @returns {Promise<string|null>} data:image/… или null, если картинка не читается
 */
export async function shrink(f, size) {
  try {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, size / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k);
    cv.height = Math.round(bmp.height * k);
    const g = cv.getContext('2d');
    if (!g) return null;
    g.drawImage(bmp, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/webp', 0.85);
  } catch {
    return null;
  }
}
