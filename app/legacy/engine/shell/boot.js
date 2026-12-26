// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/boot.js
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { watchFresh } from './fresh.js';
import { readRoute } from './route.js';
import { keepFullHeight } from './viewport.js';
async function start() {
    const root = document.getElementById('app');
    if (!root)
        throw new Error('В index.html нет <main id="app">');
    if (await applyWaitingUpdate())
        return;
    keepFullHeight(root);
    const route = readRoute(location);
    const party = route.party ? '&party=' + route.party : '';
    if (route.sample) {
        const [{ makeSample }, { makeCloud }] = await Promise.all([import('../ui/samples.js'), import('../store/cloud.js')]);
        const id = await makeSample(route.sample, { kv: localStorage, tab: sessionStorage, cloud: makeCloud() });
        location.replace(id ? '?h=' + id + party : location.pathname);
        return;
    }
    if (route.make) {
        const { openMake } = await import('../ui/open.js');
        openMake(root, route.party);
    }
    else if (route.heroId) {
        const { openSheet } = await import('../ui/open.js');
        if (!(await openSheet(root, route.heroId, route.party))) {
            const { mountHome } = await import('../ui/home.js');
            mountHome(root, {
                version: VERSION, route, code: route.heroId,
                note: 'Этого героя нет на телефоне, и с сервера он не пришёл. Проверьте код или откройте ещё раз, когда будет интернет.',
            });
        }
    }
    else {
        const { mountHome } = await import('../ui/home.js');
        mountHome(root, { version: VERSION, route });
    }
    document.documentElement.dataset.ready = '1';
    registerWorker();
    watchFresh({ make: !!route.make });
}
start().catch((err) => {
    document.documentElement.dataset.ready = 'error';
    console.error(err);
});
