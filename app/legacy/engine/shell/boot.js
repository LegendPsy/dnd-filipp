// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/boot.js
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { readRoute } from './route.js';
async function start() {
    const root = document.getElementById('app');
    if (!root)
        throw new Error('В index.html нет <main id="app">');
    if (await applyWaitingUpdate())
        return;
    const route = readRoute(location);
    const { mountHome } = await import('../ui/home.js');
    mountHome(root, { version: VERSION, route });
    document.documentElement.dataset.ready = '1';
    registerWorker();
}
start().catch((err) => {
    document.documentElement.dataset.ready = 'error';
    console.error(err);
});
