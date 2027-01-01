// СТАЛЬ ДЛЯ МИСТИЧЕСКОГО ДОСПЕХА: по одной пластине на каждую плитку листа. Нарисованного контура нет: видеокарта (lens.js) считает выпуклый кусок металла
// с ободом, заклёпками и желобком, а форму показывают отражения. Все пластины вместе отражают свет как одна большая выпуклая грудь: у каждой своё
// место на листе (O), от него зависит наклон. Каждая считается один раз, когда вылетает; дальше летает готовая картинка. Сталь отдельно, ток отдельно.

import { put } from './lens.js';

/** @typedef {import('./kit.js').Spot} Spot */
/** Поле вокруг пластины: туда ложится свет из щелей. */
const M = 14;

/* O середина пластины на листе, A размер листа, SL 0 Страж (тяжёлая светлая сталь, латунь), 1 Лазутчик (тёмная, косо срезанная), ID своё у каждой, LIT 0 сталь, 1 ток */
export const PLATE = `uniform vec2 O; uniform vec2 A; uniform float SL; uniform float ID; uniform float LIT;
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 hb(){return R*.5-${M}.;}
float small(){vec2 b=hb();return step(min(b.x,b.y),15.)+step(b.x,24.);}
float edge(vec2 q){vec2 b=hb();float m=min(b.x,b.y),c=SL<.5?min(9.,m*.42):(q.x*q.y<0.?min(17.,m*.72):min(4.,m*.2));return max(bx(q,b,2.5),(abs(q.x)+abs(q.y)-b.x-b.y+c)*.7071);}
// желобок с током: идёт поперёк пластины, один раз ступенькой меняет высоту; у ступеньки гнездо
float jog(){return (h(vec2(ID,3.))-.5)*hb().x*.9;}
float vein(vec2 q){vec2 b=hb();if(small()>.5)return 99.;float s=h(vec2(ID,8.))<.5?-1.:1.,a=b.y*.30*s,x=q.x-jog(),k=SL<.5?1.:1.8,y=clamp(x*s/k,-abs(a),abs(a))*s;float d=abs(q.y+y*s)/sqrt(1.+1./(k*k)*step(abs(x),abs(a)*k));return min(d,max(length(vec2(x,q.y))-3.1,0.));}
float H(vec2 q){float d=edge(q);if(d>0.)return 0.;vec2 b=hb();float e=clamp(-d/3.2,0.,1.),z=sqrt(1.-(1.-e)*(1.-e))*2.6;
 // обод приподнят, внутри поле выпукло поперёк
 float w=SL<.5?6.:4.;z-=1.5*smoothstep(w-.6,w+.9,-d);float f=smoothstep(w,w+7.,-d);z+=f*(b.y*.16)*sqrt(max(0.,1.-pow(q.y/(b.y+2.),2.)));
 if(small()<.5){ // пластины внахлёст: нижняя чешуя заходит под верхнюю
  if(b.y>19.){float y=q.y-b.y*.42+(SL>.5?q.x*.1:0.);z+=1.3*f*smoothstep(1.1,-.2,y)*smoothstep(-26.,0.,y);}
  float g=vein(q);z-=1.7*smoothstep(2.7,1.1,g);z+=.8*smoothstep(1.2,0.,abs(length(vec2(q.x-jog(),q.y))-5.6));
  vec2 r=abs(q)-b+vec2(SL<.5?15.:12.,SL<.5?11.:9.);if(SL<.5||q.x*q.y>0.){float c=length(r);z+=1.9*sqrt(max(0.,1.-c*c/7.3))-.7*smoothstep(1.2,0.,abs(c-3.4));}}
 return z;}
vec4 look(vec2 p){vec2 q=p-R*.5;float d=edge(q),v=vein(q);
 if(LIT>.5){float in_=smoothstep(.8,-.8,d),core=smoothstep(1.7,.5,v)*in_,x=core+exp(-v*.34)*.42*in_+(1.-in_)*exp(-max(d,0.)*.24)*.95*smoothstep(${M}.,${M - 6}.,d);vec3 c=vec3(.30,.74,1.)*x+vec3(.7,.55,.2)*core;c=min(c,vec3(1.));float al=clamp(max(c.b,c.g),0.,1.);return vec4(c*al/max(al,.001)*1.,al);}
 if(d>.7)return vec4(0.);float w=.45;vec2 gr=vec2(H(q-vec2(w,0.))-H(q+vec2(w,0.)),H(q-vec2(0.,w))-H(q+vec2(0.,w)))/(2.*w);
 vec2 big=(O+q-A*vec2(.5,.46))/A;vec3 N=normalize(vec3(gr*.9+big*vec2(.95,.8),1.));
 // отражение мастерской: светлое окно сверху слева, тёплый горн снизу, между ними темно; металл шлифован поперёк
 float br=n(vec2(q.x*.028+ID*7.,q.y*2.2))*.6+n(vec2(q.x*.09+ID*3.,q.y*4.6))*.4;vec3 V=reflect(vec3(0.,0.,-1.),normalize(N+vec3(0.,(br-.5)*.1,0.)));float up=-V.y*.8-V.x*.38;
 vec3 e=mix(vec3(.045,.052,.07),vec3(.27,.31,.375),smoothstep(-.75,.35,up));e+=vec3(.86,.93,1.)*smoothstep(.36,.92,up)*.9;e+=vec3(1.,.52,.22)*smoothstep(.42,1.,V.y*.8+V.x*.45)*.42;e+=vec3(.42,.48,.58)*exp(-pow((up-.02)*5.5,2.))*.3;
 vec3 c=e*(.76+.42*br)+vec3(.11,.125,.15)*max(dot(N,normalize(vec3(-.45,-.7,.6))),0.);
 // латунный обод Стража; у Лазутчика воронёная сталь
 float rim=smoothstep(6.3,5.4,-d);if(SL<.5)c=mix(c,e*vec3(1.45,1.,.48)+vec3(.13,.075,.02),rim*.9);else c=c*vec3(.50,.58,.74)+vec3(.006,.014,.028);
 // царапины и потёртости: светлые, коротко, у края чаще
 vec2 s=mat2(.86,.5,-.5,.86)*q;float sc=smoothstep(.93,.99,n(vec2(s.x*.05+ID,s.y*1.5)))*smoothstep(.5,.75,n(q*.06+ID*4.));c+=vec3(.42,.46,.52)*sc*.34;c+=vec3(.5,.54,.6)*smoothstep(1.8,.2,-d)*n(q*.35+ID)*.5;
 // копоть в швах; пустой желобок тёмный
 float oc=0.;for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;oc+=H(q+vec2(cos(a),sin(a))*2.6);}c*=1.-clamp((oc*.25-H(q))*.5,0.,.62);c=mix(c,vec3(.012,.026,.045),smoothstep(1.8,1.,v)*.9);
 float al=smoothstep(.6,-.6,d);return vec4(clamp(c,0.,1.)*al,al);}`;

