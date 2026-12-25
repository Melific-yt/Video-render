import React,{useLayoutEffect,useRef,useState} from 'react';
import {registerRoot,Composition,AbsoluteFill,useCurrentFrame,delayRender,continueRender,staticFile} from 'remotion';
import {world,N,FPS} from './world3.jsx';

const font=delayRender();new FontFace('AB',`url(${staticFile('ab.ttf')})`).load().then(f=>{document.fonts.add(f);continueRender(font)});
const txt=(size,color,stroke)=>({fontFamily:'AB',fontSize:size,color,WebkitTextStroke:`${stroke}px #000`,paintOrder:'stroke fill',whiteSpace:'nowrap',textShadow:'0 5px 14px rgba(0,0,0,.45)'});
const V=()=>{const f=useCurrentFrame(),ref=useRef(),[h]=useState(()=>delayRender('gl',{timeoutInMilliseconds:240000})),[o,setO]=useState({labels:[],flash:0});
 useLayoutEffect(()=>{setO(world(ref.current).render(f));continueRender(h)},[f]);
 const c=o.cap;
 return <AbsoluteFill style={{background:'#000'}}>
  <canvas ref={ref} style={{width:1080,height:1920}}/>
  <AbsoluteFill style={{background:'radial-gradient(ellipse 80% 70% at 50% 48%,transparent 55%,rgba(8,4,16,.48))'}}/>
  <AbsoluteFill style={{background:"url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>\")",opacity:.085,mixBlendMode:'overlay'}}/><AbsoluteFill style={{background:'#fff',opacity:o.flash}}/>
  {o.labels.map((l,i)=><div key={i} style={{position:'absolute',left:l.x,top:l.y,transform:`translate(-50%,-50%) scale(${l.k}) rotate(${l.r||0}deg)`,...(l.bg?{fontFamily:'AB',fontSize:l.size,color:l.color||'#17121c',background:l.bg,border:'7px solid #17121c',borderRadius:28,padding:'10px 30px',whiteSpace:'nowrap',boxShadow:'0 10px 24px rgba(0,0,0,.4)'}:txt(l.size,l.color,16))}}>{l.s}</div>)}
  {c&&<div style={{position:'absolute',top:1335,width:'100%',display:'flex',justifyContent:'center'}}><span style={txt(74,'#fff',14)}>{c}</span></div>}
 </AbsoluteFill>};
registerRoot(()=><Composition id="V" component={V} width={1080} height={1920} fps={FPS} durationInFrames={N}/>);
