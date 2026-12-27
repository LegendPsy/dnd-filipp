// ПРОГРАММЫ ВИДЕОКАРТЫ для долины на главной. Что и зачем: land.js. Здесь только расчёт цвета точек.
//
// Точка экрана p идёт от левого верхнего угла. Глаз стоит на берегу, на высоте EYE над водой, и смотрит вдоль долины; HOR — где на
// экране горизонт, FOC — сколько точек экрана в единице на расстоянии единицы. x вправо, y вверх, z вдаль.

export const HEAD = `precision highp float; precision highp int;
uniform vec2 R; uniform float Q; uniform float HOR; uniform float FOC; uniform vec3 CAMP; uniform vec2 SEED;
const float EYE=3.2; const float FAR=420.;
const vec3 MOONDIR=vec3(-.63,.60,-.49);
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float fb3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec3 ray(vec2 p){return normalize(vec3((p.x-R.x*.5)/FOC,(HOR-p.y)/FOC,1.));}
vec3 pack(float t){float v=clamp(t/FAR,0.,.99999);vec3 e=fract(v*vec3(1.,255.,65025.));e.xy-=e.yz/255.;return e;}
float unpack(vec3 c){return dot(c,vec3(1.,1./255.,1./65025.))*FAR;}
`;

/** Земля: берег, мыс с костром, лес конусами, горы с промоинами. low — без мелочи, для теней и света. */
export const GROUND = `
vec3 nd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=h(i),b=h(i+vec2(1,0)),c=h(i+vec2(0,1)),e=h(i+vec2(1,1));return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
// гребни: где шум переламывается, там хребет, и у его боков своя мелочь только на высоком
float ridge(vec2 p,float oct){float a=0.,b=.56,w=1.;vec2 d=vec2(0.);for(int i=0;i<9;i++){if(float(i)>=oct)break;vec3 v=nd(p);float s=1.-abs(2.*v.x-1.);d+=v.yz*b;s=s*s*w;w=clamp(s*1.9,0.,1.);a+=s*b/(1.+.35*dot(d,d));b*=.47;p=mat2(1.6,1.2,-1.2,1.6)*p+2.3;}return a;}
// сколько шагов от воды: внутри озера меньше нуля
float shore(vec2 p){vec2 c=(p-vec2(1.,37.))/vec2(46.,32.);float e=(length(c)-1.)*30.+9.*(fb3(p*.055+3.)-.48)*smoothstep(4.,24.,p.y)+1.5*(n(p*vec2(.7,1.2))-.5);
 vec2 m=(p-CAMP.xz-vec2(-6.5,.8))/vec2(9.5,3.1);float cape=(1.-length(m+.12*(fb3(p*.4)-.5)))*4.2;return max(e,cape);}
float woods(vec2 p,float s,float y){return smoothstep(.40,.52,n(p*.052+11.)+.35*(n(p*.21)-.5)+.12*smoothstep(3.,14.,s))*smoothstep(1.4,3.,s)*smoothstep(27.,17.,y)*smoothstep(29.,33.,p.y);}
float spruce(vec2 p,float w,out float id){id=0.;if(w<.02)return 0.;p/=1.15;vec2 i=floor(p),f=fract(p);float b=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),c=i+g;float r=h(c+5.3);if(r>w*1.05)continue;vec2 o=g+.5+.36*(vec2(h(c),h(c+71.3))*2.-1.)-f;float k=1.7+2.1*h(c+9.7),d=length(o);float v=k*(1.-d/(.30+.10*k));if(v>b){b=v;id=h(c+3.1);}}return b;}
// палатка у костра: двускатная, чуть повёрнута; камни вокруг огня
float tent(vec2 p){p-=CAMP.xz+vec2(-2.75,.9);p=mat2(.93,.36,-.36,.93)*p;float a=1.32-abs(p.x)*1.30-.10*p.y*p.y*step(abs(p.y),1.);return abs(p.y)<1.15?a:0.;}
float hearth(vec2 p){p-=CAMP.xz;float r=length(p);return .24*smoothstep(.26,.10,abs(r-.86))*smoothstep(.30,.55,n(vec2(atan(p.y,p.x)*3.2+20.,3.)));}
// ПИК СЛЕВА. Острый рог, который выточили льды: четыре грани сходятся в вершину, между ними рёбра, по граням идут жёлобы. g: 0 на вершине, 1 у подножия.
float horn(vec2 p,float oct,out float g){vec2 c=CAMP.x<-8.?vec2(-128.,150.):vec2(-47.,160.);p-=c;g=9.;if(dot(p,p)>22000.)return 0.;
 vec2 w=p+7.*(vec2(n(p*.045+2.),n(p*.045+9.))-.5)*smoothstep(0.,16.,length(p)),f=vec2(.86,-.51);float m=dot(w,f),a=dot(w,vec2(-.80,-.60));
 if(a>m){m=a;f=vec2(-.80,-.60);}a=dot(w,vec2(.55,.83));if(a>m){m=a;f=vec2(.55,.83);}a=dot(w,vec2(-.62,.78));if(a>m){m=a;f=vec2(-.62,.78);}
 g=m/54.;float u=max(1.-g,0.),x=dot(w,vec2(f.y,-f.x));
 // жёлоб бежит вниз по грани и книзу расходится; мелкие жёлобы внутри крупных
 float cut=0.,k=.5,v=.085;for(int i=0;i<5;i++){if(float(i)>=oct-1.)break;cut+=k*(1.-abs(2.*n(vec2(x*v+f.x*9.+float(i)*3.7,m*v*.16+f.y*5.))-1.));k*=.52;v*=2.1;}
 return 62.*(.42*u+.58*u*u)+(13.*(cut-.55)+5.*(ridge(p*.04+4.,min(oct,4.))-.45))*smoothstep(0.,.18,g)*smoothstep(0.,.35,u);}
float land(vec2 p,float oct){float s=shore(p),y;if(s<0.)return max(s*.35,-2.);
 y=.12*s+.5*smoothstep(0.,3.,s)*n(p*.35)+smoothstep(.1,1.2,s)*(.30*fb3(p*1.3)+.34*smoothstep(.62,.86,n(p*1.15+4.))*smoothstep(40.,24.,p.y))+1.6*smoothstep(4.,30.,s)*fb3(p*.09);
 float far=smoothstep(14.,120.,s)*smoothstep(26.,95.,p.y+abs(p.x)*.45);
 if(far>.001){float g,hy=horn(p,oct,g),v=smoothstep(0.,62.,abs(p.x-13.-.05*p.y));float m=ridge(p*.0125+SEED,oct)*mix(.42,1.,smoothstep(.5,1.9,g));y+=far*(3.+hy+(13.+27.*v)*pow(m,1.25)+smoothstep(140.,250.,p.y)*(8.+44.*m));}return y;}
float top(vec2 p,out float tree){float y=land(p,7.);if(p.y<32.){float c=tent(p);y=c>0.?max(y,CAMP.y-.12+c):y+hearth(p);}float s=shore(p),w=s>1.?woods(p,s,y):0.,id;tree=spruce(p,w,id);return y+tree;}
`;

