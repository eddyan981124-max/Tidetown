// N03, N05, N07, N09, N10, N11 from the town catalogue.
// Local +Z is the entrance. The front apron fits inside one pontoon.
function townBuilding(k,{part,b,cyl}){
 const mint=0x89c8a4,petrol=0x125662,glass=0x174457,cream=0xffdfaa,
 orange=0xf36a31,tomato=0xdd4734,butter=0xffc54e,oak=0xc57c42
 const shop=k===12,diner=k===13,market=k===14,work=k===11,store=k===10
 const wall=diner?butter:mint
 function disk(c,x,y,z,r,h=.05){
   cyl(c,x,y,z,r,h).rotation.x=Math.PI/2
 }
 function crate(x,y,z,c){
   b(oak,x,y+.1,z,.34,.2,.3)
   b(cream,x,y+.18,z,.35,.045,.31)
   b(wood,x,y+.1,z+.152,.15,.035,.01)
   if(c)for(let n=0;n<4;n++)part(ball,c,x+(n%2-.5)*.14,y+.24,z+(n<2?-.06:.06),.087,.09,.085)
 }
 function roof(c){
   // A half-cylinder with cream fascia, a recessed gable and raised seams.
   const half=new T.CylinderGeometry(1,1,1,24,1,false,-Math.PI/2,Math.PI)
   function arch(color,y,z,w,h,d){
     part(half,color,0,y,z,w,d,h).rotation.x=-Math.PI/2
   }
   arch(c,1.4,-.14,.86,.65,1.48)
   arch(cream,1.4,.616,.864,.655,.045)
   arch(work?petrol:wall,1.4,.644,.79,.574,.025)
   for(let i=0;i<4;i++)arch(store?0x599982:0xac4127,1.4,-.85+i*.37,.868,.66,.028)
   b(c,0,1.4,-.14,1.74,.075,1.5)
   disk(petrol,0,1.675,.68,.126)
   disk(0xffbf48,0,1.675,.716,.094)
 }
 function door(x,col){
   b(cream,x,.54,.532,.47,1.08,.075)
   b(col,x,.51,.58,.39,1.02,.055)
   disk(petrol,x,.766,.62,.145)
   disk(blue,x,.766,.65,.112)
   disk(gold,x+.117,.417,.632,.039)
 }
 function awning(c){
   for(let i=0;i<7;i++){
     const x=-.172+i*.14,col=i%2?white:c
     b(col,x,1.206,.727,.14,.05,.502).rotation.x=.37
     disk(col,x,1.095,.951,.07,.045)
   }
 }
 if(market){
   b(mint,0,.356,0,1.46,.68,.82);b(petrol,0,.07,0,1.56,.14,.91)
   b(oak,0,.71,.11,1.7,.094,1.13)
   for(let s of [-1,1]){
     b(wood,s*.72,.9,0,.105,1.8,.12)
     b(petrol,s*.72,1.43,0,.16,.14,.16)
     disk(cream,s*.8,1.87,-.28,.096)
   }
   for(let i=0;i<9;i++){
     const x=(i-4)*.19,c=i%2?white:tomato
     b(c,x,1.69,.18,.19,.065,1.14).rotation.x=.41
     b(c,x,1.43,.69,.19,.16,.07)
     disk(c,x,1.35,.69,.095,.07)
     b(c,x,1.68,-.51,.19,.064,.74).rotation.x=-.68
   }
   b(cream,0,1.92,-.325,1.8,.08,.1)
   ;[blue,tomato,butter].forEach((c,i)=>crate((i-1)*.46,.76,.2,c))
   return
 }
 b(wall,0,.7,-.742,1.54,1.4,.105)
 b(petrol,0,.105,-.14,1.56,.21,1.34)
 for(const s of [-1,1]){
   b(wall,s*.72,.8,-.14,.1,1.2,1.33)
   b(cream,s*.777,.852,-.137,.042,.59,.84)
   b(glass,s*.803,.852,-.137,.02,.475,.717)
   b(cream,s*.82,.852,-.137,.024,.5,.045)
   if(store||k===9)b(orange,s*.88,1.17,-.14,.23,.053,.9).rotation.z=-s*.24
 }
 if(shop){
   b(tomato,0,1.415,-.14,1.71,.115,1.49)
   b(cream,0,1.52,-.14,1.65,.115,1.44)
   for(let s of [-1,1]){
     b(white,s*.775,1.6,-.14,.09,.1,1.42)
     b(white,0,1.6,-.14+s*.67,1.52,.1,.09)
   }
 }else roof(store?mint:k===9?orange:tomato)
 if(!work){
   let y=shop?1.71:2.09
   cyl(petrol,-.26,y,-.52,.093,.38);cyl(blue,-.26,y+.19,-.52,.135,.086)
 }
 if(store||work){
   b(cream,0,.11,.695,1.34,.091,.55).rotation.x=.38
   for(const s of [-1,1])b(work?petrol:cream,s*.682,.73,.536,.14,1.46,.15)
   if(store){
     for(let i=0;i<4;i++)b(white,0,1.34-i*.089,.565,1.26,.082,.077)
     crate(-.32,.22,.27,butter);crate(.25,.22,.22);crate(.25,.43,.22,tomato)
     crate(-.22,.22,-.28);crate(-.22,.43,-.28)
   }else{
     b(petrol,0,.82,-.65,1.36,1.21,.08)
     b(oak,.23,.62,-.38,.81,.08,.48)
     for(let i=0;i<4;i++)b(cream,.05+i*.15,1.02,-.59,.045,.22+i*.035,.05)
     b(gold,-.18,1.27,.46,.87,.12,.14)
     for(let s of [-1,1])b(gold,-.35+s*.159,.73,.38,.09,1.12,.1).rotation.z=s*.28
     cyl(dark,.14,1.04,.465,.02,.4);disk(tomato,.14,.82,.47,.088)
   }
   return
 }
 b(wall,0,.808,.456,1.48,1.21,.115)
 door(-.473,k===9?white:tomato)
 b(cream,.25,.812,.534,.863,.62,.06)
 b(glass,.25,.812,.574,.776,.528,.034)
 if(k===9){
   b(cream,.25,.81,.606,.042,.536,.05)
   b(oak,.25,.47,.636,.89,.091,.26)
   for(let i=0;i<6;i++)part(ball,i%2?tomato:0x69ac43,-.1+.14*i,.58,.67,.096,.09,.092)
   return
 }
 awning(shop?gold:tomato)
 b(shop?tomato:white,.244,.579,.73,.97,.069,.38)
 if(shop){
   for(let i=0;i<4;i++)cyl(i%2?blue:tomato,.01+.148*i,.73,.69,.061,.212)
   crate(.53,0,.718,0x78ba3e);crate(.131,0,.718,0x99c142)
 }else{
   disk(cream,0,1.7,.741,.251);
   for(let j=0;j<5;j++)b(tomato,0,1.56+j*.024,.79,.135+.048*j,.026,.05)
   b(wood,0,1.68,.794,.367,.037,.059)
   b(gold,0,1.688,.827,.302,.02,.012)
   for(let x of [-.071,0,.071]){
     b(wood,x,1.758,.78,.022,.076,.019).rotation.z=-.29
     b(wood,x,1.816,.78,.022,.065,.019).rotation.z=.29
   }
   cyl(cream,.33,.71,.7,.121,.21);cyl(petrol,.33,.83,.7,.14,.032)
   for(let x of [.04,.5]){
     cyl(petrol,x,.05,.848,.13,.09);cyl(cream,x,.22,.848,.05,.34);cyl(tomato,x,.39,.848,.143,.09)
   }
 }
}
