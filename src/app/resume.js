resumeGame()
G.branches??=[]
G.site??={id:0,owned:false}
if(!G.orders){
 for(let p of G.people)if(p.job>=0&&G.recipes[G.jobs[p.job][1]][5])cancel(p)
 newOrders()
}
if(!G.books)G.books=startBooks()
if(!G.market)G.market=marketState()
for(const d of G.books.days){d.ads??=0;d.logistics??=0;d.property??=0;d.relocation??=0}
if(!G.shop){G.shop=retail();G.shop.installed=availableZone()}
