// Bake local transforms once per catalogue variant. Keep instance IDs for editing.
const renderAssets=new WeakMap(),batchMaterials=new Map(),coarseShapes=new WeakMap()
function distantGeometry(g){
 if(coarseShapes.has(g))return coarseShapes.get(g)
 let low=g
 if(g===farmSphere)low=new T.SphereGeometry(1,8,5)
 else if(g===round)low=new T.CylinderGeometry(1,1,1,7)
 else if(g.userData.slab)low=roundedSlab(...g.userData.slab,true)
 else if(g.userData.soft)low=softBlock(...g.userData.soft,3)
 coarseShapes.set(g,low)
 return low
}
function mergedGeometry(parts,far){
 const sources=parts.map(m=>far?distantGeometry(m.geometry):m.geometry)
 let vertices=0,indices=0
 for(const g of sources){
   vertices+=g.attributes.position.count
   indices+=(g.index||g.attributes.position).count
 }
 const xyz=new Float32Array(vertices*3),normals=new Float32Array(vertices*3),colors=new Float32Array(vertices*3)
 const faces=vertices>=65535?new Uint32Array(indices):new Uint16Array(indices)
 const v=new V(),normalMatrix=new T.Matrix3()
 let base=0,offset=0
 parts.forEach((part,i)=>{
   part.updateMatrix()
   const g=sources[i],{position,normal}=g.attributes
   const matrix=part.matrix,flip=matrix.determinant()<0
   normalMatrix.getNormalMatrix(matrix)
   for(let j=0;j<position.count;j++){
     const at=3*(base+j)
     v.fromBufferAttribute(position,j).applyMatrix4(matrix).toArray(xyz,at)
     if(normal)v.fromBufferAttribute(normal,j).applyNormalMatrix(normalMatrix).toArray(normals,at)
     part.material.color.toArray(colors,at)
   }
   for(let j=0;j<(g.index||position).count;j++){
     const k=flip?j+1-j%3+(1-j%3):j
     faces[offset++]=base+(g.index?g.index.getX(k):k)
   }
   base+=position.count
 })
 const out=new T.BufferGeometry()
 out.setIndex(new T.BufferAttribute(faces,1))
 for(const [name,arr] of [['position',xyz],['normal',normals],['color',colors]])out.setAttribute(name,new T.BufferAttribute(arr,3))
 out.computeBoundingSphere()
 return out
}
function renderParts(asset){
 if(renderAssets.has(asset))return renderAssets.get(asset)
 const groups=new Map()
 for(const part of asset.children){
   const m=part.material
   // Preserve the original emissive controls for night lighting.
   const lamp=m===mats[0xffbf48]||m===mats[0x16495c]||m===mats[0x174457]
   const id=(part.userData.motion||'')+':'+(lamp?m.id:[m.flatShading,m.side,m.roughness,m.metalness].join('/'))
   if(!batchMaterials.has(id)){
     const mat=m.clone()
     mat.color.set(0xffffff);mat.vertexColors=true
     if(lamp)mat.emissive=m.emissive
     batchMaterials.set(id,mat)
   }
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(part)
 }
 const result=[]
 for(const [id,parts] of groups){
   const full=mergedGeometry(parts,!!wall&&wallWide())
   const low=!wall&&parts.some(m=>distantGeometry(m.geometry)!==m.geometry)?mergedGeometry(parts,true):full
   result.push({full,low,motion:parts[0].userData.motion,material:batchMaterials.get(id)})
 }
 renderAssets.set(asset,result)
 return result
}

function buildBlock(chunk,entries,grid,farms){
 const batches=new Map(),obj=new T.Object3D()
 entries.forEach(entry=>{const [k,x,z,r]=entry
 const {cx,cz}=footprint(entry)
 obj.position.set(cx,height(k)+(isDecor(k)&&paved.has(x+","+z)?.09:0),cz);obj.rotation.y=k===1||k===37?0:r*Math.PI/2;obj.updateMatrix()
 
 const asset=k===37?streetAt(grid,x,z):k===50&&entry[4]===false?closedBridge:vessels[k]?vesselAsset(k,entry[4]):k===1?bridgeAt(grid,x,z,r):farmAsset(farms,k,x,z,r)
 if(!batches.has(asset))batches.set(asset,{cells:[],matrices:[]})
 const batch=batches.get(asset)
 batch.cells.push(entry);batch.matrices.push(obj.matrix.clone())
 })
 for(const [asset,{cells,matrices}] of batches)for(const part of renderParts(asset)){
   const mesh=new T.InstancedMesh(size>19?part.low:part.full,part.material,cells.length)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.userData={cells,part,matrices}
   matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
   town.add(mesh);chunk.meshes.push(mesh)
   if(!chunk.mobile){
     mesh.computeBoundingBox()
     chunk.bounds.union(mesh.boundingBox)
   }
 }
 if(!chunk.mobile)chunk.bounds.expandByScalar(.25)
}

