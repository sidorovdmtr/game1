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
 look[NOSE]=[[1,6,3,4,0,7,2][hero],null,100]
 look[7]=[defaults[hero],null,100]
 try{
  const saved=JSON.parse(localStorage.getItem(key()))
  if(!saved){
   look[0][0]=look[1][0]=look[2][0]=hero%3
   if(hero>=3)look[8+(hero%2)][0]=(hero-3)%3
  }
  if(saved?.length>=13&&Number.isInteger(saved[7][0])&&saved[7][0]>=0&&saved[7][0]<=100)look[7]=saved[7]
  saved?.slice(0,saved.length>=13?groups.length:11).forEach(([i,c,s],k)=>{
   if(k===NOSE){
    if(Number.isInteger(i)&&i>=0&&i<8)look[k]=[i,null,Number.isInteger(s)&&s>=80&&s<=120?s:100]
    return
   }
   // In older saves the eye index was a palette entry.
   if(k===14&&saved[k].length===3&&shades[14][i]){
    look[k]=[0,c||shades[14][i],100,1]
    return
   }
   if(k!==7&&Number.isInteger(i)&&i>=(k<4?0:-1)&&i<8&&(!c||/^#[a-f0-9]{6}$/.test(c))&&([13,16].includes(k)?s>=20&&s<=100:s>=75&&s<=130))look[k]=k===14?[i,c,s,1]:[i,c,s]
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
 if([0,13,16].includes(k)){look[k][0]=i;return}
 if(k===14){look[k]=[i,look[k][1],100,1];return}
 look[k]=[i,k===15?(look[k][1]||shades[15][0]):null,look[k][2]]
}
function product(k,i,c){
 return k>=8?garment((k-8)*3+i,c):layer(k,i,c)
}
const parts=[]
function draw(){
 compose($("#welcome").hidden&&sectionIndex===2&&tab!==17,$("section").classList.contains("close"))
}
function drawBase(){
 ctx.clearRect(0,0,480,1254)
 const set=activeSet()
 if(hero)return paintHero(models[hero],output,set)
 for(const k of [3,...(set<0?[2,1]:[set]),0]){
  if(k===1)tailor(ctx,true)
  if(k===1&&(under||fit[1]===20&&findSlot(27)<0))continue
  if(k===0){tailor(ctx,false);continue}
  const [i,c,size]=look[k]
  if(i<0)continue
  const id=[i,c,tone(),under,k===0&&outfit[15][0]>=0,fit[k],outfit[fit[k]??k][0]].join(':')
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
  }else ctx.drawImage(img,0,0)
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
 sections.forEach(([name,first],j)=>button('#sections',name,sectionIndex===j,()=>{sectionIndex=j;tab=first;setZoom(j===1);render()}))
 sections[sectionIndex].slice(1).forEach(k=>button('nav',groups[k][0],k===tab,()=>{tab=k;render()}))
 const [index,color,size]=look[tab]
 const active=findSlot(slot(tab))===tab&&(![1,2].includes(slot(tab))||activeSet()<0)
 $('#remove').hidden=!optional(tab)||index<0
 $('#heading').textContent=tab===14?'Форма глаз':groups[tab][1]
 $('#tone').textContent=tab===14?'Цвет глаз':'Цвет'
 groups[tab].slice(2).forEach((name,i)=>{
  const el=button('#items',name,active&&index===i,()=>change(()=>select(tab,optional(tab)&&index===i?-1:i)))
  el.prepend(preview(tab,i))
 })
 draw()
 const cosmetics=tab===13||tab===16
 $("#size").hidden=!(cosmetics||tab>=39||[4,5,6,11,12].includes(tab))||index<0
 $('#size').firstChild.textContent=cosmetics?(tab===16?'Густота ':'Интенсивность '):'Размер '
 const slider=$('#size input')
 slider.min=tab===NOSE?80:cosmetics?20:75
 slider.max=tab===NOSE?120:cosmetics?100:130
 slider.value=size
 $('#colors').hidden=$('#tone').hidden=tab===NOSE
 if(tab===NOSE)return
 if(tab===15)return lipSlider(index,color)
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
let adjusting=false
$('#size input').onchange=()=>{
 adjusting=false
 if(tab===13||tab===16||tab===NOSE)render()
}
$('#size input').oninput=e=>{
 if(!adjusting)past.push(structuredClone(look))
 adjusting=true
 $('#undo').disabled=false
 look[tab][2]=+e.target.value
 draw()
 $('#status').textContent='Есть несохранённые изменения'
}
$('#random').onclick=()=>change(()=>{
 const pick=n=>Math.floor(Math.random()*n)
 for(let k=4;k<groups.length;k++)if(k!==7)look[k][0]=-1
 for(const k of [0,1,2,3,NOSE])select(k,pick(8))
 if(pick(2))select(8+pick(3),pick(8))
 else {select(20+pick(7),pick(8));select(30+pick(3),pick(8))}
 for(const k of [4,5,11,12,13,14,15,33+pick(6),39+pick(4)])if(pick(2))select(k,pick(8))
})
$('#undo').onclick=()=>{look=past.pop();render();$('#status').textContent='Изменение отменено'}
function setZoom(close){
 $('section').classList.toggle('close',close)
 $('#zoom').textContent=close?'− Дальше':'＋ Ближе'
}
$('#zoom').onclick=()=>{setZoom(!$('section').classList.contains('close'));draw()}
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
 await Promise.all([atlas,jewels,...wigs,extras,noses,portraits,...collections,...models.slice(1).map(m=>m.img)].map(img=>img.decode()))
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

function lipSlider(index,color){
 const stops=['#f8b1aa','#d77d67','#ce4f67','#eb2848','#bb1730','#ac2b78','#793365','#571f30','#54221d']
 const gradient=stops.map(rgbOf)
 const sample=v=>{
  const j=Math.min(stops.length-2,Math.floor(v/20)),t=v/20-j
  return '#'+gradient[j].map((n,k)=>Math.round(n+(gradient[j+1][k]-n)*t).toString(16).padStart(2,'0')).join('')
 }
 const slider=document.createElement('input')
 slider.type='range'
 slider.max=20*(stops.length-1)
 slider.className='lip-color'
 slider.setAttribute('aria-label','Цвет губ')
 slider.style.background='linear-gradient(to right,'+stops.join(',')+')'
 const current=rgbOf(color||shades[15][Math.max(0,index)])
 let distance=Infinity
 for(let v=0;v<=slider.max;v++){
  const d=rgbOf(sample(v)).reduce((sum,n,k)=>sum+(current[k]-n)**2,0)
  if(d<distance){distance=d;slider.value=v}
 }
 let changing=false
 slider.oninput=()=>{
  if(!changing)past.push(structuredClone(look))
  changing=true
  look[15]=[Math.max(0,index),sample(+slider.value),100]
  $('#undo').disabled=false
  $('#status').textContent='Есть несохранённые изменения'
  draw()
 }
 slider.onchange=()=>{changing=false;render()}
 $('#colors').append(slider)
}
