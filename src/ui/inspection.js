function hud(){
 if(tab===0&&catalogMoney!==G.money)updateBudget()
 refreshCard()
 if(tab===13)$('saveStatus').textContent=saveError||(lastSaved?'Автосохранение · '+new Date(lastSaved).toLocaleTimeString('ru-RU'):'Первое автосохранение через 10 секунд')
 if(tab===12)networkHud();if(tab===11)cityHud();stockAlert();if(tab===10)ordersHud();if(tab===9)marketHud();if(tab===8)financeHud();$('cash').style.color=G.money<0?'#ff9b88':'#97e3bd';if(tab===7)shopHud();if(tab===14&&G.objs[edit]?.t===15)$('tillInfo').innerHTML=registerView(G.objs[edit])
$('cash').textContent=fmt(G.money);let t=Math.floor(G.time*2)+480;$('clock').textContent='День '+(1+Math.floor(t/1440))+' · '+[Math.floor(t/60)%24,t%60].map(n=>String(n).padStart(2,'0')).join(':')
if(tab===1)G.people.forEach((p,i)=>{$('p'+i).textContent=p.state+' · '+p.count+' шт. · энергия '+Math.round(p.e)+'% · настроение '+p.m+'%';$('e'+i).value=p.e})
if(tab===5){$('capacity').textContent=summary();G.items.forEach((a,i)=>$('i'+i).textContent=a[2]+' доступно · '+T[a[3][0]]+' × '+a[3][1]);G.recipes.forEach((r,i)=>$('r'+i).textContent=r[5]?r[6]+' услуг':r[6]+' шт. · '+fmt(r[6]*r[3])+(r[5]?'':' · '+T[r[7][0]]+' × '+r[7][1]))}}
function valid(o){return !!o&&placement(o,moving).ok}
function point(e){pointer=[(e.clientX-ox)/z,(e.clientY-oy)/z];return [Math.floor((e.clientX-ox)/z),Math.floor((e.clientY-oy)/z)]}
function ghost(){if(!hover||tool<0&&!moving)return;return obj(moving?moving.t:tool,...hover,rot)}
// Selection belongs to the viewport, never to a saved enterprise.
const starterTill={x:17,y:12,w:2,h:1}
// Inspector state belongs to the current map only. Never serialize live references.
function dismissCard(){
 card.subject=null;card.trail=[];card.links=[]
 $('inspector').hidden=true
}
function cardBack(){
 while(card.trail.length){
  let old=card.trail.pop()
  if(!present(old.subject))continue
  view.items=[old.subject]
  ;[ox,oy,z]=old.camera
  inspect(old.subject,true);selectionBar();$('inspector').scrollTop=old.scroll
  return
 }
 clearMap()
}
function followCard(i){
 let next=card.links[i]
 if(!next||!present(next))return refreshCard()
 card.trail.push({subject:card.subject,camera:[ox,oy,z],scroll:$('inspector').scrollTop})
 if(card.trail.length>32)card.trail.shift()
 view.items=[next];view.last=null
 inspect(next,true);selectionBar();focusMap()
}
function inspect(a,keep=false){
 if(!keep)card.trail=[]
 card.subject=a
 card.access=!a.w||!!walkFrom(entrance,a)
 let el=$('inspector')
 el.hidden=false
 el.innerHTML='<div class="panelHead"><div class="groupTitle">'+
 (card.trail.length?btn('← Назад','cardBack()'):'')+
 '<h2>Свойства</h2><button aria-label="Свернуть свойства" onclick="dismissCard();selectionBar()">−</button><button aria-label="Закрыть свойства" onclick="clearMap()">×</button></div></div>'+
 '<div class="cardTitle"><canvas id="portrait" width="96" height="96"></canvas><div><small>'+
 (G.people.includes(a)?'Сотрудник':a.w?'Объект':'Посетитель')+'</small><b>'+esc(titleOf(a))+'</b></div></div>'+
 '<div id="facts"></div><div id="relations"></div><div id="commands"></div>'
 el.scrollTop=0
 portrait(a);refreshCard()
}
function visitState(v){
 if(v.end)return 'Выход · '+v.end
 if(v.phase==='queue'){
  if(v.rank)return 'В очереди · впереди '+v.rank
  if(v.path.length)return 'Идёт к кассе'
  if(tills().some(o=>o.rid===v.counter&&o.staff)&&!G.people.some(p=>p.retailTask?.cash===v.id&&!p.path.length))
   return G.people.some(p=>p.cashier)?'Ждёт кассира':'Нет кассира'
  return 'Оплата на кассе'
 }
 if(v.phase==='shelf'||!v.phase&&v.pos!==desk)return stage(v)
 if(requestHelp(v))return requestHelp(v)+' · '+(G.people.some(p=>p.seller)?'ждёт продавца':'нет продавца')
 if(v.mode?.[1]==='2'&&!G.recipes[v.item][6])return 'Ждёт выпуск'
 return stage(v)
}
function refreshCard(){
 let a=card.subject
 if(!a)return
 if(!present(a))return cardBack()
 let rows='',actions='',links=[],state='',task='',progress=''
 const row=(k,v)=>rows+='<div><span>'+k+'</span><b>'+esc(v)+'</b></div>'
 const link=o=>{if(o&&o!==a&&present(o)&&!links.includes(o))links.push(o)}
 const go=(name,cmd)=>actions+=btn(name,cmd)
 const work=p=>{
  let job=G.jobs[p.job],step=p.queue?.[p.step]
  if(!job)return p.rest?'Отдых':p.retailTask?p.state:''
  let rec=G.recipes[job[1]]
  row('Этап',(p.step+1)+' из '+p.queue.length)
  let needs=rec[2].map((n,i)=>n?G.items[i][0]+' × '+n:'').filter(Boolean)
  if(needs.length)row('По рецепту',needs.join(', '))
  if(p.working&&step?.[1])progress='<progress aria-label="Ход операции" max="1" value="'+Math.max(0,1-p.wait/step[1])+'"></progress>'
  for(let s of p.queue)if(s[2]!=null)link(at(s[2]))
  return job[0]+(step?.[4]?' · '+step[4]:'')
 }
 if(G.people.includes(a)){
  let role=G.roles[a.role],dest=at(a.target),rt=a.retailTask
  state=a.state
  row('Должность',role[0]);row('За 30 дней',fmt(role[1]))
  row('Энергия',Math.round(a.e)+'%');row('Настроение',Math.round(a.m)+'%');row('Выполнено',a.count)
  if(dest){row('Цель',titleOf(dest));link(dest)}
  if(rt){link(G.objs.find(o=>o.rid===rt.id));link(G.shop.line.find(v=>v.id===(rt.cash??rt.visit)))}
  task=work(a)
  if(a.shortage?.length||state==='Склад заполнен')go('Склад','openTab(5)')
  if(state.startsWith('Нет оборудования'))go('Строительство','openTab(0)')
  if(/заказ|чертёж/.test(state))go('Заказы','openTab(10)')
  go('Изменить должность','showSelected()');go('Обязанности в зале','openTab(7)')
 }else if(G.shop.line.includes(a)){
  state=visitState(a)
  let cart=a.cart||[],receipt=G.shop.log.find(x=>x[0]===a.id)
  task=G.recipes[a.item]?.[0]||'Посещение'
  if(a.end&&receipt?.[5]?.length)task=receipt[5].map(i=>G.recipes[i][0]).join(', ')
  if(cart.length)row('Корзина',cart.map(x=>G.recipes[x.i][0]).join(', '))
  if(a.price!=null)row(a.ok?'Оплачено':cart.length?'В корзине':'Предложение',fmt(cart.length?cart.reduce((sum,x)=>sum+x.price,0):a.price))
  if(a.time!=null)row('Визит',Math.floor(a.time)+' из '+Math.ceil(a.limit)+' с')
  if(a.waiting!=null)row('Ожидание',Math.floor(a.waiting)+' с')
  link(rack(a.rid));for(let x of cart)link(rack(x.rid))
  if(a.counter!=null||!a.phase)link(a.counter?tills().find(o=>o.rid===a.counter):starterTill)
  for(let p of G.people)if(p.retailTask?.visit===a.id||p.retailTask?.cash===a.id)link(p)
  if(state==='Ждёт выпуск')go('Процессы','openTab(3)')
  go('Покупатели','openTab(7)')
 }else{
  let starter=a===starterTill,p=G.people.find(p=>p.target===a.x+a.y*W())
  state=p?(p.path.length?'Сотрудник в пути':'Занят'):'Свободен'
  row('Назначение',products[starter?15:a.t].use);row('Габариты',sizeText(starter?15:a.t,a.r));row('Место на сетке',a.w+' × '+a.h+' кл.');row('Клетка',(a.x+1)+', '+(a.y+1))
  if(!starter)row('От входа',card.access?'Есть проход':'Нет прохода')
  if(p){link(p);task=work(p)||p.state}
  if(starter||a.t===15){
   let till=starter?G.shop:a,q=queueAt(a.rid||0)
   if(starter)q.push(...G.shop.line.filter(v=>!v.phase&&!v.end))
   state=starter?hintOf(a):a.staff&&!G.people.some(p=>p.cashier)?'Нет кассира':hintOf(a)
   row('Очередь',q.length);row('Чеки',till.receipts||0)
   row('Загрузка',Math.round(100*(till.busy||0)/Math.max(1,G.time-(till.since??0)))+'%')
   q.forEach(link)
   if(!starter)go('Режим кассы','showSelected()')
   go('Покупатели','openTab(7)')
  }else if(a.t>=10){
   state=a.sale?hintOf(a):'Выкладка не настроена'
   if(a.sale){row('Цена',fmt(a.sale.price));row('В резерве',a.held||0)}
   row('Продано',a.sold||0)
   for(let v of G.shop.line)if(v.rid===a.rid||v.cart?.some(x=>x.rid===a.rid))link(v)
   go('Настроить выкладку','showSelected()')
  }else if([0,5].includes(a.t)){
   state=detail(a)
   for(let q of G.people)if(q.queue?.some(s=>s[2]===a.x+a.y*W()))link(q)
   go('Склад','openTab(5)')
  }else if(a.t>=1&&a.t<=3){
   if(!p)state='Свободен · нет активной операции'
   go('Процессы','openTab(3)')
  }
  if(!starter)go('Перенести','moveSelected()')
 }
 if(innerWidth<=850){go('В центр','focusMap()');go('Группа','dismissCard();view.multi=true;selectionBar()')}
 let facts='<div class="condition">'+esc(state)+'</div>'+(task?'<strong>'+esc(task)+'</strong>'+progress:'')+'<div class="readings">'+rows+'</div>'
 let relations=links.length?'<h3>Связи</h3>'+links.map((o,i)=>btn(esc(titleOf(o))+' →','followCard('+i+')')).join(''):''
 card.links=links
 for(let [id,html] of [['facts',facts],['relations',relations],['commands',actions]]){
  let node=$(id)
  if(node._last!==html){node.innerHTML=html;node._last=html}
 }
}

