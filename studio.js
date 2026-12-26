import * as T from './three.js'
const view=document.querySelector('#view')
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
view.append(renderer.domElement)
const scene=new T.Scene(),camera=new T.OrthographicCamera()
scene.add(new T.HemisphereLight(0xfff8ff,0xffdbec,1.55))
function light(color,power,x,y,z){
 const l=new T.DirectionalLight(color,power)
 l.position.set(x,y,z)
 scene.add(l)
}
light(0xffeee0,2.1,-4,6,5)
light(0xffdfa6,3,-4,4,-4)
light(0xe4ddff,1.5,4,2,-3)
const doll=new T.Group()
scene.add(doll)
const peach='#f2a47e', ivory='#fff4e8', ink='#281526', gold='#ffc254'
const eyes=[]
function mesh(geometry,color,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:color===gold?.24:.68,metalness:color===gold?.5:0}))
 m.position.set(x,y,z)
 doll.add(m)
 return m
}
function ball(c,x,y,z,a,b,d){
 const m=mesh(new T.SphereGeometry(1,32,24),c,x,y,z)
 m.scale.set(a,b,d)
 return m
}
function line(c,r,...points){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return mesh(new T.TubeGeometry(curve,24,r,8),c)
}
// Horizontal sections: elevation, half width, depth, lateral and forward offsets.
function form(c,rows){
 const verts=[],indices=[],n=48
 rows.forEach(([y,w,d,x=0,z=0],j)=>{
  for(let i=0;i<n;i++){
   const t=i*Math.PI*2/n
   verts.push(x+w*Math.sin(t),y,z+d*Math.cos(t))
   const a=j*n+i,b=j*n+(i+1)%n
   if(j)indices.push(a-n,b-n,a,b-n,b,a)
  }
 })
 const end=(rows.length-1)*n
 for(let i=1;i<n-1;i++)indices.push(0,i+1,i,end,end+i,end+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return mesh(g,c)
}
function head(h,c){
 form(peach,[[4.53,.21,.21],[5.3,.175,.18]])
 form(peach,[[4.97,.08,.14,0,.24],[5.06,.25,.32,0,.13],[5.23,.43,.45,0,.06],[5.45,.535,.53],[5.72,.555,.542],[6,.51,.5],[6.2,.36,.35],[6.28,.15,.18]])
 ball(peach,0,5.39,.514,.064,.058,.06)
 line('#9e3446',.018,[-.14,5.28,.473],[0,5.245,.505],[.14,5.28,.473])
 ball('#e46e74',0,5.228,.491,.095,.026,.026)
 for(const s of [-1,1]){
  const eye=(color,x,y,z,a,b,d)=>{
   const m=ball(color,s*x,y,z,a,b,d)
   m.rotation.y=s*.39
   eyes.push([m,b])
  }
  eye(ink,.224,5.57,.49,.164,.119,.052)
  eye('white',.22,5.552,.5,.153,.107,.053)
  eye('#78402b',.205,5.56,.54,.092,.102,.031)
  eye(ink,.202,5.568,.557,.068,.084,.026)
  eye('white',.205+s*.03,5.612,.581,.023,.024,.016)
  line(ink,.013,[s*.33,5.606,.465],[s*.38,5.615,.434],[s*.41,5.65,.409])
  line('#582f29',.022,[s*.105,5.775,.535],[s*.238,5.818,.484],[s*.37,5.778,.38])
  ball(peach,s*.52,5.38,0,.085,.13,.09)
  mesh(new T.TorusGeometry(.102,.017,10,32),gold,s*.557,5.21,.1)
  for(let i=0;i<4;i++){
   const x=.21+i*.047
   ball('#bc6951',s*x,5.4+(i%2)*.027,.53*Math.sqrt(1-(x/.53)**2),.011,.011,.011)
  }
 }
 ball(c,0,5.88,-.123,.639,.603,.587)
 if(h===1)ball(c,0,6.45,-.22,.366,.32,.35)
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const t=i*.37, x=s*Math.cos(t)*.55,z=-.13-.46*Math.sin(t)
   const bottom=[4.88,5.56,4.18][h]+.061*Math.cos(i*3)
   const wave=h===0?.074:0
   if(h!==1)ball(c,x+s*wave,bottom+.146,z,.149,.174,.159)
   form(c,[[bottom,.056,.06,x,z],[bottom+.11,.13,.14,x+s*wave,z],[bottom+.29,.164,.155,x+s*wave,z],[5.78,.139,.15,x,z],[6.05,.125,.129,x*.9,z*.91],[6.31,.085,.091,x*.59,z*.65],[6.465,.035,.04,x*.15,z*.22]])
  }
  for(let i=0;i<4;i++){
   const lock=ball(c,s*(.32+i*.052),6.112-i*.072,.36-i*.061,.376,.151,.194)
   lock.rotation.z=-s*(.53+i*.126)
  }
 }
 if(h===2)for(let i=-4;i<=4;i++)ball(c,i*.105,6.05,.507-i*i*.011,.125,.27,.112)
}
function outfit([[h,hc],[t,c],[p,b],[f,shoe]]){
 for(const obj of doll.children){obj.geometry.dispose();obj.material.dispose()}
 doll.clear()
 eyes.length=0
 head(h,hc)
 const wide=p===0, skirt=p===1
 for(const s of [-1,1]){
  const x=s*.32
  ball(ivory,x,.095,.102,.22,.09,.392)
  ball(shoe,x,.181,.104,.217,.138,.37)
  if(f!==2)form(shoe,[[.15,.202,.24,x],[.33,.19,.207,x],[f===1?1.19:.394,.19,.197,x]])
  if(!f)for(let i=0;i<3;i++)ball(ivory,x,.313-i*.012,.192+i*.052,.118,.015,.022)
  if(f===2)ball(gold,x,.312,.24,.062,.032,.041)
  const low=f===1?1.15:.315
  form(skirt?peach:b,[[low,wide?.237:.129,wide?.245:.134,x],[low+.045,wide?.239:.135,wide?.251:.138,x],[1.31,wide?.223:.186,.19,x],[1.67,wide?.224:.165,.175,s*.285],[2.46,.254,.26,s*.25],[2.94,.293,.311,s*.236],[3.17,.239,.246,s*.22]])
  if(!skirt)line(b,.012,[s*.53,3,0],[s*.50,1.67,0],[x+s*(wide?.234:.13),low,0])
  const sleeve=t===1
  if(sleeve)form(peach,[[2.91,.083,.086,s*.875],[3.42,.124,.13,s*.799],[3.74,.117,.13,s*.729],[4.27,.152,.145,s*.63]])
  ball(peach,s*.889,2.795,.035,.092,.199,.092).rotation.z=s*.14
  ball(peach,s*.823,2.797,.108,.049,.097,.046).rotation.z=-s*.32
  const armColor=t===0?ivory:c
  form(armColor,[...(sleeve?[]:[[2.945,.113,.11,s*.88],[3.1,.132,.131,s*.86],[3.19,.188,.18,s*.85],[3.55,.18,.174,s*.78],[3.8,.165,.165,s*.72]]),[4.012,.202,.211,s*.682],[4.42,.196,.21,s*.592],[4.565,.163,.162,s*.532],[4.619,.073,.079,s*.47]])
  if(!sleeve)form(c,[[2.93,.128,.131,s*.883],[3.102,.138,.136,s*.86]])
 }
 form(b,skirt?[[2.29,.715,.49],[2.355,.711,.483],[3.23,.491,.323],[3.5,.4,.29]]:
 [[2.825,.41,.243],[2.97,.527,.323],[3.15,.506,.337],[3.48,.419,.298]])
 if(skirt)form(ivory,[[2.36,.71,.488],[2.398,.7,.48]])
 form(c,[[3.284,.465,.332],[3.42,.475,.338],[3.51,.504,.35],[3.8,.457,.335],[4.112,.557,.405,0,.044],[4.398,.561,.34,0,.025],[4.58,.505,.245],[4.678,.287,.243],[4.73,.226,.217]])
 if(!t){
  for(const s of [-1,1]){
   line(ivory,.016,[s*.08,3.55,.344],[s*.081,4.11,.45],[s*.077,4.4,.369],[s*.159,4.7,.18])
   line(ivory,.021,[s*.245,3.581,.312],[s*.39,3.735,.194])
   for(let j=0;j<2;j++)form(ivory,[[2.96+j*.071,.136,.14,s*.879],[2.984+j*.071,.137,.14,s*.879]])
  }
  for(const [y,z] of [[3.5,.35],[3.79,.344],[4.108,.451],[4.4,.364]])ball(gold,0,y,z,.04,.04,.024)
  form(ivory,[[3.337,.475,.34],[3.375,.479,.341]])
 }
 if(t===2){
  ball(c,0,4.56,-.27,.482,.33,.31)
  for(const s of [-1,1])line(ivory,.019,[s*.122,4.635,.2],[s*.139,4.4,.371],[s*.113,4.032,.46])
 }
 mesh(new T.TorusGeometry(.23,t===2?.094:.037,12,48),t===0?ivory:c,0,4.713,0).rotation.x=Math.PI/2
}
const shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x502346,transparent:true,opacity:.22}))
shadow.rotation.x=-Math.PI/2
shadow.scale.set(.86,.49,1)
scene.add(shadow)
let zoom=false,angle=-.24,start
function resize(){
 const w=view.clientWidth,h=view.clientHeight
 const size=Math.max(zoom?4:8.7,(zoom?3:2.55)*h/w)
 camera.top=size/2
 camera.bottom=-camera.top
 camera.right=size*w/h/2
 camera.left=-camera.right
 const y=zoom?5.01:3.34
 camera.position.set(0,y+1.6,14)
 camera.lookAt(0,y,0)
 camera.updateProjectionMatrix()
 renderer.setSize(w,h)
}
new ResizeObserver(resize).observe(view)
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);start=e.clientX}
view.onpointermove=e=>{
 if(view.hasPointerCapture(e.pointerId)){
  angle+=(e.clientX-start)*.014
  start=e.clientX
 }
}
document.querySelector('#turn').onclick=()=>angle+=Math.PI*2
document.querySelector('#zoom').onclick=e=>{
 zoom=!zoom
 e.currentTarget.textContent=zoom?'− Дальше':'＋ Ближе'
 resize()
}
outfit(look)
window.addEventListener('outfit',e=>outfit(e.detail))
resize()
doll.rotation.y=angle
renderer.setAnimationLoop(time=>{
 doll.rotation.y+=(angle-doll.rotation.y)*.09
 doll.scale.y=1+.004*Math.sin(time*.002)
 for(const [eye,h] of eyes)eye.scale.y=h*Math.min(1,.07+Math.abs(time%4200-3870)/88)
 renderer.render(scene,camera)
})
document.querySelector('#doll').style.display='none'
document.querySelector('aside').hidden=false
