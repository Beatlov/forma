// Run the shipped simulation directly. UI stubs do not test browser rendering.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const html = fs.readFileSync(__dirname + '/../index.html','utf8')
const source = html.split('<script>')[1].split('</script>')[0]
const elements = {}
const noop = () => {}
const canvasContext = () => new Proxy({getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0})},{get:(t,k)=>t[k]||noop})
const ctx = {
  performance, innerWidth: 1300, innerHeight: 800, location: {pathname:'/forma/'},
  requestAnimationFrame: noop, setInterval: noop, clearTimeout: noop, setTimeout: noop,
  localStorage: {getItem: noop, setItem: noop},
  document: {createElement:()=>({getContext:canvasContext}),getElementById: id => elements[id] ||= {getContext:noop,style:{}}},
  assert
}
for (const name of require("./handlers.json")) {
  assert.match(name, /^[a-zA-Z_$][a-zA-Z0-9_$]*$/)
}
const handlers = require("./handlers.json").join(",")
vm.runInNewContext(source + "\nassert([" + handlers + "].every(f => typeof f === \"function\"))", {...ctx})
const report = vm.runInNewContext(`
let seed=90
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
`+source+`
function audit(){
 for(let [i,a] of G.items.entries())
  assert.equal(a[2],bins().filter(b=>b.k==='m'+i).reduce((s,b)=>s+b.qty-(b.res||0),0))
 for(let [i,a] of G.recipes.entries())if(!a[5])
  assert.equal(a[6],bins().filter(b=>b.k==='g'+i).reduce((s,b)=>s+b.qty,0))
 for(let b of bins())if(b.k){
  assert(b.qty>=0&&b.qty>=(b.res||0))
  assert(b.qty+(b.incoming||0)+(b.picked||0)<=spec(b.k)[1])
 }
}
function run(n){
 for(let i=0;i<n;i++){
  advance(.05)
  for(let p of G.people)tick(p,.05)
  retailTick(.05)
  assert.equal(new Set(G.people.map(p=>p.x+p.y*W())).size,G.people.length)
  if(i%20===0)audit()
 }
 audit()
}
assert(blocked(20,1,21,1));assert(!blocked(20,5,21,5))
assert(blocked(25,8,25,9));assert(!blocked(24,8,24,9))
assert(!valid(obj(1,19,3)));assert(valid(obj(1,7,5,1)))
run(160)
G=JSON.parse(JSON.stringify(G))
G.people.forEach(cancel);audit()
assert.equal(G.items[0][2],150)
for(let i=0;i<24;i++)buy(1)
let balance=G.money
buy(1);assert.equal(balance,G.money);audit()
G=JSON.parse(initial);seed=90
run(1200);G=JSON.parse(JSON.stringify(G));run(10800)
let shop=G.shop
assert(shop.sales>0)
assert.equal(shop.total,shop.sales+Object.values(shop.lost).reduce((a,b)=>a+b,0))
const paid=G.books.days.reduce((n,d)=>n+d.paid,0)
assert.equal(paid,8978)
assert.equal(G.money,250000+shop.revenue+G.recipes[2][6]*1200-paid)
const totals=G.books.days.reduce((t,d)=>{let a=summaryOf(d);return {sales:t.sales+a.revenue,profit:t.profit+a.profit,flow:t.flow+a.flow}}, {sales:0,profit:0,flow:0})
assert.equal(totals.flow,G.money-250000)
assert.equal(totals.sales,shop.revenue+G.recipes[2][6]*1200)
assert.equal(summaryOf(G.books.days[0]).closing,G.money)
assert.equal(G.recipes[2][6],0)
let snapshot={version:'0.15.8',choices:G.market.choices,skipped:G.market.skip,paid,profit:Math.round(totals.profit),flow:totals.flow,revenue:totals.sales,seed:90,seconds:600,step:.05,processes:G.done,retailSales:shop.sales,retailRub:shop.revenue,missed:shop.lost,stock:G.recipes.slice(0,2).map(r=>r[6]),cashRub:G.money}
assert.equal(snapshot.choices[0],shop.total+shop.line.filter(v=>!v.end).length)
assert.equal(snapshot.choices[1]+snapshot.choices[2],Object.values(G.market.lost).reduce((a,b)=>a+b,0))
shop.open=false;run(1000);assert.equal(shop.line.length,0)
for(let ch of [0,1]){
 G=JSON.parse(initial);seed=90
 openTab(9);hud()
 assert(!launchAd(0,ch))
 assert.equal(G.money,250000)
 assert(put('g0',4));G.recipes[0][6]=4
 const fee=channels[ch][1]
 assert(launchAd(0,ch));assert(!launchAd(0,ch))
 assert.equal(summaryOf(G.books.days[0]).profit,-fee)
 assert.equal(G.money,250000-fee)
 run(400);G=JSON.parse(JSON.stringify(G));run(3400)
 const a=G.market.campaigns[0]
 assert.equal(a.contacts,channels[ch][2])
 assert.equal(G.books.days[0].ads,fee)
 assert(a.sold<=a.visits&&a.visits<=a.contacts)
 assert.equal(a.revenue,a.sold*2200)
 assert.equal(a.costs,a.sold*720)
 assert.equal(G.money,summaryOf(G.books.days[0]).closing)
 assert.equal(G.money,250000+G.shop.revenue+G.recipes[2][6]*1200-fee)
 snapshot['channel'+ch]={contacts:a.contacts,visits:a.visits,sales:a.sold,fee,net:a.revenue-a.costs-fee}
 hud()
}
G=JSON.parse(initial)
assert(put('g0',1));G.recipes[0][6]=1
G.money=0
assert(!launchAd(0,0))
G.money=250000
G.shop.offers[0]={active:true,price:99999}
for(let n=0;n<100;n++)decision(0)
assert.equal(G.market.choices[0],0)
assert(G.market.lost['Цена выше бюджета']>0)
G.shop.open=false;G.shop.offers[0].price=1
for(let n=0;n<100;n++)decision(0)
assert.equal(G.market.choices[0],0)
assert(G.market.lost['Закрыто']>0)
G.shop.open=true
decision(0);assert.equal(G.market.choices[0],1)
G=JSON.parse(initial)
checkout({budget:0,price:200,item:0,id:991,time:1,limit:10})
assert.equal(G.money,250000)
assert.equal(G.shop.lost['Дорого'],1)
G=JSON.parse(initial)
advance(240)
G.roles[0][1]+=30000
advance(240)
assert.equal(G.books.days[1].paid,9311)
assert.equal(G.books.days[0].day,2)
G=JSON.parse(JSON.stringify(G));advance(1);assert.equal(G.money,240689)
G=JSON.parse(initial)
advance(480+720*30)
assert.equal(G.books.days.length,30)
assert.equal(G.money,250000-8978-404000)
G=JSON.parse(initial)
buy(0)
assert.equal(summaryOf(G.books.days[0]).profit,0)
assert.equal(G.money,248800)
account('build',8000,'Паллета')
assert.equal(summaryOf(G.books.days[0]).flow,-9200)
assert(put('g0',2));G.recipes[0][6]=2
checkout({budget:2500,price:2000,item:0,id:1,time:1,limit:10})
sell(0)
assert.equal(summaryOf(G.books.days[0]).profit,4200-1440)
assert.equal(G.money,245000);audit()
openTab(8);for(let n=0;n<3;n++){financeView=n;render();assert($('statement').innerHTML.length>50)}
assert.equal(snapshot.revenue,snapshot.retailRub)
G=JSON.parse(initial);G.shop.open=false
hire('Вера',2,24,14)
openTab(10);acceptOrder(1);run(60)
assert.equal(G.people.filter(p=>p.order===1).length,1)
G=JSON.parse(JSON.stringify(G));run(900);acceptOrder(1)
assert.equal(G.money,251200);assert.equal(G.recipes[2][6],1)
advance(73);acceptOrder(2);run(800)
assert.equal(G.money,252700)
G=JSON.parse(initial);G.shop.open=false
$('kind').selectedIndex=2
for(let [k,v] of Object.entries({name:'Шкаф',m0:1,station:1,duration:3,price:750,maxpack:4}))$(k).value=v
recipeSave();assert(locked(3));assert(!reserve(G.people[0],3))
G.roles[0][2]=[3];run(900)
assert(!locked(3));assert(G.recipes[3][6]>0);assert.equal(G.money,250000)
assert.equal(G.people[3].count,1)
G=JSON.parse(initial);G.roles[0][2]=G.roles[1][2]=[]
G.recipes[2][2][0]=1;acceptOrder(1);run(60)
assert.equal(G.items[0][2],149)
advance(90);audit();assert.equal(G.items[0][2],150);assert.equal(G.money,250000)
assert.equal(G.people[3].job,-1)
G=JSON.parse(initial);G.shop.open=false
for(let b of bins())if(b.k==='m1'){b.qty=0;tidy(b)}
G.items[1][2]=0
run(50);openTab(-1);hud()
assert.match($('stockAlert').textContent,/Крепёж/)
assert.match(G.people[0].state,/Крепёж × 8/)
assert.equal(G.money,250000)
openTab(5);$('low1').value=5;$('goal1').value=4;setSupply(1,true)
assert(!G.items[1][4])
$('goal1').value=20;setSupply(1,true)
G=JSON.parse(JSON.stringify(G));advance(.1);audit()
assert.equal(G.items[1][2],20);assert.equal(G.money,249600)
assert.equal(G.books.days[0].purchases,400)
advance(2);assert.equal(G.money,249600)
run(1800);assert(G.done>0,JSON.stringify(G.people.map(p=>p.state)));assert(G.books.days[0].purchases>400)
snapshot.supply={finished:G.done,purchases:G.books.days[0].purchases}
setSupply(1,false);let cash=G.money;advance(2);assert.equal(G.money,cash)
G=JSON.parse(initial);G.items[0][4]={low:150,goal:160};G.money=1199
advance(1);assert.match(G.items[0][4].error,/денег/);assert.equal(G.items[0][2],150)
G.money=500000;G.items[0][4].goal=999;advance(1);audit()
assert.match(G.items[0][4].error,/места/);assert.equal(G.money,500000)
G.items[0][4].goal=160;advance(1);audit()
assert.equal(G.money,498800);assert.equal(G.items[0][2],160)
assert.equal(G.items[0][4].error,'')
G=JSON.parse(initial);G.shop.open=false
run(45);audit()
let targets=G.people.map(p=>at(p.target))
let ordersBefore=G.people.map(p=>p.queue?.map(a=>at(a[2])))
openTab(11,2);assert.match($('terms').innerHTML,/12.000/)
dealSite(1,false)
assert.equal(G.money,238000);assert.equal(W(),42);assert.equal(rentMonth(),84000)
assert.equal(boundary(29,6,30,6),undefined);assert.equal(boundary(41,6,42,6),7)
assert(valid(obj(1,38,4)))
G.people.forEach((p,i)=>{
 assert.equal(at(p.target),targets[i])
 p.queue?.forEach((a,j)=>assert.equal(at(a[2]),ordersBefore[i][j]))
})
G=JSON.parse(JSON.stringify(G));run(1600);assert(G.done>0);audit()
G.objs.push(obj(5,37,8));dealSite(0,false);assert.equal(W(),42);assert.equal(G.money,238000)
G.objs.pop();G.edges[edge(33,8,1)]=7;assert(moveIssue(30));delete G.edges[edge(33,8,1)]
dealSite(1,true);assert(!G.site.owned)
G.people.forEach(cancel);audit()
dealSite(0,false);assert.equal(W(),30);assert.equal(G.money,226000)
assert.equal(boundary(29,6,30,6),7);assert.equal(boundary(41,6,42,6),undefined)
snapshot.city={afterTwoMoves:G.money,finished:G.done}
G=JSON.parse(initial);G.money=1500000;G.books=startBooks()
advance(180);assert.equal(G.books.days[0].rent,1000)
dealSite(0,true);advance(180)
assert.equal(G.books.days[0].rent,1000);assert.equal(rentMonth(),0)
assert.equal(G.money,780000);dealSite(0,true);assert.equal(G.money,780000)
dealSite(2,true);assert.equal(G.money,180000);assert.equal(W(),34)
assert.equal(summaryOf(G.books.days[0]).closing,G.money)
assert.equal(G.books.days[0].property,1308000)
assert.equal(G.books.days[0].relocation,12000)
openTab(8);financeView=1;hud();assert.match($('statement').innerHTML,/Недвижимость/)
snapshot.city.afterSale=G.money
G=JSON.parse(initial);let intervals=[]
for(let id of [0,1,2]){
 seed=90;G.site.id=id;G.market.cd=0;marketTick(.01);intervals.push(G.market.cd)
}
assert(intervals[1]>intervals[0]&&intervals[0]>intervals[2])
G=JSON.parse(initial);G.shop.open=false
startBranch(1);assert.equal(G.money,220800);assert.equal(G.people.length,0)
assert.equal(G.items[0][2],0);assert.equal(totalRent(),204000)
assert.equal(payroll(),284000);assert.equal(G.site.id,1)
startBranch(0);assert.equal(G.branches.length,1);assert(quoteSite(0,false).error)
for(let z=0;z<1400;z++)simulate(.05)
assert(G.done>0);assert.equal(G.people.length,0)
assert(Math.abs(G.books.days[0].rent-204000*70/21600)<.001)
switchBranch(0);audit();assert(G.recipes[1][6]>0)
let before=G.money
assert(deliver(1,'m1',G.items[1][2]+1));assert.equal(before,G.money)
assert.equal(deliver(1,'g1',1),'');assert.equal(branch(1).recipes[1][6],1)
assert.equal(deliver(1,'m1',8),'');assert.equal(branch(1).items[1][2],8)
assert.equal(G.money,before-400);audit()
G.people[0].manager=true;G.dispatch={id:1,k:'m1',n:16};G.autoOrders=true
switchBranch(1);G=JSON.parse(JSON.stringify(G));simulate(.05)
assert.equal(G.items[1][2],16);assert.equal(G.money,before-600);audit()
assert(branch(0).orders.list.some(o=>o.accepted))
assert.equal(deliver(0,'m1',4),'');assert.equal(G.items[1][2],12);audit()
startBranch(2);assert.equal(G.branches.length,2);assert.equal(totalRent(),408000)
assert.equal(G.money,before-30000)
for(let z=0;z<201;z++)simulate(.05)
assert.equal(branch(1).items[1][2],16)
switchBranch(0);audit()
assert.equal(summaryOf(G.books.days[0]).closing,G.money)
snapshot.network={sites:G.branches.length+1,done:G.done,money:G.money,rent:totalRent()}
G=JSON.parse(initial);startBranch(1);switchBranch(0)
assert(reserve(G.people[0],0));let free=G.items[1][2]
assert(deliver(1,'m1',free+1));assert.equal(G.money,220800)
assert(deliver(1,'m0',130));assert.equal(G.items[0][2],146);audit()
assert.equal(deliver(1,'m0',20),'');cancel(G.people[0]);audit()
assert.equal(G.items[0][2],130);switchBranch(1);audit()
assert.equal(G.items[0][2],20)
G.money=0;assert(deliver(0,'m0',10));startBranch(2);assert.equal(G.branches.length,1)
const memory=new Map();disk=null
const priorStorage=localStorage;localStorage={...localStorage}
localStorage.getItem=k=>memory.get(k)??null
localStorage.setItem=(k,v)=>memory.set(k,v)
localStorage.removeItem=k=>memory.delete(k)
G=JSON.parse(initial);startBranch(1);startBranch(2);switchBranch(0)
G.people[1].manager=true;G.dispatch={id:1,k:'m1',n:12};G.autoOrders=true
for(let h=0;h<2000;h++){
 simulate(.05)
 if(h%10===0)decodeGame(packGame('Проверка'))
}
audit()
openTab(13)
for(let i=1;i<=3;i++){
 $('saveTitle').value='Партия '+i;writeSlot(i)
 assert.equal(readSlot(i).name,'Партия '+i)
}
const fullGame=JSON.stringify(G),packet=JSON.parse(JSON.stringify(packGame('Экспорт')))
assert.equal(JSON.stringify(decodeGame(packet)),fullGame)
restart();confirmSaveAction();assert.equal(G.branches.length,0);assert.equal(speed,0)
assert.equal(readSlot(0).state,fullGame)
openTab(13);askLoad(1);cancelSaveAction();assert.equal(G.branches.length,0)
previewLoad(packet);confirmSaveAction();assert.equal(JSON.stringify(G),fullGame)
G=JSON.parse(initial);resumeGame();assert.equal(JSON.stringify(G),fullGame);audit()
openTab(13);$('saveTitle').value='Замена';writeSlot(2);assert(pending);confirmSaveAction();assert.equal(readSlot(2).name,'Замена')
eraseSlot(3);cancelSaveAction();assert(readSlot(3))
eraseSlot(3);confirmSaveAction();assert(!readSlot(3))
assert.throws(()=>previewLoad({...packet,state:packet.state+'!'}))
assert.throws(()=>previewLoad({...packet,version:99}))
let broken=JSON.parse(initial);broken.items[0][2]++
assert.throws(()=>previewLoad(packGame('Сбой',broken)))
assert.equal(JSON.stringify(G),fullGame)
const stored=memory.get(slot)
memory.set(slot,'conflict');assert(!save(true));assert.equal(memory.get(slot),'conflict');memory.set(slot,stored)
localStorage.setItem=()=>{throw Error('quota')}
restart();confirmSaveAction();assert.equal(JSON.stringify(G),fullGame);assert.equal(memory.get(slot),stored)
localStorage=priorStorage;snapshot.saves={manual:3,branches:G.branches.length+1,day:dayNo(G.time),cash:G.money}
G=JSON.parse(initial);G.shop.open=false
assert(!compatible(11,'000')&&!compatible(12,'000')&&!compatible(13,'101'))
assert.equal(defaultMode(13,'000'),'010')
assert(compatible(14,'122'))
let shelf=obj(10,6,6);prepareRack(shelf);G.objs.push(shelf)
shelf.sale={i:0,cap:1,auto:true,mode:'000',price:1750,sample:false}
assert(put('g0',3));G.recipes[0][6]=3;assert(!stockFor(0))
let worker=G.people[0];worker.loader=true
function toShelf(){
 for(let n=0;n<600&&!worker.retailTask?.arrived;n++)tick(worker,.05)
 assert(worker.retailTask?.arrived);audit()
}
toShelf();assert.equal(G.recipes[0][6],2);cancel(worker);audit();assert.equal(G.recipes[0][6],3)
toShelf();G=decodeGame(packGame('В пути'));worker=G.people[0];shelf=rack(1)
for(let n=0;n<600&&!shelf.units;n++)tick(worker,.05)
assert.equal(shelf.units,1);assert.equal(G.recipes[0][6],2);audit()
assert.equal(retailPrice(0),1750)
function arrival(mode){
 shelf.sale.mode=mode
 let v={id:++G.shop.seq,pos:desk,item:0,price:1750,budget:2000,limit:30,time:0,left:1,rid:1,mode}
 G.shop.line=[v];return v
}
let shopper=arrival('010')
checkout(shopper);assert(shopper.ok);assert.equal(shelf.units,1);assert.equal(G.recipes[0][6],1)
shopper=arrival('101');checkout(shopper);assert(!shopper.end)
worker.seller=true;worker.loader=false
for(let n=0;n<500&&!shopper.end;n++){tick(worker,.05);retailTick(.05)}
assert(shopper.advised&&shopper.charged&&shopper.ok);assert.equal(shelf.units,0);audit()
assert(takeOne(0));shelf.units=1
shopper=arrival('022');checkout(shopper);assert(!shopper.end)
assert(put('g0',1));G.recipes[0][6]++;checkout(shopper);assert(shopper.ok)
shopper=arrival('101');retailTick(31);assert.equal(shopper.end,'Нет обслуживания')
shopper=arrival('000');checkout(shopper);assert(shopper.ok);assert.equal(shelf.units,0)
assert.equal(G.shop.revenue,7000);audit()
shelf.units=2;assert.throws(()=>decodeGame(packGame('Ошибка')));shelf.units=0
snapshot.display={sales:G.shop.sales,revenue:G.shop.revenue,refusals:G.shop.lost}
// Floor routing, held inventory and checkout transactions.
G=JSON.parse(initial);G.shop.open=false;G.shop.installed=false
function fixture(t,x,y){
 let o=obj(t,x,y);prepareRack(o);G.objs.push(o);return o
}
function customer(i=0,limit=60){
 let o=bestRack(i),v={id:++G.shop.seq,item:i,price:retailPrice(i),budget:5000,pos:0,left:1,limit,time:0}
 if(o)v.rid=o.rid
 G.shop.line.push(v);enterHall(v);return v
}
let till=fixture(15,8,11),near=fixture(10,6,6),other=fixture(10,10,6)
for(let [i,o] of [near,other].entries()){
 o.sale={i,price:900+i*100,mode:'000',cap:1,auto:false,sample:false}
 o.units=1
}
assert.equal(tills().length,1);assert.equal(displays().length,2)
let buyer=customer()
assert(buyer.path.length)
for(let t=0;t<600&&buyer.phase!=='queue';t++)retailTick(.05)
assert.equal(buyer.cart.length,2);assert.equal(near.held,1);assert(!stockFor(0))
assert(rackBusy(near)&&tillBusy(till))
let packetHall=packGame('Очередь')
other.held=0;assert.throws(()=>decodeGame(packGame('Сбой резерва')))
G=decodeGame(packetHall);buyer=G.shop.line[0]
let cashBefore=G.money
for(let t=0;t<600&&!buyer.end;t++)retailTick(.05)
assert(buyer.ok);finishVisit(buyer,null)
assert.equal(G.money,cashBefore+1900);assert.equal(G.shop.sales,1)
assert.equal(rack(2).units,0);assert.equal(rack(3).units,0)
assert.equal(G.books.days[0].retail,1900)
assert.equal(tills()[0].receipts,1)
rack(2).units=1
let abandoned=customer()
for(let t=0;t<600&&!abandoned.cart.length;t++)retailTick(.05)
assert.equal(rack(2).held,1)
abandoned.limit=0;retailTick(.05)
assert.equal(rack(2).held,0);assert.equal(rack(2).units,1)
for(let x=6;x<8;x++)for(let y of [6,7])G.edges[edge(x,y,0)]=7
for(let x of [6,8])G.edges[edge(x,6,1)]=7
assert.equal(customer().end,'Нет прохода к товару')
let alt=fixture(10,10,8);alt.sale={...rack(2).sale,price:1100};alt.units=1
assert.equal(customer().rid,alt.rid)
G=JSON.parse(initial);G.shop.open=false;G.shop.installed=false
till=fixture(15,8,11);till.staff=true
assert(put('g0',4));G.recipes[0][6]=4
let first=customer(),second=customer()
retailTick(.05)
assert.equal(first.rank,0);assert.equal(second.rank,1)
assert.notDeepEqual(first.path.at(-1),second.path.at(-1))
assert.equal(G.recipes[0][6],2);audit()
G=decodeGame(packGame('Склад'));first=G.shop.line[0];second=G.shop.line[1]
finishVisit(second,'Очередь');assert.equal(G.recipes[0][6],3)
worker=G.people[0];worker.cashier=true;G.roles[worker.role][2]=[]
for(let t=0;t<1000&&!first.end;t++){tick(worker,.05);retailTick(.05);if(t%50===0)decodeGame(packGame('Кассир'))}
assert(first.ok);assert.equal(tills()[0].receipts,1);assert.equal(G.recipes[0][6],3);audit()
let self=fixture(15,12,13)
assert.equal(customer().phase,'take');retailTick(.05);assert.equal(G.shop.line.at(-1).counter,self.rid)
openTab(14,G.objs.indexOf(self));toggleTill(G.objs.indexOf(self));assert(!self.staff)
snapshot.hall={basketRub:1900,items:2,staffedReceipts:tills()[0].receipts,returned:2}
snapshot
` ,ctx,{timeout:30000})
console.log(JSON.stringify(report,null,2))
// A previous save may already be several days into the game.
const legacy=vm.runInNewContext(source+';delete G.books; G.time=1800; G.money=72500; JSON.stringify(G)',{...ctx})
vm.runInNewContext(source+`
assert.equal(G.money,72500)
assert.equal(G.books.days[0].opening,72500)
assert.equal(G.books.days[0].day,3)
advance(120)
assert.equal(G.money,72500-2244)
`,{...ctx,localStorage:{getItem:k=>k==='forma090'?legacy:null}})
const prior=vm.runInNewContext(source+';delete G.market; delete G.books.days[0].ads;G.money=81000;JSON.stringify(G)',{...ctx})
vm.runInNewContext(source+`
assert.equal(G.money,81000)
assert.equal(G.books.days[0].ads,0)
assert.equal(G.market.seq,0)
openTab(9);hud()
`,{...ctx,localStorage:{getItem:k=>k==='forma0100'?prior:null}})
const oldJob=vm.runInNewContext(source+`;acceptOrder(1);reserve(G.people[3],2);delete G.orders;JSON.stringify(G)`,{...ctx})
vm.runInNewContext(source+`;assert.equal(G.people[3].job,-1);assert.equal(G.money,250000);assert(!availableOrder(2))`,{...ctx,localStorage:{getItem:k=>k==='forma0110'?oldJob:null}})
const oldShop=vm.runInNewContext(source+`;delete G.site;delete G.books.days[0].property;delete G.books.days[0].relocation;G.money=521123;JSON.stringify(G)`,{...ctx})
vm.runInNewContext(source+`;assert.equal(G.money,521123);assert.equal(W(),30);assert.equal(rentMonth(),120000);assert.equal(G.books.days[0].property,0)`,{...ctx,localStorage:{getItem:k=>k==='forma0112'?oldShop:null}})
const single=vm.runInNewContext(source+`;delete G.branches;delete G.books.days[0].logistics;G.money=301234;JSON.stringify(G)`,{...ctx})
vm.runInNewContext(source+`;assert.equal(G.money,301234);assert.equal(G.branches.length,0);assert.equal(G.books.days[0].logistics,0);simulate(.05)`,{...ctx,localStorage:{getItem:k=>k==='forma0120'?single:null}})
const v13=vm.runInNewContext(source+`;G.money=311000;simulate(.1);JSON.stringify(G)`,{...ctx})
vm.runInNewContext(source+`;assert.equal(G.money,311000);assert.equal(disk,null);assert.equal(slot,'forma0140')`,{...ctx,localStorage:{getItem:k=>k==='forma0130'?v13:null}})
// Exercise the same export and asynchronous file selection handlers as the UI.
let exported
const transfer={...ctx,Blob,URL:{createObjectURL:b=>{exported=b;return 'blob:test'}},document:{...ctx.document,createElement:()=>({click:noop})}}
vm.runInNewContext(source+';startBranch(1);exportGame()',transfer)
vm.runInNewContext(source+`
;(async()=>{
 openTab(13)
 await importGame(new Blob(['bad file']));assert(!pending)
 await importGame(file);assert(pending);assert.equal(G.branches.length,0)
 confirmSaveAction();assert.equal(G.branches.length,1);assert.equal(speed,0)
 assert.equal(G.money,220800)
})()`,{...ctx,Blob,file:exported}).catch(e=>{console.error(e);process.exitCode=1})

