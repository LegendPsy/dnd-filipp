// РИСУНКИ НА ВИДЕОКАРТЕ для третьей части рас (как это устроено: ../lens.js). Только вещества и свет: продавленный лист, базальт, звезда, туман
// меж звёзд, раскалённый шов, камень, хитин, срез дерева, дно под водой, снег и пепел, мёд, песок на дрожащем листе, перепонка. Солнце слева сверху.

const SUN = 'normalize(vec3(-.5,-.68,.62))';
const BOX = 'uniform vec4 BX; float bx(vec2 p){vec2 e=abs(p-BX.xy-BX.zw*.5)-BX.zw*.5+9.;return length(max(e,0.))+min(max(e.x,e.y),0.)-9.;}';
const VOR = `vec4 vo(vec2 g,float s){vec2 b=floor(g),f=fract(g),m=vec2(0.),c=vec2(0.);float d=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),z=o+.1+.8*vec2(h(b+o+s),h(b+o+s+19.))-f;float q=dot(z,z);if(q<d){d=q;m=z;c=b+o;}}
 float e=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),z=o+.1+.8*vec2(h(b+o+s),h(b+o+s+19.))-f,w=z-m;if(dot(w,w)>1e-4)e=min(e,dot(.5*(m+z),normalize(w)));}return vec4(e,c,d);}`;
// свет и тень на самом листе: где склон к солнцу, лист светлеет, где от него, уходит в тень
const LIT = 'vec4 lit(float l,float k){float a=clamp(abs(l)*k,0.,.62);return vec4((l>0.?vec3(1.,.93,.84):vec3(.03,.02,.06))*a,a);}';

// ---------- Лист, продавленный тяжестью: пологая воронка вокруг C и складки, что тянутся к ней. DP глубина 0…1, RAD ширина ----------
export const WELL = `uniform vec2 C; uniform float RAD; uniform float DP; uniform float SQ; ${LIT}
float H(vec2 p){vec2 q=p-C;q.y/=SQ;float r=length(q)/RAD,a=atan(q.y,q.x);float w=exp(-r*r*2.6),band=smoothstep(.16,.42,r)*smoothstep(1.25,.5,r);float f=.5+.5*sin(a*7.+1.6*sin(a*2.+.7))+.35*sin(a*15.+2.+r*3.);return -DP*(w*RAD*.5+band*f*RAD*.005);}
vec4 look(vec2 p){vec2 q=p-C;q.y/=SQ;float r=length(q)/RAD;if(r>1.3)return vec4(0.);float e=1.6,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)/e,-(H(p+vec2(0.,e))-z)/e,1.));vec3 L=${SUN};vec4 c=lit(dot(N,L)-L.z,.8);if(c.r>.0)c*=.62;return c*smoothstep(1.3,.8,r);}`;

// ---------- Плитка тяжелеет: её покрывает базальт, в трещинах медленно ходит драконья кровь. ON сколько накрыло от середины, HOT жар ----------
export const INGOT = `${BOX}${VOR}uniform float ON; uniform float HOT; uniform float t; uniform float AL;
float H(vec2 p){vec4 v=vo(p*.045,3.);return smoothstep(0.,.14,v.x)*(3.+3.*h(v.yz))+1.6*fb(p*.16);}
vec4 look(vec2 p){float d=bx(p);if(d>0.)return vec4(0.);vec2 c=(p-BX.xy-BX.zw*.5)/BX.zw*2.;float on=smoothstep(0.,.16,ON*1.55-max(abs(c.x)*.8,abs(c.y)*.6)-.45*fb(p*.05));if(on<.01)return vec4(0.);float e=1.,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)*.5+c.x*.25,-(H(p+vec2(0.,e))-z)*.5+c.y*.35,1.));float f=max(dot(N,${SUN}),0.);vec4 v=vo(p*.045,3.);
 vec3 k=mix(vec3(.10,.085,.09),vec3(.30,.26,.25),.35*h(v.yz)+.65*fb(p*.09))*(.32+1.15*f)+pow(f,24.)*.28;float w=.5+.5*n(p*.03+vec2(t*.25,-t*.2)),s=smoothstep(.085,.0,v.x);k=mix(k,mix(vec3(.45,.06,.01),vec3(1.,.70,.22),w)*(.35+1.1*HOT),s*(.45+.55*w));k+=vec3(.9,.35,.08)*exp(-v.x*11.)*.34*HOT*w;
 float a=on*AL*smoothstep(0.,-1.4,d);return vec4(clamp(k,0.,1.)*a,a);}`;

// ---------- Звезда: ядро, четыре луча оптики и тонкое кольцо. PW сила, RG размер кольца (0 нет). Только прибавляет свет ----------
export const STAR = `uniform float PW; uniform float RG; uniform float t;
vec4 look(vec2 p){vec2 q=(p-R*.5)/(R.x*.5);float r=length(q);if(r>1.)return vec4(0.);float core=exp(-r*r*260.)*1.6+exp(-r*17.)*.9,sp=exp(-abs(q.y)*95.)*exp(-abs(q.x)*4.2)+exp(-abs(q.x)*95.)*exp(-abs(q.y)*4.2);vec2 d=vec2(q.x+q.y,q.x-q.y)*.7071;sp+=.3*(exp(-abs(d.y)*120.)*exp(-abs(d.x)*9.)+exp(-abs(d.x)*120.)*exp(-abs(d.y)*9.));sp*=.86+.14*sin(t*9.);
 vec3 c=(core+sp)*vec3(.93,.95,1.);c+=exp(-r*5.)*vec3(.20,.22,.42);if(RG>0.){float k=r-RG;c+=vec3(exp(-abs(k-.012)*70.),exp(-abs(k)*70.),exp(-abs(k+.012)*70.))*.5*(1.-RG);}c*=PW*smoothstep(1.,.75,r);return vec4(clamp(c,0.,1.),clamp(max(c.r,max(c.g,c.b)),0.,1.)*.92);}`;

