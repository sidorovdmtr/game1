// Neck centres and ankle centres in each artist's original 512px row.
const models=[
 {name:'Лила'},
 {name:'Мэй',file:'mei.png',neck:104,eyes:70,waist:201,
  cuts:[[185,142,227],[425,380,463],[657,615,702],[905,862,945],[1152,1107,1191],[1392,1353,1433],
        [186,144,230],[425,381,466],[663,617,706],[903,859,945],[1152,1108,1192],[1396,1351,1436]]},
 {name:'Айя',file:'aya.png',neck:113,eyes:76,waist:206,
  cuts:[[155,79,194],[399,333,444],[650,581,694],[905,838,954],[1161,1094,1210],[1418,1350,1466],
        [139,69,186],[393,326,442],[650,581,697],[905,837,955],[1162,1092,1210],[1419,1349,1465]]}
]
for(const m of models.slice(1)){
 m.img=new Image()
 m.img.src=m.file
}
const cutCache=new Map()
function cut(m,n){
 const key=m.name+n
 if(!cutCache.has(key)){
  const c=surface(256,512)
  const [x]=m.cuts[n]
  c.drawImage(m.img,x-128,n>=6?512:0,256,512,0,0,256,512)
  cutCache.set(key,c.canvas)
 }
 return cutCache.get(key)
}
function tint(c,m,k,i,color){
 const pixels=c.getImageData(0,0,256,512),p=pixels.data
 const fabric=new Uint8Array(p.length/4)
 const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16))
 const mid=k===0?53:k===3?[198,183,97][i]:[[142,151,154],[134,163,48],[183,90,54],[150,142,149],[106,95,113]][k<3?k-1:k-6][i]
 for(let a=0;a<p.length;a+=4){
  if(!p[a+3])continue
  const x=Math.abs(a/4%256-128),y=Math.floor(a/1024)
  const r=p[a],g=p[a+1],b=p[a+2],l=.3*r+.55*g+.15*b
  if((r>g+8&&g>b+3)||Math.max(r,g,b)-Math.min(r,g,b)<9)continue
  fabric[a/4]=1
  for(let j=0;j<3;j++)p[a+j]=l<mid?rgb[j]*l/mid:rgb[j]+(255-rgb[j])*(l-mid)/(255-mid)
 }
 c.putImageData(pixels,0,0)
 return fabric
}
function piece(m,k,i,color){
 const c=surface(256,512),aya=bodyType()===2
 const n=k>=8?(k-7)*3+i:i
 const src=cut(m,n)

 if(k===0&&hero>=3){
  c.drawImage(portrait(i).canvas,0,0)
 }else if(k===0){
  const shift=0
  const boundary=i===2?(aya?'M0 113H142L146 125L180 130L195 143L222 156H256':'M0 104H140L145 118L167 119L181 127L213 143H256'):'M0 '+(m.neck+2)+'H256'
  c.translate(0,shift)
  clip(c,boundary+'V0H0Z',()=>c.drawImage(src,0,0))
 }else if(k===3){
  const start=[449,439,454][i]
  c.drawImage(src,0,start,256,512-start,0,start,256,512-start)
  if(i!==1){
   for(const x of m.cuts[i].slice(1)){
    const a=128+x-m.cuts[i][0]
    c.drawImage(src,a-10,start+4,20,5,a-10,437,20,start-436)
   }
  }
 }else{
  const y=m.neck-2
  if(k===1){
   // Follow each wrist and sleeve, excluding the original skirt or trousers.
   const edge=aya?[
    'M0 242L75 238L90 232L112 230L113 217L160 217L176 218L195 269L193 321H256',
    'M0 235L80 235L94 229L113 227L114 210L167 210L198 261L201 309L210 320H256',
    'M0 237L77 236L93 230L115 228L116 205L168 205L199 270L201 322H256'
   ][i]:[
    'M0 310H68L67 265L81 224L108 223L110 204L147 204L150 223L168 223L187 262L184 310H256',
    'M0 310H65L62 266L99 200L154 200L189 264L188 310H256',
    'M0 310H71L72 253L99 201L158 201L185 253L188 310H256'
   ][i]
   if(i===2){
    c.save()
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(141,0)
    c.lineTo(141,aya?125:117)
    c.lineTo(256,aya?135:123)
    c.lineTo(256,512)
    c.lineTo(0,512)
    c.clip()
   }
   clip(c,edge+'V'+y+'H0Z',()=>c.drawImage(src,0,0))
   if(i===2)c.restore()
  }else if(k===2){
   const d=aya?[
    'M92 209H169L182 236L194 268L191 321L214 442H12L46 295L55 238Z',
    'M101 203H163L197 262L199 311L208 442H12L35 290L67 238Z',
    'M98 203H163L193 255L197 311L208 442H15L50 307L72 245Z'
   ][i]:[
    'M108 204H147L155 220L169 226L185 268L184 305L195 442H59L72 305L71 267L83 224L105 221Z',
    'M98 198H152L188 266L187 310L194 442H60L70 306L63 267Z',
    'M99 198H157L182 251L183 310L195 442H61L73 310L74 245Z'
   ][i]
   // A narrow facing beneath the hem covers the part hidden by the open jacket.
   if(i===0){
    const y=aya?210:205
    for(let row=0;row<28;row++){
     const w=30+row*.43
     c.drawImage(src,120,y+row,20,1,128-w,y+row-6,2*w,2)
    }
   }
   clip(c,d,()=>c.drawImage(src,0,0))
  }else c.drawImage(src,0,y,256,442-y,0,y,256,442-y)
  if((k===2||k>=8)&&n!==1&&n!==4){
   const end=[449,442,454,442,442,442,442,461,451,452,462,451][n]
   if(end>442)c.drawImage(src,0,442,256,end-442,0,442,256,end-442)
  }
 }
 const fabric=color&&k!==0&&tint(c,m,k,i,color)
 paintSkin(c,k,i,color,fabric)
 return c.canvas
}
function paintHero(m,target,set){
 const n=set<0?look[2][0]:(set-7)*3+look[set][0]
 const coords=m.cuts[n]
 const c=surface(256,512)
 for(const k of [3,...(set<0?[2,1]:[set]),0,4,5,6]){
  if(k===1)tailor(c,true)
  if(k===1&&(under||fit[1]===20&&findSlot(27)<0))continue
  if(k===0)tailor(c,false)
  const [i,color,size]=look[k]
  if(i<0)continue
  if(k===3){
   const shoe=piece(m,k,i,color)
   const from=m.cuts[i]
   for(let j=1;j<=2;j++){
    const sx=128+from[j]-from[0],dx=128+coords[j]-coords[0]
    c.drawImage(shoe,sx-23,435,46,76,dx-23,435,46,76)
   }
  }else if(k===0)c.drawImage(haircut(piece(m,k,i,color)),0,0)
  else if(k<4||k>=8)c.drawImage(piece(m,k,i,color),0,0)
  else{
   const [,,w,h]=boxes[k-4][i],img=layer(k,i,color)
   const width=[11,54,30][k-4]*size/100,height=width*h/w
   for(const x of k===4?[104,152]:[k===5?128:103]){
    c.save()
    c.translate(x,m.eyes+[12,0,-22][k-4])
    if(k===6)c.rotate(-.64)
    c.drawImage(img,240-w/2,360-h/2,w,h,-width/2,k===4?-2:-height/2,width,height)
    c.restore()
   }
  }
 }
 const h=bodyType()===1?1140:1254
 target.clearRect(0,0,640,1254)
 target.drawImage(c.canvas,320-h/4,1254-h,h/2,h)
}
