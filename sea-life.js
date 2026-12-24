// Water droplets and persistent foam share a single instanced mesh.
function createSpray(land){
 const pool=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
   new T.MeshBasicMaterial({color:0xe8ffff,transparent:true,opacity:.86,depthWrite:false}),4096)
 pool.name='Wake';pool.frustumCulled=false;pool.count=0
 pool.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(pool)
 const stamp=new T.Object3D(),trail=[]
 function clear(fleet){
   trail.length=pool.count=0
   for(const boat of fleet.values())boat.sample=null
 }
 function emit(b,x,z,yaw,t){
   const prev=b.sample
   if(!prev){b.sample={x,z};return}
   const dx=x-prev.x,dz=z-prev.z,d=Math.hypot(dx,dz)
   if(d<.093)return
   b.sample={x,z}
   const sign=dx*Math.sin(yaw)+dz*Math.cos(yaw)<0?-1:1
   const ax=Math.sin(yaw)*sign,az=Math.cos(yaw)*sign
   const width=b.k===35?.61:.78,length=b.len+.83
   for(const s of [-1,1]){
     const u=s*az,v=-s*ax
     function drop(offset,side,speed,life,r,h){
       if(trail.length>=pool.instanceMatrix.count)return
       trail.push({x:x+ax*offset+side*u,z:z+az*offset+side*v,
         vx:u*speed,vz:v*speed,t,life,r,h,yaw})
     }
     drop(-length,width*.76,.38,1.7+Math.random()*.9,.12+Math.random()*.09,0)
     drop(-length,Math.random()*.48,.18,.65+Math.random(),.08+Math.random()*.1,0)
     drop(length*.72,width,.33,.78,.14,0)
     drop(length*.71,width,.65+Math.random()*.47,.37+Math.random()*.21,.04+Math.random()*.047,.14+Math.random()*.24)
   }
 }
 function tick(t){
   let keep=0,n=0
   for(const p of trail){
     const age=t-p.t,f=age/p.life
     if(f>=1)continue
     const x=p.x+age*p.vx,z=p.z+age*p.vz
     const a=land.get(Math.round(x/2)+','+Math.round(z/2))
     if(a&&!isSpan(a[0]))continue
     trail[keep++]=p
     const r=p.r*(1-f*f)
     stamp.position.set(x,waterline+.036+4*p.h*f*(1-f),z)
     stamp.rotation.y=p.yaw
     stamp.scale.set(r,p.h?r:.027,r*(p.h?1:1.44))
     stamp.updateMatrix();pool.setMatrixAt(n++,stamp.matrix)
   }
   trail.length=keep;pool.count=n
   if(n)pool.instanceMatrix.needsUpdate=true
 }
 return {clear,emit,tick}
}

function createGulls(parent){
 const flock=new T.Group();flock.name='Gulls';parent.add(flock)
 const slot=key+'-gulls',limit=16
 let count=6
 try{
   const saved=wall?wall.gulls:localStorage.getItem(slot)
   if(saved!==null&&Number.isInteger(+saved)&&+saved>=0&&+saved<=limit)count=+saved
 }catch{}
 const label=document.createElement('span'),num=document.createElement('b')
 label.textContent='海鸥'
 function button(sign,delta){
   const btn=document.createElement('button')
   btn.textContent=sign;btn.setAttribute('aria-label',(delta>0?'增加':'减少')+'海鸥')
   btn.onclick=()=>{count+=delta;refresh();try{localStorage.setItem(slot,String(count))}catch{}}
   return btn
 }
 const less=button('−',-1),more=button('+',1)
 $('roster').append(label,less,num,more)
 const feather=new T.MeshStandardMaterial({color:0xfffdf0,roughness:.9,side:T.DoubleSide})
 const tip=new T.MeshStandardMaterial({color:0x263c51,side:T.DoubleSide})
 const bill=new T.MeshStandardMaterial({color:0xff9e21})
 const body=new T.SphereGeometry(1,10,7)
 const template=new T.Group()
 function oval(mat,x,y,z,w,h,d){
   const part=new T.Mesh(body,mat);part.position.set(x,y,z);part.scale.set(w,h,d);template.add(part)
 }
 oval(feather,0,0,0,.125,.116,.31)
 oval(feather,0,.078,.231,.113,.113,.126)
 oval(bill,0,.069,.37,.052,.036,.092)
 oval(feather,0,.026,-.293,.15,.032,.175)
 for(const s of [-1,1]){
   oval(tip,s*.092,.107,.28,.023,.023,.023)
   const wing=new T.Group();wing.position.set(s*.061,.046,0);wing.name='wing'+s
   const geo=new T.BufferGeometry()
   const points=[]
   for(const [x,y,front,back] of [[0,0,.12,-.145],[.35,.145,.18,-.075],[.69,.094,.02,-.151],[.89,.026,-.21,-.23]]){
     points.push(x*s,y,front,x*s,y,back)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setIndex([0,2,1,1,2,3,2,4,3,3,4,5,4,6,5,5,6,7])
   geo.addGroup(0,12,0);geo.addGroup(12,6,1);geo.computeVertexNormals()
   wing.add(new T.Mesh(geo,[feather,tip]));template.add(wing)
 }
 function refresh(){
   while(flock.children.length<count)flock.add(template.clone())
   flock.children.forEach((g,i)=>g.visible=i<count)
   less.disabled=!count;more.disabled=count===limit;num.textContent=count
 }
 refresh()
 let cx=0,cz=0,radius=8
 function locate(){
   let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity
   for(const a of items){
     if(vessels[a[0]])continue
     const {cx:x,cz:z}=footprint(a)
     left=Math.min(left,x);right=Math.max(right,x);near=Math.min(near,z);far=Math.max(far,z)
   }
   cx=left===Infinity?focus.x:(left+right)/2;cz=left===Infinity?focus.z:(near+far)/2
   radius=Math.max(6,Math.min(24,Math.max(right-left,far-near)*.41))
 }
 function tick(t){
   for(let i=0;i<count;i++){
     const g=flock.children[i],phase=i*2.41,r=radius*(.48+(i%5)*.14)
     const a=phase+t*(2.5+.32*(i%3))/r
     g.position.set(cx+r*Math.sin(a),5.8+.51*(i%4)+.46*Math.sin(t*.83+phase),cz+r*.72*Math.cos(a))
     g.rotation.set(.085*Math.cos(t*.83+phase),Math.atan2(Math.cos(a),-.72*Math.sin(a)),.24+.12*Math.sin(a),'YXZ')
     const flap=Math.max(0,Math.sin(t*1.45+phase))*.55*Math.sin(t*12+phase)
     for(const s of [-1,1])g.getObjectByName('wing'+s).rotation.z=s*(.055+flap)
   }
 }
 return {locate,tick,get count(){return count}}
}