// Exercise form actions and the canvas renderer with no browser dependency.
vm.runInNewContext(source+`
velocity(0)
for(let i=0;i<14;i++)openTab(i)
for(let t=10;t<=14;t++){
 let o=obj(t,2*(t-8),6);prepareRack(o);G.objs.push(o);sprite(o)
}
openTab(7,1)
$('choose').value='0';$('get').value='1';$('pay').value='2';customMode()
$('goods').value=0;$('rackPrice').value=1700;$('copy2').checked=true
$('asDefault').checked=true;$('autoFill').checked=true
applyRack();assert.equal(rack(2).sale.mode,'012');assert.equal(defaultMode(13),'012')
assert.equal(rack(1).sale.price,1700)
G=decodeGame(packGame('Настройки'));assert.equal(rack(2).sale.price,1700)
openTab(7);draw()
`,{...ctx,document:{...ctx.document,getElementById:id=>elements[id]={...elements[id],insertAdjacentHTML:noop,getContext:canvasContext}}})

// Mixed production and retail over ten minutes, with a mid-shift reload.
vm.runInNewContext(source+`
let randomState=15
Math.random=()=>((randomState=(Math.imul(randomState,1664525)+1013904223)>>>0)/4294967296)
for(let t of [10,11,13]){
 let o=obj(t,t===10?6:t===11?10:17,6)
 prepareRack(o);G.objs.push(o)
 o.sale={mode:defaultMode(t),i:t===11?0:1,cap:t===13?1:3,price:t===11?1400:690,auto:true,sample:false}
}
G.people[0].loader=true;G.people[3].seller=true
for(let n=0;n<12000;n++){
 simulate(.05)
 if(n%250===0)G=decodeGame(packGame('Смена'))
}
assert(G.shop.sales>0)
assert(G.shop.revenue>0)
assert(G.shop.line.every(v=>v.rid))
`,{...ctx})

