// МАТЕРИАЛЫ БАРДА (заход 1, порция 3.5): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: мантия осталась лежать складками, клинки сомкнулись плетением, рассказанная сова смотрит из темноты.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // золотые струны держат середину, лиловый шум лезет с краёв и глохнет, не дойдя до них
  countercharm: {
    gl: `float e=min(u.x,w-u.x)*.7+.12,b=fb(u*2.6+vec2(t*.05,-t*.07)),k=smoothstep(.2,.95,e+b*.35);
      vec3 c=mix(vec3(.36,.11,.4)*(.45+b),vec3(.09,.06,.03),k);
      for(int i=0;i<4;i++){float q=float(i),y=.14+q*.24,a=.035*sin(u.x*(2.2+q*.5)*3.14)*sin(t*(1.1+q*.17));
      float d=abs(u.y-y-a);c+=k*(smoothstep(.05,.0,d)*vec3(.8,.58,.2)+smoothstep(.17,.0,d)*vec3(.2,.13,.03));}
      return c;`,
    veil: .42, grain: { c: 6, f: 'dash', vx: 170, vy: -50, g: 20 },
  },
  // пойманная тень: синий дымок бьётся о стенки, вокруг него светлеет стекло сосуда
  'mantle-of-whispers-capture': {
    gl: `vec2 p=vec2((u.x-w*.5+.62*sin(t*.33))/1.05,u.y-.5+.14*sin(t*.47));
      float r=length(p+.16*vec2(fb(u*2.2+t*.12)-.5,fb(u*2.2-t*.1+7.)-.5)),b=smoothstep(.62,.08,r);
      vec3 c=mix(vec3(.08,.07,.13),vec3(.13,.13,.2),u.y);
      c=mix(c,vec3(.3,.22,.6),b*.85);
      float x=min(u.x,w-u.x),g=smoothstep(.16,.04,abs(x-.16))+smoothstep(.1,.02,abs(u.y-.9))*.6;c+=g*vec3(.2,.24,.34);
      for(int i=0;i<2;i++){float s=float(i)*2.-1.;c+=smoothstep(.085,.03,length((p-vec2(s*.15,.06))*vec2(1.,.75)))*vec3(.6,.55,.85);}
      return c;`,
    veil: .42, grain: { c: 8, f: 'puff', vx: 120, vy: -70, g: -30 },
  },
  // чужой плащ надет поверх: швы чужой одежды, а под распахнутой полой видно свою, тёплую
  'mantle-of-whispers': {
    gl: `float s=u.x-w*.5+.1*sin(t*.4)*(1.-u.y),o=.1+.2*(1.-u.y)+.05*sin(t*.4),k=smoothstep(o,o+.07,abs(s));
      float f=sin(abs(s)*11.+u.y*1.6+.5*sin(t*.3));
      vec3 a=mix(vec3(.1,.08,.2),vec3(.25,.2,.44),.5+.5*f),b=mix(vec3(.3,.12,.06),vec3(.55,.3,.1),fb(u*3.));
      vec3 c=mix(b,a,k);c+=smoothstep(.055,.0,abs(abs(s)-o-.05))*vec3(.34,.32,.46);
      c+=smoothstep(.1,.02,length(vec2(s,u.y-.86)))*vec3(.4,.42,.55);
      return c;`,
    veil: .4, grain: { c: 9, f: 'pane', vx: 140, vy: -40, g: 120 },
  },
  // тяжёлые складки мантии, внизу золотая кайма
  'mantle-of-majesty': {
    gl: `float x=u.x*5.2+.35*sin(t*.32+u.y*1.4)*(1.2-u.y),f=.5+.5*sin(x*3.14+.6*sin(x*1.3));
      vec3 c=mix(vec3(.1,.03,.15),vec3(.4,.17,.47),f*f*(.75+.25*u.y));
      float y=.17+.05*sin(x*3.14),h=smoothstep(.1,.05,abs(u.y-y));c=mix(c,vec3(.56,.38,.11)*(.6+.5*f),h);
      return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 130, vy: -50, g: 150 },
  },
  // гранёный алмаз: свет переходит с грани на грань
  'unbreakable-majesty': {
    gl: `vec2 p=vec2(u.x*1.15,u.y*1.5),i=floor(p),f=fract(p);float s=step(f.x,f.y)+2.*step(1.-f.x,f.y);
      float a=s*1.57+dot(i,vec2(1.9,2.7)),l=.5+.5*sin(a+t*.6);
      vec3 c=mix(vec3(.07,.12,.2),vec3(.32,.42,.56),l*l);
      float e=min(min(abs(f.x-f.y),abs(1.-f.x-f.y))*.7,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
      c+=smoothstep(.06,.0,e)*vec3(.32,.36,.42)*(.4+.6*l);
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 190, vy: -60, g: 90 },
  },
  // след рапиры: восьмёрка, по которой бежит блеск
  'blade-flourish': {
    gl: `vec3 c=mix(vec3(.05,.06,.1),vec3(.1,.12,.18),fb(u*2.));float m=9.,q=0.;
      for(int i=0;i<30;i++){float a=float(i)*.2094;vec2 g=vec2(w*.5+sin(a)*w*.42,.5+sin(a*2.)*.33);float d=length(u-g);if(d<m){m=d;q=a;}}
      float run=.5+.5*cos(q-t*.95);
      c+=smoothstep(.13,.03,m)*vec3(.36,.42,.54)*(.35+.75*run*run*run);c+=smoothstep(.26,.05,m)*vec3(.07,.09,.14);
      return c;`,
    veil: .4, grain: { c: 6, f: 'dash', vx: 260, vy: -30, g: 30 },
  },
  // клинки сошлись плетением: внахлёст, как прутья
  'defensive-flourish': {
    gl: `float a=(u.x+u.y)*2.1+t*.05,b=(u.x-u.y)*2.1-t*.05,fa=abs(fract(a)-.5),fb1=abs(fract(b)-.5);
      float o=mod(floor(a)+floor(b),2.),A=smoothstep(.2,.15,fa),B=smoothstep(.2,.15,fb1);
      vec3 st=vec3(.36,.41,.5),c=vec3(.05,.06,.09);
      vec3 ca=st*(.35+.85*smoothstep(.2,.0,fa)),cb=st*(.35+.85*smoothstep(.2,.0,fb1))*.8;
      c=o>.5?mix(mix(c,cb,B),ca,A):mix(mix(c,ca,A),cb,B);
      c*=.8+.3*sin(u.x*1.6-t*.7);return c;`,
    veil: .44, grain: { c: 8, f: 'dash', vx: 220, vy: -60, g: 160 },
  },
  // дощечки оживлённой мебели пританцовывают, каждая в свой черёд
  'animating-performance': {
    gl: `float x=u.x*2.3,i=floor(x),f=fract(x),z=.07*sin(t*1.25+i*2.1),y=u.y-z;
      float r=fb(vec2(f*2.+i*7.,y*1.1+i))*.6+.4*sin((f+.18*sin(y*4.+i))*17.);
      vec3 c=mix(vec3(.2,.1,.04),vec3(.45,.26,.11),.35+.4*r);
      c*=smoothstep(.0,.06,f)*smoothstep(1.,.94,f);c*=.45+.55*smoothstep(.0,.1,y-.08)*smoothstep(.0,.1,.93-y);
      c+=smoothstep(.05,.02,length(vec2((f-.5)/2.3,y-.8)))*vec3(.32,.26,.14);
      return c;`,
    veil: .42, grain: { c: 9, f: 'pane', vx: 170, vy: -110, g: 330 },
  },
  // раскрытая книга духов: строки, корешок, над ними стелется бледный дым
  'tales-from-beyond': {
    gl: `float s=abs(u.x-w*.5),y=u.y+.07*sin(min(s*1.5,3.));
      vec3 c=mix(vec3(.2,.16,.1),vec3(.36,.3,.2),smoothstep(.0,.5,s));
      float l=y*5.5,k=smoothstep(.2,.1,abs(fract(l)-.5))*step(.13,s)*smoothstep(.25,.45,n(vec2(s*5.+floor(l)*3.7,floor(l)*5.+step(w*.5,u.x)*9.)));
      c=mix(c,vec3(.09,.06,.05),k*.75);
      float f=smoothstep(.42,.85,fb(vec2(u.x*1.5-t*.09,u.y*2.2-t*.05)+fb(u*2.+t*.04)));c=mix(c,vec3(.3,.56,.55),f*.75);
      return c;`,
    veil: .44, grain: { c: 9, f: 'pane', vx: 170, vy: -90, g: 40 },
  },
  // сова не сводит глаз: два круга в темноте, изредка прикрывает веки
  'tale-1': {
    gl: `vec3 c=mix(vec3(.05,.1,.12),vec3(.12,.23,.25),fb(vec2(u.x*2.,u.y*5.)));
      float r=smoothstep(.12,.0,abs(fract(u.y*2.6+.35*abs(sin(u.x*4.1)))-.5))*.1;c+=r*vec3(.7,1.,1.);
      float b=smoothstep(.93,1.,sin(t*.42));vec2 g=vec2(.06*sin(t*.3),0.);
      for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 p=u-vec2(w*.5+s*.46,.52);float d=length(p),o=smoothstep(.36,.32,d);
      vec3 e=mix(vec3(.6,.42,.1),vec3(.42,.24,.05),smoothstep(.1,.34,d));e=mix(e,vec3(.02,.04,.05),smoothstep(.17,.13,length(p-g)));
      e=mix(e,vec3(.16,.3,.32),smoothstep(-.02,.06,p.y+.38-b*.78+.0)*b);c=mix(c,e,o);c+=smoothstep(.05,.0,abs(d-.36))*vec3(.2,.32,.32);}
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 110, vy: -60, g: 50 },
  },
  // меч мстителя стоит наготове, от него расходится сила
  'tale-5': {
    gl: `vec2 p=vec2(abs(u.x-w*.5),u.y-.5);float d=length(p*vec2(.8,1.)),k=fract(d*1.15-t*.16);
      vec3 c=mix(vec3(.05,.08,.13),vec3(.1,.19,.24),fb(u*2.));c+=smoothstep(.3,.0,abs(k-.5))*vec3(.14,.24,.32)*smoothstep(1.9,.2,d);
      float b=smoothstep(.075,.055,p.x+max(0.,p.y-.3)*.4)*step(-.18,p.y),g=smoothstep(.04,.02,abs(p.y+.2))*step(p.x,.26),h1=smoothstep(.05,.035,p.x)*step(p.y,-.2);
      c=mix(c,vec3(.45,.6,.62)*(.75+.5*step(u.x,w*.5)),b);c=mix(c,vec3(.55,.4,.14),max(g,h1));
      return c;`,
    veil: .42, grain: { c: 9, f: 'shard', vx: 210, vy: -50, g: 70 },
  },
  // дорога уходит вдаль, столбы медленно проплывают мимо
  'tale-6': {
    gl: `float y=clamp(.8-u.y,.03,1.),x=(u.x-w*.5)/y;vec3 c=mix(vec3(.1,.2,.24),vec3(.22,.34,.36),smoothstep(.8,1.,u.y));
      if(u.y<.8){float z=.34/y+t*.22,r=smoothstep(1.75,1.6,abs(x));c=mix(vec3(.06,.14,.13),vec3(.1,.21,.17),n(vec2(x*2.,z*3.)));
      c=mix(c,mix(vec3(.26,.24,.18),vec3(.34,.31,.23),n(vec2(x*4.,z*6.))),r);
      float m=abs(fract(z*1.6)-.5);c=mix(c,vec3(.58,.54,.4),smoothstep(.13,.07,abs(x))*smoothstep(.3,.2,m)*smoothstep(.02,.2,y));
      float q=abs(fract(z*.8)-.5);c=mix(c,vec3(.42,.6,.58),smoothstep(.22,.12,abs(abs(x)-2.1))*smoothstep(.13,.08,q)*smoothstep(.02,.2,y));}
      return c;`,
    veil: .42, grain: { c: 7, f: 'puff', vx: 210, vy: -20, g: 60 },
  },
  // саван висит, и из-под него проступает лицо; исчезает и проступает снова
  'tale-8': {
    gl: `float f=sin(u.x*7.+1.1*sin(u.y*2.+t*.24)+t*.12),a=.5+.5*sin(t*.5);vec2 p=vec2(u.x-w*.5-.3*sin(t*.17),u.y-.5);
      vec3 c=mix(vec3(.11,.19,.2),vec3(.32,.44,.44),.5+.5*f);
      float d=length(p*vec2(1.25,1.)),o=a*smoothstep(.5,.25,d);c=mix(c,vec3(.42,.55,.54),o*.7);
      for(int i=0;i<2;i++){float s=float(i)*2.-1.;c=mix(c,vec3(.03,.08,.1),a*smoothstep(.12,.06,length((p-vec2(s*.15,.08))*vec2(1.2,.8))));}
      c=mix(c,vec3(.03,.08,.1),a*smoothstep(.1,.05,length((p+vec2(0.,.2))*vec2(1.2,.75))));
      return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: 90, vy: -90, g: -40 },
  },
};
