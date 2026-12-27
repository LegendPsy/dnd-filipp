// МАТЕРИАЛЫ ЗАГОВОРОВ (заход 1, порция 3.1): чем живёт плитка, пока заговор действует. Как писать: ../glass-mats.js.
// Спокойное вещество едет медленно, быстрых (огонь) только три: пламя в руке, костёр и зелёный клинок.
import { SKY } from '../sky.js';

/** @typedef {import('../glass-mats.js').Mat} Mat */
/**
 * Ночное небо с созвездием. По линиям медленно идёт свет. @param {string} k чьё созвездие @param {string} sky цвет неба (vec3) @param {string} own что созвездие делает: код, меняющий c; p — точка в поле созвездия, d — расстояние до линий
 * @param {string} hue цвет линий (vec3) @param {string} [bend] чем сдвинуты звёзды
 */
const night = (k, sky, hue, own, bend = '') => `vec3 c;
      vec2 p=vec2((u.x-w*.5)/1.7+.5,1.-u.y*.96-.02);${bend}
      float d=9.,s=0.;
      ${SKY[k].l.map(([a, b], i) => { const P = (/** @type {number} */ n) => `vec2(${SKY[k].p[n].map((v) => (v / 100).toFixed(2)).join(',')})`; return `{vec2 a=${P(a)},b=${P(b)}-a,q=p-a;float m=clamp(dot(q,b)/dot(b,b),0.,1.),e=length(q-b*m);d=min(d,e);s+=smoothstep(.075,.0,length(q))*(.7+.3*sin(t*.8+${i}.));}`; }).join('\n      ')}
      c=${sky}*(.7+.7*fb(u*1.7+vec2(t*.03,3.)));
      vec2 g=u*7.;c+=step(.93,h(floor(g)))*smoothstep(.3,.0,length(fract(g)-.5))*.35*(.6+.4*sin(t*.9+h(floor(g))*40.));
      c+=${hue}*(smoothstep(.045,.0,d)*.6+smoothstep(.16,.0,d)*.16)+min(s,1.4)*vec3(.8,.88,1.)*.55;
      ${own}
      return c;`;

