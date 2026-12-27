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
// The atlas is a source of individual features only. No complete face is
// ever drawn underneath them. Coordinates use eye spacing and lip height.
const faceParts=['skin','eyes','lips']
const featureBuffer=surface(560,560)
let baseKey,portraitParts,previousFace
function splitPortrait(f){
 const key=hero+':'+tone()
 if(key===baseKey)return portraitParts
 const [x,y,half,seam]=landmarksHD[hero]
 const sx=10*f.eye/half,sy=10*(f.mouth-f.offset)/(seam-y)
 const c=featureBuffer
 c.clearRect(0,0,560,560)
 c.drawImage(portraits,280-x*sx,220+10*f.offset-y*sy,portraits.width*sx,portraits.height*sy)
 const source=c.getImageData(0,0,560,560).data
 const layers=Object.fromEntries(faceParts.map(name=>[name,c.createImageData(560,560)]))
 const from=skinRGB(defaults[hero]),to=skinRGB(tone())
 // Calibrate diffuse skin from clear areas between the facial features.
 function swatch(dx,dy){
  const center=4*(Math.round(220+10*(f.offset+dy*(f.mouth-f.offset)))*560+Math.round(280+10*dx*f.eye))
  return from.map((v,n)=>{
   let sum=0
   for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++)sum+=source[center+2240*j+4*k+n]
   return sum/121*to[n]/v
  })
 }
 const forehead=swatch(0,-.55),cheeks=swatch(.86,.5),chin=swatch(.63,1.26)
 const rand=brushRandom(673+hero)
 for(let a=0;a<source.length;a+=4){
  const u=Math.abs(a/4%560-280)/10,v=(Math.floor(a/2240)-220)/10
  const dx=u/f.eye,dy=(v-f.offset)/(f.mouth-f.offset)
  const edge=clampUnit((f.ear+2-u)/5)*clampUnit((v+22)/10)*clampUnit((f.mouth+10-v-u*.32)/5)
  if(!edge)continue
  // The foundation contains only skin shading and fine grain.
  const contour=1-.12*(u/f.ear)**2-.045*((v-3)/26)**2
  const blush=clampUnit(1-((u-13)/12)**2-((v-9)/9)**2)
  const grain=(rand()-.5)*5
  const skin=layers.skin.data
  for(let n=0;n<3;n++){
   const lower=clampUnit((dy-.36)*1.12)
   const light=forehead[n]+(chin[n]-forehead[n])*lower
   skin[a+n]=light*contour+(cheeks[n]-light)*blush+grain
  }
  skin[a+3]=255*edge

  const eyeX=dx-1
  // Feather the perimeter of each feature. The upper lid stops below
  // the original eyebrow and the lip contour stops below the nostrils.
  const lid=.31-.21*Math.max(0,-eyeX)**2-.03*eyeX*eyeX
  const eye=clampUnit((.96-Math.abs(eyeX))/.34)*
   clampUnit((dy+lid)/.093)*clampUnit((.46-dy-eyeX**2*.29)/.26)
  const lip=clampUnit((1.12-dx)/.29)*clampUnit((dy-.819+.16*dx)/.078)*clampUnit((1.38-dy-.29*dx*dx)/.126)
  if(!eye&&!lip)continue
  const r=source[a],g=source[a+1],b=source[a+2]
  const iris=clampUnit(2.6-4.8*eyeX*eyeX-35*dy*dy)*
   Math.max(clampUnit((42-r+g)/26),clampUnit(2-12*eyeX*eyeX-47*dy*dy))
  const red=clampUnit((b-g+(r-g)*.32-3)/13)
  const lipColor=clampUnit(2.3-1.7*dx*dx-23*(dy-1)**2)*red*clampUnit((dy-.74)*15)
  // Only lash and iris pixels reach full opacity at the upper edge.
  // Fade surrounding eyelid skin into the foundation along an oval.
  const dark=clampUnit((forehead[0]*.78-r*to[0]/from[0])/45)
  const oval=clampUnit(1.7-2.4*eyeX*eyeX-14*dy*dy)
  const eyeInk=Math.max(iris,dark,oval)
  for(let n=0;n<3;n++){
   const val=source[a+n],target=val*to[n]/from[n]
   if(eye)layers.eyes.data[a+n]=target+(val-target)*iris
   if(lip)layers.lips.data[a+n]=target+(val-target)*lipColor*.78
  }
  layers.eyes.data[a+3]=255*eye*eyeInk
  layers.lips.data[a+3]=255*lip
 }
 portraitParts=layers
 baseKey=key
 return layers
}
function copyFeature(layer){
 return new ImageData(layer.data.slice(),layer.width,layer.height)
}
function lipLayer(layer,f){
 const [index]=outfit[15]
 if(index<0)return layer
 const painted=copyFeature(layer),p=painted.data,dye=rgbOf(fabricColor(15,index))
 for(let a=0;a<p.length;a+=4){
  if(!p[a+3])continue
  const dx=Math.abs(a/4%560-280)/(10*f.eye)
  const dy=(Math.floor(a/2240)-220-10*f.offset)/(10*(f.mouth-f.offset))
  const red=clampUnit((p[a+2]-p[a+1]+(p[a]-p[a+1])*.32-3)/13)
  const ink=clampUnit(2.3-1.7*dx*dx-23*(dy-1)**2)*red*clampUnit((dy-.74)*15)
  const light=p[a]*.35+p[a+1]*.5+p[a+2]*.15
  for(let n=0;n<3;n++){
   const gloss=light<128?dye[n]*light/128:dye[n]+(255-dye[n])*(light-128)/127
   p[a+n]+=(gloss-p[a+n])*ink
  }
 }
 if(index>0)sculptMouth(p,f,index)
 return painted
}
function eyeLayer(layer,f){
 const [index,color]=outfit[14]
 if(index<0)return layer
 const painted=copyFeature(layer)
 shapeEyes(painted.data,f,index,color,true)
 return painted
}
function overlayFeature(c,layer){
 featureBuffer.putImageData(layer,0,0)
 c.drawImage(featureBuffer.canvas,0,0)
}
function detailLayer(f){
 const key=[hero,tone(),...outfit[NOSE],...outfit[13],...outfit[14],...outfit[15],...outfit[16]].join('/')
 if(key===previousFace)return hdFace.canvas
 const {skin,eyes,lips}=splitPortrait(f)
 const c=hdFace
 c.putImageData(skin,0,0)
 c.save()
 c.globalCompositeOperation='source-atop'
 overlayFeature(c,eyeLayer(eyes,f))
 drawNose(c,f)
 overlayFeature(c,lipLayer(lips,f))
 c.restore()
 paintCosmetics(c,f,13)
 paintCosmetics(c,f,16)
 previousFace=key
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
   for(let n=0;n<4;n++){
    const a=j+n
    p[4*(y*560+x)+n]=(1-ay)*(src[a]*(1-ax)+src[a+4]*ax)+ay*(src[a+2240]*(1-ax)+src[a+2244]*ax)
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

// Nose artwork is a relief map: apply its shadows and specular highlights
// directly to the current complexion. The surrounding peach matte is neutral.
const noses=new Image()
noses.src='noses.png'
const noseBrush=surface(320,240)
const noseProfiles=[
 // Centre x, nostril y, width relative to eye spacing, nostril height.
 [222,349,1.71,.676],[666,333,1.57,.607],
 [1109,350,1.86,.697],[1554,348,1.48,.67],
 [222,789,1.68,.65],[666,789,1.75,.69],
 [1109,777,1.46,.605],[1554,774,1.69,.66]
]
function drawNose(c,f){
 const [index,,size]=outfit[NOSE]
 const [cx,cy,width,level]=noseProfiles[index]
 const h=10*(f.mouth-f.offset),scale=size/100
 const w=Math.round(f.eye*10*width*scale)
 const top=220+10*f.offset
 const bottom=top+Math.round(h*.816)
 const left=280-Math.floor(w/2)
 const height=bottom-top
 const span=cy-(index<4?0:444)
 const vertical=h*(level+.08*(scale-1))/span
 const brush=noseBrush
 brush.clearRect(0,0,w,height)
 brush.drawImage(noses,cx-217,cy-span,434,index<4?442:443,0,0,w,(index<4?442:443)*vertical)
 const relief=brush.getImageData(0,0,w,height).data
 const img=c.getImageData(left,top,w,height),p=img.data
 for(let y=0;y<height;y++){
  const t=y/h
  const end=clampUnit((height-1-y)/(h*.1))
  const fade=clampUnit(t/.25)*end
  for(let x=0;x<w;x++){
   const u=Math.abs(x/w-.5)*2
   const j=4*(y*w+x)
   const mask=fade*clampUnit((1-u)/.21)*clampUnit((.29+t*1.25-u)/.22)*relief[j+3]/255
   if(!mask)continue
   const light=(relief[j]*.25+relief[j+1]*.6+relief[j+2]*.15-203)
   const shadow=Math.min(1,Math.max(0,-light/160))
   const shine=clampUnit(light/49)
   for(let n=0;n<3;n++){
    const value=p[j+n]
    const lit=value*(1-shadow*[.91,1.14,1.2][n])+(255-value)*shine*(.4+.55*shine)
    p[j+n]+=(lit-value)*mask
   }
  }
 }
 c.putImageData(img,left,top)
}
