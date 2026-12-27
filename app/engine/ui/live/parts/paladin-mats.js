// МАТЕРИАЛЫ ПАЛАДИНА (заход 3, порция 5.5): вещество включённого умения под стеклом плитки. Как устроено: ../glass-mats.js.
// Закон части: каждая клятва своим веществом (paladin.js); движется медленно, но не стоит; края мягкие.

/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const MATS = {
  // ── паладин ── дым ладана поднимается завитками
  'divine-sense': {
    gl: `vec2 p=u*vec2(1.5,1.1)+vec2(0.,-t*.05);p.x+=.35*sin(p.y*3.1+t*.13);float a=fb(p*1.6+fb(p*2.2)*1.3),s=abs(sin(a*7.5+p.y*1.4)),l=smoothstep(.62,.0,s);vec3 c=mix(vec3(.17,.1,.05),vec3(.34,.21,.09),u.y);return c+l*mix(.45,1.,a)*vec3(.3,.25,.17);`,
    veil: .44, grain: { c: 9, f: 'puff', vx: 40, vy: -130, g: -40 },
  },
  // ── преданность ── косой клинок света, в нём пыль
  'sacred-weapon': {
    gl: `float d=(u.x-w*.5)*.62+(u.y-.5)*.9+.16*sin(t*.11),b=smoothstep(.3,.0,abs(d)),e=smoothstep(.07,.0,abs(abs(d)-.23));vec3 c=mix(vec3(.17,.1,.03),vec3(.36,.22,.07),fb(u*3.));c+=b*vec3(.3,.23,.1)+e*vec3(.16,.13,.07);
      float m=n(vec2(u.x*13.-t*.12,u.y*13.+t*.1));return c+smoothstep(.8,.98,m)*b*vec3(.2,.18,.12);`,
    veil: .46, grain: { c: 4, f: 'dash', vx: 150, vy: -90, g: 20 },
  },
  // витраж: стёклышки в свинце, за ними медленно идёт солнце
  'holy-nimbus': {
    gl: `vec2 p=u*vec2(4.2,4.2),i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),q=i+o;float d=length(o+.2+.6*vec2(h(q),h(q+7.3))-f);if(d<a){b=a;a=d;id=q;}else if(d<b)b=d;}
      float k=h(id+3.1)*5.;vec3 g=k<1.?vec3(.12,.27,.6):k<2.?vec3(.58,.15,.14):k<3.?vec3(.56,.38,.1):k<4.?vec3(.1,.42,.27):vec3(.36,.18,.56);float s=.5+.5*sin(u.x*1.7-u.y*.9-t*.16);g*=.55+.5*s;return mix(vec3(.05,.05,.08),g+s*.05,smoothstep(.02,.12,b-a));`,
    veil: .42, grain: { c: 5, f: 'pane', vx: 40, vy: 60, g: 260 },
  },
  // ── древние ── листва, по которой за полторы минуты проходит год
  'elder-champion': {
    gl: `float y=fract(t*.012)*4.;vec3 A=vec3(.24,.42,.16),B=vec3(.52,.27,.08),C=vec3(.36,.42,.5),D=vec3(.5,.27,.37),s=y<1.?mix(A,B,smoothstep(.4,1.,y)):y<2.?mix(B,C,smoothstep(.4,1.,y-1.)):y<3.?mix(C,D,smoothstep(.4,1.,y-2.)):mix(D,A,smoothstep(.4,1.,y-3.));
      vec3 c=s*.34;for(int j=0;j<3;j++){float k=float(j);vec2 p=u*(3.+k*.7)+vec2(k*2.7+.07*sin(t*.4+k),k*1.9),i=floor(p),f=fract(p)-.5;float a=h(i+k)*6.28+.12*sin(t*.5+h(i)*6.),z=cos(a),q=sin(a);f=mat2(z,-q,q,z)*f;float r=abs(f.y)+f.x*f.x*1.5-.23;
      vec3 g=s*(.6+.26*k)*(.8+.4*h(i+4.));g=mix(g,g*1.3,smoothstep(.05,.0,abs(f.y)));c=mix(c,g,smoothstep(.05,-.03,r)*step(.18,h(i+k*9.)));}return c;`,
    veil: .44, grain: { c: 9, f: 'shard', vx: 70, vy: -30, g: 150 },
  },
  // ── мщение ── густой алый сургуч тянется вниз
  'vow-of-enmity': {
    gl: `vec2 p=u*vec2(2.3,1.5)-vec2(0.,t*.035);float a=fb(p+.6*vec2(fb(p*1.7+t*.03),fb(p*1.3-4.))),e=fb(p*1.4+vec2(.04,-.05)+a);vec3 c=mix(vec3(.2,.02,.04),vec3(.56,.09,.08),smoothstep(.2,.8,a));return c+smoothstep(.07,.0,abs(e-.56))*vec3(.3,.13,.1);`,
    veil: .42, grain: { c: 0, f: 'puff', vx: 40, vy: 70, g: 200 },
  },
  // ряды стальных перьев, по ним сверху вниз идёт алый отсвет
  'avenging-angel': {
    gl: `vec2 p=u*vec2(5.4,4.4)+vec2(u.y*1.3,0.);float r=floor(p.y);vec2 f=vec2(fract(p.x+.5*mod(r,2.))-.5,fract(p.y));float s=abs(f.x)*.86+f.y*f.y*.5,b=smoothstep(.5,.4,s);vec3 c=mix(vec3(.08,.08,.11),mix(vec3(.4,.42,.48),vec3(.17,.18,.23),f.y),b);
      c+=b*smoothstep(.05,.0,abs(f.x))*vec3(.09);float l=.5+.5*sin(u.y*2.6-u.x*.8-t*.2);return mix(c,c*vec3(1.15,.5,.46)+vec3(.13,.01,.01),l*l);`,
    veil: .44, grain: { c: 0, f: 'shard', vx: 90, vy: -120, g: 120 },
  },
  // ── клятвопреступник ── лиловый мрак, в нём стоят и склоняются тени
  'dread-lord': {
    gl: `vec3 c=mix(vec3(.24,.15,.38),vec3(.1,.05,.18),u.y+.3*fb(u*2.+t*.03)-.1);for(int i=0;i<6;i++){float k=float(i),x=(k+.5)/6.*w,H=.46+.26*n(vec2(k*3.7,1.)),l=.07*sin(t*.2+k*1.7);vec2 d=u-vec2(x+l*(1.-u.y),1.);float y=-d.y/H,z=.085*(1.-.35*y)*(1.+.25*sin(y*5.+k)),b=max(abs(d.x)-z,(y-.86)*.4),e=length((d+vec2(0.,H*.9))*vec2(1.,.85))-.062;
      c=mix(c,vec3(.045,.02,.09),smoothstep(.035,-.01,min(b,e)));}return c+smoothstep(.55,.9,fb(u*vec2(2.,4.)+vec2(t*.05,0.)))*vec3(.13,.09,.2);`,
    veil: .42, grain: { c: 6, f: 'puff', vx: 50, vy: -50, g: 0 },
  },
  // ── корона ── синее сукно в складках, золотые лилии
  'exalted-champion': {
    gl: `float q=u.x*5.+.35*sin(u.y*2.2+t*.2)+.2*sin(t*.13),s=.5+.5*sin(q*2.);vec3 c=mix(vec3(.06,.1,.27),vec3(.17,.29,.6),s);vec2 p=vec2(u.x+.018*sin(u.y*2.2+t*.2),u.y)*vec2(3.4,3.),i=floor(p),f=vec2(fract(p.x+.5*mod(i.y,2.))-.5,fract(p.y)-.5);
      float d=min(length(f*vec2(1.7,.9)+vec2(0.,.04))-.17,min(length(f+vec2(.17,-.02))-.08,length(f-vec2(.17,.02))-.08));return mix(c,vec3(.6,.44,.17)*(.7+.35*s),smoothstep(.04,-.02,d));`,
    veil: .44, grain: { c: 0, f: 'dash', vx: 60, vy: 90, g: 120 },
  },
  // ── покорение ── чёрное железо на заклёпках, в швах жар
  'invincible-conqueror': {
    gl: `vec2 p=u*vec2(2.6,2.5);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=fract(p);vec2 e=min(f,1.-f);float s=min(e.x,e.y),r=length(e-vec2(.14));vec3 c=mix(vec3(.13,.13,.17),vec3(.26,.26,.32),fb(u*vec2(9.,4.)+h(i)))*(.8+.3*h(i+2.));c*=.75+.35*(1.-f.y);
      c=mix(c,vec3(.42,.43,.5),smoothstep(.07,.03,r));float g=.55+.45*fb(vec2(u.x*2.-t*.09,u.y*2.+t*.05))+.12*sin(t*.33+i.x);return mix(c,vec3(.74,.17,.08)*g,smoothstep(.06,.0,s));`,
    veil: .42, grain: { c: 0, f: 'ember', vx: 60, vy: -110, g: -20 },
  },
  // ── искупление ── полотняные ленты колышутся в голубом свете
  'emissary-of-peace': {
    gl: `vec3 c=mix(vec3(.13,.24,.37),vec3(.25,.4,.53),u.y+.2*fb(u*2.));for(int i=0;i<4;i++){float k=float(i),y=.14+k*.25+.1*sin(u.x*2.1+t*.17+k*1.9)+.03*sin(u.x*5.-t*.23+k),z=.065+.03*sin(u.x*1.7-t*.12+k*2.6),d=abs(u.y-y);c=mix(c,vec3(.45,.53,.6)*(.72+.35*smoothstep(z,-z,u.y-y)),smoothstep(z+.03,z-.02,d));}return c;`,
    veil: .48, grain: { c: 7, f: 'puff', vx: 70, vy: -50, g: -20 },
  },
  // ── слава ── обожжённая глина, вдоль краёв бежит меандр
  'peerless-athlete': {
    gl: `vec3 c=mix(vec3(.42,.17,.07),vec3(.58,.27,.12),fb(u*vec2(4.,3.)));float v=abs(u.y-.5);vec2 p=vec2(u.x*sign(u.y-.5)-t*.03,(.5-v)*1.)*vec2(4.4,4.4),f=vec2(fract(p.x),p.y);vec2 q=abs(f-vec2(.5,.62));float a=max(q.x,q.y),l=min(abs(a-.36),max(abs(a-.14),step(.5,f.y-.12)*.2));l=max(l,step(1.05,f.y)*.3);
      c=mix(c,vec3(.09,.04,.03),smoothstep(.085,.035,l));return mix(c,vec3(.09,.04,.03),smoothstep(.05,.02,abs(v-.21)));`,
    veil: .44, grain: { c: 4, f: 'puff', vx: 90, vy: -80, g: 60 },
  },
  // золотые лавровые листья рядами, по ним скользит солнце
  'living-legend': {
    gl: `vec2 p=vec2(u.x*3.6-t*.02,u.y*3.4);float r=floor(p.y),m=mod(r,2.)*2.-1.;p.x+=r*.37;vec2 f=vec2(fract(p.x)-.5,fract(p.y)-.5);vec3 c=vec3(.2,.11,.03);for(int j=0;j<2;j++){float s=float(j)*2.-1.,a=.62*s*m;vec2 d=f-vec2(0.,.17*s);d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
      float e=abs(d.y)+d.x*d.x*.72-.15;vec3 g=mix(vec3(.4,.24,.06),vec3(.62,.43,.14),h(vec2(floor(p.x),r+s)));g=mix(g,vec3(.72,.55,.24),smoothstep(.035,.0,abs(d.y)));c=mix(c,g,smoothstep(.04,-.02,e));}float l=.5+.5*sin(u.x*1.6+u.y*1.1-t*.21);return c*(.72+.34*l);`,
    veil: .48, grain: { c: 4, f: 'shard', vx: 60, vy: -40, g: 140 },
  },
  // ── смотрители ── ночь над крепостной стеной, на башнях голубые огни
  'watchers-will': {
    gl: `vec3 c=mix(vec3(.05,.08,.2),vec3(.13,.2,.42),u.y);c+=smoothstep(.93,.99,h(floor(u*26.)))*smoothstep(.62,.2,u.y)*vec3(.22)*(.6+.4*sin(t*.35+h(floor(u*26.)+3.)*6.));float x=u.x*3.2,q=.68-.1*step(.5,fract(x*2.));c=mix(c,vec3(.07,.09,.16)+.04*fb(u*9.),smoothstep(-.01,.02,u.y-q));
      for(int i=0;i<4;i++){float k=float(i),X=(k+.5)/4.*w,s=.8+.2*sin(t*.5+k*2.1);vec2 d=u-vec2(X,.52);c+=exp(-dot(d,d)*20.)*vec3(.12,.24,.46)*s;d.x+=.012*sin(d.y*24.+t*.8+k);float e=abs(d.x)*2.4+abs(d.y+.02)*.95-.1;c=mix(c,vec3(.5,.62,.74),smoothstep(.05,-.04,e));}return c;`,
    veil: .46, grain: { c: 4, f: 'ember', vx: 30, vy: -120, g: -40 },
  },
  // решётка из звёзд: узлы держат тонкие лучи, свет бежит по ним
  'mortal-bulwark': {
    gl: `vec2 p=u*3.4+vec2(t*.012,0.);p=mat2(.8,-.6,.6,.8)*p;vec2 i=floor(p+.5),f=p-i;float g=min(abs(f.x),abs(f.y)),r=length(f),k=.5+.5*sin((p.x+p.y)*1.3-t*.27);vec3 c=mix(vec3(.05,.06,.2),vec3(.13,.13,.36),fb(u*2.4+t*.02));c+=smoothstep(.05,.0,g)*(.35+.65*k)*vec3(.2,.27,.46);
      float a=atan(f.y,f.x),s=r-.13*(.55+.45*cos(a*4.));return c+smoothstep(.05,-.05,s)*vec3(.4,.44,.48)*(.75+.25*sin(t*.4+h(i)*6.));`,
    veil: .46, grain: { c: 5, f: 'shard', vx: 50, vy: -50, g: 0 },
  },
};
