// РИСУНКИ НА ВИДЕОКАРТЕ для возвращённых 27.12 умений паладина, метамагии и монаха (как это устроено: ../lens.js). Здесь только вещество и свет:
// трещина в плитке и расплавленное золото, яд в жилах, чужая плёнка и волна воды, стеклянная невидимость, раздвоенный снаряд, дыхание-молния.

/** Трещина рвёт плитку, расплавленное золото заливает её от концов к середине. OPEN раскрылась, FILL залило, SOAK впиталось, SD своя у каждой. */
export const WOUND = `uniform float OPEN; uniform float FILL; uniform float SOAK; uniform float SD; uniform float t;
float mid(float x){return R.y*.5+(n(vec2(x*.030+SD,1.))-.5)*R.y*.60+(n(vec2(x*.095,SD))-.5)*R.y*.20+(n(vec2(x*.31,SD+4.))-.5)*2.2;}
float wide(float x){return OPEN*R.y*.085*pow(max(0.,sin(3.1416*clamp(x/R.x,0.,1.))),.55)*(.75+.5*n(vec2(x*.06,SD+9.)));}
// расстояние до края трещины: внутри минус; боковые трещинки тоньше
float D(vec2 p){float s=(mid(p.x+3.)-mid(p.x-3.))/6.,d=abs(p.y-mid(p.x))/sqrt(1.+s*s)-wide(p.x);
 for(int i=0;i<5;i++){float f=float(i),x0=R.x*(.17+.165*f),m=mod(f,2.)*2.-1.,L=R.y*(.26+.2*h(vec2(f,SD)));vec2 q=p-vec2(x0,mid(x0));q.y*=m;float u=clamp(q.y/L,0.,1.),x=(h(vec2(f,SD+2.))-.5)*1.5*q.y+(n(vec2(q.y*.3,f+SD))-.5)*5.;float e=abs(q.x-x)*.8-OPEN*2.1*(1.-u);if(q.y<0.)e=max(e,-q.y);if(q.y>L)e=max(e,q.y-L);d=min(d,e);}return d;}
vec4 look(vec2 p){float d=D(p);if(d>30.)return vec4(0.);vec2 g=vec2(D(p+vec2(.7,0.))-D(p-vec2(.7,0.)),D(p+vec2(0.,.7))-D(p-vec2(0.,.7)))/1.4;
 float fr=FILL*R.x*.56-min(p.x,R.x-p.x)+(n(vec2(p.x*.1,t*2.))-.5)*7.,gold=smoothstep(-2.,3.,fr),hot=exp(-abs(fr)*.09)*step(.01,FILL)*(1.-smoothstep(.85,1.,FILL))+exp(-abs(p.x-R.x*.5)*.03)*smoothstep(.86,.98,FILL)*(1.-smoothstep(.0,.35,SOAK));
 vec3 amber=vec3(1.,.70,.27);float in_=smoothstep(.6,-.6,d),k=1.-SOAK;
 // края приподняты: сверху тень, снизу свет
 float lip=smoothstep(3.4,.3,d)*(1.-in_)*OPEN;vec3 c=vec3(0.);float a=0.;float li=dot(g,normalize(vec2(-.35,-.9)));vec3 lc=li>0.?vec3(1.,.93,.86)*.55:vec3(.02,.01,.03);a=lip*mix(li>0.?.5*li:.6*-li,.12,gold)*k;c=lc*a;
 // пустая трещина: глубина, по стенкам живой красный жар
 float dp=clamp(-d/max(2.,wide(p.x)),0.,1.);vec3 red=mix(vec3(.50,.075,.06),vec3(.07,.01,.02),smoothstep(0.,.75,dp))*(.75+.5*n(p*.22));red*=.8;
 // золото: выпуклая жидкая жила, отражает свет
 float u=1.-dp,z=sqrt(max(0.,1.-u*u));vec3 N=normalize(vec3(g*u*1.1+(vec2(n(p*.13+t*.6),n(p*.13+9.-t*.5))-.5)*.7,z+.22)),V=reflect(vec3(0.,0.,-1.),N);float up=-V.y*.85-V.x*.35;vec3 au=mix(vec3(.30,.12,.02),vec3(.93,.60,.17),smoothstep(-.6,.5,up))+vec3(1.,.93,.70)*smoothstep(.45,.95,up)*.8;au+=vec3(1.,.55,.18)*smoothstep(.3,1.,V.y)*.35;au=mix(au,vec3(1.,.95,.78),clamp(hot,0.,1.)*.85);
 vec3 f=mix(red,au,gold);float fa=in_*mix(.96*k,k,gold);c=c*(1.-fa)+clamp(f,0.,1.)*fa;a=a*(1.-fa)+fa;
 float hl=exp(-max(d,0.)*mix(.24,.10,SOAK))*gold*(.42+.5*hot+.35*SOAK*(1.-SOAK)*4.)*(1.-SOAK*SOAK)+hot*.35*exp(-max(d,0.)*.06);hl=min(hl,1.)*(1.-fa)*smoothstep(0.,10.,min(min(p.x,R.x-p.x),min(p.y,R.y-p.y)));return vec4(c+amber*hl,clamp(a+hl*.75,0.,1.));}`;

