// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/host.js
export function makeLearn(root, o) {
    let busy = false;
    const start = async (l, topic) => {
        var _a;
        const [{ runLesson }, win] = await Promise.all([import('./run.js'), import('./window.js')]);
        const tab = (_a = (root.querySelector('.sheet'))) === null || _a === void 0 ? void 0 : _a.dataset.tab;
        const run = (x) => {
            busy = true;
            runLesson(root, {
                rules: o.rules, lesson: x, next: win.nextOf(x, topic), door: topic === null || topic === void 0 ? void 0 : topic.door,
                onEnd: (n) => {
                    if (n) {
                        run(n);
                        return;
                    }
                    busy = false;
                    const sheet = o.show(tab);
                    win.learnSheet(sheet.ctx);
                    if (topic)
                        win.topicSheet(sheet.ctx, topic);
                },
            });
        };
        run(l);
    };
    return {
        open: (ctx, own) => {
            let late = false;
            const other = () => { late = true; };
            window.addEventListener('click', other, { capture: true, once: true });
            import('./window.js').then((m) => () => m.learnSheet(ctx, own), () => own).then((show) => { window.removeEventListener('click', other, true); if (!late)
                show(); });
        },
        start,
        get busy() { return busy; },
    };
}
