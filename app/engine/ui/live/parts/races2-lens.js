// РИСУНКИ НА ВИДЕОКАРТЕ для второй части рас (как это устроено: ../lens.js). Только то, что имеет вес и ловит свет: вмятины и борозды в самом листе,
// рог, панцирь, мех, воск, чешуя, крыло из камня, струя дыхания, застывший металл, старый лист под новым. Солнце везде слева сверху.

const SUN = 'normalize(vec3(-.5,-.68,.62))';
const BOX = 'uniform vec4 BX; float bx(vec2 p){vec2 e=abs(p-BX.xy-BX.zw*.5)-BX.zw*.5+9.;return length(max(e,0.))+min(max(e.x,e.y),0.)-9.;}';
const VOR = `vec4 vo(vec2 g,float s){vec2 b=floor(g),f=fract(g),m=vec2(0.),c=vec2(0.);float d=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),z=o+.1+.8*vec2(h(b+o+s),h(b+o+s+19.))-f;float q=dot(z,z);if(q<d){d=q;m=z;c=b+o;}}
 float e=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),z=o+.1+.8*vec2(h(b+o+s),h(b+o+s+19.))-f,w=z-m;if(dot(w,w)>1e-4)e=min(e,dot(.5*(m+z),normalize(w)));}return vec4(e,c,d);}`;

// ---------- Следы в самом листе: он мягкий, как тёплый воск, и держит форму. A: откуда и куда, B: полуширина, глубина, вид ----------
// 0 борозда от A до B; 1 подкова носком к B; 2 тупая вмятина; 3 прокол; 4 стопа, длинная вдоль AB.
export const SCAR = `uniform vec4 A[14]; uniform vec4 B[14]; uniform float AL;
float H(vec2 p){float z=0.,r=1e9;for(int i=0;i<14;i++){vec4 a=A[i],b=B[i];if(b.y<.02)continue;vec2 q=p-a.xy,v=a.zw-a.xy;float L=max(length(v),.01);
  // дальние следы не считать: от них здесь ничего нет
  if(b.z<.5?length(q-v*clamp(dot(q,v)/(L*L),0.,1.))>b.x*3.+2.:length(q)>b.x*2.+3.)continue;if(r>1e8)r=(n(p*.11)-.5)*3.+(n(p*.43)-.5)*1.3;
  if(b.z<.5){float u=clamp(dot(q,v)/(L*L),0.,1.),w=b.x*(.42+.58*pow(max(0.,sin(3.1416*clamp(u*.92+.06,0.,1.))),.6)),d=(length(q-v*u)+r*.45)/w;float k=exp(-d*d*1.5),m=exp(-(d-1.65)*(d-1.65)*3.4);z+=b.y*(-k+.52*m*(.45+1.1*n(p*.16+a.xy*.1)));continue;}
  v/=L;vec2 u=vec2(-q.x*v.y+q.y*v.x,-dot(q,v))/b.x;float d;
  if(b.z<1.5){float l=length(u*vec2(1.1,1.));d=max(abs(l-.7)-.22,min(u.y+.1,.36-abs(u.x)));}
  else if(b.z<2.5)d=length(u)-.72;else if(b.z<3.5)d=length(u)-.55;else d=length(vec2(u.x*2.5,u.y+.3*u.x*u.x))-.86;
  d+=r*.45/b.x;float k=smoothstep(.13,-.1,d),m=exp(-(d-.25)*(d-.25)*30.);z+=b.y*(-k*(b.z>2.5&&b.z<3.5?2.6:1.)*(.92+.16*n(p*.07))+.42*m*(.5+n(p*.12+a.xy)));}return z;}
vec4 look(vec2 p){float z=H(p);if(abs(z)<.12)return vec4(0.);float e=1.2;vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)/e,-(H(p+vec2(0.,e))-z)/e,1.));vec3 L=${SUN};float l=dot(N,L)-L.z,m=smoothstep(.12,1.6,abs(z)),dp=smoothstep(-2.,-13.,z);
 vec3 so=mix(vec3(.1,.085,.14),vec3(.6,.53,.6),clamp(.4+l*1.05+.3*(n(p*.33)-.5),0.,1.));so*=1.-.72*dp;float a1=smoothstep(.9,4.6,abs(z))*.95;
 vec4 o=vec4(so*a1,a1);return o*AL;}`;

