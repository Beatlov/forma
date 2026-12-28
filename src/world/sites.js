const districts=[
 {name:'Слобода',type:'Мастерская',w:30,rent:120000,price:720000,traffic:100,color:'#f3bf66'},
 {name:'Промзона',type:'Ангар',w:42,rent:84000,price:550000,traffic:70,color:'#83c8ea'},
 {name:'Набережная',type:'Павильон',w:34,rent:204000,price:1200000,traffic:145,color:'#83dcb0'}
]
G.site={id:0,owned:false}
const district=()=>districts[G.site.id],rentMonth=()=>G.site.owned?0:district().rent
function moveIssue(w){
 if(w>=W())return ''
 if(G.shop.line.some(v=>v.phase&&(v.x>=w||v.path.some(a=>a.x>=w))))return 'Дождитесь выхода покупателей'
 const o=G.objs.find(o=>o.x+o.w>w)
 if(o)return 'За границей помещения · '+T[o.t]+' ('+(o.x+1)+', '+(o.y+1)+'). Переместите объект.'
 for(let key in G.edges){
  let [x,y,v]=key.split(',').map(Number)
  if(x>=w&&x<W()&&(v||y>0&&y<H))return 'Уберите перегородку в правой части · '+(x+1)+', '+(y+1)
 }
 let p=G.people.find(p=>p.x>=w||p.path.some(q=>q.x>=w))
 return p?'За границей помещения сотрудник или маршрут · '+p.n:''
}
function resizeSite(id){
 const old=W(),w=districts[id].w
 if(old!==w){
  for(let y=0;y<H;y++){delete G.edges[edge(old,y,1)];G.edges[edge(w,y,1)]=7}
  for(let x=Math.min(old,w);x<Math.max(old,w);x++)for(let y of [0,H]){
   let k=edge(x,y,0)
   if(w>old)G.edges[k]=7
   else delete G.edges[k]
  }
  // Queue and target IDs encode coordinates with the previous floor width.
  const rekey=n=>n%old+Math.floor(n/old)*w
  for(let p of G.people){
   if(p.retailTask?.bin!=null)p.retailTask.bin=rekey(p.retailTask.bin)
   if(p.target!=null)p.target=rekey(p.target)
   for(let a of p.queue||[])if(a[2]!=null)a[2]=rekey(a[2])
  }
 }
 G.site.id=id
}
function quoteSite(id,buy){
 let d=districts[id],same=id===G.site.id
 let sale=!same&&G.site.owned?Math.round(district().price*.85):0
 let cost=buy?d.price:0,fee=same?0:12000,left=G.money+sale-cost-fee
 let error=branch(id)?'Здесь уже работает филиал':same&&(!buy||G.site.owned)?'Помещение уже используется':moveIssue(d.w)||(left<0?'Не хватает '+fmt(-left):'')
 return {sale,cost,fee,left,error}
}
function dealSite(id,buy){
 const q=quoteSite(id,buy),d=districts[id]
 if(q.error)return say(q.error)
 if(q.sale)account('property',-q.sale,'Продажа · '+district().name)
 if(q.cost)account('property',q.cost,'Покупка · '+d.name)
 if(q.fee)account('relocation',q.fee,'Переезд · '+d.name)
 for(let b of G.branches)if(b.dispatch?.id===G.site.id)b.dispatch.id=id
 resizeSite(id);G.site.owned=buy
 fit();openTab(11);save(true);say(d.name+' · '+(buy?'Собственность':'Аренда'))
}
function cityMap(){
 let art='<svg viewBox="0 0 152 58" width="100%" shape-rendering="crispEdges" aria-label="Схема районов">'
 const rect=(x,y,w,h,c)=>art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 rect(0,0,152,58,'#36574b')
 rect(0,24,152,9,'#273540')
 for(let x of [47,99])rect(x,0,7,58,'#273540')
 for(let x=0;x<152;x+=8)rect(x,28,4,1,'#b3aa8a')
 for(let x=0;x<152;x+=4)rect(x,52-Math.round(Math.sin(x/12)*3),4,10,'#407e90')
 districts.forEach((d,i)=>{
  let x=4+i*52
  for(let j=0;j<4;j++){
   let l=x+j*10
   rect(l,36,8,11,'#223b3b');rect(l,35,8,9,'#728081');rect(l+1,36,6,2,'#9baba2')
   rect(l,48,3,3,'#628b55')
  }
  let w=Math.round(d.w*.8),l=x+20-Math.floor(w/2)
  rect(l-1,6,w+2,17,'#203539');rect(l,5,w,15,d.color);rect(l+2,7,w-4,9,'#526776')
  for(let a=3;a<w-4;a+=6)rect(l+a,8,4,6,'#92a7a5')
  if(G.site.id===i){rect(l-2,2,w+4,2,'#fff6d8');rect(l+Math.floor(w/2)-2,20,5,4,'#fff6d8')}
 })
 return art+'</svg>'
}
function cityView(){
 let here=district()
 return cityMap()+btn("Открыть филиал","openTab(12)")+'<small>Сейчас · '+here.name+' · '+(G.site.owned?'собственность':'аренда')+'<br>Переезд 12 000 ₽. Планировка, запасы и задачи сохраняются. Поток влияет на частоту выбора магазина до учёта конкуренции.</small>'+
 districts.map((d,i)=>{
 if(branch(i))return sec(btn(d.name+' · перейти в филиал','switchBranch('+i+')'))
 let same=i===G.site.id
 return sec('<b style="color:'+d.color+'">'+(i+1)+' · '+d.name+'</b>'+(same?' · Вы здесь':'')+'<br>'+d.type+' · '+d.w*4+' м² · '+d.w+' × 16 кл.<small>Поток '+d.traffic+'% · аренда '+fmt(d.rent)+' за 30 дней<br>Покупка '+fmt(d.price)+'</small>'+
 (same&&G.site.owned?'В собственности':(same?'':btn('Арендовать','openTab(11,'+(2*i)+')')+' ')+btn(same?'Выкупить':'Купить','openTab(11,'+(2*i+1)+')'))+
 (Math.floor(edit/2)===i?'<div id="terms"></div>'+btn('Подтвердить','dealSite('+i+','+!!(edit%2)+')')+' '+btn('Отмена','openTab(11)'):''))
 }).join('')
}
function cityHud(){
 if(edit<0)return
 let id=Math.floor(edit/2),buy=!!(edit%2),q=quoteSite(id,buy)
 $('terms').innerHTML='<small>'+(buy?'Покупка · '+fmt(q.cost):'Аренда · '+fmt(districts[id].rent)+' за 30 дней')+(q.sale?'<br>Продажа прежнего здания за 85% · +'+fmt(q.sale):'')+'<br>Переезд · '+fmt(q.fee)+'<br>Останется '+fmt(q.left)+'</small>'+(q.error?'<small style="color:#ffb792">'+esc(q.error)+'</small>':'')
}
