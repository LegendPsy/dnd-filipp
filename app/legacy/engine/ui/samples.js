// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/samples.js
import { listLocal } from '../store/local.js';
import { makeCloud } from '../store/cloud.js';
import { signedRpc } from '../store/account.js';
export const SAMPLES = ({
    wiz20: { n: 'Тестовый волшебник 20 уровня', name: 'Тестовый волшебник', line: '20 уровень · Волшебник', cls: 'wizard', load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
    art20: { n: 'Тестовый изобретатель 20 уровня', name: 'Тестовый изобретатель', line: '20 уровень · Изобретатель', cls: 'artificer', load: async () => (await import('../../samples/art20.js')).ART20 },
    druid14: { n: 'Тестовый друид 14 уровня', name: 'Тестовый друид', line: '14 уровень · Друид', cls: 'druid', load: async () => (await import('../../samples/druid14.js')).DRUID14 },
    sorc5: { n: 'Тестовый чародей 5 уровня', name: 'Тестовый чародей', line: '5 уровень · Чародей', cls: 'sorcerer', load: async () => (await import('../../samples/sorc5.js')).SORC5 },
    tembel: { n: 'Тембель, варвар 3 уровня', name: 'Тембель', line: '3 уровень · Варвар', cls: 'barbarian', load: async () => (await import('../../samples/tembel.js')).TEMBEL },
});
const keyOf = (name) => 'app-sample:' + name;
const goneKey = (name) => 'app-sample-gone:' + name;
export function sampleGone(name, kv) {
    try {
        return kv.getItem(goneKey(name)) === '1';
    }
    catch (_a) {
        return false;
    }
}
export function hideSample(name, kv) {
    try {
        kv.setItem(goneKey(name), '1');
    }
    catch (_a) { }
}
export function showSample(name, kv) {
    try {
        kv.removeItem(goneKey(name));
    }
    catch (_a) { }
}
export function sampleId(name, kv) {
    let id = null;
    try {
        id = kv.getItem(keyOf(name));
    }
    catch (_a) { }
    if (!id)
        return null;
    return listLocal((kv)).some((h) => h.id === id) ? id : null;
}
export function isSample(id, kv) {
    try {
        return Object.keys(SAMPLES).some((k) => kv.getItem(keyOf(k)) === id);
    }
    catch (_a) {
        return false;
    }
}
export function heroCloud(kv) {
    const mine = makeCloud({ rpc: signedRpc({ kv }) }), plain = makeCloud();
    const of = (id) => (isSample(id, kv) ? plain : mine);
    return {
        ...mine,
        save: (id, hero, base) => of(id).save(id, hero, base),
        load: (id, have) => of(id).load(id, have),
        remove: (id) => (of(id)).remove(id),
        back: (id) => (of(id)).back(id),
    };
}
export async function makeSample(name, env) {
    const s = SAMPLES[name];
    if (!s)
        return null;
    try {
        env.kv.removeItem(goneKey(name));
    }
    catch (_a) { }
    const have = sampleId(name, env.kv);
    if (have)
        return have;
    const { createHero } = await import('../store/session.js');
    const sess = createHero(await s.load(), env);
    if (!sess)
        return null;
    await sess.flush().catch(() => { });
    sess.close();
    try {
        env.kv.setItem(keyOf(name), sess.id);
    }
    catch (_b) { }
    return sess.id;
}