// ---------- Рог: сплошной, вдоль дуги P0 P1 P2, полуширина W у корня, FD на какой доле он выходит из темноты. K 0 рог быка, 1 клык. Поворачивается только целиком ----------
export const HORN = `uniform vec2 P0; uniform vec2 P1; uniform vec2 P2; uniform float W; uniform float K; uniform float AL; uniform float FD;
vec4 look(vec2 p){float bd=1e9,bu=0.,ds=1e9,ln=distance(P0,P1)+distance(P1,P2);vec2 bc=P0,bt=vec2(0.,-1.);for(int i=0;i<=10;i++){float u=float(i)/10.;ds=min(ds,distance(p,mix(mix(P0,P1,u),mix(P1,P2,u),u)));}if(ds>W*1.1+ln*.075)return vec4(0.);
 for(int i=0;i<=30;i++){float u=float(i)/30.;vec2 c=mix(mix(P0,P1,u),mix(P1,P2,u),u);float d=distance(p,c)/(W*(1.-.93*pow(u,1.25))+.6);if(d<bd){bd=d;bu=u;bc=c;}}
 for(int i=-3;i<=3;i++){float u=clamp(bu+float(i)*.0085,0.,1.);vec2 c=mix(mix(P0,P1,u),mix(P1,P2,u),u);float d=distance(p,c)/(W*(1.-.93*pow(u,1.25))+.6);if(d<bd){bd=d;bu=u;bc=c;}}if(bd>1.06)return vec4(0.);
 bt=normalize(mix(P1-P0,P2-P1,bu)+1e-4);vec2 nm=vec2(-bt.y,bt.x);float w=W*(1.-.93*pow(bu,1.25))+.6,s=clamp(dot(p-bc,nm)/w,-1.,1.),z=sqrt(max(0.,1.-s*s)),x=bu*ln/W;
 // у корня годовые кольца, дальше гладко и отполировано о землю
 float rg=(1.-K)*smoothstep(.62,.1,bu),wv=x*5.2+1.1*sin(s*1.4)+1.6*n(vec2(x*1.3,3.)),rr=sin(wv);vec3 N=normalize(vec3(nm*s*1.05+bt*(.42*cos(wv)*rg+.1),z+.1));float f=max(dot(N,${SUN}),0.),st=n(vec2(s*9.+x*.2,x*.55)),g2=n(vec2(s*24.,x*.9));
 vec3 bull=mix(mix(vec3(.4,.33,.27),vec3(.86,.77,.62),smoothstep(.05,.45,bu+.14*(st-.5))),vec3(.11,.09,.1),smoothstep(.6,.93,bu+.1*(st-.5))),fang=mix(vec3(.72,.58,.4),vec3(1.,.97,.89),smoothstep(0.,.45,bu+.1*(st-.5)));vec3 c=mix(bull,fang,K)*(.86+.22*g2+.12*rr*rg);
 c*=vec3(.17,.16,.2)+vec3(1.1,1.03,.93)*f;c+=pow(f,26.)*.7+pow(max(0.,dot(N,normalize(vec3(.62,.3,.5)))),7.)*vec3(.1,.12,.18);c*=mix(.55,1.,smoothstep(0.,.12,bu));float a=smoothstep(1.04,.94,bd)*AL*(FD>0.?smoothstep(.02,FD,bu+.05*(st-.5)):1.);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Витой бараний рог: завиток к правому краю куска, корень слева у середины. SD −1 зеркально ----------
export const CURL = `uniform float SD; uniform float AL;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.y*.5);u.x*=SD;u-=vec2(.06,.04);float r=length(u),a=atan(u.y,u.x);vec4 o=vec4(0.);float bz=-1.;
 for(int i=0;i<3;i++){float th=a+3.1416+6.2832*float(i);if(th<.0||th>13.2)continue;float rr=.72*exp(-.135*th),w=rr*.345*smoothstep(13.4,10.,th),s=(r-rr)/max(w,.004);if(abs(s)>1.)continue;float z=sqrt(1.-s*s)*w-th*.012;if(z<bz)continue;bz=z;
  float wv=th*8.4-abs(s)*1.9+.8*n(vec2(th*2.,1.)),q=sin(wv);vec2 er=u/max(r,.001),et=vec2(-er.y,er.x);vec3 N=vec3(er*s*1.05+et*.46*cos(wv),sqrt(1.-s*s)+.12);N.x*=SD;N=normalize(N);float f=max(dot(N,${SUN}),0.),g=n(vec2(s*8.,th*3.));
  vec3 c=mix(vec3(.6,.49,.35),vec3(.93,.84,.68),.5+.5*q);c=mix(c,vec3(.36,.29,.24),smoothstep(6.,12.,th)*.7);c*=(.84+.28*g)*(vec3(.17,.16,.2)+vec3(1.1,1.03,.92)*f);c+=pow(f,20.)*.32;c*=1.-.5*smoothstep(-.3,-.95,q);o=vec4(clamp(c,0.,1.),1.)*smoothstep(1.,.9,abs(s))*smoothstep(.15,1.15,th+.25*(g-.5));}
 return o*AL;}`;

// ---------- Панцирь поверх плитки BX: щитки встают один за другим от края к хребту. ON сколько встало, SH дрогнул от удара в H ----------
export const SHELL = `${BOX}uniform float ON; uniform float AL; uniform vec3 H0;
vec3 pl(vec2 u,out vec2 id){vec2 g=u/vec2(1.12,.98),s=vec2(1.,1.732),a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5,q=dot(a,a)<dot(b,b)?a:b;id=g-q;vec2 k=abs(q);float e=max(dot(k,vec2(.5,.866)),k.x);return vec3(q,.5-e);}
vec4 look(vec2 p){float d=bx(p),ed=BX.w*.17;float over=ed*.75;if(d>over)return vec4(0.);vec2 c=BX.xy+BX.zw*.5,u=(p-c)/(BX.w*.56);float z0,e,q0;vec2 id,q;vec3 N;float rim=step(-ed*.55,d);
 // кромка: ряд мелких щитков, их видно и за краем плитки
 float per=abs(p.y-c.y)/BX.w>abs(p.x-c.x)/BX.z?p.x:p.y+77.,cw=BX.w*.34,cx=floor(per/cw),cf=fract(per/cw)-.5;vec3 k=pl(u,id);q=k.xy;e=k.z;vec2 cr=normalize((p-c)/BX.zw+1e-4);
 if(rim>.5){id=vec2(cx,91.);e=min((.5-abs(cf))*.9,min(over-d,d+ed*.55)/cw);q=vec2(cf,(d-ed*.1)/cw);}
 float dl=rim>.5?.0+.3*h(id):.34+.42*(1.-clamp(length(id*vec2(.42*BX.w/BX.z*2.,.6)),0.,1.))+.1*h(id);q0=clamp((ON*1.18-dl)/.16,0.,1.);q0=q0*q0*(3.-2.*q0);if(q0<=0.)return vec4(0.);e+=(q0-1.)*.42;if(e<0.)return vec4(0.);
 // выпуклый щиток с годовыми кольцами, весь панцирь тоже горбом
 float gr=sin(e*62.+2.*n(q*5.+id)),b=smoothstep(.0,.13,e);vec2 dome=(p-c)/BX.zw*1.15;N=normalize(vec3(normalize(q+1e-4)*(1.-b)*1.5+dome+normalize(q+1e-4)*.17*gr*b,.92));float f=max(dot(N,${SUN}),0.);
 float st=fb(q*4.+id*3.);vec3 C=mix(vec3(.25,.2,.1),vec3(.62,.5,.24),smoothstep(.22,.78,st+.32*e));C=mix(C,vec3(.32,.36,.15),.45*smoothstep(.4,.7,fb(p*.03+4.)));C=mix(C,vec3(.86,.72,.4),smoothstep(.05,.0,abs(e-.045))*.55);
 vec3 o=C*(vec3(.2,.2,.24)+vec3(1.15,1.05,.9)*f)+pow(f,18.)*.42;o*=.5+.5*smoothstep(0.,.05,e);o+=H0.z*exp(-dot(p-H0.xy,p-H0.xy)/900.)*vec3(1.,.9,.66)*(.35+.65*smoothstep(.07,.0,e));float a=smoothstep(0.,.025,e)*AL;return vec4(clamp(o,0.,1.)*a,a);}`;

// ---------- Мех на плитке BX: пряди рядами внахлёст, сверху вниз. LEN длина пряди, GROW волна снизу вверх, WIND ветер, SPOT пятна, CA у корня, CB у кончика ----------
export const PELT = `${BOX}uniform float LEN; uniform float GROW; uniform float WIND; uniform float SPOT; uniform vec3 CA; uniform vec3 CB; uniform float t; uniform float AL;
vec4 look(vec2 p){float z=LEN*.26,rs=LEN*.17;vec4 o=vec4(0.);if(bx(p)>LEN*.8)return o;float top=BX.y-p.y+(n(vec2(p.x*.55,2.))+.5*n(vec2(p.x*1.6,5.))-.7)*LEN*.16;if(top>0.)return o;float r0=floor(p.y/rs);for(int j=-6;j<=1;j++){if(o.a>.98)break;float row=r0+float(j),y0=row*rs,of=h(vec2(row,3.))*z,i0=floor((p.x-of)/z);
  // сверху вниз: верхний ряд ложится на нижний, самый верхний растёт из-за края плитки; закрытое целиком дальше не считаем
  for(int m=1;m>-2;m--){float i=i0+float(m),s=h(vec2(i,row+40.)),s2=h(vec2(i+9.,row));vec2 c=vec2((i+.5+.8*(s-.5))*z+of,y0+rs*.9*(s2-.5));if(c.y<BX.y-LEN*.5||bx(vec2(c.x,max(c.y,BX.y+4.)))>-1.)continue;float g=clamp((GROW*(BX.w+60.)-(BX.y+BX.w-c.y)-18.*s)/42.,0.,1.);if(g<=.02)continue;
   float L=LEN*(.55+.4*s2)*g,v=(p.y-c.y)/L;if(v<0.||v>1.)continue;float ls=clamp((c.x-BX.x-BX.z*.5)/BX.z*2.,-1.,1.),lay=n(c*.035+9.)-.5,cx=c.x+(ls*ls*ls*.6+(s-.5)*.5+1.1*lay+WIND*(1.+.25*sin(t*3.+i)))*L*v*v,w=z*(.95+.4*s)*g*pow(1.-v,.8)*smoothstep(-.2,.2,v),u=(p.x-cx)/max(w,.01);if(abs(u)>1.)continue;
   float h2=n(vec2(u*9.+s*60.,v*1.8)),ed=(1.-smoothstep(.55,1.,abs(u)+.55*(h2-.5)))*smoothstep(-.02,.12,v)*smoothstep(-.12,.1,h2-(v-.45)*1.3)*min(1.,g*2.);if(ed<.004)continue;float hr=n(vec2(u*4.+s*30.,v*1.2+s*8.));vec3 N=normalize(vec3(u*.5+(hr-.5)*1.1+lay*1.2,-.25+.75*v,.8));float f=max(dot(N,${SUN}),0.);
   float sp=SPOT*smoothstep(.52,.62,fb(c*.06+7.));vec3 C=mix(CA,CB,clamp(.1+.85*v*v+.55*(hr-.4)+.35*(s-.5),0.,1.));C=mix(C,CA*.55,sp);C*=.3+1.15*f;C+=pow(f,7.)*pow(h2,2.)*CB*.7;C*=.55+.45*smoothstep(0.,.35,v);C*=.66+.68*h2;o+=(1.-o.a)*ed*vec4(C,1.);}}
 // вся шкура бугром: к краям темнее
 vec2 q=(p-BX.xy-BX.zw*.5)/BX.zw*2.;o.rgb*=1.12-.3*dot(q,q)*.5+.25*clamp(-q.y*.5-q.x*.25,-.6,.6);
 return vec4(clamp(o.rgb,0.,1.)*o.a,o.a)*AL;}`;

// ---------- Плитка размякла: блестящий воск течёт по ней. WET насколько размякла, FR докуда перелилась ----------
export const WAX = `uniform float t; uniform float WET; uniform float FR; uniform float AL;
float H(vec2 p){vec2 q=p*vec2(.016,.026)+vec2(0.,-t*.24);q+=.8*vec2(n(q*1.1+t*.16),n(q*1.1+8.-t*.12));return (n(q*1.5)*.75+n(q*3.1+4.)*.2)*30.*WET;}
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+9.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;if(d>0.)return vec4(0.);float z=H(p)+6.*sqrt(clamp(-d/12.,0.,1.))*WET,s=1.3;vec3 N=normalize(vec3(-(H(p+vec2(s,0.))-H(p))/s,-(H(p+vec2(0.,s))-H(p))/s,1.));float f=dot(N,${SUN}),l=f-.62;
 float hi=pow(max(f,0.),34.),w=p.x+16.*(fb(vec2(p.y*.05,t*.7))-.5)*2.-FR*(R.x+60.)+30.,lip=exp(-w*w/160.)*step(.001,FR)*step(FR,.999);float a=clamp(abs(l)*1.05,0.,.5)*WET;vec3 c=l>0.?vec3(1.,.95,.87):vec3(.05,.03,.07);vec4 o=vec4(c*a,a);o+=vec4(vec3(1.),1.)*hi*.75*WET*(1.-o.a);o=mix(o,vec4(vec3(1.,.93,.84)*(.62+.5*l+hi),1.),lip*.85);return o*AL*smoothstep(0.,-1.4,d);}`;

// ---------- Тёмная густая кровь внутри плитки: LV уровень, KICK толчок сердца ----------
export const VAT = `uniform float t; uniform float LV; uniform float KICK; uniform float AL;
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+9.;float bd=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;if(bd>0.)return vec4(0.);float sf=R.y*(1.-LV)+(2.6+5.*KICK)*sin(p.x*.045+t*2.1)+(1.4+3.*KICK)*sin(p.x*.093-t*2.9),d=p.y-sf;if(d<-1.)return vec4(0.);
 vec2 q=p*.022+vec2(t*.07,-t*.12);float f=fb(q+1.2*vec2(fb(q*1.3+t*.1),fb(q*1.3+5.)));vec3 c=mix(vec3(.13,.0,.02),vec3(.62,.03,.05),smoothstep(.25,.75,f)+.25*KICK);c+=smoothstep(.62,.8,f)*vec3(.4,.07,.05);float m=smoothstep(7.,0.,d);c=mix(c,vec3(.95,.24,.18),m*.6);c+=smoothstep(1.8,.0,abs(d-2.6))*vec3(1.,.72,.62)*.7;
 c+=smoothstep(7.,0.,-bd)*vec3(.5,.06,.05)*(.4+KICK);float a=.94*AL*smoothstep(0.,-1.2,bd)*smoothstep(-1.,1.,d);return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Старый лист под новым: вокруг C лист истлел до FR, под ним пожелтевшая страница с выцветшими строками. GL тёплый свет из-под неё ----------
