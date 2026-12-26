const $=s=>document.querySelector(s)
const groups=[
 ['Волосы','Причёски',['Каре','Пучок','Чёлка'],hair,'40 0 220 230','M4 19C0 4 10 2 12 3C22 2 23 14 20 20L16 18C18 12 14 12 12 8C10 12 6 12 8 18Z'],
 ['Верх','Верх',['Бомбер','Футболка','Худи'],shirt,'22 149 256 256','M8 3Q12 10 16 3L23 7L20 12L17 11V21H7V11L4 12L1 7Z'],
 ['Низ','Низ',['Джинсы','Юбка','Легинсы'],pants,'-35 295 370 370','M6 3H18L21 21H14L12 10L10 21H3ZM6 6H18'],
 ['Обувь','Обувь',['Кеды','Сапоги','Балетки'],shoes,'42 514 216 216','M3 9Q9 12 10 6L16 12L21 14Q23 15 22 19H2ZM3 16H21']
]
const palette=['#ad74d5','#e890b2','#ce485e','#e7b45b','#69bda3','#6987bb','#423852','#fff0dc']
const natural=['#43242a','#85402c','#be6140','#e7b45b',...palette.slice(0,3),'#423852']
let look=[[0,natural[1]],[0,palette[0]],[0,palette[5]],[0,palette[0]]],tab=1
const historyStack=[], key='lila.look.v1'
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(data)&&data.length===4&&data.every(([i,c])=>[0,1,2].includes(i)&&/^#[0-9a-f]{6}$/.test(c)))look=data
}catch{}
function layer(k,i=look[k][0],back=false,c=look[k][1]){
 const id='paint'+k+'_'+i+(back?'b':'')
 return (paint(c)+groups[k][3](i,back)).replaceAll('cloth',id)
}
function draw(){
 window.dispatchEvent(new CustomEvent("outfit",{detail:look}))
 $('#doll').innerHTML='<svg viewBox="0 0 300 700" aria-label="Героиня">'+
 gradient('skin',['#d77b62','#ffbf98','#ffceaa','#ffb18d','#cc7256'])+
 oval(150,681,119,16,'#55224455')+legs+(look[3][0]===1?layer(2)+layer(3):layer(3)+layer(2))+
 '<g class="idle">'+layer(0,look[0][0],true)+arms+face+layer(1)+layer(0)+'</g></svg>'
}
function change(action){
 historyStack.push(structuredClone(look))
 action()
 render()
 $('#status').textContent='Есть несохранённые изменения'
}
function button(parent,label,html,selected,click){
 const b=document.createElement('button')
 b.innerHTML=html
 b.setAttribute('aria-label',label)
 b.setAttribute('aria-pressed',selected)
 b.onclick=click
 $(parent).append(b)
}
function render(){
 draw()
 $('#undo').disabled=!historyStack.length
 $('nav').replaceChildren()
 groups.forEach(([name,,,,,icon],k)=>button('nav',name,`<svg viewBox="0 0 24 24"><path d="${icon}"/></svg>${name}`,tab===k,()=>{tab=k;render()}))
 const [,title,names,fn,box]=groups[tab]
 $('#heading').textContent=title
 $('#items').replaceChildren()
 names.forEach((name,i)=>{
 const art=(tab===0?layer(0,i,true)+face:'')+layer(tab,i)
 button('#items',name,`<svg viewBox="${box}">${art.replaceAll('paint','mini').replaceAll('skin','miniSkin'+i)}${gradient('miniSkin'+i,['#e89777','#ffcca6','#e89777'])}</svg>${name}`,look[tab][0]===i,()=>change(()=>look[tab][0]=i))
 })
 swatches()
}
function swatches(){
 $('#colors').replaceChildren()
 const list=tab?palette:natural
 list.forEach(c=>button('#colors',c,`<span style="background:${c}"></span>`,look[tab][1]===c,()=>change(()=>look[tab][1]=c)))
 const picker=document.createElement('input')
 picker.type='color'
 picker.title='Свой цвет'
 picker.value=look[tab][1]
 picker.onchange=()=>change(()=>look[tab][1]=picker.value)
 $('#colors').append(picker)
}
$('#random').onclick=()=>change(()=>look=groups.map((_,k)=>[Math.floor(Math.random()*3),(k?palette:natural)[Math.floor(Math.random()*8)]]))
$('#undo').onclick=()=>{look=historyStack.pop();render();$('#status').textContent='Изменение отменено'}
$('#save').onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify(look));$('#status').textContent='Образ сохранён в этом браузере'}
 catch{$('#status').textContent='Браузер запретил сохранение'}
}
render()
