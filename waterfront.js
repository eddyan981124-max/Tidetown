// P02 P04 P06 P07 P10 P11. All dimensions are local to the port deck.
function waterfront(k,{part,cyl,box,panel,beam,disc,oval,ring,cargo,hook}){
 const teal=0x175766,green=0x70b79a,cream=0xffe5b7,redPaint=0xe4492c,
 amber=0xffbf48,glass=0x16495c,iron=0x254053,brass=0xe5a335,timber=0x713d30
 const half=new T.CylinderGeometry(1,1,1,32,1,false,-Math.PI/2,Math.PI)
 function arch(c,x,y,z,w,h,d){
   part(half,c,x,y,z,w,d,h).rotation.x=-Math.PI/2
 }
 function vault(x,y,z,w,h,d,c,face){
   arch(c,x,y,z,w,h,d)
   for(let i=-2;i<=2;i++)arch(i===2?cream:c===green?teal:0xb33d28,x,y,z+i*d/4,w+.035,h+.035,i===2?.117:.034)
   arch(face,x,y,z+d/2+.069,w-.103,h-.103,.048)
   box(cream,x,y,z,w*2+.09,.148,d+.091)
 }
 function door(x,z,y=.3){
   box(cream,x,y+.736,z,.786,1.472,.122)
   box(redPaint,x,y+.687,z+.069,.646,1.374,.089)
   disc(teal,x,y+1.015,z+.12,.207)
   disc(glass,x,y+1.015,z+.152,.156)
   disc(brass,x+.194,y+.574,z+.129,.045)
 }
 function badge(x,y,z,icon,r){
   disc(cream,x,y,z,r,.115);disc(teal,x,y,z+.069,r*.884)
   const f=z+.136
   if(icon==='anchor'){
     disc(brass,x,y+.461*r,f,.134*r)
     box(brass,x,y,f,.087,r,.07);box(brass,x,y+.18*r,f,.62*r,.078,.072)
     part(new T.TorusGeometry(.437*r,.045,6,18,Math.PI),brass,x,y-.085*r,f,1,1,1).rotation.z=Math.PI
   }else if(icon==='gear'){
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4
       box(cream,x+.52*r*Math.sin(a),y+.52*r*Math.cos(a),f,.205*r,.279*r,.07).rotation.z=-a
     }
     disc(cream,x,y,f,r*.497);disc(teal,x,y,f+.052,r*.199)
   }else{
     for(let i=0;i<3;i++){
       const a=i*2.0944
       oval(brass,x+.355*r*Math.sin(a),y+.355*r*Math.cos(a),f,.183*r,.334*r,.059).rotation.z=-a
     }
     disc(cream,x,y,f+.071,.149*r)
   }
 }
 function pipe(x,y,z){
   cyl(teal,x,y,z,.183,.632);cyl(cream,x,y+.27,z,.22,.104);oval(cream,x,y+.32,z,.217,.111,.217)
 }
 function roundWindow(x,y,z){
   disc(brass,x,y,z,.256);disc(amber,x,y,z+.042,.197)
   box(timber,x,y,z+.081,.034,.417,.037);box(timber,x,y,z+.081,.416,.037,.037)
 }
 function awning(x,y,z,n){
   for(let i=0;i<n;i++){
     const a=x+(i-(n-1)/2)*.259,c=i%2?cream:redPaint
     box(c,a,y,z,.264,.081,.657).rotation.x=.332
     disc(c,a,y-.129,z+.307,.13,.08)
   }
 }
 function stool(x,z){
   cyl(iron,x,.362,z,.166,.099);cyl(cream,x,.568,z,.062,.404);cyl(redPaint,x,.812,z,.211,.116)
 }
 function rail(x,z,len){
   for(let a of [-1,0,1])cyl(teal,x+a*len/2,.585,z,.048,.588)
   box(redPaint,x,.876,z,len+.097,.082,.082)
 }
 if(k===27){
   // Two open repair bays under a shared barrel vault.
   vault(0,2.877,-.41,2.655,1.438,4.035,green,cream)
   box(teal,0,1.599,-2.291,5.038,2.593,.256)
   for(let s of [-1,1]){
     box(green,s*2.433,1.605,-.417,.199,2.613,3.914)
     box(cream,s*2.552,1.659,-.426,.103,1.124,2.374)
     box(glass,s*2.612,1.659,-.426,.062,.943,2.195)
     for(let i=-1;i<=1;i++)box(cream,s*2.651,1.659,-.426+i*.55,.054,.944,.051)
     for(let j=0;j<4;j++)box(cream,s*1.192,2.818-j*.117,1.521,2.148,.109,.105)
     box(amber,s*1.192,2.818,1.597,.424,.118,.114)
     rail(s*1.648,2.762,1.387)
     pipe(s*.92,4.262,-1.292)
     panel(iron,s*1.112,.428,.718,1.511,.254,1.57)
     for(let i=-2;i<=2;i++)box(brass,s*1.112+i*.261,.567,1.36,.146,.033,.278).rotation.y=.44
   }
   for(let x of [-2.369,0,2.369]){
     box(green,x,1.578,1.521,.265,2.643,.313)
     box(brass,x,.711,1.67,.185,.799,.129)
   }
   badge(0,3.632,1.789,'prop',.626)
   box(brass,-1.12,2.22,.632,1.657,.154,.228);hook(-1.09,2.128,.632,.531)
   box(green,-1.115,.908,.63,1.174,.686,1.129);box(glass,-1.115,1.074,1.21,.806,.217,.053)
   badge(1.126,1.141,.895,'prop',.579)
   cargo(.842,.31,-.922,redPaint);cargo(1.669,.31,-.922,deck)
   ring(-2.383,1.201,1.767)
   return
 }
 if(k===28||k===30){
   const tavern=k===30,c=tavern?timber:green
   const x=tavern?-.462:0,z=tavern?-.528:-.377
   const w=tavern?2.059:1.729
   const front=z+1.145
   vault(x,2.237,z,w,1.174,2.29,green,c)
   box(c,x,1.253,z-1.045,w*1.91,1.911,.152)
   for(let s of [-1,1]){
     box(c,x+s*(w-.181),1.276,z,.166,1.97,2.192)
     box(cream,x+s*(w-.181),1.275,front,.137,1.955,.142)
   }
   box(c,x-w+.591,1.242,front,.908,1.908,.178)
   door(x-w+.591,front+.095)
   badge(x+.158,2.758,front+.182,tavern?'anchor':'gear',.523)
   pipe(x-.703,3.353,z-.69)
   awning(x+.413,2.117,front+.307,tavern?10:8)
   panel(c,x+.414,.746,front,2*w-1.401,.888,.756,.212)
   panel(cream,x+.414,1.207,front,2*w-1.323,.116,.797,.231)
   if(tavern){
     for(let a of [-1.33,1.33])roundWindow(x+a,2.638,front+.144)
     for(let i=0;i<6;i++){
       const px=x-.452+i*.315
       cyl(i%2?green:brass,px,1.491,front-.346,.079,.439)
       cyl(cream,px,1.741,front-.346,.042,.112)
     }
     for(let a of [-.9,.764]){
       cyl(teal,a,.76,1.392,.091,.865);cyl(deck,a,1.165,1.392,.446,.107)
       for(let s of [-1,1])stool(a+s*.559,1.432)
     }
     for(let i=0;i<2;i++){
       cyl(wood,2.192,.736,-.745+i*.967,.399,.864)
       for(let y of [.455,1.029])cyl(iron,2.192,y,-.745+i*.967,.411,.081)
     }
     cyl(brass,x+.169,3.725,z,.028,.959)
     box(redPaint,x+.517,4.012,z,.669,.28,.058)
   }else{
     box(teal,.387,1.598,front-.261,2.016,1.192,.116)
     badge(.075,1.566,front-.134,'prop',.345)
     badge(.898,1.565,front-.134,'gear',.282)
     box(redPaint,.289,.756,1.581,1.667,.103,.313)
     for(let a of [-.31,.894])box(teal,a,.503,1.581,.124,.427,.187)
     ring(-1.593,1.41,front+.17)
   }
   return
 }
 if(k===29){
   for(const [y,h,c] of [[.719,.826,cream],[1.611,1.012,glass],[2.215,.285,green],[2.429,.199,cream]]){
     panel(c,0,y,-.503,5.409,h,2.465,.618)
   }
   for(const y of [.518,.823,1.092,2.163])panel(y===.823?redPaint:cream,0,y,-.503,5.443,.069,2.505,.625)
   for(let x=-2.11;x<2.4;x+=.826)box(cream,x,1.62,.751,.069,1.042,.092)
   door(-1.809,.802,.53)
   box(cream,-1.809,.407,1.13,.992,.236,.62)
   for(let i=0;i<3;i++){
     const x=-.576+i*1.092
     cyl(teal,x,.714,1.181,.063,.829);cyl(cream,x,1.11,1.181,.322,.106)
     stool(x,1.665)
   }
   pipe(-2.07,2.784,-.811)
   box(cream,.309,2.993,-.158,4.119,.838,.268).rotation.z=.222
   box(redPaint,.309,2.993,-.019,4.021,.75,.121).rotation.z=.222
   for(let i=0;i<11;i++)for(let j=0;j<2;j++){
     box((i+j)%2?teal:white,-1.411+i*.226,2.49+i*.051+j*.182,.059,.218,.186,.044).rotation.z=.222
   }
   cyl(white,1.632,3.244,.149,.229,.35)
   cyl(wood,1.632,3.422,.149,.19,.02)
   cyl(cream,1.632,3.048,.149,.339,.049)
   part(new T.TorusGeometry(.106,.031,6,14),cream,1.873,3.237,.149,1,1,1)
   return
 }
 if(k===31){
   for(let s of [-1,1]){
     const x=s*2
     panel(teal,x,1.177,-.25,1.752,1.765,2.154,.234)
     panel(glass,x,1.616,-.25,1.806,.776,2.22,.231)
     for(let y of [1.203,2.019,2.354])panel(cream,x,y,-.25,1.872,.103,2.302,.215)
     panel(green,x,2.22,-.25,1.851,.296,2.258,.213)
     door(x-s*.398,.919)
     cyl(teal,x,2.598,-.283,.069,.463);oval(amber,x,2.872,-.283,.142,.195,.142)
     box(green,s*1.39,2.693,.212,.289,1.19,.312)
     beam(cream,[s*1.39,3.201,.212],[s*.939,3.642,.212],.16)
     box(teal,s*1.154,.723,1.209,.206,.881,.248)
   }
   box(green,0,3.638,.21,2.203,.372,.347)
   badge(0,3.812,.418,'gear',.487)
   for(let i=-1;i<=1;i++)disc([redPaint,amber,green][i+1],i*.267,3.244,.381,.107)
   for(let i=0;i<9;i++)box(i%2?cream:redPaint,-1.116+i*.24,1.069+i*.169,1.251,.312,.099,.119).rotation.z=.618
   return
 }
 // Sorting bins, salvage shelter and a suspended lifting magnet.
 vault(-.857,2.187,-.807,1.809,1.058,1.762,redPaint,teal)
 box(green,-.853,1.263,-1.575,3.398,1.911,.138)
 for(let x of [-2.503,.769])box(teal,x,1.194,-.773,.127,1.858,1.714)
 for(let i=0;i<3;i++){
   const x=-1.947+i*1.101
   box([green,redPaint,deck][i],x,.687,.484,1.014,.763,1.207)
   box(iron,x,1.067,.484,.896,.072,1.069)
   for(let j=0;j<3;j++){
     if(i===0)part(new T.TorusGeometry(.277,.076,7,15),teal,x-.258+j*.243,1.264,.476,1,1,1).rotation.y=.95
     if(i===1){
       cyl(cream,x-.281+j*.279,1.211,.454,.131,1.035).rotation.x=Math.PI/2
       disc(iron,x-.281+j*.279,1.211,.978,.079)
     }
     if(i===2)box(wood,x-.247+j*.237,1.204,.497,.231,.306,1.024).rotation.x=.27*j
   }
 }
 for(let y of [.92,1.59]){
   box(timber,-.839,y,-.746,3.158,.086,.707)
   for(let x of [-2.34,-1.32,-.302,.677])box(teal,x,y+.294,-.789,.087,.58,.555)
 }
 cargo(-1.84,1.004,-.724,deck)
 badge(-.834,1.298,-.327,'gear',.26)
 for(let j=0;j<3;j++)cyl(j===1?redPaint:brass,.134+j*.176,1.291,-.599,.081,.546)
 oval(amber,-.85,2.041,-.039,.132,.104,.132)
 rail(-1.83,1.694,1.178);rail(1.83,1.694,1.178)
 panel(teal,2.093,.761,-.311,1.049,.94,.995)
 cyl(green,2.093,1.942,-.311,.185,1.724)
 for(let i=0;i<4;i++)cyl(redPaint,2.093,1.379+i*.365,-.311,.191,.143)
 beam(green,[2.093,2.827,-.311],[1.185,3.313,.644],.144)
 cyl(iron,1.185,2.721,.644,.033,1.165)
 cyl(redPaint,1.185,2.063,.644,.407,.206);cyl(iron,1.185,1.954,.644,.418,.056)
 ring(2.182,.888,1.747)
}
