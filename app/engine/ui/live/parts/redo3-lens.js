// РИСУНКИ НА ВИДЕОКАРТЕ для двух возвращённых умений колдуна (как это устроено: ../lens.js): тяжёлая живая капля, маленькое солнце и волна света.
// Контуров нет: каплю держит вместе одна поверхность, поэтому она сама тянется, рвётся перемычкой и дрожит; свет только прибавляется, без грязи.

import { put } from '../lens.js';

/** Собрать рисунки заранее, пока сцена не дошла до них: иначе первый кадр запнётся. @param {string[]} l */
export const ready = (...l) => { const g = /** @type {CanvasRenderingContext2D} */ (document.createElement('canvas').getContext('2d')); for (const src of l) put(g, src, 0, 0, 2, 2, 1, {}); };

/**
 * Капля и лужа под ней: одна жидкость. B до десяти комков [x, y, полуширина, полувысота]; K вязкость: на каком расстоянии комки слипаются;
 * GLOW разгорелась изнутри 0–1; BAD 1 яд вместо чистой воды; TOP линия, ниже которой жидкость лежит на плитке плоско.
 */
export const DROP = `uniform vec4 B[10]; uniform float K; uniform float GLOW; uniform float t; uniform float AL; uniform float BAD;
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float el(vec2 p,vec4 b){if(b.z<.5||b.w<.5)return 999.;vec2 q=(p-b.xy)/b.zw;float l=length(q);if(l<1.)return (l*l-1.)*.5*min(b.z,b.w);return l*(l-1.)/length(q/b.zw);}
float F(vec2 p){float d=999.;for(int i=0;i<10;i++)d=sm(d,el(p,B[i]),K);return d;}
vec4 look(vec2 p){float d=F(p);if(d>26.)return vec4(0.);float W=15.;vec2 e=vec2(.8,0.);vec2 g=vec2(F(p+e.xy)-F(p-e.xy),F(p+e.yx)-F(p-e.yx))/1.6;
 // снаружи только отсвет на листе
 float halo=exp(-max(d,0.)*.16)*(.1+.42*GLOW);vec3 gold=vec3(1.,.77,.36),sea=mix(vec3(.30,.86,.88),vec3(.62,.86,.20),BAD);vec3 hc=mix(sea,gold,GLOW);if(d>1.)return vec4(hc*halo*AL,halo*.8*AL);
 float u=clamp(1.+d/W,0.,1.),z=sqrt(max(0.,1.-u*u));vec3 N=normalize(vec3(g*u,z+.05));
 // внутри: сквозь толщу видно, как ходит свет, преломлённый её кривизной
 vec2 q=p*.03-N.xy*.24*(1.+N.z);float a=fb(q+vec2(t*.22,-t*.31)),b=fb(q*1.7+vec2(a*2.2,-t*.18)+9.);float vein=pow(1.-abs(2.*b-1.),5.);
 vec3 c=mix(mix(vec3(.015,.09,.15),vec3(.06,.10,.01),BAD),mix(vec3(.05,.36,.44),vec3(.25,.42,.05),BAD),smoothstep(.25,.75,a));c=mix(c,mix(vec3(.13,.62,.66),vec3(.55,.72,.12),BAD),smoothstep(.5,.85,b)*.7);c+=mix(gold,vec3(.75,.95,.3),BAD*(1.-GLOW))*vein*(.28+.9*GLOW);
 c=mix(c,vec3(1.,.83,.46)*(.55+.75*b),GLOW*(.22+.5*z));
 // свет входит сверху слева и собирается внизу справа, как в стеклянном шаре
 vec3 L=normalize(vec3(-.5,-.72,.52));float back=pow(max(dot(N.xy,normalize(vec2(.55,.8))),0.),2.2)*z;c+=mix(mix(vec3(.35,.95,.95),vec3(.72,.95,.3),BAD),vec3(1.,.9,.6),GLOW)*back*1.15;
 float fr=pow(1.-N.z,3.);c+=mix(mix(vec3(.45,.85,.95),vec3(.7,.92,.35),BAD),gold,GLOW*.7)*fr*.62;vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(N,H),0.),90.),wn=smoothstep(.955,.985,dot(N,H));c+=vec3(1.)*(sp*.9+wn*.55);c+=vec3(.8,.95,1.)*.14*smoothstep(.1,.9,-N.y)*fr;
 float al=smoothstep(1.,-1.2,d)*mix(.86,.96,fr)*AL;return vec4(clamp(c,0.,1.)*al+hc*halo*AL*(1.-al),al+halo*.8*AL*(1.-al));}`;

/** Маленькое солнце под кубиками. r радиус, PW сила, OUT лучи: 0 собраны, 1 распущены. Чистый свет, тёмного в нём нет. */
export const SUN = `uniform vec2 C; uniform float r; uniform float PW; uniform float OUT; uniform float t;
vec4 look(vec2 p){vec2 q=(p-C)/r;float d=length(q),a=atan(q.y,q.x);vec2 u=q/max(d,.001);
 // лучи: длинные и короткие, у каждого своя сила, медленно дышат
 float s1=n(u*3.1+vec2(t*.21,4.)),s2=n(u*7.3+vec2(9.,-t*.34)),s3=n(u*17.+vec2(-t*.4,2.));float ray=pow(s1*.55+s2*.33+s3*.2,2.6)*3.;float len=.35+1.75*OUT*ray;
 float o=max(d-1.,0.);float cor=exp(-o/len*2.1)*(1.-smoothstep(1.3,2.35,d));cor*=mix(1.,.55+.75*s3,smoothstep(0.,.5,o));
 // поверхность кипит светлыми зёрнами
 float f=0.;if(d<1.){float z=sqrt(1.-d*d);vec3 P=vec3(q,z)*3.4;float g=n3(P+vec3(0.,0.,t*.7))*.6+n3(P*2.3+vec3(t*.5,0.,0.))*.4;f=smoothstep(1.,.9,d)*(.5+.62*smoothstep(.25,.75,g)+.12*(1.-z));}
 float x=max(f,cor*.92)*PW;vec3 c=vec3(min(1.,x*1.7),min(1.,x*x*.42+x*1.),min(1.,x*x*x*.62+x*.42));float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(min(c,vec3(1.)),al);}`;

/** Волна света идёт по листу. RAD докуда дошла, W ширина шлейфа, PW сила. Впереди тонкая ясная кромка, за ней шёлк света. SQ насколько круг положен на лист. */
export const WAVE = `uniform vec2 C; uniform float RAD; uniform float W; uniform float PW; uniform float SQ; uniform float t;
vec4 look(vec2 p){vec2 q=p-C;q.y/=SQ;float d=length(q);if(d>RAD+14.||d<RAD-W)return vec4(0.);vec2 u=q/max(d,.001);float b=(RAD-d)/W;
 float s=n(u*9.+vec2(b*1.3,t))*.6+n(u*23.+vec2(3.,b*2.-t))*.4;float ed=RAD+(n(u*2.6+t*.4)-.5)*7.*clamp(RAD/260.,0.,1.);float k=ed-d;
 float edge=exp(-abs(k)*.42),tail=smoothstep(0.,5.,k)*pow(max(0.,1.-b),1.9)*(.12+.75*pow(s,2.2));float x=(edge*.85+tail)*PW;
 vec3 c=vec3(min(1.,x*1.5),min(1.,x*x*.3+x*1.2),min(1.,x*x*.6+x*.72));return vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}`;
