const wall=window.tideWallpaper
function wallWide(){return wall.corner||(wall.size??46)>18}
const T=THREE,$=id=>document.getElementById(id), V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:!wall,alpha:!wall}),canvas=renderer.domElement
document.body.prepend(canvas)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,260)
const sun=new T.DirectionalLight(0xffedcd,2.25),sky=new T.HemisphereLight(0xfffaff,0x8ab6ca,1.85)
sun.position.set(-7,12,4); scene.add(sun,sky)
const wood=0x95563c,deck=0xe7ac70,white=0xfff2cd,red=0xe6553c,blue=0x247284,dark=0x26465b,gold=0xffbb43
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,8),ball=new T.DodecahedronGeometry(),mats={}
// Bits 1,2,4,8 open the north, east, south and west sides.
const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
function connections(grid,x,z,r){
 let mask=0
 dirs.forEach(([dx,dz],i)=>{const next=grid.get((x+dx)+','+(z+dz));if(next!==undefined&&(next>=0||next===-i-1))mask|=1<<i})
 if(!mask)return r%2?10:5
 if(!(mask&(mask-1)))mask|=mask>2?mask>>2:mask<<2
 return mask
}
// Low bits describe walkable arms. High bits continue ropes onto another bridge.
function bridgeAt(grid,x,z,r){
 let mask=connections(grid,x,z,r)
 dirs.forEach(([dx,dz],i)=>{
   if(grid.get((x+dx)+','+(z+dz))===1)mask|=16<<i
 })
 return bridge(mask)
}
const bridges=new Map()
function bridge(mask){
 if(!bridges.has(mask))bridges.set(mask,model(1,mask))
 return bridges.get(mask)
}
const waterline=-.17
function roundedSlab(width,depth,radius,bevel,far=false){
 const a=width/2-bevel,r=radius-bevel
 const shape=new T.Shape()
 shape.moveTo(-a+r,-a)
 shape.lineTo(a-r,-a);shape.quadraticCurveTo(a,-a,a,-a+r)
 shape.lineTo(a,a-r);shape.quadraticCurveTo(a,a,a-r,a)
 shape.lineTo(-a+r,a);shape.quadraticCurveTo(-a,a,-a,a-r)
 shape.lineTo(-a,-a+r);shape.quadraticCurveTo(-a,-a,-a+r,-a)
 const geo=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:far?1:2,curveSegments:far?2:5}).center().rotateX(-Math.PI/2)
 geo.userData.slab=[width,depth,radius,bevel]
 return geo
}
function onWater(k){return !!vessels[k]||(k>=15&&k<=17)}
function model(k,mask=k===1?5:0){
 const g=new T.Group()
 function part(geo,c,x,y,z,a,b,d){
 const mat=mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true})
 const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(a,b,d);g.add(mesh);return mesh}
 const b=(...p)=>part(cube,...p), cyl=(c,x,y,z,r,h)=>part(round,c,x,y,z,r,h,r)
 if(k>=37&&!vessels[k]){streetModel(k,mask,{part,cyl,b,g})}else if(vessels[k]){vesselModel(k,{part,cyl})}else if(portSizes[k]){portModel(k,{part,cyl,g})}else if(k>=15){farmModel(k,{part,b,cyl},mask)}else if(k>=9){townBuilding(k,{part,b,cyl})}else if(k>0){coastalModel(k,mask,{part,b,cyl})}else if(k===0){
 // Separate flush deck and striped flotation chamber. Keep the bridge datum.
 const slab=(w,h,r,v,c,y)=>part(roundedSlab(w,h,r,v),c,0,y,0,1,1,1)
 slab(1.926,.14,.19,.04,0x104954,-.17)
 slab(1.95,.344,.17,.028,0xf63924,.045)
 slab(1.965,.025,.15,.006,0x473738,.211)
 slab(1.988,.076,.145,.016,0xffe4bf,.256)
 for(const [x,z] of dirs){
   function panel(c,offset,y,w,h){
     b(c,x*offset,y,z*offset,x?.006:w,h,x?w:.006)
   }
   panel(0xfff9e9,.976,.044,.84,.316)
   panel(0x102e39,.981,.063,.245,.105)
   panel(0x081f2c,.985,.074,.194,.062)
 }
 for(const x of [-.805,.805])for(const z of [-.805,.805]){
   cyl(0x55463e,x,.295,z,.064,.005)
   cyl(0xc3b9a7,x,.3,z,.053,.009)
 }
 }
 if(onWater(k))g.children.forEach(m=>m.position.y+=waterline)
 return g
}
// Keep persisted catalogue IDs stable. 6–8 are retired.
const names=['浮箱','栈桥','红顶屋','黄屋','灯塔','风车',null,null,null,'居民小屋','常温仓库','维修工坊','临水杂货铺','小镇餐厅','集市摊棚','水草田','藻类养殖区','海面网箱','临水花园','小艇泊位','装卸栈桥','港口起重机','维修船坞','水上加油站','水产交易市场','候船亭','海上广播站','大型修理厂','零件改装铺','复古餐厅','码头酒馆','政府检查站','漂浮回收场','复古小艇','捕鱼艇','潜水器','邮政艇',...streetNames,...fleetNames]
const foundation=model(0)
const closedBridge=model(50,1)
const models=names.map((name,i)=>name?model(i):null)
const MOVE=models.length,REMOVE=MOVE+1
const tray=document.querySelector('footer')
renderer.setSize(144,124)
if(!wall)models.forEach((g,i)=>{
 if(!g)return
 scene.add(g);cam.position.set(5,4,8);cam.lookAt(0,(i>=51?(tallBoats.has(i)?1.1:.72):[.13,1.32,1.95,.91,1.65,.42,.35,.81,.42,.86,.32,1.32,1.25,1.01][i-37]??[.2,.2,1,1,2.3,1.55,1,.87,.94,1,1,1,1,1,1,.52,.33,.27,.65,.27,.92,1.85,1.42,1.87,1.76,1.28,2.41,2,1.59,1.65,1.85,1.87,1.61,.69,.7,.55,.7][i]??1),0)
 cam.zoom=1/([1.64,1.46,1.6,1.6,2.85,2.14,1.66,1.27,1.22][i]??[3.61,3.79,3.12,4.52,3.91,3.91,2.48,3.64,4.58,3.09,3.88,3.91,3.93,3.93,1.48,2.12,1.34,2.12][i-19]??[1.58,4.08,5.02,4.47,4.58,1.15,1.12,1.23,.92,1.429,1.21,3.24,3.24,3.16][i-37]??(vessels[i]?2.27:1.61));cam.updateProjectionMatrix()
 renderer.render(scene,cam);scene.remove(g)
 tray.innerHTML+='<button data-id="'+i+'"><img src="'+canvas.toDataURL()+'">'+names[i]+'</button>'
})
tray.innerHTML+='<button><div style="font-size:32px">✥</div>移动</button><button><div style="font-size:32px">×</div>拆除</button>'
const sea=new T.Mesh(new T.PlaneGeometry(600,600),oceanMaterial)
sea.position.y=waterline;sea.rotation.x=-Math.PI/2;scene.add(sea)
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;sun.castShadow=true; sun.shadow.mapSize.setScalar(wall?1024:2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:70});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025; scene.add(sun.target)
const town=new T.Group();scene.add(town)
const largeBay=wall?wall.largeBay:new URLSearchParams(location.search).get('town')!=='quay'
if(largeBay){
 $('townName').textContent='潮汐大湾'
 document.title='潮汐大湾 · 水上造景'
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36})
 sun.shadow.camera.updateProjectionMatrix()
}else{
 $('otherTown').textContent='潮汐大湾 ↗'
 $('otherTown').href='?town=bay'
}
const key=largeBay?'tide-grand-bay-v1':'tide-town-v1',historyBack=[],future=[]
let items=[],tool=0,rot=0,held=null,angle=.41,pitch=.641,size=28,focus=new V(0,-1.2,0),night=false
function seed(){if(largeBay)return grandBay()
 const town=[]
 const put=(...a)=>town.push(a)
 function plot(x,z,k=0,r=0){
   put(0,x,z,0)
   if(k)put(k,x,z,r)
 }
 function pier(...coords){for(const [x,z] of coords)put(1,x,z,0)}
 // The main quay fronts a protected basin. Keep a pedestrian promenade open.
 put(24,-3,-2,0);put(30,0,-2,0)
 for(let x=-3;x<=2;x++)plot(x,0,x===-3||x===2?18:0)
 plot(-4,-1,14,1);plot(-4,-2,10);plot(-4,0)
 put(25,-2,1,0);put(19,0,1,0)
 plot(2,1,12,3)
 // High street and residential canal.
 for(let x=-3;x<=3;x++)plot(x,-3,x===-3||x===3?18:0)
 for(const [x,k] of [[-3,9],[-2,2],[-1,18],[0,5],[1,3],[2,9],[3,13]])plot(x,-4,k)
 plot(-2,-5,3);plot(-1,-5,2);plot(0,-5,18)
 plot(3,-2,14,3);plot(3,-1,18)
 // Western fishing quarter with a loading wharf and twin aquaculture beds.
 pier([-5,-1],[-6,-1],[-6,0])
 put(20,-7,1,0)
 for(let x=-7;x<=-6;x++)for(let z=-4;z<=-3;z++)put(16,x,z,0)
 plot(-6,-2,11,1);plot(-7,-2,10)
 put(17,-7,3,0);put(17,-6,3,0)
 put(34,-5,3,0,1)
 // Eastern marine workshop and harbour entrance.
 pier([4,-2],[5,-2])
 put(27,5,-5,0)
 put(21,6,-2,0)
 put(22,5,0,0)
 pier([4,1],[3,1],[3,2],[3,3],[3,4])
 plot(3,5,4);plot(4,5,18,3);plot(4,4)
 put(33,2,3,2,2);put(36,-3,1,0,0);put(33,-1,4,1,3)
 put(34,4,-4,0,2);put(33,-4,-4,0,4)
 return town
}
if(wall)items=wall.items??seed()
else try{items=JSON.parse(localStorage.getItem(key))??seed()}catch{items=seed()}
items=items.filter(([k])=>names[k])
const height=k=>k<2||civicSizes[k]||portSizes[k]||onWater(k)?0:.3
function channelCell(entry,x,z){
 if(entry[0]!==31)return false
 return entry[3]%2?z===entry[2]+1:x===entry[1]+1
}
function supports(list){
 const result=new Map()
 for(const entry of list){
   const [k]=entry
   if(k<2||civicSizes[k]||portSizes[k])for(const [x,z] of cellsOf(entry)){
     const cell=x+','+z
     result.set(cell,channelCell(entry,x,z)||underSpan(entry,x,z)?-5:k)
     if(k===19||k===22){
       const {cx,cz}=footprint(entry)
       const dx=2*x-cx,dz=2*z-cz
       const [u,v]=dirs[(2-entry[3]+4)%4]
       if(dx*u+dz*v>=0){
         // Only the outer bank of a narrow berth accepts a side approach.
         if(k===19)result.set(cell,-1-dirs.findIndex(([a,b])=>dx*a+dz*b<0&&a*u+b*v===0))
         else if(dx*v===dz*u)result.set(cell,-5)
       }
     }
   }
 }
 return result
}
function build(){
 reactions.clear();breeze.stop();occupied=occupiedBy(items)
 residents.rebuild()
 paved=new Set(items.filter(a=>a[0]===37).map(a=>a[1]+","+a[2]))
 mapShore(items,focus,true)
 const grid=supports(items),farms=farmGrid(items)
 updateBlocks(grid,farms)
 renderer.shadowMap.needsUpdate=true
 breeze.bind(items,town)
 $('status').textContent=items.length+' 件 · 已自动保存'
 if(!wall)try{localStorage.setItem(key,JSON.stringify(items))}catch{$('status').textContent='无法保存 · 临时模式'}
 held=null;ghost.visible=false
}
const ghost=new T.Group();scene.add(ghost)
const marker=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.44,depthTest:false}))
marker.scale.set(1.99,.04,1.99);marker.renderOrder=5
const buttons=Array.from(tray.children)
buttons.at(-2).dataset.id=MOVE
buttons.at(-1).dataset.id=REMOVE
const tabs=['basic','townTab','farmTab','portTab','boatTab','streetTab']
const starts=[0,9,15,19,33,37,MOVE]
function updatePages(){
 const overflow=tray.scrollWidth>tray.clientWidth+1
 $('prev').hidden=$('next').hidden=!overflow
 $('prev').disabled=tray.scrollLeft<1
 $('next').disabled=tray.scrollLeft+tray.clientWidth>=tray.scrollWidth-1
}
for(const [id,dir] of [['prev',-1],['next',1]]){
 $(id).onclick=()=>tray.scrollBy({left:dir*Math.max(80,tray.clientWidth-90),behavior:'smooth'})
}
tray.onscroll=updatePages
new ResizeObserver(updatePages).observe(tray)
function category(index){
 buttons.forEach(b=>{const i=+b.dataset.id;b.hidden=i<MOVE&&(vessels[i]?tabs[index]!=='boatTab':i<starts[index]||i>=starts[index+1])})
 tabs.forEach((id,i)=>$(id).classList.toggle('on',i===index))
 tray.scrollLeft=0;updatePages()
 choose(starts[index])
}
tabs.forEach((id,i)=>$(id).onclick=()=>category(i))
let painting=false,tint=0
function colorUI(){
 $('palette').hidden=!vessels[tool]
 $('repaint').classList.toggle('on',painting)
 $('repaint').textContent=painting?'返回放置':'给已有船换色'
 document.querySelectorAll('.paint').forEach((b,i)=>{
   b.classList.toggle('selected',i===tint)
   b.setAttribute('aria-pressed',String(i===tint))
 })
}
paints.forEach(([name,color],i)=>{
 const swatch=document.createElement('button')
 swatch.title=name;swatch.setAttribute('aria-label',name)
 swatch.className='paint';swatch.style.background='#'+color.toString(16).padStart(6,'0')
 swatch.onclick=()=>{tint=i;colorUI();hint()}
 $('palette').append(swatch)
})
$('repaint').onclick=()=>{painting=!painting;ghost.visible=false;colorUI();hint()}
function choose(i){
 if(breeze.running)breeze.stop()
 residents.leave()
 tool=i;held=null;rot=0;ghost.visible=false;painting=false;if(vessels[i])tint=defaults[i];colorUI()
 buttons.forEach(b=>b.classList.toggle('on',i===+b.dataset.id))
 hint()
}
function hint(s){
 if(breeze.running&&!s)s='巡航中 · 点击建筑、船或水面互动 · 点「归港」返回建造'
 if(residents.watching)s="右拖旋转视角 · Esc 返回小镇"
 const id=held?held[0]:tool
 if(!s&&id===37)s='点击或拖动铺街 · 自动连接路口 · 中键平移'
 if(!s&&isDecor(id))s=names[id]+' · 可放在街道或浮箱上 · R 转向'
 if(!s&&civicSizes[id]){
   const f=footprint([id,0,0,rot])
   s=names[id]+' · '+f.width+'×'+f.depth+' 格 · R 旋转'+(id===50?' · 再点桥开合':isSpan(id)?' · 桥下可放船':'')
 }
 if(!s&&painting)s=paints[tint][0]+' · 点击要换色的载具 · Esc 退出'
 if(!s&&vessels[tool]){
   const {width,depth}=footprint([tool,0,0,rot])
   s=names[tool]+' · '+width+' × '+depth+' 格 · '+paints[tint][0]+' · R 旋转'+(tallBoats.has(tool)?' · 仅过开启桥':'')
 }
 if(!s&&portSizes[id]){
   const {width,depth}=footprint([id,0,0,rot])
   s=names[id]+' · '+width+' × '+depth+' 格 · '+(held?'移动到空水面':'放在空水面')+' · R 旋转'
 }
 if(!s&&tool>=15&&tool<=18)s=names[tool]+(onWater(tool)?' · 贴边放置同类可合并':' · 自动配浮箱')+' · R 旋转';if(tool===1&&!s)s='点击或拖动铺桥 · 自动转向 · 中键平移 · 右拖旋转';$('msg').textContent=s||((held?'选择新位置':tool===MOVE?'点选物件':tool===REMOVE?'点击拆除':'点击放置 · R 旋转')+'　拖动平移 · 右拖旋转 · 滚轮缩放 · Alt 点击互动')}
