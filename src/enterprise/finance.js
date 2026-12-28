const payroll=()=>[G,...G.branches].reduce((n,b)=>n+b.people.reduce((s,p)=>s+b.roles[p.role][1],0),0)
const totalRent=()=>G.branches.reduce((n,b)=>n+(b.site.owned?0:districts[b.site.id].rent),rentMonth())
const dayNo=t=>Math.floor((t+240)/720)+1
function newDay(t){
 return {day:dayNo(t),opening:G.money,retail:0,bulk:0,service:0,ads:0,logistics:0,property:0,relocation:0,purchases:0,build:0,materials:0,wages:0,rent:0,paid:0,products:{}}
}
function startBooks(){
 return {days:[newDay(G.time)],journal:[],carry:0}
}
function summaryOf(d){
 const revenue=d.retail+d.bulk+d.service
 const gross=revenue-d.materials,profit=gross-d.logistics-d.relocation-d.wages-d.rent-d.ads
 const flow=revenue-d.logistics-d.property-d.relocation-d.ads-d.build-d.purchases-d.paid
 return {revenue,gross,profit,flow,closing:d.opening+flow}
}
function journal(text,amount){
 const b=G.books
 b.journal.unshift({day:b.days[0].day,min:Math.floor(480+2*G.time)%1440,text,amount})
 b.journal.length=Math.min(60,b.journal.length)
}
function account(key,amount,text,recipe=null,qty=1){
 if(!amount)return
 const d=G.books.days[0],change=recipe?amount:-amount
 d[key]+=amount;G.money+=change
 if(recipe){
  const expense=cost(recipe)*qty
  d.materials+=expense
  const i=G.recipes.indexOf(recipe)
  const item=d.products[i]??={units:0,revenue:0,expense:0}
  item.units+=qty;item.revenue+=amount;item.expense+=expense
 }
 journal((G.branches.length?district().name+' · ':'')+text,change)
}
function advance(dt){
 const b=G.books
 while(dt>0){
  const d=b.days[0],end=d.day*720-240
  const part=Math.min(dt,end-G.time)
  d.wages+=payroll()*part/21600
  d.rent+=totalRent()*part/21600
  G.time+=part;dt-=part
  if(end-G.time<1e-8){
   G.time=end
   const total=d.wages+d.rent+b.carry
   d.paid=Math.round(total);b.carry=total-d.paid
   G.money-=d.paid
   journal('Зарплаты и аренда',-d.paid)
   b.days.unshift(newDay(end));b.days.length=Math.min(b.days.length,30)
   if(G.money<0)say('Дефицит средств · '+fmt(-G.money))
  }
 }
 updateOrders()
 if(G.time>=(G.nextSupply??0)){replenish();G.nextSupply=G.time+1}
}
