// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 6 круга, половина первая (как это устроено: ../lens.js). Два рода рисунков:
//  предметы (хлеб, гриб, клетка, столб, чешуя, лист) — настоящая объёмная форма под солнцем, её считают один раз (bake) и дальше кладут готовой;
//  вещество (огонь вокруг плитки, чернила, туман, луч с тенями, земля в разрезе, лозы) — считается каждый кадр.

const BURN = 'vec3 burn(float f){f=max(f,0.);return min(vec3(1.7*f,1.25*f*f*f+.12*f*f,.9*f*f*f*f*f*f),vec3(1.));}\n';
/** До края плитки B (середина x, y, полуширина, полувысота): меньше нуля внутри. */
const BOX = 'uniform vec4 B; float box(vec2 p){vec2 e=abs(p-B.xy)-B.zw+9.;return length(max(e,0.))+min(max(e.x,e.y),0.)-9.;}\n';

// ================= ПРЕДМЕТЫ =================
/**
 * Предмет под солнцем: map — расстояние до него, skin — цвет (rgb) и блеск (a). TILT наклон взгляда сверху, ASP сколько места в ширину.
 * @param {string} map @param {string} skin @param {number} [steps]
 */
const solid = (map, skin, steps = 56) => `uniform float K; uniform float S; uniform float TILT;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);} float U(float a,float b,float k){float z=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,z)-k*z*(1.-z);}
float map(vec3 p){${map}}
vec4 skin(vec3 p,vec3 N){${skin}}
vec4 look(vec2 p){vec2 q=(p*2.-R)/R.y;q.y=-q.y;float c=cos(TILT),s=sin(TILT);vec3 o=vec3(q.x,q.y*c+3.*s,-q.y*s+3.*c),d=vec3(0.,-s,-c);float t=1.2,near=9.,hit=0.;
 for(int i=0;i<${steps};i++){float e=map(o+d*t);if(e<near){near=e;}if(e<.0025){hit=1.;break;}t+=e*.85;if(t>4.9)break;}
 float al=max(hit,smoothstep(2.6/R.y/Q*2.,0.,near));if(al<=0.)return vec4(0.);if(hit<.5)t-=.01;vec3 P=o+d*t;vec2 e=vec2(.004,0.);vec3 N=normalize(vec3(map(P+e.xyy)-map(P-e.xyy),map(P+e.yxy)-map(P-e.yxy),map(P+e.yyx)-map(P-e.yyx)));
 vec4 K0=skin(P,N);vec3 L=normalize(vec3(-.55,.8,.62));float df=max(dot(N,L),0.),sh=1.,u=.05;for(int i=0;i<9;i++){float m=map(P+N*.012+L*u);sh=min(sh,9.*m/u);u+=clamp(m,.03,.16);}sh=clamp(sh,0.,1.);
 float ao=clamp(.35+map(P+N*.12)*5.4,0.,1.),sp=pow(max(dot(N,normalize(L-d)),0.),mix(8.,70.,K0.a))*K0.a,rim=pow(1.-max(dot(N,-d),0.),3.);
 vec3 C=K0.rgb*(vec3(.34,.33,.42)*ao+vec3(1.18,1.05,.86)*df*sh)+vec3(1.,.95,.84)*sp*sh*.9+K0.rgb*rim*.35*ao;return vec4(clamp(C,0.,1.)*al,al);}`;