export const PAGE = `uniform vec2 C; uniform float FR; uniform float GL; uniform float AL; uniform float S;
float ho(vec2 p){float a=atan(p.y-C.y,p.x-C.x);return FR*(1.+.26*(n(vec2(cos(a),sin(a))*1.8+S)-.5)*2.)+9.*(fb(p*.045+S)-.5)*2.+3.*(n(p*.3)-.5)-distance(p,C);}
vec4 look(vec2 p){float d=ho(p);if(FR<2.)return vec4(0.);if(d<-9.)return vec4(0.);
 if(d<0.){// край верхнего листа отстал и загнулся: светлая губа и тень от неё
  float v=clamp(-d/9.,0.,1.),l=.5+.5*dot(normalize(p-C+1e-3),normalize(vec2(.5,.68)));float a=(1.-v)*.85;vec3 c=mix(vec3(.24,.2,.24),vec3(.86,.78,.72),l*(1.-v*.5)*(.7+.5*n(p*.35)));return vec4(c*a,a)*AL;}
 float sh=1.-.75*smoothstep(13.,0.,ho(p-vec2(4.,6.)))*step(.0,d);vec2 q=p-C;q=mat2(.995,-.1,.1,.995)*q;float f=fb(q*.02+S),g=fb(q*.09+3.);vec3 c=mix(vec3(.52,.38,.2),vec3(.92,.8,.56),.35+.65*f+.25*(g-.5));c=mix(c,vec3(.45,.27,.12),.6*smoothstep(.58,.72,fb(q*.028+S+20.)));
 // строки чужой руки, наполовину стёрлись
 float ln=q.y/13.,i=floor(ln),y=fract(ln)-.5,wd=step(.24,n(vec2(q.x*.055+i*9.,i*3.))),wa=(.04+.3*n(vec2(q.x*.38,i*5.)))*sin(q.x*.85+i*4.+3.*n(vec2(q.x*.3,i)))+.13*sin(q.x*1.9+i);float ink=smoothstep(.17,.05,abs(y-wa))*wd*(.55+.45*smoothstep(.3,.6,fb(q*.05+S+9.)));c=mix(c,vec3(.24,.12,.07),ink*.86);
 c+=ink*GL*vec3(.75,.42,.12);c*=sh;c+=GL*vec3(.34,.22,.07)*exp(-dot(q,q)/(FR*FR*.35));float a=smoothstep(0.,1.6,d)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Страх: чёрная изморозь ползёт со всех сторон к C и останавливается в RAD от него. ON докуда дошла, CK треснула, OFF осыпалась ----------
export const DREAD = `${VOR}uniform vec2 C; uniform float RAD; uniform float ON; uniform float CK; uniform float OFF; uniform float t; uniform float AL;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q),a=atan(q.y,q.x),far=length(max(C,R-C));vec2 dr=vec2(cos(a),sin(a));float f=.6*fb(dr*2.6+vec2(r*.006,3.))+.55*fb(dr*7.+vec2(r*.011,9.)),fern=1.-abs(2.*fb(vec2(a*9.,r*.03)+4.*vec2(fb(p*.03),0.))-1.);float lim=mix(far*1.15,RAD,ON)+(f-.55)*150.*(1.-.62*ON)+ (1.-fern)*20.*ON;float d=r-lim;if(d<-2.)return vec4(0.);
 vec4 v=vo(p/42.,5.);float off=smoothstep(h(v.yz)*.7,h(v.yz)*.7+.3,OFF);float body=smoothstep(0.,26.,d),e=smoothstep(11.,0.,abs(d-2.));vec3 c=mix(vec3(.02,.015,.045),vec3(.13,.11,.24),fern*fern*.9);c+=pow(fern,9.)*vec3(.3,.32,.55)*.7;c+=e*vec3(.62,.68,.95)*(.35+.65*fern);
 float ck=smoothstep(.055*CK+.012,.01,v.x)*step(.01,CK);c=mix(c,vec3(.93,.96,1.),ck*.9);float al=max(body*(.9-.12*n(p*.02+t*.2)),e*.85)*(1.-off)*AL;return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Чешуя предка на плитке BX: ряды внахлёст, встают волной от точки H0.xy. ON волна, HOT жар по швам, цвета стихии ----------
