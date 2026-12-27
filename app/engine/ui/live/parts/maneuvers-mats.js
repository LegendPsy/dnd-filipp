// МАТЕРИАЛЫ ПРИЁМОВ И ВЫСТРЕЛОВ (заход 3, порция 5.3): чем живёт плитка, пока приём действует. Как писать: ../glass-mats.js.
// Рисунок продолжает сцену, все спокойные.

/** @typedef {import('../glass-mats.js').Mat} Mat */

/** @type {Record<string, Mat>} */
export const MATS = {
  // утоптанная земля: на ней по очереди проступают следы лёгких шагов и затягиваются пылью
  'man-evasive-footwork': {
    gl: `vec3 c=mix(vec3(.2,.15,.1),vec3(.37,.29,.19),fb(u*3.2));c*=.82+.3*n(u*22.);
      for(int i=0;i<5;i++){float q=float(i),s=mod(q,2.)*2.-1.,a=.5+.35*s;vec2 p=u-vec2(w*(.14+.18*q),.5+.2*s);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
      float k=smoothstep(.0,.18,fract(t*.11-q*.2))*(1.-smoothstep(.35,.95,fract(t*.11-q*.2))),d=min(length(p*vec2(1.,1.9))-.12,length((p+vec2(.2,0.))*vec2(1.,1.35))-.07);
      c=mix(c,vec3(.13,.095,.06),smoothstep(.02,-.02,d)*k*.85);c+=smoothstep(.03,.0,abs(d-.012))*k*vec3(.26,.2,.12);}
      return c;`,
    veil: .42, grain: { c: 11, f: 'puff', vx: 150, vy: -60, g: 160 },
  },
  // два стекла со сталью: одно видно насквозь, под ним, чуть в стороне, второе, настоящее
  'man-feinting-attack': {
    gl: `float s=.16*sin(t*.45);vec2 p=u-vec2(w*.5,.5);float a=p.x*.8+p.y*.6,b=(p.x+s)*.8-(p.y+s*.3)*.6;
      vec3 c=mix(vec3(.09,.11,.16),vec3(.2,.24,.32),fb(vec2(a*2.,p.y*14.)));
      float m=smoothstep(.11,.09,abs(b)),e=smoothstep(.02,.004,abs(abs(b)-.1)),o=smoothstep(.13,.11,abs(a)),r=smoothstep(.02,.004,abs(abs(a)-.12));
      c=mix(c,mix(vec3(.34,.39,.48),vec3(.5,.55,.63),step(0.,a))*(.8+.3*n(vec2(p.y*30.,a*4.))),o);c+=r*vec3(.3,.33,.38);
      float g=.45+.3*sin(t*.45+1.);c=mix(c,vec3(.45,.55,.72),m*.34*g);c+=e*vec3(.3,.38,.5)*g;return c;`,
    veil: .46, grain: { c: 4, f: 'pane', vx: 170, vy: -50, g: 90 },
  },
  // натянутая тетива мышц: сухожилия вдоль плитки, медленно набирают силу и отпускают
  'man-lunging-attack': {
    gl: `float z=.5+.5*sin(t*.6),v=(u.y-.5)*(1.+.5*z*(1.-abs(u.x/w-.5)*2.)),y=v*8.,i=floor(y),f=fract(y)-.5,q=h(vec2(i,3.));
      float s=sin(f*3.14159+1.5708),r=n(vec2(u.x*2.2-t*.12*(1.+q),i*4.+f*2.));vec3 c=mix(vec3(.16,.05,.04),vec3(.52,.2,.12),s*(.5+.6*r));
      c+=smoothstep(.75,1.,s)*vec3(.24,.15,.09)*(.4+.6*z);c*=.75+.25*smoothstep(.5,.3,abs(f));return c;`,
    veil: .42, grain: { c: 9, f: 'dash', vx: 240, vy: -20, g: 40 },
  },
  // две половины щита, светлая и тёмная, медленно меняются местами по кругу
  'man-bait-and-switch': {
    gl: `vec2 p=u-vec2(w*.5,.5);float l=length(p),a=atan(p.y,p.x)-t*.22,k=sin(a+l*2.6),m=smoothstep(-.05,.05,k);
      vec3 x=mix(vec3(.17,.1,.06),vec3(.42,.27,.15),n(vec2(p.x*2.4,p.y*16.))),y=mix(vec3(.12,.16,.22),vec3(.32,.39,.49),fb(p*5.));
      vec3 c=mix(x,y,m);c+=smoothstep(.12,.0,abs(k))*vec3(.3,.25,.15)*smoothstep(.02,.2,l);c+=smoothstep(.02,.005,abs(l-.13))*vec3(.26,.24,.2);c=mix(c,c*1.35,smoothstep(.13,.09,l));
      return c;`,
    veil: .44, grain: { c: 11, f: 'shard', vx: 150, vy: -60, g: 260 },
  },
  // колючая чаща: плети крест-накрест, между ними темнота; медленно стягиваются
  'shot-grasping-arrow': {
    gl: `vec3 c=mix(vec3(.03,.055,.025),vec3(.09,.15,.05),fb(u*3.));
      for(int i=0;i<4;i++){float q=float(i),s=mod(q,2.)*2.-1.,x=u.x*3.1+q*1.9,y=u.y-.5-(.2+.03*sin(t*.4+q))*sin(x*s+t*.08*s)-(q-1.5)*.13,d=abs(y);
      float j=abs(fract(x*1.1)-.5),r=.034+.05*smoothstep(.12,.0,j)*step(0.,y*s);
      c=mix(c,vec3(.02,.035,.015),smoothstep(r+.035,r,d)*.8);vec3 e=mix(vec3(.16,.27,.08),vec3(.38,.55,.2),smoothstep(r,.0,d+y*.5));c=mix(c,mix(e,vec3(.6,.56,.36),step(.036,d)),smoothstep(r+.008,r-.008,d));}
      return c;`,
    veil: .42, grain: { c: 3, f: 'shard', vx: 120, vy: -60, g: 180 },
  },
};
