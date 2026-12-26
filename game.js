const $=s=>document.querySelector(s)
const groups=[
 ['Волосы','Причёски','Волны','Пучок','Хвост'],
 ['Верх','Верх','Бомбер','Блуза','Свитер'],
 ['Низ','Низ','Джинсы','Плиссе','Брюки'],
 ['Обувь','Обувь','Кеды','Ботильоны','Туфли'],
 ['Серьги','Серьги','Звезда','Жемчуг','Сердце'],
 ['Очки','Очки','Ретро','Кошачьи','Розовые'],
 ['Заколки','Заколки','Бант','Бабочка','Сакура']
]
let tab=1,look=groups.map((_,k)=>[k>4?-1:0,null,100])
const key='lila.atelier.v2',past=[]
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved?.length===7&&saved.every(([i,c,s],k)=>Number.isInteger(i)&&i>=(k<4?0:-1)&&i<3&&(!c||/^#[a-f0-9]{6}$/.test(c))&&s>=75&&s<=130))look=saved
}catch{}
const ctx=$('#doll').getContext('2d')
const parts=[]
function draw(){
 ctx.clearRect(0,0,480,1254)
 for(const k of [2,3,1,0,4,5,6]){
  const [i,c,size]=look[k]
  if(i<0)continue
  const id=i+':'+c
  if(parts[k]?.id!==id)parts[k]={id,img:layer(k,i,c)}
  const img=parts[k].img
  if(k===3){
   const offset=[0,5,4][look[2][0]]
   ctx.save()
   if(look[2][0]===2&&i===0){ctx.beginPath();ctx.rect(0,1054,480,200);ctx.clip()}
   ctx.drawImage(img,0,0,240,1254,offset,0,240,1254)
   ctx.drawImage(img,240,0,240,1254,240-offset,0,240,1254)
   ctx.restore()
  }else if(k<4)ctx.drawImage(img,0,0)
  else{
   const [,,w,h]=boxes[k-4][i]
   const width=[24,130,69][k-4]*size/100,height=width*h/w
   for(const x of k===4?[187,293]:[k===5?240:178]){
    ctx.save()
    ctx.translate(x,[164,143,89][k-4])
    if(k===6)ctx.rotate(-.63)
    ctx.drawImage(img,240-w/2,360-h/2,w,h,-width/2,k===4?-4:-height/2,width,height)
    ctx.restore()
   }
  }
 }
}
function change(action){
 past.push(structuredClone(look))
 action()
 $('#status').textContent='Есть несохранённые изменения'
 render()
}
function button(parent,name,active,action){
 const el=document.createElement('button')
 el.textContent=name;el.setAttribute('aria-label',name)
 el.setAttribute('aria-pressed',active)
 el.onclick=action
 $(parent).append(el)
 return el
}
function render(){
 draw()
 $('#undo').disabled=!past.length
 for(const sel of ['nav','#items','#colors'])$(sel).replaceChildren()
 groups.forEach(([name],k)=>button('nav',name,k===tab,()=>{tab=k;render()}))
 const [index,color,size]=look[tab]
 $("#remove").hidden=tab<4||index<0
 $('#heading').textContent=groups[tab][1]
 groups[tab].slice(2).forEach((name,i)=>{
  const el=button('#items',name,index===i,()=>change(()=>look[tab]=[tab>=4&&index===i?-1:i,null,size]))
  const thumb=surface(280,260)
  const [x,y,w,h]=[[85,0,310,244],[9,215,462,310],[50,432,380,652],[61,1037,350,207],[110,105,260,510],[30,245,420,230],[30,180,420,360]][tab]
  const scale=Math.min(270/w,246/h)
  thumb.drawImage(layer(tab,i,index===i?color:null),x,y,w,h,140-w*scale/2,130-h*scale/2,w*scale,h*scale)
  el.prepend(thumb.canvas)
 })
 $('label').hidden=tab<4||index<0
 $('label input').value=size
 const palette=tab===0?['#422633','#824731','#d57940','#e5b874','#f5dca0','#e386a0','#9178ce']:['#ad74d5','#e890b2','#ce485e','#e7b45b','#69bda3','#6987bb','#423852']
 for(const c of [null,...palette]){
  const el=button('#colors',c||'Оригинал',color===c,()=>change(()=>look[tab][1]=c))
  el.disabled=index<0
  el.innerHTML=c?'<span style="background:'+c+'"></span>':'↺'
 }
 const picker=document.createElement('input')
 picker.type='color';picker.disabled=index<0;picker.title='Свой цвет';picker.value=color||'#ab73bb'
 picker.onchange=()=>change(()=>look[tab][1]=picker.value)
 $('#colors').append(picker)
}
$("label input").onpointerdown=()=>{past.push(structuredClone(look));$("#undo").disabled=false}
$('label input').oninput=e=>{look[tab][2]=+e.target.value;draw();$('#status').textContent='Есть несохранённые изменения'}
$('#random').onclick=()=>change(()=>look=groups.map((_,k)=>[Math.floor(Math.random()*(k<4?3:4))-(k<4?0:1),null,100]))
$('#undo').onclick=()=>{look=past.pop();render();$('#status').textContent='Изменение отменено'}
$('#zoom').onclick=e=>e.target.textContent=$('section').classList.toggle('close')?'− Дальше':'＋ Ближе'
$('#save').onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify(look));$('#status').textContent='Образ сохранён в этом браузере'}
 catch{$('#status').textContent='Браузер запретил сохранение'}
}
Promise.all([atlas.decode(),jewels.decode()]).then(render)
$("#remove").onclick=()=>change(()=>look[tab][0]=-1)
