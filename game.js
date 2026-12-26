const $=s=>document.querySelector(s)
const groups=[
 ['Волосы','Причёски','Волны','Пучок','Хвост'],
 ['Верх','Верх','Бомбер','Блуза','Свитер'],
 ['Низ','Низ','Джинсы','Плиссе','Брюки'],
 ['Обувь','Обувь','Кеды','Ботильоны','Туфли'],
 ['Серьги','Серьги','Звезда','Жемчуг','Сердце'],
 ['Очки','Очки','Ретро','Кошачьи','Розовые'],
 ['Заколки','Заколки','Бант','Бабочка','Сакура'],
 null,
 ['Платья','Платья','Сирень','Деним','Изумруд'],
 ['Костюмы','Костюмы','Твид','Роза','Спорт'],
 ['Комбинезоны','Комбинезоны','Джинсовый','Рубин','Карго'],
 ['Шляпы','Головные уборы','Берет','Канотье','Кепка'],
 ['Сумки','Сумки','Малина','Корзинка','Сердце'],
]
let hero=0,tab=1,look
const past=[]
const key=()=>hero?'mode.hero.'+hero:'lila.atelier.v2'
function load(){
 look=groups.map((_,k)=>[k>4?-1:0,null,100])
 look[7]=[defaults[hero],null,100]
 try{
  const saved=JSON.parse(localStorage.getItem(key()))
  if(!saved){
   look[0][0]=look[1][0]=look[2][0]=hero%3
   if(hero>=3)look[8+(hero%2)][0]=(hero-3)%3
  }
  if(saved?.length===13&&Number.isInteger(saved[7][0])&&saved[7][0]>=0&&saved[7][0]<=100)look[7]=saved[7]
  saved?.slice(0,saved.length===13?13:11).forEach(([i,c,s],k)=>{
   if(k!==7&&Number.isInteger(i)&&i>=(k<4?0:-1)&&i<3&&(!c||/^#[a-f0-9]{6}$/.test(c))&&s>=75&&s<=130)look[k]=[i,c,s]
  })
 }catch{}
}
const isSet=k=>k>=8&&k<=10
const output=$('#doll').getContext('2d'),ctx=surface()
const activeSet=()=>look.findIndex(([i],k)=>isSet(k)&&i>=0)
function select(k,i){
 if(k===1||k===2||isSet(k))for(let j=8;j<=10;j++)look[j][0]=-1
 look[k]=[i,null,look[k][2]]
}
function product(k,i,c){
 return k>=8?garment((k-8)*3+i,c):layer(k,i,c)
}
const parts=[]
function draw(){
 drawBase()
 finishLook()
}
function drawBase(){
 ctx.clearRect(0,0,480,1254)
 const set=activeSet()
 if(hero)return paintHero(models[hero],output,set)
 for(const k of [3,...(set<0?[2,1]:[set]),0,4,5,6]){
  const [i,c,size]=look[k]
  if(i<0)continue
  const id=i+':'+c+':'+tone()
  if(parts[k]?.id!==id)parts[k]={id,img:product(k,i,c)}
  const img=parts[k].img
  if(k===3){
   const bottom=look[2][0]
   const pattern=set<0?null:patterns[(set-8)*3+look[set][0]]
   const feet=pattern?pattern.slice(5,7):ankles[bottom]
   feet.forEach((x,j)=>{
    const dx=x+240-(pattern?pattern[2]:centers[bottom])-ankles[0][j]
    ctx.drawImage(img,j*240,0,240,1254,j*240+dx,0,240,1254)
   })
  }else if(k<4||k>=8)ctx.drawImage(img,0,0)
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
 output.clearRect(0,0,640,1254)
 output.drawImage(ctx.canvas,80,0)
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
 $('#skin').value=tone()
 ;[0,1,2,8,9,10,3,4,5,6,11,12].forEach(k=>button('nav',groups[k][0],k===tab,()=>{tab=k;render()}))
 const [index,color,size]=look[tab]
 $("#remove").hidden=tab<4||index<0
 $('#heading').textContent=groups[tab][1]
 groups[tab].slice(2).forEach((name,i)=>{
  const el=button('#items',name,index===i&&(!(tab===1||tab===2)||activeSet()<0),()=>change(()=>select(tab,tab>=4&&index===i?-1:i)))
  const thumb=surface(280,260)
  if(tab>=11){
   const img=extra(tab,i,index===i?color:null)
   const scale=Math.min(250/img.width,230/img.height)
   thumb.drawImage(img,140-img.width*scale/2,130-img.height*scale/2,img.width*scale,img.height*scale)
   el.prepend(thumb.canvas)
   return
  }
  if(hero&&(tab<4||tab>=8)){
   const img=piece(models[hero],tab,i,index===i?color:null)
   const [y,h]=tab>=8?[100,360]:[[0,120],[100,220],[200,260],[428,84]][tab]
   const scale=Math.min(1,242/h)
   thumb.drawImage(img,0,y,256,h,140-128*scale,130-h*scale/2,256*scale,h*scale)
   el.prepend(thumb.canvas)
   return
  }
  const [x,y,w,h]=tab>=8?[0,210,480,tab===8&&i!==2?565:850]:[[85,0,310,244],[9,215,462,310],[50,432,380,652],[61,1037,350,207],[110,105,260,510],[30,245,420,230],[30,180,420,360]][tab]
  const scale=Math.min(270/w,246/h)
  thumb.drawImage(product(tab,i,index===i?color:null),x,y,w,h,140-w*scale/2,130-h*scale/2,w*scale,h*scale)
  el.prepend(thumb.canvas)
 })
 $('#size').hidden=tab<4||isSet(tab)||index<0
 $('#size input').value=size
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
$("#size input").onpointerdown=()=>{past.push(structuredClone(look));$("#undo").disabled=false}
$('#size input').oninput=e=>{look[tab][2]=+e.target.value;draw();$('#status').textContent='Есть несохранённые изменения'}
$('#random').onclick=()=>change(()=>{
 for(const k of [0,1,2,3,4,5,6,11,12])select(k,Math.floor(Math.random()*(k<4?3:4))-(k<4?0:1))
 if(Math.random()<.6)select(8+Math.floor(Math.random()*3),Math.floor(Math.random()*3))
})
$('#undo').onclick=()=>{look=past.pop();render();$('#status').textContent='Изменение отменено'}
$('#zoom').onclick=e=>e.target.textContent=$('section').classList.toggle('close')?'− Дальше':'＋ Ближе'
$('#save').onclick=()=>{
 try{localStorage.setItem(key(),JSON.stringify(look));$('#status').textContent='Образ сохранён в этом браузере'}
 catch{$('#status').textContent='Браузер запретил сохранение'}
}
const drafts=[]
function enter(i){
 hero=i
 tab=1
 past.length=0
 if(drafts[i])look=drafts[i]
 else load()
 $('#hero').textContent=models[i].name
 $('#status').textContent=''
 $('#welcome').hidden=true
 $('main').hidden=false
 render()
 window.scrollTo(0,0)
}
$('#back').onclick=()=>{
 drafts[hero]=look
 $("#heroes").children[hero].querySelector("canvas").getContext("2d").clearRect(0,0,640,1254)
 $("#heroes").children[hero].querySelector("canvas").getContext("2d").drawImage(output.canvas,0,0)
 $('section').classList.remove('close')
 $('#zoom').textContent='＋ Ближе'
 $('main').hidden=true
 $('#welcome').hidden=false
 window.scrollTo(0,0)
}
async function start(){
 await Promise.all([atlas,jewels,faces,extras,...collections,...models.slice(1).map(m=>m.img)].map(img=>img.decode()))
 models.forEach((m,i)=>{
  const card=document.createElement('button')
  card.textContent=m.name
  const portrait=surface(640,1254)
  hero=i
  load()
  draw()
  portrait.drawImage(output.canvas,0,0)
  card.prepend(portrait.canvas)
  card.onclick=()=>enter(i)
  $('#heroes').append(card)
 })
 $('#welcome p').hidden=true
}
start().catch(()=>$('#welcome p').textContent='Не удалось загрузить гардероб. Обнови страницу.')
$("#remove").onclick=()=>change(()=>look[tab][0]=-1)

let sliding=false
$('#skin').oninput=e=>{
 if(!sliding)past.push(structuredClone(look))
 sliding=true
 look[7][0]=+e.target.value
 $('#undo').disabled=false
 $('#status').textContent='Есть несохранённые изменения'
 draw()
}
$('#skin').onchange=()=>{sliding=false;render()}
$('#resetSkin').onclick=()=>change(()=>look[7][0]=defaults[hero])
