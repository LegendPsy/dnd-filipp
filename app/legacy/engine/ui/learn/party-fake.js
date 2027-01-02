// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/party-fake.js
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function fakePartyServer(o = {}) {
    const heroes = new Set(o.heroes || []);
    const parties = new Map();
    const members = new Map();
    const ops = new Map();
    let mails = [];
    let t = 0;
    const newCh = () => 'app-' + Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) => x.toString(16).padStart(2, '0')).join('');
    const newSeat = () => newCh().slice(4, 16);
    if (o.seed) {
        const s = o.seed;
        parties.set(s.code, { code: s.code, name: s.name || '', money: { ...s.money }, stock: structuredClone(s.stock || []), log: structuredClone(s.log || []), rev: 1, ch: newCh() });
        for (const m of s.members) {
            heroes.add(m.hero);
            members.set(m.hero, { code: s.code, card: m.card, ver: 0, joined: t++, seen: m.at || new Date().toISOString(), seat: newSeat(), ...(m.pic ? { pic: m.pic, mark: `seed${t}`.padEnd(8, '0') } : {}) });
        }
    }
    const server = { off: !!o.off, lose: 0, calls: ([]), rings: (new Set()) };
    const bump = (code, out = false, to = undefined) => {
        const p = parties.get(code);
        if (!p)
            return;
        const { ch } = p;
        p.rev++;
        if (out)
            p.ch = newCh();
        for (const f of server.rings)
            f(ch, p.rev, to);
    };
    const same = (a, b) => {
        const flat = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([k], [l]) => (k < l ? -1 : 1))) : v));
        return flat(a) === flat(b);
    };
    const ok = (h) => /^[0-9a-f]{32}$/.test(h) && heroes.has(h);
    const team = (code) => [...members.entries()].filter(([, m]) => m.code === code).sort((a, b) => a[1].joined - b[1].joined);
    const offOf = (seen) => (Date.now() - Date.parse(seen) > 10 * 60000 ? new Date(Math.floor(Date.parse(seen) / 60000) * 60000).toISOString() : null);
    const state = (code, h) => {
        const p = parties.get(code);
        if (!p)
            return null;
        const ms = team(code).map(([id, m]) => {
            const gone = id === h ? null : offOf(m.seen);
            return { me: id === h, seat: m.seat, card: m.card, ...(gone ? { off: gone } : {}), ...(m.mark ? { pic: m.mark } : {}), ...(id === h ? { ver: m.ver } : {}) };
        });
        const seat = (id) => { const m = members.get(id); return (m === null || m === void 0 ? void 0 : m.code) === code ? m.seat : ''; };
        const mail = mails.filter((x) => (x.to === h && x.code === code && !x.got) || x.by === h)
            .map(({ code: c, ...x }) => { var _a; return ({ ...x, to: seat(x.to), by: seat(x.by), ...(!x.got && ((_a = members.get(x.to)) === null || _a === void 0 ? void 0 : _a.code) !== c ? { lost: true } : {}) }); });
        return structuredClone({ ...p, ...(o.old ? { mail: undefined } : { whole: true, mail }), members: ms });
    };
    const note = (code, h, what) => {
        var _a, _b;
        if (!what)
            return;
        const p = parties.get(code);
        p.log = [{ who: ((_b = (_a = members.get(h)) === null || _a === void 0 ? void 0 : _a.card) === null || _b === void 0 ? void 0 : _b.n) || 'Герой', what: what.slice(0, 140), at: new Date().toISOString() }, ...p.log].slice(0, 20);
    };
    const enter = (h, code, card) => {
        const old = members.get(h);
        if (old)
            note(old.code, h, 'больше не в партии');
        members.set(h, { code, card: card || {}, ver: 0, joined: t++, seen: new Date().toISOString(), seat: newSeat() });
        if (old)
            bump(old.code, true);
    };
    const was = new Map();
    const nowCode = (c) => { while (was.has(c))
        c = (was.get(c)); return c; };
    const newCode = () => {
        let c = '';
        do {
            c = Array.from({ length: 6 }, () => ABC[Math.floor(Math.random() * 31)]).join('');
        } while (parties.has(c) || was.has(c));
        return c;
    };
    const fns = {
        app_party_mine: ({ p_hero, p_card, p_code, p_rev, p_ver }) => {
            if (!ok(p_hero) || !members.has(p_hero))
                return null;
            const m = (members.get(p_hero));
            m.seen = new Date().toISOString();
            if (p_card && !same(p_card, m.card) && (p_ver == null || p_ver >= m.ver)) {
                m.card = p_card;
                m.ver = p_ver !== null && p_ver !== void 0 ? p_ver : 0;
                bump(m.code);
            }
            const { rev } = parties.get(m.code);
            if (p_code === m.code && p_rev === rev)
                return { same: true, code: m.code, rev, off: team(m.code).map(([id, x]) => (id === p_hero ? null : offOf(x.seen))) };
            return state(m.code, p_hero);
        },
        app_party_make: ({ p_hero, p_card, p_name }) => {
            if (!ok(p_hero))
                return { no: 'hero' };
            const code = newCode();
            parties.set(code, { code, name: String(p_name || '').trim().slice(0, 40), money: {}, stock: [], log: [], rev: 1, ch: newCh() });
            enter(p_hero, code, p_card);
            note(code, p_hero, 'партия собрана');
            return state(code, p_hero);
        },
        app_party_join: ({ p_hero, p_code, p_card }) => {
            var _a;
            if (!ok(p_hero))
                return { no: 'hero' };
            const code = String(p_code || '').toUpperCase();
            if (!parties.has(code))
                return { no: 'code' };
            if (((_a = members.get(p_hero)) === null || _a === void 0 ? void 0 : _a.code) === code)
                return fns.app_party_mine({ p_hero, p_card });
            if ([...members.values()].filter((m) => m.code === code).length >= 8)
                return { no: 'full' };
            enter(p_hero, code, p_card);
            note(code, p_hero, 'теперь в партии');
            bump(code);
            return state(code, p_hero);
        },
        app_party_leave: ({ p_hero }) => {
            const m = members.get(p_hero);
            if (!m)
                return false;
            note(m.code, p_hero, 'больше не в партии');
            members.delete(p_hero);
            bump(m.code, true);
            return true;
        },
        app_party_drop: ({ p_hero, p_seat }) => {
            var _a;
            const me = members.get(p_hero);
            if (!ok(p_hero) || !me)
                return null;
            const x = team(me.code).find(([id, m]) => m.seat === p_seat && id !== p_hero);
            if (x) {
                members.delete(x[0]);
                note(me.code, p_hero, `${((_a = x[1].card) === null || _a === void 0 ? void 0 : _a.n) || 'Герой'} больше не в партии`);
                bump(me.code, true);
            }
            return state(me.code, p_hero);
        },
        app_party_recode: ({ p_hero, p_code }) => {
            const me = members.get(p_hero);
            if (!ok(p_hero) || !me)
                return null;
            if (p_code !== me.code)
                return state(me.code, p_hero);
            const p = parties.get(p_code), code = newCode();
            parties.delete(p_code);
            was.set(p_code, code);
            p.code = code;
            parties.set(code, p);
            for (const m of [...members.values(), ...mails])
                if (m.code === p_code)
                    m.code = code;
            note(code, p_hero, 'новый код партии, прежний больше не пускает');
            bump(code);
            return state(code, p_hero);
        },
        app_party_pic: ({ p_hero, p_pic, p_mark }) => {
            const m = members.get(p_hero);
            if (!ok(p_hero) || !m)
                return false;
            if ((m.mark || null) !== (p_pic ? p_mark : null)) {
                if (p_pic)
                    Object.assign(m, { pic: p_pic, mark: p_mark });
                else {
                    delete m.pic;
                    delete m.mark;
                }
                bump(m.code);
            }
            return true;
        },
        app_party_pics: ({ p_hero, p_want }) => {
            const m = members.get(p_hero);
            return Object.fromEntries((ok(p_hero) && m ? team(m.code) : []).filter(([, x]) => x.mark && p_want.includes(x.mark)).map(([, x]) => [x.mark, x.pic]));
        },
        app_party_change: ({ p_hero, p_ch, p_op }) => {
            var _a;
            if (!p_op)
                return change(p_hero, p_ch, '');
            const k = p_hero + p_op, was = ops.get(k);
            if (was !== undefined)
                return { dup: true, state: state(((_a = members.get(p_hero)) === null || _a === void 0 ? void 0 : _a.code) || '', p_hero), ...(was ? { no: was } : {}) };
            const r = change(p_hero, p_ch, p_op);
            ops.set(k, r.no || '');
            return r;
        },
    };
    const change = (p_hero, p_ch, op) => {
        var _a, _b, _c;
        const m = members.get(p_hero);
        if (!ok(p_hero) || !m || (p_ch.party && nowCode(p_ch.party) !== m.code))
            return { no: 'party' };
        const p = parties.get(m.code);
        let mail = mails;
        if (p_ch.hand) {
            const to = team(m.code).find(([id, x]) => x.seat === p_ch.hand.to && id !== p_hero);
            if (!to)
                return { no: 'mate', state: state(m.code, p_hero) };
            mail = [...mail, { id: op, code: m.code, to: to[0], toN: ((_a = to[1].card) === null || _a === void 0 ? void 0 : _a.n) || 'Герой', by: p_hero, byN: ((_b = m.card) === null || _b === void 0 ? void 0 : _b.n) || 'Герой', it: p_ch.hand.it, n: p_ch.hand.n, at: new Date().toISOString() }];
        }
        if (p_ch.fetch) {
            const x = mail.find((y) => y.id === p_ch.fetch && !y.got && (y.by === p_hero || (y.to === p_hero && y.code === m.code)));
            if (!x)
                return { no: 'mail', state: state(m.code, p_hero) };
            mail = x.to === p_hero ? mail.map((y) => (y === x ? { ...y, got: true } : y)) : mail.filter((y) => y !== x);
        }
        const money = { ...p.money };
        for (const [k, d] of Object.entries(p_ch.money || {})) {
            const v = (money[k] || 0) + Number(d);
            if (v < 0)
                return { no: 'money', state: state(m.code, p_hero) };
            if (v)
                money[k] = v;
            else
                delete money[k];
        }
        let stock = structuredClone(p.stock);
        if (p_ch.stock) {
            const s = p_ch.stock;
            const x = stock.find((y) => y.k === s.k);
            if (x)
                x.n += s.d;
            else
                stock.push({ k: s.k, name: s.name || s.k, n: s.d, ...(s.id !== undefined ? { id: s.id } : {}), ...(s.it && !o.old ? { it: s.it } : {}) });
            if (stock.some((y) => y.n < 0))
                return { no: 'stock', state: state(m.code, p_hero) };
            stock = stock.filter((y) => y.n > 0);
        }
        p.money = money;
        mails = mail;
        p.stock = stock;
        if (p_ch.name !== undefined)
            p.name = String(p_ch.name).trim().slice(0, 40);
        note(m.code, p_hero, p_ch.note);
        bump(m.code, false, (_c = p_ch.hand) === null || _c === void 0 ? void 0 : _c.to);
        return { state: state(m.code, p_hero) };
    };
    const rpc = async (fn, body) => {
        server.calls.push({ fn, body });
        await new Promise((r) => { var _a; return setTimeout(r, (_a = o.ms) !== null && _a !== void 0 ? _a : 30); });
        if (server.off)
            return { ok: false, why: 'нет сети' };
        if (!fns[fn])
            return { ok: false, why: 'сервер ответил 404', status: 404, firm: true };
        const data = fns[fn](structuredClone(body));
        if (fn === 'app_party_change' && server.lose > 0) {
            server.lose--;
            return { ok: false, why: 'нет сети' };
        }
        return { ok: true, data };
    };
    return Object.assign(server, { rpc, parties, members, mails: () => mails });
}
