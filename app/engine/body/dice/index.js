// @ts-check
// Кубик как тело живой панели (тред B2). Один вход для экранов и стенда.
export { createDice } from './tray.js';
export { SHAPES, SIDES, shapeFor, splitD100, joinD100 } from './shapes.js';
export { simulate, plan, Planner, Flight, poseAt, downFace, GRAVITY } from './sim.js';
export { drawDie, readPalette, DEFAULT_PALETTE } from './draw.js';
