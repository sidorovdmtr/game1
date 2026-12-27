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
 const key=[hero,...outfit[13],...outfit[16],...outfit[14],f.eye,f.mouth,f.offset,tone(),lip,outfit[15][1],brows].join('/')
 if(key===previousFace)return hdFace.canvas
 previousFace=key
 const [x,y,half,seam]=landmarksHD[hero]
 const sx=10*f.eye/half,sy=10*(f.mouth-f.offset)/(seam-y)
 const c=hdFace
 c.clearRect(0,0,560,560)
 c.drawImage(portraits,280-x*sx,220+10*f.offset-y*sy,portraits.width*sx,portraits.height*sy)
 const img=c.getImageData(0,0,560,560),p=img.data
 // These portraits contain a few baked-in side bangs. Borrow the
 // unobstructed temple from the opposite side before applying cosmetics.
 if([0,1,3,6].includes(hero)){
  for(let row=0;row<200;row++){
   const fade=clampUnit(((220+10*f.offset-row)/(f.mouth-f.offset)-4.5)/1.2)
   for(let x=45;x<280;x++){
    const a=4*(row*560+x),b=4*(row*560+559-x)
    const amount=fade*clampUnit((p[b]-p[a])/28)
    for(let n=0;n<3;n++)p[a+n]+=(p[b+n]-p[a+n])*amount
   }
  }
 }
 if(lip>0)sculptMouth(p,f,lip)
 if(brows)browBase(p,f)
 const from=skinRGB(defaults[hero]),to=skinRGB(tone())
 const browLight=[0,1,2].map(n=>{
  let sum=0
  for(let j=265;j<295;j++)sum+=p[(Math.round(220+10*f.offset-6*(f.mouth-f.offset))*560+j)*4+n]
  return sum/30
 })
 const dye=lip>=0&&rgbOf(fabricColor(15,lip))
 for(let a=0;a<p.length;a+=4){
  const u=Math.abs(a/4%560-280)/10,v=(Math.floor(a/2240)-220)/10
  const dx=(u-f.eye)/f.eye,dy=(v-f.offset)/(f.mouth-f.offset)
  const eye=clampUnit(2.6-4.8*dx*dx-35*dy*dy)*
   Math.max(clampUnit((42-p[a]+p[a+1])/26),clampUnit(2-12*dx*dx-47*dy*dy))
  const mouth=clampUnit(2.3-1.7*(u/f.eye)**2-23*(dy-1)**2)
  const red=clampUnit((p[a+2]-p[a+1]+(p[a]-p[a+1])*.32-3)/13)
  const lipMask=mouth*red*clampUnit((dy-.74)*15)
  const cheek=clampUnit((v+2)/7)*clampUnit((f.mouth+4-v)/9)
  const alpha=clampUnit((f.ear+cheek*2-u)/4)*clampUnit((v+22)/10)*clampUnit((f.mouth+10-v-u*.32)/5)

  if(!alpha){p[a+3]=0;continue}
  const ink=dye&&lipMask
  const light=(p[a]*.35+p[a+1]*.5+p[a+2]*.15)
  for(let n=0;n<3;n++){
   // Remove the reference portrait's swept bangs above the brows.
   const forehead=clampUnit((-dy-.5)*8)*clampUnit((u-2)/4)
   const ref=browLight[n]
   const val=p[a+n]+(ref*(1-.00065*u*u)-p[a+n])*forehead,target=val*to[n]/from[n]
   let shade=val+(target-val)*(1-eye)*(1-lipMask*.78)
   if(ink){
    const gloss=light<128?dye[n]*light/128:dye[n]+(255-dye[n])*(light-128)/127
    shade+=(gloss-shade)*ink
   }
   p[a+n]=shade
  }
  p[a+3]=255*alpha
 }
 if(outfit[14][0]>=0)shapeEyes(p,f,...outfit[14])
 c.putImageData(img,0,0)
 paintCosmetics(c,f,13)
 paintCosmetics(c,f,16)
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
 decorate(c)
 if(look[11][0]>=0)wearHat(b,512*s,c)
 c.restore()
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

// Width, upper and lower lid opening, outer corner lift, inner corner lift.
// Coordinates are relative to each pupil, mirrored for the other eye.
const eyeShapes=[
 [1,1,1,0,0], [.88,1.21,1.32,-.055,.055],
 [1.08,.88,.84,.06,-.02], [1.04,1.02,.92,.16,-.02],
 [.97,1.08,1.04,-.16,.045], [1,.69,.65,.025,.02],
 [1.06,1.22,1.22,.04,.055], [1.11,.79,.78,.19,-.045]
]
function shapeEyes(p,f,index,color,includeAlpha=false){
 const [width,upper,lower,lift,inner]=eyeShapes[index]
 const src=p.slice(),dye=color&&rgbOf(color)
 const rx=10*f.eye,ry=10*(f.mouth-f.offset),cy=220+10*f.offset
 for(let y=Math.floor(cy-.36*ry);y<cy+.42*ry;y++){
  const v=(y-cy)/ry
  for(let x=0;x<560;x++){
   const sign=x<280?-1:1,u=Math.abs(x-280)/rx-1
   const edge=clampUnit((.94-Math.abs(u))/.26)*clampUnit(((v<0?.36:.42)-Math.abs(v))/.17)
   if(!edge)continue
   const fade=edge*edge*(3-2*edge)
   const tilt=(u>0?lift:inner)*clampUnit((Math.abs(u)-.09)/.51)**1.5
   const open=v+tilt<0?upper:lower
   const dx=u+(u/width-u)*fade*clampUnit((Math.abs(u)-.18)/.32)
   const dy=v+((v+tilt)/open-v)*fade
   const sx=280+sign*(1+dx)*rx,sy=cy+dy*ry
   const j=4*(Math.floor(sy)*560+Math.floor(sx)),a=4*(560*y+x)
   const ax=sx%1,ay=sy%1
   for(let n=0;n<(includeAlpha?4:3);n++){
    const t=j+n
    p[a+n]=(1-ay)*(src[t]*(1-ax)+src[t+4]*ax)+ay*(src[t+2240]*(1-ax)+src[t+2244]*ax)
   }
   if(!dye)continue
   // Keep the pupil, limbal ring and reflected highlights from the artwork.
   const radius=Math.hypot(dx/.275,(dy+.012)/.155)
   const light=.32*p[a]+.54*p[a+1]+.14*p[a+2]
   const ink=clampUnit((1-radius)*10)*clampUnit((radius-.31)*7)*clampUnit((light-12)/32)*clampUnit((215-light)/50)
   for(let n=0;n<3;n++){
    const shade=light<102?dye[n]*light/102:dye[n]+(255-dye[n])*(light-102)/153
    p[a+n]+=(shade-p[a+n])*ink
   }
  }
 }
}
