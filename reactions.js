// Shared geometry, isolated instance transforms. No changes to the saved grid.
function createReactions(){
 const active=new Map(),base=new T.Matrix4(),pose=new T.Matrix4(),pivot=new T.Matrix4()
 const shapes={
   puff:new T.IcosahedronGeometry(1,1),
   flash:new T.OctahedronGeometry(1),
   signal:new T.TorusGeometry(1,.026,5,40).rotateX(Math.PI/2),
   beam:new T.ConeGeometry(.94,5,20,1,true).translate(0,-2.5,0).rotateZ(Math.PI/2)
 }
 function finish(a){
   for(const m of a.effects){scene.remove(m);m.material.dispose()}
   for(const {mesh,i,start} of a.parts)if(start){
     mesh.setMatrixAt(i,start);mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null
   }
   active.delete(a.entry)
 }
 function clear(){for(const a of active.values())finish(a)}
 function trigger(entry){
   const k=entry[0],boat=!!vessels[k]
   if(!boat&&!(k>=2&&k<=14||k>=18&&k<=32||k===40||k===41))return
   if(active.has(entry))finish(active.get(entry))
   if(active.size>=8)finish(active.values().next().value)
   const parts=[],effects=[]
   const {cx,cz}=footprint(entry)
   let high=0
   for(const mesh of town.children){
     const i=mesh.userData.cells.indexOf(entry)
     if(i<0)continue
     if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
     high=Math.max(high,mesh.geometry.boundingBox.max.y)
     if(!boat&&!mesh.userData.part.motion)continue
     mesh.getMatrixAt(i,base)
     parts.push({mesh,i,start:boat?null:base.clone()})
   }
   const origin=new V(cx,height(k)+high,cz)
   const local=(x,y,z)=>origin.set(x,y,z).applyAxisAngle(new V(0,1,0),entry[3]*Math.PI/2).add(new V(cx,height(k),cz))
   let type='flash',color=0xffc84d,n=10,seconds=1.45
   if(boat){
     type='boat';seconds=1.65;n=0
     const p=new V().setFromMatrixPosition(base)
     weather.ripple(p.x,p.z,k===33||k===35?1.95:2.6)
   }else if(k===5||k===21){type=k===5?'rotor':'turret';n=0;seconds=k===5?3:2.4}
   else if(k===4){type='beam';local(0,3.65,0);n=1;seconds=2.6;color=0xffe69b}
   else if(k===26){type='signal';local(-1.139,5.61,-1.184);n=3;seconds=2.25;color=0x99faff}
   else if([2,3,9,13,29,30].includes(k)){
     type='puff';color=0xfff3da;n=6;seconds=2.15
     if(k===2||k===3)local(-.315,k===2?2.2:1.87,-.362)
   }else if(k===40||k===19||k===22){
     type='splash';color=0xb9faff;n=18
     if(k!==40)local(0,.22,1.5)
   }else if(k===18||k===41){color=0xaff35d}
   for(let i=0;i<n;i++){
     const m=new T.Mesh(shapes[type]||shapes.flash,new T.MeshBasicMaterial({
       color,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0
     }))
     m.renderOrder=4;scene.add(m);effects.push(m)
   }
   active.set(entry,{entry,parts,effects,type,origin,seconds,time:uniforms.t.value})
 }
 function click(e){
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
   const hit=ray.intersectObjects(blockView.pickable,false)[0]
   if(hit)trigger(hit.object.userData.cells[hit.instanceId])
   else weather.touch(e)
 }
 function tick(ms){
   for(const a of active.values()){
     const u=Math.max(0,(ms*.001-a.time)/a.seconds)
     if(u>=1){finish(a);continue}
     const f=Math.sin(Math.PI*u),q=u*u*(3-2*u)
     if(a.type==='rotor')pose.makeTranslation(0,2.102,0).multiply(pivot.makeRotationZ(-Math.PI*2*q)).multiply(pivot.makeTranslation(0,-2.102,0))
     if(a.type==='turret')pose.makeTranslation(-.47,0,0).multiply(pivot.makeRotationY(.68*f*f)).multiply(pivot.makeTranslation(.47,0,0))
     if(a.type==='boat')pose.makeRotationZ(.19*Math.sin(5*Math.PI*u)*f).setPosition(0,.15*f*f,0)
     for(const {mesh,i,start} of a.parts){
       if(start)base.copy(start)
       else mesh.getMatrixAt(i,base) // freshly positioned by cruise simulation
       mesh.setMatrixAt(i,base.multiply(pose));mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null
     }
     a.effects.forEach((m,i)=>{
       const theta=i*2.4,dx=Math.cos(theta),dz=Math.sin(theta)
       const v=Math.max(0,Math.min(1,(u-.38*i/a.effects.length)/.62)),pulse=Math.sin(v*Math.PI)
       m.position.copy(a.origin);m.material.opacity=pulse
       if(a.type==='beam'){
         m.rotation.y=angle-Math.PI/2+q*Math.PI*2;m.material.opacity=f*.29
       }else if(a.type==='signal'){
         m.scale.setScalar(.08+v*1.87);m.position.y+=v*.64
       }else if(a.type==='puff'){
         m.position.add(new V(.67*v+.1*dx,1.68*v,.19*v+.09*dz))
         m.scale.setScalar(.09+.23*v);m.material.opacity=pulse*.69
       }else{
         const water=a.type==='splash'
         const r=v*(water?1.52:1.12)
         m.position.add(new V(dx*r,4*v*(1-v)*(.65+.18*(i%5))+(water?0:.47*v),dz*r))
         m.scale.set(.081*pulse,.17*pulse,.081*pulse)
         m.rotation.z=water?dx*(v-.5)*2:theta+v*3
       }
     })
   }
 }
 return {click,tick,clear,get count(){return active.size}}
}
