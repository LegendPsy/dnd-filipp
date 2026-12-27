// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/calm.js
export function calm(make, end, k, parts = []) {
    const line = [[0, 0, k]], add = (s, to) => { const [a, r, z] = line[line.length - 1]; if (s === a)
        line.pop(); line.push([s, r + (s - a) * z, to]); };
    for (const [a, b, z] of parts) {
        add(a, z);
        add(b, k);
    }
    const pick = (v, i) => { let l = line[0]; for (const x of line)
        if (x[i] <= v)
            l = x; return l; };
    const real = (s) => { const [a, r, z] = pick(s, 0); return r + (s - a) * z; }, scene = (t) => { const [a, r, z] = pick(t, 1); return a + (t - r) / z; };
    const slow = (S) => (n, kf, op) => {
        const T = +(op.delay || 0), D = +(op.duration || 0), R = real(T), L = real(T + D) - R, at = kf.map((f, i) => { var _a; return (_a = f.offset) !== null && _a !== void 0 ? _a : (i ? (i === kf.length - 1 ? 1 : null) : 0); });
        for (let i = 1; i < at.length; i++)
            if (at[i] === null) {
                let j = i;
                while (at[j] === null)
                    j++;
                const a = (at[i - 1]), b = (at[j]);
                for (let m = i; m < j; m++)
                    at[m] = a + (b - a) * (m - i + 1) / (j - i + 1);
            }
        return S.move(n, kf.map((f, i) => ({ ...f, offset: L ? Math.min(1, (real(T + D * (at[i])) - R) / L) : at[i] })), { ...op, delay: R, duration: L });
    };
    return [(w) => {
            let live = false;
            const S = Object.create(w.S), was = slow(w.S);
            S.move = (n, kf, op) => (live ? w.S.move(n, kf, op) : was(n, kf, op));
            const p = make({ ...w, S }), step = p.step, ms = p.ms;
            return { ...p, ms: ms === undefined ? ms : real(ms), step(t, o) { live = true; return step.call(p, scene(t), o); } };
        }, Math.round(real(end))];
}
