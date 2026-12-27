// МАТЕРИАЛЫ ВАРВАРА (заход 3, порция 5.4): чем живёт плитка, пока умение действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену: после исступления в плитке бьётся кровь, после укуса она вся в зубах, после хвоста в кольцах чешуи.
// Все спокойные: стекло без надобности не греет.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** Лезвие секиры с широкой бороздкой; run — чем она налита: заводит vec3 k (цвет), z — готовый шум, e — высота над серединой бороздки. @param {string} run */
const blade = (run) => `float e=u.y-.5-.2*sin(u.x*1.25+.4),d=abs(e),z=n(vec2(u.x*3.2-t*.22,u.y*3.));${run}
      vec3 st=mix(vec3(.115,.12,.145),vec3(.3,.31,.36),n(vec2(u.x*1.6+u.y*3.,u.y*14.)))*(e>0.?1.12:.72);
      vec3 c=mix(st,k,smoothstep(.27,.2,d));c+=smoothstep(.5,.2,d)*k*.16;c=mix(c,vec3(.07,.07,.09),smoothstep(.035,.0,abs(d-.25))*.8);
      return c;`;

/** @type {Record<string, Mat>} */
export const MATS = {
  // исступление: под кожей вздулись жилы, кровь идёт по ним толчками
  frenzy: {
    gl: `vec2 q=u+vec2(.16*fb(u*1.7),.2*fb(u*1.9+7.));float a=abs(sin(q.x*3.1+1.6*sin(q.y*2.6))),b=abs(sin(q.x*1.7-q.y*3.4+1.2));
      float v=max(smoothstep(.26,.03,a),.8*smoothstep(.2,.02,b)),p=.5+.5*sin(t*1.5-u.x*1.7);
      vec3 c=mix(vec3(.12,.015,.025),vec3(.3,.05,.05),fb(u*2.4));c=mix(c,mix(vec3(.4,.06,.07),vec3(.72,.17,.13),p),v);
      return c;`,
    veil: .42, grain: { c: 6, f: 'ember', vx: 170, vy: -70, g: 120 },
  },
  // рывок орла: перья маховых лежат внахлёст, по ним бежит ветер
  'eagle-dash': {
    gl: `float r=u.x*1.5-u.y*.55+.03*sin(t*.35+u.y*2.),i=floor(r),f=fract(r),y=u.y-.1-.12*h(vec2(i,3.));
      float shaft=smoothstep(.06,.02,abs(f-.42)),bar=.5+.5*sin(y*9.+f*2.4+h(vec2(i,1.))*3.),w0=.5+.5*sin(t*.7-r*1.1);
      vec3 c=mix(vec3(.13,.075,.035),vec3(.36,.22,.1),smoothstep(0.,.75,f)*smoothstep(1.,.9,f));c=mix(c,c*vec3(.55,.5,.5),bar*.7);
      c+=smoothstep(.66,.86,f)*smoothstep(1.,.88,f)*vec3(.4,.3,.17)*(.6+.4*w0);c+=shaft*vec3(.34,.28,.18);c*=.86+.22*w0;
      return c;`,
    veil: .44, grain: { c: 8, f: 'dash', vx: 320, vy: -60, g: 60 },
  },
  // полное безрассудство: кованые шипы в ряд, между ними остывает железо
  'reckless-abandon': {
    gl: `vec2 p=vec2(u.x*1.75,u.y*2.);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=fract(p)-.5;float d=abs(f.x)*1.15+abs(f.y);
      float m=smoothstep(.5,.42,d),l=(f.x<0.?.0:1.)*.5+(f.y<0.?.0:1.)*.5,k=.5+.5*sin(t*.8+h(i)*6.3);
      vec3 c=mix(vec3(.2,.05,.02),vec3(.5,.15,.04),k*.8);c=mix(c,mix(vec3(.12,.13,.17),vec3(.4,.42,.49),l),m);c+=m*smoothstep(.14,.02,d)*vec3(.24,.24,.26);
      return c;`,
    veil: .44, grain: { c: 7, f: 'ember', vx: 190, vy: -110, g: 320 },
  },
  // рывок бушующего: земля летит назад, в ней прочерчены борозды от шипов
  'battlerager-charge': {
    gl: `float s=t*.3;vec2 p=vec2(u.x*1.1+s*.75,u.y);float g=0.;for(int i=0;i<3;i++){float q=float(i),y=.2+q*.3+.05*sin(p.x*1.6+q*2.);float d=u.y-y;g=max(g,smoothstep(.07,.015,abs(d)));}
      float r=fb(vec2(p.x*2.2,u.y*3.2));vec3 c=mix(vec3(.15,.085,.045),vec3(.52,.33,.18),smoothstep(.25,.75,r));c=mix(c,vec3(.055,.03,.025),g*.85);
      c+=smoothstep(.62,.8,n(vec2(p.x*5.,u.y*7.)))*vec3(.16,.13,.1)*(1.-g);
      return c;`,
    veil: .44, grain: { c: 9, f: 'dash', vx: 300, vy: -90, g: 260 },
  },
  // форма зверя, укус: верхний и нижний ряд зубов, между ними жаркая глотка
  'beast-bite': {
    gl: `float o=.05*sin(t*.8),x=u.x*2.1,f=abs(fract(x)-.5)*2.,g=abs(fract(x+.5)-.5)*2.;float a=1.-.12-(1.-f*f)*.34+o,b=.12+(1.-g*g)*.3-o;
      float T=smoothstep(-.03,.03,u.y-a),B=smoothstep(-.03,.03,b-u.y),k=.5+.5*sin(t*.8);
      vec3 c=mix(vec3(.13,.012,.03),vec3(.45,.08,.08),smoothstep(.55,.05,abs(u.y-.5))*(.55+.45*k));
      vec3 z=mix(vec3(.36,.3,.22),vec3(.62,.55,.43),fb(u*2.6));c=mix(c,z,max(T,B));
      c=mix(c,vec3(.34,.09,.09),max(smoothstep(.9,.96,u.y),smoothstep(.1,.04,u.y)));
      return c;`,
    veil: .5, grain: { c: 8, f: 'pane', vx: 130, vy: -50, g: 260 },
  },
  // форма зверя, когти: косматая шерсть, сквозь неё четыре свежие борозды
  'beast-claws': {
    gl: `float w0=.05*sin(t*.6+u.x*1.5);vec2 p=vec2(u.x+u.y*.45+w0,u.y);float hair=n(vec2(p.x*13.,p.y*2.1)),h2=n(vec2(p.x*24.+5.,p.y*3.));
      vec3 c=mix(vec3(.1,.055,.035),vec3(.38,.23,.13),hair*.65+h2*.35);
      float x=u.x-w*.5+u.y*.35-.17,g=0.;for(int i=0;i<4;i++){float q=(float(i)-1.5)*.34;float th=.1*sin(clamp((u.y-.04-.03*float(i))/.88,0.,1.)*3.14);g=max(g,smoothstep(th,th*.35,abs(x-q))*step(.012,th));}
      float k=.5+.5*sin(t*1.1-u.y*2.);c=mix(c,mix(vec3(.42,.03,.03),vec3(.78,.2,.12),k),g);
      return c;`,
    veil: .44, grain: { c: 8, f: 'dash', vx: 180, vy: -90, g: 200 },
  },
  // форма зверя, хвост: чешуйчатые кольца переползают друг за другом
  'beast-tail': {
    gl: `float y=u.y+.13*sin(u.x*1.5+t*.2),r=y*1.5,i=floor(r),f=fract(r)-.5;float s=mod(i,2.)*2.-1.,x=u.x*1.5+s*t*.06,v=f*2.+1.;
      vec2 q=vec2(fract(x+.5*mod(floor(v),2.))-.5,fract(v)-.5);float sc=smoothstep(.475,.27,length(q*vec2(1.,.98))),rd=sqrt(max(0.,1.-f*f*4.));
      vec3 c=mix(vec3(.08,.045,.03),vec3(.46,.3,.18),sc*(.75+.25*h(vec2(floor(x),i))));c*=.28+.8*rd;c+=smoothstep(.93,1.,rd)*vec3(.09,.07,.04);
      return c;`,
    veil: .44, grain: { c: 8, f: 'pane', vx: 170, vy: -70, g: 260 },
  },
  // стихийный тесак: воронёное лезвие, по бороздке идёт то, чем его налили; у каждой стихии своё вещество (id.стихия)
  'elemental-cleaver': { gl: blade('vec3 k=mix(vec3(.3,.18,.07),vec3(.6,.42,.18),z);'), veil: .44, grain: { c: 7, f: 'ember', vx: 190, vy: -110, g: 40 } },
  'elemental-cleaver.fire': { gl: blade('z=fb(vec2(u.x*2.2-t*.16,u.y*2.6-t*.34));vec3 k=mix(vec3(.4,.06,.02),vec3(.86,.44,.12),smoothstep(.3,.72,z));'), veil: .46, grain: { c: 7, f: 'ember', vx: 170, vy: -170, g: -60 } },
  'elemental-cleaver.cold': { gl: blade('vec2 j=vec2(u.x*2.4+u.y*1.6,u.y*3.1-u.x*1.2),ij=floor(j);float l=h(ij),rim=smoothstep(.36,.5,max(abs(fract(j.x)-.5),abs(fract(j.y)-.5)));z=.5+.5*sin(t*.6+l*6.3);vec3 k=mix(vec3(.12,.27,.42),vec3(.34,.56,.7),l*.7+z*.25)+rim*vec3(.16,.2,.2);'), veil: .46, grain: { c: 8, f: 'shard', vx: 160, vy: -50, g: 210 } },
  'elemental-cleaver.acid': { gl: blade('float b=0.;for(int i=0;i<6;i++){float q=float(i),r=.05+.05*h(vec2(q,4.));vec2 o=vec2(w*(.1+.16*q)+.05*sin(t*.4+q),.5+.2*sin((w*(.1+.16*q))*1.25+.4)+.09*sin(t*.55+q*2.1));float e=length(u-o);b=max(b,smoothstep(r,r-.03,e)*(.45+.55*smoothstep(r-.06,r,e)));}vec3 k=mix(vec3(.13,.3,.04),vec3(.36,.56,.1),z)+b*vec3(.22,.28,.08);'), veil: .46, grain: { c: 7, f: 'puff', vx: 120, vy: -60, g: 200 } },
  'elemental-cleaver.snd': { gl: blade('float a=.5+.5*sin(length(u-vec2(-.4,.5))*15.-t*1.3);vec3 k=mix(vec3(.16,.13,.34),vec3(.5,.45,.72),a*a);'), veil: .46, grain: { c: 7, f: 'pane', vx: 240, vy: -30, g: 40 } },
  'elemental-cleaver.elec': { gl: blade('float y=(n(vec2(u.x*5.,1.+t*.07))-.5)*.36,y1=(n(vec2(u.x*6.+9.,4.-t*.06))-.5)*.34,a=.5+.5*sin(u.x*2.6-t*1.3);vec3 k=vec3(.09,.15,.36)+(smoothstep(.1,.0,abs(e-y))*(.35+.65*a)+smoothstep(.07,.0,abs(e-y1))*(.7-.6*a))*vec3(.42,.52,.52);'), veil: .46, grain: { c: 7, f: 'dash', vx: 300, vy: -60, g: 40 } },
};