// ---------- Пир: K 0 каравай, 1 пирог с решёткой, 2 голова сыра с вырезом, 3 яблоко, 4 кубок, 5 виноград, 6 свеча ----------
export const FOOD = solid(`
 if(K<.5){vec3 q=p;q.y+=.12;float b=length(q/vec3(1.18,.62,.72))-1.;b*=.6;for(int i=0;i<4;i++){float x=(float(i)-1.5)*.46;vec3 z=q-vec3(x,.5,.0);z.xz=r2(.5)*z.xz;b=max(b,-(length(z*vec3(3.4,1.9,.9))-.52)*.3);}return max(b,-(q.y+.42))+.012*fb(p.xz*9.);}
 if(K<1.5){float r=length(p.xz),b=max(r-1.02-.1*(p.y+.2),abs(p.y+.22)-.2);float a=atan(p.z,p.x);float rim=length(vec2(r-1.03,p.y-.0))-.13-.028*sin(a*26.);vec2 g=abs(fract(p.xz*2.1+.5)-.5)/2.1;float l=max(min(g.x,g.y)-.07,max(r-1.,abs(p.y-.02)-.055));float f=max(r-1.,abs(p.y+.03)-.05+.02*n(p.xz*8.));return min(U(b,rim,.05),min(l,f));}
 if(K<2.5){float r=length(p.xz),b=max(r-.98,abs(p.y+.12)-.38)-.05;vec3 q=p;q.xz=r2(-.55)*q.xz;float w=max(-q.z,q.x*.42-q.z*.0+.0*q.y);b=max(b,-max(q.z*-1.+.0,-9.)*0.-min(q.z,q.x+.25*q.z));for(int i=0;i<5;i++){float f=float(i);vec3 z=q-vec3(.02+.13*sin(f*9.),-.32+.13*f,.2+.62*h(vec2(f,3.)));b=max(b,.1+.05*sin(f*5.)-length(z));}return b*.8;}
 if(K<3.5){vec3 q=p;q.y+=.1;float r=length(q.xz);float a=atan(q.z,q.x);float b=length(vec3(q.x,q.y*1.06+.14*exp(-r*r*14.)*sign(q.y),q.z))-.78-.022*cos(a*5.)*smoothstep(.2,-.7,q.y);float st=max(length(q.xz-vec2(.06*q.y,0.))-.035,abs(q.y-.78)-.17);return min(b*.8,st);}
 if(K<4.5){float r=length(p.xz),y=p.y;float cup=abs(length(vec2(r,max(-(y-.38),0.)))-.5-.06*max(y-.38,0.))-.035;cup=max(cup,y-.86);float wine=max(r-.48,abs(y-.62)-.02);float stem=max(r-.075-.05*exp(-abs(y+.32)*16.)-.03*exp(-abs(y+.1)*30.),abs(y+.4)-.42);float ft=max(r-.46+.3*(y+.86),abs(y+.84)-.05);return min(min(U(cup,stem,.07),U(stem,ft,.09)),wine)*.8;}
 if(K<5.5){float b=9.;for(int i=0;i<22;i++){float f=float(i),v=f/22.,a=f*2.4+1.,rr=.5*sqrt(1.-v)*(.55+.45*h(vec2(f,2.)));b=min(b,length(p-vec3(cos(a)*rr*1.25,.42-1.12*v,sin(a)*rr*.9+.1))-.205);}return min(b,max(length(p.xz-vec2(.1*(p.y-.4),0.))-.035,abs(p.y-.72)-.22));}
 float r=length(p.xz),y=p.y;float b=max(r-.2-.02*n(vec2(atan(p.z,p.x)*2.,y*5.)),abs(y+.02)-.56);b=max(b,-(length(p-vec3(0.,.6,0.))-.16));float dish=max(r-.5+.4*(y+.7),abs(y+.7)-.06);float dr=length(vec3(p.x-.17,(p.y-.2)*.35,p.z-.08))-.07;return min(U(b,dr,.06),min(dish,max(r-.018,abs(y-.56)-.12)))*.85;`, `
 if(K<.5){float cr=smoothstep(-.02,.1,p.y),f=fb(p.xz*7.);float in1=smoothstep(.2,.55,length(p-vec3(0.,-.1,0.))-.0);float cut=smoothstep(.93,.8,length((p+vec3(0.,.12,0.))/vec3(1.18,.62,.72)));vec3 c=mix(vec3(.55,.27,.09),vec3(.83,.5,.2),f*1.2*cr);c=mix(c,vec3(.98,.86,.6),cut*in1);c+=vec3(.2,.18,.14)*smoothstep(.6,.75,n(p.xz*22.))*(1.-cut)*cr;return vec4(c,.12);}
 if(K<1.5){float r=length(p.xz);vec2 g=abs(fract(p.xz*2.1+.5)-.5)/2.1;float jam=step(r,.92)*step(.078,min(g.x,g.y));vec3 c=mix(vec3(.88,.6,.28),vec3(.62,.32,.1),smoothstep(.3,.8,fb(p.xz*5.+p.y*3.)));c=mix(c,vec3(.55,.06,.1)+.2*n(p.xz*14.),jam);return vec4(c,mix(.1,.75,jam));}
 if(K<2.5){float o=step(.95,length(p.xz))+step(.3,abs(p.y+.12))*0.;vec3 q=p;vec3 c=mix(vec3(.98,.83,.42),vec3(.93,.7,.26),fb(p.xy*4.+p.z*3.));c=mix(c,vec3(.76,.24,.1),o*.85);return vec4(c,.3);}
 if(K<3.5){float a=atan(p.z,p.x),v=n(vec2(a*7.,p.y*1.3))*.5+.5*n(vec2(a*17.,p.y*2.));vec3 c=mix(vec3(.74,.1,.07),vec3(.93,.68,.2),smoothstep(.5,.95,v*.8+.4*smoothstep(-.2,.9,p.x+p.y*.3)*.9));if(p.y>.66)c=vec3(.34,.22,.1);c+=.12*step(.8,n(p.xy*24.+p.z*9.));return vec4(c,.6);}
 if(K<4.5){float r=length(p.xz);if(r<.47&&abs(p.y-.62)<.045)return vec4(.5+.1*n(p.xz*9.),.1,.16,.95);float en=smoothstep(.03,.0,abs(p.y-.52))+smoothstep(.03,.0,abs(p.y-.74))+smoothstep(.02,.0,abs(p.y+.78));vec3 c=mix(vec3(.86,.6,.2),vec3(1.,.84,.44),n(vec2(p.y*30.,1.)));c*=1.-.4*en;float a=atan(p.z,p.x);c=mix(c,vec3(.2,.5,.75),smoothstep(.07,.04,length(vec2(fract(a*1.273)-.5,(p.y-.63)*1.4)))*step(.4,r));return vec4(c,1.);}
 if(K<5.5){if(length(p.xz)<.08&&p.y>.55)return vec4(.4,.3,.12,.1);float b=n(p.xy*7.+p.z*5.);vec3 c=mix(vec3(.3,.08,.34),vec3(.5,.18,.5),b);c=mix(c,vec3(.72,.6,.8),.35*smoothstep(.45,.8,n(p.xy*13.)));return vec4(c,.55);}
 if(p.y<-.6)return vec4(.8,.62,.3,.9);if(length(p.xz)<.05&&p.y>.46)return vec4(.12,.08,.06,.1);return vec4(vec3(.97,.9,.74)*(.86+.2*smoothstep(-.4,.6,p.y)),.35);`, 70);

// ---------- Гриб из круга фей: S зерно (наклон, шляпка), K цвет шляпки ----------
export const SHROOM = solid(`
 float ln=(h(vec2(S,1.))-.5)*.34,H=.18+.2*h(vec2(S,2.));p.x-=ln*(p.y+.9);float r=length(p.xz);float st=max(r-.12-.07*smoothstep(-.4,-.95,p.y)-.02*n(vec2(atan(p.z,p.x)*3.,p.y*3.)),abs(p.y+.4)-.56);
 vec3 q=p-vec3(0.,H-.1,0.);float cap=length(q/vec3(.78,.56,.78))-1.;cap*=.5;float un=length((q+vec3(0.,.3,0.))/vec3(.72,.34,.72))-1.;cap=max(cap,-un*.33);cap=max(cap,-(q.y+.16));float ring=length(vec2(r-.17,(p.y+.18)*1.6))-.045;return min(U(st,ring,.06),cap)*.8;`, `
 float ln=(h(vec2(S,1.))-.5)*.34,H=.18+.2*h(vec2(S,2.));vec3 q=p;q.x-=ln*(q.y+.9);float y=q.y-H+.1;if(length(q.xz)>.26&&y>-.13&&N.y>-.2){vec3 a=K<.5?vec3(.5,.21,.27):K<1.5?vec3(.2,.32,.42):vec3(.36,.22,.45);vec3 c=mix(a*.55,a*1.1,fb(q.xz*3.+S));float sp=0.;for(int i=0;i<9;i++){float f=float(i),z=f*2.4+S,rr=.16+.55*sqrt(f/9.);sp=max(sp,smoothstep(.13,.08,length(q.xz-vec2(cos(z),sin(z))*rr)*(1.+.5*h(vec2(f,S)))));}return vec4(mix(c,vec3(.98,.84,.92),sp*.85),.12);}
 if(y>-.16&&length(q.xz)>.2){float a=atan(q.z,q.x);return vec4(mix(vec3(.6,.9,.72),vec3(.95,1.,.86),.5+.5*sin(a*44.)),.0);}return vec4(vec3(.95,.9,.78)*(.8+.25*n(vec2(q.x*20.,q.y*4.))),.1);`, 60);

