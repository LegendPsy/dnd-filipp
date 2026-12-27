// МАТЕРИАЛЫ ТРЕТЬЕГО КРУГА, ПЕРВАЯ ПОЛОВИНА (заход 2, порция 3.13): чем живёт плитка, пока заклинание действует. Как писать: ../glass-mats.js.
// Плитка держит то же вещество, что показала сцена (spells3a.js, spells3a-self.js, spells3a-land.js): в крепости горят бойницы,
// под водой ходят жабры, кошка спит. Быстрых четыре: горящие наконечники, стена ветра, рывок и ледяная крупа.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // чары распускают, как вязаное: слева петли ещё целы, справа одни волнистые нитки
  'dispel-magic': {
    gl: `vec3 c=mix(vec3(.04,.05,.13),vec3(.1,.09,.22),fb(u*1.8));float F=w*.52+.16*sin(t*.33+u.y*2.),k=smoothstep(.22,-.22,u.x-F);
      vec2 g=vec2(u.x*3.1,u.y*2.7),i=floor(g),f=fract(g)-.5;float V=abs(f.y-.95*abs(f.x)+.24),a=smoothstep(.27,.1,V)*smoothstep(.5,.4,abs(f.x));
      vec3 y=mix(vec3(.26,.4,.95),vec3(.66,.42,.98),.5+.5*sin(i.x*1.1+i.y*2.));c=mix(c,y*(.62+.5*smoothstep(.2,.0,V)),a*k);
      for(int j=0;j<4;j++){float q=float(j),z=.13+.25*q+.075*sin(u.x*(5.2+q*.7)-t*.55+q*2.),d=abs(u.y-z),e=(1.-k)*smoothstep(w+.4,F,u.x);
      c=mix(c,mix(vec3(.4,.55,1.),vec3(.78,.55,1.),fract(q*.5)*1.6),smoothstep(.055,.015,d)*e*.9);}
      return c+smoothstep(.2,.0,abs(u.x-F))*vec3(.1,.12,.2);`,
    veil: .46, grain: { c: 7, f: 'dash', vx: 130, vy: -40, g: 140 },
  },
  // чужая печать лопнула пополам: половины расходятся, из трещины остывает свет
  counterspell: {
    gl: `float J=.09*sin(u.y*9.+1.)+.05*sin(u.y*23.),x=u.x-w*.5-J-(u.y-.5)*.35,s=x<0.?-1.:1.,G=.085+.035*sin(t*.6);vec2 p=vec2(u.x-w*.5-s*G,u.y-.5+s*.05);float q=abs(x)-G;
      vec3 c=mix(vec3(.07,.03,.07),vec3(.17,.07,.13),fb(u*2.));float d=length(p),a=atan(p.y,p.x);
      float r=smoothstep(.05,.015,abs(d-.43))+smoothstep(.045,.015,abs(d-.27))+smoothstep(.05,.01,abs(d-.35))*smoothstep(.2,.6,sin(a*9.))+smoothstep(.06,.02,abs(abs(p.x)*.87+p.y*.5-.13)+step(.25,d));
      c=mix(c,vec3(.24,.1,.16),smoothstep(.5,.46,d)*.8);c+=min(r,1.)*smoothstep(-.03,.05,q)*vec3(.7,.36,.31);
      float g=.62+.2*sin(t*.6);c+=exp(-max(q,0.)*7.)*g*vec3(.95,.34,.16)*smoothstep(.85,.3,abs(u.y-.5)+.2)+smoothstep(.04,-.05,q)*vec3(.35,.26,.16)*g;
      return c;`,
    veil: .54, grain: { c: 9, f: 'shard', vx: 200, vy: -40, g: 260 },
  },
  // все вокруг враги: из темноты смотрят пары злых глаз, то одна, то другая
  'enemies-abound': {
    gl: `vec3 c=mix(vec3(.05,.015,.025),vec3(.22,.05,.05),fb(u*1.7+vec2(t*.05,-t*.03)));
      for(int i=0;i<4;i++){float q=float(i),z=1.25+.35*fract(q*.618+.3),B=smoothstep(-.75,.1,sin(t*.42+q*2.3));vec2 o=vec2(w*(.13+.255*q),.5+.2*sin(q*2.6+1.));
      for(int s=0;s<2;s++){float S=float(s)*2.-1.;vec2 p=(u-o-vec2(S*.17*z,0.))/z;p.y-=S*p.x*.5;float l=length(vec2(p.x*.8,p.y*1.5/max(B,.15)))-.105;
      float m=smoothstep(.03,-.03,l)*smoothstep(-.03,.03,.06-p.y)*B;c+=exp(-max(l,0.)*9.)*.24*B*vec3(1.,.16,.08);c=mix(c,mix(vec3(1.,.82,.34),vec3(1.,.26,.1),smoothstep(.03,.11,length(p))),m);}}
      return c;`,
    veil: .5, grain: { c: 8, f: 'ember', vx: 90, vy: -30, g: 60 },
  },
  // лицо кошмара в дыму: провалы глаз и рот, который всё шире
  fear: {
    gl: `float O=.5+.5*sin(t*.5);vec2 q=u+.09*(vec2(fb(u*2.4+t*.11),fb(u*2.4-t*.09+4.))-.5);vec2 p=q-vec2(w*.5,.5);float s=fb(vec2(u.x*1.4,u.y*1.5-t*.1)+fb(u*2.1+t*.04));
      vec3 c=mix(vec3(.04,.03,.08),vec3(.34,.27,.44),smoothstep(.3,.8,s)*.7);float H=length(p*vec2(.86,.92))-.5;c=mix(c,mix(vec3(.3,.26,.4),vec3(.72,.68,.82),smoothstep(-.4,.45,p.y)*.7+.4*s),smoothstep(.12,-.16,H)*.88);
      float e=9.;for(int i=0;i<2;i++){float S=float(i)*2.-1.;vec2 a=p-vec2(S*.21,.12);a.y+=S*a.x*.5;e=min(e,length(a*vec2(.9,1.25))-.115);}
      float m=length((p+vec2(0.,.24+.02*O))*vec2(1.35-.25*O,.95-.28*O))-.15;float d=min(e,m);c=mix(c,vec3(.02,.01,.04),smoothstep(.05,-.04,d));
      return c+smoothstep(.05,.0,length(vec2(abs(p.x)-.21,p.y-.11)))*.75*vec3(1.,.32,.3);`,
    veil: .5, grain: { c: 9, f: 'puff', vx: 40, vy: 70, g: -60 },
  },
  // стрелы стоят в ряд, и наконечники горят
  'flame-arrows': {
    gl: `vec3 c=mix(vec3(.08,.035,.02),vec3(.2,.08,.03),1.-u.y);float g=u.x*2.05+.25,i=floor(g);vec2 p=vec2((fract(g)-.5)/2.05,u.y);
      c=mix(c,vec3(.52,.34,.17)*(.7+.5*step(0.,p.x)),smoothstep(.035,.015,abs(p.x))*step(p.y,.42));
      float y=p.y-.36,T=.115*(1.-y/.26);float m=smoothstep(.02,-.015,abs(p.x)-T)*step(0.,y)*step(y,.26);
      float L=.55+.1*n(vec2(t*2.3,i*7.)),f=p.y-.32,x=p.x+.07*(n(vec2(u.y*4.-t*3.2,i*5.))-.5)*smoothstep(0.,.3,f)*2.4,W=.15*sqrt(clamp(f*7.,0.,1.))*max(0.,1.-f/L);
      float a=smoothstep(.05,-.05,abs(x)-W)*step(0.,f);c+=exp(-length((p-vec2(0.,.55))*vec2(1.,.7))*5.)*.34*vec3(1.,.42,.1);
      c=mix(c,mix(vec3(.93,.3,.05),vec3(1.,.8,.3),smoothstep(.0,.09,W-abs(x))),a*.95);
      return mix(c,mix(vec3(.4,.2,.12),vec3(1.,.86,.62),step(0.,p.x)*.7),m*.85);`,
    veil: .52, fast: true, grain: { c: 6, f: 'ember', vx: 180, vy: -90, g: -60 },
  },
  // крепость ума: зубчатая стена, тёплый свет в бойницах, а снаружи бьётся чужая буря
  'intellect-fortress': {
    gl: `float g=u.x*1.7,i=floor(g),f=abs(fract(g)-.5),T=.66+.17*smoothstep(.31,.27,f);vec3 c=mix(vec3(.12,.05,.24),vec3(.52,.28,.76),smoothstep(.3,.75,fb(vec2(u.x*1.5-t*.13,u.y*2.)+.6*fb(u*2.+t*.07))));
      float y=u.y*5.6,r=floor(y),b=u.x*2.6+.5*mod(r,2.);vec2 k=abs(vec2(fract(b),fract(y))-.5);float M=smoothstep(.5,.42,k.x)*smoothstep(.5,.38,k.y);
      vec3 s=mix(vec3(.1,.13,.21),vec3(.31,.39,.54)*(.8+.3*h(vec2(floor(b),r))),M);s+=smoothstep(.06,.0,abs(u.y-T+.02))*.16;
      float W=max(abs(fract(g)-.5)/1.7-.035,abs(u.y-.36)-.17),l=.75+.14*sin(t*.55+i*1.9);s+=exp(-max(W,0.)*10.)*.4*l*vec3(.7,.85,1.);s=mix(s,vec3(.8,.92,1.)*l,smoothstep(.02,-.02,W));
      return mix(c,s,smoothstep(.02,-.02,u.y-T));`,
    veil: .46, grain: { c: 10, f: 'pane', vx: 60, vy: -20, g: 360 },
  },
  // пир, которого нет: жаркое румянится, пар идёт, а по краям сквозь него уже видно доски
  'major-image': {
    gl: `float B=smoothstep(.45,.5,abs(fract(u.y*2.2)-.5));vec3 k=mix(vec3(.17,.11,.08),vec3(.3,.2,.13),fb(vec2(u.x*2.,u.y*11.)))*(1.-.5*B),c=k;vec2 p=u-vec2(w*.5,.42);
      float P=length(p*vec2(.62,1.7)+vec2(0.,.28))-.5;c=mix(c,vec3(.55,.58,.62)-.2*smoothstep(-.03,-.12,P),smoothstep(.03,-.02,P));
      float b=length(p*vec2(.76,1.2))-.33-.03*sin(p.x*5.+1.),L=length((vec2(abs(p.x),p.y)-vec2(.43,.06))*vec2(1.,1.3))-.13,S=length(vec2(abs(p.x),p.y)-vec2(.62,.17))-.055;
      vec3 m=mix(vec3(.42,.16,.04),vec3(1.,.66,.24),clamp(.45+p.y*1.7+.25*fb(u*3.),0.,1.));c=mix(c,vec3(.94,.9,.8),smoothstep(.03,-.02,S));c=mix(c,m*.86,smoothstep(.03,-.03,L));c=mix(c,m,smoothstep(.03,-.03,b));
      for(int i=0;i<3;i++){float q=float(i)-1.,x=p.x-q*.3-.09*sin(u.y*5.-t*.7+q*2.);c+=smoothstep(.09,.0,abs(x))*smoothstep(.5,.75,u.y)*.26;}
      return mix(c,k+vec3(.1,.07,.18)*(.5+.5*sin(t*.45+u.y*3.)),smoothstep(.5,1.05,length(p*vec2(.66,.5))+.12*sin(u.y*6.+t*.4))*.7);`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 120, vy: -50, g: -20 },
  },
  // стихии обтекают капсулу: огонь, холод, яд, молния и гром ходят снаружи, внутри спокойно
  'protection-from-energy': {
    gl: `vec2 p=u-vec2(w*.5,.5);float x=max(abs(p.x)-(w*.5-.62),0.),d=length(vec2(x,p.y))-.3,a=u.x*1.25-t*.1+step(.5,u.y)*2.3,f=fb(vec2(u.x*2.4-t*.14,u.y*3.)+.8*fb(u*3.+t*.06)),k=mod(a+f*.9,5.);
      vec3 o=mix(vec3(.95,.4,.1),vec3(.55,.8,.95),smoothstep(.5,1.1,k));o=mix(o,vec3(.45,.75,.16),smoothstep(1.5,2.1,k));o=mix(o,vec3(.66,.5,1.),smoothstep(2.5,3.1,k));o=mix(o,vec3(.42,.5,.62),smoothstep(3.5,4.1,k));o=mix(o,vec3(.95,.4,.1),smoothstep(4.5,5.,k));
      vec3 c=mix(mix(vec3(.05,.08,.12),vec3(.16,.22,.28),u.y+.3*fb(u*1.5)),o*(.33+.92*smoothstep(.25,.75,f)),smoothstep(.0,.12,d));
      return c+smoothstep(.07,.0,abs(d))*vec3(.4,.42,.4)+smoothstep(.0,-.3,d)*vec3(.03,.05,.06);`,
    veil: .63, grain: { c: 8, f: 'ember', vx: 150, vy: -70, g: 20 },
  },
  // чужая вязь вползает угловатой, а выходит круглыми понятными буквами
  tongues: {
    gl: `vec3 c=mix(vec3(.12,.07,.03),vec3(.27,.17,.07),fb(u*1.8));float k=smoothstep(w*.35,w*.65,u.x);
      for(int r=0;r<2;r++){float R=float(r),X=(u.x+t*(.045+.012*R))*2.35+R*.4,i=floor(X)+R*17.;vec2 p=vec2(fract(X)-.5,(u.y-.28-.46*R)*2.35);float a=h(vec2(i,1.)),b=h(vec2(i,2.)),e=h(vec2(i,3.));
      float A=min(abs(p.x+.2*(a-.5)),min(abs(p.y-.62*(p.x+.1)*(b<.5?-1.:1.)-.12*(e-.5)),abs(p.y+.24-1.1*abs(p.x)*e)));
      float C=min(abs(length(p-vec2(0.,-.06))-.2),max(abs(p.x-(a<.5?-.2:.2)),abs(p.y-(b<.5?-.14:.14))-.24));if(e>.55)C=min(abs(length((p-vec2(.0,.0))*vec2(1.,.85))-.24)+smoothstep(.1,.24,p.x)*.4*step(abs(p.y),.16),C+step(e,.78));
      float m=smoothstep(.1,.035,mix(A,C,k))*smoothstep(.44,.32,max(abs(p.x),abs(p.y)));c=mix(c,mix(vec3(.72,.34,.12),vec3(1.,.86,.5),k),m*.92);}
      return c+smoothstep(.5,.0,abs(u.x-w*.5))*vec3(.14,.09,.03);`,
    veil: .46, grain: { c: 8, f: 'pane', vx: 170, vy: -40, g: 40 },
  },
  // жабры: щели на мокрой коже раскрываются и закрываются, между ними розовое
  'water-breathing': {
    gl: `float B=.5+.5*sin(t*.85);vec2 g=vec2(u.x*4.6,u.y*4.6);g.x+=.5*mod(floor(g.y),2.);float s=length(fract(g)-vec2(.5,.9));vec3 c=mix(vec3(.05,.25,.3),vec3(.16,.52,.52),u.y*.7+.3*fb(u*2.+t*.06));c*=.78+.34*smoothstep(.75,.35,s);
      for(int i=0;i<4;i++){float q=float(i),y=(u.y-.5)/.42,x=u.x-w*.5-(q-1.5)*.42+.17*(1.-y*y),W=(.035+.075*B)*sqrt(max(0.,1.-y*y)),d=abs(x)-W;if(abs(y)<1.){c=mix(c,vec3(.04,.14,.17),smoothstep(.09,.0,d)*.75);
      c=mix(c,mix(vec3(.38,.05,.1),vec3(.92,.42,.4),.5+.5*sin(u.y*34.)*smoothstep(0.,.05,-d)),smoothstep(.02,-.03,d));c+=smoothstep(.04,.0,abs(x+W+.035))*vec3(.22,.34,.32)*(1.-y*y);}}
      return c;`,
    veil: .5, grain: { c: 8, f: 'puff', vx: 20, vy: 110, g: -140 },
  },
  // вода держит: под ступнями вмятины, поверхность натянута и светится по краю
  'water-walk': {
    gl: `vec3 c=mix(vec3(.02,.15,.25),vec3(.08,.4,.5),u.y*.7+.3*fb(u*vec2(1.4,3.)+t*.07));float R=0.;
      for(int i=0;i<4;i++){float q=float(i),S=mod(q,2.)*2.-1.;vec2 p=u-vec2(w*(.14+.24*q),.5+S*.17);float P=.5+.5*sin(t*.5-q*1.4),d=length(p*vec2(.8,1.25));
      vec2 s=p*vec2(1.,1.5);float f=min(length((s-vec2(.05,0.))*vec2(.8,1.))-.095,length((s+vec2(.11,0.))*vec2(1.,1.))-.075);
      c+=smoothstep(.07,.0,abs(d-.2-.02*P))*vec3(.4,.56,.56)*(.5+.5*P);c+=smoothstep(.06,.0,abs(d-.33-.04*P))*vec3(.14,.24,.26);c=mix(c,vec3(.01,.09,.17),smoothstep(.2,.02,d)*.7);c=mix(c,vec3(.62,.86,.86),smoothstep(.025,-.02,f)*(.35+.45*P));}
      float l=fb(vec2(u.x*2.2+t*.05,u.y*5.));return c+smoothstep(.06,.0,abs(l-.5))*vec3(.1,.17,.17);`,
    veil: .46, grain: { c: 7, f: 'puff', vx: 90, vy: -20, g: 220 },
  },
  // ведьмин круг: мухоморы на опушке, и над ними бродят пыльцой три огонька
  'summon-fey': {
    gl: `vec3 c=mix(vec3(.05,.13,.12),vec3(.17,.09,.3),u.y);c+=smoothstep(.45,.8,fb(u*1.8+vec2(t*.05,0.)))*vec3(.08,.12,.16);
      for(int i=0;i<3;i++){float q=float(i);vec2 p=u-vec2(w*(.5+.4*sin(t*(.13+.03*q)+q*2.1)),.62+.2*sin(t*(.37+.05*q)+q*1.7));vec3 k=q<1.?vec3(1.,.8,.4):q<2.?vec3(1.,.45,.75):vec3(.45,1.,.8);c+=k*(exp(-dot(p,p)*14.)*.4+exp(-dot(p,p)*110.)*.32);}
      c=mix(c,vec3(.05,.17,.07)*(.8+.7*fb(u*6.)),smoothstep(.17,.11,u.y+.03*sin(u.x*4.)));
      for(int i=0;i<5;i++){float q=float(i),z=.75+.45*fract(q*.618+.2);vec2 p=(u-vec2(w*(.1+.2*q),.08))/z;float S=max(abs(p.x)-.05-.02*(1.-p.y),abs(p.y-.13)-.15),y=(p.y-.23)/.24,C=max(length(vec2(p.x/.25,y))-1.,-y*.8);
      c=mix(c,vec3(.66,.62,.52),smoothstep(.02,-.02,S));c=mix(c,mix(vec3(.6,.08,.08),vec3(.96,.27,.2),clamp(y,0.,1.)),smoothstep(.09,-.05,C));vec2 s=p-vec2(.0,.36);float D=min(length(s)-.045,min(length(s-vec2(.13,-.06))-.035,length(s-vec2(-.13,-.05))-.035));c=mix(c,vec3(.92,.82,.74),smoothstep(.02,-.015,D));}
      return c;`,
    veil: .61, grain: { c: 7, f: 'ember', vx: 90, vy: -110, g: 20 },
  },
  // ромашки повернулись друг к другу и болтают: рты открываются по очереди
  'speak-with-plants': {
    gl: `vec3 c=mix(vec3(.04,.12,.05),vec3(.13,.32,.12),fb(u*vec2(4.,1.6)));
      for(int i=0;i<3;i++){float q=float(i),A=.12*sin(t*.55+q*2.2);vec2 o=vec2(w*(.18+.32*q)+A*.35,.56+.04*sin(t*.7+q)),p=u-o;c=mix(c,vec3(.28,.58,.2),smoothstep(.05,.02,abs(u.x-o.x+A*(o.y-u.y)*.8))*step(u.y,o.y));
      p=mat2(cos(A),-sin(A),sin(A),cos(A))*p;float d=length(p),a=atan(p.y,p.x),P=d-.3-.1*abs(cos(a*4.5));vec3 k=q<1.?vec3(.86,.84,.78):q<2.?vec3(.56,.56,.95):vec3(.95,.55,.44);
      c=mix(c,k*(.72+.3*abs(cos(a*4.5))),smoothstep(.03,-.03,P));c=mix(c,mix(vec3(.86,.5,.1),vec3(1.,.83,.3),.5+p.y*2.),smoothstep(.02,-.02,d-.215));
      float O=.5+.5*sin(t*1.1-q*2.1),e=length(vec2(abs(p.x)-.085,(p.y-.06)*.8))-.032,M=length(vec2(p.x*.62,(p.y+.085)/(.35+.75*O)))-.052;c=mix(c,vec3(.24,.08,.03),smoothstep(.022,-.015,min(e,M)));}
      return c;`,
    veil: .54, grain: { c: 8, f: 'pane', vx: 70, vy: -110, g: 170 },
  },
  // следы драконьей лапы прожжены в земле: передний ещё жёлтый, задние остывают
  'ashardalons-stride': {
    gl: `vec3 c=mix(vec3(.05,.03,.03),vec3(.17,.1,.08),fb(u*3.));float C=smoothstep(.09,.0,abs(fb(u*2.3+5.)-.5));c+=C*vec3(.34,.1,.02)*(.6+.3*sin(t*.5+u.x*2.));
      for(int i=0;i<4;i++){float q=float(i),S=mod(q,2.)*2.-1.;vec2 p=u-vec2(w*(.13+.25*q),.5+S*.14);p=mat2(.98,.18*S,-.18*S,.98)*p;float d=length((p+vec2(.08,0.))*vec2(.9,1.))-.095;
      for(int j=0;j<3;j++){float a=(float(j)-1.)*.72;vec2 D=vec2(cos(a),sin(a)),r=p-D*.05;float l=clamp(dot(r,D),0.,.23);d=min(d,length(r-D*l)-.062*(1.-l*3.6));}
      float H=.5+.5*sin(t*.55-q*1.5),m=smoothstep(.03,-.035,d);c+=exp(-max(d,0.)*9.)*(.16+.4*H)*vec3(1.,.36,.08);c=mix(c,mix(vec3(.62,.1,.03),vec3(1.,.8,.32),H*(.55+.45*smoothstep(.0,-.06,d))),m);}
      return c;`,
    veil: .5, grain: { c: 7, f: 'ember', vx: 200, vy: -80, g: -50 },
  },
  // кошка свернулась клубком: бок поднимается и опускается, ухо да хвост
  catnap: {
    gl: `float B=.5+.5*sin(t*.75);vec3 c=mix(vec3(.1,.07,.22),vec3(.24,.17,.42),fb(u*1.6+vec2(0.,t*.02)));c=mix(c,vec3(.42,.17,.32)*(.8+.3*u.y),smoothstep(.2,.12,u.y+.03*sin(u.x*2.)));
      vec2 p=u-vec2(w*.56,.4);float b=length((p-vec2(.2,.02))*vec2(.56,1.-.06*B))-.38-.014*B,H=length((p-vec2(-.5,-.02))*vec2(.84,1.))-.25;
      vec2 e=vec2(abs(p.x+.5)-.17,p.y-.16);float E=max(abs(e.x)*1.5+e.y*.8-.13,-e.y-.12);vec2 T=p-vec2(.3,-.2);float D=max(abs(length(T*vec2(.5,1.5))-.36)-.075,T.y-.1);
      float S=smoothstep(.1,.5,sin(p.x*9.+p.y*3.))*smoothstep(.0,.2,p.y);vec3 F=mix(vec3(.4,.32,.62),vec3(.8,.72,.96),clamp(.5+p.y*1.4,0.,1.));
      c=mix(c,mix(F,vec3(.3,.22,.5),S*.75),smoothstep(.03,-.03,b));c=mix(c,vec3(.14,.09,.27),smoothstep(.1,.0,D)*.7);c=mix(c,F*.92,smoothstep(.025,-.03,D));
      float h1=min(H,E);c=mix(c,vec3(.14,.09,.27),smoothstep(.12,.0,h1)*.8);c=mix(c,mix(vec3(.62,.53,.82),vec3(.95,.9,1.),clamp(.5-p.y*1.5,0.,1.)),smoothstep(.025,-.025,h1));c=mix(c,vec3(.85,.45,.6),smoothstep(.05,-.02,E+.07));
      float Y=abs(length(vec2(abs(p.x+.5)-.12,p.y-.01))-.065)+max(p.y-.01,0.)*4.;c=mix(c,vec3(.12,.06,.24),smoothstep(.05,.015,Y));return mix(c,vec3(.8,.35,.5),smoothstep(.045,.015,length((p-vec2(-.5,-.1))*vec2(.8,1.2))));`,
    veil: .54, grain: { c: 8, f: 'puff', vx: -20, vy: 50, g: -30 },
  },
  // стеклянный глаз висит, в нём далёкое место: холмы, башня с огнём; взгляд медленно ходит
  clairvoyance: {
    gl: `vec3 c=mix(vec3(.05,.05,.1),vec3(.13,.12,.22),fb(u*2.));vec2 p=u-vec2(w*.5,.5);float d=length(p*vec2(.72,1.)),z=sqrt(max(0.,1.-d*d/.2116));vec2 v=p*(1.15-.4*z)*vec2(.72,1.)+vec2(t*.05,0.);
      float H1=-.06+.09*sin(v.x*4.),H2=-.16+.07*sin(v.x*7.+2.);vec3 k=mix(vec3(.96,.6,.32),vec3(.24,.4,.7),smoothstep(-.12,.4,v.y));k=mix(k,vec3(.24,.3,.42),smoothstep(.015,-.015,v.y-H1));
      float X=mod(v.x,1.4)-.7,h0=max(abs(X)-.045,v.y-.17);k=mix(k,vec3(.13,.13,.22),smoothstep(.015,-.015,h0));k+=smoothstep(.05,.0,length(vec2(X,v.y-.1)))*vec3(.9,.6,.2);k=mix(k,vec3(.1,.17,.16),smoothstep(.015,-.015,v.y-H2));
      c=mix(c,k*(.55+.5*z),smoothstep(.47,.44,d));c+=smoothstep(.055,.01,abs(d-.47))*mix(vec3(.6,.38,.12),vec3(1.,.84,.45),smoothstep(-.4,.4,p.y));
      return c+smoothstep(.1,.0,length((p-vec2(-.22,.24))*vec2(.8,1.4)))*.4+exp(-abs(d-.47)*6.)*.1*vec3(1.,.8,.5);`,
    veil: .52, grain: { c: 9, f: 'pane', vx: 60, vy: -90, g: 60 },
  },
  // тело стало туманом: плечи и голова ещё угадываются, остальное тянет вбок
  'gaseous-form': {
    gl: `vec2 q=u+vec2(.13,.07)*(vec2(fb(u*1.9+vec2(-t*.16,0.)),fb(u*2.+vec2(3.-t*.12,1.)))-.5)*2.;float s=0.;
      for(int i=0;i<3;i++){float k=float(i);vec2 p=q-vec2(w*.36+k*.42+.04*sin(t*.4+k),.4);p.x*=1.-.18*k;float d=min(length((p-vec2(0.,.3))*vec2(1.,.9))-.135,length(vec2(p.x*.95,(p.y+.18)*.62))-.27);s+=smoothstep(.05+.09*k,-.05-.04*k,d)*(1.-.36*k);}
      float f=fb(vec2(u.x*1.3-t*.13,u.y*2.2)+.8*fb(vec2(u.x*2.-t*.1,u.y*2.)));vec3 c=mix(vec3(.04,.08,.1),vec3(.26,.35,.37),smoothstep(.25,.8,f));
      return mix(c,mix(vec3(.3,.42,.42),vec3(.74,.86,.82),u.y*.6+f*.5),min(s,1.)*.8);`,
    veil: .54, grain: { c: 9, f: 'puff', vx: 190, vy: -20, g: -30 },
  },
  // рубин: грани ловят огонёк по очереди, от камня во все стороны жадные лучи
  'incite-greed': {
    gl: `vec2 p=u-vec2(w*.55,.5);float a=atan(p.y,p.x),R=smoothstep(-.3,.7,sin(a*8.+t*.3));vec3 c=mix(vec3(.12,.015,.05),vec3(.36,.05,.12),R*smoothstep(2.,.2,length(p)));
      float y=p.y,W=y>.14?.62-(y-.14)*1.1:.62*(y+.47)/.61,d=max(abs(p.x)-W,max(y-.4,-y-.47))*.8,x=p.x/max(W,.05),A=sin(t*.6)*.5+.5;
      vec3 k=mix(vec3(.96,.2,.32),vec3(.5,.02,.12),smoothstep(-.42,-.28,x));k=mix(k,vec3(1.,.5,.56),smoothstep(-.32,-.2,x)*.9);k=mix(k,vec3(.78,.08,.2),smoothstep(.12,.26,x));k=mix(k,vec3(.4,.0,.1),smoothstep(.5,.64,x));
      k=mix(k,mix(vec3(1.,.58,.64),vec3(.9,.26,.36),smoothstep(.2,.5,abs(x))),smoothstep(.11,.17,y));k*=.85+.3*sin(x*2.5+t*.6);k=mix(k,vec3(1.,.86,.86),smoothstep(.045,.0,abs(y-.14))*.6);
      c+=exp(-max(d,0.)*5.)*(.7+.3*A)*vec3(.42,.07,.12);return mix(c,k,smoothstep(.02,-.02,d));`,
    veil: .56, grain: { c: 9, f: 'shard', vx: 90, vy: -90, g: 260 },
  },
  // гнилой пар: жёлто-зелёные клубы переваливаются, в них лопаются пузыри
  'stinking-cloud': {
    gl: `vec2 q=u*1.35+.8*vec2(fb(u*1.5+vec2(t*.07,-t*.05)),fb(u*1.5+vec2(5.-t*.05,t*.06)));float a=fb(q),b=fb(q+vec2(.1,-.16));vec3 c=mix(vec3(.13,.15,.03),vec3(.6,.61,.17),smoothstep(.28,.72,a));c+=(b-a)*vec3(-1.1,-.95,-.4);
      for(int i=0;i<5;i++){float q1=float(i),k=fract(t*.075+q1*.23),R=.16*smoothstep(0.,.75,k)*(.7+.5*fract(q1*.618)),v=smoothstep(0.,.25,k)*smoothstep(1.,.86,k);vec2 p=u-vec2(w*fract(q1*.381+.12),.2+.5*fract(q1*.618+.2)+.12*k);float d=length(p);
      c=mix(c,vec3(.46,.52,.12),smoothstep(R,R-.08,d)*v*.5);c+=smoothstep(.045,.0,abs(d-R))*v*vec3(.42,.42,.14)+smoothstep(.06,.0,length(p-vec2(-.35,.4)*R))*v*.4;}
      return c;`,
    veil: .54, grain: { c: 9, f: 'puff', vx: 80, vy: 30, g: -20 },
  },
  // толща воды стоит стеной: гребень ходит, внутри тянется свет и медленно проплывает рыба
  'wall-of-water': {
    gl: `float T=.84+.05*sin(u.x*2.6+t*.6)+.03*sin(u.x*5.3-t*.8),y=u.y/T;vec3 c=mix(vec3(.02,.16,.3),vec3(.1,.5,.62),y);float s=n(vec2(u.x*3.2+.4*sin(u.y*3.+t*.3),u.y*.9-t*.2));c+=smoothstep(.5,.95,s)*vec3(.16,.27,.28);
      float x=mod(t*.075,w+1.)-.5;vec2 p=u-vec2(x,.42+.05*sin(t*.4));float b=length(p*vec2(.62,1.35))-.15,a=max(abs(p.y)-.13*clamp((-p.x-.17)/.17,0.,1.),abs(p.x+.27)-.09);c=mix(c,mix(vec3(.04,.2,.33),vec3(.5,.72,.72),smoothstep(-.1,.13,-p.y)),smoothstep(.03,-.02,min(b,a))*.85);
      c+=smoothstep(.03,.012,length(p-vec2(.14,.03)))*vec3(-.2,-.3,-.3);c+=smoothstep(.1,.0,abs(u.y-T))*vec3(.4,.45,.43);
      return mix(c,vec3(.05,.08,.13),smoothstep(-.01,.04,u.y-T));`,
    veil: .53, grain: { c: 7, f: 'puff', vx: 50, vy: -30, g: 420 },
  },
  // ищущий луч ходит по полу и огибает место, где что-то спрятано
  nondetection: {
    gl: `vec2 p=(u-vec2(w*.55,.5))*vec2(.8,1.);float R=.33,D=max(length(p),.05),P=p.y*(1.-R*R/(D*D)),O=smoothstep(R-.01,R+.08,D);vec3 c=mix(vec3(.05,.06,.1),vec3(.13,.14,.2),fb(u*2.));
      float g=P*5.2+.5,i=floor(g),f=abs(fract(g)-.5),v=.5+.5*sin(u.x*1.9-t*.55+i*1.7);c+=smoothstep(.36,.04,f)*O*(.22+.78*v*v)*vec3(.42,.6,.38);
      vec3 k=mix(vec3(.09,.08,.13),vec3(.27,.23,.34),smoothstep(-.3,.3,p.y+.07*sin(p.x*16.)));k=mix(k,vec3(.02,.015,.04),smoothstep(.13,.07,length((p-vec2(0.,.07))*vec2(1.1,1.))));
      c=mix(c,k,1.-O);return c+smoothstep(.07,.0,abs(D-R-.03))*(.3+.2*sin(t*.5+p.x*3.))*vec3(.42,.56,.36);`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 40, vy: -10, g: 30 },
  },
  // крышка гроба: доски, гвозди, а в щели блестит живой глаз
  'feign-death': {
    gl: `float y=u.y*2.,i=floor(y+.0),f=fract(y);vec3 k=mix(vec3(.13,.1,.09),vec3(.36,.29,.24),fb(vec2(u.x*1.4+i*3.,u.y*13.)))*(.75+.3*h(vec2(i,2.)));k*=1.-.5*smoothstep(.09,.0,min(f,1.-f)*.5);
      float N=9.;for(int j=0;j<2;j++){float X=float(j)<.5?.22:w-.22;N=min(N,length(vec2(u.x-X,abs(u.y-.5)-.26))-.05);}k=mix(k,vec3(.5,.52,.56)*(.8+.4*u.y),smoothstep(.02,-.015,N));
      vec2 p=u-vec2(w*.5,.5);float O=.155+.03*sin(t*.35),G=abs(p.y+.02*sin(p.x*7.))-O*sqrt(max(0.,1.-pow(p.x/.72,2.)));vec3 e=vec3(.02,.015,.02);float L=.26*sin(t*.31),d=length(p-vec2(L,0.));
      vec3 q=mix(vec3(.88,.86,.78),vec3(.5,.42,.4),smoothstep(.15,.42,abs(p.x-L*.4)));q=mix(q,mix(vec3(.2,.5,.42),vec3(.5,.82,.6),smoothstep(.05,.14,d)),smoothstep(.17,.14,d));q=mix(q,vec3(.02),smoothstep(.075,.05,d));q+=smoothstep(.04,.01,length(p-vec2(L-.05,.055)));
      e=mix(e,q*(.5+.5*smoothstep(O,.0,abs(p.y))),smoothstep(.44,.34,length(p*vec2(.95,1.5))));
      return mix(k,e,smoothstep(.02,-.02,G)*step(abs(p.x),.72));`,
    veil: .48, grain: { c: 9, f: 'shard', vx: 40, vy: -20, g: 380 },
  },
  // стая духов идёт по гребню: светлые звери один за другим, лапы переступают
  'conjure-animals': {
    gl: `vec3 c=mix(vec3(.05,.12,.13),vec3(.13,.24,.2),fb(u*vec2(1.2,2.)+3.));c=mix(c,vec3(.03,.07,.05)*(.8+.6*fb(u*5.)),smoothstep(.2,.15,u.y+.04*sin(u.x*2.)));
      for(int i=0;i<3;i++){float q=float(i),z=1.3-.12*q,X=mod(t*.05+q*(w+1.3)/3.,w+1.3)-.65;vec2 p=(u-vec2(X,.13+.02*sin(t*1.1+q)))/z;float A=t*1.05+q*2.,b=length((p-vec2(0.,.31))*vec2(.58,1.))-.155,H=length((p-vec2(.33,.44))*vec2(.85,1.))-.115,M=length((p-vec2(.44,.385))*vec2(.6,1.2))-.05,E=max(abs(p.x-.29-.03)*1.6+(p.y-.5)*.8-.07,.48-p.y),T=length(vec2(max(abs(p.x+.36)-.12,0.),p.y-.36-.5*(-.24-p.x)*.7))-.045;
      float L=9.;for(int j=0;j<4;j++){float J=float(j),x=mix(-.2,.2,step(1.5,J))+.05*(mod(J,2.)*2.-1.),s=.09*sin(A+J*1.5708*2.+step(1.5,J)*1.2);L=min(L,max(abs(p.x-x-s*(.28-p.y)*3.)-.036,abs(p.y-.14)-.15));}
      float d=min(min(min(b,H),min(M,E)),min(T,L));vec3 k=q<1.?vec3(.62,.95,.7):q<2.?vec3(.95,.86,.5):vec3(.6,.86,.98);c+=exp(-max(d,0.)*8.)*k*.26;c=mix(c,k*(.72+.5*(p.y-.1)),smoothstep(.03,-.02,d)*.92);}
      return c;`,
    veil: .52, grain: { c: 8, f: 'ember', vx: 170, vy: -90, g: -20 },
  },
  // стена ветра: струи бьют снизу вверх, стрелу внутри мотает и не выпускает
  'wind-wall': {
    gl: `vec3 c=mix(vec3(.14,.24,.27),vec3(.06,.11,.15),u.y);
      for(int i=0;i<3;i++){float q=float(i),X=u.x*(2.3+q*1.1)+.18*sin(u.y*2.5-t*1.2+q*2.)+q*.4,k=floor(X),f=abs(fract(X)-.5),v=fract(u.y*.42-t*(.62+.35*h(vec2(k,q)))+h(vec2(k,q+3.)));c+=smoothstep(.4,.05,f)*smoothstep(0.,.55,v)*smoothstep(1.,.8,v)*vec3(.4,.53,.55)*(.72-.15*q);}
      float A=t*1.5;vec2 p=u-vec2(w*.5+.5*sin(t*.7),.5+.13*sin(t*1.3));p=mat2(cos(A),-sin(A),sin(A),cos(A))*p;float s=max(abs(p.y)-.02,abs(p.x)-.3),T=max(abs(p.y)-(.38-p.x)*.55,abs(p.x-.31)-.07),F=max(abs(abs(p.y)-.045-(-p.x-.24)*.2)-.035,abs(p.x+.25)-.07);
      c=mix(c,vec3(.6,.42,.22),smoothstep(.02,-.01,s));c=mix(c,vec3(.85,.9,.96),smoothstep(.02,-.01,T));return mix(c,vec3(.42,.72,.3),smoothstep(.02,-.01,F));`,
    veil: .56, fast: true, grain: { c: 7, f: 'dash', vx: 30, vy: -360, g: 60 },
  },
  // то здесь, то там: тело гаснет в сером мире и проступает на другом месте
  blink: {
    gl: `float s=fb(u*1.6+.7*vec2(fb(u*1.7+t*.09),fb(u*1.7-t*.08)));vec3 c=mix(vec3(.05,.06,.12),vec3(.25,.28,.38),smoothstep(.3,.75,s));
      for(int i=0;i<3;i++){float q=float(i),v=.5+.5*sin(t*.62-q*2.094),V=smoothstep(.3,.9,v);vec2 p=u-vec2(w*(.18+.32*q),.43);float d=min(length((p-vec2(0.,.31))*vec2(1.,.9))-.125,max(length(vec2(p.x,(p.y+.22)*.62))-.25,-p.y-.6)),e=mix(.16,.02,V);
      c+=smoothstep(.05,.0,abs(d-.02))*.14;c=mix(c,mix(vec3(.32,.26,.62),vec3(.86,.8,1.),clamp(.45+p.y*1.1,0.,1.)),smoothstep(e,-e,d)*V*.92);c+=exp(-abs(d)*9.)*V*(1.-V)*1.5*vec3(.5,.42,1.);}
      return c;`,
    veil: .5, grain: { c: 9, f: 'pane', vx: 0, vy: 0, g: 0 },
  },
  // дыра в межзвёздный холод: чернота, редкие звёзды, у края иней, в глубине ползёт щупальце
  'hunger-of-hadar': {
    gl: `vec2 p=u-vec2(w*.5,.5);float e=length(vec2(max(abs(p.x)-(w*.5-.55),0.),p.y))+.05*sin(p.x*5.)+.06*(fb(u*5.)-.5);vec3 c=mix(vec3(.004,.004,.018),vec3(.07,.05,.17),smoothstep(.45,.8,fb(u*1.5+t*.03)));
      vec2 g=u*3.4,i=floor(g);float r=h(i),S=smoothstep(.13,.02,length(fract(g)-.3-.4*vec2(h(i+3.),h(i+7.))))*step(.55,r);c+=S*(.45+.25*sin(t*.7+r*30.))*vec3(.8,.86,1.);
      float y=.46+.2*sin(u.x*2.1-t*.35)+.04*sin(u.x*4.5+t*.3),W=mix(.13,.035,clamp(u.x/w,0.,1.)),d=(u.y-y);float m=smoothstep(.02,-.03,abs(d)-W)*smoothstep(w*.93,w*.86,u.x);c=mix(c,mix(vec3(.18,.17,.32),vec3(.64,.65,.86),clamp(.5+d/W*.55,0.,1.)),m);
      float X=u.x*4.6;c=mix(c,vec3(.86,.66,.76),smoothstep(.085,.05,length(vec2((fract(X)-.5)/4.6,d+W*.5)))*m*.85);
      return mix(c,mix(vec3(.2,.38,.6),vec3(.72,.9,1.),smoothstep(.44,.55,e)*(.5+.6*fb(u*7.))),smoothstep(.4,.52,e)*.85);`,
    veil: .44, grain: { c: 9, f: 'shard', vx: 60, vy: -20, g: 160 },
  },
  // шесть камней ходят вокруг хозяина: корка чёрная, в трещинах жар, за каждым хвост
  'melfs-minute-meteors': {
    gl: `vec3 c=mix(vec3(.05,.03,.07),vec3(.17,.08,.1),fb(u*1.7));
      for(int i=0;i<6;i++){float q=float(i),a=q*1.0472+t*.07,z=.5-.5*sin(a);vec2 o=vec2(w*.5+cos(a)*w*.4,.5+sin(a)*.27),p=u-o,D=normalize(vec2(-sin(a)*w*.4,cos(a)*.27));float R=.1+.05*z,l=dot(p,D),s=abs(dot(p,vec2(-D.y,D.x))),L=clamp(-l/.6,0.,1.);
      c+=smoothstep(R*(1.-L)+.02,.0,s)*smoothstep(.06,-.06,l)*(1.-L)*vec3(.95,.38,.08)*.75;float d=length(p)-R;c+=exp(-max(d,0.)*9.)*.24*vec3(1.,.42,.1);
      float k=smoothstep(.2,.0,abs(fb(p*5.+q*5.)-.48));c=mix(c,mix(vec3(.17,.09,.08),vec3(1.,.7,.25),k),smoothstep(.02,-.03,d));c+=smoothstep(.05,.0,abs(d))*smoothstep(-.1,.15,l)*vec3(.7,.4,.12);}
      return c;`,
    veil: .5, grain: { c: 7, f: 'ember', vx: 160, vy: -40, g: 240 },
  },
  // письмо уходит в щель между местами, с другой стороны выходит ответ
  sending: {
    gl: `vec3 c=mix(vec3(.05,.04,.12),vec3(.15,.1,.26),fb(u*1.7+t*.03));float X=w*.5+.02*sin(u.y*6.+t*.5),W=.17*sqrt(max(0.,1.-pow((u.y-.5)/.56,2.))),x=u.x-X,k=fract(t*.026),L=mix(-.5,w*.5+.5,k);
      c+=exp(-max(abs(x)-W,0.)*6.)*vec3(.36,.2,.68)*.8;c=mix(c,vec3(.02,.01,.06),smoothstep(.02,-.05,abs(x)-W));c+=smoothstep(.06,.0,abs(abs(x)-W))*vec3(.6,.5,.85);
      for(int i=0;i<2;i++){float q=float(i),S=q<.5?1.:-1.;vec2 p=u-vec2(q<.5?L:w-L,.5+.035*sin(t*.7+q*2.));p.x*=S;float d=max(abs(p.x)-.4,abs(p.y)-.27),v=smoothstep(-.03,.03,-x*S);
      vec3 E=q<.5?vec3(.82,.72,.54):vec3(.62,.7,.9);E*=.84+.4*p.y;float F=abs(p.y-.03-abs(p.x)*.62);E*=1.-.5*smoothstep(.05,.0,F);vec3 Z=q<.5?vec3(.75,.1,.1):vec3(.36,.2,.75);E=mix(E,Z,smoothstep(.115,.08,length(p-vec2(0.,.0))));
      c=mix(c,vec3(.02,.01,.05),smoothstep(.12,.0,d)*.4*v);c=mix(c,E,smoothstep(.02,-.02,d)*v);}
      return c;`,
    veil: .56, grain: { c: 9, f: 'pane', vx: 150, vy: -80, g: 20 },
  },
  // рывок: сапог бьёт в пыль, за ним остаются золотые следы самого себя
  'haste-dash': {
    gl: `vec3 c=mix(vec3(.24,.15,.05),vec3(.1,.07,.05),u.y);float s=0.;for(int i=0;i<3;i++){float q=float(i);vec2 p=vec2(u.x*(.6+q*.3)+t*(1.+q*.5),u.y*(5.+q*3.));s+=smoothstep(.62,.95,n(vec2(p.x*1.2,floor(p.y)*3.7+q*9.)))*smoothstep(.5,.15,abs(fract(p.y)-.5))*(.8-q*.2);}c+=s*vec3(.62,.44,.16);
      float B=.05*abs(sin(t*4.5));for(int i=4;i>=0;i--){float q=float(i);vec2 p=u-vec2(w*.68-q*.34,.2+B*(1.-.2*q)+.02*q);float a=.09*sin(t*4.5-q*.5);p.x-=a*(p.y);float d=min(max(abs(p.x)-.125,abs(p.y-.34)-.3),max(length((p-vec2(.13,.09))*vec2(.62,1.))-.145,-p.y));vec3 k=mix(vec3(1.,.78,.3),vec3(.7,.34,.08),q*.25);
      if(i==0){k=mix(vec3(.42,.22,.1),vec3(.8,.5,.26),clamp(p.x*2.+.6,0.,1.));k=mix(k,vec3(.98,.84,.46),smoothstep(.05,.02,abs(p.y-.55))+smoothstep(.05,.01,p.y));}c=mix(c,k,smoothstep(.025,-.02,d)*(i==0?1.:.55-.1*q));}
      return c;`,
    veil: .48, fast: true, grain: { c: 7, f: 'dash', vx: 380, vy: -20, g: 40 },
  },
  // солнце встало прямо в плитке: лучи медленно ходят, внизу тают облака
  daylight: {
    gl: `vec2 p=u-vec2(w*.5,.3);float d=length(p),a=atan(p.y,p.x),R=.5+.5*sin(a*9.+t*.22)*sin(a*5.-t*.13);vec3 c=mix(vec3(.9,.56,.18),vec3(.2,.38,.68),smoothstep(.1,1.7,d));c+=R*smoothstep(1.8,.3,d)*vec3(.3,.22,.08);
      c=mix(c,vec3(1.,.95,.72),smoothstep(.36,.27,d));c+=exp(-max(d-.3,0.)*4.)*vec3(.24,.17,.04);float f=fb(vec2(u.x*1.6-t*.05,u.y*3.)),H=.24+.16*(f-.4)+.05*sin(u.x*3.);
      return mix(c,mix(vec3(.72,.38,.28),vec3(.95,.76,.56),clamp(.4+(u.y-H)*3.+f,0.,1.)),smoothstep(.05,-.08,u.y-H));`,
    veil: .68, grain: { c: 7, f: 'ember', vx: 0, vy: -150, g: -90 },
  },
  // узор затягивает: цветные завитки вложены друг в друга и медленно проворачиваются
  'hypnotic-pattern': {
    gl: `vec3 c=vec3(0.);vec2 p=u-vec2(w*.5,.5);float s=p.x<0.?-1.:1.;vec2 q=vec2(abs(p.x)-w*.24,p.y);float d=length(q),a=atan(q.y,q.x),L=log(d+.05)*2.6,k=sin(a*2.+L*2.+s*t*.24),m=sin(a*3.-L*2.4-t*.18);
      vec3 A=.5+.5*cos(vec3(0.,2.1,4.2)+L*1.4+a+t*.16),B=.5+.5*cos(vec3(2.4,4.4,.6)-L+t*.12);c=mix(A*.5,B*.95,smoothstep(-.35,.35,k));c=mix(c,vec3(.98,.86,.9),smoothstep(.72,.98,m)*.5);
      c*=.35+.65*smoothstep(.0,.14,abs(k));return mix(c,vec3(.08,.03,.14),smoothstep(.13,.04,d));`,
    veil: .57, grain: { c: 8, f: 'pane', vx: 130, vy: -90, g: 10 },
  },
  // ледяная крупа сечёт наискось, внизу каток, и всё на нём отражается
  'sleet-storm': {
    gl: `float G=.27;vec3 c=mix(vec3(.16,.23,.32),vec3(.32,.4,.5),fb(vec2(u.x*1.3+t*.25,u.y*2.)));
      float M=smoothstep(.015,-.015,u.y-G),y=u.y<G?G+(G-u.y)*1.4:u.y;for(int i=0;i<3;i++){float q=float(i);vec2 p=vec2(u.x+y*.5,y)*vec2(2.,1.15)*(1.+q*.35);p+=vec2(t*(.5+.2*q),t*(1.6+.4*q));vec2 k=floor(p),f=fract(p)-.5;float r=h(k+q*9.);f+=(vec2(r,h(k+4.))-.5)*.5;c+=smoothstep(.13,.02,length(vec2(f.x,f.y*.4)))*step(.3,r)*vec3(.62,.7,.76)*(1.-.2*q)*(1.-.65*M);}
      c=mix(c,c*.55+vec3(.2,.34,.42)+smoothstep(.05,.0,abs(fract(u.x*.7+u.y*2.2+.3*sin(u.x*3.))-.5)*.4)*vec3(.12,.16,.18),M*.8);return c+smoothstep(.03,.0,abs(u.y-G))*.16;`,
    veil: .5, fast: true, grain: { c: 6, f: 'shard', vx: -160, vy: 120, g: 300 },
  },
};
