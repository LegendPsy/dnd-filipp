// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 7 и 8 круга (как это устроено: ../lens.js). Здесь только вещество: свет, вода, земля, мрамор, снег, ртуть, сила.
// Предметы (барабан колонны, фронтон) считают один раз (bake из spells6a-kit.js), остальное каждый кадр.

/** Солнце листа: слева сверху. */
const SUN = 'normalize(vec3(-.45,-.65,.62))';
/** До края плитки B (середина x, y, полуширина, полувысота): меньше нуля внутри. */
const BOX = 'uniform vec4 B; float box(vec2 p){vec2 e=abs(p-B.xy)-B.zw+9.;return length(max(e,0.))+min(max(e.x,e.y),0.)-9.;}\n';
/** Тень от плиток T, если светит из точки C: 1 светло. */
const SHADE = `uniform vec4 T[10]; float shade(vec2 C,vec2 q,float far){float L=length(q),s=1.;vec2 d=q/max(L,.001)+vec2(1e-4);for(int i=0;i<10;i++){vec4 r=T[i];if(r.z<1.)continue;vec2 a=(r.xy-C)/d,b=(r.xy+r.zw-C)/d,mn=min(a,b),mx=max(a,b);float n0=max(mn.x,mn.y),f0=min(mx.x,mx.y);if(n0<f0&&f0>0.&&n0>4.&&L>f0)s=min(s,mix(1.,mix(.12,1.,smoothstep(0.,far,L-f0)),smoothstep(0.,9.,f0-n0)));}return s;}\n`;

// ---------- Белый луч, разложенный призмой: из C веером вдоль AX, полураствор OP; у призмы ещё белый, дальше семь цветов. FR докуда дошёл; SEL остался один цвет SU ----------
export const SPECTRUM = `${SHADE}uniform vec2 C; uniform vec2 AX; uniform float OP; uniform float FR; uniform float PW; uniform float R0; uniform float t; uniform float SEL; uniform float SU;
vec3 hue(float u){vec3 c=mix(vec3(1.,.13,.1),vec3(1.,.5,.06),smoothstep(.08,.2,u));c=mix(c,vec3(1.,.9,.2),smoothstep(.22,.34,u));c=mix(c,vec3(.2,.9,.32),smoothstep(.36,.5,u));c=mix(c,vec3(.16,.62,1.),smoothstep(.52,.64,u));c=mix(c,vec3(.26,.26,1.),smoothstep(.66,.78,u));return mix(c,vec3(.74,.24,1.),smoothstep(.8,.93,u));}
vec4 look(vec2 p){vec2 q=p-C;float r=length(q),x=dot(q,AX),y=q.x*AX.y-q.y*AX.x;if(x<R0)return vec4(0.);float u=-atan(y,x)/OP;float e=smoothstep(1.06,.94,abs(u))*smoothstep(FR,FR-90.,r)*smoothstep(R0,R0+10.,x);if(e<=0.)return vec4(0.);
 float s=shade(C,q,150.),open=smoothstep(0.,150.,r-R0),v=u*.5+.5;vec3 c=mix(vec3(1.,.98,.94),hue(v),open);
 float dst=.66+.55*fb(vec2(r*.007-t*.5,u*7.))+.25*fb(p*.03+vec2(-t*.3,t*.2));float band=mix(1.,.62+.38*pow(abs(cos(v*21.99)),.7),open);float only=(u-SU)*3.6*SEL;float a=e*s*dst*band*PW*mix(1.,.72,smoothstep(120.,700.,r))*exp(-only*only)*(1.+.25*SEL);a=min(a,.92);return vec4(c*a,a*.66);}`;