/** Как далеко земля по каждому лучу. Канал A: 1 земля, .5 вода, 0 небо. MIRR — луч, отражённый водой. */
export const DEPTH = GROUND + `uniform float MIRR;
vec4 look(vec2 p){vec3 d=ray(p),o=vec3(0.,EYE,0.);float w=d.y<-.0004?-EYE/d.y:1e6;
 if(MIRR>.5){if(w>FAR)return vec4(0.);o+=d*w;d.y=-d.y;o.y+=.02;}
 float t=MIRR>.5?.3:2.2,k,py=0.,ph=0.,pt=t;bool hit=false;
 for(int i=0;i<230;i++){vec3 q=o+d*t;if(q.y>86.||t>FAR)break;float y=top(q.xz,k);float e=q.y-y;if(e<.0012*t){hit=true;break;}pt=t;t+=clamp(e*.42,.012+.0011*t,2.+.02*t);}
 if(hit){float a=pt,b=t;for(int i=0;i<6;i++){float m=.5*(a+b);vec3 q=o+d*m;if(q.y<top(q.xz,k))b=m;else a=m;}t=b;}
 if(MIRR<.5&&w<t&&w<FAR)return vec4(pack(w),.5);
 return hit?vec4(pack(t),1.):vec4(pack(FAR*.999),0.);}`;

