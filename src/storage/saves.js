const initial=JSON.stringify(G),devSuffix=location.pathname.includes('/dev/')?'-dev':'',slot='forma0140'+devSuffix
let disk=null,backup=null,lastSaved=0,saveError='',pending=null,importSeq=0
const storageMessage='Не удалось сохранить. Проверьте свободное место или скачайте JSON.'
function checkSave(ok){if(!ok)throw Error('Повреждённое сохранение')}
function fitSofas(site){
 for(const o of site.objs)if(o.t===4){
  if(o.r%2 && o.w===2 && o.h===3)o.w=1
  if(!(o.r%2) && o.w===3 && o.h===2)o.h=1
 }
}
function verifyGame(g){
 const arr=Array.isArray,int=Number.isSafeInteger,qty=n=>int(n)&&n>=0,ref=(a,i)=>qty(i)&&i<a.length
 checkSave(Number.isFinite(g.money)&&qty(g.done)&&g.time>=0&&Number.isFinite(g.time)&&g.time<1e10)
 checkSave(arr(g.branches)&&g.branches.length<=2&&arr(g.books.days)&&arr(g.books.journal)&&g.books.days[0].day===dayNo(g.time))
 for(let d of g.books.days)checkSave(qty(d.day)&&d.products&&Object.values(d).every(v=>v===d.products||Number.isFinite(v)))
 for(let a of g.books.journal)checkSave(qty(a.day)&&qty(a.min)&&typeof a.text==='string')
 for(let d of g.books.days)for(let v of Object.values(d.products))checkSave(qty(v.units))
 let areas=new Set()
 for(let b of [g,...g.branches]){
  let id=b.site.id
  checkSave(ref(districts,id)&&!areas.has(id));areas.add(id)
  let w=districts[id].w
  const point=p=>qty(p.x)&&p.x<w&&qty(p.y)&&p.y<H
  for(let a of ['people','objs','items','recipes','jobs','roles'])checkSave(arr(b[a]))
  checkSave(b.items.length===g.items.length&&b.items.length>=3&&b.recipes.length===g.recipes.length&&b.recipes[2][5]&&b.edges&&arr(b.orders.list)&&arr(b.orders.log))
  checkSave(arr(b.shop.line)&&arr(b.shop.log)&&b.shop.offers&&b.shop.lost&&arr(b.market.choices)&&arr(b.market.campaigns)&&arr(b.market.log))
  checkSave(qty(b.shop.sales)&&qty(b.shop.total)&&b.market.choices.every(qty)&&qty(b.market.skip))
  for(let [num,i,,msg,stars] of b.shop.log)checkSave(qty(num)&&ref(b.recipes,i)&&typeof msg==='string'&&qty(stars))
  for(let [i,k] of b.market.log)checkSave(ref(b.recipes,i)&&ref(districts,k))
  for(let v of b.shop.line)checkSave(qty(v.id)&&ref(b.recipes,v.item)&&v.pos>=0&&v.pos<lane.length-1&&Number.isFinite(v.limit))
  for(let a of b.market.campaigns)checkSave(ref(b.recipes,a.i)&&ref(channels,a.ch)&&qty(a.contacts)&&qty(a.visits)&&qty(a.sold))
  for(let a of b.orders.list)checkSave(qty(a.id)&&ref(b.recipes,a.i)&&qty(a.duration))
  for(let r of b.recipes)checkSave(typeof r[0]==='string'&&arr(r[2])&&r[2].length===b.items.length&&r[2].every(qty)&&qty(r[6])&&qty(r[4])&&r[7][1]>0)
  for(let a of b.items)checkSave(typeof a[0]==='string'&&qty(a[2])&&a[3][1]>0)
  for(let j of b.jobs)checkSave(ref(b.recipes,j[1])&&arr(j[2])&&j[2].every(a=>ref(T,a[0])&&qty(a[1]))&&j[2].some(a=>a[0]===b.recipes[j[1]][1]&&a[1]>=b.recipes[j[1]][4]))
  for(let r of b.roles)checkSave(qty(r[1])&&r[2].every(j=>ref(b.jobs,j)))
  const stock=new Map(),positions=new Set(),ids=new Set()
  checkSave(arr(b.shop.plans??[])&&(b.shop.plans??[]).every(a=>typeof a.name==='string'&&compatible(10,a.mode)))
  if(b.shop.standard!=null)checkSave(compatible(10,b.shop.standard))
  for(let p of b.people)checkSave([0,1,2].includes(p.priority??0))
  for(let row of b.shop.log)if(row[5]!=null)checkSave(arr(row[5])&&row[5].every(i=>ref(b.recipes,i)))
  for(let o of [b.shop,...b.objs])for(let k of ['receipts','sold','turnover','missed','lastObject','ticket','uid'])checkSave(qty(o[k]??0))
  let held=new Map(),carried=new Map(),visitors=new Set()
  for(let v of b.shop.line)if(v.phase){
   checkSave(point(v)&&arr(v.path)&&v.path.every(point)&&arr(v.cart)&&v.cart.length<=2&&!visitors.has(v.id)&&['take','out','shelf','queue'].includes(v.phase)&&qty(v.price)&&Number.isFinite(v.waiting))
   visitors.add(v.id)
   if(v.phase==='queue')checkSave(v.cart.length>0&&qty(v.rank)&&qty(v.counter)&&qty(v.ticket))
   if(v.phase==='out')checkSave(v.end&&v.cart.length===0)
   if(v.phase==='shelf'||v.phase==='take'&&v.rid)checkSave(b.objs.some(t=>t.rid===v.rid&&t.sale?.i===v.item&&t.sale.mode===v.mode))
   if(v.counter!=null&&!v.end)checkSave(v.counter===0?b.shop.installed:b.objs.some(t=>t.t===15&&t.rid===v.counter))
   for(let a of v.cart){
    checkSave(!v.end&&ref(b.recipes,a.i)&&qty(a.price)&&a.price>0)
    if(a.bin){
     checkSave(arr(a.bin)&&a.bin.length===2)
     let t=b.objs.find(t=>t.x===a.bin[0]&&t.y===a.bin[1])
     checkSave(t&&t.k==='g'+a.i);carried.set(t,(carried.get(t)||0)+1)
    }else{
     checkSave(b.objs.some(o=>o.rid===a.rid&&o.sale?.i===a.i));held.set(a.rid,(held.get(a.rid)||0)+1)
    }
   }
  }
  for(let p of b.people)if(p.retailTask?.arrived){
   let t=b.objs.find(t=>t.x+w*t.y===p.retailTask.bin);carried.set(t,(carried.get(t)||0)+1)
  }
  for(let t of b.objs)if(t.k?.startsWith('g'))checkSave((t.picked||0)===(carried.get(t)||0))
  for(let o of b.objs.filter(a=>a.t>=10)){
   checkSave((o.held||0)===(held.get(o.rid)||0)&&(o.held||0)<=o.units)
   if(o.t===15)checkSave(!o.sale&&!o.units)
   checkSave(qty(o.rid)&&o.rid>0&&!ids.has(o.rid)&&qty(o.units));ids.add(o.rid)
   let f=o.sale
   if(f)checkSave(ref(b.recipes,f.i)&&!b.recipes[f.i][5]&&compatible(o.t,f.mode)&&qty(f.price)&&f.price>0&&qty(f.cap)&&f.cap>0&&f.cap<=(f.mode[1]==='0'?20:1)&&o.units<=f.cap)
   else checkSave(!o.units)
  }
  for(let v of b.shop.line)if(v.mode&&!v.end)checkSave(b.objs.some(o=>o.rid===v.rid&&o.sale?.i===v.item&&o.sale.mode===v.mode))
  for(let p of b.people)if(p.retailTask){
   let a=p.retailTask,o=b.objs.find(o=>o.rid===a.id)
   checkSave(ids.has(a.id)&&(a.cash?o.t===15:o.sale)&&p.job===-1)
   if(a.arrived)checkSave(a.item===o.sale.i&&o.units<o.sale.cap&&b.objs.some(t=>t.x+w*t.y===a.bin&&t.k==='g'+a.item&&t.picked>0))
  }
  fitSofas(b)
  for(let o of b.objs){
   checkSave(point(o)&&ref(D,o.t)&&qty(o.w)&&qty(o.h)&&o.x+o.w<=w&&o.y+o.h<=H)
   positions.add(o.x+w*o.y)
   if(!o.k)continue
   let i=Number(o.k.slice(1)),spec=o.k[0]==='m'?b.items[i][3]:b.recipes[i][7]
   checkSave(/^[mg]\d+$/.test(o.k)&&spec[0]===o.t&&qty(o.qty)&&o.qty>=(o.res||0)&&o.qty+(o.picked||0)+(o.incoming||0)<=spec[1])
   stock.set(o.k,(stock.get(o.k)||0)+o.qty-(o.res||0))
  }
  b.items.forEach((a,i)=>checkSave(a[2]===(stock.get('m'+i)||0)))
  b.recipes.forEach((a,i)=>checkSave(a[5]||a[6]===(stock.get('g'+i)||0)))
  for(let p of b.people){
   checkSave(point(p)&&p.path.every(point)&&ref(b.roles,p.role))
   if(p.job!==-1){
    checkSave(ref(b.jobs,p.job)&&arr(p.queue)&&ref(p.queue,p.step))
    for(let a of p.queue)checkSave(arr(a)&&a[1]>0&&(a[2]==null||positions.has(a[2])))
   }
  }
  if(b.dispatch)checkSave(qty(b.dispatch.id)&&qty(b.dispatch.n)&&/^[mg]\d+$/.test(b.dispatch.k))
 }
 return g
}
// Accidental file damage, not authentication.
function fileCheck(s){
 let v=0
 for(let i=0;i<s.length;i++)v=(Math.imul(v,31)+s.charCodeAt(i))>>>0
 return v
}
function packGame(name,g=G){
 let state=JSON.stringify(g)
 return {format:'forma',version:1,name:name.slice(0,32),date:Date.now(),state,check:fileCheck(state)}
}
function decodeGame(p){
 checkSave(p.format==='forma'&&p.version===1&&typeof p.state==='string'&&typeof p.name==='string'&&Number.isFinite(p.date)&&fileCheck(p.state)===p.check)
 return verifyGame(JSON.parse(p.state,(k,v)=>{
  checkSave(!['__proto__','prototype','constructor'].includes(k))
  return v
 }))
}
function resumeGame(){
 try{
  disk=localStorage.getItem(slot)??null
  if(disk){
   let data=JSON.parse(disk)
   backup=data.previous
   try{G=decodeGame(data.current);lastSaved=data.current.date}
   catch{G=decodeGame(backup);saveError='Восстановлена резервная копия'}
   return
  }
  for(let ver of ['0130','0120','0112','0111','0110','0100','090','083']){
   let raw=localStorage.getItem('forma'+ver+(ver==='083'?'':devSuffix))
   if(!raw)continue
   let legacy=JSON.parse(raw)
   if(ver==='0130')verifyGame(legacy)
   for(const site of [legacy,...(legacy.branches||[])])fitSofas(site)
   G=legacy;return
  }
 }catch{disk=false;saveError='Автосохранение недоступно. Данные в браузере не изменены.'}
}
function persist(g,previous){
 if(disk===false)return false
 try{
  if((localStorage.getItem(slot)??null)!==disk){saveError='Игра изменена в другой вкладке. Скачайте JSON и перезагрузите страницу.';return false}
  let current=packGame('Автосохранение',g),raw=JSON.stringify({current,previous})
  localStorage.setItem(slot,raw)
  disk=raw;lastSaved=current.date;backup=previous;saveError='';return true
 }catch{saveError=storageMessage;return false}
}
function save(silent=false){
 let old=saveError,ok=persist(G,backup)
 if(!silent||old!==saveError)say(ok?'Игра сохранена':saveError)
 return ok
}
setInterval(()=>save(true),10000);onpagehide=()=>save(true)
function readSlot(i){
 if(!i)return backup
 let raw=localStorage.getItem(slot+'-manual-'+i)
 return raw?JSON.parse(raw):null
}
function slotInfo(p){
 let g=decodeGame(p)
 return '<b>'+esc(p.name)+'</b><small>'+new Date(p.date).toLocaleString('ru-RU')+'<br>День '+dayNo(g.time)+' · '+fmt(g.money)+' · предприятий '+(1+g.branches.length)+'</small>'
}
function slotView(i){
 let p=null,info='Свободно'
 try{p=readSlot(i);if(p)info=slotInfo(p)}
 catch{info='Не удалось прочитать';p=null}
 if(!i&&!p)return ''
 return sec((i?'Слот '+i+' · ':'')+info+(p?btn('Загрузить','askLoad('+i+')')+' ':'')+(i?btn(p?'Перезаписать':'Сохранить сюда','writeSlot('+i+')'):'')+(i&&p?' '+btn('Удалить','eraseSlot('+i+')'):''))
}
function savesPanel(){
 if(pending)return sec(pending.label+'<br>'+btn('Подтвердить','confirmSaveAction()')+' '+btn('Отмена','cancelSaveAction()'))+'<small id="saveStatus"></small>'
 return '<small id="saveStatus"></small>'+sec(btn('Скачать JSON','exportGame()')+' '+btn('Импорт JSON',"$(&quot;incoming&quot;).click()")+'<input type="file" id="incoming" hidden accept=".json,application/json" onchange="importGame(this.files[0]);this.value=\'\'">')+

 '<small>Автосохранение каждые 10 секунд отдельно от слотов. Перед загрузкой создаётся одна резервная копия.</small>'+field('saveTitle','Название для новой записи','')+[1,2,3,0].map(slotView).join('')+btn('Новая игра','restart()')
}
function promptSave(label,action){
 velocity(0);pending={label,action};render();panel.scrollTop=0
}
function cancelSaveAction(){pending=null;render()}
function confirmSaveAction(){let a=pending;pending=null;if(a)a.action()}
function writeSlot(i){
 try{
  let key=slot+'-manual-'+i,old=localStorage.getItem(key),p=packGame($('saveTitle').value.trim()||'Запись '+i)
  const write=()=>{
   try{
    if(localStorage.getItem(key)!==old)throw Error()
    localStorage.setItem(key,JSON.stringify(p));say('Слот '+i+' сохранён')
   }catch{say(storageMessage)}
   render()
  }
  if(old)promptSave('Заменить слот '+i+'?<br>'+slotInfo(p),write)
  else write()
 }catch{say(storageMessage)}
}
function eraseSlot(i){
 try{
  let key=slot+'-manual-'+i,old=localStorage.getItem(key)
  promptSave('Удалить запись из слота '+i+'?',()=>{
   try{if(localStorage.getItem(key)===old)localStorage.removeItem(key)}catch{say(storageMessage)}
   render()
  })
 }catch{say(storageMessage)}
}
function askLoad(i){
 try{previewLoad(readSlot(i))}catch{say('Не удалось открыть сохранение')}
}
function previewLoad(p){
 let next=decodeGame(p)
 promptSave('Загрузить эту игру?<br>'+slotInfo(p),()=>replaceGame(next))
}
function replaceGame(next){
 if(!persist(next,packGame('До загрузки',G))){say(saveError);render();return}
 G=next;drag=null;tool=1;rot=0;velocity(0);openTab(-1);fit();say('Игра загружена · пауза')
}
function exportGame(){
 let blob=new Blob([JSON.stringify(packGame('Форма · день '+dayNo(G.time)))],{type:'application/json'})
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='forma-day-'+dayNo(G.time)+'-'+Date.now()+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function importGame(file){
 if(!file)return
 let seq=++importSeq
 try{
  if(file.size>8*1024*1024)throw Error()
  let p=JSON.parse(await file.text())
  if(seq===importSeq&&tab===13)previewLoad(p)
 }catch{say('Файл повреждён, несовместим или больше 8 МБ')}
}
