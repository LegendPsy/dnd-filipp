// РИСУНКИ НА ВИДЕОКАРТЕ для возвращённых заклинаний 1–5 круга (как это устроено: ../lens.js). Огонь, дым, пылающий шар, метеор, лёд, разрывы от когтей,
// масляная плёнка, грязь, листва, золото колец. Контуров и плоской заливки здесь нет: форму даёт рельеф, цвет даёт свет и жар.

/** Жар → цвет: тёмно-красный, оранжевый, жёлтый, белый. Синий огонь: тот же ход, но холодный. */
const BURN = `vec3 burn(float f,float ice){f=max(f,0.);vec3 w=vec3(1.7*f,1.25*f*f*f+.12*f*f,.9*f*f*f*f*f*f),c=vec3(.75*f*f*f,.35*f+.75*f*f,.55*f+1.1*f*f);return min(mix(w,c,ice),vec3(1.));}
`;
/** Поворот на три угла. */
const TURN = `mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);}
`;
/** Сколотый со всех сторон камень: p на куске → точка P, грань N, сколько до ребра и до края. */
const HULL = `${TURN}uniform float S; uniform vec3 A;
bool hull(vec2 p,out vec3 P,out vec3 N,out mat3 m,out float edge,out float thick){vec2 u=(p-R*.5)/(R.x*.5);u.y=-u.y;m=rot(A);vec3 o=vec3(u*1.06,3.)*m,d=vec3(0.,0.,-1.)*m;float t0=-9.,t1=9.,t2=-9.;N=vec3(0.);P=N;edge=1.;thick=0.;
 for(int i=0;i<20;i++){float f=float(i),z=1.-2.*(f+.5)/20.,r=sqrt(1.-z*z),a=f*2.39996+S;vec3 q=normalize(vec3(cos(a)*r,sin(a)*r,z)+.42*(vec3(h(vec2(f,S)),h(vec2(f,S+3.)),h(vec2(f,S+7.)))-.5));float D=.7+.27*h(vec2(f*1.7,S+11.)),b=dot(q,d),e=D-dot(q,o);if(abs(b)<1e-4){if(e<0.)return false;continue;}float k=e/b;if(b<0.){if(k>t0){t2=t0;t0=k;N=q;}else t2=max(t2,k);}else t1=min(t1,k);}
 if(t0>t1)return false;P=o+d*t0;edge=t0-t2;thick=t1-t0;return true;}
`;

// ---------- Живой огонь над кромкой. F: середина, низ, полуширина, высота. PW сила, ICE синий ----------
export const FIRE = `${BURN}uniform vec4 F; uniform float t; uniform float PW; uniform float ICE;
vec4 look(vec2 p){float v=(F.y-p.y)/F.w,u=(p.x-F.x)/F.z;if(v<-.2||v>1.6)return vec4(0.);float s=F.w*.3;
 vec2 w=vec2(n(vec2(p.x/s*.7,v*2.2-t*2.1)),n(vec2(p.x/s*.7+9.,v*2.2-t*2.6)))-.5;float U=u+w.x*.5*max(v,0.)*s/F.z*2.;vec2 q=vec2(U*F.z/s,v*2.3-t*3.1)+w*.55;
 float a=1.-abs(2.*n(q*vec2(1.,.62))-1.),b=n(q*vec2(2.3,1.3)+vec2(5.,-t*1.3)),c=n(q*vec2(4.7,2.7)+vec2(1.,-t*2.4));float body=a*.5+b*.34+c*.16;
 float pr=max(0.,1.-U*U),tall=(.45+.75*n(vec2(U*F.z/s*.85+4.,t*1.25)))*pow(pr,.6)*PW;float f=tall*1.18-max(v,0.)*1.12+(body-.52)*(.35+1.1*max(v,0.));
 float bt=.1*(n(vec2(p.x*.06,t*3.))-.5);f*=smoothstep(-.16,.1,v+bt)*smoothstep(0.,.2,pr);float x=clamp(f*1.45,0.,.95);vec3 k=burn(x*(.6+.62*body),ICE);float al=smoothstep(.02,.3,f);return vec4(k*al,al*.86);}`;