/** Свет на земле. PART 0: прямой лунный (rgb) и свет костра (a). PART 1: небесный (rgb), есть ли тут земля (a). На воде лежит её отражение. */
export const LIGHT = GROUND + `uniform sampler2D DT; uniform sampler2D MT; uniform float PART;
vec4 look(vec2 p){vec2 uv=vec2(p.x/R.x,1.-p.y/R.y);vec4 D=texture2D(DT,uv);vec3 d=ray(p),o=vec3(0.,EYE,0.);float t=unpack(D.rgb),far=t;if(D.a<.25)return vec4(0.);
 if(D.a<.75){o+=d*t;d.y=-d.y;vec4 M=texture2D(MT,uv);if(M.a<.5)return vec4(0.);t=unpack(M.rgb);far+=t;}
 vec3 q=o+d*t;float k,id,e=.02+.0016*far;float y=top(q.xz,k);vec3 N;
 {float a,b;float hx=top(q.xz+vec2(e,0.),a)-top(q.xz-vec2(e,0.),b),hz=top(q.xz+vec2(0.,e),a)-top(q.xz-vec2(0.,e),b);N=normalize(vec3(-hx,2.*e,-hz));}
 float s=shore(q.xz),g=land(q.xz,5.),w=woods(q.xz,s,g);spruce(q.xz,w,id);float tree=smoothstep(.1,.35,k);
 // порода, трава у воды, снег на пологом
 vec3 C=mix(vec3(.115,.115,.125),vec3(.21,.20,.20),fb(q.xz*.3+q.y*.6));C=mix(C,vec3(.10,.13,.07),smoothstep(.7,.9,N.y)*smoothstep(20.,8.,q.y));C=mix(C,vec3(.24,.22,.18),smoothstep(1.,.1,s)*.7);
 float sn=smoothstep(17.,31.,q.y+9.*(fb(q.xz*.12)-.5))*smoothstep(.36,.60,N.y+.06*(n(q.xz*.8)-.5));C=mix(C,vec3(.80,.86,.95),sn*(1.-tree));
 C=mix(C,mix(vec3(.022,.045,.035),vec3(.055,.085,.05),id)*(.55+.6*clamp(k/2.6,0.,1.)),tree);C=mix(C,vec3(.55,.62,.70),tree*smoothstep(13.,24.,q.y)*.35*smoothstep(.3,1.,k));
 if(q.z<32.&&tent(q.xz)>.02){C=vec3(.42,.33,.23)*(.8+.25*n(q.xz*vec2(3.,9.)));tree=0.;}
 vec3 L=normalize(MOONDIR);
 if(PART>.5){float ao=.55+.45*N.y;ao*=mix(1.,.35+.65*clamp(k/2.4,0.,1.),step(.02,w));vec3 c=C*(vec3(.13,.20,.38)*ao+vec3(.06,.07,.12)*max(-N.z,0.));return vec4(sqrt(clamp(c,0.,1.)),1.);}
 float sh=1.,m=.12+.004*far;for(int i=0;i<34;i++){vec3 r=q+N*.05+L*m;if(r.y>88.)break;float u,v=r.y-(m<9.?top(r.xz,u):land(r.xz,6.));sh=min(sh,.5+.5*v/(.035*m+.02));if(sh<0.)break;m+=clamp(v*.7,.08+.02*m,7.);}
 sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
 float dif=max(dot(N,L),0.);vec3 c=C*vec3(1.30,1.50,1.86)*pow(dif,1.25)*sh*2.1+sn*pow(max(dot(N,normalize(L-d)),0.),24.)*sh*.22;
 vec3 f=CAMP+vec3(0.,.55,0.)-q;float fd=dot(f,f);float fire=(max(dot(N,normalize(f)),0.)*.8+.1)*(1./(1.+fd*.24))*smoothstep(420.,40.,fd);fire*=mix(1.,.6,tree);
 return vec4(sqrt(clamp(c,0.,1.)),sqrt(clamp(fire*(.10+1.5*dot(C,vec3(.4)))*(.55+.6*fb(q.xz*2.6)),0.,1.)));}`;

