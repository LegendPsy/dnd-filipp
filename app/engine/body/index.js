// @ts-check
// Живая панель: всё, что нужно экранам и стенду, одним входом.
export { createScene, transformOf } from './scene.js';
export { World, SUBSTEP, SLOW_FRAME } from './world.js';
export { hit, push, quake, pull, hold, cut, nudge, WAVE_SPEED } from './forces.js';
export { realClock, virtualClock } from './clock.js';
export { KINDS, CH } from './kinds.js';
// B3: общий ответ на 13 видов урона
export { DAMAGE, DAMAGE_ORDER, damageKinds } from './react.js';
export { strikeMotion, lockTimes } from './damage.js';
export { createStrikes } from './strike.js';
// B4: частицы и снаряды мира (садятся на края тел, скатываются, отскакивают)
export { createMotes, G as GRAVITY, FLY, SIT, CLING, HANG, DEAD, TRAIL } from './motes.js';
export { placeOf } from './place.js';