// ---------- Глубина меж звёзд под плиткой BX: серебряный туман в три слоя, чем глубже, тем медленнее. FR докуда разлилось, DR сдвиг взгляда ----------
export const ASTRAL = `${BOX}uniform float FR; uniform float t; uniform float AL; uniform vec2 DR;
float st(vec2 q,float z){vec2 i=floor(q),f=fract(q)-.5;float s=h(i+z);vec2 o=vec2(h(i+z+3.),h(i+z+8.))-.5;float d=length(f-o*.7);return step(.72,s)*smoothstep(.09,.0,d)*(.5+.5*sin(t*1.3+s*40.));}
vec4 look(vec2 p){float d=bx(p),ed=d+14.*(fb(p*.035+t*.08)-.5)+9.*sin(atan(p.y-BX.y,p.x-BX.x)*3.+t*.5)*.3;float m=smoothstep(FR,FR-26.,ed)*step(.5,FR);if(m<.01)return vec4(0.);vec2 q=p*.012;vec3 c=vec3(.03,.025,.075);
 for(int i=0;i<3;i++){float z=float(i),sp=1.-.27*z;vec2 u=q*(1.+z*.7)+DR*sp*.01+vec2(t*.02*sp,-t*.05*sp)+z*7.;float a=fb(u+1.3*vec2(fb(u*1.4+t*.04),fb(u*1.4+5.)));c+=smoothstep(.42,.9,a)*mix(vec3(.62,.68,.86),vec3(.42,.30,.72),z*.5)*(.72-.17*z);c+=st(p*(.075+.04*z)+DR*sp*.05+z*31.,z)*(1.-.25*z);}
 float rim=smoothstep(15.,.0,abs(ed-FR+8.));c+=rim*vec3(.46,.52,.72)*.42;float a=m*AL*.96;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Стальной лист с трещиной и шов по ней. SW докуда заварено (0…1), GAP раскрыта, CO остыло всё, AL ----------
export const WELD = `uniform float SW; uniform float GAP; uniform float CO; uniform float AL; uniform float t;
float Y(float x){return R.y*.5+R.y*.10*sin(x*.031+.6)+R.y*.05*sin(x*.083)+3.5*(n(vec2(x*.11,3.))-.5);}
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+12.;float bd=length(max(e,0.))+min(max(e.x,e.y),0.)-12.;if(bd>0.)return vec4(0.);float x=p.x/R.x,d=p.y-Y(p.x),g=1.6+GAP*7.*(.7+.5*n(vec2(p.x*.07,8.)));float done=smoothstep(.012,-.012,x-SW),age=max(0.,SW-x)*2.6+CO*2.;
 // металл: шлифовка полосами, край загнут, четыре заклёпки
 float br=n(vec2(p.x*.045,p.y*1.4)),b2=n(vec2(p.x*.012,p.y*.5+4.));float f=.52+.16*(1.-p.y/R.y)+.15*(br-.5)+.12*(b2-.5);vec3 c=mix(vec3(.19,.21,.26),vec3(.66,.70,.78),f);float ek=smoothstep(-6.,-1.,bd);vec2 en=(p-R*.5)/(R*.5);c+=ek*(-en.y*.24-en.x*.10);
 vec2 rv=abs(p-R*.5)-R*.5+vec2(17.,14.);float rr=length(rv);if(rr<6.){float z=sqrt(max(0.,1.-rr*rr/36.));vec2 rq=rv*sign(p-R*.5);vec3 N=normalize(vec3(rq/6.,z+.1));c=vec3(.52,.55,.62)*(.25+.95*max(dot(N,${SUN}),0.));}else c*=smoothstep(5.,9.,rr)*.35+.65;
 // цвета побежалости вдоль горячего места
 float hw=exp(-abs(d)*.045)*exp(-age*.7)*smoothstep(.0,.05,SW-x+.02);c=mix(c,c*mix(vec3(.75,.55,1.1),vec3(1.2,.86,.42),smoothstep(30.,8.,abs(d))),clamp(hw*1.4,0.,.8));
 float hole=(1.-done)*smoothstep(g+.7,g-.7,abs(d));c=mix(c,vec3(.02,.02,.035),hole);c+=(1.-done)*smoothstep(2.2,.4,abs(d-g))*.28;
 // валик шва чешуйками; горячий светится сам
 float w=7.6+1.1*n(vec2(p.x*.3,1.)),bead=smoothstep(w,w-1.8,abs(d))*done;if(bead>0.){float s=d/w,z=sqrt(max(0.,1.-s*s)),ph=p.x*.62+s*s*2.4,rp=sin(ph);vec3 N=normalize(vec3(.55*cos(ph),s*1.1,z+.25));float l=max(dot(N,${SUN}),0.);vec3 m=vec3(.55,.57,.63)*(.22+1.*l)+pow(l,18.)*.6;m*=.88+.12*rp;float T=exp(-age*1.7);vec3 ht=vec3(min(1.,T*2.6),min(1.,T*T*2.1),min(1.,T*T*T*1.7));c=mix(c,m,bead);c+=ht*bead;}
 c+=vec3(1.,.42,.12)*exp(-age*2.)*exp(-abs(d)*.10)*.5*done;float al=AL*smoothstep(0.,-1.3,bd);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Плитка BX становится диким камнем. ON сколько накрыло, LP луч: где он и насколько ярок, GR мох ----------
