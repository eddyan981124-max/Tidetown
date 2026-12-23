// S01–S07. All spans run along local X. Only end tiles touch water.
const civicSizes={38:[4,1],39:[5,1],40:[3,3],41:[3,3],48:[3,1],49:[3,1],50:[3,1]}
const streetNames=['滨水步行街','拱形步桥','悬索人行桥','鱼跃喷泉广场','街心花园','长椅','花箱','指路牌','垃圾桶','遮阳桌椅','绳栏','红拱桥','高架平梁桥','双叶开启桥']
const isSpan=k=>k===38||k===39||k>=48&&k<=50
const isDecor=k=>k>=42&&k<=47
function underSpan(entry,x,z){
 if(!isSpan(entry[0]))return false
 const f=footprint(entry)
 const n=entry[3]%2?z-f.z:x-f.x
 return n>0&&n<civicSizes[entry[0]][0]-1
}
function fitsStreet(target,list,skip){
 const [k,x,z,r]=target
 const cells=new Set(cellsOf(target).map(c=>c.join(',')))
 for(const other of list){
   if(other===skip)continue
   for(const [a,b] of cellsOf(other)){
     if(!cells.has(a+','+b))continue
     const span=isSpan(k)?target:other,boat=vessels[k]?target:other
     if(vessels[boat[0]]&&(!tallBoats.has(boat[0])||span[0]===50)&&underSpan(span,a,b)&&span[3]%2===boat[3]%2&&
        (span[0]!==50||span[4]!==false))continue
     return false
   }
 }
 return true
}
const streetCache=new Map()
function streetAt(grid,x,z){
 let mask=0
 dirs.forEach(([a,b],i)=>{const n=grid.get((x+a)+','+(z+b));if(n!==undefined&&(n>=0||n===-i-1))mask|=1<<i})
 if(!streetCache.has(mask))streetCache.set(mask,model(37,mask))
 return streetCache.get(mask)
}
function streetModel(k,mask,{part,cyl,b,g}){
 const jade=0x12616a,cream=0xffe3b4,coral=0xe64c32,leaf=0x60ae52,aqua=0x48ced5
 const box=(c,x,y,z,w,h,d)=>part(softBlock(w,h,d),c,x,y,z,1,1,1)
 const oval=(c,x,y,z,w,h,d)=>part(farmSphere,c,x,y,z,w,h,d)
 function beam(c,a,b,r){
   const v=new V(...b).sub(new V(...a)),m=cyl(c,...new V(...a).addScaledVector(v,.5).toArray(),r,v.length())
   m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 }
 function curve(c,pts,r){
   part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),24,r,7,false),c,0,0,0,1,1,1)
 }
 function base(x,z){
   for(const mesh of foundation.children){
     const m=mesh.clone();m.position.x+=x;m.position.z+=z;g.add(m)
   }
 }
 function flowers(x,y,z){
   box(jade,x,y+.17,z,1.37,.34,.549);box(cream,x,y+.33,z,1.416,.104,.598)
   for(let i=0;i<8;i++){
     const u=x-.538+.152*i,v=z+(i%2-.5)*.193
     part(ball,i%2?leaf:0x378752,u,y+.469,v,.191,.198,.178)
     oval([gold,coral,white][i%3],u,y+.618,v,.099,.098,.104)
   }
 }
 function seat(x,y,z,sign){
   for(const a of [-.526,.526]){
     box(jade,x+a,y+.235,z,.116,.47,.46)
     box(jade,x+a,y+.58,z-sign*.188,.086,.721,.089)
   }
   for(let i=0;i<3;i++)box(deck,x,y+.43,z+sign*(i-1)*.157,1.46,.078,.143)
   for(let i=0;i<2;i++)box(deck,x,y+.661+i*.187,z-sign*.21,1.46,.144,.069)
 }
 function rope(x,y,z,dx,dz){
   for(const s of [-1,1]){
     cyl(jade,x+s*dx,y+.32,z+s*dz,.067,.64)
     cyl(coral,x+s*dx,y+.597,z+s*dz,.078,.093)
     cyl(cream,x+s*dx,y+.696,z+s*dz,.076,.097)
   }
   curve(cream,[[x-dx,y+.55,z-dz],[x,y+.373,z],[x+dx,y+.55,z+dz]],.032)
 }
 if(k===37){
   b(cream,0,.016,0,1.993,.034,1.993)
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const x=-.75+i*.5,z=-.75+j*.5,s=(i+j)%2
     for(let a of [-.123,.123])b(a<0?0xe6a077:0xeeb78c,x+(s?a:0),.042,z+(s?0:a),s?.232:.48,.016,s?.48:.232)
   }
   dirs.forEach(([x,z],i)=>{
     if(mask&(1<<i))return
     b(jade,x*.867,.056,z*.867,x?.092:2,.013,z?.092:2)
     rope(x*.91,.055,z*.91,z*.793,x*.793)
   })
   if([0,7,11,13,14,15].includes(mask)){
     cyl(jade,0,.067,0,.416,.023);cyl(cream,0,.081,0,.375,.018)
     for(let i=0;i<4;i++)b(i%2?gold:jade,0,.095+i*.002,0,.048,.008,i%2?.478:.695).rotation.y=i*Math.PI/4
   }
   return
 }
 if(isSpan(k)){
   const end=civicSizes[k][0]-1,span=end-1
   for(const s of [-1,1])base(s*end,0)
   if(k===50){
     for(let s of [-1,1]){
       const angle=mask===1?0:1.523
       const pivot=s*1.546
       for(let side of [-1,1]){
         box(jade,pivot,.494,side*.682,.314,.437,.284)
         cyl(gold,pivot,.624,side*.825,.103,.071).rotation.x=Math.PI/2
       }
       const start=g.children.length
       box(coral,-s*.773,.002,0,1.544,.15,1.457)
       for(let j=0;j<8;j++)b(deck,-s*(.097+j*.192),.099,0,.184,.064,1.361)
       for(let a of [-1,1]){
         for(let t of [.121,1.228])cyl(jade,-s*t,.31,a*.659,.041,.527)
         box(gold,-s*.679,.58,a*.659,1.241,.064,.069)
       }
       for(const m of g.children.slice(start)){
         m.position.applyAxisAngle(new V(0,0,1),-s*angle).add(new V(pivot,.623,0));m.rotateZ(-s*angle)
       }
       for(let j=0;j<3;j++)box(cream,s*(1.626+j*.255),.35-j*.07,0,.261,.35-j*.07,1.366)
     }
     return
   }
   const L=end+.599,hang=k===39,flat=k===49
   const level=x=>hang?1.93+.24*(x/span)**2:flat?2.13:2.31-.42*(x/span)**2
   const y=x=>Math.abs(x)<=span?level(x):.315+(level(span)-.315)*(L-Math.abs(x))/(L-span)
   const n=span*6
   for(let j=0;j<n;j++){
     const x=-span+(j+.5)/3
     box(deck,x,y(x),0,.337,.128,1.294).rotation.z=Math.atan((y(x+.1)-y(x-.1))*5)
   }
   for(let s of [-1,1]){
     for(let j=0;j<8;j++){
       const x=s*(span+.1+.2*j)
       b(cream,x,y(x)-.077,0,.212,.197,1.31)
     }
     for(let x of [-span,span]){
       const axis=x+Math.sign(x)*.114
       box(jade,axis,(level(span)+.28)/2,s*.603,.177,level(span)-.26,.174)
       beam(jade,[axis,level(span)-.144,s*.623],[Math.sign(x)*L,.273,s*.623],.071)
       if(hang){
         cyl(jade,axis,2.176,s*.683,.111,3.76)
         cyl(gold,axis,4.051,s*.683,.126,.17)
         box(coral,axis+.219,3.827,s*.683,.431,.217,.054)
       }
     }
     const line=[],rail=[],cable=[]
     for(let i=-10;i<=10;i++){
       const x=span*i/10
       line.push([x,y(x)-.09,s*.618])
       cable.push([x,2.785+1.061*(i/10)**2,s*.682])
       if(hang&&i%2===0)beam(cream,[x,y(x),s*.682],cable.at(-1),.028)
     }
     curve(jade,line,.079)
     if(hang)curve(cream,cable,.054)
     for(const x of [-L,-span-.8,-span,0,span,span+.8,L]){
       const h=y(x)+.619
       cyl(jade,x,h-.308,s*.641,.055,.619);cyl(gold,x,h,s*.641,.072,.104)
       rail.push([x,h,s*.641])
     }
     curve(flat?gold:coral,rail,.066)
   }
   return
 }
 if(k===40||k===41){
   for(let x=-2;x<=2;x+=2)for(let z=-2;z<=2;z+=2)base(x,z)
   for(let s of [-1,1]){
     for(let t of [-1,1])flowers(s*2,.3,t*2.44)
     seat(0,.3,s*2.14,-s)
   }
   cyl(jade,0,.318,0,1.91,.047);cyl(cream,0,.349,0,1.763,.04)
   for(let i=0;i<16;i++){
     const a=i*Math.PI/8
     b(i%2?jade:deck,1.497*Math.sin(a),.378,1.497*Math.cos(a),.297,.027,.399).rotation.y=a
   }
   cyl(jade,0,.484,0,1.19,.232);cyl(white,0,.638,0,1.25,.154)
   if(k===40){
     cyl(aqua,0,.72,0,1.153,.04)
     cyl(blue,0,1.047,0,.298,.714);cyl(cream,0,1.392,0,.696,.147)
     cyl(aqua,0,1.485,0,.591,.051)
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4
       curve(0xa2f6ff,[[.42,1.47],[.79,1.604],[1.065,.704]].map(([r,h])=>[r*Math.cos(a),h,r*Math.sin(a)]),.042)
     }
     oval(gold,0,1.894,0,.469,.246,.221).rotation.z=.423
     part(cone,gold,-.446,1.675,0,.24,.38,.102).rotation.z=-1.138
     oval(dark,.262,2.066,.151,.045,.045,.045)
     curve(aqua,[[.4,2.073,0],[.742,2.373,0],[1.066,.715,0]],.05)
   }else{
     cyl(leaf,0,.715,0,1.116,.091);cyl(wood,0,1.729,0,.221,2.185)
     for(let j=0;j<9;j++){
       const a=j*2.399
       part(ball,[0x378460,0x79b73e,0xa7ca56][j%3],.763*Math.sin(a),2.435+j*.127,.763*Math.cos(a),1.064,.957,1.014)
       part(ball,leaf,.781*Math.sin(a),.859,.781*Math.cos(a),.38,.342,.38)
       oval(j%2?red:gold,.819*Math.sin(a),1.105,.819*Math.cos(a),.148,.148,.148)
     }
     part(new T.TorusGeometry(1.158,.157,8,40),deck,0,.738,0,1,1,1).rotation.x=Math.PI/2
   }
   return
 }
 if(k===42)seat(0,0,-.465,1)
 if(k===43)flowers(0,0,-.493)
 if(k===44){
   cyl(jade,0,.838,-.38,.071,1.675);cyl(cream,0,.092,-.38,.22,.184)
   for(let s of [-1,1]){
     const y=1.164+s*.201
     box(s>0?coral:jade,s*.218,y,-.292,.926,.27,.101)
     part(cone,cream,s*.761,y,-.291,.174,.213,.061).rotation.z=-s*Math.PI/2
     for(let i=0;i<3;i++)b(white,s*(.119+i*.167),y,-.232,.108,.061,.024)
   }
   oval(gold,0,1.682,-.38,.098,.098,.098)
 }
 if(k===45){
   cyl(jade,0,.381,-.427,.341,.75);cyl(cream,0,.785,-.427,.378,.135)
   box(jade,0,.924,-.427,.303,.146,.114)
   for(let i=-1;i<2;i++)box(dark,i*.152,.424,-.427+Math.sqrt(.34**2-(i*.152)**2),.062,.435,.048)
 }
 if(k===46){
   cyl(jade,0,.862,0,.054,1.72);cyl(deck,0,.748,0,.438,.096)
   for(let i=0;i<10;i++)part(new T.CylinderGeometry(.084,.954,.479,4,1,false,i*Math.PI/5,Math.PI/5),i%2?cream:coral,0,1.787,0,1,1,1)
   oval(gold,0,2.059,0,.082,.082,.082)
   for(let x of [-.693,.693]){cyl(jade,x,.244,0,.081,.487);cyl(deck,x,.49,0,.221,.096)}
 }
 if(k===47)rope(0,0,-.825,.796,0)
}

