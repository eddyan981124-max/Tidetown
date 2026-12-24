// 港口相遇 · G01 / S01 / E01 / N01 / N02 / L01
const residentNames=['港务检查员','园艺师','维修师','水草种植者','船队旅人','都市居民']
function makeResident(id,material){
 const root=new T.Group(),body=new T.Group(),head=new T.Group(),legs=[],arms=[]
 root.add(body);body.add(head);head.position.y=1.475
 const skin=[0xa85330,0xe18b50,0xec9659,0xffb478,0xc26a3a,0xffb47c][id]
 const hair=[0x281918,0x211b27,0x231922,0xb4400e,0x604537,0x52291d][id]
 const teal=0x104e51,ink=0x21172a,ivory=0xffedc2,sun=0xffb21b,red=0xe63c29,
 aqua=0x47959a,leaf=0x64ad40,leather=0x794025,brass=0xffca43,orange=0xf68514
 const shirt=[teal,0xd97749,0x124449,ivory,0xf35b35,0x58a97e][id]
 const waist=[ivory,aqua,orange,0x34877e,0x244869,sun][id]
 const wide=[1,.94,1.23,.92,.94,1][id],skirt=id===1||id===5
 // Bake each independently articulated part into a single vertex-coloured mesh.
 let positions=[],normals=[],colors=[]
 function shape(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const m=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(w,h,d))
   const nor=new T.Matrix3().getNormalMatrix(m),v=new V(),col=new T.Color(c)
   const {position,normal}=geo.attributes
   for(let i=0;i<(geo.index||position).count;i++){
     const j=geo.index?geo.index.getX(i):i
     v.fromBufferAttribute(position,j).applyMatrix4(m);positions.push(v.x,v.y,v.z)
     v.fromBufferAttribute(normal,j).applyMatrix3(nor).normalize();normals.push(v.x,v.y,v.z)
     colors.push(col.r,col.g,col.b)
   }
 }
 function bake(group){
   const geo=new T.BufferGeometry()
   for(const [name,values] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(values,3))
   const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)
   positions=[];normals=[];colors=[]
 }
 const sphere=new T.SphereGeometry(1,12,9),roundCap=new T.CylinderGeometry(1,1,1,18)
 const orb=(...p)=>shape(sphere,...p)
 const tube=(c,x,y,z,r,h,d=r,...rot)=>shape(roundCap,c,x,y,z,r,h,d,...rot)
 const box=(c,x,y,z,w,h,d,...rot)=>shape(cube,c,x,y,z,w,h,d,...rot)
 const hoop=(c,x,y,z,r,t,...rot)=>shape(new T.TorusGeometry(r,t,6,24),c,x,y,z,1,1,1,...rot)
 function taper(c,y,top,base,h,d=1){
   shape(new T.CylinderGeometry(top,base,h,20),c,0,y,0,1,1,d)
 }
 // Face, swept hairline and small glints readable in an oblique view.
 orb(skin,0,.109,.021,.343,.365,.324)
 orb(hair,0,.22,-.084,.377,.39,.336)
 for(const s of [-1,1]){
   orb(skin,s*.331,.088,0,.075,.092,.067)
   orb(ink,s*.139,.124,.316,.041,.062,.024)
   orb(0xffffff,s*.14-.01,.149,.337,.013,.015,.01)
   orb(hair,s*.141,.209,.295,.071,.018,.023,0,0,s*.105)
   orb(0xe77d56,s*.213,.047,.259,.055,.023,.022)
   orb(hair,s*.293,.304,.056,.092,.154,.138,0,0,s*.18)
   if(id===0||id===1||id===5)orb(brass,s*.356,.01,.058,.043,.046,.039)
 }
 orb(skin,0,.06,.34,.05,.042,.046)
 shape(new T.TorusGeometry(.079,.012,5,12,1.94),0x792e28,0,.055,.331,1,1,1,0,0,3.74)
 for(let i=-1;i<=1;i++)orb(hair,i*.168,.404-.041*Math.abs(i),.159,.171,.138,.156,0,0,.26)
 if(id===0){
   orb(hair,0,.181,-.391,.234,.215,.223)
   orb(teal,0,.442,.222,.405,.056,.339,.087)
   tube(teal,0,.504,0,.413,.128)
   tube(brass,0,.483,0,.423,.036)
   orb(ivory,0,.625,-.031,.485,.175,.453)
   for(let j=-2;j<=2;j++)orb(brass,.043*j,.582-.013*j*j,.422,.03,.061,.035,0,0,-.46*j)
 }else if(id===1){
   orb(hair,0,.553,-.19,.22,.22,.211)
   hoop(brass,0,.568,-.29,.443,.043)
   for(let i=0;i<6;i++)box(sun,0,.568,-.29,.025,.838,.021,0,0,i*Math.PI/6)
   for(let s of [-1,1])hoop(sun,s*.361,-.039,.063,.061,.015)
 }else if(id===2){
   tube(leather,0,.398,0,.374,.09)
   for(let s of [-1,1]){
     orb(hair,s*.079,-.009,.356,.114,.044,.039,0,0,s*.24)
     tube(brass,s*.16,.484,.246,.14,.105,.14,1.03)
     tube(0x146076,s*.16,.518,.295,.108,.023,.108,1.03)
     orb(0x98e4e1,s*.16-.02,.562,.286,.04,.021,.016)
   }
   box(sun,0,.473,.259,.11,.044,.074)
 }else if(id===3){
   for(let i=0;i<9;i++)orb(hair,-.192+.177*Math.sin(i*2.4),.529+.149*Math.cos(i*2.4),-.246-i*.032,.168,.169,.186)
   hoop(red,0,.393,-.004,.343,.052,1.25)
   for(let s of [-1,1])orb(red,.173+s*.086,.556,.17,.126,.072,.059,0,0,.52*s)
 }else if(id===4){
   orb(0xbcb3a1,0,-.165,.237,.078,.087,.061)
   orb(0xe9a944,0,.451,0,.602,.062,.566)
   orb(0xffcf72,0,.531,0,.371,.255,.369)
   tube(leather,0,.516,0,.373,.079)
   for(let j=0;j<3;j++)hoop(0xcf8e37,0,.492,0,.436+.055*j,.009,Math.PI/2)
 }else{
   for(let j=0;j<9;j++)orb(hair,.349*Math.cos(j*.394),.122+.09*Math.sin(j),-.287*Math.sin(j*.394),.164,.185,.152)
   orb(hair,-.087,.453,.168,.234,.154,.181,0,0,.328)
 }
 bake(head)
 orb(skin,0,1.286,0,.126,.186,.123)
 orb(shirt,0,.987,0,.318*wide,.39,.238*wide)
 orb(waist,0,.684,0,.294*wide,.164,.228)
 if(skirt){
   taper(waist,.592,.235,.473,.562,.853)
   taper(ivory,.346,.461,.471,.043,.854)
 }
 if(id===0){
   taper(teal,.786,.282,.338,.287,.75)
   box(red,0,1.149,.203,.078,.215,.061)
   for(const s of [-1,1]){
     box(ivory,s*.079,1.177,.201,.057,.235,.044,0,0,-s*.504)
     orb(brass,s*.281,1.246,0,.137,.046,.162)
     for(let j=0;j<2;j++)orb(brass,s*.108,.898+j*.121,.224,.027,.027,.017)
   }
   box(leather,-.236,.913,.317,.323,.443,.059,-.18,0,.24)
   box(brass,-.283,1.122,.323,.14,.051,.037,0,0,.24)
 }else if(id===1){
   taper(ivory,1.202,.148,.419,.248,.79);taper(brass,1.074,.417,.423,.035,.79)
   box(leather,0,.862,.264,.053,.674,.041,0,0,-.721)
   orb(0xe1a952,-.226,.644,.292,.148,.165,.112)
   orb(brass,0,1.15,.293,.069,.069,.049)
 }else if(id===2){
   for(let s of [-1,1]){
     box(ivory,s*.195,1.039,.242,.066,.434,.072,0,0,-s*.217)
     box(brass,s*.206,1.08,.293,.092,.081,.05)
   }
   taper(orange,.81,.383,.396,.15,.78)
   orb(orange,.126,.802,.312,.106,.087,.074)
 }else if(id===3){
   for(let j=0;j<3;j++)tube(0x22465c,0,1.168-j*.123,0,[.267,.294,.285][j],.055,[.204,.224,.22][j])
   box(teal,.106,.993,.237,.094,.606,.044,0,0,-.402)
   box(aqua,0,.791,.17,.382,.231,.148)
 }else if(id===4){
   box(ivory,0,.987,.218,.215,.443,.058)
   for(let s of [-1,1])for(let i=0;i<3;i++)orb(gold,s*.189,.886+i*.121,.177,.031,.034,.026)
   box(leather,0,.974,.258,.034,.675,.035,0,0,-.57)
   box(ink,-.146,.716,.313,.341,.213,.102)
   box(deck,-.146,.716,.373,.303,.179,.035)
   for(let i=0;i<3;i++)box(leather,-.191,.676+i*.039,.398,.142,.015,.015)
   orb(ivory,-.051,.714,.399,.045,.045,.018)
 }else{
   for(let s of [-1,1])box(ivory,s*.105,1.224,.171,.122,.125,.08,0,0,-s*.541)
   tube(leather,0,.869,0,.31,.072,.238)
   for(let i=0;i<18;i++){
     const a=i*2.4,r=.303+.066*(i%3)
     orb(ivory,r*Math.sin(a),.719-.153*(i%3),r*.85*Math.cos(a),.037,.037,.037)
   }
   orb(deck,0,.674,.41,.253,.158,.152)
   hoop(leather,0,.748,.399,.224,.022)
   for(let j=-1;j<=1;j++)orb(j?red:leaf,j*.112,.811,.409,.078,.073,.078)
 }
 bake(body)
 for(const s of [-1,1]){
   const leg=new T.Group(),arm=new T.Group()
   root.add(leg);body.add(arm);legs.push(leg);arms.push(arm)
   leg.position.set(s*.144*wide,.67,0);arm.position.set(s*.294*wide,1.175,0)
   orb(id===3||skirt?skin:waist,0,-.223,0,.127,.279,.12)
   const boot=id===3?sun:id===1?ivory:id===4?leather:teal
   tube(boot,0,-.481,0,.111,id===3?.265:.173)
   orb(boot,0,-.568,.053,.133,.105,.19)
   orb(id===4?ink:deck,0,-.638,.053,.134,.033,.184)
   bake(leg)
   const glove=id===2?leather:skin
   orb(shirt,s*.038,-.113,0,.122,.172,.123)
   orb(id===0?teal:skin,s*.072,-.306,.035,.088,.157,.089)
   orb(glove,s*.081,-.437,.069,.098,.114,.106)
   if(id===2&&s===-1){
     box(0xbec6cc,-.087,-.491,.165,.063,.352,.047,0,0,-.292)
     hoop(0xdce1df,-.132,-.659,.165,.077,.028)
   }
   if(id===1&&s===1){
     tube(0x38713f,.103,-.307,.225,.015,.307,.015,-.55)
     for(let a of [-1,1])orb(leaf,.107+.054*a,-.176,.15,.051,.099,.043,0,0,-a*.69)
   }
   if(id===3&&s===-1)for(let j=0;j<3;j++)orb(0x669735,-.104-.065*j,-.647,.113,.054,.211,.039,0,0,-j*.243)
   bake(arm)
 }
 root.scale.setScalar([.493,.472,.52,.466,.487,.465][id])
 return {id,root,body,head,arms,legs}
}