// ---------- Клетка для души: K 0 дальние прутья и дно, 1 ближние прутья с дверцей ----------
export const CAGE = solid(`
 float r=length(p.xz),y=p.y,a=atan(p.z,p.x);float prof=y<.28?.62:.62*sqrt(max(0.,1.-(y-.28)*(y-.28)/.36));float sg=6.2832/12.,k=mod(a+sg*.5,sg)-sg*.5;
 float bar=y>-.72&&y<.9?length(vec2(k*max(r,.02),(r-prof)*mix(1.,.55,smoothstep(.3,.8,y))))-.028:9.;bar=max(bar,max(-(y+.72),y-.88));float cut=K<.5?p.z-.0:-p.z;bar=max(bar,cut);
 float r1=length(vec2(r-.62,y+.68))-.055,r2a=length(vec2(r-.62,y-.24))-.04,r3=length(vec2(r-.62,y+.2))-.03;float rg=max(min(r1,min(r2a,r3)),cut);float knob=length(p-vec3(0.,.93,0.))-.085,loop=length(vec2(length(p.xy-vec2(0.,1.1))-.09,p.z))-.024;
 float bs=max(r-.62,abs(y+.72)-.03);float o=min(bar,rg);if(K<.5)o=min(o,bs);else o=min(o,min(knob,loop));return o*.7;`, `
 float w=smoothstep(.35,.7,n(p.xy*6.+p.z*4.));return vec4(mix(vec3(.62,.66,.74),vec3(.34,.38,.48),w*.6),.95);`, 80);

// ---------- Чешуя платинового щита: пластина с ребром посередине, S зерно ----------
export const SCALE = solid(`
 vec2 q=p.xy;float w=.8*pow(clamp(.98*(q.y+.88),0.,1.),.5);float d=abs(q.x)-w;d=max(d*.7,abs(q.y)-.88);float z=.2-.42*q.x*q.x-.2*q.y*q.y-.12*abs(q.x)+.05*exp(-q.x*q.x*70.)-.03*(1.-smoothstep(.0,.07,-d));return max(d,abs(p.z-z)-.05)*.6;`, `
 float g=fb(vec2(p.x*3.+S,p.y*1.2)),l=n(vec2(p.x*40.+S,p.y*2.));vec3 c=mix(vec3(.42,.5,.66),vec3(.86,.93,1.),.3+.7*g)*(.9+.14*l);return vec4(c,1.);`, 60);

