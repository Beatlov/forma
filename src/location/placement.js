const buildMode={autoPause:true,restore:null,cache:null}
function constructionMode(next){
 if(next===tab)return
 if(next===0){edits.gridBefore=grid;grid=true}
 else if(tab===0)grid=edits.gridBefore
 clearEdits()
 buildMode.cache=null
 $('buildTip').hidden=true
 if(next===0&&buildMode.autoPause){
  buildMode.restore=speed
  velocity(0,true)
 }else if(tab===0&&buildMode.restore!==null){
  velocity(buildMode.restore,true)
  buildMode.restore=null
 }
}
function lockReason(o,remove=false){
 if(!G.objs.includes(o))return 'Объект недоступен'
 if(o.res||o.picked||o.incoming)return 'Тара зарезервирована'
 if(o.t>=10&&rackBusy(o))return 'Идёт обслуживание'
 if(G.people.some(p=>p.target===o.x+o.y*W()||p.queue?.some(s=>s[2]===o.x+o.y*W())))return 'Объект нужен сотруднику'
 if(remove&&o.k)return 'Освободите тару'
 if(remove&&o.units)return 'Освободите выкладку'
 return ''
}
function obstruction(x,y){
 if(G.people.some(p=>p.x===x&&p.y===y))return 'Здесь сотрудник'
 if(G.people.some(p=>p.path.some(a=>a.x===x&&a.y===y)))return 'Здесь проходит маршрут сотрудника'
 if(G.shop?.line.some(v=>v.phase&&(v.x===x&&v.y===y||v.path?.some(a=>a.x===x&&a.y===y))))return 'Путь покупателя'
 if(G.shop?.installed&&zone(x,y))return 'Зона кассы и очереди'
 return ''
}
// Static reachability after the proposed move. People do not permanently block an aisle.
function approaches(o,source){
 const width=W(),key=(x,y)=>x+y*width,mask=new Uint8Array(width*H)
 for(const a of [...G.objs,o]){
  if(a===source)continue
  for(let y=a.y;y<a.y+a.h;y++)mask.fill(1,key(a.x,y),key(a.x+a.w,y))
 }
 if(G.shop.installed)mask.fill(1,key(17,12),key(19,12))
 const q=[entrance],cells=[]
 mask[key(entrance.x,entrance.y)]=1
 for(const a of q){
  if(beside(a,o)&&!entry(a.x,a.y)&&!(G.shop.installed&&zone(a.x,a.y)))cells.push(a)
  for(const [dx,dy] of dirs){
   const x=a.x+dx,y=a.y+dy,i=key(x,y)
   if(!inside(x,y)||mask[i]||blocked(a.x,a.y,x,y))continue
   mask[i]=1;q.push({x,y})
  }
 }
 return cells
}
function placement(o,source=null,preview=false){
 const cost=source?0:D[o.t][2],conflicts=[],reasons=new Set()
 if(source){const lock=lockReason(source);if(lock)reasons.add(lock)}
 for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++){
  let reason=''
  if(!inside(x,y))reason='За пределами помещения'
  else if(entry(x,y)||y===15&&(x===14||x===15))reason='Нельзя перекрыть проход'
  else if(x>o.x&&blocked(x,y,x-1,y)||y>o.y&&blocked(x,y,x,y-1))reason='Пересечение стены или окна'
  else if(hit(x,y,source))reason='Место занято · '+T[hit(x,y,source).t]
  else reason=obstruction(x,y)
  if(reason){reasons.add(reason);conflicts.push({x,y})}
 }
 if(!source&&G.money<cost)reasons.add('Не хватает '+fmt(cost-G.money))
 let access=[],warning=''
 if(!reasons.size&&o.t!==6){
  const key=[o.t,o.x,o.y,o.r,W(),G.objs.length,G.shop.installed].join('/')
  const cache=buildMode.cache
  if(preview&&cache?.key===key&&cache.site===G&&cache.source===source)access=cache.access
  else{
   access=approaches(o,source)
   if(preview)buildMode.cache={key,site:G,source,access}
  }
  if(!access.length)warning='Нет подхода от входа · установить можно'
 }
 return {ok:!reasons.size,reason:[...reasons].join(' · '),cost,conflicts,access,warning}
}
function copyAtCursor(){
 if(!hover||drag||tab!==0&&tab!==-1)return
 const [x,y]=hover
 const o=hit(x,y)||(G.shop.installed&&y===12&&(x===17||x===18)?starterTill:null)
 if(!o)return say('Наведите курсор на предмет')
 const id=o===starterTill?15:o.t
 if(G.money<D[id][2])return say('Не хватает '+fmt(D[id][2]-G.money))
 const pos=[...pointer],oldX=ox+pos[0]*z,oldY=oy+pos[1]*z
 if(tab!==0)openTab(0)
 chooseCategory(products[id].group);pick(id);rot=o.r||0
 ox=oldX-pos[0]*z;oy=oldY-pos[1]*z
 pointer=pos;hover=[x,y]
 say('Копия · '+T[id]+' · '+fmt(D[id][2]))
}
function buildClick(){
 if(tool===noTool){
  const item=hit(...hover)
  if(item?.t>=10&&item.t<15)return openTab(7,item.rid)
  if(item)return openTab(14,G.objs.indexOf(item))
  return say('Выберите предмет или инструмент')
 }
 const o=hit(...hover)
 if(tool===-4)return copyAtCursor()
 if(tool>=7&&tool<=9||tool===-2)return executeEdges(pointer,pointer)
 if(tool<0&&!moving){
  if(!o)return say('Выберите предмет на карте')
  const reason=lockReason(o,tool===-2)
  if(reason)return say(reason)
  moving=o;rot=o.r
  buildMode.cache=null
  return
 }
 const a=ghost(),plan=placement(a,moving)
 if(!plan.ok)return say(plan.reason)
 editLayout(()=>{
 if(moving){Object.assign(moving,a);moving=null}
 else{if(a.t>=10)prepareRack(a);G.objs.push(a);account('build',plan.cost,T[a.t])}
 })
 if(plan.warning)say('Установлено без подхода от входа')
}
function drawBuild(){
 const tip=$('buildTip')
 if(tab!==0||tool===noTool||!hover||!pointer||drag?.pan){tip.hidden=true;return}
 let text,color='#84e3bc'
 const item=hit(...hover)
 if(tool===-4){
  text=item?'Копировать · '+T[item.t]:'Выберите предмет для копирования'
 }else if(tool>=7&&tool<=9||tool===-2){
  const preview=paintEdges(edgePlan(drag?.stroke||pointer))
  text=preview.text;color=preview.color
 }else{
  const o=ghost()
  if(!o){
   const lock=item?lockReason(item,tool===-2):''
   if(lock)color='#ffad99'
   text=lock||(tool===-2?'Убрать':'Перенести бесплатно')+(item?' · '+T[item.t]:'')
  }else{
   const plan=placement(o,moving,true)
   if(!plan.ok)color='#ff9386'
   else if(plan.warning)color='#ffcd81'
   c.globalAlpha=.62;sprite(o);c.globalAlpha=1
   const x=o.x*16,y=o.y*16,w=o.w*16,h=o.h*16
   r(x,y,w,h,color+'36')
   c.strokeStyle=color;c.lineWidth=2*16/z;c.strokeRect(x,y,w,h)
   for(const a of plan.conflicts){r(a.x*16,a.y*16,16,16,'#dc473999');r(a.x*16+5,a.y*16+7,6,2,'#ffe3cb')}
   for(const a of plan.access){r(a.x*16+5,a.y*16+5,6,6,'#163f3b');r(a.x*16+6,a.y*16+6,4,4,'#9cead1')}
   text=T[o.t]+' · '+(moving?'Перенос бесплатно':fmt(plan.cost))
   if(plan.reason||plan.warning)text+=' · '+(plan.reason||plan.warning)
   else if(plan.access.length)text+=' · Подходов '+plan.access.length
  }
 }
 const x=ox+pointer[0]*z,y=oy+pointer[1]*z
 const key=[x,y,text,color,innerWidth,innerHeight,panel.hidden].join('|')
 if(!tip.hidden&&tip.lastKey===key)return
 tip.lastKey=key;tip.hidden=false;tip.textContent=text;tip.style.color=color
 tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,x+15))+'px'
 tip.style.top=Math.max(6,y-tip.offsetHeight-12<(innerWidth<=760?94:66)?y+20:y-tip.offsetHeight-12)+'px'
}

onkeydown=e=>{if(e.code==='Escape'){cancelMap();return}if(['INPUT','SELECT'].includes(e.target.tagName))return;if(handleBuildKey(e))return;if(e.code==='KeyC'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat)return copyAtCursor();if(e.code==='KeyR')rot=(rot+1)%4;if(e.code==='KeyF')full();if(e.code==='Space'){e.preventDefault();velocity(speed?0:1)}}