// UX-1: all former pages must remain reachable once in the six main sections.
vm.runInNewContext(source+`
assert.equal(sections.length,6)
assert.equal(sections.flatMap(a=>a[1]).sort((a,b)=>a-b).join(','),'0,1,2,3,4,5,7,8,9,10,11,12')
let beforeUI=JSON.stringify(G)
for(let i of [1,2,4,5,7,8,9,10,11,12,6,13,15]){
 openTab(i);assert(panel.innerHTML.includes('panelHead'))
 assert.equal(($('nav').innerHTML.match(/<button/g)||[]).length,6)
 if(sectionOf(i)>=0)assert(panel.innerHTML.includes(sections[sectionOf(i)][0]))
}
assert.equal($('headcount').textContent,G.people.length)
assert.equal($('siteName').textContent,district().name)
assert.equal($('daily').textContent,fmt(0))
togglePanel(15);assert.equal(tab,-1)
innerWidth=390;innerHeight=844;onresize()
openTab(0);pick(10);assert(panel.hidden);assert(!$('restore').hidden)
foldPanel(false);assert(!panel.hidden);assert.equal(tool,10)
foldPanel(true);openTab(2);assert(!panel.hidden);assert($('restore').hidden)
openTab(-1);assert.equal(JSON.stringify(G),beforeUI)
`,{...ctx})

