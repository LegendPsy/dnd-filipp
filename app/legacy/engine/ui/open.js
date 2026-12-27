// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/open.js
import { rules2014 } from '../../rules/2014/index.js';
import { quick } from '../../rules/2014/create/quick.js';
import { makeRules } from '../format/check.js';
import { createHero, openHero, bindPage } from '../store/session.js';
import { putRoom, isKept, setKept } from '../store/local.js';
import { makeCloud } from '../store/cloud.js';
import { makeParty } from '../store/party.js';
import { makePost } from '../store/post.js';
import { makeLive } from '../store/live.js';
import { mountCreate } from './create/make.js';
import { mountSheet } from './sheet.js';
import { savedLook, wearLook } from './skin.js';
import { makeLearn } from './learn/host.js';
import { DRAFT_KEY } from './home.js';
import { el, btn } from './tabs/parts.js';
import { goldBtn, softBtn } from './buttons.js';
import { shareLink } from './hero-link.js';
import { saveWords } from './settings.js';
import { refit, PIC_HEAVY } from './portrait.js';
const envOf = (onChange) => ({ kv: localStorage, tab: sessionStorage, cloud: makeCloud(), onChange });
const LINK_WORDS = 'Отправьте ссылку на него себе, в заметки или сообщения: по ней он вернётся, если телефон потеряется или браузер сотрёт свою память.';
const saveOf = (s) => ({
    id: s.id,
    link: () => s.link(location.origin + location.pathname),
    status: () => s.status(),
    flush: () => s.flush(),
    kept: () => setKept(localStorage, s.id),
});
function askCard(root, s, words) {
    var _a;
    root.replaceChildren();
    root.classList.add('is-sheet');
    const box = el('div', 'sheet ask'), card = el('div', 'ask-card');
    card.append(el('h1', 'ask-q', ((_a = s.journal.hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой'), el('p', 'ask-s', words));
    box.append(card);
    root.append(box);
    return card;
}
const BORN_KEY = 'app-hero-born';
export function openMake(root, party) {
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    }
    catch (_a) { }
    const keep = (x) => {
        var _a;
        if (putRoom(localStorage, DRAFT_KEY, JSON.stringify(x)))
            return 'весь';
        if (((_a = x.d) === null || _a === void 0 ? void 0 : _a.portrait) && putRoom(localStorage, DRAFT_KEY, JSON.stringify({ ...x, d: { ...x.d, portrait: null } })))
            return 'без портрета';
        return '';
    };
    let kept = 'весь';
    mountCreate(root, {
        rules: rules2014(),
        quick,
        saved,
        onSave: (x) => { kept = keep(x); },
        onMenu: () => location.assign(location.pathname),
        onDone: (hero) => {
            const s = createHero(hero, envOf());
            if (!s) {
                return 'На этом устройстве кончилось место, герой не записан. ' + (kept
                    ? `Ваши ответы целы${kept === 'весь' ? '' : ', только портрет придётся выбрать ещё раз'}: нажмите «В меню», уберите ненужных героев и вернитесь.`
                    : 'Не закрывайте эту страницу: уберите ненужных героев на главной с другой вкладки и нажмите ещё раз.');
            }
            try {
                localStorage.removeItem(DRAFT_KEY);
                localStorage.setItem(BORN_KEY, s.id);
            }
            catch (_a) { }
            const to = '?h=' + s.id + (party ? '&party=' + party : '');
            history.replaceState(null, '', to);
            const card = askCard(root, s, 'Герой записан. ' + LINK_WORDS);
            card.append(...shareLink(saveOf(s)), goldBtn('Открыть лист героя', () => {
                s.flush().catch(() => { });
                location.replace(to);
            }, 'ask-open'));
            return '';
        },
    });
}
export async function openSheet(root, id, party) {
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
    if (s.from === 'server')
        setKept(localStorage, id);
    await lighten(s);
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
    let told = false;
    function tellLost() {
        var _a;
        if (!s || told)
            return;
        const { phone, server, limit } = s.status();
        if (phone && server !== 'refused' && limit !== 'room')
            return;
        if (!env.calm()) {
            setTimeout(tellLost, 400);
            return;
        }
        told = true;
        (_a = root.querySelector('.sheet')) === null || _a === void 0 ? void 0 : _a.dispatchEvent(new CustomEvent('app-refused', { detail: { no: { code: 'unsaved', go: 'unsaved', n: saveWords(server, phone, limit) } } }));
    }
    function show(tab) {
        if (!s)
            return null;
        const { hero, num } = s.journal;
        const invite = party || undefined;
        if (party)
            history.replaceState(null, '', '?h=' + s.id);
        let born = false;
        try {
            born = localStorage.getItem(BORN_KEY) === s.id;
            if (born)
                localStorage.removeItem(BORN_KEY);
        }
        catch (_a) { }
        if (s.mode === 'play' || s.readonly)
            party = null;
        sheet = mountSheet(root, {
            ...(born ? { born } : {}),
            hero, rules, learn, journal: tab ? s.journal : { hero, past: [], ...(num ? { num, nums: [] } : {}) }, ...(tab || invite ? { tab: invite ? 'party' : tab } : {}), onStep: (j) => { s.commit(j); tellLost(); },
            party: { api, post: postNow(), hero: s.id, readonly: s.readonly || s.mode !== 'play', kv: localStorage, live, ver: s.ver, ready: s.ready, invite, flush: () => s.flush(),
                ...(s.readonly || s.mode === 'play' ? {} : { play: () => { s.choose('play'); show('party'); } }) },
            save: saveOf(s),
            onHome: () => {
                s.flush().catch(() => { }).finally(() => location.assign(location.pathname));
            },
            ...(tab ? {} : { was: s.journal }),
        });
        return sheet;
    }
    await wearLook(savedLook(s.id));
    if (s.mode === null && !s.readonly) {
        const card = askCard(root, s, 'Вы сейчас играете на сессии или просто смотрите лист? Когда смотрите, нажатия не сохраняются.');
        const play = goldBtn('Играю на сессии', () => { s.choose('play'); show(); }, 'ask-go');
        const look = softBtn('Просто посмотреть', () => { s.choose('view'); show(); }, 'ask-look');
        card.append(play, look);
        if (!isKept(localStorage, id))
            card.append(el('p', 'ask-s', 'Героя ещё не сохранили у себя. ' + LINK_WORDS), ...shareLink(saveOf(s)));
    }
    else
        show();
    return true;
}
async function lighten(s) {
    var _a;
    const pic = (_a = s.journal.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
    if (typeof pic !== 'string' || pic.length <= PIC_HEAVY)
        return;
    const less = await refit(pic, 384);
    if (less && less.length < pic.length)
        s.face(less);
}
