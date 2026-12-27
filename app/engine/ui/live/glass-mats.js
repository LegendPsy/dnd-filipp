// МАТЕРИАЛЫ ПОД СТЕКЛОМ: чем живёт плитка, пока её умение или заклинание действует (glass.js). Алексей 2026-12-26: у каждого
// свой рисунок, и видно, ЧЕМ герой это делает. Взаймы у другого умения рисунок не брать.
//
// НОВЫЙ МАТЕРИАЛ: строка в файле своей части (parts/mats.js) под именем заклинания или умения (хвост издания -2014, -2022, -2024 отбрасывается).
//   gl   тело функции vec3 mat(vec2 u): u.y от 0 (низ плитки) до 1 (верх), u.x от 0 до w (ширина в высотах), t секунды.
//        Есть шум n(p), клубы fb(p), случайное h(p), расстояние в соте hexd(p). Стекло размывает, поэтому рисовать крупно
//   veil вуаль стекла: чем светлее материал, тем гуще. Слова обязаны читаться: контраст от 4,5 (tests/ui/live-glass.test.js)
//   fast быстрое вещество (штрихи, огонь): рисуется 30 раз в секунду. Без него 15, и за такой шаг вещество обязано меняться
//        незаметно, не больше 8 уровней из 255 (та же проверка). Каждое быстрое греет телефон вдвое сильнее, ставить только по нужде
//   grain на что материал рассыпается, когда кончился: c шаг крупинки, f вид, vx вперёд, vy вверх, g падает или всплывает
//
// Пока своего рисунка нет, играет MIST, общий туман: в списке эффектов он своим не считается.

import { PART_MATS } from './parts/mats.js';

/** @typedef {{c: number, f: 'hex'|'shard'|'dash'|'pane'|'ember'|'puff', vx: number, vy: number, g: number}} Grain */
/** calm: самые яркие места приглушены настолько, чтобы белые слова читались всегда (glass.js). @typedef {{gl: string, veil: number, grain: Grain, fast?: boolean, calm?: boolean}} Mat */

/** @type {Mat} */
export const MIST = {
  gl: `vec3 c; float f=fb(u*2.+vec2(t*.18,-t*.1)+fb(u*2.6-t*.12));c=mix(vec3(.04,.11,.09),vec3(.22,.62,.47),smoothstep(.3,.8,f)); return c;`,
  veil: .36, grain: { c: 6, f: 'puff', vx: 170, vy: -40, g: -10 },
};