export const HIDE = `${BOX}uniform float ON; uniform float OFF; uniform vec2 H0; uniform float HOT; uniform float t; uniform vec3 CD; uniform vec3 CM; uniform vec3 CL; uniform float AL;
vec4 look(vec2 p){float d=bx(p);if(d>5.)return vec4(0.);float z=BX.w*.4;vec4 o=vec4(0.);float md=length(max(H0-BX.xy,BX.xy+BX.zw-H0))+z;for(int j=2;j>=-1;j--){float row=floor(p.y/(z*.62))+float(j),x=p.x+z*.5*mod(row,2.),i=floor(x/z);vec2 c=vec2((i+.5)*z-z*.5*mod(row,2.),row*z*.62),u=(p-c)/z;
  float s=h(vec2(i,row)),w=clamp((ON*(md+70.)-distance(c,H0))/70.,0.,1.)*(1.-clamp((OFF*(md+70.)-distance(c,H0))/70.,0.,1.));if(w<=.01)continue;w=1.-(1.-w)*(1.-w);u/=mix(.3,1.,w);
  // чешуя: сверху уходит под соседнюю, книзу острый гребень
  float hw=.56*sqrt(max(0.,1.-pow(max(u.y,0.)/1.02,1.7)));if(u.y<-.35||u.y>1.02||abs(u.x)>hw)continue;float e=hw-abs(u.x),kl=u.x/max(hw,.01);vec3 N=normalize(vec3(kl*.62+sign(kl)*.34*smoothstep(.16,.0,abs(kl)),-.3+.85*u.y*u.y+.7*(1.-w),.95));float f=max(dot(N,${SUN}),0.),g=n(vec2(u.x*22.,u.y*4.)+s*9.);
  vec3 C=mix(CD,CM,.18+.55*f+.25*(s-.5)+.18*g);C=C*(.35+.85*f)+pow(f,16.)*mix(CL,vec3(1.),.4)*.85;C+=smoothstep(.09,.0,e)*CL*(.16+.95*HOT*(.6+.4*sin(t*5.+s*9.)));C*=.45+.55*smoothstep(-.35,.25,u.y);o=mix(o,vec4(clamp(C,0.,1.),1.),smoothstep(0.,.05,e)*min(1.,w*1.6));}
 return o*smoothstep(5.,3.6,d)*AL;}`;

