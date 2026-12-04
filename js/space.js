(()=>{
const cv=document.getElementById('u');if(!cv)return;
const fail=()=>document.body.classList.add('nogl');
const gl=cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
if(!gl)return fail();
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FS=`precision highp float;
uniform vec2 uR;uniform float uT;uniform vec3 uP,uF,uRt,uU;
const vec3 LD=vec3(-.5,.3,.81);
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 stars(vec3 rd,float sc,float thr,float w0){
vec3 p=rd*sc,i=floor(p),f=p-i;float r=h31(i);
if(r<thr)return vec3(0.);
vec3 sp=.3+.4*vec3(h31(i+1.7),h31(i+4.3),h31(i+8.9));
float d=length(f-sp),w=sc*w0;
float m=pow(h31(i+11.3),5.)*1.6+.05;
float tw=.85+.15*sin(uT*2.5*h31(i+2.2)+r*60.);
vec3 tc=mix(vec3(1.,.62,.4),vec3(.62,.75,1.),h31(i+5.5));tc=mix(tc,vec3(1.),.45);
return tc*m*tw*(exp(-d*d/(w*w))+.1*exp(-d/(w*3.))*smoothstep(.3,.15,d));}
vec3 mw(vec3 rd){
vec3 n=normalize(vec3(.35,.9,.1));float lat=dot(rd,n);
float b=exp(-lat*lat/.06);
float t1=fbm(rd*3.+4.),t2=fbm(rd*8.+11.);
float g=b*(.35+.9*t1);
float dust=smoothstep(.45,.72,t2)*b;
vec3 gc=normalize(vec3(.6,-.2,-.78));
float core=pow(max(dot(rd,gc),0.),5.);
vec3 c=mix(vec3(.55,.6,.85),vec3(1.,.72,.45),clamp(core*1.2+t1*.3,0.,1.));
return c*g*(.5+1.2*core)*(1.-.75*dust)*.55;}
vec3 neb(vec3 rd){
vec3 q=rd*2.;
float w=fbm(q*1.5+vec3(3.));
float a=fbm(q+w*1.8),b=fbm(q*1.7+w*2.+9.);
float m=smoothstep(.4,.8,fbm(rd*1.1+vec3(8.)));
vec3 c=vec3(1.,.2,.55)*pow(a,3.)*1.6+vec3(.15,.35,.95)*pow(b,3.)*1.3+vec3(1.,.5,.15)*pow(a*b,2.)*1.2;
return c*m*.5;}
vec4 ringc(vec3 ro,vec3 rd,vec3 c,float R,float tp){
vec3 nr=normalize(vec3(.1,1.,.3));float den=dot(rd,nr);
if(abs(den)<.0001)return vec4(0.);
float t=dot(c-ro,nr)/den;
if(t<0.||t>tp)return vec4(0.);
vec3 p=ro+rd*t;float r=length(p-c)/R;
if(r<1.35||r>2.5)return vec4(0.);
float v=fbm(vec3(r*14.,2.,2.));
float a=smoothstep(1.35,1.42,r)*smoothstep(2.5,2.4,r)*(.35+.65*v);
a*=1.-.85*smoothstep(1.93,1.96,r)*smoothstep(2.08,2.02,r);
vec3 col=mix(vec3(.62,.52,.4),vec3(.9,.8,.65),v);
vec3 o=p-c;float bb=dot(o,LD),cc=dot(o,o)-R*R;
if(bb<0.&&bb*bb-cc>0.)col*=.12;
return vec4(col*a,a);}
vec4 planet(vec3 ro,vec3 rd,vec3 c,float R,float k){
vec3 oc=ro-c;float b=dot(oc,rd),cc=dot(oc,oc)-R*R,h=b*b-cc;
vec3 rgb=vec3(0.);float al=0.;float tp=1e9;
if(h<0.){
if(b<0.&&k<2.5){
float dm=sqrt(max(dot(oc,oc)-b*b,0.));float e=(dm-R)/R;
vec3 nl=normalize(ro-b*rd-c);
vec3 hc=k<.5?vec3(.9,.5,.3)*.4:(k<1.5?vec3(.3,.55,1.)*1.1:vec3(.9,.8,.6)*.25);
rgb=hc*exp(-e*30.)*(.1+.9*smoothstep(-.3,.6,dot(nl,LD)));}
}else{
float t=-b-sqrt(h);tp=t;vec3 p=ro+rd*t;vec3 n=(p-c)/R;
float ang=uT*.015+k*2.;vec3 rn=rotY(n,ang)+k*13.;
float nl=dot(n,LD);float dif=smoothstep(-.1,.8,nl);
float fr=pow(1.-max(dot(n,-rd),0.),3.);
vec3 col;
if(k<.5){
float hg=fbm(rn*2.6+3.);float dt=fbm(rn*12.);
vec3 base=mix(vec3(.3,.11,.06),vec3(.78,.46,.26),smoothstep(.3,.7,hg));
base=mix(base,vec3(.18,.08,.06),smoothstep(.55,.75,fbm(rn*5.+1.))*.6);
base*=.75+.5*dt;
float dh=fbm((rn+rotY(LD,ang)*.03)*2.6+3.)-hg;
float rel=clamp(1.-dh*14.,.4,1.6);
col=base*rel*dif*1.15+vec3(.9,.45,.25)*fr*.35*dif;
}else if(k<1.5){
vec3 q=rotY(n,ang)*2.2+vec3(5.);
float land=fbm(q);float il=smoothstep(.5,.54,land);
vec3 oc2=mix(vec3(.01,.04,.14),vec3(.04,.22,.42),smoothstep(.2,.5,land));
vec3 gr=mix(vec3(.1,.24,.07),vec3(.42,.34,.2),fbm(q*3.+2.));
vec3 sf=mix(oc2,gr,il);
sf=mix(sf,vec3(.9,.95,1.),smoothstep(.82,.93,abs(n.y)+.08*fbm(q*4.)));
float cl=smoothstep(.52,.82,fbm(rotY(n,ang*1.35+uT*.004)*4.5+vec3(11.)));
sf=mix(sf,vec3(1.),cl*.9);
float sp=pow(max(dot(reflect(rd,n),LD),0.),70.)*(1.-il)*(1.-cl)*.9;
float night=smoothstep(.05,-.25,nl);
float ci=step(.74,vn(q*14.))*il*(1.-cl)*night;
col=sf*dif+sp*vec3(1.,.95,.85)+ci*vec3(1.,.65,.25)*.8;
col+=vec3(.25,.5,1.)*pow(1.-max(dot(n,-rd),0.),2.6)*(.15+.85*smoothstep(-.3,.5,nl))*1.3;
}else if(k<2.5){
vec3 q=rotY(n,ang*2.);float lat=q.y;
float tb=fbm(vec3(q.x*3.,lat*7.,q.z*3.)+uT*.01)*2.;
float bd=sin(lat*16.+tb*2.5)*.5+.5;float bd2=sin(lat*37.+tb*3.)*.5+.5;
vec3 base=mix(vec3(.82,.62,.42),vec3(.93,.84,.68),bd);
base=mix(base,vec3(.5,.3,.2),smoothstep(.55,.9,bd2)*.5);
float lon=atan(q.x,q.z);
float sp=smoothstep(.22,.05,length(vec2((mod(lon-.8+3.14159,6.28318)-3.14159)*.8,(lat+.28)*2.6)));
base=mix(base,vec3(.72,.28,.16),sp*.8);
float limb=pow(max(dot(n,-rd),0.),.5);
col=base*dif*(.55+.45*limb)+vec3(.9,.8,.6)*fr*.25*dif;
}else{
float cr=fbm(rn*6.);float m=.55+.5*fbm(rn*14.);
col=mix(vec3(.28),vec3(.62),smoothstep(.35,.65,cr))*m*dif*1.2;
}
rgb=col;al=1.;
}
if(k>1.5&&k<2.5){vec4 r=ringc(ro,rd,c,R,tp);rgb=rgb*(1.-r.a)+r.rgb;al=al+r.a*(1.-al);}
return vec4(rgb,al);}
void main(){
vec2 uv=(gl_FragCoord.xy-.5*uR)/uR.y;
vec3 rd=normalize(uv.x*uRt+uv.y*uU+1.6*uF);
float w0=.55/uR.y;
vec3 m=mw(rd);vec3 col=vec3(.002,.003,.008)+m;
float band=clamp(length(m)*1.5,0.,1.);
col+=neb(rd);
col+=stars(rd,45.,.86-.1*band,w0)+stars(rd,100.,.88-.1*band,w0)+stars(rd,230.,.9-.1*band,w0)*.8;
vec3 dv=vec3(20.,8.,-175.)-uP;float z=dot(dv,uF);
if(z>0.){vec2 s=vec2(dot(dv,uRt),dot(dv,uU))/z*1.6;vec2 d=uv-s;float k=clamp(80./z,.5,2.5);
col+=vec3(.75,.85,1.)*(.0009/(dot(d,d)+.0006)*k+k*.012*(1./(abs(d.x)*70.+1.)*exp(-abs(d.y)*9.)+1./(abs(d.y)*70.+1.)*exp(-abs(d.x)*9.)));}
vec4 pc=planet(uP,rd,vec3(70.,1.2,-100.),3.2,2.);col=col*(1.-pc.a)+pc.rgb;
pc=planet(uP,rd,vec3(-40.,-.6,-48.),2.4,1.);col=col*(1.-pc.a)+pc.rgb;
pc=planet(uP,rd,vec3(-37.9,-2.4,-43.5),.45,3.);col=col*(1.-pc.a)+pc.rgb;
pc=planet(uP,rd,vec3(6.5,.8,-26.),2.,0.);col=col*(1.-pc.a)+pc.rgb;
col=1.-exp(-col*1.25);col=pow(col,vec3(.95));
col*=1.-.35*dot(uv*.8,uv*.8);
col+=(h31(vec3(gl_FragCoord.xy,fract(uT)))-.5)*.012;
gl_FragColor=vec4(col,1.);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(o));return null}return o}
const vs=sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'),fs=sh(gl.FRAGMENT_SHADER,FS);
if(!vs||!fs)return fail();
const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return fail();
gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};['uR','uT','uP','uF','uRt','uU'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
/* camara: una parada por seccion */
const ST=[{p:[0,0,0],l:[.5,.15,-10]},{p:[4.2,.5,-17],l:[3.9,.3,-26]},{p:[-37.5,-.2,-38],l:[-37.2,-.2,-48]},
{p:[10,1,-72],l:[-10,3,-110]},{p:[66.5,1.5,-82],l:[66.6,.8,-100]},{p:[50,5,-70],l:[26,6,-175]}];
const secs=[...document.querySelectorAll('.sec')];
let mids=[],W,H,f=0,t0=performance.now(),last=t0,slow=0,sc=1,mx=.5,my=.5,tx=.5,ty=.5,lw=innerWidth;
function size(){const d=Math.min(devicePixelRatio||1,1.5)*(innerWidth<760?.7:.85)*sc;
W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);gl.viewport(0,0,W,H);
mids=secs.map(s=>s.offsetTop+s.offsetHeight/2-innerHeight/2)}
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2]);return v.map(a=>a/l)};
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function frame(now){
const t=rm?0:(now-t0)/1000,dt=now-last;last=now;
if(!rm){if(dt>45)slow++;else slow=Math.max(0,slow-1);if(slow>40&&sc>.5){sc*=.8;slow=0;size()}}
let q=0;const y=scrollY;
if(secs.length>1&&y>mids[0]){let i=0;while(i<mids.length-2&&y>mids[i+1])i++;q=Math.min(i+(y-mids[i])/(mids[i+1]-mids[i]),mids.length-1)}
f+=(q-f)*(rm?1:.06);mx+=(tx-mx)*.05;my+=(ty-my)*.05;
const i=Math.min(Math.floor(f),ST.length-2),u=f-i,e=u*u*(3-2*u),a=ST[i],b=ST[i+1];
const L=(x,z)=>x.map((v,k)=>v+(z[k]-v)*e);
const p=L(a.p,b.p),l=L(a.l,b.l);
if(!secs.length)l[0]+=Math.sin(t*.05)*3,l[1]+=Math.sin(t*.03);
p[1]+=Math.sin(t*.05)*.12;l[0]+=Math.sin(t*.07)*.3+(mx-.5)*.8;l[1]-=(my-.5)*.5;
const fw=nrm([l[0]-p[0],l[1]-p[1],l[2]-p[2]]),rt=nrm(crs(fw,[0,1,0])),up=crs(rt,fw);
gl.uniform2f(U.uR,W,H);gl.uniform1f(U.uT,t);gl.uniform3fv(U.uP,p);gl.uniform3fv(U.uF,fw);gl.uniform3fv(U.uRt,rt);gl.uniform3fv(U.uU,up);
gl.drawArrays(gl.TRIANGLES,0,3);
if(!rm)requestAnimationFrame(frame)}
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth;ty=e.clientY/innerHeight},{passive:true});
addEventListener('resize',()=>{if(innerWidth!==lw||!matchMedia('(pointer:coarse)').matches){lw=innerWidth;size();if(rm)requestAnimationFrame(frame)}});
if(rm)addEventListener('scroll',()=>requestAnimationFrame(frame),{passive:true});
size();requestAnimationFrame(frame);
})();