/** @type {Record<string, Mat>} */
export const MATS = {
  ...PART_MATS,
  // соты защитной силы, по ним проходит медленный свет
  'mage-armor': {
    gl: `vec3 c;
      vec2 g=u*3.6,s=vec2(1.,1.732);
      vec2 a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5;
      vec2 q=dot(a,a)<dot(b,b)?a:b;
      vec2 id=g-q;
      float e=smoothstep(.36,.5,hexd(q));
      float l=.5+.5*sin(id.x*.8+id.y*.5-t*.9);
      c=mix(vec3(.05,.13,.2),vec3(.12,.34,.46),l*.8+.1*h(id));
      c+=e*vec3(.3,.75,.9)*(.25+.55*l);
      return c;`,
    veil: .36, grain: { c: 9, f: 'hex', vx: 190, vy: -34, g: 40 },
  },
  // дуги невидимого барьера
  shield: {
    gl: `vec3 c;
      float d=length((u-vec2(w*.5,-1.1))*vec2(.62,1.));
      float a=0.;
      for(int i=0;i<4;i++){float R=1.25+float(i)*.23;a+=smoothstep(.05,.0,abs(d-R-.02*sin(t*1.3+u.x*3.+float(i))))*(.9-.15*float(i));}
      float f=fb(vec2(u.x*2.-t*.12,d*4.));
      c=mix(vec3(.1,.07,.26),vec3(.28,.22,.62),f);
      c+=a*vec3(.6,.55,1.)*.75;
      return c;`,
    veil: .36, grain: { c: 8, f: 'shard', vx: 200, vy: -40, g: 60 },
  },
  // штрихи скорости
  haste: {
    gl: `vec3 c;
      float s=0.;
      for(int i=0;i<3;i++){float q=float(i);
      vec2 p=vec2(u.x*(.9+q*.5)-t*(1.1+q*.8),u.y*(9.+q*6.));s+=smoothstep(.72,.98,n(vec2(p.x*1.3,floor(p.y)*3.7+q*9.)))*smoothstep(.5,.1,abs(fract(p.y)-.5))*(1.-q*.22);}
      c=mix(vec3(.16,.11,.04),vec3(.34,.23,.08),u.y)+s*vec3(1.,.78,.36);
      return c;`,
    fast: true, veil: .36, calm: true, grain: { c: 7, f: 'dash', vx: 330, vy: -8, g: 0 },
  },
  // три двойника-силуэта сходятся и расходятся
  'mirror-image': {
    gl: `vec3 c;
      float s=0.;
      for(int i=-1;i<2;i++){float q=float(i);
      vec2 p=u-vec2(w*.5+q*(.75+.12*sin(t*.8)),.5+.05*sin(t*.9+q*2.));
      float m=max(abs(p.x)*.75,abs(p.y));s+=smoothstep(.06,.0,abs(m-.36))*(i==0?.9:.6)+.16*smoothstep(.37,.33,m);}
      float f=fb(u*2.2+vec2(t*.1,0));
      c=mix(vec3(.05,.12,.15),vec3(.1,.3,.34),f)+s*vec3(.45,.85,.92)*.75;
      return c;`,
    veil: .52, grain: { c: 9, f: 'pane', vx: 170, vy: -30, g: 30 },
  },
  // огонь снизу вверх
  rage: {
    gl: `vec3 c;
      float f=fb(vec2(u.x*2.6,u.y*1.8-t*.75)+fb(u*3.-t*.3));
      float a=smoothstep(.25,.95,f+.45*(1.-u.y)-.12);
      c=mix(vec3(.14,.03,.03),vec3(.78,.16,.05),a);
      c=mix(c,vec3(1.,.62,.2),smoothstep(.72,1.05,a*f*1.9));
      return c;`,
    fast: true, veil: .55, grain: { c: 5, f: 'ember', vx: 110, vy: -95, g: -70 },
  },
  // облака несутся мимо
  fly: {
    gl: `vec3 c;
      float f=fb(vec2(u.x*1.1-t*.35,u.y*1.9)+.5*fb(vec2(u.x*1.7-t*.5,u.y*2.4)));
      c=mix(vec3(.13,.24,.42),vec3(.62,.76,.9),smoothstep(.36,.8,f));
      return c;`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 210, vy: -30, g: -20 },
  },
  // три рваных разреза
  'reckless-attack': {
    gl: `vec3 c;
      float s=0.;
      for(int i=0;i<3;i++){float q=float(i);
      float x=u.x-u.y*.7-w*(.2+.3*q)-.05*sin(t*1.4+q*2.);
      float z=.075*sin(clamp(u.y,0.,1.)*3.14);s+=smoothstep(z+.03,z-.02,abs(x))*(.65+.35*sin(t*2.+q*2.));}
      float f=fb(u*3.);
      c=mix(vec3(.16,.04,.04),vec3(.34,.08,.06),f)+s*vec3(.9,.3,.14);
      return c;`,
    fast: true, veil: .36, grain: { c: 6, f: 'shard', vx: 200, vy: -40, g: 90 },
  },
};

/** Что выбрано у умения с вариантами (стихия тесака): материал варианта записан как «умение.вариант». @type {Map<string, string>} */
const picked = new Map();
/** @param {string} id @param {string} way */
export const pickMat = (id, way) => { picked.set(id, way); };
/** Материал умения; у всех вливаний и копий он один, чертёж с током. @param {string} id @returns {Mat} */
export const matOf = (id) => MATS[`${id}.${picked.get(id)}`] || MATS[id] || MATS[id.replace(/-20\d\d$/, '')] || (/^infuse-/.test(id) ? MATS['infuse-item'] : null) || MIST;
