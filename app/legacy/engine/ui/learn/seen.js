// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/seen.js
const DONE = 'learn-done', AT = 'learn-at';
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
export function doneAt() {
    try {
        return JSON.parse(localStorage.getItem(AT) || '{}') || {};
    }
    catch (_a) {
        return {};
    }
}
export function markDone(id, door) {
    if (door && !doneSet().has(id))
        try {
            localStorage.setItem(AT, JSON.stringify({ ...doneAt(), [id]: door }));
        }
        catch (_a) { }
    add(DONE, id);
}