/** @type {Record<string, Mat>} */
export const MATS = {
  // шлифованная сталь: встречные следы лезвий, которые соскользнули
  'blade-ward': {
    gl: `vec3 c=vec3(.13,.15,.2)+.1*fb(vec2(u.x*1.2,u.y*16.));
      for(int i=0;i<5;i++){float q=float(i),s=mod(q,2.)*2.-1.;
      float a=(u.x-w*(.12+.19*q))*.62*s+(u.y-.5),m=smoothstep(.075,.0,abs(a)),k=smoothstep(.0,.35,u.y)*smoothstep(1.,.7,u.y);
      c+=m*k*(.24+.3*(.5+.5*sin(t*.55+q*1.9+u.x)))*vec3(.8,.9,1.05);}
      return c;`,
    veil: .42, grain: { c: 8, f: 'shard', vx: 230, vy: -60, g: 180 },
  },
  // пять пальцев лежат на стекле изнутри и по очереди постукивают
  'mage-hand': {
    gl: `vec3 c=mix(vec3(.03,.13,.18),vec3(.05,.24,.3),fb(u*1.6+t*.05));
      for(int i=0;i<5;i++){float q=float(i),x=(u.x-w*.5)/.42-(q-2.),L=.5+.16*sin((q+.5)*.63)+.1*sin(t*.8-q*.9);
      vec2 p=vec2(x*.42,u.y-clamp(u.y,-.3,L));float d=length(p);
      c+=smoothstep(.17,.06,d)*vec3(.18,.5,.58)+smoothstep(.05,.0,abs(d-.15))*vec3(.16,.34,.38)+smoothstep(.12,.0,length(vec2(x*.42,u.y-L)))*vec3(.2,.3,.3);}
      return c;`,
    veil: .5, grain: { c: 7, f: 'puff', vx: 150, vy: -50, g: -18 },
  },
  // кубы, которые кажутся то выпуклыми, то вогнутыми: свет медленно меняет им грани
  'minor-illusion': {
    gl: `vec2 g=vec2(u.x,u.y+.12)*1.35,s=vec2(1.,1.732);vec2 a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5,q=dot(a,a)<dot(b,b)?a:b;
      float f=atan(q.y,q.x)/2.0944+.25,k=floor(mod(f+3.,3.)),m=.5+.5*sin(t*.35+(g.x-q.x)*.5);
      float A=k<.5?mix(1.,.02,m):k<1.5?.42:mix(.02,1.,m);
      vec3 c=mix(vec3(.07,.03,.18),vec3(.52,.36,.84),A);
      return c;`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 160, vy: -30, g: 10 },
  },
  // разноцветные бусины плывут друг за другом, как из рукава
  prestidigitation: {
    gl: `vec3 c=vec3(.12,.07,.17)+.06*fb(u*2.);
      for(int i=0;i<7;i++){float q=float(i),x=mod(q*.61+t*.06*(1.+.25*mod(q,3.)),w+.8)-.4,y=.5+.27*sin(q*2.4+t*.35);
      float d=length(u-vec2(x,y));vec3 k=.5+.5*cos(q*2.1+vec3(0.,2.1,4.2));
      c+=k*(smoothstep(.27,.17,d)*.42+smoothstep(.45,.1,d)*.18)+smoothstep(.1,.0,length(u-vec2(x-.07,y+.09)))*.25;}
      return c;`,
    veil: .5, calm: true, grain: { c: 8, f: 'puff', vx: 210, vy: -90, g: 60 },
  },
  // гул в клинке: стоячие волны от двух краёв складываются в узор
  'booming-blade': {
    gl: `float a=length(u-vec2(-.2,.5)),b=length(u-vec2(w+.2,.5)),z=sin(a*9.-t*.4)+sin(b*9.-t*.4),e=.5+.5*sin(t*.7);
      vec3 c=mix(vec3(.07,.09,.15),vec3(.17,.22,.34),.5+.25*z);
      c+=smoothstep(1.1,1.9,abs(z))*vec3(.32,.4,.56)*(.55+.3*e);
      c+=smoothstep(.09,.0,abs(u.y-.5-.02*sin(u.x*14.)))*vec3(.3,.34,.44)*.6;
      return c;`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 280, vy: 0, g: 0 },
  },
  // зелёный огонь бежит вдоль клинка от рукояти к острию
  'green-flame-blade': {
    gl: `float f=fb(vec2(u.x*1.7-t*1.5,u.y*2.6+sin(u.x*2.-t)*.3)),b=abs(u.y-.42-.05*sin(u.x*3.-t*2.));
      float m=smoothstep(.62,.05,b-f*.34+.08);
      vec3 c=mix(vec3(.02,.1,.07),vec3(.04,.32,.15),m);
      c+=smoothstep(.55,.95,m*f*1.6)*vec3(.24,.36,.12)+smoothstep(.07,.0,b)*vec3(.3,.42,.32)*.6;
      return c;`,
    fast: true, veil: .46, grain: { c: 7, f: 'ember', vx: 220, vy: -150, g: -40 },
  },
  // медные проволочки: по ним идёт чужой шёпот
  message: {
    gl: `vec3 c=vec3(.1,.06,.07)+.05*fb(u*3.);
      for(int i=0;i<4;i++){float q=float(i),y=.17+.22*q+.05*sin(u.x*1.4+q*2.),X=mod(t*(.16+.03*q)*(mod(q,2.)*2.-1.)+q*1.3,w+1.6)-.8,e=exp(-pow((u.x-X)/.34,2.));
      float d=abs(u.y-y-.045*e*sin(u.x*16.));
      c+=smoothstep(.075,.0,d)*(vec3(.44,.22,.1)+e*vec3(.6,.48,.3))+smoothstep(.2,.0,d)*e*vec3(.2,.12,.05);}
      return c;`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 240, vy: -20, g: 120 },
  },
  // галька, в трещинах которой лежит зелёный свет
  'magic-stone': {
    gl: `vec2 g=u*2.1+vec2(.3,.1);float a=9.,b=9.;vec2 I=vec2(0.);
      for(int i=0;i<9;i++){vec2 o=floor(g)+vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.);float d=length(g-o-.5-.36*(vec2(h(o),h(o+7.))-.5)*2.);if(d<a){b=a;a=d;I=o;}else b=min(b,d);}
      float e=b-a,s=h(I);
      vec3 c=mix(vec3(.2,.2,.23),vec3(.4,.39,.42),smoothstep(.0,.55,e)*(.55+.45*s))*(.8+.35*(u.y-.3));
      float l=.5+.5*sin(t*1.5+s*6.3);
      return mix(vec3(.18,.68,.35)*(.3+.85*l),c,smoothstep(.03,.24,e));`,
    veil: .44, grain: { c: 10, f: 'shard', vx: 170, vy: -70, g: 420 },
  },
  // один ровный язык, как у свечи, и круг тёплого света
  'produce-flame': {
    gl: `float y=u.y+.05,x=(u.x-w*.5-.09*sin(t*2.3+y*2.6)*y)/(.05+.36*sqrt(max(0.,y))*max(0.,1.08-y));
      float m=y>0.?smoothstep(1.15,.35,abs(x))*smoothstep(1.08,.9,y):0.;
      vec3 c=mix(vec3(.17,.06,.03),vec3(.46,.2,.06),exp(-pow((u.x-w*.5)/(.95+.06*sin(t*3.1)),2.)));
      c+=m*vec3(.62,.32,.07)+smoothstep(.75,.0,abs(x))*smoothstep(.75,.25,y)*m*vec3(.2,.32,.2);
      c+=smoothstep(.2,.0,length(vec2((u.x-w*.5)*.7,u.y-.02)))*vec3(.0,.08,.4);
      return c;`,
    fast: true, veil: .5, calm: true, grain: { c: 7, f: 'ember', vx: 90, vy: -230, g: -90 },
  },
  // живое дерево: слои вокруг сучка, между ними течёт зелёный сок
  shillelagh: {
    gl: `vec2 k=u-vec2(w*.68,.46);float r=length(k*vec2(.55,1.15)),v=u.y*7.5+1.6*n(vec2(u.x*1.1,u.y*2.2))-2.6*exp(-r*r*7.)*sign(k.y+.001)*smoothstep(.0,.2,abs(k.y));
      float f=.5+.5*sin(v*2.6+.7*n(u*vec2(2.,5.)));
      vec3 c=mix(vec3(.17,.09,.045),vec3(.45,.27,.13),f);
      c=mix(c,vec3(.13,.065,.03),smoothstep(.17,.1,r));
      float s=smoothstep(.86,1.,.5+.5*sin(v*1.3+1.))*(.4+.6*smoothstep(.3,.75,n(vec2(u.x*1.3-t*.16,v))));
      return c+s*vec3(.12,.46,.12);`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 200, vy: -50, g: 340 },
  },
  // цветное окно храма: стёкла в свинцовых переплётах, за ними встаёт солнце
  thaumaturgy: {
    gl: `vec2 q=vec2(u.x-w*.5,u.y+.25);float r=length(q),a=atan(q.x,q.y),R=r*1.75+.1,A=a*2.9+floor(R)*.5;
      vec2 I=vec2(floor(R),floor(A));vec2 f=abs(fract(vec2(R,A))-.5);
      vec3 k=.52+.36*cos(h(I)*6.3+t*.16+vec3(0.,2.,4.1));
      float l=.42+.38*smoothstep(1.7,.1,abs(r-.3-.5*(.5+.5*sin(t*.3))));
      return mix(vec3(.04,.03,.05),k*l*vec3(1.05,.85,.75)+vec3(.12,.08,.02),smoothstep(.49,.4,max(f.x,f.y*min(1.,r*1.6+.4))));`,
    veil: .5, grain: { c: 10, f: 'pane', vx: 180, vy: -40, g: 200 },
  },
  // серебряные нити мысли: сходятся, расходятся, сплетаются
  'encode-thoughts': {
    gl: `vec3 c=mix(vec3(.05,.06,.16),vec3(.12,.12,.3),fb(u*1.3+t*.04));
      for(int i=0;i<5;i++){float q=float(i),y=.5+.34*sin(u.x*(1.5+.23*q)+q*1.7+t*(.12+.03*q))*cos(u.x*.5-q);
      float d=abs(u.y-y);c+=smoothstep(.055,.0,d)*vec3(.36,.4,.6)*(.6+.4*sin(u.x*2.-t*.4+q))+smoothstep(.2,.0,d)*vec3(.07,.08,.16);}
      return c;`,
    veil: .42, calm: true, grain: { c: 6, f: 'dash', vx: 130, vy: -70, g: -20 },
  },
  // прогоревшие поленья: красные трещины жара внизу, языки сверху
  'create-bonfire': {
    gl: `vec2 g=u*vec2(1.7,3.2);float a=9.,b=9.;
      for(int i=0;i<9;i++){vec2 o=floor(g)+vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.);float d=length(g-o-vec2(h(o),h(o+3.)));if(d<a){b=a;a=d;}else b=min(b,d);}
      float bed=smoothstep(.62,.3,u.y),hot=smoothstep(.26,.0,b-a)*(.55+.45*sin(t*1.3+n(g)*9.));
      float f=fb(vec2(u.x*2.4,u.y*1.7-t*1.25)),F=smoothstep(.1,.55,f*1.25-u.y*.62+.12);
      vec3 c=mix(vec3(.1,.035,.03),vec3(.58,.19,.03),F);c+=smoothstep(.45,.95,F*f*1.7)*vec3(.36,.3,.06);
      return mix(c,vec3(.12,.05,.04)+hot*vec3(.85,.3,.05),bed*.85);`,
    fast: true, veil: .5, grain: { c: 7, f: 'ember', vx: 60, vy: -260, g: -60 },
  },
  // четыре огонька бродят в темноте, каждый со своим шлейфом
  'dancing-lights': {
    gl: `vec3 c=vec3(.05,.06,.13)+.05*fb(u*2.);
      for(int i=0;i<4;i++){float q=float(i);vec3 k=mix(vec3(1.,.72,.3),.5+.5*cos(q*1.8+vec3(0.,2.1,4.2)),.6);
      for(int j=0;j<4;j++){float T=t*.11-float(j)*.17+q*1.6;vec2 p=vec2(w*(.5+.42*sin(T+q)),.5+.33*sin(T*1.9+q*2.));
      float d=length(u-p);c+=k*(smoothstep(.34-.05*float(j),.0,d)*(.42-.1*float(j)));if(j==0)c+=smoothstep(.12,.02,d)*.5;}}
      return c;`,
    veil: .5, grain: { c: 6, f: 'puff', vx: 120, vy: -130, g: -50 },
  },
  // лучник: по небу от тетивы вдаль тянутся следы стрел
  'starry-form-archer': {
    gl: night('archer', 'vec3(.06,.08,.24)', 'vec3(.38,.5,.8)', `for(int i=0;i<3;i++){float q=float(i),X=mod(t*.2+q*1.15,w+1.2)-.4,x=u.x-X;c+=smoothstep(.05,.0,abs(u.y-.3-.21*q))*smoothstep(-.95,.0,x)*smoothstep(.12,.0,x)*vec3(.4,.5,.75);}`),
    veil: .46, grain: { c: 6, f: 'dash', vx: 330, vy: -20, g: 0 },
  },
  // чаша: в ней стоит тёплый зеленоватый свет и переливается через край
  'starry-form-chalice': {
    gl: night('chalice', 'vec3(.04,.13,.18)', 'vec3(.36,.72,.6)', `float bowl=smoothstep(.32,.24,abs(p.x-.5)+max(0.,p.y-.3)*.55)*smoothstep(.12+.02*sin(p.x*9.+t*.8),.2,p.y)*smoothstep(.66,.5,p.y);
      c+=bowl*vec3(.09,.26,.2)+smoothstep(.2,.0,abs(abs(u.x-w*.5)-1.15-.12*sin(u.y*4.+t*.4)))*fb(vec2(u.x*3.,u.y*1.6+t*.18))*vec3(.1,.34,.26);`),
    veil: .46, grain: { c: 7, f: 'puff', vx: 70, vy: -90, g: 190 },
  },
  // дракон: крылья медленно поднимаются, под ними гуляет звёздный ветер
  'starry-form-dragon': {
    gl: night('dragon', 'vec3(.14,.06,.24)', 'vec3(.85,.6,1.)', 'float z=fb(vec2(u.x*1.3+t*.1,u.y*2.6+sin(u.x*1.6+t*.4)*.35));c+=smoothstep(.48,.8,z)*vec3(.34,.16,.42);', 'p.y+=.07*sin(t*.7)*smoothstep(.1,.5,abs(p.x-.5));'),
    veil: .46, calm: true, grain: { c: 7, f: 'ember', vx: 190, vy: -110, g: -20 },
  },
  // друзья: розовая пудра, которая оседает мягкими складками
  friends: {
    gl: `float a=u.y*3.+1.3*fb(vec2(u.x*1.1-t*.06,u.y*.8+t*.03)),f=.5+.5*sin(a*4.2);
      vec3 c=mix(vec3(.3,.08,.17),vec3(.66,.3,.42),smoothstep(.1,.9,f));
      c+=smoothstep(.62,.85,n(u*5.+vec2(t*.1,-t*.16)))*vec3(.26,.17,.13);
      return c;`,
    veil: .46, grain: { c: 6, f: 'puff', vx: 130, vy: -20, g: 40 },
  },
  // меткий удар: линии взгляда сходятся в одну точку, вокруг неё сжимаются кольца
  'true-strike': {
    gl: `vec2 q=u-vec2(w*.62,.5);float r=length(q),a=atan(q.y,q.x),k=mod(r*1.5+t*.12,1.);
      vec3 c=mix(vec3(.05,.1,.14),vec3(.08,.2,.24),exp(-r));
      c+=smoothstep(.17,.0,abs(k-.5))*smoothstep(.08,.35,r)*smoothstep(1.9,.4,r)*vec3(.2,.42,.42);
      float x=abs(sin(a*2.))*r;c+=smoothstep(.07,.0,x)*smoothstep(.1,.2,r)*vec3(.4,.55,.42)*(.7+.3*sin(t*.6));
      return c+smoothstep(.13,.05,r)*vec3(.85,.6,.3);`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 260, vy: 0, g: 0 },
  },
  // могильный холод: туман, а в нём тёмные костяные пальцы
  'chill-touch': {
    gl: `float f=fb(u*1.7+vec2(t*.07,-t*.04)+fb(u*2.2-t*.05));vec3 c=mix(vec3(.2,.2,.38),vec3(.46,.52,.8),smoothstep(.2,.75,f));
      for(int i=0;i<4;i++){float q=float(i),y=.2+.2*q,L=w*(.6+.09*sin(q*1.9+.6))+.07*sin(t*.5+q),yy=y+.05*sin(u.x*1.6+q);
      float d=length(vec2(max(0.,u.x-L),u.y-yy)),j=.02*cos(u.x*9.+q);c=mix(c,vec3(.05,.05,.12),smoothstep(.095+j,.035+j,d)*.95);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 110, vy: 10, g: 30 },
  },
  // свет: тёплый огонь лампы за матовым стеклом и ровные широкие лучи
  light: {
    gl: `vec2 q=u-vec2(w*.5,-.12);float r=length(q),a=atan(q.x,q.y);
      float s=.5+.25*sin(a*9.+t*.12)+.25*sin(a*5.-t*.09);
      vec3 c=mix(vec3(.62,.42,.14),vec3(.2,.12,.06),smoothstep(.1,1.75,r));
      c+=s*smoothstep(1.7,.2,r)*vec3(.24,.19,.08);
      return c+smoothstep(.55,.1,r)*vec3(.28,.26,.2);`,
    veil: .55, grain: { c: 7, f: 'puff', vx: 120, vy: -110, g: -40 },
  },
  // указание: золотая нить ведёт через темноту, по ней идёт огонёк
  guidance: {
    gl: `float y=.5+.27*sin(u.x*1.9+.4)+.06*sin(u.x*4.7),d=abs(u.y-y)/(1.+.35*abs(cos(u.x*1.9+.4))),X=mod(t*.22,w+3.6)-.7,x=u.x-X;
      vec3 c=mix(vec3(.13,.09,.05),vec3(.2,.15,.09),fb(u*2.));
      float past=smoothstep(.25,-.25,x)*exp(min(0.,x+.3)*1.25);
      c+=smoothstep(.06,.0,d)*mix(vec3(.24,.17,.08),vec3(.58,.42,.18),past)+smoothstep(.24,.0,d)*past*vec3(.2,.13,.04);
      return c+smoothstep(.36,.0,length(vec2(x,u.y-y)))*vec3(.38,.3,.15);`,
    veil: .42, grain: { c: 6, f: 'ember', vx: 230, vy: -30, g: -10 },
  },
  // сопротивление: тёсаный камень рядами, в каждом ряду светится резной знак
  resistance: {
    gl: `float R=u.y*2.,row=floor(R),x=u.x*1.15+row*.5+.2;vec2 I=vec2(floor(x),row),f=vec2(fract(x),fract(R));
      vec2 e=min(f,1.-f)*vec2(.87,.5);float s=smoothstep(.015,.075,min(e.x,e.y)),k=h(I);
      vec3 c=mix(vec3(.05,.06,.08),mix(vec3(.2,.23,.28),vec3(.31,.33,.36),k)*(.82+.3*fb(u*4.)),s);
      vec2 p=(f-.5)*vec2(.87,.5);p.x=abs(p.x);
      float m=k<.33?abs(p.x+abs(p.y)-.13):k<.66?min(p.x,abs(p.x*.8-p.y-.02))+step(.17,max(p.x,abs(p.y)))*.2:abs(length(p)-.12);
      return c+smoothstep(.045,.0,m)*vec3(.24,.5,.72)*(.6+.4*sin(t*.5+k*9.));`,
    veil: .42, grain: { c: 10, f: 'pane', vx: 130, vy: -20, g: 460 },
  },
  // поток хаоса: три краски текут навстречу и не смешиваются
  'tides-of-chaos': {
    gl: `vec2 p=u*1.15;p+=.45*vec2(sin(p.y*2.7+t*.1),cos(p.x*2.1-t*.08));p+=.3*vec2(cos(p.y*4.1-t*.07),sin(p.x*3.7+t*.09));
      float a=sin(p.x*2.6+p.y*3.4),b=sin(p.x*3.1-p.y*2.2+2.);
      vec3 c=mix(vec3(.05,.3,.28),vec3(.56,.13,.4),smoothstep(-.25,.25,a));
      c=mix(c,vec3(.62,.42,.1),smoothstep(.35,.75,b)*.9);
      return c+smoothstep(.13,.0,abs(a))*vec3(.22,.2,.26);`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 240, vy: -80, g: 0 },
  },
};