// UX-2: exercise the same pointer handlers used by the canvas.
let longPress
vm.runInNewContext(source+`
cv.setPointerCapture=()=>{}
function eventAt(x,y,timeStamp=0,button=0,shiftKey=false){
 return {clientX:ox+z*x,clientY:oy+z*y,pointerId:1,button,timeStamp,shiftKey,pointerType:'mouse'}
}
function tap(e){cv.onpointerdown(e);cv.onpointerup(e)}
const bench=hit(2,2),before=JSON.stringify(G)
let e=eventAt(2.4,2.4)
cv.onpointermove(e);assert.equal(view.over,bench)
tap(e);assert.equal(view.items[0],bench);assert.equal(tab,-1)
tap(eventAt(12.5,2.5,100,0,true));assert.equal(view.items.length,2)
tap(eventAt(12.5,2.5,110,0,true));assert.equal(view.items.length,1)
tap(eventAt(2.5,2.5,200,2));assert(view.menu)
cancelMap();assert(!view.menu);assert.equal(view.items.length,1)
tap(eventAt(2.5,2.5,800));tap(eventAt(2.5,2.5,980))
assert(Math.abs(ox+3.5*z-usableWidth()/2)<1)
moveSelected();assert.equal(moving,bench);cancelMap();assert(!moving);cancelMap()
assert.equal(JSON.stringify(G),before)
e=eventAt(2.5,2.5);cv.onpointerdown(e)
cv.onpointermove({...e,clientX:e.clientX+35});cv.onpointermove(e);cv.onpointerup(e)
assert(!view.items.length)
tap(eventAt(2.5,2.5,1000,1));assert(!view.items.length)
let touch={...eventAt(2.5,2.5),pointerType:'touch'}
cv.onpointerdown(touch);pressNow();cv.onpointerup(touch);assert(view.menu)
clearMap()
let p=G.people[0];p.path=[{x:p.x+1,y:p.y}];p.f=.7
assert.equal(targetAt(p.x+1.2,p.y+.4),p)
p.path=[];p.f=0
openTab(0);pick(10)
let amount=G.money
e=eventAt(6.4,6.4);cv.onpointerdown(e);cv.onpointermove({...e,clientX:e.clientX+20});cv.onpointerup(e)
assert.equal(G.money,amount)
tap(eventAt(6.4,6.4));tap(eventAt(10.4,6.4));assert.equal(G.money,amount-8000)
openTab(-1);tap(eventAt(6.5,6.5));tap(eventAt(10.5,6.5,200,0,true))
assert(allDisplays()&&view.items.length===2)
$('copy2').closest=()=>({})
showSelected();assert.equal(edit,1);assert($('copy2').checked);assert(!rack(1).sale)
openTab(-1)
let shopper={id:9,x:9,y:9,f:0,path:[],phase:'take'};G.shop.line.push(shopper)
tap(eventAt(9.5,9.5));assert.equal(view.items[0],shopper)
G.shop.line=[];paintSelection();assert.equal(view.items.length,0)
`,{...ctx,setTimeout:f=>{longPress=f},pressNow:()=>longPress()})

