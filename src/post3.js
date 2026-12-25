import {THREE} from './lib.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const L='float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}';
const TM=`uniform sampler2D tDiffuse;uniform float ex;varying vec2 vUv;
const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
vec3 fit(vec3 v){return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 col=c.a<.75?c.rgb*.9:clamp(O*fit(I*(c.rgb*ex/.6)),0.,1.);gl_FragColor=vec4(col,1.);}`;
const GLARE=`uniform sampler2D tDiffuse;uniform vec2 sun;uniform vec3 col;uniform float rays;varying vec2 vUv;${L}
void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb;vec2 p=uv,d=(sun-uv)/48.;float g=0.,dc=1.;for(int i=0;i<48;i++){p+=d;g+=max(lum(texture2D(tDiffuse,clamp(p,0.,1.)).rgb)-.7,0.)*dc;dc*=.955;}
 c+=col*g*rays*.11;float s=0.;for(int i=-14;i<=14;i++){s+=max(lum(texture2D(tDiffuse,uv+vec2(float(i)*.011,0.)).rgb)-.86,0.)*(1.-abs(float(i))/15.);}c+=vec3(.35,.55,1.)*s*.13;
 vec2 a=vec2(1.,1.7778);c+=col*exp(-length((uv-sun)*a)*4.2)*.22*rays;vec2 dir=vec2(.5)-sun;
 for(int k=1;k<5;k++){float f=float(k);vec2 gp=vec2(.5)+dir*(f*.45-.4);float q=length((uv-gp)*a);c+=mix(col,vec3(.4,.8,1.),f/5.)*(smoothstep(.035*f,.02*f,q)-.6*smoothstep(.022*f,.0,q))*.045*rays;}
 gl_FragColor=vec4(c,1.);}`;
const GR=`uniform sampler2D tDiffuse;uniform vec3 lo,hi;uniform float time;varying vec2 vUv;${L}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv,c=uv-.5;float r=dot(c,c);vec2 ca=c*r*.011;vec3 col=vec3(texture2D(tDiffuse,uv+ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-ca).b);
 vec3 blur=(texture2D(tDiffuse,uv+vec2(.0012,0.)).rgb+texture2D(tDiffuse,uv-vec2(.0012,0.)).rgb+texture2D(tDiffuse,uv+vec2(0.,.0007)).rgb+texture2D(tDiffuse,uv-vec2(0.,.0007)).rgb)*.25;col+=(col-blur)*.45;
 float l=lum(col);col*=mix(lo,hi,smoothstep(.08,.7,l));col=mix(vec3(lum(col)),col,1.14);col=(col-.5)*1.08+.5;col*=mix(1.,.45,smoothstep(.12,.52,r));col+=(h(uv*vec2(1080.,1920.)+time)-.5)*.03;gl_FragColor=vec4(max(col,0.),1.);}`;
export function makeComposer(R,scene,camera){const s=new THREE.Vector2();R.getSize(s);const rt=new THREE.WebGLRenderTarget(s.x,s.y,{type:THREE.HalfFloatType,samples:4});
 const c=new EffectComposer(R,rt);c.setPixelRatio(1);c.setSize(s.x,s.y);c.renderTarget1.samples=0;const rp=new RenderPass(scene,camera);c.addPass(rp);
 c.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null},ex:{value:1}},vertexShader:VS,fragmentShader:TM}));
 const hide=sc=>sc.traverse(o=>{if(o.isSprite||o.isPoints||o.isReflector||(o.material&&o.material.transparent&&o.material.opacity<.5))o.visible=false});
 const ao=new GTAOPass(scene,camera,s.x,s.y);ao.blendIntensity=.9;ao.updateGtaoMaterial({radius:.22,distanceExponent:1.4,thickness:.6,scale:1.1,samples:16});ao.normalMaterial.side=THREE.DoubleSide;const ov=ao.overrideVisibility.bind(ao);ao.overrideVisibility=()=>{ov();hide(ao.scene)};c.addPass(ao);
 const dof=new BokehPass(scene,camera,{focus:3.6,aperture:.0022,maxblur:.0085});dof.materialDepth.side=THREE.DoubleSide;const dr=dof.render.bind(dof);dof.render=(...a)=>{const saved=[];dof.scene.traverse(o=>saved.push([o,o.visible]));hide(dof.scene);dr(...a);saved.forEach(([o,v])=>o.visible=v)};c.addPass(dof);
 const gl=new ShaderPass({uniforms:{tDiffuse:{value:null},sun:{value:new THREE.Vector2(.5,.8)},col:{value:new THREE.Color()},rays:{value:.5}},vertexShader:VS,fragmentShader:GLARE});c.addPass(gl);
 const bl=new UnrealBloomPass(new THREE.Vector2(s.x/2,s.y/2),.42,.75,.86);const bs=bl.setSize.bind(bl);bl.setSize=(w,h)=>bs(w/2,h/2);c.addPass(bl);bl.setSize(s.x,s.y);
 const gr=new ShaderPass({uniforms:{tDiffuse:{value:null},lo:{value:new THREE.Vector3()},hi:{value:new THREE.Vector3()},time:{value:0}},vertexShader:VS,fragmentShader:GR});c.addPass(gr);c.addPass(new OutputPass());
 return{c,set(sc){rp.scene=ao.scene=dof.scene=sc},ao,dof,gl,gr}}
