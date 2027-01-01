// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/samples.js
import { listLocal } from '../store/local.js';
import { makeCloud } from '../store/cloud.js';
import { signedRpc } from '../store/account.js';
export const SAMPLES = ({
    wiz20: { load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
    art20: { load: async () => (await import('../../samples/art20.js')).ART20 },
    druid14: { load: async () => (await import('../../samples/druid14.js')).DRUID14 },
    sorc5: { load: async () => (await import('../../samples/sorc5.js')).SORC5 },
    tembel: { load: async () => (await import('../../samples/tembel.js')).TEMBEL },
});
const keyOf = (name) => 'app-sample:' + name;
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
    catch (_a) { }
    return sess.id;
}