/** Яд в плитке: вздутые зелёные жилы. PULL к этой точке их стягивает, BAD разрослись, OUT ушли. */
export const VENOM = `uniform vec2 PULL; uniform float BAD; uniform float OUT; uniform float t;
float V(vec2 p){vec2 q=(p-PULL)*1.35;float l=length(q);q*=1.+OUT*.9*exp(-l*.012);q-=q/max(l,1.)*t*(6.+60.*OUT);vec2 w=vec2(fb(q*.022+3.),fb(q*.022+11.))*2.1;float a=fb(q*.030+w),b=n(q*.075+w*1.4);float v=1.-abs(2.*a-1.);v=smoothstep(.70,.99,v);float s=smoothstep(.80,1.,1.-abs(2.*b-1.))*.55;return max(v,s*smoothstep(.2,.7,v+.35));}
vec4 look(vec2 p){float l=length(p-PULL),far=length(R)*.62,m=smoothstep(0.,26.,far*BAD-abs(l-far*.5)*.0-l*step(BAD,.999)*1.)*1.;m=BAD>=.999?1.:m;m*=1.-smoothstep(-34.,0.,l-far*1.15*(1.-OUT));
 vec2 e=min(p,R-p);m*=smoothstep(-1.,3.,min(e.x,e.y));if(m<.01)return vec4(0.);float v=V(p);vec2 g=vec2(V(p+vec2(1.,0.))-V(p-vec2(1.,0.)),V(p+vec2(0.,1.))-V(p-vec2(0.,1.)));vec3 N=normalize(vec3(-g*2.6,1.));
 float li=max(dot(N,normalize(vec3(-.45,-.7,.6))),0.),sp=pow(max(dot(N,normalize(vec3(-.3,-.5,1.))),0.),36.);vec3 c=mix(vec3(.07,.12,.02),vec3(.35,.50,.10),smoothstep(.05,.9,v))*(.45+.85*li);c+=vec3(.86,1.,.55)*sp*.75*smoothstep(.2,.6,v);
 float beat=.5+.5*sin(l*.09+t*7.);c+=vec3(.32,.42,.05)*beat*smoothstep(.4,1.,v)*.6;float al=m*mix(.34,.95,smoothstep(.06,.42,v));return vec4(clamp(c,0.,1.)*al,al);}`;

