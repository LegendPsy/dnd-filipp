// МАТЕРИАЛЫ РАС, часть вторая (порция 6.6): чем живёт плитка, пока умение действует. Каждый продолжает свою сцену из races2.js и races2-body.js. Как писать:
// ../glass-mats.js. Все спокойные. Чешуя и крылья берут цвет предка: материал варианта записан как «умение.предок».
import { CHROMA, ELEM, GEMS } from './races2-hues.js';

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** @typedef {import('../glass-mats.js').Grain} Grain */
/** Краска в шейдер. @param {number[]} c */
const v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join()})`;

/** Мех вблизи: пряди внахлёст, по ним лениво ходит ветер. LEN длина, spot пятна, ca у корня, cb у кончика. @param {{z: number, spot: number, ca: number[], cb: number[], wind: number, grain: Grain}} o @returns {Mat} */
const fur = ({ z, spot, ca, cb, wind, grain }) => ({ gl: `vec3 c=${v3(ca)}*.5;vec2 p=vec2(u.x,1.-u.y);float Z=${z.toFixed(2)},rs=Z*.42;float r0=floor(p.y/rs);for(int j=0;j<4;j++){float row=r0+1.-float(j),o0=h(vec2(row,3.))*Z,i0=floor((p.x-o0)/Z);
  for(int m=-1;m<2;m++){float i=i0+float(m),s=h(vec2(i,row+40.));vec2 q=vec2((i+.5+.4*(s-.5))*Z+o0,row*rs);float L=Z*1.75,v=(p.y-q.y)/L;if(v<0.||v>1.)continue;float g=.5+.5*sin(t*.5+q.x*1.3+q.y*.8),cx=q.x+((s-.5)*.45+${wind.toFixed(2)}*g)*L*v*v,d=(p.x-cx)/(Z*.62*pow(1.-v,.6)*smoothstep(-.15,.3,v)+.001);if(abs(d)>1.)continue;
   float hr=n(vec2(d*5.+s*30.,v*1.4+s*8.)),l=clamp(.62-d*.5+.35*(hr-.5),0.,1.);vec3 k=mix(${v3(ca)},${v3(cb)},clamp(.15+.75*v*v+.4*(hr-.4),0.,1.));k=mix(k,${v3(ca)}*.5,${spot.toFixed(2)}*smoothstep(.5,.62,fb(q*1.6+7.)));k*=(.3+.95*l)*(.5+.5*smoothstep(0.,.45,v));c=mix(c,k,1.-smoothstep(.78,1.,abs(d)+.25*(hr-.5)));}}return c*1.05;`, veil: .24, grain });

/** Чешуя предка: ряды внахлёст, по швам дышит его стихия. @param {string} kind @returns {Mat} */
const hide = (kind) => { const { CD, CM, CL } = ELEM[kind].c; return { gl: `vec3 c=vec3(0.);float Z=.44;vec2 p=vec2(u.x,1.-u.y);for(int j=2;j>=-1;j--){float row=floor(p.y/(Z*.6))+float(j),od=.5*mod(row,2.),i=floor(p.x/Z+od);vec2 q=(p-vec2((i+.5-od)*Z,row*Z*.6))/Z;float hw=.56*sqrt(max(0.,1.-pow(max(q.y,0.)/1.02,1.7)));if(q.y<-.35||q.y>1.02||abs(q.x)>hw)continue;
   float s=h(vec2(i,row)),e=hw-abs(q.x),kl=q.x/max(hw,.01),l=clamp(.66-.42*kl-.3*q.y+.2*sign(-kl)*smoothstep(.16,.0,abs(kl)),0.,1.),br=.5+.5*sin(t*.8+u.x*1.5+u.y*2.);vec3 k=mix(${v3(CD)},${v3(CM)},.1+.6*l+.2*(s-.5))*(.3+.6*l);k+=smoothstep(.1,.0,e)*${v3(CL)}*(.1+.34*br);k*=.45+.55*smoothstep(-.35,.25,q.y);c=mix(c,k,smoothstep(0.,.06,e));}return c*1.1;`,
veil: .28, grain: { c: 8, f: 'shard', vx: 60, vy: -60, g: 170 } }; };

/** Огранённый камень крыла изнутри: грани на просвет, по ним медленно идёт блик от взмаха. @param {string} id @returns {Mat} */
const facets = (id) => { const { DK, LT } = GEMS[id]; return { gl: `vec2 p=mat2(.94,-.34,.34,.94)*vec2(u.x*1.5,u.y*1.1);float row=floor(p.y*2.4+.5*floor(p.x*.8)),x=p.x*.8,f=fract(p.y*2.4+.5*floor(p.x*.8)),s=h(vec2(floor(x),row));float rib=.42+.12*sin(x*2.+s*4.),up=step(f,rib),ed=min(min(f,1.-f),abs(f-rib));float l=mix(.2,.62,up)+.3*(s-.5),in_=n(vec2(p.x*2.+s*9.,p.y*5.+t*.05)),gl=pow(.5+.5*sin(p.x*1.4-t*.45+up*1.3+s*3.),7.);
   vec3 c=mix(${v3(DK)},${v3(LT)},clamp(l*.62+.3*(in_-.45),0.,1.))*.62;c+=gl*${v3(LT)}*.26;c+=smoothstep(.07,.0,ed)*${v3(LT)}*.3;return c*${id === 'crystal' ? '.8' : '1.'};`, veil: .4, grain: { c: 9, f: 'shard', vx: 30, vy: -120, g: -20 } }; };

/** @type {Record<string, Mat>} */
export const MATS = {
  // роговые щитки: у каждого годовые кольца, между ними тёмные швы; внутри кто-то ровно дышит
  'shell-defense': { gl: `vec2 g=vec2(u.x-w*.5,u.y-.5)*vec2(1.5,1.7),s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5,q=dot(a,a)<dot(b,b)?a:b,id=g-q;float e=.5-hexd(q),br=.5+.5*sin(t*.7),st=fb(q*4.+id*3.),r=sin(e*52.+2.*n(q*5.+id)),l=clamp(.55-q.x*.7+q.y*.8,0.,1.);
    vec3 c=mix(vec3(.2,.15,.07),vec3(.56,.43,.19),smoothstep(.2,.8,st+.3*e));c=mix(c,vec3(.27,.31,.13),.45*smoothstep(.4,.7,fb(u*1.5+4.)));c*=(.34+.7*l)*(.93+.07*r);c*=.35+.65*smoothstep(.0,.05,e);c+=smoothstep(.035,.0,abs(e-.045))*vec3(.5,.38,.16)*.4;return c*(1.+.1*br);`, veil: .26, grain: { c: 12, f: 'hex', vx: 40, vy: -30, g: 220 } },
  'beasthide-shifting': fur({ z: .36, spot: 0, ca: [.12, .07, .045], cb: [.55, .35, .2], wind: .18, grain: { c: 6, f: 'dash', vx: 60, vy: 20, g: 60 } }),
  'longtooth-shifting': fur({ z: .28, spot: .2, ca: [.12, .12, .15], cb: [.66, .68, .75], wind: .22, grain: { c: 6, f: 'dash', vx: 120, vy: -10, g: 50 } }),
  'swiftstride-shifting': fur({ z: .19, spot: 1, ca: [.32, .18, .07], cb: [.86, .62, .3], wind: .5, grain: { c: 5, f: 'dash', vx: 260, vy: -20, g: 20 } }),
  'wildhunt-shifting': fur({ z: .24, spot: .3, ca: [.17, .05, .02], cb: [.8, .37, .14], wind: .35, grain: { c: 5, f: 'dash', vx: 90, vy: -30, g: 30 } }),
  // густая чужая кровь: тяжело ходит и бьётся, как сердце, раз в три секунды
  'vampiric-bite-power': { gl: `vec2 q=u*1.15+vec2(t*.05,-t*.07);float f=fb(q+1.1*vec2(fb(q*1.3+t*.06),fb(q*1.3+5.))),b=pow(.5+.5*sin(t*2.1),5.)*.5;vec2 e=vec2(min(u.x,w-u.x),min(u.y,1.-u.y));float m=min(e.x,e.y);vec3 c=mix(vec3(.12,.0,.02),vec3(.58,.03,.05),smoothstep(.25,.78,f)+.12*b);c+=smoothstep(.6,.8,f)*vec3(.4,.07,.05)*.7;c+=smoothstep(.3,.0,m)*vec3(.5,.05,.05)*(.25+.3*b);return c;`, veil: .4, grain: { c: 6, f: 'puff', vx: 20, vy: 60, g: 120 } },
  // скол, на котором ждёт живая жила: она уходит за край, и по ней изредка пробегает свет
  'eerie-token': { gl: `vec3 c=mix(vec3(.05,.08,.08),vec3(.13,.19,.17),fb(u*2.2+3.));float y=.42+.13*sin(u.x*2.1+.6)+.05*sin(u.x*5.3-t*.35),d=abs(u.y-y),z=u.x-mod(t*.55,w+3.)+1.;c+=smoothstep(.035,.012,d)*vec3(.15,.4,.28)+smoothstep(.22,.0,d)*vec3(.05,.17,.11);c+=exp(-z*z*3.)*exp(-d*d*70.)*vec3(.3,.66,.47)*.7;float k=w-.55+.12*sin(u.y*9.)+.08*n(vec2(u.y*13.,2.)),s=u.x-k-.5*(u.y-.4);c=mix(c,vec3(.02,.03,.035),smoothstep(-.01,.02,s)*.85);c+=smoothstep(.045,.0,abs(s))*vec3(.4,.8,.58)*.45;return c;`, veil: .5, grain: { c: 7, f: 'shard', vx: 40, vy: -10, g: 150 } },
  // глаза закрыты: темно, и только вдали, через сувенир, видно светлое окно чужого места
  'eerie-token-trance': { gl: `vec2 p=vec2(u.x-w*(.5+.13*sin(t*.23)),u.y-.5-.06*sin(t*.31));float r=length(p*vec2(.62,1.25)),a=fb(u*2.+vec2(t*.05,0.)),b=fb(vec2(u.x*1.3+t*.09,u.y*3.));vec3 c=mix(vec3(.015,.02,.035),vec3(.05,.07,.1),a);float m=smoothstep(.62,.12,r+.22*(a-.5));c=mix(c,mix(vec3(.1,.26,.22),vec3(.42,.72,.56),b),m*.8);c+=smoothstep(.09,.0,abs(r+.22*(a-.5)-.5))*vec3(.1,.3,.22);return c;`, veil: .4, grain: { c: 6, f: 'puff', vx: 30, vy: -50, g: -30 } },
  // красный дракон и аметист записаны без предка: это основной вид, остальные рядом
  'chromatic-warding': hide('fire'), ...Object.fromEntries(Object.entries(CHROMA).filter(([id]) => id !== 'red').map(([id, e]) => [`chromatic-warding.${id}`, hide(e)])),
  'gem-flight': facets('amethyst'), ...Object.fromEntries(Object.keys(GEMS).filter((id) => id !== 'amethyst').map((id) => [`gem-flight.${id}`, facets(id)])),
};