// ---------- Пылающий шар: C середина, r радиус, V куда катится и как быстро (0–1), ROLL поворот. Весь из огня: поверхность кипит, языки сносит назад ----------
export const BALL = `${BURN}uniform vec2 C; uniform float r; uniform vec2 V; uniform float ROLL; uniform float t; uniform float PW;
float f3(vec3 q){return n3(q)*.55+n3(q*2.1+3.)*.29+n3(q*4.3+7.)*.16;}
vec4 look(vec2 p){vec2 u=(p-C)/r;u.y=-u.y;float d=length(u);vec2 v=vec2(V.x,-V.y);float sp=length(v);vec2 dir=sp>.01?v/sp:vec2(1.,0.);
 // корона: языки рождаются на поверхности, их уносит вверх и против хода
 vec2 back=normalize(-v*1.5+vec2(0.,.75));float lee=dot(u/max(d,.01),back);float len=.2+(.55+.75*sp)*pow(max(0.,.5+.5*lee),1.6);float ang=atan(u.y,u.x);
 vec2 o=vec2(dot(u,back),u.x*back.y-u.y*back.x);vec2 q=vec2(o.y*2.6,o.x*1.5-t*3.);vec2 w=vec2(n(q*1.1),n(q*1.1+11.))-.5;q+=w*.9;float T=(1.-abs(2.*n(q)-1.))*.55+n(q*2.4+vec2(0.,-t))*.45;
 float out_=max(d-.94,0.)/len,f=(1.-out_)*1.02+(T-.55)*(.5+1.5*out_);f*=step(.0,1.35-out_);vec3 col=vec3(0.);float al=0.;if(d>.86){float x=clamp(f,0.,1.);al=smoothstep(.06,.4,x);col=burn(x*(.62+.45*T),0.)*al;}
 if(d<1.){float z=sqrt(1.-d*d);vec3 N=vec3(u,z);float a=dot(N.xy,dir),b=N.x*dir.y-N.y*dir.x;float ca=cos(ROLL),sa=sin(ROLL);vec3 g=vec3(a*ca-z*sa,b,a*sa+z*ca);
  vec3 k=g*1.7+vec3(0.,0.,t*.35);vec3 wv=vec3(f3(k+5.),f3(k+19.),f3(k+31.))-.5;float m=f3(k+wv*2.4),vein=1.-abs(2.*f3(g*3.1+wv*2.9+40.)-1.);
  float heat=.4+.62*smoothstep(.28,.74,m)+.26*pow(vein,4.)-.26*pow(1.-z,2.2);heat*=.92+.1*N.y;vec3 s=burn(heat*.93,0.);s*=mix(.55,1.,smoothstep(.0,.42,z)+.4);float e=smoothstep(1.,.93,d+(T-.5)*.09);col=mix(col,s,e);al=mix(al,1.,e);}
 return vec4(min(col,vec3(1.))*PW,al*PW*(d<1.?1.:.85));}`;

// ---------- Раскалённый камень. HOT жар (1 летит, 0 остыл), F куда летит: эта сторона белая ----------
export const METEOR = `${BURN}${HULL}uniform float HOT; uniform vec3 FW;
float bump(vec3 q){return n3(q*4.+S)*.6+n3(q*9.+S)*.3+n3(q*21.)*.16;}
vec4 look(vec2 p){vec3 P,N;mat3 m;float edge,th;if(!hull(p,P,N,m,edge,th))return vec4(0.);float w=.035,b0=bump(P);vec3 G=vec3(bump(P+vec3(w,0.,0.))-b0,bump(P+vec3(0.,w,0.))-b0,bump(P+vec3(0.,0.,w))-b0)/w;vec3 V=m*normalize(N-G*.17),VN=m*N;
 vec3 C=mix(vec3(.13,.105,.1),vec3(.34,.27,.23),n3(P*2.2+S+5.));C*=.6+.7*b0;C=mix(C,vec3(.5,.42,.36),smoothstep(.07,0.,edge)*.35);float dif=max(dot(V,normalize(vec3(-.55,.72,.55))),0.);vec3 c=C*(vec3(.4,.38,.42)+vec3(1.5,1.35,1.15)*dif);
 vec3 q=P*2.2+S;q+=(vec3(n3(q*2.),n3(q*2.+9.),n3(q*2.+21.))-.5)*.7;float r1=1.-abs(2.*n3(q)-1.),r2=1.-abs(2.*n3(q*2.3+4.)-1.);float cr=pow(r1,9.)+.6*pow(r2,11.),face=dot(VN,normalize(FW+vec3(0.,0.,.35)));
 float heat=HOT*(cr*1.15+smoothstep(.15,1.,face)*(.42+.3*b0)+.3*smoothstep(.45,.75,n3(P*3.+S))+.2*smoothstep(.06,0.,edge));c+=burn(heat,0.)*smoothstep(0.,.35,heat);float al=smoothstep(0.,.05,th);return vec4(clamp(c,0.,1.)*al,al);}`;

