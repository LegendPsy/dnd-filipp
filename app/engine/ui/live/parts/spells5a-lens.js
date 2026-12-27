// РИСУНКИ НА ВИДЕОКАРТЕ для заклинаний 5 круга, части 1 (как это устроено: ../lens.js). Земля с высоты, камень, глыба, мгла, свет.
// Ничего не нарисовано линиями: форму считает рельеф, а цвет и тени даёт солнце слева сверху.

// ---------- Земля с высоты птичьего полёта. Сначала высота и цвет (по разу), потом каждый кадр по ним ходит солнце ----------
// В запасном канале лежат облака и неровность края, чтобы не считать их каждый кадр. Каждая плитка: своё угодье на своём плато. 0 лес, 1 горы, 2 озеро, 3 поля, 4 каньон, 5 цветущий луг. Между плитками долина и река.
export const GROUND = `uniform vec4 T[24]; uniform vec4 K[24]; uniform float MODE; uniform vec2 O;
vec3 cell(vec2 p,float s){p/=s;vec2 i=floor(p),f=fract(p);float a=9.,b=0.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+.5+.42*(vec2(h(i+g),h(i+g+71.3))*2.-1.)-f;float d=length(o);if(d<a){e=a;a=d;b=h(i+g+13.7);}else e=min(e,d);}return vec3(a,b,e);}
float ridge(vec2 p){float a=.55,s=0.;for(int i=0;i<5;i++){float v=1.-abs(2.*n(p)-1.);s+=a*v*v;p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.48;}return s;}
vec4 look(vec2 q){vec2 p=q+O;float big=fb(p*.012),fine=fb(p*.11);vec2 wob=(vec2(fb(p*.05),fb(p*.05+40.))-.47)*13.;
 float d=1e3,kind=-1.,sd=0.;vec2 c=vec2(0.),sz=vec2(1.);
 for(int i=0;i<24;i++){vec4 r=T[i];if(r.z<1.)continue;vec2 e=abs(p+wob*.55-r.xy-r.zw*.5)-r.zw*.5+9.;float v=length(max(e,0.))+min(max(e.x,e.y),0.)-9.;if(v<d){d=v;kind=K[i].x;sd=K[i].y;c=p-r.xy-r.zw*.5;sz=r.zw;}}
 // долина: пологие холмы, перелески, река
 float H=7.*big+1.6*fine;vec3 C=mix(vec3(.20,.31,.11),vec3(.42,.47,.18),smoothstep(.3,.62,fb(p*.035+9.)));C*=.82+.36*fine;float wet=0.;
 vec3 w=cell(p,7.);float grove=smoothstep(.5,.58,fb(p*.024+31.))*smoothstep(-1.,7.,d);if(w.x<.52){float k=sqrt(1.-w.x*w.x/.27);H+=grove*5.*k;C=mix(C,mix(vec3(.09,.2,.07),vec3(.2,.33,.1),w.y),grove*step(.3,grove));}
 float ry=R.y*.52+O.y+R.y*.2*sin(p.x/R.x*4.2+1.)+R.y*.05*sin(p.x*.03)+(p.x-O.x-R.x*.5)*.5,rv=abs(p.y-ry+wob.y*.7)*.72-6.5-3.*n(p*.02);
 if(rv<12.){float bank=smoothstep(12.,0.,rv);H=mix(H,2.,bank);C=mix(C,vec3(.55,.5,.33),smoothstep(5.,0.,rv)*.8);if(rv<0.){wet=1.;H=1.;C=mix(vec3(.16,.42,.44),vec3(.04,.2,.3),smoothstep(0.,-6.,rv));}}
 if(d<4.){float m=smoothstep(3.,-3.,d),in_=smoothstep(0.,-13.,d);vec2 s=p+sd*97.;float top=13.+2.*fb(s*.03),E=top;vec3 D=C;float W2=0.;
  if(kind<.5){vec3 t=cell(s,6.4),t2=cell(s+30.,10.);float a=t.x<.62?sqrt(1.-t.x*t.x/.39):0.,b=t2.x<.6?sqrt(1.-t2.x*t2.x/.36):0.;E+=5.5*a+max(0.,b*8.5-1.5)*step(.45,t2.y)+3.*fb(s*.04);D=mix(vec3(.045,.13,.05),vec3(.15,.29,.08),t.y*.7+.3*a);D=mix(D,vec3(.36,.36,.09),step(.93,t.y)*.7);D*=.55+.6*max(a,b);}
  else if(kind<1.5){float g=ridge(s*.026);E+=74.*pow(g,1.9)*in_+3.*fine;float sn=smoothstep(38.,47.,E+14.*(fb(s*.16)-.45));D=mix(vec3(.25,.27,.15),vec3(.36,.33,.3),smoothstep(15.,23.,E+4.*fine));D*=.75+.5*fb(s*.2);D=mix(D,vec3(.93,.95,1.),sn);}
  else if(kind<2.5){float lk=d+10.*fb(s*.045)+2.;if(lk<-3.){W2=1.;E=8.;D=mix(vec3(.2,.6,.58),vec3(.02,.17,.32),smoothstep(-3.,-17.,lk));}else{E=mix(9.,top+2.*fine,smoothstep(-3.,5.,lk));D=mix(vec3(.72,.65,.43),vec3(.23,.36,.12),smoothstep(-1.5,2.5,lk));vec3 t=cell(s,6.);float o=smoothstep(1.5,4.,lk);if(t.x<.5&&t.y>.35){E+=o*5.*sqrt(1.-t.x*t.x*4.);D=mix(D,vec3(.1,.22,.07),o);}}}
  else if(kind<3.5){float an=sd*1.7+.35;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));vec2 f=M*s/vec2(31.,21.);f.x+=.5*mod(floor(f.y),2.);vec2 i=floor(f),l=fract(f);float r=h(i+3.),edge=min(min(l.x,1.-l.x)*31.,min(l.y,1.-l.y)*21.),fur=.5+.5*sin((r>.5?l.x*31.:l.y*21.)*2.1);D=r<.3?vec3(.72,.55,.16):r<.52?vec3(.33,.45,.12):r<.74?vec3(.5,.36,.2):r<.9?vec3(.83,.7,.3):vec3(.21,.35,.1);D*=.8+.22*fur+.12*fine;E+=.9*fur+step(.3,r)*step(r,.52)*1.5;float hd=smoothstep(2.2,1.2,edge);E+=hd*3.4*(.5+n(s*.5));D=mix(D,vec3(.1,.2,.06),hd);}
  else if(kind<4.5){float g=fb(s*.03)+.35*ridge(s*.012);float lv=g*8.,fl=floor(lv),st=(fl+smoothstep(.62,1.,fract(lv)))/8.;E+=(62.*st-20.)*in_;float band=n(vec2(E*.9,3.));D=mix(vec3(.55,.25,.13),vec3(.86,.56,.32),band);D*=.8+.35*fine;}
  else{float sw=fb(s*.05);E+=3.*sw+1.3*n(s*.5);D=mix(vec3(.24,.42,.1),vec3(.45,.6,.18),sw);vec3 t=cell(s,3.6);float fd=smoothstep(.44,.54,fb(s*.055+5.));t.y=fract(t.y*.35+fb(s*.04+70.)*2.2);vec3 fc=t.y<.33?vec3(1.,.95,.98):t.y<.6?vec3(.95,.45,.66):t.y<.8?vec3(.99,.83,.3):vec3(.62,.42,.86);D=mix(D,fc,fd*step(t.x,.4));}
  // край плато: обрыв, по нему видна порода
  float cl=smoothstep(-3.5,-.5,d);D=mix(D,vec3(.38,.29,.2)*(.7+.6*n(vec2(p.x*.4,p.y*1.6))),cl*(1.-W2));H=mix(H,E,m);C=mix(C,D,m);wet=mix(wet,W2,step(.5,m));}
 if(MODE<.5){float v=clamp(H/96.,0.,.999)*255.;return vec4(floor(v)/255.,fract(v),wet,clamp(fb(q*.0105+3.)+.12*(fb(q*.06)-.5),0.,1.));}return vec4(clamp(C,0.,1.),fb(q*.045));}`;

