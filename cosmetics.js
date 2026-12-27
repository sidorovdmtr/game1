// The same seeded strokes are used for thumbnails, portraits and full figures.
function brushRandom(seed){
 return ()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
}
function pigment(color,light,alpha=1){
 const rgb=rgbOf(color).map(v=>Math.round(light<1?v*light:v+(255-v)*(light-1)))
 return 'rgba('+rgb.join(',')+','+alpha+')'
}
// Height profile from inner root to tail, thickness, length, density.
const arches=[
 [[-40,-48,-54,-55,-51,-39],16,139,112],
 [[-43,-45,-46,-46,-45,-41],17,136,105],
 [[-40,-44,-47,-48,-46,-38],18,130,86],
 [[-39,-45,-51,-58,-50,-36],19,143,128],
 [[-43,-48,-52,-53,-50,-41],9,137,80],
 [[-39,-43,-46,-49,-48,-40],24,142,150],
 [[-38,-41,-47,-56,-57,-43],16,140,110],
 [[-37,-41,-44,-48,-54,-57],15,144,103]
]
function browStrokes(c,i,color,rand){
 const [ys,width,len,count]=arches[i]
 function center(t){
  const u=Math.min(4.999,5*clampUnit(t)),j=Math.floor(u),s=u-j
  const p=ys[j],q=ys[j+1]
  if(i===3)return p+(q-p)*s
  const m=(q-ys[Math.max(j-1,0)])/2,n=(ys[Math.min(j+2,5)]-p)/2
  return p+(q-p)*s*s*(3-2*s)+s*(1-s)*(m*(1-s)-n*s)
 }
 const thickness=t=>width*(.72+.28*Math.sin(Math.PI*t))*Math.pow(clampUnit((1-t)*1.58),.7)
 const x=t=>-66+t*len
 const bed=c.createLinearGradient(-66,0,len-66,0)
 bed.addColorStop(0,pigment(color,1,.04))
 bed.addColorStop(.21,pigment(color,1,.45))
 bed.addColorStop(.63,pigment(color,.79,.64))
 bed.addColorStop(1,pigment(color,.7,.08))
 c.beginPath()
 for(let j=0;j<=120;j++){
  const t=1-Math.abs(60-j)/60
  c.lineTo(x(t),center(t)+(j<60?-.43:.43)*thickness(t))
 }
 c.fillStyle=bed;c.fill()
 for(let j=0;j<count;j++){
  const t=(j+rand())/count
  const end=Math.min(1,t+(.032+.155*t)*(rand()*.65+.78))
  const low=center(t)+thickness(t)*(.56-rand()*.52)
  const high=center(end)-thickness(end)*(.15+rand()*.5)
  const mid=(t+end)*.5
  const bow=center(mid)+(low-center(t)+high-center(end))*.5-1.6-rand()*2.2
  const weight=(.55+rand()*1.25)*(1-.45*t)
  const paint=pigment(color,.5+rand()*.61,.48+rand()*.48)
  // Two quadratic edges meet at a fine tip.
  c.beginPath()
  c.moveTo(x(t),low)
  c.quadraticCurveTo(x(mid)-weight,bow-weight,x(end),high)
  c.quadraticCurveTo(x(mid)+weight,bow+weight,x(t),low)
  c.fillStyle=paint;c.fill()
 }
}
function powder(c,x,y,w,h,color,alpha,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,pigment(color,1,alpha))
 g.addColorStop(.53,pigment(color,1,alpha*.58))
 g.addColorStop(1,pigment(color,1,0))
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function glint(c,x,y,r,color){
 powder(c,x,y,r*1.6,r*1.6,color,.6)
 c.save();c.translate(x,y);c.scale(r,r)
 path(c,'M0 -1Q.08 -.08 .78 0Q.08 .08 0 1Q-.08 .08 -.78 0Q-.08 -.08 0 -1',pigment(color,1.82),null)
 c.restore()
}
function dust(c,rand,color,x,y,w,h,count){
 for(let j=0;j<count;j++){
  const u=(rand()+rand()-1)*w,v=(rand()+rand()-1)*h
  const r=.2+rand()**3*1.1
  oval(c,x+u,y+v-u*.14,r,r*.75,pigment(color,1+rand()*.94,.3+rand()*.7))
 }
}
function makeup(c,i,color,rand){
 // Local space runs from the inner eye corner on the left to the temple.
 if([0,4,5,7].includes(i)){
  const blush=i===5?'#ce6657':color
  powder(c,4,47,78,32,blush,[.36,0,0,0,.62,.2,0,.31][i],-.19)
  powder(c,28,34,41,9,'#ffecdb',.29,-.25)
  if(i===4){
   powder(c,-85,47,45,19,color,.27)
   dust(c,rand,'#ffdbb3',20,35,30,6,36)
  }
 }
 if(i===5){
  for(let n=0;n<57;n++){
   const x=rand()*145-93,y=39+rand()*23-x*.045
   const r=.6+rand()**2*1.65
   oval(c,x,y,r,r*(.66+rand()*.44),pigment(color,.8+rand()*.4,.26+rand()*.55))
  }
  return
 }
 if(i===4)return
 if(i===6||i===7){
  const stars=i===6?[[44,27,10],[16,39,5],[-8,33,8],[54,48,4]]:[[46,26,6],[24,32,4],[5,36,3]]
  dust(c,rand,color,23,36,55,14,54)
  for(const [x,y,r] of stars){
   if(i===6){
    c.save();c.translate(x,y);c.scale(r,r);c.rotate(.35)
    path(c,'M0 -1L.24 -.31L.98 -.28L.38 .14L.6 .86L0 .42L-.6 .86L-.38 .14L-.98 -.28L-.24 -.31Z',color,'#fff3cc',.09)
    c.restore()
   }else oval(c,x,y,r,r,color,'#fff3ed')
   glint(c,x-r*.22,y-r*.27,r*.58,'#fff9e7')
  }
 }
 c.save()
 // Keep pigment above the lash line, leaving the sclera and iris clear.
 c.clip(new Path2D('M-65 9Q-41 -29 14 -21Q40 -19 58 -12L87 -18V-43H-75Z'))
 if(i===3){
  powder(c,25,-21,61,23,color,.9,-.17)
  powder(c,41,-14,40,18,'#201321',.88,-.25)
  powder(c,-20,-22,38,12,'#ffcba8',.52)
 }else{
  powder(c,10,-22,70,19,color,i===2?.35:.75,-.08)
  powder(c,35,-19,43,15,pigmentHex(color,.65),.44,-.18)
 }
 if([1,6,7].includes(i)){
  powder(c,-11,-24,36,9,'#fff1c8',.56)
  dust(c,rand,color,0,-25,54,10,140)
  glint(c,-10,-26,4,'#fff6df')
 }
 c.restore()
 if([2,3,7].includes(i)){
  const length=i===2?83:72
  path(c,`M-50 -4Q-4 -35 40 -18Q61 -15 ${length} -32Q66 -8 39 -10Q0 -30 -50 -4Z`,pigment(color,i===3?.48:.93),null)
  path(c,`M-44 -4Q0 -31 40 -14Q58 -12 ${length} -32Q59 -8 40 -11Q0 -27 -44 -4Z`,'#201320',null)
  if(i===7)path(c,'M-41 -22Q-3 -42 35 -30Q54 -26 76 -40',null,'#ffce87',1.8)
 }
 if(i===3)powder(c,27,17,37,6,color,.51,-.14)
 if(i===1||i===6)glint(c,-52,8,6,color)
}
function pigmentHex(color,amount){
 return '#'+rgbOf(color).map(v=>Math.round(v*amount).toString(16).padStart(2,'0')).join('')
}
const cosmeticCanvas=surface(560,560)
function paintCosmetics(target,f,k){
 // Default brows are a separate preset too, never baked into the skin.
 const natural=k===16&&outfit[k][0]<0
 const index=natural?[0,2,5,0,6,5,2][hero]:outfit[k][0]
 if(index<0)return
 const strength=natural?100:outfit[k][2]
 const c=cosmeticCanvas,color=natural?
  ['#522917','#452222','#301d18','#9e4826','#2d1b19','#271618','#805337'][hero]:fabricColor(k,index)
 c.clearRect(0,0,560,560)
 for(const side of [-1,1]){
  const rand=brushRandom(537+index*17+side)
  c.save()
  c.translate(280+side*f.eye*10,220+10*f.offset)
  c.scale(side*f.eye/10,(f.mouth-f.offset)/10)
  if(k===16)browStrokes(c,index,color,rand)
  else makeup(c,index,color,rand)
  c.restore()
 }
 if(k===13&&outfit[14][0]>0){
  const layer=c.getImageData(0,0,560,560)
  shapeEyes(layer.data,f,outfit[14][0],null,true)
  c.putImageData(layer,0,0)
 }
 target.save()
 target.globalCompositeOperation='source-atop'
 target.globalAlpha=strength/100
 target.drawImage(c.canvas,0,0)
 target.restore()
}