// ---------- Живой лист: жилка, волна по краю, S форма, K цвет ----------
export const LEAF = `uniform float S; uniform float K; float pr(float x){return pow(max(0.,sin(3.1416*pow(clamp(x,0.,1.),.78))),.8)*(.62+.2*h(vec2(S,4.)));}
float hg(vec2 u){float v=abs(u.y)/max(pr(u.x),.02);float vein=abs(fract(u.x*7.-abs(u.y)*2.4)-.5);return .34*sqrt(max(0.,1.-v*v))*.6-.1*exp(-abs(u.y)*26.)-.05*smoothstep(.12,.0,vein)*(1.-v*.5)+.07*sin(u.x*17.+S)*v*v;}
vec4 look(vec2 p){vec2 u=vec2(p.x/R.x*1.06-.03,(p.y/R.y-.5)*2.);u.y+=.16*sin(u.x*3.)*(h(vec2(S,2.))-.5);float w=pr(u.x)*1.;float d=w-abs(u.y);float st=smoothstep(.07,.03,abs(u.y))*step(u.x,.12);if(d<0.&&st<=0.)return vec4(0.);
 float e=.012,a=hg(u);vec3 N=normalize(vec3(-(hg(u+vec2(e,0.))-a)/e*.5,(hg(u+vec2(0.,e))-a)/e*.5,.8));float df=max(dot(N,normalize(vec3(-.5,.7,.6))),0.);vec3 A=K<.5?vec3(.035,.12,.06):K<1.5?vec3(.07,.2,.09):K<2.5?vec3(.12,.29,.12):vec3(.2,.36,.13),C=mix(A,A*1.9+.06,fb(u*vec2(4.,3.)+S));C=mix(C,A*2.+vec3(.14,.17,.08),.5*smoothstep(.05,.0,abs(u.y)));vec3 c=C*(.42+1.15*df)+vec3(.8,.9,.6)*pow(df,12.)*.12;float al=max(smoothstep(0.,.07,d),st);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Стекло разума: стенка тюрьмы, внутри морозный узор и трещины мысли. S зерно ----------
export const PANE = `uniform float S; vec4 look(vec2 p){vec2 u=p/R;float e=min(min(p.x,R.x-p.x),min(p.y,R.y-p.y));vec2 q=p*.03+S;vec2 w=vec2(fb(q),fb(q+9.));float f=fb(q*1.3+w*2.2),v=pow(1.-abs(2.*fb(q*1.6+w)-1.),9.);
 vec3 c=mix(vec3(.24,.06,.36),vec3(.62,.24,.72),f);float a=.2+.26*f+.5*v;c+=v*vec3(.6,.42,.62);float g=smoothstep(.12,.0,abs(fract((u.x+u.y*.6)*1.15+.1)-.5)-.09);c+=g*vec3(.3,.24,.34);a+=g*.1;float r=smoothstep(4.5,1.,e);c=mix(c,vec3(1.,.86,1.),r);a=mix(a,.96,r)+.24*smoothstep(16.,0.,e);a=min(a,.96);return vec4(min(c,vec3(1.))*a,a);}`;

// ================= ВЕЩЕСТВО =================
// ---------- Огненное облачение: пламя идёт снизу вверх вокруг плитки B. UP докуда поднялось, PW сила ----------
export const ROBE = `${BURN}${BOX}uniform float t; uniform float UP; uniform float PW;
vec4 look(vec2 p){float s=22.;vec2 w=vec2(n(vec2(p.x/s*.7,p.y/s*.6+t*2.)),n(vec2(p.x/s*.7+9.,p.y/s*.6+t*2.5)))-.5;vec2 q=p+w*vec2(17.,11.);float d=box(q),top=B.y-B.w;
 float v=(top-q.y)/B.w,sd=smoothstep(-.6,1.,v);float reach=mix(9.,B.w*1.5,sd)*(.55+.8*n(vec2(p.x*.05+3.,t*1.3)));vec2 z=vec2(q.x/s,q.y/s+t*3.)+w*.6;float a=1.-abs(2.*n(z*vec2(1.,.6))-1.),b=n(z*vec2(2.3,1.3)+vec2(5.,t*1.3)),c=n(z*vec2(4.7,2.7)+vec2(1.,t*2.4)),body=a*.5+b*.34+c*.16;
 float f=1.-max(d,0.)/max(reach,2.)+(body-.52)*(.6+max(d,0.)/reach);f*=smoothstep(-13.,-1.,d);float low=B.y+B.w+14.,up=mix(low+20.,top-B.w*3.4,UP);f*=smoothstep(up-16.,up+26.,p.y+16.*w.x)*PW;f=min(f,1.1);
 float al=smoothstep(.04,.42,f);vec3 k=burn(clamp(f*1.05,0.,.97)*(.58+.6*body));float in1=smoothstep(0.,-16.,d)*UP*PW*.13;return vec4(k*al+vec3(1.,.42,.1)*in1,min(1.,al*.88+in1*.6));}`;

// ---------- Ветер вокруг плитки: витая лента пыли. B плитка, SP скорость, HALF 0 дальняя половина, 1 ближняя, AL ----------
export const GYRE = `${BOX}uniform float t; uniform float HALF; uniform float AL; uniform float RAD;
vec4 look(vec2 p){vec2 q=(p-B.xy)/vec2(B.z*1.12,B.w*1.);float a=0.;vec3 c=vec3(0.);for(int i=0;i<4;i++){float f=float(i),Y=(f-1.5)*.62+.1*sin(t*2.+f*2.),r=RAD*(1.+.16*sin(f*1.7+t))*(1.05+.12*f),ry=.8+.1*f;vec2 z=vec2(q.x/r,(q.y-Y)/ry);float sgn=HALF<.5?-1.:1.;if(abs(z.x)>=1.02)continue;float arc=sgn*sqrt(max(0.,1.-z.x*z.x)),d=(z.y-arc)*ry*B.w;float th=atan(arc,z.x);float run=th*sgn*0.+th;
 float st=fb(vec2(run*3.2-t*(5.+f),d*.16+f*7.)),fi=fb(vec2(run*9.-t*(9.+f),d*.5+f*3.));float wd=6.+7.*n(vec2(run*1.3-t*2.,f*9.));float m=smoothstep(wd,wd*.1,abs(d+4.*(st-.5)))*smoothstep(.28,.62,st*.62+fi*.5)*smoothstep(1.02,.9,abs(z.x));float lt=.55+.45*fi+.25*sgn;c+=mix(vec3(.46,.55,.6),vec3(.96,.99,1.),lt)*m*(1.-a);a+=m*(1.-a);}
 a=min(a,1.)*AL;return vec4(min(c,vec3(1.))*AL*.86,a*.78);}`;

// ---------- Чернила: тьма в плитке B, из неё тянутся нити к E. GO насколько вытянулась, FL насколько залила плитку ----------
export const INK = `${BOX}uniform vec2 E; uniform float GO; uniform float FL; uniform float t; uniform float AL;
vec4 look(vec2 p){vec2 q=p*.022;vec2 w=vec2(fb(q*1.3+vec2(0.,t*.22)),fb(q*1.3+vec2(9.,-t*.2)))-.47;vec2 z=p+w*64.;float d=box(p+w*20.);float ink=smoothstep(5.,-9.,d+(1.-FL)*B.w*2.4+10.*(fb(q*3.+t*.2)-.5));
 vec2 ab=E-B.xy;float L=length(ab),k=clamp(dot(z-B.xy,ab)/(L*L),0.,1.);float e=distance(z,B.xy+ab*k),thk=mix(B.w*1.1,17.,pow(k,.5))+8.*sin(k*9.-t*3.)*k;float arm=smoothstep(thk,thk*.2,e)*smoothstep(GO+.04,GO-.16,k)*step(.001,GO);float cu=smoothstep(.34,.6,fb(vec2(k*L*.03-t*.9,e*.09))+.35*(1.-k));arm*=mix(1.,cu,.55);
 float a=max(ink,arm);if(a<=.01)return vec4(0.);float sw=fb(q*2.6+w*3.+t*.12),ed=a*(1.-a)*4.;vec3 c=mix(vec3(.02,.01,.05),vec3(.17,.06,.3),smoothstep(.42,.75,sw));c+=ed*mix(vec3(.4,.12,.62),vec3(.74,.4,.95),sw)*.7;a=min(1.,a*1.2)*AL;return vec4(c*a,a*.96);}`;

// ---------- Пелена обмана по всему листу и место, где её стёрли: C середина, FR докуда стёрли, AL ----------
export const VEIL = `uniform vec2 C; uniform float FR; uniform float t; uniform float AL;
vec4 look(vec2 p){vec2 q=p*.008;vec2 w=vec2(fb(q*1.2+t*.06),fb(q*1.2+9.-t*.05))-.47;float f=fb(q*2.+w*2.4),r=distance(p,C)+18.*(fb(p*.02+3.)-.5)+5.*sin(atan(p.y-C.y,p.x-C.x)*7.+t);float a=smoothstep(FR-4.,FR+12.,r);
 vec3 c=mix(vec3(.3,.28,.42),vec3(.62,.6,.7),f);c+=vec3(.16,.05,.14)*sin(f*16.+t*.8)*.6;float al=a*(.62+.34*f)*AL;float k=(r-FR)/8.;vec3 rb=vec3(exp(-(k+.55)*(k+.55)*4.),exp(-k*k*4.),exp(-(k-.6)*(k-.6)*4.));float ri=max(rb.r,max(rb.g,rb.b))*step(2.,FR);rb=mix(rb,vec3(ri),.55);float fl=.6+.7*n(p*.06+t);return vec4(min(vec3(1.),c*al+rb*fl*.85*AL),min(1.,al+ri*.7*AL));}`;

// ---------- Врата: OPEN раскрытие, внутри клубится непрозрачный туман, обод живой. RGB цвет, SP куда крутится ----------
export const GATE = `uniform float OPEN; uniform float t; uniform vec3 CO; uniform float SP; uniform float PT;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5);float r=length(u),a=atan(u.y,u.x);float W=.8*OPEN,rr=r+.028*(n(vec2(a*3.+t*2.,t*1.4))-.5);float in1=smoothstep(W+.01,W-.02,rr);float s=a*SP+log(r+.06)*2.4;vec2 q=vec2(cos(s),sin(s))*r*2.6+t*.12;vec2 w=vec2(fb(q),fb(q+7.));float f=fb(q*1.3+w*2.);
 vec3 c=mix(CO*.16,CO*.75+.1,smoothstep(.25,.75,f));c+=vec3(.5)*smoothstep(.6,.85,f)*(.4+r);c+=PT*vec3(1.)*exp(-r*r*5.)*.9;float e=abs(rr-W),rim=exp(-e*e*1700.)+.42*exp(-e*13.);float nt=smoothstep(.35,.7,n(vec2(a*9.+t*3.*SP,r*9.)));rim*=.7+.5*nt;float al=max(in1*.97,min(1.,rim*1.15))*step(.03,OPEN);vec3 o=c*in1+mix(CO,vec3(1.),.45+.4*nt)*rim;return vec4(min(o,vec3(1.)),al);}`;

// ---------- Земля и камень в разрезе. K 0 земля со слоями, корнями и камешками, 1 каменный столб; TOP сколько пустого места сверху, S зерно ----------
export const STRATA = `uniform float K; uniform float S; uniform float H; float bx(vec2 p){float e=5.*fb(vec2(p.y*.06,S*3.+step(R.x*.5,p.x)*9.))+(K>.5?0.:3.*n(vec2(p.y*.3,S)));return min(p.x,R.x-p.x)-e;}
float hg(vec2 p){float v=fb(p*vec2(.05,.09)+S*7.)*7.+fb(p*.24+S)*3.;if(K>.5){vec2 q=p*vec2(.026,.017)+S+.5*vec2(n(p*.03+S),n(p*.03+S+9.)),j=floor(q);float a=9.,b=9.;vec2 id=j;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(float(x),float(y)),k=c+vec2(h(j+c),h(j+c+17.))-fract(q);float l=dot(k,k);if(l<a){b=a;a=l;id=j+c;}else b=min(b,l);}float ck=sqrt(b)-sqrt(a);v=fb(p*.1+S)*9.+fb(p*.33)*3.-9.*smoothstep(.12,.0,ck)+(h(id)-.5)*.55*p.x+(h(id+5.)-.5)*.5*p.y;}else{vec2 g=p/15.+S,j=floor(g),o=vec2(h(j+S),h(j+S+9.))*.6+.2;float r=length((fract(g)-o)*vec2(1.,1.35)),z=.16+.2*h(j+3.);v+=step(.5,h(j+21.))*7.*sqrt(max(0.,1.-r*r/(z*z)));}return v+5.*smoothstep(9.,0.,bx(p))*-1.;}
vec4 look(vec2 p){float d=bx(p),lo=H-p.y-5.*fb(vec2(p.x*.09,S));float al=smoothstep(-.6,1.2,min(d,lo));if(al<=0.)return vec4(0.);float o=.8,a=hg(p);vec3 N=normalize(vec3(-(hg(p+vec2(o,0.))-a)/o,-(hg(p+vec2(0.,o))-a)/o,1.25));float df=max(dot(N,normalize(vec3(-.55,-.62,.6))),0.);vec3 C;
 if(K>.5)C=mix(vec3(.38,.36,.35),vec3(.68,.64,.58),fb(p*.045+S+4.))*(.86+.26*n(p*1.9));else{float y=p.y+7.*fb(vec2(p.x*.03+S,1.));C=y<13.?vec3(.17,.12,.09):y<30.?vec3(.37,.23,.13):y<46.?vec3(.52,.35,.19):vec3(.4,.3,.24);C*=.72+.6*fb(p*.16+S);vec2 g=p/15.+S,j=floor(g),q=vec2(h(j+S),h(j+S+9.))*.6+.2;float r=length((fract(g)-q)*vec2(1.,1.35)),z=.16+.2*h(j+3.);C=mix(C,vec3(.6,.57,.52),step(.5,h(j+21.))*step(r,z));float ro=smoothstep(.022,.0,abs(fb(vec2(p.x*.05+S*4.,p.y*.018))-.5))*smoothstep(44.,8.,p.y);C=mix(C,vec3(.7,.55,.36),ro*.85);}
 vec3 c=C*(vec3(.3,.29,.36)+vec3(1.2,1.1,.94)*df)*(.55+.45*smoothstep(0.,16.,p.y));return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Солнечный луч из точки C по направлению D, полуширина WD у истока. Плитки T отбрасывают в нём настоящие тени ----------
export const SUNRAY = `uniform vec2 C; uniform vec2 D; uniform float WD; uniform float LN; uniform float PW; uniform float t; uniform vec4 T[10];
vec4 look(vec2 p){vec2 q=p-C;float x=dot(q,D),y=q.x*D.y-q.y*D.x;float w=WD*(1.+max(x,0.)*.0036),core=exp(-y*y/(w*w)*1.7);float fr=smoothstep(LN,LN-90.,x)*smoothstep(-34.,14.,x);float sh=1.;vec2 di=q/max(length(q),.001);float L=length(q);
 for(int i=0;i<10;i++){vec4 r=T[i];if(r.z<1.)continue;vec2 a=(r.xy-C)/(di+vec2(1e-4)),b=(r.xy+r.zw-C)/(di+vec2(1e-4)),mn=min(a,b),mx=max(a,b);float n0=max(mn.x,mn.y),f0=min(mx.x,mx.y);if(n0<f0&&f0>0.&&n0>6.){float past=L-f0;float dp=smoothstep(0.,9.,f0-n0);if(past>0.)sh=min(sh,mix(1.,mix(.36,.95,smoothstep(0.,130.,past)),dp));else if(L>n0)sh=min(sh,mix(1.,.62+.5*exp(-(L-n0)*.05),dp));}}
 float dst=.72+.5*fb(vec2(x*.008-t*.35,y*.05))+.3*fb(p*.03+vec2(-t*.5,t*.2));float mo=0.;for(int i=0;i<2;i++){float s=i==0?17.:29.;vec2 z=p/s+vec2(-t*.5,t*.23)*(1.+float(i)),j=floor(z),o=vec2(h(j),h(j+31.))*.7+.15;mo+=step(.8,h(j+13.))*smoothstep(.1,.0,length(fract(z)-o));}
 float hot=exp(-dot(q,q)/(WD*WD*.62));float a=core*fr*sh*(.86*dst+mo*.7)*PW+hot*PW;vec3 c=mix(vec3(1.,.76,.32),vec3(1.,.97,.84),clamp(core*sh*.8+hot,0.,1.));a=min(a,.94);return vec4(c*a,a*.72);}`;

// ---------- Крылья из силы: K 0 свет, 1 жар и дым. OP раскрытие, FL взмах; плечо в C, плечи по обе стороны на SHD ----------
export const WINGS = `${BURN}uniform vec2 C; uniform float SHD; uniform float SZ; uniform float OP; uniform float FL; uniform float K; uniform float t; uniform float AL;
vec4 look(vec2 p){vec2 q=p-C;q.x=abs(q.x)-SHD;q/=SZ;if(q.x<-.2)return vec4(0.);float r=length(q),a=atan(-q.y,q.x);float a0=mix(1.75,1.22,OP)+FL*.22,a1=mix(1.35,-.62,OP)+FL*.1;float u=(a0-a)/max(a0-a1,.05);u+=.05*(fb(vec2(r*4.,a*2.+t*.4))-.5);if(u<-.08||u>1.06||r>1.25)return vec4(0.);
 float N=9.,f=u*N,id=floor(f),z=fract(f)-.5;float ln=(1.05-.62*pow(clamp((id+.5)/N,0.,1.),1.35))*(.92+.1*h(vec2(id,3.)))*OP;float v=r/max(ln,.02);float wd=.52*sqrt(max(0.,1.-pow(clamp(v,0.,1.),5.)));float vane=smoothstep(wd,wd-.16,abs(z))*smoothstep(1.01,.94,v)*smoothstep(.02,.16,r);float bone=smoothstep(.034,.0,abs(u*(a0-a1)*r-.015))*smoothstep(1.,.9,r/max(OP*.98,.02));
 if(K<.5){float g=0.,ed=0.;for(int k=0;k<3;k++){float kk=float(k),f2=u*N+kk*.37,i2=floor(f2),z2=fract(f2)-.5,l2=(1.08-.16*kk*2.-.62*pow(clamp((i2+.5)/N,0.,1.),1.35))*(.92+.12*h(vec2(i2,3.+kk)))*OP,v2=r/max(l2,.02),e2=.5*sqrt(max(0.,1.-pow(clamp(v2,0.,1.),6.)))-abs(z2);float in2=smoothstep(0.,.2,e2)*step(v2,1.);float barb=.7+.3*sin(abs(z2)*22.-v2*34.);g+=in2*(.16+.2*barb*(.35+.65*v2*v2))+smoothstep(.09,.0,abs(z2))*in2*.28;ed+=smoothstep(.12,.0,abs(e2-.03))*step(v2,1.)*.3*v2;}
 float sd=smoothstep(0.,.05,u)*smoothstep(1.02,.9,u);g=(g*1.35+ed)*sd+bone*.9+.25*exp(-r*r*14.);vec3 c=mix(vec3(1.,.58,.16),vec3(1.,.97,.84),clamp(g*1.05-.12,0.,1.));float al=clamp(g,0.,.96)*AL;return vec4(c*al,al*.72);}
 float m=fb(vec2(a*5.,r*5.-t*1.6)),e=fb(vec2(a*9.+3.,r*9.-t*2.6));float mem=smoothstep(-.02,.04,u)*smoothstep(1.02,.94,u)*smoothstep(ln*1.05,ln*.8,r+.1*(m-.5)-.13*(1.-abs(z)*2.));float rib=smoothstep(.12,.0,abs(z))*vane;float ht=clamp(rib*.55+bone*.9+mem*(.12+.5*smoothstep(.5,.75,e))+mem*smoothstep(.72,1.,r/ln)*.5,0.,1.);vec3 c=mix(vec3(.09,.03,.05),burn(ht*.95),smoothstep(.1,.4,ht));float al=max(mem*.86,max(rib,bone))*AL;return vec4(c*al,al);}`;

// ---------- Исцеление: по усталой плитке B идут трещины; волна света FR (0 низ, 1 верх) их сваривает и заливает теплом. AL трещины, GL сколько света осталось ----------
export const MEND = `${BOX}uniform float FR; uniform float t; uniform float CR; uniform float GL;
vec4 look(vec2 p){float d=box(p);vec2 q=p*.034;vec2 g=q+vec2(n(q*2.),n(q*2.+7.))*.7,j=floor(g);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(float(x),float(y)),o=vec2(h(j+c),h(j+c+17.));float l=length(c+o-fract(g));if(l<a){b=a;a=l;}else b=min(b,l);}float ck=smoothstep(.085,.02,b-a)*smoothstep(1.,-2.,d);
 float y=(B.y+B.w-p.y)/(2.*B.w)+.07*sin(p.x*.045+t*2.6)+.05*sin(p.x*.02-t*1.7),fr=FR*1.5-.2;float un=smoothstep(fr-.04,fr+.1,y);vec3 o=vec3(.03,.02,.04)*ck*un*CR*.86;float al=ck*un*CR*.86;
 float dn=(1.-un)*smoothstep(2.,-3.,d);float k=fr-y,we=ck*(1.-un)*exp(-max(k,0.)*2.6);float li=fb(vec2(p.x*.02+t*.3,p.y*.03+t*.9)+fb(p*.03));vec3 L=mix(vec3(.96,.62,.2),vec3(1.,.95,.72),li);float body=dn*GL*(.3+.42*li)+exp(-k*k*90.)*smoothstep(2.,-3.,d)*step(.0,FR)*.9*GL+we*GL;
 float ou=smoothstep(26.,0.,max(d,0.))*step(0.,d)*GL*.5*(1.-smoothstep(fr-.1,fr+.2,y));body=min(body+ou,.96);return vec4(o*(1.-body)+L*body,min(1.,al*(1.-body)+body*.86));}`;

// ---------- Плитка каменеет: камень лезет снизу до FR, у границы крошится; OFF осыпается ----------
export const PETRI = `uniform float S; uniform float FR; uniform float OFF; float cr(vec2 p){return fb(p*.055+S)*8.+fb(p*.2+S)*2.2+n(p*.8)*.5;}
float H(vec2 p){vec2 e=abs(p-R*.5)-R*.5+8.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-8.;float cz=abs(fb(p*vec2(.03,.045)+S+40.)-.5);return cr(p)-6.*smoothstep(.035,.0,cz)+5.*smoothstep(0.,-6.,d);}
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+8.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-8.;float v=1.-p.y/R.y+.24*(fb(p*.05+S+3.)-.5)+.05*(n(p*.3)-.5);float g=FR*1.24-.1-v;float cell=h(floor(p/9.+2.*n(p*.1))+S);g=min(g,(cell+.12-OFF*1.2)*step(.001,OFF)+step(OFF,.001));if(g<0.||d>.5)return vec4(0.);
 float o=.8,a=H(p);vec3 N=normalize(vec3(-(H(p+vec2(o,0.))-a)/o,-(H(p+vec2(0.,o))-a)/o,1.2));float df=max(dot(N,normalize(vec3(-.55,-.7,.6))),0.);vec3 C=mix(vec3(.4,.42,.45),vec3(.68,.69,.68),fb(p*.045+S+4.))*(.85+.28*n(p*2.));C=mix(C,vec3(.42,.47,.36),.5*smoothstep(.55,.72,fb(p*.03+20.)));vec3 c=C*(vec3(.3,.32,.4)+vec3(1.2,1.14,1.02)*df);
 float ed=smoothstep(.09,.0,g)*step(FR,.999);c=mix(c,vec3(.93,.94,.9),ed*.7);float al=smoothstep(.5,-.7,d)*smoothstep(0.,.03,g);return vec4(clamp(c,0.,1.)*al*.97,al*.97);}`;

// ---------- Сфера неуязвимости: толстое стекло, радужная плёнка. HIT[i]: куда ударили (x, y), сколько прошло 0–1, вид удара ----------
export const GLOBE = `uniform float RAD; uniform float t; uniform float AL; uniform vec4 HIT[4];
vec4 look(vec2 p){vec2 u=(p-R*.5)/RAD;float r=length(u);if(r>1.04)return vec4(0.);float z=sqrt(max(0.,1.-r*r));vec3 N=vec3(u,z);float fr=pow(1.-z,2.6);float wob=0.,li=0.;vec3 hc=vec3(0.);for(int i=0;i<4;i++){vec4 q=HIT[i];if(q.z<=0.||q.z>=1.)continue;vec2 c=(q.xy-R*.5)/RAD;vec3 M=normalize(vec3(c,sqrt(max(0.,1.-dot(c,c)))));float d=acos(clamp(dot(N,M),-1.,1.)),w=q.z*2.4;float k=exp(-pow((d-w)*7.,2.))*(1.-q.z)+exp(-pow((d-w*.62)*9.,2.))*(1.-q.z)*.5+exp(-d*d*26.)*pow(1.-q.z,3.)*1.5;wob+=k;hc+=k*(q.w<.5?vec3(1.,.6,.25):q.w<1.5?vec3(.55,.8,1.):vec3(.75,1.,.45));}
 float f=fb(u*2.2+vec2(t*.1,-t*.07)+N.z),ir=f*5.+fr*7.+wob*2.;vec3 film=.5+.5*cos(ir+vec3(0.,2.1,4.2));vec3 c=mix(vec3(.6,.74,.96),film,.42);float gl=smoothstep(.2,.0,length((u-vec2(-.42,-.5))*mat2(.8,.6,-.6,.8)*vec2(1.,2.6)))*.75+smoothstep(.09,.0,length(u-vec2(.5,.56)))*.35;float a=.07+.68*fr+.07*f+gl;vec3 o=c*a+hc*.8+vec3(gl)*.3;a=min(1.,a+wob*.75);float e=smoothstep(1.02,.99,r);return vec4(min(o,vec3(1.))*e*AL,a*e*AL);}`;

// ---------- Туман только в проходах между плитками ----------
export const MIST = `uniform float t; uniform vec2 C; uniform float FR; uniform float AL;
vec4 look(vec2 p){vec2 q=p*vec2(.0075,.011)+vec2(-t*.1,0.);float w=fb(q*1.3+vec2(t*.09,3.)),f=fb(q+.9*w+vec2(0.,-t*.05)),g=fb(q*2.3-.7*w+7.);float d=smoothstep(.28,.78,f*.72+g*.34);float a=smoothstep(FR+40.,FR-110.,distance(p,C)+90.*(f-.5));vec3 c=mix(vec3(.34,.38,.52),vec3(.7,.75,.88),d);a*=(.2+.62*d)*AL;return vec4(c*a,a);}`;

// ---------- Стена терний: семь толстых лоз с шипами, GO докуда доросла в обе стороны от CX (доля), S зерно ----------
export const BRIAR = `uniform float GO; uniform float t; uniform float S; uniform float AL; uniform float CX;
float yo(float x,float i){float a=h(vec2(i,S)),b=h(vec2(i,S+5.));return R.y*(.5+(.24+.15*a)*sin(x*(.011+.009*b)+a*6.28+i*1.9)+.1*sin(x*.037+b*9.)+.012*sin(t*1.6+i+x*.01));}
vec4 look(vec2 p){float X=abs(p.x-CX),far=max(CX,R.x-CX);vec4 o=vec4(0.);for(int k=0;k<7;k++){float i=float(k),z=i/6.,gr=GO*(far+90.)-60.*h(vec2(i,S+2.))-X;if(gr<-8.)continue;float w=mix(4.2,7.6,z)*mix(.7,1.2,h(vec2(i,S+8.)))*smoothstep(-6.,110.,gr+6.);float y=yo(p.x,i),sl=(yo(p.x+1.5,i)-y)/1.5,nm=1./sqrt(1.+sl*sl),d=(p.y-y)*nm;if(abs(d)>w+22.)continue;
 float al=smoothstep(w+.6,w-.7,abs(d))*step(0.,gr+w*.5);vec3 c=vec3(0.);if(al>0.){float v=clamp(d/w,-1.,1.),L=sqrt(1.-v*v);float bk=fb(vec2(p.x*.09+i*3.,v*2.+i));vec3 A=mix(vec3(.17,.1,.07),vec3(.36,.27,.13),bk);A=mix(A,vec3(.27,.36,.13),.6*smoothstep(.45,.7,n(vec2(p.x*.03,i))));c=A*(.34+1.05*max(0.,L*.55-v*.75))+vec3(.5,.45,.3)*pow(max(0.,L*.6-v*.8),9.)*.5;}
 float sp=17.+6.*h(vec2(i,3.)),id=floor(p.x/sp),fx=(fract(p.x/sp)-.5)*sp,up=h(vec2(id,i+S))<.5?-1.:1.,len=(10.+9.*h(vec2(id,i+9.)))*smoothstep(10.,80.,gr),e=d*up-w*.7;if(e>0.&&e<len){float hw=(1.-e/len)*3.6,cx=fx-e*.34*(h(vec2(id,i+4.))<.5?-1.:1.);float s=smoothstep(hw+.5,hw-.5,abs(cx));if(s>al){vec3 T=mix(vec3(.4,.24,.13),vec3(.98,.9,.72),e/len);c=T*(cx<0.?1.12:.62);al=s;}}
 // нижние лозы в тени верхних
 float shd=smoothstep(w+9.,w,abs(d-4.))*step(0.,gr);o.rgb*=1.-.45*shd*step(.0,z);o=vec4(c*al,al)+o*(1.-al);}return o*AL;}`;

// ---------- Скатерть: белый лён с вышитой каймой, лёг складками; T0 насколько развернулась ----------
export const LINEN = `uniform float T0; uniform float t; float hg(vec2 p){float v=p.y/R.y;return 5.*sin(p.x*.05+2.2*n(vec2(p.x*.02,v*1.4)))*smoothstep(.35,1.,v)*1.4+4.*fb(p*vec2(.018,.05))+ .35*sin(p.x*1.6)*.3+.35*sin(p.y*1.6)*.3;}
vec4 look(vec2 p){float v=p.y/R.y,hem=T0*(1.-.05-.035*sin(p.x*.05+1.)-.02*sin(p.x*.11));float e=min(p.x,R.x-p.x)-2.*sin(p.y*.09);float al=smoothstep(-.5,1.,e)*smoothstep(hem,hem-.012,v);if(al<=0.)return vec4(0.);float o=1.,a=hg(p);vec3 N=normalize(vec3(-(hg(p+vec2(o,0.))-a)*.55,-(hg(p+vec2(0.,o))-a)*.5,1.));float df=max(dot(N,normalize(vec3(-.5,-.55,.7))),0.);vec3 C=vec3(.8,.75,.66);float bd=smoothstep(.016,.006,abs(hem-v-.1)-.012);float w=fract(p.x/13.)-.5,y=(hem-v-.1)*R.y;float ro=smoothstep(1.2,.2,abs(abs(w)*13.+abs(y)-4.));C=mix(C,vec3(.68,.2,.16),max(bd*.0,ro*step(abs(y),6.)));C=mix(C,vec3(.72,.5,.2),smoothstep(1.4,.5,abs(abs(y)-8.)));vec3 c=C*(.42+.72*df);return vec4(min(c,vec3(1.))*al,al);}`;

// ---------- Струя из точки A в точку E: K 0 пламя, 1 мороз. HD докуда дошла голова, TL откуда уже погасла, W0 полуширина ----------
export const JET = `${BURN}uniform vec2 A; uniform vec2 E; uniform float HD; uniform float TL; uniform float W0; uniform float CONE; uniform float K; uniform float t;
vec4 look(vec2 p){vec2 ab=E-A;float L=length(ab);vec2 D=ab/L,q=p-A;float x=dot(q,D),y=q.x*D.y-q.y*D.x;if(x<-20.)return vec4(0.);float s=20.;vec2 w=vec2(n(vec2(x/s-t*8.,y/s)),n(vec2(x/s-t*7.,y/s+9.)))-.5;x+=w.x*26.;y+=w.y*20.;float W=W0*(.62+.5*x/L)+CONE*max(x,0.);float v=y/W,u=x/L;vec2 z=vec2(x/s*.6-t*9.,y/s*1.4)+w;float b=(1.-abs(2.*n(z)-1.))*.55+n(z*2.4+5.)*.3+n(z*4.8)*.15;
 float f=(1.-v*v)*1.15*smoothstep(HD,HD-.14,u)*smoothstep(TL-.02,TL+.2,u+.1*b)*smoothstep(-.03,.05,u)+(b-.55)*.85;f*=step(abs(v),1.5)*smoothstep(HD+.04,HD-.03,u);float al=smoothstep(.06,.4,f);if(al<=0.)return vec4(0.);if(K<.5)return vec4(burn(clamp(f*.95,0.,1.)*(.55+.62*b))*al,al*.9);
 vec3 c=mix(vec3(.22,.45,.72),vec3(.94,.99,1.),clamp(f*.7*(.35+.9*b),0.,1.));float a=al*(.1+.66*b*b);if(K>1.5){float e=fb(vec2(x*.006-t*2.6,y*.045+.5*w.x)),k=fb(vec2(x*.013-t*4.2,y*.1+7.));c=mix(vec3(.44,.47,.56),vec3(.84,.87,.94),e);a=smoothstep(.06,.7,f)*(smoothstep(.36,.78,e)*.5+smoothstep(.52,.8,k)*.3);}return vec4(c*a,a);}`;

// ---------- Кучевое облако: горсть клубов, свет сверху слева, низ рваный. S: какое ----------
export const CUMULUS = `uniform float S;
float hgt(vec2 p){float A=R.x/R.y;vec2 q=(p/R-.5)*vec2(A,1.);float e=fb(q*5.+S*3.),e2=fb(q*11.+S);q+=(vec2(e,fb(q*5.+S+20.))-.5)*.13+(vec2(e2,fb(q*11.+S+20.))-.5)*.045;float o=0.;
 for(int i=0;i<26;i++){float f=float(i),u=h(vec2(f,S)),v=h(vec2(f+7.,S+3.)),x=(h(vec2(f+31.,S))-.5)*1.7,k=1.-x*x*1.35;vec2 c=vec2(x*A*.42,.2-k*.4*v);float r=.1+.17*k*(.5+.5*u),d=length(q-c)/r;if(d<1.)o+=exp(26.*(r*pow(1.-d*d,.8)+k*.1*(1.-d)))-1.;}
 return log(1.+o)/26.;}
vec4 look(vec2 p){float o=hgt(p);if(o<=.004)return vec4(0.);float x=3.,a=hgt(p+vec2(x,0.)),b=hgt(p+vec2(0.,x)),s=R.y/x;vec3 N=normalize(vec3((o-a)*s,(o-b)*s,.95));float l=clamp(dot(N,normalize(vec3(-.5,-.75,.6)))*.62+.38,0.,1.),y=p.y/R.y,am=smoothstep(.95,.15,y);
 vec3 c=mix(vec3(.2,.23,.36),vec3(.46,.52,.72),am)+vec3(.5,.47,.4)*pow(l,2.2)*(.3+.7*am);float al=smoothstep(.0,.1,o)*mix(1.,.6,smoothstep(.5,.85,y));return vec4(min(c,vec3(.96))*al,al);}`;
