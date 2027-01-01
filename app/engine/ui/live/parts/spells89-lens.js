// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 8 и 9 круга, часть первая: большое, во весь лист (как это устроено: ../lens.js). Крепость, звезда, врата, буря, стена,
// пустота, ночь, золотая вода. То, во что превращается сама плитка: spells89-lens2.js.

/** Тень от плиток T, если светит из точки C: 1 светло. */
export const SHADE = `uniform vec4 T[10]; float shade(vec2 C,vec2 q,float far){float L=length(q),s=1.;vec2 d=q/max(L,.001)+vec2(1e-4);for(int i=0;i<10;i++){vec4 r=T[i];if(r.z<1.)continue;vec2 a=(r.xy-C)/d,b=(r.xy+r.zw-C)/d,mn=min(a,b),mx=max(a,b);float n0=max(mn.x,mn.y),f0=min(mx.x,mx.y);if(n0<f0&&f0>0.&&n0>4.&&L>f0)s=min(s,mix(1.,mix(.12,1.,smoothstep(0.,far,L-f0)),smoothstep(0.,9.,f0-n0)));}return s;}\n`;

// ---------- Крепость: настоящая высота, на которую смотрим сверху и чуть спереди. Точка C низ двора, S полширины; UP насколько вышла из земли; LIT окна; солнце слева ----------
export const CASTLE = `uniform vec2 C; uniform float S; uniform float UP; uniform float LIT; uniform float AL; uniform float t;
vec2 NN; float K;
void bx(vec2 q,vec2 c,vec2 b,float z,float k,inout float H){vec2 e=abs(q-c)-b;if(max(e.x,e.y)<0.){float cr=min(-e.x,-e.y)<.035?.055*step(.45,fract((abs(e.x)<abs(e.y)?q.y:q.x)*9.)):0.;if(z+cr>H){H=z+cr;NN=-e.x<-e.y?vec2(sign(q.x-c.x),0.):vec2(0.,sign(q.y-c.y));K=k;}}}
void tw(vec2 q,vec2 c,float r,float z,float k,inout float H){vec2 e=q-c;float l=length(e);if(l<r){float cr=l>r-.035?.06*step(.45,fract(atan(e.y,e.x)*1.75)):0.;if(z+cr>H){H=z+cr;NN=e/max(l,.001);K=k;}}}
float H(vec2 q){float z=0.;NN=vec2(0.);K=0.;vec2 a=abs(q);if(max(a.x,a.y)>.84&&max(a.x,a.y)<1.)bx(q,vec2(0.),vec2(1.),.4,1.,z);
 tw(q,vec2(sign(q.x)*.94,sign(q.y)*.94),.2,.68,2.,z);bx(q,vec2(0.,.95),vec2(.24,.16),.56,3.,z);bx(q,vec2(0.,-.18),vec2(.4,.34),.86,4.,z);tw(q,vec2(sign(q.x)*.4,-.18+sign(q.y+.18)*.34),.12,1.08,5.,z);tw(q,vec2(0.,-.18),.17,1.34,6.,z);bx(q,vec2(-.62,.35),vec2(.13,.22),.26,7.,z);bx(q,vec2(.62,.1),vec2(.13,.3),.26,7.,z);
 return z;}
float Z(vec2 q){return H(q)-(1.-UP)*1.5;}
vec4 look(vec2 p){vec2 g=(p-C)/S;float top=1.42*UP,hit=-1.;vec2 q=vec2(0.);if(abs(g.x)>2.4)return vec4(0.);
 for(int i=0;i<46;i++){float z=top*(1.-float(i)/45.);q=vec2(g.x,(g.y+z)/.6);if(abs(q.x)<1.2&&abs(q.y)<1.2&&Z(q)>=z){hit=z;break;}}
 vec3 L=normalize(vec3(-.72,.42,.62));
 if(hit>0.001){float a=hit,b=hit+top/45.;for(int i=0;i<4;i++){float m=(a+b)*.5;q=vec2(g.x,(g.y+m)/.6);if(Z(q)>=m)a=m;else b=m;}q=vec2(g.x,(g.y+a)/.6);float z=Z(q);vec2 N2=NN;float kk=K,sd=step(.03,z-a);vec3 N=sd>.5?vec3(N2.x,max(N2.y,.2),0.):vec3(0.,0.,1.);N=normalize(N);
  float sh=1.;for(int i=1;i<14;i++){float s=float(i)*.07;vec2 r=q+L.xy/L.z*s+(sd>.5?N2*.03:vec2(0.));if(Z(r)>a+s+.02){sh=0.;break;}}
  float ab=a+(1.-UP)*1.5,u=abs(N2.x)>.6?q.y:q.x;vec2 br=vec2(u*15.+.5*mod(floor(ab*20.),2.),ab*20.);vec2 f=fract(br);float seam=smoothstep(.0,.12,f.x)*smoothstep(.0,.16,f.y);
  vec3 c=vec3(.66,.62,.57)*(.82+.3*h(floor(br))+.25*(fb(vec2(u,ab)*7.)-.5));if(sd>.5)c*=mix(.72,1.,seam);else c=vec3(.6,.57,.53)*(.8+.4*fb(q*9.));if(kk>5.5&&kk<6.5&&sd<.5)c=vec3(.36,.42,.55);if(kk>6.5)c=mix(vec3(.45,.28,.2),vec3(.6,.38,.26),fract(q.y*14.));
  float d=max(dot(N,L),0.)*sh;c*=vec3(.3,.33,.46)+vec3(1.18,1.02,.78)*d;c*=.62+.38*smoothstep(0.,.35,ab);
  if(sd>.5&&kk>3.5&&kk<6.5){vec2 w=vec2(fract(u*6.+.5)-.5,fract(ab*4.2)-.5);float o=smoothstep(.17,.11,abs(w.x))*smoothstep(.3,.22,abs(w.y))*step(.2,ab)*step(ab,kk*.18+.14);c=mix(c,vec3(1.,.74,.36)*(.35+.9*LIT),o);}
  if(kk>2.5&&kk<3.5&&sd>.5){float o=smoothstep(.13,.115,length(vec2(q.x,max(0.,(ab-.2)*1.2))))*step(ab,.36);c=mix(c,vec3(.08,.05,.05)+vec3(.9,.5,.2)*LIT*.5,o);}
  return vec4(clamp(c,0.,1.)*AL,AL);}
 // земля: вздыбленный вал и длинная тень от стен
 q=vec2(g.x,g.y/.6);float r=max(abs(q.x),abs(q.y))-1.,nz=fb(p*.05);float up=sin(clamp(UP,0.,1.)*3.1416);float wall=smoothstep(.55,.0,abs(r-.12)-.1*nz)*step(-.02,r);float sh=0.;for(int i=1;i<16;i++){float s=float(i)*.085;vec2 k=q+L.xy/L.z*s;if(abs(k.x)<1.2&&abs(k.y)<1.2&&Z(k)>s){sh=1.;break;}}
 if(max(abs(q.x),abs(q.y))<1.)return vec4(vec3(.36,.33,.3)*(.7+.5*nz)*(1.-.6*sh),1.)*smoothstep(.05,.3,UP)*AL;
 float so=wall*smoothstep(.25,.6,nz+.35*up)*(.35+.65*up)*step(.01,UP);vec3 e=mix(vec3(.16,.12,.1),vec3(.44,.35,.27),clamp(.5+(nz-fb(p*.05+vec2(.35,.25)))*4.,0.,1.));float A=max(so*.92,sh*.5*smoothstep(0.,.2,UP));return vec4(e*so*.92,A)*AL;}`;

