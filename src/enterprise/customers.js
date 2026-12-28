const tills=()=>G.objs.filter(o=>o.t===15)
const counters=()=>[...(G.shop.installed?[{rid:0,x:17,y:12,w:2,h:1}]:[]),...tills()]
const entrance={x:14,y:15},exitDoor={x:15,y:15}
function aisle(p){
 return inside(p.x,p.y)&&!hit(p.x,p.y)&&!(G.shop.installed&&p.y===12&&[17,18].includes(p.x))
}
function beside(a,o){
 return dirs.some(([dx,dy])=>{
  let x=a.x+dx,y=a.y+dy
  return x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h&&!blocked(a.x,a.y,x,y)
 })
}
function walkFrom(p,to){
 let q=[{x:p.x,y:p.y}],seen=new Set([p.x+p.y*W()])
 for(let a of q){
  if(to.w?beside(a,to):a.x===to.x&&a.y===to.y){
   let path=[]
   while(a.prev){path.push({x:a.x,y:a.y});a=a.prev}
   return path.reverse()
  }
  for(let [dx,dy] of dirs){
   let x=a.x+dx,y=a.y+dy,key=x+y*W()
   if(!seen.has(key)&&aisle({x,y})&&!blocked(a.x,a.y,x,y)){
    seen.add(key);q.push({x,y,prev:a})
   }
  }
 }
 return null
}
function pickDisplay(v,i,limit){
 let options=[]
 for(let o of locations(i)){
  if(!availableAt(o)||o.sale.price>limit)continue
  let path=walkFrom(v,o)
  if(path)options.push({o,path})
 }
 return options.sort((a,b)=>a.o.sale.price-b.o.sale.price||a.path.length-b.path.length)[0]
}
function visitDisplay(v,o,path){
 v.rid=o.rid;v.mode=o.sale.mode;v.sample=o.sale.sample;v.price=o.sale.price
 v.path=path;v.phase='shelf';v.advised=false;v.charged=false
}
function enterHall(v){
 G.shop.uid??=G.nextShop=1+Math.max(G.nextShop||0,...[G,...G.branches].map(b=>b.shop.uid||0))
 Object.assign(v,entrance,{phase:'take',path:[],cart:[],f:0,waiting:0,limit:v.limit+20,op:G.shop.uid+'-'+v.id})
 if(v.rid){
  let choice=pickDisplay(v,v.item,v.budget)
  if(!choice)return finishVisit(v,'Нет прохода к товару')
  visitDisplay(v,choice.o,choice.path)
 }
}
function holdItem(v){
 let o=rack(v.rid),a={i:v.item,price:v.price,rid:v.rid}
 if(o&&!o.units)return false
 if(!o||v.mode[1]!=='0'){
  let b=bins().find(b=>b.k==='g'+v.item&&b.qty)
  if(b){
   b.picked=(b.picked||0)+1;takeOne(v.item,b);a.bin=[b.x,b.y]
  }else if(!v.sample)return false
 }
 if(!a.bin){
  if(!o||o.units<=(o.held||0))return false
  o.held=(o.held||0)+1
 }
 v.cart.push(a)
 return true
}
function finishVisit(v,reason){
 if(v.end)return
 let s=G.shop,total=0
 for(let a of v.cart){
  let o=rack(a.rid)
  if(a.bin){
   let b=hit(...a.bin)
   b.picked--
   if(reason){b.qty++;G.recipes[a.i][6]++}
   tidy(b)
  }else{
   o.held--
   if(!reason)o.units--
  }
  total+=a.price
  if(o){
   if(reason)o.missed=(o.missed||0)+1
   else{o.sold=(o.sold||0)+1;o.turnover=(o.turnover||0)+a.price}
  }
 }
 if(!reason&&v.counter!=null){
  let o=v.counter?tills().find(o=>o.rid===v.counter):s
  o.receipts=(o.receipts||0)+1
 }
 s.visits=(s.visits||0)+1;s.waited=(s.waited||0)+v.waiting
 if(reason){
  let o=rack(v.rid)
  if(o&&!v.cart.some(a=>a.rid===v.rid))o.missed=(o.missed||0)+1
  s.missed=(s.missed||0)+(total||v.price)
 }
 v.price=total||v.price
 result(v,reason)
 v.cart=[];v.phase='out';v.path=walkFrom(v,exitDoor)||[];v.f=0
}
function queueAt(id){
 return G.shop.line.filter(v=>!v.end&&v.counter===id).sort((a,b)=>a.ticket-b.ticket)
}
function queuePlace(o,n){
 let path=walkFrom(entrance,o)
 if(!path)return null
 return [entrance,...path].reverse()[n]
}
function joinQueue(v){
 let best
 for(let o of counters()){
  let n=queueAt(o.rid).length,target=queuePlace(o,n)
  if(!target)continue
  let path=walkFrom(v,target)
  if(!path)continue
  let score=path.length+10*n+(o.staff&&!G.people.some(p=>p.cashier)?100:0)
  if(!best||score<best.score)best={o,path,n,score}
 }
 if(!best)return finishVisit(v,'Нет доступной кассы')
 let s=G.shop
 s.ticket=(s.ticket||0)+1
 Object.assign(v,{ticket:s.ticket,counter:best.o.rid,rank:best.n,path:best.path,phase:'queue'})
}
function servicePoint(v){return v.phase==='take'||!v.phase&&v.pos===desk}
function hallTick(v,dt){
 if(!v.end){
  v.time+=dt
  if(v.time>=v.limit)return finishVisit(v,v.phase==='queue'&&!v.rank&&tills().some(o=>o.rid===v.counter&&o.staff)&&!G.people.some(p=>p.retailTask?.cash===v.id)?'Нет кассира':v.phase==='take'?(requestHelp(v)?'Нет обслуживания':'Не дождался выпуска'):v.phase==='queue'?'Очередь':'Истекло время')
 }
 if(v.phase==='queue'){
  let n=queueAt(v.counter).indexOf(v)
  if(n!==v.rank){
   let o=counters().find(o=>o.rid===v.counter),point=o&&queuePlace(o,n)
   let path=point&&walkFrom(v,point)
   if(!path)return finishVisit(v,'Нет прохода к кассе')
   v.path=path;v.rank=n;v.f=0
  }
  if(n>0)v.waiting+=dt
 }
 if(v.path.length){
  let a=v.path[0]
  if(!aisle(a)||blocked(v.x,v.y,a.x,a.y)){
   if(v.end){v.path=walkFrom(v,exitDoor)||[];return}
   return finishVisit(v,'Проход перекрыт')
  }
  v.f+=dt*2.35
  if(v.f>=1){Object.assign(v,v.path.shift());v.stride=1-(v.stride||0);v.f-=1}
  return
 }
 if(v.end){v.gone=true;return}
 if(v.phase==='shelf'){v.phase='take';return}
 if(v.phase==='take'){
  if(v.rid&&!beside(v,rack(v.rid)))return finishVisit(v,'Нет прохода к товару')
  if(requestHelp(v)){v.waiting+=dt;return}
  if(!holdItem(v)){
   if(v.mode?.[1]==='2'){v.waiting+=dt;return}
   return finishVisit(v,'Нет товара')
  }
  if(v.mode?.[2]==='1'||v.mode?.[2]==='2')return finishVisit(v,null)
  if(v.cart.length===1){
   for(let i=0;i<G.recipes.length;i++){
    if(i===v.item||!offer(i).active||locked(i))continue
    let choice=pickDisplay(v,i,v.budget-v.price)
    if(choice?.o.sale.mode==='000'){
     v.item=i;visitDisplay(v,choice.o,choice.path);return
    }
   }
  }
  return joinQueue(v)
 }
 if(v.rank)return
 let o=v.counter?tills().find(o=>o.rid===v.counter):G.shop
 if(!beside(v,v.counter?o:{x:17,y:12,w:2,h:1}))return finishVisit(v,'Нет прохода к кассе')
 if(o.staff&&!G.people.some(p=>p.retailTask?.cash===v.id&&!p.path.length)){v.waiting+=dt;return}
 o.busy=(o.busy||0)+dt
 if((v.left-=dt)<=0)finishVisit(v,null)
}
function cashierWork(p){
 if(!p.cashier)return false
 for(let o of tills()){
  let v=queueAt(o.rid)[0]
  if(!v||!o.staff||v.path.length||G.people.some(q=>q.retailTask?.cash===v.id))continue
  if(route(p,15,o.x+W()*o.y)){
   p.retailTask={cash:v.id,id:o.rid};p.state='Касса № '+o.rid;return true
  }
 }
 return false
}
function tillBusy(o){return queueAt(o.rid).length||G.people.some(p=>p.retailTask?.id===o.rid)}
