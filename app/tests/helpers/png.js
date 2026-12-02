// Чтение PNG-снимков проверок без лишних пакетов: 8 бит на канал,
// цвет RGB или RGBA, без чересстрочности (так снимает Playwright).
import { inflateSync } from 'node:zlib';

export const PNG = {
  /**
   * @param {Buffer} buf
   * @returns {{w: number, h: number, px: Uint8Array}} px — RGBA по строкам
   */
  read(buf) {
    if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('это не PNG');
    let pos = 8;
    let w = 0;
    let h = 0;
    let ch = 4;
    /** @type {Buffer[]} */
    const data = [];
    while (pos < buf.length) {
      const len = buf.readUInt32BE(pos);
      const type = buf.toString('latin1', pos + 4, pos + 8);
      const body = buf.subarray(pos + 8, pos + 8 + len);
      if (type === 'IHDR') {
        w = body.readUInt32BE(0);
        h = body.readUInt32BE(4);
        const depth = body[8];
        const color = body[9];
        if (depth !== 8 || (color !== 2 && color !== 6) || body[12] !== 0) throw new Error('такой PNG не читаю');
        ch = color === 6 ? 4 : 3;
      } else if (type === 'IDAT') data.push(body);
      else if (type === 'IEND') break;
      pos += 12 + len;
    }
    const raw = inflateSync(Buffer.concat(data));
    const stride = w * ch;
    const cur = new Uint8Array(stride);
    const prev = new Uint8Array(stride);
    const px = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)];
      const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
      for (let i = 0; i < stride; i++) {
        const a = i >= ch ? cur[i - ch] : 0;
        const b = prev[i];
        const c = i >= ch ? prev[i - ch] : 0;
        let v = line[i];
        if (f === 1) v += a;
        else if (f === 2) v += b;
        else if (f === 3) v += (a + b) >> 1;
        else if (f === 4) {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }
        cur[i] = v & 255;
      }
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        px[o] = cur[x * ch];
        px[o + 1] = cur[x * ch + 1];
        px[o + 2] = cur[x * ch + 2];
        px[o + 3] = ch === 4 ? cur[x * ch + 3] : 255;
      }
      prev.set(cur);
    }
    return { w, h, px };
  },
};