/** Ближние ели по краям: чёрные против неба, с луной на хвое. T: x основания, y основания, рост, зерно. */
export const PINES = `uniform vec4 T[16];
vec4 look(vec2 p){float al=0.,rim=0.,dep=0.;for(int i=0;i<16;i++){vec4 b=T[i];if(b.z<1.)continue;float v=(b.y-p.y)/b.z;if(v<-.02||v>1.)continue;float lean=.012*sin(b.w*9.)*b.z*v*v,x=(p.x-b.x-lean)/b.z;if(abs(x)>.24)continue;
  float N=13.+5.*h(vec2(b.w,2.)),sd=x<0.?0.:7.;
  // ярусы веток: каждая лапа свисает и к концу редеет
  float drop=abs(x)*(.55+.5*(1.-v)),tv=(v+drop)*N*(1.+.35*v)+.5*sd/7.+.35*n(vec2(v*31.,b.w*7.+sd));float s=fract(tv),id=floor(tv);
  float w=.205*pow(max(1.-v,0.),.86)*(.62+.55*h(vec2(id,b.w*13.+sd)));w*=smoothstep(-.03,.10,v)*.35+.65;
  float lap=w*(1.-s*.78)+.004;float nd=(n(vec2(p.x*1.15+b.w*50.,p.y*.55))-.5)*.034+(n(p*2.1+b.w*9.)-.5)*.02;
  float a=smoothstep(.006,-.006,abs(x)-lap-nd*smoothstep(0.,.03,abs(x)))*smoothstep(1.,.985,v);a=max(a,smoothstep(.0045,.0025,abs(x)-.006*(1.-v))*step(v,.995));
  float light=smoothstep(.0,.9,s)*smoothstep(.12,-.16,x/max(w,.01)*.2+.0)*smoothstep(.2,.7,n(p*1.4+b.w))*smoothstep(w*.25,w,abs(x));
  rim=mix(rim,light,a);dep=mix(dep,h(vec2(b.w,4.)),a);al=max(al,a);}
 vec3 c=mix(vec3(.006,.010,.018),vec3(.012,.020,.032),dep)+vec3(.10,.16,.26)*rim*.62;return vec4(sqrt(c)*al,al);}`;

