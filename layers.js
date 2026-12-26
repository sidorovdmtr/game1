const atlas=new Image(), jewels=new Image()
atlas.src='looks.png'
jewels.src='gems.png'
// Atlas ankle centres at the join, measured independently for each foot.
const ankles=[[127,332],[523,726],[929,1130]]
const centers=[240,635,1035]
const boxes=[
 [[110,33,226,440],[531,35,190,420],[919,37,240,415]],
 [[5,553,403,181],[428,562,396,166],[842,553,410,178]],
 [[10,892,400,327],[425,893,400,306],[838,907,415,230]]
]
function surface(w=480,h=1254){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
function clip(ctx,d,action){
 ctx.save()
 ctx.clip(new Path2D(d))
 action()
 ctx.restore()
}
// Coordinates in the original illustration, before alignment.
const heads=[
 'M80 0H390V218H268V229H219V216H80Z',
 'M525 0H740V230H660V232H610V226H525Z',
 'M914 0H1210V248H1063L1060 230H1010V242H916Z'
]
const torsos=[
 'M0 224H196L218 219V227H269V219L311 234H440L446 370L435 406L440 431L355 512H322L297 475L294 444Q239 453 180 444L175 461L120 524L0 430Z',
 'M444 236H609V225H661V235H830L821 367L833 405L741 514L702 458L694 440Q635 447 572 440L563 458L526 513L435 405L450 363Z',
 'M818 341L920 266L956 253L983 258L1008 249V227H1062L1064 247L1094 259L1120 256L1142 263L1156 279L1170 282L1254 335V525H1142L1099 443Q1035 448 969 440L925 513L831 432L833 396L817 372Z'
]
const hands=[
 'M109 485L137 476L156 463L192 453Q214 453 202 467L182 469L207 479L208 487L196 502L164 500L132 517Z M266 481L298 467L277 465L275 456L306 453L335 476L356 487L339 514L310 500L290 505Z',
 'M497 480L538 473L568 454L593 454L599 462L574 467L600 479L592 501L562 498L533 513Z M670 478L697 466L673 462L676 453L702 454L736 476L766 487L738 515L707 499L680 504Z',
 'M895 475L938 476L975 452L998 455L999 463L974 467L1002 478L990 504L962 498L932 513Z M1066 478L1093 465L1072 463L1073 453L1095 452L1135 477L1170 488L1133 514L1103 499L1077 503Z'
]
function layer(k,i,color){
 const ctx=surface()
 const put=(d,x=240-centers[i],y=0)=>{ctx.save();ctx.translate(x,y);clip(ctx,d,()=>ctx.drawImage(atlas,0,0));ctx.restore()}
 if(k===0)put(heads[i],240-[244,636,1035][i],[4,0,0][i])
 if(k===1){
  put(torsos[i])
  put(hands[i])
 }
 if(k===2){
  // Clear the original fingers from the waistband with adjacent fabric.
  const x=centers[i]
  for(const s of [-1,1]){
   
   ctx.save();ctx.translate(240,0);ctx.scale(s,1)
   clip(ctx,`M-1 440H59L65 465L99 507L183 600V${i===2?1062:1050}H-1Z`,()=>{
    ctx.scale(s,1)
    ctx.drawImage(atlas,-x,0)
    for(let y=440;y<512;y++){
     const a=y<465?57:57+(y-465)*.91
     ctx.drawImage(atlas,x+(s<0?-24:15),y,9,1,s<0?-a:22,y,a-22,1)
    }
   })
   ctx.restore()
  }
 }
 if(k===3){
  // Keep a skin overlap behind the hem, even above the curved boot opening.
  ankles[i].forEach((x,j)=>{
   const dest=ankles[0][j]-61
   const y=i===2?1067:1042
   if(i===2)ctx.drawImage(atlas,x-61,y,122,16,dest,1042,122,26)
   ctx.drawImage(atlas,x-61,y,122,185,dest,y,122,185)
  })
 }
 if(k>=4){
  const [x,y,w,h]=boxes[k-4][i]
  ctx.drawImage(jewels,x,y,w,h,240-w/2,360-h/2,w,h)
 }
 if(k===5){
  const pixels=ctx.getImageData(0,0,480,500),p=pixels.data
  for(let a=3;a<p.length;a+=4)p[a]*=Math.pow(p[a]/255,6)
  ctx.putImageData(pixels,0,0)
 }
 if(color)recolor(ctx,k,i,color)
 return ctx.canvas
}
function recolor(ctx,k,i,c){
 const pixels=ctx.getImageData(0,0,480,1254),p=pixels.data
 const rgb=c.slice(1).match(/../g).map(v=>parseInt(v,16))
 for(let a=0;a<p.length;a+=4){
  if(!p[a+3])continue
  const x=Math.abs((a/4)%480-240),y=Math.floor(a/1920)
  const r=p[a],g=p[a+1],b=p[a+2],l=.3*r+.55*g+.15*b
  if(k===0){
   const edge=51*Math.sqrt(Math.max(0,1-((y-145)/68)**2))
   if(x<edge||y>195&&x<27)continue
  }
  if(k===1&&(y>432&&r>g&&g>b||i===2&&r>g||i===1&&y<285&&g>b+3||x<43&&y<280||i===1&&y>366&&x>135||i===0&&b<r+6))continue
  if(k===2&&i===1&&y>611&&g>b+8||k===3&&y<[1110,1054,1142][i]||k===3&&i===2&&r>g&&g>b+10)continue
  const mid=[[63,138,48],[148,143,169],[131,146,52],[162,207,80]][k]?.[i]||150
  for(let n=0;n<3;n++)p[a+n]=l<mid?rgb[n]*l/mid:rgb[n]+(255-rgb[n])*(l-mid)/(255-mid)
 }
 ctx.putImageData(pixels,0,0)
}

// Atlas crops: left, right, neck centre, neck height, hem cut, ankle centres, shoulder mask.
const collections=['dresses','suits','jumpsuits'].map(name=>{
 const img=new Image()
 img.src=name+'.png'
 return img
})
const patterns=[
 [0,440,225,222,998,122,316,'M0 224H440'],
 [444,860,649,219,998,548,741,'M444 237H614V215H683V238H860'],
 [862,1312,1070,220,998,980,1170,'M862 244H1043V217H1095V235L1140 252H1312'],
 [0,416,213,218,1050,109,306,'M0 222H187V213H240V222H416'],
 [418,823,623,218,1056,521,714,'M418 238H595V212H650V238H823'],
 [825,1254,1027,216,1050,940,1128,'M825 315L956 238L986 225H1000V211H1053V224L1107 232L1125 250L1140 260L1254 352'],
 [0,433,231,207,1004,134,334,'M0 245L120 213H355L433 309'],
 [440,848,643,207,1004,538,739,'M440 310L530 239H590L611 219V205H674V218L704 237L750 241L848 327'],
 [853,1280,1046,207,1004,960,1161,'M853 329L981 235L1001 230L1022 206H1071L1099 230L1150 246L1280 324']
]
function garment(n,color){
 const [left,right,x,y,end,,,edge]=patterns[n]
 const ctx=surface()
 ctx.save()
 ctx.translate(240-x,220)
 ctx.scale(1,830/(end-y))
 ctx.translate(0,-y)
 clip(ctx,edge+'V'+end+'H'+left+'Z',()=>ctx.drawImage(collections[Math.floor(n/3)],0,0))
 ctx.restore()
 if(color){
  const pixels=ctx.getImageData(0,0,480,1050),p=pixels.data
  const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16))
  const mid=[180,93,62,151,154,161,122,92,118][n]
  for(let a=0;a<p.length;a+=4){
   if(!p[a+3])continue
   const r=p[a],g=p[a+1],b=p[a+2],l=.3*r+.55*g+.15*b
   if((r>g+9&&g>b+5)||Math.max(r,g,b)-Math.min(r,g,b)<15)continue
   for(let j=0;j<3;j++)p[a+j]=l<mid?rgb[j]*l/mid:rgb[j]+(255-rgb[j])*(l-mid)/(255-mid)
  }
  ctx.putImageData(pixels,0,0)
 }
 return ctx.canvas
}
// Shoulder, waist, hip, calf and foot widths change independently.
const silhouettes=[
 [1,1,1,1,1,1,1,1,1,1],
 [.96,.96,.96,.92,.89,.87,.88,.91,.94,.94],
 [1,1,1,1.12,1.24,1.32,1.27,1.17,1.08,1.05]
]
const fitted=surface(640,1254)
function fit(target,source,body,pose,longDress){
 const stops=[0,190,224,312,440,580,700,860,1050,1254]
 const widths=silhouettes[body]
 const height=[1,.916,.985][body]
 const at=y=>Math.round(1254-(1254-y)*height)
 // Lateral offsets along the spine and hips, in the same order as stops.
 const offsets=[
  [0,0,0,0,0,0,0,0,0,0],
  [-43,-22,-17,-5,18,31,20,0,0,0],
  [51,27,22,10,-8,-22,-16,-7,0,0]
 ][pose]
 fitted.clearRect(0,0,640,1254)
 for(let j=1;j<stops.length;j++){
  const start=stops[j-1],end=stops[j]
  const top=at(start),bottom=at(end)
  for(let y=top;y<bottom;y++){
   const t=(y-top)/(bottom-top)
   const w=(body===2&&pose?458:480)*(widths[j-1]+(widths[j]-widths[j-1])*t)
   const x=320+offsets[j-1]+(offsets[j]-offsets[j-1])*t
   fitted.drawImage(source,0,start+(end-start)*t,480,(end-start)/(bottom-top),x-w/2,y,w,1)
  }
 }
 target.clearRect(0,0,640,1254)
 const img=fitted.canvas
 if(!pose){target.drawImage(img,0,0);return}
 // Keep the entire skirt intact. Move each shoe together with its leg.
 const knee=at(longDress?1008:pose===1?780:808)
 const split=pose===1?325:310
 target.drawImage(img,0,0,640,knee,0,0,640,knee)
 if(pose===1){
  for(const side of [1,-1]){
   const x=side===1?split:0,w=side===1?640-split:split
   const travel=longDress?48:149
   for(let y=knee;y<1254;y++){
    const t=Math.min(1,(y-knee)/(at(1110)-knee))
    const dx=-side*travel*t*(1.15-.15*t)
    target.drawImage(img,x,y,w,1,x+dx,y,w,1)
   }
  }
 }else{
  target.drawImage(img,split,knee,640-split,1254-knee,split,knee,640-split,1254-knee)
  const pivot=longDress?213:221
  target.save()
  target.translate(pivot,knee)
  target.rotate(longDress ? .38 : .34)
  target.scale(1,.86)
  const overlap=longDress?14:22
  target.drawImage(img,0,knee-overlap,split,1254-knee+overlap,-pivot,-overlap,split,1254-knee+overlap)
  target.restore()
 }
}
