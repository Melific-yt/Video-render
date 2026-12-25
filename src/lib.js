import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const rand=s=>()=>((s=(s*16807)%2147483647)-1)/2147483646;
export const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.65,metalness:0,...o});
export const mesh=(g,m,p,parent,shadow=true)=>{const x=new THREE.Mesh(g,m);if(p)x.position.set(...p);x.castShadow=shadow;x.receiveShadow=true;parent&&parent.add(x);return x};
export const rbox=(w,h,d,r=.05,s=3)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01));
export const sph=(r,w=28,h=20,...a)=>new THREE.SphereGeometry(r,w,h,...a);
export const cyl=(a,b,h,s=24,open=false)=>new THREE.CylinderGeometry(a,b,h,s,1,open);
export const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14);
const OL=new Map();
export function outline(m,t=.008){ if(!OL.has(t)){const o=new THREE.MeshBasicMaterial({color:0x17121c,side:THREE.BackSide});
 o.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(normal)*${t.toFixed(4)};`)};o.customProgramCacheKey=()=>'ol'+t;OL.set(t,o)}
 const x=new THREE.Mesh(m.geometry,OL.get(t));x.userData.ol=true;m.add(x);return m}
export function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
export function speckle(g,w,h,n,a,seed=3){const r=rand(seed);for(let i=0;i<n;i++){const v=r()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${r()*a})`;g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}}
export function rrShape(w,h,r,S=new THREE.Shape()){const x=-w/2,y=-h/2;S.moveTo(x+r,y);S.lineTo(x+w-r,y);S.quadraticCurveTo(x+w,y,x+w,y+r);S.lineTo(x+w,y+h-r);S.quadraticCurveTo(x+w,y+h,x+w-r,y+h);S.lineTo(x+r,y+h);S.quadraticCurveTo(x,y+h,x,y+h-r);S.lineTo(x,y+r);S.quadraticCurveTo(x,y,x+r,y);return S}
export const ring=(w,h,r,t,d,b=.012)=>{const s=rrShape(w+t*2,h+t*2,r+t);s.holes.push(rrShape(w,h,r,new THREE.Path()));return new THREE.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:16})};
export const ext=(pts,d,b=.02)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:3})};
