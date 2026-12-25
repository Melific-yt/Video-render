import {THREE,V,clamp} from './lib.js';
const INK=0x241726, mats={};export const PostFlag={value:0};
const patchMat=m=>{m.onBeforeCompile=sh=>{sh.uniforms.uPost=PostFlag;sh.fragmentShader='uniform float uPost;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=mix(1.,.5,uPost);')};m.customProgramCacheKey=()=>'rk';return m};
const mat=c=>mats[c]||(mats[c]=patchMat(new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false,side:THREE.DoubleSide})));
function add(p,geo,c,z){const m=new THREE.Mesh(geo,mat(c));m.position.z=z;m.frustumCulled=false;p.add(m);return m}
function ribbonGeo(pts,w,closed){const P=[],I=[];let n=0;const h=w/2;const L=closed?[...pts,pts[0]]:pts;
 for(let i=0;i<L.length-1;i++){const[a,b]=[L[i],L[i+1]];const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*h,ny=dx/d*h;
  P.push(a[0]+nx,a[1]+ny,0,a[0]-nx,a[1]-ny,0,b[0]-nx,b[1]-ny,0,b[0]+nx,b[1]+ny,0);I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
 for(const p of L){P.push(p[0],p[1],0);const c=n++;for(let k=0;k<=10;k++){const q=k/10*6.2832;P.push(p[0]+Math.cos(q)*h,p[1]+Math.sin(q)*h,0);n++}for(let k=0;k<10;k++)I.push(c,c+1+k,c+2+k)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return g}
const pts=s=>s.getPoints(24).map(p=>[p.x,p.y]);
const poly=a=>new THREE.Shape(a.map(p=>new THREE.Vector2(...p)));
const oval=(x,y,rx,ry,n=40)=>Array.from({length:n},(_,i)=>{const q=i/n*6.2832;return[x+Math.cos(q)*rx,y+Math.sin(q)*ry]});
// filled shape with uniform ink stroke
function part(p,a,color,z,w=.018){add(p,new THREE.ShapeGeometry(poly(a)),color,z);if(w)add(p,ribbonGeo(a,w,true),INK,z+.001)}
const line=(p,a,w,color,z)=>add(p,ribbonGeo(a,w,false),color,z);
const rr=(x,y,w,h,r)=>{const s=new THREE.Shape(),l=x-w/2,b=y-h/2;s.moveTo(l+r,b);s.lineTo(l+w-r,b);s.quadraticCurveTo(l+w,b,l+w,b+r);s.lineTo(l+w,b+h-r);s.quadraticCurveTo(l+w,b+h,l+w-r,b+h);s.lineTo(l+r,b+h);s.quadraticCurveTo(l,b+h,l,b+h-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);return pts(s)};
const curve=(a,c,b,n=16)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]});
const clear=g=>{while(g.children.length){const c=g.children.pop();c.geometry.dispose()}};
const faceGeo=a=>{const g=new THREE.ShapeGeometry(poly(a));const P=g.attributes.position,C=[],c1=new THREE.Color(0xfffaf6),c2=new THREE.Color(0xeeded8);for(let i=0;i<P.count;i++){const d=clamp(Math.hypot(P.getX(i)-.08,P.getY(i)-.05)/.45);const c=c1.clone().lerp(c2,d);C.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
const vc=patchMat(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,side:THREE.DoubleSide}));
export const LOOK={doc:{top:0xf4f1ea,sh:0xd6d0c4,pant:0x1f335e,hair:0x2b1a17,stache:1,mirror:1,steth:1,coat:1},
c1:{top:0x24252e,sh:0x16171d,pant:0x1c1c22,hat:0x1d1d22,band:0x555a66,hair:0x24181a,stache:1,beard:0xeeeae2,mcol:0xeeeae2,tophat:1,vest:0xe8e2d6},
c2:{top:0x3a2f2c,sh:0x2a211f,pant:0x24201f,hat:0x2b2a30,band:0x7a2a2a,hair:0x2a1c18,whisk:0x8d8a94,tophat:1,vest:0xd8c8a0},
c3:{top:0x2f3a36,sh:0x222b28,pant:0x22262a,hat:0x25252b,band:0x3c4350,hair:0x8d8a94,stache:1,mono:1,tophat:1,vest:0xe8e2d6},
nurse:{top:0xe6edf3,sh:0xbcc8d3,pant:0xdfe7ee,hair:0x3a2416,bun:1,cap:1},c4:{top:0x4a3d52,sh:0x372d3e,pant:0x25222a,hair:0x8d8a94,specs:1,bald:1,stache:1,vest:0xd8d2c4},
p1:{top:0xd4553c,sh:0xae3f2a,pant:0x2f3a58,hair:0x241712},p2:{top:0x2f9a6c,sh:0x217a53,pant:0x4a3a30,hair:0x7a3f1c},p3:{top:0x8c4ea8,sh:0x6f3a88,pant:0x2a2e40,hair:0x3a2014,bun:1},p4:{top:0x3f7fc0,sh:0x2f649c,pant:0x333a4c,hair:0x8d8a94}};
export class Ricks{
  constructor(kind){this.kind=kind;const O=this.O=LOOK[kind];const g=this.g=new THREE.Group();const K=.021,D=.008;
  this.shadow=add(g,new THREE.ShapeGeometry(poly(oval(.02,.012,.24,.03))),0x33252c,-.03);
  this.back=new THREE.Group();g.add(this.back);this.legs=new THREE.Group();g.add(this.legs);
  const T=this.T=new THREE.Group();g.add(T);
  const torso=rr(0,.77,.35,.52,.12);
  add(T,new THREE.ShapeGeometry(poly(torso.map(p=>[p[0]+.011,p[1]-.009]))),INK,-.003);
  part(T,torso,O.top,0,K);
  add(T,new THREE.ShapeGeometry(poly(rr(-.125,.79,.062,.42,.03))),O.sh,.002);
  if(O.coat){part(T,[[.09,1.0],[.178,.96],[.17,.88],[.108,.9]],0xfdfbf7,.006,D);line(T,[[.1,.99],[.097,.42]],D,INK,.006);for(const y of[.84,.72,.6])part(T,oval(.07,y,.014,.014,12),0xc8cdd6,.008,.006);part(T,rr(-.07,.62,.11,.075,.01),O.top,.006,D);part(T,[[.1,.99],[.16,.97],[.15,.9],[.112,.92]],0x3b4d70,.004,0)}
  else{part(T,[[.07,1.02],[.155,1.02],[.145,.9],[.09,.74]],O.vest||0xfdf6ee,.004,D);if(O.vest){line(T,[[.098,.98],[.1,.66]],D,INK,.006);line(T,[[.07,1.01],[.13,.83],[.2,.97]],D,INK,.006)}if(O.tophat){part(T,[[.09,.99],[.13,.95],[.115,.78],[.085,.8]],0xf5f0e6,.006,D)}}
  if(O.coat){part(T,[[-.2,.7],[.2,.7],[.22,.5],...curve([.22,.5],[.23,.32],[.02,.3]),...curve([.02,.3],[-.22,.32],[-.21,.5])],O.top,.005,K);add(T,new THREE.ShapeGeometry(poly(rr(-.13,.48,.06,.3,.02))),O.sh,.007);line(T,[[.1,.62],[.1,.32]],D,INK,.01)}else part(T,[[-.175,.57],[.175,.57],...curve([.175,.55],[.19,.34],[0,.34]),...curve([0,.34],[-.19,.34],[-.175,.55])],O.pant,.006,K);
  if(!O.coat){part(T,rr(0,.57,.355,.042,.012),0x6e4224,.01,D);part(T,rr(.1,.57,.055,.038,.006),0xf2c758,.013,.008)}
  if(O.steth){line(T,[[-.1,1.02],[-.15,.84],[-.1,.7],[.02,.64],[.1,.72],[.112,.9]],.02,0x22232a,.012);part(T,oval(.022,.62,.036,.036,20),0xc9ced8,.014,D)}
  const H=this.H=new THREE.Group();H.position.set(.015,.99,.03);T.add(H);const cy=.32,R=.325;
  add(H,faceGeo(oval(.009,cy-.008,R*1.03,R*1.01,64)),INK,-.004);
  const head=oval(0,cy,R*1.02,R,64);add(H,faceGeo(head),0,0).material=vc;
  const arc=(a0,a1,n=24,r=R)=>Array.from({length:n+1},(_,i)=>{const q=(a0+(a1-a0)*i/n)*Math.PI/180;return[Math.cos(q)*r*1.02,cy+Math.sin(q)*r]});
  if(!O.bald)part(H,[...arc(68,218),[-.175,cy-.2],[-.13,cy-.12],[-.075,cy-.06],[-.045,cy+.08],[-.01,cy+.19],[.06,cy+.235],[.14,cy+.25]],O.hair,.004,0);
  else part(H,[...arc(160,225,10),[-.2,cy-.08],[-.12,cy-.02],[-.2,cy+.12]],O.hair,.004,D);
  line(H,[...head,head[0]],K,INK,.008);
  if(O.bun)part(H,oval(-.29,cy+.17,.12,.12),O.hair,-.002,K);
  if(O.cap){part(H,rr(-.03,cy+.29,.3,.095,.035),0xffffff,.014,D);part(H,rr(-.03,cy+.285,.3,.02,.0),0xc8323c,.016,0)}
  if(O.beard){const outer=arc(200,340,24,R+.1),inner=arc(340,200,24,R*.5);part(H,[...outer,...inner],O.beard,.005,D)}
  if(O.whisk)part(H,oval(-.015,cy-.12,.05,.1,22),O.whisk,.006,D);
  part(H,oval(-.095,cy-.035,.062,.07),0xf3ddd2,.01,.012);line(H,curve([-.085,cy-.002],[-.135,cy-.035],[-.09,cy-.07]),.007,INK,.012);
  this.F=new THREE.Group();H.add(this.F);
  if(O.mirror){line(H,curve([-.31,cy+.12],[0,cy+.23],[.31,cy+.12]),.024,0x2b2b32,.011);part(H,oval(.01,cy+.205,.085,.085,32),0xdfe5ee,.013,.016);part(H,oval(.01,cy+.205,.03,.03,16),0x4a5568,.016,.008);line(H,[[-.04,cy+.24],[-.01,cy+.27]],.012,0xffffff,.018)}
  if(O.hat){const b=cy+.245,hg=new THREE.Group();hg.position.set(0,b,.02);hg.rotation.z=-.035;H.add(hg);
   if(O.tophat){part(hg,oval(.01,0,.44,.05),O.hat,0,K);part(hg,rr(.005,.21,.34,.42,.03),O.hat,.006,K);part(hg,rr(.005,.07,.345,.075,.0),O.band,.009,0);add(hg,new THREE.ShapeGeometry(poly(rr(-.1,.26,.06,.3,.02))),0x3a3a44,.01)}
   else{part(hg,oval(.01,0,.45,.05),O.hat,0,K);part(hg,[[-.27,.02],[.28,.02],[.262,.165],[-.252,.165]],O.hat,.006,K);part(hg,[[-.265,.038],[.275,.038],[.266,.098],[-.256,.098]],O.band,.009,0);part(hg,oval(.005,.165,.258,.038),0xf6cd78,.012,D)}}
  this.hands=[0,1].map(()=>{const h=new THREE.Group();g.add(h);part(h,oval(0,0,.043,.04),0xf7e6da,0,.018);return h});}
 face(face,t){const F=this.F;clear(F);const cy=.32,z=.016;const blink=((t+this.kind.charCodeAt(1)*.31)%2.8)<.12;const ex=[.055,.215],ey=cy+.005;
  const bar=(x,y,tilt,w=.115)=>part(F,[[x-w/2,y-tilt],[x+w/2,y+tilt],[x+w/2-.008,y+tilt+.03],[x-w/2+.004,y-tilt+.032]],INK,z,0);
  if(face==='grin')bar(.085,cy+.12,-.012);else if(face==='angry'){bar(.06,cy+.085,-.032,.1);bar(.22,cy+.085,.028,.08)}else if(face==='smug'){bar(.085,cy+.125,-.018)}
  else{const up=face==='laugh'?.125:.15,tl=face==='panic'||face==='sad'?.028:.008;bar(.045,cy+up,tl,.1);bar(.22,cy+up,-tl,.08)}
  for(const x of ex){if(face==='laugh')line(F,curve([x-.035,ey-.005],[x,ey+.05],[x+.035,ey-.005]),.022,INK,z);
   else if(face==='shock'||face==='panic'){part(F,oval(x,ey,.047,.055),0xffffff,z,.015);part(F,oval(x+.008,ey,.016,.02),INK,z+.003,0)}
   else if(blink)line(F,[[x-.03,ey],[x+.03,ey]],.018,INK,z);
   else part(F,[[x-.033,ey+.012],[x+.033,ey+.012],...curve([x+.024,ey-.004],[x+.004,ey-.04],[x-.022,ey-.004])],INK,z,0)}
  const mx=.15,my=cy-.115;
  if(face==='laugh'){const o=.075+.035*Math.abs(Math.sin(t*14));part(F,[[mx-.085,my+.03],[mx+.085,my+.04],...curve([mx+.085,my+.04],[mx,my-o*1.9],[mx-.085,my+.03])],0x6e1424,z,.016);part(F,oval(mx,my-o*.55,.04,.018),0xe8667a,z+.003,0)}
  else if(face==='shock'||face==='panic'){part(F,oval(mx,my-.02,.036,.05+.009*Math.sin(t*16)),0x6e1424,z,.016)}
  else if(face==='angry'||face==='sad')line(F,curve([mx-.045,my-.012],[mx,my+.012],[mx+.045,my-.012]),.017,INK,z);
  else{line(F,curve([mx-.055,my+.008],[mx+.005,my-.045],[mx+.065,my+.012]),.012,INK,z);line(F,[[mx+.052,my+.025],[mx+.078,my]],.011,INK,z)}
  if(this.O.stache)line(F,curve([mx-.075,my+.035],[mx,my+.095],[mx+.08,my+.035]),.034,this.O.mcol||this.O.hair,z+.004);
  if(this.O.specs){for(const x of ex)line(F,oval(x,ey,.062,.062,24).concat([oval(x,ey,.062,.062,24)[0]]),.011,INK,z+.006);line(F,[[ex[0]+.062,ey],[ex[1]-.062,ey]],.011,INK,z+.006)}
  if(this.O.mono){const x=ex[1];line(F,oval(x,ey,.07,.07,24).concat([oval(x,ey,.07,.07,24)[0]]),.014,0xc9a24a,z+.006);line(F,curve([x+.04,ey-.06],[x+.12,ey-.2],[x+.05,ey-.38]),.006,0xc9a24a,z+.006)}}
 pose(t,{at=[0,0,0],handL,handR,face='grin',tilt=0,lean=0,dir=1,sit=false,cam=Ricks.cam}){
  const g=this.g;g.position.set(...at);g.scale.set(dir*.7,.7,.7);g.rotation.set(0,Math.atan2(cam.position.x-at[0],cam.position.z-at[2]),0);g.updateMatrixWorld(true);
  const br=Math.sin(t*3+this.kind.charCodeAt(1)),bounce=face==='laugh'?Math.abs(Math.sin(t*14))*.045:0;
  this.T.position.y=br*.007+bounce;this.T.rotation.z=-lean*.6*dir+Math.sin(t*1.8)*.016;this.H.rotation.z=tilt*.7*dir+Math.sin(t*1.4)*.035+(face==='laugh'?Math.sin(t*14)*.05:0)+(face==='panic'?Math.sin(t*22)*.05:0);this.T.updateMatrix();
  this.face(face,t);[this.back,this.legs,this.arms||(this.arms=(()=>{const a=new THREE.Group();g.add(a);return a})())].forEach(clear);this.shadow.visible=!sit;
  const n=V(0,0,1).applyQuaternion(g.quaternion),o=g.position.clone().addScaledVector(n,.1);
  const flat=w=>{const d=V(...w).sub(cam.position);const k=o.clone().sub(cam.position).dot(n)/d.dot(n);const p=g.worldToLocal(cam.position.clone().addScaledVector(d,k));return[p.x,p.y]};
  let A=handL?flat(handL):null,B=handR?flat(handR):null,near,far=null;
  if(this.kind==='hero'&&A&&B&&Math.abs(A[0]-B[0])<.3&&A[0]>.3){near=A}else if(A&&B){[far,near]=A[0]<B[0]?[A,B]:[B,A]}else near=B||A||[.17,.58+br*.008];
  const arm=(grp,sx,p,z,hi)=>{const S=V(sx,.88,0).applyMatrix4(this.T.matrix);const D=Math.hypot(p[0]-S.x,p[1]-S.y)||.1,st=clamp(D/.56,1,1.5),a=.3*st,b=.29*st,d=clamp(D,.1,a+b-.002),ux=(p[0]-S.x)/D,uy=(p[1]-S.y)/D;
   const ex=S.x+ux*d,ey=S.y+uy*d,k=(a*a-b*b+d*d)/(2*d),q=Math.sqrt(Math.max(0,a*a-k*k));let E=[S.x+ux*k-uy*q,S.y+uy*k+ux*q];const E2=[S.x+ux*k+uy*q,S.y+uy*k-ux*q];if(E2[1]<E[1])E=E2;
   line(grp,[[S.x,S.y],E,[ex,ey]],.025,0x2a1710,z);const h=this.hands[hi];h.visible=true;h.position.set(ex,ey,z+.02)};
  const out=p=>p&&p[1]>1.0&&Math.abs(p[0])<.52?[.52*(p[0]<-.05?-1:1),Math.min(p[1],1.22)]:p;near=out(near);far=out(far);
  this.hands.forEach(h=>h.visible=false);arm(this.arms,-.05,near,.06,1);if(far)arm(this.back,.08,far,-.015,0);
  if(!sit){line(this.legs,[[-.005,.36],[-.012,.19],[0,.04]],.025,INK,-.008);part(this.legs,[[-.055,0],[-.05,.055],[.04,.065],[.11,.03],[.105,0]],0x2a1710,-.006,.014)}
  g.traverse(m=>{m.castShadow=false})}
}
export {part,line,add,rr,oval,curve,poly,INK,clear};
