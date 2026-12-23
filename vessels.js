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
 if(k>=51)return aftModule(k,{part,cyl,body,teal,cream,iron,glass,light,verm,coat,box,oval,face,rod})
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
// The two V02 aft modules share the same bow. V09 is one independently paintable unit.
const fleetNames=['货运艇','生活艇','领航艇','宣传艇','调查艇','接驳艇','集装箱艇','餐车艇','医疗艇']
const tallBoats=new Set([53,54,55,59])
;[1,5,0,7,2,3,7,0,6].forEach((t,i)=>{vessels[51+i]=[1,2];defaults[51+i]=t})

function aftModule(k,{part,cyl,body,teal,cream,iron,glass,light,verm,coat,box,oval,face,rod}){
 const mint=0x7ad6cd,sky=0x84d9ed,brass=0xffad29
 const painted=(...dims)=>coat(box(body,...dims))
 const side=(c,x,y,z,r,h=.036)=>cyl(c,x,y,z,r,h).rotation.z=Math.PI/2
 function cabin(){
   box(cream,0,1.005,-1,1.413,1.267,1.804)
   painted(0,.526,-1,1.453,.208,1.839)
 }
 function canopy(c,y,h){
   const half=new T.CylinderGeometry(1,1,1,24,1,false,-Math.PI/2,Math.PI)
   part(half,c,0,y,-1,.763,1.859,h).rotation.x=-Math.PI/2
   box(c,0,y,-1,1.526,.094,1.855)
 }
 if(k===51){
   for(const s of [-1,1]){
     painted(s*.674,.692,-1,.117,.609,1.841)
     painted(0,.692,-1+s*.859,1.352,.609,.116)
     box(cream,s*.674,1.007,-1,.133,.069,1.836)
   }
   for(const [x,z,h,c] of [[-.294,-1.39,.798,deck],[.29,-1.336,1.049,wood],[0,-.612,.709,deck]]){
     box(c,x,.39+h/2,z,.545,h,.601)
     for(const s of [-1,1])box(0xf8cf8f,x+s*.175,.39+h/2,z,.046,h+.024,.622)
   }
 }else if(k===52||k===53){
   cabin()
   for(const s of [-1,1]){
     box(teal,s*.706,1.139,-1,.073,.713,1.339)
     box(glass,s*.745,1.139,-1,.042,.597,1.236)
     box(cream,s*.773,1.139,-1,.037,.624,.065)
     box(sky,s*.771,1.345,-.704,.021,.062,.392)
   }
   if(k===52){
     canopy(cream,1.591,.168)
     for(let j=0;j<8;j++)box(j%2?cream:verm,0,1.464,-1.566+j*.162,1.72,.071,.159)
     face(teal,0,1.118,-1.914,.253);face(sky,0,1.118,-1.943,.19)
   }else{
     painted(0,1.606,-1,1.47,.103,1.816)
     cyl(iron,-.19,2.313,-1.356,.039,1.396)
     for(let j=0;j<=1;j++)box(j?verm:brass,.115,2.568+j*.297,-1.356,.628,.234,.05).rotation.z=.1
     oval(light,-.19,3.044,-1.356,.074,.077,.074)
     cyl(teal,-.339,1.798,-.535,.059,.343)
     cyl(cream,-.339,2.022,-.535,.295,.091).rotation.z=-.874
     rod(iron,[-.339,2.022,-.535],[-.091,2.229,-.535])
     face(verm,.329,1.875,-.993,.21,.44)
     for(let j=0;j<5;j++)face(deck,.329,1.875,-1.114+j*.061,.221,.045)
   }
 }else if(k===54){
   painted(0,.722,-1,1.425,.667,1.789)
   for(const s of [-1,1]){
     for(let j=0;j<3;j++)box(cream,s*.715,.573+j*.152,-1,.05,.058,1.096)
     part(cone,verm,0,1.743,-1+s*.82,.234,.298,.234).rotation.x=-s*Math.PI/2
     face(cream,0,1.743,-1+s*.951,.245)
     face(iron,0,1.743,-1+s*.983,.155)
   }
   box(cream,0,1.77,-1,.196,1.498,1.377)
   for(let s of [-1,1]){
     box(brass,s*.101,1.771,-1,.038,1.367,1.254)
     side(teal,s*.139,1.769,-1,.517)
     // Sun rising over two waves.
     side(gold,s*.165,1.887,-1,.259)
     for(let j=0;j<2;j++)box(white,s*.192,1.531+.132*j,-1,.032,.069,.672+j*.13)
   }
 }else if(k===55){
   box(cream,0,.602,-1,1.463,.421,1.815)
   for(let s of [-1,1]){
     rod(verm,[s*.572,.78,-1.65],[s*.572,2.163,-1.401],.106)
     rod(verm,[s*.572,.78,-.623],[s*.572,2.163,-1.401],.075)
     side(iron,s*.579,.935,-.603,.247,.134)
     side(brass,s*.663,.935,-.603,.133)
   }
   box(brass,0,2.176,-1.407,1.452,.235,.234)
   for(let j=-2;j<=2;j++)box(iron,j*.199,2.175,-1.285,.081,.216,.029).rotation.z=.451
   cyl(iron,0,1.801,-1.397,.019,.608)
   oval(gold,0,1.319,-1.397,.279,.321,.279)
   face(glass,0,1.335,-1.157,.144);side(glass,.245,1.335,-1.397,.134)
   box(teal,0,.943,-.438,.748,.282,.391)
   box(sky,0,1.087,-.438,.573,.042,.26)
 }else if(k===56){
   for(let s of [-1,1]){
     for(let z of [-1.788,-.217])cyl(cream,.636*s,.956,z,.047,1.2)
     painted(s*.493,.558,-1,.392,.31,1.624)
     box(cream,s*.493,.762,-1,.386,.129,1.57)
     box(cream,s*.673,.935,-1,.099,.373,1.566)
   }
   canopy(sky,1.507,.31)
   for(let s of [-1,1])painted(s*.746,1.517,-1,.069,.105,1.817)
 }else if(k===57){
   box(verm,0,1.025,-1,1.382,1.269,1.745)
   for(let s of [-1,1]){
     for(let j=0;j<7;j++)box(0xf68234,s*.692,1.029,-1.687+j*.229,.06,1.133,.123)
     box(cream,s*.545,1.038,-1.884,.051,1.157,.049)
     painted(s*.69,1.029,-1.859,.099,1.281,.112)
   }
   for(let y of [.45,1.653])painted(0,y,-1,1.465,.103,1.808)
   box(cream,.733,1.204,-.516,.025,.267,.384)
 }else if(k===58){
   cabin();canopy(cream,1.583,.293)
   for(let s of [-1,1]){
     box(iron,s*.712,1.143,-1.208,.04,.662,1.011)
     box(deck,s*.793,.858,-1.208,.303,.081,1.188)
     for(let j=0;j<7;j++){
       const z=-1.687+j*.161,c=j%2?white:verm
       box(c,s*.831,1.48,z,.338,.072,.162).rotation.z=-s*.37
       side(c,s*.962,1.401,z,.081)
     }
     for(let j=0;j<3;j++)cyl([gold,verm,mint][j],s*.799,.997,-1.495+j*.27,.06,.195)
     side(verm,s*.735,1.189,-.398,.26)
     for(let y of [1.118,1.254])box(deck,s*.766,y,-.398,.04,.08,.324)
     box(mint,s*.775,1.184,-.398,.043,.042,.351)
   }
 }else if(k===59){
   cabin();box(0x24b9ca,0,1.628,-1,1.481,.17,1.84)
   cyl(iron,0,1.736,-1,.184,.077);oval(0x137dfe,0,1.859,-1,.145,.186,.145)
   for(let s of [-1,1]){
     side(0x148598,s*.72,1.146,-1.35,.337)
     const pts=[[-.244,0],[-.094,0],[-.024,.151],[.052,-.136],[.119,0],[.236,0]]
     for(let j=1;j<pts.length;j++){
       const pt=i=>[s*.75,1.146+pts[i][1],-1.35+pts[i][0]]
       rod(white,pt(j-1),pt(j),.018)
     }
     for(let z of [-.76,-.394]){
       box(teal,s*.709,1.025,z,.035,.995,.341)
       box(white,s*.734,1.025,z,.035,.958,.308)
       box(glass,s*.759,1.237,z,.036,.356,.24)
     }
   }
 }
}