// ---------- Крыло из огранённого камня: корень у левого края на высоте RT, OPEN раскрылось, FLAP взмах, DK тень камня, LT свет ----------
export const GEMWING = `uniform float t; uniform float OPEN; uniform float FLAP; uniform float RT; uniform float AL; uniform vec3 DK; uniform vec3 LT;
vec4 look(vec2 p){vec2 q=vec2(p.x,p.y-R.y*RT)/R.x;vec4 o=vec4(0.);for(int i=8;i>=0;i--){float f=float(i),v=f/8.,k=clamp(OPEN*1.7-v*.7,0.,1.);k=1.-(1.-k)*(1.-k);if(k<=.01)continue;float a=mix(1.25,mix(-.8,.78,v),k)+FLAP*(.5-.26*v),L=mix(.3,mix(.9,.44,pow(v,1.15)),k);
  float ar=-.6*k+FLAP*.35;vec2 A=vec2(cos(ar),sin(ar))*.2*(1.-v)*k,z=q-A;float x=(z.x*cos(a)+z.y*sin(a))/L,y=(-z.x*sin(a)+z.y*cos(a))/L;if(x<0.||x>1.)continue;
  // кристалл: широкий пояс ближе к корню, острое остриё, ребро не посередине
  float w=(.05+.06*k*(.62+.4*v))*min(x/.3,(1.-x)/.7)*1.35,d=abs(y)/max(w,.0005);if(d>1.)continue;float rib=.22*w*sin(x*2.+f),up=step(y,rib),bl=step(x,.3),fc=up+2.*bl;vec3 N=normalize(vec3(vec2(cos(a),sin(a))*(bl>.5?-.55:.34)+vec2(sin(a),-cos(a))*(up>.5?.72:-.72),.75));float gl=max(dot(N,${SUN}),0.),in_=n(vec2(x*5.+f*3.,y*30.+t*.2)),fl=pow(max(0.,sin(x*7.-t*1.1+f*1.9+fc*1.4)),10.);
  vec3 c=mix(DK,LT,clamp(.1+.62*gl+.4*(in_-.4),0.,1.));c+=pow(gl,9.)*vec3(.85)+fl*LT*.4;float ed=smoothstep(.17,.0,1.-d)+smoothstep(.02,.004,abs(y-rib)*.9)*.75+smoothstep(.02,.0,abs(x-.3))*.55;c+=ed*mix(LT,vec3(1.),.55)*.7;float al=clamp(.6+.3*gl+.4*ed,0.,1.)*smoothstep(1.,.93,d)*(.5+.5*k);o=mix(o,vec4(clamp(c,0.,1.),1.),al*.96)+vec4(0.);}
 return o*AL;}`;

