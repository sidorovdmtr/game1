// Portrait landmarks in the 512-unit drawing space, relative to the eye line.
// Each entry holds pupil spacing, brow height and mouth centre for three haircuts.
const landmarks=[
 [[11,10,17],[11,8,17],[11,9,17]],
 [[13,11,18],[13,9,19],[13,8,19]],
 [[15,13,19],[14,10,20],[15,9,21]],
 [[12,9,19],[12,9,19],[12,9,19]],
 [[14,12,22],[14,12,22],[14,12,22]],
 [[14,12,22],[14,12,22],[14,12,22]],
 [[12,9,21],[12,9,21],[12,9,21]]
]
function faceFit(){
 const [eye,brow,mouth]=landmarks[hero][look[0][0]]
 return {eye,brow,mouth,ear:[21,24,27,23,26,26,23][hero],offset:[-1,-1,0,1,1,0,0][hero]}
}
// Restore the skin in the printed feature before applying replacement makeup.
// Read from the current portrait so complexion, lighting and shading stay intact.
function cleanFace(c,y,s,f){
 const cy=1254-(512-y)*s,top=Math.floor(cy-24*s)
 const img=c.getImageData(240,top,160,Math.ceil(56*s))
 const p=img.data,src=p.slice()
 const at=(x,t)=>4*(Math.round(cy-top+t*s)*160+Math.round(80+x*s))
 for(let a=0;a<p.length;a+=4){
  const x=(a/4%160-80)/s,t=(Math.floor(a/640)+top-cy)/s,u=Math.abs(x)
  let weight=0,left,right,mix
  if(u<14){
   const dy=t-f.mouth
   weight=Math.min(1,7-Math.abs(dy),14-u,8.4-Math.abs(dy)-u*.34)
   left=at(-13,f.mouth-2);right=at(13,f.mouth-2);mix=(x+13)/26
   weight=Math.min(weight,(14-u)/3,(7-Math.abs(dy))/3,(9-Math.abs(dy)-u*.38)/3)
  }
  if(t<0&&u>=3&&u<f.eye+10){
   const center=-f.brow+.025*(u-f.eye-1)**2
   weight=Math.min(1,(5.6-Math.abs(t-center))/3,(u-2)/3,(f.eye+10-u)/4,(-t-3.8)/1.8)
   const side=Math.sign(x)
   left=at(side*2,-f.brow);right=at(side*3,-f.brow+3)

   mix=Math.min(1,(u-3)/10)
   // Avoid erasing a fringe where it crosses the outer brow.
   weight*=Math.min(1,Math.max(0,(src[right]-src[a]+22)/45)+Math.max(0,f.eye+5-u)/5)
  }
  if(weight<=0)continue
  weight=weight*weight*(3-2*weight)
  for(let j=0;j<3;j++){
   const v=(src[left+j]*(1-mix)+src[right+j]*mix)*(t<0?1-Math.max(0,u-5)*.017:1+.04*Math.cos(x*.22))
   const target=t>0?v+(src[at(x*.35,f.mouth+6)+j]-v)*(.28+.035*(t-f.mouth)):v
   p[a+j]+=(target-p[a+j])*weight
  }
 }
 c.putImageData(img,240,top)
}
function eyebrow(c,i,color){
 const lift=[4,0,2,4,3,1,5,3][i],thickness=[2,2,1.8,2.3,1,3,1.9,1.6][i]
 c.scale(1,.69)
 const gradient=c.createLinearGradient(-8,0,9,0)
 gradient.addColorStop(0,color+'88')
 gradient.addColorStop(.38,color)
 gradient.addColorStop(1,color+'bd')
 path(c,`M-8 1 Q-3 ${-lift} 3 ${-lift*.65} Q7 ${-lift*.46} 9 ${i===7?-2:1} Q4 ${-lift*.5} -7 ${1+thickness} Q-8 3 -8 1Z`,gradient,null)
 for(let j=0;j<28;j++){
  const t=j/28,x=-8+t*15,y=1-4*t*(1-t)*lift*.7
  path(c,`M${x} ${y+thickness*(1-t)}q.4 -1 ${1.2+t} ${-thickness*(1-t)-.45}`,null,color+'bc',.14)
 }
}
function classicAccessory(c,k,i,q,f,y){
 const img=layer(k,i,outfit[k][1]),[,,w,h]=boxes[k-4][i]
 const width=k===4?10*q:k===5?f.eye*4.25*(.72+.28*q):24*q
 const height=width*h/w
 for(const x of k===4?[-f.ear,f.ear]:[k===5?0:-f.ear-1]){
  c.save()
  c.translate(x,y+(k===4?10:k===5?f.offset:-17))
  if(k===6)c.rotate(-.63)
  c.drawImage(img,240-w/2,360-h/2,w,h,-width/2,k===4?-2:-height/2,width,height)
  c.restore()
 }
}
// Palm centres for each original top, dress, suit and jumpsuit.
const grips=[
 [[26,196],[28,197],[30,198],[26,193],[25,195],[25,193],[29,192],[31,191],[32,194],[26,190],[27,190],[34,191]],
 [[67,283],[67,283],[72,281],[72,283],[70,282],[72,282],[71,282],[71,282],[70,281],[72,282],[70,282],[69,282]],
 [[76,291],[81,291],[82,291],[86,291],[82,291],[81,291],[83,291],[86,291],[86,291],[85,291],[84,291],[82,291]]
]
function handbag(c,b,i,color,q){
 const set=activeSet()
 const pose=set<0?look[1][0]:(set-7)*3+look[set][0]
 const [x,y]=grips[b][pose]
 c.save()
 c.translate(x,y)
 // The fingers occlude the top of the handle, even when resizing the bag.
 c.beginPath()
 c.rect(-80,-30,180,180)
 c.ellipse(0,0,b?5:8,b?8:4,b?.15:.38,0,Math.PI*2)
 c.clip('evenodd')
 c.scale(q,q)
 c.rotate(b===0?-.22:-.05)
 if(i<3){
  const img=extra(12,i,outfit[12][1])
  c.drawImage(img,-29,[-3,-4,-4][i],58,58*img.height/img.width)
 }else{
  const w=[0,0,0,29,25,18,24,30][i],h=25+(i-3)*5
  path(c,'M-15 17Q0 -17 15 17',null,color,3)
  textile(c,`M-${w} 14H${w}L${w+3} ${h+9}Q0 ${h+18} -${w+3} ${h+9}Z`,color,i,w)
  path(c,`M-${w} 14Q0 ${h+6} ${w} 14Z`,color)
  jewel(c,0,h*.5+10,5,'#ffcb66',i)
 }
 c.restore()
}
