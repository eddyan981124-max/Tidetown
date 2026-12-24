// Dynamic transforms stay separate from the editable grid and saved moorings.
function createBreeze(){
 const fleet=new Map(),land=new Map(),locks=new Map(),shore=new Set()
 const spray=createSpray(land)
 const headings=[[0,1],[1,0],[0,-1],[-1,0]]
 const cell=(x,z)=>x+','+z
 let running=false,last=0
 const tmp=new T.Matrix4(),up=new V(0,1,0)
 function bind(list,group){
   fleet.clear();land.clear();shore.clear();locks.clear()
   for(const a of list){
     const [k,x,z,r]=a
     if(!vessels[k]){
       for(const [i,j] of cellsOf(a)){
         land.set(cell(i,j),a)
         for(const [dx,dz] of dirs)shore.add(cell(i+dx,j+dz))
       }
       continue
     }
     const {cx,cz}=footprint(a),len=vessels[k][1]-1,[dx,dz]=headings[r]
     const home={x:(cx-len*dx)/2,z:(cz-len*dz)/2,r}
     fleet.set(a,{k,len,home,parts:[],phase:fleet.size*2.38,transform:new T.Matrix4(),
       inverse:new T.Matrix4().makeRotationY(-r*Math.PI/2).multiply(new T.Matrix4().makeTranslation(-cx,0,-cz))})
   }
   for(const mesh of group.children)mesh.userData.cells.forEach((entry,i)=>{
     const boat=fleet.get(entry)
     if(!boat)return
     const base=mesh.userData.matrices[i]
     boat.parts.push({mesh,i,base})
   })
   reset()
 }
 function tiles(b,p){
   const [dx,dz]=headings[p.r]
   return b.len?[cell(p.x,p.z),cell(p.x+dx,p.z+dz)]:[cell(p.x,p.z)]
 }
 function reset(){
   spray.clear(fleet)
   locks.clear()
   for(const b of fleet.values()){
     b.at=b.home;b.next=null;b.route=[];b.wait=Math.random()*.55
     b.reserved=tiles(b,b.at)
     for(const c of b.reserved)locks.set(c,b)
   }
 }
 function clear(b,c,r,turn){
   if(locks.has(c)&&locks.get(c)!==b)return false
   const a=land.get(c)
   if(!a)return true
   if(turn||!isSpan(a[0])||a[3]%2!==r%2)return false
   if(a[0]===50?a[4]===false:tallBoats.has(b.k))return false
   return underSpan(a,...c.split(',').map(Number))
 }
 // Check the whole turning square, including the swept outer corner.
 function step(b,p,d){
   const [dx,dz]=headings[p.r],turn=d!==0&&d!==2,delta=turn?Math.sign(d):0,r=(p.r+delta+4)%4
   const n={x:p.x+dx*(d===2?-1:1),z:p.z+dz*(d===2?-1:1),r}
   if(Math.abs(d)===3){const [u,v]=headings[r];n.x=p.x-u;n.z=p.z-v}
   const cells=[...tiles(b,p),...tiles(b,n)]
   if(turn){
     const [u,v]=headings[r]
     if(b.len)cells.push(Math.abs(d)===3?cell(p.x+dx-u,p.z+dz-v):cell(p.x+u,p.z+v))
     else{n.x=p.x+u;n.z=p.z+v;cells[1]=cell(n.x,n.z)}
   }
   if(!cells.every(c=>clear(b,c,r,turn)))return null
   return {...n,cells,d,delta}
 }
 // Bounded breadth-first search favours new stretches of waterfront.
 function route(b){
   const queue=[{...b.at,path:[]}],seen=new Set()
   let best=-Infinity,path=[]
   const bias=Math.random()<.5?1:-1
   for(let i=0;i<queue.length&&i<180;i++){
     const p=queue[i]
     if(p.path.length>=9)continue
     for(const d of (b.len?[0,bias,-bias,2,3,-3]:[0,bias,-bias,2])){
       const n=step(b,p,d)
       if(!n)continue
       const id=cell(n.x,n.z)+','+n.r
       if(seen.has(id))continue
       seen.add(id)
       n.path=p.path.concat(d);queue.push(n)
       const distance=Math.hypot(n.x-b.at.x,n.z-b.at.z)
       const home=Math.hypot(n.x-b.home.x,n.z-b.home.z)
       const score=distance+Math.random()*2+(shore.has(cell(n.x,n.z))?5:0)
         -Math.max(0,home-7)*3-n.path.filter(v=>Math.abs(v)>=2).length*1.55
       if(score>best){best=score;path=n.path}
     }
   }
   return path
 }
 function advance(b,dt){
   b.wait-=dt
   if(!b.next&&b.wait<=0){
     if(!b.route.length)b.route=route(b)
     const n=b.route.length&&step(b,b.at,b.route.shift())
     if(!n){b.route=[];b.wait=.7+Math.random();return}
     b.next=n;b.u=0;b.reserved=n.cells
     for(const c of n.cells)locks.set(c,b)
   }
   if(!b.next)return
   b.u=Math.min(1,b.u+dt*(b.len?.54:.69))
   if(b.u===1){
     for(const c of b.reserved)locks.delete(c)
     b.at=b.next;b.next=null;b.reserved=tiles(b,b.at)
     for(const c of b.reserved)locks.set(c,b)
   }
 }
 function pose(b,t){
   const p=b.at,q=b.next||p,u=b.next?b.u:0
   const [dx,dz]=headings[p.r],[ex,ez]=headings[q.r]
   const x=2*p.x+b.len*dx+u*(2*(q.x-p.x)+b.len*(ex-dx))
   const z=2*p.z+b.len*dz+u*(2*(q.z-p.z)+b.len*(ez-dz))
   const yaw=(p.r+((q.delta||0)*u*u*(3-2*u)))*Math.PI/2
   if(running)spray.emit(b,x,z,yaw,t)
   b.transform.makeRotationAxis(up,yaw).setPosition(x,.055*Math.sin(t*1.94+b.phase),z).multiply(b.inverse)
   for(const {mesh,i,base} of b.parts){
     mesh.setMatrixAt(i,tmp.multiplyMatrices(b.transform,base))
     mesh.instanceMatrix.needsUpdate=true
     mesh.boundingSphere=null
   }
 }
 function setSail(on){
   running=on;reset()
   $('sail').textContent=on?'归港':'开船'
   $('sail').classList.toggle('on',on);$('sail').setAttribute('aria-pressed',String(on))
   mapShore(items,focus,true)
   for(const b of fleet.values())pose(b,last*.001)
 }
 const wind=windRibbons()
 function tick(ms){
   const t=ms*.001,dt=Math.max(0,Math.min(.1,(ms-last)*.001));last=ms
   town.position.y=.047*Math.sin(t*1.37)+.018*Math.sin(t*2.3)
   for(const b of fleet.values()){
     if(running)advance(b,dt)
     pose(b,t)
   }
   if(running)spray.tick(t)
   wind(t)
 }
 return {tick,bind,start:()=>setSail(true),stop:()=>{if(running)setSail(false)},get running(){return running}}
}