buttons.forEach(b=>b.onclick=()=>choose(+b.dataset.id))
function commit(next){historyBack.push(items);if(historyBack.length>80)historyBack.shift();future.length=0;items=next;build();hint()}
function travel(a,b){if(a.length){b.push(items);items=a.pop();build();hint()}}
$('undo').onclick=()=>travel(historyBack,future)
$('redo').onclick=()=>travel(future,historyBack)
$('clearAll').onclick=()=>{if(confirm('清空小镇？可以撤销。'))commit([])}
// Frame the saved footprints in screen space. Keep the lighting and animated
// schools centred on the town, shifting only the orthographic viewing window.
function frameCorner(){
 const c=Math.cos(angle),s=Math.sin(angle),h=Math.sin(pitch),v=Math.cos(pitch)
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
 const bounds=new T.Box3()
 for(const mesh of town.children){
   if(!mesh.userData.matrices)continue
   const geom=mesh.geometry
   if(!geom.boundingBox)geom.computeBoundingBox()
   for(const m of mesh.userData.matrices||[]){
     bounds.copy(geom.boundingBox).applyMatrix4(m)
     for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z]){
       const u=c*x-s*z,d=(s*x+c*z)*h
       left=Math.min(left,u);right=Math.max(right,u)
       top=Math.max(top,bounds.max.y*v-d);bottom=Math.min(bottom,bounds.min.y*v-d)
     }
   }
 }
 if(!isFinite(left))return
 const ratio=innerWidth/innerHeight
 const w=Math.max(18,(right-left)/(ratio<1?.72:.44),(top-bottom)*ratio/.43)
 size=w/Math.max(1,ratio)
 const mid=(left+right)/2,depth=-(top+bottom)/(2*h)
 focus.set(c*mid+s*depth,0,-s*mid+c*depth)
 const offsetX=.45-(right-left)/(2*w)
 const offsetY=.5-Math.max(.09,Math.min(.16,64/innerHeight))-(top-bottom)*ratio/(2*w)
 cam.setViewOffset(innerWidth,innerHeight,-innerWidth*offsetX,-innerHeight*offsetY,innerWidth,innerHeight)
 cam.far=Math.max(260,w*3)
 sea.scale.setScalar(Math.max(1,w/130))
}
function camera(){
 if(wall?.corner&&town.children.length)frameCorner()
 sea.position.x=focus.x;sea.position.z=focus.z;mapShore(items,focus)
 let w=size*Math.max(1,innerWidth/innerHeight),h=w*innerHeight/innerWidth
 cam.zoom=1;cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2
 cam.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(90).add(focus)
 sun.target.position.copy(focus);sun.position.set(-14,24,8).add(focus)
 cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();updateDetail()
}
onresize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,wall?Math.min(1,Math.sqrt(1440000/(innerWidth*innerHeight))):1.6));renderer.setSize(innerWidth,innerHeight);camera()}
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0)
function point(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.ray.intersectPlane(plane,new V())
}
function bridgeLine(start,end,click){
 const sx=Math.round(start.x/2),sz=Math.round(start.z/2)
 const dx=Math.round(end.x/2)-sx,dz=Math.round(end.z/2)-sz
 const horizontal=Math.abs(dx)>Math.abs(dz),distance=horizontal?dx:dz
 const grid=supports(items),waterObjects=new Set(items.filter(a=>onWater(a[0])).flatMap(a=>cellsOf(a).map(cell=>cell.join(','))))
 const path=[]
 let blocked=false
 for(let i=0;i<=Math.abs(distance);i++){
   const offset=i*Math.sign(distance),x=sx+(horizontal?offset:0),z=sz+(horizontal?0:offset)
   const id=x+','+z
   if(waterObjects.has(id)||grid.get(id)<0||portSizes[grid.get(id)]){blocked=true;break}
   if(grid.has(id))continue
   grid.set(id,1);path.push([1,x,z,horizontal?1:0])
 }
 if(click){
   ghost.visible=false
   if(blocked)return hint('路线上有水上物件，请先移开或绕行')
   if(path.length)commit(items.concat(path));else hint('这里已有浮台或栈桥')
   return
 }
 ghost.clear();ghost.visible=true;ghost.position.set(0,0,0);ghost.rotation.y=0
 marker.material.color.set(blocked?0xff624b:0x72fada)
 for(const [,x,z,r] of path){
   const deck=bridgeAt(grid,x,z,r).clone()
   deck.position.set(2*x,0,2*z);ghost.add(deck)
   const tile=marker.clone();tile.position.set(2*x,.31,2*z);ghost.add(tile)
 }
 hint(blocked?'水上物件挡住了路线 · 松开取消':'松开铺设 '+path.length+' 段 · Esc 取消')
}
let last,occupied,paved
function action(e,click=false){
 if(e.altKey){ghost.visible=false;return}
 if(document.body.className||residents.watching||breeze.running)return
 last=e
 let p=point(e),x=Math.round(p.x/2),z=Math.round(p.z/2),k=held?held[0]:tool
 let picked
 if(painting||k>=MOVE||k===50&&!held){
   for(const hit of ray.intersectObjects(blockView.pickable,false)){
     const a=hit.object.userData.cells[hit.instanceId]
     if(painting&&!vessels[a[0]]||k===50&&a[0]!==50)continue
     picked=a;x=a[1];z=a[2];break
   }
 }
 const surface=occupied.get(x+','+z)
 const top=picked&&isSpan(picked[0])?picked:surface
 if(k===50&&picked&&!held){
   ghost.visible=false
   if(click){
     if(items.some(a=>vessels[a[0]]&&cellsOf(a).some(([u,v])=>cellsOf(picked).some(([px,pz])=>u===px&&v===pz))))
       return hint('桥下有船，请先移走载具')
     commit(items.map(a=>a===picked?[...a.slice(0,4),a[4]===false]:a))
   }
   return
 }
 if(painting){
   ghost.visible=false
   if(!top||!vessels[top[0]]){if(click)hint('请点击已放置的载具');return}
   const [type,ax,az,r,old=defaults[type]]=top
   const f=footprint(top)
   ghost.clear();ghost.visible=true;ghost.position.set(f.cx,.025,f.cz);ghost.rotation.y=0
   const highlight=marker.clone()
   highlight.scale.set(f.width*2-.05,.01,f.depth*2-.05)
   highlight.material.color.setHex(paints[tint][1]);ghost.add(highlight)
   if(click&&old!==tint)commit(items.map(a=>a===top?[type,ax,az,r,tint]:a))
   return
 }
 const editing=k>=MOVE
 const target=editing&&top?top:[k,x,z,rot]
 const {cx,cz,width,depth}=footprint(target)
 ghost.clear();ghost.visible=true;ghost.position.set(cx,.32,cz);ghost.rotation.y=target[3]*Math.PI/2
 const tile=marker.clone()
 tile.scale.set(2*width-.01,.04,2*depth-.01)
 tile.rotation.y=-ghost.rotation.y
 ghost.add(tile)
 let valid=editing?!!top:height(k)?!top||top[0]===0:!top
 if(isDecor(k)&&top?.[0]===37)valid=true
 if(civicSizes[k]||vessels[k])valid=fitsStreet([...target,held?.[4]],items,held)
 if(portSizes[k]){
   valid=cellsOf(target).every(([a,b])=>{
     const other=occupied.get(a+','+b)
     return !other||other===held
   })
 }
 marker.material.color.set(valid&&tool!==REMOVE?0xb2ffc1:0xff624b)
 if(k<MOVE&&valid){if(height(k)&&!top){const base=models[0].clone();base.position.y=-.32;ghost.add(base)}
 if(k===1||k===37)ghost.rotation.y=0
 const color=held?held[4]:tint
 let preview=(k===37?streetAt(supports(items),x,z):k===50&&held?.[4]===false?closedBridge:vessels[k]?vesselAsset(k,color):k===1?bridgeAt(supports(items.filter(a=>a!==held)),x,z,rot):k>=15&&k<=17?farmAsset(farmGrid(items,held),k,x,z,rot):models[k]).clone();preview.position.y=height(k)-.32+(isDecor(k)&&top?.[0]===37?.09:0);ghost.add(preview)}
 if(!click)return
 if(!valid){hint(civicSizes[k]||vessels[k]?'请检查占地和船向，船头应垂直于桥面':portSizes[k]?'整块区域需要空水面':top?'这里已有物件，请先移动或拆除':'请点击物件所在的格子');return}
 if(k===REMOVE)return commit(items.filter(a=>a!==top))
 if(k===MOVE){held=top;rot=top[3];hint();ghost.visible=false;return}
 let next=items.filter(a=>a!==held)
 if(!top&&height(k))next.push([0,x,z,0])
 next.push(k===50?[k,x,z,rot,held?.[4]!==false]:vessels[k]?[k,x,z,rot,held?(held[4]??defaults[k]):tint]:[k,x,z,rot]);commit(next)
}
let down
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{if(residents.watching&&e.button===0)return;canvas.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,start:point(e),focus:focus.clone(),angle,pitch,water:e.altKey||breeze.running||!!document.body.className,pave:!e.altKey&&!breeze.running&&(tool===1||tool===37)&&e.button===0&&!e.shiftKey&&!document.body.className,right:e.button===2||e.shiftKey}}
canvas.onpointermove=e=>{
 if(!down)return action(e)
 let dx=e.clientX-down.x,dy=e.clientY-down.y
 if(Math.hypot(dx,dy)<4&&!down.drag)return
 down.drag=true;ghost.visible=false
 if(down.pave)return (tool===37?streetLine:bridgeLine)(down.start,point(e),false)
 if(down.right){angle=down.angle-dx*.009;pitch=T.MathUtils.clamp(down.pitch+dy*.006,.27,1.48)}
 else focus.add(down.start.clone().sub(point(e)))
 camera()
}
canvas.onpointerup=e=>{if(down?.drag&&down.pave)(tool===37?streetLine:bridgeLine)(down.start,point(e),true);else if(down&&!down.drag&&!down.right&&e.button===0){if(down.water)reactions.click(e);else action(e,true)}down=null}
canvas.onpointercancel=()=>{down=null;ghost.visible=false;hint()}
canvas.onpointerleave=()=>ghost.visible=false
function zoom(s){size=T.MathUtils.clamp(size*s,residents.watching?2.6:5,100);camera();ghost.visible=false}
canvas.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
$('plus').onclick=()=>zoom(.82);$('minus').onclick=()=>zoom(1.22)
$('home').onclick=()=>{residents.leave();const wide=largeBay||items.length>300;focus.set(0,wide?-2.6:-1.2,0);size=wide?Math.max(46,72*innerHeight/innerWidth):28;angle=wide?.29:.41;pitch=wide?.75:.641;camera()}
$('rotate').onclick=()=>{rot=(rot+1)%4;hint();if(last)action(last)}
$('light').onclick=()=>{
 night=!night;uniforms.night.value=+night;
 mats[0xffbf48].emissive.set(night?gold:0)
 for(const glass of [0x16495c,0x174457])mats[glass].emissive.set(night?0xffaa46:0)
 weather.apply()
 $('light').textContent=night?'☀':'☾'
}
$('back').onclick=$('photo').onclick=()=>{ghost.visible=false;document.body.classList.toggle('clean')}
$('shot').onclick=()=>{ghost.visible=false;renderer.render(scene,cam);let a=document.createElement('a');a.href=canvas.toDataURL();a.download='潮汐小镇.png';a.click()}
onkeydown=e=>{
 if($('wallPreview').open)return
 if(e.key==='Escape'){residents.leave();$('peoplePanel').hidden=true;down=null;document.body.className='';choose(tool)}
 if(e.code==='KeyR'&&!e.ctrlKey&&!down)$('rotate').click()
 if(e.ctrlKey&&['KeyZ','KeyY'].includes(e.code)){e.preventDefault();$(e.code==='KeyY'||e.shiftKey?'redo':'undo').click()}
}
const residents=createResidents()
const breeze=createBreeze()
const weather=createWeather()
const reactions=createReactions()
$('sail').onclick=()=>{
 if(breeze.running)breeze.stop()
 else{
   if(!items.some(a=>vessels[a[0]]))return hint('请先在水面放置船只')
   held=null;ghost.visible=false;down=null;breeze.start()
 }
 hint()
}
$('preset').onclick=()=>{
 if(!confirm('载入「潮汐大湾」预设？当前布局会被替换，可撤销。居民人数保持不变。'))return
 residents.leave();choose(0);category(0);commit(grandBay())
 focus.set(0,-2.6,0);size=Math.max(46,72*innerHeight/innerWidth);angle=.29;pitch=.75;camera()
}
onresize();category(0);build();if(largeBay||items.length>300) $("home").click()
if(wall){
 if(wall.focus){focus.fromArray(wall.focus);size=wall.size;angle=wall.angle;pitch=wall.pitch;camera()}
 if(wall.corner)camera()
 if(wall.night)$('light').click()
 if(wall.cruise&&items.some(a=>vessels[a[0]]))breeze.start()
 document.body.className='clean'
 onkeydown=null
 canvas.onwheel=canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=null
 canvas.onclick=e=>reactions.click(e)
 }else initDesktopExport()

