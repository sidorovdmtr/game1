// Source landmarks: midpoint of the pupils, half their distance, lip seam.
const portraits=new Image()
portraits.src='portraits.png'
const landmarksHD=[
 [232,192,81,331],[661,192,84,334],[1112,192,88,337],[1557,197,84,340],
 [230,633,88,781],[668,634,88,785],[1110,633,81,781]
]
const closeup=document.querySelector('#portrait').getContext('2d')
const hatBuffer=surface(1280,1280)
let portraitBounds
const hdFace=surface(560,560)
const clampUnit=x=>Math.max(0,Math.min(1,x))
let previousFace
function detailLayer(f){
 const lip=outfit[15][0],brows=outfit[16][0]>=0
 const key=[hero,f.eye,f.mouth,f.offset,tone(),lip,outfit[15][1],brows].join('/')
 if(key===previousFace)return hdFace.canvas
 previousFace=key
 const [x,y,half,seam]=landmarksHD[hero]
 const sx=10*f.eye/half,sy=10*(f.mouth-f.offset)/(seam-y)
 const c=hdFace
 c.clearRect(0,0,560,560)
 c.drawImage(portraits,280-x*sx,220+10*f.offset-y*sy,portraits.width*sx,portraits.height*sy)
 const img=c.getImageData(0,0,560,560),p=img.data
 const from=skinRGB(defaults[hero]),to=skinRGB(tone())
 const dye=lip>=0&&rgbOf(fabricColor(15,lip))
 for(let a=0;a<p.length;a+=4){
  const u=Math.abs(a/4%560-280)/10,v=(Math.floor(a/2240)-220)/10
  const dx=(u-f.eye)/f.eye,dy=(v-f.offset)/(f.mouth-f.offset)
  const eye=clampUnit(2.7-4*dx*dx-24*dy*dy)
  const mouth=clampUnit(2.2-2*(u/(f.eye*.93))**2-44*(dy-1)**2)
  const red=clampUnit((p[a+2]-p[a+1]+(p[a]-p[a+1])*.32-3)/13)
  const lipMask=mouth*red*clampUnit((dy-.81)*20)
  let alpha=clampUnit((f.ear-u)/4)*clampUnit((v+16)/5)*clampUnit((f.mouth+10-v-u*.32)/5)
  if(brows)alpha*=clampUnit((dy+.36)*7)
  if(!alpha){p[a+3]=0;continue}
  const ink=dye&&lipMask
  const light=(p[a]*.35+p[a+1]*.5+p[a+2]*.15)
  for(let n=0;n<3;n++){
   const val=p[a+n],target=val*to[n]/from[n]
   let shade=val+(target-val)*(1-eye)*(1-lipMask*.78)
   if(ink){
    const gloss=light<128?dye[n]*light/128:dye[n]+(255-dye[n])*(light-128)/127
    shade+=(gloss-shade)*ink
   }
   p[a+n]=shade
  }
  p[a+3]=255*alpha
 }
 c.putImageData(img,0,0)
 return c.canvas
}
function drawPortrait(){
 const b=bodyType(),s=(b===1?1140:1254)/512
 const eyes=1254-(512-anchors[b].eye)*s
 const c=closeup
 portraitBounds=[320-64*s,eyes-59*s,128*s,128*s]
 c.clearRect(0,0,1280,1280)
 c.save()
 c.translate(640,590)
 c.scale(10/s,10/s)
 c.translate(-320,-eyes)
 c.imageSmoothingQuality='high'
 c.drawImage(output.canvas,0,0)
 if(hero>=3){
  // Keep the native hair detail outside the blended facial region.
  const hair=detailHair()
  c.drawImage(hair,320-128*s,1254-512*s,256*s,512*s)
 }
 decorate(c)
 if(look[11][0]>=0)wearHat(b,512*s,c)
 c.restore()
}
let hairKey,hairLayer
function detailHair(){
 const key=[hero,...outfit[0],tone()].join('/')
 if(key===hairKey)return hairLayer
 const i=look[0][0],hi=portrait(i,3)
 paintSkin(hi,0,i,look[0][1],null,3)
 const w=hi.canvas.width,h=480,img=hi.getImageData(0,0,w,h)
 const mask=faceMask(models[hero],i,3)
 const eye=models[hero].eyes,ear=faceFit().ear
 for(let a=3;a<img.data.length;a+=4){
  const u=Math.abs(Math.floor(a/4)%w-w/2)/3
  const v=Math.floor(a/4/w)/3-eye
  const fringe=clampUnit((-v-10)/8)
  const side=clampUnit((u-ear+4)/5)
  const keep=Math.max(fringe,side)*clampUnit((52-v)/15)
  img.data[a]*=keep*(1-mask[a]/255)
 }
 hi.putImageData(img,0,0)
 hairLayer=haircut(hi.canvas)
 hairKey=key
 return hairLayer
}