// ---------- Выдох линией: кусок лежит вдоль луча, пасть у левого края. HD докуда дошла голова, TL откуда погасла, W полуширина. K 0 огонь, 1 холод, 2 кислота, 3 молния, 4 яд ----------
export const LANCE = `uniform float HD; uniform float TL; uniform float W; uniform float K; uniform float t; uniform vec3 CD; uniform vec3 CM; uniform vec3 CL; uniform float AL;
float rg(vec2 q){return 1.-abs(2.*fb(q)-1.);}
vec4 look(vec2 p){float y=p.y-R.y*.5,x=p.x;if(x>HD+W||x<TL-40.)return vec4(0.);float en=smoothstep(HD+W*.6,HD-W*1.6,x+abs(y)*.7)*smoothstep(TL-30.,TL+40.,x),op=smoothstep(-10.,70.,x);vec4 o;
 if(K>2.5&&K<3.5){float s=0.;for(int i=0;i<4;i++){float f=float(i),T=floor(t*(13.+f*4.)),wa=(fb(vec2(x*.013+f*7.,T*3.7+f))-.47)*W*(2.1+f*1.3)+(n(vec2(x*.07,T+f*5.))-.5)*W*.75,d=abs(y-wa*op);s+=(1.5/(1.+d*d*.32)+.34*exp(-d*.16))*(f<.5?1.25:.55*step(.3,h(vec2(T,f))));}vec3 c=mix(CM,vec3(1.),clamp(s-.5,0.,1.))*s;float a=clamp(s,0.,1.)*en;return vec4(min(c,vec3(1.))*a,a)*AL;}
 float fl=K>1.5&&K<2.5?3.4:K>3.5?2.4:5.6,wob=(fb(vec2(x*.016-t*fl,2.))-.5)*W*.9*op,tw=W*mix(.42,1.,op)*(.72+.62*fb(vec2(x*.03-t*fl*1.4,y*.02+5.))),d=abs(y-wob)/tw;vec2 q=vec2(x*.018-t*fl*1.5,(y-wob)*.05);
 if(K<.5){float f=fb(q+vec2(0.,fb(q*2.))),I=clamp((1.25-d)*1.1+(f-.5)*1.5,0.,1.4);vec3 c=mix(CD,CM,smoothstep(.1,.5,I));c=mix(c,CL,smoothstep(.45,.95,I));c=mix(c,vec3(1.,.99,.93),smoothstep(.95,1.3,I));float a=smoothstep(.04,.4,I)*en;return vec4(c*a,a)*AL;}
 if(K<1.5){float f=rg(q*vec2(1.2,2.4)),g=pow(rg(q*vec2(2.6,1.2)+4.),7.);float I=clamp((1.2-d)*1.3,0.,1.)*(.4+.75*f)+g*.8*smoothstep(1.7,.6,d);vec3 c=mix(CD,CM,clamp(I,0.,1.));c=mix(c,CL,smoothstep(.55,1.,I));float a=clamp(I*1.15,0.,.97)*en;return vec4(c*a,a)*AL;}
 if(K<2.5){float z=sqrt(max(0.,1.-d*d*.9));if(d>1.)return vec4(0.);float e=.9,h1=fb(q*2.2),h2=fb(q*2.2+vec2(.04,0.)),h3=fb(q*2.2+vec2(0.,.06));vec3 N=normalize(vec3((h1-h2)*16.,(y-wob)/tw*1.1+(h1-h3)*12.,z+.15));float f=max(dot(N,${SUN}),0.);vec3 c=mix(CD,CM,.25+.6*f+.5*(h1-.4))+pow(f,22.)*.9+pow(1.-N.z,2.)*CL*.4;float a=smoothstep(1.,.86,d)*en*.95;return vec4(clamp(c,0.,1.)*a,a)*AL;}
 float f=fb(q*1.1+vec2(0.,1.4*fb(q*1.4+t*.4))),I=clamp((1.35-d)*1.05+(f-.52)*1.7,0.,1.);vec3 c=mix(CD,CM,smoothstep(.25,.8,f+.25*(1.-d)));c+=smoothstep(.62,.85,f)*CL*.32;float a=smoothstep(.02,.55,I)*.94*en;return vec4(clamp(c,0.,1.)*a,a)*AL;}`;