/** Чужие чары липкой плёнкой лежат на плитке; гребень чистой воды катится слева направо и снимает их. X где гребень, ON плёнка наросла, WET ещё мокро. */
export const WASH = `uniform float X; uniform float ON; uniform float WET; uniform float t; uniform vec4 T;
float F(vec2 p){vec2 w=vec2(fb(p*.026+t*.10),fb(p*.026+7.-t*.08));return fb(p*.034+w*2.2)+.10*n(p*.13+w*3.);}
vec4 look(vec2 p){vec2 b=T.zw*.5,q=p-T.xy-b,s=abs(q)-b+8.;float box=length(max(s,0.))+min(max(s.x,s.y),0.)-8.;float r=13.+5.*smoothstep(T.x,T.x+T.z,X)+(n(vec2(p.y*.11,t*3.))-.5)*7.,x=p.x-X-(n(vec2(p.y*.055,t*1.7))-.5)*15.;vec3 c=vec3(0.);float a=0.;
 float over=max(abs(q.y)-b.y-5.,0.);
 if(x>=-r*.2&&ON>0.){ // плёнка: маслянистая, переливается, живёт
  float rim=box+(n(p*.09+t*.3)-.5)*7.-3.,m=smoothstep(1.2,-1.2,rim)*smoothstep(0.,.12,ON*1.12-n(p*.05+3.)*.9-.05);if(m>.01){float z=F(p);vec2 g=vec2(F(p+vec2(1.2,0.))-F(p-vec2(1.2,0.)),F(p+vec2(0.,1.2))-F(p-vec2(0.,1.2)));g+=normalize(q+.01)*smoothstep(-7.,0.,rim)*.22;vec3 N=normalize(vec3(-g*6.,1.));float li=max(dot(N,normalize(vec3(-.45,-.7,.55))),0.),sp=pow(max(dot(N,normalize(vec3(-.3,-.5,1.))),0.),42.);
   vec3 ir=.5+.5*cos(6.28*(z*1.6+vec3(.02,.36,.62))+t*.5);c=mix(vec3(.10,.03,.17),vec3(.36,.16,.52),smoothstep(.35,.95,z))*(.5+.8*li)+ir*vec3(.34,.18,.42)*.42*li+vec3(.95,.86,1.)*sp*.7;a=m*.9;c*=a;}}
 if(x<0.&&WET>0.){ // за водой чисто: бегут и сохнут капли
  vec2 k=p/11.,i=floor(k),f=fract(k)-.5;float z=h(i+3.),dr=length((f-(vec2(h(i),h(i+9.))-.5)*.5)*vec2(1.,.82))-.27*z*WET*step(.45,z);float m=smoothstep(.05,-.03,dr)*smoothstep(1.,-1.,box);vec2 g=f/.3;float hi=smoothstep(.12,.0,length(f-(vec2(h(i),h(i+9.))-.5)*.5+vec2(.07,.09)));vec3 dc=vec3(.55,.80,.90)*(.35+.5*max(0.,dot(g,vec2(.4,.7))))+vec3(1.)*hi*.8;float da=m*.62*WET;c=c*(1.-da)+dc*da;a=a*(1.-da)+da;float sh=smoothstep(1.,-1.,box)*WET*.20*exp(x*.022);c+=vec3(.62,.88,1.)*sh;a=min(1.,a+sh*.6);}
 float u=x/r;if(abs(u)<1.&&over<14.){float cap=smoothstep(14.,4.,over+(n(vec2(p.x*.2,t*4.))-.5)*7.);float z=sqrt(1.-u*u);float w=n(vec2(p.y*.10+t*1.2,u*2.2-t*5.))-.5,w2=n(vec2(p.y*.24-t,u*5.-t*8.))-.5;vec3 N=normalize(vec3(u+w*.75+w2*.3,w*.8+w2*.45,z+.15));float li=max(dot(N,normalize(vec3(-.5,-.65,.55))),0.),sp=pow(max(dot(N,normalize(vec3(-.32,-.42,1.))),0.),40.),fz=pow(1.-clamp(N.z,0.,1.),2.4);
  vec3 wc=mix(vec3(.03,.17,.25),vec3(.27,.63,.75),li);float dirt=smoothstep(.35,.8,n(vec2(p.y*.09,u*3.-t*6.)))*smoothstep(-.3,.8,u)*ON;wc=mix(wc,vec3(.42,.20,.62),dirt*.55);wc+=vec3(1.)*sp*.95+vec3(.7,.95,1.)*fz*.55;float fo=smoothstep(.62,.95,n(vec2(p.y*.3,u*4.+t*3.)))*smoothstep(.2,.95,abs(u));wc=mix(wc,vec3(.95,1.,1.),fo*.7);float wa=smoothstep(1.,.86,abs(u))*cap*.88;c=c*(1.-wa)+clamp(wc,0.,1.)*wa;a=a*(1.-wa)+wa;}
 return vec4(clamp(c,0.,1.),clamp(a,0.,1.));}`;

