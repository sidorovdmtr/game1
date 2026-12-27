// Fixed facial landmarks: changing hair must not shift eyes or makeup.
const landmarks=[
 [11,10,17],[13,10,18],[14,11,20],[12,9,19],[14,12,22],[14,12,22],[12,9,21]
]
function faceFit(){
 const [eye,brow,mouth]=landmarks[hero]
 return {eye,brow,mouth,ear:[21,24,27,23,26,26,23][hero],offset:[-1,-1,0,1,1,0,0][hero]}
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