/** Солнце, тени гор, блеск воды, облака и их тени. Земля поднимается вслед за краем, край бежит от точки ME. */
export const SUN = `uniform sampler2D HT; uniform sampler2D CT; uniform vec2 ME; uniform float FR; uniform float t; uniform float SKY; uniform float FINE;
vec2 uv(vec2 p){return vec2(p.x/R.x,1.-p.y/R.y);}
vec2 raw(vec2 p){vec4 c=texture2D(HT,uv(p));return vec2((c.r*255.+c.g)/255.*96.,c.b);}
vec4 look(vec2 p){vec4 T0=texture2D(CT,uv(p));float ds=distance(p,ME),e=FR-ds+(T0.a-.5)*34.;if(e<0.)return vec4(0.);
 float up=smoothstep(4.,170.,e);up=up*up*(3.-2.*up);float px=1./FINE;
 vec2 a=raw(p);float H=a.x*up,hx=(raw(p+vec2(px,0.)).x-raw(p-vec2(px,0.)).x)*up*.5/px,hy=(raw(p+vec2(0.,px)).x-raw(p-vec2(0.,px)).x)*up*.5/px;
 vec3 N=normalize(vec3(-hx,-hy,1.15)),L=normalize(vec3(-.62,-.55,.62));
 float sh=0.;for(int i=1;i<11;i++){float s=float(i)*float(i)*.42+1.2;sh=max(sh,(raw(p+vec2(-.75,-.66)*s).x*up-H-s*.74)/(1.6+s*.12));}
 sh=clamp(sh,0.,1.);float dif=max(dot(N,L),0.)*(1.-.86*sh);
 // тень от облаков плывёт по земле, сами облака выше и чуть в стороне
 vec2 wd=vec2(t*17.,t*7.);float cs=smoothstep(.55,.74,texture2D(HT,uv(p-wd+vec2(-26.,-30.))).a),cl=smoothstep(.56,.8,texture2D(HT,uv(p-wd)).a);
 vec3 C=pow(T0.rgb,vec3(1.25));vec3 col=C*(vec3(.27,.34,.5)*(.75+.25*N.z)+vec3(1.62,1.42,1.08)*dif*(1.-.6*cs*SKY));
 if(a.y>.5){float r=n(p*vec2(.32,.5)+vec2(t*1.6,t*1.1))-n(p*vec2(.3,.55)-vec2(t*1.2,-t*1.4)+9.);col=mix(col,vec3(.42,.6,.72),.13)+vec3(1.,.96,.82)*smoothstep(.34,.62,r)*.75*(1.-.7*max(sh,cs*SKY));}
 col=mix(col,vec3(.97,.98,1.),cl*.62*SKY);
 col=1.-exp(-col*1.28);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.12);
 // край: земля ещё сырая и тёмная, перед ней светлая кромка дёрна
 float al=smoothstep(0.,2.5,e);col*=mix(.55,1.,smoothstep(0.,26.,e));return vec4(clamp(col,0.,1.)*al,al);}`;