// The preview runs the exact standalone HTML that the download will contain.
function initDesktopExport(){
 const dialog=$('wallPreview'),layout=$('wallLayout'),save=$('wallSave')
 const desktop={corner:true,angle:.29,pitch:.75,size:46,cruise:true}
 let frame,html
 function show(){
   const preset=layout.value==='corner'?desktop:{corner:false,size,angle,pitch,cruise:breeze.running}
   const data={...preset,items,largeBay,focus:focus.toArray(),night,mode:weather.mode,...residents.settings}
   html=window.wallTemplate.replace('__TIDE_DATA__',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
   frame?.remove()
   frame=document.createElement('iframe')
   frame.title='动态桌面'
   save.disabled=true
   $('wallInfo').textContent='正在生成预览…'
   frame.onload=()=>{
     const view=frame.contentWindow
     if(!view?.tideWallpaper)return
     save.disabled=false
     $('wallInfo').textContent='轻量 · 30 FPS 上限'+(preset.cruise&&items.some(a=>vessels[a[0]])?' · 自动巡航':'')
     view.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.close()})
   }
   frame.srcdoc=html
   dialog.append(frame)
 }
 $('exportWall').onclick=()=>{
   down=null;ghost.visible=false
   layout.value='corner'
   dialog.showModal();show()
 }
 layout.onchange=show
 $('wallExit').onclick=()=>dialog.close()
 dialog.onclose=()=>{
   frame?.remove();frame=null;html=null
   renderer.shadowMap.needsUpdate=true
 }
 save.onclick=()=>{
   const a=document.createElement('a')
   a.download='Tide-Wallpaper.html'
   a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   $('wallInfo').textContent='请将 HTML 放进空文件夹，再导入 Wallpaper Engine'
 }
}
const background=wall?cacheBackdrop():null
renderer.shadowMap.autoUpdate=false
let lastShadow=-Infinity,nextWallFrame=0
renderer.setAnimationLoop(t=>{
 if(!wall&&$('wallPreview').open)return
 if(wall){
   if(document.hidden||wall.paused||t<nextWallFrame-.6)return
   const period=1000/Math.min(30,wall.fps||30)
   nextWallFrame+=period
   if(nextWallFrame<=t)nextWallFrame=t+period
   background()
 }
 uniforms.t.value=t*.001;breeze.tick(t);residents.tick(t);reactions.tick(t);weather.tick(t*.001)
 if(!wall&&(t-lastShadow>=100||renderer.shadowMap.needsUpdate)){
   renderer.shadowMap.needsUpdate=true;lastShadow=t
 }
 renderer.render(scene,cam)
 samplePerformance(t)
})