export const ROCK = `${BOX}${VOR}uniform float ON; uniform vec3 LP; uniform float AL;
float H(vec2 p){vec4 v=vo(p*.021+.6*vec2(n(p*.03),n(p*.03+7.)),5.),w=vo(p*.062,9.);return 15.*(h(v.yz)-.3)*smoothstep(0.,.22,v.x)+5.*h(w.yz)*smoothstep(0.,.16,w.x)+7.*fb(p*.055)+1.5*n(p*.5);}
vec4 look(vec2 p){float d=bx(p)+5.*(fb(p*.09)-.5);if(d>1.)return vec4(0.);float on=smoothstep(0.,.12,ON*1.35-.25-.9*fb(p*.045+3.)+.25*smoothstep(-24.,0.,d));if(on<.01)return vec4(0.);float e=1.2,z=H(p);vec2 g=vec2(H(p+vec2(e,0.))-z,H(p+vec2(0.,e))-z)/e;vec3 N=normalize(vec3(-g*.55,1.));float f=max(dot(N,${SUN}),0.);
 vec3 C=mix(vec3(.20,.185,.20),vec3(.44,.41,.41),clamp(z*.035+.35*n(p*.21),0.,1.));C=mix(C,vec3(.20,.25,.15),.6*smoothstep(.55,.75,fb(p*.05+20.)));vec3 c=C*(.22+.95*f);vec3 l=vec3(LP.xy-p,34.);float dl=length(l);c+=C*max(dot(N,l/dl),0.)*LP.z*vec3(1.6,1.35,.95)*3.*exp(-dl*dl/6200.);c+=pow(max(dot(N,normalize(l/dl+vec3(0.,0.,1.))),0.),30.)*LP.z*exp(-dl*dl/5200.)*.35;
 float a=on*AL*smoothstep(1.,-1.,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Хитин с клетками краски: каждая раскрывается сама и берёт цвет листа. ON волна по плитке, SH цвет листа, FL клетки вздрогнули ----------
export const CHROMO = `${BOX}${VOR}uniform float ON; uniform vec3 SH; uniform float FL; uniform float t; uniform float AL;
vec4 look(vec2 p){float d=bx(p);if(d>0.)return vec4(0.);vec4 v=vo(p*.105,2.);vec2 cc=v.yz/.105,u=(cc-BX.xy)/BX.zw;float s=h(v.yz),q=smoothstep(0.,.2,ON*1.5-u.x*.62-.42*fb(cc*.03)-.14*s);if(q<=0.)return vec4(0.);float r=sqrt(v.w),op=clamp(q*1.35+FL*.35*sin(t*9.+s*20.),0.,1.);
 vec3 pg=s<.34?vec3(.62,.44,.14):s<.67?vec3(.36,.19,.10):vec3(.24,.36,.20);vec3 sheet=SH*(.98+.24*fb(p*.05))+.03*n(p*.8);vec3 c=mix(pg*(.55+.5*n(p*.3)),sheet,smoothstep(.35,1.,q));float dot_=smoothstep(.62*op+.12,.62*op-.02,r);c=mix(c*.72,c,dot_);
 // выпуклая бляшка: свет держится, пока цвет не сошёлся
 float ed=smoothstep(.0,.11,v.x);c*=mix(1.,.62+.38*ed,1.-.8*q);c+=(1.-q)*pow(max(0.,1.-r*1.7),2.)*.22;float a=smoothstep(0.,.3,q)*AL*smoothstep(0.,-1.2,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Срез старого дерева на плитке BX: годовые кольца нарастают от середины. GR сколько лет прошло 0…1, HL какое кольцо вспомнилось (0…1), HP насколько ----------
export const RINGS = `${BOX}uniform float GR; uniform float HL; uniform float HP; uniform float AL;
float rr(vec2 p){vec2 q=(p-BX.xy-BX.zw*vec2(.5,.54))/vec2(BX.z*.55,BX.w*.62);q+=.13*vec2(fb(q*1.7+2.)-.5,fb(q*1.7+9.)-.5);return length(q);}
vec4 look(vec2 p){float d=bx(p);if(d>0.)return vec4(0.);float r=rr(p),e=.8;if(r>GR*1.75)return vec4(0.);float w=r*13.+1.5*n(vec2(r*5.,2.)),i=floor(w),f=fract(w),s=h(vec2(i,4.));float late=smoothstep(.45,.95,f)*smoothstep(1.,.97,f);vec2 g=vec2(rr(p+vec2(e,0.))-r,rr(p+vec2(0.,e))-r)/e;g/=max(length(g),1e-4);float a=atan(p.y-BX.y-BX.w*.54,(p.x-BX.x-BX.z*.5)*.5);
 vec3 c=mix(vec3(.72,.52,.31),vec3(.33,.185,.09),late*(.6+.4*s));c*=.82+.3*n(vec2(a*26.,r*4.))+.1*(s-.5);vec3 N=normalize(vec3(g*(late-.35)*.9,1.));c*=.32+.95*max(dot(N,${SUN}),0.);float ck=smoothstep(.022,.0,abs(sin(a*2.5+.4)+.12*(n(vec2(r*9.,1.))-.5))*(.35+r))*smoothstep(.12,.4,r);c*=1.-.72*ck;
 float hi=exp(-pow((r-HL*1.05)*13.,2.));c=mix(c,vec3(1.,.72,.28)*(.6+.6*(1.-late)),clamp(hi*HP,0.,1.)*.9);c+=vec3(.9,.5,.12)*exp(-pow((r-HL*1.05)*4.5,2.))*HP*.32;float fresh_=smoothstep(.09,.0,abs(r-GR*1.75+.05))*step(GR,.98);c+=fresh_*vec3(.5,.42,.16);
 float al=AL*smoothstep(0.,-1.2,d)*smoothstep(GR*1.75,GR*1.75-.05,r);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Морское дно в проёме листа: рябь песка, сетка света, сверху толща воды. RAD докуда разошлось, DP глубина ----------
export const DEEP = `uniform vec2 C; uniform float RAD; uniform float SQ; uniform float DP; uniform float t; uniform float AL; uniform float OV;
float ca(vec2 q){vec2 w=q+.55*vec2(sin(q.y*1.7+t*.9),cos(q.x*1.5-t*.8));float a=1.-abs(2.*n(w*1.3+t*.16)-1.),b=1.-abs(2.*n(w*1.9-t*.13+7.)-1.);return pow(a*b,3.);}
float H(vec2 p){float w=p.y*.17+1.7*fb(p*.018)*3.;return sin(w+.45*sin(w))*3.6+2.*fb(p*.05)+.5*n(p*.6);}
vec4 look(vec2 p){vec2 q=p-C;q.y/=SQ;float r=length(q)+9.*(fb(p*.03+t*.12)-.5);if(r>RAD)return vec4(0.);float m=smoothstep(RAD,RAD-9.,r),k=ca(p*.021);vec3 water=mix(vec3(.10,.46,.52),vec3(.02,.12,.22),DP);if(OV>.5){float a=m*AL*(.16+.42*DP);vec3 c=water+k*vec3(.7,1.,.92)*.9;a=clamp(a+k*.35,0.,.9);return vec4(clamp(c,0.,1.)*a*1.,a);}
 float e=1.,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)*.42,-(H(p+vec2(0.,e))-z)*.42,1.));float f=max(dot(N,${SUN}),0.);vec3 s=mix(vec3(.60,.50,.34),vec3(.88,.80,.60),n(p*.4))*(.25+.9*f);s=mix(s,water,.38+.34*DP);s+=k*vec3(.75,1.,.86)*(.62-.2*DP);float rim=smoothstep(7.,.0,abs(r-RAD+5.));s=mix(s,vec3(.80,1.,.98),rim*.75);float a=m*AL;return vec4(clamp(s,0.,1.)*a,a);}`;

// ---------- То, что падает и ложится: снег или пепел шапкой на плитке BX. AM толщина 0…1, CV докуда сползает вниз, CUT откуда уже сдуло (слева), EM угли внутри ----------
export const DRIFT = `${BOX}uniform float AM; uniform float CV; uniform float CUT; uniform float EM; uniform vec3 CA; uniform vec3 CB; uniform float t; uniform float AL; uniform float S;
float up(float x){float u=clamp((x-BX.x)/BX.z,0.,1.);return AM*BX.w*(.30+.16*sin(u*5.+S)+.13*sin(u*11.+S*3.))*pow(max(0.,sin(3.1416*clamp(u*.96+.02,0.,1.))),.42)+2.*AM*n(vec2(x*.21,S));}
float dn(float x){return BX.y+BX.w*(CV*(.92+.12*sin(x*.05+S*2.)+.18*n(vec2(x*.045,S+4.)))-.04);}
float Z(vec2 p){float a=p.y-(BX.y-up(p.x)),b=dn(p.x)-p.y,m=min(min(a,b),min(p.x-BX.x+2.,BX.x+BX.z+2.-p.x));return m;}
float H(vec2 p){float m=max(Z(p),0.);return 13.*(1.-exp(-m*.11))+5.*fb(p*.045+S)+.8*n(p*.45);}
vec4 look(vec2 p){float m=Z(p);if(m<-1.)return vec4(0.);float wv=BX.x+CUT*(BX.z*1.35)-24.*fb(p*.05+t*.6)-6.,k=smoothstep(wv-3.,wv+7.,p.x+CUT*.01);if(CUT<=0.)k=1.;if(k<=0.)return vec4(0.);float e=1.2,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)*.72/e,-(H(p+vec2(0.,e))-z)*.72/e,1.));float f=max(dot(N,${SUN}),0.);
 vec3 c=mix(CA,CB,clamp(f*1.18-.1,0.,1.));c+=step(.992,h(floor(p*1.3)))*.35*(1.-EM);float cr=fb(p*.06+S*5.),em=smoothstep(.57,.70,cr)*EM;c=mix(c,mix(vec3(.55,.09,.02),vec3(1.,.62,.18),smoothstep(.62,.78,cr))*(.7+.4*sin(t*2.6+p.x*.05)),em*.9);c*=.72+.28*smoothstep(0.,6.,m);float a=smoothstep(-1.,1.,m)*k*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Цветок: пять лепестков, OP насколько раскрылся; спереди и чуть сверху ----------