/** Невидимые кубики: летит только стекло воздуха. B до двенадцати [x, y, радиус, поворот]; BR лопается 0–1. */
export const GLASS = `uniform vec4 B[12]; uniform float t; uniform float BR; uniform float AL;
float sm(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,q)-k*q*(1.-q);}
float F(vec2 p){float d=999.;for(int i=0;i<12;i++){vec4 b=B[i];if(b.z<1.)continue;vec2 q=p-b.xy;float a=atan(q.y,q.x)+b.w,s=6.2832/6.;a=mod(a,s)-s*.5;float e=length(q)*cos(a)*.94-b.z;d=sm(d,mix(e,length(q)-b.z,.45),9.);}return d;}
vec4 look(vec2 p){p+=(vec2(n(p*.05+t*3.),n(p*.05+9.-t*3.))-.5)*5.;float d=F(p);if(d>12.)return vec4(0.);vec2 g=vec2(F(p+vec2(1.,0.))-F(p-vec2(1.,0.)),F(p+vec2(0.,1.))-F(p-vec2(0.,1.)))*.5;float u=clamp(1.+d/13.,0.,1.),z=sqrt(max(0.,1.-u*u));vec3 N=normalize(vec3(g*u,z+.06));
 float in_=smoothstep(1.,-1.,d),fr=pow(1.-N.z,2.2);vec3 rb=.5+.5*cos(6.28*(u*.9+t*.25+vec3(0.,.33,.67)));float sp=pow(max(dot(N,normalize(vec3(-.45,-.65,.75))),0.),46.),bk=pow(max(dot(N,normalize(vec3(.55,.65,.45))),0.),12.);float wob=smoothstep(.62,.9,n(p*.06+N.xy*2.+t*.8));
 vec3 c=(mix(vec3(.72,.82,1.),rb,.55)*fr*.8+vec3(1.)*sp*1.1+vec3(.75,.85,1.)*bk*.5+vec3(.6,.7,1.)*wob*.10)*in_;c+=vec3(.55,.6,1.)*exp(-max(d,0.)*.35)*(1.-in_)*.16;c*=AL;float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(min(c,vec3(1.)),max(al,.05*in_*AL));}`;

/** Летящий сгусток заклинания: белое ядро, цвет стихии COL, хвост рвётся назад. V куда летит, единичный вектор. */
export const COMET = `uniform vec2 C; uniform vec2 V; uniform vec3 COL; uniform float r; uniform float LEN; uniform float PW; uniform float t; uniform float S;
vec4 look(vec2 p){vec2 q=p-C;float a=dot(q,V),b=dot(q,vec2(-V.y,V.x));float k=clamp(-a/LEN,0.,1.);b+=(n(vec2(a*.045+t*9.,S))-.5)*r*.9*k;float w=r*mix(1.,.16,pow(k,.7)),d=a>0.?length(vec2(a,b))/r:abs(b)/w;float f=fb(vec2(a*.05+t*11.,b*.11+S));float x=exp(-d*d*1.5)*(1.-k)*(1.-smoothstep(.0,1.,k)*(.35+.9*f)*.8);float core=exp(-dot(q,q)/(r*r*.30));float gl=exp(-length(q)/(r*1.7))*.42;x=(x*1.25+gl)*PW;vec3 c=COL*x*1.25+(vec3(1.)-COL)*(x*x*.55+core*PW)+COL*core*PW;c=min(c,vec3(1.));return vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}`;