// ---------- Что луч оставил в листе: прорезь вдоль куска, HD докуда, HOT ещё живая. K как у LANCE ----------
export const RUT = `uniform float HD; uniform float W; uniform float K; uniform float HOT; uniform float t; uniform vec3 CD; uniform vec3 CM; uniform vec3 CL; uniform float AL;
vec4 look(vec2 p){float x=p.x,y=p.y-R.y*.5+7.*(fb(vec2(x*.02,3.))-.5)*2.,en=smoothstep(HD,HD-24.,x)*smoothstep(0.,40.,x);if(en<=0.)return vec4(0.);float w=W*(.62+.8*fb(vec2(x*.045,K*3.+y*.01))),d=abs(y)/w;vec4 o=vec4(0.);
 if(K>.5&&K<1.5){// холод не режет, а растит ледяной гребень
  float s=0.;vec3 c=vec3(0.);for(int i=-2;i<=2;i++){float j=floor(x/9.)+float(i),r=h(vec2(j,2.)),X=(j+.5+.5*(r-.5))*9.,sd=h(vec2(j,5.))>.5?1.:-1.,L=W*(.75+1.5*h(vec2(j,8.)))*(.55+.45*HOT),v=y*sd/L,ln=(r-.5)*.9,q=abs(x-X-y*sd*ln)/(5.2*(1.-v)+.01);if(v<-.12||v>1.||q>1.)continue;float f=(x-X-y*sd*ln)>0.?.42:1.;s=1.;c=mix(CD,CL,f*(.55+.45*v))+smoothstep(.75,1.,q)*.35;}return vec4(clamp(c,0.,1.),1.)*s*.93*en*AL;}
 float in_=smoothstep(1.05,.8,d),lip=smoothstep(.55,.0,abs(d-1.12)),g=fb(p*.06+vec2(0.,-t*.4*step(3.5,K)));vec3 bot=mix(vec3(.025,.02,.03),CD*.6,.3+.5*g);float cr=pow(1.-abs(2.*fb(p*vec2(.05,.09)+K)-1.),7.);bot+=cr*CM*1.7*HOT;if(K>1.5&&K<2.5){float b=n(p*.2+vec2(0.,-t*2.))*n(p*.33+t);bot=mix(CD,CM,g)*(.35+.5*HOT)+smoothstep(.36,.52,b)*CL*.7*HOT;}if(K>3.5)bot=mix(CD,CM,smoothstep(.3,.7,g))*(.45+.4*HOT);
 float l=y<0.?.35:1.;vec3 lc=mix(vec3(.44,.38,.44)*l,CL,HOT*.8*(.5+.5*n(vec2(x*.12-t*2.,2.))));o=vec4(bot,1.)*in_*.95;float la=lip*(.45+.5*HOT);o=mix(o,vec4(lc,1.),la);if(K>2.5&&K<3.5){float br=pow(1.-abs(2.*fb(p*.035+vec2(0.,floor(t*9.)*3.))-1.),16.)*smoothstep(4.6,1.,d)*HOT;o+=vec4(CL*br,br)*(1.-o.a);}
 float gl=exp(-max(0.,d-1.)*1.5)*HOT*.36;o+=vec4(CM*gl,gl*.6)*(1.-o.a);return o*en*AL;}`;

// ---------- Гранёный осколок камня: острие справа, скол слева. S какой, DK в глубине, LT на свету ----------
export const GEM = `uniform vec3 DK; uniform vec3 LT; uniform float S;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R*.5)*1.04;float a=h(vec2(S,1.)),b=h(vec2(S,2.)),c=h(vec2(S,3.)),tip=.34+.3*a,bk=.2+.22*b,sk=(c-.5)*.5;float w=min(1.,min((1.-u.x)/tip,(1.+u.x+u.y*sk)/bk*.8+.12))*(.8+.2*smoothstep(1.,-1.,u.x));if(abs(u.x)>1.||w<=0.)return vec4(0.);float v=(u.y-.1*sk*(1.-u.x))/w;float ed=(1.-abs(v))*w*R.y*.5;if(ed<0.)return vec4(0.);
 // три длинные грани, у острия они ломаются в другие
 float e1=-.42+.2*(b-.5),e2=.3+.24*(a-.5),fr=step(1.-tip,u.x),k=v<e1?0.:v<e2?1.:2.;float base=k<.5?.95:k<1.5?.5:.16;base=mix(base,k<.5?.7:k<1.5?1.05:.34,fr);float in_=n(vec2(u.x*3.+S*7.,v*2.+k*5.)),rf=smoothstep(.5,.56,n(vec2(u.x*2.4-v*1.3+S*3.+k*2.,k*3.)));
 vec3 o=mix(DK,LT,clamp(base*.72+.3*(in_-.5)+.22*rf*(1.-base*.5),0.,1.))*(.55+.6*base);o+=pow(base,4.)*.18;
 float r=min(min(abs(v-e1),abs(v-e2))*w*R.y*.5,abs(u.x-1.+tip)*R.x*.5);o+=smoothstep(1.5,.2,r)*LT*.55;o+=smoothstep(2.2,.3,ed)*LT*(k<1.5?.8:.3);o+=smoothstep(.16,.0,length((u-vec2(1.-tip,e1*w))*vec2(1.,.6)))*.7;float al=smoothstep(0.,1.1,ed)*.96;return vec4(clamp(o,0.,1.)*al,al);}`;