export const BLOOM = `uniform float OP; uniform vec3 CA; uniform vec3 CB; uniform float S;
vec4 look(vec2 p){vec2 q=(p-R*.5)/(R.x*.5);float r=length(q),a=atan(q.y,q.x)+S;vec4 o=vec4(0.);if(r>1.)return o;
 for(int j=0;j<2;j++){float n0=5.,sh=float(j)*.6283,b=mod(a+sh,1.2566)-.6283,id=floor((a+sh)/1.2566);float L=(.42+.5*OP)*(1.-.26*float(j)),w=(.16+.34*OP)*(1.-.12*float(j)),u=r*cos(b)/L,v=r*sin(b)/w,wd=pow(max(0.,sin(3.1416*clamp(pow(u,.72),0.,1.))),.55);wd*=1.-.16*smoothstep(.82,1.,u)*smoothstep(.35,.0,abs(v));if(u>0.&&u<1.&&abs(v)<wd){float vv=v/max(wd,.05),ve=.5+.5*sin(vv*17.+h(vec2(id,S))*6.);vec2 er=q/max(r,.01),et=vec2(-er.y,er.x);vec3 N=normalize(vec3(et*vv*.75+er*(u-.55)*(1.6-OP),.85));float f=max(dot(N,${SUN}),0.);vec3 c=mix(CA,CB,smoothstep(.05,.75,u))*(.42+.85*f)*(.90+.14*ve);c+=pow(f,12.)*.16;c*=.6+.4*smoothstep(.0,.3,u);float m=smoothstep(1.,.93,abs(vv));o=mix(o,vec4(c,1.),m);}}
 float cr=.15+.05*OP;if(r<cr){float z=sqrt(max(0.,1.-r*r/(cr*cr)));vec3 N=normalize(vec3(q/cr,z));float f=max(dot(N,${SUN}),0.);vec3 c=vec3(1.,.78,.24)*(.4+.8*f)*(.75+.5*n(q*42.));o=mix(o,vec4(c,1.),smoothstep(cr,cr*.86,r));}
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a);}`;

