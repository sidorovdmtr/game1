// Each transparent wig has its own centre, eye line and local scale.
const wigs=['hair-a.png','hair-b.png'].map(file=>{
 const img=new Image()
 img.src=file
 return img
})
const cutsHD=[
 [0,0,622,588,335,273,.206,.198],
 [630,0,624,624,948,365,.225,.161],
 [0,589,621,665,254,918,.194,.184],
 [630,630,624,624,948,919,.195,.186],
 [0,0,624,631,318,202,.218,.193],
 [625,0,629,626,942,233,.218,.211],
 [0,632,624,622,340,936,.203,.186],
 [625,627,629,627,944,857,.221,.209]
]
const roots=['#87452b','#72412d','#43252a','#b45125','#372429','#382328','#c48a51']
const hairCache=new Map()
function wig(index,color){
 const key=index+color
 if(hairCache.has(key))return hairCache.get(key)
 const [x,y,w,h,cx,cy,sx,sy]=cutsHD[index]
 const c=surface(w,h)
 c.drawImage(wigs[index>>2],x,y,w,h,0,0,w,h)
 const img=c.getImageData(0,0,w,h),p=img.data,rgb=rgbOf(color)
 for(let j=0;j<p.length;j+=4){
  if(!p[j+3])continue
  const u=Math.abs((j/4%w+x-cx)*sx),v=(Math.floor(j/4/w)+y-cy)*sy
  const l=.34*p[j]+.54*p[j+1]+.12*p[j+2]
  // Keep the shadows at the roots and the narrow specular highlights.
  for(let n=0;n<3;n++)p[j+n]=l<102?rgb[n]*Math.pow(l/102,.9):rgb[n]+(255-rgb[n])*Math.pow((l-102)/153,1.42)
  const temple=21*Math.sqrt(Math.max(0,1-(Math.max(0,-v-5)/15)**2))-Math.max(0,v-6)**2*.022
  if(v<28&&v>-20)p[j+3]*=clampUnit((u-temple+2)/2.7)
 }
 c.putImageData(img,0,0)
 if(hairCache.size>=16)hairCache.delete(hairCache.keys().next().value)
 hairCache.set(key,c.canvas)
 return c.canvas
}
function drawHead(c,a,f){
 const [i,choice]=outfit[0],color=choice||roots[hero]
 const [x,y,w,h,cx,cy,sx,sy]=cutsHD[i]
 const s=f.ear/23,dy=f.mouth+9
 c.save()
 c.translate(0,a.eye)
 const nw=[10,11,13][bodyType()]
 const rgb=skinRGB(tone())
 const skin=factor=>'rgb('+rgb.map(v=>v*factor).join(',')+')'
 const end=a.neck-a.eye
 const neck=c.createLinearGradient(0,dy-5,0,end+9)
 neck.addColorStop(0,skin(.63));neck.addColorStop(.4,skin(.91))
 neck.addColorStop(.61,skin(.94))
 neck.addColorStop(.86,'rgba('+rgb.join(',')+',0)')
 // Interior shadow behind the jaw where the loose locks fall over the neck.
 if([0,2,3,4,7].includes(i)){
  c.save()
  c.scale(s,1)
  const back=satin(c,color,31)
  const depth=i===3?end+4:end+1
  const inner=(nw-1)/s
  for(const sign of i===2?[1]:[-1,1]){
   c.save()
   c.scale(sign,1)
   const d=`M${inner} 5H26L23 ${depth-3}Q18 ${depth+2} ${inner} ${depth-2}Z`
   path(c,d,back,null)
   path(c,d,'#210f2199',null)
   c.restore()
  }
  c.restore()
 }
 path(c,`M-${nw} 17H${nw}Q${nw-2} ${end} ${nw+3} ${end+9}H-${nw+3}Q-${nw-2} ${end} -${nw} 17Z`,neck,null)
 c.save()
 c.scale(s,1)
 oval(c,0,-8,28,28,color)
 for(const side of [-1,1])oval(c,side*23,6,3.8,7.5,skin(.86))
 const face=c.createRadialGradient(0,0,9,0,1,33)
 face.addColorStop(0,skin(1.05));face.addColorStop(.7,skin(1));face.addColorStop(1,skin(.76))
 const jaw=path(c,`M-24 -6C-24 -43 24 -43 24 -6Q24 12 16 ${dy-8}Q5 ${dy+1} 0 ${dy}Q-5 ${dy+1} -16 ${dy-8}Q-24 12 -24 -6Z`,face,null)
 c.clip(jaw)
 c.scale(1/s,1)
 c.drawImage(detailLayer(f),-28,-22,56,56)
 c.restore()
 c.scale(s,s*.8+.2)
 c.drawImage(wig(i,color),(x-cx)*sx,(y-cy)*sy,w*sx,h*sy)
 c.restore()
}
