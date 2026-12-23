// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/turn-over.js
const FAR = 'perspective(1400px)';
export function turnOver(pane, free) {
    let stop = null;
    return {
        get busy() { return !!stop; },
        settle() { if (pane.dataset.turn === 'down')
            stop === null || stop === void 0 ? void 0 : stop(); },
        take(dir) {
            stop === null || stop === void 0 ? void 0 : stop();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof pane.animate !== 'function' || !pane.childElementCount)
                return () => { };
            const old = (pane.cloneNode(true));
            old.classList.add('is-old-side');
            old.inert = true;
            old.setAttribute('aria-hidden', 'true');
            const scrolled = [...pane.querySelectorAll('*')].map((e, i) => ([i, e.scrollTop])).filter(([, y]) => y > 0);
            pane.after(old);
            const kids = old.querySelectorAll('*');
            for (const [i, y] of scrolled)
                kids[i].scrollTop = y;
            let live = true;
            let run = null;
            const end = () => {
                if (!live)
                    return;
                live = false;
                stop = null;
                run === null || run === void 0 ? void 0 : run.cancel();
                old.remove();
                pane.style.visibility = '';
                delete pane.dataset.turn;
            };
            stop = end;
            const up = () => {
                if (!live)
                    return;
                pane.dataset.turn = 'up';
                run = old.animate([
                    { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)' },
                    { transform: `${FAR} rotateY(${90 * dir}deg) scale(.94)`, filter: 'brightness(.5)' },
                ], { duration: 270, easing: 'cubic-bezier(.55, .04, .8, .6)', fill: 'forwards' });
                run.onfinish = down;
            };
            const down = () => {
                if (!live)
                    return;
                old.remove();
                pane.style.visibility = '';
                pane.dataset.turn = 'down';
                run = pane.animate([
                    { transform: `${FAR} rotateY(${-90 * dir}deg) scale(.94)`, filter: 'brightness(.5)', offset: 0, easing: 'cubic-bezier(.3, .35, .75, .85)' },
                    { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)', offset: .64, easing: 'cubic-bezier(.2, .7, .5, 1)' },
                    { transform: `${FAR} rotateY(${-4 * dir}deg) scale(1)`, filter: 'brightness(.97)', offset: .8, easing: 'cubic-bezier(.5, 0, .8, .5)' },
                    { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)', offset: 1 },
                ], { duration: 400 });
                run.onfinish = end;
            };
            return () => {
                if (!live)
                    return;
                pane.style.visibility = 'hidden';
                pane.dataset.turn = 'wait';
                let clear = 0;
                const wait = () => {
                    if (!live)
                        return;
                    if (!pane.isConnected) {
                        end();
                        return;
                    }
                    clear = free() ? clear + 1 : 0;
                    if (clear > 3)
                        up();
                    else
                        requestAnimationFrame(wait);
                };
                requestAnimationFrame(wait);
            };
        },
    };
}