// ---------- Осенний лист: пластина с жилками, края завернулись. CU насколько свернулся ----------
export const LEAF = `uniform vec3 CA; uniform vec3 CB; uniform float CU; uniform float S;
vec4 look(vec2 p){vec2 q=(p-R*.5)/(R*.5);q.y+=.10*sin(q.x*2.+S);float u=q.x*.5+.5;float w=.80*pow(max(0.,sin(3.1416*pow(clamp(u*1.12-.12,0.,1.),.78))),.8);w*=1.+.09*sin(u*34.+S)*step(.12,u);float d=abs(q.y);vec4 o=vec4(0.);
 if(d<.035&&u<.2)o=vec4(vec3(.42,.25,.12),1.)*smoothstep(.035,.02,d);
 if(d<w){float v=q.y/w,vn=abs(fract((u*1.1+abs(v)*.42*w)*7.)-.5),ve=smoothstep(.09,.02,vn)*smoothstep(1.,.5,abs(v))+smoothstep(.055,.015,d);vec3 N=normalize(vec3(.12*sin(u*9.+S),v*(.35+1.1*CU)+.3*(n(p*.22)-.5)+.4*sign(v)*(vn-.25),.9));float f=max(dot(N,${SUN}),0.);vec3 c=mix(CA,CB,clamp(fb(q*2.4+S)*1.3-.25+.4*abs(v),0.,1.));c*=.30+1.*f;c+=ve*vec3(.42,.28,.10)*.5+pow(f,10.)*.14;c*=1.-.45*smoothstep(.72,1.,abs(v))*CU;c=mix(c,vec3(.22,.10,.05),smoothstep(.55,.72,fb(q*3.6+S*4.))*.45);o=mix(o,vec4(c,1.),smoothstep(1.,.92,abs(v)));}
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a);}`;

// ---------- Летний свет сквозь листву: тёплые пятна солнца ходят по листу, потом сливаются в полдень. PW сила, NO полдень 0…1 ----------
export const DAPPLE = `uniform vec2 C; uniform float RAD; uniform float PW; uniform float NO; uniform float t;
vec4 look(vec2 p){float r=length((p-C)*vec2(1.,1.25))/RAD;if(r>1.)return vec4(0.);float a=0.;for(int i=0;i<3;i++){float z=float(i);vec2 q=p*(.026+.011*z)+vec2(sin(t*.55+z*2.)*.55,cos(t*.43+z)*.4)+z*11.;vec2 j=floor(q),f=fract(q)-.5;vec2 o=vec2(h(j+z),h(j+z+5.))-.5;float s=h(j+9.+z),l=length((f-o*.55)*vec2(1.,1.18));a+=step(.34,s)*smoothstep(.36*s+.06,.24*s,l)*(.5-.09*z);}
 float x=mix(min(a,1.),.62+.25*fb(p*.012+t*.1),NO)*PW*smoothstep(1.,.35,r);x+=NO*PW*exp(-r*r*7.)*.45;vec3 c=vec3(1.,.78,.36)*x;c.b+=.18*x*x;return vec4(clamp(c,0.,1.),clamp(x,0.,1.)*.45);}`;