/** Дыхание молнии: из пасти A конусом бьют живые разряды, ветвятся, огибают кубики. HEAD докуда дошли, TAIL откуда ещё горят. TG кубики, RD их круг. */
export const STORM = `uniform vec2 A; uniform vec2 AX; uniform vec2 TG; uniform float RD; uniform float HEAD; uniform float TAIL; uniform float PW; uniform float t; uniform float K;
float bend(float r,float s,float T){return 1./(1.+r/(1500.*K))*((n(vec2(r*.0105/K-T*1.1,s))-.5)*.34+(n(vec2(r*.036/K-T*2.3,s+5.))-.5)*.115+(n(vec2(r*.115/K-T*3.1,s+9.))-.5)*.036+(n(vec2(r*.33/K,s+T*6.))-.5)*.012);}
vec4 look(vec2 p){vec2 o=p-TG;float l=length(o);p-=o/max(l,.01)*RD*exp(-l*l/(RD*RD*1.3))*.92;vec2 q=p-A;float r=length(q);float h_=HEAD+(n(vec2(atan(q.y,q.x)*9.,t*3.))-.5)*60.*K;if(r>h_+20.||r<TAIL-60.)return vec4(0.);float th=atan(q.x*AX.y-q.y*AX.x,dot(q,AX));th=-th;if(abs(th)>1.1)return vec4(0.);
 float x=0.,core=0.;for(int i=0;i<5;i++){float f=float(i),s=f*13.7+2.,b=(f-2.)*.155*(.55+.45*smoothstep(0.,260.*K,r)),a=b+bend(r,s,t),d=r*abs(th-a);float w=mix(3.2,1.5,clamp(r/(900.*K),0.,1.))*K*(1.-.25*abs(f-2.));float on=smoothstep(h_,h_-70.*K,r)*smoothstep(TAIL-40.,TAIL+30.,r);core+=exp(-d*d/(w*w))*on;x+=(exp(-d/(w*3.2))*.62+exp(-d/(w*13.))*.17)*on;
  // ветка: отходит, тоньше, гаснет
  for(int j=0;j<2;j++){float g=float(j),L=190.*K,r0=(90.+170.*g+120.*h(vec2(f,g+floor(t*1.6+f*.37))))*K,u=(r-r0)/L;if(u<0.||u>1.)continue;float m=h(vec2(f+3.,g+floor(t*1.6+f*.37)))<.5?-1.:1.,a2=b+bend(r0,s,t)+m*(r-r0)/r*.62+bend(r*1.7,s+20.+g,t)*.55*smoothstep(0.,.25,u),d2=r*abs(th-a2),w2=w*.55*(1.-u*.7),o2=on*(1.-u)*smoothstep(0.,.06,u);core+=exp(-d2*d2/(w2*w2))*o2*.8;x+=exp(-d2/(w2*4.))*.42*o2;}}
 float fog=fb(vec2(r*.012/K-t*2.4,th*5.))*exp(-th*th*7.)*smoothstep(h_,h_-120.*K,r)*smoothstep(TAIL-60.,TAIL+60.,r);x+=fog*fog*.42;
 vec3 c=vec3(.30,.42,1.)*x+vec3(.42,.36,.0)*x*x*.5+vec3(.82,.88,1.)*min(core,1.3);float win=smoothstep(h_,h_-120.*K,r)*smoothstep(TAIL-60.,TAIL+60.,r)*exp(-th*th*5.);c=mix(vec3(.05,.08,.21)*win,c,smoothstep(RD*.55,RD*1.05,l))*PW;c=min(c,vec3(1.));return vec4(c,clamp(max(c.b,c.g),0.,1.));}`;
