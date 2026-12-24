// Store a single north-west anchor per structure. Dimensions are in two-unit tiles.
const portSizes={19:[2,3],20:[3,2],21:[2,2],22:[3,3],23:[3,2],24:[3,2],25:[2,1],26:[2,2],27:[3,3],28:[2,2],29:[3,2],30:[3,2],31:[3,2],32:[3,2]}
function footprint([k,x,z,r]){
 const [w,d]=portSizes[k]||civicSizes[k]||vessels[k]||[1,1]
 const width=r%2?d:w,depth=r%2?w:d
 return {x,z,width,depth,cx:x*2+width-1,cz:z*2+depth-1}
}
function cellsOf(entry){
 const {x,z,width,depth}=footprint(entry)
 return Array.from({length:width*depth},(_,i)=>[x+i%width,z+Math.floor(i/width)])
}
function occupiedBy(list,skip){
 const map=new Map()
 for(const entry of list){
   if(entry===skip)continue
   for(const [x,z] of cellsOf(entry)){
     const id=x+','+z
     const prior=map.get(id)
     if(!prior||prior[0]===0||vessels[entry[0]]||isDecor(entry[0])||
       (entry[0]!==0&&!vessels[prior[0]]&&!isDecor(prior[0])))map.set(id,entry)
   }
 }
 return map
}
function portModel(k,{part,cyl,g}){
 const teal=0x145362,mint=0x71c2b1,ink=0x243c49,orange=0xfb6236,yellow=0xffb428,ivory=0xffe6bd
 const box=(c,x,y,z,w,h,d)=>part(softBlock(w,h,d),c,x,y,z,1,1,1)
 function panel(c,x,y,z,w,h,d,r=.12){
   return part(roundedSlab(w,h,Math.min(r,w*.42),Math.min(h*.24,r*.45)),c,x,y,z,1,1,d/w)
 }
 function beam(c,a,b,r=.055){
   const start=new V(...a),end=new V(...b),v=end.clone().sub(start)
   const m=cyl(c,...start.lerp(end,.5).toArray(),r,v.length())
   m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 }
 function bollard(x,z){
   cyl(teal,x,.36,z,.18,.14);cyl(ink,x,.515,z,.104,.27);cyl(ivory,x,.683,z,.17,.093)
 }
 function cargo(x,y,z,c){
   box(c,x,y+.304,z,.8,.61,.7)
   for(const a of [-.26,.26])box(wood,x+a,y+.31,z,.065,.641,.732)
   box(ivory,x,y+.364,z+.362,.232,.117,.019)
 }
 function hook(x,y,z,len){
   cyl(ink,x,y-len/2,z,.022,len)
   box(yellow,x,y-len,z,.17,.252,.155)
   part(new T.TorusGeometry(.115,.033,7,18,Math.PI*1.56),ink,x,y-len-.2,z,1,1,1).rotation.z=1.56
 }
 if(k>=23)return harbor(k,{part,cyl,box,panel,beam,bollard,cargo,hook})
 if(k===19||k===22){
   const repair=k===22,w=repair?6:4,arm=repair?1.55:1.025
   function deck(x,z,a,d){
     panel(teal,x,.002,z,a,.338,d)
     panel(mint,x,.113,z,a,.195,d)
     panel(orange,x,.211,z,a,.059,d)
     panel(ivory,x,.263,z,a,.068,d)
   }
   for(let i=0;i<w;i++)deck(i-w/2+.5,-2.485,.996,.992)
   for(const s of [-1,1]){
     const x=s*(w-arm)/2
     for(let j=-2;j<=2;j++){
       deck(x,j+.51,arm-.022,.991)
       for(let a of [-1,1])cyl(0x988978,x+a*(arm*.5-.145),.3,j+.19,.041,.015)
     }
     bollard(x,2.57)
     for(let j=-1;j<=1;j++){
       const fx=s*(w/2-.045)
       cyl(ink,fx,.115,j*1.48,.108,.464)
       cyl(ivory,fx,.265,j*1.48,.115,.06)
     }
     beam(teal,[s*.259,.63,-2.19],[s*.259,.63,-1.85])
     cyl(teal,s*.259,.254,-1.85,.046,.78)
   }
   for(let j=0;j<3;j++)beam(ivory,[-.26,.052+j*.186,-1.85],[.26,.052+j*.186,-1.85],.038)
   if(repair){
     for(let x of [-1.85,1.85]){
       box(teal,x,.52,-.45,.62,.43,1.19)
       box(yellow,x,1.75,-.45,.276,2.77,.32)
       beam(orange,[x,2.16,-.45],[x*.58,3.04,-.45],.091)
       for(let i=0;i<3;i++)box(ink,x,.95+i*.24,-.45,.293,.103,.343)
     }
     box(orange,0,3.17,-.45,4.45,.342,.417)
     box(ivory,0,3.19,-.232,2.21,.114,.041)
     for(let x of [-.84,.84]){
       box(teal,x,2.956,-.45,.403,.4,.499);hook(x,2.79,-.45,1.07)
     }
     cargo(2.14,.3,1.152,mint);cargo(-2.14,.3,1.24,deck)
     for(let x of [-2.26,2.26]){cyl(teal,x,.704,-2.44,.344,.8);cyl(orange,x,1,-2.44,.36,.139)}
   }
   return
 }
 if(k===20){
   for(let i=-1;i<2;i++)for(let z of [-1,1]){
     panel(teal,i*2,.049,z,1.99,.401,1.99)
     panel(ivory,i*2,.252,z,1.981,.084,1.981)
     for(let a of [-.826,.826])for(let b of [-.826,.826])cyl(wood,i*2+a,.3,z+b,.043,.017)
   }
   for(let s of [-1,1]){
     box(yellow,2.929*s,.273,0,.107,.117,3.7)
     bollard(s*2.63,1.58)
     for(let j=0;j<3;j++)box(ink,2.93*s,.093,j*1.44-1.44,.15,.426,.325)
   }
   cargo(-2,.3,-1.28,deck);cargo(-1,.3,-1.28,mint);cargo(-2,.92,-1.28,orange)
   cargo(-2,.3,-.44,deck)
   for(let j=0;j<7;j++)box(teal,0,.33,.64+j*.19,1.31,.092,.12)
   for(let s of [-1,1])box(yellow,s*.704,.328,1.2,.076,.112,1.36)
   cyl(teal,1.98,.56,-.93,.46,.521);cyl(yellow,1.98,.844,-.93,.411,.123)
   box(teal,1.98,1.38,-.93,.33,1.02,.379)
   box(ivory,1.142,1.9,-.93,2.16,.245,.31)
   beam(teal,[1.97,1.247,-.93],[1.102,1.89,-.93],.093)
   cyl(teal,.129,1.91,-.93,.199,.369).rotation.x=Math.PI/2
   hook(.129,1.73,-.93,.726)
   return
 }
 // The lattice crane owns four matching red-white pontoons.
 const base=model(0)
 for(let x of [-1,1])for(let z of [-1,1])for(const m of base.children){
   const tile=m.clone();tile.position.x+=x;tile.position.z+=z;g.add(tile)
 }
 cyl(teal,-.47,.514,0,1.016,.437);cyl(yellow,-.47,.77,0,.851,.132)
 const turret=g.children.length
 panel(orange,-.47,.947,0,1.77,.243,1.664)
 box(ivory,-.804,1.509,.091,1.026,1.027,1.207)
 box(0x1a5563,-.804,1.62,.094,1.078,.497,1.247)
 for(let x of [-1.294,-.809,-.31])box(ivory,x,1.62,.719,.062,.557,.067)
 panel(teal,-.804,2.069,.091,1.184,.145,1.345)
 const a=[-.02,1.127,0],end=[1.606,3.846,0]
 for(let z of [-.19,.19]){
   for(let dx of [-.197,.197])beam(yellow,[a[0]+dx,a[1],z],[end[0]+dx,end[1],z],.072)
   for(let i=0;i<6;i++){
     const at=j=>[a[0]+(end[0]-a[0])*j/6+(j%2?.197:-.197),a[1]+(end[1]-a[1])*j/6,z]
     beam(orange,at(i),at(i+1),.04)
   }
 }
 cyl(teal,end[0],end[1],0,.205,.557).rotation.x=Math.PI/2
 beam(ink,[-1.45,1.095,-.398],end,.029);hook(1.694,3.814,0,2.12)
 for(const part of g.children.slice(turret))part.userData.motion="turret"
 cargo(-1.354,.3,1.371,deck);cargo(-.453,.3,1.371,mint)
}