/** Небо, облака, луна, созвездия, падающая звезда, пламя и искры: общее у построенной долины и у картинки (paint.js). */
export const AIR = `uniform sampler2D K0; uniform sampler2D K1;
uniform float t; uniform float W; uniform float GUST; uniform float WAKE; uniform float FIRE; uniform float SPIN; uniform vec2 KA; uniform vec2 KI; uniform vec3 KC0; uniform vec3 KC1; uniform vec4 KP;
uniform vec3 MOON; uniform vec2 PHASE; uniform vec4 RING[4]; uniform vec3 STAR; uniform vec2 STARV; uniform float LAND; uniform vec4 DUSK; uniform vec2 CLR;
vec2 turn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
#define POLE vec2(KP.x,-.36)
float cell(vec2 q,float g,float few,float px,float tw){vec2 v=q*g,i=floor(v),f=fract(v);float r=h(i+17.);if(r>few)return 0.;vec2 c=.2+.6*vec2(h(i),h(i+31.));float b=h(i+53.);b=.16+.84*b*b*b*b;float d=length(f-c)/g*FOC;float s=.62+.75*b;
 b*=1.-tw*n(vec2(t*2.2+r*90.,r*400.));return b*(exp(-d*d/(s*s))+.10*b*exp(-d*.55));}
vec3 sign(sampler2D T,float a,float I,vec3 C,vec2 q){if(I<.004)return vec3(0.);vec2 v=turn(q-POLE,-a)+POLE-KP.xy;v/=KP.z;if(abs(v.x)>.5||abs(v.y)>.5)return vec3(0.);vec4 s=texture2D(T,v+.5);return s.rgb*I*(.86+.24*n(v*9.+vec2(t*.9,-t*.6)));}
// ветреные облака лежат плоским слоем высоко над долиной
float cloud(vec2 q){float y=max(q.y,.0)+.16;vec2 v=vec2(q.x/y*.62,.42/y)+vec2(W*.020,-W*.006);float c=fb(v*1.35+3.)+.32*(fb3(v*4.3-W*.01)-.5);return smoothstep(.50,.86,c)*smoothstep(.0,.10,q.y);}
vec3 sky(vec2 q,float soft){float y=max(q.y,0.);
 vec3 c=mix(vec3(.030,.066,.128),vec3(.008,.017,.052),smoothstep(0.,.42,y));c=mix(c,vec3(.006,.010,.032),smoothstep(.35,.95,y));
 c+=vec3(.075,.12,.17)*exp(-y*9.)*(.55+.45*exp(-pow((q.x-.05)*2.2,2.)));
 vec2 v=turn(q-POLE,-SPIN);float ext=smoothstep(.0,.16,y),px=FOC;
 float band=dot(v,normalize(vec2(.62,.78)))-.78;float mw=exp(-band*band*17.);if(mw>.02){float f=fb(v*3.1+5.),g=fb3(v*8.+f*2.);float dark=smoothstep(.42,.66,fb(v*4.6+21.+f))*exp(-band*band*70.);c+=mix(vec3(.050,.066,.128),vec3(.125,.098,.135),g)*mw*(.18+1.35*f*g)*(1.-.75*dark)*ext*1.25;}
 float cl=cloud(q);cl*=1.-CLR.y*exp(-dot(q-vec2(CLR.x,.45),q-vec2(CLR.x,.45))*7.);
 float st=0.;if(soft<.5){st=cell(v,15.,.62,px,.30+.4*(1.-ext))*1.35+cell(v+3.7,31.,.55,px,.35)*.62+cell(v+9.1,58.,.42+.4*mw,px,.2)*.30;}
 else st=cell(v,15.,.62,px,.3)*.8;
 c+=st*mix(vec3(.72,.82,1.),vec3(1.,.90,.78),step(.72,h(floor(v*15.))))*ext*(1.-.92*cl);
 vec3 k=sign(K0,SPIN-KA.x,KI.x,KC0,q)+sign(K1,SPIN-KA.y,KI.y,KC1,q);
 vec2 kc=POLE+turn(KP.xy-POLE,SPIN-KA.x),kd=POLE+turn(KP.xy-POLE,SPIN-KA.y);vec3 kg=KC0*KI.x*exp(-dot(q-kc,q-kc)/(KP.z*KP.z)*5.)+KC1*KI.y*exp(-dot(q-kd,q-kd)/(KP.z*KP.z)*5.);
 c+=k*1.0*(1.-.72*cl)+kg*.045;
 // луна: шар, освещённый с той же стороны, что сегодня за окном
 vec2 m=(q-MOON.xy)/MOON.z;float md=length(m),I=.35+.65*PHASE.x;
 if(md<1.1){vec3 N=vec3(m,sqrt(max(1.-md*md,0.)));float lit=smoothstep(-.06,.22,dot(N,vec3(PHASE.y*sqrt(max(1.-pow(2.*PHASE.x-1.,2.),0.)),.12,2.*PHASE.x-1.)));float sea=smoothstep(.42,.60,fb(m*1.7+vec2(4.2,8.1)));vec3 mc=mix(vec3(1.,.97,.88),vec3(.66,.68,.70),sea*.75)*(.86+.22*fb(m*7.));float e=smoothstep(1.03,.96,md);c=mix(c,mc*(lit*1.25+.035)*(1.-.62*cl)+c*.25,e);}
 c+=vec3(.36,.46,.62)*I*(exp(-max(md-1.,0.)*.55)*.17+exp(-md*.13)*.10)*(1.-.35*cl);
 // облако: светлее к луне, край просвечивает
 float near=exp(-md*.16);c=mix(c,vec3(.030,.050,.090)+vec3(.30,.36,.46)*I*near*(1.-.55*cl)+kg*.16,cl*.72);
 // падающая звезда: быстрая голова и гаснущий след
 if(STAR.z>.0){vec2 a=q-STAR.xy,u=normalize(STARV);float al=dot(a,-u),ac=abs(dot(a,vec2(u.y,-u.x)))*FOC;if(al>-.01){float L=.24*min(1.,STAR.z*2.);c+=vec3(.85,.93,1.)*STAR.z*(exp(-ac*ac*(.5+al*14.))*exp(-al/L*3.2)*step(0.,al)*1.1+.9*exp(-(ac*ac+al*al*FOC*FOC)*.12));}}
 return c;}
vec3 flame(vec2 p,vec2 b,float H,float A){vec2 v=(p-b)/H;v.y=-v.y;if(abs(v.x)>1.5||v.y<-.3||v.y>2.6)return vec3(0.);
 float y=clamp(v.y,0.,1.5);v.x-=(GUST*.42+.10*(n(vec2(t*1.7,3.))-.5))*y*y;float w1=n(vec2(v.x*2.4,v.y*1.9-t*3.4)),w2=n(vec2(v.x*5.3+7.,v.y*3.4-t*5.2));
 float r=abs(v.x+(w1-.5)*.42*y)/(.40*(1.-y*.62)+.02);float body=(1.-r*r)*max(1.25-y*(1.+.5*w1),0.)-max(w2-.2,0.)*.62*y-smoothstep(1.,1.4,y);
 float a=smoothstep(.0,.55,body)*smoothstep(-.10,.05,v.y)*smoothstep(1.5,1.1,v.y);vec3 c=mix(vec3(.95,.20,.03),vec3(1.,.60,.16),smoothstep(.1,.6,body));c=mix(c,vec3(1.,.90,.58),smoothstep(.5,1.05,body));
 return c*a*1.45*A;}
vec3 sparks(vec2 p,vec2 b,float H,float A){vec3 c=vec3(0.);for(int i=0;i<7;i++){float f=float(i),T=1.7+1.6*h(vec2(f,3.)),k=t/T+h(vec2(f,9.)),u=fract(k),s=floor(k);float r=h(vec2(f,s));if(r>.30+.6*GUST+.25*A)continue;vec2 v=vec2((h(vec2(s,f+20.))-.5)*.5+(GUST*1.7+.15)*u*u+.16*sin(u*9.+f*2.)*u,-(.55+3.2*u*(1.-.25*u)));float d=length(p-b-v*H);c+=vec3(1.,.52,.16)*(1.-u)*exp(-d*d*.9)*1.3;}return c*A;}
`;

