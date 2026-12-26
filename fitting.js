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
 const lips=outfit[15][0]>=0,brows=outfit[16][0]>=0
 if(!lips&&!brows)return
 const cy=1254-(512-y)*s,top=Math.floor(cy-24*s)
 const img=c.getImageData(240,top,160,Math.ceil(56*s))
 const p=img.data,src=p.slice()
 const at=(x,t)=>4*(Math.round(cy-top+t*s)*160+Math.round(80+x*s))
 for(let a=0;a<p.length;a+=4){
  const x=(a/4%160-80)/s,t=(Math.floor(a/640)+top-cy)/s,u=Math.abs(x)
  let weight=0,left,right,mix
  if(lips&&u<14){
   const dy=t-f.mouth
   weight=Math.min(1,7-Math.abs(dy),14-u,8.4-Math.abs(dy)-u*.34)
   left=at(-13,f.mouth-2);right=at(13,f.mouth-2);mix=(x+13)/26
   weight=Math.min(weight,(14-u)/3,(7-Math.abs(dy))/3,(9-Math.abs(dy)-u*.38)/3)
  }
  if(brows&&t<0&&u>=3&&u<f.eye+10){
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
function lipstick(c,i,color){
 const w=[9,9,10,9,8,10,10,9][i],h=[4,3,4,4,3,4,3,4][i]
 c.scale(w/11,h/4.5)
 const g=c.createLinearGradient(0,-3,0,4)
 g.addColorStop(0,color);g.addColorStop(.4,color);g.addColorStop(.75,color+'c9');g.addColorStop(1,color)
 path(c,'M-10 -1 Q-7 0 -4 -2 Q-2 -3 0 -2 Q2 -3 4 -2 Q7 0 10 -1 Q0 10 -10 -1Z',g,'#72203b66',.45)
 path(c,'M-10 -1 Q0 1.6 10 -1 Q0 3 -10 -1','#601934aa',null)
 oval(c,-1,2.1,i===7?4:2.5,.48,'#fff9')
}
function eyebrow(c,i,color){
 const lift=[4,0,2,4,3,1,5,3][i],thickness=[2,2,1.8,2.3,1,3,1.9,1.6][i]
 c.scale(1,.69)
 c.globalAlpha=.95
 path(c,`M-8 1 Q-3 ${-lift} 3 ${-lift*.65} Q7 ${-lift*.46} 9 ${i===7?-2:1} Q4 ${-lift*.5} -7 ${1+thickness} Q-8 3 -8 1Z`,color,null)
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
function handbag(c,b,i,color,q){
 const [x,y]=[[49,188],[67,283],[78,296]][b]
 c.save()
 c.translate(x,y)
 c.scale(q,q)
 const offset=b===0?22:14
 path(c,`M-4 -1Q${offset+8} -12 ${offset+9} 19`,null,'#65364a',2.4)
 path(c,`M-4 -1Q${offset+8} -12 ${offset+9} 19`,null,'#ffe7ae',1.2)
 c.translate(offset,10)
 if(i<3){
  const img=extra(12,i,outfit[12][1])
  c.drawImage(img,-29,-3,58,58*img.height/img.width)
 }else{
  const w=[0,0,0,29,25,18,24,30][i],h=25+(i-3)*5
  path(c,'M-15 17Q0 -29 15 17',null,color,3)
  textile(c,`M-${w} 14H${w}L${w+3} ${h+9}Q0 ${h+18} -${w+3} ${h+9}Z`,color,i,w)
  path(c,`M-${w} 14Q0 ${h+6} ${w} 14Z`,color)
  jewel(c,0,h*.5+10,5,'#ffcb66',i)
 }
 c.restore()
}
// Use the untinted atlas fabric mask. Printing after compositing would also
// paint exposed legs, hands, shoes and the garment underneath.
function printFabric(c,k,fabric){
 if(!fabric||under||![1,2,8,9,10].includes(k))return
 const item=k<3?fit[k]:k,i=outfit[item][0]
 if(k===1&&item!==22&&!(item===1&&i===4))return
 if(k===2&&item!==31&&!(item===2&&i===3))return
 if(k>=8&&i<3)return
 const {width:w,height:h}=c.canvas,s=h/512
 const img=c.getImageData(0,0,w,h),p=img.data
 const waist=anchors[bodyType()].waist
 const period=[10,11,14,12,13,14,9,15][i]
 for(let j=0;j<fabric.length;j++){
  if(!fabric[j]||p[4*j+3]<120)continue
  const y=Math.floor(j/w)/s-waist,x=(j%w-w/2)/s
  const u=x/(1+Math.min(.22,Math.abs(y)*.002)),v=y-2*Math.cos(x/21)
  const dx=Math.abs(u-period*Math.round(u/period)),dy=Math.abs(v-period*Math.round(v/period))
  const d=[dx-.65,Math.hypot(dx,dy)-1.5,dx+dy-3,dy-1.6,Math.hypot(dx,dy)-2.1,Math.min(dx,dy)-1,dx-.5,Math.abs((u-v*.5)-period*Math.round((u-v*.5)/period))-.9][i]
  const alpha=.42*Math.min(1,Math.max(0,.5-d))
  for(let n=4*j;n<4*j+3;n++)p[n]+=(255-p[n])*alpha
 }
 c.putImageData(img,0,0)
}