// The editable arrays keep their identity through ordinary edits and undo.
// Snapshot values as well so that in-place bridge changes invalidate both banks.
const blockView={blocks:new Map(),previous:new Map(),pickable:[],visible:0,detailed:0,changed:0}
const blockKey=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8)
function updateBlocks(grid,farms){
 const {blocks,previous}=blockView
 const next=new Map(),dirty=new Set(),groups=new Map()
 function mark(entry){
   if(vessels[entry[0]]){dirty.add('fleet');return}
   for(const [x,z] of cellsOf(entry)){
     // Roads depend on cardinal neighbours, farms also on diagonals.
     for(let u=x-1;u<=x+1;u++)for(let v=z-1;v<=z+1;v++)dirty.add(blockKey(u,v))
   }
 }
 for(const entry of items){
   const old=previous.get(entry)
   if(!old||entry.length!==old.length||entry.some((v,i)=>v!==old[i])){
     if(old)mark(old)
     mark(entry);next.set(entry,entry.slice())
   }else next.set(entry,old)
   const id=vessels[entry[0]]?'fleet':blockKey(entry[1],entry[2])
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(entry)
 }
 for(const [entry,old] of previous)if(!next.has(entry))mark(old)
 blockView.previous=next
 blockView.changed=0
 for(const id of dirty){
   const old=blocks.get(id)
   if(old){
     for(const mesh of old.meshes){town.remove(mesh);mesh.dispose()}
     blocks.delete(id)
   }
   if(id!=='fleet'&&(old||groups.has(id)))blockView.changed++
   if(!groups.has(id))continue
   const chunk={mobile:id==='fleet',bounds:new T.Box3(),meshes:[],fine:null}
   buildBlock(chunk,groups.get(id),grid,farms)
   blocks.set(id,chunk)
 }
 if(blockView.changed)syncOverview()
 updateDetail()
}

// Only combine repeated static parts. Retain batches whose source blocks
// survived the edit and share geometry with the close-up meshes.
const overview=new Map()
function syncOverview(){
 const groups=new Map()
 for(const block of blockView.blocks.values()){
   if(block.mobile)continue
   for(const mesh of block.meshes){
     const part=mesh.userData.part
     if(!groups.has(part))groups.set(part,[])
     groups.get(part).push(mesh)
   }
 }
 for(const [part,batch] of overview){
   const group=groups.get(part)
   if(group&&group.length===batch.sources.length&&group.every((m,i)=>m===batch.sources[i]))continue
   town.remove(batch.mesh);batch.mesh.dispose();overview.delete(part)
 }
 for(const [part,sources] of groups){
   if(sources.length<2||overview.has(part))continue
   const cells=sources.flatMap(m=>m.userData.cells)
   const mesh=new T.InstancedMesh(part.low,part.material,cells.length)
   mesh.castShadow=mesh.receiveShadow=true
   let index=0
   for(const source of sources)for(const matrix of source.userData.matrices)mesh.setMatrixAt(index++,matrix)
   mesh.userData={cells,part}
   overview.set(part,{mesh,sources})
   town.add(mesh)
 }
}

// Orthographic projection: screen pixels per tile determine useful detail.
// Reduce peripheral detail first, with separate enter/exit thresholds.
function updateDetail(){
 if(!blockView.frustum){
   blockView.frustum=new T.Frustum()
   blockView.matrix=new T.Matrix4()
 }
 const {frustum,matrix,pickable}=blockView
 frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const pixels=2*innerWidth/(cam.right-cam.left)
 pickable.length=0
 blockView.visible=blockView.detailed=0
 for(const block of blockView.blocks.values()){
   const visible=block.mobile||frustum.intersectsBox(block.bounds)
   const distance=block.mobile?0:block.bounds.distanceToPoint(focus)
   const score=pixels/(1+.38*distance/Math.max(1,size))
   const fine=score>(block.fine===null?72:block.fine?65:79)
   if(!block.mobile&&visible){
     blockView.visible++
     if(fine)blockView.detailed++
   }
   for(const mesh of block.meshes){
     mesh.visible=visible
     if(!visible)continue
       if(block.fine===fine)continue
     const part=mesh.userData.part,geometry=fine?part.full:part.low
     if(mesh.geometry!==geometry){
       mesh.geometry=geometry;mesh.boundingSphere=null;mesh.boundingBox=null
       renderer.shadowMap.needsUpdate=true
     }
   }
   if(visible)block.fine=fine
 }
 const allFar=!blockView.detailed&&blockView.visible===blockView.blocks.size-Number(blockView.blocks.has('fleet'))
 for(const {mesh,sources} of overview.values()){
   mesh.visible=allFar
   if(allFar)for(const source of sources)source.visible=false
 }
 for(const mesh of town.children)if(mesh.visible)pickable.push(mesh)
}
let sampleStart=0,sampleFrames=0
document.getElementById('perfButton').onclick=function(){
 const panel=$('perfPanel')
 panel.hidden=!panel.hidden
 this.classList.toggle('on',!panel.hidden)
 this.setAttribute('aria-pressed',String(!panel.hidden))
 sampleStart=sampleFrames=0;panel.textContent='正在采样…'
}
function samplePerformance(t){
 const panel=$('perfPanel')
 if(panel.hidden||document.body.classList.contains('clean')||document.hidden){sampleStart=0;return}
 if(!sampleStart){sampleStart=t;sampleFrames=0;return}
 sampleFrames++
 const elapsed=t-sampleStart
 if(elapsed<500)return
 const {visible,detailed,blocks,changed}=blockView
 const {calls,triangles}=renderer.info.render
 panel.textContent=[
   Math.round(1000*sampleFrames/elapsed)+' FPS   '+(elapsed/sampleFrames).toFixed(1)+' ms',
   '绘制次数   '+calls.toLocaleString(),
   '三角形     '+triangles.toLocaleString(),
   '可见街区   '+visible+' / '+(blocks.size-Number(blocks.has('fleet'))),
   '高细节街区 '+detailed,
   '上次更新   '+changed+' 个街区'
 ].join('\n')
 sampleStart=t;sampleFrames=0
}