// ---------- Плитка как трёхгранная призма: ребро вдоль неё, внутри ходит разложенный свет. ROLL поворот, HOT вспышка на входе луча X ----------
export const PRISMA = `${BOX}uniform float ROLL; uniform float HOT; uniform float X; uniform float AL;
vec4 look(vec2 p){float d=box(p);if(d>1.)return vec4(0.);vec2 u=(p-B.xy)/B.zw;float y0=.75*sin(ROLL),f=u.y-y0+u.x*.06;float up=smoothstep(.02,-.02,f),l=mix(.32+.3*(u.y-y0),.86+.5*(u.y-y0),up);vec3 c=mix(vec3(.34,.42,.56),vec3(.8,.9,1.),l);
 float k=u.x*2.2+u.y*(up>.5?1.4:-1.1)+ROLL*2.4;vec3 rb=.5+.5*cos(6.28*(k*.8+vec3(0.,.33,.67)));c=mix(c,rb,.34*smoothstep(.35,.95,fb(vec2(k*1.6,u.y*1.4+ROLL))*1.6));float edge=exp(-abs(f)*26.)+exp(-abs(d+2.)*.9)*.8;c+=edge*.75;
 float hot=exp(-length((p-vec2(X,B.y))/B.w)*1.1)*HOT;c+=hot*1.6;float a=clamp(.5+.4*edge+.5*hot,0.,.95)*smoothstep(1.,-1.,d)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Комната за проёмом: луч из глаза упирается в пол, стены, потолок или дальнюю стену. K 0 зал с колоннами и свечами, 1 голый каменный мешок. ZOOM насколько вошли ----------
export const INTERIOR = `uniform float K; uniform float ZOOM; uniform float t; uniform float AL; uniform vec2 EYE;
vec3 lamp(vec3 P,float hw,float hh){float s=0.;for(int i=0;i<5;i++){float z=1.2+float(i)*1.5;for(int j=0;j<2;j++){float sx=j==0?-1.:1.;vec3 L=vec3(sx*(hw-.16),-hh*.18,z);vec3 v=P-L;s+=.16/(.06+dot(v,v))*(.88+.12*n(vec2(t*4.,float(i)*3.+sx)));}}return vec3(1.,.7,.36)*s;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/R.y*2.;float hh=1.,hw=max(1.25,R.x/R.y);vec3 o=vec3(EYE,ZOOM-2.1),d=normalize(vec3(u*.62,1.));float D=K<.5?8.6:3.4;
 float tx=((d.x>0.?hw:-hw)-o.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=((d.y>0.?hh:-hh)-o.y)/(abs(d.y)<1e-4?1e-4:d.y),tz=(D-o.z)/d.z;float m=min(tx,min(ty,tz));vec3 P=o+d*m;vec3 c;vec3 N;
 if(K<.5){if(m==ty&&d.y>0.){vec2 q=vec2(P.x,P.z)*1.3;float ch=step(.5,fract((floor(q.x)+floor(q.y))*.5));c=mix(vec3(.3,.16,.1),vec3(.74,.6,.44),ch)*(.8+.3*n(q*9.));N=vec3(0.,-1.,0.);vec3 r=P;float gl=0.;for(int i=0;i<5;i++){float z=1.2+float(i)*1.5;gl+=exp(-abs(P.z-z)*3.)*exp(-(hw-.16-abs(P.x))*1.7);}c+=vec3(.9,.55,.24)*gl*.7;}
  else if(m==ty){float bm=smoothstep(.08,.12,abs(fract(P.z*.66)-.5));c=mix(vec3(.22,.11,.06),vec3(.46,.28,.18),bm);N=vec3(0.,1.,0.);}
  else if(m==tx){float z=fract((P.z-.45)/1.5)-.5;float col=smoothstep(.17,.14,abs(z)-.0)*1.;c=mix(vec3(.5,.16,.15)*(.8+.3*n(P.zy*vec2(3.,6.))),vec3(.86,.76,.6)*(.7+.5*cos(z*9.)),1.-smoothstep(.12,.16,abs(z)));c=mix(c,vec3(.76,.56,.26),smoothstep(.05,.0,abs(P.y-.62)-.03)+smoothstep(.05,.0,abs(P.y+.72)-.03));N=vec3(-sign(d.x),0.,0.);}
  else{float ar=length(vec2(P.x,max(-(P.y+.05),0.)));c=mix(vec3(.55,.36,.22),vec3(1.,.9,.66),smoothstep(.62,.56,ar)*step(P.y,.92));N=vec3(0.,0.,-1.);}
  c=c*(vec3(.34,.25,.24)+lamp(P,hw,hh)*.8);for(int i=0;i<5;i++)for(int j=0;j<2;j++){float sx=j==0?-1.:1.;vec3 L=vec3(sx*(hw-.16),-hh*.18,1.2+float(i)*1.5)-o;if(L.z<.2)continue;vec2 s=L.xy/L.z*1.613;float q=length((u-s)*vec2(1.2,.8))*L.z;c+=vec3(1.,.8,.45)*(.02/(.012+q*q))*.32;}}
 else{vec2 q=m==tx?P.zy:m==ty?P.xz:P.xy;q*=1.25;q.x+=.5*mod(floor(q.y*1.6),2.);vec2 j=vec2(floor(q.x),floor(q.y*1.6)),fr=vec2(fract(q.x),fract(q.y*1.6));float seam=smoothstep(.0,.05,min(min(fr.x,1.-fr.x),min(fr.y,1.-fr.y)));c=vec3(.4,.4,.46)*(.7+.4*h(j)+.35*(fb(q*3.)-.5))*mix(.45,1.,seam);N=m==tx?vec3(-sign(d.x),0.,0.):m==ty?vec3(0.,-sign(d.y),0.):vec3(0.,0.,-1.);vec3 L=vec3(0.,-.1,-1.4);vec3 v=L-P;c*=.2+1.5*max(dot(N,normalize(v)),0.)/(1.+.13*dot(v,v));}
 vec2 e=min(p,R-p);float a=AL;c*=mix(.35,1.,smoothstep(0.,9.,min(e.x,e.y)));return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Клинок из одной силы: остриём вправо, рукояти почти не видно. PW собрался, HIT вспышка по лезвию ----------
export const FORCE = `uniform float t; uniform float PW; uniform float HIT;
vec4 look(vec2 p){vec2 u=vec2(p.x/R.x,(p.y-R.y*.5)/(R.y*.5));float x=(u.x-.24)/.72,w=x<0.?0.:.42*(1.-.3*x)*smoothstep(1.02,.8,x)*(1.-.5*smoothstep(.8,1.,x));float d=abs(u.y)-w;float bl=smoothstep(.05,-.03,d)*step(0.,x);float gx=u.x-.225,gd=max(abs(gx)-.014-.012*abs(u.y),abs(u.y+gx*0.)-.78);float gr=smoothstep(.03,-.03,gd*1.);float hd=max(abs(u.y)-.13,abs(u.x-.12)-.095);float ha=smoothstep(.05,-.03,hd);
 float ridge=1.-abs(u.y)/max(w,.02);float flow=fb(vec2(u.x*7.-t*2.6,u.y*2.+3.)),vein=pow(1.-abs(2.*fb(vec2(u.x*5.-t*1.7,u.y*3.))-1.),7.);float rim=exp(-abs(d)*20.)*step(-.02,x+.02),face=u.y<0.?.62:.34;
 float br=bl*(face*(.35+.6*flow)+vein*.7+smoothstep(.3,0.,ridge)*.35+exp(-abs(u.y)*22.)*.5)+rim*.95+(gr+ha)*(.45+.5*flow);br+=HIT*bl*.8*exp(-abs(u.y)*2.);float glow=exp(-max(max(d,-x*3.),0.)*3.4)*.3*step(-.2,x)*smoothstep(1.,.86,abs(u.y));
 float a=clamp(br*.85+glow*(1.-bl)*.7,0.,1.)*PW;vec3 c=mix(vec3(.34,.26,.86),vec3(.97,.95,1.),clamp(br*.95,0.,1.));return vec4(c*a,a*.82);}`;

// ---------- Знак, вырезанный в листе: до десяти отрезков Z, DEEP глубина, N0 сколько уже вырезано, FILL алмазная пыль в бороздах, GLO свет цвета CO ----------
export const CARVE = `uniform vec4 Z[10]; uniform float DEEP; uniform float N0; uniform float FILL; uniform float GLO; uniform vec3 CO; uniform float WD; uniform float t; uniform float AL;
float D(vec2 p){float d=99.;for(int i=0;i<10;i++){float k=clamp(N0-float(i),0.,1.);if(k<=0.)break;vec4 z=Z[i];if(z.x<-900.)break;vec2 a=z.xy,b=z.zw-z.xy,q=p-a;float v=clamp(dot(q,b)/max(dot(b,b),1.),0.,k);d=min(d,length(q-b*v));}return d;}
float H(vec2 p){float d=D(p)+1.3*(n(p*.22)-.5);return -DEEP*WD*smoothstep(WD,WD*.12,d)+DEEP*1.6*exp(-pow((d-WD*1.35)/(WD*.42),2.));}
vec4 look(vec2 p){float d=D(p);if(d>WD*5.)return vec4(0.);float e=1.1,h0=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-h0)/e,-(H(p+vec2(0.,e))-h0)/e,1.));float l=dot(N,${SUN})-.62;
 float in_=smoothstep(WD*1.1,WD*.55,d);vec3 c=mix(vec3(.1,.08,.14),vec3(.72,.68,.8),clamp(.4+l*1.2,0.,1.));float a=smoothstep(.12,.7,abs(h0)/WD*1.4+abs(l)*1.3)*.9;
 float lv=in_*smoothstep(1.-FILL,1.15-FILL,.25+.6*n(p*.35)+.4*FILL);vec2 g=floor(p/2.2);float s=h(g);float tw=pow(max(0.,sin(s*40.+t*1.4+p.x*.02)),14.);vec3 dm=mix(vec3(.66,.74,.86),vec3(1.),.35+.65*s)+tw*.8;c=mix(c,dm,lv);a=max(a,lv*.95);
 float gl=GLO*(exp(-d/(WD*.7))*1.1+exp(-d/(WD*2.1))*.42);c=mix(c,vec3(1.),clamp(GLO*in_*.75,0.,1.));a*=AL;gl*=AL;return vec4(clamp(c*a+CO*gl,0.,1.),min(1.,a+gl*.7));}`;

// ---------- Ртуть: комки B[8] (x, y, полуширина, полувысота) сливаются в одну зеркальную каплю; LV уровень в чане (0 нет), VT сам чан ----------
export const MERC = `uniform vec4 G[8]; uniform float K; uniform vec4 VT; uniform float LV; uniform float t; uniform float AL; uniform float WARM;
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float F(vec2 p){float d=99.;for(int i=0;i<8;i++){vec4 b=G[i];if(b.z<.5)continue;vec2 q=(p-b.xy)/b.zw;float l=length(q);d=sm(d,l<1.?(l*l-1.)*.5*min(b.z,b.w):l*(l-1.)/length(q/b.zw),K);}
 if(LV>0.){float y=VT.y+VT.w-2.*VT.w*LV+1.6*sin(p.x*.07+t*3.)+1.1*sin(p.x*.13-t*4.1);vec2 e=abs(p-VT.xy)-VT.zw;d=sm(d,max(y-p.y,max(e.x,e.y)+2.),K*.5);}return d;}
vec4 look(vec2 p){float d=F(p);if(d>8.)return vec4(0.);vec2 e=vec2(.9,0.);vec2 g=vec2(F(p+e.xy)-F(p-e.xy),F(p+e.yx)-F(p-e.yx))/1.8;float W=12.,u=clamp(1.+d/W,0.,1.),z=sqrt(max(0.,1.-u*u));vec3 N=normalize(vec3(g*u,z+.06));
 // зеркало: сверху светлое небо, у горизонта тёмная полоса, снизу отсвет листа
 vec3 r=reflect(vec3(0.,0.,-1.),N);float y=-r.y+.35*(fb(p*.03+N.xy*1.4+vec2(t*.2,0.))-.5);vec3 c=mix(vec3(.17,.19,.26),vec3(.52,.57,.68),smoothstep(-1.,-.1,y));c=mix(c,vec3(.16,.17,.25),.75*smoothstep(.34,.0,abs(y-.02)));c=mix(c,vec3(.93,.96,1.),smoothstep(.12,.7,y));
 c+=vec3(1.)*pow(max(dot(N,${SUN}),0.),60.);c=mix(c,c*vec3(1.15,.86,.72)+vec3(.3,.1,.03),WARM*(.3+.7*z));float a=smoothstep(.8,-1.,d)*AL;float sh=smoothstep(8.,0.,d)*.22*(1.-a)*AL;return vec4(clamp(c,0.,1.)*a,a+sh);}`;

// ---------- Ищущий свет ходит по листу: пятно в C радиусом RAD, от плиток T настоящие длинные тени ----------
export const LAMP = `${SHADE}uniform vec2 C; uniform float RAD; uniform float PW; uniform float t;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q),s=shade(C,q,900.),f=1./(1.+pow(r/RAD,2.2)*2.6);float dst=.8+.4*fb(p*.018+t*.2);float a=f*dst*PW*.62*s;float dk=(1.-s)*smoothstep(RAD*3.2,RAD*.7,r)*.62*PW;vec3 c=vec3(1.,.93,.74);return vec4(c*a,min(.9,a*.55+dk));}`;

// ---------- Снег: FORM 0 сугроб, 1 слеплен в плитку B; UP сколько намело, MELT тает, WET мокрый ----------
export const SNOW = `${BOX}uniform float FORM; uniform float UP; uniform float MELT; uniform float AL; uniform vec3 TINT;
float dd(vec2 p){float base=B.y+B.w,x=(p.x-B.x)/(B.z*1.12);float nz=(fb(p*.05+3.)-.5);float top=base-2.15*B.w*UP*(exp(-x*x*2.1)*(1.+.22*(fb(vec2(p.x*.045,5.))-.5))+.1*(n(vec2(p.x*.07,8.))-.5)*exp(-x*x)-.05);float m=max((top-p.y)*.72,p.y-base-2.*nz);float b=box(p)+nz*9.*(1.-UP*.55)+MELT*(4.+22.*smoothstep(-1.,1.,(base-p.y)/B.w-1.)+15.*(n(vec2(p.x*.05,1.))-.4));return mix(m,b,FORM);}
vec4 look(vec2 p){float d=dd(p);if(d>1.4)return vec4(0.);float e=1.5,W=13.;vec2 g=vec2(dd(p+vec2(e,0.))-dd(p-vec2(e,0.)),dd(p+vec2(0.,e))-dd(p-vec2(0.,e)))/(2.*e);float u=clamp(1.+d/W,0.,1.);float gr=n(p*.7)*.6+n(p*1.7)*.4;vec3 N=normalize(vec3(g*u*1.2+(vec2(n(p*.42),n(p*.42+9.))-.5)*.5+(vec2(h(floor(p*2.)),h(floor(p*2.)+5.))-.5)*.14,sqrt(max(0.,1.-u*u))+.42));
 float l=max(dot(N,${SUN}),0.);vec3 c=mix(vec3(.5,.6,.8),vec3(1.,.99,.97),clamp(l*1.25,0.,1.))*(.9+.14*gr);c=mix(c,c*vec3(.72,.86,1.)*.92,MELT*.6);c=mix(c,c*TINT,FORM*.6);float sp=step(.988,h(floor(p*.8)+2.))*pow(l,2.);c+=sp*.5;float a=smoothstep(1.,-1.2,d)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Слово: по листу от C идёт стена сжатого воздуха, на ней сгущается пар; за ней свет. RAD докуда дошла ----------
export const WORD = `uniform vec2 C; uniform float RAD; uniform float PW; uniform float t; uniform float WD;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q);vec2 u=q/max(r,.01);float wob=(fb(u*1.9+vec2(t*.6,3.))-.5)*WD*.9+(fb(p*.03+t)-.5)*WD*.35,k=RAD+wob-r;if(k<-20.||k>WD*3.6)return vec4(0.);
 // пар сгущается сразу за фронтом сжатого воздуха и рвётся на клочья; сам фронт виден только тонким сгибом света
 vec2 s=vec2(dot(u,vec2(.6,.8)),0.);float a1=fb(p*.017-u*t*1.6),a2=fb(p*.044-u*t*2.3+a1*1.6),b1=fb((p+vec2(9.,13.))*.017-u*t*1.6),b2=fb((p+vec2(9.,13.))*.044-u*t*2.3+b1*1.6),cl=a1*.6+a2*.55,lit=clamp(.62+(cl-b1*.6-b2*.55)*3.2,0.,1.);
 float env=smoothstep(-6.,WD*.22,k)*smoothstep(WD*1.9,WD*.2,k),v=env*smoothstep(.34,.72,cl+.2*exp(-k/WD*2.));
 float edge=exp(-abs(k-1.)*.22)*(.35+.65*a2);float back=smoothstep(0.,WD*.5,k)*pow(max(0.,1.-k/(WD*3.6)),1.8)*(.12+.3*pow(n(u*17.+vec2(-t,2.)),2.));vec3 c=mix(vec3(.5,.47,.5),vec3(1.,.985,.95),lit)*v*.9+vec3(1.,.95,.84)*edge*.42+vec3(1.,.86,.6)*back;return vec4(min(c*PW,1.),clamp((v*.86+edge*.3+back*.5)*PW,0.,1.));}`;

// ---------- Мрамор: KIND 0 барабан колонны с желобками, 1 капитель, 2 фронтон с перекрытием. S какой кусок ----------
export const MARBLE = `uniform float KIND; uniform float S;
vec3 stone(vec2 q){float v=pow(1.-abs(2.*fb(q*1.3+vec2(fb(q*.8+S),S)*1.6)-1.),9.);return mix(vec3(.94,.92,.88),vec3(.6,.58,.62),v*.65)*(.95+.1*n(q*14.));}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5);vec3 L=${SUN};vec3 c;float a;if(KIND<1.5){float w=KIND<.5?.93:mix(.98,.76,smoothstep(-.35,.9,u.y));float x=u.x/w;if(abs(x)>1.)return vec4(0.);float cv=sqrt(1.-x*x),ry=KIND<.5?.11:.05;float yt=-1.+ry*1.15-ry*cv*(KIND<.5?1.:0.),yb=1.-ry*1.2+ry*cv;if(u.y<yt||u.y>yb)return vec4(0.);float th=asin(x);
  if(KIND<.5&&u.y<-1.+ry*1.15+ry*cv){c=stone(u*vec2(1.,3.))*1.04;}
  else{float fl=KIND<.5?cos(th*16.):0.;vec3 N=normalize(vec3(x+(-sin(th*16.))*.34*(KIND<.5?1.:0.)*cv,KIND<.5?0.:.55*(u.y>-.5?1.:0.),cv+.08));float f=max(dot(N,L),0.);c=stone(vec2(th*1.2,u.y*1.4)+S)*(vec3(.34,.35,.45)+vec3(.98,.93,.82)*f)*(KIND<.5?.86+.14*fl:1.);if(KIND>.5)c*=u.y<-.5?1.12:1.;c*=mix(.72,1.,smoothstep(yb,yb-.14,u.y));}a=1.;}
 else{float ab=u.y,tri=-.94+1.12*abs(u.x)*.92;bool roof=ab<.12;if(ab<tri-0.||abs(u.x)>.985||(roof&&abs(u.x)>.985))return vec4(0.);float slope=ab-tri;vec2 q=p*.02;c=stone(q);float f=.86;if(roof){if(slope<.17){f=u.x<0.?1.08:.72;f*=slope>.13?.6:1.;}else f=.62+.18*smoothstep(.12,-.4,ab);if(ab>.06)f=1.06;}else{f=ab<.2?.55:ab<.42?1.:.86;if(ab>.46&&ab<.8){float g=fract(p.x/R.y*2.6);f*=g<.34?.96+.1*step(.12,g)*step(g,.22):.74;}if(ab>.8)f=1.02;if(ab>.95)f=.6;}c*=f*vec3(1.,.97,.93);a=1.;}
 return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Разлом через весь лист: до трёх трещин поперёк; OPEN раскрылись (точек), видно дальнюю стенку со слоями и глубину. VERT 1 трещины сверху вниз ----------
