// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/kinds.js
export const KINDS = {
    frame: { fixed: true, m: Infinity, f: 0, z: 1, move: 0, rot: 0, tilt: 0, press: 0, collide: false, wall: false },
    panel: { m: 6, f: 4.2, z: 0.5, move: 6, rot: 0.6, tilt: 1.2, press: 0.012, collide: false, wall: false },
    shelf: { m: 3, f: 5.6, z: 0.45, move: 10, rot: 2.5, tilt: 5, press: 0.03, collide: true, wall: true },
    card: { m: 2, f: 6.5, z: 0.42, move: 14, rot: 4, tilt: 8, press: 0.05, collide: true, wall: true },
    chip: { m: 0.55, f: 8.5, z: 0.33, move: 24, rot: 14, tilt: 16, press: 0.12, collide: true, wall: true },
};
export const CH = Object.freeze({ X: 0, Y: 1, R: 2, TX: 3, TY: 4, S: 5 });
export const NCH = 6;