// ---------- Каменная плита с вырезанными знаками, которых никто уже не читает. Рисуется один раз и колется на куски ----------
export const TABLET = `uniform float S; uniform float LT;
float sg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
float H(vec2 p){float z=3.*fb(p*.05+S)+.8*n(p*.42);float c=R.y/2.6;vec2 g=(p-vec2(c*.35,c*.3))/vec2(c*.78,c),i=floor(g),f=fract(g);float k=9.;for(int j=0;j<3;j++){vec2 a=vec2(floor(h(i+float(j)*3.+S)*3.),floor(h(i+float(j)*3.+1.+S)*3.))*.28+.2,b=vec2(floor(h(i+float(j)*3.+2.+S)*3.),floor(h(i+float(j)*5.+7.+S)*3.))*.28+.2;if(distance(a,b)<.1)b=a.x>.4?a-vec2(.28,.0):a+vec2(.28,.28);k=min(k,sg(f,a,b));}float in_=step(0.,g.y)*step(g.y,2.)*step(0.,g.x)*step(p.x,R.x-c*.4);return z-5.*smoothstep(.095,.03,k)*in_;}
vec4 look(vec2 p){float e=.8,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)*.62/e,-(H(p+vec2(0.,e))-z)*.62/e,1.));float f=max(dot(N,${SUN}),0.);vec3 c=mix(vec3(.30,.31,.38),vec3(.64,.65,.72),clamp(.35+.09*z,0.,1.))*(.20+1.05*f);c+=pow(f,20.)*.16;c+=smoothstep(-.5,-3.5,z)*vec3(.55,.68,1.)*LT;return vec4(clamp(c,0.,1.),1.);}`;

