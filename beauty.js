const extras=new Image()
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
function paintSkin(c,k,i,color,fabric){
 const {width:w,height:h}=c.canvas,small=w===256,base=bodyType()
 if(tone()===defaults[base])return
 const from=skinRGB(defaults[base]),to=skinRGB(tone())
 const image=c.getImageData(0,0,w,h),p=image.data
 for(let a=0;a<p.length;a+=4){
  if(!p[a+3]||fabric?.[a/4])continue
  const r=p[a],g=p[a+1],b=p[a+2]
  const y=Math.floor(a/4/w)
  const warmth=Math.min(1,Math.max(0,(r-g-2)/11),Math.max(0,(g-b+6)/10))
  if(k===3&&y>(small?[464,444,474]:[1110,1054,1142])[i])continue
  const weight=warmth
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
// Local coordinates are fractions of the hat illustration. The front edge
// separates the underside behind the hair from the visible brim.
const hats=[
 {width:190,edge:.79,opening:.32,front:'M0 0H1V1H.84Q.78 .58 .16 .98H0Z'},
 {width:267,edge:.68,opening:.29,front:'M0 0H1V.72Q.98 .54 .808 .613L.84 .8L.727 .974L.707 .66L.64 .68L.636 .87L.57 .776L.502 .844L.517 .696C.26 .66 .085 .47 0 .71Z'},
 {width:171,edge:.84,opening:.42,front:'M0 0H1V1H0Z'}
]
// Calibrated to the eight silhouettes, independent of hair colour.
const volume=[1.09,1,1.04,1.02,1.08,1.12,1.06,1.04]
function wearHat(base,height,output){
 const [i,color,size]=look[11],style=look[0][0]
 const hat=hats[i],img=extra(11,i,color)
 const eyes=1254-height+(base?models[hero].eyes*height/512:143)
 const fit=faceFit().ear/23*volume[style]
 // Keep the opening fitted even at the ends of the accessory slider.
 const w=hat.width*fit*(1+(size-100)*.004)
 const h=w*img.height/img.width
 const top=eyes-[43,61,36][i]*fit-h*hat.edge
 const left=320-w/2
 const zoomed=output===closeup
 const buffer=zoomed?hatBuffer:staging
 const bounds=zoomed?portraitBounds:[0,0,640,1254]
 buffer.clearRect(0,0,buffer.canvas.width,buffer.canvas.height)
 buffer.drawImage(output.canvas,0,0)
 output.clearRect(...bounds)
 const scale=zoomed?1:1254/(1254+Math.max(0,6-top))
 output.save()
 output.translate(320,1254)
 output.scale(scale,scale)
 output.translate(-320,-1254)
 output.drawImage(img,left,top,w,h)
 output.save()
 output.translate(left,top)
 output.scale(w,h)
 // Tuck the bun or crown inside the opening, releasing curls at the temples.
 const a=hat.opening,b=hat.edge,drop=style===5?.73:.51
 const mask=new Path2D(`M.3 .42H.7 L${.5+a} ${b-.05}
 C${.5+a} ${b+.12} ${.5+a+.21} ${b+.19} ${.5+a+.18} ${b+.29}
 Q1.16 ${b+.39} 1.5 ${b+drop}
 H4V15H-3V${b+drop}H-.5
 Q-.16 ${b+.39} ${.5-a-.18} ${b+.29}
 C${.5-a-.21} ${b+.19} ${.5-a} ${b+.12} ${.5-a} ${b-.05}Z`)
 output.clip(mask)
 output.drawImage(buffer.canvas,(bounds[0]-left)/w,(bounds[1]-top)/h,bounds[2]/w,bounds[3]/h)
 output.restore()
 const front=surface(img.width,img.height)
 front.scale(img.width,img.height)
 front.clip(new Path2D(hat.front))
 front.drawImage(img,0,0,1,1)
 output.shadowColor='rgba(55,20,34,.38)'
 output.shadowBlur=8
 output.shadowOffsetY=6
 output.drawImage(front.canvas,left,top,w,h)
 const styleId=outfit[11][0]
 if(styleId>=3){
  output.shadowBlur=1;output.shadowOffsetY=1
  const count=[1,4,1,11,6][styleId-3]
  for(let j=0;j<count;j++){
   const t=count===1?.5:j/(count-1)
   jewel(output,left+w*(.32+.36*t),top+h*(.47+.16*(t-.5)**2),count===1?19:8,styleId===5?"#fff1c7":"#ffe7ee",styleId)
  }
 }
 output.restore()
 return scale
}
function finishLook(){
 const base=bodyType(),height=base===1?1140:1254
 if(look[11][0]>=0)wearHat(base,height,output)
}
