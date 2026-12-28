const localKeys=['site','edges','objs','people','roles','jobs','items','recipes','orders','shop','market','nextSupply','dispatch','autoOrders','nextReview']
const copyData=x=>JSON.parse(JSON.stringify(x))
function swapBranch(b){
 for(let k of localKeys){let v=G[k];G[k]=b[k];b[k]=v}
}
function atBranch(b,fn){
 const prev=tab
 swapBranch(b);tab=-1
 try{return fn()}finally{swapBranch(b);tab=prev}
}
function branch(id){return G.branches.find(b=>b.site.id===id)}
function switchBranch(id){
 const b=branch(id);if(!b)return
 swapBranch(b);openTab(12);fit();save(true)
}
function startBranch(id){
 if(!districts[id]||G.site.id===id||branch(id))return
 if(G.money<29200)return say('Для открытия нужно 29 200 ₽')
 let b=JSON.parse(initial)
 b.items=G.items.map(a=>[a[0],a[1],0,a[3].slice()])
 b.recipes=copyData(G.recipes);for(let r of b.recipes)r[6]=0
 b.jobs=copyData(G.jobs);b.roles=copyData(G.roles);b.people=[]
 b.objs=[obj(0,22,1),obj(0,26,1),obj(5,22,4),obj(5,23,4)]
 b.shop.open=false
 atBranch(b,()=>{resizeSite(id);newOrders()})
 G.branches.push(Object.fromEntries(localKeys.map(k=>[k,b[k]])))
 account('build',17200,'Тара · '+districts[id].name)
 account('logistics',12000,'Открытие · '+districts[id].name)
 switchBranch(id);say('Филиал открыт · '+district().name)
}
function freightStock(b,k){
 const i=+k.slice(1)
 return k[0]==='m'?b.items[i][2]:b.recipes[i][6]
}
function deliver(id,k,n){
 const b=branch(id),i=+k.slice(1),raw=k[0]==='m'
 if(!b||!Number.isInteger(n)||n<1||!(/^[gm]\d+$/.test(k))||!(raw?G.items[i]:G.recipes[i]&&!G.recipes[i][5]&&!locked(i)))return 'Проверьте груз и количество'
 if(G.money<200)return 'На доставку нужно 200 ₽'
 if(freightStock(G,k)<n)return 'Недостаточно свободного запаса'
 let plan=[],left=n
 for(const o of bins())if(o.k===k&&left){
  let v=Math.min(left,o.qty-(o.res||0))
  if(v>0){plan.push([o,v]);left-=v}
 }
 if(left)return 'Груз зарезервирован'
 if(!atBranch(b,()=>put(k,n)))return 'У получателя нет места · '+T[spec(k)[0]]
 for(const [o,v] of plan){o.qty-=v;tidy(o)}
 if(raw){G.items[i][2]-=n;b.items[i][2]+=n}
 else{G.recipes[i][6]-=n;b.recipes[i][6]+=n}
 account('logistics',200,'Доставка → '+districts[id].name+' · '+label(k)+' × '+n)
 return ''
}
function manager(){return G.people.find(p=>p.manager)}
function appoint(){
 let i=Number($('lead').value)
 G.people.forEach((p,j)=>p.manager=i===j)
 if(!manager()){G.dispatch=null;G.autoOrders=false}
 render()
}
function freight(auto){
 const id=num('receiver'),k=$('cargo').value,n=num('units')
 if(!n)return say('Укажите количество')
 if(!auto){let error=deliver(id,k,n);hud();return say(error||'Поставка доставлена')}
 if(!manager())return say('Сначала назначьте управляющего')
 G.dispatch={id,k,n};G.nextReview=G.time;render()
}
function supervise(){
 if(!manager()||G.time<(G.nextReview||0))return
 G.nextReview=G.time+5
 if(G.autoOrders)for(let o of G.orders.list){
  if(!o.accepted&&G.people.some(p=>G.roles[p.role][2].some(j=>G.jobs[j][1]===o.i&&G.jobs[j][2].every(([t])=>G.objs.some(b=>b.t===t)))))o.accepted=true
 }
 let a=G.dispatch
 if(!a)return
 let b=branch(a.id)
 if(!b){G.dispatch=null;return}
 let gap=a.n-freightStock(b,a.k)
 a.status=gap<=0?'Запас достаточен':deliver(a.id,a.k,gap)||'Доставлено · '+gap
}
function networkView(){
 let a=G.dispatch
 return '<b>Сейчас · '+district().name+'</b><small>Общий баланс. Все филиалы работают одновременно. Нажмите на район для перехода.</small><section id="sites"></section>'+
 sec('<b>Управляющий</b><select id="lead"><option value="-1">Без управляющего</option>'+G.people.map((p,i)=>'<option value="'+i+'" '+(p.manager?'selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select>'+btn('Применить','appoint()')+
 (manager()?'<small>Совмещает с основной работой. Проверка каждые 5 с.</small>'+btn('Приём заказов · '+(G.autoOrders?'вкл.':'выкл.'),'G.autoOrders=!G.autoOrders;render()',G.autoOrders):'<small>Назначьте сотрудника для автоматических поставок и приёма заказов.</small>'))+
 (G.branches.length?sec('<b>Поставка из филиала</b><label>Получатель<select id="receiver">'+G.branches.map(b=>'<option value="'+b.site.id+'">'+districts[b.site.id].name+'</option>').join('')+'</select></label><label>Груз<select id="cargo">'+G.items.map((v,i)=>'<option value="m'+i+'">'+esc(v[0])+'</option>').join('')+G.recipes.map((r,i)=>r[5]||locked(i)?'':'<option value="g'+i+'">'+esc(r[0])+'</option>').join('')+'</select></label><small id="stocks"></small>'+field('units','Количество или целевой запас',1,'number')+btn('Отправить · 200 ₽','freight(false)')+
 (manager()?'<small>Один маршрут. Управляющий докупать груз не будет. Каждая доставка стоит 200 ₽.</small>'+btn('Пополнять до цели','freight(true)'):'')+
 (a?'<small>'+esc(label(a.k))+' → '+districts[a.id].name+' до '+a.n+'</small><small id="dispatch"></small>'+btn('Остановить','G.dispatch=null;render()'):'') ):'')+
 districts.map((d,i)=>i===G.site.id||branch(i)?'':sec('<b>'+d.name+' · '+d.w*4+' м²</b><small>Аренда '+fmt(d.rent)+' за 30 дней · поток '+d.traffic+'%. Включены 2 паллеты и 2 коробки. Без персонала и оборудования. Касса закрыта.</small>'+btn('Открыть филиал','openTab(12,'+i+')')+(edit===i?'<small>Открытие 12 000 ₽ и тара 17 200 ₽. Аренда начисляется сразу. Закрыть филиал пока нельзя.</small>'+btn('Подтвердить · 29 200 ₽','startBranch('+i+')')+' '+btn('Отмена','openTab(12)'):''))).join('')
}
function networkHud(){
 let html=[G,...G.branches].map(b=>(b===G?'<b>'+district().name+'</b>':btn(districts[b.site.id].name,'switchBranch('+b.site.id+')'))+'<small>Штат '+b.people.length+' · розница '+fmt(b.shop.revenue)+' · '+(b.site.owned?'собственность':'аренда '+fmt(districts[b.site.id].rent))+(b.people.some(p=>p.shortage?.length)?' · нехватка сырья':'')+'</small>').join('')
 if($('sites').last!==html){$('sites').last=html;$('sites').innerHTML=html}
 if(G.dispatch)$('dispatch').textContent=G.dispatch.status||'Ожидает проверки'
 if(!G.branches.length)return
 let b=branch(num('receiver')),k=$('cargo').value
 if(b&&k)$('stocks').textContent='Доступно здесь '+freightStock(G,k)+' · у получателя '+freightStock(b,k)
}
