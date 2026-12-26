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
extendCatalog()
let sectionIndex=0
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
  if(saved?.length>=13&&Number.isInteger(saved[7][0])&&saved[7][0]>=0&&saved[7][0]<=100)look[7]=saved[7]
  saved?.slice(0,saved.length>=13?groups.length:11).forEach(([i,c,s],k)=>{
   if(k!==7&&Number.isInteger(i)&&i>=(k<4?0:-1)&&i<8&&(!c||/^#[a-f0-9]{6}$/.test(c))&&s>=75&&s<=130)look[k]=[i,c,s]
  })
 }catch{}
}
const isSet=k=>k>=8&&k<=10
const output=$('#doll').getContext('2d'),ctx=surface()
const activeSet=()=>look.findIndex(([i],k)=>isSet(k)&&i>=0)
function select(k,i){
 if(i>=0){
  if(slot(k)===1||slot(k)===2||isSet(k))for(let j=8;j<=10;j++)look[j][0]=-1
  for(let j=4;j<groups.length;j++)if(slot(j)===slot(k)&&j!==k)look[j][0]=-1
 }
 look[k]=[i,null,look[k][2]]
}
function product(k,i,c){
 return k>=8?garment((k-8)*3+i,c):layer(k,i,c)
}
const parts=[]
function draw(){
 compose($("#welcome").hidden&&sectionIndex===2&&tab!==17)
}
function drawBase(){
 ctx.clearRect(0,0,480,1254)
 const set=activeSet()
 if(hero)return paintHero(models[hero],output,set)
 for(const k of [3,...(set<0?[2,1]:[set]),0,4,5,6]){
  if(k===1)tailor(ctx,true)
  if(k===1&&(under||fit[1]===20&&findSlot(27)<0))continue
  if(k===0)tailor(ctx,false)
  const [i,c,size]=look[k]
  if(i<0)continue
  const id=i+':'+c+':'+tone()
  if(parts[k]?.id!==id)parts[k]={id,img:product(k,i,c)}
  const img=parts[k].img
  if(k===0)ctx.drawImage(haircut(img),0,0)
  else if(k===3){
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
 $('#undo').disabled=!past.length
 for(const sel of ['nav','#items','#colors'])$(sel).replaceChildren()
 $('#skin').value=tone()
 $('#sections').replaceChildren()
 sections.forEach(([name,first],j)=>button('#sections',name,sectionIndex===j,()=>{sectionIndex=j;tab=first;render()}))
 sections[sectionIndex].slice(1).forEach(k=>button('nav',groups[k][0],k===tab,()=>{tab=k;render()}))
 const [index,color,size]=look[tab]
 const active=findSlot(slot(tab))===tab&&(![1,2].includes(slot(tab))||activeSet()<0)
 $('#remove').hidden=!optional(tab)||index<0
 $('#heading').textContent=groups[tab][1]
 groups[tab].slice(2).forEach((name,i)=>{
  const el=button('#items',name,active&&index===i,()=>change(()=>select(tab,optional(tab)&&index===i?-1:i)))
  el.prepend(preview(tab,i))
 })
 draw()
 $("#size").hidden=!(tab>=39||[4,5,6,11,12].includes(tab))||index<0
 $('#size input').value=size
 const palette=shades[tab]|| (tab===0?['#422633','#824731','#d57940','#e5b874','#f5dca0','#e386a0','#9178ce']:['#ad74d5','#e890b2','#ce485e','#e7b45b','#69bda3','#6987bb','#423852'])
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
 const pick=n=>Math.floor(Math.random()*n)
 for(let k=4;k<groups.length;k++)if(k!==7)look[k][0]=-1
 for(const k of [0,1,2,3])select(k,pick(8))
 if(pick(2))select(8+pick(3),pick(8))
 else {select(20+pick(7),pick(8));select(30+pick(3),pick(8))}
 for(const k of [4,5,11,12,13,14,15,33+pick(6),39+pick(4)])if(pick(2))select(k,pick(8))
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
 sectionIndex=0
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
 compose()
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