// UX-3: links follow live objects. Camera and scroll are local to the selection.
vm.runInNewContext(source+`
for(let i=0;i<55;i++)simulate(.05)
let worker=G.people.find(p=>p.target!=null&&p.job>=0)
assert(worker)
let target=at(worker.target),initialState=JSON.stringify(G)
selectMap(worker,false,true)
assert.equal(card.subject,worker)
assert($('facts').innerHTML.includes('Энергия'))
let camera=[ox,oy,z]
$('inspector').scrollTop=54
assert(card.links.includes(target))
followCard(card.links.indexOf(target))
assert.equal(card.subject,target)
assert(card.links.includes(worker))
cardBack()
assert.equal(card.subject,worker)
assert.deepEqual([ox,oy,z],camera)
assert.equal($('inspector').scrollTop,54)
for(let a of [...G.objs,...G.people,starterTill])selectMap(a,false,true)
assert.equal(JSON.stringify(G),initialState)
openTab(1);assert.equal(card.subject,null);assert($('inspector').hidden)
openTab(-1)
worker.n='<test>';worker.state='Склад заполнен'
selectMap(worker,false,true)
assert($('inspector').innerHTML.includes('&lt;test&gt;'))
assert($('commands').innerHTML.includes('Склад'))
let guest={id:123,item:0,price:42,phase:'take',path:[],mode:'101',x:9,y:9,cart:[]}
G.shop.line.push(guest)
selectMap(guest,false,true)
assert($('facts').innerHTML.includes('нет продавца'))
guest.mode='020';refreshCard();assert($('facts').innerHTML.includes('Ждёт выпуск'))
guest.phase='queue';guest.rank=2;guest.counter=0;refreshCard()
assert($('facts').innerHTML.includes('впереди 2'))
selectMap(starterTill,false,true)
followCard(card.links.indexOf(guest))
G.shop.line=[];paintSelection();assert.equal(card.subject,starterTill)
clearMap()
innerWidth=390;innerHeight=844;$('inspector').offsetTop=380;fit()
selectMap(worker,false,true);focusMap()
assert($('commands').innerHTML.includes('Группа'))
assert(oy+z*bounds(worker).y<380)
cancelMap();assert.equal(card.subject,null)
`,{...ctx})