// ---------- Каменная корка на плитке: зерно, жилы, выщерблины, скруглённый край ----------
export const CRUST = `uniform float S;
float H(vec2 p){vec2 e=abs(p-R*.5)-R*.5+8.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-8.;float v=fb(p*.055+S)*9.+fb(p*.22+S)*3.+n(p*.9)*.8;float pit=smoothstep(.62,.8,n(p*.24+S*3.));return v-3.2*pit+4.5*smoothstep(0.,-5.,d);}
vec4 look(vec2 p){vec2 e=abs(p-R*.5)-R*.5+8.;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-8.;if(d>.5)return vec4(0.);float o=.7,a=H(p);vec3 N=normalize(vec3(-(H(p+vec2(o,0.))-a)/o,-(H(p+vec2(0.,o))-a)/o,1.1));
 float dif=max(dot(N,normalize(vec3(-.55,-.7,.62))),0.);vec3 C=mix(vec3(.36,.345,.33),vec3(.6,.575,.54),fb(p*.05+S+4.));C=mix(C,vec3(.5,.42,.33),.55*smoothstep(.5,.7,fb(p*.035+20.)));float vein=smoothstep(.03,.0,abs(fb(p*.03+S+60.)-.48));C=mix(C,vec3(.8,.78,.74),vein*.55);C*=.86+.28*n(p*2.1);
 vec3 c=C*(vec3(.3,.33,.4)+vec3(1.25,1.16,1.02)*dif);float al=smoothstep(.5,-.7,d);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Глыба: сколотый со всех сторон камень, крутится по-настоящему. S зерно формы, A поворот, M мох ----------
export const ROCK = `uniform float S; uniform vec3 A; uniform float M;
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);}
float bump(vec3 q){return n3(q*4.+S)*.6+n3(q*9.+S)*.3+n3(q*21.)*.16;}
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);u.y=-u.y;mat3 m=rot(A);vec3 o=vec3(u*1.06,3.)*m,d=vec3(0.,0.,-1.)*m;float t0=-9.,t1=9.,t2=-9.;vec3 N=vec3(0.);
 for(int i=0;i<22;i++){float f=float(i),z=1.-2.*(f+.5)/22.,r=sqrt(1.-z*z),a=f*2.39996+S;vec3 q=normalize(vec3(cos(a)*r,sin(a)*r,z)+.42*(vec3(h(vec2(f,S)),h(vec2(f,S+3.)),h(vec2(f,S+7.)))-.5));float D=.7+.27*h(vec2(f*1.7,S+11.)),b=dot(q,d),e=D-dot(q,o);if(abs(b)<1e-4){if(e<0.)return vec4(0.);continue;}float k=e/b;if(b<0.){if(k>t0){t2=t0;t0=k;N=q;}else t2=max(t2,k);}else t1=min(t1,k);}
 if(t0>t1)return vec4(0.);vec3 P=o+d*t0;float w=.035,b0=bump(P);vec3 G=vec3(bump(P+vec3(w,0.,0.))-b0,bump(P+vec3(0.,w,0.))-b0,bump(P+vec3(0.,0.,w))-b0)/w;vec3 V=m*normalize(N-G*.17);
 float edge=smoothstep(.075,.0,t0-t2);vec3 C=mix(vec3(.33,.31,.3),vec3(.58,.54,.49),n3(P*2.2+S+5.));C=mix(C,vec3(.46,.35,.25),.6*smoothstep(.5,.75,n3(P*1.5+S+17.)));C*=.72+.5*b0;C=mix(C,vec3(.74,.71,.66),edge*.4*n3(P*7.));
 float ms=M*smoothstep(.56,.7,n3(P*2.1+S+31.)+.2*N.y);C=mix(C,vec3(.19,.235,.1)*(.6+.8*n3(P*14.)),ms);
 float dif=max(dot(V,normalize(vec3(-.55,.72,.55))),0.),rim=pow(1.-max(V.z,0.),3.);vec3 c=C*(vec3(.36,.38,.46)*(.75+.25*V.y)+vec3(1.95,1.78,1.5)*dif)+rim*vec3(.07,.08,.12);
 float al=smoothstep(0.,.05,t1-t0);return vec4(clamp(c,0.,1.)*al,al);}`;

// ---------- Мгла кошмара: чернила в воде, их тянет к середине C. HOLE сколько места осталось у кубиков, TEAR рвётся ----------
export const GLOOM = `uniform vec2 C; uniform float t; uniform float HOLE; uniform float TEAR; uniform float PULSE;
float f3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec2 ink(vec2 q,float s){vec2 w=vec2(f3(q*1.7+s),f3(q*1.7+s+19.))-.48;return vec2(fb(q*2.4+w*3.4),1.-abs(2.*f3(q*2.9+w*4.4+s)-1.));}
vec4 look(vec2 p){vec2 d=p-C;float r=length(d);vec2 q=d/150.;float an=.55*exp(-r/190.)*(1.+.5*t);q=mat2(cos(an),sin(an),-sin(an),cos(an))*q;
 float f1=fract(t*.55),f2=fract(t*.55+.5),k=abs(2.*f1-1.);vec2 i=mix(ink(q*(1.+f1*.75),floor(t*.55)*3.),ink(q*(1.+f2*.75),floor(t*.55+.5)*3.+50.),k);
 float ed=(fb(d*.017+t*.35)-.47),near=smoothstep(HOLE,HOLE+70.,r+ed*90.);float body=smoothstep(.2+.5*TEAR,.52+.3*TEAR,i.x)*near,vn=pow(smoothstep(.6,1.,i.y),4.)*smoothstep(.34,.6,i.x)*near;
 body*=1.-TEAR*TEAR;vn*=1.-TEAR;vec3 c=mix(vec3(.035,.018,.075),vec3(.2,.085,.31),smoothstep(.36,.72,i.x));c+=vec3(.1,.05,.16)*smoothstep(.5,.8,i.x);c+=vec3(.72,.34,.85)*vn*(.38+.75*PULSE);c+=vec3(.34,.1,.36)*PULSE*body*exp(-abs(r-HOLE)/60.);
 float al=clamp(body*.95+vn*.3,0.,1.);return vec4(min(c,vec3(1.))*al,al);}`;

// ---------- Луч из стены света: занавес света сверху стягивается в одну точку. P куда бьёт, W0 полуширина у края, F собран (0–1), PW сила; B лучи, преломлённые кубиком ----------
export const BEAM = `uniform vec2 P; uniform float W0; uniform float X0; uniform float F; uniform float PW; uniform float t; uniform vec4 B[8]; uniform float BP; uniform vec2 HIT;
float ln(vec2 p,vec2 a,vec2 b,out float u){vec2 v=b-a;float L=max(length(v),1.);v/=L;vec2 q=p-a;u=dot(q,v)/L;return abs(q.x*v.y-q.y*v.x);}
vec4 look(vec2 p){float v=clamp((p.y+30.)/(P.y+30.),0.,1.),up=smoothstep(P.y+8.,P.y-6.-90.*(1.-F),p.y);
 float cx=mix(X0,P.x,v),w=mix(W0,mix(W0*.8,5.,F),pow(v,mix(1.,.55,F)));w=max(mix(w,mix(W0*.34,6.,pow(v,.5)),F*F),2.);float x=(p.x-cx)/w;
 // пыль и складки света: полосы вдоль лучей, у каждой своя сила
 float st=.55*n(vec2(x*5.+t*.35,1.5+t*.25))+.45*n(vec2(x*13.-t*.6,7.)),dust=.75+.5*fb(vec2(p.x*.02+t*.3,p.y*.013-t*.5));
 float prof=exp(-x*x*1.7),core=exp(-x*x*9.)*smoothstep(.45,1.,F);float gain=mix(.5,clamp(46./w,.7,3.6),F),low=1.-smoothstep(.55,1.,v)*(1.-F);
 float I=PW*up*(prof*(.35+.95*st)*dust*gain*low+core*2.4);vec3 c=vec3(1.,.8,.42)*I+vec3(.5,.5,.42)*core*PW*up*1.6;
 // удар: свет растёкся по листу вокруг кубика
 float r=length((p-P)*vec2(1.,1.35));c+=HIT.x*(vec3(1.,.82,.45)*exp(-r/34.)*1.1+vec3(1.,.72,.35)*exp(-r/120.)*.4);
 // преломление: из кубика свет выходит узкими пучками, по краям пучка расходится в цвета
 for(int i=0;i<8;i++){vec4 b=B[i];if(b.w<.01)continue;float u,k=ln(p,P,b.xy,u);if(u<0.||u>b.z)continue;float ww=2.6+5.*u;vec2 side=normalize(vec2(b.y-P.y,P.x-b.x));float sg=dot(p-P,side)/ww;float g=b.w*(1.1-.35*u);c+=g*(vec3(1.,.93,.75)*exp(-k*k/(ww*ww)*2.)+vec3(1.,.35,.2)*exp(-(sg-1.1)*(sg-1.1)*2.4)*.55+vec3(.25,.5,1.)*exp(-(sg+1.1)*(sg+1.1)*2.4)*.6);}
 c=1.-exp(-c*1.25);float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(c,al*.55);}`;
