import {THREE} from './lib.js';
import {Ricks,LOOK,part,line,add,rr,oval,curve,INK,clear} from './ricks.js';
const G=0xe9b83c;
Object.assign(LOOK,{
 didi:{top:0x0f7a6c,sh:0x0a5a50,pant:0x0f7a6c,hair:0x1d1210,fem:1,pallu:0xc2185b,skirt:0x0f7a6c,wed:1},
 chhoti:{top:0xd6336c,sh:0xaa2455,pant:0xd6336c,hair:0x2a1710,fem:1,pallu:0xf2a20c,skirt:0xd6336c,wed:1},
 didik:{top:0x17998a,sh:0x0f7a6c,pant:0x17998a,hair:0x1d1210,fem:1,skirt:0x17998a},
 chhotik:{top:0xee5b8e,sh:0xc93d70,pant:0xee5b8e,hair:0x2a1710,fem:1,skirt:0xee5b8e,bun:1},
 naani:{top:0x6d5a8c,sh:0x54446e,pant:0xece4d6,hair:0xbdb9c4,fem:1,pallu:0xece4d6,skirt:0xece4d6,bun:1,specs:1,old:1},
 pati1:{top:0xf2e7cc,sh:0xd6c9a8,pant:0x3b3f55,hair:0x1d1210,stache:1,vest:0x9b2a2a},
 pati2:{top:0x3c6ea8,sh:0x2c547f,pant:0xe8e2d6,hair:0x2a1c14}});
export class Person extends Ricks{
 constructor(kind){super(kind);const O=this.O,H=this.H,T=this.T,cy=.32,K=.021,D=.008;
  if(O.fem){
   if(!O.bun){part(H,[[-.08,cy+.3],[-.28,cy+.2],[-.37,cy],[-.37,cy-.26],[-.31,cy-.46],[-.17,cy-.5],[-.1,cy-.36],[-.16,cy-.1]],O.hair,-.008,D)}
   part(T,[[-.175,.63],[.175,.63],[.245,.2],...curve([.245,.2],[0,.13],[-.245,.2])],O.skirt,.016,K);
   line(T,curve([-.232,.25],[0,.19],[.232,.25]),.018,G,.018);line(T,[[-.175,.62],[.175,.62]],.022,G,.018);
   if(O.pallu){part(T,[[-.178,.98],[-.09,1.035],[.178,.7],[.178,.62],[.07,.62]],O.pallu,.019,D);line(T,[[-.09,1.035],[.178,.7]],.016,G,.021)}
   part(H,oval(-.095,cy-.135,.03,.036,16),G,.016,D);
   part(H,oval(.135,cy+.065,.018,.018,12),0xc8202e,.022,0);
   if(O.wed){line(H,[[.055,cy+.235],[.105,cy+.32]],.022,0xd5202a,.012);line(T,curve([-.06,1.0],[.04,.68],[.14,.99]),.011,INK,.023);part(T,oval(.04,.835,.024,.028,14),G,.025,D)}}
  this.tear=new THREE.Group();H.add(this.tear);}
 pose(t,o){super.pose(t,o);if(o.kid)this.g.scale.multiplyScalar(.7);clear(this.tear);
  if(o.tears)for(const[x,ph]of[[.05,0],[.225,.45]]){const q=(t*.9+ph)%1,y=.32-.04-q*.2;part(this.tear,[[x,y+.045],[x+.022,y],[x,y-.018],[x-.022,y]],0x8fd4ff,.03,.006)}}
}