// VS1P: 0.15.4 sofa bounds shrink around the same anchor, including rotated saves.
vm.runInNewContext(source+`
for(let rotation=0;rotation<4;rotation++){
 let seat=G.objs.find(o=>o.t===4)
 Object.assign(seat,{r:rotation,w:rotation%2?2:3,h:rotation%2?3:2})
 const {x,y}=seat
 G=decodeGame(packGame('0.15.4'))
 const current=G.objs.find(o=>o.t===4)
 assert.deepEqual([current.x,current.y,current.w,current.h],[x,y,rotation%2?1:3,rotation%2?3:1])
 assert.equal(sizeText(4,rotation),rotation%2?'50 × 150 см':'150 × 50 см')
}
`,{...ctx})

// UX-4.2: catalog navigation is UI-only. No active tool means no purchase.
vm.runInNewContext(source+`
openTab(0)
const untouched=JSON.stringify(G)
assert.equal(tool,noTool)
const ids=new Set()
for(let i=0;i<categories.length;i++){
 chooseCategory(i)
 for(let p of catalogMatches()){
  ids.add(p.id)
  assert.equal(p.price,D[p.id][2])
  assert.ok(p.use&&p.need&&p.size&&p.space)
 }
}
assert.equal(ids.size,16)
searchCatalog('  КоМпЬюТер ')
assert.deepEqual(catalogMatches().map(p=>p.id),[3])
pick(3);assert.equal(tool,3)
foldPanel(true);foldPanel(false);assert.equal(tool,3)
pick(3);assert.equal(tool,noTool)
hover=[6,6];buildClick()
assert.equal(JSON.stringify(G),untouched)
searchCatalog('нет такого объекта')
assert.equal(catalogMatches().length,0)
chooseCategory(1)
openTab(-1);openTab(0)
assert.equal(category,1)
G.money=1;pick(2)
assert.equal(tool,noTool)
assert.match($('specs').innerHTML,/Не хватает/)
G.money=32000;hud();pick(2)
assert.equal(tool,2)
assert.equal(G.money,32000)
hover=[6,6];buildClick()
assert.equal(G.money,0)
assert.equal(hit(6,6).t,2)
`,{...ctx})

