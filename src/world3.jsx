import {THREE,V,clamp,ease,lerp,M,mesh,rbox,canvasTex} from './lib.js';
import {PostFlag} from './ricks.js';
import {Person} from './chars3.js';
import {living,court,lab,veranda} from './sets3.js';
import {skyTex} from './sets.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {makeComposer} from './post3.js';
export const FPS=30,N=870;
const back=t=>{t=clamp(t)-1;return t*t*(2.7*t+1.7)+1};
// speed ramps: never linear
const R={creep:u=>u*u*u,burst:u=>1-(1-u)**3,smooth:u=>u*u*(3-2*u),surge:u=>u<.4?.14*(u/.4)**1.7:.14+.86*(1-(1-(u-.4)/.6)**2.6)};
const orbit=(c,r,yaw,y)=>V(c[0]+Math.sin(yaw*Math.PI/180)*r,y,c[2]+Math.cos(yaw*Math.PI/180)*r);
const dz=(d,d0,f0)=>2*Math.atan(d0*Math.tan(f0*Math.PI/360)/d)*180/Math.PI;
const SHOTS=[
[0,'hook','living',(u)=>{const d=lerp(5.0,3.25,R.surge(u));return{P:orbit([0,0,0],d,lerp(-16,8,R.burst(u)),lerp(1.35,.9,R.smooth(u))),A:V(0,.72,0),fov:dz(d,5.0,29),roll:lerp(-.07,.015,R.burst(u))}}],
[2.4,'child','court',(u)=>({P:orbit([.65,0,-1.1],lerp(4.6,3.3,R.surge(u)),lerp(-16,20,R.surge(u)),lerp(2.2,.85,R.smooth(u))),A:V(.62,.72,-1.1),fov:36,roll:lerp(.05,-.03,R.smooth(u))})],
[5.4,'wed','court',(u)=>{const v=R.surge(u);const c=new THREE.CatmullRomCurve3([V(5.5,6.2,6.5),V(2.6,3.6,5.6),V(-1.2,2.0,5.6),V(0,1.15,5.3)]);return{P:c.getPoint(v),A:V(0,lerp(.5,.95,v),lerp(-2.6,-1.1,v)),fov:lerp(52,40,v),roll:.09*Math.sin(Math.PI*v)}}],
[8.2,'test','living',(u,lt)=>({P:V(lerp(-1.1,.55,R.surge(u)),lerp(1.15,.85,R.smooth(u)),lerp(4.3,3.0,R.creep(u))),A:V(lerp(-2.4,0,R.burst(clamp(lt/.45))),.72,0),fov:lerp(40,32,R.creep(u)),roll:lerp(-.12,0,R.burst(clamp(lt/.45)))})],
[10.4,'report','lab',(u)=>({P:orbit([.15,0,-.6],lerp(6.0,4.6,R.surge(u)),lerp(22,-14,R.burst(u)),lerp(1.9,1.05,R.smooth(u))),A:V(.1,lerp(1.15,.95,u),-.6),fov:38,roll:lerp(.06,-.02,R.smooth(u))})],
[13.2,'proof','lab',(u)=>({P:orbit([.4,0,-1.2],lerp(4.3,5.6,R.surge(u)),lerp(-30,12,R.surge(u)),lerp(.7,2.0,R.smooth(u))),A:V(lerp(.45,.25,R.smooth(u)),lerp(1.15,.95,u),-1.2),fov:lerp(45,40,R.smooth(u)),roll:lerp(-.09,.03,R.burst(u))})],
[17.6,'confront','veranda',(u)=>({P:V(lerp(-2.1,.7,R.surge(u)),lerp(.65,1.15,R.smooth(u)),lerp(4.3,3.3,R.creep(u))),A:V(lerp(-.45,.1,R.surge(u)),.75,-.2),fov:lerp(38,33,R.creep(u)),roll:lerp(.04,-.04,R.smooth(u))})],
[20.4,'naani','veranda',(u)=>{const d=lerp(3.8,2.15,R.creep(u));return{P:orbit([.42,0,-.15],d,lerp(-22,6,R.burst(u)),lerp(1.15,.85,u)),A:V(.42,.74,-.15),fov:dz(d,3.8,28),roll:0}}],
[23.6,'secret','veranda',(u)=>({P:orbit([-.15,0,.45],lerp(2.5,3.6,R.surge(u)),lerp(30,-26,R.surge(u)),lerp(.6,1.35,R.smooth(u))),A:V(-.15,lerp(.82,.68,u),.3),fov:36,roll:lerp(-.05,.05,R.smooth(u))})],
[26.6,'loop','living',(u)=>{const d=lerp(2.6,5.0,R.burst(u));return{P:orbit([0,0,0],d,lerp(30,-16,R.burst(u)),lerp(.7,1.35,R.smooth(u))),A:V(0,.72,0),fov:dz(d,5.0,29),roll:lerp(.1,-.07,R.burst(u))}}]];
const CAPS=[[0,1.2,'ye do behnein'],[1.2,2.4,'asal mein maa-beti'],[2.4,3.9,'dono saath pali'],[3.9,5.4,'ek hi maa-baap'],[5.4,6.9,'dono ki shaadi hui'],[6.9,8.2,'phir ek din'],[8.2,10.4,'majaak mein DNA test'],[10.4,11.8,'report aayi'],[11.8,13.2,'50 percent match'],[13.2,15.4,'behnon mein bhi hota hai'],[15.4,17.6,'par ye pattern alag tha'],[17.6,20.4,'chhoti maa ke paas gayi'],[20.4,23.6,'main teri naani hoon'],[23.6,26.6,'aur badi behen chup thi'],[26.6,29,'kyunki use pata tha']];
const GRADE={living:[[1.0,.95,.96],[1.07,1.0,.9]],court:[[.92,.96,1.1],[1.09,1.0,.88]],lab:[[.86,.98,1.18],[1.0,1.02,1.06]],veranda:[[.84,.98,1.18],[1.1,1.0,.86]]};
let W;
export function world(canvas){
 if(W&&W.canvas===canvas)return W;
 const Rn=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});Rn.setPixelRatio(1);Rn.setSize(1080,1920,false);
 Rn.shadowMap.enabled=true;Rn.shadowMap.type=THREE.PCFSoftShadowMap;Rn.toneMappingExposure=1;
 const env=new THREE.PMREMGenerator(Rn).fromScene(new RoomEnvironment(),.04).texture,C={};const get=(k,f)=>C[k]||(C[k]=f());
 const S={living:()=>get('li',()=>living(env)),court:()=>get('co',()=>court(env,skyTex(Rn,0))),lab:()=>get('la',()=>lab(env)),veranda:()=>get('ve',()=>veranda(env))};
 const cast={};const ch=(k)=>cast[k]||(cast[k]=new Person(k));
 const paperT=canvasTex(256,340,(g,w,h)=>{g.fillStyle='#fbf7ec';g.fillRect(0,0,w,h);g.fillStyle='#1c2c44';g.font='bold 30px sans-serif';g.fillText('DNA REPORT',34,46);for(let i=0;i<7;i++)g.fillRect(30,75+i*18,196-(i%3)*40,5);g.fillStyle='#d0202c';g.font='bold 76px sans-serif';g.fillText('50%',56,268);g.font='bold 24px sans-serif';g.fillText('MATCH',86,305)});
 const paper=new THREE.Group();mesh(new THREE.PlaneGeometry(.3,.4),new THREE.MeshBasicMaterial({map:paperT,side:2,toneMapped:false,color:0xe8e8e8}),null,paper,false);
 const sticks=[0,1].map(()=>mesh(new THREE.CylinderGeometry(.008,.008,.22,8),new THREE.MeshBasicMaterial({color:0xffffff}),null,null,false));
 const cam=new THREE.PerspectiveCamera(35,9/16,.1,120);let post=null;
 const render=f=>{const t=f/FPS;let i=0;SHOTS.forEach((s,k)=>{if(s[0]<=t+1e-6)i=k});const[s0,name,set,move]=SHOTS[i],e=SHOTS[i+1]?SHOTS[i+1][0]:N/FPS,lt=t-s0,u=clamp(lt/(e-s0));
  const sc=S[set](),U=sc.userData,m=move(u,lt);const punch=Math.max(0,1-lt/.2)**2;const n=(a,b)=>Math.sin(t*a+b)+.5*Math.sin(t*a*1.7+b*2);
  cam.position.copy(m.P);cam.position.x+=n(1.9,0)*.008;cam.position.y+=n(1.5,2)*.008;cam.fov=m.fov*(1+.1*punch);cam.updateProjectionMatrix();cam.lookAt(m.A);cam.rotateZ(m.roll);
  PostFlag.value=1;Person.cam=cam;for(const k in cast)cast[k].g.visible=false;sticks.forEach(s=>s.visible=false);paper.visible=false;
  const p=(k,at,o={})=>{const c=ch(k);sc.add(c.g);c.g.visible=true;c.pose(t,{at,cam,...o})};
  const hold=(pos,s=1,ry=0)=>{sc.add(paper);paper.visible=true;paper.position.set(...pos);paper.scale.setScalar(s);paper.lookAt(cam.position);paper.rotateZ(ry+Math.sin(t*5)*.04)};
  U.flames.forEach((g,j)=>{g.userData.b=g.userData.b||g.scale.x;g.scale.setScalar(g.userData.b*(.92+.1*Math.sin(t*12+j*2)+.05*Math.sin(t*29+j)))});
  if(U.dust){const b=U.dust.userData.base,a=U.dust.geometry.attributes.position;for(let j=0;j<a.count;j++)a.setXYZ(j,b[j*3]+Math.sin(t*.5+j)*.12,b[j*3+1]+Math.sin(t*.35+j*1.7)*.1,b[j*3+2]+Math.cos(t*.4+j)*.1);a.needsUpdate=true}
  if(U.dna)U.dna.rotation.y=t*.9;
  const labels=[];const L=(s,y,at,o={})=>{if(t>=at)labels.push({s,x:540,y,k:back((t-at)*5),size:66,bg:'#ffd028',...o})};
  if(name==='hook'||name==='loop'){const face=name==='hook'?'shock':'panic';p('didi',[-.4,0,0],{face,dir:1,handR:[-.1,.6,.1],tilt:.04});p('chhoti',[.4,0,0],{face,dir:-1,handR:[.1,.6,.1],tilt:-.04});hold([0,.6,.22],.82);if(name==='hook')L('MAA + BETI?!',300,.55,{bg:'#ff3d55',color:'#fff',size:92})}
  if(name==='child'){const sw=Math.sin(t*3.4)*.3;U.md.visible=false;U.sw.visible=U.beam.visible=true;U.sw.rotation.x=sw;const y=2.7-Math.cos(sw)*2.27,z=-1.1-Math.sin(sw)*2.27;p('chhotik',[.95,y-.3,z+.04],{kid:1,face:'laugh',sit:true,dir:-1,handL:[.63,y+.35,z],handR:[1.27,y+.35,z]});p('didik',[.18,0,-1.15],{kid:1,face:'grin',dir:1,handR:[.62,y+.12,z]})}
  if(name==='wed'){U.md.visible=true;U.sw.visible=U.beam.visible=false;p('pati1',[-1.02,0,-1.15],{face:'grin',dir:1});p('didi',[-.52,0,-.95],{face:'grin',dir:1});p('chhoti',[.52,0,-.95],{face:'laugh',dir:-1});p('pati2',[1.02,0,-1.15],{face:'grin',dir:-1});const pa=U.petals;pa.position.y=-((t*.45)%.8)+.4;L('DONO KI SHAADI',300,6.0,{bg:'#fff'})}
  if(name==='test'){p('didi',[-.45,0,0],{face:'grin',dir:1,handR:[-.19,.78,.12]});p('chhoti',[.45,0,0],{face:'laugh',dir:-1,handR:[.19,.78,.12]});sticks.forEach((s,k)=>{sc.add(s);s.visible=true;s.position.set(k?.19:-.19,.8,.14);s.rotation.z=k?1.2:-1.2});L('DNA TEST 🧬',300,8.6,{bg:'#4fe0ff'})}
  if(name==='report'){p('didi',[-.52,0,.15],{face:'panic',dir:1});p('chhoti',[.38,0,.25],{face:'shock',dir:-1,handR:[.02,.72,.35]});hold([-.07,.98,.42],1.15);L('50% MATCH?',300,11.6,{bg:'#ff3d55',color:'#fff'})}
  if(name==='proof'){p('didi',[-.25,0,-1.0],{face:'smug',dir:1});p('chhoti',[.32,0,-.75],{face:'shock',dir:-1});L('BEHEN ✗',300,14.0,{bg:'#fff'});L('MAA ↔ BETI ✓',430,15.6,{bg:'#5affb0',size:80})}
  if(name==='confront'){p('naani',[.55,0,-.35],{face:'sad',dir:-1});p('chhoti',[-.5,0,0],{face:'angry',dir:1,handR:[-.14,.72,.12],lean:.05});hold([-.1,.72,.16],.75)}
  if(name==='naani'){p('naani',[.42,0,-.15],{face:'sad',dir:-1,tears:1,handR:[.2,.62,0],tilt:.07});p('chhoti',[-.62,0,-.45],{face:'shock',dir:1});L('“Main teri NAANI hoon”',300,21.0,{bg:'#fff',size:56})}
  if(name==='secret'){p('didi',[-.15,0,.45],{face:'sad',dir:1,tears:1,tilt:-.1});p('chhoti',[.78,0,-1.1],{face:'shock',dir:-1});p('naani',[-.85,0,-1.2],{face:'sad',dir:1})}
  if(!post)post=makeComposer(Rn,sc,cam);post.set(sc);post.ao.enabled=set!=='court';post.c.passes[1].uniforms.ex.value=set==='court'?1.15:set==='veranda'?1.15:1;
  const focusP={hook:[0,.75,0],child:[.62,.7,-1.1],wed:[0,.75,-1],test:[0,.75,0],report:[0,.8,.3],proof:[.3,.9,-.8],confront:[0,.75,-.1],naani:[.42,.8,-.15],secret:[-.15,.8,.45],loop:[0,.75,0]}[name];
  const fd=V(...focusP).sub(cam.position).dot(cam.getWorldDirection(V()));post.dof.uniforms.focus.value=fd;post.dof.uniforms.aperture.value=name==='secret'||name==='naani'?.006:name==='wed'||name==='child'?.0016:.0028;
  const sp=U.sunPos.clone().project(cam);post.gl.uniforms.sun.value.set((sp.x+1)/2,(sp.y+1)/2);post.gl.uniforms.col.value.set(U.sunCol);post.gl.uniforms.rays.value=sp.z<1&&Math.abs(sp.x)<1.8&&Math.abs(sp.y)<1.8?U.rays:0;
  post.gr.uniforms.lo.value.set(...GRADE[set][0]);post.gr.uniforms.hi.value.set(...GRADE[set][1]);post.gr.uniforms.time.value=f*.37;
  Rn.toneMapping=THREE.NoToneMapping;post.c.render();
  const c=CAPS.find(c=>t>=c[0]&&t<c[1]);return{labels,flash:Math.max(0,.6*(1-Math.abs(t-5.4)/.12),.55*(1-Math.abs(t-17.6)/.12)),cap:c&&c[2]}};
 return W={canvas,render};
}
