// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/boot.js
import { VERSION } from './version.js';
import { applyWaitingUpdate, registerWorker } from './update.js';
import { wholeApp } from './whole.js';
import { watchFresh } from './fresh.js';
import { readRoute } from './route.js';
import { keepFullHeight } from './viewport.js';
import { mountWinBack } from '../ui/win-back.js';
async function start() {
    const root = document.getElementById('app');
    if (!root)
        throw new Error('В index.html нет <main id="app">');
    if (await applyWaitingUpdate())
        return;
    keepFullHeight(root);
    mountWinBack();
    await wholeApp();
    if (/[#&]state=/.test(location.hash)) {
        const { cameBack } = await import('../ui/account.js');
        if (await cameBack(root, localStorage))
            return started(false);
    }
    const route = readRoute(location);
    if (route.door) {
        const { doorPage } = await import('../ui/account.js');
        doorPage(root, route.door, localStorage);
        return started(false);
    }
    if (route.make || route.heroId || route.sample) {
        const { mayPlay } = await import('../store/gate.js');
        if (!mayPlay(localStorage)) {
            const { mountHome } = await import('../ui/home.js');
            await mountHome(root, { version: VERSION, route, held: true });
            return started(false);
        }
    }
    const party = route.party ? '&party=' + route.party : '';
    let full = false;
    if (route.sample) {
        const [{ makeSample, SAMPLES }, { makeCloud }] = await Promise.all([import('../ui/samples.js'), import('../store/cloud.js')]);
        const id = await makeSample(route.sample, { kv: localStorage, tab: sessionStorage, cloud: makeCloud() });
        if (id) {
            location.replace('?h=' + id + party);
            return;
        }
        full = route.sample in SAMPLES;
    }
    if (route.make) {
        const { openMake } = await import('../ui/open.js');
        openMake(root, route.party);
    }
    else if (route.heroId) {
        const { openSheet } = await import('../ui/open.js');
        const opened = await openSheet(root, route.heroId, route.party);
        if (opened !== true) {
            const { mountHome } = await import('../ui/home.js');
            await mountHome(root, {
                version: VERSION, route, code: route.heroId,
                note: opened === 'sign' ? 'Этот герой хранится в аккаунте. Войдите через Google, и он появится среди ваших.'
                    : opened === 'other' ? 'Этот герой в другом аккаунте Google, открыть его может только хозяин.'
                        : 'Этого героя нет на этом устройстве, и с сервера он не пришёл. Откройте его ещё раз, когда будет интернет.',
            });
        }
    }
    else {
        const { mountHome } = await import('../ui/home.js');
        await mountHome(root, { version: VERSION, route, ...(full ? { note: 'Этот герой не открылся: на устройстве кончилось место. Уберите ненужных героев и попробуйте ещё раз.' } : {}) });
    }
    started(!!route.make);
}
function started(make) {
    document.documentElement.dataset.ready = '1';
    registerWorker();
    watchFresh({ make });
}
start().catch((err) => {
    document.documentElement.dataset.ready = 'error';
    console.error(err);
});
