const noTool=-3,categoryKey='forma.catalog'+devSuffix
let category=0,catalogQuery='',catalogShown=[],catalogDetail=-1,catalogMoney
try{const n=Number(localStorage.getItem(categoryKey));if(categories[n])category=n}catch{}
function catalogMatches(){
 const q=catalogQuery.trim().toLowerCase()
 return products.filter(p=>q?p.keywords.includes(q):p.group===category)
}
function constructionTools(){
 const actions=[
  ['↖','Выбор','V','pick(noTool)',tool===noTool],
  ['✥','Перенос','M','pick(-1)',tool===-1],
  ['⧉','Копировать','C','pick(-4)',tool===-4],
  ['×','Демонтаж','D','pick(-2)',tool===-2],
  ['↻','Повернуть','R','rot=(rot+1)%4'],
  ['↶','Отменить','Ctrl+Z','rewind()'],
  ['↷','Повторить','Ctrl+Y','rewind(true)'],
  ['▦','Сетка','G','toggleGrid()',grid]
 ]
 return '<div class="editTools">'+actions.map(([symbol,label,key,action,on])=>'<button class="'+(on?'on':'')+'" title="'+label+' · '+key+'" aria-label="'+label+'" onclick="'+action+'"><span aria-hidden="true">'+symbol+'</span><small>'+label+'</small></button>').join('')+'</div>'
}
function toggleGrid(){grid=!grid;render()}
function handleBuildKey(e){
 if(tab!==0)return false
 if(e.ctrlKey||e.metaKey){
  if(!['KeyZ','KeyY'].includes(e.code))return false
  e.preventDefault();if(!e.repeat)rewind(e.code==='KeyY'||e.shiftKey)
  return true
 }
 if(e.altKey)return false
 if(drag)return true
 const action={KeyV:()=>pick(noTool),KeyM:()=>pick(-1),KeyD:()=>pick(-2),KeyG:toggleGrid}[e.code]
 if(!action)return false
 if(!e.repeat)action()
 return true
}

function catalogUI(){
 return '<div class="tools"><input id="findItem" type="search" placeholder="Поиск по всем категориям" aria-label="Поиск по всем категориям" oninput="searchCatalog(this.value)">'+
 constructionTools()+
 '<button aria-label="Свернуть каталог" onclick="foldPanel(true)">−</button><button aria-label="Закрыть каталог" onclick="openTab(-1)">×</button></div>'+
 '<div id="groups"></div><div class="showcase"><div id="goods" onmouseleave="describeItem(tool)" onfocusout="describeItem(tool)"></div><div id="specs" aria-live="polite"></div></div>'
}
function searchCatalog(s){
 catalogQuery=s;tool=noTool;moving=null;hover=null;rot=0
 const strip=panel.querySelector?.(".editTools");if(strip)strip.outerHTML=constructionTools()
 fillCatalog()
}
function chooseCategory(i){
 category=i
 try{localStorage.setItem(categoryKey,String(i))}catch{}
 $('findItem').value=''
 searchCatalog('')
}
function describeItem(i){
 catalogDetail=i
 const p=products[i],el=$('specs')
 if(!p){el.textContent=i===-4?'Нажмите на предмет, чтобы скопировать его.':i===-1?'Перенос · выберите предмет на карте':i===-2?'От стены — участок, от центра клетки — область.':'1 клетка = 50 см · C — копия, R — поворот. Esc или ПКМ — отмена. Мятные точки — подходы от входа.';return}
 el.innerHTML='<b>'+p.name+' · '+fmt(p.price)+'</b><small>'+p.size+' · '+p.space+'</small>'+p.use+' '+p.need+(G.money<p.price?'<strong>Не хватает '+fmt(p.price-G.money)+'</strong>':'')
}
function itemPreview(p){
 const out=$('thumb'+p.id),saved=c
 if(!out?.getContext)return
 try{
  c=out.getContext('2d')
  if(!c)return
  fresh().setTransform(1.25,0,0,1.25,0,0)
  if(p.group===0){
   const edges={'1,1,0':p.id,'2,1,0':p.id}
   for(const key in edges)wall(key,p.id,null,edges)
  }else{
   fresh().translate((4-D[p.id][0])*8,(2-D[p.id][1])*8)
   sprite(obj(p.id,0,0))
  }
 }finally{c=saved;matrix=null}
}
function updateBudget(){
 catalogMoney=G.money
 for(const p of catalogShown){
  const el=$('item'+p.id),short=G.money<p.price
  el.setAttribute?.('aria-disabled',String(short))
  el.title=short?'Не хватает '+fmt(p.price-G.money):''
  $('price'+p.id).textContent=fmt(p.price)+(short?' !':'')
 }
 describeItem(catalogDetail)
}
function fillCatalog(){
 catalogShown=catalogMatches()
 $('groups').innerHTML=categories.map((name,i)=>btn(name,'chooseCategory('+i+')',!catalogQuery.trim()&&category===i)).join('')
 $('groups').children?.[category]?.scrollIntoView({block:'nearest',inline:'nearest'})
 const list=$('goods')
 list.onwheel=e=>{if(list.scrollWidth>list.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();list.scrollLeft+=e.deltaY}}
 list.innerHTML=catalogShown.map(({id:i,name,space})=>'<button id="item'+i+'" class="product '+(i===tool?'on':'')+'" aria-pressed="'+(i===tool)+'" onmouseenter="describeItem('+i+')" onfocus="describeItem('+i+')" onclick="pick('+i+')"><canvas aria-hidden="true" id="thumb'+i+'" width="80" height="40"></canvas><b>'+name+'</b><span id="price'+i+'"></span><small>'+space+'</small></button>').join('')||'<div>Ничего не найдено. '+btn('Сбросить поиск','chooseCategory(category)')+'</div>'
 list.scrollLeft=0
 catalogShown.forEach(itemPreview)
 catalogDetail=tool
 updateBudget()
 $('item'+tool)?.scrollIntoView?.({block:'nearest',inline:'nearest'})
}
function pick(i){
 if(tab!==0)return
 if(i===tool)i=noTool
 if(i>=0&&G.money<D[i][2]){describeItem(i);return}
 if(i>=0&&!catalogQuery.trim()&&category!==products[i].group)chooseCategory(products[i].group)
 tool=i;moving=null;hover=null;rot=0;render()
 if(innerWidth<=850&&i!==noTool)foldPanel(true)
}

