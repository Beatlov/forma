G.market=marketState();G.books=startBooks();G.shop=retail();G.shop.installed=true
function locked(i){return G.orders.list.some(o=>o.model===i)||G.branches.some(b=>b.orders.list.some(o=>o.model===i))}
function newOrders(){
 G.orders={seq:0,list:[],next:G.time,turn:0,log:[]}
 updateOrders()
}
function design(model){
 let b=G.orders
 b.list.unshift({id:++b.seq,model,i:2,title:'Модель · '+G.recipes[model][0],accepted:true,duration:8})
}
function archive(o,status){
 let b=G.orders
 b.list.splice(b.list.indexOf(o),1)
 b.log.unshift(o.title+' · '+status)
 b.log.length=Math.min(8,b.log.length)
}
function updateOrders(){
 let b=G.orders
 for(let o of [...b.list])if(G.time>=o.end){
  let p=G.people.find(p=>p.order===o.id)
  if(p)cancel(p)
  archive(o,o.accepted?'Срок истёк':'Пропущен')
 }
 if(G.time<b.next)return
 let ids=G.recipes.map((r,i)=>r[5]?i:-1).filter(i=>i>=0)
 let n=b.turn++,i=ids[n%ids.length],r=G.recipes[i],k=Math.floor(n/ids.length)%3
 let duration=r[4]+(i===2?k*4:0)
 let title=['Кафе «Маяк»','Студия «Линия»','Отель «Парк»'][k]+' · '+(i===2?['чертёж стойки','чертёж стеллажа','чертёж шкафа'][k]:r[0])
 b.list.push({id:++b.seq,i,title,duration,price:i===2?1200+300*k:Math.min(1800,r[3]),end:G.time+duration+82})
 b.next=G.time+120
}
function acceptOrder(id){
 let o=G.orders.list.find(o=>o.id===id)
 if(o&&G.time<o.end)o.accepted=true
 hud()
}
function availableOrder(i){
 return G.orders.list.find(o=>o.i===i&&o.accepted&&!G.people.some(p=>p.order===o.id))
}
function ordersHud(){
 let b=G.orders,el=$('contracts')
 let html='<small>До следующего предложения '+Math.ceil((b.next-G.time)*2)+' игр. мин. Назначьте процесс сотруднику через «Должности». Для новой мебели нужен процесс «Проектирование».</small>'+b.list.map(o=>{
 let p=G.people.find(p=>p.order===o.id)
 return sec('<b>'+esc(o.title)+'</b><small>'+T[G.recipes[o.i][1]]+' · от '+o.duration+' с · '+(o.model!=null?'Для производства, без оплаты':fmt(o.price)+' · осталось '+Math.ceil((o.end-G.time)*2)+' игр. мин.')+'</small>'+(p?'В работе · '+esc(p.n):o.accepted?'В очереди':btn('Принять','acceptOrder('+o.id+')')))
 }).join('')+'<b>История</b>'+b.log.map(t=>sec(esc(t))).join('')
 if(el.lastHtml!==html){el.innerHTML=html;el.lastHtml=html}
}
newOrders()
G.branches=[]
