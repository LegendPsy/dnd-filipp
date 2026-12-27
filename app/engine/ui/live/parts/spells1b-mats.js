// МАТЕРИАЛЫ ОСТАЛЬНЫХ ЗАКЛИНАНИЙ 1 КРУГА (заход 2, порция 3.14): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells1b.js, у девяти одобренных holds/first.js). Быстрых два: зефир и громовая кара.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // щели, из которых смотрят: глаза медленно приоткрываются то в одном месте, то в другом
  'cause-fear': {
    gl: `vec3 c=mix(vec3(.04,.02,.07),vec3(.15,.07,.2),fb(u*vec2(1.6,2.6)+vec2(t*.03,0.)));
      for(int i=0;i<4;i++){float q=float(i),o=smoothstep(-.2,.8,sin(t*.3+q*1.9));vec2 p=u-vec2(w*(.14+.245*q),.3+.4*fract(q*.62));p.y+=p.x*(fract(q*.5)*4.-1.)*.12;
      float H=.17*o*(1.-pow(abs(p.x)/.3,2.)),e=smoothstep(.02,-.03,abs(p.y)-H)*step(abs(p.x),.3);
      vec2 k=p-vec2(.07*sin(t*.26+q),0.);float r=length(k*vec2(1.2,1.));vec3 g=mix(vec3(.95,.72,.16),vec3(.7,.2,.05),smoothstep(.02,.16,r));g*=smoothstep(.02,.05,abs(k.x)+max(0.,abs(k.y)-.1)*.6);
      c=mix(c,g,e);c+=exp(-length(p*vec2(.9,1.6))*6.)*o*vec3(.2,.08,.02);}
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 60, vy: 30, g: 90 },
  },
  // хихикает: широкие полумесяцы ртов трясутся на леденцовой желчи
  'tashas-hideous-laughter': {
    gl: `float s=sin(u.y*2.4+fb(u*1.3)*3.+t*.35);vec3 c=mix(vec3(.38,.05,.24),vec3(.62,.3,.04),smoothstep(-.5,.5,s));
      for(int i=0;i<3;i++){float q=float(i),j=.03*sin(t*1.7+q*2.)*(.5+.5*sin(t*.6+q));vec2 p=u-vec2(w*(.2+.3*q),.56+.1*sin(q*4.)+j);p.y-=p.x*.2*(q-1.);
      float X=p.x/.36,a=-.34*(1.-X*X),b=-.1*(1.-X*X),m=smoothstep(.02,-.02,p.y-b)*smoothstep(-.02,.02,p.y-a)*step(abs(X),1.);
      float T=smoothstep(.035,.0,abs(fract(p.x*7.)-.5)*.14);c=mix(c,mix(vec3(.96,.9,.78),vec3(.3,.04,.12),max(T*.7,smoothstep(.06,.1,abs(p.y-(a+b)*.5)))),m);
      float e=smoothstep(.02,-.01,abs(p.y-.1+abs(abs(p.x)-.17)*.9)-.025)*step(abs(abs(p.x)-.17),.09);c=mix(c,vec3(.16,.02,.1),e);}
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 90, vy: -120, g: 260 },
  },
  // плеть пружиной: тугие колючие витки поперёк плитки сжимаются и отпускают
  'ensnaring-strike': {
    gl: `float z=.05*sin(t*.2),x=(u.x+u.y*.42)*(1.9+z*.5),f=fract(x)-.5,i=floor(x);vec3 c=mix(vec3(.04,.05,.02),vec3(.14,.15,.05),fb(u*3.));
      float r=abs(f)/.27,m=smoothstep(1.1,.88,r);vec3 b=mix(vec3(.16,.26,.07),vec3(.5,.66,.24),sqrt(max(0.,1.-r*r))*(.5+.5*smoothstep(.3,-.2,f)));b*=.75+.5*n(vec2(x*1.4,u.y*5.-u.x*2.));
      float y=u.y*3.+h(vec2(i,2.))*2.,k=fract(y)-.5,T=smoothstep(.07,-.02,abs(k)*.55-.14*max(0.,1.-(abs(f)-.24)/.2))*smoothstep(.18,.24,abs(f))*smoothstep(.46,.41,abs(f));
      c*=1.-.6*smoothstep(.42,.27,abs(f));c=mix(c,vec3(.78,.74,.44),T);return mix(c,b,m);`,
    veil: .48, grain: { c: 8, f: 'shard', vx: 150, vy: -90, g: 300 },
  },
  // стрела терновника натянута: зелёное древко дрожит, из него лезут шипы
  'hail-of-thorns': {
    gl: `float y=u.y-.5+.012*sin(t*2.2+u.x*3.);vec3 c=mix(vec3(.05,.08,.03),vec3(.18,.24,.08),fb(u*vec2(1.2,3.)+4.));c+=smoothstep(.5,.0,abs(y))*vec3(.05,.07,.0);
      float x=u.x*3.2,i=floor(x),s=h(vec2(i,1.))>.5?1.:-1.,L=.3*(.62+.38*sin(t*.5+i*1.7)),v=y*s-.09,f=(fract(x)-.5)/3.2-v*.28,T=smoothstep(.02,-.02,abs(f)-.075*(1.-v/L))*step(0.,v)*step(v,L);
      c=mix(c,mix(vec3(.3,.42,.12),vec3(.9,.92,.62),v/L),T);
      float r=abs(y)/.12;c=mix(c,mix(vec3(.2,.12,.05),vec3(.62,.44,.22),sqrt(max(0.,1.-r*r))),smoothstep(1.08,.92,r));
      float V=smoothstep(.055,.03,abs(y-.09*sin(u.x*4.6)));return mix(c,vec3(.36,.54,.18)*(.8+.4*step(0.,cos(u.x*4.6))),V);`,
    veil: .46, grain: { c: 7, f: 'shard', vx: 220, vy: -60, g: 260 },
  },
  // западный ветер: длинные ленты летят над травой, в них семена
  'zephyr-strike': {
    gl: `vec3 c=mix(vec3(.05,.2,.18),vec3(.2,.42,.42),u.y);float g=.24+.07*sin(u.x*2.6-t*1.6)+.03*sin(u.x*7.-t*2.4);c=mix(c,mix(vec3(.04,.14,.07),vec3(.2,.38,.15),n(vec2(u.x*8.+(g-u.y)*5.,1.))),smoothstep(.03,-.03,u.y-g));
      for(int i=0;i<3;i++){float q=float(i),x=u.x-t*(.55+.12*q)+q*1.7,y=u.y-.5-.16*q+.1*sin(u.x*1.5+q*2.-t*.5),a=smoothstep(.25,.75,n(vec2(x*.8,q*5.)));c+=smoothstep(.085,.0,abs(y))*a*vec3(.42,.52,.48);}
      vec2 p=vec2(u.x-t*.5,u.y*1.+.07*sin(t+u.x*2.))*1.5;vec2 j=floor(p),f=fract(p)-.5;float r=h(j);f-=.2*vec2(sin(r*9.),cos(r*7.));return c+step(.55,r)*smoothstep(.11,.03,length(f))*vec3(.4,.44,.4);`,
    veil: .53, calm: true, fast: true, grain: { c: 8, f: 'dash', vx: 320, vy: -60, g: -20 },
  },
  // ветер донёс: одуванчики стоят, пушинки одна за другой снимаются и уходят вбок
  'zephyr-strike-hit': {
    gl: `vec3 c=mix(vec3(.08,.22,.12),vec3(.36,.52,.42),smoothstep(0.,1.,u.y+.1*fb(u*2.)));
      for(int i=0;i<3;i++){float q=float(i);vec2 o=vec2(w*(.16+.32*q)+.03*sin(t*.6+q),.56+.08*sin(q*3.)),p=u-o;float d=length(p),a=atan(p.y,p.x),r=.27;
      c=mix(c,vec3(.2,.36,.12),smoothstep(.03,.012,abs(p.x-.05*sin(u.y*3.+q)))*step(p.y,0.));float S=smoothstep(.55,.0,abs(fract(a*2.546+.02*sin(t))-.5)*2.);
      c=mix(c,vec3(.86,.92,.88),(.3+.6*S*smoothstep(.02,.2,d))*smoothstep(r+.03,r-.05,d));c=mix(c,vec3(.42,.3,.14),smoothstep(.07,.04,d));}
      vec2 p=vec2(u.x-t*.16,u.y-.04*sin(t*.5+u.x*2.))*1.7,j=floor(p),f=fract(p)-.5;float r=h(j+3.);return mix(c,vec3(.95,.98,.94),step(.62,r)*smoothstep(.16,.06,length(f-.15*sin(r*20.))));`,
    veil: .56, grain: { c: 9, f: 'puff', vx: 240, vy: -70, g: -30 },
  },
  // чаша благодати: сверху льются мягкие золотые капли, круги от них расходятся по воде
  bless: {
    gl: `float s=.36+.02*sin(u.x*2.4+t*.7);vec3 c=mix(vec3(.3,.2,.06),vec3(.62,.46,.18),u.y);c+=vec3(.2,.15,.06)*smoothstep(.45,.75,fb(vec2(u.x*1.6+u.y*.4,u.y*.5+t*.05)));
      vec3 b=mix(vec3(.2,.12,.03),vec3(.6,.42,.14),u.y/s);for(int i=0;i<3;i++){float q=float(i),T=t*.12+q*.37,k=fract(T),x=w*(.17+.33*q)+.2*sin(floor(T)*2.4+q);
      float D=mix(1.15,s,min(1.,k*1.7));vec2 p=u-vec2(x,D);p.y*=p.y>0.?.55:1.;c+=smoothstep(.12,.0,length(p*vec2(1.1,1.)))*step(k,.59)*vec3(.55,.46,.24);
      float R=max(0.,k-.59)*2.2,e=length((u-vec2(x,s*.62))*vec2(1.,2.6));b+=smoothstep(.1,.0,abs(e-R))*smoothstep(0.,.08,R)*(1.-(k-.59)/.41)*vec3(.5,.4,.18);}
      return mix(b,c,smoothstep(-.02,.02,u.y-s));`,
    veil: .52, grain: { c: 8, f: 'ember', vx: 30, vy: -40, g: 240 },
  },
  // земля летит назад: борозды сходятся к горизонту и убегают под плитку
  'expeditious-retreat-dash': {
    gl: `float H=.66,y=max(.03,H-u.y),z=.24/y;vec3 c=mix(vec3(.62,.36,.12),vec3(.2,.12,.16),smoothstep(H,1.1,u.y));
      vec2 p=vec2((u.x-w*.5)*z,z*1.4+t*.62);float a=smoothstep(.36,.08,abs(fract(p.x*1.1)-.5)),b=n(vec2(p.x*2.2,p.y*1.1));
      vec3 g=mix(vec3(.16,.1,.06),vec3(.58,.42,.2),a*.55+b*.5);g=mix(g,vec3(.62,.36,.12),smoothstep(.2,.03,y));c=mix(c,g,step(u.y,H));
      return c+smoothstep(.09,.0,abs(u.y-H))*vec3(.25,.16,.05);`,
    veil: .5, grain: { c: 8, f: 'dash', vx: 340, vy: -20, g: 60 },
  },
  // жир: тягучая жёлтая толща, под плёнкой плывут пузыри, по верху ползёт широкий блик
  grease: {
    gl: `vec2 q=u+vec2(.16*fb(u*1.4+t*.06),.2*fb(u*1.3-t*.05+5.));float f=fb(q*vec2(1.3,2.));vec3 c=mix(vec3(.2,.14,.04),vec3(.62,.49,.17),smoothstep(.25,.75,f));
      float L=q.y*1.5-q.x*.32+t*.07;c+=pow(.5+.5*sin(L*6.2832),7.)*vec3(.34,.3,.17);
      for(int i=0;i<4;i++){float k=float(i);vec2 p=u-vec2(mod(k*.83+t*.05,w+.4)-.2,.3+.4*fract(k*.71));float r=.1+.05*fract(k*.37),d=length(p);c=mix(c,vec3(.78,.66,.3),smoothstep(r+.02,r-.02,d)*.35);c+=smoothstep(.035,.0,abs(d-r))*vec3(.3,.26,.12);}
      return c;`,
    veil: .52, grain: { c: 9, f: 'puff', vx: 40, vy: 40, g: 520 },
  },
  // раскалённый клинок лежит в углях: по стали ходит белый жар, от лезвия остывает к обуху
  'searing-smite': {
    gl: `float y=u.y-.5-.03*sin(u.x*.9),k=smoothstep(w,w-.9,u.x),B=.3*min(1.,(w-u.x)*1.4),f=fb(vec2(u.x*1.1-t*.16,3.)),H=.45+.55*smoothstep(.3,.7,f);
      vec3 c=mix(vec3(.08,.02,.02),vec3(.5,.14,.03),smoothstep(.4,.75,fb(u*2.4+vec2(0.,-t*.12))));
      float m=smoothstep(.02,-.02,abs(y)-B);vec3 s=mix(vec3(.62,.12,.02),vec3(1.,.5,.1),H);s=mix(s,vec3(1.,.86,.5),smoothstep(-B+.17,-B,y)*H);s*=.86+.24*smoothstep(-.02,.02,y);s-=smoothstep(.05,.0,abs(y-.01))*.12;
      c+=smoothstep(.35,.0,abs(y)-B)*vec3(.4,.1,.01)*H;return mix(c,s,m);`,
    veil: .54, grain: { c: 7, f: 'ember', vx: 90, vy: -140, g: -60 },
  },
  // диск силы сбоку: светлая линза висит, под ней дрожит воздух, по кромке бежит обод
  'tensers-floating-disk': {
    gl: `float b=.03*sin(t*.8);vec2 p=u-vec2(w*.5,.52+b);float r=w*.43,X=p.x/r,H=.17*(1.-X*X),d=p.y+.1*(1.-X*X);vec3 c=mix(vec3(.06,.06,.16),vec3(.18,.18,.36),u.y);
      float v=smoothstep(.0,-.1,d)*smoothstep(1.,.4,abs(X));c+=v*(.12+.1*sin(p.y*22.+t*1.6))*vec3(.6,.62,1.);
      float e=length(vec2(X,p.y/.17)),m=smoothstep(1.03,.97,e);vec3 s=mix(vec3(.26,.27,.62),vec3(.66,.7,1.),.5+.5*sin(atan(p.y/.17,X)*3.-t*.7)*smoothstep(.2,.9,e));s=mix(s,vec3(.44,.47,.84),smoothstep(.7,.3,e));
      c=mix(c,s,m);return c+smoothstep(.1,.0,abs(e-1.))*vec3(.4,.42,.5);`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 60, vy: 10, g: 220 },
  },
  // слово выбито в бронзе: литая плита с глубокими рублеными чертами, по ней медленно идёт свет
  command: {
    gl: `float f=fb(u*vec2(2.,5.));vec3 c=mix(vec3(.34,.18,.06),vec3(.74,.48,.2),.35*f+.55*smoothstep(.9,.0,abs(u.x*.6+u.y*.5-mod(t*.16,w*.6+1.4)+.5)));
      float x=u.x*1.45,i=floor(x);vec2 p=vec2(fract(x)-.5,u.y-.5);float a=h(vec2(i,3.)),d=abs(p.x+.24)-.055;d=min(d,abs(p.x-.24+(a-.5)*.2*(p.y+.4))-.055);d=min(d,max(abs(p.y-.3+a*.5)-.05,abs(p.x)-.27));d=max(d,abs(p.y)-.33);
      c=mix(c,vec3(.13,.05,.02),smoothstep(.03,-.02,d));vec2 q=p+vec2(.03,-.045);float e=abs(q.x+.24)-.055;e=min(e,abs(q.x-.24+(a-.5)*.2*(q.y+.4))-.055);e=min(e,max(abs(q.y-.3+a*.5)-.05,abs(q.x)-.27));e=max(e,abs(q.y)-.33);
      return c+smoothstep(.03,-.02,e)*smoothstep(-.02,.03,d)*vec3(.34,.25,.12);`,
    veil: .54, grain: { c: 8, f: 'shard', vx: 40, vy: 30, g: 640 },
  },
  // свет и тени на стене: проходят крылатая, рогатая, глазастая, и каждая своего цвета
  'detect-evil-and-good': {
    gl: `float F=.94+.06*sin(t*1.3)+.03*sin(t*2.1);vec3 c=mix(vec3(.26,.19,.1),vec3(.74,.6,.34),smoothstep(-.1,.9,u.y+.1*fb(u*2.)))*F;
      for(int i=0;i<3;i++){float q=float(i),X=mod(t*.09+q*w*.36,w+1.)-.5;vec2 p=u-vec2(X,.0);p.x*=1.+.05*sin(t+q);float a=length((p-vec2(0.,.52))*vec2(1.,.9))-.13,b=max(abs(p.x)-.13-.12*(.4-p.y),p.y-.45);float s=min(a,b),A=abs(p.x);
      if(i==0)s=min(s,max(abs(p.y-.42-.5*A+.7*A*A)-.13*(1.-A*1.7),A-.55));if(i==1)s=min(s,max(abs(A-.1-.5*(p.y-.6)*(p.y-.4)*4.)-.05*(1.-(p.y-.6)*2.4),.6-p.y));if(i==2)s=min(s,length(vec2(abs(A-.26-.05*sin(p.y*9.+t*.8))*1.4,max(0.,abs(p.y-.4)-.3)))-.045);
      vec3 k=i==0?vec3(.66,.5,.14):i==1?vec3(.55,.09,.06):vec3(.36,.14,.6);c=mix(c,k*.55,smoothstep(.05,-.03,s)*.95);}
      return c;`,
    veil: .52, grain: { c: 8, f: 'ember', vx: 80, vy: -30, g: -20 },
  },
  // тихая святыня: стрельчатые окна, за ними ровный свет, снаружи ходит тень и внутрь не попадает
  sanctuary: {
    gl: `float x=u.x*1.35+.12,i=floor(x);vec2 p=vec2((fract(x)-.5)/1.35,u.y);float W=.24,Y=.5,a=p.y<Y?abs(p.x)-W:length(vec2(abs(p.x)+W*.7,p.y-Y))-W*1.7;a=max(a,.12-p.y);
      float s=fb(vec2(u.x*1.4-t*.12,u.y*1.5));vec3 g=mix(vec3(.4,.56,.7),vec3(.8,.78,.62),smoothstep(.1,.95,u.y+.25*sin(i*2.1)));g*=1.-.5*smoothstep(.45,.7,s);
      vec3 k=mix(vec3(.14,.15,.24),vec3(.34,.34,.44),fb(u*vec2(4.,6.))*.6+.3*u.y);vec3 c=mix(k,g,smoothstep(.015,-.015,a));c=mix(c,vec3(.1,.1,.17),smoothstep(.025,.008,min(abs(p.x),abs(p.y-Y)))*step(a,0.));
      return c+smoothstep(.09,.0,abs(a-.02))*vec3(.16,.15,.12);`,
    veil: .57, grain: { c: 10, f: 'pane', vx: 20, vy: 10, g: 360 },
  },
  // дротики не сидят на месте: три огонька носятся петлями, толкаются, за ними тают хвосты
  'jims-magic-missile': {
    gl: `vec3 c=mix(vec3(.07,.03,.14),vec3(.18,.09,.32),fb(u*1.8+t*.03));
      for(int i=0;i<3;i++){float q=float(i);for(int j=0;j<7;j++){float k=float(j),T=t*(.62+.1*q)+q*2.1-k*.1;vec2 o=vec2(w*(.5+.4*sin(T*.9+q)),.5+.32*sin(T*1.7+q*1.3)+.06*sin(T*3.1));float r=.15-.016*k;c+=smoothstep(r,r*.15,length(u-o))*(1.-k/7.)*mix(vec3(.5,.34,.8),vec3(.34,.2,.62),k/7.)*(j==0?1.:.42);}}
      return c;`,
    veil: .48, fast: true, grain: { c: 6, f: 'dash', vx: 200, vy: -200, g: 0 },
  },
  // обряд: серебряный порошок кругами лежит на тёмном камне, в середине ровно горит свеча
  ceremony: {
    gl: `vec2 p=u-vec2(w*.5,.42);float d=length(p*vec2(.8,1.)),g=h(floor(u*26.));vec3 c=mix(vec3(.1,.09,.15),vec3(.24,.2,.27),fb(u*3.));
      for(int i=0;i<3;i++){float R=.42+.36*float(i)+.02*sin(atan(p.y,p.x)*5.+float(i));c+=smoothstep(.075,.01,abs(d-R))*(.35+.5*g)*vec3(.7,.74,.86);}
      float b=.5+.5*sin(t*.9)*.4;c+=exp(-d*3.4)*(.75+.2*b)*vec3(.95,.62,.24);vec2 q=p-vec2(.012*sin(t*.8),-.02);float f=length(vec2(q.x*(1.7+q.y*3.),q.y*.8));return mix(c,mix(vec3(1.,.66,.2),vec3(1.,.95,.74),smoothstep(.12,.02,f)),smoothstep(.17,.1,f));`,
    veil: .5, grain: { c: 6, f: 'ember', vx: 30, vy: -20, g: 300 },
  },
  // лезвие после точила: холодная голубая сталь, по кромке медленно едет белый жар
  'divine-favor': {
    gl: `float E=.24+.05*sin(u.x*1.1),k=u.y-E;vec3 c=mix(vec3(.2,.25,.34),vec3(.5,.58,.68),smoothstep(0.,.8,k)+.16*n(vec2(u.x*2.+u.y*9.,u.y*22.)));
      c=mix(c,vec3(.6,.68,.76),smoothstep(.02,.0,abs(k-.2)));c=mix(vec3(.06,.05,.08),c,smoothstep(-.015,.015,k));float X=mod(t*.34,w+1.2)-.6,H=exp(-pow((u.x-X)*2.1,2.));
      c+=smoothstep(.2,.0,abs(k))*(.2+.6*H)*vec3(1.,.82,.46);return c+H*smoothstep(-.4,.0,k)*step(k,0.)*.25*vec3(1.,.6,.2);`,
    veil: .58, grain: { c: 8, f: 'shard', vx: 200, vy: -80, g: 160 },
  },
  // ещё одна стена веры: крупные пластины внахлёст, как чешуя щита; по ним волной проходит тепло
  'shield-of-faith': {
    gl: `vec2 g=u*vec2(1.35,2.1);float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 i=floor(g),f=fract(g)-vec2(.5,1.);vec3 c=vec3(0.);float d=length(f*vec2(1.1,.92)),m=step(d,.62);vec2 j=i;if(m<.5){j=i+vec2(f.x>0.?.5:-.5,1.);d=length((f-vec2(f.x>0.?.5:-.5,1.))*vec2(1.1,.92));}
      float l=.5+.5*sin(t*.6-j.x*1.1-j.y*.8);c=mix(vec3(.2,.17,.12),vec3(.78,.64,.36),(.2+.5*l)*(1.-.5*d)+.2*smoothstep(.62,.3,d));c+=smoothstep(.1,.0,abs(d-.58))*vec3(.36,.3,.18)*(.5+.6*l);return c*(1.-.45*smoothstep(.62,.95,d));`,
    veil: .52, grain: { c: 10, f: 'pane', vx: 120, vy: -40, g: 320 },
  },
  // гнев заперт: багровое ворочается под чёрной коркой и светит из трещин, как из пасти
  'wrathful-smite': {
    gl: `vec2 q=u*vec2(1.5,1.9)+vec2(0.,-t*.05);float f=fb(q+fb(q*1.6+t*.05)),e=abs(f-.5),H=.6+.4*sin(t*.9+u.x*1.4);
      vec3 c=mix(vec3(.05,.01,.03),vec3(.26,.03,.07),smoothstep(.35,.7,f));c+=smoothstep(.09,.0,e)*H*vec3(.95,.2,.16);c+=smoothstep(.22,.0,e)*H*vec3(.3,.02,.05);
      for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 p=u-vec2(w*.5+s*.42,.6);p.y-=s*p.x*.55;float d=max(abs(p.y)-.12*(1.-pow(p.x/.27,2.)),abs(p.x)-.27);c=mix(c,mix(vec3(1.,.42,.12),vec3(1.,.86,.5),smoothstep(0.,-.09,d)),smoothstep(.02,-.02,d)*(.7+.3*H));}
      return c;`,
    veil: .48, grain: { c: 8, f: 'ember', vx: 60, vy: -170, g: -40 },
  },
  // цепь натянута поперёк: тяжёлые звенья чуть ходят туда и обратно, никто не уступает
  'compelled-duel': {
    gl: `float s=.12*sin(t*.5)+.03*sin(t*1.3),y=u.y-.5-.03*sin(u.x*1.6+t*.4),x=(u.x+s)*1.25;vec3 c=mix(vec3(.12,.03,.05),vec3(.34,.09,.1),fb(u*vec2(1.6,2.4))+.25*smoothstep(w*.5,0.,abs(u.x-w*.5)));
      float f=fract(x)-.5,g=fract(x+.5)-.5;vec2 a=vec2(f/1.25,y);float A=abs(length(vec2(max(0.,abs(a.x)-.2),a.y))-.17)-.055,B=max(abs(y)-.055,abs(g/1.25)-.24);
      c*=1.-.45*smoothstep(.12,.0,min(A,B));vec3 k=mix(vec3(.24,.24,.3),vec3(.8,.82,.86),smoothstep(-.2,.24,y+.06*sin(x*6.2832)));
      c=mix(c,k*.86,smoothstep(.02,-.015,A));return mix(c,mix(vec3(.3,.3,.36),vec3(.86,.88,.92),smoothstep(-.05,.05,y)),smoothstep(.02,-.015,B));`,
    veil: .48, grain: { c: 9, f: 'shard', vx: 190, vy: 0, g: 520 },
  },
  // гром сжат: дуги со всех сторон идут к середине, а там гудит тугой белый ком
  'thunderous-smite': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.92,1.);float d=length(p),a=atan(p.y,p.x),q=d*3.4+t*.95,k=pow(.5+.5*cos(q*6.2832/1.6+.5*sin(a*3.)),5.);
      vec3 c=mix(vec3(.2,.26,.44),vec3(.05,.07,.17),smoothstep(0.,1.4,d));c+=k*smoothstep(.12,.5,d)*(.32+.5*n(vec2(a*2.+q*.1,1.)))*vec3(.5,.64,.95);
      float r=.23+.012*sin(t*5.5)+.014*sin(a*5.+t*3.);c=mix(c,mix(vec3(.5,.62,.86),vec3(.8,.84,.9),smoothstep(r,.03,d)),smoothstep(r+.03,r-.03,d));return c;`,
    veil: .56, fast: true, grain: { c: 7, f: 'dash', vx: 240, vy: -80, g: 80 },
  },
  // на миг вперёд: тот же силуэт бежит дважды, светлый впереди, и темнота уже знает его дорогу
  'gift-of-alacrity': {
    gl: `vec3 c=mix(vec3(.03,.09,.16),vec3(.08,.24,.32),u.y+.2*fb(u*1.5));float P=sin(t*.22),Q=sin(t*.22+.55);for(int i=2;i>=0;i--){float k=float(i),T=t*.22+.28*k;vec2 o=vec2(w*.5+w*.3*sin(T),.5+.14*sin(T*2.));vec2 p=u-o;float d=max(abs(p.x)-.36,abs(p.y)-.2);d=max(d,length(max(vec2(0.),abs(p)-vec2(.28,.12)))-.08);
      vec3 s=mix(vec3(.2,.5,.6),vec3(.68,.94,.96),k*.5);float m=i==0?smoothstep(.035,-.035,d):smoothstep(.05,.0,abs(d));c=mix(c,s,m*(i==0?.75:.85-.2*k));}
      return c+smoothstep(.06,.0,abs(u.y-.5-.14*sin(2.*asin(clamp((u.x-w*.5)/(w*.3),-1.,1.)))))*.12*vec3(.4,.8,.9)+0.*(P+Q);`,
    veil: .48, grain: { c: 9, f: 'pane', vx: 260, vy: -20, g: 0 },
  },
  // место прогнулось: клетка листа провисла к середине, и она медленно дышит
  'magnify-gravity': {
    gl: `vec2 o=vec2(w*.5,.42),p=u-o;float d=length(p*vec2(.75,1.)),k=(.62+.06*sin(t*.6))*exp(-d*2.2);vec2 q=p*(1.+k*2.2)+vec2(0.,.12*k);
      vec2 f=abs(fract(q*vec2(2.1,2.1))-.5);float l=smoothstep(.1,.02,.5-max(f.x,f.y));vec3 c=mix(vec3(.02,.01,.06),vec3(.19,.12,.36),smoothstep(0.,1.1,d));
      c+=l*mix(vec3(.2,.12,.42),vec3(.52,.42,.86),smoothstep(.1,.8,d));return c+exp(-d*7.)*vec3(.4,.26,.75);`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 0, vy: 80, g: 900 },
  },
  // цена врёт: сусальное золото лежит поверх старой ржавой жести, и граница между ними ходит
  'distort-value': {
    gl: `float f=fb(u*vec2(1.5,2.2)+3.),e=f-.5+.16*sin(u.x*1.7-t*.22);vec3 r=mix(vec3(.12,.1,.09),vec3(.34,.25,.17),fb(u*5.));r=mix(r,vec3(.4,.2,.08),smoothstep(.55,.7,fb(u*3.+9.))*.7);
      float s=.5+.5*sin(u.x*1.3+u.y*1.6-t*.25);vec3 g=mix(vec3(.6,.36,.07),vec3(1.,.85,.44),.6*s+.4*n(u*vec2(5.,9.)));vec3 c=mix(r,g,smoothstep(-.035,.035,e));return c+smoothstep(.035,.0,abs(e))*vec3(.3,.2,.06);`,
    veil: .55, grain: { c: 7, f: 'shard', vx: 60, vy: -40, g: 300 },
  },
  // серебро чует яд: в чистой белой ложке медленно расползается чёрно-зелёное пятно с жилами
  'detect-poison-and-disease': {
    gl: `vec2 p=(u-vec2(w*.4,.5))*vec2(.62,1.);float d=length(p),B=smoothstep(.45,.42,d),H=smoothstep(.02,-.02,abs(u.y-.5)-.07)*step(w*.4+.5,u.x);vec3 c=mix(vec3(.05,.1,.05),vec3(.14,.24,.1),fb(u*2.+t*.03));
      vec3 s=mix(vec3(.4,.46,.52),vec3(.74,.78,.82),smoothstep(.35,-.35,p.x+p.y*-.8)+.12*sin(u.y*8.));float G=.24+.07*sin(t*.45),f=fb(u*3.4+2.),b=smoothstep(.07,-.05,length(p-vec2(.08,-.06))-G-.4*(f-.5));
      s=mix(s,mix(vec3(.1,.16,.05),vec3(.42,.64,.14),smoothstep(.07,.0,abs(f-.5))),b);return mix(c,s,max(B,H))+smoothstep(.05,.0,abs(d-.44))*.18;`,
    veil: .56, grain: { c: 7, f: 'puff', vx: 40, vy: -90, g: -30 },
  },
  // строчки, которые не хотят быть прочитанными: чернила на пергаменте переползают с места на место
  'illusory-script': {
    gl: `vec3 c=mix(vec3(.62,.5,.34),vec3(.84,.74,.55),fb(u*vec2(2.,3.)));for(int i=0;i<3;i++){float q=float(i),y=.22+.28*q,A=.5+.5*sin(t*.33+q*2.1+u.x*.7);vec2 p=vec2(u.x*3.4,(u.y-y)*7.);
      float a=abs(p.y-.55*sin(p.x*3.1+q)*n(vec2(p.x*1.4,q)))-.16,b=abs(p.y-.55*cos(p.x*2.3+q*2.)*n(vec2(p.x*1.9+7.,q)))-.16;float g=step(.24,n(vec2(p.x*.9+q*9.,2.)));
      vec3 k=vec3(.26,.1,.46);c=mix(c,k,smoothstep(.12,-.08,a)*A*g*.9);c=mix(c,vec3(.24,.15,.08),smoothstep(.12,-.08,b)*(1.-A)*g*.9);}
      return c;`,
    veil: .58, grain: { c: 7, f: 'shard', vx: 70, vy: -30, g: 160 },
  },
  // листва прикрыла петлю: осенние листья вздыхают, между ними виднеется виток верёвки
  snare: {
    gl: `vec2 o=vec2(w*.5,.5);float r=length((u-o)*vec2(.62,1.)),R=abs(r-.4),tw=.5+.5*sin(atan(u.y-.5,(u.x-o.x)*.62)*22.+r*30.);vec3 c=mix(vec3(.08,.05,.02),vec3(.2,.13,.06),fb(u*4.));
      c=mix(c,mix(vec3(.42,.28,.14),vec3(.82,.66,.4),tw),smoothstep(.085,.06,R));
      for(int k=0;k<2;k++){float K=float(k);vec2 g=u*(1.7+.3*K)+K*3.7,i=floor(g),f=fract(g)-.5;float a=h(i+K)*6.28+.06*sin(t*.7+h(i)*6.),z=h(i+5.);if(z<.42)continue;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float b=abs(f.y)-.24*(1.-pow(abs(f.x)/.46,1.6));
      vec3 l=mix(mix(vec3(.66,.32,.08),vec3(.4,.44,.12),step(.72,z)),vec3(.8,.56,.16),smoothstep(.2,-.3,f.y+f.x*.3));l=mix(l,vec3(.2,.1,.03),smoothstep(.03,.01,abs(f.y)));c=mix(c,l,smoothstep(.02,-.02,b)*step(abs(f.x),.46));}
      return c;`,
    veil: .5, grain: { c: 9, f: 'puff', vx: 90, vy: -120, g: 280 },
  },
  // шерсть под ладонью: тёплый мех ходит от общего дыхания, сквозь него бьётся один пульс
  'beast-bond': {
    gl: `float B=sin(t*.6);vec2 q=u+vec2(.05*B*sin(u.x*1.4),.05*B);float a=n(vec2(q.x*7.+q.y*3.4+.5*sin(q.y*2.),q.y*1.6)),b=n(vec2(q.x*15.+q.y*7.,q.y*2.6+4.)),s=fb(q*vec2(.9,1.6)+6.);
      vec3 c=mix(vec3(.16,.13,.15),vec3(.56,.5,.48),.5*a+.35*b);c=mix(c,vec3(.78,.72,.64),smoothstep(.5,.75,s)*.6*(.5+.5*a));
      float P=pow(.5+.5*sin(t*1.25),4.),d=length((u-vec2(w*.5,.48))*vec2(.7,1.));return c+exp(-d*3.6)*(.14+.26*P)*vec3(.95,.3,.26);`,
    veil: .52, grain: { c: 7, f: 'dash', vx: 110, vy: -20, g: 60 },
  },
  // ночь на страже: синяя тишина, серебряная нить поперёк, колокольчики чуть покачиваются
  alarm: {
    gl: `vec3 c=mix(vec3(.03,.05,.13),vec3(.1,.17,.34),u.y+.15*fb(u*1.6));vec2 m=u-vec2(w*.86,.8);c+=exp(-length(m)*4.5)*vec3(.24,.28,.36);float y=.74-.09*sin(u.x/w*3.1416*2.)+.012*sin(t*.8+u.x*2.);c=mix(c,vec3(.7,.76,.88),smoothstep(.035,.01,abs(u.y-y)));
      for(int i=0;i<4;i++){float X=w*(.13+.247*float(i)),Y=.74-.09*sin(X/w*6.2832),a=.2*sin(t*.75+float(i)*1.6);vec2 p=u-vec2(X,Y);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.y=-p.y;float W=.07+.1*smoothstep(.1,.36,p.y)+.05*smoothstep(.34,.42,p.y),d=max(abs(p.x)-W,max(.03-p.y,p.y-.44));
      vec3 s=mix(vec3(.36,.42,.58),vec3(.76,.8,.88),smoothstep(.14,-.14,p.x));c=mix(c,s,smoothstep(.02,-.015,d));c=mix(c,vec3(.7,.76,.9),smoothstep(.055,.03,length(p-vec2(.05*sin(t*.75+float(i)*1.6-.8),.47))));}
      return c;`,
    veil: .52, grain: { c: 7, f: 'ember', vx: 80, vy: -60, g: 420 },
  },
};