// ---------- Тёмная звезда: чёрный шар, из-за края которого бьёт корона, как в затмение. RAD радиус, PW сила, SQ сдавило ----------
export const DARKSUN = `uniform vec2 C; uniform float RAD; uniform float PW; uniform float t; uniform float AL; uniform float RING;
vec4 look(vec2 p){vec2 q=(p-C)/RAD;float r=length(q);vec2 d=q/max(r,.001);
 float s1=n3(vec3(d*2.1,t*.22)),s2=n3(vec3(d*5.3,r*.9-t*.5)),s3=n3(vec3(d*11.,r*1.6-t*.8));float len=.34+1.35*pow(s1,1.6)*PW,k=max(r-1.,0.);
 float cor=exp(-k/len*2.3)*(.35+.6*s2+.45*s3),rim=exp(-k*15.)*1.25;float out_=step(1.,r);float a=(cor*.8+rim)*PW*out_;vec3 c=mix(vec3(.3,.12,.72),vec3(.8,.66,1.),clamp(cor*.9,0.,1.));c=mix(c,vec3(1.,.97,1.),clamp(rim*.85,0.,1.));
 // бриллиантовое кольцо: последний луч перед полной тьмой
 vec2 e=q-vec2(.72,-.69);a+=RING*exp(-dot(e,e)*26.)*1.4;c=mix(c,vec3(1.),RING*exp(-dot(e,e)*20.));
 a=clamp(a,0.,1.);float in_=smoothstep(1.015,.985,r);float lim=in_*(.09+.2*pow(r,7.))*(.55+.6*n3(vec3(q*3.4,t*.5)));vec3 I=vec3(.34,.16,.72)*lim;
 float dk=smoothstep(3.6,1.,r)*.5*PW*out_;float A=max(in_,min(.96,a*.75+dk));return vec4(clamp(c*a*(1.-in_)+I,0.,1.),A)*AL;}`;