/**
 * Пластина под плитку. @param {Spot} p место плитки @param {number} id @param {string} model @param {{w: number, h: number, k: number}} S лист
 */
export function plate(p, id, model, S) {
  const w = p.w + 5 + M * 2, h = p.h + 5 + M * 2, q = Math.min(2, S.k), SL = model === 'guardian' ? 0 : 1;
  /** @type {HTMLCanvasElement[]} */
  let pics = [];
  const bake = () => [0, 1].map((LIT) => {
    const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
    const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); g.scale(q, q);
    if (!put(g, PLATE, 0, 0, w, h, q, { O: [p.x, p.y], A: [S.w, S.h], SL, ID: id + 1, LIT })) { // видеокарты нет: ровный лист стали со светом сверху
      const l = g.createLinearGradient(0, M, 0, h - M), a = LIT ? ['rgba(130, 205, 255, .35)', 'rgba(130, 205, 255, .1)'] : SL ? ['#59657c', '#20273a'] : ['#c3ccd8', '#565f6e'];
      l.addColorStop(0, a[0]); l.addColorStop(1, a[1]); g.fillStyle = l; g.beginPath(); g.roundRect(M, M, w - M * 2, h - M * 2, 6); g.fill();
    }
    return c;
  });
  return {
    p,
    /** @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {{a?: number, sx?: number, sy?: number, alpha?: number, lit?: number, z?: number}} [o] z высота над листом: от неё тень */
    draw(g, x, y, { a = 0, sx = 1, sy = sx, alpha = 1, lit = 0, z = 0 } = {}) {
      if (!pics.length) pics = bake();
      if (z > .02) { g.save(); g.translate(x + z * 16, y + z * 26); g.rotate(a); g.scale(sx, sy); g.fillStyle = `rgba(4, 5, 12, ${(.34 * alpha * (1 - z * .6)).toFixed(3)})`; g.fillRect(M - w / 2, M - h / 2, w - M * 2, h - M * 2); g.restore(); }
      g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); g.globalAlpha = alpha; g.drawImage(pics[0], -w / 2, -h / 2, w, h);
      if (lit > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, lit) * alpha; g.drawImage(pics[1], -w / 2, -h / 2, w, h); }
      g.restore();
    },
  };
}
/** Собрать программу заранее: первый кадр не запнётся. */
export const readySteel = () => { put(/** @type {CanvasRenderingContext2D} */ (document.createElement('canvas').getContext('2d')), PLATE, 0, 0, 2, 2, 1, {}); };
