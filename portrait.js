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
 if(lip>0)sculptMouth(p,f,lip)
 if(brows)browBase(p,f)
 const from=skinRGB(defaults[hero]),to=skinRGB(tone())
 const dye=lip>=0&&rgbOf(fabricColor(15,lip))
 for(let a=0;a<p.length;a+=4){
  const u=Math.abs(a/4%560-280)/10,v=(Math.floor(a/2240)-220)/10
  const dx=(u-f.eye)/f.eye,dy=(v-f.offset)/(f.mouth-f.offset)
  const eye=clampUnit(2.7-4*dx*dx-24*dy*dy)
  const mouth=clampUnit(2.3-1.7*(u/f.eye)**2-23*(dy-1)**2)
  const red=clampUnit((p[a+2]-p[a+1]+(p[a]-p[a+1])*.32-3)/13)
  const lipMask=mouth*red*clampUnit((dy-.74)*15)
  const cheek=clampUnit((v+2)/7)*clampUnit((f.mouth+4-v)/9)
  const alpha=clampUnit((f.ear+cheek*2-u)/4)*clampUnit((v+16)/5)*clampUnit((f.mouth+10-v-u*.32)/5)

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
 const zoom=7/s
 portraitBounds=[320-640/zoom,eyes-605/zoom,1280/zoom,1280/zoom]
 c.clearRect(0,0,1280,1280)
 c.save()
 c.translate(640,605)
 c.scale(zoom,zoom)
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
  const side=clampUnit((u-ear+1)/4)
  const keep=Math.max(fringe,side)*clampUnit((52-v)/15)
  img.data[a]*=keep*(1-mask[a]/255)
 }
 hi.putImageData(img,0,0)
 hairLayer=haircut(hi.canvas)
 hairKey=key
 return hairLayer
}

// Width, upper lip, lower lip, corners, Cupid's bow. Sample the painted
// texture through each contour to retain the original seam and highlights.
const lipShapes=[
 [1,1,1,0,0],[.82,1.14,1.24,0,.02],[1.12,.7,.78,.055,0],
 [.94,1.33,1.12,0,.045],[1.02,.92,1.43,-.025,0],
 [1.08,1.04,1.08,.085,0],[.85,.78,.84,-.05,.01],[1.1,1.25,1.24,.035,.02]
]
function sculptMouth(p,f,index){
 const [width,upper,lower,smile,bow]=lipShapes[index]
 const src=p.slice(),cx=280,cy=220+f.mouth*10,rx=f.eye*10,ry=10*(f.mouth-f.offset)
 for(let y=Math.floor(cy-ry*.35);y<Math.min(560,cy+ry*.39);y++){
  for(let x=Math.floor(cx-rx*1.22);x<cx+rx*1.22;x++){
   const u=(x-cx)/rx,v=(y-cy)/ry
   const tEdge=clampUnit((v+.19+.12*Math.abs(u))/.075)
   const edge=clampUnit((1.21-Math.abs(u))/.26)*clampUnit((.37-v)/.12)*tEdge*tEdge*(3-2*tEdge)
   if(!edge)continue
   const t=Math.abs(u/width),seam=-.13*t*t
   const h=v<seam?upper:lower
   const curve=smile*t*t+bow*Math.exp(-t*t*70)
   const sx=x+(u/width-u)*rx*edge
   const sy=Math.min(558,y+Math.max(-.175-.1*Math.abs(u)-v,(v+curve-seam)/h+seam-v)*ry*edge)
   const j=(Math.floor(sy)*560+Math.floor(sx))*4
   const ax=sx%1,ay=sy%1
   for(let n=0;n<3;n++){
    const a=j+n
    p[4*(y*560+x)+n]=(1-ay)*(src[a]*(1-ax)+src[a+4]*ax)+ay*(src[a+2240]*(1-ax)+src[a+2244]*ax)
   }
  }
 }
}
// Fill the original brow with skin sampled from the same HD forehead,
// before the complexion pass. Keep the portrait alpha independent of makeup.
function browBase(p,f){
 const src=p.slice(),eyeY=220+f.offset*10,h=(f.mouth-f.offset)*10
 // Follow the arch from the nose bridge to each temple. Use the same
 // vertical coordinate as the repaired pixel so the lighting stays continuous.
 for(let y=0;y<eyeY-.18*h;y++){
  const v=(eyeY-y)/h
  for(let x=0;x<560;x++){
   const dx=Math.abs(x-280)/(10*f.eye)
   const arc=.51-.06*(dx-1.23)**2
   const extent=clampUnit((v-arc+.24)/.08)*clampUnit((arc+.36-v)/.11)*clampUnit((dx-.16)/.14)*clampUnit((1.94-dx)/.36)
   if(!extent)continue
   const j=4*(y*560+x)
   const center=4*(y*560+280)
   const ref=center+4*((x*37+y*17)%35-17)
   const side=1-.12*dx*dx
   const weight=extent*clampUnit((src[center]*side-src[j]+19)/30)
   for(let n=0;n<3;n++){
    const sample=(src[ref+n]+src[center-20+n]+src[center+20+n]+src[ref+12+n])/4
    p[j+n]+=(sample*side-p[j+n])*weight
   }
  }
 }
}