// ---------- Врата: круглый проём в другой мир, рваный, пока открывается. OPEN 0…1, SEE небо того мира, свет из него ложится на лист с тенями плиток ----------
export const PORTAL = `${SHADE}uniform vec2 C; uniform float RAD; uniform float OPEN; uniform float PW; uniform float t; uniform float AL;
float rg(float x,float s){return fb(vec2(x*1.7+s*9.,s))*.6+.4*fb(vec2(x*5.+s*3.,s+4.));}
vec3 sky(vec2 u){float y=-u.y-.04;vec3 c=mix(vec3(1.,.72,.4),vec3(.22,.3,.62),smoothstep(-.05,.85,y));c=mix(c,vec3(.95,.45,.42),.5*smoothstep(.3,.0,abs(y-.16)));vec2 s=u-vec2(.24,-.26);float d=length(s);c+=vec3(1.,.86,.6)*(smoothstep(.13,.11,d)*.8+.3*exp(-d*4.));
 float cl=fb(vec2(u.x*1.6+t*.05,y*4.6-t*.01));c=mix(c,vec3(1.,.87,.76),smoothstep(.52,.78,cl)*.65*smoothstep(-.02,.2,y));
 for(int i=0;i<3;i++){float f=float(i),hh=.05+.34*rg(u.x*(1.+f*.4)+f*3.,f+1.)-.17*f-.05;float m=smoothstep(.012,-.004,y-hh);vec3 k=mix(vec3(.62,.44,.62),vec3(.16,.13,.3),f*.5);k+=vec3(.45,.24,.1)*smoothstep(.05,.0,hh-y)*(1.-f*.3);c=mix(c,k,m);}
 float g=-y-.24;if(g>0.){vec2 w=vec2(u.x/(g+.16),1./(g+.16));float f=fb(w*.8+vec2(t*.05,t*.5));c=mix(vec3(.5,.36,.5),vec3(1.,.84,.7),smoothstep(.35,.7,f));}
 return c;}
vec4 look(vec2 p){vec2 q=p-C;float r=length(q);vec2 d=q/max(r,.01);float jag=(n3(vec3(d*2.6,t*.5))-.5)*.5+(n3(vec3(d*8.,t*.9))-.5)*.22;float R0=RAD*OPEN*(1.+jag*(1.-.86*OPEN)),k=r-R0;
 float in_=smoothstep(1.2,-1.2,k)*step(.01,OPEN);vec2 u=q/RAD;float bend=1.-.32*smoothstep(-.34*RAD,0.,k);vec3 c=sky(u*bend);c*=mix(1.,.55,smoothstep(-.2*RAD,0.,k));
 float rim=exp(-abs(k)*.2)*(.55+.7*n3(vec3(d*7.,t*1.7)))+exp(-abs(k)*.8);vec3 rc=mix(vec3(1.,.55,.2),vec3(1.,.95,.8),clamp(rim*.8,0.,1.));
 float li=PW*step(0.,k)*.6/(1.+pow(max(k,0.)/(RAD*1.5),2.)*2.4)*shade(C,q,260.)*(.72+.45*n3(vec3(d*3.2,t*.35))),dk=(1.-shade(C,q,260.))*.42*PW*smoothstep(RAD*4.5,RAD,r);
 rim*=step(.01,OPEN)*min(1.,OPEN*4.);float a=max(in_,min(.95,rim*.9+li*.55+dk));vec3 o=mix(vec3(1.,.8,.52)*li+rc*rim*(1.-in_),c,in_)+rc*rim*in_*.7;return vec4(clamp(o,0.,1.),a)*AL;}`;

