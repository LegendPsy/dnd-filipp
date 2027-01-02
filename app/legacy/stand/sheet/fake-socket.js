// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/fake-socket.js
export function fakeSockets(o = {}) {
    var _a, _b;
    const wait = (_a = o.ms) !== null && _a !== void 0 ? _a : 0;
    const net = {
        open: (new Set()), opened: 0, dumb: false, down: false, refuse: '', beats: 0,
        ring(ch, v, to) {
            for (const s of net.open)
                if (s.in.has('realtime:' + ch))
                    s.hear({ topic: 'realtime:' + ch, event: 'broadcast', payload: { event: 'new', payload: { v, ...(to ? { to } : {}) }, type: 'broadcast' }, ref: null });
        },
        cut() {
            for (const s of [...net.open])
                s.end();
        },
    };
    (_b = o.rings) === null || _b === void 0 ? void 0 : _b.add(net.ring);
    class Socket {
        constructor(url) {
            this.onopen = null;
            this.onmessage = null;
            this.onclose = null;
            this.onerror = null;
            this.in = new Set();
            this.gone = false;
            this.url = url;
            net.opened++;
            setTimeout(() => {
                var _a;
                if (net.down)
                    this.end();
                else if (!this.gone) {
                    net.open.add(this);
                    (_a = this.onopen) === null || _a === void 0 ? void 0 : _a.call(this);
                }
            }, wait);
        }
        hear(m) {
            if (!net.dumb)
                setTimeout(() => { var _a; if (!this.gone)
                    (_a = this.onmessage) === null || _a === void 0 ? void 0 : _a.call(this, { data: JSON.stringify(m) }); }, wait);
        }
        send(data) {
            const m = JSON.parse(data);
            const reply = (payload) => this.hear({ topic: m.topic, event: 'phx_reply', payload, ref: m.ref });
            if (m.event === 'heartbeat') {
                net.beats++;
                reply({ status: 'ok', response: {} });
            }
            else if (m.event === 'phx_leave')
                this.in.delete(m.topic);
            else if (m.event === 'phx_join') {
                if (net.refuse) {
                    reply({ status: 'error', response: { reason: net.refuse } });
                    return;
                }
                if (net.dumb)
                    return;
                this.in.add(m.topic);
                reply({ status: 'ok', response: { postgres_changes: [] } });
                this.hear({ topic: m.topic, event: 'system', payload: { channel: m.topic, extension: 'system', message: 'ok', status: 'ok' }, ref: null });
            }
        }
        close() {
            this.gone = true;
            net.open.delete(this);
        }
        end() {
            var _a;
            if (this.gone)
                return;
            this.close();
            (_a = this.onclose) === null || _a === void 0 ? void 0 : _a.call(this);
        }
    }
    return Object.assign(net, { Socket });
}