// ---------- Густой мёд: жгут ложится кольцами вокруг C. TH сколько витков прошёл (радианы), W полутолщина, SPR расплылся, AL ----------
export const HONEY = `uniform vec2 C; uniform float R0; uniform float ST; uniform float TH; uniform float W; uniform float SPR; uniform float SQ; uniform float t; uniform float AL;
float H(vec2 p){vec2 q=p-C;q.y/=SQ;float r=length(q),a=atan(q.y,q.x)+3.14159,z=0.;for(int i=0;i<4;i++){float th=a+6.28318*float(i);if(th>TH+.4)continue;float R1=R0+ST*th/6.28318,w=W*(1.+.35*SPR+.12*sin(th*5.+1.)+.10*sin(th*2.3))*smoothstep(TH+.4,TH-.5,th);if(w<.5)continue;float s=(r-R1)/w;z=max(z,sqrt(max(0.,1.-s*s))*w)+.0;}
 float fill=smoothstep(R0-W,R0+W*.5,r)*smoothstep(R0+ST*TH/6.28318+W*1.6,R0+ST*TH/6.28318,r)*SPR*W*.75;return max(z,fill*(.9+.2*n(p*.05+t*.2)));}
vec4 look(vec2 p){float z=H(p);if(z<.35)return vec4(0.);float e=1.;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-H(p-vec2(e,0.)))*.5,-(H(p+vec2(0.,e))-H(p-vec2(0.,e)))*.5,.72));float f=max(dot(N,${SUN}),0.),th=clamp(z/W,0.,1.3);vec2 r=p-N.xy*z*.9;float g=fb(r*.04+vec2(0.,t*.15));vec3 c=mix(vec3(1.,.70,.20),vec3(.50,.19,.02),clamp(th*.72+.3*(g-.5),0.,1.));c*=.55+.55*f;
 c+=vec3(1.,.62,.14)*pow(max(dot(N.xy,normalize(vec2(.55,.8))),0.),1.6)*.75;c+=pow(f,46.)*.95+smoothstep(.93,.97,f)*.22;vec2 b=r*.09,j=floor(b);float l=length(fract(b)-.5-.4*(vec2(h(j),h(j+7.))-.5));c+=step(.82,h(j+3.))*smoothstep(.10,.04,abs(l-.13))*.13;float a=smoothstep(.35,1.8,z)*(.86+.1*th)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Репей: шар в крючьях. S семя, A поворот ----------
export const BURR = `uniform float S; uniform float A;
vec4 look(vec2 p){vec2 q=(p-R*.5)/(R.x*.5);float ca=cos(A),sa=sin(A);vec2 u=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);float r=length(u),a=atan(u.y,u.x);vec4 o=vec4(0.);if(r>1.)return o;
 // крючья по кругу, концы загнуты
 float N=19.;for(int j=0;j<2;j++){float zz=float(j),b=a+zz*.165+ .55*pow(max(0.,r-.62),1.5)*3.,k=b*N/6.28318,i=floor(k),f=fract(k)-.5,L=.80+.18*h(vec2(mod(i,N),S+zz*5.));float w=.30*(1.-smoothstep(.42,L,r))+.03;if(r>.4&&r<L&&abs(f)<w){float s=f/w,z=sqrt(1.-s*s);vec2 et=vec2(-sin(a+A),cos(a+A));float l=max(dot(normalize(vec3(et*s,z)),${SUN}),0.);vec3 c=mix(vec3(.38,.30,.12),vec3(.86,.78,.46),smoothstep(.5,L,r))*(.3+.95*l);o=vec4(c,1.)*smoothstep(1.,.8,abs(s))*(1.-o.a)+o;}}
 if(r<.56){float z=sqrt(max(0.,1.-r*r/.3136));vec2 g=q/.56;vec3 P=vec3(u/.56,z);vec2 m=vec2(atan(P.x,P.z),P.y)*vec2(3.6,4.2)+S,i=floor(m),f=fract(m)-.5;float b=smoothstep(.42,.05,length(f));vec3 N=normalize(vec3(g+f*b*.8,z+.12));float l=max(dot(N,${SUN}),0.);vec3 c=mix(vec3(.16,.15,.05),vec3(.55,.52,.22),b)*(.25+1.05*l)+pow(l,16.)*b*.3;o=mix(o,vec4(c,1.),smoothstep(.56,.53,r));}
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a);}`;

// ---------- Песок на дрожащем листе: собирается в узоры звука (фигуры Хладни). M1 и M2 два узора, MX между ними, CR насколько собрался, BZ дрожь ----------
export const SAND = `uniform vec2 C; uniform float RAD; uniform vec2 M1; uniform vec2 M2; uniform float MX; uniform float CR; uniform float BZ; uniform float t; uniform float AL;
float ch(vec2 q,vec2 m){vec2 a=q*3.14159*.5;return cos(m.x*a.x)*cos(m.y*a.y)-cos(m.y*a.x)*cos(m.x*a.y);}
float H(vec2 p){vec2 q=(p-C)/RAD;float f=mix(ch(q,M1),ch(q,M2),MX);f=f*f*9.;float d=mix(.36+.25*fb(p*.05),exp(-f*1.5)*1.25,CR);float g=h(floor(p*1.15+BZ*vec2(sin(t*70.),cos(t*83.))));return d*7.*(.72+.3*n(p*.5))+(g-.5)*3.2*smoothstep(.02,.35,d);}
vec4 look(vec2 p){float r=length((p-C)*vec2(1.,1.))/RAD;if(r>1.)return vec4(0.);float z=H(p);if(z<.75)return vec4(0.);float e=1.;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)*.34,-(H(p+vec2(0.,e))-z)*.34,1.));float f=max(dot(N,${SUN}),0.),g=h(floor(p*1.15)+3.);vec3 c=mix(vec3(.62,.40,.24),vec3(.96,.80,.56),g)*(.24+.98*f);float a=smoothstep(.75,2.4,z)*smoothstep(1.,.78,r)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Перепонка от правого края плитки наружу: кожа на просвет. BI ветер надул, SD −1 зеркально; тело слева во всю высоту ----------
export const SKIN = `uniform float BI; uniform float SD; uniform float t; uniform float AL;
float ed(float u){return mix(.94,.30,pow(u,1.35))-.13*sin(3.1416*fract(u*2.2+.02))*(1.-.35*u);}
float tp(float u){return .06+.10*u*u-.05*sin(u*3.1416)*BI;}
float H(vec2 q){float a=tp(q.x),b=ed(q.x),v=clamp((q.y-a)/max(b-a,.02),0.,1.);float bel=sin(v*3.1416)*sin(clamp(q.x,0.,1.)*3.1416*.86+.3);vec2 c1=q-vec2(0.,.06),c2=q-vec2(1.,.14);float f=sin(atan(c1.y,c1.x)*13.)*exp(-length(c1)*2.2)+sin(atan(c2.y,-c2.x)*11.)*exp(-length(c2)*2.4);return bel*BI*.9+f*.075*(1.2-BI*.7)+.03*sin(q.x*9.-t*17.+q.y*4.)*BI;}
vec4 look(vec2 p){vec2 q=p/R;if(SD<0.)q.x=1.-q.x;float a=tp(q.x),b=ed(q.x);if(q.y<a||q.y>b||q.x>.985)return vec4(0.);float e=.012,z=H(q);vec3 N=normalize(vec3(-(H(q+vec2(e,0.))-z)/e*.40*SD,-(H(q+vec2(0.,e))-z)/e*.40,1.));float f=max(dot(N,${SUN}),0.);
 float ve=1.-abs(2.*fb(q*vec2(5.,6.)+vec2(0.,2.))-1.),v2=smoothstep(.90,.985,ve);vec3 c=mix(vec3(.26,.13,.10),vec3(.70,.42,.29),.25+.75*f);c=mix(c,vec3(.98,.62,.40),clamp(.32*BI*(1.-f)+.18*z,0.,.5));c=mix(c,vec3(.50,.20,.15),v2*.26);float lead=smoothstep(.055,.02,q.y-a);c=mix(c,vec3(.36,.20,.13)*(.5+1.*f)+.16*smoothstep(.02,.0,abs(q.y-a-.018)),lead);float hem=smoothstep(.022,.0,b-q.y);c+=hem*vec3(.45,.28,.18);c+=pow(f,18.)*.18;float al=AL*smoothstep(0.,.012,q.y-a)*smoothstep(0.,.012,b-q.y)*smoothstep(.985,.965,q.x);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Воздух перед тем, кто несётся: сжатая светящаяся дуга и рваный шлейф. C нос, D куда, W ширина, PW сила ----------
export const BOW = `uniform vec2 C; uniform vec2 D; uniform float W; uniform float PW; uniform float t;
vec4 look(vec2 p){vec2 q=p-C;float u=dot(q,D),v=dot(q,vec2(-D.y,D.x));float fr=W*.34-v*v/(W*1.15),d=fr-u;if(d<-14.||d>W*4.)return vec4(0.);float av=abs(v)/W;float edge=exp(-abs(d)*.30)*exp(-av*av*1.1),st=n(vec2(v*.17+3.,d*.012-t*7.))*n(vec2(v*.42,d*.02-t*11.)+5.);float tail=smoothstep(0.,16.,d)*exp(-d/(W*1.25))*smoothstep(1.5,.55,av+d/W*.12)*pow(st*1.9,1.8);float x=(edge*1.15+tail*1.5)*PW;vec3 c=vec3(min(1.,x*1.7),min(1.,x*x*.55+x*.62),min(1.,x*x*x*.75+x*.16));return vec4(c,clamp(max(c.r,c.g),0.,1.)*.9);}`;

// ---------- Бугор под листом едет, неся на себе плитку. C середина, D куда, LN полудлина, WD полуширина, HH высота ----------
export const SWELL = `uniform vec2 C; uniform vec2 D; uniform float LN; uniform float WD; uniform float HH; ${LIT}
float H(vec2 p){vec2 q=p-C;float u=dot(q,D)/LN,v=dot(q,vec2(-D.y,D.x))/WD;u+=.28*u*u*sign(u)*.0;float s=u>0.?u*1.5:u*.78;return HH*exp(-(s*s*1.7+v*v*1.5))*(1.+.05*sin(u*9.+v*2.));}
vec4 look(vec2 p){float z=H(p);if(z<.25)return vec4(0.);float e=1.6;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)/e,-(H(p+vec2(0.,e))-z)/e,1.));vec3 L=${SUN};float l=dot(N,L)-L.z;vec4 c=lit(l,1.35)*smoothstep(.25,2.,z);
 // бугор порос травой: стебли лежат по ветру, на гребне светлее
 vec2 q=p-C;float al=dot(q,D),pr=dot(q,vec2(-D.y,D.x)),bl=n(vec2(pr*.62+3.*n(vec2(al*.05,pr*.04)),al*.085)),tip=smoothstep(.45,.95,bl)*smoothstep(HH*.10,HH*.75,z);if(l>0.)c.rgb*=vec3(.74,.86,.52)*(.45+.9*bl);else c*=.75+.5*bl;float ga=tip*.62*(1.-c.a);return c+vec4(mix(vec3(.13,.21,.08),vec3(.60,.72,.30),clamp(.45+l*1.6,0.,1.))*ga,ga);}`;

// ---------- Взрыв звёздного пороха: шар силы раздувается, замирает и схлопывается. FR радиус, PW сила, IN схлопывается ----------
export const NOVA = `uniform vec2 C; uniform float FR; uniform float PW; uniform float IN; uniform float t;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q)/max(FR,1.);if(r>1.35)return vec4(0.);vec2 u=q/max(length(q),.01);float w=.10*(n(u*3.+t*1.3)-.5)+.05*(n(u*9.-t*2.)-.5),k=r-1.-w;float sh=exp(-abs(k)*mix(17.,9.,IN)),fil=pow(1.-abs(2.*fb(vec2(atan(q.y,q.x)*2.2,r*2.4-t*1.7*(1.-2.*IN)))-1.),4.)*smoothstep(1.02,.25,r),core=exp(-r*r*mix(5.,16.,IN));vec3 c=sh*vec3(.72,.62,1.)*1.1+fil*vec3(.52,.42,1.)*.95+core*vec3(.96,.93,1.)*1.1;vec2 g=q*.11;vec2 i=floor(g);float s=step(.86,h(i+2.))*smoothstep(.30,.0,length(fract(g)-.5))*smoothstep(1.1,.6,r);c+=s*vec3(.9,.92,1.);c*=PW;return vec4(clamp(c,0.,1.),clamp(max(c.b,c.r)*.8,0.,1.));}`;

// ---------- Рябь от нескольких ударов по столу: волны бегут кругами и там, где встретились, складываются. S место удара, докуда дошла, высота; W ширина волны ----------
export const RIPPLE = `uniform vec4 S[3]; uniform float W; ${LIT}
float H(vec2 p){float z=0.;for(int i=0;i<3;i++){vec4 s=S[i];if(s.w<.02)continue;float d=length(p-s.xy),u=(d-s.z)/W;if(abs(u)>2.6)continue;z+=s.w*exp(-u*u*1.1)*cos(u*3.1)*smoothstep(0.,W*.8,d);}return z;}
vec4 look(vec2 p){float e=1.4,z=H(p),l;if(abs(z)<.05)return vec4(0.);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)/e,-(H(p+vec2(0.,e))-z)/e,1.));l=dot(N,${SUN})-${SUN}.z;vec4 c=lit(l,1.5);c.rgb*=l>0.?vec3(1.,.84,.56):vec3(1.);float up=smoothstep(6.,22.,z);return c*smoothstep(.05,1.4,abs(z))+vec4(vec3(1.,.80,.44)*up*.5,up*.35);}`;