function createResidents(){
 const group=new T.Group(),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
 scene.add(group)
 const templates=residentNames.map((_,i)=>makeResident(i,material))
 const actors=[],counts=residentNames.map(()=>1)
 try{
   const saved=wall?wall.population:JSON.parse(localStorage.getItem(key+'-population'))
   if(Array.isArray(saved)&&saved.length===6&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<=30)&&saved.reduce((a,b)=>a+b)<=30)counts.splice(0,6,...saved)
 }catch{}
 function spawn(i){
   const src=templates[i],root=src.root.clone(),parts=new Map()
   const originals=[],copies=[]
   src.root.traverse(o=>originals.push(o));root.traverse(o=>copies.push(o))
   originals.forEach((o,j)=>parts.set(o,copies[j]))
   actors.push({id:i,root,body:parts.get(src.body),head:parts.get(src.head),
     legs:src.legs.map(o=>parts.get(o)),arms:src.arms.map(o=>parts.get(o)),phase:Math.random()*6})
   group.add(root)
 }
 counts.forEach((n,i)=>{for(let j=0;j<n;j++)spawn(i)})
 const rows=residentNames.map((name,i)=>{
   const row=document.createElement('span'),less=document.createElement('button'),num=document.createElement('b'),more=document.createElement('button')
   row.textContent=name;less.textContent='−';more.textContent='+'
   less.setAttribute('aria-label','减少'+name);more.setAttribute('aria-label','增加'+name)
   $('roster').append(row,less,num,more)
   function change(delta){
     if(delta>0){
       if(actors.length>=30)return
       spawn(i);group.visible=true
       try{localStorage.setItem('tide-residents','on')}catch{}
     }else{
       const a=actors.findLast(o=>o.id===i&&!o.root.visible)||actors.findLast(o=>o.id===i)
       if(!a)return
       if(watch===a)leave()
       group.remove(a.root);actors.splice(actors.indexOf(a),1)
     }
     counts[i]+=delta
     try{localStorage.setItem(key+'-population',JSON.stringify(counts))}catch{}
     rebuild()
   }
   less.onclick=()=>change(-1);more.onclick=()=>change(1)
   return {less,num,more}
 })
 const gulls=createGulls(scene)
 let nodes=new Map(),previous=0,watch=null,returnView=null
 const id=(x,z)=>x+','+z
 const panel=$('peoplePanel'),toggle=$('peopleToggle'),label=$('peopleName')
 try{group.visible=wall?wall.people:localStorage.getItem('tide-residents')!=='off'}catch{}
 function refresh(){
   const active=actors.filter(a=>a.root.visible)
   toggle.textContent=group.visible?'隐藏居民':'显示居民'
   label.textContent=!active.length?'需要空浮台或街道':watch?residentNames[watch.id]:'居民 · '+active.length+' 人'
   rows.forEach(({less,num,more},i)=>{num.textContent=counts[i];less.disabled=!counts[i];more.disabled=actors.length>=30})
   if(!actors.length)label.textContent='添加居民'
   else if(!watch&&active.length<actors.length)label.textContent=active.length+' / '+actors.length+' 人 · 请扩建街道或浮台'
   else if(!watch&&actors.length===30)label.textContent='居民 · 已达 30 人上限'
   $('peopleNext').disabled=!active.length
   $('peopleExit').hidden=!watch
 }
 function leave(){
   if(!watch)return
   watch=null
   focus.copy(returnView.focus);size=returnView.size;angle=returnView.angle;pitch=returnView.pitch
   camera();refresh();hint()
 }
 function follow(){
   if(!watch)return
   focus.copy(watch.root.position);focus.y+=.26+group.position.y
   camera()
 }
 function inspect(){
   const active=actors.filter(a=>a.root.visible)
   if(!active.length)return
   group.visible=true
   try{localStorage.setItem('tide-residents','on')}catch{}
   if(!watch)returnView={focus:focus.clone(),angle,pitch,size}
   watch=active[(active.indexOf(watch)+1)%active.length]
   size=4.1;angle=watch.root.rotation.y+.27;pitch=.54
   ghost.visible=false;follow();refresh();hint()
 }
 $('people').onclick=()=>{
   if(!panel.hidden)leave()
   panel.hidden=!panel.hidden
   refresh()
 }
 toggle.onclick=()=>{
   leave();group.visible=!group.visible
   try{localStorage.setItem('tide-residents',group.visible?'on':'off')}catch{}
   refresh()
 }
 $('peopleNext').onclick=inspect
 $('peopleExit').onclick=leave
 function place(a,n){
   a.support=n.span;a.here=n.key;a.to=null;a.progress=0;a.wait=.36+a.id*.33
   a.root.position.set(n.x*2,n.y,n.z*2)
   a.root.rotation.y=.16+a.id*.067
 }
 function rebuild(){
   gulls.locate()
   nodes=new Map()
   function add(x,z,y,mask=15,span=null){
     const key=id(x,z);nodes.set(key,{x,z,y,mask,key,span,links:[]})
   }
   const grid=supports(items)
   for(const [key,entry] of occupied){
     const [k,x,z,r]=entry
     if(k===0||k===37)add(x,z,k===0?.30:.389)
     if(k===1)add(x,z,.296,connections(grid,x,z,r))
   }
   for(const a of items){
     const k=a[0]
     if(!isSpan(k)||k===50&&a[4]!==false)continue
     for(const [x,z] of cellsOf(a)){
       const node={x,z,span:a}
       add(x,z,surface(node,x*2,z*2),a[3]%2?5:10,a)
     }
   }
   for(const n of nodes.values())dirs.forEach(([dx,dz],i)=>{
     const other=nodes.get(id(n.x+dx,n.z+dz))
     if(other&&(n.mask&(1<<i))&&(other.mask&(1<<((i+2)%4))))n.links.push(other.key)
   })
   const taken=new Set()
   for(const a of actors){
     const n=nodes.get(a.here)
     if(!n||taken.has(a.here)||n.span!==undefined&&n.span!==a.support){a.here=null;a.root.visible=false;continue}
     taken.add(n.key)
     if(a.to&&(!n.links.includes(a.to)||taken.has(a.to)))place(a,n)
     if(a.to)taken.add(a.to)
   }
   // Prefer the promenade, then spread out over neighbouring streets.
   const options=[...nodes.values()].filter(n=>!n.span&&n.links.length)
   for(const a of actors){
     if(a.here)continue
     let best=null,score=-Infinity
     for(const n of options.length?options:nodes.values()){
       if(taken.has(n.key)||n.span)continue
       let gap=9
       for(const key of taken){
         const t=nodes.get(key);gap=Math.min(gap,(n.x-t.x)**2+(n.z-t.z)**2)
       }
       const rank=gap+n.links.length*.52-.048*(n.x*n.x+n.z*n.z)+(n.y>.35?1:0)
       if(rank>score){score=rank;best=n}
     }
     if(!best||actors.filter(p=>p.here).length>=Math.max(1,Math.floor(nodes.size*.5)))continue
     place(a,best);a.root.visible=true;taken.add(best.key)
   }
   if(watch&&!watch.root.visible)leave()
   refresh()
 }
 function surface(n,x,z){
   if(!n.span)return n.y
   const [k,,,r]=n.span,f=footprint(n.span)
   const t=Math.abs(r%2?z-f.cz:x-f.cx),half=civicSizes[k][0]-2
   if(k===50)return t<1.55?.755:Math.max(.3,.59-(t-1.55)*.36)
   const h=k===39?2.17:k===49?2.13:1.89
   if(t>half)return Math.max(.30,h+.064-(t-half)*(h-.315)/1.6)
   return .064+(k===39?1.93+.24*(t/half)**2:k===49?2.13:2.31-.42*(t/half)**2)
 }
 function tick(ms){
   const dt=Math.min(.075,Math.max(0,(ms-previous)*.001));previous=ms
   gulls.tick(ms*.001)
   group.position.y=town.position.y
   if(!group.visible)return
   const taken=new Set()
   for(const a of actors)if(a.root.visible){taken.add(a.here);if(a.to)taken.add(a.to)}
   for(const a of actors){
     if(!a.root.visible)continue
     const n=nodes.get(a.here),root=a.root
     a.wait-=dt
     if(!a.to&&a.wait<=0){
       const free=n.links.filter(key=>!taken.has(key))
       if(free.length){
         a.to=free.find(key=>key!==a.prev)||free[0]
         taken.add(a.to)
       }else a.wait=.42
     }
     const time=ms*.001+a.phase
     let stride=0
     if(a.to){
       const dest=nodes.get(a.to)
       const heading=Math.atan2(dest.x-n.x,dest.z-n.z)
       const delta=heading-root.rotation.y
       root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*8)
       a.progress=Math.min(1,a.progress+dt*(.446+.027*(a.id%3)))
       const u=a.progress
       root.position.set((n.x+(dest.x-n.x)*u)*2,0,(n.z+(dest.z-n.z)*u)*2)
       const side=u<.5?n:dest
       root.position.y=side.span?surface(side,root.position.x,root.position.z):n.span||dest.span?side.y:n.y+(dest.y-n.y)*u
       stride=Math.sin(u*6*Math.PI)
       if(u===1){
         a.prev=a.here;a.here=a.to;a.support=dest.span;a.to=null;a.progress=0
         a.wait=dest.span?.02:dest.links.length===1?1.75:.31+Math.random()*1.5
       }
     }
     a.body.position.y=.014*Math.sin(time*2.4)+Math.abs(stride)*.029
     a.head.rotation.y=Math.sin(time*1.38)*(a.to?.067:.32)
     a.head.rotation.x=-.19+.039*Math.cos(time*1.65)
     for(let j=0;j<2;j++){
       const s=j?1:-1
       a.legs[j].rotation.x=stride*s*.486
       a.arms[j].rotation.x=-stride*s*.343-.081
       if(a.id===1&&j||a.id===0&&!j)a.arms[j].rotation.x=-1.04+.043*Math.cos(time*2)
       if(a.id===5){a.arms[j].rotation.x=-.966;a.arms[j].rotation.z=-.35*s}
     }
   }
   follow()
 }
 return {rebuild,tick,leave,get settings(){return {people:group.visible,population:counts,gulls:gulls.count}},get watching(){return !!watch}}
}

