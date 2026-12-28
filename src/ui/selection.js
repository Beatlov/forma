function present(a){
 return a===starterTill?G.shop.installed:G.objs.includes(a)||G.people.includes(a)||G.shop.line.includes(a)
}
function bounds(a){
 if(a.w)return a
 let b=a.path?.[0]||a,f=a.f||0
 if(a.pos!=null&&!a.phase){
  let i=Math.floor(a.pos),p=lane[i],q=lane[i+1]||p
  return {x:p[0]+(q[0]-p[0])*(a.pos-i),y:p[1]+(q[1]-p[1])*(a.pos-i),w:1,h:1}
 }
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,w:1,h:1}
}
function targetAt(x,y){
 let contains=a=>{let b=bounds(a);return x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h}
 return G.people.find(contains)||G.shop.line.find(contains)||hit(x,y)||(G.shop.installed&&contains(starterTill)?starterTill:null)
}
function titleOf(a){
 if(a===starterTill)return 'Касса у входа'
 if(G.people.includes(a))return a.n
 if(G.shop.line.includes(a))return 'Покупатель № '+a.id
 return T[a.t]+(a.rid?' № '+a.rid:'')
}
function hintOf(a){
 if(a===starterTill)return G.shop.open?'Вход открыт':'Вход закрыт'
 if(G.people.includes(a))return a.state
 if(G.shop.line.includes(a))return stage(a)
 if([0,5].includes(a.t))return detail(a)
 if(a.sale)return G.recipes[a.sale.i][0]+' · '+a.units+' шт.'
 if(a.t===15)return a.staff?'С кассиром':'Самообслуживание'
 return a.w+' × '+a.h+' кл.'
}
function closeMapMenu(){
 view.menu=false;$('mapMenu').hidden=true
}
function clearMap(){
 dismissCard()
 clearTimeout(view.timer);drag=null;view.last=null;view.over=null;view.multi=false;view.items=[]
 closeMapMenu();$('selection').hidden=true;$('mapHint').hidden=true;cv.style.cursor=''
}
function allDisplays(){return view.items.length>0&&view.items.every(a=>a.t>=10&&a.t<15)}
function mapActions(extra){
 let a=view.items[0],single=view.items.length===1
 if(!a)return ''
 let html=single?btn('Свойства','openCard()'):
 allDisplays()?btn('Настроить группу','showSelected()'):''
 html+=btn('В центр','focusMap()')
 if(extra&&single&&G.objs.includes(a)){
  html+=btn('Перенести','moveSelected()')
  if(a.t===0||a.t===5)html+=btn('Склад','openTab(5)')
  if(a.t>=10)html+=btn('Торговля','openTab(7)')
 }
 return html
}
function selectionBar(){
 closeMapMenu()
 let el=$('selection'),a=view.items[0]
 el.hidden=!a
 if(!a)return
 el.style.left=(usableWidth()/2)+'px'
 el.style.maxWidth=(usableWidth()-16)+'px'
 el.innerHTML='<strong>'+esc(view.items.length===1?titleOf(a):'Выбрано · '+view.items.length)+'</strong>'+mapActions(false)+
 '<button aria-pressed="'+view.multi+'" class="'+(view.multi?'on':'')+'" onclick="view.multi=!view.multi;selectionBar()" title="Добавлять и исключать объекты · Shift">Группа</button>'+
 '<button aria-label="Действия с выделением" onclick="mapMenu(event.clientX,event.clientY)">•••</button><button aria-label="Снять выделение" onclick="clearMap()">×</button>'
}
function openCard(){
 let a=view.items[0]
 if(!a||!present(a))return clearMap()
 if(tab>=0){openTab(-1);view.items=[a]}
 inspect(a);selectionBar();focusMap()
}
function selectMap(a,add=false,auto=false){
 if(!a)return clearMap()
 $('mapHint').hidden=true;view.over=null
 if(!add)view.items=[a]
 else if(view.items.includes(a))view.items=view.items.filter(t=>t!==a)
 else view.items.push(a)
 if(!view.items.length)view.multi=false
 if(auto&&tab<0&&!add){
  inspect(a)
  let b=bounds(a)
  if(innerWidth>850&&ox+(b.x+b.w)*z>usableWidth())ox-=ox+(b.x+b.w)*z-usableWidth()+12
  if(innerWidth<=850&&oy+(b.y+b.h)*z>$('inspector').offsetTop)focusMap()
 }else dismissCard()
 selectionBar()
}
function mapMenu(x,y){
 if(!view.items.length)return
 let menu=$('mapMenu'),a=view.items[0]
 view.menu=true;$('mapHint').hidden=true;menu.hidden=false
 menu.innerHTML='<strong>'+esc(view.items.length===1?titleOf(a):'Выбрано · '+view.items.length)+'</strong>'+
 (view.items.length===1?'<small>'+esc(hintOf(a))+'</small>':'')+mapActions(true)+btn('Снять выделение','clearMap()')
 menu.style.left=Math.max(8,Math.min(x,innerWidth-menu.offsetWidth-8))+'px'
 menu.style.top=Math.max(8,Math.min(y,innerHeight-menu.offsetHeight-8))+'px'
}
function usableWidth(){return innerWidth-((card.subject||tab>0&&!panel.hidden)&&innerWidth>850?386:0)}
function focusMap(){
 cv.onpointerleave();closeMapMenu();view.last=null
 let boxes=view.items.filter(present).map(bounds)
 if(!boxes.length)return clearMap()
 let x=Math.min(...boxes.map(a=>a.x)),y=Math.min(...boxes.map(a=>a.y))
 let w=Math.max(...boxes.map(a=>a.x+a.w))-x,h=Math.max(...boxes.map(a=>a.y+a.h))-y
 let top=innerWidth<=760?94:66,height=Math.max(40,card.subject&&innerWidth<=850?$('inspector').offsetTop-top:innerHeight-top-180),width=usableWidth()
 z=Math.max(4,Math.min(z,(width-30)/w,height/h))
 ox=Math.round(width/2-z*(x+w/2));oy=Math.round(top+height/2-z*(y+h/2))
}
function showSelected(){
 let list=view.items.slice(),a=list[0]
 if(!a||!list.every(present))return clearMap()
 if(allDisplays()){
  openTab(7,a.rid)
  for(let o of list.slice(1))$('copy'+o.rid).checked=true
  if(list.length>1){$('copy'+list[1].rid).closest('details').open=true;say('Проверьте настройки первого объекта перед применением')}
 }else if(G.people.includes(a)){
  let i=G.people.indexOf(a);openTab(1);$('p'+i).scrollIntoView({block:'center'})
 }else if(G.objs.includes(a))openTab(14,G.objs.indexOf(a))
 else openTab(7)
}
function moveSelected(){
 let a=view.items[0]
 if(!G.objs.includes(a))return clearMap()
 const lock=lockReason(a);if(lock)return say(lock)
 openTab(0);pick(-1);moving=a;rot=a.r
}
function mapHover(e){
 let a=tab===0||drag||view.menu||e.pointerType==='touch'?null:targetAt(...pointer)
 view.over=a;cv.style.cursor=drag?.pan?'grabbing':a?'pointer':tab===0?'crosshair':'grab'
 let el=$('mapHint');el.hidden=!a
 if(!a)return
 el.textContent=titleOf(a)+' · '+hintOf(a)
 el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,e.clientX+16))+'px'
 el.style.top=Math.max(6,Math.min(innerHeight-el.offsetHeight-6,e.clientY+18))+'px'
}
function paintSelection(){
 if(card.subject&&!present(card.subject))cardBack()
 if(view.items.some(a=>!present(a))){view.items=view.items.filter(present);if(view.items.length)selectionBar();else clearMap()}
 if(view.over&&(!present(view.over)||!pointer||targetAt(...pointer)!==view.over)){view.over=null;$('mapHint').hidden=true}
 function outline(a,color,selected){
  let b=bounds(a),x=b.x*16,y=b.y*16,w=b.w*16,h=b.h*16
  c.strokeStyle=color;c.lineWidth=(selected?2:1)*16/z
  c.strokeRect(x,y,w,h)
  if(selected)for(let dx of [0,w])for(let dy of [0,h])r(x+dx-1,y+dy-1,2,2,color)
 }
 if(view.over)outline(view.over,'#ffe0a0',false)
 for(let a of view.items)outline(a,view.items.length>1?'#88f0bd':'#7bdaff',true)
 if(moving){c.save();c.setLineDash([4,3]);outline(moving,'#ffbf75',true);c.restore()}
}
function cancelMap(){
 if(drag?.stroke){drag=null;hover=null;return}
 clearTimeout(view.timer);drag=null;hover=null
 if(view.menu)return closeMapMenu()
 if(tab===0&&tool!==noTool){const wasMove=!!moving;pick(tool);say(wasMove?'Перенос отменён':'Выбор снят');return}
 if(view.items.length)return clearMap()
 if(tab>=0)openTab(-1)
}
