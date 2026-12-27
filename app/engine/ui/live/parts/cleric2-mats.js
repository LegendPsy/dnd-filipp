// МАТЕРИАЛЫ ЖРЕЦА И ВОЛШЕБНИКА (заход 3, порция 5.7): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: прах ещё висит, дорожка из плит стоит в тумане, колодки сомкнуты, коса затянута, ковш льёт ночь, шатёр заката держится.
// Все спокойные: быстрых здесь нет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // серый прах лежит, и по нему медленно, след за следом, кто-то проходит; старые следы заносит
  'eyes-of-the-grave': {
    gl: `float f=fb(u*1.7+vec2(t*.02,t*.03));vec3 c=mix(vec3(.09,.1,.1),vec3(.31,.33,.31),smoothstep(.2,.85,f+.25*h(floor(u*46.))-.12));
      for(int i=0;i<6;i++){float q=float(i);float a=fract(t*.045-q/6.);float o=smoothstep(0.,.12,a)*smoothstep(.85,.4,a);float m=mod(q,2.)*2.-1.;
      vec2 p=u-vec2(w*(.1+.155*q),.52+.13*m-.05*q+.1);p=mat2(.97,-.24,.24,.97)*p;float d=min(length(p*vec2(1.,1.35)-vec2(.045,0.))-.075,length(p+vec2(.085,0.))-.052);
      c+=vec3(.1,.11,.1)*o*smoothstep(.035,.0,abs(d-.012));c*=1.-.62*o*smoothstep(.012,-.02,d);}
      return c;`,
    veil: .4, grain: { c: 5, f: 'puff', vx: 60, vy: 10, g: 90 },
  },
  // замшелые плиты уходят вдаль, между ними стелется туман
  'path-to-the-grave': {
    gl: `float z=1./(1.28-u.y),x=(u.x-w*.5)*z,y=z*2.2+t*.05;vec2 g=vec2(x*1.5+.5*mod(floor(y),2.),y),i=floor(g),f=fract(g);
      float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)*1.4),s=smoothstep(.05,.14,e);float k=.55+.45*h(i);
      vec3 c=mix(vec3(.035,.05,.04),mix(vec3(.2,.225,.21),vec3(.32,.35,.32),k)*(.75+.35*n(g*4.)),s);c=mix(c,vec3(.13,.2,.09),smoothstep(.62,.9,n(g*2.3+7.))*.6);
      float m=fb(vec2(u.x*1.3-t*.05,u.y*2.6+t*.02));c=mix(c,vec3(.32,.38,.36),smoothstep(.42,.9,m)*(.25+.45*u.y));
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 60, vy: -40, g: 260 },
  },
  // дубовые доски сомкнуты, в двух вырезах стоит лиловый свет приговора
  'orders-wrath': {
    gl: `float y=u.y-.5,a=n(vec2(u.x*1.4+sign(y)*7.,abs(y)*17.+n(vec2(u.x*2.2,abs(y)*4.))*2.));vec3 c=mix(vec3(.13,.065,.035),vec3(.4,.225,.115),a*.75+.1);
      c*=.55+.45*smoothstep(.0,.05,abs(y));float b=min(abs(u.x-w*.5),min(abs(u.x-w*.06),abs(u.x-w*.94)));c=mix(vec3(.15,.17,.2)*(1.+.4*n(u*20.)),c,smoothstep(.08,.1,b));
      float p=.72+.28*sin(t*.8);for(int i=0;i<2;i++){float d=length(u-vec2(w*(.27+.46*float(i)),.5));c=mix(mix(vec3(.12,.02,.12),vec3(.56,.2,.5),p*smoothstep(.2,.0,d)),c,smoothstep(.185,.2,d));c+=smoothstep(.36,.18,d)*step(.19,d)*vec3(.26,.08,.24)*p;c+=smoothstep(.02,.006,abs(d-.19))*vec3(.5,.24,.46)*p;}
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 90, vy: -80, g: 300 },
  },
  // коса из трёх прядей лежит вдоль плитки и тихо дышит
  'emboldening-bond': {
    gl: `vec3 c=mix(vec3(.12,.08,.12),vec3(.2,.14,.17),u.y),k,m=vec3(0.);float x=u.x*2.5+t*.045,R=.25+.008*sin(t*.5),n=0.,top=0.;
      for(int i=0;i<3;i++){float a=x+float(i)*2.094,y=.5+R*sin(a),z=sin(a*2.),d=(u.y-y)/.2;if(abs(d)<1.){float s=sqrt(1.-d*d),e=1.-smoothstep(.72,1.,abs(d)),l=.75+.25*sin((u.x*9.+d*3.)*2.);
      k=i==0?vec3(.72,.34,.46):i==1?vec3(.27,.5,.66):vec3(.72,.53,.24);k=(k*(.28+.72*s)*l+pow(s,8.)*.1)*(.72+.28*smoothstep(-1.,.4,z));float w=e*exp(z*5.);m+=k*w;n+=w;top=max(top,e);}}
      if(n>0.)c=mix(c,m/n,top);
      return c;`,
    veil: .42, grain: { c: 6, f: 'dash', vx: 150, vy: -40, g: 60 },
  },
  // ночь, в которой всё видно: серебряные гряды холмов и редкие ровные звёзды
  'eyes-of-night': {
    gl: `vec3 c=mix(vec3(.42,.46,.54),vec3(.13,.15,.21),smoothstep(.25,1.,u.y));vec2 g=vec2(u.x*5.,u.y*5.),i=floor(g);float s=h(i+3.);c+=step(.86,s)*smoothstep(.12,.02,length(fract(g)-.3-.4*vec2(h(i),h(i+9.))))*step(.55,u.y)*vec3(.5,.52,.56);
      for(int k=0;k<3;k++){float q=float(k),x=u.x*(1.1+q*.5)+q*4.1+t*(.016+.014*q),y=.6-q*.19+.12*sin(x*1.6)+.07*sin(x*3.7+q);float m=smoothstep(y+.015,y-.02,u.y);c=mix(c,mix(vec3(.31,.34,.4),vec3(.08,.095,.13),q*.5)*(.86+.2*n(vec2(x*6.,u.y*9.))),m);c+=smoothstep(.03,.0,abs(u.y-y))*vec3(.16,.17,.2)*(1.-q*.25);}
      return c;`,
    veil: .42, grain: { c: 5, f: 'ember', vx: 90, vy: -60, g: 20 },
  },
  // ночь, через неё натянуты три шнура; на каждом чуть качается сторожевой колокольчик
  'vigilant-blessing': {
    gl: `float f=fb(u*1.5+vec2(t*.03,0.));vec3 c=mix(vec3(.05,.065,.19),vec3(.17,.22,.46),smoothstep(.2,.9,f+.25*(1.-u.y)));
      vec2 s=u*5.,j=floor(s);c+=step(.88,h(j+5.))*smoothstep(.1,.02,length(fract(s)-.5))*vec3(.4,.42,.5);
      for(int i=0;i<3;i++){float q=float(i),x=u.x/w,k=w*(.2+.3*q);float y=.86-.27*q+(x-.5)*(.16*q-.14)-.05*sin(x*3.14);float d=abs(u.y-y);
      c=mix(c,mix(vec3(.2,.27,.6),vec3(.45,.54,.86),smoothstep(-.3,.3,sin((u.x+u.y)*70.))),smoothstep(.016,.009,d));
      float yk=.86-.27*q+(k/w-.5)*(.16*q-.14)-.05*sin(k/w*3.14),a=.16*sin(t*.5+q*2.1);vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*(u-vec2(k,yk));
      float v=-p.y,r=.03+.045*smoothstep(.02,.17,v)+.02*smoothstep(.13,.17,v),b=max(abs(p.x)-r,max(.015-v,v-.17));
      vec3 m=mix(vec3(.3,.2,.08),vec3(.66,.5,.24),smoothstep(.06,-.03,abs(p.x+.025)));c=mix(c,m,smoothstep(.008,-.006,b));}
      return c;`,
    veil: .4, grain: { c: 9, f: 'puff', vx: 90, vy: -40, g: 60 },
  },
  // последний свет: полоса заката внизу, выше лиловое, ещё выше первые звёзды; облака почти стоят
  'twilight-sanctuary': {
    gl: `float y=u.y;vec3 c=mix(vec3(.74,.4,.22),vec3(.52,.2,.32),smoothstep(.0,.34,y));c=mix(c,vec3(.24,.14,.4),smoothstep(.26,.62,y));c=mix(c,vec3(.06,.07,.2),smoothstep(.56,1.,y));
      float q=fb(vec2(u.x*1.1+t*.03,y*4.6-t*.008));c=mix(c,c*.6+vec3(.16,.05,.1)*(1.-y),smoothstep(.46,.74,q)*.75);c+=smoothstep(.09,.0,abs(q-.5))*(1.-y)*vec3(.12,.06,.03);
      vec2 g=u*4.6,i=floor(g);float s=step(.84,h(i+2.))*smoothstep(.55,.8,y);c+=s*smoothstep(.12,.02,length(fract(g)-.5))*vec3(.5,.5,.56)*(.8+.2*sin(t*.6+h(i)*6.));
      return c;`,
    veil: .42, grain: { c: 6, f: 'ember', vx: 60, vy: -70, g: -30 },
  },
  // площадки лунного света одна над другой: медленно всплывают навстречу шагу
  'steps-of-night': {
    gl: `vec3 c=mix(vec3(.03,.035,.1),vec3(.09,.1,.24),u.y)*(.8+.35*fb(u*2.+vec2(t*.03,0.)));
      for(int i=0;i<5;i++){float q=fract(float(i)*.2+t*.028),x=w*(.12+.76*q),y=mix(-.1,1.08,q),k=sin(q*3.14);vec2 p=(u-vec2(x,y))*vec2(1.,4.2);float r=length(p),a=.3;
      c+=smoothstep(a+.02,a-.1,r)*vec3(.25,.29,.42)*k;c+=smoothstep(.07,.0,abs(r-a))*vec3(.3,.34,.42)*k;c+=smoothstep(.5,.0,length((u-vec2(x,y-.09))*vec2(1.5,2.)))*vec3(.06,.08,.16)*k;}
      return c;`,
    veil: .42, grain: { c: 7, f: 'hex', vx: 40, vy: -150, g: 30 },
  },
  // круг вызова лежит под стеклом: два обода и знаки между ними идут по кругу
  'minor-conjuration': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.62,1.);float r=length(p),a=atan(p.y,p.x)+t*.03;vec3 c=mix(vec3(.1,.3,.23),vec3(.02,.07,.07),smoothstep(.0,.8,r));c*=.85+.25*fb(u*2.+t*.03);
      float k=smoothstep(.02,.006,abs(r-.46))+.8*smoothstep(.014,.004,abs(r-.29));float z=a/6.2832*13.,i=floor(z);vec2 f=vec2(fract(z)-.5,(r-.375)/.085);float s=step(abs(f.y),1.);
      float o=h(vec2(i,2.)),l=min(abs(f.x-.2*f.y*(o-.5)*2.),abs(f.y-(o-.5))*.32+step(.26,abs(f.x)));k+=s*smoothstep(.12,.02,l)*.8;c+=k*vec3(.26,.6,.46);c+=smoothstep(.24,.0,r)*vec3(.1,.2,.15)*(.8+.2*sin(t*.7));
      return c;`,
    veil: .42, grain: { c: 7, f: 'ember', vx: 80, vy: -90, g: -20 },
  },
  // бледные кубики стоят на будущей дороге, один за другим медленно светлеют
  'portent-self': {
    gl: `vec3 c=mix(vec3(.05,.055,.16),vec3(.12,.13,.31),fb(u*1.8+vec2(-t*.04,t*.02)));
      for(int i=0;i<5;i++){float q=float(i),x=w*(.1+.2*q),y=.36+.3*abs(sin(q*1.9+.5));vec2 p=u-vec2(x,y);float a=q*.7;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float r=max(abs(p.x)*.866+abs(p.y)*.5,abs(p.y)),R=.23;
      float k=.34+.3*sin(t*.62-q*.95);c=mix(c,vec3(.36,.4,.62)*(.75+.5*(p.y+.2)),smoothstep(R,R-.03,r)*k);c+=smoothstep(.022,.0,abs(r-R))*vec3(.42,.45,.6)*(k+.2);float m=max(abs(p.x)*.866-p.y*.5,p.y);c+=smoothstep(.016,.0,abs(m-.09))*step(r,R)*vec3(.3,.32,.44)*k;}
      return c;`,
    veil: .42, grain: { c: 9, f: 'hex', vx: 150, vy: -60, g: 80 },
  },
  // радужка раскрытого глаза: латунные и бирюзовые волокна, зрачок дышит
  'the-third-eye': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.8,1.);float r=length(p),a=atan(p.y,p.x);float o=.17+.02*sin(t*.55),f=n(vec2(a*7.6+3.*sin(r*5.),r*3.-t*.02))*.6+n(vec2(a*19.,r*5.))*.4;
      vec3 c=mix(vec3(.62,.43,.16),vec3(.06,.33,.34),smoothstep(.16,.52,r+.12*(f-.5)));c*=.4+.85*f;c=mix(vec3(.015,.02,.03),c,smoothstep(o,o+.035,r));c+=smoothstep(.03,.0,abs(r-o-.03))*vec3(.3,.22,.08);
      c=mix(c,vec3(.03,.06,.07),smoothstep(.56,.95,r));c+=smoothstep(.09,.0,length(p-vec2(-.13,.15)))*vec3(.3);
      return c;`,
    veil: .42, grain: { c: 7, f: 'pane', vx: 110, vy: -60, g: 70 },
  },
  // тоннель взгляда: широкие кольца неспешно идут одно за другим
  'hypnotic-gaze': {
    gl: `vec2 p=(u-vec2(w*.5+.05*sin(t*.3),.5))*vec2(.66,1.);float r=length(p),z=r*5.2-t*.26,k=.5+.5*sin(z*3.14),m=.5+.5*sin(z*1.57);
      vec3 c=mix(vec3(.09,.05,.2),mix(vec3(.4,.2,.56),vec3(.13,.43,.42),m),smoothstep(.2,.9,k));c+=smoothstep(.93,1.,k)*vec3(.16,.13,.18);c*=1.-.4*smoothstep(.5,1.1,r);
      return c;`,
    veil: .42, grain: { c: 7, f: 'dash', vx: 120, vy: -20, g: 0 },
  },
};
