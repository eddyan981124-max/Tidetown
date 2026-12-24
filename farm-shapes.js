// Sweep a bevelled section around a rounded square, leaving the water open.
const farmShapes=new Map(),farmMaterials=new Map()
function farmFrame(r,w,h,corner,bevel){
 const path=(a,c)=>{
   const q=new T.Path()
   q.moveTo(a-c,-a)
   for(let i=0;i<4;i++){
     const t=i*Math.PI/2
     q.absarc((a-c)*(Math.cos(t)+Math.sin(t)),(a-c)*(Math.sin(t)-Math.cos(t)),c,t-Math.PI/2,t,false)
   }
   q.closePath()
   return q
 }
 const outer=path(r+w/2-bevel,corner-bevel)
 const shape=new T.Shape(outer.getPoints(8))
 shape.holes.push(path(r-w/2+bevel,corner-w+bevel))
 return new T.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:8}).center().rotateX(-Math.PI/2)
}
function softBlock(w,h,d,steps=6){
 const id=[w,h,d,steps].join(',')
 if(farmShapes.has(id))return farmShapes.get(id)
 const bevel=Math.min(w,h,d)*.42
 const geo=new T.BoxGeometry(w,h,d,steps,steps,steps)
 geo.userData.soft=[w,h,d]
 const p=geo.attributes.position,n=geo.attributes.normal
 const v=new T.Vector3(),center=new T.Vector3(),normal=new T.Vector3()
 const limit=new T.Vector3(w/2-bevel,h/2-bevel,d/2-bevel),low=limit.clone().negate()
 for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i)
   for(const axis of ['x','y','z']){
     const t=v[axis]/(limit[axis]+bevel)
     v[axis]=Math.sign(t)*(limit[axis]+bevel*Math.max(0,(Math.abs(t)*3-1)/2))
   }
   center.copy(v).clamp(low,limit)
   normal.subVectors(v,center).normalize()
   v.copy(center).addScaledVector(normal,bevel)
   p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z)
 }
 farmShapes.set(id,geo)
 return geo
}
const farmSphere=new THREE.SphereGeometry(1,14,10)

// Bits 0..3 are shared N/E/S/W edges in model space.
// Bits 4..7 mark inside corners where both neighbours exist but the diagonal is water.
const farmVariants=new Map()
function farmGrid(list,skip){
 const cells=new Map()
 for(const a of list)if(a!==skip&&a[0]>=15&&a[0]<=17)cells.set(a[1]+','+a[2],a[0])
 return cells
}
function farmMask(cells,k,x,z,r){
 const local=dirs.map((_,i)=>dirs[(i-r+4)%4])
 const match=(dx,dz)=>cells.get((x+dx)+','+(z+dz))===k
 let mask=0
 local.forEach(([dx,dz],i)=>{
   if(!match(dx,dz))return
   mask|=1<<i
   const [u,v]=local[(i+1)%4]
   if(match(u,v)&&!match(dx+u,dz+v))mask|=16<<i
 })
 return mask
}
function farmAsset(cells,k,x,z,r){
 if(k<15||k>17)return models[k]
 const mask=farmMask(cells,k,x,z,r)
 if(!mask)return models[k]
 const id=k*256+mask
 if(!farmVariants.has(id))farmVariants.set(id,model(k,mask))
 return farmVariants.get(id)
}

// Sweep a rounded cross-section along exposed sides only. End vertices
// on shared tile boundaries coincide, even when neighbouring tiles rotate.
function joinedFrame(mask,r,w,h,corner,bevel){
 const points=[],faces=[],outline=[]
 for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
   const t=(i+j/4)*Math.PI/2
   outline.push([(i===0||i===3?1:-1)*(w/2-bevel)+bevel*Math.cos(t),
                 (i<2?1:-1)*(h/2-bevel)+bevel*Math.sin(t)])
 }
 const n=outline.length
 function strip(steps,sample){
   for(let j=0;j<=steps;j++){
     const [x,z,nx,nz]=sample(j/steps),start=points.length/3
     outline.forEach(([a,y],i)=>{
       points.push(x+a*nx,y,z+a*nz)
       if(!j)return
       const p=start+i,q=start+(i+1)%n
       faces.push(p-n,q,p,q,p-n,q-n)
     })
   }
 }
 const stop=r+w/2-corner
 for(let i=0;i<4;i++){
   const [x,z]=dirs[i],[u,v]=dirs[(i+1)%4]
   if(!(mask&(1<<i))){
     const a=mask&(1<<((i+3)%4))?1:stop,b=mask&(1<<((i+1)%4))?1:stop
     strip(1,t=>[x*r+u*(t*(a+b)-a),z*r+v*(t*(a+b)-a),x,z])
     if(!(mask&(1<<((i+1)%4))))strip(10,t=>{
       const dx=x*Math.cos(t*Math.PI/2)+u*Math.sin(t*Math.PI/2)
       const dz=z*Math.cos(t*Math.PI/2)+v*Math.sin(t*Math.PI/2)
       return [(x+u)*stop+dx*(r-stop),(z+v)*stop+dz*(r-stop),dx,dz]
     })
   }
   if(mask&(16<<i))strip(10,t=>{
     const dx=u*Math.cos(t*Math.PI/2)+x*Math.sin(t*Math.PI/2)
     const dz=v*Math.cos(t*Math.PI/2)+z*Math.sin(t*Math.PI/2)
     return [x+u-dx*(1-r),z+v-dz*(1-r),dx,dz]
   })
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}
