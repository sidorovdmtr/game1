// The original atlases have three poses per layer. Resolve each design
// to its underlying illustration without changing the saved selection.
let outfit,fit,under
const baseHair=[0,1,2,0,2,2,2,0],baseHat=[0,1,2,0,1,2,0,1]
function compose(fitting=false){
 outfit=look
 under=fitting
 fit=Array.from({length:4},(_,j)=>findSlot(j))
 const set=activeSet()
 const draft=look.map(v=>v.slice())
 for(let j=0;j<4;j++){
  const k=fit[j],i=look[k][0]
  if(k===j&&i<3)continue
  const base=j===0?baseHair[i]:j===1?(k===22||k===1&&i===4?1:0):j===2?(k===31||k===2&&i===3?2:1):0
  draft[j]=[base,j===0?look[k][1]:fabricColor(k,i),100]
 }
 const jacket=findSlot(27)
 const upper=jacket>=0?jacket:fit[1]
 if(upper!==1||look[1][0]>2){
  const j=look[upper][0]
  draft[1]=[[1,1,1,0,2,2,0,0,0,2][upper-20]??(j===4?1:j===7?2:0),fabricColor(upper,j),100]
 }
 if(set>=0&&look[set][0]>=3){
  const i=look[set][0]
  draft[set]=[[0,1,2,1,0][i-3],fabricColor(set,i),100]
 }
 if(fitting){
  if(set>=0)draft[set][0]=-1
  draft[1]=[1,null,100];draft[2]=[1,null,100]
 }
 for(const k of [4,5,6,12])if(draft[k][0]>=3)draft[k][0]=-1
 if(draft[11][0]>=3){
  const i=draft[11][0]
  draft[11]=[baseHat[i],fabricColor(11,i),draft[11][2]]
 }
 look=draft
 try{
  drawBase()
  decorate()
  finishLook()
 }finally{look=outfit}
}
const cards=new Map()
function preview(k,i){
 const key=JSON.stringify([hero,k,i,look.map((v,j)=>j===k&&v[0]!==i?null:v)])
 if(cards.has(key))return cards.get(key)
 const saved=look,c=surface(180,160)
 look=saved.map(v=>v.slice())
 try{
  const color=look[k][0]===i?look[k][1]:null
  select(k,i);look[k][1]=color
  if(k===0||k===6)look[11][0]=-1
  if([1,2].includes(slot(k))||isSet(k)||k===19)for(const j of [27,28,29])look[j][0]=-1
  if(k===13||k===14||k===16)look[5][0]=-1
  if(k===17)select(3,0)
  compose(k===18||k===19)
  const [x,y,w]=frame(k)
  const h=bodyType()===1?1140:1254,s=h/512
  c.drawImage(output.canvas,320+(x-w/2)*s,1254-h+(y-w/2)*s,w*s,w*s,10,0,160,160)
 }finally{look=saved}
 cards.set(key,c.canvas)
 if(cards.size>48)cards.delete(cards.keys().next().value)
 return c.canvas
}
function frame(k){
 const a=anchors[bodyType()]
 if(k===4)return [-24,a.eye+13,56]
 if(k===6)return [-27,a.eye-18,62]
 if(k===13||k===14||k===16||k===5)return [0,a.eye,85]
 if(k===15)return [0,a.eye+16,46]
 if(k===18||k===43)return [0,a.waist+19,155]
 if(k===19||k===39||k===40)return [0,a.neck+31,115]
 if(k===42||k===44)return [...a.wrist,58]
 if(k===11||k===41)return [0,a.eye-3,172]
 if(k===12)return [69,[218,283,303][bodyType()],108]
 if(k===17||slot(k)===3)return [0,442,168]
 if(slot(k)===1)return [0,a.waist-32,210]
 if(slot(k)===2)return [0,313,282]
 if(isSet(k)||slot(k)===27)return [0,270,380]
 return [0,a.eye,147]
}
const anchors=[
 {eye:58,neck:91,waist:182,half:27,hip:51,foot:42,wrist:[-46,188]},
 {eye:70,neck:104,waist:201,half:31,hip:55,foot:42,wrist:[-67,260]},
 {eye:76,neck:113,waist:210,half:44,hip:70,foot:56,wrist:[-51,217]}
]
function haircut(img){
 const i=outfit[0][0]
 if(i<3)return img
 const c=surface(img.width,img.height),s=img.height/512
 c.translate(img.width/2,0);c.scale(s,s)
 const eye=anchors[bodyType()].eye
 const original=()=>c.drawImage(img,-img.width/2/s,0,img.width/s,512)
 if(i===3)clip(c,`M-38 0H38V${eye+17}Q0 ${eye+43} -38 ${eye+17}Z`,original)
 else{
  if(i===5||i===6)c.scale(-1,1)
  original()
  if(i===5){
   c.scale(-1,1)
   clip(c,'M0 0H90V170H23L26 84L20 44L0 30Z',original)
  }
  if(i===4||i===7){
   c.globalCompositeOperation='source-atop'
   const g=c.createLinearGradient(0,0,0,eye+26)
   g.addColorStop(0,i===4?'#341a39bb':'#fae196a1')
   g.addColorStop(.6,'#a84b7600');g.addColorStop(1,i===4?'#f29164aa':'#df7ecfbf')
   c.fillStyle=g;c.fillRect(-90,0,180,eye+38)
   c.globalCompositeOperation="source-over"
   clip(c,`M-23 ${eye-8}Q0 ${eye-33} 23 ${eye-8}L20 ${eye+14}L11 ${eye+25}V${eye+42}H-11V${eye+25}L-20 ${eye+14}Z`,original)
  }
 }
 if(i===3)c.drawImage(img,img.width/2-13*s,(eye+18)*s,26*s,42*s,-13,eye+18,26,42)
 return c.canvas
}
function path(c,d,fill,stroke='#46223855',width=.65){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
 return p
}
function oval(c,x,y,w,h,fill,stroke){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=.9;c.stroke()}
}
function satin(c,color,w){
 const g=c.createLinearGradient(-w,0,w,0)
 const rgb=rgbOf(color)
 for(const [t,f] of [[0,.56],[.19,1],[.34,1.22],[.48,.93],[.73,1.09],[1,.54]])
  g.addColorStop(t,'rgb('+rgb.map(v=>Math.round(v*f)).join(',')+')')
 return g
}
function textile(c,d,color,i,w=65){
 const p=path(c,d,satin(c,color,w))
 c.save();c.clip(p)
 c.strokeStyle='#fff9';c.fillStyle='#fffd';c.lineWidth=.7
 c.globalAlpha=.68
 const step=[12,10,15,12,17,13,9,16][i]
 for(let x=-120;x<125;x+=step){
  if([0,5].includes(i))path(c,`M${x} 0v500`,null,'#ffffff82',i===0?1:2)
  if(i===7)path(c,`M${x*4} 0l300 500`,null,'#fff6',1.8)
  for(let y=0;y<490;y+=step){
   if(i===1||i===6)oval(c,x,y,i===1?1.6:.8,i===1?1.6:.8,'#fff')
   if(i===2||i===4){
    for(let n=0;n<5;n++)oval(c,x+2*Math.cos(n*1.257),y+2*Math.sin(n*1.257),1.4,1.5,i===2?'#fffbd9':'#ffc4e3')
    oval(c,x,y,1,1,'#eeb446')
   }
  }
 }
 if(i===3||i===5)for(let y=0;y<490;y+=step)path(c,'M-120 '+y+'h240',null,'#fffa',i===3?4:2)
 c.restore()
 path(c,d,null,'#fff7',1)
}
function tailor(c,bottomPass){
 const b=bodyType(),a=anchors[b],s=c.canvas.height/512
 c.save();c.translate(c.canvas.width/2,0);c.scale(s,s)
 const set=activeSet(),top=fit[1],low=fit[2],outer=under?-1:findSlot(27)
 const {waist:y,neck:n,half:w,hip:r}=a
 const ti=outfit[top][0],li=outfit[low][0]
 const redraw=under||set<0&&top!==22&&(top!==1||ti>=3&&ti!==4)||outer>=0
 const short=under||set<0&&(low===32||low===2&&li===5)
 const flesh=c.createLinearGradient(0,n,0,y+95)
 const rgb=skinRGB(tone())
 for(const [t,f] of [[0,1.05],[.45,.95],[.58,1.05],[.8,1],[1,.93]])
  flesh.addColorStop(t,'rgb('+rgb.map(v=>v*f).join(',')+')')
 if(bottomPass){
 if(!short&&(low===30||low===2&&li>=4))c.clearRect(-124,y-5,248,[271,293,309][b]-y+5)
 if(short){
  const end=[272,296,312][b]
  c.clearRect(-125,y-10,250,end-y+3+10)
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   const x=[23,27,34][b],leg=[21,23,28][b]
   path(c,`M0 ${y+19}L${r-4} ${y+23}Q${r+5} ${y+44} ${x+leg} ${end+3}H${x-leg}Z`,flesh)
   c.restore()
  }
 }
 if(set<0&&(under||low===30||low===32||low===2&&li>=3&&li!==3)){
  const k=under?18:low,i=Math.max(0,outfit[k][0]),color=outfit[k][0]<0?'#ead9ef':fabricColor(k,i)
  if(short){
   const h=under?31+i%3*3:51+i*4
   textile(c,`M-${w+3} ${y-3}H${w+3}Q${r+6} ${y+26} ${r} ${y+h}L6 ${y+h+3}L0 ${y+h-14}L-6 ${y+h+3}L-${r} ${y+h}Q-${r+6} ${y+26} -${w+3} ${y-3}Z`,color,i)
  }else{
   skirt(c,a,i,color)
  }
 }else if(low===31||li>=3)printOn(c,y+7,438,li)
 c.restore()
 return
 }
 if(set===8&&outfit[set][0]>=3)skirt(c,a,outfit[set][0],fabricColor(set,outfit[set][0]))
 else if(set>=0&&outfit[set][0]>=3)printOn(c,y,428,outfit[set][0])
 if(redraw){
  const bare=under||set<0&&top===20&&outer<0
  if(bare){
   c.clearRect(-125,n-3,250,y-n+3)

   path(c,`M-11 ${n-10}H11L14 ${n+6}L${w+9} ${n+15}L${w} ${y+8}H-${w}L-${w+9} ${n+15}L-14 ${n+6}Z`,flesh)
  }

  const k=under?19:outer>=0?outer:top
  const i=Math.max(0,outfit[k][0]),color=outfit[k][0]<0?'#ead9ef':fabricColor(k,i)
  const cut=k===1?[0,0,0,21,22,23,26,25][i]:k
  const shoulder=w+10,length=cut===19?y-20:cut===28?y+114+i*6:cut===29?y+48+i*3:y+5
  const hem=length>y+20?r+17:w+3
  const neck=cut===24?0:cut===21||cut===25?15:cut===19?39:cut===20?18+i*3:28
  if(bare){
   const arms=b?piece(models[hero],1,1,null):layer(1,1,null)
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    const bent=b===0||b===2&&sign===-1
    const ex=b===0?71:b===1?52:bent?89:68
    const ey=b===0?160:b===1?185:bent?188:192
    const sx=shoulder-5
    const g=c.createLinearGradient(sx-8,n+9,ex+10,ey)
    for(const [t,f] of [[0,.85],[.4,1.08],[1,.93]])g.addColorStop(t,'rgb('+rgb.map(v=>v*f).join(',')+')')
    path(c,`M${sx-11} ${n+11}Q${sx+8} ${n+6} ${ex+10} ${ey+4}L${ex-9} ${ey+6}Q${sx} ${n+27} ${sx-11} ${n+24}Z`,g)
    const edge=b===0?'M58 156L91 151V214H13V192L44 188Z':b===1?'M40 185H88V315H44V258L50 241Z':bent?'M76 183L108 193V241H12V216L56 212Z':'M57 192H106V328H64Z'
    clip(c,edge,()=>{
     c.scale(sign/s,1/s)
     c.drawImage(arms,-arms.width/2,0)
    })
    c.restore()
   }
  }
  const neckY=cut===24?n-4:n+8+(bare?i%3:0)
  const d=`M-15 ${neckY}Q0 ${neckY+neck} 15 ${neckY}L${shoulder} ${n+14}Q${shoulder+7} ${n+44} ${w} ${y-5}L${hem} ${length}Q0 ${length+6} -${hem} ${length}L-${w} ${y-5}Q-${shoulder+7} ${n+44} -${shoulder} ${n+14}Z`
  c.save()
  if(!bare){
   c.globalAlpha=cut===28||cut===29?1:.6
   if(cut!==28&&cut!==29)c.globalCompositeOperation='source-atop'
  }
  textile(c,d,color,i,hem)
  c.restore()
  if(cut===24||cut===25)path(c,`M-16 ${neckY}q16 9 32 0`,null,color,7)
  if(cut>=27||cut===23){
   path(c,`M0 ${n+25}V${length}`,null,'#fff9',2)
   for(let z=n+37;z<length;z+=16)oval(c,0,z,2.4,2.4,'#ffe5a0','#745235')
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    path(c,`M15 ${n+6}L32 ${n+17}L23 ${n+25}L30 ${n+32}L0 ${n+55}Z`,cut===29?'#fff5ec':color)
    if(cut===29)for(let f=0;f<28;f++)oval(c,19-f*.55+Math.sin(f)*3,n+10+f*1.5,8,7,'#fff7ecaa')
    c.restore()
   }
  }
  if(cut===29){
   for(let j=-hem;j<hem;j+=3)oval(c,j,length+4*Math.cos(j/hem),5,6+Math.sin(j)*2,'#fff6eddb')
  }
  if(cut===28)belt(c,a,i,'#613a3a')
 }else if((top===22||ti>=3)&&set<0||set>=0&&outfit[set][0]>=3)printOn(c,n+15,y-4,set<0?ti:outfit[set][0])
 if(!under&&outfit[43][0]>=0)belt(c,a,outfit[43][0],fabricColor(43,outfit[43][0]))
 footwear(c,a,b,set)
 c.restore()
}
function skirt(c,a,i,color){
 const w=a.half+8,y=a.waist,h=[110,171,122,214,145,185,119,235][i],r=a.hip+22+i%3*8
 textile(c,`M-${w} ${y-4}H${w}Q${r-6} ${y+52} ${r} ${y+h}Q0 ${y+h+22} -${r} ${y+h}Q-${r-6} ${y+52} -${w} ${y-4}Z`,color,i,r)
 for(let j=-4;j<=4;j++)path(c,`M${j*w/5} ${y+4}l${j*(r-w)/5-5} ${h}h9Z`,'#36133826',null)
}
function printOn(c,y,end,i){
 c.save();c.globalCompositeOperation='source-atop'
 c.beginPath();c.rect(-103,y,206,end-y);c.clip()
 c.globalAlpha=.48
 for(let x=-100;x<100;x+=13){
  if(i%3===0)path(c,`M${x} ${y}v350`,null,'#fff9',i===3?3:1)
  for(let z=y;z<end;z+=15){
   if(i%3===1)oval(c,x,z,1+i*.25,1+i*.25,'#fff')
   if(i%3===2)path(c,`M${x} ${z}l3 4 -3 4 -3 -4Z`,'#fff',null)
  }
 }
 if(i>=5)for(let z=y;z<end;z+=17)path(c,'M-100 '+z+'h200',null,'#fff8',2)
 c.restore()
}
function belt(c,a,i,color){
 const w=(a.half+4)*(outfit[43][0]>=0?outfit[43][2]/100:1),y=a.waist
 path(c,`M-${w} ${y}Q0 ${y+6} ${w} ${y}`,null,satin(c,color,w),6+i)
 oval(c,0,y+3,6+i*.5,4+i*.5,'#e7b65f','#fff6c2')
 oval(c,0,y+3,3,2,color)
}
function footwear(c,a,b,set){
 const k=fit[3],i=outfit[k][0],sock=outfit[17][0]
 if(k===3&&i<3&&sock<0)return
 const kind=k===3?[0,0,0,33,34,37,36,38][i]:k
 const color=fabricColor(k,i),bottom=look[2][0]
 const n=set<0?bottom:(set-7)*3+look[set][0]
 const feet=b?models[hero].cuts[n].slice(1).map(x=>x-models[hero].cuts[n][0]):(set<0?ankles[bottom].map(x=>(x-centers[bottom])*512/1254):patterns[n-3].slice(5,7).map(x=>(x-patterns[n-3][2])*512/1254))
 for(const x of feet){
  c.save();c.translate(x,0);c.scale(Math.sign(x),1)
  if(sock>=0){
   const y=448-[5,16,24,36,48,62,70,83][sock]
   textile(c,`M-12 458L-${11+sock} ${y}h${22+sock*2}L12 458Z`,fabricColor(17,sock),sock,18)
  }
  if(kind){
   const boot=kind===34||kind===38,open=kind===33||kind===35
   const y=boot?(kind===34?405:388)-i*5:kind===37?446-i*2:457
   c.clearRect(-29,443,60,70)
   const w=boot?21+i*.65:12
   if(y>441)path(c,"M-10 442H10V464H-10Z","rgb("+skinRGB(tone()).join(",")+")",null)
   const base=`M-${w} ${y}Q-11 455 -17 483C-20 504 27 504 23 483L13 458L${w} ${y}Z`
   path(c,base,open||kind===36?'rgb('+skinRGB(tone()).join(',')+')':satin(c,color,23))
   if(open||kind===36)path(c,'M-12 437H12V464H-12Z','rgb('+skinRGB(tone()).join(',')+')',null)
   path(c,'M-17 483Q1 492 23 483V493Q4 506 -17 493Z',i%2?'#523944':'#fff3df')
   if(boot||kind===37){
    path(c,`M-${w} ${y}q${w} 6 ${w*2} 0`,null,kind===34?'#fff5dc':'#402539',kind===34?12:5)
    for(let j=0;j<3+i%4;j++)path(c,`M-8 ${470-j*6}l17 -3`,null,'#fff8e6',2)
   }
   if(kind===33)path(c,'M-12 457Q0 465 13 457M1 459V481',null,color,5)
   const toe=kind===36?459:kind===35?469:474
   textile(c,`M-16 ${toe+6}Q0 ${toe-9} 19 ${toe+5}L24 487Q3 497 -18 487Z`,color,i,23)
   if(kind===36)oval(c,2,465,9,8,'#fff5ed','#eedace')
   if(i%2)oval(c,2,477,4,4,'#ffe19d','#fff8d7')
  }
  c.restore()
 }
}
function jewel(c,x,y,r,color,i){
 c.save();c.translate(x,y)
 const g=c.createRadialGradient(-r*.34,-r*.4,0,0,0,r)
 g.addColorStop(0,'white');g.addColorStop(.4,color);g.addColorStop(1,'#674335')
 if(i%3===0)oval(c,0,0,r,r,g,'#fce291')
 else{
  const count=i%3===1?4:5
  let d=''
  for(let j=0;j<count*2;j++){
   const a=j*Math.PI/count,t=j%2?r*.58:r
   d+=(j?'L':'M')+t*Math.sin(a)+' '+t*Math.cos(a)
  }
  path(c,d+'Z',g,'#ffe7a7')
 }
 c.restore()
}
function decorate(){
 const b=bodyType(),a=anchors[b],s=b===1?1140/512:1254/512,c=output
 c.save();c.translate(320,1254-s*512);c.scale(s,s)
 for(const k of [13,14,15,16,4,5,6,39,40,41,42,44,12,11]){
  const [i,,size]=outfit[k]
  if(i<0||i<3&&[4,5,6,11,12].includes(k))continue
  const color=fabricColor(k,i),q=size/100,y=a.eye
  c.save()
  if(k===15){
   c.translate(0,y+[16,18,19][b])
   c.globalAlpha=.72
   path(c,'M-9 0Q-4 -4 0 -2Q4 -4 9 0Q0 8 -9 0',color)
   path(c,'M-8 0Q0 2 8 0',null,'#692436')
   oval(c,0,2,3,.6,'#ffd7ce')
  }
  if(k===39||k===40){
   const depth=(k===39?22:34)+i*2
   for(let j=0;j<=32;j++){
    const t=j/16-1
    jewel(c,t*18,a.neck+9+depth*q*(1-t*t),q*(k===39?2.3:1.15),color,0)
   }
   jewel(c,0,a.neck+11+depth*q,(4+i*.5)*q,color,i)
  }
  if(k===42||k===44){
   c.translate(...a.wrist);c.rotate(b===1?.2:-.97);c.scale(q,q)
   if(k===42){
    path(c,'M-11 0H11',null,color,6+i)
    oval(c,0,0,7,7,'#fff9e6','#cb9b55')
    path(c,'M0 -5V0L4 2',null,color,1.3)
   }else for(let j=-3;j<=3;j++)jewel(c,3*j,Math.cos(j)*2,2+i*.18,color,i)
  }
  if(k===12){
   c.translate([69,66,79][b],[197,267,284][b]);c.scale(q,q)
   const w=[0,0,0,29,25,18,24,30][i],h=25+(i-3)*5
   path(c,`M-15 17Q0 -29 15 17`,null,color,3)
   textile(c,`M-${w} 14H${w}L${w+3} ${h+9}Q0 ${h+18} -${w+3} ${h+9}Z`,color,i,w)
   path(c,`M-${w} 14Q0 ${h+6} ${w} 14Z`,color)
   jewel(c,0,h*.5+10,5,'#ffcb66',i)
  }
  if(k===41){
   for(let j=-5;j<=5;j++){
    const height=12-Math.abs(j)*2
    jewel(c,j*5*q,y-27+Math.abs(j),2.6*q,'#ffd689',0)
    jewel(c,j*5*q,y-27-height*q,(j?3:6)*q,color,i)
   }
  }
  if(k===5)path(c,`M-6 ${y}q6 -5 12 0`,null,color,2)
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);c.translate([11,13,14][b],y)
   if(k===14){
    c.globalCompositeOperation='color'
    oval(c,0,0,4.2,4.5,color)
    c.globalCompositeOperation='source-over'
    oval(c,0,0,2,2,'#271a28');oval(c,-1,-2,1.2,1,'white')
   }
   if(k===16)path(c,`M-8 -8Q${i-2} ${-9-i%4*2} 10 ${-8+i%3}`,null,color,1+i%3*.65)
   if(k===13){
    if(i===5||i===6)for(let j=0;j<5;j++)jewel(c,j*3-5,8+j%2*2,i===5?.55:1.6,color,i)
    else{
     c.globalAlpha=.46
     oval(c,2,i===4?8:-4,9,3.2,color)
     if(i!==4)path(c,`M-6 -2Q3 -7 8 -3L${10+i} -7L7 -1Z`,color)
    }
   }
   if(k===5){
    c.scale(q,q)
    const w=12+i%3,h=[0,0,0,12,8,11,10,9][i]
    c.fillStyle=color+'44';c.strokeStyle=color;c.lineWidth=2
    c.beginPath()
    if(i===6)c.roundRect(-w,-h,2*w,2*h,4)
    else c.ellipse(0,0,w,h,i===7?-.42:0,0,Math.PI*2)
    c.fill();c.stroke()
    path(c,'M-7 -2l6 -4',null,'#fffb',1.5)
   }
   if(k===4){
    c.translate(12,10);c.scale(q,q)
    oval(c,0,6,5,7,null,'#efbc55')
    if(i>3)jewel(c,0,12,3+i*.55,color,i)
    jewel(c,0,0,3,color,0)
   }
   if(k===6&&sign===-1){
    c.translate(14,-15);c.scale(q,q)
    for(let j=0;j<i-2;j++)jewel(c,j*3,-j*4,5,color,i)
   }
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
