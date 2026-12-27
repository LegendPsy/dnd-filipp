// МАТЕРИАЛЫ ВОИНА (заход 3, порция 5.2): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: повязка духа полощется, после «Стойкости» в плитке остаётся разрез, оплот стоит плитами, руны горят в
// своём веществе: огонь в цепях, иней, холм, грозовая туча. Все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // алый шёлк повязки: крупные складки медленно ходят, поперёк две строчки
  'fighting-spirit': {
    gl: `float a=u.x*2.1+.35*sin(u.y*2.6-t*.5)-t*.16,f=.5+.5*sin(a*3.1+.6*sin(u.x*1.3+t*.2));
      vec3 c=mix(vec3(.2,.02,.05),vec3(.62,.1,.15),f*f);c+=pow(f,7.)*vec3(.24,.1,.08);
      float e=min(u.y,1.-u.y);c*=.7+.3*smoothstep(.02,.22,e);c+=smoothstep(.025,.008,abs(e-.13))*step(.42,fract(u.x*7.+f*.3))*vec3(.32,.2,.14);
      return c;`,
    veil: .4, grain: { c: 9, f: 'pane', vx: 180, vy: -50, g: 90 },
  },
  // холодный пепел, и через него тот самый разрез: тлеет, то ярче, то тише, как медленное сердце
  'strength-before-death': {
    gl: `vec3 c=mix(vec3(.05,.045,.055),vec3(.2,.18,.19),fb(u*2.6+vec2(t*.03,-t*.05)));
      float y=.78-.52*u.x/w,d=u.y-y+.03*sin(u.x*9.),b=.62+.38*sin(t*.85);
      c+=smoothstep(.34,.0,abs(d))*vec3(.26,.03,.04)*b;c=mix(c,vec3(.03,.01,.015),smoothstep(.075,.04,abs(d)));
      c+=smoothstep(.03,.008,abs(d))*vec3(.85,.3,.22)*b;c+=step(.985,h(floor(vec2(u.x*26.,u.y*26.+t*1.3))))*vec3(.3,.1,.06);
      return c;`,
    veil: .42, grain: { c: 6, f: 'ember', vx: 120, vy: -80, g: -40 },
  },
  // глаз эха открыт: серый туман, в нём медленно уходят назад гряды дальних холмов
  'echo-avatar': {
    gl: `vec3 c=mix(vec3(.36,.4,.45),vec3(.13,.15,.18),u.y)*(.8+.3*fb(u*1.6+vec2(t*.05,0.)));
      for(int i=0;i<3;i++){float q=float(i),x=u.x*(1.5+q*.8)+q*3.7+t*(.05+.045*q),y=.42+q*.17-.15*fb(vec2(x*1.2,q*5.))-.05*sin(x*1.7);
      float m=smoothstep(y-.012,y+.02,u.y);c=mix(c,mix(vec3(.3,.34,.39),vec3(.07,.08,.1),q*.5),m);c+=smoothstep(.03,.0,abs(u.y-y))*vec3(.12,.13,.15);}
      return c;`,
    veil: .42, grain: { c: 6, f: 'puff', vx: 140, vy: -30, g: 40 },
  },
  // под ногами воздух: гранёные ступени силы одна за другой уходят вниз
  'psi-powered-leap': {
    gl: `vec3 c=mix(vec3(.05,.045,.15),vec3(.13,.11,.32),1.-u.y);
      for(int i=0;i<4;i++){float q=fract(float(i)*.25+t*.085),x=w*(.5+.27*sin(float(i)*2.4+.6)),y=mix(-.12,1.14,q);vec2 p=(u-vec2(x,y))*vec2(1.,2.7);
      float r=max(abs(p.x)*.87+abs(p.y)*.5,abs(p.y)),s=.36,k=sin(q*3.14);c+=smoothstep(s,s-.05,r)*vec3(.16,.14,.36)*k;c+=smoothstep(.045,.0,abs(r-s))*vec3(.5,.46,.8)*k;}
      return c;`,
    veil: .42, grain: { c: 9, f: 'hex', vx: 60, vy: -190, g: 60 },
  },
  // стеклянные плиты стоят внахлёст, по граням проходит свет
  'bulwark-of-force': {
    gl: `float x=u.x*1.7,i=floor(x),f=fract(x),z=h(vec2(i,3.))*.2,top=.1+z;
      vec3 c=mix(vec3(.05,.045,.14),vec3(.2,.17,.46),.35+.65*smoothstep(1.,.0,u.y));
      float e=min(min(f,1.-f),u.y-top);c*=.72+.4*smoothstep(-.02,.03,e);c+=smoothstep(.05,.0,abs(e-.03))*vec3(.42,.38,.72);
      float s=fract((u.x+u.y*.55)*.32-t*.07);c+=smoothstep(.12,.0,abs(s-.5))*vec3(.18,.17,.3)*step(.0,e);
      return c;`,
    veil: .42, grain: { c: 10, f: 'pane', vx: 60, vy: -90, g: 210 },
  },
  // каменная кожа: глыбы, в швах между ними ровный золотой жар
  'giants-might': {
    gl: `vec2 p=u*vec2(2.5,2.7)+.16*vec2(n(u*3.),n(u*3.+7.));float a=9.,b=9.;vec2 g=floor(p),f=fract(p),o=vec2(0.);
      for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=vec2(float(i),float(j)),r=q+.18+.64*vec2(h(g+q),h(g+q+31.))-f;float d=dot(r,r);if(d<a){b=a;a=d;o=g+q;}else if(d<b)b=d;}
      float e=sqrt(b)-sqrt(a),k=.75+.25*sin(t*.7+h(o)*6.);vec3 c=mix(vec3(.17,.15,.13),vec3(.4,.36,.31),h(o+5.))*(.72+.42*fb(u*7.));
      c*=.45+.55*smoothstep(.03,.16,e);c+=smoothstep(.13,.0,e)*vec3(.62,.32,.08)*k;c+=smoothstep(.035,.0,e)*vec3(.35,.26,.12)*k;
      return c;`,
    veil: .42, grain: { c: 11, f: 'shard', vx: 130, vy: -70, g: 320 },
  },
  // раскалённые цепи крест-накрест, за ними угли
  'fire-rune': {
    gl: `vec3 c=mix(vec3(.12,.025,.02),vec3(.4,.1,.03),fb(u*2.4+vec2(0.,t*.12)));c+=smoothstep(.62,.9,n(u*5.+vec2(0.,t*.3)))*vec3(.3,.12,.03);
      for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec2 p=vec2(u.x-w*.5,(u.y-.5)*s);float v=(p.x*.42-p.y)*.92,l=(p.x+p.y*.42)*.92,j=l*4.2+t*.05,f=fract(j)-.5,o=mod(floor(j),2.);
      vec2 q=vec2(f*.24,v);float r=o<.5?length(q*vec2(1.,1.25))-.1:length(q*vec2(.9,3.))-.1;c=mix(c,vec3(.1,.02,.01),smoothstep(.055,.035,abs(r)));c+=smoothstep(.034,.012,abs(r))*mix(vec3(.75,.24,.05),vec3(1.,.62,.2),.5+.5*sin(l*2.-t*.6));}
      return c;`,
    veil: .42, grain: { c: 6, f: 'ember', vx: 90, vy: -110, g: -50 },
  },
  // иней по камню: иглы растут от углов к середине и отступают
  'frost-rune': {
    gl: `vec3 c=mix(vec3(.1,.16,.24),vec3(.24,.35,.46),fb(u*3.+4.));float s=.0;
      for(int i=0;i<4;i++){vec2 o=vec2(i<2?0.:w,mod(float(i),2.)),p=u-o;float r=length(p),a=atan(p.y,p.x),z=.72+.16*sin(t*.35+float(i)*1.6);
      float k=abs(fract(a*2.55+.13*sin(r*9.))-.5),b=abs(fract(r*7.-k*3.2)-.5);s=max(s,(smoothstep(.085,.02,k*r*1.5)+.6*smoothstep(.1,.03,b)*smoothstep(.3,.12,k))*smoothstep(z,z-.35,r));}
      c+=s*vec3(.42,.5,.55);c+=step(.988,h(floor(u*34.)))*(.5+.5*sin(t*.9+u.x*20.))*vec3(.3);
      return c;`,
    veil: .46, grain: { c: 7, f: 'shard', vx: 120, vy: -40, g: 160 },
  },
  // холм в разрезе: пласты земли медленно вздымаются, по верху трава и камень
  'hill-rune': {
    gl: `float x=u.x-w*.5,y=u.y-.2-.3*x*x-.04*sin(t*.5)+.05*n(vec2(u.x*4.,2.)),k=y*5.5+.35*n(vec2(u.x*2.,floor(y*5.5))),i=floor(k),f=fract(k);
      vec3 c=mix(vec3(.21,.13,.08),vec3(.4,.27,.16),h(vec2(i,2.)))*(.75+.4*fb(u*8.));c*=.72+.28*smoothstep(.0,.2,f);
      float s=n(vec2(u.x*9.+i*3.,k*2.));c=mix(c,vec3(.46,.42,.37),smoothstep(.72,.78,s));c=mix(c,vec3(.27,.38,.15),smoothstep(.09,.05,abs(y-.02)));
      c=mix(c,mix(vec3(.13,.17,.24),vec3(.24,.28,.34),u.y*3.),smoothstep(.0,-.03,y));return c;`,
    veil: .42, grain: { c: 8, f: 'puff', vx: 80, vy: -50, g: 260 },
  },
  // нутро грозовой тучи: клубы ходят по кругу, внутри то там, то тут светлеет зарница
  'storm-rune': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.8,1.2);float r=length(p),a=t*.12-r*1.4;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float f=fb(p*2.6+vec2(3.,t*.04)),g=fb(p*4.4+f*1.4);vec3 c=mix(vec3(.05,.06,.11),vec3(.3,.34,.46),f*.55+g*.55);
      vec2 q=vec2(w*(.5+.34*sin(t*.31)),.5+.28*cos(t*.43));float l=(.5+.5*sin(t*.8))*(.5+.5*sin(t*.47+1.));c+=smoothstep(.75,.0,length(u-q))*l*vec3(.3,.36,.56)*(.35+g);
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 150, vy: -50, g: -20 },
  },
};
