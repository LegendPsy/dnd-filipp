// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/dice.js
export function cryptoSource() {
    const c = globalThis.crypto;
    if (!c || !c.getRandomValues)
        throw new Error('Нет crypto.getRandomValues: честный кубик невозможен');
    return c.getRandomValues(new Uint32Array(1))[0];
}
export function uniform(n, src = cryptoSource) {
    if (!Number.isInteger(n) || n < 1 || n > 2 ** 32)
        throw new Error(`Нельзя бросить кубик с ${n} гранями`);
    const limit = 2 ** 32 - (2 ** 32 % n);
    for (;;) {
        const x = src(n) >>> 0;
        if (x < limit)
            return x % n;
    }
}
export function rollDie(sides, src = cryptoSource) {
    return 1 + uniform(sides, src);
}
export function rollDice(count, sides, src = cryptoSource) {
    const out = [];
    for (let i = 0; i < count; i++)
        out.push(rollDie(sides, src));
    return out;
}
export function rollD20(how = {}, src = cryptoSource) {
    const adv = Math.sign(how.adv || 0);
    const first = adv ? [rollDie(20, src), rollDie(20, src)] : [rollDie(20, src)];
    const dice = [...first];
    const re = how.reroll1 ? dice.indexOf(1) : -1;
    if (re >= 0)
        dice[re] = rollDie(20, src);
    let kept = adv > 0 ? Math.max(...dice) : adv < 0 ? Math.min(...dice) : dice[0];
    if (how.min && kept < how.min)
        kept = how.min;
    return { dice, first, kept, adv, ...(re >= 0 ? { re } : {}) };
}
export function rollPlan(plan, src = cryptoSource) {
    const rolls = [];
    let total = plan.k;
    for (const { n, d } of plan.dice) {
        const sign = n < 0 ? -1 : 1;
        for (let i = 0; i < Math.abs(n); i++) {
            const v = rollDie(d, src);
            rolls.push({ d, v, sign });
            total += sign * v;
        }
    }
    return { rolls, k: plan.k, total };
}