/**
 * Каждый кадр. Земля и её отражение уже посчитаны, здесь живое: небо, облака, туман, рябь, костёр, свет созвездия.
 * W — сколько прошёл ветер, t — время, GUST — порыв, WAKE — как далеко проснулся мир (0 темно, 1 всё видно), FIRE — сила костра.
 * SPIN — на сколько повёрнуто небо; K0 и K1 — созвездия и на каком повороте каждое стоит в зените; KC — цвет их света.
 */
export const LIVE = AIR + `uniform sampler2D DT; uniform sampler2D MT; uniform sampler2D L0; uniform sampler2D L1; uniform sampler2D PT;
vec4 look(vec2 p){vec2 uv=vec2(p.x/R.x,1.-p.y/R.y);vec4 D=texture2D(DT,uv);vec2 q=vec2((p.x-R.x*.5),(HOR-p.y))/FOC;vec3 d=normalize(vec3(q,1.));
 vec2 cs=vec2(R.x*.5+CAMP.x/CAMP.z*FOC,HOR+(EYE-CAMP.y)/CAMP.z*FOC);float fh=1.25/CAMP.z*FOC*mix(.40,1.,FIRE),mir=HOR+(EYE+CAMP.y)/CAMP.z*FOC;
 float flick=FIRE*(.80+.32*n(vec2(t*4.3,1.))+.14*n(vec2(t*11.,5.)));vec3 FC=vec3(1.75,.72,.20)*flick;
 vec3 kc=KC0*KI.x+KC1*KI.y;vec3 c;float dist=FAR,y=60.;float moonI=.35+.65*PHASE.x;
 bool below=q.y<0.;
 if(D.a<.25||LAND<.001){c=sky(vec2(q.x,abs(q.y)),0.);if(below)c*=.25;}
 float edge=0.;
 if(D.a>=.25&&D.a<.75){ // вода: зеркало, которое ведёт рябь
  float tw=unpack(D.rgb);dist=tw;y=0.;vec2 w=vec3(d*tw).xz;float nr=1./(1.+tw*.045);
  vec2 f=vec2(n(w*vec2(.9,2.6)+vec2(t*.55,W*.9)),n(w*vec2(1.1,3.1)-vec2(t*.5,-W*.7)+19.))-.5;f+=.45*(vec2(n(w*vec2(3.1,7.)+vec2(-t*.9,W*1.6)),n(w*vec2(2.6,8.)+vec2(t*.8,W*1.9)+7.))-.5);
  float calm=smoothstep(.36,.62,fb3(w*vec2(.055,.13)+vec2(W*.05,3.)));float amp=(.22+.9*calm)*(.35+.65*GUST+.25*min(W,1.));vec2 off=f*vec2(.010,.055)*amp*nr;
  float crest=0.;for(int i=0;i<4;i++){vec4 r=RING[i];if(r.w<=0.)continue;vec2 v=w-r.xy;float l=length(v),x=l-r.z;float a=r.w*exp(-x*x*3.2)*sin(x*6.5);off+=v/max(l,.05)*a*vec2(.030,.085)*nr;crest+=a*nr;}
  vec2 u2=uv+vec2(off.x*FOC/R.x,-off.y*FOC/R.y*.9);if(texture2D(DT,u2).a>.75||texture2D(DT,u2).a<.25)u2=uv;vec4 M=texture2D(MT,u2);vec2 qr=vec2(q.x+off.x,-q.y+off.y*1.4);
  vec3 rf;if(M.a<.5)rf=sky(max(qr,vec2(-9.,.001)),1.);else{vec4 a=texture2D(L0,u2),b=texture2D(L1,u2);rf=a.rgb*a.rgb*moonI*WAKE+b.rgb*b.rgb*.75*(.35+.65*WAKE)+a.a*a.a*FC*.8+kc*b.rgb*b.rgb*.5;float mt=unpack(M.rgb)+tw;rf=mix(rf,vec3(.020,.040,.076)*(.4+.6*WAKE),1.-exp(-mt*.0062));}
  vec2 fp=vec2(p.x+off.x*FOC,p.y+off.y*FOC*1.4);rf+=flame(vec2(fp.x,2.*mir-fp.y),vec2(cs.x,mir),fh,flick)*.7;
  // дорожка от костра и луны: каждая волна ловит свет сама
  float gl=pow(clamp(.5+f.y*1.25,0.,1.),5.);rf+=FC*gl*exp(-abs(p.x-cs.x)/(5.+.16*max(p.y-mir,0.)))*exp(-max(p.y-mir,0.)*.017)*.75*step(mir-6.,p.y);
  rf+=vec3(.55,.68,.85)*moonI*WAKE*gl*exp(-pow((q.x-MOON.x)/(.035+.10*-q.y),2.))*.95;
  float fr=.05+.95*pow(1.-clamp(-d.y,0.,1.),5.);fr=mix(fr,1.,.35);c=mix(vec3(.004,.012,.022)+kc*.004,rf,clamp(fr*1.05,0.,1.));c+=vec3(.5,.62,.8)*max(crest,0.)*.22*moonI*WAKE;
 }else if(D.a>=.75){dist=unpack(D.rgb);y=EYE+d.y*dist;vec4 a=texture2D(L0,uv),b=texture2D(L1,uv);vec2 cw=(d*dist).xz;float sh=1.-.62*smoothstep(.46,.72,fb3(cw*.016+vec2(W*.028,-W*.01)));
  c=a.rgb*a.rgb*moonI*sh*WAKE+b.rgb*b.rgb*(.35+.65*WAKE)+a.a*a.a*FC+kc*b.rgb*b.rgb*1.1;}
 if(D.a>=.25&&LAND>.001){ // воздух между глазом и землёй: дымка и туман над водой, его гонит ветер
  vec2 w=(d*dist).xz;float haze=1.-exp(-dist*.0054);vec3 hc=vec3(.028,.056,.104)*(.35+.65*WAKE)+kc*.010;c=mix(c,hc+vec3(.05,.065,.08)*moonI*WAKE*exp(-abs(q.x-MOON.x)*2.4),haze*.80);
  float f=fb3(w*vec2(.040,.075)+vec2(W*.085,W*.02))*.65+fb3(w*vec2(.11,.19)+vec2(W*.13,-W*.03)+9.)*.35;float lay=exp(-max(y,0.)*.30)*(1.-exp(-max(dist-13.,0.)*.045));f=smoothstep(.34,.66,f)*lay;
  vec3 fd=vec3(p.x-cs.x,(p.y-cs.y)*1.6,0.);vec3 fc=vec3(.19,.255,.345)*moonI*(.3+.7*WAKE)+vec3(.02,.03,.05)+kc*.036+FC*.30*exp(-length(fd)/34.);c=mix(c,fc,f*.92);
  // край гор против неба без зубцов
  if(D.a>.75){vec2 e=.5/(R*Q);float cov=texture2D(L1,uv+vec2(0.,1.)*e*2.).a*.5+texture2D(L1,uv+e).a*.5;if(cov<.99&&q.y>0.)c=mix(sky(q,1.),c,.35+.65*cov);}
  if(LAND<1.)c=mix(sky(vec2(q.x,abs(q.y)),1.)*(below?.25:1.),c,LAND);
  vec2 hz=(p-cs)/fh;c+=FC*.055*exp(-dot(hz,hz)*.05)+FC*.13*exp(-dot(hz,hz)*.42);
  c+=flame(p,cs,fh,flick)+sparks(p,cs,fh,FIRE);
 }
 // ближние ели качает тот же ветер: внизу неподвижны
 float up=clamp((R.y*.80-p.y)/(R.y*.55),0.,1.);float sw=(GUST*.8+.25)*up*up*(2.6*sin(t*.9+p.x*.012)+1.1*sin(t*1.7+p.x*.05));vec4 P=texture2D(PT,uv+vec2(-sw/R.x,0.));P.rgb*=P.rgb;c=c*(1.-P.a)+P.rgb*moonI*(.25+.75*WAKE)*1.1;
 // низ уходит в тень берега: на нём стоят кнопки
 float dk=max(smoothstep(DUSK.x,DUSK.y,p.y),.82*smoothstep(DUSK.z,DUSK.w,p.x));c*=1.-.95*dk;
 c=1.-exp(-c*1.75);c=pow(max(c,0.),vec3(.86));c+=(h(p*Q+fract(t)*61.)-.5)/255.;return vec4(c,1.);}`;
