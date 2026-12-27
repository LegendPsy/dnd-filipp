// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home/still.js
const BOX = 'home-still';
const url = (key) => `${location.origin}/${BOX}/${encodeURIComponent(key)}`;
export async function stillOf(key) {
    try {
        const hit = await (await caches.open(BOX)).match(url(key));
        if (!hit)
            return null;
        const img = new Image(), at = URL.createObjectURL(await hit.blob());
        img.src = at;
        img.alt = '';
        try {
            await img.decode();
        }
        finally {
            URL.revokeObjectURL(at);
        }
        return img;
    }
    catch (_a) {
        return null;
    }
}
export async function keepStill(key, pic) {
    if (!pic)
        return;
    try {
        const c = await caches.open(BOX), to = url(key);
        await c.delete(to);
        await c.put(to, new Response(pic));
        for (const r of (await c.keys()).slice(0, -3))
            await c.delete(r);
    }
    catch (_a) { }
}
