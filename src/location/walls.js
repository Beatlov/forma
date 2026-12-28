const edge=(x,y,v)=>x+','+y+','+v
G.edges={}
for(let x=0;x<W();x++){
 G.edges[edge(x,0,0)]=[2,3,4,5,12,13,14,15,24,25,26,27].includes(x)?9:7
 G.edges[edge(x,H,0)]=[14,15].includes(x)?8:7
}
for(let y=0;y<H;y++){
 G.edges[edge(0,y,1)]=G.edges[edge(W(),y,1)]=7
 G.edges[edge(21,y,1)]=[5,6,12,13].includes(y)?8:7
}
for(let x=21;x<W();x++)G.edges[edge(x,9,0)]=[23,24].includes(x)?8:7
function boundary(x,y,nx,ny){return G.edges[edge(Math.max(x,nx),Math.max(y,ny),+(x!==nx))]}
function entry(x,y){return dirs.some(([a,b])=>boundary(x,y,x+a,y+b)===8)}
function blocked(x,y,u,v){let a=boundary(x,y,u,v);return a&&a!==8}

let pointer
// Local edits are reversible only while simulation is stationary.
const edits={past:[],future:[],preview:null,gridBefore:false}
function clearEdits(){
 edits.past=[];edits.future=[];edits.preview=null
}
function layoutState(){
 return {objs:G.objs.map(o=>({...o})),edges:{...G.edges},money:G.money,
  build:G.books.days[0].build,journal:G.books.journal.slice(),last:G.shop.lastObject}
}
function editLayout(apply){
 const before=speed===0?layoutState():null
 apply()
 buildMode.cache=null;edits.preview=null
 if(before){
  edits.past.push(before)
  if(edits.past.length>60)edits.past.shift()
  edits.future=[]
 }
}
function rewind(redo=false){
 if(tab!==0)return
 if(speed)return say('Отмена доступна только на паузе')
 const from=redo?edits.future:edits.past,to=redo?edits.past:edits.future
 if(!from.length)return say(redo?'Нечего повторять':'Нечего отменять')
 drag=moving=hover=null
 to.push(layoutState())
 const s=from.pop()
 G.objs=s.objs;G.edges=s.edges;G.money=s.money;G.books.days[0].build=s.build
 G.books.journal=s.journal
 if(s.last===undefined)delete G.shop.lastObject
 else G.shop.lastObject=s.last
 buildMode.cache=edits.preview=null
 updateBudget();say(redo?'Действие повторено':'Действие отменено')
}
function nearestEdge([u,v],prefer=false){
 const vertical=[Math.round(u),Math.floor(v),1],horizontal=[Math.floor(u),Math.round(v),0]
 const dx=Math.abs(u-vertical[0]),dy=Math.abs(v-horizontal[1])
 let [first,second]=dx<dy?[vertical,horizontal]:[horizontal,vertical]
 if(prefer&&!G.edges[edge(...first)]&&G.edges[edge(...second)]&&Math.max(dx,dy)<=.4)return second
 return first
}
function shiftEdge([x,y,v],n){return edge(x+n*(1-v),y+n*v,v)}
function internalEdge([x,y,v]){return inside(x,y)&&inside(x-v,y-1+v)}
function openingPair(a){
 const t=G.edges[edge(...a)]
 let n=0
 while(G.edges[shiftEdge(a,-n-1)]===t)n++
 const mate=shiftEdge(a,n%2?-1:1)
 return G.edges[mate]===t?[edge(...a),mate]:[edge(...a)]
}
function crossing(k){
 const [x,y,v]=k.split(',').map(Number),u=x-v,w=y-1+v
 if(!internalEdge([x,y,v]))return 'Наружная граница защищена'
 const p=hit(x,y),q=hit(u,w)
 if(p&&p===q)return 'Грань пересекает предмет'
 if(tool===8&&(p||q))return 'Освободите обе стороны двери'
 return obstruction(x,y)||obstruction(u,w)
}
function demolitionStart(pos){
 const a=nearestEdge(pos,true)
 const d=Math.abs(pos[a[2]?0:1]-a[a[2]?0:1])
 return G.edges[edge(...a)]&&d<=.25?a:null
}
function edgePlan(start,end=start){
 const remove=tool===-2,opening=tool===8||tool===9
 let a=nearestEdge(start,opening||remove),keys=[],reason='',area=null,items=[]
 const dx=end[0]-start[0],dy=end[1]-start[1],long=Math.max(Math.abs(dx),Math.abs(dy))>.35
 if(remove&&!demolitionStart(start)){
  let x=Math.floor(start[0]),y=Math.floor(start[1]),u=Math.floor(end[0]),v=Math.floor(end[1])
  if(!inside(x,y)||!inside(u,v))reason='За пределами помещения'
  if(!long){
   const o=hit(x,y)
   if(o)items.push(o)
   else reason='Начните у стены или выделите область'
  }else{
   const l=Math.min(x,u),r=Math.max(x,u)+1,t=Math.min(y,v),b=Math.max(y,v)+1
   area={l,r,t,b}
   items=G.objs.filter(o=>o.x>=l&&o.y>=t&&o.x+o.w<=r&&o.y+o.h<=b)
   keys=Object.keys(G.edges).filter(k=>{
    const [i,j,h]=k.split(',').map(Number)
    return i>=l+h&&i<r&&j>=t+1-h&&j<b
   })
  }
 }else if(opening){
  const prev=shiftEdge(a,-1),next=shiftEdge(a,1)
  keys=[edge(...a),G.edges[next]===7?next:prev]
  if(keys.some(k=>G.edges[k]!==7))reason='Нужны две соседние секции стены'
 }else{
  let vertical=a[2]
  if(!remove&&long)vertical=+(Math.abs(dy)>Math.abs(dx))
  if(vertical!==a[2])a=vertical?[Math.round(start[0]),Math.floor(start[1]),1]:[Math.floor(start[0]),Math.round(start[1]),0]
  // An exact corner is the end of the segment, not an extra half metre.
  const dir=Math.sign(end[vertical]-start[vertical])
  if(long&&dir<0&&Number.isInteger(start[vertical]))a[vertical]--
  const n=long?Math.floor(end[vertical]-(dir>0&&Number.isInteger(end[vertical])?1:0))-a[vertical]:0
  if(Math.abs(n)>Math.max(W(),H))reason='За пределами помещения'
  else for(let j=0;j<=Math.abs(n);j++)keys.push(shiftEdge(a,j*Math.sign(n)))
 }
 const changes=new Map()
 for(const k of keys){
  const t=G.edges[k],pos=k.split(',').map(Number)
  if(!internalEdge(pos)){reason='Наружная граница защищена';break}
  if(remove){
   if(!t){reason='Разрыв в стене';break}
   if(t===7)changes.set(k,0)
   else for(const pair of openingPair(pos)){
    const [i,j,v]=pair.split(',').map(Number)
    if(area&&(i<area.l+v||i>=area.r||j<area.t+1-v||j>=area.b))reason='Выделите проём целиком'
    changes.set(pair,7)
   }
  }else if(tool===7){
   if(t&&t!==7)reason='На участке есть проём'
   if(!t)changes.set(k,7)
  }else changes.set(k,tool)
 }
 for(const k of changes.keys())reason=reason||crossing(k)
 for(const o of items)reason=reason||lockReason(o,true)
 if(!changes.size&&!items.length&&!reason)reason=remove?'Нечего убирать':'Стена уже есть'
 const cost=remove?0:opening?D[tool][2]:changes.size*D[7][2]
 if(!reason&&cost>0&&G.money<cost)reason='Не хватает '+fmt(cost-G.money)
 const length=keys.length*.5
 const label=remove?'Демонтаж · предметов '+items.length+' · секций '+changes.size:
  opening?T[tool]+' · 1 м':length.toLocaleString('ru-RU')+' м · секций '+keys.length+' · новых '+changes.size
 const plan={keys,changes,items,area,cost,label,reason,ok:!reason}
 if(plan.ok&&(tool===7||remove&&[...changes.keys()].some(k=>G.edges[k]===8)))plan.warning=cutsAccess(plan)
 return plan
}
// Compare connected floor cells before and after a proposed partition.
function cutsAccess(plan){
 const key=tool+'|'+[...plan.changes].join('|')+'|'+plan.items.map(o=>o.x+o.y*W()).join(',')
 if(edits.preview?.key===key&&edits.preview.site===G)return edits.preview.warning
 const width=W(),mask=new Uint8Array(width*H)
 for(const o of G.objs)if(!plan.items.includes(o))for(let y=o.y;y<o.y+o.h;y++)mask.fill(1,y*width+o.x,y*width+o.x+o.w)
 if(G.shop.installed)mask.fill(1,12*width+17,12*width+19)
 function count(after){
  const seen=mask.slice(),q=[entrance]
  seen[entrance.x+entrance.y*width]=1
  for(const p of q)for(const [dx,dy] of dirs){
   const x=p.x+dx,y=p.y+dy,i=y*width+x
   if(!inside(x,y)||seen[i])continue
   const k=edge(Math.max(p.x,x),Math.max(p.y,y),+(dx!==0))
   const t=after&&plan.changes.has(k)?plan.changes.get(k):G.edges[k]
   if(t&&t!==8)continue
   q.push({x,y});seen[i]=1
  }
  return q.length
 }
 const warning=count(true)<count(false)?'Часть помещения станет недоступной':''
 edits.preview={key,site:G,warning}
 return warning
}
function executeEdges(start,end){
 const plan=edgePlan(start,end)
 if(!plan.ok)return say(plan.reason)
 const {items,changes,area,cost}=plan
 if(area||tool===-2&&changes.size>1&&[...changes.values()].includes(0)){
  const counts=new Map()
  for(const o of items)counts.set(T[o.t],(counts.get(T[o.t])||0)+1)
  for(const value of changes.values()){
   const label=value?'Восстановить секций стены':'Снять секций стены'
   counts.set(label,(counts.get(label)||0)+1)
  }
  if(!confirm((plan.warning?plan.warning+'\n':'')+'Подтвердить демонтаж без возврата денег?\n'+[...counts].map(([name,n])=>name+' × '+n).join('\n')))return
 }
 editLayout(()=>{
  if(items.length)G.objs=G.objs.filter(o=>!items.includes(o))
  for(const [k,v] of changes)if(v)G.edges[k]=v;else delete G.edges[k]
  if(cost)account('build',cost,T[tool])
 })
 if(plan.warning)say(plan.warning)
}
function paintEdges(plan){
 const color=!plan.ok||tool===-2?'#ff9386':plan.warning?'#ffcd81':'#84e3bc'
 const area=plan.area
 if(area)r(area.l*16,area.t*16,(area.r-area.l)*16,(area.b-area.t)*16,'#ff68582a')
 for(const o of plan.items)r(o.x*16,o.y*16,o.w*16,o.h*16,color+'88')
 for(const k of new Set([...plan.keys,...plan.changes.keys()]))wall(k,0,plan.ok&&tool===7&&!plan.changes.has(k)?'#efdeac66':color+'cc')
 return {color,text:[plan.label,tool!==-2&&fmt(plan.cost),plan.reason||plan.warning].filter(Boolean).join(' · ')}
}

