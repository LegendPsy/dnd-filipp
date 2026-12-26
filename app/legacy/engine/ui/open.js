// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/open.js
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeRules } from '../format/check.js';
import { createHero, openHero, bindPage } from '../store/session.js';
import { makeCloud } from '../store/cloud.js';
import { makeParty } from '../store/party.js';
import { makePost } from '../store/post.js';
import { makeLive } from '../store/live.js';
import { mountCreate } from './create/make.js';
import { mountSheet } from './sheet.js';
import { makeLearn } from './learn/host.js';
import { DRAFT_KEY } from './home.js';
import { el, btn } from './tabs/parts.js';
import { goldBtn, softBtn } from './buttons.js';
const envOf = (onChange) => ({ kv: localStorage, tab: sessionStorage, cloud: makeCloud(), onChange });
export function openMake(root, party) {
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    }
    catch (_a) { }
    mountCreate(root, {
        rules: rules2014(),
        quick,
        saved,
        onSave: (s) => {
            try {
                localStorage.setItem(DRAFT_KEY, JSON.stringify(s));
            }
            catch (_a) { }
        },
        onMenu: () => location.assign(location.pathname),
        onDone: (hero) => {
            const s = createHero(hero, envOf());
            s.flush().catch(() => { });
            try {
                localStorage.removeItem(DRAFT_KEY);
            }
            catch (_a) { }
            location.replace('?h=' + s.id + (party ? '&party=' + party : ''));
        },
    });
}
export async function openSheet(root, id, party) {
    var _a;
    const rules = makeRules(rules2014());
    const live = makeLive();
    let sheet = null;
    const env = Object.assign(envOf(() => {
        if (!s || !sheet || learn.busy)
            return;
        if (s.readonly)
            show();
        else
            sheet.swap(s.journal);
    }), { live, calm: () => learn.busy || !sheet || sheet.calm() });
    const learn = makeLearn(root, { rules, show: (tab) => show(tab) });
    const s = await openHero(id, env);
    if (!s)
        return false;
    bindPage(s, window);
    bindPage(live, window);
    if (document.visibilityState === 'hidden')
        live.rest();
    const api = makeParty();
    let post = null;
    function postNow() {
        if (!s || s.readonly || s.mode !== 'play') {
            post === null || post === void 0 ? void 0 : post.stop();
            post = null;
        }
        else if (!post) {
            post = makePost({ api, hero: s.id, store: { journal: () => s.journal, box: () => s.box(), write: (j, box) => s.commit(j, box) } });
            bindPage(post, window);
        }
        return post || undefined;
    }
    function show(tab) {
        if (!s)
            return null;
        const { hero, num } = s.journal;
        const invite = party || undefined;
        if (party)
            history.replaceState(null, '', '?h=' + s.id);
        if (s.mode === 'play' || s.readonly)
            party = null;
        sheet = mountSheet(root, {
            hero, rules, learn, journal: tab ? s.journal : { hero, past: [], ...(num ? { num, nums: [] } : {}) }, ...(tab || invite ? { tab: invite ? 'party' : tab } : {}), onStep: (j) => { s.commit(j); },
            party: { api, post: postNow(), hero: s.id, readonly: s.readonly || s.mode !== 'play', kv: localStorage, live, ver: s.ver, ready: s.ready, invite, flush: () => s.flush(),
                ...(s.readonly || s.mode === 'play' ? {} : { play: () => { s.choose('play'); show('party'); } }) },
            save: {
                id: s.id,
                link: () => s.link(location.origin + location.pathname),
                status: () => s.status(),
                flush: () => s.flush(),
            },
            onHome: () => {
                s.flush().catch(() => { }).finally(() => location.assign(location.pathname));
            },
        });
        return sheet;
    }
    if (s.mode === null && !s.readonly) {
        root.replaceChildren();
        root.classList.add('is-sheet');
        const box = el('div', 'sheet ask');
        const card = el('div', 'ask-card');
        card.append(el('h1', 'ask-q', ((_a = s.journal.hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой'), el('p', 'ask-s', 'Вы сейчас играете на сессии или просто смотрите лист? Когда смотрите, нажатия не сохраняются.'));
        const play = goldBtn('Играю на сессии', () => { s.choose('play'); show(); }, 'ask-go');
        const look = softBtn('Просто посмотреть', () => { s.choose('view'); show(); }, 'ask-look');
        card.append(play, look);
        box.append(card);
        root.append(box);
    }
    else
        show();
    return true;
}
