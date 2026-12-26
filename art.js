const both = s => s+'<g transform="translate(300 0) scale(-1 1)">'+s+'</g>'
const path = (d,f='url(#cloth)',extra='') => `<path d="${d}" fill="${f}" ${extra}/>`
const oval = (x,y,w,h,c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const light = '#ffffff54', shade='#39173536', white='#fff6ed', skin='url(#skin)'
function gradient(id,colors){
 return '<linearGradient '+(id==='cloth'?'gradientUnits="userSpaceOnUse" x1="45" x2="255" ':'')+'id="'+id+'">'+colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+'</linearGradient>'
}
function paint(c){
 return gradient('cloth',[0.68,1.14,1,.91,1.08,.67].map(n=>'rgb('+c.slice(1).match(/../g).map(v=>Math.min(255,parseInt(v,16)*n)).join(',')+')'))
}
const face=path('M134 148V172Q134 181 98 190L150 250L202 190Q166 181 166 172V148',skin)+
 both(oval(89,115,10,16,'#e99879'))+
 path('M88 94Q88 34 150 35Q212 34 212 94L207 127Q202 150 162 168Q150 173 138 168Q98 150 93 127Z',skin)+
 both(oval(112,126,17,9,'#f5787450')+path('M103 94Q113 80 136 92Q137 86 119 84Q108 84 103 94','#653337')+
 '<g class="eye">'+path('M105 105Q120 91 135 106Q125 121 105 105','white')+oval(121,105,9,9,'#55302b')+oval(121,104,6,7,'#231727')+oval(118,102,2.7,2.7,'white')+
 path('M99 98L106 101Q120 89 136 106Q120 95 106 107Z','#382036')+'</g>'+
 oval(127,122,1,1,'#c57466')+oval(132,125,1,1,'#c57466')+oval(115,120,1,1,'#c57466'))+
 path('M144 125Q150 128 156 125Q151 132 144 125','#d37b69')+
 path('M134 138Q148 139 150 137Q155 139 166 136Q151 155 134 138','#c64960')+path('M138 139Q150 142 162 138Q150 145 138 139',white)
function hair(i,back){
 if(back)return [
 both(path('M151 25Q81 8 70 76C38 116 78 126 55 146Q49 169 79 168Q96 191 151 166Z')),
 oval(150,91,77,76,'url(#cloth)')+oval(150,42,45,38,'url(#cloth)'),
 both(path('M151 12Q76 3 72 88L60 266Q108 282 151 252Z'))
 ][i]
 return (i===1?path('M112 42Q150 25 188 42L185 47Q150 35 115 48','#e7b6ff'):'')+
 both(path('M150 31Q88 11 76 90L92 119Q94 77 150 58Z'))+
 [path('M175 36C156 106 65 54 84 151C36 86 97 1 152 24Z')+path('M91 82Q109 34 162 34Q118 46 91 82',light),
 path('M150 33Q82 30 88 122Q96 79 150 56Q207 79 212 122Q217 30 150 33'),
 path('M85 88L92 49Q150 -7 208 49L215 88L177 83L169 64L170 83L108 83L109 64L103 85Z')][i]+
 both(path('M85 67Q91 37 126 34Q103 39 85 67',light))
}
const arms=both(path('M111 195Q83 184 79 229L60 317L46 393Q36 407 42 432Q53 450 54 423L59 408Q63 426 65 412L63 392L89 320L110 246Z',skin))
const legs=both(path('M104 330Q77 372 102 502Q93 542 115 653L134 653L142 496L151 355Z',skin))
function pants(i){
 if(i===1)return path('M101 313H199L228 434Q150 449 72 434Z')+both(path('M119 332L111 437L92 435Z',shade))+path('M77 418Q150 430 223 418L225 424Q150 436 75 424',white)
 return both(path(i===0?'M151 315H101Q79 362 92 485L81 637Q112 649 144 640L151 368Z':'M151 315H101Q77 365 98 502Q91 531 111 635H138L145 500L151 367Z')+
 path('M95 357Q119 355 128 326H122Q119 345 95 357M101 486L139 498L103 491M103 610L136 623L110 617',shade)+
 (i===0?path('M82 626Q109 637 144 629V642Q110 651 80 639Z',light):''))+
 path('M100 318H200V332H100',shade)+oval(150,325,4,4,'#ffdea3')
}
function shoes(i){
 return both(path(['M107 640H137L141 683Q118 697 76 685Q72 665 96 660Z','M99 549H143L138 685H74Q73 666 99 661L108 650Z','M98 657Q127 674 137 647L140 685H76Q73 664 98 657'][i])+
 path('M75 678Q106 684 141 677V687Q107 693 75 686Z',i===0?white:'#46283e')+
 (i===0?path('M101 648L122 654M97 654L118 660M93 660L114 666','none','stroke="white" stroke-width="4"'):i===1?path('M98 549H144V564H98',shade):oval(102,665,9,4,'#ffe695')))
}
function shirt(i){
 return both(path('M151 209L123 182L98 190L94 241Q111 277 98 319H151Z',i===0?white:undefined)+
 path(['M124 181L95 190Q75 191 71 234L50 319Q35 360 46 380L68 386L104 277L95 324H141L137 207Z','M102 188Q79 190 66 242L98 254L110 210Z','M104 189Q69 186 70 247L46 331Q32 377 67 385L105 273Z'][i],i===0?white:undefined)+
 (i===0?path('M123 181L141 209V324H94L102 277L94 241L95 190Z')+path('M102 281L121 297L116 302L98 287M96 305H141V315H96',white)+path('M46 361L73 369L67 389L42 382Z'):'' )+
 path('M80 214L96 247L91 244M104 264L133 282L105 272',shade))+
 (i===2?path('M119 180L126 165H174L181 180L168 209H132Z')+path('M135 210V251M165 210V251','none','stroke="white" stroke-width="3"')+path('M125 262H175L196 301H104Z',shade):'')+
 (i===0?[226,250,274,298].map(y=>oval(129,y,3,3,white)).join('')+path('M169 243L177 224H183L191 243H185L180 230L175 243',white):'')
}
