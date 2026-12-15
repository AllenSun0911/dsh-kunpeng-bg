// 北冥 · WebGL 2.0
function mountKun(canvas,{fps=30,manual=false,quality=1,shade=1}={}){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
 if(!gl)throw Error("需要 WebGL 2.0");
 // One persistent ID per bird. Both volume distributions are generated here.
 const tau=Math.PI*2;
 let seed=74010
const R=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
function bez(a,u){
 const r=1-u;
 return [0,1].map(i=>a[i]*r*r*r+3*a[i+2]*r*r*u+3*a[i+4]*r*u*u+a[i+6]*u*u*u);
}
let A=[], B=[], out=A;
function band(n,upper,lower,blur=8,alpha=1,up=1,vp=1,cut=()=>false){
 for(let i=0;i<n;i++){
 let u=R()**up, v=R()**vp;
 let a=bez(upper,u),b=bez(lower,u);
 let x=a[0]+(b[0]-a[0])*v, y=a[1]+(b[1]-a[1])*v;
 if(cut(x,y,v,u))continue;
 out.push([x,y,typeof blur=='function'?blur(u,v):blur,typeof alpha=='function'?alpha(u,v):alpha])
 }}
// A continuous side profile sampled by area. Outer curves meet at the nose.
const high=[[327,303,378,109,760,127,1040,244],[1040,244,1220,319,1356,354,1465,287]]
const low=[[327,303,351,516,721,585,1040,491],[1040,491,1247,430,1352,425,1470,355]]
function curve(h,u){return u<.62?bez(h[0],u/.62):bez(h[1],(u-.62)/.38)}
for (let i=0;i<129940;) {
 let u=R(),v=R(),a=curve(high,u),b=curve(low,u);
 if (R()>(b[1]-a[1])/370)continue;
 let x=a[0]+(b[0]-a[0])*v, y=a[1]+(b[1]-a[1])*v;
 let shade=.87+.31*Math.cos(3.14*v)+.16*u;
 A.push([x,y,6.8,shade]);i++
}
// Two sweeping flukes and one fin
band(8950,[1395,329,1438,279,1395,198,1564,156],[1423,369,1508,330,1484,246,1564,156],6,u=>1.04-.71*u**6,.89,1.21)
band(10980,[1423,314,1521,280,1621,382,1736,307],[1412,377,1535,390,1631,455,1736,307],6,u=>1.02-.66*u**7,.82,1.22)
band(16200,[630,387,810,345,896,539,1118,565],[632,392,736,533,946,620,1118,565],6,(u)=>Math.min(1.09,u*2.4+.11)-.62*u**8,.8,1.1)
seed=37401125;
out=B;
band(3040,[417,270,372,259,333,275,312,297],[417,307,374,277,336,287,312,297],2.2,1.23,.87)
band(11400,[367,278,429,185,523,311,646,326],[367,286,455,311,457,396,620,443],u=>3.+u*3.,1.18,.91)
band(4630,[388,258,466,197,521,253,618,178],[388,266,463,233,556,309,618,178],3.6,u=>1.2-.77*u**5,.84)
const roof=[[459,261,523,279,567,334,618,307],[618,307,841,64,1127,305,1493,151]];
const base=[[437,307,498,360,511,411,596,449],[596,449,896,577,1285,388,1493,151]];
function boundary(s,u){return u<.18?bez(s[0],u/.18):bez(s[1],(u-.18)/.82)}
for(let k=0;k<92800;){
 let u=R(),v=R(),a=boundary(roof,u),b=boundary(base,u);
 if(R()>(b[1]-a[1]+28)/340) continue;
 let x=a[0]+(b[0]-a[0])*v, y=a[1]+(b[1]-a[1])*v;
 B.push([x,y,6.7,1.17-.26*v+.08*Math.cos(v*6.28)]);k++;
}
band(24400,[550,374,778,354,922,551,1130,559],[552,418,694,585,931,621,1130,559],6.7,u=>.96-.56*u**6,.94,1.1)
band(29800,[988,379,1268,236,1517,543,1728,269],[938,471,1232,350,1511,681,1728,269],6.6,u=>1.11-.68*u**7,.94,1.22)

// Attribute w stores density plus four times the anatomical region ID.
for(let i=149870;i<A.length;i++)A[i][3]+=4
for(let i=0;i<B.length;i++){
 const id=i<14440?0:i<19070?4:i<111870?1:i<136270?2:3
 B[i][3]+=id*4
}
seed=6512887;
// Associate continuous lobes before matching local ranks. The upper fluke
// turns into the raised wing, the lower fluke lengthens into the train.
function byX(p,q){return p[0]-q[0]}
function align(a,b){
 if(a.length!==b.length)throw Error("形态分区未配对");
 function order(group){
 group.sort(byX)
 for(let i=0;i<group.length;i+=460){
  let section=group.slice(i,i+460).sort((p,q)=>p[1]-q[1]);
  for(let j=0;j<section.length;j++)group[i+j]=section[j]
 }}
 order(a);order(b);
 return [a,b]
}
let trunk=A.slice(0,129940);
let upper=A.slice(129940,138890), lower=A.slice(138890,149870);
let fin=A.slice(149870);
let train=B.slice(136270);
let main=B.slice(0,111870);
let under=B.slice(111870,136270);
trunk.sort((a,b)=>(b[1]-.00085*(b[0]-775)**2)-(a[1]-.00085*(a[0]-775)**2));
fin=fin.concat(trunk.splice(0,under.length-fin.length));
function rank(p){let [x,y]=p;return y+Math.min(0,x-1140)*.59+Math.max(0,x-1140)*.14+45*Math.sin(x*37+y*49)}
trunk.forEach(p=>p.push(rank(p)));trunk.sort((a,b)=>b[4]-a[4]);trunk.forEach(p=>p.pop());
lower=lower.concat(trunk.splice(0,train.length-lower.length));
let sections=[align(trunk.concat(upper),main),align(lower,train),align(fin,under)];
A=sections.flatMap(pair=>pair[0]);B=sections.flatMap(pair=>pair[1]);
trunk=upper=lower=fin=train=main=under=sections=null;
for(let i=0;i<390;i++){
 let u=R(), trail=i<242
 let x=trail?1485+u*399:138+u*336;
 let y=trail?339+61*Math.sin(u*3.9)+25*Math.sin(u*7.75):347-26*Math.sin(u*3.8)+16*Math.sin(u*7.6);
 y+=(R()-.5)*(12+64*R())
 let s=R()**5*10+1.9;
 A.push([x,y,-s,.88]);B.push([x-32,y+12*Math.sin(6*u+.8)-10,-s,.88])
}
const N=A.length
if(A.length!==B.length)throw Error("粒子数量不匹配")
let data=new Float32Array(N*12);
for(let i=0;i<N;i++)data.set([...A[i],...B[i],R(),R(),R(),R()],12*i)

 A=B=out=null;
 const common=`#version 300 es
 precision highp float;
 uniform float t;
 uniform vec2 size;
 uniform float shade;
 const float TAU=6.28318530718;

`;
 function program(v,f){
 let prog=gl.createProgram();
 for(let [kind,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
 let sh=gl.createShader(kind);gl.shaderSource(sh,common+src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
 gl.attachShader(prog,sh);gl.deleteShader(sh)}
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 return [prog,...['t','size'].map(k=>gl.getUniformLocation(prog,k))]
 }
 const sky=program(` void main(){gl_Position=vec4(float((gl_VertexID<<1)&2)*2.-1.,float(gl_VertexID&2)*2.-1.,0,1);}`,` float hash(vec2 p){
 p.x=mod(p.x,8.);
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
 }
 float valueNoise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float vapor(vec2 p){
 float n=0.,amp=.52;
 for(int i=0;i<5;i++){
 n+=amp*valueNoise(p);p=p*2.+vec2(17.,3.1);amp*=.49;
 }
 return n;
 }
 out vec4 color;
 float bell(float x){return exp(-x*x);}
 void main(){
 vec2 p=gl_FragCoord.xy/size*vec2(2000,-1600)+vec2(-1000,1600);
 float m,f=t/TAU;
 m=smoothstep(.285,.433,f)-smoothstep(.752,.953,f);
 float u=p.y/1600.;
 float x=p.x*.001;
 float air=vapor(vec2(x*1.38-8.*f,u*6.+.42*sin(t)));
 float mist=vapor(vec2(x*2.65-8.*f,u*44.+air*1.3));
 float l=u+.032*x+.041*(air-.5);
 vec3 blue=mix(vec3(.294,.378,.771),vec3(.206,.197,.512),smoothstep(-.12,.53,l));
 vec3 rose=mix(vec3(.974,.777,.757),vec3(.871,.436,.485),smoothstep(-.06,.31,l));
 rose=mix(rose,vec3(.279,.207,.39),smoothstep(.233,.57,l));
 vec3 c=mix(blue,rose,m)+vec3(.06,.085,.114)*(1.-m)*exp(-14.*x*x*.084-56.*(u-.238)*(u-.238));
 c+=vec3(.95,.66,.62)*(.088*(air-.5)+.025*(mist-.5));
 c*=1.-.118*x*x;
 vec3 night=vec3(.025,.032,.091);
 c=mix(c,night,smoothstep(.27,.70,l)*(.65+shade*.3));
 c=mix(c,night,shade*.44*smoothstep(.292,.442,u));
 if(u>.55){
 float depth=smoothstep(.55,.92,u);
 float ripple=valueNoise(vec2(x*17.-24.*f,u*350.+mist*4.+sin(t*4.)));
 float sea=smoothstep(.52,.9,mist*.52+ripple*.48);
 float cloud=vapor(vec2(3.*x-8.*f,14.*u+air*2.));
 float haze=smoothstep(.24,.79,cloud)*(.5+.5*mist);
 c+=mix(vec3(.135,.17,.36)*(.2+sea),vec3(.305,.173,.256)*haze, m)*depth*(.79-.31*x*x);
 }
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.023;
 {float light=exp(-pow(abs((u-.166)*7.3),2.)-1.42*(x+.18)*(x+.18));vec3 start=c;{c*=vec3(.32,.44,.58)+vec3(.30,.32,.29)*light;c+=vec3(.10,.155,.178)*light*(air*.86+mist*.14);}vec3 cool=c;{c=mix(vec3(.046,.045,.136),start,vec3(.42,.38,.51)+vec3(.53,.56,.46)*light);c+=vec3(.20,.098,.063)*light*(air*.86+mist*.14);}c=mix(cool,c,m);}
 color=vec4(c,1.);
 }`);
 const pts=program(`layout(location=0) in vec4 kun;
layout(location=1) in vec4 peng;
layout(location=2) in vec4 r;
out float wing;
out float alpha;
out vec3 pigment;
void main(){
 // The two reference poses occur at 0 and 13.75 seconds.
 float f=t/TAU;
 float m=smoothstep(.22875,.49,f)-smoothstep(.722,.984,f);
 // Preserve each matched pair through the full transition.
 float morph=4.*m*(1.-m);
 float glide=1.-smoothstep(.04,.95,morph)*.76;

 float h=t-TAU*(330./576.);
 float clock=t+m*TAU*(246./576.);

 // Restore each joint identifier packed into the density attribute.
 float kID=floor(kun.w*.25), pID=floor(peng.w*.25);
 vec4 k=kun, e=peng;
 k.w-=4.*kID;e.w-=4.*pID;
 // Long caudal undulation runs along the spine and pitches the flukes.
 float b=smoothstep(620.,1510.,k.x);
 float d=(1650.-k.x)*.00365;
 float sway=(cos(d)-cos(4.*t+d))*glide;
 k.y+=10.*sin(t*2.)+(6.+48.*b)*sway+9.*sin(3.*t)*b;
 k.x+=-43.*sin(t*2.)+b*19.*sin(4.*t);
 if(kID==1.)k.y+=16.*sin(4.*t)*smoothstep(669.,1080.,k.x);
 // The upper and lower wings fold out of phase. Tips lag behind the shoulders.
 float span=smoothstep(633.,1510.,e.x);
 float chord=1.-smoothstep(249.,445.,e.y);
 float stroke=5.*h;
 float beat=1.-cos(stroke+.93*(1.-span));
 float base=1.-cos(.93*(1.-span));
 float flex=(beat-base)*glide;
 if(pID==1.){
   e.y+=span*chord*71.*flex;
   e.x-=span*chord*31.*flex;
 }else if(pID==2.){
   float reach=smoothstep(571.,1140.,e.x)*smoothstep(395.,554.,e.y);
   e.y-=glide*reach*52.*(1.-cos(stroke));
   e.x+=glide*reach*39.*(1.-cos(stroke));
 }else if(pID==3.){
   float tail=smoothstep(1060.,1720.,e.x);
   float q=(e.x-1190.)*.006;
   e.y+=glide*tail*41.*(sin(4.*h-q)+sin(q));
   e.x-=glide*tail*20.*(1.-cos(4.*h));
 }else if(pID==4.){
   e.y+=9.*sin(7.*h)*smoothstep(428.,620.,e.x);
 }
 e.y+=10.*sin(2.*h)-13.*sin(5.*h)+.012*(e.x-860.)*sin(h*3.);
 e.x-=42.*sin(h*2.);
 // Match equal longitudinal ranks and relative heights within each strip.
 // The shoulder begins opening first. Tail and crest follow without a gap.
 float x=(kun.x+peng.x)*.5;
 float delay=.058*sin((x-535.)*.0046);
 float blend=m+morph*delay;
 vec4 a=mix(k,e,blend);
 vec2 p=a.xy+vec2(-12.,13.);
 // Keep the silhouette continuous and quiet during the turn.
 float freedom=.77-.49*morph;
 float mobility=mix(1.,smoothstep(370.,733.,a.x)*.72+.28,m);
 p+=mobility*freedom*vec2(12.*(cos(4.*clock+TAU*r.x)-cos(TAU*r.x)),
                             6.*(sin(6.*clock+TAU*r.y)-sin(TAU*r.y)));
 float z=r.z;
 float F=p.x*.013+z*1.3+2.*sin(3.*clock);
 float L=p.y*.024+sin(F);
 p+=vec2(4.3*sin(L+F)+3.*cos(F*1.8),3.*cos(L)+3.*sin(F+L/3.))*min(a.z*.12,1.);
 float angle=TAU*r.x+2.*clock;
 float stray=pow(r.w,10.);
 float fuzz=a.z*(.17+r.y)*(.62+stray*5.)*(1.-.32*morph);
 p+=vec2(1.55*cos(angle),sin(angle))*fuzz;
 float weight=1.;
 {
  float u=p.x*.001;
  float y=p.y;
  float w=sin(u*9.+p.y*.009+r.z*.62);
  float stream=y-417.-47.*(u-.82)-44.*sin(u*4.7+.28)+w*12.;
  float valley=exp(-pow(abs((u-.882)*1.96),2.));
  float shadow=smoothstep(-114.,198.,stream);
  float veil=exp(-.000075*stream*stream)*valley;
  weight=(1.06-.43*veil-.47*shadow)*(.91+.10*w);
  weight*=1.+m*(-.23*smoothstep(1190.,1550.,p.x)+.12*smoothstep(420.,535.,y));
  float lose=pow(r.w,5.)*(.5+veil+.85*shadow);
  lose*=(1.-.47*morph)*mix(1.,smoothstep(360.,560.,p.x),m);
  p+=lose*vec2((r.y-.33)*143.,(r.z-.57)*47.+w*15.);
  p.y+=w*3.+sin(p.x*.016+z+sin(y*.022))*2.3;
 }
 float dist=pow(z,9.);
 wing=sin(37.*r.w+r.y*TAU+(64.+floor(r.z*39.))*t-m*TAU*fract((64.+floor(r.z*39.))*(330./576.)));
 float radius=(2.55+dist*5.2)*min(1.,.61+a.z*.057);

 if(a.z<0.){
  p=mix(kun.xy,peng.xy,m)+vec2(-12,13);
  p.x-=56.*mix(sin(2.*t),sin(2.*h),m)+14.*sin(4.*clock)*r.z;
  p.y+=22.*(sin(clock*3.+p.x*.009)-sin(p.x*.009))+12.*sin(4.*clock+TAU*r.y)-12.*sin(TAU*r.y);
  radius=-a.z;
  weight=.88;
 }

 float px=radius*size.x/2000.;
 gl_PointSize=max(px,1.6);
 alpha=weight*min(.98,(.77+.13*wing+.07*r.y)*a.w)*pow(px/gl_PointSize,2.);
 pigment=mix(vec3(.008,.010,.054),mix(vec3(.095,.079,.208),vec3(.17,.08,.16),m),r.y*r.y*.79);
 gl_Position=vec4(p/vec2(1000.,-800.)+vec2(-1,1),0.,1.);
}`,` in float wing;
 in float alpha;
 in vec3 pigment;
 out vec4 color;
 void main(){
 vec2 p=gl_PointCoord*2.-1.;
 p.y=1.63*(p.y-.67*wing*abs(p.x)+.18*sin(3.14*abs(p.x)));
 float cover=1.-smoothstep(.12,1.,dot(p,p));
 color=vec4(pigment,alpha*cover);
 }`);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,16*i)}
 const total=data.length/12;data=null;
 function render(seconds){
 gl.viewport(0,0,canvas.width,canvas.height);
 for(let [prog,time,sz] of [sky,pts]){
 gl.useProgram(prog);gl.uniform1f(gl.getUniformLocation(prog,"shade"),shade);gl.uniform1f(time,seconds%24*tau/24);gl.uniform2f(sz,canvas.width,canvas.height);
 if(prog===sky[0]){gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3)}
 else{gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,total)}
 }}
 let id,last=-Infinity,sec=0,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function loop(now){
 if(!document.hidden&&now-last>=1000/fps-.6){if(isFinite(last))sec=(sec+(now-last)/1000)%24;render(sec);last=now}
 if(!document.hidden&&!reduce.matches)id=requestAnimationFrame(loop)}
 function restart(){cancelAnimationFrame(id);last=-Infinity;loop(performance.now())}
 function resize(){
 let scale=Math.min(1,Math.max(canvas.clientWidth/2000,canvas.clientHeight/1600)*devicePixelRatio*quality);
 let unit=Math.max(80,Math.round(400*scale));canvas.width=unit*5;canvas.height=unit*4;restart()}
 let ro=new ResizeObserver(resize);
 if(!manual){document.addEventListener("visibilitychange",restart);ro.observe(canvas);reduce.addEventListener('change',restart);resize()}
 return {render,setShade(v){shade=Math.max(0,Math.min(1,v));if(!manual)restart()},destroy(){cancelAnimationFrame(id);ro.disconnect();document.removeEventListener("visibilitychange",restart);reduce.removeEventListener('change',restart);gl.deleteBuffer(buf);gl.deleteProgram(sky[0]);gl.deleteProgram(pts[0])}}
}
