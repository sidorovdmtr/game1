const faces=new Image(),extras=new Image()
faces.src='faces.png'
extras.src='extras.png'
const defaults=[31,23,76,15,46,73,25]
for(const [row,name,base] of [[0,'Руби',1],[1,'Мира',2],[2,'Зои',2],[3,'Софи',1]]){
 models.push({...models[base],name,base,row})
}
const bodyType=()=>models[hero].base??hero
const tone=()=>look[7][0]
const rgbOf=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16))
const skinStops=[[255,218,196],[244,175,131],[195,119,78],[130,69,44],[83,44,32]]
function skinRGB(value){
 const t=value/25,j=Math.min(3,Math.floor(t))
 return skinStops[j].map((v,n)=>v+(skinStops[j+1][n]-v)*(t-j))
}
// Hairline and jaw paths are in the original head coordinates.
const outlines=[
 ['M190 117Q236 125 221 82Q277 74 288 121L293 162L264 201L265 236H213V201L190 170Z',
 'M189 151Q207 86 240 92Q270 81 291 145L283 185L265 202V236H214V202L190 172Z',
 'M188 141Q207 87 234 89Q269 76 287 140L289 174L265 201V235H214V201L188 177Z'],
 ['M103 69L120 56L125 43Q146 42 152 67L148 90L139 96V109H116V96L103 84Z',
 'M103 66Q127 29 153 65L149 87L139 96V110H116V96L104 86Z',
 'M103 66Q125 20 153 65L149 87L139 96V110H116V96L104 86Z'],
 ['M98 66Q127 20 156 68L152 94L142 105V119H113V105L99 89Z',
 'M99 70Q128 29 157 70L155 92L142 106V118H113V104L99 90Z',
 'M100 70Q125 19 156 69L155 92L142 106V118H113V104L99 91Z']
]
function portrait(i){
 const row=models[hero].row,c=surface(256,512)
 const x=[[215,548,865],[216,548,866],[214,548,866],[216,548,866]][row][i]
 const y=[217,568,924,1278][row]
 const s=bodyType()===2?.342:.307
 const left=[0,386,730][i],right=[385,730,1086][i]
 const top=[0,356,722,1068][row],bottom=[355,710,1064,1448][row]
 c.save()
 c.translate(128,models[hero].eyes)
 c.scale(s,s)
 c.drawImage(faces,left,top,right-left,bottom-top,left-x,top-y,right-left,bottom-top)
 c.restore()
 return c
}
function faceMask(m,i){
 const c=surface(m?256:480,m?160:255)
 let path
 if(hero<3)path=outlines[hero][i]
 else{
  c.translate(128,m.eyes)
  const scale=m.base===2?.342:.307
  c.scale(scale,scale)
  const hairline=[
   'M-76 8L-70 -32Q-14 -34 -27 -88Q54 -98 76 8',
   'M-76 8Q-45 -96 0 -78Q51 -92 76 8'
  ]
  path=hairline[i===0&&(hero===3||hero===6)?0:1]+' L85 33 L67 58 L39 91 L39 145 H-39 V91 L-70 57 L-85 30Z'
 }
 c.fill(new Path2D(path))
 return c.getImageData(0,0,c.canvas.width,c.canvas.height).data
}
function paintSkin(c,k,i,hair,fabric){
 const small=c.canvas.width===256,m=small?models[hero]:null
 const head=k===0
 const w=c.canvas.width,h=head?(small?160:255):c.canvas.height
 const mask=head?faceMask(m,i):null
 const base=head?hero:bodyType()
 const from=skinRGB(defaults[base]),to=skinRGB(tone())
 const dye=hair&&rgbOf(hair)
 if(!dye&&tone()===defaults[base])return
 const image=c.getImageData(0,0,w,h),p=image.data
 const mid=hero>=3?[91,43,37,156][hero-3]:hero===0?[65,141,49][i]:hero===2?40:65
 for(let a=0;a<p.length;a+=4){
  if(!p[a+3]||fabric?.[a/4])continue
  const r=p[a],g=p[a+1],b=p[a+2]
  const y=Math.floor(a/4/w),x=Math.abs(a/4%w-w/2)
  const dy=(y-(m?m.eyes:143))/(small?1:2.1),dx=x/(small?1:2.1)
  const feature=head&&((dy>-11&&dy<5&&dx>4&&dx<22)||(dy>12&&dy<23&&dx<12))
  const warmth=Math.min(1,Math.max(0,(r-g-2)/11),Math.max(0,(g-b+6)/10))
  if(head&&!mask[a+3]){
   if(dye){
    const l=.3*r+.55*g+.15*b
    for(let n=0;n<3;n++)p[a+n]=l<mid?dye[n]*l/mid:dye[n]+(255-dye[n])*(l-mid)/(255-mid)
   }
   continue
  }
  if(tone()===defaults[base])continue
  if(k===3&&y>(small?[464,444,474]:[1110,1054,1142])[i])continue
  const weight=head?(feature?Math.min(1,Math.max(0,(r-75)/90))*Math.max(0,Math.min(1,(r-g)/45))*.72:1):warmth
  if(!weight)continue
  // Map luminance continuously, retaining facial features and shadows.
  const level=.35*r+.5*g+.15*b
  const ref=.35*from[0]+.5*from[1]+.15*from[2]
  const amount=weight*Math.min(1,Math.abs(tone()-defaults[base])/27)
  for(let n=0;n<3;n++){
   const v=p[a+n]
   const mapped=level<ref?to[n]*Math.pow(level/ref,.86):to[n]+(255-to[n])*(level-ref)/(255-ref)*.45
   p[a+n]=v+(mapped-v)*amount
  }
 }
 c.putImageData(image,0,0)
}
const extraBoxes=[
 [[10,73,474,328],[485,64,580,382],[1096,52,401,372]],
 [[22,506,464,454],[528,484,484,486],[1070,483,440,499]]
]
function extra(k,i,color){
 const box=extraBoxes[k-11][i],c=surface(box[2],box[3])
 c.drawImage(extras,...box,0,0,box[2],box[3])
 if(color){
  const rgb=rgbOf(color),pixels=c.getImageData(0,0,...box.slice(2)),p=pixels.data
  for(let a=0;a<p.length;a+=4){
   const l=(p[a]+p[a+1]+p[a+2])/3
   for(let j=0;j<3;j++)p[a+j]=l<145?rgb[j]*l/145:rgb[j]+(255-rgb[j])*(l-145)/110
  }
  c.putImageData(pixels,0,0)
 }
 return c.canvas
}
const staging=surface(640,1254)
function finishLook(){
 const base=bodyType(),height=base===1?1140:1254
 for(const k of [11,12]){
  const [i,color,size]=look[k]
  if(i<0)continue
  const img=extra(k,i,color)
  const width=(k===11?[203,256,178][i]:143)*size/100
  const h=width*img.height/img.width
  const x=k===11?320:[497,472,505][base]
  const y=k===11?1254-height+([143,70,76][base]*(base?height/512:1))-39:[415,1254-height+height*.55,685][base]
  if(k===11){
   const top=y-h*.9
   const margin=Math.max(0,6-top)
   staging.clearRect(0,0,640,1254)
   staging.drawImage(output.canvas,0,0)
   output.clearRect(0,0,640,1254)
   const scale=1254/(1254+margin)
   output.save()
   output.translate(320,1254)
   output.scale(scale,scale)
   output.translate(-320,-1254)
   output.drawImage(staging.canvas,0,0)
   output.drawImage(img,x-width/2,top,width,h)
   output.restore()
  }else output.drawImage(img,x-width/2,y,width,h)
 }
}
