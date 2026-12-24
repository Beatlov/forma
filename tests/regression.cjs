// Run the shipped simulation directly. UI stubs do not test browser rendering.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const html = fs.readFileSync(__dirname + '/../index.html','utf8')
const source = html.split('<script>')[1].split('</script>')[0]
const elements = {}
const noop = () => {}
const ctx = {
  performance, innerWidth: 1300, innerHeight: 800, location: {pathname:'/forma/'},
  requestAnimationFrame: noop, setInterval: noop, clearTimeout: noop, setTimeout: noop,
  localStorage: {getItem: noop, setItem: noop},
  document: {getElementById: id => elements[id] ||= {getContext:noop}},
  assert
}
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
  for(let p of G.people)tick(p,.05)
  retailTick(.05);G.time+=.05
  assert.equal(new Set(G.people.map(p=>p.x+p.y*W)).size,G.people.length)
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
assert.equal(G.money,250000+shop.revenue+G.recipes[2][6]*1200)
let snapshot={version:'0.9.0',seed:90,seconds:600,step:.05,processes:G.done,retailSales:shop.sales,retailRub:shop.revenue,missed:shop.lost,stock:G.recipes.slice(0,2).map(r=>r[6]),cashRub:G.money}
shop.open=false;run(1000);assert.equal(shop.line.length,0)
G=JSON.parse(initial)
checkout({budget:0,price:200,item:0,id:991,time:1,limit:10})
assert.equal(G.money,250000)
assert.equal(G.shop.lost['Дорого'],1)
snapshot
`,ctx,{timeout:30000})
console.log(JSON.stringify(report,null,2))