export const FISSURE = `uniform float OPEN; uniform vec3 AT; uniform float HD; uniform float VERT; uniform float t; uniform float HEAT;
float path(float s,float i){float z=i*17.+3.;return (n(vec2(s*.011,z))-.5)*92.+(n(vec2(s*.036,z+4.))-.5)*38.+(n(vec2(s*.12,z+8.))-.5)*11.;}
vec4 look(vec2 p){vec2 q=VERT>.5?p.yx:p;float len=VERT>.5?R.y:R.x;vec4 o=vec4(0.);for(int i=0;i<3;i++){float f=float(i),c0=i==0?AT.x:i==1?AT.y:AT.z;if(c0<-500.)continue;float s=q.x,y=q.y-c0-path(s,f);float run=smoothstep(HD,HD-.12,abs(s/len-.5)*2.*.9+.06*f);float w=OPEN*run*(.45+.75*n(vec2(s*.02,f*5.+1.)))*(i==0?1.:.62);if(w<.6)continue;
  float e=abs(y)-w*.5+(n(p*.3)-.5)*1.8;if(e<0.){float v=(y+w*.5)/w;float lay=fb(vec2(s*.02,v*7.+f)),cr=n(vec2(s*.22,v*3.));vec3 rock=mix(vec3(.34,.24,.18),vec3(.62,.5,.38),smoothstep(.3,.7,lay))*(.7+.6*cr);float dp=VERT>.5?smoothstep(.0,.75,v):smoothstep(0.,.7,v);vec3 c=mix(rock,vec3(.03,.02,.03),dp);c+=vec3(1.,.36,.08)*HEAT*smoothstep(.35,.95,v)*(.4+.8*fb(vec2(s*.05,v*4.-t)));c+=vec3(.4,.34,.28)*smoothstep(1.6,0.,-e)*step(v,.4);o=vec4(c,1.);}
  else if(e<7.){float g=smoothstep(7.,0.,e);float l=y<0.?1.:-1.;float a=g*.5;vec3 c=l>0.?vec3(.86,.78,.68):vec3(.07,.05,.06);a*=.55+.7*n(p*.24);if(o.a<a)o=vec4(c*a,a);}}return o;}`;

