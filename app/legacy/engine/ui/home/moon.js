// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home/moon.js
export function moonOf(d = new Date()) {
    const age = ((d.getTime() / 864e5 - 10962.76) % 29.530589 + 29.530589) % 29.530589, a = age / 29.530589 * Math.PI * 2;
    return [(1 - Math.cos(a)) / 2, a < Math.PI ? 1 : -1];
}
