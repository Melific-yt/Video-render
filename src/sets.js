import {THREE,V,M,mesh,rbox,sph,cyl,cap,ext,ring,rrShape,canvasTex,speckle,rand,mergeGeometries,outline,clamp} from './lib.js';
export function skyTex(renderer,mode){const sc=new THREE.Scene();const mat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{m:{value:mode}},
vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 d;uniform float m;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 r=normalize(d);float y=r.y;vec3 sd=normalize(m<.5?vec3(.35,.13,-1.):vec3(-.5,.35,-1.));float s=max(dot(r,sd),0.);vec3 c;
 if(m<.5){c=mix(vec3(1.,.66,.4),vec3(.42,.52,.74),smoothstep(0.,.22,y));c=mix(c,vec3(.1,.2,.45),smoothstep(.18,.7,y));
  float cl=smoothstep(.46,.74,fb(r*vec3(2.4,8.,2.4)+3.))*smoothstep(.02,.14,y);float lit=clamp((fb(r*vec3(2.4,8.,2.4)+3.)-fb(r*vec3(2.4,8.,2.4)+vec3(3.,2.72,3.)))*5.+.45,0.,1.);
  c=mix(c,mix(vec3(.36,.27,.42),vec3(1.,.72,.52),lit),cl*.92);c+=vec3(1.,.6,.25)*pow(s,14.)*.5+vec3(1.,.9,.7)*smoothstep(.9993,.9997,s)*2.;
  if(y<0.)c=mix(vec3(.75,.5,.4),vec3(.22,.17,.18),smoothstep(0.,-.12,y));}
 else{c=mix(vec3(.72,.84,.96),vec3(.22,.48,.84),smoothstep(0.,.2,y));c=mix(c,vec3(.015,.07,.23),smoothstep(.15,.8,y));
  c+=vec3(1.,.9,.8)*pow(s,40.)*.6+vec3(1.)*smoothstep(.9994,.9997,s)*2.;c=mix(c,vec3(.9,.94,1.),smoothstep(.52,.8,fb(r*vec3(3.,22.,3.)))*smoothstep(.02,.1,y)*(1.-smoothstep(.2,.4,y))*.55);
  if(y<0.){vec2 q=r.xz/(-y+.04);float a=fb(vec3(q*.9,1.)),b=fb(vec3(q*.9+vec2(-.12,.1),1.));float cv=smoothstep(.4,.66,a);
   vec3 cc=mix(vec3(.45,.56,.73),vec3(1.,.97,.93),clamp((a-b)*7.+.55,0.,1.));vec3 g=mix(vec3(.2,.36,.58),cc,cv);c=mix(g,vec3(.74,.85,.96),exp(y*14.));}}
 gl_FragColor=vec4(pow(c,vec3(1.)),1.);}`});
 sc.add(new THREE.Mesh(new THREE.SphereGeometry(10,64,48),mat));
 const rt=new THREE.WebGLCubeRenderTarget(1024,{colorSpace:THREE.SRGBColorSpace,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 const cc=new THREE.CubeCamera(.1,50,rt);cc.update(renderer,sc);
 const pm=new THREE.PMREMGenerator(renderer);const env=pm.fromScene(sc,0,.1,50).texture;return{bg:rt.texture,env}}

const winTex=(cols,rows,lit,base)=>canvasTex(512,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const r=rand(9);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){g.fillStyle=r()<lit?'#ffd89a':['#35465c','#4c647e','#27374c'][x%3];g.fillRect(x*w/cols+3,y*h/rows+8,w/cols-6,h/rows-16)}});

export function airplane(stripe){const g=new THREE.Group();const paint=M(0xeef1f6,{metalness:.35,roughness:.25}),sm=M(stripe,{metalness:.3,roughness:.3}),dark=M(0x151b28,{metalness:.8,roughness:.1}),gm=M(0x9aa1ad,{metalness:.85,roughness:.3}),rub=M(0x14141a,{roughness:.9});
 const prof=[[.001,-9],[.25,-8.7],[.55,-7.4],[.92,-5.2],[1,-3],[1,4.6],[.94,5.8],[.72,6.9],[.36,7.6],[.001,7.85]].map(p=>new THREE.Vector2(...p));
 const f=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60),48),paint,null,g);f.rotation.z=-Math.PI/2;
 for(const s of[-1,1]){mesh(rbox(10.6,.11,.03,.012),sm,[-.4,-.2,s*.985],g);mesh(rbox(10.6,.035,.03,.012),sm,[-.4,-.38,s*.93],g);
  for(let i=0;i<24;i++){const w=mesh(rbox(.17,.25,.04,.07),dark,[-4.6+i*.39,.17,s*.977],g,false);w.rotation.x=-s*.17;mesh(ring(.17,.25,.07,.022,.012,.004),gm,[-4.6+i*.39,.17,s*.985],g,false).rotation.x=-s*.17}
  for(const x of[-5.3,5.1]){mesh(ring(.34,.78,.12,.015,.01,.003),gm,[x,0,s*.99],g,false)}
  const cw=mesh(rbox(.45,.2,.05,.06),dark,[6.62,.36,s*.66],g);cw.rotation.set(-s*.5,s*.33,-.28);
  const wing=mesh(ext([[1.5,0],[-1,0],[-3.3,6.6],[-2.5,6.6]],.1,.05),paint,[0,-.45,0],g);wing.rotation.x=s*Math.PI/2-s*.08;
  const wl=mesh(ext([[-2.5,0],[-3.3,0],[-3.75,.9],[-3.45,.9]],.05),sm,[0,-.45+.52,s*6.55],g);
  const eng=new THREE.Group();eng.position.set(.3,-1,s*2.5);g.add(eng);const n=[[.34,-1],[.48,-.5],[.56,.3],[.54,.75],[.46,.85],[.42,.8],[.4,.45]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(n,40),M(0xe6e9ef,{metalness:.5,roughness:.22,side:2}),null,eng).rotation.z=-Math.PI/2;
  mesh(new THREE.TorusGeometry(.5,.045,12,40),gm,[.82,0,0],eng).rotation.y=Math.PI/2;
  const fan=new THREE.Group();fan.position.x=.55;eng.add(fan);for(let i=0;i<18;i++){const b=new THREE.Group();b.rotation.x=i*Math.PI/9;fan.add(b);mesh(rbox(.03,.38,.085,.01),gm,[0,.21,0],b,false).rotation.y=.6}
  mesh(new THREE.ConeGeometry(.13,.28,24),paint,[.12,0,0],fan).rotation.z=-Math.PI/2;mesh(cyl(.4,.4,.05),dark,[-.08,0,0],fan).rotation.z=Math.PI/2;g.userData.fans=[...(g.userData.fans||[]),fan];
  mesh(rbox(1,.4,.09,.03),paint,[-.1,-.55,s*2.5],g);
  const st=mesh(ext([[-6.3,0],[-7.7,0],[-9,2.8],[-8.4,2.8]],.06,.03),paint,[0,.15,0],g);st.rotation.x=s*Math.PI/2-s*.07;}
 mesh(ext([[-5.6,.7],[-8.2,.7],[-9.2,3.9],[-8,3.9]],.14,.05),sm,[0,0,-.07],g);
 const gear=g.userData.gear=new THREE.Group();g.add(gear);for(const[x,z]of[[5,0],[-1,1.1],[-1,-1.1]]){mesh(cyl(.07,.07,1),gm,[x,-1.35,z],gear);for(const s of[-1,1]){const w=mesh(cyl(.3,.3,.18,28),rub,[x,-1.85,z+s*.17],gear);w.rotation.x=Math.PI/2;mesh(cyl(.14,.14,.2),gm,[x,-1.85,z+s*.17],gear).rotation.x=Math.PI/2}}
 return g}

export function airport(sky){const sc=new THREE.Scene();sc.background=sky.bg;sc.environment=sky.env;sc.environmentIntensity=.75;sc.fog=new THREE.Fog(0xd9a184,40,170);
 const gt=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#6d6669';g.fillRect(0,0,w,h);speckle(g,w,h,26000,.16);const r=rand(5);for(let i=0;i<60;i++){const x=r()*w,y=r()*h,q=30+r()*120;const gr=g.createRadialGradient(x,y,0,x,y,q);gr.addColorStop(0,'rgba(20,16,18,.22)');gr.addColorStop(1,'rgba(20,16,18,0)');g.fillStyle=gr;g.fillRect(x-q,y-q,q*2,q*2)}
  g.strokeStyle='rgba(20,16,20,.55)';g.lineWidth=4;for(let i=0;i<=1024;i+=512){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},[28,28]);
 const gr=mesh(new THREE.PlaneGeometry(240,240),M(0xffffff,{map:gt,roughness:.6,metalness:.1}),null,sc);gr.rotation.x=-Math.PI/2;
 const yel=M(0xf2b51d,{roughness:.6}),wh=M(0xe9e4da,{roughness:.6});
 mesh(rbox(80,.012,.12,.003),yel,[0,.006,1.9],sc);for(let i=-20;i<20;i++)mesh(rbox(1.6,.012,.22,.003),wh,[i*3.2,.006,-9],sc);for(const z of[-6,-12])mesh(rbox(160,.012,.14,.003),wh,[0,.006,z],sc);
 const term=M(0xffffff,{map:winTex(16,3,.45,'#c9bdb4'),emissive:0xffffff,emissiveMap:winTex(16,3,.45,'#000'),emissiveIntensity:.35});
 for(const[x,w,h]of[[-30,22,5],[-6,20,7],[20,24,4.5]]){mesh(new THREE.BoxGeometry(w,h,6),term,[x,h/2,-42],sc);mesh(rbox(w+1,.5,7,.2),M(0x8d8790,{metalness:.5}),[x,h+.2,-42],sc)}
 mesh(cyl(.9,1.3,15),M(0xd8cfc6),[11,7.5,-48],sc);mesh(cyl(2.6,1.8,2.2,10),M(0x2a3c55,{metalness:.9,roughness:.08}),[11,16,-48],sc);mesh(cyl(2.9,2.9,.35,10),M(0xd8cfc6),[11,17.3,-48],sc);mesh(cyl(.06,.06,3),M(0x777777),[11,19,-48],sc);mesh(sph(.2),new THREE.MeshBasicMaterial({color:0xff5040}),[11,20.6,-48],sc);
 const r=rand(21);for(let i=0;i<30;i++){const h=8+r()*16;const m=mesh(new THREE.ConeGeometry(14+r()*12,h,7),new THREE.MeshBasicMaterial({color:i%2?0x8c6c84:0x7a5c7a}),[-150+i*11,h/2-2,-115-r()*25],sc,false)}
 for(const x of[-18,-9,17,26]){mesh(cyl(.08,.13,8),M(0x55525c,{metalness:.6}),[x,4,-24],sc);mesh(rbox(1.1,.28,.3,.06),new THREE.MeshBasicMaterial({color:0xfff0c4}),[x,8,-24],sc)}
 for(const[x,z,ry,c]of[[-22,-26,.35,0x2f9e68],[25,-30,2.7,0xe58a1f]]){const p=airplane(c);p.position.set(x,2.15,z);p.rotation.y=ry;sc.add(p)}
 for(const[x,z]of[[-4.3,.8],[5,.4],[-6,-4],[6.5,-3.5]]){mesh(new THREE.ConeGeometry(.17,.55,20),M(0xff6a13),[x,.29,z],sc);mesh(rbox(.45,.05,.45,.01),M(0x222228),[x,.025,z],sc);mesh(cyl(.085,.11,.09),wh,[x,.33,z],sc)}
 const cart=new THREE.Group();cart.position.set(-6.5,0,-6);sc.add(cart);mesh(rbox(2.4,.2,1.2,.06),yel,[0,.55,0],cart);const cols=[0x8a3040,0x2a4a7a,0x333338,0x3c6b4a,0xa86a2c];for(let i=0;i<9;i++)mesh(rbox(.6,.4+r()*.25,.45,.09),M(cols[i%5]),[-.8+(i%4)*.55,.9+Math.floor(i/4)*.45,(r()-.5)*.4],cart);for(const x of[-.9,.9])for(const z of[-.6,.6])mesh(cyl(.25,.25,.15),M(0x151518),[x,.25,z],cart).rotation.x=Math.PI/2;
 const box=new THREE.Group();box.position.set(2.5,0,.75);box.rotation.y=-.4;sc.add(box);mesh(rbox(.62,.26,.3,.05),M(0xc62f2a,{metalness:.5,roughness:.35}),[0,.14,0],box);mesh(new THREE.TorusGeometry(.12,.022,8,20,Math.PI),M(0x333338,{metalness:.8}),[0,.27,0],box);
 lights(sc,0xffc48a,3.1,[6,5,7],0xaac4ff,0x6a4a44,.85);return sc}
export function lights(sc,col,I,pos,sky,gnd,hi){const d=new THREE.DirectionalLight(col,I);d.position.set(...pos);d.castShadow=true;d.shadow.mapSize.set(1024,1024);const c=d.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.far=50;d.shadow.bias=-.0004;d.shadow.normalBias=.025;d.shadow.radius=4;sc.add(d);d.castShadow=sc.fog?.near!==7;sc.add(new THREE.HemisphereLight(sky,gnd,hi));const rim=new THREE.DirectionalLight(0xbcd4ff,1.3);rim.position.set(-6,4,-5);sc.add(rim);return d}

// story airplane section with the big window
export function hull(stripe){const g=new THREE.Group();const R=1.15,cy=1.75,zc=-1.44;const paint=M(0xeceff5,{metalness:.35,roughness:.26}),sm=M(stripe,{metalness:.3,roughness:.3}),gm=M(0xaab1bd,{metalness:.9,roughness:.25});
 const prof=[[.001,-3.3],[.45,-3.1],[.85,-2.5],[1.1,-1.6],[1.15,-.6],[1.15,9]].map(p=>new THREE.Vector2(...p));
 const f=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60),96),paint,[2.6,cy,zc],g);f.rotation.z=-Math.PI/2;
 const onS=y=>zc+Math.sqrt(R*R-(y-cy)**2);
 for(const[y,h]of[[1.02,.13],[.85,.04]]){mesh(rbox(9.4,h,.035,.012),sm,[5,y,onS(y)],g).rotation.x=Math.asin((cy-y)/R)}
 for(let i=0;i<60;i++)for(const y of[2.45,.72,1.2]){if(i%2)mesh(sph(.012,8,6),gm,[-.6+i*.15,y,onS(y)+.002],g,false)}
 for(const x of[2.55,3.45]){const z=onS(1.75);mesh(ring(.34,.5,.15,.05,.03),gm,[x,1.75,z-.04],g);mesh(new THREE.ShapeGeometry(rrShape(.34,.5,.15)),M(0x1b2740,{metalness:.95,roughness:.06}),[x,1.75,z+.012],g)}
 // engine nacelle + belly
 mesh(cyl(.28,.28,.5),gm,[1.9,.45,-.9],g).rotation.z=Math.PI/2;
 for(const x of[2.3,3.1]){mesh(cyl(.07,.07,.6),gm,[x,.4,-.45],g);for(const s of[-1,1]){const w=mesh(new THREE.TorusGeometry(.17,.1,16,32),M(0x121217,{roughness:.85}),[x+s*.16,.27,-.45],g);w.rotation.y=Math.PI/2;mesh(cyl(.13,.13,.1),gm,[x+s*.16,.27,-.45],g).rotation.z=Math.PI/2}}
 // the story window
 const W={x:1.12,y:1.52,w:.64,h:.84};W.z=onS(1.52)+.02;
 mesh(ring(W.w,W.h,.27,.09,.07,.025),gm,[W.x,W.y,W.z-.04],g);mesh(ring(W.w+.2,W.h+.2,.36,.03,.04),sm,[W.x,W.y,W.z-.06],g);
 for(let i=0;i<22;i++){const a=i/22*6.283;mesh(sph(.014,8,6),M(0x666c78,{metalness:.8}),[W.x+Math.cos(a)*(W.w/2+.045),W.y+Math.sin(a)*(W.h/2+.045),W.z+.055],g,false)}
 const sg=new THREE.ShapeGeometry(rrShape(W.w,W.h,.27),24);const uv=sg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/W.w+.5,uv.getY(i)/W.h+.5);
 mesh(sg,M(0x8fb8e6,{metalness:.9,roughness:.04,envMapIntensity:1.3}),[W.x,W.y,W.z+.004],g,false);
 const c=document.createElement('canvas');c.width=512;c.height=672;const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 mesh(sg,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),[W.x,W.y,W.z+.012],g,false);
 let key='';g.userData={W,draw(hole,frost,crack){const k=[hole,frost,crack].map(v=>v.toFixed(2)).join();if(k===key)return;key=k;const x=c.getContext('2d');x.clearRect(0,0,512,672);
  x.fillStyle='rgba(255,255,255,.13)';for(const[a,b]of[[60,80],[180,20],[380,50]]){x.beginPath();x.moveTo(a,0);x.lineTo(a+b,0);x.lineTo(a+b-280,672);x.lineTo(a-280,672);x.fill()}
  if(frost>0){x.fillStyle=`rgba(222,240,255,${frost*.55})`;x.fillRect(0,0,512,672);const r=rand(4);x.lineCap='round';
   const br=(px,py,a,L,d)=>{const ex=px+Math.cos(a)*L,ey=py+Math.sin(a)*L;x.strokeStyle=`rgba(248,253,255,${.5+d*.15})`;x.lineWidth=d*1.6;x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();if(d>1)for(const t of[.3,.55,.8])for(const s of[-1,1])br(px+(ex-px)*t,py+(ey-py)*t,a+s*.95,L*.34,d-1)};
   for(let i=0;i<46;i++){const a=r()*6.283,px=256+Math.cos(a)*300,py=336+Math.sin(a)*390;br(px,py,a+3.1416+(r()-.5),frost*(100+r()*170),3)}}
  if(crack>0){const r=rand(12);const paths=[];for(let i=0;i<13;i++){const a=i*6.283/13+r()*.35;const p=[[290,300]];for(let j=1;j<=8*crack;j++)p.push([290+Math.cos(a)*j*48+(r()-.5)*36,300+Math.sin(a)*j*52+(r()-.5)*36]);paths.push(p)}
   for(let j=1;j<=4*crack;j+=1.3){const p=[];for(let i=0;i<=13;i++){const q=paths[i%13][Math.min(Math.round(j),paths[i%13].length-1)];p.push(q)}paths.push(p)}
   for(const[w,col]of[[10,'rgba(10,20,40,.85)'],[3.5,'#fff']]){x.strokeStyle=col;x.lineWidth=w;for(const p of paths){x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()}}}
  if(hole>0){x.strokeStyle='#fff';x.lineWidth=6;const r=rand(8);for(let i=0;i<13;i++){const a=i*.49+r()*.2,L=40+r()*90*hole;x.beginPath();x.moveTo(256+Math.cos(a)*40,336+Math.sin(a)*40);x.lineTo(256+Math.cos(a+.08)*(40+L*.5),336+Math.sin(a+.08)*(40+L*.5));x.lineTo(256+Math.cos(a)*(40+L),336+Math.sin(a)*(40+L));x.stroke()}
   x.fillStyle='#05040a';x.beginPath();x.arc(256,336,36*hole,0,7);x.fill();x.strokeStyle='#dfe8f5';x.lineWidth=9;x.stroke()}
  tex.needsUpdate=true}};
 g.userData.draw(0,0,0);return g}

export function cabin(skyAlt){const sc=new THREE.Scene();sc.background=new THREE.Color(0x2a2830);sc.environment=skyAlt.env;sc.environmentIntensity=.25;sc.fog=new THREE.Fog(0x6d6468,7,20);
 const B={};const add=(mat,geo,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{const m=new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s));let g=geo.clone();g=g.index?g.toNonIndexed():g;g.applyMatrix4(m);(B[mat.uuid]??={mat,list:[]}).list.push(g)};
 const wall=M(0xe9e3da,{roughness:.8,side:2}),ceil=M(0xf4f1ec,{roughness:.9,side:2,envMapIntensity:.3}),trim=M(0xb9b4b0,{roughness:.4,metalness:.3}),dk=M(0x383a46,{roughness:.6}),chrome=M(0xc7ccd6,{metalness:.9,roughness:.25});
 const fab=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#24427a';g.fillRect(0,0,w,h);speckle(g,w,h,5000,.14);g.fillStyle='#d9a441';for(let y=16;y<h;y+=32)for(let x=16+(y%64?16:0);x<w;x+=32)g.fillRect(x,y,4,4)},[2,2]);
 const seat=M(0xffffff,{map:fab,roughness:.95}),leather=M(0x1d2c52,{roughness:.5}),cover=M(0xf3efe8,{roughness:.9}),scr=new THREE.MeshBasicMaterial({color:0x3f86d8}),glow=new THREE.MeshBasicMaterial({color:0xffe9c2}),blue=new THREE.MeshBasicMaterial({color:0x58c8ff}),green=new THREE.MeshBasicMaterial({color:0x46e08a});
 const carpet=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3a2f45';g.fillRect(0,0,w,h);speckle(g,w,h,7000,.2);g.strokeStyle='rgba(210,160,90,.35)';g.lineWidth=5;for(let i=-256;i<512;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke()}},[4,20]);
 const fl=mesh(new THREE.PlaneGeometry(4.2,22),M(0xffffff,{map:carpet,roughness:1}),[0,0,-7],sc);fl.rotation.x=-Math.PI/2;
 const sky=new THREE.MeshBasicMaterial({map:canvasTex(128,160,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3577d0');gr.addColorStop(.6,'#bfe0ff');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fillRect(0,0,w,h)}),fog:false});
 for(const s of[-1,1]){add(wall,new THREE.PlaneGeometry(22,1.5),[s*1.92,.75,-7],[0,-s*Math.PI/2,0]);add(wall,new THREE.PlaneGeometry(22,.62),[s*1.82,1.79,-7],[s*.33,-s*Math.PI/2,0],[1,1,1]);
  add(trim,rbox(.05,.05,22,.02),[s*1.9,.82,-7]);add(blue,rbox(.02,.015,22,.005),[s*1.9,.06,-7]);add(glow,rbox(.04,.02,22,.008),[s*1.58,2.14,-7]);
  // bins
  add(ceil,ext([[0,0],[.5,.05],[.58,.2],[.5,.42],[0,.42]],.001),[0,0,0],[0,0,0],[0,0,0]);
  for(let i=0;i<17;i++){const z=2.6-i*1.15;add(ceil,rbox(.62,.34,1.12,.13),[s*1.4,1.98,z],[0,0,s*.22]);add(chrome,rbox(.03,.03,.26,.012),[s*1.11,1.83,z],[0,0,s*.22]);add(dk,rbox(.5,.035,1.12,.012),[s*1.33,1.77,z],[0,0,s*.06]);
   for(const k of[-.18,.02,.22]){add(chrome,cyl(.035,.035,.02,14),[s*1.3,1.75,z+k]);add(glow,cyl(.018,.018,.025,10),[s*1.3,1.745,z+k])}}
  for(let i=0;i<20;i++){const z=1.9-i*.8;add(trim,ring(.27,.4,.12,.045,.02),[s*1.915,1.22,z],[0,-s*Math.PI/2,0]);add(sky,new THREE.ShapeGeometry(rrShape(.27,.4,.12)),[s*1.912,1.22,z],[0,-s*Math.PI/2,0]);add(ceil,rbox(.02,.09+(i*7%5)*.035,.26,.008),[s*1.9,1.39-(i*7%5)*.017,z])}}
 add(ceil,new THREE.CylinderGeometry(1.55,1.55,22,48,1,true,Math.PI-1.2,2.4),[0,.9,-7],[Math.PI/2,0,0],[1.19,1,1]);
 for(const x of[-.35,.35])add(glow,rbox(.09,.02,22,.008),[x,2.47,-7]);
 for(let r=0;r<11;r++){const z=-1.1-r*.95;for(const x of[-1.55,-1.07,-.59,.59,1.07,1.55]){
   add(seat,rbox(.45,.14,.46,.06),[x,.43,z]);add(seat,rbox(.44,.72,.14,.07),[x,.85,z-.25],[-.12,0,0]);add(seat,rbox(.34,.26,.17,.08),[x,1.22,z-.295],[-.12,0,0]);add(cover,rbox(.27,.15,.02,.008),[x,1.25,z-.2],[-.12,0,0]);
   add(leather,rbox(.3,.38,.04,.015),[x,.83,z-.165],[-.12,0,0]);for(const d of[-.205,.205]){add(dk,rbox(.055,.07,.42,.025),[x+d,.62,z-.02]);add(seat,rbox(.07,.5,.09,.033),[x+d*.86,.85,z-.22],[-.12,0,0])}
   add(chrome,cyl(.028,.028,.4,10),[x,.2,z]);
   add(dk,rbox(.34,.24,.012,.005),[x,.98,z-.352],[-.12,0,0]);add(scr,new THREE.PlaneGeometry(.3,.19),[x,.98,z-.361],[.12,Math.PI,0])}
  for(const s of[-1,1])add(green,rbox(.015,.015,.14,.004),[s*.34,.012,z])}
 add(wall,new THREE.PlaneGeometry(4,2.7),[0,1.3,-12.6]);for(let i=0;i<11;i++)add(M(0x7a1f38,{roughness:.9}),cyl(.09,.09,1.9,12),[-.95+i*.19,.98,-12.45]);add(green,rbox(.5,.15,.05,.02),[0,2.12,-12.3]);
 for(const k in B){const{mat,list}=B[k];const g=mergeGeometries(list.filter(g=>g.attributes.uv));if(g){const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=mat===seat;sc.add(m)}}
 const d=lights(sc,0xfff0da,1.1,[1,6,3],0xfff3e4,0x5b4f66,1.0);for(const[z,c]of[[-1,0xffd9a0],[-6,0xbfd8ff]]){const p=new THREE.PointLight(c,1.6,6);p.position.set(0,2,z);sc.add(p)}
 // the holed window: big porthole on the left wall
 const hw=new THREE.Group();hw.position.set(-1.58,1.38,-1.05);hw.rotation.y=Math.PI/2-.55;sc.add(hw);mesh(ring(.46,.62,.2,.11,.06,.025),ceil,[0,0,-.04],hw);mesh(new THREE.ShapeGeometry(rrShape(.46,.62,.2)),sky,[0,0,0],hw);
 mesh(new THREE.CircleGeometry(.04,24),new THREE.MeshBasicMaterial({color:0x0a0810}),[0,0,.008],hw);for(let i=0;i<9;i++){const a=i*.7;const l=mesh(rbox(.11,.009,.004,.002),new THREE.MeshBasicMaterial({color:0xffffff}),[Math.cos(a)*.11,Math.sin(a)*.11,.01],hw,false);l.rotation.z=a}
 sc.userData.hole=hw.position.clone();return sc}

export function diagram(sky){const sc=new THREE.Scene();sc.background=sky.bg;sc.environment=sky.env;
 sc.backgroundIntensity=.38;const gm=M(0xd5dae4,{metalness:.95,roughness:.22}),wallm=M(0xeae6df,{roughness:.5});const panes=[];
 for(let i=0;i<3;i++){const p=new THREE.Group();sc.add(p);
  const gl=new THREE.MeshPhysicalMaterial({color:0x5fbcff,metalness:.2,roughness:.03,transparent:true,opacity:.46,clearcoat:1,depthWrite:false,envMapIntensity:2});
  mesh(new THREE.ExtrudeGeometry(rrShape(1.1,1.6,.45),{depth:.04,bevelThickness:.012,bevelSize:.012,curveSegments:32}),gl,[0,0,-.02],p,false);
  const fm=i==2?M(0xd5dae4,{metalness:.9,roughness:.25,emissive:0x000000}):gm;mesh(ring(1.1,1.6,.45,.085,.075,.02),fm,[0,0,-.035],p);
  for(const[dx,w]of[[-.22,.1],[-.04,.035]]){const s=mesh(new THREE.PlaneGeometry(w,1.1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false}),[dx,.05,.04],p,false);s.rotation.z=-.5}
  panes.push({p,fm})}
 const hole=new THREE.Group();hole.position.set(0,-.55,.05);panes[1].p.add(hole);mesh(new THREE.CircleGeometry(.045,28),new THREE.MeshBasicMaterial({color:0x08101e}),null,hole);mesh(new THREE.TorusGeometry(.052,.012,12,32),gm,null,hole);
 const halo=mesh(new THREE.TorusGeometry(.13,.014,12,48),new THREE.MeshBasicMaterial({color:0xffd028}),null,hole,false);
 const air=[];for(let i=0;i<36;i++)air.push(mesh(sph(.022,10,8),M(0x6fd8ff,{emissive:0x2a90c0,roughness:.2}),null,sc,false));
 const arrows=[];for(let i=0;i<5;i++){const a=new THREE.Group();sc.add(a);const am=M(0xff7a22,{emissive:0x702800,roughness:.35});mesh(cyl(.04,.04,.34),am,[0,0,0],a).rotation.x=Math.PI/2;mesh(new THREE.ConeGeometry(.095,.2,24),am,[0,0,.27],a).rotation.x=Math.PI/2;arrows.push(a)}
 const fogT=canvasTex(256,384,(g,w,h)=>{g.fillStyle='rgba(235,240,248,.85)';g.fillRect(0,0,w,h);const r=rand(6);for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${r()*.6})`;g.beginPath();g.arc(r()*w,r()*h,1+r()*5,0,7);g.fill()}});
 const fg=new THREE.ShapeGeometry(rrShape(1.1,1.6,.45),32);const uv=fg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.1+.5,uv.getY(i)/1.6+.5);
 const fog=mesh(fg,new THREE.MeshBasicMaterial({map:fogT,transparent:true,depthWrite:false}),[0,0,.07],panes[0].p,false);
 lights(sc,0xfff0dd,2,[3,4,5],0xbfd8ff,0x40506a,1);
 sc.userData={panes,hole,halo,air,arrows,fog};return sc}