// UX-4.3: preview is read-only, commit rechecks the world, copying only preserves shape.
vm.runInNewContext(source+`
velocity(5);openTab(0);assert.equal(speed,0)
foldPanel(true);foldPanel(false);assert.equal(speed,0)
openTab(1);assert.equal(speed,5)
openTab(0);velocity(2);openTab(-1);assert.equal(speed,2)
buildMode.autoPause=false;openTab(0);assert.equal(speed,2);openTab(-1)
buildMode.autoPause=true
let bin=G.objs.find(a=>a.k&&a.qty)
let initialMoney=G.money,initialCount=G.objs.length
pointer=[bin.x+.25,bin.y+.25];hover=[bin.x,bin.y]
onkeydown({target:{tagName:'BODY'},code:'KeyC'})
assert.equal(tool,bin.t);assert.equal(speed,0)
assert.match(placement(ghost()).reason,/занято/)
buildClick();assert.equal(G.money,initialMoney);assert.equal(tab,0)
hover=[6,6];pointer=[6.1,6.1]
let snapshot43=JSON.stringify(G)
assert(placement(ghost(),null,true).ok);assert.equal(JSON.stringify(G),snapshot43)
buildClick();assert.equal(G.objs.length,initialCount+1)
let clone=hit(6,6)
assert.equal(clone.k,undefined);assert.equal(clone.qty,undefined)
assert.equal(G.money,initialMoney-D[bin.t][2]);assert.equal(tool,bin.t)
buildClick();assert.equal(G.objs.length,initialCount+1)
cancelMap();assert.equal(tool,noTool)
pick(-1);hover=[6,6];buildClick();assert.equal(moving,clone)
hover=[7,6];rot=1
let balance=G.money
clone.incoming=1;buildClick();assert.equal(clone.x,6)
delete clone.incoming;cancelMap();assert.equal(hit(6,6),clone)
pick(-1);hover=[6,6];buildClick();hover=[7,6];rot=1;buildClick()
assert.equal(clone.x,7);assert.equal(clone.r,1);assert.equal(G.money,balance)
hover=[7,6];pointer=[7.2,6.2];copyAtCursor();assert.equal(rot,1)
assert.match(placement(obj(1,-1,1)).reason,/пределами/)
assert.match(placement(obj(6,14,15)).reason,/проход/)
assert.match(placement(obj(6,G.people[0].x,G.people[0].y)).reason,/сотрудник/)
assert.match(placement(obj(1,20,2)).reason,/стены/)
let o=obj(3,6,10)
assert(placement(o).access.length)
for(let x=6;x<8;x++)for(let y of [10,12])G.edges[edge(x,y,0)]=7
for(let y=10;y<12;y++)for(let x of [6,8])G.edges[edge(x,y,1)]=7
assert(placement(o).ok);assert(placement(o).warning)
pick(3);hover=[6,10];buildClick();assert.equal(hit(6,10).t,3)
cancelMap();cancelMap();assert.equal(speed,2)
`,{...ctx})

