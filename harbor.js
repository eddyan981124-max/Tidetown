// Port catalogue P01, P05, P08, P09. Front faces local +Z.
function harbor(k,{part,cyl,box,panel,beam,bollard,cargo,hook}){
 const darkSea=0x155665,green=0x68bc9a,ivory=0xffe6bc,orange=0xe94c32,
 navy=0x155474,glass=0x16495c,lamp=0xffbf48,iron=0x243c49
 const [w,d]=portSizes[k]
 const disc=(c,x,y,z,r,h=.06)=>cyl(c,x,y,z,r,h).rotation.x=Math.PI/2
 const oval=(c,x,y,z,a,b,e)=>part(farmSphere,c,x,y,z,a,b,e)
 function ring(x,y,z){
   part(new T.TorusGeometry(.199,.057,8,24),orange,x,y,z,1,1,1)
   for(let s of [-1,1]){
     box(white,x+s*.198,y,z,.126,.073,.119);box(white,x,y+s*.198,z,.073,.126,.119)
   }
 }
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){
   if(k===31&&i===1)continue
   const x=2*i+1-w,z=2*j+1-d
   panel(darkSea,x,.022,z,1.992,.422,1.992,.164)
   panel(ivory,x,.246,z,1.99,.103,1.99,.093)
   if(j===d-1)for(let s of [-1,1]){
     box(k===24?orange:white,x+s*.675,.054,d-.008,.143,.421,.071)
     disc(iron,x+s*.675,.128,d+.032,.025)
   }
 }
 for(const s of [-1,1])bollard(s*(w-.265),d-.245)
 if(k>=27)return waterfront(k,{part,cyl,box,panel,beam,disc,oval,ring,cargo,hook})
 if(k===23){
   // Pump island under an inset two-tone canopy.
   for(let x of [-2.36,2.36]){
     box(ivory,x,1.66,-.675,.26,2.75,.28)
     box(darkSea,x,.69,-.675,.365,.81,.382)
   }
   panel(ivory,0,3.238,-.331,5.71,.686,2.806,.49)
   panel(orange,0,3.239,-.331,5.741,.303,2.84,.49)
   panel(white,0,3.567,-.331,5.34,.074,2.5,.4)
   disc(ivory,.33,3.461,1.091,.59,.175)
   oval(orange,.33,3.409,1.209,.17,.246,.071)
   part(cone,orange,.33,3.641,1.207,.16,.394,.065)
   box(green,-1.84,3.821,-.63,.739,.539,.569)
   for(let i=0;i<3;i++)box(iron,-1.84,3.698+.12*i,-.339,.522,.055,.04)
   cyl(darkSea,2,3.756,-1,.093,.328);oval(lamp,2,3.974,-1,.158,.158,.158)
   panel(darkSea,1.588,.477,-.33,1.34,.357,1.38)
   panel(green,1.588,1.398,-.33,1.208,1.65,1.255)
   box(glass,1.588,1.575,.293,.916,.703,.077)
   box(orange,1.588,2.023,.404,1.273,.142,.47)
   box(ivory,1.588,1.191,.433,1.132,.097,.419)
   ring(.949,.918,.342)
   panel(gold,-.946,.371,.235,2.08,.152,1.09,.28)
   for(const x of [-1.419,-.492]){
     box(orange,x,.526,.256,.712,.174,.667)
     box(green,x,1.155,.256,.601,1.239,.538)
     box(ivory,x,1.429,.526,.477,.411,.064)
     box(iron,x,1.487,.567,.348,.126,.019)
     disc(orange,x,1.91,.277,.19,.1);disc(white,x,1.91,.339,.115)
     const line=new T.CatmullRomCurve3([[.27,1.54],[.43,1.39],[.394,.697],[.306,.856]].map(([dx,y])=>new V(x+dx,y,.309)))
     part(new T.TubeGeometry(line,16,.033,6,false),iron,0,0,0,1,1,1)
     oval(lamp,x,2.868,.18,.153,.116,.153)
   }
   return
 }
 if(k===24){
   for(const x of [-2.545,2.545])for(const z of [-1.42,.853]){
     box(green,x,1.548,z,.178,2.536,.17)
     box(ivory,x,.539,z,.28,.502,.278)
     beam(darkSea,[x,1.939,z],[x*.791,2.559,z],.076)
   }
   for(let i=0;i<3;i++){
     const x=(i-1)*1.743
     box(navy,x,3.073,-.295,1.997,.149,2.815).rotation.z=.512
     for(let z of [-1.678,1.078]){
       beam(ivory,[x-.886,2.581,z],[x+.886,3.569,z],.091)
       beam(ivory,[x+.871,2.544,z],[x+.871,3.581,z],.088)
       beam(ivory,[x-.886,2.544,z],[x+.886,2.544,z],.099)
     }
     for(let j=-2;j<=2;j++)box(blue,x+j*.333,3.147+j*.187,-.295,.04,.046,2.727)
     box(darkSea,x,.69,.052,1.381,.796,1.314)
     box(white,x,1.076,.052,1.417,.125,1.441).rotation.x=.213
     for(const z of [-.372,.035,.442]){
       const y=1.218-z*.213,c=i===1?orange:blue
       oval(c,x,y,z,.369,.098,.135)
       part(cone,c,x-.425,y,z,.14,.212,.106).rotation.z=-Math.PI/2
       oval(iron,x+.227,y+.079,z,.026,.019,.026)
     }
     cyl(iron,x,2.357,.374,.022,.518)
     part(cone,green,x,2.081,.374,.233,.259,.233)
     oval(lamp,x,1.951,.374,.131,.083,.131)
   }
   box(orange,0,2.592,1.199,1.59,.787,.177)
   box(ivory,0,2.592,1.298,1.416,.644,.084)
   oval(blue,-.065,2.592,1.379,.384,.165,.053)
   part(cone,blue,.354,2.592,1.379,.195,.27,.056).rotation.z=Math.PI/2
   disc(white,-.299,2.625,1.434,.037)
   for(let x of [-2.31,2.31])for(let j=0;j<3;j++)box(blue,x,.458+j*.297,-.968,.566,.266,.726)
   return
 }
 if(k===25){
   const arch=(c,x,r,len)=>part(new T.CylinderGeometry(r,r,len,28,1,false,0,Math.PI),c,x,1.826,-.097,1,1,1).rotation.z=Math.PI/2
   arch(green,0,.826,3.648)
   for(let x of [-1.812,-.86,0,.86,1.812])arch(Math.abs(x)>1?ivory:darkSea,x,.849,.055)
   for(let z of [-.876,.681]){
     box(ivory,0,1.809,z,3.78,.125,.105)
     for(let x of [-1.531,1.531]){
       cyl(darkSea,x,.98,z,.069,1.42);cyl(ivory,x,1.44,z,.061,.812);cyl(orange,x,.817,z,.08,.166)
     }
   }
   for(let x of [-.742,.742]){
     for(let s of [-1,1])box(darkSea,x+s*.463,.534,-.161,.081,.476,.436)
     for(let j=0;j<3;j++)box(deck,x,.866+j*.147,-.412,1.184,.116,.081)
     box(ivory,x,.727,-.149,1.206,.102,.497)
   }
   box(orange,0,2.066,.709,2.265,.118,.12)
   disc(darkSea,0,2.134,.794,.443,.132);disc(ivory,0,2.134,.879,.378)
   for(let j=0;j<12;j++)disc(wood,.312*Math.sin(j*.524),2.134+.312*Math.cos(j*.524),.913,.021,.024)
   beam(iron,[0,2.134,.942],[-.16,2.232,.942],.025)
   beam(iron,[0,2.134,.942],[.183,2.323,.942],.019)
   return
 }
 // P09. Radio cabin, tapered steel mast and tension cables.
 panel(darkSea,.401,.472,.207,2.451,.35,2.284,.482)
 panel(green,.401,1.313,.207,2.423,1.495,2.262,.481)
 panel(glass,.401,1.496,.207,2.465,.756,2.305,.492)
 panel(ivory,.401,2.092,.207,2.671,.338,2.544,.533)
 panel(orange,.401,2.111,.207,2.691,.133,2.565,.539)
 box(ivory,-.291,1.137,1.36,.724,1.664,.14)
 box(orange,-.291,1.088,1.453,.591,1.574,.089)
 disc(glass,-.291,1.451,1.515,.179)
 for(let x of [.204,1.004])box(ivory,x,1.497,1.371,.057,.767,.055)
 box(darkSea,.912,2.458,-.221,.812,.414,.655)
 for(let i=0;i<3;i++)box(green,.91,2.344+i*.116,.112,.623,.04,.031)
 disc(ivory,.49,2.315,1.502,.424,.12)
 disc(orange,.49,2.351,1.582,.062)
 beam(orange,[.49,2.124,1.583],[.49,2.346,1.583],.03)
 for(let r of [.143,.246])for(let a of [-.79,Math.PI-.79])part(new T.TorusGeometry(r,.023,6,16,1.58),orange,.49,2.351,1.578,1,1,1).rotation.z=a
 const node=(i,s,t)=>[-1.139+s*(.476-.055*i),.335+i*.79,-1.184+t*(.476-.055*i)]
 for(let i=0;i<6;i++)for(let a of [-1,1])for(let b of [-1,1]){
   const c=i%2?ivory:orange
   beam(c,node(i,a,b),node(i+1,a,b),.049)
   if(a===1)beam(c,node(i,a,b),node(i+1,-a,b),.029)
   if(b===1)beam(c,node(i,a,b),node(i+1,a,-b),.029)
 }
 for(let j=0;j<=6;j++)panel(j%2?ivory:darkSea,-1.139,.335+j*.79,-1.184,1.06-.111*j,.08,1.06-.111*j)
 cyl(orange,-1.139,5.31,-1.184,.041,.463)
 oval(lamp,-1.139,5.61,-1.184,.119,.159,.119)
 for(let [x,z] of [[-1.81,1.596],[1.76,-1.786]])beam(iron,node(5,-1,-1),[x,.44,z],.015)
 ring(1.385,.802,1.347)
}