// 40 px/m: outside 8 px, partitions and window frames 4, door leaves 2.
function wall(k,t,preview,edges=G.edges){
 let [x,y,v]=k.split(',').map(Number)
 const b=(v?x===0||x===W():y===0||y===H)?8:4
 const first=edges[edge(x+v-1,y-v,v)]!==t,last=edges[edge(x+1-v,y+v,v)]!==t
 c.save();fresh().translate(x*16,y*16);fresh().scale(.8,.8);if(v)fresh().rotate(Math.PI/2)
 if(preview)r(0,-b/2,20,b,preview)
 else if(t===7){
 r(0,-b/2,20,b,line);r(0,1-b/2,20,b-2,b===8?'#d2cbbf':'#d5c8b2')
 if(b===8){r(0,-3,20,1,'#e9e4d6');r(0,1,20,2,'#9b9387')}
 }else{
 r(0,-b/2,20,b,'#80878a')
 if(t===9){
 r(0,-2,20,4,'#2b3e46');r(0,-1,20,2,'#8cbbc0');r(first?2:0,-1,16,1,'#d3e9e2')
 if(!last)r(19,-2,2,4,line)
 }else{
 r(0,-1,20,2,'#6b473a');r(0,-1,20,1,'#d1af84')
 if(first){r(2,-1,2,2,iron);r(3,-1,1,1,steel)}
 if(last){r(14,-2,2,4,line);r(11,-2,5,1,'#e2d4bc')}
 }
 if(first)r(0,-b/2,2,b,line)
 if(last)r(18,-b/2,2,b,line)
 }
 fresh().restore()
}
function walls(){
 for(let [k,t] of Object.entries(G.edges))wall(k,t)
 for(let x of [0,W()])for(let y of [0,H]){
 r(x*16-3.2,y*16-3.2,6.4,6.4,line);r(x*16-2.4,y*16-2.4,4.8,4.8,'#e7d8b7')
 }
}

hire('Алексей',0,3,4);hire('Мария',1,5,10);hire('Игорь',1,13,12);hire('Анна',2,25,14);
