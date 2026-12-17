/**
 * Browser half of the DSH input-backdrop bundle.
 *
 * The supplied Beiming24 v7 WebGL piece is mounted as the backdrop of the
 * whole conversation main panel — the area that holds the header, the message
 * stream and the composer (input + output). The panel's own children stay
 * untouched and paint above the layer; the panel surface is made transparent
 * so the live scene shows through.
 *
 * The renderer is copied verbatim from the supplied `kun.js` (build step);
 * only the mount/teardown wiring below is ours.
 */
/* The registered module id MUST equal this package's name: the DSH client
   module loader keys its factory table by the id passed here and treats any
   other id as "loaded without registering <package>" (the client half then
   never mounts). build.mjs fills this from package.json's `name`. */
window.__ModuleLoader__.load({
  id: "dsh-kunpeng-bg",
  factory(require) {
    'use strict'

    /* ── 北冥 · 暮色双相 (Beiming24 v7) — verbatim renderer ─────────── */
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
    /* ── end of supplied renderer ──────────────────────────────────── */

    const ATTR = 'data-dsh-ib-main'
    const STYLE_ID = 'dsh-input-bg-style'
    const LAYER_CLASS = 'dsh-ib-layer'
    const CANVAS_CLASS = 'dsh-ib-canvas'
    const TINT_CLASS = 'dsh-ib-tint'
    const LAND_CLASS = 'dsh-ib-landscape'
    const POSTER = "data:image/webp;base64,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"

    const CSS = `
/* DSH main backdrop — the layer lives inside the conversation main panel, behind its content. */
[data-dsh-ib-main="on"] {
  position: relative;
  isolation: isolate;
  background: #060b15 !important;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
  background-color: #060b15;
  background-image: url("${POSTER}");
  background-position: 50% 50%;
  background-size: cover;
  background-repeat: no-repeat;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg,
    rgba(6, 10, 22, .70) 0%,
    rgba(6, 10, 22, .62) 16%,
    rgba(6, 10, 22, .46) 34%,
    rgba(6, 10, 22, .40) 62%,
    rgba(6, 10, 22, .46) 82%,
    rgba(6, 10, 22, .60) 100%);
}
/* The sky at the top of the dusk scene is the brightest part of the artwork;
   the host's muted tool-row ink is lifted a little inside the panel so it
   still clears AA on the animated surface. */
body[data-ds-dark-theme] [data-dsh-ib-main="on"] {
  --dsw-alias-label-secondary: #e2e6ec;
  --dsw-alias-label-tertiary: #cdd2da;
  --dsw-alias-label-caption: #b0b6c1;
  /* The active view tab and caret ride the business blue; one step brighter
     keeps them readable on the rose phase of the backdrop. */
  --dsw-alias-state-business-primary: #8ab4ff;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer > canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: 50% 50%;
  pointer-events: none;
}
/* Light theme: the dusk scene sits behind dark ink, so the panel gets a pale
   veil and the host's light label colours stay legible on top of it. */
body:not([data-ds-dark-theme]) [data-dsh-ib-main="on"] > .dsh-ib-layer::after {
  background: linear-gradient(180deg,
    rgba(252, 250, 248, .86) 0%,
    rgba(252, 250, 248, .82) 16%,
    rgba(252, 250, 248, .82) 70%,
    rgba(252, 250, 248, .86) 100%);
}
/* The host's light-theme muted ink is tuned for a flat near-white page; on the
   pale dusk veil the muted rows are darkened so they keep their contrast.
   The active tab's business blue is one step deeper for the same reason. */
body:not([data-ds-dark-theme]) [data-dsh-ib-main="on"] {
  --dsw-alias-label-secondary: #3f444d;
  --dsw-alias-label-tertiary: #4b505a;
  --dsw-alias-label-caption: #555a64;
  --dsw-alias-state-business-primary: #2456c4;
}
/* Ambient tint: the lower part of the main panel (and, through the sidebar
   tokens below, the left column) follows the animation's dominant colour.
   The element is a sibling after .dsh-ib-layer, so it sits above the veil
   but still inside the panel's negative z-index and below all content. */
[data-dsh-ib-main="on"] > .dsh-ib-tint {
  position: absolute;
  inset: -26px;
  z-index: -1;
  pointer-events: none;
  background-color: transparent;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 24%, rgba(0, 0, 0, .5) 35%, rgba(0, 0, 0, .95) 51%, #000 65%);
  mask-image: linear-gradient(to bottom, transparent 24%, rgba(0, 0, 0, .5) 35%, rgba(0, 0, 0, .95) 51%, #000 65%);
  /* Frosted glass: the tint layer's background is a small blurred snapshot of
     the running scene (set from JS), painted with an ambient tint gradient and
     softened; the mask above fades it in from the 24% line down. */
  filter: blur(10px) saturate(1.12);
}
/* Landscape ornament for the hero's empty lower band: ocean waves while the
   flock is a whale (kun), mountain ridges while it is a bird (peng), cross-
   faded by the animation's own phase. Drawn on a 2D canvas that sits above
   the frosted tint and below content; only the hero phase (the layout with
   that empty space) shows it. */
[data-dsh-ib-main="on"] > .dsh-ib-landscape {
  display: block;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 34%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 30%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 30%);
}
/* Conversation view: the ornament also lives inside the sticky composer seat,
   above its solid backdrop and below the composer itself, so the waves /
   mountains show around and under the input card in history conversations.
   The first 36px stay transparent to match the seat's own transcript fade.
   The seat is its own stacking context (sticky + z-index: 9, plus
   will-change: transform), so a negative z-index paints the canvas above the
   seat's background but below ALL in-flow composer content — including
   takeovers such as the approval card whose roots are not positioned. With
   z-index: 0 this positioned canvas painted over that static content and hid
   the approval prompt and its action buttons. */
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] > .dsh-ib-seatland {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0px, #000 36px);
  mask-image: linear-gradient(to bottom, transparent 0px, #000 36px);
}
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] > :not(.dsh-ib-seatland) {
  position: relative;
  z-index: 1;
}
/* Frosted-glass pane over the sidebar column: injected as its first child
   while the backdrop is active. It shows a heavily blurred, tiny snapshot of
   the running animation under a soft scrim, below the sidebar's own content. */
[data-dsh-ib-sidebar="on"] {
  position: relative;
}
[data-dsh-ib-sidebar="on"] > .dsh-ib-sbglass {
  position: absolute;
  inset: -28px;
  z-index: 0;
  pointer-events: none;
  background-position: top center;
  background-size: 100% 200%;
  background-repeat: no-repeat;
  filter: blur(24px) saturate(1.25) brightness(.94);
  opacity: .96;
}
[data-dsh-ib-sidebar="on"] > :not(.dsh-ib-sbglass) {
  position: relative;
  z-index: 1;
}
/* The docked composer seat paints an opaque gradient (transparent -> bg-base
   over 36px) so the transcript fades out underneath the input card. Swap its
   solid colour for the ambient colour the tint layer has at the bottom of the
   panel (computed in JS as --dsh-ib-seat-rgb), so the strip below and beside
   the card follows the animation's main colour too. Only the active
   (conversation) phase has that gradient; the hero seat stays transparent. */
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] {
  background: linear-gradient(180deg,
    rgba(var(--dsh-ib-seat-rgb, 6, 10, 22), 0) 0px,
    rgb(var(--dsh-ib-seat-rgb, 6, 10, 22)) 36px) !important;
}
`

    function findMainPanel() {
      // The conversation body marks itself `data-conversation-content`; its
      // closest `[data-phase]` ancestor is the ConversationMainPanel root
      // (header + transcript + composer). Embedded occurrences are skipped.
      const anchors = document.querySelectorAll('[data-conversation-content]:not([data-conversation-variant="embedded"])')
      for (let i = 0; i < anchors.length; i += 1) {
        const anchor = anchors[i]
        if (!(anchor instanceof HTMLElement)) continue
        const root = anchor.closest('[data-phase]')
        if (root instanceof HTMLElement && root.querySelector('[data-composer-card]') !== null) return root
      }
      return null
    }

    // One shared 24-second clock for the whole app. Every mount reads the same
    // phase instead of replaying from frame 0, so switching or creating a
    // session (both re-create the panel element) continues the animation where
    // the previous panel left it. The clock lives on globalThis so a plugin
    // re-apply (HMR / disable -> enable) keeps the same phase too.
    const CLOCK_KEY = '__dshInputBgClockStart'
    const DURATION_SECONDS = 24
    function clockSeconds() {
      const g = globalThis
      if (typeof g[CLOCK_KEY] !== 'number') g[CLOCK_KEY] = performance.now()
      return ((performance.now() - g[CLOCK_KEY]) / 1000) % DURATION_SECONDS
    }

    // Colour helpers for the ambient tint (h in 0..1, s/l in 0..1).
    function rgbToHsl(r, g, b) {
      const max = Math.max(r, g, b), min = Math.min(r, g, b)
      const l = (max + min) / 2
      const d = max - min
      if (d < 1e-6) return [0, 0, l]
      const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      let h
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0))
      else if (max === g) h = ((b - r) / d + 2)
      else h = ((r - g) / d + 4)
      return [h / 6, s, l]
    }
    function hslToRgb(h, s, l) {
      const hue = ((h % 1) + 1) % 1
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      const channel = (t) => {
        let x = t
        if (x < 0) x += 1
        if (x > 1) x -= 1
        if (x < 1 / 6) return p + (q - p) * 6 * x
        if (x < 1 / 2) return q
        if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
        return p
      }
      return [Math.round(channel(hue + 1 / 3) * 255), Math.round(channel(hue) * 255), Math.round(channel(hue - 1 / 3) * 255)]
    }

    function smooth01(a, b, x) {
      const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
      return u * u * (3 - 2 * u)
    }
    // 0 = kun/whale phase (waves), 1 = peng/bird phase (mountains). Mirrors the
    // artwork's own rhythm: morph 5.5-11.8s, peng 11.8-17.3s, back 17.3-23.6s.
    function pengTargetAt() {
      const t = clockSeconds()
      return smooth01(6.2, 11.2, t) * (1 - smooth01(17.8, 22.8, t))
    }

    // Sidebar tokens the ambient tint overrides on <body> (dark + light palettes
    // both read these; only the macOS vibrancy sidebar column consumes them).
    const AMBIENT_BODY_VARS = [
      '--dsw-specific-sidebar-tint',
      '--dsw-specific-sidebar-wash-top',
      '--dsw-specific-sidebar-wash-top-clear',
      '--dsw-specific-sidebar-wash-bottom',
      '--dsw-specific-sidebar-wash-bottom-clear',
      '--dsw-alias-label-secondary',
      '--dsw-alias-label-tertiary',
      '--dsw-alias-label-caption',
    ]

    function apply(ctx) {
      if (typeof document === 'undefined') return

      let styleEl = null
      let syncRaf = 0
      let paintRaf = 0
      let lastPaint = -Infinity
      let disposed = false
      let sampleCanvas = null
      let shotCanvas = null
      let lastSampleAt = -Infinity
      let sbGlassEl = null
      let sbGlassCol = null
      let seatLandEl = null
      let seatLandCtx = null
      /** @type {Map<HTMLElement, {layer: HTMLDivElement, canvas: HTMLCanvasElement, bg: ReturnType<typeof mountKun> | null, ro: ResizeObserver | null, tint: HTMLDivElement}>} */
      const records = new Map()
      const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null

      function ensureStyle() {
        if (styleEl !== null && styleEl.isConnected) return
        styleEl = document.getElementById(STYLE_ID) || document.createElement('style')
        styleEl.id = STYLE_ID
        styleEl.textContent = CSS
        if (!styleEl.isConnected) document.head.appendChild(styleEl)
      }

      function renderAt(rec, seconds) {
        if (rec.bg === null) return
        try { rec.bg.render(seconds) } catch (error) { console.warn('[dsh-input-bg] render failed', error) }
      }

      function paint() {
        if (disposed || document.hidden) return
        if (reduceQuery !== null && reduceQuery.matches) return
        const seconds = clockSeconds()
        for (const rec of records.values()) renderAt(rec, seconds)
      }

      function findSidebarColumn() {
        const scrollport = document.querySelector('[data-sidebar-scrollport]')
        if (scrollport === null) return null
        let el = scrollport
        let best = null
        while (el !== null && el !== document.body) {
          const rect = el.getBoundingClientRect()
          if (rect.width >= 160 && rect.width <= 520 && rect.height >= 400) best = el
          el = el.parentElement
        }
        return best
      }

      function removeSidebarGlass() {
        if (sbGlassEl !== null) { sbGlassEl.remove(); sbGlassEl = null }
        if (sbGlassCol !== null) { sbGlassCol.removeAttribute('data-dsh-ib-sidebar'); sbGlassCol = null }
      }

      function syncSidebarGlass() {
        const col = records.size > 0 ? findSidebarColumn() : null
        if (sbGlassCol !== null && (col === null || col !== sbGlassCol)) removeSidebarGlass()
        if (col === null) return
        if (sbGlassEl === null || sbGlassEl.parentNode !== col) {
          const glass = document.createElement('div')
          glass.className = 'dsh-ib-sbglass'
          glass.setAttribute('aria-hidden', 'true')
          col.insertBefore(glass, col.firstChild)
          col.setAttribute('data-dsh-ib-sidebar', 'on')
          sbGlassEl = glass
          sbGlassCol = col
        }
      }

      function syncSeatLand(main) {
        let seat = null
        if (main !== null && main.getAttribute('data-phase') === 'active') {
          seat = main.querySelector('[data-composer-seat]')
        }
        if (seatLandEl !== null && (seat === null || seatLandEl.parentNode !== seat)) {
          seatLandEl.remove()
          seatLandEl = null
          seatLandCtx = null
        }
        if (seat === null) return
        if (seatLandEl === null) {
          const cv = document.createElement('canvas')
          cv.className = 'dsh-ib-seatland'
          cv.setAttribute('aria-hidden', 'true')
          seat.insertBefore(cv, seat.firstChild)
          seatLandEl = cv
          seatLandCtx = cv.getContext('2d')
        }
      }

      function clearAmbient() {
        lastSampleAt = -Infinity
        if (seatLandEl !== null) { seatLandEl.remove(); seatLandEl = null; seatLandCtx = null }
        amb = null
        pengShown = 0
        lastTokenAt = -Infinity
        lastSeatRgb = ''
        lastDeepRgb = ''
        lastMidRgb = ''
        removeSidebarGlass()
        if (typeof document === 'undefined' || document.body === null) return
        const st = document.body.style
        for (const name of AMBIENT_BODY_VARS) st.removeProperty(name)
      }

      // The ambient colour follows the sampled hue/saturation with a short
      // exponential ease (1s, evaluated every frame) so the hand-off between
      // the blue and rose phases glides instead of stepping at sample cadence.
      const AMBIENT_TAU = 1.5
      let amb = null
      let pengShown = 0
      let lastTokenAt = -Infinity
      let lastSeatRgb = ''
      let lastDeepRgb = ''
      let lastMidRgb = ''

      function applyAmbientFrame(now, force) {
        if (amb === null) return
        const h = amb.h
        const s = amb.s
        const bottom = amb.bottom
        const dark = document.body.hasAttribute('data-ds-dark-theme')
        const sat = Math.min(0.72, Math.max(0.3, s * 1.35 + 0.05))
        const mid = hslToRgb(h, sat, dark ? 0.42 : 0.6)
        const deep = hslToRgb(h, sat, dark ? 0.22 : 0.35)
        const aTop = dark ? 0.48 : 0.20
        const aBottom = dark ? 0.60 : 0.30

        // Per-frame surfaces: the main tint gradient and the sidebar glass.
        if (amb.shot !== null) {
          for (const rec of records.values()) {
            if (rec.tint !== null) {
              rec.tint.style.backgroundImage =
                `linear-gradient(180deg, rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, ${aTop}), rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, ${aBottom})), url("${amb.shot}")`
            }
          }
        }
        if (sbGlassEl !== null && amb.shotSmall !== null) {
          const sbTop = hslToRgb(h, sat, dark ? 0.30 : 0.68)
          const sbBottom = hslToRgb(h, sat, dark ? 0.18 : 0.55)
          const a1 = dark ? 0.82 : 0.72
          const a2 = dark ? 0.88 : 0.80
          sbGlassEl.style.backgroundImage =
            `linear-gradient(180deg, rgba(${sbTop[0]}, ${sbTop[1]}, ${sbTop[2]}, ${a1}), rgba(${sbBottom[0]}, ${sbBottom[1]}, ${sbBottom[2]}, ${a2})), url("${amb.shotSmall}")`
        }

        // Body-level tokens and the composer-seat colour only need ~10Hz.
        if (!force && now - lastTokenAt < 110) return
        lastTokenAt = now

        const midRgb = `rgb(${mid[0]}, ${mid[1]}, ${mid[2]})`
        const deepRgb = `rgb(${deep[0]}, ${deep[1]}, ${deep[2]})`
        // tint = mid * alpha over the blurred snapshot (art bottom colour); the
        // composer seat uses the same result so the strip below the input card
        // continues the gradient.
        const alpha = (aTop + aBottom) / 2
        const seat = [0, 1, 2].map((i) => Math.round(mid[i] * alpha + bottom[i] * (1 - alpha)))
        const seatRgb = `${seat[0]}, ${seat[1]}, ${seat[2]}`
        if (seatRgb !== lastSeatRgb) {
          lastSeatRgb = seatRgb
          for (const el of records.keys()) el.style.setProperty('--dsh-ib-seat-rgb', seatRgb)
        }
        const st = document.body.style
        if (midRgb !== lastMidRgb || deepRgb !== lastDeepRgb) {
          lastMidRgb = midRgb
          lastDeepRgb = deepRgb
          // Dark: a deep tint under the vibrancy. Light: a pale pastel (mid,
          // low alpha) so the column stays a light surface for dark ink.
          st.setProperty('--dsw-specific-sidebar-tint', `color-mix(in srgb, ${dark ? deepRgb : midRgb} ${dark ? 80 : 30}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-top', `color-mix(in srgb, ${midRgb} ${dark ? 22 : 12}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-top-clear', `color-mix(in srgb, ${midRgb} 0%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-bottom', `color-mix(in srgb, ${midRgb} ${dark ? 15 : 10}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-bottom-clear', `color-mix(in srgb, ${midRgb} 0%, transparent)`)
        }
        if (force) {
          // The tinted column is a little brighter than the bare sidebar, so
          // its muted ink is lifted one step for the lifetime of the tint.
          if (dark) {
            st.setProperty('--dsw-alias-label-secondary', '#e4e7ec')
            st.setProperty('--dsw-alias-label-tertiary', '#d4d9e2')
            st.setProperty('--dsw-alias-label-caption', '#b8bec9')
          } else {
            st.setProperty('--dsw-alias-label-secondary', '#3f444d')
            st.setProperty('--dsw-alias-label-tertiary', '#4b505a')
            st.setProperty('--dsw-alias-label-caption', '#555a64')
          }
        }
      }

      // Exponential ease of the displayed ambient state toward the latest
      // sampled target (shortest arc on the hue circle).
      function stepAmbient(now) {
        if (amb === null) return
        let dt = (now - amb.lastStep) / 1000
        if (!(dt > 0)) dt = 0.033
        if (dt > 0.25) dt = 0.25
        amb.lastStep = now
        const k = 1 - Math.exp(-dt / AMBIENT_TAU)
        let dh = amb.targetH - amb.h
        if (dh > 0.5) dh -= 1
        if (dh < -0.5) dh += 1
        amb.h = (amb.h + dh * k + 1) % 1
        amb.s += (amb.targetS - amb.s) * k
        for (let i = 0; i < 3; i += 1) amb.bottom[i] += (amb.targetBottom[i] - amb.bottom[i]) * k
        pengShown += (pengTargetAt() - pengShown) * k
        applyAmbientFrame(now, false)
      }

      // ── Hero landscape ornament (waves <-> mountains) ───────────────────
      function landColor(h, sat, l, a) {
        const c = hslToRgb(h, Math.min(0.8, sat * 0.9), l)
        return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`
      }

      // Paint the waves/mountains onto one canvas (used for the hero's lower
      // band and for the composer seat in conversations).
      function drawLandInto(ctx, cv, now) {
        if (amb === null || ctx === null || cv === null) return
        const w = cv.clientWidth
        const h = cv.clientHeight
        if (w < 40 || h < 24) return
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        const pw = Math.round(w * dpr)
        const ph = Math.round(h * dpr)
        if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        const sat = Math.min(0.72, Math.max(0.3, amb.s * 1.35 + 0.05))
        const hh = amb.h
        const peng = Math.max(0, Math.min(1, pengShown))
        const whale = 1 - peng
        const sec = now / 1000

        // Waves — layered rolling swells that drift sideways like the artwork's
        // water; drawn while the flock is a whale (fade out during the morph).
        if (whale > 0.01) {
          ctx.save()
          ctx.globalAlpha = whale
          for (let L = 0; L < 3; L += 1) {
            const base = h * (0.42 + L * 0.16)
            const amp = h * (0.05 + L * 0.028)
            const k1 = 0.009 + L * 0.003
            const k2 = 0.021 - L * 0.003
            const sp = sec * (0.8 + L * 0.45)
            ctx.beginPath()
            ctx.moveTo(0, h)
            for (let x = 0; x <= w + 6; x += 6) {
              const y = base + Math.sin(x * k1 + sp * 1.6 + L * 1.3) * amp + Math.sin(x * k2 - sp * 2.3 + L * 2.1) * amp * 0.42
              ctx.lineTo(x, y)
            }
            ctx.lineTo(w, h)
            ctx.closePath()
            ctx.fillStyle = landColor(hh, sat, 0.20 - L * 0.045, 0.9)
            ctx.fill()
            if (L === 0) {
              ctx.lineWidth = 1.1
              ctx.strokeStyle = landColor(hh, sat, 0.46, 0.42)
              ctx.stroke()
            }
          }
          ctx.restore()
        }

        // Mountains — the previous three parallax ranges (kept as-is: the
        // user asked to restore this version). Rounded-to-sharp ridges built
        // from (1-d)^1.25 peaks + a little jitter; they rise as the flock
        // becomes the peng and fade in with the same smoothed weight.
        if (peng > 0.01) {
          ctx.save()
          ctx.globalAlpha = peng
          const layers = [
            { l: 0.21, a: 0.92, peaks: [[0.12, 0.62, 0.16], [0.32, 0.88, 0.2], [0.55, 0.52, 0.17], [0.8, 0.74, 0.22]] },
            { l: 0.14, a: 0.94, peaks: [[0.2, 0.66, 0.18], [0.43, 0.98, 0.21], [0.66, 0.56, 0.16], [0.9, 0.44, 0.18]] },
            { l: 0.085, a: 0.96, peaks: [[0.08, 0.32, 0.2], [0.32, 0.44, 0.22], [0.56, 0.34, 0.2], [0.82, 0.4, 0.22]] },
          ]
          const drift = Math.sin(sec * 0.12) * w * 0.006
          const short = h < 260
          const rise = short ? 0.92 : 0.78 + 0.2 * peng
          for (let L = 0; L < layers.length; L += 1) {
            const cfg = layers[L]
            const shape = (px) => {
              let v = 0
              for (let i = 0; i < cfg.peaks.length; i += 1) {
                const pk = cfg.peaks[i]
                const cx = pk[0] * w + drift * (0.4 + L * 0.3)
                const d = Math.abs(px - cx) / (pk[2] * w)
                if (d < 1) {
                  const val = Math.pow(1 - d, 1.25) * pk[1]
                  if (val > v) v = val
                }
              }
              if (v > 0.01) v += 0.014 * Math.sin(px * 0.06 + L * 1.7) + 0.008 * Math.sin(px * 0.15 - L)
              return Math.max(0, v)
            }
            ctx.beginPath()
            ctx.moveTo(0, h)
            for (let x = 0; x <= w + 5; x += 5) {
              ctx.lineTo(x, h - shape(x) * h * rise)
            }
            ctx.lineTo(w, h)
            ctx.closePath()
            ctx.fillStyle = landColor(hh, sat, cfg.l, cfg.a)
            ctx.fill()
            if (L === 0) {
              ctx.lineWidth = 1.1
              ctx.strokeStyle = landColor(hh, sat, 0.46, 0.34)
              ctx.stroke()
            }
          }
          ctx.restore()
        }
      }

      function drawLandscape(now) {
        if (amb === null) return
        let land = null
        for (const rec of records.values()) { if (rec.land != null) { land = rec.land; break } }
        if (land !== null && land.canvas !== null) drawLandInto(land.ctx, land.canvas, now)
        if (seatLandEl !== null && seatLandCtx !== null) drawLandInto(seatLandCtx, seatLandEl, now)
      }

      // Snapshot the freshly rendered canvas into a tiny 2D bitmap and reduce it
      // to the dominant hue of the scene: pixels are weighted by chroma and
      // brightness and their hues are averaged on the colour circle, so the
      // dark sea / near-black bird particles fall away and the sky's current
      // main colour (indigo -> rose) wins, moving continuously while the two
      // palettes overlap during the morph.
      function sampleAmbient(canvas) {
        let source = canvas
        if (source === undefined) {
          source = null
          for (const rec of records.values()) { if (rec.bg !== null) { source = rec.canvas; break } }
        }
        if (source === null || source === undefined || source.width === 0 || source.height === 0) return
        try {
          if (sampleCanvas === null) {
            sampleCanvas = document.createElement('canvas')
            sampleCanvas.width = 24
            sampleCanvas.height = 19
          }
          const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true })
          if (sctx === null) return
          sctx.drawImage(source, 0, 0, 24, 19)
          const px = sctx.getImageData(0, 0, 24, 19).data
          let hx = 0, hy = 0, ssum = 0, sw = 0
          let br = 0, bgc = 0, bb = 0, bn = 0
          for (let y = 0; y < 19; y += 1) {
            for (let x = 0; x < 24; x += 1) {
              const i = (y * 24 + x) * 4
              const r = px[i], g = px[i + 1], b = px[i + 2]
              if (y >= 14) { br += r; bgc += g; bb += b; bn += 1 }
              const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
              const w = ((mx - mn) / 255 * 0.85 + 0.15) * (mx / 255) + 1e-4
              const [ph, ps] = rgbToHsl(r / 255, g / 255, b / 255)
              if (ps > 0.03) {
                const ang = ph * Math.PI * 2
                hx += Math.cos(ang) * w
                hy += Math.sin(ang) * w
                ssum += ps * w
              }
              sw += w
            }
          }
          if (sw <= 0) return
          const targetH = ((Math.atan2(hy, hx) / (Math.PI * 2)) + 1) % 1
          const targetS = ssum / sw
          const bottom = bn > 0 ? [br / bn, bgc / bn, bb / bn] : null
          let shotUrl = null
          try {
            if (shotCanvas === null) {
              shotCanvas = document.createElement('canvas')
              shotCanvas.width = 96
              shotCanvas.height = 77
            }
            const shotCtx = shotCanvas.getContext('2d')
            if (shotCtx !== null) {
              shotCtx.drawImage(source, 0, 0, 96, 77)
              shotUrl = shotCanvas.toDataURL('image/jpeg', 0.72)
            }
          } catch { shotUrl = null }
          let shotSmall = null
          try { shotSmall = sampleCanvas.toDataURL('image/png') } catch { shotSmall = null }
          if (amb === null) {
            const b0 = bottom ? bottom.slice() : [20, 20, 34]
            amb = {
              h: targetH, s: targetS, bottom: b0,
              targetH, targetS, targetBottom: b0.slice(),
              shot: shotUrl, shotSmall, lastStep: performance.now(),
            }
            pengShown = pengTargetAt()
            applyAmbientFrame(performance.now(), true)
          } else {
            amb.targetH = targetH
            amb.targetS = targetS
            if (bottom) amb.targetBottom = bottom
            amb.shot = shotUrl
            amb.shotSmall = shotSmall
          }
        } catch { /* the 2D snapshot is best-effort */ }
      }

      function frame(now) {
        if (disposed) { paintRaf = 0; return }
        paintRaf = requestAnimationFrame(frame)
        if (now - lastPaint < 1000 / 30 - 0.6) return
        lastPaint = now
        paint()
        if (now - lastSampleAt >= 250) {
          lastSampleAt = now
          sampleAmbient()
        }
        stepAmbient(now)
        drawLandscape(now)
      }

      function ensureLoop() {
        if (disposed || paintRaf !== 0) return
        if (reduceQuery !== null && reduceQuery.matches) return
        lastPaint = -Infinity
        paintRaf = requestAnimationFrame(frame)
      }

      function stopLoop() {
        if (paintRaf === 0) return
        cancelAnimationFrame(paintRaf)
        paintRaf = 0
      }

      function release(el, rec) {
        try { rec.ro?.disconnect() } catch { /* already gone */ }
        try { rec.bg?.destroy?.() } catch (error) { console.warn('[dsh-input-bg] renderer teardown failed', error) }
        try {
          const gl = rec.canvas.getContext('webgl2')
          gl?.getExtension('WEBGL_lose_context')?.loseContext()
        } catch { /* the context was never created */ }
        rec.layer.remove()
        rec.tint?.remove()
        rec.land?.canvas?.remove()
        el.style.removeProperty('--dsh-ib-seat-rgb')
        if (el.getAttribute(ATTR) !== null) el.removeAttribute(ATTR)
      }

      function attach(el) {
        const layer = document.createElement('div')
        layer.className = LAYER_CLASS
        layer.setAttribute('aria-hidden', 'true')
        const canvas = document.createElement('canvas')
        canvas.className = CANVAS_CLASS
        canvas.width = 2000
        canvas.height = 1600
        layer.appendChild(canvas)
        el.insertBefore(layer, el.firstChild)
        const tint = document.createElement('div')
        tint.className = TINT_CLASS
        tint.setAttribute('aria-hidden', 'true')
        el.insertBefore(tint, layer.nextSibling)
        const landCanvas = document.createElement('canvas')
        landCanvas.className = LAND_CLASS
        landCanvas.setAttribute('aria-hidden', 'true')
        el.insertBefore(landCanvas, tint.nextSibling)

        let bg = null
        try {
          // Manual mode: the shared loop below owns the clock, so every mount
          // renders the same moment of the 24s loop.
          bg = mountKun(canvas, { shade: 1, manual: true })
        } catch (error) {
          canvas.style.display = 'none'
          console.warn('[dsh-input-bg] WebGL 2 is unavailable; showing the still poster.', error)
        }

        const rec = { layer, canvas, bg, ro: null, tint, land: { canvas: landCanvas, ctx: landCanvas.getContext('2d') } }
        if (bg !== null) {
          const fit = () => {
            const dpr = window.devicePixelRatio || 1
            const scale = Math.min(1, Math.max(canvas.clientWidth / 2000, canvas.clientHeight / 1600) * dpr)
            const unit = Math.max(80, Math.round(400 * scale))
            if (canvas.width !== unit * 5 || canvas.height !== unit * 4) {
              canvas.width = unit * 5
              canvas.height = unit * 4
            }
            renderAt(rec, clockSeconds())
          }
          if (typeof ResizeObserver === 'function') {
            rec.ro = new ResizeObserver(fit)
            rec.ro.observe(canvas)
          }
          fit()
        }
        return rec
      }

      function sync() {
        syncRaf = 0
        if (disposed || !document.body) return

        const main = findMainPanel()

        // Drop records whose panel left the document, was replaced, or is no
        // longer the active conversation main panel (other panels, other page).
        for (const [el, rec] of records) {
          if (!el.isConnected || el !== main || rec.layer.parentNode !== el) {
            release(el, rec)
            records.delete(el)
          }
        }
        if (records.size === 0) clearAmbient()

        if (main === null) {
          stopLoop()
          return
        }

        let rec = records.get(main)
        if (rec === undefined) {
          rec = attach(main)
          records.set(main, rec)
        }
        if (main.getAttribute(ATTR) !== 'on') main.setAttribute(ATTR, 'on')
        syncSidebarGlass()
        syncSeatLand(main)
        if (rec.bg !== null && lastSampleAt === -Infinity) {
          lastSampleAt = performance.now()
          sampleAmbient(rec.canvas)
        }
        ensureLoop()
      }

      function schedule() {
        if (disposed || syncRaf !== 0) return
        syncRaf = requestAnimationFrame(sync)
      }

      ctx.effect(() => {
        ensureStyle()

        const mo = new MutationObserver(schedule)
        const onReduceChange = () => {
          if (disposed) return
          if (reduceQuery !== null && reduceQuery.matches) {
            stopLoop()
            paint()
          } else {
            ensureLoop()
          }
        }
        const start = () => {
          if (disposed) return
          sync()
          mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-phase'] })
        }
        if (document.body) start()
        else document.addEventListener('DOMContentLoaded', start, { once: true })
        reduceQuery?.addEventListener?.('change', onReduceChange)

        return () => {
          disposed = true
          document.removeEventListener('DOMContentLoaded', start)
          mo.disconnect()
          reduceQuery?.removeEventListener?.('change', onReduceChange)
          if (syncRaf !== 0) cancelAnimationFrame(syncRaf)
          syncRaf = 0
          stopLoop()
          for (const [el, rec] of records) release(el, rec)
          records.clear()
          clearAmbient()
          if (styleEl !== null) styleEl.remove()
          styleEl = null
        }
      }, 'dsh-input-bg: main panel backdrop')
    }

    return { inject: [], apply }
  },
})
