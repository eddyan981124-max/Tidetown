function createWeather(){
 const modes=['☀ 晴天','≋ 薄雾','☂ 小雨']
 let mode=0,last=0,serial=0
 if(wall)mode=wall.mode
 else try{mode=[0,1,2].includes(+localStorage.getItem(key+'-weather'))?+localStorage.getItem(key+'-weather'):0}catch{}
 const haze=new T.Fog(0xdcefed,67,124)
 scene.fog=haze
 function apply(){
   $('weather').textContent=modes[mode]
   $('weather').title='点击切换天气 · 下一项 '+modes[(mode+1)%3]
   uniforms.weather.value=mode
   sky.intensity=(night?.59:1.85)*[1,1.06,.89][mode]
   sun.intensity=(night?.42:2.25)*[1,.49,.31][mode]
   sky.color.set(night?0x86acff:[0xfffaff,0xe0f5ff,0xbbdfff][mode])
   haze.color.set(night?0x426281:mode===1?0xd5ecec:0x92bbcf)
   haze.near=[300,65,80][mode];haze.far=[400,126,153][mode]
   uniforms.mistColor.value.copy(haze.color).convertLinearToSRGB()
   rain.visible=mode===2
 }
 $('weather').onclick=()=>{
   mode=(mode+1)%3;apply()
   try{localStorage.setItem(key+'-weather',String(mode))}catch{}
 }
 const frac=n=>n-Math.floor(n)
 const drops=850,lines=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(drops*6),3)
 lines.setAttribute('position',coords)
 const rain=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xe0f8ff,transparent:true,opacity:.39,depthWrite:false}))
 rain.frustumCulled=false;scene.add(rain)
 const dummy=new T.Object3D()
 function instances(geo,color,opacity,n){
   const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),n)
   m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m
 }
 const rings=instances(new T.RingGeometry(.91,1,32).rotateX(-Math.PI/2),0xe3ffff,.64,256)
 const fade=new T.InstancedBufferAttribute(new Float32Array(256),1)
 rings.geometry.setAttribute('fade',fade)
 rings.material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float fade; varying float rippleAlpha;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rippleAlpha=fade;')
   shader.fragmentShader='varying float rippleAlpha;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=rippleAlpha;')
 }
 const waves=[]
 function ripple(x,z,r=1){
   if(waves.length>=60)waves.shift()
   waves.push({x,z,r,start:last})
 }
 function ring(x,z,r,u){
   if(u<0||u>=1||rings.count>=256)return
   const s=r*(.08+.92*u)
   dummy.position.set(x,waterline+.032,z);dummy.rotation.set(0,0,0);dummy.scale.set(s,1,s)
   dummy.updateMatrix();rings.setMatrixAt(rings.count,dummy.matrix)
   fade.setX(rings.count++,1-u*u)
 }
 function open(x,z){
   const a=occupied.get(Math.round(x/2)+','+Math.round(z/2))
   return !a||vessels[a[0]]&&breeze.running
 }
 function rainfall(t){
   const span=Math.max(10,cam.right*2.2),depth=span*innerHeight/innerWidth
   const c=Math.cos(angle),s=Math.sin(angle)
   const shiftX=cam.view?.enabled?cam.view.offsetX*2*cam.right/innerWidth:0
   const shiftZ=cam.view?.enabled?cam.view.offsetY*2*cam.top/(innerHeight*Math.sin(pitch)):0
   const centerX=focus.x+c*shiftX+s*shiftZ,centerZ=focus.z-s*shiftX+c*shiftZ
   const n=Math.min(drops,Math.ceil(175+span*11))
   for(let i=0;i<n;i++){
     const cycle=t*1.54+i*.61803,h=9*(1-frac(cycle))
     const u=(frac(i*.75487766+Math.floor(cycle)*.323)-.5)*span
     const v=(frac(i*.56984029+Math.floor(cycle)*.271)-.5)*depth/Math.sin(pitch)
     const x=centerX+c*u+s*v,z=centerZ-s*u+c*v
     coords.setXYZ(2*i,x-h*.22,h+waterline,z)
     coords.setXYZ(2*i+1,x-h*.22-.085,h+waterline+.39,z)
     if(i%3===0&&h>3){
       const pu=(frac(i*.75487766+(Math.floor(cycle)-1)*.323)-.5)*span
       const pv=(frac(i*.56984029+(Math.floor(cycle)-1)*.271)-.5)*depth/Math.sin(pitch)
       const a=centerX+c*pu+s*pv,b=centerZ-s*pu+c*pv
       if(open(a,b))ring(a,b,.24,(9-h)/6)
     }
   }
   lines.setDrawRange(0,2*n);coords.needsUpdate=true
 }
 // Flat, tinted silhouettes just above the opaque water give a submerged look.
 const shape=new T.Shape()
 shape.moveTo(0,.36);shape.bezierCurveTo(.19,.25,.125,-.06,.029,-.22)
 shape.lineTo(.126,-.37);shape.lineTo(0,-.32);shape.lineTo(-.126,-.37);shape.lineTo(-.029,-.22)
 shape.bezierCurveTo(-.125,-.06,-.19,.25,0,.36)
 const fish=instances(new T.ShapeGeometry(shape,5).rotateX(Math.PI/2),0xffffff,.69,48)
 fish.renderOrder=1;rings.renderOrder=2
 const schools=[],colors=[0x075c73,0x10677b,0xf0b75c,0x75ddcb].map(c=>new T.Color(c))
 function spawn(x,z){
   const id=serial++
   schools.push({x,z,id,heading:id*2.4,panic:0,next:last+3+id%7})
 }
 function touch(e){
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
   const p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-waterline),new V())
   if(!p||!open(p.x,p.z))return
   ripple(p.x,p.z,1.55)
   for(const a of schools){
     if(Math.hypot(a.x-p.x,a.z-p.z)>5)continue
     a.heading=Math.atan2(a.x-p.x,a.z-p.z);a.panic=1
   }
 }
 function tick(t){
   const dt=Math.min(.09,Math.max(0,t-last));last=t
   rings.count=fish.count=0
   if(mode===2)rainfall(t)
   const radius=Math.max(6,cam.right*1.04)
   for(let i=schools.length-1;i>=0;i--){
     const a=schools[i]
     if(!open(a.x,a.z)||Math.hypot(a.x-focus.x,a.z-focus.z)>radius*1.4)schools.splice(i,1)
   }
   for(let i=0;i<5&&schools.length<8;i++){
     const x=focus.x+(Math.random()-.5)*radius*1.9,z=focus.z+(Math.random()-.5)*radius*1.55
     if(open(x,z)&&schools.every(a=>Math.hypot(x-a.x,z-a.z)>Math.min(3,radius*.38)))spawn(x,z)
   }
   for(const a of schools){
     a.panic=Math.max(0,a.panic-dt*.88)
     a.heading+=Math.sin(t*.83+a.id)*dt*.46
     const dx=Math.sin(a.heading),dz=Math.cos(a.heading)
     const step=dt*(.62+a.panic*3.8)
     if(!open(a.x+dx*.8,a.z+dz*.8)){a.heading+=2.32;continue}
     a.x+=dx*step;a.z+=dz*step
     if(t>a.next){ripple(a.x,a.z,.48);a.next=t+6+Math.random()*7}
     for(let j=0;j<5;j++){
       const side=(j%2?1:-1)*(.4*Math.ceil(j/2)+.12*Math.sin(t*2+j))*(1+a.panic)
       const back=j*.39
       const x=a.x-dx*back+dz*side,z=a.z-dz*back-dx*side
       if(!open(x,z))continue
       const k=(j===0?1.1:.77+.09*(j%3))
       dummy.position.set(x,waterline+.014,z);dummy.rotation.set(0,a.heading+.17*Math.sin(t*8+j),0);dummy.scale.setScalar(k)
       dummy.updateMatrix();fish.setMatrixAt(fish.count,dummy.matrix)
       fish.setColorAt(fish.count++,colors[a.id%4])
     }
   }
   for(let i=waves.length-1;i>=0;i--){
     const w=waves[i],u=(t-w.start)/1.1
     if(u>1.26){waves.splice(i,1);continue}
     ring(w.x,w.z,w.r,u);ring(w.x,w.z,w.r*.85,u-.25)
   }
   if(rings.count)fade.needsUpdate=true
   for(const m of [fish,rings]){
     m.material.opacity=night?.36:.67
     m.instanceMatrix.needsUpdate=true
     if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
 }
 apply()
 return {apply,tick,touch,ripple,get mode(){return mode}}
}