// ---------- Расплавленный металл растёкся вокруг C до FR и застыл. HOT ещё светится, CK треснул, OFF облетел. CM цвет металла ----------
export const CAST = `${VOR}uniform vec2 C; uniform float FR; uniform float HOT; uniform float CK; uniform float OFF; uniform float S; uniform vec3 CM; uniform float AL; uniform float t; uniform float SQ;
float M(vec2 p){vec2 q=(p-C)*vec2(1.,SQ);float a=atan(q.y,q.x),r=length(q);vec2 d=vec2(cos(a),sin(a));return FR*(.72+.62*pow(n(d*2.3+S),1.2)+.34*n(d*6.+S+4.))-r+5.*(n(p*.09)-.5);}
float H(vec2 p){float m=M(p);return 8.*sqrt(clamp(m/17.,0.,1.))+15.*n(p*.021+S+HOT*t*.25)+4.*n(p*.05+S*2.);}
vec4 look(vec2 p){float m=M(p);if(m<0.||FR<3.)return vec4(0.);vec4 v=vo(p/36.,S+3.);float s=h(v.yz),off=smoothstep(s*.72,s*.72+.28,OFF);if(off>=1.)return vec4(0.);float e=1.4,z=H(p);vec3 N=normalize(vec3(-(H(p+vec2(e,0.))-z)/e,-(H(p+vec2(0.,e))-z)/e,1.));N=normalize(N+vec3((vec2(s,h(v.yz+5.))-.5)*1.3*OFF,0.));
 float f=max(dot(N,${SUN}),0.),env=smoothstep(-.2,.9,sin(N.x*6.-N.y*8.+1.9+.5*n(p*.02)));vec3 c=CM*(.1+.42*f+.75*env*env)+pow(f,30.)*mix(CM,vec3(1.),.7)*1.2+CM*CM*pow(1.-N.z,1.5)*.35;
 vec3 ho=mix(vec3(1.,.36,.05),vec3(1.,.93,.66),clamp(HOT*1.25-.35+.5*(fb(p*.04-t*.5)-.5),0.,1.));c=mix(c,ho,smoothstep(.05,.75,HOT+.25*(n(p*.05)-.5)));float w=.012+.06*CK,ck=smoothstep(w,w*.35,v.x)*step(.01,CK);c=mix(c,vec3(.03,.02,.03),ck*.92);c+=smoothstep(w+.05,w,v.x)*(1.-ck)*CK*CM*.4;
 float a=smoothstep(0.,2.2,m)*(1.-off)*AL;return vec4(clamp(c,0.,1.)*a,a);}`;

// ---------- Рёв давит на воздух: он сгущается валами и гнёт свет. C откуда, FR докуда дошёл первый вал, PW сила ----------
export const ROAR = `uniform vec2 C; uniform float FR; uniform float PW; uniform float t; uniform float S;
vec4 look(vec2 p){vec2 q=p-C;float r=length(q),a=atan(q.y,q.x);vec2 d=vec2(cos(a),sin(a));if(r>FR+20.)return vec4(0.);float x=r+26.*(fb(d*2.4+S)-.5)+9.*(n(d*9.+vec2(r*.02,t))-.5),w=sin(x*.074-t*21.),br=.35+.85*n(d*3.+vec2(floor((x*.074-t*21.)/6.283)*1.7,S));float k=PW*br*smoothstep(FR+14.,FR-50.,r)*smoothstep(8.,60.,r)*exp(-r/520.);float hi=pow(max(w,0.),3.)*k,lo=pow(max(-w,0.),2.)*k;return vec4(vec3(1.,.95,.86)*hi*.42,hi*.42+lo*.34);}`;

// ---------- Тяжёлый металлический туман конусом из C по направлению D: FR докуда дошёл, HA полуугол, THIN насколько рассеялся, SINK оседает. DK в тени, LT на свету ----------
export const FUME = `uniform vec2 C; uniform vec2 D; uniform float FR; uniform float HA; uniform float THIN; uniform float SINK; uniform float t; uniform vec3 DK; uniform vec3 LT; uniform float AL; uniform float Z;
float den(vec2 p){vec2 q=(p-C)/Z;float r=length(q),a=atan(q.x*D.y-q.y*D.x,dot(q,D));vec2 u=(p/Z)*.021;u-=D*t*.32*(1.-SINK);u.y-=SINK*.25*t*.4;vec2 w=vec2(fb(u*1.1+vec2(0.,t*.13)),fb(u*1.1+vec2(7.,-t*.11)));float f=fb(u*1.25+1.7*w);float edge=smoothstep(FR/Z,FR/Z*.55-20.,r+70.*(f-.5))*smoothstep(HA+.42,HA*.3,abs(a)+.9*(f-.5))*smoothstep(4.,26.,r);
 return (f*1.35-.3+.35*edge)*edge-THIN*.95;}
vec4 look(vec2 p){float d=den(p);if(d<=0.)return vec4(0.);float e=5.*Z,l=clamp(.52+(d-den(p+vec2(e*.7,e)))*1.7,0.,1.);l=l*l*(3.-2.*l);float a=smoothstep(0.,.62,d)*.84;vec3 c=mix(DK,LT,clamp(l*.62+.3*d,0.,1.));c+=pow(l,6.)*.2;c+=step(.985,h(floor(p/1.6)+floor(t*9.)))*l*.6;return vec4(min(c,vec3(1.))*a,a)*AL;}`;