/** Кусок льда: прозрачный, на рёбрах свет, внутри трещины и пузыри. */
export const ICE = `${HULL}vec4 look(vec2 p){vec3 P,N;mat3 m;float edge,th;if(!hull(p,P,N,m,edge,th))return vec4(0.);vec3 V=m*N,L=normalize(vec3(-.5,.75,.5)),H=normalize(L+vec3(0.,0.,1.));float fr=n3(P*6.+S)*.5+n3(P*15.)*.3;vec3 r=refract(vec3(0.,0.,-1.)*m,N,.76);float in1=n3((P+r*.6)*2.6+S),in2=pow(1.-abs(2.*n3((P+r*.45)*3.4+S+8.)-1.),7.);
 vec3 c=mix(vec3(.08,.24,.42),vec3(.5,.8,.95),in1*.75+.35*max(dot(V,L),0.));c+=vec3(.75,.92,1.)*in2*.5;c+=vec3(.8,.93,1.)*pow(max(dot(V,H),0.),18.)*(.2+.7*in1);c=mix(c,vec3(.92,.98,1.),smoothstep(.09,.0,edge)*.65+.28*fr*smoothstep(.4,.7,fr));float al=smoothstep(0.,.05,th)*(.72+.28*smoothstep(1.2,.2,th));return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Лист раскололся от удара: плитки корки, между ними жар. C точка, RAD докуда, HEAT ----------
export const SCORCH = `${BURN}uniform vec2 C; uniform float RAD; uniform float HEAT; uniform float S; uniform float t;
vec4 look(vec2 p){vec2 q=(p-C);float r=length(q)/RAD;if(r>1.3||RAD<2.)return vec4(0.);float an=atan(q.y,q.x);vec2 g=q/(15.+13.*min(r,1.))+(vec2(n(q*.09+S),n(q*.09+S+9.))-.5)*.5;vec2 i=floor(g),f=fract(g);float a=9.,b=9.;vec2 ma=vec2(0.);
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y));vec2 z=o+.5+.44*(vec2(h(i+o+S),h(i+o+S+71.3))*2.-1.)-f;float d=dot(z,z);if(d<a){b=a;a=d;ma=z;}else b=min(b,d);}
 float bd=sqrt(b)-sqrt(a),rr=r+(n(vec2(an*2.6+S,S))-.5)*.55,in_=smoothstep(1.,.35,rr);float w=.05+.13*in_;float cr=smoothstep(w,0.,bd)*in_,glow=exp(-bd*5.5)*in_*in_;float hot=HEAT*(cr*(1.25-.45*rr)+glow*.55+.55*smoothstep(.34,0.,rr));vec3 c=burn(hot*(.86+.2*n(p*.12+t*2.)),0.);float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(c*al,al*.75);}`;

// ---------- Разрывы от когтей: лист вспорот, изнутри бьёт лиловый свет. K: начало и конец, O: ширина, докуда дошёл коготь, насколько зарос, зерно ----------
export const RIPS = `uniform vec4 K[8]; uniform vec4 O[8]; uniform float t;
vec4 look(vec2 p){vec3 c=vec3(0.);float al=0.;
 for(int i=0;i<8;i++){vec4 k=K[i],o=O[i];if(o.x<.3||o.y<=0.)continue;vec2 d=k.zw-k.xy;float L=length(d);d/=L;vec2 q=p-k.xy;float s=dot(q,d)/L,y=q.x*d.y-q.y*d.x;y+=sin(s*3.14159)*L*.085;if(s<-.1||s>1.1||abs(y)>o.x*5.+34.)continue;
  // коготь входит остро, идёт глубоко, выходит рывком: ширина не одинаковая; края рваные крупно, без пилы
  float e=clamp(min(s/.42,(o.y-s)/.16),0.,1.),w=o.x*pow(e,.9)*(1.-o.z*(.8+.6*abs(s-.5)*2.));float sd=y<0.?1.:7.;w*=max(0.,1.+(n(vec2(s*L*.045+o.w,sd))-.5)*1.05+(n(vec2(s*L*.16+o.w,sd+3.))-.5)*.3);if(w<.3)continue;
  float in_=smoothstep(.7,-.7,abs(y)-w),u=y/w;vec2 z=vec2(s*L*.016-t*.55,y*.05)+o.w;float fg=fb(z+vec2(fb(z*1.6+t*.4),fb(z*1.6+9.))*1.5);
  // внутри глубина: тёмный край, дальше свет; стенка со стороны удара толстая
  float dep=1.-abs(u);vec3 deep=mix(vec3(.04,.0,.09),vec3(.5,.08,.62),smoothstep(.0,.55,dep));deep+=vec3(1.,.5,.9)*pow(smoothstep(.36,.7,fg),1.5)*smoothstep(.05,.6,dep)*1.25;float wall=smoothstep(.2,.62,u);deep=mix(deep,mix(vec3(.36,.31,.45),vec3(.16,.12,.23),u)*(.75+.5*n(vec2(s*L*.35,u*2.))),wall);
  float o1=abs(y)-w,flap=y>0.?smoothstep(5.5,1.,o1)*smoothstep(-.6,.6,o1):smoothstep(2.2,.2,o1)*smoothstep(-.6,.6,o1);vec3 lit=y>0.?mix(vec3(.72,.66,.82),vec3(.3,.26,.38),clamp(o1/5.5,0.,1.)):vec3(.95,.8,1.);float gl=exp(-max(o1,0.)/(5.+w))*(1.-in_)*.5*min(1.,w/6.);
  c=c*(1.-in_)+deep*in_;c=mix(c,lit,flap*(1.-in_)*.85)+vec3(.68,.16,.8)*gl*(1.-flap);al=max(max(al,in_),max(flap*.85,gl*.6));}
 c=min(c,vec3(1.));return vec4(c*step(.003,al),al);}`;

// ---------- Масло: тонкая прозрачная плёнка. B: капли и лужицы (x, y, полуширина, полувысота), слитые натяжением. THIN 0–1 растеклась ----------
export const OIL = `uniform vec4 B[18]; uniform float t; uniform float AL;
vec4 look(vec2 p0){vec2 p=p0+(vec2(fb(p0*.017),fb(p0*.017+31.))-.47)*30.;float f=0.;vec2 g=vec2(0.);for(int i=0;i<18;i++){vec4 b=B[i];if(b.z<.5)continue;vec2 k=mix(p0,p,clamp(b.z/26.,0.,1.)),d=(k-b.xy)/b.zw;float e=exp(1.9*(1.-dot(d,d)));f+=e;g+=-3.8*e*d/b.zw;}
 if(f<.9)return vec4(0.);float in_=smoothstep(.95,1.06,f),lip=smoothstep(2.1,1.,f);vec2 G=g/max(length(g),.001);
 // плёнка тонкая и прозрачная: пологая рябь ловит свет чёткими бликами, у края она круглится, там светлая кромка и под ней тёмная
 vec2 q=vec2(p.x*.012+p.y*.004,p.y*.027)+vec2(t*.16,t*.05);
 #define WV(z) (n(z)+.42*n((z)*2.2+7.))
 float a=WV(q);vec2 N=vec2(WV(q+vec2(.06,0.))-a,WV(q+vec2(0.,.06))-a)*-9.-G*pow(lip,1.5)*1.5;vec3 V=normalize(vec3(N,1.)),H=normalize(vec3(-.34,-.52,.8));float sp=max(dot(V,H),0.),s1=smoothstep(.972,.992,sp),s2=smoothstep(.86,.98,sp),s3=smoothstep(.9,.97,dot(V,normalize(vec3(.42,.6,.7))));
 float th=n(p0*.007+vec2(t*.05,3.))*1.5+a*.35;vec3 iri=.5+.5*cos(6.283*(vec3(.02,.3,.6)+th));
 vec3 c=mix(vec3(.2,.14,.045),vec3(.44,.32,.11),s2*.8)+iri*vec3(.06,.045,.07)*(.4+s2);float al=mix(.44,.62,s2)+.18*lip;
 c=c*(1.-.5*pow(lip,2.)*(1.-s2))+vec3(1.,.93,.74)*s1*.9+vec3(.85,.6,.26)*s3*.42*lip;al=clamp(al+s1*.4,0.,.95)*in_*AL;al=min(al,1.);return vec4(min(c,vec3(1.))*al,al);}`;

// ---------- Мокрая грязь и камень над листом. B: комья (x, y, полуширина, полувысота). Y низ потолка, WET размяк (0 камень, 1 грязь) ----------
export const MUD = `uniform vec4 B[32]; uniform float Y; uniform float SAG; uniform float WET; uniform float t; uniform float X0; uniform float TOP;
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+.5+.42*(vec2(h(i+g),h(i+g+71.3))*2.-1.)-f;float d=length(o);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
vec4 look(vec2 p){vec2 s=vec2(p.x+X0,p.y-Y);float f=0.;vec2 g=vec2(0.);vec2 pw=p+(vec2(fb(s*.05),fb(s*.05+23.))-.47)*24.+(vec2(n(s*.17),n(s*.17+9.))-.5)*5.;
 for(int i=0;i<32;i++){vec4 b=B[i];if(b.z<.6)continue;vec2 d=(mix(p,pw,clamp((b.z-5.)/16.,0.,1.))-b.xy)/b.zw;float e=exp(2.2*(1.-dot(d,d)));if(e<.004)continue;f+=e;g+=-4.4*e*d/b.zw;}
 // потолок: снизу рваный камень, размякнув, провисает сосульками
 float cr=cell(s*vec2(.021,.03)),jag=(n(vec2(s.x*.045,2.))*22.+n(vec2(s.x*.13,5.))*9.),drop=pow(n(vec2(s.x*.034+7.,1.)),3.)*70.*SAG+pow(n(vec2(s.x*.09,4.)),4.)*34.*SAG,lo=Y-24.+mix(jag,16.+8.*n(vec2(s.x*.03,9.)),SAG)+drop,hi=TOP+(fb(vec2(s.x*.022,3.))-.47)*150.+n(vec2(s.x*.09,8.))*12.;float k=.13,d1=(lo-p.y)*k,d2=(p.y-hi)*k,dm=min(d1,d2),ce=exp(clamp(dm,-8.,1.6));if(Y>-30.){f+=ce;g.y+=(d1<d2?-k:k)*ce*step(dm,1.6);}
 if(f<.75)return vec4(0.);float roof=clamp(ce/max(f,.01),0.,1.)*step(-30.,Y),wet=mix(1.,smoothstep(0.,.35,WET*1.4-fb(s*.02)*.9+.1),roof);float in_=smoothstep(.93,1.08,f);
 float round_=1.25/(1.+f*.55);vec2 N=g/max(f,.6)*-9.*round_;float e=1.2;
 // зерно: у камня грубое с трещинами, у грязи мелкие комочки и потёки
 #define HT(q) mix(fb((q)*.07)*13.+fb((q)*.23)*5.+n((q)*.8)*1.1-7.*smoothstep(.09,0.,cell((q)*vec2(.021,.03))),fb((q)*vec2(.06,.034))*11.+n((q)*vec2(.2,.12))*1.6+n((q)*.8)*.22,wet)
 float a=HT(s);N+=vec2(HT(s+vec2(e,0.))-a,HT(s+vec2(0.,e))-a)/e*mix(1.05,.62,wet);vec3 V=normalize(vec3(-N,1.25));vec3 L=normalize(vec3(-.5,-.68,.62));float df=max(dot(V,L),0.),sp=pow(max(dot(V,normalize(L+vec3(0.,0.,1.))),0.),42.);
 vec3 st=mix(vec3(.3,.29,.3),vec3(.56,.54,.52),fb(s*.05+4.));st*=.5+.5*smoothstep(0.,.1,cr);vec3 md=mix(vec3(.17,.16,.155),vec3(.36,.335,.3),fb(s*vec2(.05,.03)+20.));vec3 c=mix(st,md,wet)*(vec3(.36,.36,.42)+vec3(1.25,1.12,.95)*df);c+=vec3(1.,.97,.92)*(sp*.3+pow(sp,4.)*.3)*wet;c*=mix(1.,.55,smoothstep(1.5,1.,f)*.6);
 return vec4(clamp(c,0.,1.)*in_,in_);}`;

// ---------- Заросли: листья слоями, верхние бросают тень на нижние. MAP: насколько точка внутри плитки. FR докуда разрослось, GO докуда ушло ----------
export const GAPS = `uniform vec4 T[24]; vec4 look(vec2 p){float d=99.;for(int i=0;i<24;i++){vec4 r=T[i];if(r.z<1.)continue;vec2 e=abs(p-r.xy-r.zw*.5)-r.zw*.5;d=min(d,length(max(e,0.))+min(max(e.x,e.y),0.));}return vec4(clamp(-d/40.,0.,1.),0.,0.,1.);}`;
export const LEAVES = `uniform sampler2D MAP; uniform vec2 ME; uniform float FR; uniform float GO; uniform float FAR; uniform float t; uniform float Z; uniform float LUSH;
// лист: q в его осях, длина 1. Ответ: расстояние до края и доля поперёк
float leaf(vec2 q,float w,out float c){float x=q.x,k=w*sin(3.14159*pow(clamp(x,0.,1.),.72))*(1.-.35*x);k*=1.+.035*sin(x*52.);c=q.y/max(k,.02);return max(abs(q.y)-k,max(-x,x-1.));}
vec4 look(vec2 p){vec3 col=vec3(0.);float al=0.;vec3 L=normalize(vec3(-.55,-.62,.62));
 for(int l=0;l<3;l++){float fl=float(l),sc=Z*(l==0?33.:l==1?38.:46.);vec2 g=p/sc+fl*vec2(3.7,8.3),i=floor(g),f=fract(g);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),id=i+o+fl*31.;float a=h(id),b=h(id+17.3),c=h(id+41.7);if(l==2&&c<.42)continue;vec2 at=o+.5+.36*(vec2(a,b)*2.-1.),z=f-at;if(dot(z,z)>1.)continue;vec2 w=(at+i-fl*vec2(3.7,8.3))*sc;
   // лист лезет из щели между плитками, над плитками вырастает последним
   float ds=distance(w,ME),in_=texture2D(MAP,vec2(w.x/R.x,1.-w.y/R.y)).r;float gr=clamp((FR*FAR-ds-in_*120.-60.*c)/95.,0.,1.),off=clamp((GO*FAR*1.25-(FAR-ds)-(1.-in_)*50.-60.*b)/110.,0.,1.);gr=gr*gr*(3.-2.*gr);gr=min(1.,gr*(1.+.18*sin(gr*3.14159)))*(1.-off*off);if(gr<.03)continue;
   float an=a*6.283+.16*sin(t*1.7+w.x*.02+b*6.)+(1.-gr)*1.3;vec2 d=vec2(cos(an),sin(an)),q=f-at+d*.48*gr;float len=(.98+.34*b)*gr;q/=len;vec2 u=vec2(dot(q,d),q.y*d.x-q.x*d.y);float wd=.27+.1*c,ac;
   float sh,sd=leaf(u+vec2(dot(vec2(-.1,-.13),d),-.13*d.x+.1*d.y)/len,wd,sh);float dark=smoothstep(.13,-.09,sd)*.62*gr;col*=1.-dark;al=max(al,dark*.8*(l==0?.6:1.));
   float dd=leaf(u,wd,ac);float px=1.6/(sc*len);float m=smoothstep(px,-px,dd);if(m<=0.)continue;
   // две половинки листа стоят под углом друг к другу, между жилками он чуть выпуклый
   float vn=abs(fract(u.x*6.5-abs(ac)*1.15)-.5)*2.,rib=smoothstep(.10,.0,abs(ac)*wd*3.)*smoothstep(1.,.75,u.x);vec2 sl=vec2(-d.y,d.x)*(ac<0.?-.5:.5)*(1.-.35*abs(ac))+d*(u.x-.4)*.62+vec2(vn-.5)*.12;vec3 N=normalize(vec3(-sl,1.));float df=max(dot(N,L),0.),sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),18.);
   vec3 C=mix(vec3(.05,.165,.075),vec3(.19,.34,.1),b);C=mix(C,vec3(.36,.45,.15),smoothstep(.72,1.,c)*.6);C*=l==0?.5:l==1?.78:1.;C*=.84+.24*n(u*9.+a*30.);C=mix(C,C*1.5+vec3(.05,.07,.02),rib*.6);C*=1.-.16*smoothstep(.35,.0,vn);vec3 s=C*(vec3(.42,.5,.52)+vec3(1.55,1.45,1.05)*df)+vec3(.75,.85,.7)*sp*.17;s*=.7+.3*smoothstep(0.,.3,u.x);col=mix(col,s,m);al=mix(al,1.,m);}
 }
 // цветы сверху, когда листва уже встала: пять лепестков, белые и розовые
 {float sc=Z*74.;vec2 g=p/sc+4.4,i=floor(g),f=fract(g);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),id=i+o+200.;float a=h(id),b=h(id+17.3),c=h(id+41.7);if(c<.5)continue;vec2 at=o+.5+.3*(vec2(a,b)*2.-1.),w=(at+i-4.4)*sc;float ds=distance(w,ME),gr=clamp((LUSH*FAR-ds-70.*b)/120.,0.,1.)*(1.-clamp((GO*FAR*1.6-(FAR-ds))/90.,0.,1.));gr=gr*gr*(3.-2.*gr);if(gr<.03)continue;vec2 q=(f-at)*sc/(Z*(8.5+4.*a)*gr);float r=length(q);if(r>1.7)continue;
   vec2 qs=q+vec2(-.22,-.3);float s1=length(qs);col*=1.-.55*smoothstep(1.15,.55,s1)*al;float an=atan(q.y,q.x)+a*6.,k=an*5./6.2832,ph=(fract(k)-.5)*2.,pe=.62+.42*pow(max(0.,1.-ph*ph),.55),m=smoothstep(.05,-.05,r-pe);if(m<=0.)continue;vec3 P=b<.5?vec3(.97,.95,.9):b<.8?vec3(.95,.62,.74):vec3(.68,.6,.95);float sl=ph*.55,li=.62+.45*max(0.,dot(normalize(vec3(-q/r*(r-.5)*.9+vec2(-q.y,q.x)/r*sl,1.)),L));P*=li*(.66+.34*smoothstep(.0,.7,r))*(1.-.22*smoothstep(.65,1.,abs(ph)));P=mix(P,vec3(.98,.78,.2)*(.7+.4*n(q*9.)),smoothstep(.27,.2,r));col=mix(col,P,m);al=mix(al,1.,m);}}
 return vec4(min(col,vec3(1.)),al);}`;

// ---------- Два золотых кольца, продетых одно в другое. P1, P2 середины (доли куска), A1, A2 повороты ----------
export const RINGS = `${TURN}uniform vec3 P1; uniform vec3 P2; uniform vec3 A1; uniform vec3 A2;
float tor(vec3 p){vec2 q=vec2(length(p.xy)-.5,p.z);vec2 e=abs(q)-vec2(.018,.055);return length(max(e,0.))+min(max(e.x,e.y),0.)-.026;}
float D(vec3 p,mat3 a,mat3 b){return min(tor((p-P1)*a),tor((p-P2)*b));}
vec3 sky(vec3 r){float s=smoothstep(-.35,.95,r.y),band=smoothstep(.08,.0,abs(r.y-.18))*.9+smoothstep(.3,.62,r.y)*smoothstep(.95,.7,r.y)*1.1*smoothstep(.5,-.2,r.x);vec3 c=mix(vec3(.5,.27,.08),vec3(1.,.8,.4),s);return c*(.7+.4*s)+vec3(1.,.95,.8)*band;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.y*.5);u.y=-u.y;mat3 a=rot(A1),b=rot(A2);vec3 o=vec3(u,2.2),d=vec3(0.,0.,-1.);float s=0.,mn=9.;for(int i=0;i<44;i++){float k=D(o+d*s,a,b);mn=min(mn,k);if(k<.0015||s>4.4)break;s+=k*.93;}
 float px=2./(R.y*Q);if(s>4.4||mn>.0015){float al=smoothstep(px*1.1,0.,mn);return vec4(vec3(.86,.6,.24)*al,al);}vec3 P=o+d*s;vec2 e=vec2(.004,0.);vec3 N=normalize(vec3(D(P+e.xyy,a,b)-D(P-e.xyy,a,b),D(P+e.yxy,a,b)-D(P-e.yxy,a,b),D(P+e.yyx,a,b)-D(P-e.yyx,a,b)));
 vec3 r=reflect(d,N);vec3 c=sky(r)*mix(vec3(1.,.78,.36),vec3(1.),pow(1.-max(N.z,0.),4.));float ao=.55+.45*clamp(D(P+N*.12,a,b)/.12,0.,1.);c*=ao;c+=vec3(1.,.95,.8)*pow(max(dot(r,normalize(vec3(-.5,.75,.55))),0.),40.)*1.2;return vec4(min(c,vec3(1.)),1.);}`;

// ---------- Ледяной кристалл, растёт из листа: низ куска у земли, вершина сверху. GROW 0–1, CK трещины 0–1 ----------
export const SPIKE = `uniform float S; uniform float GROW; uniform float CK;
vec4 look(vec2 p){float v=(R.y-p.y)/R.y,u=(p.x-R.x*.5)/(R.x*.5);float H=.97*GROW;if(H<.02)return vec4(0.);float lean=(h(vec2(S,1.))-.5)*.3*v;u-=lean;float bev=.7+.12*h(vec2(S,2.));
 float w=.74*mix(1.,.86,v/H);float top=smoothstep(bev*H,H,v);w*=1.-pow(top,1.15);if(v>H||v<0.||abs(u)>w)return vec4(0.);
 // три видимые грани призмы; у вершины они сходятся
 float e1=mix(-.28,-.1,top)*(w/.74)-.05,e2=mix(.36,.12,top)*(w/.74);float s=u<e1?0.:u<e2?1.:2.;float k=s<.5?.36:s<1.5?.86:.2;float de=min(abs(u-e1),abs(u-e2)),dw=w-abs(u);vec2 q=vec2(u*R.x*.03,v*R.y*.022)+S+s*3.;
 float fl=fb(q*1.6),vein=pow(1.-abs(2.*fb(q*vec2(1.5,.8)+7.)-1.),8.),bub=smoothstep(.72,.9,n(q*7.));vec3 c=mix(vec3(.05,.2,.4),vec3(.62,.87,.98),clamp(k*.72+.42*fl-.12,0.,1.));c+=vec3(.7,.9,1.)*(vein*.45+bub*.16);
 float gl=smoothstep(.05,.0,abs(fract(v*1.1+u*.5-.2+S)-.5)-.02)*step(.5,s)*step(s,1.5);c+=vec3(.85,.95,1.)*gl*.22;float line=smoothstep(.055,.0,de)*.75+smoothstep(.09,.0,dw)*.55;c=mix(c,vec3(.93,.99,1.),line*(.65+.35*fl));
 c=mix(c,vec3(.9,.97,1.),smoothstep(.26,0.,v)*(.35+.6*n(p*.3)));c=mix(c,vec3(1.),smoothstep(.75,1.,v/H)*.35);float cr=pow(1.-abs(2.*n(q*3.+31.)-1.),12.)+pow(1.-abs(2.*n(q*6.5+3.)-1.),14.)*.7;c+=vec3(1.)*cr*CK*1.2;
 float al=(.74+.26*max(line,fl))*smoothstep(0.,.05,dw)*smoothstep(0.,.03,H-v);return vec4(min(c,vec3(1.))*al,al);}`;

/**
 * Тот же рисунок сразу для многих кусков: одна работа видеокарты на кадр, а не по одной на каждый обломок. Кусок i лежит в своей клетке, его числа:
 * L[i] и M[i] (M.w = 1 — рисовать). @param {string} src @param {number} cols @param {number} n @param {string} set как числа клетки ложатся в рисунок
 */
const many = (src, cols, n, set) => `${src.replace(/uniform /g, '').replace(/\bR\b/g, 'CELL').replace('vec4 look(', 'vec4 one(').replace(/^/, 'uniform vec2 CELL;\n')}
uniform vec4 L[${n}]; uniform vec4 M[${n}];
vec4 look(vec2 p){vec2 c=floor(p/CELL);float k=c.x+c.y*${cols}.;vec4 l=vec4(0.),m=vec4(0.);for(int i=0;i<${n};i++)if(abs(float(i)-k)<.5){l=L[i];m=M[i];}if(m.w<.5)return vec4(0.);${set}return one(p-c*CELL);}`;
export const ROCKS = many(METEOR, 4, 8, 'S=l.x;A=l.yzw;HOT=m.x;FW=vec3(0.);');
export const ICES = many(ICE, 4, 8, 'S=l.x;A=l.yzw;');
export const SPIKES = many(SPIKE, 11, 22, 'S=l.x;GROW=1.;CK=m.x;');