// UX-4.4: pointer gestures, atomic quotes, paired openings, history and safe removal.
vm.runInNewContext(source+`
cv.setPointerCapture=()=>{}
const ev=(x,y,button=0)=>({clientX:ox+z*x,clientY:oy+z*y,pointerId:1,button,pointerType:'mouse'})
function stroke(x,y,u=x,v=y,button=0){
 cv.onpointerdown(ev(x,y,button));cv.onpointermove(ev(u,v,button));cv.onpointerup(ev(u,v,button))
}
let approved=false,asks=0
function confirm(text){assert(text.includes('×'));asks++;return approved}
openTab(0);pick(7)
const balance=G.money,original=JSON.stringify(G)
stroke(6.5,6.02,9.5,6.02)
assert.equal(G.money,balance-2000)
for(let i=6;i<=9;i++)assert.equal(G.edges[edge(i,6,0)],7)
const built=JSON.stringify(G)
rewind();assert.equal(JSON.stringify(G),original)
rewind(true);assert.equal(JSON.stringify(G),built)
stroke(9.5,6.01,6.5,6.01);assert.equal(JSON.stringify(G),built)
stroke(9.5,6.01,10.5,6.01);assert.equal(G.money,balance-2500)
let amount=G.money;G.money=499;stroke(11.5,6,12.5,6);assert(!G.edges[edge(11,6,0)])
G.money=amount
stroke(6.1,0,9.5,0);assert.equal(G.money,amount)
stroke(8,5.5,8,2.5);assert.equal(G.money,amount-2000)
cv.onpointerdown(ev(7,6.5));cv.onpointermove(ev(7,9.5));cancelMap();cv.onpointerup(ev(7,9.5))
assert(!G.edges[edge(7,8,1)])
pick(8);stroke(7.5,6.02);assert.equal(G.edges[edge(7,6,0)],8);assert.equal(G.edges[edge(8,6,0)],8)
amount=G.money
stroke(7.5,8.02);assert.equal(G.money,amount)
pick(9);stroke(8.01,3.5);assert.equal(G.edges[edge(8,4,1)],9)
pick(-2);stroke(8.5,6.01);assert.equal(G.edges[edge(7,6,0)],7);assert.equal(G.edges[edge(8,6,0)],7)
rewind();assert.equal(G.edges[edge(7,6,0)],8)
rewind(true);stroke(6.5,6,9.5,6)
assert.equal(asks,1);assert(G.edges[edge(6,6,0)])
approved=true;stroke(6.5,6,9.5,6);assert(!G.edges[edge(6,6,0)])
stroke(6.5,0);assert(G.edges[edge(6,0,0)])
pick(6);stroke(7.5,10.5);stroke(9.5,10.5)
pick(-2)
let first=hit(7,10);first.incoming=1
stroke(6.5,9.5,10.5,11.5);assert(hit(9,10));assert.equal(asks,2)
delete first.incoming;stroke(6.5,9.5,10.5,11.5)
assert(!hit(7,10)&&!hit(9,10));assert.equal(asks,3)
rewind();assert(hit(7,10)&&hit(9,10))
assert(decodeGame(packGame('Стройка')))
velocity(1);velocity(0);assert.equal(edits.past.length+edits.future.length,0)
pick(7);stroke(7.5,7.01);assert(edits.past.length);openTab(-1);assert(!edits.past.length)
`,{...ctx})

vm.runInNewContext(source+`
openTab(0);pick(7)
const price=G.money
assert.equal(edgePlan([6,6],[10,6]).cost,2000)
assert.equal(edgePlan([10,6],[6,6]).cost,2000)
executeEdges([6,6],[10,6])
assert.equal(edgePlan([8.5,6],[11.5,6]).cost,1000)
const prev=JSON.stringify(G)
executeEdges([9.5,6],[31.5,6])
assert.equal(JSON.stringify(G),prev)
const key=code=>onkeydown({code,ctrlKey:true,target:{tagName:'BODY'},preventDefault(){}})
key('KeyZ');assert.equal(G.money,price)
key('KeyY');assert.equal(JSON.stringify(G),prev)
key('KeyZ');pick(10);hover=[7,6];buildClick()
assert.equal(edits.future.length,0)
const next=JSON.stringify(G);key('KeyZ');key('KeyY');assert.equal(JSON.stringify(G),next)
pick(7)
executeEdges([7,9],[9,9]);executeEdges([7,9],[7,11]);executeEdges([9,9],[9,11])
assert(edgePlan([7,11],[9,11]).warning)
executeEdges([7,11],[9,11])
pick(8);executeEdges([7.5,11],[7.5,11])
pick(-2);assert(edgePlan([7.5,11]).warning)
assert.equal(edgePlan([14.5,16]).ok,false)
assert.equal(edgePlan([21.5,0.5],[25.5,3.5]).ok,false)
`,{...ctx})
