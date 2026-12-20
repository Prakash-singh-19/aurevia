/* AUREVIA V3: standalone procedural 3D jewellery renderer.
 * Mesh vertices are created locally; no external 3D models or libraries.
 * WebGL uses a photographic-inspired reflection shader, not ray tracing. */
(() => {
'use strict';
const canvas=document.querySelector('#ring-canvas');
const stage=document.querySelector('#ring-stage');
const fallback=document.querySelector('#ring-fallback');
const spin=document.querySelector('#spin-toggle');
const reset=document.querySelector('#ring-reset');
const zoomIn=document.querySelector('#zoom-in'),zoomOut=document.querySelector('#zoom-out');
const metalButtons=[...document.querySelectorAll('[data-metal]')];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let gl;
function unavailable(){
 fallback.hidden=false;stage.classList.add('fallback');canvas.hidden=true;
 [spin,reset,zoomIn,zoomOut,...metalButtons].forEach(el=>el.disabled=true);
}
try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});}catch(e){}
if(!gl){unavailable();return;}
const vertexSource=`
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute float aMaterial;
uniform float uYaw;
uniform float uPitch;
uniform float uAspect;
uniform float uZoom;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vMaterial;
void main(){
 float sy=sin(uYaw),cy=cos(uYaw),sx=sin(uPitch),cx=cos(uPitch);
 mat3 ry=mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
 mat3 rx=mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx);
 mat3 rotation=rx*ry;
 vec3 pos=rotation*(aPosition-vec3(0.,.26,0.));
 vNormal=normalize(rotation*aNormal);
 vPosition=pos;
 vMaterial=aMaterial;
 float camera=5.25-pos.z;
 float f=2.65*uZoom*min(1.,uAspect/.83);
 gl_Position=vec4(pos.x*f/uAspect,pos.y*f,(camera-2.)*.72,camera);
}`;
const fragmentSource=`
precision mediump float;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vMaterial;
uniform vec3 uMetal;
vec3 lightEnv(vec3 r){
 float stripe=exp(-pow((r.x+.38*r.y+.18)/.20,2.));
 float broad=pow(max(0.,dot(r,normalize(vec3(-.65,.85,.5)))),5.);
 float rim=pow(max(0.,dot(r,normalize(vec3(.9,.3,-.4)))),18.);
 float floorLight=.12+.22*max(0.,-r.y);
 return vec3(floorLight)+stripe*vec3(.90,.84,.68)+broad*vec3(.85,.93,1.)+rim*vec3(1.,.80,.53);
}
void main(){
 vec3 n=normalize(vNormal);
 vec3 v=normalize(vec3(0.,0.,5.25)-vPosition);
 vec3 l=normalize(vec3(-.8,1.,1.1));
 vec3 l2=normalize(vec3(1.,.3,.25));
 float diffuse=max(dot(n,l),0.);
 float diff2=max(dot(n,l2),0.);
 float fresnel=pow(1.-max(dot(n,v),0.),3.);
 float spec=pow(max(dot(n,normalize(l+v)),0.),75.);
 vec3 env=lightEnv(reflect(-v,n));
 vec3 col;
 if(vMaterial<.5){
  col=uMetal*(.25+diffuse*.5+diff2*.12)+env*uMetal*1.05+vec3(1.,.96,.86)*spec*.8;
  col+=fresnel*.14;
 }else if(vMaterial<1.5){
  float facets=.35+.65*abs(n.x*1.2+n.z*.75);
  col=vec3(.018,.19,.085)*(.62+diffuse*.9+diff2*.3)*facets + env*vec3(.035,.52,.23)*.85;
  col+=spec*vec3(.9,1.,.94)*.75+fresnel*vec3(.12,.38,.19);
 }else{
  col=vec3(.19,.23,.25)+env*.76+vec3(.95,.98,1.)*spec;
  col+=fresnel*.20;
 }
 col=pow(max(col,0.),vec3(.83));
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
function compile(type,source){
 const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
 return shader;
}
let program;
try{
 program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
}catch(e){console.warn('Aurévia WebGL unavailable',e);unavailable();return;}
const positions=[],normals=[],materials=[];
function normal(a,b,c){
 const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
 const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const d=Math.hypot(...n)||1;return n.map(x=>x/d);
}
function tri(a,b,c,material,ns){
 const n=normal(a,b,c);[a,b,c].forEach((p,i)=>{positions.push(...p);normals.push(...(ns?ns[i]:n));materials.push(material)});
}
function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
// Gold band: analytic torus with smooth normals, slightly flattened across the finger.
function band(R,r,center=[0,0,0],plane='xy',steps=96,sides=24){
 function sample(u,v){
  const cu=Math.cos(u),su=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v);
  const radial=R+r*cv;
  let p=[radial*cu,radial*su,r*sv*1.34],n=[cv*cu,cv*su,sv/1.34];
  if(plane==='xz'){p=[p[0],p[2],p[1]];n=[n[0],n[2],n[1]];}
  const d=Math.hypot(...n);return [p.map((x,i)=>x+center[i]),n.map(x=>x/d)];
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
  const a=sample(i*TAU/steps,j*TAU/sides),b=sample(i*TAU/steps,(j+1)*TAU/sides),c=sample((i+1)*TAU/steps,(j+1)*TAU/sides),d=sample((i+1)*TAU/steps,j*TAU/sides);
  tri(a[0],b[0],c[0],0,[a[1],b[1],c[1]]);tri(a[0],c[0],d[0],0,[a[1],c[1],d[1]]);
 }
}
function sphere(cx,cy,cz,rx,ry,rz,m=0,steps=16,sides=12){
 function sample(u,v){
  const p=[Math.sin(v)*Math.cos(u),Math.cos(v),Math.sin(v)*Math.sin(u)];
  const n=[p[0]/rx,p[1]/ry,p[2]/rz],d=Math.hypot(...n)||1;
  return [[cx+p[0]*rx,cy+p[1]*ry,cz+p[2]*rz],n.map(x=>x/d)];
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
  const a=sample(i*TAU/steps,j*Math.PI/sides),b=sample((i+1)*TAU/steps,j*Math.PI/sides),c=sample((i+1)*TAU/steps,(j+1)*Math.PI/sides),d=sample(i*TAU/steps,(j+1)*Math.PI/sides);
  tri(a[0],b[0],c[0],m,[a[1],b[1],c[1]]);tri(a[0],c[0],d[0],m,[a[1],c[1],d[1]]);
 }
}
function cutGem(cx,cy,cz,rx,rz,height,mat,emerald=false){
 const outline=emerald?[[.67,-1],[1,-.67],[1,.67],[.67,1],[-.67,1],[-1,.67],[-1,-.67],[-.67,-1]]:Array.from({length:8},(_,i)=>[Math.cos(i*TAU/8),Math.sin(i*TAU/8)]);
 const ring=(scale,y,offset=false)=>outline.map((q,i)=>{const r=offset&&!emerald?[(q[0]+outline[(i+1)%8][0])/2,(q[1]+outline[(i+1)%8][1])/2]:q;return [cx+r[0]*rx*scale,cy+y*height,cz+r[1]*rz*scale]});
 const bottom=ring(.20,-.52),girdleLow=ring(1,0),girdleHigh=ring(1,.08),step=ring(.84,.31),table=ring(.66,.52);
 // Use outward-facing winding for the XZ plane; normals from cross products.
 for(let k=0;k<8;k++){
  const j=(k+1)%8;
  quad(bottom[k],girdleLow[k],girdleLow[j],bottom[j],mat);
  quad(girdleLow[k],girdleHigh[k],girdleHigh[j],girdleLow[j],mat);
  quad(girdleHigh[k],step[k],step[j],girdleHigh[j],mat);
  quad(step[k],table[k],table[j],step[j],mat);
  tri(table[j],table[k],[cx,cy+.52*height,cz],mat);
  tri(bottom[k],bottom[j],[cx,cy-.52*height,cz],mat);
 }
}
band(.98,.115);
band(.40,.055,[0,1.22,0],'xz',64,14);
cutGem(0,1.50,0,.40,.32,.56,1,true);
for(let i=0;i<12;i++){
 const a=i*TAU/12, x=.49*Math.cos(a),z=.405*Math.sin(a);
 sphere(x,1.28,z,.078,.07,.078,0,12,8);
 cutGem(x,1.35,z,.073,.073,.13,2);
}
for(const x of [-.35,.35])for(const z of [-.29,.29]){
 sphere(x,1.53,z,.054,.24,.052,0,12,12);
 sphere(x,1.74,z,.067,.055,.064,0,12,8);
}
for(const side of [-1,1]){
 for(let i=0;i<4;i++){
  const angle=(.34+i*.18),x=side*1.015*Math.cos(angle),y=1.015*Math.sin(angle);
  cutGem(x,y,.125,.054,.045,.085,2);
 }
}
// Geometry and shader buffers.
function bindAttribute(name,data,size){
 const loc=gl.getAttribLocation(program,name);if(loc<0)return;
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);
}
bindAttribute('aPosition',positions,3);bindAttribute('aNormal',normals,3);bindAttribute('aMaterial',materials,1);
const uniforms={};['uYaw','uPitch','uAspect','uZoom','uMetal'].forEach(k=>uniforms[k]=gl.getUniformLocation(program,k));
gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
const metals={gold:[.89,.59,.22],rose:[.88,.45,.34],white:[.79,.81,.82]};
let metal='gold',yaw=-.48,pitch=.38,zoom=1.0,targetYaw=yaw,targetPitch=pitch,targetZoom=zoom,auto=!reducedMotion,dragging=false,visible=true,frame=null,lastTime=0,needsRender=true;
function resize(){
 const r=canvas.getBoundingClientRect(),dpr=Math.min(1.6,devicePixelRatio||1);
 const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;needsRender=true}
 gl.viewport(0,0,w,h);
}
function render(){
 resize();
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(uniforms.uYaw,yaw);gl.uniform1f(uniforms.uPitch,pitch);
 gl.uniform1f(uniforms.uAspect,canvas.width/canvas.height);gl.uniform1f(uniforms.uZoom,zoom);
 gl.uniform3fv(uniforms.uMetal,metals[metal]);gl.drawArrays(gl.TRIANGLES,0,materials.length);
}
function queue(){if(frame===null&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(time){
 frame=null;if(!visible||document.hidden)return;
 const dt=lastTime?Math.min(48,time-lastTime):16;lastTime=time;
 if(auto&&!dragging)targetYaw+=dt*.00024;
 const lerp=reducedMotion?1:.15;
 yaw+=(targetYaw-yaw)*lerp;pitch+=(targetPitch-pitch)*lerp;zoom+=(targetZoom-zoom)*lerp;
 render();needsRender=false;
 const motion=auto||dragging||Math.abs(yaw-targetYaw)>.002||Math.abs(pitch-targetPitch)>.002||Math.abs(zoom-targetZoom)>.002;
 if(motion||needsRender)queue();else{yaw=targetYaw;pitch=targetPitch;zoom=targetZoom;lastTime=0;}
}
function setAuto(v){auto=v;spin.setAttribute('aria-pressed',String(v));spin.textContent=v?'Pause rotation':'Resume rotation';queue()}
function changeZoom(delta){targetZoom=clamp(targetZoom+delta,.72,1.32);queue()}
spin.addEventListener('click',()=>setAuto(!auto));
reset.addEventListener('click',()=>{targetYaw=-.48;targetPitch=.38;targetZoom=1;setAuto(!reducedMotion);queue()});
zoomIn.addEventListener('click',()=>changeZoom(.13));zoomOut.addEventListener('click',()=>changeZoom(-.13));
metalButtons.forEach(b=>b.addEventListener('click',()=>{
 metal=b.dataset.metal;metalButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 document.querySelector('#metal-name').textContent=b.getAttribute('aria-label');queue();
}));
let startX=0,startY=0;
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 dragging=true;startX=e.clientX;startY=e.clientY;if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);setAuto(false);queue();
});
canvas.addEventListener('pointermove',e=>{
 if(!dragging)return;targetYaw+=(e.clientX-startX)*.012;targetPitch=clamp(targetPitch+(e.clientY-startY)*.009,-1.35,1.35);
 startX=e.clientX;startY=e.clientY;queue();
});
['pointerup','pointercancel','lostpointercapture'].forEach(k=>canvas.addEventListener(k,()=>{dragging=false;queue()}));
canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas)return;e.preventDefault();changeZoom(e.deltaY>0?-.07:.07)},{passive:false});
canvas.addEventListener('keydown',e=>{
 const actions={ArrowLeft:()=>{targetYaw-=.2},ArrowRight:()=>{targetYaw+=.2},ArrowUp:()=>{targetPitch=clamp(targetPitch-.14,-1.35,1.35)},ArrowDown:()=>{targetPitch=clamp(targetPitch+.14,-1.35,1.35)},'+':()=>changeZoom(.12),'=':()=>changeZoom(.12),'-':()=>changeZoom(-.12)};
 if(actions[e.key]){e.preventDefault();setAuto(false);actions[e.key]();queue()}
});
if('ResizeObserver' in window)new ResizeObserver(()=>queue()).observe(stage);else addEventListener('resize',queue);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;lastTime=0;if(visible)queue();else if(frame!==null){cancelAnimationFrame(frame);frame=null}},{threshold:.02}).observe(stage);
document.addEventListener('visibilitychange',()=>{lastTime=0;if(!document.hidden)queue()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(frame!==null)cancelAnimationFrame(frame);visible=false;unavailable()});
setAuto(!reducedMotion);queue();
})();
