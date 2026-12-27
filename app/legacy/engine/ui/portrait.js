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
export const PIC_MAX = 150000;
export const PIC_HEAVY = 400000;
function light(cv) {
    var _a;
    let out = cv.toDataURL('image/webp', .85);
    const type = out.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
    for (const k of [1, .75, .5, .25]) {
        let c = cv;
        if (k < 1) {
            c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(cv.width * k));
            c.height = Math.max(1, Math.round(cv.height * k));
            (_a = c.getContext('2d')) === null || _a === void 0 ? void 0 : _a.drawImage(cv, 0, 0, c.width, c.height);
        }
        for (const q of [.85, .7, .55]) {
            if (out.length <= PIC_MAX)
                return out;
            out = c.toDataURL(type, q);
        }
    }
    return out;
}
export async function refit(src, size) {
    const img = new Image();
    img.src = src;
    try {
        await img.decode();
    }
    catch (_a) {
        return null;
    }
    return draw(img, img.naturalWidth, img.naturalHeight, size);
}
function draw(pic, w, h, size) {
    const k = Math.min(1, size / Math.max(w, h)), cv = document.createElement('canvas'), g = cv.getContext('2d');
    if (!g)
        return null;
    cv.width = Math.round(w * k);
    cv.height = Math.round(h * k);
    g.drawImage(pic, 0, 0, cv.width, cv.height);
    return light(cv);
}
export async function shrink(f, size) {
    try {
        const bmp = await createImageBitmap(f);
        return draw(bmp, bmp.width, bmp.height, size);
    }
    catch (_a) {
        return null;
    }
}
