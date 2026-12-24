// One texel per cell. Only the four closest grid centres can reach a foam band.
const coastSize=256,coastPixels=new Uint8Array(coastSize*coastSize)
const coastMap=new THREE.DataTexture(coastPixels,coastSize,coastSize,THREE.RedFormat)
const uniforms={corner:{value:window.tideWallpaper?.corner?1:0},weather:{value:0},mistColor:{value:new THREE.Color()},t:{value:0},night:{value:0},coast:{value:coastMap},origin:{value:new THREE.Vector2()}}
function mapShore(list,center,force=false){
 const origin=uniforms.origin.value
 if(!force&&Math.abs(center.x*.5-origin.x)<64&&Math.abs(center.z*.5-origin.y)<64)return
 origin.set(Math.round(center.x*.5),Math.round(center.z*.5))
 coastPixels.fill(0)
 for(const entry of list)for(const [x,z] of cellsOf(entry)){
   const k=entry[0]
   if(channelCell(entry,x,z)||underSpan(entry,x,z))continue
   const i=x-origin.x+128,j=z-origin.y+128
   if(i<0||i>=256||j<0||j>=256)continue
   if(vessels[k]&&breeze.running)continue
   if(vessels[k]){
     const {cx,cz}=footprint(entry)
     coastPixels[j*256+i]=k===35?10:k===33?20:cx!==2*x?(cx>2*x?30:40):(cz>2*z?50:60)
   }
   if(civicSizes[k]||k===20||k===21||(k>=23&&portSizes[k]))coastPixels[j*256+i]=255
   if(k<2||k===15||k===16||k===17)coastPixels[j*256+i]=k===1?80:k>=15?160:255
 }
 coastMap.needsUpdate=true
}
const oceanMaterial=new THREE.ShaderMaterial({uniforms,
vertexShader:`varying vec2 p;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 p=world.xz;
 gl_Position=projectionMatrix*viewMatrix*world;
}`,
fragmentShader:`varying vec2 p;
uniform sampler2D coast;
uniform vec2 origin;
uniform float t,night,weather,corner;
uniform vec3 mistColor;
float hash(vec2 v){
 vec3 a=fract(v.xyx*vec3(.1031,.11369,.13787));
 a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 v){
 vec2 i=floor(v),f=fract(v);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float shore(vec2 cell){
 float id=texture2D(coast,(cell-origin+128.5)/256.).r;
 if(id<.01)return 5.;
 if(id<.26){
   float code=floor(id*25.5+.5);
   vec2 local=p-cell*2.;
   if(code==1.)return length(local)-.47;
   vec2 extent=vec2(.71,.85);
   if(code>2.){
     bool alongX=code<4.5;
     vec2 axis=alongX?vec2(1,0):vec2(0,1);
     local-=axis*(mod(code,2.)*2.-1.);
     extent=alongX?vec2(1.85,.71):vec2(.71,1.85);
   }
   vec2 hull=abs(local)-extent+.27;
   return length(max(hull,0.))+min(max(hull.x,hull.y),0.)-.27;
 }
 float radius=id<.5?.13:id<.8?.398:.17;
 vec2 a=abs(p-cell*2.)-(id<.5?.52:.958)+radius;
 return length(max(a,0.))+min(max(a.x,a.y),0.)-radius;
}
void main(){
 vec2 base=floor(p*.5);
 float d=min(min(shore(base),shore(base+vec2(1,0))),min(shore(base+1.),shore(base+vec2(0,1))));
 vec2 q=vec2(.847*p.x-.531*p.y,.531*p.x+.847*p.y);
 float swell=noise(q*.39+vec2(.055,-.092)*t);
 float lagoon=noise(p*.108+vec2(.015,.027)*t);
 float depth=smoothstep(.1,.94,.74*lagoon+.26*swell+.155*(1.-smoothstep(.0,1.,d)));
 vec3 c=mix(vec3(.035,.402,.628),vec3(.137,.747,.782),smoothstep(.0,.69,depth));
 c=mix(c,vec3(.355,.878,.772),smoothstep(.53,1.,depth));
 c=mix(c,vec3(.14,.677,.79),.51*(1.-night));
 vec2 uv=q*vec2(.91,3.95);
 uv.y+=swell*2.1+sin(q.x*1.65+t*.59)*.36;
 float ripple=noise(uv+vec2(t*.19,-t*.73));
 float crossWave=noise(uv*vec2(1.62,1.38)+vec2(-t*.28,t*.62));
 float wave=.63*ripple+.37*crossWave;
 c+=vec3(.043,.067,.073)*(wave-.49);
 float glint=smoothstep(.76,.865,wave)+.56*smoothstep(.82,.94,crossWave)*smoothstep(.38,.78,ripple);
 if(corner>.5){
   float calm=smoothstep(.5,4.,d);
   glint*=1.-.72*calm;
   c=mix(c,vec3(.12,.64,.75),.53*calm);
 }
 c=mix(c,vec3(.81,.992,1.),min(glint*.68,.92));
 float chop=noise(p*3.5+t*.35);
 float edge=d+.068*(chop-.5)+.038*sin(4.*q.y-t*1.86);
 float foam=(1.-smoothstep(.012,.073,abs(edge-.092)))*smoothstep(.21,.62,chop);
 float echo=(1.-smoothstep(.0,.046,abs(edge-.205-.059*sin(t*1.72+q.x))))*smoothstep(.49,.81,ripple);
 c*=1.-.29*(1.-smoothstep(-.02,.31,d));
 c=mix(c,vec3(.81,1.,.95),.82*foam+.57*echo);
 vec3 midnight=c*vec3(.157,.285,.443)+vec3(.021,.023,.077)+glint*vec3(.13,.23,.29);
 vec3 seaColor=mix(c,midnight,night);
 if(weather>.5){
   float range=dot(cameraPosition-vec3(p.x,-.17,p.y),vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
   float veil=weather<1.5?smoothstep(65.,126.,range):smoothstep(80.,153.,range);
   if(weather>1.5)seaColor*=vec3(.79,.82,.9);
   seaColor=mix(seaColor,mistColor,veil);
 }
 gl_FragColor=vec4(seaColor,1.);
}`})

