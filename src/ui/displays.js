function saleSelect(id,label,values,current){
 return '<label>'+label+'<select id="'+id+'" onchange="customMode()">'+opt(values.map(a=>[a]),+current)+'</select></label>'
}
function readPlan(){return ['choose','get','pay'].map(k=>$(k).value).join('')}
function customMode(){
 let m=readPlan(),o=rack(edit)
 if($('preset').value!==m)$('preset').value=plans.includes(m)?m:'custom'
 $('sampleRow').hidden=m[1]!=='1'
 $('capRow').hidden=m[1]!=='0'
 $('modeHint').textContent=!compatible(o.t,m)?'Недоступно для этого оборудования':m[1]==='2'?'Образец остаётся. Клиент ждёт выпуск в пределах терпения.':m[1]==='1'?'Один образец. Выдача со склада.':'Покупка уменьшает запас выкладки.'
}
function selectPlan(m){
 if(m==='custom'){$('extra').open=true;return}
 ;['choose','get','pay'].forEach((k,i)=>$(k).value=m[i]);customMode()
}
function keepPlan(){
 let name=$('planName').value.trim(),mode=readPlan()
 if(!name||!compatible(rack(edit).t,mode))return say('Проверьте название и способ продажи')
 let list=G.shop.plans??=[]
 if(list.some(x=>x.name===name)||modes.includes(name)||name==='Свой')return say('Название уже занято')
 list.push({name,mode});$('preset').add(new Option(name,mode));say('Способ сохранён')
}
function applyRack(){
 let o=rack(edit),i=num('goods'),mode=readPlan(),cap=mode[1]==='0'?Math.min(20,Math.max(1,num('capacity'))):1
 let group=[o,...displays().filter(a=>a!==o&&$('copy'+a.rid)?.checked)]
 if(!G.recipes[i]||G.recipes[i][5]||locked(i))return say('Выберите доступный товар')
 if(group.some(a=>!compatible(a.t,mode)))return say('Способ недоступен для части объектов')
 if(group.some(a=>rackBusy(a)))return say('Дождитесь обслуживания и выкладки')
 if(group.some(a=>a.units&&(a.sale.i!==i||a.units>cap)))return say('Сначала верните товар на склад')
 for(let a of group){
  a.sale={i,mode,cap,auto:$('autoFill').checked,sample:mode[1]==='1'&&$('sellSample').checked,price:Math.max(1,num('rackPrice'))}
  a.manual=!a.units
 }
 if($('asDefault').checked)G.shop.standard=mode
 say('Применено · '+group.length);openTab(7)
}
function rackTitle(o){return T[o.t]+' № '+o.rid+' · '+(o.x+1)+', '+(o.y+1)}
function rackEditor(o){
 let f=o.sale||{},i=f.i??0,m=f.mode||defaultMode(o.t)
 let options=[...modes.map((name,k)=>({name,mode:plans[k]})),...G.shop.plans||[]]
 return btn('← Покупатели','openTab(7)')+sec('<b>'+rackTitle(o)+'</b><small id="rackCount"></small><label>Товар<select id="goods" onchange="$(\'rackPrice\').value=offer(+this.value).price">'+G.recipes.map((a,k)=>a[5]||locked(k)?'':'<option value="'+k+'" '+(k===i?'selected':'')+'>'+esc(a[0])+'</option>').join('')+'</select></label>'+
 field('rackPrice','Цена, ₽',f.price??offer(i).price,'number')+
 '<label>Способ продажи<select id="preset" onchange="selectPlan(this.value)">'+options.map(({name,mode},k)=>'<option value="'+mode+'" '+(compatible(o.t,mode)?'':'disabled')+' '+(k<3&&mode===m?'selected':'')+'>'+esc(name)+(compatible(o.t,mode)?'':' · недоступно')+'</option>').join('')+'<option value="custom" '+(!plans.includes(m)?'selected':'')+'>Свой</option></select></label>'+
 '<small>'+(o.t===13?'Подиум предназначен только для образцов.':[11,12].includes(o.t)?'Товар с этой выкладки выдаёт продавец.':'')+'</small><small id="modeHint"></small>'+
 '<details id="extra" '+(!plans.includes(m)?'open':'')+'><summary>Настроить способ</summary>'+
 saleSelect('choose','Выбор',['Самостоятельно','С продавцом'],m[0])+saleSelect('get','Получение',['С витрины','Со склада','Под заказ'],m[1])+saleSelect('pay','Оплата',['На кассе','У продавца','При получении'],m[2])+field('planName','Название своего способа','')+btn('Сохранить способ','keepPlan()')+'</details>'+
 '<div id="capRow">'+field('capacity','Запас на выкладке · 1–20',f.cap||3,'number')+'</div><div id="sampleRow"><label><input id="sellSample" type="checkbox" '+(f.sample?'checked':'')+'> Продать последний образец</label></div>'+
 '<label><input id="autoFill" type="checkbox" '+(f.auto!==false?'checked':'')+'> Автопополнение со склада</label><label><input id="asDefault" type="checkbox"> Способ по умолчанию для новых объектов</label>'+
 '<details><summary>Копировать все настройки</summary>'+displays().filter(a=>a!==o).map(a=>'<label><input type="checkbox" id="copy'+a.rid+'"> '+rackTitle(a)+'</label>').join('')+'</details>'+btn('Применить','applyRack()',true))+
 (o.sale?sec(btn('Пополнить на 1','rack(edit).manual=true;say(\'Задача для сотрудника\')')+btn('Вернуть всё и снять с продажи','unload(edit)')):'')
}
function floorPanel(){
 let list=displays()
 return sec('<b>Выкладка</b><small>Поставьте оборудование в «Строить». Назначьте пополнение и обслуживание ниже. Без выкладки товар продаётся со склада.</small>'+list.map(o=>btn(rackTitle(o)+'<small>'+(o.sale?esc(G.recipes[o.sale.i][0])+' · '+modeName(o.sale.mode)+' · '+fmt(o.sale.price)+' · <span id="units'+o.rid+'"></span>':'Настроить')+'</small>','openTab(7,'+o.rid+')')).join('')+
 '<details><summary>Обязанности сотрудников</summary>'+G.people.map((p,i)=>'<b>'+esc(p.n)+'</b>'+['loader','seller','cashier'].map((k,j)=>'<label><input type="checkbox" '+(p[k]?'checked':'')+' onchange="G.people['+i+'].'+k+'=this.checked"> '+['Пополнение','Обслуживание','Касса'][j]+'</label>').join('')+'<label>Порядок работ<select onchange="G.people['+i+'].priority=+this.value">'+opt([['Касса → продавец → выкладка'],['Продавец → касса → выкладка'],['Выкладка → касса → продавец']],p.priority||0)+'</select></label>').join('')+'</details>')
}

// Floor simulation. Coordinates survive changes to the width of the building.
