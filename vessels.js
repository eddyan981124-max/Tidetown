// V01, V04, V10, V12. The optional fifth save field is the paint index.
const vessels={33:[1,1],34:[1,2],35:[1,1],36:[1,2]}
const paints=[['珊瑚红',0xef4938],['海松绿',0x28a99a],['蜂蜜黄',0xffb42d],['海湾蓝',0x398bdc],['丁香紫',0xa181df],['樱花粉',0xf58caa],['象牙白',0xffedcf],['深海青',0x15546a]]
const defaults={33:0,34:1,35:2,36:0}
const variants=new Map()
function vesselAsset(k,tint=defaults[k]){
 const key=k+':'+tint
 if(!variants.has(key)){
   const copy=models[k].clone()
   const coat=new T.MeshStandardMaterial({color:paints[tint][1],roughness:.48})
   for(const m of copy.children)if(m.userData.paint)m.material=coat
   variants.set(key,copy)
 }
 return variants.get(key)
}
function vesselModel(k,{part,cyl}){
 const body=paints[defaults[k]][1],teal=0x174f59,cream=0xffe8bd,iron=0x24384a,
 glass=0x21617a,light=0xffbf48,verm=0xdc3927
 function coat(m){m.userData.paint=true;return m}
 function box(c,x,y,z,w,h,d){return part(softBlock(w,h,d),c,x,y,z,1,1,1)}
 const oval=(c,x,y,z,w,h,d)=>part(farmSphere,c,x,y,z,w,h,d)
 const face=(c,x,y,z,r,h=.046)=>cyl(c,x,y,z,r,h).rotation.x=Math.PI/2
 function rod(c,a,b,r=.026){
   const v=new V(...b).sub(new V(...a))
   const m=cyl(c,...new V(...a).addScaledVector(v,.5).toArray(),r,v.length())
   m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 }
 if(k===35){
   coat(oval(body,0,.655,-.068,.703,.74,.792))
   face(teal,0,.69,.423,.623,.22)
   face(cream,0,.69,.565,.598,.129)
   oval(glass,0,.69,.641,.507,.507,.294)
   oval(0x83def0,-.208,.893,.883,.072,.129,.029).rotation.z=-.53
   for(let i=0;i<10;i++){
     const a=i*Math.PI/5
     face(iron,.549*Math.sin(a),.69+.549*Math.cos(a),.633,.022)
   }
   for(const s of [-1,1]){
     rod(teal,[s*.39,.426,0],[s*.507,.131,0],.084)
     box(cream,s*.503,.109,0,.159,.167,1.407)
     face(verm,s*.503,.109,.709,.076)
     cyl(cream,s*.682,.676,-.059,.211,.117).rotation.z=Math.PI/2
     cyl(teal,s*.761,.676,-.059,.155,.068).rotation.z=Math.PI/2
     rod(verm,[s*.694,.58,.031],[s*.853,.381,.455],.061)
     face(iron,s*.853,.381,.472,.089)
     for(let t of [-1,1])rod(cream,[s*.853,.381,.493],[s*.853+t*.064,.329,.681],.032)
   }
   part(new T.TorusGeometry(.415,.074,8,24),teal,0,.663,-.857,1,1,1)
   for(let i=0;i<3;i++){
     const a=i*2.094
     oval(verm,.175*Math.sin(a),.663+.175*Math.cos(a),-.856,.069,.189,.049).rotation.z=-a
   }
   cyl(teal,0,1.378,0,.172,.087);oval(light,0,1.467,0,.123,.152,.123)
   return
 }
 const z=k===33?0:1
 for(const s of [-1,1]){
   box(teal,s*.391,.066,0,.657,.393,z*2+1.757)
   box(cream,s*.39,.198,0,.703,.125,z*2+1.827)
 }
 box(cream,0,.309,0,1.572,.186,2*z+1.908)
 coat(box(body,0,.674,z,1.458,.61,1.786))
 coat(box(body,0,1.191,z-.271,1.381,.871,1.187))
 box(glass,0,1.293,z+.372,1.228,.561,.067).rotation.x=-.25
 box(0x68b8c1,-.369,1.301,z+.407,.069,.493,.021).rotation.x=-.25
 box(cream,0,1.685,z-.222,1.478,.208,1.377)
 for(const s of [-1,1]){
   box(glass,s*.697,1.292,z-.225,.041,.516,.881)
   box(cream,s*.707,.892,z-.39,.052,.055,.218)
   face(cream,s*.519,.689,z+.889,.151);face(light,s*.519,.689,z+.926,.102)
 }
 box(teal,0,.665,z+.898,.652,.313,.069)
 for(let i=-1;i<=1;i++)box(cream,0,.67+i*.088,z+.944,.584,.045,.022)
 if(k===36){
   box(cream,0,1.031,-1.012,1.441,1.355,1.827)
   coat(box(body,0,.487,-1.014,1.478,.16,1.821))
   for(let s of [-1,1]){
     const x=s*.729
     box(iron,x,1.408,-1,.036,.1,1.121)
     for(let y of [.678,1.235])box(verm,x,y,-1,.039,.05,1.139)
     for(let t of [-1,1]){
       box(verm,x,.956,-1+t*.549,.039,.599,.045)
       rod(verm,[x,1.222,-1+t*.549],[x,.869,-1],.028)
     }
     box(wood,s*.297,1.049,-1.927,.081,.239,.034)
   }
   box(wood,0,1.012,-1.925,.019,1.184,.021)
 }else if(k===34){
   for(let x of [-.631,.631])for(let a of [-1.784,-.24])cyl(wood,x,.989,a,.039,1.217)
   box(cream,0,1.648,-1.013,1.475,.156,1.802)
   coat(box(body,0,1.563,-1.013,1.516,.078,1.798))
   for(let a of [-1.604,-.905]){
     cyl(teal,0,.828,a,.394,.138).rotation.x=Math.PI/2
     for(let t of [-1,1])face(gold,0,.828,a+t*.072,.129)
   }
   face(0x647b48,0,.828,-1.251,.329,.654)
   for(let j=0;j<6;j++)face(deck,0,.828,-1.517+j*.105,.337,.019)
   for(let t of [-1,1])oval(verm,t*.539,.67,-1.247,.139,.215,.14)
   box(wood,0,.55,-.436,1.184,.298,.48)
   for(let i=0;i<4;i++)oval(blue,-.413+i*.276,.721,-.433,.085,.067,.188)
 }
}
