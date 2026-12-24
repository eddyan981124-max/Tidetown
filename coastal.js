function coastalModel(k,mask,{part,b,cyl}){
 const seaGreen=0x155864,mint=0x86c8b2,cream=0xffe3b6,coral=0xf75a39,glass=0x16495c,bulb=0xffbf48
 const block=(c,x,y,z,w,h,d)=>part(softBlock(w,h,d),c,x,y,z,1,1,1)
 const slab=(c,y,w,h,r,d=w,z=0)=>part(roundedSlab(w,h,r,Math.min(.035,h*.3)),c,0,y,z,1,1,d/w)
 function face(c,x,y,z,r,length=.05){
   cyl(c,x,y,z,r,length).rotation.x=Math.PI/2
 }
 function lamp(x,y,z){
   face(seaGreen,x,y,z,.106);face(bulb,x,y,z+.04,.081)
   b(cream,x,y,z+.07,.015,.15,.014)
 }
 if(k===1){
   slab(seaGreen,-.074,1.04,.36,.128)
   slab(mint,.014,1.055,.192,.124)
   function post(x,z){
     cyl(seaGreen,x,.478,z,.062,.402);cyl(coral,x,.663,z,.07,.088)
     cyl(cream,x,.723,z,.071,.05)
   }
   function rope(x,z,dx,dz,half=false){
     const pts=[]
     for(let j=0;j<=8;j++){
       const t=j/8,drop=half?.117*t*(2-t):Math.hypot(dx,dz)*.117*4*t*(1-t)
       pts.push(new V(x+t*dx,.681-drop,z+t*dz))
     }
     part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.025,6,false),cream,0,0,0,1,1,1)
   }
   for(const [i,[x,z]] of dirs.entries()){
     const edge=(c,y,w,h,d,l)=>block(c,x*l,y,z*l,x?d:w,h,x?w:d)
     const u=-z,v=x
     if(mask&(1<<i)){
       edge(seaGreen,.058,1.096,.164,.54,.73)
       edge(coral,.182,1.11,.085,.532,.736)
       edge(cream,.251,1.09,.086,.523,.74)
       const through=!!(mask&(16<<i))
       for(const side of [-.5,.5]){
         const px=x*.5+u*side,pz=z*.5+v*side
         const length=through?.5:.442
         rope(px,pz,x*length,z*length,through)
         if(!through)post(px+x*length,pz+z*length)
       }
     }else{
       edge(coral,.18,1.105,.085,.11,.492)
       rope((x-u)*.5,(z-v)*.5,u,v)
     }
   }
   slab(cream,.25,1.094,.088,.078)
   for(let x of [-.5,.5])for(let z of [-.5,.5])post(x,z)
   return
 }
 if(k===4||k===5){
   const tower=(c,y,lo,hi,h)=>part(new T.CylinderGeometry(hi,lo,h,32),c,0,y,0,1,1,1)
   cyl(seaGreen,0,.13,0,.81,.26);cyl(mint,0,.27,0,.754,.1)
   const count=k===4?5:3
   for(let i=0;i<count;i++)tower(i%2?(k===4?coral:mint):cream,.59+i*.56,.695-i*.051,.644-i*.051,.563)
   block(seaGreen,0,.51,.662,.43,.92,.123)
   block(coral,0,.485,.732,.341,.833,.058)
   face(gold,.093,.423,.782,.037)
   face(cream,0,.719,.77,.102);face(glass,0,.719,.8,.077)
   for(let i=0;i<count-1;i++){
     const y=1.14+i*.565,z=.638-i*.051
     face(seaGreen,0,y,z,.116);face(bulb,0,y,z+.034,.074)
     cyl(seaGreen,z,y,0,.112,.073).rotation.z=Math.PI/2
     cyl(glass,z+.032,y,0,.077,.073).rotation.z=Math.PI/2
   }
   if(k===4){
     tower(seaGreen,3.155,.452,.782,.172);cyl(cream,0,3.265,0,.782,.078)
     cyl(bulb,0,3.652,0,.397,.71)
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6,x=Math.cos(a),z=Math.sin(a)
       cyl(seaGreen,x*.733,3.461,z*.733,.02,.35)
       if(i%2===0)cyl(seaGreen,x*.422,3.66,z*.422,.033,.722)
     }
     part(new T.TorusGeometry(.734,.028,6,36),seaGreen,0,3.635,0,1,1,1).rotation.x=Math.PI/2
     cyl(seaGreen,0,4.018,0,.644,.1)
     tower(coral,4.273,.647,.128,.431)
     cyl(seaGreen,0,4.628,0,.042,.43);part(farmSphere,gold,0,4.844,0,.08,.08,.08)
     block(coral,.293,4.69,0,.548,.215,.045)
   }else{
     cyl(seaGreen,0,2.014,0,.689,.135)
     part(farmSphere,coral,0,2.025,0,.678,.635,.678)
     cyl(cream,0,2.675,0,.085,.132)
     for(let i=0;i<4;i++){
       const a=i*Math.PI/2+.566
       function blade(c,r,off,w,h,z){
         const m=b(c,r*Math.sin(a)+off*Math.cos(a),2.102+r*Math.cos(a)-off*Math.sin(a),z,w,h,.057);m.rotation.z=-a;m.userData.motion="rotor"
       }
       blade(seaGreen,.596,0,.072,1.256,.788)
       blade(cream,.812,.149,.236,.812,.79)
       for(let j=0;j<4;j++)blade(j===3?coral:0xe2b372,.48+j*.222,.147,.25,.046,.829)
     }
     face(seaGreen,0,2.102,.697,.165,.451);face(gold,0,2.102,.946,.118)
   }
   return
 }
 const arch=k===2
 slab(seaGreen,.164,1.565,.327,.147,1.392)
 slab(arch?mint:0xffca68,.798,1.54,1.044,.143,1.374)
 slab(seaGreen,1.298,1.64,.091,.157,1.452)
 if(arch){
   const shell=new T.CylinderGeometry(1,1,1,28,1,false,-Math.PI/2,Math.PI)
   const cap=(c,w,h,z,d)=>part(shell,c,0,1.316,z,w,d,h).rotation.x=-Math.PI/2
   cap(coral,.844,.658,0,1.484)
   for(let i=-2;i<=2;i++)cap(i%2?0xd9432a:0xe95029,.85,.665,i*.31,.022)
   cap(cream,.86,.679,.753,.071);cap(mint,.776,.597,.793,.027)
   lamp(0,1.567,.83)
 }else{
   slab(coral,1.388,1.681,.113,.148,1.497)
   slab(cream,1.484,1.658,.113,.174,1.482)
   part(farmFrame(.746,.135,.116,.169,.033),white,0,1.564,0,1,1,.887)
   lamp(-.333,1.153,.707)
 }
 const y=arch?1.983:1.65
 cyl(seaGreen,-.315,y,-.362,.089,.431);part(farmSphere,blue,-.315,y+.193,-.362,.129,.112,.129)
 block(cream,-.334,.525,.697,.518,1.056,.121)
 block(arch?white:coral,-.334,.492,.758,.416,.985,.066)
 face(seaGreen,-.334,.752,.799,.152);face(blue,-.334,.752,.832,.107)
 face(gold,-.213,.42,.805,.043)
 for(const s of [-1,1]){
   block(cream,s*.767,.798,0,.104,.591,.856)
   block(glass,s*.817,.798,0,.054,.486,.726)
   b(cream,s*.846,.798,0,.032,.501,.047)
 }
 block(cream,.312,.777,.687,.649,.612,.102)
 block(glass,.312,.777,.739,.533,.502,.044)
 b(cream,.312,.777,.765,.035,.518,.022)
 block(seaGreen,.312,.431,.783,.681,.133,.234)
 for(let i=0;i<5;i++)part(farmSphere,i%2?gold:0x6fbb46,.062+.126*i,.529,.818,.082,.093,.082)
}
