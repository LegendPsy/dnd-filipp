// МАТЕРИАЛЫ ШЕСТОГО И СЕДЬМОГО КРУГА: чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells67-*.js): под «Ледяной стеной» кристаллы, под «Сном синей вуали» шёлк.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** Один пласт первородных стихий на всю плитку. @param {string} gl @param {Mat['grain']} grain @param {number} [veil] @returns {Mat} */
const layer = (gl, grain, veil = .5) => ({ gl, veil, grain });

/** @type {Record<string, Mat>} */
export const MATS = {
  // тень леса: круглые пятна солнца лежат на мху и чуть ходят, поперёк тень ствола
  'druid-grove': {
    gl: `vec2 s=vec2(sin(t*.5+u.y*2.),cos(t*.4))*.05;vec3 c=mix(vec3(.03,.09,.04),vec3(.1,.22,.08),fb(u*2.6));for(int i=0;i<2;i++){float q=float(i);vec2 p=(u+s*(1.+q))*(2.4+1.9*q)+q*9.,k=floor(p),f=fract(p)-.5-.25*(vec2(h(k),h(k+5.))-.5);c+=smoothstep(.36,.12,length(f))*step(.5,h(k+2.))*vec3(.42,.38,.12);}
      float x=abs(u.x-w*.7-.12*(u.y-.5)-.02*sin(t*.5));return c*(1.-.7*smoothstep(.17,.1,x));`,
    veil: .47, grain: { c: 9, f: 'puff', vx: 30, vy: 40, g: 120 },
  },
  // пять пластов земли, только из стихий
  'primordial-ward': {
    gl: `float y=u.y*5.+.34*sin(u.x*1.7+.6)+.3*(fb(vec2(u.x*2.,u.y*3.))-.5),k=clamp(floor(y),0.,4.),f=fract(y),m=fb(vec2(u.x*3.+k*9.+t*.05*(k-1.5),u.y*9.));
      vec3 c=k<1.?mix(vec3(.36,.08,.02),vec3(.95,.46,.1),m):k<2.?mix(vec3(.16,.34,.5),vec3(.66,.86,.98),m):k<3.?mix(vec3(.16,.27,.03),vec3(.6,.78,.18),m):k<4.?mix(vec3(.08,.12,.4),vec3(.42,.52,1.),m):mix(vec3(.26,.29,.36),vec3(.66,.7,.8),m);
      return c*(.6+.4*smoothstep(.0,.16,f)*smoothstep(1.,.86,f));`,
    veil: .54, grain: { c: 11, f: 'shard', vx: 60, vy: -30, g: 320 },
  },
  'primordial-ward-fire': layer(`float m=fb(vec2(u.x*2.4,u.y*2.6-t*.1)),q=1.-abs(2.*fb(u*3.+vec2(0.,-t*.05))-1.);vec3 c=mix(vec3(.16,.03,.01),vec3(.52,.14,.03),m);return c+pow(q,7.)*vec3(.75,.42,.08);`, { c: 9, f: 'ember', vx: 40, vy: -120, g: -80 }),
  'primordial-ward-cold': layer(`float m=fb(u*2.4+vec2(t*.02,0.)),q=1.-abs(2.*fb(u*3.4+4.)-1.);vec3 c=mix(vec3(.08,.2,.34),vec3(.36,.6,.78),m*.8+.2*u.y);return c+pow(q,9.)*vec3(.4,.5,.55);`, { c: 9, f: 'pane', vx: 60, vy: -60, g: 420 }),
  'primordial-ward-acid': layer(`float m=fb(vec2(u.x*2.+t*.05,u.y*3.));vec3 c=mix(vec3(.1,.18,.02),vec3(.42,.58,.1),m);vec2 g=vec2(u.x*3.6,u.y*3.6-t*.09),k=floor(g),f=fract(g)-.5;float d=length(f-.3*(vec2(h(k),h(k+3.))-.5)),R=.1+.2*h(k+1.);return c+smoothstep(.05,0.,abs(d-R))*step(.5,h(k+6.))*vec3(.4,.46,.14);`, { c: 9, f: 'puff', vx: 30, vy: 60, g: 160 }),
  'primordial-ward-elec': layer(`vec3 c=mix(vec3(.03,.05,.2),vec3(.16,.22,.55),fb(u*2.2+t*.04));for(int i=0;i<3;i++){float q=float(i),y=.22+.28*q+.16*(fb(vec2(u.x*2.4-t*.1+q*7.,q))-.5)*2.;c+=exp(-abs(u.y-y)*16.)*vec3(.3,.4,.8)*(.55+.45*n(vec2(u.x*2.+t*.4,q*5.)));}return c;`, { c: 9, f: 'dash', vx: 160, vy: -160, g: 0 }),
  'primordial-ward-snd': layer(`float s=0.;for(int i=0;i<2;i++){float q=float(i);vec2 p=u-vec2(w*(.15+.8*q),.5);s+=sin(length(p)*15.-t*.7-q*2.);}vec3 c=mix(vec3(.14,.16,.22),vec3(.46,.5,.6),.5+.2*s);return c+.12*fb(u*4.);`, { c: 9, f: 'puff', vx: 160, vy: 0, g: 0 }),
  // шар лежит в плитке: тёмная вода, внутри метель, по краям иней
  'otilukes-freezing-sphere': {
    gl: `vec2 p=u-vec2(w*.7,.5);float d=length(p),a=atan(p.y,p.x);float s=fb(vec2(cos(a+d*2.+t*.08),sin(a+d*2.+t*.08))*d*4.);vec3 c=mix(vec3(.05,.13,.24),vec3(.2,.36,.5),fb(u*3.));vec3 o=mix(vec3(.04,.2,.4),vec3(.55,.78,.94),smoothstep(.25,.75,s));o+=smoothstep(.12,.0,abs(d-.4))*vec3(.2,.3,.36);c=mix(c,o,smoothstep(.45,.4,d));
      return c+pow(1.-abs(2.*n(u*vec2(4.,6.)+3.)-1.),8.)*vec3(.2,.26,.3)*smoothstep(.4,.6,d);`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 60, vy: -40, g: 420 },
  },
  // костяшки стоят на ребре и ждут: по ним еле заметно ходит дрожь
  contingency: {
    gl: `float x=u.x*3.2,k=floor(x),f=fract(x),s=.06*sin(t*.9+k*1.4);float e=smoothstep(.2,.26,f+s*(u.y-.2))*smoothstep(.82,.76,f+s*(u.y-.2))*smoothstep(.1,.16,u.y)*smoothstep(.95,.89,u.y);vec3 c=mix(vec3(.05,.1,.16),vec3(.08,.18,.24),fb(u*3.));
      vec3 b=mix(vec3(.16,.36,.44),vec3(.42,.72,.78),.5*u.y+.5*(1.-f));b*=1.-.35*smoothstep(.03,.0,abs(u.y-.52));return mix(c,b,e*.9)+smoothstep(.05,.0,abs(f-.24))*e*vec3(.2,.3,.3);`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 120, vy: -20, g: 380 },
  },
  // глина с пальцами мастера, внутри медленно бьётся тёплое
  'create-homunculus': {
    gl: `float m=fb(u*2.3),r=.5+.5*sin(length(u-vec2(w*.66,.4))*26.+m*5.);vec3 c=mix(vec3(.22,.11,.07),vec3(.6,.36,.23),m*.7+.18*r+.2*u.y);float b=.5+.5*sin(t*1.1);vec2 p=u-vec2(w*.66,.45);return c+exp(-dot(p,p)*(9.-2.*b))*vec3(.36,.1,.05)*(.6+.4*b);`,
    veil: .49, grain: { c: 9, f: 'shard', vx: 40, vy: -20, g: 460 },
  },
  'create-homunculus-share': {
    gl: `float m=fb(vec2(u.x*1.7-t*.13,u.y*3.+.3*sin(u.x*2.)));vec3 c=mix(vec3(.24,.08,.06),vec3(.78,.34,.24),m);return c+smoothstep(.55,.85,m)*vec3(.3,.22,.16);`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 160, vy: -30, g: 40 },
  },
  // сапфир изнутри: грани и надпись, которой не разобрать
  'drawmijs-instant-summons': {
    gl: `vec3 c=vec3(.03,.07,.3);for(int i=0;i<5;i++){float q=float(i),a=q*1.26+.4;vec2 d=vec2(cos(a),sin(a));float s=dot(u-vec2(w*.55,.5),d);c+=step(.0,s-.1*q+.12)*vec3(.03,.06,.13)*(1.+.4*sin(t*.35+q*2.))+smoothstep(.022,.0,abs(s-.1*q+.12))*vec3(.16,.28,.5);}
      float g=step(.55,n(vec2(floor(u.x*17.),floor(u.y*3.)*7.)))*smoothstep(.12,.05,abs(fract(u.y*3.)-.5));return c+g*vec3(.07,.13,.24);`,
    veil: .48, grain: { c: 11, f: 'shard', vx: 90, vy: -90, g: 420 },
  },
  // сосуд: за толстым стеклом качается светлая вода, гладь чуть кренится
  'magic-jar': {
    gl: `float l=.62+.05*sin(t*.7)*(u.x/w-.5)*2.+.012*sin(u.x*7.+t*.9),m=fb(vec2(u.x*1.8+t*.05,u.y*2.6-t*.04));vec3 c=mix(vec3(.05,.08,.16),vec3(.12,.18,.3),u.y);vec3 b=mix(vec3(.1,.24,.6),vec3(.5,.72,1.),m);c=mix(c,b,smoothstep(.015,-.015,u.y-l));c+=smoothstep(.03,.0,abs(u.y-l))*vec3(.3,.36,.4);
      return c+smoothstep(.05,.0,abs(u.x-.16))*.12+smoothstep(.04,.0,abs(u.x-w+.12))*.1;`,
    veil: .5, grain: { c: 9, f: 'puff', vx: 40, vy: -60, g: 60 },
  },
  // булат: слои стали, что легли под молотом, и вмятины
  'tensers-transformation': {
    gl: `float q=fb(u*vec2(1.2,2.6)+2.)*6.+fb(u*4.)*1.4,l=.5+.5*sin(q*6.28);vec3 c=mix(vec3(.13,.15,.2),vec3(.46,.5,.58),.2+.6*l);for(int i=0;i<3;i++){float k=float(i);vec2 p=(u-vec2(w*(.3+.24*k),.42+.2*mod(k,2.)))*vec2(1.,1.2);float d=length(p);c*=1.-.42*exp(-d*d*50.);c+=smoothstep(.05,.0,abs(d-.19))*step(p.x+p.y,0.)*.14;}
      return c+vec3(.4,.18,.05)*pow(.5+.5*sin(t*.5+u.x*1.4),6.)*.5;`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 140, vy: -160, g: 460 },
  },
  // ледяные столбы: свет ходит в толще
  'wall-of-ice': {
    gl: `float x=u.x*3.4+.2*u.y,k=floor(x),f=fract(x),tp=.62+.34*h(vec2(k,3.));vec3 c=mix(vec3(.05,.14,.24),vec3(.1,.22,.34),u.y);float rg=.3+.4*h(vec2(k,8.)),s=f<rg?1.:.52;vec3 b=mix(vec3(.12,.36,.52),vec3(.62,.86,.96),s*(.35+.65*fb(vec2(u.x*2.+k,u.y*3.-t*.04))));b+=smoothstep(.06,.0,abs(f-rg))*.2+smoothstep(.05,.0,min(f,1.-f))*.16;
      return mix(c,b,smoothstep(.03,-.03,u.y-tp+abs(f-.5)*.4));`,
    veil: .52, grain: { c: 11, f: 'shard', vx: 40, vy: -40, g: 520 },
  },
  // клинки: размазанные полосы стали идут навстречу, блик стоит
  'blade-barrier': {
    gl: `vec3 c=mix(vec3(.06,.07,.1),vec3(.13,.15,.2),fb(u*3.));for(int i=0;i<4;i++){float q=float(i),s=mod(q,2.)*2.-1.;float x=u.x*1.1+s*t*.55+q*.37,k=floor(x),f=fract(x)-.5,y=u.y-(.2+.2*q);float a=.17-f*f*.9,d=abs(y-a*.7+.04);float b=smoothstep(.055,.02,d)*smoothstep(.45,.3,abs(f));c=mix(c,mix(vec3(.3,.34,.42),vec3(.86,.88,.94),smoothstep(-.04,.04,y-a*.7+.04)),b*.85);}
      return c;`,
    veil: .52, fast: true, grain: { c: 11, f: 'dash', vx: 300, vy: -60, g: 200 },
  },
  // золотая сеть натянута, снизу кто-то давит
  forbiddance: {
    gl: `vec2 p=u-vec2(w*(.62+.06*sin(t*.3)),.5);float b=exp(-dot(p,p)*7.)*(.6+.4*sin(t*.6));vec2 q=(u-p*b*.34)*5.;float g=min(abs(fract(q.x+q.y)-.5),abs(fract(q.x-q.y)-.5));vec3 c=mix(vec3(.08,.05,.1),vec3(.2,.12,.1),fb(u*3.))+b*vec3(.1,.02,.08);return c+smoothstep(.1,.02,g)*vec3(.62,.44,.16)*(.55+.75*b);`,
    veil: .49, grain: { c: 9, f: 'dash', vx: 60, vy: -60, g: 60 },
  },
  // разлом: чернота, по краям лиловый свет, пылинки сползают внутрь
  'gravity-fissure': {
    gl: `float y=.5+.16*(fb(vec2(u.x*2.2,3.))-.5)*2.+.12*sin(u.x*2.),d=abs(u.y-y),wd=.15+.06*n(vec2(u.x*3.,7.));vec3 c=mix(vec3(.1,.07,.18),vec3(.24,.18,.36),fb(u*3.));c*=.55+.45*smoothstep(wd,wd+.3,d);c+=exp(-abs(d-wd)*22.)*vec3(.5,.34,.95);c*=smoothstep(wd-.12,wd,d)*.94+.06;
      float r=fract(h(floor(vec2(u.x*9.,1.)))+t*.04),s=smoothstep(.07,.0,abs(d-mix(.5,wd,r)))*sin(r*3.1416)*step(.62,h(floor(vec2(u.x*9.,4.))));return c+s*vec3(.3,.24,.5);`,
    veil: .47, grain: { c: 9, f: 'shard', vx: -40, vy: 30, g: -260 },
  },
  // шёлк: складки ходят медленно, как дыхание спящего; в них звёзды
  'dream-of-the-blue-veil': {
    gl: `float f=u.x*2.6+.7*sin(u.y*2.2+t*.22)+.5*fb(u*1.6+t*.03),s=.5+.5*sin(f*3.1);vec3 c=mix(vec3(.03,.06,.3),vec3(.16,.34,.82),s*s);c+=pow(s,7.)*vec3(.16,.2,.22);vec2 g=u*6.,k=floor(g);float d=length(fract(g)-.5-.5*(vec2(h(k),h(k+4.))-.5));return c+smoothstep(.12,.0,d)*step(.76,h(k+9.))*(.6+.4*sin(t*.8+h(k)*6.))*vec3(.6,.64,.7);`,
    veil: .5, grain: { c: 9, f: 'puff', vx: 160, vy: -40, g: 0 },
  },
  // эфир: серое без цвета, туман идёт в два слоя
  etherealness: {
    gl: `float a=fb(u*1.7+vec2(t*.05,0.)),b=fb(u*3.1-vec2(t*.07,t*.02)+a);vec3 c=mix(vec3(.1,.11,.14),vec3(.5,.53,.6),a*.55+b*.45);return c+smoothstep(.55,.8,b)*vec3(.14,.15,.18);`,
    veil: .5, grain: { c: 11, f: 'puff', vx: 60, vy: -40, g: -20 },
  },
  // чужое небо в щели и круги гула поверх
  'plane-shift': {
    gl: `float m=fb(u*1.6+vec2(t*.03,0.));vec3 c=mix(vec3(.02,.06,.13),vec3(.05,.42,.42),smoothstep(.35,.75,m));c+=smoothstep(.55,.8,fb(u*2.1+5.))*vec3(.5,.34,.1);float a=sin(length(u-vec2(w*.4,1.05))*26.-t*.9),b=sin(length(u-vec2(w*.6,1.05))*26.-t*.9);return c*(.82+.13*(a+b))+.02;`,
    veil: .49, grain: { c: 9, f: 'dash', vx: 0, vy: -140, g: 0 },
  },
  // звёзды сидят в плитке и ждут: семь, у каждой своё дыхание
  'crown-of-stars': {
    gl: `vec3 c=mix(vec3(.06,.05,.13),vec3(.16,.13,.26),fb(u*2.4));for(int i=0;i<7;i++){float q=float(i);vec2 p=u-vec2(w*(.08+.14*q),.5+.27*sin(q*2.4+t*.12));float d=length(p),b=.7+.3*sin(t*.8+q*1.9);c+=b*(exp(-d*d*300.)*vec3(1.,.95,.8)+exp(-d*7.)*vec3(.34,.26,.12)+exp(-abs(p.x)*46.)*exp(-abs(p.y)*8.)*vec3(.4,.34,.2)+exp(-abs(p.y)*46.)*exp(-abs(p.x)*8.)*vec3(.4,.34,.2));}return c;`,
    veil: .47, grain: { c: 9, f: 'ember', vx: 60, vy: -120, g: 0 },
  },
  // чешуя: ряды внахлёст, свет медленно идёт по шкуре
  'draconic-transformation': {
    gl: `vec2 q=u*vec2(3.6,5.);float k=floor(q.y),x=q.x+mod(k,2.)*.5,f=fract(x)-.5,y=fract(q.y);float e=length(vec2(f*1.7,y*.95-.0));vec3 c=mix(vec3(.1,.05,.2),vec3(.46,.28,.8),(1.-y)*.55+.35*fb(u*2.4));c*=.55+.45*smoothstep(1.,.72,e);c+=smoothstep(.09,.0,abs(e-.82))*vec3(.26,.2,.36);return c+pow(.5+.5*sin(u.x*1.5+u.y-t*.45),8.)*vec3(.16,.12,.24);`,
    veil: .51, grain: { c: 9, f: 'hex', vx: 90, vy: -70, g: 300 },
  },
  // смерть: чёрное, зелёные жилы тускнеют и чуть теплятся
  'finger-of-death': {
    gl: `float m=fb(u*2.),a=abs(2.*fb(u*2.3+m)-1.),b=abs(2.*fb(u*4.4+9.)-1.);vec3 c=mix(vec3(.025,.03,.035),vec3(.1,.11,.12),m);float p=.6+.4*sin(t*.7);return c+pow(1.-a,16.)*vec3(.24,.62,.26)*p+pow(1.-b,18.)*vec3(.1,.28,.14);`,
    veil: .45, grain: { c: 9, f: 'puff', vx: 10, vy: 30, g: 140 },
  },
  'finger-of-death-zombie': {
    gl: `vec3 c=mix(vec3(.07,.09,.08),vec3(.22,.27,.22),fb(u*2.4));for(int i=0;i<4;i++){float q=float(i),x=w*(.14+.25*q)+.05*sin(t*.5+q*2.)*(1.-u.y);float d=abs(u.x-x);c+=smoothstep(.028,.0,d)*vec3(.3,.42,.32)+exp(-d*14.)*vec3(.03,.07,.05);}return c;`,
    veil: .48, grain: { c: 9, f: 'dash', vx: 0, vy: 120, g: 200 },
  },
  // боль: выкрученная ткань, красные жилы пульсируют
  'power-word-pain': {
    gl: `float q=(u.y-.5)*(1.6+.3*sin(t*.5)),x=u.x*1.5+q*1.2;float f=.5+.5*sin(x*5.+2.*fb(u*2.));vec3 c=mix(vec3(.12,.02,.04),vec3(.42,.08,.1),f);float v=pow(1.-abs(2.*fb(vec2(x*1.4,u.y*3.))-1.),12.);return c+v*vec3(.7,.2,.14)*(.65+.35*sin(t*1.1));`,
    veil: .49, grain: { c: 9, f: 'shard', vx: 80, vy: -40, g: 300 },
  },
  // тяжесть наоборот: камни лежат на потолке, пыль течёт вверх
  'reverse-gravity': {
    gl: `vec3 c=mix(vec3(.11,.1,.15),vec3(.24,.22,.3),1.-u.y);float y=1.-u.y,hh=.18+.14*n(vec2(u.x*3.,2.));vec2 g=vec2(u.x*5.,y*7.),k=floor(g);float d=length(fract(g)-.5);c=mix(c,vec3(.42,.39,.46)*(.7+.5*h(k)),smoothstep(.5,.4,d)*step(y,hh+.12));
      float x=floor(u.x*9.),s=fract(h(vec2(x,5.))+t*(.03+.03*h(vec2(x,1.))));c+=smoothstep(.14,.0,abs(u.y-s))*smoothstep(.2,.0,abs(fract(u.x*9.)-.5))*vec3(.34,.32,.4)*smoothstep(.0,.22,s)*smoothstep(1.,.78,s);return c;`,
    veil: .49, grain: { c: 11, f: 'shard', vx: 20, vy: -40, g: -520 },
  },
  // дорога сложена гармошкой: складки чуть дышат
  teleport: {
    gl: `float x=u.x*3.+.04*sin(t*.4)*u.x+.24*u.y,q=fract(x),f=min(q/.78,(1.-q)/.22);vec3 c=mix(vec3(.08,.07,.18),vec3(.36,.32,.62),f);c*=.75+.35*fb(vec2(u.x*2.,u.y*3.));c+=smoothstep(.8,1.,f)*vec3(.24,.22,.3);return c*(.55+.45*smoothstep(.0,.3,f));`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 200, vy: 0, g: 40 },
  },
  // стенка смерча: пыль несётся полосами
  whirlwind: {
    gl: `float y=u.y-.5,x=u.x-t*.5-y*y*1.3,a=fb(vec2(x*1.5+u.y*1.2,u.y*3.2)),b=1.-abs(2.*n(vec2(x*2.2+u.y*1.5,u.y*7.))-1.);vec3 c=mix(vec3(.1,.085,.08),vec3(.62,.54,.42),smoothstep(.28,.72,a));return c*(.62+.4*pow(b,3.))+pow(b,9.)*vec3(.16,.14,.1);`,
    veil: .5, fast: true, grain: { c: 11, f: 'dash', vx: 320, vy: -80, g: 0 },
  },
  // клетка: рубиновая решётка еле видна, по ней ходит отсвет последнего удара
  forcecage: {
    gl: `vec2 g=abs(fract(u*vec2(3.2,3.))-.5);float e=smoothstep(.42,.49,max(g.x,g.y));vec3 c=mix(vec3(.08,.03,.06),vec3(.2,.06,.1),fb(u*2.4));vec2 p=u-vec2(w*(.5+.42*sin(t*.21)),.5+.3*cos(t*.27));float s=exp(-dot(p,p)*4.);return c+e*vec3(.66,.16,.22)*(.38+.8*s);`,
    veil: .48, grain: { c: 9, f: 'pane', vx: 70, vy: -30, g: 360 },
  },
  // мираж: гребни песка, между ними вода
  'mirage-arcane': {
    gl: `float q=u.y*3.6+.8*fb(vec2(u.x*1.4,u.y*1.6)),f=fract(q),r=.5+.5*sin((u.y*24.+u.x*3.)+4.*fb(u*3.));vec3 c=mix(vec3(.36,.19,.08),vec3(.88,.6,.28),smoothstep(.0,.8,f));c*=.93+.07*r;float s=smoothstep(.56,.64,n(vec2(u.x*1.1+4.,u.y*2.2)));vec3 b=mix(vec3(.05,.26,.32),vec3(.3,.62,.62),n(vec2(u.x*6.+t*.12,u.y*9.+.5*sin(t*.3))));return mix(c,b,s*.85);`,
    veil: .53, grain: { c: 11, f: 'puff', vx: 120, vy: -10, g: 60 },
  },
  // живое нарастает: тёплая граница медленно ходит, за ней уже целое
  regenerate: {
    gl: `float e=w*(.62+.1*sin(t*.32))+.14*(fb(vec2(u.y*3.,t*.05))-.5)*2.,d=u.x-e;float m=fb(u*2.8+vec2(-t*.05,0.));vec3 a=mix(vec3(.2,.07,.07),vec3(.62,.27,.22),m),b=mix(vec3(.09,.06,.1),vec3(.18,.12,.17),m);vec3 c=mix(a,b,smoothstep(-.03,.03,d));return c+exp(-abs(d)*13.)*vec3(.5,.32,.22);`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 100, vy: -50, g: 0 },
  },
  // зреющий огонь: корка, в трещинах жар ходит волнами
  'delayed-blast-fireball': {
    gl: `float a=1.-abs(2.*fb(u*2.4+vec2(0.,t*.03))-1.),b=.62+.38*sin(t*.9+u.x);vec3 c=mix(vec3(.1,.025,.01),vec3(.3,.07,.02),fb(u*3.));c+=pow(a,6.)*vec3(.86,.38,.055)*b;vec2 p=u-vec2(w*.68,.5);return c+exp(-dot(p,p)*12.)*vec3(.5,.24,.05)*b;`,
    veil: .49, grain: { c: 11, f: 'ember', vx: 60, vy: -160, g: -120 },
  },
};
