// Картинка портрета с телефона: уменьшается до size точек по большей стороне (герой хранится целиком на телефоне
// и на сервере). Нужна созданию героя и «Настройкам» (смена портрета потом).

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
