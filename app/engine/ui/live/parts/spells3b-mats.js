// МАТЕРИАЛЫ ПЛИТОК, ЗАКЛИНАНИЯ 3 КРУГА, ПОЛОВИНА ВТОРАЯ (заход 2, порция 3.16). Устройство и правила: ../glass-mats.js.
// Каждый материал продолжает сцену своего заклинания (сценарии в spells3b.js): что было на листе, то и живёт под стеклом.

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** @type {Record<string, Mat>} */
export const MATS = {
  // густое время: янтарно-лиловый сироп медленно складывается слоями
  slow: {
    gl: `float s=t*.05;vec2 p=u*vec2(1.,1.5);float a=fb(p*1.3+vec2(s,-s)),b=fb(p*1.1+a*1.7+vec2(-s*.7,s*.5)),f=.5+.5*sin((b*3.2+u.y*1.1)*6.2832*.9);
      vec3 c=mix(vec3(.13,.08,.26),vec3(.44,.3,.6),smoothstep(.1,.9,f));c=mix(c,vec3(.92,.62,.32),smoothstep(.72,1.,f)*(.35+.6*a));return c*(.72+.5*b);`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 24, vy: 14, g: 60 },
  },
  // жилы, по которым бусинами идёт чужая кровь
  'vampiric-touch': {
    gl: `vec3 c=mix(vec3(.09,.01,.03),vec3(.26,.04,.08),fb(u*2.2));
      for(int i=0;i<4;i++){float q=float(i),y=.14+.24*q+.09*sin(u.x*(1.5+.4*q)+q*2.4)+.03*sin(u.x*5.+q),v=fract(u.x*.42+t*(.12+.02*q)+q*.37),b=exp(-pow((v-.5)*5.4,2.)),W=.022+.05*b,d=abs(u.y-y);
      c=mix(c,mix(vec3(.45,.05,.1),vec3(.86,.18,.2),b),smoothstep(W+.02,W-.015,d));c+=smoothstep(.03,.0,abs(u.y-y-W*.4))*b*vec3(.5,.26,.22);}
      return c;`,
    veil: .46, grain: { c: 7, f: 'ember', vx: -90, vy: 40, g: 160 },
  },
  // мешковина куклы, в ней три булавки, и нитки вокруг них стянуты
  'bestow-curse': {
    gl: `vec2 o=u;float P=0.;for(int i=0;i<3;i++){float q=float(i);vec2 a=vec2(w*(.2+.31*q),.34+.26*mod(q,2.)),d=u-a;float k=exp(-dot(d,d)*26.)*(.8+.2*sin(t*.9+q*2.));o-=d*k*.5;P=max(P,k);}
      vec2 g=o*vec2(15.,15.);float A=.5+.5*sin(g.x*3.1416),B=.5+.5*sin(g.y*3.1416),z=step(.5,fract((floor(g.x)+floor(g.y))*.5));vec3 c=mix(vec3(.2,.13,.07),vec3(.62,.46,.26),mix(A,B,z)*.75+.25*fb(u*4.));
      c=mix(c,vec3(.24,.08,.36),smoothstep(.2,1.,P)*.85);
      for(int i=0;i<3;i++){float q=float(i);vec2 p=u-vec2(w*(.2+.31*q),.34+.26*mod(q,2.));float a=.9-.5*q;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;float s=smoothstep(.018,.004,abs(p.x))*step(0.,p.y)*step(p.y,.36);c=mix(c,vec3(.8,.84,.92),s);c=mix(c,vec3(.72,.42,1.),smoothstep(.06,.045,length(p-vec2(0.,.38))));}
      return c;`,
    veil: .46, grain: { c: 8, f: 'dash', vx: 70, vy: -50, g: 320 },
  },
  // грозовая туча: клубы ворочаются, глубоко внутри медленно светает и гаснет
  'call-lightning': {
    gl: `vec2 p=u*vec2(1.,1.5)+vec2(t*.05,0.);float a=fb(p*1.5+.7*fb(p*2.6-t*.03)),b=fb(p*3.+4.);vec3 c=mix(vec3(.05,.06,.12),vec3(.34,.39,.52),smoothstep(.25,.8,a*.8+b*.3));
      for(int i=0;i<2;i++){float q=float(i),k=.5+.5*sin(t*.5+q*2.7);vec2 o=vec2(w*(.28+.44*q)+.2*sin(t*.13+q*3.),.45);c+=exp(-dot(u-o,u-o)*5.)*k*k*(.3+a)*vec3(.4,.56,.95);}
      return c*mix(.75,1.1,u.y);`,
    veil: .46, calm: true, grain: { c: 9, f: 'puff', vx: 130, vy: -20, g: 60 },
  },
  // молния, которую держат на месте: ствол гудит, ветки шарят вокруг
  'lightning-arrow': {
    gl: `float s=floor(t*11.),f=fract(t*11.),A=n(vec2(u.x*5.,s))-.5,B=n(vec2(u.x*5.,s+1.))-.5,y=.5+mix(A,B,f)*.3,d=abs(u.y-y);vec3 c=mix(vec3(.03,.05,.14),vec3(.08,.13,.32),fb(u*2.+t*.1));
      c+=exp(-d*9.)*vec3(.2,.36,.85)+smoothstep(.045,.0,d)*vec3(.55,.68,.8);
      float A2=n(vec2(u.x*7.+9.,s*1.3))-.5,B2=n(vec2(u.x*7.+9.,s*1.3+1.3))-.5,e=abs(u.y-.5-mix(A2,B2,f)*.95);c+=smoothstep(.03,.0,e)*vec3(.2,.32,.6)*smoothstep(.3,.8,n(vec2(u.x*2.-t*2.,4.)));
      return c;`,
    veil: .46, fast: true, grain: { c: 7, f: 'dash', vx: 380, vy: 0, g: 0 },
  },
  // темно, как в затмение, и только прорезь клинка светит
  'blinding-smite': {
    gl: `vec2 p=u-vec2(w*.5,.5);float x=p.x/(w*.46),W=.075*(1.-x*x)*(1.+.12*sin(t*.8)),d=abs(p.y)-max(W,0.);vec3 c=mix(vec3(.025,.02,.05),vec3(.07,.055,.1),fb(u*2.));
      float r=fb(vec2(p.x*3.+t*.05,t*.1)),g=exp(-max(d,0.)*(5.+4.*r))*smoothstep(1.35,.4,abs(x));c+=g*vec3(.72,.55,.26)*(.75+.12*sin(t*.8));
      return mix(c,vec3(.86,.78,.56),smoothstep(.03,-.03,d)*step(abs(x),1.));`,
    veil: .6, grain: { c: 7, f: 'ember', vx: 0, vy: -130, g: 20 },
  },
  // песок течёт стеной: струи и редкие тёмные прожилки
  'wall-of-sand': {
    gl: `vec2 p=vec2(u.x*1.1-t*.55,u.y*3.4+u.x*.35);float a=fb(p*1.4),b=n(vec2(u.x*3.-t*1.6,u.y*17.)),g=h(floor(vec2(u.x*46.-t*30.,u.y*46.)));vec3 c=mix(vec3(.36,.24,.13),vec3(.86,.67,.4),smoothstep(.2,.8,a*.75+b*.35));
      c*=.88+.2*b;c+=(g-.5)*.05;return c*mix(.7,1.06,smoothstep(0.,.7,u.y));`,
    veil: .5, calm: true, fast: true, grain: { c: 5, f: 'puff', vx: 260, vy: 20, g: 120 },
  },
  // клинок, по которому разом текут все пять стихий
  'elemental-weapon': {
    gl: `float e=(u.y-.5)/(.25*smoothstep(w,w*.84,u.x)+.001);vec3 c=mix(vec3(.05,.06,.09),vec3(.12,.13,.18),fb(u*2.));float m=smoothstep(1.03,.95,abs(e));
      float q=u.x*.17-t*.05+.24*fb(vec2(u.x*2.-t*.2,u.y*3.)),z=fract(q)*5.;vec3 A=vec3(.95,.42,.12),B=vec3(.42,.72,.98),C=vec3(.55,.8,.18),D=vec3(.46,.42,.98),E=vec3(.74,.78,.86);
      vec3 k=mix(A,B,smoothstep(.55,1.45,z));k=mix(k,C,smoothstep(1.55,2.45,z));k=mix(k,D,smoothstep(2.55,3.45,z));k=mix(k,E,smoothstep(3.3,4.,z));k=mix(k,A,smoothstep(4.3,5.,z));
      vec3 s=mix(k*.55,k*1.02,smoothstep(-.7,.7,e))*(.75+.4*n(vec2(u.x*6.-t*.8,u.y*9.)));s+=smoothstep(.1,.0,abs(e))*.16;return mix(c,s,m);`,
    veil: .53, grain: { c: 7, f: 'shard', vx: 220, vy: -60, g: 60 },
  },
  // стражи плывут по кругу: крылатые силуэты из золота и сумрака
  'spirit-guardians': {
    gl: `vec3 c=mix(vec3(.13,.08,.05),vec3(.36,.26,.12),fb(u*1.5+vec2(t*.03,0.)));
      for(int i=0;i<4;i++){float q=float(i),X=mod(u.x-t*.05-q*.9,3.6)-1.8+0.,y=.52+.13*sin(t*.25+q*2.),f=sin(t*.6+q*1.9);vec2 p=vec2(X,u.y-y);float b=length(p*vec2(1.5,.95)-vec2(-.05,-.08))-.12,hd=length(p-vec2(.03,.12))-.07;
      float a=abs(p.x),W=max(abs(p.y-.05-a*(.55+.35*f)+a*a*.7)-.1*smoothstep(.55,.08,a),a-.46);float d=min(min(b,hd),W);c=mix(c,mix(vec3(.74,.52,.2),vec3(.88,.76,.48),clamp(.4+p.y*2.2,0.,1.)),smoothstep(.04,-.04,d));c+=exp(-max(d,0.)*9.)*vec3(.2,.13,.04);}
      return c;`,
    veil: .58, grain: { c: 7, f: 'ember', vx: 160, vy: -90, g: 40 },
  },
  // саван: прозрачные складки ходят волной, в них проступают лица
  'spirit-shroud': {
    gl: `float s=u.x*2.6+.7*sin(u.y*3.+t*.32)+t*.2,f=.5+.5*sin(s*2.2);vec3 c=mix(vec3(.05,.09,.13),vec3(.36,.56,.62),f*f*(.45+.55*u.y));c+=smoothstep(.86,1.,f)*vec3(.2,.26,.27);
      for(int i=0;i<3;i++){float q=float(i),v=.5+.5*sin(t*.42+q*2.1);vec2 p=u-vec2(w*(.2+.3*q)+.08*sin(t*.25+q*2.),.5+.05*sin(t*.4+q));float hd=length(p*vec2(1.25,.9))-.24,e=min(length((p-vec2(-.085,.05))*vec2(1.4,.9))-.045,length((p-vec2(.085,.05))*vec2(1.4,.9))-.045),m=length((p-vec2(0.,-.12))*vec2(1.5,.8))-.05;
      c=mix(c,vec3(.72,.9,.9),smoothstep(.05,-.06,hd)*v*.62);c=mix(c,vec3(.04,.1,.13),smoothstep(.02,-.015,min(e,m))*v);}
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: -120, vy: -40, g: -20 },
  },
  // раскалённая щель, и из неё неспешно моргают чужие глаза
  'summon-lesser-demons': {
    gl: `float y=.5+.1*sin(u.x*3.)+.05*n(vec2(u.x*7.,2.)),W=.1+.03*sin(t*.4)+.05*n(vec2(u.x*9.,5.)),d=abs(u.y-y)-W;float r=fb(u*vec2(3.,4.));vec3 c=mix(vec3(.1,.03,.03),vec3(.3,.11,.08),r);c+=exp(-max(d,0.)*8.)*vec3(.5,.13,.02);
      c=mix(c,mix(vec3(.95,.34,.08),vec3(1.,.74,.26),fb(vec2(u.x*3.+t*.08,u.y*4.-t*.12))),smoothstep(.015,-.03,d));
      for(int i=0;i<3;i++){float q=float(i),k=smoothstep(-1.,.1,sin(t*.32+q*2.2));vec2 p=u-vec2(w*(.18+.32*q),y);for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 e=p-vec2(s*.085,.02);float a=length(e*vec2(1.,1.6+3.*(1.-k)))-.055;c=mix(c,vec3(.16,.02,.03),smoothstep(.03,.0,a-.02));c=mix(c,vec3(1.,.9,.4),smoothstep(.01,-.01,a));c=mix(c,vec3(.1,.0,.02),smoothstep(.02,.005,abs(e.x+.015*sin(t*.3)))*step(a,0.));}}
      return c;`,
    veil: .5, grain: { c: 9, f: 'ember', vx: 60, vy: -160, g: 60 },
  },
  // лиловый дым стоит тенью, и у тени есть глаза
  'summon-shadowspawn': {
    gl: `float a=fb(vec2(u.x*1.7,u.y*1.5-t*.1)+.6*fb(u*2.4+vec2(0.,-t*.07)));vec3 c=mix(vec3(.03,.02,.06),vec3(.32,.2,.46),smoothstep(.3,.8,a));
      vec2 p=u-vec2(w*.5+.12*sin(t*.23),.0);float x=abs(p.x),H=.94-1.35*x*x-.5*smoothstep(.12,.34,x)*.7;float m=smoothstep(.12,-.06,p.y-H+.14*(a-.5));c=mix(c,vec3(.035,.02,.06),m*.92);c+=smoothstep(.09,.0,abs(p.y-H+.14*(a-.5)))*vec3(.16,.1,.24);
      float b=smoothstep(-.96,-.8,sin(t*.5));for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 e=p-vec2(s*.085,.7);e.y+=s*e.x*.4;float d=length(e*vec2(1.,1.9/max(b,.12)));c+=exp(-d*20.)*vec3(.75,.24,.5);c=mix(c,vec3(1.,.72,.85),smoothstep(.055,.03,d)*b);}
      return c;`,
    veil: .42, grain: { c: 9, f: 'puff', vx: 40, vy: 80, g: -50 },
  },
  // рёбра, а под ними бродит мертвенный свет
  'summon-undead': {
    gl: `float L=.5+.5*sin(t*.45);vec2 o=vec2(w*(.5+.24*sin(t*.21)),.5);vec3 c=vec3(.03,.05,.05)+exp(-dot(u-o,u-o)*4.)*vec3(.12,.5,.36)*(.65+.3*L);float S=abs(u.y-.5);
      float sp=smoothstep(.085,.05,S+.03*step(.5,fract(u.x*4.4)));float x=u.x-.22*S*S*2.-.0,k=abs(fract(x*2.2)-.5)/2.2,W=.062*(1.-.45*S);float b=smoothstep(W+.012,W-.012,k)*step(S,.47);
      vec3 B=mix(vec3(.4,.35,.26),vec3(.9,.85,.7),smoothstep(W,.0,k)*.75+.2*fb(u*6.));c*=1.-.6*smoothstep(W+.07,W,k);c=mix(c,B,max(b,sp));return c;`,
    veil: .5, grain: { c: 8, f: 'shard', vx: 60, vy: 30, g: 420 },
  },
  // пять огоньков для пяти вопросов, над каждым ниточка дыма
  'speak-with-dead': {
    gl: `vec3 c=mix(vec3(.03,.05,.05),vec3(.08,.13,.12),fb(u*1.8));
      for(int i=0;i<5;i++){float q=float(i),x=u.x-w*(.1+.2*q),y=u.y-.3-.05*mod(q,2.),s=.018*sin(t*1.1+q*2.+y*5.);vec2 p=vec2(x-s*max(y,0.)*6.,y);float a=.86+.14*sin(t*1.3+q*1.7),W=.075*a*sqrt(clamp(1.-p.y/(.36*a),0.,1.))*smoothstep(-.07,.05,p.y);
      float f=smoothstep(.014,-.014,abs(p.x)-W)*step(-.07,p.y);c+=exp(-length(p-vec2(0.,.08))*5.)*vec3(.08,.32,.22)*a;c=mix(c,mix(vec3(.3,.86,.6),vec3(.9,1.,.88),smoothstep(W,0.,abs(p.x)*1.5)),f);
      float k=max(p.y-.34,0.);c+=smoothstep(.05,.0,abs(x-.05*sin(k*9.-t*.7+q)*smoothstep(0.,.2,k)))*step(.001,k)*.09;c=mix(c,vec3(.72,.68,.56),smoothstep(.052,.04,abs(x))*step(y,-.05));}
      return c;`,
    veil: .46, grain: { c: 7, f: 'puff', vx: 20, vy: 120, g: -60 },
  },
  // дружеский шнурок: рыжая и бирюзовая пряди переплетены и чуть дышат
  'fast-friends': {
    gl: `vec3 c=mix(vec3(.09,.06,.09),vec3(.18,.12,.16),fb(u*2.));float B=1.+.05*sin(t*.4);
      for(int k=0;k<2;k++){for(int i=0;i<3;i++){float q=float(i),A=u.x*4.4*B-t*.1+q*2.0944,z=cos(A),y=.5+.27*sin(A),W=.105+.02*z;if((k==0)==(z>0.))continue;float d=abs(u.y-y)/sqrt(1.+1.3*z*z*.8);vec3 K=q<.5?vec3(.95,.55,.26):q<1.5?vec3(.32,.76,.72):vec3(.94,.82,.6);
      float s=.5+.5*sin((u.x*3.+(u.y-y)*7.)*7.);c=mix(c,K*(.42+.34*s+.24*smoothstep(-1.,1.,z)),smoothstep(W+.015,W-.015,d));c*=1.-.55*smoothstep(.03,.0,abs(d-W-.015));}}
      return c;`,
    veil: .5, grain: { c: 7, f: 'dash', vx: 130, vy: -110, g: 160 },
  },
  // светлячки вьются вокруг тёплой середины
  'aura-of-vitality': {
    gl: `vec2 o=vec2(w*.5,.5);float d=length((u-o)*vec2(.55,1.));vec3 c=mix(vec3(.3,.36,.1),vec3(.05,.14,.07),smoothstep(.0,.75,d+.2*fb(u*2.+t*.04)));c+=exp(-d*4.)*(.2+.07*sin(t*.7))*vec3(.9,.95,.4);
      for(int i=0;i<9;i++){float q=float(i),a=q*2.4+t*(.09+.02*mod(q,3.)),R=.2+.09*q;vec2 p=u-o-vec2(cos(a)*R*1.25,sin(a)*R*.5+.04*sin(t*.5+q*2.));float l=length(p),k=.75+.25*sin(t*.7+q*2.3);c+=exp(-l*14.)*k*vec3(.46,.68,.2)+smoothstep(.035,.01,l)*k*vec3(.55,.5,.3);}
      return c;`,
    veil: .48, calm: true, grain: { c: 7, f: 'ember', vx: 60, vy: -120, g: -40 },
  },
  // ночное море, и по нему неспешно ходит луч маяка
  'beacon-of-hope': {
    gl: `float H=.36;vec2 o=vec2(w*.17,.72);float a=atan(u.y-o.y,u.x-o.x),A=.34*sin(t*.33)-.1,d=length(u-o),b=exp(-pow((a-A)*(4.2),2.))*smoothstep(0.,.12,d)*exp(-d*.42)*step(o.x-.02,u.x);
      vec3 c=mix(vec3(.05,.08,.19),vec3(.1,.13,.28),u.y);if(u.y<H){float r=n(vec2(u.x*3.,(H-u.y)*30.-t*.5));c=mix(vec3(.03,.08,.16),vec3(.1,.24,.34),r);b*=.5+.9*r;}c+=b*vec3(.86,.72,.38);
      float s=smoothstep(.085,.07,abs(u.x-o.x)+.05*(u.y-.4))*step(u.y,o.y-.05)*step(H-.08,u.y);c=mix(c,mix(vec3(.72,.68,.62),vec3(.7,.24,.2),step(.5,fract(u.y*5.))),s);c+=exp(-d*9.)*vec3(1.,.84,.46);return c;`,
    veil: .46, grain: { c: 7, f: 'ember', vx: 180, vy: -60, g: 20 },
  },
  // плащ крестоносца: алые складки и золотая кайма, ткань тяжело ходит на ветру
  'crusaders-mantle': {
    gl: `float s=u.x*3.4+.5*sin(u.y*2.6+t*.5)+.22*sin(u.x*1.7-t*.36),f=.5+.5*sin(s*2.6),b=.17+.03*sin(s*2.6+1.);vec3 c=mix(vec3(.26,.03,.07),vec3(.78,.16,.2),f*.8+.2*u.y);c*=.8+.28*fb(u*5.);
      float e=u.y-b;vec3 G=mix(vec3(.5,.32,.08),vec3(.98,.8,.4),f);c=mix(c,G,smoothstep(.1,.08,abs(e)));c*=1.-.5*smoothstep(.02,.0,abs(abs(e)-.1));c=mix(c,vec3(.42,.24,.06),smoothstep(.02,.008,abs(abs(fract(s*1.2)-.5)*.13-abs(e)))*step(abs(e),.075));return c;`,
    veil: .5, grain: { c: 8, f: 'pane', vx: 110, vy: 50, g: 200 },
  },
  // график роста: столбики поднимаются один за другим, и стрелка лезет вверх
  'motivational-speech': {
    gl: `vec3 c=mix(vec3(.07,.09,.14),vec3(.13,.17,.24),u.y);c+=smoothstep(.02,.0,abs(fract(u.y*4.)-.5)*.25)*.05+smoothstep(.02,.0,abs(fract(u.x*3.)-.5)*.33)*.04;float g=u.x/w;
      float i=floor(g*7.),f=fract(g*7.)-.5,H=.16+.09*i+.05*sin(t*.5-i*.7);c=mix(c,mix(vec3(.5,.32,.08),vec3(.95,.72,.28),u.y/H),smoothstep(.34,.3,abs(f))*smoothstep(H+.01,H-.01,u.y));
      float y=.26+.56*g+.055*sin(g*15.+t*.35),d=abs(u.y-y)*.85;c=mix(c,vec3(.14,.08,.02),smoothstep(.075,.05,d)*step(g,.93));c=mix(c,vec3(1.,.9,.56),smoothstep(.045,.025,d)*step(g,.93));
      vec2 p=u-vec2(w*.93,.26+.52+.055*sin(13.95+t*.35));float a=max(abs(p.y-p.x*.35)*1.1+p.x*.9,-p.x-.13)-.09;return mix(c,vec3(1.,.9,.56),smoothstep(.015,-.015,a));`,
    veil: .55, calm: true, grain: { c: 7, f: 'pane', vx: 150, vy: -170, g: 60 },
  },
  // сжатая пружина: витки дрожат от того, что в них накопилось
  'motivational-speech-anger': {
    gl: `float z=1.+.035*sin(t*.6),q=u.x*3.6*z,V=fract(q)-.5,y=(u.y-.5)*2.3;vec3 c=mix(vec3(.12,.03,.03),vec3(.34,.09,.05),fb(u*2.+vec2(0.,-t*.15)));c+=exp(-abs(u.y-.5)*3.)*(.13+.05*sin(t*1.3))*vec3(1.,.4,.12);
      float bk=abs(V+.24*y)-.09,fr=abs(V-.24*y)-.13;float m=step(abs(y),1.);c=mix(c,vec3(.34,.24,.16)*(1.-.4*abs(y)),smoothstep(.03,-.02,bk)*m);c=mix(c,vec3(.08,.03,.03),smoothstep(.07,.0,fr)*m*.8);
      vec3 M=mix(vec3(.55,.4,.24),vec3(1.,.86,.56),smoothstep(.1,-.1,abs(V-.24*y+.04)-.05));c=mix(c,M*(1.-.35*y*y),smoothstep(.03,-.03,fr)*m);return c;`,
    veil: .5, grain: { c: 7, f: 'ember', vx: 0, vy: -240, g: 200 },
  },
  // знак вырезан в камне и спрятан: канавки тихо светлеют и снова темны
  'glyph-of-warding': {
    gl: `float r=fb(u*3.),B=.5+.5*sin(t*.55);vec3 c=mix(vec3(.13,.13,.17),vec3(.36,.36,.42),r);float D=9.;
      for(int i=0;i<3;i++){float q=float(i),R=q==1.?.36:.25;vec2 p=(u-vec2(w*(.19+.31*q),.5))/R;float a=q*1.1,l=length(p);float k=abs(l-1.);vec2 e=vec2(abs(p.x),p.y);k=min(k,max(abs(e.x*.86+e.y*.5-.42),l-1.));k=min(k,max(abs(p.y+.42),l-1.));k=min(k,max(abs(p.x),l-.6));D=min(D,k*R);}
      float g=smoothstep(.03,.012,D);c=mix(c,c*.4,smoothstep(.05,.02,D));float s=step(.86,h(floor(u*34.)));c=mix(c,mix(vec3(.14,.2,.3),vec3(.72,.92,1.),B*.85),g);c+=g*s*vec3(.2)*B+exp(-D*16.)*B*vec3(.08,.18,.28);return c;`,
    veil: .5, grain: { c: 7, f: 'shard', vx: 90, vy: -40, g: 260 },
  },
  // хижина: внутри купола тепло и горит огонёк, снаружи сыплет снег
  'leomunds-tiny-hut': {
    gl: `vec2 p=(u-vec2(w*.5,.04))/vec2(w*.4,.84);float d=length(p),I=smoothstep(1.02,.97,d);vec3 c=mix(vec3(.1,.15,.28),vec3(.2,.28,.44),u.y);
      for(int j=0;j<2;j++){float z=1.+float(j)*.7;vec2 g=vec2(u.x*4.*z+.3*sin(t*.3+u.y*3.),u.y*4.*z+t*(.42+.1*float(j))),i=floor(g),o=vec2(h(i),h(i+3.1))*.5+.25;c+=smoothstep(.16,.03,length(fract(g)-o))*.42*(1.-I);}
      float f=length((u-vec2(w*.5,.14))*vec2(.8,1.));vec3 W=mix(vec3(.96,.6,.24),vec3(.3,.13,.09),smoothstep(0.,.9,f+.05*sin(t*.9)));c=mix(c,W,I);float a=abs(p.x)/sqrt(max(.02,1.-p.y*p.y));c=mix(c,vec3(.86,.72,.56),I*.4*smoothstep(.05,.0,abs(fract(a*2.5)-.5)*.4));
      c+=smoothstep(.05,.0,abs(d-1.))*step(.03,u.y)*vec3(.5,.6,.7);c=mix(c,vec3(.82,.88,.96),smoothstep(.09,.05,u.y-.02*sin(u.x*6.))*(1.-I));return c;`,
    veil: .48, grain: { c: 6, f: 'puff', vx: 60, vy: 30, g: 240 },
  },
  // кольца знаков лежат на полу и медленно идут навстречу друг другу
  'magic-circle': {
    gl: `vec2 p=(u-vec2(w*.5,.44))*vec2(1./(w*.47),1./.5);float d=length(p),a=atan(p.y,p.x)/6.2832;vec3 c=mix(vec3(.05,.1,.2),vec3(.09,.17,.32),fb(u*2.));c+=exp(-d*2.6)*vec3(.1,.2,.32);
      for(int i=0;i<2;i++){float R=i==0?.86:.5,N=i==0?18.:10.,v=a*N+t*(i==0?.09:-.08),k=floor(v),f=fract(v)-.5,y=(d-R)/.12;float L=smoothstep(.035,.012,min(abs(d-R-.13),abs(d-R+.13))),s=h(vec2(mod(k,N),float(i)));float g=smoothstep(.2,.02,abs(f-.0))*step(abs(y),.62);g=max(g,smoothstep(.26,.04,abs(y-(s-.5)*.9+f*(s>.5?1.2:-1.2)))*smoothstep(.4,.28,abs(f)));
      c+=L*vec3(.4,.58,.72)+g*vec3(.62,.6,.4)*(.8+.2*sin(t*.8+k));}
      return c;`,
    veil: .46, grain: { c: 7, f: 'ember', vx: 0, vy: -150, g: 0 },
  },
  // гранит с крапинами слюды; глубоко в нём редко стучит сердце
  'meld-into-stone': {
    gl: `float a=fb(u*3.2),b=n(u*17.),c0=n(u*31.+5.);vec3 c=mix(vec3(.25,.23,.26),vec3(.54,.5,.5),a);c=mix(c,vec3(.68,.52,.48),smoothstep(.62,.8,b)*.6);c=mix(c,vec3(.13,.12,.16),smoothstep(.66,.8,c0)*.7);
      vec2 g=u*9.,i=floor(g);float m=smoothstep(.16,.06,length(fract(g)-.5-(vec2(h(i),h(i+1.7))-.5)*.5))*step(.72,h(i+4.));c+=m*vec3(.34,.36,.4)*(.5+.5*sin(t*.4+h(i)*6.3));
      float v=abs(fb(u*1.6+9.)-.5);c*=1.-.45*smoothstep(.03,.0,v);float k=fract(t*.2),B=exp(-pow((k-.22)*11.,2.))+.65*exp(-pow((k-.46)*10.,2.));vec2 p=u-vec2(w*.5,.5);c+=exp(-dot(p,p)*5.)*B*vec3(.26,.13,.04);return c;`,
    veil: .5, grain: { c: 9, f: 'shard', vx: 30, vy: 20, g: 560 },
  },
  // два кольца на расстоянии, между ними по нити ходит весть
  'linked-glyphs': {
    gl: `vec3 c=mix(vec3(.04,.08,.12),vec3(.09,.16,.22),fb(u*1.9));vec2 A=vec2(w*.2,.5),B=vec2(w*.8,.5);float s=.5-.5*cos(t*.4),y=.5+.12*sin((u.x/w-.2)*5.2)*1.,L=smoothstep(.028,.008,abs(u.y-y))*step(A.x+.27,u.x)*step(u.x,B.x-.27);c+=L*vec3(.14,.26,.32);
      vec2 P=vec2(mix(A.x+.27,B.x-.27,s),0.);P.y=.5+.12*sin((P.x/w-.2)*5.2);c+=exp(-length(u-P)*9.)*vec3(.4,.66,.75);
      for(int i=0;i<2;i++){float q=float(i),n1=smoothstep(.72,1.,q<.5?1.-s:s);vec2 p=u-(q<.5?A:B);p.x*=q<.5?1.:-1.;float l=length(p),d=abs(l-.27);d=min(d,max(abs(p.x+.07),abs(p.y)-.16));d=min(d,max(abs(p.y-.04-(.09-p.x)*.55),abs(p.x-.02)-.1));d=min(d,max(abs(p.y+.1+p.x*.4),abs(p.x-.02)-.1));
      c+=smoothstep(.032,.01,d)*mix(vec3(.24,.46,.55),vec3(.6,.78,.85),n1)+exp(-d*13.)*n1*vec3(.1,.26,.32);}
      return c;`,
    veil: .52, grain: { c: 7, f: 'ember', vx: 190, vy: 0, g: 0 },
  },
  // дымная грива на скаку: пряди тянутся назад, под ними шея
  'phantom-steed': {
    gl: `vec3 c=mix(vec3(.07,.1,.22),vec3(.16,.22,.42),u.y);float N=.3+.12*sin(u.x*1.6+.6);c=mix(c,mix(vec3(.24,.32,.6),vec3(.42,.54,.84),fb(u*3.)),smoothstep(N+.05,N-.05,u.y));
      for(int i=0;i<5;i++){float q=float(i),y=.36+.13*q+.09*sin(u.x*2.3+t*(1.1+.1*q)+q*1.7),v=n(vec2(u.x*1.6+t*(.9+.12*q),q*5.)),W=.035+.05*v;c=mix(c,mix(vec3(.4,.52,.85),vec3(.88,.95,1.),v),smoothstep(W+.03,W-.03,abs(u.y-y))*(.35+.6*v));}
      return c;`,
    veil: .6, fast: true, grain: { c: 7, f: 'puff', vx: -220, vy: -30, g: 0 },
  },
  // кладка башни, в ней тёплое окно, и за ним кто-то ходит
  'galders-tower': {
    gl: `vec2 g=vec2(u.x*3.4,u.y*5.);float r=floor(g.y);g.x+=.5*mod(r,2.);vec2 i=floor(g),f=fract(g);float e=min(min(f.x,1.-f.x)/3.4,min(f.y,1.-f.y)/5.),s=h(i);vec3 c=mix(vec3(.3,.27,.3),vec3(.58,.52,.48),s)*(.78+.35*fb(u*7.));c=mix(vec3(.12,.1,.14),c,smoothstep(.008,.03,e));
      vec2 p=u-vec2(w*.5,.46);float a=max(abs(p.x)-.19,p.y>.12?length(p-vec2(0.,.12))-.19:-p.y-.3);a=p.y>.12?length(p-vec2(0.,.12))-.19:max(abs(p.x)-.19,-p.y-.3);c=mix(c,vec3(.15,.11,.13),smoothstep(.075,.055,a));vec3 L=mix(vec3(.98,.72,.3),vec3(1.,.88,.55),smoothstep(-.3,.3,p.y))*(.92+.05*sin(t*1.1));float X=.3*sin(t*.27);L=mix(L,vec3(.3,.15,.08),smoothstep(.02,-.02,min(length(p-vec2(X,.04))-.075,length((p-vec2(X,-.22))*vec2(1.,.6))-.12))*.8);
      c=mix(c,L,smoothstep(.01,-.01,a));c=mix(c,vec3(.17,.12,.12),smoothstep(.022,.01,min(abs(p.x),abs(p.y-.02)))*step(a,.0));return c+exp(-max(a,0.)*7.)*vec3(.16,.09,.02);`,
    veil: .59, grain: { c: 10, f: 'pane', vx: 30, vy: 20, g: 520 },
  },
  // кружка-слуга неторопливо ходит туда-сюда и моргает
  'tiny-servant': {
    gl: `vec3 c=mix(vec3(.2,.11,.06),vec3(.36,.22,.12),fb(vec2(u.x*2.,u.y*9.)));c=mix(c,c*.55,smoothstep(.02,.0,abs(u.y-.17)));float P=t*.024,X=w*(.5+.34*sin(P)),S=clamp(cos(P)*2.2,-1.,1.),st=t*.42,bob=.018*abs(sin(st));
      vec2 p=vec2((u.x-X),u.y-.2-bob);for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 q=p-vec2(s*.08+.05*sin(st+s*1.57),-.02+bob);c=mix(c,vec3(.12,.07,.05),smoothstep(.05,.035,length(q*vec2(.7,1.3))));}
      vec2 b=p-vec2(0.,.33);float d=max(abs(b.x)-.2,abs(b.y)-.25),hn=abs(length(b-vec2(-S*.22,-.01))-.1)-.028;c=mix(c,vec3(.1,.06,.04),smoothstep(.03,.01,min(d,hn)));c=mix(c,vec3(.6,.4,.2),smoothstep(.02,-.02,hn));c=mix(c,mix(vec3(.5,.31,.14),vec3(.88,.62,.34),smoothstep(-.2,.12,b.x*-1.)),smoothstep(.035,-.035,d));c=mix(c,vec3(.55,.6,.68),smoothstep(.02,-.03,d)*(smoothstep(.05,.0,abs(b.y+.17))+smoothstep(.05,.0,abs(b.y-.15))));c=mix(c,vec3(.96,.93,.84),smoothstep(.04,-.02,length((b-vec2(0.,.27))*vec2(.55,1.4))-.1));
      float k=smoothstep(-1.2,-.2,sin(t*.22));for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 e=b-vec2(s*.075+S*.02,.0);c=mix(c,vec3(.9,.87,.8),smoothstep(.025,-.025,length(e*vec2(1.,.85/max(k,.15)))-.055));c=mix(c,vec3(.08,.05,.08),smoothstep(.03,-.02,length(e-vec2(S*.02,0.))-.024)*k);}
      return c;`,
    veil: .48, grain: { c: 7, f: 'shard', vx: 50, vy: 0, g: 420 },
  },
};
