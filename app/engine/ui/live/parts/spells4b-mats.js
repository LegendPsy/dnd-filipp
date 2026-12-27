// МАТЕРИАЛЫ ПЛИТОК, ЗАКЛИНАНИЯ 4 КРУГА, ПОЛОВИНА ВТОРАЯ (заход 2, порция 4.3). Устройство и правила: ../glass-mats.js.
// Каждый материал продолжает сцену своего заклинания (сценарии в spells4b.js): что было на листе, то и живёт под стеклом.

/** @typedef {import('../glass-mats.js').Mat} Mat */
/** @type {Record<string, Mat>} */
export const MATS = {
  // вода в половину плитки: поверхность качается, под ней идут светлые дуги
  'control-water': {
    gl: `float y=.6+.06*sin(u.x*2.2+t*.42)+.03*sin(u.x*5.1-t*.5);vec3 A=mix(vec3(.03,.07,.12),vec3(.06,.12,.18),u.y);float d=(y-u.y)/y;
      vec3 B=mix(vec3(.2,.6,.74),vec3(.03,.17,.36),smoothstep(0.,1.,d));float k=fb(vec2(u.x*1.7+t*.09,u.y*3.4-t*.05));B+=smoothstep(.5,.72,k)*vec3(.12,.24,.26)*(1.-d*.6);
      vec3 c=mix(A,B,smoothstep(-.03,.03,y-u.y));c+=smoothstep(.07,.0,abs(u.y-y))*vec3(.36,.46,.48);return c;`,
    veil: .54, grain: { c: 8, f: 'puff', vx: 20, vy: 40, g: 520 },
  },
  // четыре вещества встретились и медленно ворочаются: жар, лёд, глина, пар
  'conjure-minor-elementals': {
    gl: `vec2 q=vec2(u.x/w,u.y);float a=fb(u*1.3+t*.03),b=fb(u*1.5-t*.025+7.);vec2 p=q+(vec2(a,b)-.5)*.5;float X=smoothstep(.38,.62,p.x),Y=smoothstep(.36,.64,p.y),k=fb(u*3.4);
      vec3 f=mix(vec3(.42,.08,.02),vec3(.95,.5,.14),k),i=mix(vec3(.12,.3,.46),vec3(.6,.82,.92),k),m=mix(vec3(.16,.1,.06),vec3(.48,.34,.2),k),s=mix(vec3(.26,.3,.36),vec3(.66,.72,.8),k);
      return mix(mix(m,f,X),mix(s,i,X),Y)*.92;`,
    veil: .58, grain: { c: 9, f: 'shard', vx: 60, vy: 80, g: 260 },
  },
  // круг из крови не пускает: за ним два глаза смотрят и следят
  'summon-greater-demon': {
    gl: `vec3 c=mix(vec3(.05,.01,.02),vec3(.2,.03,.04),fb(u*2.+vec2(0.,-t*.05)));vec2 p=u-vec2(w*.5,.5);float L=.12*sin(t*.26);
      for(int j=0;j<2;j++){float s=float(j)*2.-1.;vec2 e=p-vec2(s*.3+L,.06);e.y-=s*e.x*.42;float d=length(e*vec2(1.,2.3));c+=exp(-d*8.)*vec3(.42,.1,.02);c=mix(c,vec3(1.,.72,.2),smoothstep(.17,.1,d));c=mix(c,vec3(.12,.02,.0),smoothstep(.05,.02,length((e-vec2(L*.3,0.))*vec2(1.6,.8))));}
      float R=abs(length(p*vec2(1./max(w*.45,.5),2.25))-1.),v=n(vec2(u.x*6.,u.y*6.-t*.12));c=mix(c,vec3(.72,.06,.08)*(.7+.5*v),smoothstep(.17,.05,R));return c;`,
    veil: .46, grain: { c: 7, f: 'ember', vx: 30, vy: 110, g: -40 },
  },
  // тьма, и по ней снизу ходят тёмные языки с лиловой кромкой
  'shadow-of-moil': {
    gl: `float f=fb(vec2(u.x*2.1,u.y*1.2-t*.42)),H=.2+.62*fb(vec2(u.x*1.9+3.,t*.24)),e=u.y-H-.25*(f-.5);vec3 c=mix(vec3(.13,.09,.22),vec3(.06,.04,.12),u.y);
      c=mix(c,vec3(.02,.015,.04),smoothstep(.05,-.1,e));c+=exp(-abs(e)*13.)*vec3(.4,.22,.72);return c+smoothstep(.62,.9,f)*vec3(.08,.05,.15);`,
    veil: .4, fast: true, grain: { c: 7, f: 'ember', vx: 0, vy: 150, g: -90 },
  },
  // спина жука: два надкрылья, они чуть расходятся и смыкаются
  'giant-insect': {
    gl: `vec2 p=u-vec2(w*.5,.5);float o=.03+.025*sin(t*.5),s=sign(p.x),X=abs(p.x)-o*(1.2-u.y);vec3 c=vec3(.1,.05,.03);float r=X/(w*.5),g=.5+.5*sin(X*26.+p.y*2.*s),m=smoothstep(.0,.03,X);
      vec3 S=mix(vec3(.16,.34,.1),vec3(.62,.66,.16),smoothstep(.0,.7,fb(vec2(X*2.4,u.y*2.)+t*.02)))*(.62+.38*g);S+=exp(-pow((r-.32-.08*sin(t*.4))*7.,2.))*vec3(.3,.34,.18);S*=1.-.45*r*r;
      return mix(c,S,m);`,
    veil: .54, calm: true, grain: { c: 10, f: 'pane', vx: 70, vy: 60, g: 380 },
  },
  // чёрные щупальца под стеклом: толстые, с рядом присосок, медленно сжимаются
  'evards-black-tentacles': {
    gl: `vec3 c=mix(vec3(.1,.06,.2),vec3(.25,.17,.42),fb(u*2.));for(int i=0;i<3;i++){float q=float(i),y=.18+.32*q+.13*sin(u.x*(1.5+.35*q)+q*2.+t*(.17+.04*q)),W=.105+.018*sin(t*.4+q*2.+u.x*1.6),d=u.y-y;
      c=mix(c,vec3(.55,.42,.85),smoothstep(W+.03,W+.005,abs(d)));c=mix(c,mix(vec3(.03,.02,.06),vec3(.17,.12,.28),smoothstep(-W,W,d)),smoothstep(W+.005,W-.02,abs(d)));
      vec2 k=vec2((fract(u.x*4.+q*.4)-.5)/4.,d+W*.42);float r=length(k);c=mix(c,vec3(.6,.48,.82),smoothstep(.044,.03,r)*smoothstep(W+.01,W-.02,abs(d)));c=mix(c,vec3(.08,.05,.14),smoothstep(.022,.012,r));}
      return c;`,
    veil: .46, grain: { c: 9, f: 'puff', vx: -30, vy: -60, g: 120 },
  },
  // плиты голема со швами, в середине бьётся ядро
  'summon-construct': {
    gl: `vec2 g=vec2(u.x*1.5,u.y*2.);float r=floor(g.y);g.x+=.5*mod(r,2.);vec2 i=floor(g),f=fract(g);float e=min(min(f.x,1.-f.x)/1.5,min(f.y,1.-f.y)/2.),s=h(i);vec3 c=mix(vec3(.34,.34,.38),vec3(.62,.6,.58),s*.6+.4*fb(u*4.));
      c+=smoothstep(.075,.05,e)*smoothstep(.02,.045,e)*vec3(.16)*(f.y>.5?1.:-.8);vec2 p=u-vec2(w*.5,.5);float R=length(p),B=.62+.3*sin(t*.9);float G=exp(-R*2.1)*B;
      c=mix(mix(vec3(.06,.06,.08),vec3(.5,.9,1.),clamp(G*1.7,0.,1.)),c,smoothstep(.014,.034,e));float D=abs(R-.19);c=mix(c,vec3(.12,.12,.15),smoothstep(.05,.03,D));return mix(c,mix(vec3(.16,.44,.55),vec3(.72,.95,1.),B),smoothstep(.17,.13,R));`,
    veil: .56, grain: { c: 11, f: 'pane', vx: 20, vy: 10, g: 620 },
  },
  // глаз во всю плитку: зрачок смотрит то туда, то сюда
  'arcane-eye': {
    gl: `vec2 p=u-vec2(w*.5,.5);vec2 L=vec2(.34*sin(t*.2)+.12*sin(t*.41),.05*sin(t*.3));float E=.44*(1.-pow(abs(p.x)/max(w*.47,.5),2.));vec3 c=mix(vec3(.05,.07,.2),vec3(.14,.18,.4),fb(u*2.2));
      vec3 W=mix(vec3(.62,.74,.9),vec3(.34,.46,.7),smoothstep(.1,.45,abs(p.y)));vec2 e=p-L;float r=length(e),a=atan(e.y,e.x);vec3 I=mix(vec3(.62,.95,.92),vec3(.2,.2,.72),smoothstep(.1,.32,r))*(.8+.28*n(vec2(a*5.,r*7.)));
      W=mix(W,I,smoothstep(.33,.3,r));W=mix(W,vec3(.02,.03,.09),smoothstep(.13,.1,r));W+=smoothstep(.07,.03,length(e-vec2(-.1,.13)))*.4;c=mix(c,W,smoothstep(-.015,.02,E-abs(p.y)));return c-smoothstep(.05,.0,abs(E-abs(p.y)))*.1;`,
    veil: .6, grain: { c: 7, f: 'puff', vx: 40, vy: 60, g: -20 },
  },
  // воздушный гонец: витки ветра бегут вокруг плитки, между ними плывут монеты
  'galders-speedy-courier': {
    gl: `vec3 c=mix(vec3(.12,.24,.32),vec3(.26,.44,.52),u.y);for(int i=0;i<4;i++){float q=float(i),y=.14+.24*q+.05*sin(u.x*1.7+q*1.3+t*.5),v=n(vec2(u.x*1.1-t*(.55+.1*q),q*7.));c=mix(c,vec3(.72,.9,.96),smoothstep(.075,.01,abs(u.y-y))*(.2+.65*v));}
      for(int i=0;i<3;i++){float q=float(i);vec2 a=vec2(mod(t*(.16+.03*q)+q*w*.37,w+.5)-.25,.3+.2*q+.07*sin(t*.7+q*2.)),p=u-a;p.x/=.45+.5*abs(cos(t*.5+q));float d=length(p);c=mix(c,mix(vec3(.55,.34,.08),vec3(.98,.8,.36),smoothstep(-.1,.1,p.y+p.x)),smoothstep(.115,.095,d));}
      return c;`,
    veil: .56, fast: true, grain: { c: 7, f: 'puff', vx: 200, vy: 60, g: -10 },
  },
  // золотой трос: ткань оплётки натянута, по ней идёт тёплое биение
  'death-ward': {
    gl: `vec3 c=mix(vec3(.12,.09,.07),vec3(.22,.17,.11),fb(u*2.));for(int i=0;i<2;i++){float s=float(i)*2.-1.;vec2 p=u-vec2(w*.5,.5);float a=s*.52,x=p.x*cos(a)+p.y*sin(a),y=-p.x*sin(a)+p.y*cos(a);float W=.1,m=smoothstep(W,W-.02,abs(y)),z=.5+.5*sin((x*11.+y*13.*s));
      vec3 R=mix(vec3(.42,.25,.06),vec3(.9,.68,.28),z)*(1.-.5*pow(abs(y)/W,2.));R+=exp(-pow((fract(t*.16+float(i)*.5)-.5)*(w+1.)-x,2.)*5.)*vec3(.26,.2,.1);c=mix(c,vec3(.05,.03,.02),smoothstep(W+.045,W,abs(y))*.7);c=mix(c,R,m);}
      vec2 k=u-vec2(w*.5,.5);float d=max(abs(k.x),abs(k.y));c=mix(c,vec3(.28,.16,.04),smoothstep(.2,.17,d));return mix(c,mix(vec3(.62,.42,.14),vec3(.98,.82,.44),smoothstep(-.15,.15,k.y)),smoothstep(.165,.14,d));`,
    veil: .55, grain: { c: 7, f: 'dash', vx: 90, vy: -30, g: 260 },
  },
  // слева жар, справа холод: языки пламени встречаются посередине
  'fire-shield': {
    gl: `float X=smoothstep(w*.38,w*.62,u.x+.2*(fb(vec2(u.y*2.,t*.3))-.5)),f=fb(vec2(u.x*2.3,u.y*1.3-t*.6)),H=.25+.65*fb(vec2(u.x*2.1+3.,t*.33)),e=smoothstep(.12,-.45,u.y-H-.2*(f-.5));
      vec3 A=mix(vec3(.16,.03,.02),vec3(.9,.32,.07),e);A=mix(A,vec3(1.,.82,.4),smoothstep(.62,1.,e*(.6+.7*f)));vec3 B=mix(vec3(.03,.07,.18),vec3(.2,.55,.88),e);B=mix(B,vec3(.84,.96,1.),smoothstep(.62,1.,e*(.6+.7*f)));return mix(A,B,X);`,
    veil: .64, fast: true, grain: { c: 7, f: 'ember', vx: 10, vy: 190, g: -110 },
  },
  // следы того, кого не видно: лапа за лапой проступают и тают
  'mordenkainens-faithful-hound': {
    gl: `vec3 c=mix(vec3(.05,.08,.13),vec3(.12,.18,.27),fb(u*1.9));for(int i=0;i<4;i++){float q=float(i),k=fract(t*.06-q*.25),a=smoothstep(0.,.12,k)*smoothstep(1.,.55,k);vec2 p=u-vec2(w*(.16+.225*q),.36+.26*mod(q,2.));float s=.2,c0=cos(-.5),s0=sin(-.5);p=mat2(c0,s0,-s0,c0)*p/s;
      float d=length((p-vec2(0.,-.22))*vec2(.9,1.15))-.42;d=min(d,length((p-vec2(-.52,.24))*vec2(1.2,.85))-.19);d=min(d,length((p-vec2(-.18,.52))*vec2(1.2,.85))-.19);d=min(d,length((p-vec2(.2,.52))*vec2(1.2,.85))-.19);d=min(d,length((p-vec2(.54,.24))*vec2(1.2,.85))-.19);
      c+=smoothstep(.09,-.04,d)*a*vec3(.42,.62,.76)+exp(-max(d,0.)*4.)*a*vec3(.05,.1,.14);}return c;`,
    veil: .46, grain: { c: 7, f: 'puff', vx: 120, vy: 10, g: 30 },
  },
  // дымные ширмы: четыре полотнища, за ними ничего не разобрать
  'mordenkainens-private-sanctum': {
    gl: `float a=fb(vec2(u.x*1.2+t*.035,u.y*2.-t*.05)),b=fb(vec2(u.x*2.1-t*.03,u.y*1.4+a*1.6));vec3 c=mix(vec3(.2,.24,.34),vec3(.62,.67,.78),smoothstep(.2,.85,b));float f=u.x/w*4.,k=fract(f),i=floor(f);c*=.8+.2*mod(i,2.)+.1*sin(k*3.14);
      c=mix(c,vec3(.13,.15,.23),smoothstep(.03,.012,min(k,1.-k)));return c+smoothstep(.075,.04,min(k,1.-k))*smoothstep(.02,.04,min(k,1.-k))*vec3(.14);`,
    veil: .57, grain: { c: 10, f: 'puff', vx: 60, vy: 40, g: -20 },
  },
  // упругая оболочка: круги расходятся от мест, куда ткнулись изнутри
  'otilukes-resilient-sphere': {
    gl: `vec3 c=mix(vec3(.1,.07,.27),vec3(.3,.23,.62),fb(u*1.8+t*.03));float s=0.;for(int i=0;i<3;i++){float q=float(i),k=fract(t*.08+q*.333),j=floor(t*.08+q*.333);vec2 p=u-vec2(w*(.15+.7*h(vec2(j,q))),.2+.6*h(vec2(q,j+3.)));float d=length(p),a=smoothstep(0.,.15,k)*smoothstep(1.,.5,k);s+=(.5+.5*cos((d-k*.9)*20.))*exp(-pow((d-k*.75)*3.6,2.))*a;}
      c+=s*vec3(.42,.36,.6);vec2 p=(u-vec2(w*.5,.5))/vec2(w*.5,.5);float e=max(abs(p.x),abs(p.y));c+=smoothstep(.72,1.,e)*vec3(.2,.17,.36);return c+smoothstep(.12,.0,length((u-vec2(.4,.78))*vec2(.4,1.)))*.26;`,
    veil: .47, grain: { c: 9, f: 'hex', vx: 150, vy: 20, g: 60 },
  },
  // в темноте моргают чужие глаза: одни погасли, другие открылись
  'phantasmal-killer': {
    gl: `vec3 c=mix(vec3(.04,.02,.08),vec3(.19,.08,.25),fb(u*2.+vec2(t*.05,-t*.04)));for(int i=0;i<4;i++){float q=float(i),T=t*.095+q*.29,k=fract(T),j=floor(T),o=smoothstep(.04,.2,k)*smoothstep(.96,.78,k);vec2 P=vec2(w*(.13+.25*q)+.1*(h(vec2(j,q))-.5),.3+.42*h(vec2(q+1.,j)));
      for(int m=0;m<2;m++){float s=float(m)*2.-1.;vec2 e=u-P-vec2(s*.105,0.);e.y-=s*e.x*.5;float d=length(e*vec2(1.,1.9/max(o,.12)))-.075;c=mix(c,vec3(1.,.62,.86),smoothstep(.03,-.03,d)*o);c+=exp(-max(d,0.)*9.)*o*vec3(.18,.04,.14);}}return c;`,
    veil: .46, grain: { c: 8, f: 'puff', vx: -20, vy: 70, g: -30 },
  },
  // тёплая волна сердца идёт из середины к краям, за ней темнота светлеет
  'aura-of-life': {
    gl: `vec2 p=(u-vec2(w*.5,.5))*vec2(.62,1.);float r=length(p),k=fract(t*.24),B=exp(-pow((k-.14)*10.,2.))+.6*exp(-pow((k-.34)*9.,2.));vec3 c=mix(vec3(.2,.1,.04),vec3(.5,.31,.1),fb(u*2.+t*.02));
      vec2 q=p*vec2(1.6,1.5)+vec2(0.,.05);q.y-=.62*abs(q.x)*(1.-.5*abs(q.x));float H=length(q)-.34-.02*B;c+=exp(-max(H,0.)*5.)*(.16+.22*B)*vec3(1.,.66,.26);c=mix(c,mix(vec3(.86,.5,.16),vec3(1.,.88,.55),.35+.4*B+.3*u.y),smoothstep(.03,-.05,H));
      return c+smoothstep(.16,.0,abs(r-k*1.5))*smoothstep(1.,.3,k)*vec3(.16,.12,.05);`,
    veil: .63, grain: { c: 7, f: 'ember', vx: 0, vy: 120, g: -60 },
  },
  // чистая вода со светом, муть оседает и уходит вниз
  'aura-of-purity': {
    gl: `float a=fb(u*1.6+t*.03),k=abs(fb(u*2.2+vec2(t*.06,-t*.04))-.5);vec3 c=mix(vec3(.3,.52,.6),vec3(.74,.9,.94),u.y*.7+.3*a);c+=smoothstep(.1,.0,k)*vec3(.14,.12,.1);float m=.2+.07*sin(u.x*2.1+t*.24)+.12*(fb(vec2(u.x*2.,u.y*2.+t*.05))-.5);c=mix(c,mix(vec3(.2,.24,.1),vec3(.42,.46,.24),a),smoothstep(.09,-.09,u.y-m));
      for(int i=0;i<3;i++){float q=float(i);vec2 p=u-vec2(w*(.2+.3*q)+.05*sin(t*.4+q),fract(t*.06+q*.33)*1.3-.1);float d=length(p);c+=smoothstep(.03,.0,abs(d-.1))*vec3(.2,.16,.2);}return c;`,
    veil: .6, grain: { c: 8, f: 'puff', vx: 0, vy: 90, g: -60 },
  },
  // латный нагрудник стража: пластины, посредине солнце
  'guardian-of-faith': {
    gl: `vec2 p=u-vec2(w*.5,.52);float y=u.y*4.+.35*abs(p.x),i=floor(y),f=fract(y);vec3 c=mix(vec3(.46,.29,.08),vec3(.84,.64,.28),f)*(.85+.25*fb(vec2(u.x*3.,i*3.)));c=mix(c,vec3(.2,.11,.02),smoothstep(.1,.03,f));float a=atan(p.y,p.x),r=length(p),g=.8+.14*sin(t*.7);
      float R=.2+.1*pow(abs(cos(a*6.+t*.05)),3.);c+=exp(-r*3.4)*vec3(.4,.3,.12)*g;c=mix(c,vec3(.32,.18,.04),smoothstep(.05,.02,r-R));c=mix(c,mix(vec3(.96,.8,.42),vec3(1.,.97,.85),smoothstep(.2,.0,r)),smoothstep(.015,-.015,r-R));return c;`,
    veil: .6, grain: { c: 9, f: 'pane', vx: 30, vy: 30, g: 320 },
  },
  // лезвие гудит: одна и та же полоса двоится и сходится
  'staggering-smite': {
    gl: `vec3 c=mix(vec3(.1,.04,.16),vec3(.28,.1,.32),fb(u*1.8+t*.03));float A=.13*sin(t*.55);for(int i=0;i<3;i++){float q=float(i)-1.,y=.5+q*A+.24*(u.x/w-.5),W=.12*smoothstep(w,w*.72,u.x)*smoothstep(.0,.03,u.x),d=u.y-y;vec3 C=q<0.?vec3(.6,.3,1.):q>0.?vec3(1.,.36,.74):vec3(.86,.86,.96);
      c=mix(c,C*(d>0.?1.:.72),smoothstep(W+.012,W-.012,abs(d))*(i==1?.9:.5));}float r=length((u-vec2(w*.2,.5))*vec2(.7,1.));return c+(.5+.5*sin(r*13.-t*1.1))*exp(-r*1.2)*vec3(.12,.05,.14);`,
    veil: .54, grain: { c: 8, f: 'dash', vx: 150, vy: 60, g: 90 },
  },
};