// A single transparent draw for tapered, curling gusts over open water.
function windRibbons(){
 const count=14,segments=24,geo=new T.BufferGeometry(),indices=[]
 const coords=new T.BufferAttribute(new Float32Array(count*(segments+1)*6),3)
 geo.setAttribute('position',coords)
 for(let i=0;i<count;i++)for(let j=0;j<segments;j++){
   const a=(i*(segments+1)+j)*2
   indices.push(a,a+1,a+2,a+1,a+3,a+2)
 }
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xe2fffc,transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide}))
 mesh.frustumCulled=false;scene.add(mesh)
 const fract=x=>x-Math.floor(x)
 return t=>{
   let index=0
   const span=Math.max(12,cam.right*2)
   for(let i=0;i<count;i++){
     const time=t*(.16+.017*(i%4))+i*.617,cycle=Math.floor(time),u=fract(time)
     const seed=cycle*13+i*3.17
     const x=focus.x+(fract(seed*.732)-.5)*span+(u-.5)*19
     const z=focus.z+(fract(seed*.397)-.5)*span*.87+u*3
     const fade=Math.sin(Math.PI*u)**3
     for(let j=0;j<=segments;j++){
       const f=j/segments,w=.048*fade*Math.sin(f*Math.PI)
       const a=f*6.28+t*1.6+i
       const px=x+f*(3+i%4),py=.23+.15*(i%5)+.14*Math.sin(a),pz=z+f*.95+.23*Math.cos(a)
       coords.setXYZ(index++,px,py+w,pz-w);coords.setXYZ(index++,px,py-w,pz+w)
     }
   }
   coords.needsUpdate=true
 }
}



