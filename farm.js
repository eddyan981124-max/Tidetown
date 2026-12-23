// Catalogue A01, A02, A03 and N13. Marine modules use the sea as local y=0.
function farmModel(k,{part,b:box,cyl},mask=0){
 const side=s=>s<0?8:2, end=s=>s<0?1:4
 const smooth=m=>{
   if(!farmMaterials.has(m.material)){
     const mat=m.material.clone()
     mat.flatShading=false
     farmMaterials.set(m.material,mat)
   }
   m.material=farmMaterials.get(m.material)
   return m
 }
 const b=(c,x,y,z,w,h,d)=>Math.min(w,h,d)<.02?box(c,x,y,z,w,h,d):smooth(part(softBlock(w,h,d),c,x,y,z,1,1,1))
 const oval=(...args)=>smooth(part(farmSphere,...args))
 const mint=0x66b99e,teal=0x145961,coral=0xff7034,sand=0xffdc9c
 const green=[0x438a35,0xa8cc36,0x679f22,0xc9df42]
 const ring=(color,y,width,h,r)=>{
   const corner=k===17?.425+(r-.854)+(width-.204)/2:.408+(width-.25)/2
   const bevel=Math.min(h,width)*(k===17?.455:.31)
   if(mask===15)return
   const geo=mask?joinedFrame(mask,r,width,h,corner,bevel):farmFrame(r,width,h,corner,bevel)
   part(geo,color,0,y,0,1,1,1)
 }
 function sprout(x,y,z,i,h){
   for(let j=0;j<4;j++){
     const a=i*2.4+j*1.58
     const leaf=oval(green[(i+j)%4],x+.065*Math.cos(a),y+h*.34,z+.065*Math.sin(a),.079,h*.51,.068)
     leaf.rotation.z=-.56*Math.cos(a);leaf.rotation.x=.56*Math.sin(a)
   }
 }
 // A folded ribbon with a tapered tip and a brighter ridge.
 function kelp(x,z,i,h,spread){
   const pts=[],indices=[]
   for(let j=0;j<=10;j++){
     const t=j/10,w=.009+.093*Math.sin(Math.PI*t)**.65
     const dx=t*spread+.074*Math.sin(t*8+i),dz=.055*Math.sin(t*7+i)
     pts.push(dx-w,t*h,dz,dx,t*h,dz+.044,dx+w,t*h,dz)
     const n=j*3
     if(j)for(let a=n;a<n+2;a++)indices.push(a-3,a-2,a,a,a-2,a+1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(indices);geo.computeVertexNormals()
   const leaf=part(geo,green[i%4],x,.025,z,1,1,1)
   leaf.material.side=T.DoubleSide;leaf.rotation.y=i*2.4
 }
 if(k===15||k===16){
   ring(teal,.052,.25,.16,.841);ring(mint,.247,.25,.235,.841)
   ring(coral,.375,.255,.047,.841);ring(white,.42,.28,.058,.841)
   if(k===15){
     for(let s of [-1,1])for(let t of [-1,1])if(!(mask&(side(s)|end(t))))cyl(dark,s*.782,.455,t*.782,.052,.024)
     for(let i=0;i<13;i++)kelp(.23*Math.cos(i*2.4),.23*Math.sin(i*2.4),i,1.72-i*.064,.31)
     return
   }
   for(let j=0;j<13;j++)b(j%2?sand:white,0,.439,(j-6)*2/13,.39,.056,.149)
   for(const s of [-1,1]){
     for(let j=0;j<7;j++)kelp(s*.46,.645-j*.19,j+(s+1)*4,.84+(j%3)*.087,.105)
     if(!(mask&side(s))){
     for(let j=-1;j<=1;j++){
       b(teal,s*.85,.551,j*.69,.092,.3,.092)
       b(coral,s*.85,.72,j*.69,.113,.074,.113)
     }
     b(white,s*.85,.653,0,.042,.049,1.68)
     }
     if(mask&1)continue
     b(teal,s*.33,.707,-.698,.09,.57,.19)
     cyl(teal,s*.33,.971,-.698,.211,.092).rotation.z=Math.PI/2
   }
   if(mask&1)return
   cyl(sand,0,.971,-.698,.164,.62).rotation.z=Math.PI/2
   for(let j=-2;j<=2;j++)cyl(white,j*.097,.971,-.698,.17,.019).rotation.z=Math.PI/2
   b(coral,.414,.886,-.698,.063,.23,.054)
   b(coral,.493,.785,-.698,.17,.057,.066)
   return
 }
 if(k===17){
   ring(teal,.087,.175,.182,.854);ring(coral,.204,.253,.235,.854)
   for(let s of [-1,1]){
     for(let j=-1;j<=1;j++){
       if(!(mask&side(s)))b(mint,s*.854,.208,j*.476,.27,.251,.085)
       if(!(mask&end(s)))b(mint,j*.476,.208,s*.854,.085,.251,.27)
     }
     for(let j=-5;j<=5;j++){
       if(!(mask&end(s)))b(dark,j*.114,.082,s*.744,.016,.19,.017)
       if(!(mask&side(s)))b(dark,s*.744,.082,j*.114,.017,.19,.016)
     }
   }
   ring(dark,.061,.019,.018,.744)
   if(!(mask&8)){
   b(white,-.852,.337,0,.277,.062,1.64)
   for(let i=-1;i<=1;i++)cyl(teal,-.924,.533,i*.744,.029,.378)
   b(mint,-.924,.724,0,.054,.061,1.55)
   }
   if(!(mask&3)){
   for(let x of [.49,.81])b(teal,x,.545,-.796,.057,.46,.067)
   part(cone,mint,.65,.807,-.765,.315,.371,.315).rotation.set(Math.PI,Math.PI/8,0)
   cyl(white,.65,1,-.765,.245,.081)
   b(sand,.65,.608,-.62,.11,.069,.39).rotation.x=.41
   }
   for(let i=0;i<3;i++){
     const x=i===1?.24:-.18,z=(i-1)*.4,d=i===1?-1:1
     oval(i===1?white:coral,x,.018,z,.226,.078,.092)
     part(cone,gold,x-.235*d,.024,z,.094,.14,.092).rotation.z=-d*Math.PI/2
     oval(dark,x+.139*d,.061,z+.045,.023,.023,.023)
   }
   return
 }
 // Waterfront garden on the regular pontoon.
 for(let i=-3;i<=3;i++)b(i%2?sand:deck,i*.261,.041,0,.252,.082,1.83)
 for(const s of [-1,1]){
   b(red,s*.875,.29,0,.058,.066,1.77)
   for(let j=-1;j<=1;j++)b(teal,s*.875,.226,j*.848,.098,.371,.098)
   for(let j=0;j<2;j++){
     const x=s*.55,z=.17+j*.52
     part(roundedSlab(.49,.21,.19,.038),teal,x,.175,z,1,1,.81)
     part(roundedSlab(.53,.082,.205,.028),white,x,.283,z,1,1,.81)
     for(let i=0;i<3;i++){
       const px=x+(i-1)*.154
       sprout(px,.292,z,i+j,.297)
       if((s===1)===!!j)oval(i===1?gold:coral,px,.55,z,.087,.079,.088)
     }
   }
 }
 for(const x of [-.775,.09]){
   for(const z of [-.77,-.14])b(white,x,.665,z,.075,1.18,.075)
   b(coral,x,1.266,-.455,.09,.102,.947)
   b(teal,x,.212,-.469,.08,.3,.092)
 }
 for(let j=0;j<5;j++)b(white,-.343,1.295-.021*(j-2)**2,-.79+j*.166,1.09,.082,.174).rotation.x=.21*(j-2)
 part(roundedSlab(.94,.108,.16,.038),wood,-.34,.34,-.48,1,1,.36)
 part(roundedSlab(.92,.088,.145,.035),deck,-.34,.511,-.637,1,1,.285).rotation.x=1.4
 cyl(teal,.558,.516,-.485,.261,.865);cyl(white,.558,.96,-.485,.259,.083)
 cyl(coral,.558,.852,-.485,.269,.063);b(gold,.558,.464,-.177,.076,.087,.152)
 b(sand,.558,1.109,-.485,.077,.264,.077);b(sand,.312,1.21,-.485,.514,.074,.074)
}