// Fixed camera only. Cache solid scenery with its depth, so animated boats
// can pass under bridges and residents remain occluded behind buildings.
function cacheBackdrop(){
 const layer=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 layer.depthTexture=new T.DepthTexture(1,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{imageMap:{value:layer.texture},depthMap:{value:layer.depthTexture}},
   extensions:{fragDepth:true},
   vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 tex;
     uniform sampler2D imageMap,depthMap;
     void main(){
       float depth=texture2D(depthMap,tex).x;
       if(depth>=1.)discard;
       gl_FragDepthEXT=depth;
       gl_FragColor=texture2D(imageMap,tex);
       #include <colorspace_fragment>
     }`
 }))
 quad.frustumCulled=false;quad.renderOrder=-100
 scene.add(quad)
 const live=m=>vessels[m.userData.cells[0][0]]||m.userData.part.motion
 const staticParts=town.children.filter(m=>!live(m))
 const moving=town.children.filter(live)
 models.length=0
 for(const cache of [farmShapes,farmVariants,variants,streetCache,bridges,farmMaterials])cache.clear()
 let dirty=true
 addEventListener('resize',()=>dirty=true)
 canvas.addEventListener('webglcontextrestored',()=>dirty=true)
 return ()=>{
   if(!dirty)return
   dirty=false
   updateDetail()
   if(!renderer.capabilities.isWebGL2&&!renderer.extensions.has('EXT_frag_depth')){
     quad.visible=false;renderer.shadowMap.needsUpdate=true;return
   }
   layer.setSize(canvas.width,canvas.height)
   const hidden=scene.children.filter(o=>o.visible&&o!==town&&!o.isLight&&o!==sun.target&&o!==quad)
   quad.visible=false
   for(const o of hidden)o.visible=false
   const foreground=moving.filter(o=>o.visible)
   for(const o of foreground)o.visible=false
   town.position.y=0
   renderer.setRenderTarget(layer)
   renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   renderer.setRenderTarget(null)
   for(const o of hidden)o.visible=true
   for(const o of foreground)o.visible=true
   // Retain CPU data for resize and context recovery, free static GPU buffers.
   const baked=new Set()
   for(const o of staticParts){
     o.visible=false
     o.dispose()
     baked.add(o.geometry)
   }
   for(const geometry of baked)geometry.dispose()
   quad.visible=true
 }
}
