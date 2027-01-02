// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/open.js
import { makeTables } from '../../rules/table.js';
import { quick } from '../../rules/2014/create/quick.js';
import { createHero, openHero, bindPage } from '../store/session.js';
import { putRoom, readLocal } from '../store/local.js';
import { me } from '../store/account.js';
import { dropHere, isGone, sendGone } from '../store/gone.js';
import { makeParty } from '../store/party.js';
import { makePost, joinMoves } from '../store/post.js';
import { makeLive } from '../store/live.js';
import { mountCreate } from './create/make.js';
import { desksOf } from './create/desks.js';
import { mountSheet } from './sheet.js';
import { savedLook, skinClass, wearLook } from './skin.js';
import { heartReady } from './live/born.js';
import { toBase } from './win-back.js';
import { makeLearn } from './learn/host.js';
import { DRAFT_KEY } from './home.js';
import { el, btn } from './tabs/parts.js';
import { goldBtn, softBtn } from './buttons.js';
import { heroCloud, isSample } from './samples.js';
import { heroLine, mainClass } from './hero-words.js';
import { sureAsk } from './ask-box.js';
import { askTwo } from './two-heroes.js';
import { saveWords } from './settings.js';
import { bare, same } from '../core/journal.js';
import { askFresh } from '../shell/fresh.js';
import { refit, PIC_HEAVY } from './portrait.js';
const envOf = (onChange) => ({ kv: localStorage, tab: sessionStorage, cloud: heroCloud(localStorage), onChange });
const saveOf = (s, play) => ({
    id: s.id,
    account: () => !!me(localStorage),
    status: () => (s.mode === 'play' || s.readonly ? s.status() : { ...s.status(), server: 'view' }),
    flush: () => s.flush(),
    play,
});
const ENTER_WORDS = 'Чтобы он не потерялся вместе с устройством и открывался на других, войдите через Google в главном меню.';
function askCard(root, s, words) {
    var _a;
    root.replaceChildren();
    root.classList.add('is-sheet');
    const box = el('div', 'sheet ask ' + skinClass()), card = el('div', 'ask-card');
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
    const rules = makeTables().of({});
    mountCreate(root, {
        rules, desks: desksOf(rules),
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
            history.replaceState(history.state, '', to);
            const what = hero.build.lv.length > 1 ? `Герой ${hero.build.lv.length} уровня готов и записан` : 'Герой записан';
            const card = askCard(root, s, what + (me(localStorage) ? ' в ваш аккаунт: он появится на всех ваших устройствах.' : ' на этом устройстве. ' + ENTER_WORDS));
            card.append(goldBtn('Открыть лист героя', () => {
                s.flush().catch(() => { });
                toBase().then(() => location.replace(to));
            }, 'ask-open'));
            return '';
        },
    });
}
export async function openSheet(root, id, party) {
    if (isGone(localStorage, id))
        return false;
    const tables = makeTables();
    const live = makeLive();
    let sheet = null;
    let learn = null;
    const env = Object.assign(envOf((_, beside) => {
        if (!s || !sheet || (learn === null || learn === void 0 ? void 0 : learn.busy))
            return;
        if (s.readonly)
            askOld(root, s, show);
        else
            sheet.swap(s.journal, beside);
    }), { live, join: ((j, box, other) => joinMoves(j, box, other, tables.of(j.hero))), calm: () => !!(learn === null || learn === void 0 ? void 0 : learn.busy) || !sheet || sheet.calm(), onFork: () => askWhich(), onGone: () => askBack(), onRefuse: (own) => { refused = own; } });
    let refused = false;
    const s = await openHero(id, env);
    if (!s)
        return refused;
    const rules = tables.of(s.journal.hero);
    learn = makeLearn(root, { get rules() { return tables.of(s.journal.hero); }, show: (tab) => show(tab) });
    await lighten(s);
    const tellGone = () => { void sendGone(env); };
    tellGone();
    window.addEventListener('online', tellGone);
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
            post = makePost({ api, hero: s.id, store: { journal: () => s.now(), box: () => s.box(), write: (j, box) => s.commit(j, box) } });
            bindPage(post, window);
        }
        return post || undefined;
    }
    let told = false;
    function tellLost() {
        var _a;
        if (!s || told)
            return;
        const { phone, server, limit, own } = s.status();
        if (phone && server !== 'refused' && limit !== 'room')
            return;
        if (!env.calm()) {
            setTimeout(tellLost, 400);
            return;
        }
        told = true;
        (_a = root.querySelector('.sheet')) === null || _a === void 0 ? void 0 : _a.dispatchEvent(new CustomEvent('app-refused', { detail: { no: { code: 'unsaved', go: 'unsaved', n: saveWords(server, phone, limit, own) } } }));
    }
    let seen = s.journal.hero, asked = false, asking = false;
    function tellView() {
        if (!s || s.mode === 'play' || !s.viewChanged || asking)
            return;
        const { hero } = s.journal, grew = hero.build !== seen.build && !same(hero.build, seen.build);
        if (!grew && (asked || same(bare(hero), bare(seen))))
            return;
        if (same(bare(hero), bare(s.saved())))
            return;
        asking = true;
        const ask = () => {
            var _a;
            const at = root.querySelector('.hero-top');
            if (!at || !env.calm()) {
                setTimeout(ask, 400);
                return;
            }
            asking = false;
            if (s.mode === 'play')
                return;
            asked = true;
            seen = s.journal.hero;
            if (s.readonly) {
                (_a = root.querySelector('.sheet')) === null || _a === void 0 ? void 0 : _a.dispatchEvent(new CustomEvent('app-refused', { detail: { no: { code: 'unsaved', go: 'unsaved', n: saveWords('old') } } }));
                return;
            }
            sureAsk((at), {
                title: 'Сохранить изменения?', ...(grew ? { sub: heroLine(s.journal.hero) } : {}), yes: 'Играю, сохранить', no: 'Просто смотрю',
                text: 'Вы открыли лист, чтобы посмотреть. Если не сохранить, изменения пропадут, когда лист закроется.',
                run: () => { s.choose('play', { keep: true }); show(sheet === null || sheet === void 0 ? void 0 : sheet.tab); tellLost(); },
            });
        };
        ask();
    }
    function toPlay(tab = sheet === null || sheet === void 0 ? void 0 : sheet.tab) {
        if (!s)
            return;
        const go = (keep) => { s.choose('play', { keep }); show(tab); tellLost(); };
        const at = root.querySelector('.hero-top'), from = s.saved();
        if (!at || !s.viewChanged || same(bare(s.journal.hero), bare(from))) {
            go(false);
            return;
        }
        sureAsk((at), {
            title: 'Оставить изменения?', ...(same(s.journal.hero.build, from.build) ? {} : { sub: heroLine(s.journal.hero) }), yes: 'Оставить', no: 'Вернуть как было',
            text: 'Вы меняли лист, пока просто смотрели его.',
            run: () => go(true), stop: () => go(false),
        });
    }
    function askWhich() {
        const two = s && sheet && s.mode === 'play' && !(learn === null || learn === void 0 ? void 0 : learn.busy) ? s.other() : null;
        const at = root.querySelector('.hero-top');
        if (!s || !two || !at)
            return;
        if (!env.calm()) {
            setTimeout(askWhich, 400);
            return;
        }
        askTwo((at), { here: s.journal.hero, two, rules, pick: (take) => s.pick(take) });
    }
    function askBack() {
        var _a;
        if (!s)
            return;
        const at = root.querySelector('.hero-top, .ask-card');
        if (!at || !env.calm()) {
            setTimeout(askBack, 400);
            return;
        }
        sureAsk((at), {
            title: 'Вернуть героя?', sub: (_a = s.journal.hero.who) === null || _a === void 0 ? void 0 : _a.name, yes: 'Вернуть', no: 'В меню',
            text: 'Его удалили на другом вашем устройстве. Вернуть можно и потом: 30 дней он лежит в меню, в «Удалённых».',
            run: async () => { if (!(await s.back()))
                setTimeout(askBack, 3000); },
            stop: () => {
                var _a;
                const hero = (_a = readLocal(localStorage, id)) === null || _a === void 0 ? void 0 : _a.hero;
                s.close();
                dropHere(id, { kv: localStorage, tab: sessionStorage }, { line: heroLine(hero), cls: mainClass(hero) });
                location.assign(location.pathname);
            },
        });
    }
    function show(tab) {
        var _a;
        if (!s)
            return null;
        const { hero } = s.journal;
        const invite = party || undefined;
        if (party)
            history.replaceState(history.state, '', '?h=' + s.id);
        let born = false;
        try {
            born = localStorage.getItem(BORN_KEY) === s.id;
            if (born)
                localStorage.removeItem(BORN_KEY);
        }
        catch (_b) { }
        if (s.mode === 'play' || s.readonly)
            party = null;
        if (born) {
            const wait = (_a = (window).appLoading) === null || _a === void 0 ? void 0 : _a.step('Готовлю лист героя');
            if (wait)
                heartReady().finally(() => wait.done());
        }
        sheet = mountSheet(root, {
            ...(born ? { born } : {}),
            hero, rules, ...(learn ? { learn } : {}), journal: s.journal, ...(tab || invite ? { tab: invite ? 'party' : tab } : {}), onStep: (j) => { s.commit(j); tellLost(); tellView(); },
            party: { api, post: postNow(), hero: s.id, readonly: s.readonly || s.mode !== 'play', kv: localStorage, live, ver: s.ver, ready: s.ready, invite, flush: () => s.flush(),
                ...(s.readonly || s.mode === 'play' ? {} : { play: () => toPlay('party') }) },
            save: saveOf(s, () => toPlay()),
            onHome: () => {
                s.flush().catch(() => { }).finally(() => location.assign(location.pathname));
            },
            ...(tab ? {} : { was: s.journal }),
        });
        setTimeout(askWhich, 600);
        return sheet;
    }
    await wearLook(savedLook(s.id));
    if (s.readonly)
        askOld(root, s, show);
    else if (s.mode === null) {
        const card = askCard(root, s, 'Вы сейчас играете на сессии или просто смотрите лист? Когда смотрите, нажатия не сохраняются.');
        const play = goldBtn('Играю на сессии', () => { s.choose('play'); show(); }, 'ask-go');
        const look = softBtn('Просто посмотреть', () => { s.choose('view'); show(); }, 'ask-look');
        card.append(play, look);
        if (!me(localStorage) && s.from !== 'server' && !isSample(id, localStorage))
            card.append(el('p', 'ask-s', 'Герой пока только на этом устройстве. ' + ENTER_WORDS));
    }
    else
        show();
    return true;
}
function askOld(root, s, show) {
    const card = askCard(root, s, saveWords('old'));
    const line = card.querySelector('.ask-s');
    const go = goldBtn('Обновить приложение', () => {
        go.disabled = true;
        askFresh((x) => {
            if (line)
                line.textContent = x.state === 'fresh' ? 'Новая версия ещё не вышла для этого устройства. Попробуйте чуть позже, герой цел.' : x.text;
            if (x.state !== 'checking' && x.state !== 'old')
                go.disabled = false;
        }).catch(() => { go.disabled = false; });
    }, 'ask-go');
    card.append(go, softBtn('Просто посмотреть', () => show(), 'ask-look'));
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