function streetLine(start,end,click){
 const x=Math.round(start.x/2),z=Math.round(start.z/2)
 const dx=Math.round(end.x/2)-x,dz=Math.round(end.z/2)-z
 const horizontal=Math.abs(dx)>Math.abs(dz),length=horizontal?dx:dz
 const add=[],grid=supports(items)
 let blocked=false
 for(let i=0;i<=Math.abs(length);i++){
   const step=i*Math.sign(length),a=x+(horizontal?step:0),b=z+(horizontal?0:step)
   const id=a+','+b,existing=occupied.get(id)
   if(paved.has(id))continue
   if(existing&&existing[0]!==0){blocked=true;break}
   if(!existing)add.push([0,a,b,0])
   add.push([37,a,b,0]);grid.set(id,0)
 }
 if(click){
   ghost.visible=false
   if(blocked)return hint('沿线有建筑或水道，请换一条路线')
   if(add.length)commit(items.concat(add))
   else hint()
   return
 }
 ghost.clear();ghost.visible=true;ghost.position.set(0,0,0);ghost.rotation.y=0
 for(const [k,a,b] of add){
   const mesh=(k?streetAt(grid,a,b):models[0]).clone()
   mesh.position.set(a*2,height(k),b*2);ghost.add(mesh)
 }
 hint(blocked?'路线被占用 · 松开取消':'松开铺设 '+add.filter(a=>a[0]===37).length+' 格步行街 · Esc 取消')
}