// ---------- Тлеющая туча: дым, внутри раскалённые угли подсвечивают его. C середина, RX, RY размах; над плитками T реже ----------
export const SMOLDER = `uniform vec2 C; uniform vec2 RR; uniform float t; uniform float AL; uniform float HOT; uniform vec4 T[10]; uniform vec2 DR;
float den(vec2 p){vec2 q=p*.0125-DR;q+=.75*vec2(fb(q*1.1+t*.16),fb(q*1.1+7.-t*.13));return fb(q*1.5);}
vec4 look(vec2 p){vec2 z=(p-C)/RR;float r=length(z);if(r>1.35)return vec4(0.);float f=den(p),b=smoothstep(1.25,.25,r);float a=smoothstep(.34,.72,f*.9+b*.62-.3);if(a<=.003)return vec4(0.);float f2=den(p+vec2(-9.,-12.));float l=clamp(.45+(f-f2)*2.4,0.,1.);
 float c1=fb(p*.021-DR*1.6+vec2(t*.22,-t*.34)+4.),ember=smoothstep(.56,.8,c1)*b,vein=pow(1.-abs(2.*fb(p*.034-DR*2.+vec2(-t*.2,t*.3))-1.),6.)*b;float heat=(ember*.95+vein*.26)*HOT;
 vec3 c=mix(vec3(.13,.095,.09),vec3(.5,.42,.39),l*l);float in_=smoothstep(.5,.8,c1+.1)*b*HOT;c=mix(c,vec3(.8,.28,.09),in_*.5);c+=vec3(1.,.42,.08)*heat*.9+vec3(1.,.86,.5)*pow(heat,3.)*.5;
 float th=1.;for(int i=0;i<10;i++){vec4 r0=T[i];if(r0.z<1.)continue;vec2 e=abs(p-r0.xy-r0.zw*.5)-r0.zw*.5;float d=max(e.x,e.y);th=min(th,mix(.5,1.,smoothstep(-14.,10.,d)));}a*=mix(th,1.,clamp(heat*.5,0.,.5))*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Погода во весь лист: OV тучи и их тени, RN дождь косой струёй, SN солнце в разрыве и радуга; SL наклон ветра ----------
export const SKY = `uniform float t; uniform float OV; uniform float RN; uniform float SN; uniform float SL; uniform float KK;
vec4 look(vec2 p){vec2 q=p*.0042/KK;float c1=fb(q*vec2(1.,1.5)+vec2(-t*.34,t*.05)),c2=fb(q*2.3+vec2(-t*.6,2.));float sh=smoothstep(.28,.66,c1*.7+c2*.36);float dk=OV*(.34+.42*sh);
 vec3 c=vec3(.10,.13,.2)*dk;float a=dk;
 // струи: два слоя, дальний мельче и бледнее
 if(RN>0.)for(int i=0;i<2;i++){float f=float(i),s=(1.-.38*f)*KK;vec2 r=vec2(p.x-p.y*SL,p.y)/s;float col=floor(r.x/7.),x=fract(r.x/7.)-.5,sp=1500.+500.*h(vec2(col,f)),y=(r.y-t*sp)/(150.+90.*h(vec2(col,f+3.)))+h(vec2(col,f+7.))*9.;float id=floor(y),fy=fract(y),on=step(1.-.5*RN,h(vec2(col,id+f*31.)));float d=smoothstep(.16,.0,abs(x))*smoothstep(0.,.25,fy)*smoothstep(1.,.86,fy)*on*(.6-.26*f)*RN;c+=vec3(.72,.82,.95)*d;a+=d*.6*(1.-a);}
 if(SN>0.){vec2 S0=vec2(R.x*.1,-R.y*.12);vec2 v=p-S0;float r=length(v)/length(R),an=atan(v.y,v.x);float ray=.45+.75*fb(vec2(an*7.,t*.15))*smoothstep(.0,.5,r);float w=SN*exp(-r*1.9)*ray*.72;c+=vec3(1.,.86,.52)*w;a+=w*.5*(1.-a);
  vec2 A=vec2(R.x*.36,R.y*1.06);float rr=(length((p-A)*vec2(1.,.92))-min(R.y*.78,R.x*1.05))/(34.*KK);float u=clamp(rr*.5+.5,0.,1.);vec3 hu=vec3(smoothstep(.45,.8,u)+.45*smoothstep(.14,.02,u),smoothstep(.2,.5,u)*smoothstep(.95,.62,u),smoothstep(.55,.28,u));float ar=pow(max(0.,1.-rr*rr),1.3)*SN*.3*smoothstep(R.y*1.02,R.y*.62,p.y);c+=hu*ar;a+=ar*.4*(1.-a);}
 return vec4(min(c,1.),min(a,.94));}`;

// ---------- Живая тьма заливает лист: FR докуда дошла от края (0–1 по направлению AX), внутри шевелятся жилы; LIT миг света ----------
export const MAD = `uniform float FR; uniform vec2 AX; uniform float t; uniform float LIT; uniform float AL; uniform float BK;
vec4 look(vec2 p){vec2 u=(p-R*.5);float L=abs(AX.x)*R.x+abs(AX.y)*R.y;float s=dot(u,AX)/L+.5,y=dot(u,vec2(-AX.y,AX.x));float fg=.2*(fb(vec2(y*.012,t*.35))-.5)+.11*(fb(vec2(y*.045,s*7.-t*.6+4.))-.5);float d=(FR-s+fg*smoothstep(0.,.1,FR)*smoothstep(1.35,1.,FR))*L;if(BK>0.)d=min(d,(s-BK*1.35+.1+fg)*L);if(d<-26.)return vec4(0.);
 vec2 q=p*.011;q+=.9*vec2(fb(q+t*.22),fb(q+5.-t*.19));float f=fb(q*1.6),v=pow(1.-abs(2.*fb(q*1.25+f)-1.),9.);vec3 c=vec3(.018,.01,.03)+vec3(.1,.04,.17)*smoothstep(.4,.8,f)+vec3(.3,.1,.42)*v*.5;c+=vec3(.55,.4,.85)*exp(-abs(d-3.)*.09)*.34;
 float a=smoothstep(-3.,9.,d+16.*(f-.5))*AL;a*=1.-LIT*(.62+.3*f);c+=vec3(.5,.5,.8)*LIT*.1;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Поток чужих мыслей обтекает плитку B, как река камень; PW сила, FL сколько листа накрыл слева направо ----------
export const STREAM = `uniform vec4 B; uniform float t; uniform float PW; uniform float FL; uniform float CALM;
vec4 look(vec2 p){vec2 r0=B.zw+vec2(20.,16.),q=(p-B.xy)/r0;float r2=dot(q,q),r=sqrt(r2);float soft=mix(1.,smoothstep(.97,1.07,r),CALM);if(soft<=0.)return vec4(0.);float k=1.-CALM/max(r2,1.),y=q.y*k,x=q.x*(1.+CALM/max(r2,.6));
 // быстрее там, где поток обжимает камень сверху и снизу
 vec2 u=q/max(r,.01);float sp=length(vec2(1.-CALM*(u.x*u.x-u.y*u.y)/max(r2,1.),2.*CALM*u.x*u.y/max(r2,1.)));float a1=fb(vec2(x*.75-t*2.1,y*5.5)),a2=fb(vec2(x*1.5-t*3.3+4.,y*13.)),st=pow(clamp(a1*.62+a2*.62,0.,1.),2.3);
 float hd=smoothstep(FL,FL-.2,p.x/R.x+.12*(fb(vec2(p.y*.02,t*.5))-.5)),bow=CALM*exp(-max(r-1.,0.)*7.)*(.35+.65*max(0.,-u.x))*(.7+.5*a2);float e=(st*1.05*(.6+.5*sp)+bow*.72)*hd*PW;e*=mix(1.,.55,smoothstep(2.4,5.,abs(q.y)));e*=smoothstep(0.,.17,p.y/R.y)*smoothstep(1.,.83,p.y/R.y);vec3 c=mix(vec3(.42,.1,.62),vec3(1.,.66,.93),clamp(st*1.7+bow*.6,0.,1.));float a=clamp(e*soft,0.,.9);return vec4(c*a,a*.72);}`;

// ---------- Стена воды: идёт вдоль AX, гребень на FR; перед ним крутая грань на просвет, за ним вода с пеной. HT высота, TAIL откуда вода уже ушла ----------
export const TIDE = `uniform vec2 AX; uniform float FR; uniform float TAIL; uniform float HT; uniform float t; uniform float AL; uniform float KK;
float crest(float y){return (fb(vec2(y*.006/KK,t*.5))-.5)*90.*KK+(n(vec2(y*.035/KK,t*1.6))-.5)*16.*KK;}
float H(vec2 u){return fb(vec2(u.x*.014-t*1.1,u.y*.02)/KK)*1.+.5*fb(vec2(u.x*.034+t*.8,u.y*.05-t*.4)/KK)+.22*n(vec2(u.x*.11-t*3.,u.y*.12)/KK);}
vec4 look(vec2 p){vec2 u=vec2(dot(p,AX),dot(p,vec2(-AX.y,AX.x)));float s=FR+crest(u.y)-u.x,face=HT;if(s<-face*.18)return vec4(0.);float tl=u.x-TAIL-(fb(vec2(u.y*.02/KK,t*.3))-.5)*70.*KK;if(tl<-4.)return vec4(0.);
 float e=2.2,h0=H(u);vec2 g=vec2(H(u+vec2(e,0.))-h0,H(u+vec2(0.,e))-h0)/e*17.*KK;vec3 c;float a;
 if(s<face){float v=clamp(s/face,0.,1.);float st=fb(vec2(u.y*.05/KK,v*2.4-t*2.2));c=mix(vec3(.015,.12,.2),vec3(.12,.56,.6),smoothstep(.05,.85,v+.25*(st-.5)));c+=vec3(.35,.6,.5)*pow(v,4.)*(.4+.6*st);a=mix(.55,.93,v);float lip=smoothstep(.74,.95,v+.3*(fb(vec2(u.y*.09/KK,t*3.+v*3.))-.42));c=mix(c,vec3(.93,.98,1.),lip*.95);a=mix(a,1.,lip);float toe=smoothstep(.16,.0,abs(v-.02));c=mix(c,vec3(.8,.92,.95),toe*(.35+.5*st));a*=smoothstep(-.18,.03,s/face);}
 else{float b=s-face;vec3 N=normalize(vec3(-g,1.));float l=max(dot(N,${SUN}),0.),sp=pow(max(dot(N,normalize(vec3(-.3,-.45,.85))),0.),70.);c=mix(vec3(.02,.2,.3),vec3(.16,.55,.62),clamp(l*1.1-.12,0.,1.));c+=sp*.8;float web=pow(1.-abs(2.*fb(vec2(u.x*.03-t*.5,u.y*.034)/KK+h0*.5)-1.),6.);float fo=smoothstep(170.*KK,0.,b)*.85+.32;c=mix(c,vec3(.93,.98,1.),clamp(web*fo*1.25+smoothstep(26.*KK,0.,b)*.9,0.,.96));a=mix(.93,.66,smoothstep(0.,260.*KK,b));a=max(a,web*fo);}
 float ed=smoothstep(-4.,26.*KK,tl);c=mix(vec3(.88,.96,1.),c,smoothstep(0.,16.*KK,tl));a*=mix(.3,1.,ed)*smoothstep(-4.,3.,tl)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Растущая ткань: внутри плитки B живые клетки, N0 насколько мелко поделились, GROW докуда дорос комок от точки O, FORM клетки сгладились в кожу ----------
export const CELLS = `${BOX}uniform vec2 O; uniform float GROW; uniform float SZ; uniform float FORM; uniform float t; uniform float AL;
vec4 look(vec2 p){float b=box(p);float g=length((p-O)*vec2(1.,1.25))-GROW+7.*(n(p*.07+t*.5)-.5);float d=max(b,g);if(d>1.5)return vec4(0.);vec2 q=p/SZ,ip=floor(q),fp=fract(q);float f1=9.,f2=9.;vec2 id=vec2(0.),cc=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(float(x),float(y)),o=vec2(h(ip+c),h(ip+c+41.));o=.5+.36*sin(t*1.7+6.28*o);vec2 r=c+o-fp;float l=dot(r,r);if(l<f1){f2=f1;f1=l;id=ip+c;cc=r;}else if(l<f2)f2=l;}
 float e=sqrt(f2)-sqrt(f1);float mem=smoothstep(.2,.02,e),bul=smoothstep(0.,.55,e);vec3 N=normalize(vec3(-cc*1.2*(1.-bul*.4),.7));float l=max(dot(N,${SUN}),0.);vec3 c=mix(vec3(.6,.36,.42),vec3(1.,.86,.8),l*.95);float nu=smoothstep(.2,.13,length(cc+vec2(.03,.02)));c=mix(c,vec3(.56,.26,.46),nu*.6);c=mix(c,vec3(1.,.88,.84),mem*.62);float rim=smoothstep(-11.,0.,d);c=mix(c,vec3(1.,.72,.66),rim*.6);c+=pow(l,14.)*.35;
 float a=smoothstep(1.2,-1.,d)*AL*(1.-FORM)*mix(1.,.86,mem);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Железные опилки ложатся по силовым линиям плитки-магнита B: ORD насколько выстроились, DENS сколько насыпано, PH бег вдоль линий, SG +1 тянет, −1 отталкивает ----------
export const FILINGS = `${BOX}uniform float ORD; uniform float DENS; uniform float PH; uniform float PULL; uniform vec3 CO; uniform float AL; uniform float RAD;
vec2 field(vec2 p){vec2 a=vec2(B.x-B.z*.92,B.y),b=vec2(B.x+B.z*.92,B.y);vec2 u=p-a,v=p-b;float s=PULL>.5?1.:-1.;return u/(dot(u,u)+400.)+s*-v/(dot(v,v)+400.);}
vec4 look(vec2 p){float bx=box(p);if(bx<3.)return vec4(0.);vec4 o=vec4(0.);for(int k=0;k<3;k++){float s=k==0?8.5:k==1?7.3:10.;vec2 q=p+float(k)*3.7,j=floor(q/s);vec2 c=(j+.5+(vec2(h(j+float(k)*9.),h(j+17.))-.5)*.8)*s-float(k)*3.7;float r=h(j+31.+float(k));vec2 f=field(c);float str=length(f)*60.;float far=smoothstep(RAD,RAD*.35,box(c));if(r>DENS*far*(.35+.75*min(str,1.)))continue;float a=mix(r*12.+h(j)*6.,atan(f.y,f.x),ORD);vec2 d=vec2(cos(a),sin(a)),v=p-c;float x=dot(v,d),y=dot(v,vec2(-d.y,d.x)),ln=s*(.42+.3*r);float m=smoothstep(.95,.35,abs(y))*smoothstep(ln,ln-1.4,abs(x));if(m<=0.)continue;float l=.35+.65*abs(d.y*.6-d.x*.55);float gl=smoothstep(.75,1.,sin(dot(c,d)*.02-PH+r*2.))*ORD;vec3 cc=mix(vec3(.2,.2,.25),vec3(.86,.87,.92),l);cc=mix(cc,CO,gl*.8);float al=m*AL*(.75+.25*gl);if(al>o.a)o=vec4(cc*al,al);}
 return o;}`;

// ---------- Жидкий лак: ложится на плитку B сверху вниз до LV, отражает окно; удары W (x, y, сила, с начала) гонят по нему рябь ----------
export const VARNISH = `${BOX}uniform float LV; uniform float t; uniform vec4 W1; uniform vec4 W2; uniform vec4 W3; uniform float AL;
float rip(vec2 p,vec4 w){if(w.z<=0.)return 0.;float r=length(p-w.xy);return w.z*sin(r*.32-w.w*26.)*exp(-r*.03-w.w*3.2)*smoothstep(w.w*150.+10.,w.w*150.-8.,r);}
float H(vec2 p){float d=box(p);return -5.*exp(min(d,0.)*.16)*0.+7.*(1.-exp(min(d,0.)*.13))+rip(p,W1)+rip(p,W2)+rip(p,W3)+1.2*fb(p*.03+vec2(t*.2,-t*.3));}
vec4 look(vec2 p){float d=box(p);float top=B.y-B.w,y=(p.y-top)/(2.*B.w),dr=LV*1.35-.12*n(vec2(p.x*.05,2.))-.22*n(vec2(p.x*.021,7.));if(d>1.2||y>dr)return vec4(0.);float e=1.2,h0=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-h0)/e,-(H(p+vec2(0.,e))-h0)/e,1.));vec3 r=reflect(vec3(0.,0.,-1.),N);
 float fr=pow(1.-N.z,1.5);vec2 q=(p-B.xy)/B.w;float win=smoothstep(.12,.0,abs(fract((q.x+q.y*.45+N.x*5.+t*.12)*.42)-.5)-.1)*smoothstep(-.2,.5,-q.y+N.y*2.);vec3 c=mix(vec3(.98,.8,.46),vec3(1.,.97,.9),clamp(-r.y*.9+.45,0.,1.));float lead=smoothstep(.07,.0,dr-y)*step(y,.995);float a=.26+.75*fr+.5*win+lead*.6;c=mix(c,vec3(1.),win*.6+lead*.4);c-=smoothstep(.0,.6,r.y)*.35;a=clamp(a,0.,.9)*smoothstep(1.,-.8,d)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Разрыв в облаках: край облаков у верха куска, из разрыва веером бьют столбы света к точке C. OP раскрылись, PW сила ----------
export const GLORY = `uniform vec2 C; uniform float OP; uniform float PW; uniform float t; uniform float CL; uniform vec3 CO;
vec4 look(vec2 p){vec2 s=vec2(C.x-R.x*.1,-R.y*.24),v=p-s;float an=atan(v.x,v.y),a0=atan(C.x-s.x,C.y-s.y),k=(an-a0)/(.5*OP+.02);float w=smoothstep(1.15,.35,abs(k));float ray=.38+.95*pow(fb(vec2(an*15.,t*.22)),1.4)+.3*n(vec2(an*46.,t*.5));float dst=.8+.4*fb(p*.03+vec2(t*.2,-t*.3));float b=w*ray*dst*PW*mix(1.05,.55,p.y/R.y)*smoothstep(R.y,R.y*.72,p.y);
 vec2 q=vec2(p.x*.0105,p.y*.017)+vec2(t*.05,0.);q+=.6*vec2(fb(q+t*.07),fb(q+6.));float f=fb(q*1.7),gap=smoothstep(.02,.34+OP*.2,abs(p.x-C.x+R.x*.06)/R.x+.26-OP*.34);float dn=smoothstep(.0,.36,CL*(.62-p.y/(R.y*.36))+(f-.42)*1.25)*gap;float f2=fb((q+vec2(-.05,-.09))*1.7);float l=clamp(.5+(f-f2)*2.6,0.,1.);float edge=(1.-smoothstep(.0,.55,abs(p.x-C.x+R.x*.06)/R.x))*OP;vec3 cl=mix(vec3(.36,.4,.52),vec3(.95,.93,.92),l)+CO*edge*.5*PW;dn*=.94*min(1.,CL*1.4);
 vec3 c=CO*b;float a=b*.5;return vec4(min(c*(1.-dn*.6)+cl*dn,1.),min(1.,a*(1.-dn)+dn));}`;

// ---------- Тень: рваный дым вокруг призрачного тела, живой край. C середина, RR размах ----------
export const SHADE_SMOKE = `uniform vec2 C; uniform vec2 RR; uniform float t; uniform float AL; uniform vec3 CO;
vec4 look(vec2 p){vec2 z=(p-C)/RR;float r=length(z);if(r>1.2)return vec4(0.);vec2 q=p*.012;q+=.8*vec2(fb(q+vec2(t*.3,0.)),fb(q+vec2(3.,-t*.36)));float f=fb(q*1.6),b=smoothstep(1.15,.1,r);float a=smoothstep(.42,.86,f*.85+b*.6-.12);float v=pow(1.-abs(2.*fb(q*1.3+f)-1.),7.);vec3 c=mix(vec3(.05,.03,.09),CO*.34,smoothstep(.4,.8,f))+CO*v*.5;a*=.72*AL;return vec4(clamp(c,0.,1.)*a,a);}`;
