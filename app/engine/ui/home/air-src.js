// ПРОГРАММЫ ВИДЕОКАРТЫ: небо, облака, луна, созвездия, падающая звезда, пламя и искры. Кто ими рисует: paint.js.
//
// Точка экрана p идёт от левого верхнего угла. HOR: где на экране горизонт, FOC: сколько точек экрана в единице на расстоянии
// единицы. x вправо, y вверх, z вдаль. W: сколько прошёл ветер, t: время, GUST: порыв.

export const HEAD = `precision highp float; precision highp int;
uniform vec2 R; uniform float Q; uniform float HOR; uniform float FOC;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float fb3(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
`;

/** Небо, облака, луна, созвездия, падающая звезда, пламя и искры. */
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
