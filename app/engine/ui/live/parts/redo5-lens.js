// ЧЕШУЯ ВИДЕОКАРТОЙ: выпуклая шкура из настоящих чешуй внахлёст, у каждой свой киль, край и тень на соседней.
// Приём тот же, что в redo2-lens.js: код описывает вещество, свет и блики считает карта. Сцена: feats-hurt.js.

// ---------- C середина, RAD полуширина и полувысота (к краю чешуя мельчает и уходит под лист), Z шаг чешуи; ON сколько поднялось (от середины к краю), OFF сколько легло обратно;
// H куда бьют, HEAT жар там, PRESS как сильно вдавило; CD CM CL цвета стихии ----------
export const SCALES = `uniform vec2 C; uniform vec2 RAD; uniform float Z; uniform float ON; uniform float OFF; uniform vec2 H; uniform float HEAT; uniform float PRESS; uniform float t; uniform vec3 CD; uniform vec3 CM; uniform vec3 CL;
vec4 look(vec2 p){vec2 q=(p-C)/RAD;float r=length(q);if(r>1.25)return vec4(0.);vec2 u=(p-C)/Z;
 float row=floor(u.y/.56),sh=0.;vec4 o=vec4(0.);
 for(int i=0;i<4;i++){float j=row-2.+float(i),off=mod(j,2.)*.5;
  for(int k=0;k<3;k++){float cx=floor(u.x-off+.5)+float(k)-1.+off;vec2 c=vec2(cx,j*.56),w=c*Z;float d=length(w/RAD),rough=h(c+7.)*.16;
   float up=smoothstep(0.,.22,ON*1.3-d-rough)*(1.-smoothstep(0.,.25,OFF*1.35-(1.-d)-rough));up*=1.-smoothstep(.5,1.,d+rough*.6);if(up<.03)continue;
   float hd=length(w+C-H),near=exp(-hd*hd/(Z*Z*5.)),lift=(1.-up)*1.1-.5*near*PRESS+.34*exp(-pow(hd/Z-3.6,2.)*.5)*PRESS;
   vec2 v=(u-c)/(.45+.55*up);v.y/=1.18+.18*lift;float a=abs(v.x),e=max(v.y,0.),wd=.58*sqrt(max(0.,1.-e*e*.9-.12*e));float D=v.y<0.?(length(vec2(a/.58,v.y/.62))-1.)*.5:max(a-wd,v.y-1.02);
   if(D>0.){sh=max(sh,(1.-smoothstep(0.,.17+.1*lift,D))*up*step(o.a,.0));continue;}if(o.a>0.)continue;
   float x=v.x/max(wd,.05),keel=exp(-a*a*90.);vec3 N=normalize(vec3(x*.62+sign(v.x)*keel*.55+q.x*.8,-.12+v.y*.42+lift*.8+q.y*.8,.95));
   float g=n(v*vec2(26.,7.)+c*9.)*.5+n(v*60.+c)*.3,dif=max(dot(N,normalize(vec3(-.5,-.72,.62))),0.),sp=pow(max(dot(reflect(vec3(0.,0.,-1.),N),normalize(vec3(-.42,-.66,.62))),0.),14.),rim=smoothstep(-.13,-.01,D);
   vec3 B=mix(vec3(.12,.12,.15),CD*.9+vec3(.03),.62)*(.75+.5*g)+CM*.13*h(c);B=mix(B,CM*.42+vec3(.05),.35*smoothstep(.2,1.,v.y));
   vec3 col=B*(vec3(.42,.42,.52)+vec3(1.9,1.75,1.5)*dif)+sp*(.75*CL+.3)*(.6+.6*g)+rim*(.2*CL+.05)*(.4+dif);
   float ht=HEAT*exp(-hd*hd/(Z*Z*9.)),edge=max(rim*1.1,.75*smoothstep(.15,1.,v.y))+.35*g;
   col=mix(col,mix(CM,CL,clamp(ht*edge*1.1,0.,1.))*(.35+1.05*ht),clamp(ht*(.35+edge),0.,1.));col*=1.-.62*sh;
   float al=smoothstep(0.,.035,-D)*smoothstep(0.,.4,up);o=vec4(clamp(col,0.,1.)*al,al);}}
 float s=.6*sh*(1.-o.a)*step(r,1.1);return vec4(o.rgb,max(o.a,s));}`;
