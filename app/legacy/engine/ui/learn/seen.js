// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/seen.js
const DONE = 'learn-done', USED = 'learn-used';
function read(key) {
    try {
        return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
    }
    catch (_a) {
        return new Set();
    }
}
const kept = {};
function add(key, id) {
    const s = (kept[key] || (kept[key] = read(key)));
    if (s.has(id))
        return;
    s.add(id);
    try {
        localStorage.setItem(key, JSON.stringify([...s]));
    }
    catch (_a) { }
}
export const doneSet = () => read(DONE);
export const markDone = (id) => add(DONE, id);
export const markUsed = (cmd) => add(USED, cmd.t);
export const usedSet = () => read(USED);