// ---------- Буря возмездия: воронка туч с глазом над плиткой, внутри бьёт свет. CL сколько закрыло, FL вспышка (x, y, сила), ACID зелень, ICE холод ----------
export const VORTEX = `uniform vec2 C; uniform float CL; uniform float EYE; uniform vec3 FL; uniform float ACID; uniform float ICE; uniform float t; uniform float FAR;
float cl(vec2 q){float r=length(q)+.001;vec2 d=q/r;float s=log(r)*2.3-t*.42,c=cos(s),z=sin(s);d=mat2(c,-z,z,c)*d;return fb(d*2.1+vec2(r*.9,3.))*.62+.38*fb(d*5.+vec2(r*3.4,t*.12));}
vec4 look(vec2 p){vec2 q=(p-C)/FAR*2.2;q.y*=1.25;float r=length(q),f=cl(q),g=cl(q+vec2(.05,.07));float cov=smoothstep(2.6-2.9*CL,2.9-2.9*CL,r+.45*(f-.5))*smoothstep(EYE*.55,EYE*1.25+.02,r+.3*(f-.5));if(cov<=0.)return vec4(0.);
 float l=clamp(.42+(f-g)*4.2,0.,1.);vec3 c=mix(vec3(.05,.06,.09),vec3(.38,.41,.48),l*(.35+.8*f));c+=vec3(.36,.38,.36)*exp(-abs(r-EYE*1.05)*7.)*l*.8;c=mix(c,c*vec3(.75,1.25,.55)+vec3(.02,.09,.0),ACID);c=mix(c,c*vec3(.8,1.05,1.35)+.05,ICE);
 vec2 e=(p-FL.xy)/FAR*2.2;c+=vec3(.75,.82,1.)*FL.z*exp(-dot(e,e)*3.2)*(.3+1.1*f);float a=cov*(.6+.32*smoothstep(.3,.65,f));return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Радужная стена: семь занавесов света, один за другим, каждый своего цвета. Y низ, H высота, N0 сколько уже стоит, HIT удар (x, какой слой, сила) ----------
export const CURTAIN = `uniform float Y; uniform float H0; uniform float N0; uniform vec3 HIT; uniform float t; uniform float AL; uniform float GAP;
vec3 hue(float i){return i<.5?vec3(1.,.2,.16):i<1.5?vec3(1.,.55,.12):i<2.5?vec3(1.,.9,.25):i<3.5?vec3(.25,.95,.4):i<4.5?vec3(.25,.68,1.):i<5.5?vec3(.35,.32,1.):vec3(.78,.32,1.);}
vec4 look(vec2 p){vec3 c=vec3(0.);float a=0.;for(int j=0;j<7;j++){float i=6.-float(j),on=clamp(N0-i,0.,1.);if(on<=0.)continue;float x=p.x*.0125;float yb=Y+(2.-i)*GAP+9.*sin(x*1.7+i*.8+t*.7)+5.*sin(x*3.9-i*1.3-t*.9),v=(yb-p.y)/(H0*(.35+.65*on)*(.36+.106*i));
  float ry=.38+.75*n(vec2(p.x*.05+3.*sin(x*1.7+i*.8+t*.7),i*7.+t*.35))*(.6+.6*n(vec2(p.x*.17,i*3.-t*.6)));float b=smoothstep(-.012,.014,v)*pow(clamp(1.-v,0.,1.),1.45)*ry*.8;float ft=exp(-abs(yb-p.y)*.42)*.95;float hx=HIT.z*step(abs(HIT.y-i),.3)*exp(-abs(p.x-HIT.x)*.022)*(1.2*b+ft);
  float k=clamp(b+ft+hx,0.,1.)*on;vec3 h0=mix(hue(i),vec3(1.),clamp(ft*.5+hx*.5+.18*ry*b,0.,.85));c=c*(1.-k*.62)+h0*k;a=a*(1.-k*.62)+k*.78;
  float gl=exp(-max(p.y-yb,0.)*.03)*step(yb,p.y)*.075*on;c+=hue(i)*gl;a+=gl*.4;}
 return vec4(clamp(c,0.,1.),min(a,.94))*AL;}`;

// ---------- Прожорливая пустота: свет закручен в диск и согнут вокруг дыры: дальний край диска виден над ней. RAD радиус дыры, PW сила, SUCK рукава по листу ----------
export const MAW = `uniform vec2 C; uniform float RAD; uniform float PW; uniform float SUCK; uniform float t; uniform float AL;
float sw(vec2 q,float r,float k){float s=t*k/(.35+r*r*.16);float c=cos(s),z=sin(s);vec2 d=mat2(c,-z,z,c)*q/max(r,.01);return .55*n3(vec3(d*2.3,r*2.1))+.45*n3(vec3(d*5.6,r*5.));}
vec4 look(vec2 p){vec2 q=(p-C)/RAD;float cs=.966,sn=-.259;q=mat2(cs,-sn,sn,cs)*q;float r=length(q);vec2 e=vec2(q.x,q.y/.24);float R1=length(e);
 float d1=smoothstep(1.35,1.7,R1)*smoothstep(4.4,1.7,R1),b1=d1*(.35+1.25*sw(e,R1,2.4))*(1.+.55*clamp(-q.x*.5,-.8,1.));float front=step(0.,q.y);
 float R2=1.+(r-1.)*1.9,halo=smoothstep(1.,1.12,r)*exp(-max(r-1.12,0.)*4.6)*(.5+1.*sw(q,R2,2.4))*(1.+.4*clamp(-q.x,-.8,1.));float ph=exp(-abs(r-1.035)*34.);
 float hole=smoothstep(1.02,.98,r);float g=halo*1.15+ph*.9+b1*(1.-front)*(1.-hole)+b1*front;float w=clamp(g*.8,0.,1.);vec3 c=mix(vec3(.75,.17,.03),vec3(1.,.66,.24),clamp(g*.9,0.,1.));c=mix(c,vec3(1.,.96,.86),smoothstep(.75,1.7,g));
 float fr=clamp(b1*front,0.,1.);float A=max(hole*(1.-fr*.0),w);vec3 o=c*w*(1.-hole*(1.-fr));
 float s=t*.9+2.6*log(max(r,.2));vec2 dd=mat2(cos(s),-sin(s),sin(s),cos(s))*q/max(r,.01);float arm=SUCK*smoothstep(1.4,3.2,r)*exp(-r*.13)*pow(n3(vec3(dd*1.7,r*.35+t*.6))*.6+.4*n3(vec3(dd*4.3,r+t)),2.6)*1.7;
 float dk=SUCK*smoothstep(6.5,1.,r)*.42*(1.-hole);o+=vec3(.9,.6,.42)*arm*.55;A=max(A,min(.9,arm*.4+dk));return vec4(clamp(o,0.,1.),A)*PW*AL;}`;

// ---------- Ночь с падающей звездой: небо на листе, звезда M летит, хвост за ней к точке E, свет её кладёт тени от плиток ----------
export const NIGHT = `${SHADE}uniform vec2 M; uniform vec2 E; uniform float PW; uniform float DK; uniform float t; uniform float HOT; uniform vec3 CO;
float st(vec2 p,float z,float k){vec2 g=floor(p/z),f=fract(p/z)-.5;float s=h(g+k);vec2 o=(vec2(h(g+k+3.),h(g+k+9.))-.5)*.7;float r=length(f-o)*z;return step(.62,s)*exp(-r*r*(.9+3.*h(g+1.)))*(.45+.55*sin(t*(.8+1.6*s)+s*40.)*.5+.3);}
vec4 look(vec2 p){float mw=exp(-pow((p.y-R.y*.42+p.x*.42-R.x*.2)/(R.y*.2),2.)),f=fb(p*.012+3.),s=st(p,21.,1.)*.8+st(p,33.,7.)+st(p,12.,4.)*mw*.8;vec3 c=mix(vec3(.02,.03,.09),vec3(.07,.07,.2),smoothstep(0.,1.,p.y/R.y));c+=mw*(.35+.9*f)*vec3(.13,.12,.25)*smoothstep(.3,.7,f+.2);vec2 q=p-M;float r=length(q);
 float sh=shade(M,q,420.),l=PW*sh/(1.+pow(r/120.,1.7));float a=DK*.74;vec3 o=c*a+vec3(.8,.86,1.)*s*DK*.95;a=min(.92,a+s*DK*.3)*(1.-.75*clamp(l*1.5,0.,1.));o*=1.-.6*clamp(l,0.,1.);o+=CO*l*.42;
 vec2 b=E-M;float L=max(dot(b,b),1.),v=clamp(dot(q,b)/L,0.,1.);float d=length(q-b*v);float wd=mix(5.5,1.,v);float tl=PW*exp(-d*d/(wd*wd))*pow(1.-v,1.5)+PW*exp(-d*.14)*pow(1.-v,2.4)*.35;float hd=PW*(exp(-r*r/(HOT*HOT))*1.6+.55*exp(-r/(HOT*2.6)));vec2 y=abs(q);hd+=PW*.5*(exp(-y.x*.9)*exp(-y.y/(HOT*3.))+exp(-y.y*.9)*exp(-y.x/(HOT*3.)));
 o+=mix(CO,vec3(1.),.5)*tl+mix(CO,vec3(1.),.75)*hd;return vec4(clamp(o,0.,1.),clamp(a+tl*.6+hd*.7,0.,.97));}`;

// ---------- Золотая вода: разлилась от C до RAD, свет играет на дне, вокруг плиток T рябь. DEEP глубина ----------
export const SPRING = `uniform vec4 T[10]; uniform vec2 C; uniform float RAD; uniform float DEEP; uniform float t;
float ca(vec2 q){vec2 w=q+.55*vec2(sin(q.y*1.6+t*1.1),cos(q.x*1.7-t*.9));float a=1.-abs(2.*n(w*1.2+t*.18)-1.),b=1.-abs(2.*n(w*1.8-t*.15+7.)-1.);return pow(a*b,3.2);}
vec4 look(vec2 p){vec2 q=p-C;float r=length(q),nz=(fb(p*.022+t*.2)-.5)*46.,k=RAD+nz-r;if(k<-3.)return vec4(0.);float d=99.;for(int i=0;i<10;i++){vec4 b=T[i];if(b.z<1.)continue;vec2 e=abs(p-b.xy-b.zw*.5)-b.zw*.5+8.;d=min(d,length(max(e,0.))+min(max(e.x,e.y),0.)-8.);}
 float in_=smoothstep(-2.,8.,k),ft=exp(-abs(k-3.)*.22)*(1.-smoothstep(0.,60.,k)*.0),c1=ca(p*.021),c2=ca(p*.021+vec2(.03,.05));float on_=step(d,0.);float rip=exp(-max(d,0.)*.09)*(.5+.5*sin(d*.62-t*5.))*step(0.,d);
 vec3 c=mix(vec3(.8,.45,.1),vec3(1.,.8,.36),.35+.5*fb(p*.015-t*.1));float a=(.36+.12*DEEP)*in_*mix(1.,.42,on_);c+=(c1+c2*.5)*vec3(.9,.85,.6);a+=c1*.34*in_*mix(1.,.5,on_);a+=rip*.4*in_;c+=rip*vec3(.3,.28,.2);a+=ft*.6*step(-3.,k);c=mix(c,vec3(1.,.97,.82),ft*.8);a*=DEEP;a=min(a,.88);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Аура: свет передаётся от плитки к плитке. L[8]: x, y, радиус, сила; первый светит с тенями; край общий, на нём вспыхивает удар HT ----------
export const HALLOW = `${SHADE}uniform vec4 L[8]; uniform vec3 HT; uniform float t; uniform float AL;
vec4 look(vec2 p){float F=0.,l=0.;for(int i=0;i<8;i++){vec4 b=L[i];if(b.w<=0.)continue;vec2 q=p-b.xy;float r2=dot(q,q)/(b.z*b.z);F+=b.w*exp(-r2*1.15);float s=i==0?shade(b.xy,q,160.):1.;l+=b.w*s*.5/(1.+r2*7.);}
 float du=.72+.5*fb(p*.02+vec2(t*.13,-t*.22))+.18*fb(p*.06-t*.2);float e=F-.24,rim=exp(-abs(e)*24.)*.7+exp(-abs(e)*90.)*.5;float in_=smoothstep(-.02,.05,e);vec2 q=p-HT.xy;float d=length(q),fl=HT.z*exp(-d*.018),rp=HT.z*(.5+.5*sin(d*.2-t*20.))*exp(-d*.012);
 float a=in_*(.13+.4*l)*du+rim*(.42+1.5*fl)*(.7+.5*du)+in_*rp*.35+fl*fl*.9;vec3 c=mix(vec3(1.,.82,.46),vec3(1.,.98,.9),clamp(l*.7+rim*.5+fl,0.,1.));a=min(a,.93)*AL;return vec4(c*a,a*.72);}`;

// ---------- Кошмары: из-под каждой плитки T поднимается её тень, живой дым выше неё самой. G[8]: рост, наклон, дрожь, номер ----------
export const DREAD = `uniform vec4 T[10]; uniform vec4 G[8]; uniform float t; uniform float DK; uniform vec2 C;
vec4 look(vec2 p){float A=DK*.55*smoothstep(0.,260.,length(p-C)+90.),rim=0.;for(int i=0;i<8;i++){vec4 b=T[i],g=G[i];if(b.z<1.||g.x<=0.)continue;float H=(b.w+74.)*g.x;vec2 q=vec2((p.x-b.x-b.z*.5)/(b.z*.5),(b.y+b.w-p.y)/H);if(q.y<-.12||q.y>1.45||abs(q.x)>1.9)continue;
  float y=clamp(q.y,0.,1.4);q.x-=g.y*y*y+.12*sin(y*4.+t*2.1+g.w)*y;float nz=fb(vec2(q.x*1.7+g.w*5.,y*2.3-t*.75)),n2=fb(vec2(q.x*4.+g.w*3.,y*5.-t*1.6));float w=mix(1.04,.5,smoothstep(.05,.62,y))+.26*smoothstep(.55,.8,y)-1.1*smoothstep(.8,1.25,y);float d=abs(q.x)-w+(nz-.45)*1.05*smoothstep(.1,.7,y)+(n2-.5)*.4;
  float m=smoothstep(.16,-.16,d)*smoothstep(-.12,.04,q.y)*min(1.,g.x*2.);rim=max(rim,m*smoothstep(-.42,.02,d)*(.5+.7*n2));A=max(A,m*(.8+.16*nz));}
 vec3 c=vec3(.028,.012,.05)*A+vec3(.36,.16,.52)*rim*.42;return vec4(c,A);}`;

// ---------- Астрал: серебряный туман без верха и низа, в нём цветные омуты. PW сила, C откуда раскрылся, RAD докуда ----------
export const ASTRA = `uniform vec2 C; uniform float RAD; uniform float PW; uniform float t;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q);float ed=smoothstep(RAD,RAD-120.,r+50.*(fb(p*.02+t*.1)-.5));if(ed<=0.)return vec4(0.);vec2 u=p*.0075;vec2 w=u+1.1*vec2(fb(u*1.3+vec2(t*.07,0.)),fb(u*1.3+vec2(4.,-t*.06)));float f=fb(w*1.6+t*.03),g=fb(w*1.6+t*.03+vec2(.07,.11));
 vec3 c=mix(vec3(.08,.08,.2),vec3(.62,.64,.84),smoothstep(.25,.8,f));c+=clamp((f-g)*3.,-.2,.4)*vec3(.9,.95,1.);vec2 j=floor(p/150.),z=fract(p/150.)-.5;float s=h(j+2.);vec2 o=(vec2(h(j+4.),h(j+8.))-.5)*.5;vec2 e=z-o;e.y*=1.8;float d=length(e)+.05*sin(atan(e.y,e.x+.001)*3.+t+s*9.);vec3 pc=.55+.45*cos(6.283*(s+vec3(0.,.33,.67)));float po=smoothstep(.2,.02,d)*step(.45,s);c=mix(c,pc,po*.75);c+=pc*exp(-abs(d-.19)*40.)*.4*step(.45,s);
 vec2 k=floor(p/9.);float st=step(.975,h(k))*(.5+.5*sin(t*2.+h(k+2.)*40.))*smoothstep(3.,.6,length(fract(p/9.)*9.-4.5));c+=st;float a=PW*ed*(.5+.3*f);return vec4(clamp(c,0.,1.)*a,a);}`;
