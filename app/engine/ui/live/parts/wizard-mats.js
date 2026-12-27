// МАТЕРИАЛЫ ВОЛШЕБНИКА (заход 3, порция 5.8): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: по наваждению ползёт граница настоящего дерева, в могильной мгле натянуты нити поводка, вокруг чёрной
// плитки ходит кольцо света. Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // слева одни светлые линии, справа уже настоящие доски; граница медленно ходит
  'illusory-reality': {
    gl: `float e=w*(.52+.1*sin(t*.23))+.07*sin(u.y*7.+t*.4),i=floor(u.y*4.),f=fract(u.y*4.);
      vec3 a=vec3(.05,.045,.12)+smoothstep(.09,.0,min(f,1.-f))*vec3(.2,.24,.42)+smoothstep(.03,.0,abs(fract(u.x*1.1+i*.37+.02*sin(u.y*8.+t*.6))-.5))*vec3(.22,.26,.44);
      float g=.5+.5*sin((u.y*4.+.25*n(vec2(u.x*2.,i*3.)))*22.+n(vec2(u.x*3.,i*7.))*5.);
      vec3 b=mix(vec3(.23,.12,.05),vec3(.42,.25,.12),h(vec2(i,3.))*.6+g*.28);b*=.45+.55*smoothstep(.0,.1,min(f,1.-f));
      vec3 c=mix(a,b,smoothstep(-.02,.02,u.x-e));c+=smoothstep(.07,.0,abs(u.x-e))*vec3(.34,.3,.55);return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 130, vy: -60, g: 260 },
  },
  // могильная мгла, сквозь неё сверху вниз натянуты нити поводка; то одна, то другая медленно наливается
  'command-undead': {
    gl: `vec3 c=mix(vec3(.03,.045,.03),vec3(.12,.17,.1),fb(u*2.1+vec2(t*.05,-t*.03)));
      for(int i=0;i<5;i++){float q=float(i),x=w*(.1+.2*q)+(u.y-.5)*.16*sin(q*2.3+1.)+.012*sin(u.y*5.+t*.7+q*2.),d=abs(u.x-x),k=.3+.7*smoothstep(-.2,1.,sin(t*.33+q*2.1));
      c+=smoothstep(.09,.0,d)*vec3(.04,.15,.05)*k;c=mix(c,vec3(.34,.62,.3),smoothstep(.02,.006,d)*(.25+.6*k));vec2 p=u-vec2(x,.3+.4*fract(q*.62));c=mix(c,vec3(.4,.7,.34)*(.4+.6*k),smoothstep(.055,.04,length(p*vec2(1.,1.3))));}
      return c;`,
    veil: .42, grain: { c: 6, f: 'puff', vx: 120, vy: -30, g: 60 },
  },
  // дерево, камень и серебро лежат пластами и медленно переходят одно в другое
  'minor-alchemy': {
    gl: `float s=u.x/w*3.+.35*sin(u.y*3.+t*.2)+t*.07,m=mod(floor(s),3.),f=fract(s);
      vec3 a=mix(vec3(.24,.12,.05),vec3(.44,.26,.12),.5+.5*sin(u.y*34.+4.*n(u*3.)));vec3 b=mix(vec3(.2,.19,.18),vec3(.42,.4,.37),n(u*17.)*.6+.4*fb(u*4.));vec3 d=mix(vec3(.24,.28,.35),vec3(.46,.51,.59),.5+.5*sin(u.x*3.+u.y*4.+t*.18));
      vec3 x=m<.5?a:(m<1.5?b:d),y=m<.5?b:(m<1.5?d:a);vec3 c=mix(x,y,smoothstep(.72,1.,f));c+=smoothstep(.09,.0,abs(f-.86))*vec3(.16,.15,.12);
      return c*(.8+.2*smoothstep(.0,.15,min(u.y,1.-u.y)));`,
    veil: .46, grain: { c: 9, f: 'pane', vx: 90, vy: -80, g: 260 },
  },
  // камень изнутри: рубиновая глубина, гладкие слои, в середине стоит свет
  'transmuters-stone': {
    gl: `vec2 p=(u-vec2(w*(.5+.05*sin(t*.21)),.5+.06*sin(t*.29)))*vec2(.62,1.);float r=length(p),l=fb(p*2.3+vec2(t*.04,3.))*.6+r*2.1;
      vec3 c=mix(vec3(.52,.08,.15),vec3(.13,.01,.06),smoothstep(.0,.62,r));c+=pow(.5+.5*sin(l*9.-t*.32),6.)*vec3(.24,.07,.1);c+=smoothstep(.3,.0,r)*vec3(.24,.1,.08)*(.85+.15*sin(t*.6));return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 120, vy: -80, g: 200 },
  },
  // кованое золото, по вмятинам ходит остывающий жар
  'master-transmuter': {
    gl: `vec2 q=u*vec2(4.6,4.4);vec2 i=floor(q);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(float(a),float(b));d=min(d,length(q-i-o-.2-.6*vec2(h(i+o),h(i+o+9.))));}
      vec3 c=mix(vec3(.5,.32,.09),vec3(.26,.14,.03),smoothstep(.0,.75,d));c+=smoothstep(.5,.78,d)*vec3(.12,.08,.03);float e=n(u*1.7+vec2(t*.09,-t*.05));c+=smoothstep(.55,.95,e)*vec3(.3,.12,.02);return c;`,
    veil: .44, grain: { c: 7, f: 'shard', vx: 110, vy: -70, g: 280 },
  },
  // рубиновое лекарство до краёв, снизу всплывают золотые пузыри
  'master-transmuter-panacea': {
    gl: `float s=.16+.035*sin(u.x*5.+t*.7)+.02*sin(u.x*11.-t*.5),y=1.-u.y;vec3 c=mix(vec3(.4,.05,.12),vec3(.17,.01,.07),smoothstep(s,1.,y));c=mix(vec3(.07,.03,.05),c,smoothstep(s-.02,s+.02,y));c+=smoothstep(.04,.0,abs(y-s))*vec3(.4,.22,.16);
      for(int i=0;i<7;i++){float q=float(i),z=fract(h(vec2(q,2.))+t*(.045+.02*h(vec2(q,7.))));vec2 o=vec2(w*h(vec2(q,1.))+.05*sin(t*.6+q*3.),mix(1.05,s,z));float r=length(vec2(u.x,y)-o),R=.035+.035*h(vec2(q,4.));c+=smoothstep(.02,.0,abs(r-R))*vec3(.42,.26,.12)*smoothstep(1.,.85,z);}
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 40, vy: -150, g: -40 },
  },
  // глубина, из которой вытянули: вниз уходят ступени, а вдоль натянута живая красная нить
  'master-transmuter-life': {
    gl: `vec2 p=abs(u-vec2(w*.5,.5))/vec2(w*.5,.5);float r=max(p.x,p.y),k=fract(log(max(r,.05))*1.7-t*.05);vec3 c=mix(vec3(.05,.04,.06),vec3(.22,.18,.2),smoothstep(.0,1.,r))*(.72+.28*smoothstep(.0,.16,k));
      float y=.5+.05*sin(u.x*2.2+t*.5)*sin(u.x*.9),b=.78+.22*sin(t*1.1-u.x*1.4),d=abs(u.y-y);c+=smoothstep(.17,.0,d)*vec3(.3,.03,.07)*b;c+=smoothstep(.035,.012,d)*vec3(.62,.2,.2)*b;return c;`,
    veil: .42, grain: { c: 8, f: 'dash', vx: 60, vy: -160, g: -20 },
  },
  // весна: по розовому небу неспешно плывут лепестки яблони
  'master-transmuter-youth': {
    gl: `vec3 c=mix(vec3(.2,.27,.24),vec3(.42,.24,.28),u.y+.12*sin(u.x*2.+t*.12))*(.86+.2*fb(u*2.+vec2(t*.04,0.)));
      for(int i=0;i<9;i++){float q=float(i),z=fract(h(vec2(q,3.))+t*(.028+.016*h(vec2(q,8.))));vec2 o=vec2(fract(h(vec2(q,1.))+z*.35)*(w+.3)-.15+.07*sin(t*.5+q*2.),1.12-z*1.24),p=u-o;float a=q*1.3+t*.35;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float r=length(p*vec2(1.,1.9))+.035*p.x/.08*.4;c=mix(c,vec3(.72,.5,.55),smoothstep(.085,.06,r));}
      return c;`,
    veil: .48, grain: { c: 7, f: 'puff', vx: 120, vy: -40, g: 70 },
  },
  // щит силы под углом: косые грани, по ним уходит след удара
  'arcane-deflection': {
    gl: `float s=u.x*.9+u.y*.62,f=fract(s*2.1),i=floor(s*2.1);vec3 c=mix(vec3(.05,.06,.18),vec3(.15,.18,.42),h(vec2(i,2.))*.55+.45*f);c+=smoothstep(.07,.0,min(f,1.-f))*vec3(.3,.34,.62);
      float g=fract(s*.26-t*.055);c+=smoothstep(.09,.0,abs(g-.5))*vec3(.2,.22,.34);return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 170, vy: -110, g: 140 },
  },
  // та же сила, но лежит под плиткой опорой: пласт на пласте, снизу вверх медленно идёт толчок
  'arcane-deflection-save': {
    gl: `float s=u.y*3.1+.16*u.x+.1*sin(u.x*1.7+1.),f=fract(s),i=floor(s);vec3 c=mix(vec3(.05,.06,.18),vec3(.16,.19,.44),h(vec2(i,7.))*.4+.6*f);float e=fract(u.x*.8+i*.43);c+=smoothstep(.09,.0,min(f,1.-f))*vec3(.3,.34,.62)+smoothstep(.03,.0,min(e,1.-e))*vec3(.14,.16,.32);
      float g=fract(u.y*.5+t*.05);c+=smoothstep(.12,.0,abs(g-.5))*vec3(.16,.18,.3);return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 60, vy: -170, g: 120 },
  },
  // нотный стан идёт волной, на нём стоят и плывут ноты
  bladesong: {
    gl: `float v=.5+.1*sin(u.x*2.1-t*.42)+.03*sin(u.x*4.7+t*.3),y=u.y-v;vec3 c=mix(vec3(.03,.1,.16),vec3(.07,.2,.27),u.y+.2*sin(u.x-t*.1));
      for(int i=-2;i<3;i++)c+=smoothstep(.024,.006,abs(y-float(i)*.115))*vec3(.22,.38,.42);
      for(int i=0;i<4;i++){float q=float(i),x=fract(q*.27+t*.022)*(w+.4)-.2;float yy=.5+.1*sin(x*2.1-t*.42)+.03*sin(x*4.7+t*.3)+(mod(q*2.,5.)-2.)*.115;vec2 p=u-vec2(x,yy);p=mat2(.94,.34,-.34,.94)*p;c=mix(c,vec3(.78,.7,.46),smoothstep(.075,.055,length(p*vec2(.8,1.15))));c=mix(c,vec3(.78,.7,.46),step(abs(u.x-x-.058),.011)*step(.0,u.y-yy)*step(u.y-yy,.4));}
      return c;`,
    veil: .44, fast: true, grain: { c: 8, f: 'dash', vx: 190, vy: -60, g: 40 },
  },
  // призрачная бумага, на ней сами пишутся и тают строки
  'manifest-mind': {
    gl: `vec3 c=mix(vec3(.09,.2,.22),vec3(.18,.33,.33),fb(u*2.2+vec2(0.,t*.03)));float r=u.y*5.5-.35,i=floor(r),f=fract(r),z=fract(t*.02+h(vec2(i,4.))),e=w*(.12+1.1*min(1.,z*1.7)),m=smoothstep(1.,.82,z);
      float x=u.x*7.5,g=n(vec2(x*1.6,i*9.)),l=smoothstep(.13,.05,abs(f-.5+.24*sin(x*2.3+i*4.)*step(.25,g)))*step(.3,n(vec2(floor(x*.7),i*3.)))*step(.1,u.x);c+=l*smoothstep(e+.02,e-.3,u.x)*m*vec3(.42,.36,.2);return c;`,
    veil: .42, grain: { c: 8, f: 'pane', vx: 80, vy: -120, g: 20 },
  },
  // тяжесть: пласты листа прогнулись, крупинки медленно ползут к низу прогиба
  'adjust-density': {
    gl: `float x=u.x-w*.5,s=1.-u.y+.3*exp(-x*x*2.6)*(1.+.08*sin(t*.4));float k=s*5.,i=floor(k),f=fract(k);vec3 c=mix(vec3(.12,.1,.13),vec3(.34,.29,.28),h(vec2(i,6.))*.5+.35*f);c*=.6+.4*smoothstep(.0,.16,f);c+=smoothstep(.06,.0,f)*vec3(.16,.14,.1);
      for(int j=0;j<8;j++){float q=float(j),z=fract(h(vec2(q,5.))+t*.03),a=h(vec2(q,9.))<.5?-1.:1.;vec2 o=vec2(w*.5+a*(1.-z)*w*.55,.86-.52*h(vec2(q,3.))-.3*exp(-pow((1.-z)*w*.55,2.)*2.6)+.12);c+=smoothstep(.05,.02,length(u-o))*vec3(.32,.28,.22)*sin(z*3.14);}
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 30, vy: 90, g: 420 },
  },
  // чёрное, и вокруг него бежит кольцо света; передний край проходит поверх
  'event-horizon': {
    gl: `vec2 p=(u-vec2(w*.5,.5))/vec2(w*.5,.5);float r=length(p*vec2(1.,1.02)),a=atan(p.y,p.x);vec3 c=vec3(.012,.008,.016);
      float s=n(vec2(a*2.+t*.5,r*9.))*.6+n(vec2(a*5.-t*.35,r*22.))*.4;float m=smoothstep(.62,.76,r)*smoothstep(1.5,.92,r);c+=m*mix(vec3(.62,.2,.06),vec3(.78,.55,.3),s)*(.35+.65*s);c+=smoothstep(.05,.0,abs(r-.7))*vec3(.5,.36,.2);
      float d=abs(p.y+.2-.26*(1.-p.x*p.x));c+=smoothstep(.17,.0,d)*smoothstep(1.,.4,abs(p.x))*vec3(.42,.2,.07)*(.6+.4*s);return c;`,
    veil: .4, grain: { c: 6, f: 'ember', vx: -160, vy: 30, g: 0 },
  },
};
