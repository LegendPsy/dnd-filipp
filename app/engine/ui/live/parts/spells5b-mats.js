// МАТЕРИАЛЫ ПЛИТОК, ЗАКЛИНАНИЯ 5 КРУГА, ПОЛОВИНА ВТОРАЯ (заход 2, порция 4.4). Устройство и правила: ../glass-mats.js.
// Каждый материал продолжает сцену своего заклинания (сценарии в spells5b.js): что было на листе, то и живёт под стеклом.

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** @type {Record<string, Mat>} */
export const MATS = {
  // натянутая плёнка: её медленно продавливает снаружи то в одном месте, то в другом
  'antilife-shell': {
    gl: `float P=0.;for(int i=0;i<3;i++){float q=float(i);vec2 o=vec2(w*(.2+.3*q),.98*mod(q,2.)+.02);P+=(.5+.5*sin(t*.4+q*2.1))*exp(-dot(u-o,u-o)*7.);}
      float e=min(min(u.x,w-u.x),min(u.y,1.-u.y))-.24*P;vec3 c=mix(vec3(.05,.1,.06),vec3(.16,.27,.15),fb(u*1.8+P));c+=smoothstep(.13,.02,abs(e-.13))*vec3(.36,.5,.28);c+=smoothstep(.04,.0,abs(e-.13))*vec3(.3,.32,.24);
      float v=abs(fb(u*2.6+P*.5)-.5);c+=smoothstep(.045,.0,v)*vec3(.12,.2,.1);return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 60, vy: -40, g: -20 },
  },
  // золотой обод короны, внутри спокойное тёплое поле
  'circle-of-power': {
    gl: `vec2 p=(u-vec2(w*.5,.5))/vec2(w*.46,.43);float r=length(p),a=atan(p.y,p.x);vec3 c=mix(vec3(.24,.16,.05),vec3(.08,.05,.11),smoothstep(.1,1.1,r));c+=exp(-r*2.2)*(.16+.05*sin(t*.6))*vec3(1.,.8,.4);
      float z=abs(fract((a+t*.03)*2.2282)-.5),T=smoothstep(.05,-.03,abs(r-.98)-.07-.13*smoothstep(.3,.0,z)*step(.98,r));c=mix(c,mix(vec3(.6,.4,.12),vec3(1.,.86,.5),.5+.5*sin(a*2.-t*.4)),T);c+=exp(-abs(r-.98)*9.)*vec3(.26,.18,.06);return c;`,
    veil: .52, calm: true, grain: { c: 7, f: 'ember', vx: 40, vy: -110, g: 20 },
  },
  // заря: полосы цвета и столб солнца, который понемногу идёт вдоль горизонта
  dawn: {
    gl: `float y=u.y+.05*fb(vec2(u.x*1.6-t*.03,3.));vec3 c=mix(vec3(.86,.5,.2),vec3(.66,.2,.3),smoothstep(.1,.42,y));c=mix(c,vec3(.24,.12,.36),smoothstep(.38,.74,y));c=mix(c,vec3(.08,.07,.22),smoothstep(.7,1.,y));
      float X=w*(.5+.3*sin(t*.12)),d=abs(u.x-X);c+=smoothstep(.22,.1,d)*vec3(.3,.22,.1)+exp(-d*4.5)*vec3(.32,.2,.08);c+=smoothstep(.05,.0,abs(d-.16))*vec3(.3,.26,.16);return min(c,vec3(.95,.84,.6));`,
    veil: .56, grain: { c: 7, f: 'ember', vx: 30, vy: -170, g: -20 },
  },
  // воронка: витки воды сходятся к тёмной середине
  maelstrom: {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.82,1.25);float r=length(p)+.001,a=atan(p.y,p.x),s=a*2.+log(r)*3.4+t*.62,f=.5+.5*sin(s),g=.5+.5*sin(s*2.+1.7+fb(p*4.)*2.);vec3 c=mix(vec3(.02,.09,.17),vec3(.1,.38,.52),smoothstep(.02,.75,r));
      c+=pow(f,3.)*smoothstep(.06,.3,r)*vec3(.2,.36,.38)+pow(g,5.)*smoothstep(.1,.4,r)*vec3(.12,.18,.18);return c*mix(.25,1.,smoothstep(.0,.2,r));`,
    veil: .5, grain: { c: 7, f: 'puff', vx: 150, vy: 60, g: 260 },
  },
  // раскисшая земля: складки ползут, пузырь вздулся и осел
  'transmute-rock': {
    gl: `float f=fb(vec2(u.x*1.2+t*.02,u.y*2.6)+.6*fb(u*2.+t*.03)),s=.5+.5*sin((u.y*3.+f*2.2)*6.2832*.8);vec3 c=mix(vec3(.13,.08,.04),vec3(.5,.35,.2),s*.6+f*.4);
      for(int i=0;i<4;i++){float q=float(i),k=.5+.5*sin(t*.34+q*1.9),R=.13*k+.02;vec2 o=u-vec2(w*(.14+.24*q),.32+.36*mod(q,2.));float d=length(o*vec2(1.,1.25));c=mix(c,mix(vec3(.34,.22,.12),vec3(.72,.54,.34),clamp(.5+o.y*4.,0.,1.)),smoothstep(R+.02,R-.02,d));c=mix(c,vec3(.12,.07,.04),smoothstep(.03,.0,abs(d-R))*.7);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 20, vy: 60, g: 460 },
  },
  // арка в стене: рамка за рамкой вглубь, а в конце свет
  passwall: {
    gl: `vec2 p=u-vec2(w*.5,0.);vec3 c=mix(vec3(.2,.17,.14),vec3(.42,.36,.3),fb(u*3.));float br=smoothstep(.06,.0,abs(fract(u.y*4.)-.5)-.44)+0.;c*=1.-.3*br;
      for(int i=0;i<5;i++){float q=float(i),k=1.-q*.17+.012*sin(t*.5-q*.8),W=.52*k,H=.9*k;vec2 z=p-vec2(0.,.03*q);float d=z.y<H-W*.72?abs(z.x)-W:length(vec2(z.x,(z.y-H+W*.72)*1.39))-W;float m=smoothstep(.03,-.03,d);c=mix(c,mix(vec3(.3,.25,.2),vec3(.06,.05,.06),q/4.),m);c+=smoothstep(.04,.0,abs(d))*vec3(.18,.14,.09)*(1.-q*.12);}
      c+=exp(-length((p-vec2(0.,.26))*vec2(1.4,1.))*5.)*(.8+.1*sin(t*.7))*vec3(.9,.68,.36);return c;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: -60, vy: 10, g: 260 },
  },
  // серебряное кольцо на тёмном, по нему идёт насечка
  'dispel-evil-and-good': {
    gl: `vec2 p=(u-vec2(w*.5,.5))/vec2(w*.44,.4);float r=length(p),a=atan(p.y,p.x);vec3 c=mix(vec3(.07,.09,.17),vec3(.03,.03,.08),smoothstep(0.,1.2,r))+.05*fb(u*3.+t*.05);float d=abs(r-.95);c=mix(c,mix(vec3(.34,.4,.54),vec3(.78,.84,.96),.5+.5*sin(a*1.+t*.35)),smoothstep(.1,.05,d));
      float g=abs(fract(a*3.1831+t*.02)-.5);c=mix(c,vec3(.12,.15,.26),smoothstep(.12,.05,g)*smoothstep(.07,.04,d));c+=exp(-d*7.)*vec3(.16,.2,.32);c+=exp(-r*3.)*vec3(.12,.15,.24);return c;`,
    veil: .62, grain: { c: 6, f: 'ember', vx: 150, vy: -40, g: 60 },
  },
  // дух стихии под стеклом: четыре стихии медленно сменяют друг друга в одном теле
  'conjure-elemental': {
    gl: `float z=t*.11,a=fb(u*2.+vec2(0.,-t*.12)+.7*fb(u*2.8-t*.05)),q=mod(z+u.x*.28,4.);vec3 F=vec3(.92,.38,.1),W=vec3(.16,.5,.76),E=vec3(.5,.38,.22),A=vec3(.62,.72,.84);vec3 k=mix(F,W,smoothstep(.4,1.,q));k=mix(k,E,smoothstep(1.4,2.,q));k=mix(k,A,smoothstep(2.4,3.,q));k=mix(k,F,smoothstep(3.4,4.,q));
      vec3 c=mix(k*.16,k*.95,smoothstep(.28,.78,a));vec2 p=u-vec2(w*.5,.58);for(int j=0;j<2;j++){float s=float(j)*2.-1.;float d=length((p-vec2(s*.15,0.))*vec2(1.,1.3));c=mix(c,vec3(.03,.02,.05),smoothstep(.1,.06,d));c+=smoothstep(.05,.0,d)*vec3(.9,.84,.6);}return c;`,
    veil: .52, grain: { c: 8, f: 'puff', vx: 40, vy: -130, g: 40 },
  },
  // кости пляшут: череп качается, под ним ходят перекрещённые кости
  'danse-macabre': {
    gl: `vec3 c=mix(vec3(.03,.06,.06),vec3(.09,.17,.15),fb(u*1.8+t*.04));
      for(int i=0;i<3;i++){float q=float(i),A=.32*sin(t*.8+q*1.9);vec2 p=u-vec2(w*(.18+.32*q),.52+.05*sin(t*1.1+q*2.));p=mat2(cos(A),sin(A),-sin(A),cos(A))*p;
      float b=1.;for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 z=p+vec2(0.,.24);z=mat2(.88,s*.47,-s*.47,.88)*z;float l=max(abs(z.y)-.035,abs(z.x)-.24),e=length(vec2(abs(z.x)-.25,abs(z.y)-.035))-.05;b=min(b,min(l,e));}
      float h1=length((p-vec2(0.,.1))*vec2(1.,.95))-.19,jw=max(abs(p.x)-.11,abs(p.y+.1)-.07),sk=min(h1,jw),ey=min(length(p-vec2(-.075,.08)),length(p-vec2(.075,.08)))-.052;vec3 B=mix(vec3(.44,.42,.34),vec3(.88,.86,.74),clamp(.5+p.y*1.6,0.,1.));c=mix(c,B*.8,smoothstep(.02,-.02,b));c*=1.-.5*smoothstep(.05,.0,abs(sk));c=mix(c,B,smoothstep(.02,-.02,sk));c=mix(c,vec3(.04,.09,.08),smoothstep(.02,-.015,ey));c+=smoothstep(.02,.0,ey+.03)*vec3(.2,.7,.5);}
      return c;`,
    veil: .52, grain: { c: 8, f: 'shard', vx: 90, vy: -120, g: 460 },
  },
  // чужие глаза в пламени и цепь поперёк
  'infernal-calling': {
    gl: `float f=fb(vec2(u.x*2.,u.y*1.5-t*.22)+.7*fb(u*2.6-vec2(0.,t*.16)));vec3 c=mix(vec3(.1,.02,.03),vec3(.7,.17,.05),smoothstep(.3,.85,f+.3*(.5-u.y)));
      vec2 p=u-vec2(w*.5+.04*sin(t*.4),.66);for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 e=p-vec2(s*.2,0.);e.y-=s*e.x*.45;float d=length(e*vec2(1.,2.1))-.12;c=mix(c,vec3(.08,.01,.02),smoothstep(.07,.0,d));c=mix(c,vec3(1.,.8,.32),smoothstep(.015,-.02,d));c=mix(c,vec3(.12,.0,.02),smoothstep(.03,.012,abs(e.x))*step(d,0.));}
      float x=u.x*3.-t*.05,y=u.y-.24-.05*sin(u.x*2.+t*.3),i=floor(x),fx=fract(x)-.5;float L=mod(i,2.)<.5?abs(length(vec2(fx*.9,y*3.6))-.38)-.1:max(abs(y)-.03,abs(fx)-.62);c=mix(c,vec3(.05,.04,.07),smoothstep(.1,.02,L));c=mix(c,vec3(.56,.6,.7),smoothstep(.03,-.03,L));return c;`,
    veil: .52, grain: { c: 7, f: 'ember', vx: 50, vy: -170, g: 30 },
  },
  // ладонь из силы: пальцы по очереди чуть сгибаются
  'bigbys-hand': {
    gl: `vec3 c=mix(vec3(.07,.04,.18),vec3(.19,.13,.42),fb(u*1.8+t*.04));vec2 p=(u-vec2(w*.5,.06))*vec2(1.,1.);float d=length((p-vec2(0.,.24))*vec2(.86,1.))-.25;
      for(int i=0;i<4;i++){float q=float(i),x=(q-1.5)*.135,L=.36+.06*(1.5-abs(q-1.3))+.05*sin(t*.7-q*.8);vec2 z=p-vec2(x+(q-1.5)*.06*p.y,.38);z.y-=clamp(z.y,0.,L);d=min(d,length(z)-.062);}
      vec2 z=p-vec2(-.24,.2);float a=.85+.08*sin(t*.5);z=mat2(cos(a),sin(a),-sin(a),cos(a))*z;z.y-=clamp(z.y,0.,.27);d=min(d,length(z)-.068);c=mix(c,mix(vec3(.4,.32,.86),vec3(.76,.7,.98),clamp(p.y*1.15,0.,1.)),smoothstep(.02,-.02,d));c+=exp(-max(d,0.)*8.)*vec3(.24,.18,.5);c+=smoothstep(.03,.0,abs(d))*vec3(.2,.2,.24);return c;`,
    veil: .6, grain: { c: 9, f: 'pane', vx: 90, vy: -70, g: 40 },
  },
  // крылья во всю плитку, перья дышат
  'summon-celestial': {
    gl: `vec2 p=u-vec2(w*.5,.34);float x=abs(p.x)/(w*.5),B=.03*sin(t*.6),y=p.y-B*x;vec3 c=mix(vec3(.2,.13,.05),vec3(.48,.34,.14),exp(-x*2.)+.2*fb(u*2.));float top=.5*sin(clamp(x,0.,1.)*2.5)+.05,bot=-.3+.42*x*x+.1,a=atan(y+.5,x*.9+.06),f=.5+.5*sin(a*26.+x*3.),m=smoothstep(.05,-.02,y-top)*smoothstep(-.05,.02,y-bot+.06*f);
      c=mix(c,mix(vec3(.62,.46,.22),vec3(.95,.88,.68),f*.65+.35*smoothstep(bot,top,y)),m);c+=exp(-length(p*vec2(1.,.7))*6.)*(.42+.06*sin(t*.8))*vec3(1.,.82,.44);return c;`,
    veil: .58, grain: { c: 8, f: 'pane', vx: 60, vy: -90, g: 30 },
  },
  // кинолента памяти медленно едет, один кадр зашит нитками
  'modify-memory': {
    gl: `float x=u.x*.95-t*.025,i=floor(x),f=fract(x)-.5;vec3 c=vec3(.09,.05,.12);float s=mod(i,3.);vec3 A=s<.5?vec3(.5,.26,.2):s<1.5?vec3(.2,.3,.52):vec3(.24,.46,.38),Z=s<.5?vec3(.86,.6,.32):s<1.5?vec3(.6,.68,.86):vec3(.9,.8,.48);
      float m=smoothstep(.03,-.02,max(abs(f)-.45,abs(u.y-.5)-.34));vec3 k=mix(A*.7,Z*.9,smoothstep(.2,.8,u.y+.2*fb(vec2(f*3.+i*7.,u.y*3.))));float o=length((vec2(f,u.y)-vec2(.1*sin(i*3.),.56))*vec2(.9,1.))-.13;k=mix(k,Z*1.05,smoothstep(.03,-.03,o));k=mix(k,A*.3,smoothstep(.04,-.04,u.y-.32-.07*sin(f*9.+i)));c=mix(c,k,m);
      float h1=smoothstep(.1,-.06,max(abs(fract(x*6.)-.5)-.2,abs(abs(u.y-.5)-.43)-.03));c=mix(c,vec3(.5,.43,.37),h1);float z=abs(abs(f)-.5);if((s>1.5&&f>0.)||(s<.5&&f<0.))c=mix(c,vec3(1.,.82,.42),smoothstep(.14,.0,abs(fract(u.y*6.+(f>0.?f-.5:f+.5)*3.)-.5)-.16)*smoothstep(.09,.06,z)*step(abs(u.y-.5),.36));return c;`,
    veil: .56, grain: { c: 9, f: 'pane', vx: 120, vy: 10, g: 140 },
  },
  // оперения в колчане покачиваются
  'swift-quiver': {
    gl: `vec3 c=mix(vec3(.13,.08,.04),vec3(.3,.19,.1),fb(u*vec2(3.,2.)));for(int i=0;i<7;i++){float q=float(i),B=.05*sin(t*.7+q*1.7),X=w*(.08+.14*q);vec2 p=u-vec2(X+B*(u.y-.1),.0);float H=.92-.1*mod(q,2.)+.03*sin(t*.9+q*2.),W=.115*smoothstep(H,H-.2,p.y)*smoothstep(.22,.4,p.y);float s=smoothstep(.02,.008,abs(p.x));c=mix(c,vec3(.72,.55,.34),s*step(p.y,H));
      float m=smoothstep(.015,-.015,abs(p.x)-W);float st=.5+.5*sin((p.y+abs(p.x)*1.2)*60.);vec3 K=mod(q,3.)<.5?vec3(.78,.26,.2):mod(q,3.)<1.5?vec3(.86,.8,.68):vec3(.24,.52,.34);c=mix(c,K*(.72+.28*st),m*(1.-s*.7));}
      float r=smoothstep(.05,.03,abs(u.y-.16));c=mix(c,mix(vec3(.42,.24,.12),vec3(.24,.13,.07),fb(u*5.)),step(u.y,.2));c=mix(c,vec3(.84,.62,.28),r);return c;`,
    veil: .52, grain: { c: 6, f: 'dash', vx: 300, vy: -160, g: 30 },
  },
  // клинок света с крыльями вместо гарды, вокруг лучи
  'holy-weapon': {
    gl: `vec2 p=u-vec2(w*.2,.5);float a=atan(p.y,p.x-.1),R=.5+.5*sin(a*14.+t*.22);vec3 c=mix(vec3(.12,.08,.04),vec3(.34,.24,.1),exp(-length(p*vec2(.5,1.))*1.2));c+=R*exp(-length(p)*1.4)*vec3(.24,.17,.07);
      float L=w*.72,B=.085*smoothstep(L,L-.2,p.x)*step(0.,p.x),d=abs(p.y)-B;c=mix(c,mix(vec3(.8,.6,.28),vec3(.96,.88,.68),smoothstep(.0,.07,B-abs(p.y))),smoothstep(.02,-.015,d)*step(0.,p.x)*step(p.x,L));c+=exp(-max(d,0.)*9.)*smoothstep(L+.2,L-.1,p.x)*smoothstep(-.1,.05,p.x)*vec3(.34,.25,.1);
      float y=abs(p.y),W=smoothstep(.02,-.02,abs(p.x+.02+.35*y*y-.02*sin(t*.7))-.085*smoothstep(.42,.05,y))*step(y,.42);c=mix(c,mix(vec3(.62,.4,.14),vec3(.98,.84,.5),.5+.5*sin(y*46.)),W);c=mix(c,vec3(.4,.2,.1),smoothstep(.02,.0,max(abs(p.y)-.045,abs(p.x+.17)-.12)));return c;`,
    veil: .68, grain: { c: 7, f: 'ember', vx: 190, vy: -70, g: 20 },
  },
  // щель в звёздную пустоту: края держатся, внутри что-то тянет пыль к середине
  'banishing-smite': {
    gl: `float x=(u.x-w*.5)/(w*.47),W=.27*sqrt(max(0.,1.-x*x))*(1.+.07*sin(t*.5))+.05*(n(vec2(u.x*6.,7.))-.5),d=abs(u.y-.5)-W;vec3 c=mix(vec3(.12,.09,.2),vec3(.24,.18,.38),fb(u*2.4));vec2 p=u-vec2(w*.5,.5);float a=atan(p.y,p.x);c+=smoothstep(.62,.9,n(vec2(a*7.,length(p)*3.+t*.5)))*vec3(.13,.1,.22)*smoothstep(0.,.2,d);
      vec3 V=mix(vec3(.02,.01,.06),vec3(.2,.09,.36),fb(u*2.+vec2(t*.03,0.)));for(int i=0;i<3;i++){float q=float(i);vec2 g=(p*(1.+q*.6)+q*3.7)*4.2,id=floor(g),o=fract(g)-.5-.3*(vec2(h(id),h(id+4.))-.5);V+=smoothstep(.13,.0,length(o))*step(.55,h(id+9.))*(.6+.3*sin(t*.6+h(id)*6.))*vec3(.85,.85,1.);}
      c=mix(c,V,smoothstep(.02,-.02,d)*step(abs(x),1.));c+=smoothstep(.05,.0,abs(d))*step(abs(x),1.04)*vec3(.6,.5,.95);return c;`,
    veil: .5, grain: { c: 8, f: 'shard', vx: -80, vy: 0, g: 0 },
  },
  // соты стены: видна только там, где до неё дотронулись
  'wall-of-force': {
    gl: `vec2 g=u*3.1,s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5,q=dot(a,a)<dot(b,b)?a:b,id=g-q;float e=smoothstep(.34,.5,hexd(q));vec3 c=mix(vec3(.07,.06,.15),vec3(.15,.13,.29),fb(u*1.6));
      for(int i=0;i<3;i++){float k=float(i),ph=t*.16+k*.333,f=fract(ph),j=floor(ph)+k*7.;vec2 o=vec2(w*(.12+.76*h(vec2(j,3.))),.15+.7*h(vec2(j,8.)));float r=length(id/3.1-o),z=sin(f*3.1416),v=exp(-pow((r-f*1.25)*3.4,2.))*z;c+=v*(e*vec3(.66,.6,.86)+(1.-e)*vec3(.17,.14,.3))+exp(-r*5.)*z*(1.-f)*vec3(.24,.2,.4);}
      return c+e*vec3(.05,.045,.09);`,
    veil: .5, calm: true, grain: { c: 9, f: 'hex', vx: 170, vy: -50, g: 60 },
  },
  // дым в рамке, в нём проступают башни
  'legend-lore': {
    gl: `float f=fb(vec2(u.x*1.3-t*.06,u.y*1.8)+.6*fb(u*2.2+t*.03));vec3 c=mix(vec3(.2,.13,.18),vec3(.7,.54,.36),smoothstep(.25,.85,f));float a=.55+.25*sin(t*.3),X=u.x-w*.5;float H=.2+.05*n(vec2(u.x*2.,1.));for(int i=0;i<5;i++){float q=float(i),x=(q-2.)*.24,W=.075+.02*mod(q,2.);float T=.42+.2*(1.-abs(q-2.)*.42);H=max(H,abs(X-x)<W?T:0.);float r=T+.17*(1.-abs(X-x)/(W*1.35));H=max(H,abs(X-x)<W*1.35&&mod(q,2.)<.5?r:0.);}
      c=mix(c,vec3(.12,.07,.12),smoothstep(.03,-.03,u.y-H+.06*(f-.5))*a);float e=min(min(u.x,w-u.x),min(u.y,1.-u.y));c=mix(c,mix(vec3(.7,.58,.4),vec3(.93,.87,.72),n(u*7.)),smoothstep(.1,.08,e));c*=1.-.5*smoothstep(.03,.0,abs(e-.1));return c;`,
    veil: .56, grain: { c: 8, f: 'puff', vx: 30, vy: 90, g: -50 },
  },
  // леска уходит в глубину, по ней поднимаются цветные ответы
  'contact-other-plane': {
    gl: `vec2 p=u-vec2(w*.5,.18);float r=length(p*vec2(.62,1.)),a=atan(p.y,p.x);vec3 c=mix(vec3(.05,.03,.14),vec3(.2,.11,.4),fb(vec2(a*1.6+t*.03,r*2.4-t*.05)));c*=.55+.7*smoothstep(0.,.7,r);
      for(int i=0;i<3;i++){float q=float(i);vec2 g=(u+q*2.3+vec2(t*.012*(q+1.),0.))*(3.4+q),id=floor(g),o=fract(g)-.5;c+=smoothstep(.12,.0,length(o))*step(.6,h(id))*vec3(.6,.62,.8);}
      float L=smoothstep(.022,.006,abs(u.x-w*.5-.05*sin(u.y*4.+t*.5)))*step(.12,u.y);c=mix(c,vec3(.86,.8,.68),L);for(int i=0;i<5;i++){float q=float(i),y=fract(t*.05+q*.2),z=smoothstep(0.,.12,y)*smoothstep(1.,.86,y);vec3 k=.55+.45*cos(vec3(0.,2.1,4.2)+q*1.26*2.);vec2 o=u-vec2(w*.5+.05*sin((.1+y)*4.+t*.5),.1+y);float d=length(o);c+=exp(-d*9.)*k*.5*z+smoothstep(.07,.04,d)*k*.6*z;}
      return c;`,
    veil: .52, grain: { c: 7, f: 'ember', vx: 30, vy: 130, g: -30 },
  },
  // разум не сложился: осколки сидят не на своих местах и подрагивают
  'contact-other-plane-mad': {
    gl: `vec2 g=u*vec2(1.9,2.3),id=floor(g+.28*vec2(n(u*2.7+4.),n(u*2.7+9.))),o=vec2(h(id+3.),h(id+7.));float A=(floor(h(id)*4.))*1.5708+.12*sin(t*.8+h(id+1.)*6.);vec2 p=u-(id+.5)/vec2(1.9,2.3);p=mat2(cos(A),sin(A),-sin(A),cos(A))*p+o*2.;float s=.5+.5*sin((p.x+p.y*.6+.4*fb(p*2.+t*.05))*11.);vec3 c=mix(vec3(.12,.04,.18),mix(vec3(.62,.22,.6),vec3(.32,.26,.72),o.x),s);
      vec2 e=g+.28*vec2(n(u*2.7+4.),n(u*2.7+9.));vec2 z=abs(fract(e)-.5);float b=smoothstep(.44,.5,max(z.x,z.y));c=mix(c,vec3(.03,.01,.05),b);return c;`,
    veil: .5, grain: { c: 10, f: 'pane', vx: 100, vy: -60, g: 200 },
  },
  // гниль под кожей: пятна расходятся, волдыри набухают и садятся
  contagion: {
    gl: `float f=fb(u*2.2+t*.03+.6*fb(u*3.));vec3 c=mix(vec3(.17,.08,.12),vec3(.36,.38,.14),smoothstep(.3,.75,f));c=mix(c,vec3(.3,.07,.16),smoothstep(.06,.0,abs(f-.5))*.7);
      for(int i=0;i<7;i++){float q=float(i),k=.5+.5*sin(t*.38+q*2.2),R=(.07+.05*fract(q*.37))*(.55+.45*k);vec2 o=u-vec2(w*(.08+.14*q),.24+.5*fract(q*.61));float d=length(o);c=mix(c,vec3(.44,.1,.2),smoothstep(R+.09,R,d)*.7);c=mix(c,mix(vec3(.5,.55,.18),vec3(.92,.94,.56),clamp(.5+(o.y-o.x)*4.,0.,1.)),smoothstep(R+.012,R-.012,d));}
      return c;`,
    veil: .5, grain: { c: 7, f: 'puff', vx: 20, vy: 40, g: 200 },
  },
  // нити сходятся в один узел, по всем разом идёт одна мысль
  'rarys-telepathic-bond': {
    gl: `vec2 p=u-vec2(w*.5,.5);float r=length(p*vec2(.7,1.));vec3 c=mix(vec3(.12,.08,.22),vec3(.05,.04,.11),smoothstep(0.,1.,r));float P=fract(t*.08)*1.5;
      for(int i=0;i<8;i++){float q=float(i),a=q*.7854+.22,s=sin(a),k=cos(a);vec2 d=vec2(k*1.5,s);d/=length(d);float L=dot(p,d),z=abs(dot(p,vec2(-d.y,d.x))-.05*sin(L*4.+t*.3+q))*1.;vec3 K=.62+.38*cos(vec3(0.,2.1,4.2)+q*.7854);float m=step(0.,L);c+=smoothstep(.035,.008,z)*m*K*.72+exp(-z*16.)*m*K*.16;c+=exp(-pow((L-P)*5.,2.)-z*z*190.)*m*smoothstep(1.5,1.,P)*vec3(.6,.58,.52);}
      c=mix(c,vec3(.84,.78,.94),smoothstep(.12,.07,r));c+=exp(-r*6.)*vec3(.2,.17,.28);return c;`,
    veil: .56, calm: true, grain: { c: 7, f: 'dash', vx: 150, vy: 0, g: 0 },
  },
  // дым кадила идёт полосами, сверху медленно светлеет
  commune: {
    gl: `float s=u.x*1.6+.5*sin(u.y*2.4-t*.25)+.35*fb(u*2.-t*.05),f=.5+.5*sin(s*4.4);vec3 c=mix(vec3(.14,.1,.2),vec3(.5,.42,.54),f*f*(.4+.6*(1.-u.y)));float k=.55+.45*sin(t*.35),d=abs(u.x-w*.5)-.14-.2*(1.-u.y);c+=smoothstep(.16,-.06,d)*smoothstep(-.1,1.,u.y)*k*vec3(.44,.34,.15);c+=exp(-length((u-vec2(w*.5,.1))*vec2(1.,1.4))*5.)*vec3(.46,.28,.1);return c;`,
    veil: .52, grain: { c: 8, f: 'puff', vx: 20, vy: 110, g: -40 },
  },
  // освящённое масло: золотые прожилки в камне, свет в них ровный
  hallow: {
    gl: `vec2 g=u*vec2(1.7,2.1)+.35*vec2(n(u*2.),n(u*2.+5.)),id=floor(g),f=fract(g);float d1=9.,d2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(float(i),float(j)),q=o+.5+.36*(vec2(h(id+o),h(id+o+11.))-.5)*2.-f;float d=length(q);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
      float e=d2-d1,v=.8+.2*sin(t*.5+u.x*1.6+u.y);vec3 c=mix(vec3(.2,.16,.13),vec3(.34,.28,.22),fb(u*4.));c+=exp(-e*5.)*vec3(.34,.22,.07)*v;c=mix(c,mix(vec3(.84,.58,.2),vec3(1.,.88,.54),v),smoothstep(.12,.05,e));return c;`,
    veil: .54, grain: { c: 8, f: 'ember', vx: 20, vy: -100, g: -20 },
  },
  // стрелки идут по кругу, а место между ними пустое
  'temporal-shunt': {
    gl: `vec2 p=u-vec2(w*.5,.5);float r=length(p),a=atan(p.x,p.y);vec3 c=mix(vec3(.05,.08,.18),vec3(.11,.17,.33),fb(u*2.+t*.03));c+=smoothstep(.02,.0,abs(r-.42))*vec3(.4,.54,.8);float k=abs(fract(a*1.90986+.5)-.5)/1.90986*r;c+=smoothstep(.02,.008,k)*smoothstep(.02,.0,abs(r-.36)-.035)*vec3(.5,.62,.86);
      for(int i=0;i<2;i++){float q=float(i),A=t*(.2-.14*q)+q*2.,L=.33-.11*q;vec2 z=vec2(p.x*cos(A)-p.y*sin(A),p.x*sin(A)+p.y*cos(A));z.y-=clamp(z.y,0.,L);c=mix(c,vec3(.88,.94,1.),smoothstep(.038+.012*q,.006+.012*q,length(z)));}
      for(int i=1;i<5;i++){float q=float(i),x=abs(p.x)-.42-q*.2-.02*sin(t*.4+q);c+=smoothstep(.02,.0,abs(x))*smoothstep(.45,.3,abs(p.y))*(.42-.08*q)*vec3(.4,.55,.9);}return c;`,
    veil: .46, grain: { c: 7, f: 'pane', vx: -160, vy: 0, g: 0 },
  },
};
