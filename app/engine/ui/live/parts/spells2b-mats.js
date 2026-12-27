// МАТЕРИАЛЫ ВТОРОГО КРУГА, вторая треть (заход 2, порция 3.12): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Рисунок отвечает на вопрос «чем герой это делает» и продолжает сцену: у паука паутина, у тишины застывшая волна звука.
// Быстрых (штрихи, огонь) два: горящий клинок и пылающий шар.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // клинок из сгущённой тени: тёмная сталь с холодной кромкой, с тыльной стороны стекает дым
  'shadow-blade': {
    gl: `float x=u.x/w,y=u.y-.34-.3*x*x,e=.17*smoothstep(1.02,.62,x)*smoothstep(-.1,.06,x),s=fb(vec2(u.x*1.6+t*.11,u.y*3.2-t*.06));
      vec3 c=mix(vec3(.05,.03,.09),vec3(.2,.13,.32),smoothstep(.25,.8,s)*smoothstep(.75,.0,y));
      float in_=smoothstep(.03,.0,abs(y)-e);
      c=mix(c,mix(vec3(.02,.01,.05),vec3(.14,.09,.24),smoothstep(-e,e,y)),in_);
      c+=in_*smoothstep(.07,.0,abs(y+e-.03))*vec3(.46,.4,.78);c+=in_*smoothstep(.025,.0,abs(y-e*.25))*vec3(.16,.12,.3);
      return c;`,
    veil: .4, grain: { c: 9, f: 'puff', vx: -140, vy: -40, g: -20 },
  },
  // паутина от угла к углу: нити провисают и чуть качаются, на них дрожат капли
  'spider-climb': {
    gl: `vec2 p=u-vec2(w*.3,1.2);float r=length(p),A=atan(p.x,-p.y)*2.6+.02*sin(t*.6),k=fract(A)-.5,arc=abs(k)*r/2.6*2.;
      float R=r+.16*(1.-4.*k*k)*r-.02*sin(t*.5+floor(A)),q=R*2.7,i=floor(q),ring=smoothstep(.2,.05,abs(fract(q)-.5)),ray=smoothstep(.1,.02,(.5-abs(k))*r/2.6);
      vec3 c=mix(vec3(.05,.06,.1),vec3(.13,.13,.2),fb(u*1.4));
      c=mix(c,vec3(.6,.66,.8),max(ring*.62,ray*.8));
      float z=step(.55,h(vec2(i,floor(A)))),d=length(vec2(k*r/2.6,(fract(q)-.62)/2.7));
      c+=z*smoothstep(.09,.02,d)*vec3(.3,.42,.5)*(.8+.2*sin(t*.7+i*2.));
      return c;`,
    veil: .46, grain: { c: 8, f: 'dash', vx: 60, vy: 40, g: 90 },
  },
  // нити мира натянуты ровно, а вокруг спрятанного прохода их сминает; складка медленно бродит
  'warp-sense': {
    gl: `vec2 o=vec2(w*(.5+.3*sin(t*.13)),.5+.14*sin(t*.19)),p=u-o;float d=length(p*vec2(.8,1.)),b=exp(-d*d*9.);
      vec2 q=u-p*b*1.1+vec2(-p.y,p.x)*b*1.1;
      float l=smoothstep(.2,.04,abs(fract(q.y*3.5)-.5)),m=smoothstep(.12,.03,abs(fract(q.x*1.7)-.5));
      vec3 c=mix(vec3(.04,.04,.12),vec3(.09,.07,.2),fb(u*1.5));
      c+=(l*.55+m*.28)*mix(vec3(.3,.42,.8),vec3(.95,.4,.8),b);
      c+=smoothstep(.34,.0,d)*vec3(.3,.12,.34);
      return c;`,
    veil: .42, grain: { c: 9, f: 'dash', vx: -110, vy: -50, g: 0 },
  },
  // половина плитки сохнет до трещин, половина цветёт; граница медленно ходит туда и обратно
  'wither-and-bloom': {
    gl: `float s=u.x/w+(fb(u*2.2)-.5)*.34-.5-.1*sin(t*.16),k=smoothstep(-.05,.05,s);
      vec2 g=u*3.,i=floor(g),f=fract(g)-.5;float cr=smoothstep(.09,.02,abs(fract(fb(u*3.4)*3.)-.5));
      vec3 dry=mix(vec3(.17,.13,.12),vec3(.27,.21,.17),n(u*3.))-cr*.12;
      vec2 o=(vec2(h(i),h(i+4.))-.5)*.5,p=f-o;float a=atan(p.y,p.x)*2.5+h(i)*6.,pt=length(p)*(1.35-.35*abs(cos(a)));
      vec3 lush=mix(vec3(.05,.15,.06),vec3(.12,.27,.1),n(u*4.));
      float fl=step(.4,h(i+8.));lush=mix(lush,vec3(.6,.24,.38),fl*smoothstep(.3,.22,pt));lush=mix(lush,vec3(.8,.62,.2),fl*smoothstep(.11,.05,length(p)));
      vec3 c=mix(dry,lush,k);c+=smoothstep(.07,.0,abs(s))*vec3(.16,.2,.06);
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 120, vy: -40, g: 70 },
  },
  // речь струится золотыми лентами и заплетает взгляд
  enthrall: {
    gl: `vec3 c=mix(vec3(.1,.05,.04),vec3(.19,.1,.06),fb(u*1.7));
      for(int i=0;i<3;i++){float q=float(i),f=u.x*1.35+q*2.1-t*.16,y=.5+.31*sin(f),tw=cos(f*1.5+q),d=abs(u.y-y),W=.035+.075*abs(tw);
      float b=smoothstep(W,W-.035,d);c=mix(c,vec3(.05,.02,.02),smoothstep(W+.07,W,d)*.55);
      c=mix(c,mix(vec3(.36,.18,.05),vec3(.8,.54,.17),smoothstep(-1.,1.,tw)),b);}
      return c;`,
    veil: .48, grain: { c: 8, f: 'dash', vx: 120, vy: -60, g: 40 },
  },
  // еловый лес в утренней дымке: туман ползёт понизу и прячет, кто прошёл
  'pass-without-trace': {
    gl: `vec3 c=mix(vec3(.4,.5,.48),vec3(.16,.25,.27),u.y);
      for(int i=0;i<2;i++){float q=float(i),z=1.25+q*.35,x=u.x*z+q*1.45+.3,id=floor(x),f=abs(fract(x)-.5),H=(1.08-q*.2)*(.78+.3*h(vec2(id,q)));
      float y=(H-u.y)/H,st=fract(y*3.2+.05),g=.4*(.25+y*.75)*(.42+.58*st)*step(0.,y);
      c=mix(c,mix(vec3(.13,.22,.21),vec3(.02,.07,.06),q),smoothstep(.02,-.05,f-g)*(.8+.2*q));}
      float m=fb(vec2(u.x*1.1+t*.06,u.y*2.6-t*.015));
      return mix(c,vec3(.42,.5,.48),smoothstep(.62,.05,u.y+m*.6-.1)*.8);`,
    veil: .44, grain: { c: 9, f: 'puff', vx: 90, vy: -10, g: -10 },
  },
  // земля встала шипами: каждый своего роста, медленно тянутся
  'spike-growth': {
    gl: `vec3 c=mix(vec3(.2,.15,.08),vec3(.04,.06,.05),u.y);
      for(int i=0;i<2;i++){float q=float(i),x=u.x*(1.5+q*.35)+q*1.9,id=floor(x),f=fract(x)-.5,r=h(vec2(id,q+2.));
      float H=(1.08-q*.34)*(.62+.38*r)+.04*sin(t*.4+r*20.),y=u.y/H,b=(r-.5)*.6*y*y,W=.36*(1.-y)*(1.-.35*y),d=abs(f-b)-W;
      float s=smoothstep(.03,-.03,d)*step(y,1.);
      c=mix(c,c*.35,smoothstep(.14,.0,d)*step(y,1.05)*.8);
      c=mix(c,mix(vec3(.14,.1,.05),vec3(.62,.52,.29),smoothstep(-.8,.9,-(f-b)/max(W,.02))*(.45+.55*y)),s);}
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 90, vy: -200, g: 420 },
  },
  // книга раскрыта: строки чужого знания проступают одна за другой
  'borrowed-knowledge': {
    gl: `float m=abs(u.x-w*.5),y=u.y+.1*smoothstep(.6,.0,m)-.03,L=y*4.4,i=floor(L),sd=step(w*.5,u.x);
      vec3 c=mix(vec3(.42,.33,.21),vec3(.13,.09,.06),smoothstep(.3,.0,m)*.9)+(n(u*6.)-.5)*.03;
      float x=u.x*2.6+i*1.7+sd*5.,wd=smoothstep(.0,.12,fract(x))*smoothstep(1.,.82,fract(x))*smoothstep(.14,.2,m)*smoothstep(w*.47,w*.43,m)*step(.5,i)*step(i,3.5);
      float ink=smoothstep(.34,.16,abs(fract(L)-.5))*wd,ph=.5+.5*cos(t*.42-i*1.1-sd*2.6);
      c=mix(c,mix(vec3(.16,.1,.06),vec3(.2,.62,.8),ph*ph),ink*.85);
      return c;`,
    veil: .48, grain: { c: 7, f: 'pane', vx: 90, vy: -90, g: 60 },
  },
  // ясное небо, по нему медленно идут облака, из которых ещё угадывается росчерк
  skywrite: {
    gl: `vec3 c=mix(vec3(.16,.35,.55),vec3(.05,.15,.36),u.y);
      float f=u.x*2.4-t*.05,y=.52+.17*sin(f)+.09*sin(f*2.+1.),d=abs(u.y-y)+(fb(u*vec2(3.,4.)-vec2(t*.05,0.))-.5)*.3;
      c=mix(c,vec3(.58,.68,.78),smoothstep(.17,.02,d)*.85);
      c=mix(c,vec3(.4,.52,.66),smoothstep(.52,.75,fb(u*vec2(1.2,2.8)-vec2(t*.03,3.)))*.5);
      return c;`,
    veil: .56, grain: { c: 9, f: 'puff', vx: 80, vy: -20, g: -10 },
  },
  // дубовая кора: глубокие борозды, по сторонам мох
  barkskin: {
    gl: `float s=.12*sin(u.y*3.+1.)+.5*(fb(u*vec2(1.4,1.1))-.5),x=(u.x+s)*4.2,i=floor(x),f=abs(fract(x)-.5);
      float y=u.y*(1.1+.5*h(vec2(i,1.)))+h(vec2(i,3.))*3.,g=smoothstep(.34,.48,f+.1*n(vec2(u.x*9.,u.y*5.))),j=smoothstep(.1,.02,abs(fract(y)-.5)+f*.12);
      vec3 c=mix(vec3(.2,.14,.08),vec3(.38,.28,.17),n(vec2(x*2.6,u.y*3.))*(1.-f));
      c*=1.-.78*max(g,j*.8);
      float m=smoothstep(.46,.72,fb(u*2.1+vec2(.03*sin(t*.25),5.))+(u.y-.5)*.3);
      return mix(c,vec3(.15,.27,.07)*(.6+.8*n(u*11.)),m*.8);`,
    veil: .46, grain: { c: 8, f: 'shard', vx: 90, vy: -130, g: 420 },
  },
  // железо, раскалённое докрасна: жар ходит под чёрной окалиной
  'heat-metal': {
    gl: `float q=fb(u*1.5+vec2(t*.05,-t*.03)),k=smoothstep(.22,.72,q+.16*sin(u.x*1.4-t*.21));
      vec3 c=mix(vec3(.16,.03,.02),vec3(.78,.25,.04),k);c=mix(c,vec3(.95,.55,.16),smoothstep(.74,1.05,k+q*.35)*.7);
      float s=smoothstep(.53,.6,fb(u*3.1+9.));c=mix(c,vec3(.1,.04,.035),s*.82);
      vec2 g=vec2(mod(u.x,w*.5)-w*.25,u.y-.5);float r=length(vec2(abs(g.x)-w*.17,abs(g.y)-.33));
      c=mix(c,c*.45,smoothstep(.09,.07,r));c+=smoothstep(.02,.0,abs(r-.08))*vec3(.25,.1,.03);
      return c;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: 80, vy: -170, g: -40 },
  },
  // яд стекает по невидимому куполу и внутрь не попадает
  'protection-from-poison': {
    gl: `vec2 p=vec2((u.x-w*.5)/(w*.5),u.y+.12);float R=length(p*vec2(.94,1.)),a=atan(p.x,p.y),o=smoothstep(.86,.92,R);
      vec3 c=mix(vec3(.05,.13,.14),vec3(.1,.24,.23),smoothstep(.95,.1,R));
      float x=a*5.,i=floor(x),f=fract(x)-.5,s=abs(a)-fract(t*.045+h(vec2(i,4.)))*1.6;
      float v=fb(vec2(a*3.,R*3.-t*.06));c=mix(c,mix(vec3(.12,.19,.03),vec3(.36,.46,.08),v),o);
      float dr=smoothstep(.16,.03,abs(R-.88)+.0)*smoothstep(.34,.0,abs(s))*smoothstep(.5,.2,abs(f));
      c=mix(c,vec3(.48,.6,.12),dr*.9);c+=smoothstep(.035,.0,abs(R-.85))*vec3(.3,.55,.5);
      return c;`,
    veil: .42, grain: { c: 8, f: 'ember', vx: 90, vy: -50, g: 200 },
  },
  // волна звука бьётся по краям, а к середине ложится в ровную черту
  silence: {
    gl: `float x=abs(u.x-w*.5)/(w*.5),k=smoothstep(.22,1.,x);vec3 c=mix(vec3(.05,.07,.1),vec3(.09,.13,.2),k);
      for(int i=0;i<3;i++){float q=float(i),y=.5+(q-1.)*.045+k*k*(.4-q*.1)*sin(x*(8.+q*2.)-t*(.4+.1*q)+q*1.4);
      c+=smoothstep(.075,.01,abs(u.y-y))*(.2+.1*q)*mix(vec3(.7,.78,.92),vec3(.4,.62,1.),k);}
      return c;`,
    veil: .4, grain: { c: 7, f: 'dash', vx: 40, vy: 10, g: 30 },
  },
  // смотришь глазом зверя: янтарная радужка, узкий зрачок неспешно ведёт
  'beast-sense': {
    gl: `vec2 p=vec2(u.x-w*.5-.16*sin(t*.31),u.y-.5-.03*sin(t*.23));float r=length(p),a=atan(p.y,p.x),e=.6-.42*pow(abs(u.x-w*.5)/(w*.5),2.);
      float f=n(vec2(a*9.,r*2.5))*.6+n(vec2(a*21.,r*5.))*.4;
      vec3 c=mix(vec3(.75,.47,.1),vec3(.24,.24,.05),smoothstep(.12,.62,r))*(.55+.65*f);
      c=mix(c,vec3(.12,.07,.03),smoothstep(.58,.72,r));
      c=mix(c,vec3(.02,.015,.01),smoothstep(.03,-.03,abs(p.x)-(.1+.02*sin(t*.4))*sqrt(max(0.,1.-p.y*p.y*5.))));
      vec3 fur=mix(vec3(.1,.065,.04),vec3(.24,.16,.09),n(vec2(u.x*16.+u.y*4.,u.y*3.)));
      return mix(c,fur,smoothstep(-.02,.05,abs(u.y-.5)-e));`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 90, vy: 30, g: 60 },
  },
  // тёплый огонёк бродит в листве, и под ним листья светятся насквозь
  'healing-spirit': {
    gl: `vec2 o=vec2(w*(.5+.36*sin(t*.23)),.5+.24*sin(t*.37+1.));float d=length(u-o),L=exp(-d*2.6);
      vec3 c=vec3(.03,.07,.04);
      for(int i=0;i<2;i++){float q=float(i);vec2 g=u*(1.7+q*.6)+q*3.3+vec2(.03*sin(t*.3+q),0.),k=floor(g),f=fract(g)-.5;float a=h(k+q)*6.28;
      f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float W=.27*(1.-4.*f.x*f.x*1.05),lf=smoothstep(.02,-.03,abs(f.y)-W),v=smoothstep(.03,.008,abs(f.y))+.5*smoothstep(.03,.01,abs(fract(f.x*7.-abs(f.y)*6.)-.5)*.14);
      c=mix(c,mix(vec3(.05,.15,.07),vec3(.36,.6,.18),L)*(1.+.35*v),lf*.95);}
      c=mix(c,vec3(.72,.66,.3),smoothstep(.17,.0,d)*.8);
      return c;`,
    veil: .44, grain: { c: 9, f: 'puff', vx: 60, vy: -90, g: -40 },
  },
  // призрачная шкура: полосы ходят от дыхания, бок поднимается и опускается
  'summon-beast': {
    gl: `float b=.05*sin(t*.55),x=u.x*(1.+b)+.1*sin(u.y*4.),s=x*2.6+(fb(vec2(u.x*1.6,u.y*1.2))-.5)*1.5,y=abs(u.y-.42);
      float st=smoothstep(.14+.5*y,.02+.34*y,abs(fract(s)-.5)),hair=n(vec2(u.x*20.+u.y*8.,u.y*3.5));
      vec3 c=mix(vec3(.1,.27,.25),vec3(.3,.52,.44),hair*.6+.4*smoothstep(.0,1.,u.y+b*2.));
      c=mix(c,vec3(.03,.1,.12),st*.85);
      return c*(.72+.3*smoothstep(.62,.0,y));`,
    veil: .46, grain: { c: 9, f: 'dash', vx: 130, vy: -40, g: 40 },
  },
  // чужая кожа: чешуйки переворачиваются волной и меняют цвет
  'alter-self': {
    gl: `vec2 g=vec2(u.x*3.1,u.y*3.6);float best=0.;vec3 c=vec3(.05,.07,.08);
      for(int j=2;j>=0;j--){float r=floor(g.y)+float(j)-1.,x=g.x+mod(r,2.)*.5,i=floor(x);vec2 p=vec2(fract(x)-.5,g.y-r-.35);
      float d=length(p*vec2(1.5,.82)),k=smoothstep(.78,.7,d)*step(p.y,.75),ph=.5+.5*sin(t*.4-(i-mod(r,2.)*.5)*.75+r*.5);
      vec3 s=mix(vec3(.1,.3,.34),vec3(.46,.27,.3),smoothstep(.2,.8,ph))*(.6+.55*smoothstep(.5,-.6,p.y))*(.85+.3*h(vec2(i,r)));
      s+=smoothstep(.09,.0,abs(d-.66))*vec3(.14,.16,.15);c=mix(c,s*smoothstep(.98,.6,d+.0),k);}
      return c;`,
    veil: .44, grain: { c: 9, f: 'pane', vx: 100, vy: -70, g: 160 },
  },
  // тело двоится: четыре одинаковых контура не могут сойтись
  blur: {
    gl: `vec3 c=mix(vec3(.05,.06,.11),vec3(.1,.11,.19),fb(u*1.4));
      for(int i=0;i<4;i++){float q=float(i)-1.5,sx=q*.2+.13*sin(t*.47+q*2.);vec2 p=vec2(u.x-w*.5-sx,u.y);
      float H=length((p-vec2(0.,.74))*vec2(1.12,1.))-.17,B=max(length((p-vec2(0.,.06))*vec2(.9,1.))-.46,-p.y-.2),d=min(H,B);
      c+=smoothstep(.045,.0,abs(d))*mix(vec3(.24,.42,.7),vec3(.6,.36,.66),.5+q/3.)*.75;c+=smoothstep(.02,-.05,d)*vec3(.045,.05,.085);}
      return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 140, vy: 0, g: 0 },
  },
  // пруд на закате: длинная рябь ложится, круг расходится и гаснет
  'calm-emotions': {
    gl: `float y=u.y,z=1./(1.15-y*.7),r=n(vec2(u.x*1.3+t*.04,y*8.*z-t*.05)),s=smoothstep(.35,.8,r);
      vec3 c=mix(vec3(.1,.16,.3),vec3(.42,.3,.38),smoothstep(.1,1.,y));c=mix(c,vec3(.2,.27,.42),s*.5);
      float m=smoothstep(.24,.05,abs(u.x-w*.68+.07*sin(y*17.-t*.35))/(.5+.7*(1.-y)));c+=m*vec3(.3,.22,.12)*(.55+.45*s);
      vec2 p=(u-vec2(w*.3,.42))*vec2(1.,2.1);float d=length(p),k=fract(t*.05)*1.7;c+=smoothstep(.09,.0,abs(d-k))*(1.-k/1.7)*vec3(.24,.25,.28);
      return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: 50, vy: -20, g: -10 },
  },
  // пасть дракона изнутри: зубы сверху и снизу, в глотке тлеет и дышит жар
  'dragons-breath': {
    gl: `float g=fb(vec2(u.x*1.5,u.y*1.8-t*.1)),d=length((u-vec2(w*.5,.48))*vec2(.62,1.25)),br=.5+.5*sin(t*.5);
      vec3 c=mix(vec3(.95,.52,.12),vec3(.34,.05,.03),smoothstep(.04,.62+.1*br,d+g*.35-.1));c=mix(c,vec3(.09,.015,.02),smoothstep(.45,.95,d+g*.2));
      for(int i=0;i<2;i++){float q=float(i),y=q>.5?1.-u.y:u.y,x=u.x*1.9+q*.47,id=floor(x),f=fract(x)-.5,r=h(vec2(id,q+5.)),H=.2+.2*r,k=y/H,W=.36*(1.-k)*(1.+.3*k);
      float s=smoothstep(.04,-.02,abs(f-(r-.5)*.3*k)-W)*step(k,1.);c=mix(c,mix(vec3(.5,.4,.28),vec3(.22,.13,.09),smoothstep(-.2,.25,f)),s);}
      return c;`,
    veil: .46, grain: { c: 9, f: 'ember', vx: 220, vy: -30, g: -20 },
  },
  // плитка в плитке: рамки разного роста, одна в другой, дышат то больше, то меньше
  'enlarge-reduce': {
    gl: `vec2 p=abs(u-vec2(w*.5,.5))/vec2(w*.5,.5);p=p*p*p*p;float d=pow(p.x+p.y,.25),q=(d*1.5+.32*sin(t*.16))*1.35;
      float a=.5-.5*cos(q*6.283);vec3 c=mix(vec3(.05,.13,.17),vec3(.23,.14,.07),smoothstep(.2,.8,a));
      c+=smoothstep(.55,1.,sin(q*12.566+.4)*.5+.5)*mix(vec3(.12,.26,.28),vec3(.34,.21,.07),a);
      return c*(.7+.4*d);`,
    veil: .42, grain: { c: 8, f: 'pane', vx: 120, vy: -60, g: 60 },
  },
  // кривой клинок из пламени лежит вдоль плитки: языки бегут от рукояти к острию
  'flame-blade': {
    gl: `float x=u.x/w,m=.3+.34*x*x+.05*sin(x*5.),y=u.y-m,W=.2*smoothstep(1.06,.5,x)*smoothstep(-.12,.1,x);
      float f=fb(vec2(u.x*2.3-t*1.1,u.y*3.4-t*.3)),d=abs(y)-W+(f-.5)*(.2+.34*smoothstep(-.05,.3,y));
      vec3 c=mix(vec3(.1,.025,.03),vec3(.2,.06,.04),f);
      c=mix(c,vec3(.72,.2,.04),smoothstep(.1,-.02,d));c=mix(c,vec3(.86,.45,.1),smoothstep(.0,-.1,d));c=mix(c,vec3(.95,.72,.34),smoothstep(-.08,-.19,d));
      return c;`,
    veil: .5, fast: true, grain: { c: 9, f: 'ember', vx: 190, vy: -90, g: -40 },
  },
  // бок огненного шара: корка катится мимо, в разломах светится жар
  'flaming-sphere': {
    gl: `vec2 p=(u-vec2(w*.5,.42))/vec2(w*.56,.72);float r2=dot(p,p),z=sqrt(max(.02,1.-r2));vec2 s=p/(z+.55)*1.7+vec2(-t*.42,0.);
      float a=fb(s*1.7),b=abs(fb(s*2.3+4.)-.48),cr=smoothstep(.09,.01,b);
      vec3 c=mix(vec3(.24,.055,.025),vec3(.52,.15,.04),a);c=mix(c,vec3(1.,.62,.18),cr*.85);c*=.5+.6*z;
      float f=fb(vec2(u.x*2.2,u.y*2.4-t*.8)),e=smoothstep(.86,1.06,r2);
      return mix(c,mix(vec3(.12,.02,.02),vec3(.85,.36,.07),smoothstep(.42,.72,f+.1)),e);`,
    veil: .46, fast: true, grain: { c: 9, f: 'ember', vx: -150, vy: -90, g: 60 },
  },
  // земля осталась внизу: камешки висят и покачиваются, дымка уходит под ними
  levitate: {
    gl: `vec3 c=mix(vec3(.26,.32,.42),vec3(.08,.11,.22),smoothstep(.0,.9,u.y));
      c=mix(c,vec3(.44,.5,.57),smoothstep(.55,.0,u.y+(fb(vec2(u.x*1.5+t*.04,u.y*2.+t*.03))-.5)*.6)*.6);
      for(int i=0;i<6;i++){float q=float(i),r=h(vec2(q,2.));vec2 o=vec2(w*(q+.5)/6.+.1*(r-.5),.3+.5*h(vec2(q,7.))+.05*sin(t*(.4+.2*r)+q*2.));vec2 p=u-o;float a=.3*sin(t*.2+q)+q;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
      float R=.09+.07*r,d=max(max(abs(p.x)*.8,abs(p.y)*1.15),abs(p.x+p.y)*.74)-R;
      c=mix(c,mix(vec3(.13,.12,.14),vec3(.47,.43,.4),smoothstep(-R,R,(u-o).y-(u-o).x*.5)),smoothstep(.025,-.01,d));}
      return c;`,
    veil: .46, grain: { c: 9, f: 'shard', vx: 30, vy: -70, g: -30 },
  },
  // глиняный кулак сжат: четыре пальца легли поперёк и медленно стискивают
  'maximilians-earthen-grasp': {
    gl: `float q=.5+.5*sin(t*.35),x=u.x/w*4.,i=floor(x),f=fract(x)-.5,H=.14+.07*h(vec2(i,1.))+.035*q+(i>2.5?.09:0.);
      vec2 p=vec2(f*w*.25,u.y);float R=w*.112,d=max(abs(p.x)-R,H-p.y);vec2 e=vec2(p.x,p.y-H-R*.9);if(e.y<0.)d=length(vec2(e.x,e.y*1.1))-R;
      float cl=fb(u*3.6);vec3 pal=mix(vec3(.17,.13,.09),vec3(.27,.21,.15),cl);
      vec3 c=mix(vec3(.62,.51,.37),vec3(.25,.19,.13),smoothstep(-.8,.9,p.x/R))*(.72+.42*cl);
      float kn=smoothstep(.035,.0,abs(u.y-.62-.05*cos(f*5.)-.02*i)-.004)+smoothstep(.03,.0,abs(u.y-.86-.04*cos(f*5.)));c*=1.-.5*kn;
      c=mix(c,vec3(.68,.6,.45),smoothstep(.02,-.02,length(e*vec2(1.5,1.1)+vec2(0.,.02))-R*.55)*.7);
      return mix(pal,mix(c,vec3(.08,.06,.04),smoothstep(-.035,.0,d)),smoothstep(.02,-.01,d));`,
    veil: .5, grain: { c: 9, f: 'shard', vx: 70, vy: -120, g: 420 },
  },
};
