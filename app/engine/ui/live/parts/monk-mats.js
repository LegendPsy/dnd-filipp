// МАТЕРИАЛЫ МОНАХА (заход 3, порция 5.9): вещество включённого умения под стеклом плитки. Как устроено: ../glass-mats.js.
// Закон части: вещи монастыря и дороги (песок, ветер, глина, вино, сталь, тушь), всё тихо; спешат только листья рывка.

/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const MATS = {
  // ── монах ── сад камней: борозды граблей обходят камни кругами, солнце медленно идёт и меняет тени
  'patient-defense': {
    gl: `vec2 a=vec2(w*.26,.42),b=vec2(w*.8,.66);float d=min(length((u-a)*vec2(.9,1.)),length(u-b)*1.12),r=smoothstep(.62,.38,d),q=mix(u.y*5.2+.12*sin(u.x*1.3),d*5.2,r),s=sin(q*6.28+1.2*sin(t*.07));
      vec3 c=mix(vec3(.25,.2,.14),vec3(.5,.42,.3),.5+.5*s)*(.86+.2*n(u*24.));float k=smoothstep(.17,.14,d);vec3 g=mix(vec3(.13,.13,.15),vec3(.33,.33,.35),smoothstep(-.12,.16,(u.y-(length(u-a)<length(u-b)?a.y:b.y))+.05*sin(t*.09)));return mix(c*(1.-.45*smoothstep(.24,.15,d)),g,k);`,
    veil: .46, grain: { c: 4, f: 'puff', vx: 40, vy: -20, g: 220 },
  },
  // рывок: листья летят по прямой, за ними вытянулся воздух
  'step-of-the-wind-dash': {
    gl: `float y=u.y*7.,i=floor(y),v=.55+.5*h(vec2(i,3.));vec3 c=mix(vec3(.05,.15,.15),vec3(.1,.26,.24),u.y);float s=fract((u.x-t*v)*.42+h(vec2(i,9.))),f=fract(y)-.5;c+=smoothstep(.0,.75,s)*smoothstep(1.,.86,s)*smoothstep(.34,.05,abs(f))*vec3(.13,.24,.2);
      for(int j=0;j<4;j++){float k=float(j),x=mod(k*.71+t*(.62+.13*k),w+.6)-.3,Y=.16+.23*k+.03*sin(t*1.1+k*2.);vec2 p=u-vec2(x,Y);float a=.25*sin(t*.9+k);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float r=abs(p.y)+p.x*p.x*2.6-.075;c=mix(c,mix(vec3(.5,.42,.13),vec3(.62,.27,.1),h(vec2(k,5.))),smoothstep(.02,-.02,r));}return c;`,
    fast: true, veil: .46, grain: { c: 6, f: 'dash', vx: 340, vy: -20, g: 0 },
  },
  // отход: воздух обтекает и смыкается за спиной
  'step-of-the-wind-disengage': {
    gl: `vec2 p=u-vec2(w*.5+.05*sin(t*.16),.5);float R=.3,d=max(dot(p,p),.02),y=p.y*(1.-R*R/d),x=p.x*(1.+R*R/d),o=smoothstep(R-.02,R+.05,sqrt(d));float l=.5+.5*sin(y*21.),m=smoothstep(.3,.75,n(vec2(x*2.2-t*.3,floor(y*3.34+.25)*5.3)));
      vec3 c=mix(vec3(.08,.13,.24),vec3(.14,.22,.33),.5+.5*sin(y*3.));c+=l*l*m*vec3(.2,.27,.27);return mix(mix(vec3(.05,.08,.17),vec3(.1,.15,.27),u.y),c,o);`,
    veil: .44, grain: { c: 7, f: 'dash', vx: 60, vy: -160, g: 0 },
  },
  // пустой сосуд: тонкие стенки, внутри ничего, сквозь него видно туман за ним
  'empty-body': {
    gl: `vec2 p=vec2(u.x-w*.5,u.y-.5);float W=.34+.17*sin(clamp(u.y,0.,1.)*3.14)-.13*smoothstep(.68,.9,u.y),e=abs(p.x)-W-.012*sin(t*.17+u.y*3.);float f=fb(vec2(u.x*1.7+t*.03,u.y*2.4-t*.02));vec3 c=mix(vec3(.13,.12,.24),vec3(.33,.31,.46),f);
      float in_=smoothstep(.02,-.02,e);c=mix(c,c*.42+vec3(.02,.03,.06),in_);c+=smoothstep(.045,.0,abs(e))*vec3(.4,.42,.44)+smoothstep(.03,.0,abs(e+.09))*vec3(.09,.1,.13);return c;`,
    veil: .44, grain: { c: 9, f: 'pane', vx: 20, vy: -40, g: -20 },
  },
  // ── открытая ладонь ── песок на звучащей пластине собрался в узор, звук плывёт, и узор перестраивается
  'quivering-palm': {
    gl: `vec2 p=vec2((u.x-w*.5)/1.15,u.y-.5)*3.1416;float s=.5+.5*sin(t*.2),A=cos(p.x*2.)*cos(p.y*3.)-cos(p.x*3.)*cos(p.y*2.),B=cos(p.x*4.)*cos(p.y)+cos(p.x)*cos(p.y*4.),v=mix(A,B,smoothstep(.2,.8,s));
      vec3 c=mix(vec3(.1,.06,.08),vec3(.2,.11,.12),u.y);return c+smoothstep(.34,.0,abs(v))*(.65+.5*n(u*26.))*vec3(.44,.34,.22);`,
    veil: .44, grain: { c: 4, f: 'puff', vx: 90, vy: -110, g: 160 },
  },
  // ── тень ── две лужи темноты, и темнота перетекает из одной в другую
  'shadow-step': {
    gl: `float s=.5+.5*sin(t*.14);vec2 a=vec2(w*.2,.42),b=vec2(w*.8,.58),q=u+.05*vec2(n(u*3.+t*.1),n(u*3.-t*.1+8.));float f=mix(.13,.05,s)/max(dot(q-a,q-a),.01)+mix(.05,.13,s)/max(dot(q-b,q-b),.01)+1.5*smoothstep(.045+.1*abs((q.x-a.x)/(b.x-a.x)-.5),.0,abs(q.y-.035*sin(q.x*5.-t*.3)-mix(a.y,b.y,(q.x-a.x)/(b.x-a.x))))*smoothstep(a.x-.05,a.x+.1,q.x)*smoothstep(b.x+.05,b.x-.1,q.x);
      vec3 c=mix(vec3(.24,.2,.36),vec3(.42,.37,.55),fb(u*vec2(1.6,2.4)+vec2(t*.02,0.)));float k=smoothstep(.75,1.25,f);return mix(c,vec3(.03,.02,.06),k)+smoothstep(.32,.0,abs(f-.95))*vec3(.16,.09,.26);`,
    veil: .42, grain: { c: 9, f: 'puff', vx: 160, vy: 10, g: 0 },
  },
  // тёмный плащ: тяжёлые складки, по гребням лиловый кант
  'shadow-cloak': {
    gl: `float x=u.x+.12*u.y+.05*sin(u.y*2.6+t*.13),q=x*2.5+.45*sin(x*1.9+t*.07),f=fract(q),s=smoothstep(.0,.62,f)*smoothstep(1.,.86,f);vec3 c=mix(vec3(.035,.03,.06),vec3(.24,.2,.35),s)*(.8+.3*n(u*vec2(30.,6.)));return c+smoothstep(.09,.0,abs(f-.8))*vec3(.36,.18,.56)*(.6+.4*sin(u.y*2.+t*.1+floor(q)*2.));`,
    veil: .4, grain: { c: 8, f: 'shard', vx: 60, vy: -60, g: 60 },
  },
  // ── пьяный мастер ── вино в чаше качается, со дна идут пузырьки
  'drunken-technique': {
    gl: `float k=sin(t*.6)*.1,l=.68+k*(u.x/w-.5)*2.+.018*sin(u.x*7.-t*.8),z=smoothstep(.012,-.012,u.y-l);vec3 c=mix(vec3(.2,.1,.05),vec3(.3,.17,.09),u.y);vec3 v=mix(vec3(.34,.1,.03),vec3(.68,.33,.08),smoothstep(.0,1.,u.y/l+.18*fb(u*2.5+vec2(k*2.,0.))));
      for(int i=0;i<6;i++){float j=float(i),y=fract(j*.37+t*(.035+.012*h(vec2(j,1.))));vec2 p=u-vec2(w*(.1+.16*j)+.03*sin(t*.5+j*2.)+k*.4*y,y*l);float r=length(p),R=.02+.016*h(vec2(j,4.));v+=smoothstep(.022,.0,abs(r-R))*vec3(.22,.17,.08)*smoothstep(1.,.85,y)*smoothstep(.0,.12,y);}
      return mix(c,v,z)+smoothstep(.03,.0,abs(u.y-l))*vec3(.2,.15,.07);`,
    veil: .44, grain: { c: 6, f: 'puff', vx: 50, vy: 60, g: 320 },
  },
  // стол трактира: доски и мокрые круги от чаш, одни сохнут, другие свежие
  'drunkards-luck': {
    gl: `float b=floor(u.y*2.6),g=fb(vec2(u.x*1.3+b*7.,u.y*17.)+.6*fb(u*2.));vec3 c=mix(vec3(.2,.11,.06),vec3(.5,.31,.17),g);c*=.6+.4*smoothstep(.0,.05,abs(fract(u.y*2.6+.5)-.5));
      for(int i=0;i<4;i++){float k=float(i),a=.62+.38*sin(t*.1+k*1.7),r=length(u-vec2(w*(.16+.24*k),.34+.36*h(vec2(k,2.)))),R=.24+.03*k;c*=1.-.7*a*smoothstep(.06,.02,abs(r-R));c+=a*smoothstep(.02,.0,abs(r-R+.03))*vec3(.4,.3,.19);}return c;`,
    veil: .44, grain: { c: 6, f: 'puff', vx: 30, vy: -60, g: 200 },
  },
  // ── кэнсэй ── клинок вплотную: сталь, туманная волна закалки, ниже светлое лезвие
  'agile-parry': {
    gl: `float l=.44+.07*sin(u.x*4.6)+.05*sin(u.x*9.7+1.)+.012*sin(t*.15+u.x*3.),d=u.y-l;vec3 c=mix(vec3(.17,.2,.25),vec3(.29,.32,.38),fb(vec2(u.x*2.2,u.y*14.)));vec3 e=mix(vec3(.5,.54,.6),vec3(.36,.4,.46),smoothstep(.0,.4,l-u.y));
      c=mix(e,c,smoothstep(-.03,.03,d));float m=smoothstep(.2,.0,abs(d-.05))*(.35+.75*fb(vec2(u.x*4.+t*.05,u.y*7.-t*.02)));c+=m*vec3(.15,.17,.19);return c*(1.-.45*smoothstep(.8,.86,u.y))+smoothstep(.02,.0,abs(u.y-.83))*vec3(.14);`,
    veil: .46, grain: { c: 7, f: 'shard', vx: 180, vy: -50, g: 120 },
  },
  // мазки киновари по тёмной бумаге: краска густая у начала, к концу кисть сохнет
  'kenseis-shot': {
    gl: `vec3 c=mix(vec3(.09,.075,.09),vec3(.17,.14,.15),fb(u*vec2(7.,9.)));vec2 p=u-vec2(w*.2,.52);float r=length(p),a=atan(p.y,p.x)/6.283+.5,R=.33+.02*sin(a*9.),W=mix(.1,.03,a),b=n(vec2(r*52.,a*5.)),D=mix(.0,.62,a);
      float s=smoothstep(.03,-.02,abs(r-R)-W)*smoothstep(D-.12,D+.2,b);float y=.5+.05*sin(u.x*2.4),x=(u.x-w*.36)/(w*.6),z=smoothstep(.02,-.02,abs(u.y-y)-.15*(1.-.5*x))*step(0.,x)*smoothstep(x*.9-.2,x*.9+.12,n(vec2(u.x*3.,u.y*46.)));
      float k=max(s,z);return mix(c,mix(vec3(.62,.1,.05),vec3(.86,.26,.13),.5*n(u*5.+t*.05)+.5*b),k);`,
    veil: .42, grain: { c: 6, f: 'shard', vx: 150, vy: -40, g: 160 },
  },
};
