const lane=[[11,18],[12,18],[13,18],[14,18],[14,17],[14,16],[14,15],[14,14],[14,13],[15,13],[16,13],[17,13],[17,14],[16,14],[15,14],[15,15],[15,16],[15,17],[16,17],[17,17],[18,17],[19,17],[20,17]]
const desk=11,zone=(x,y)=>inside(x,y)&&(lane.some(a=>a[0]===x&&a[1]===y)||(x===17||x===18)&&y===12)
const modes=['Самообслуживание','Через продавца','По образцу'],plans=['000','101','010']
const displays=()=>G.objs.filter(o=>o.t>=10&&o.t<15),rack=id=>displays().find(o=>o.rid===id)
function prepareRack(o){
 o.rid=G.shop.lastObject=1+Math.max(G.shop.lastObject||0,...G.objs.map(a=>a.rid||0))
 o.since=G.time
 o.units=0
}
function compatible(t,m){
 if(typeof m!=='string'||!/^[01][012][012]$/.test(m))return false
 if(t===13&&m[1]==='0')return false
 return !([11,12].includes(t)&&m[0]==='0'&&m[1]==='0')
}
function defaultMode(t,m=G.shop.standard){
 return compatible(t,m)?m:plans[t===13?2:[11,12].includes(t)?1:0]
}
function modeName(m){return modes[plans.indexOf(m)]||'Свой'}
function availableAt(o){
 let f=o.sale
 return o.units>(o.held||0)&&(f.mode[1]!=='1'||G.recipes[f.i][6]>0||f.sample)
}
function locations(i){return displays().filter(o=>o.sale?.i===i)}
function bestRack(i){return locations(i).filter(availableAt).sort((a,b)=>a.sale.price-b.sale.price)[0]}
function retailPrice(i){return bestRack(i)?.sale.price??offer(i).price}
function stockFor(i){return locations(i).length?!!bestRack(i):G.recipes[i][6]>0}
function takeOne(i,b=bins().find(b=>b.k==='g'+i&&b.qty)){
 if(!b||b.k!=='g'+i||!b.qty)return false
 b.qty--;G.recipes[i][6]--;tidy(b);return true
}
function requestHelp(v){
 let m=v.mode
 return m&&(m[0]==='1'&&!v.advised?'Консультация':m[2]==='1'&&!v.charged?'Оплата у продавца':'')
}
function displayCheckout(v){
 let o=rack(v.rid),m=v.mode
 if(!o?.units||o.units<=(o.held||0))return result(v,'Нет на витрине')
 if(requestHelp(v))return
 if(m[1]==='2'&&!G.recipes[v.item][6])return
 if(m[1]!=='0'&&!takeOne(v.item)){
  if(!v.sample)return result(v,'Нет на складе')
  o.units--
 }else if(m[1]==='0')o.units--
 result(v,null)
}
function stage(v){
 if(v.phase)return v.end?'Выход':v.phase==='shelf'?'К витрине № '+v.rid:v.phase==='queue'?'Касса '+(v.counter?'№ '+v.counter:'у входа')+' · '+(v.rank+1)+' в очереди':requestHelp(v)||'Получение товара'
 if(v.pos!==desk)return 'В очереди'
 return requestHelp(v)||(v.mode?.[1]==='2'&&!G.recipes[v.item][6]?'Ждёт выпуск':v.mode?.[2]==='2'?'Оплата при выдаче':v.charged?'Выдача':'Оплата на кассе')
}
// Keep a place in the source container until delivery or cancellation.
function finishCarry(task,abort){
 if(!task?.arrived)return
 let b=at(task.bin)
 b.picked--
 if(abort){b.qty++;G.recipes[task.item][6]++}
 else{let o=rack(task.id);o.units++;o.manual=false}
 tidy(b)
}
function retailWork(p){
 let task=p.retailTask
 if(task){
  if(task.cash){
   if(G.shop.line.some(v=>!v.end&&v.id===task.cash))return true
   p.retailTask=null;p.target=null;p.e=Math.max(0,p.e-1);return true
  }
  let o=rack(task.id),v=G.shop.line.find(a=>a.id===task.visit&&!a.end)
  p.target=null
  if(o?.sale&&task.bin!=null&&!task.arrived){
   let b=at(task.bin)
   if(b?.k==='g'+o.sale.i&&b.qty&&route(p,o.t,o.x+W()*o.y)){
    task.item=o.sale.i;b.picked=(b.picked||0)+1;takeOne(task.item,b);task.arrived=true;p.state='Выкладка';p.wait=1;return true}
  }else if(task.arrived){
   finishCarry(task,false)
  }else if(v&&requestHelp(v))v[v.mode[0]==='1'&&!v.advised?'advised':'charged']=true
  p.retailTask=null;p.e=Math.max(0,p.e-1);p.wait=.3;p.state='Готов';return true
 }
 for(let duty of [[0,1,2],[1,0,2],[2,0,1]][p.priority||0]){
 if(duty===0&&cashierWork(p))return true
 if(duty===1&&p.seller){
 let v=G.shop.line.find(v=>!v.end&&servicePoint(v)&&requestHelp(v)&&!G.people.some(q=>q.retailTask?.visit===v.id))
 if(p.seller&&v&&!G.people.some(q=>q.retailTask?.visit===v.id)){
  let o=rack(v.rid)
  if(o&&route(p,o.t,o.x+W()*o.y)){
   p.retailTask={id:o.rid,visit:v.id};p.state=requestHelp(v);p.wait=1;return true
  }
 }
 }
 if(duty===2&&p.loader)for(let o of displays().sort((a,b)=>a.units-b.units)){
  let f=o.sale
  if(!f||o.units>=f.cap||!f.auto&&!o.manual||G.people.some(q=>q.retailTask?.id===o.rid))continue
  for(let b of bins())if(b.k==='g'+f.i&&b.qty&&route(p,b.t,b.x+W()*b.y)){
   p.retailTask={id:o.rid,bin:b.x+W()*b.y};p.state='За товаром';return true
  }
 }
 }
 return false
}
function rackBusy(o){return o.t===15?tillBusy(o): G.people.some(p=>p.retailTask?.id===o.rid)||G.shop.line.some(v=>!v.end&&(v.rid===o.rid||v.cart?.some(a=>a.rid===o.rid)))}
function unload(id){
 let o=rack(id)
 if(rackBusy(o))return say('Выкладка занята')
 if(o.units){
  if(!put('g'+o.sale.i,o.units))return say('Освободите место на складе')
  G.recipes[o.sale.i][6]+=o.units;o.units=0
 }
 o.sale=null;o.manual=false;render()
}
