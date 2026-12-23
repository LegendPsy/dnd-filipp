// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/samples.js
import { listLocal } from '../store/local.js';
export const SAMPLES = ({
    wiz20: { n: 'Тестовый волшебник 20 уровня', name: 'Тестовый волшебник', line: '20 уровень · Волшебник', cls: 'wizard', load: async () => (await import('../../samples/wiz20.js')).WIZ20 },
    art20: { n: 'Тестовый изобретатель 20 уровня', name: 'Тестовый изобретатель', line: '20 уровень · Изобретатель', cls: 'artificer', load: async () => (await import('../../samples/art20.js')).ART20 },
    druid14: { n: 'Тестовый друид 14 уровня', name: 'Тестовый друид', line: '14 уровень · Друид', cls: 'druid', load: async () => (await import('../../samples/druid14.js')).DRUID14 },
    sorc5: { n: 'Тестовый чародей 5 уровня', name: 'Тестовый чародей', line: '5 уровень · Чародей', cls: 'sorcerer', load: async () => (await import('../../samples/sorc5.js')).SORC5 },
    tembel: { n: 'Тембель, варвар 3 уровня', name: 'Тембель', line: '3 уровень · Варвар', cls: 'barbarian', load: async () => (await import('../../samples/tembel.js')).TEMBEL },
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
export async function makeSample(name, env) {
    const s = SAMPLES[name];
    if (!s)
        return null;
    const have = sampleId(name, env.kv);
    if (have)
        return have;
    const { createHero } = await import('../store/session.js');
    const sess = createHero(await s.load(), env);
    await sess.flush().catch(() => { });
    sess.close();
    try {
        env.kv.setItem(keyOf(name), sess.id);
    }
    catch (_a) { }
    return sess.id;
}
