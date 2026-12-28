function simulate(dt){
 advance(dt)
 const work=()=>{supervise();for(let p of G.people)tick(p,dt);retailTick(dt)}
 work()
 for(let b of G.branches)atBranch(b,()=>{
  updateOrders()
  if(G.time>=(G.nextSupply??0)){replenish();G.nextSupply=G.time+1}
  work()
 })
}
