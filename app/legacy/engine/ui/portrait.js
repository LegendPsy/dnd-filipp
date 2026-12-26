// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/portrait.js
export async function shrinkUrl(src, size) {
    const img = new Image();
    img.src = src;
    try {
        await img.decode();
    }
    catch (_a) {
        return null;
    }
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    if (!g)
        return null;
    cv.width = cv.height = size;
    const k = size / Math.min(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
    g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    const webp = cv.toDataURL('image/webp', .82);
    return webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/jpeg', .82);
}
export async function shrink(f, size) {
    try {
        const bmp = await createImageBitmap(f);
        const k = Math.min(1, size / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * k);
        cv.height = Math.round(bmp.height * k);
        const g = cv.getContext('2d');
        if (!g)
            return null;
        g.drawImage(bmp, 0, 0, cv.width, cv.height);
        return cv.toDataURL('image/webp', 0.85);
    }
    catch (_a) {
        return null;
    }
}
