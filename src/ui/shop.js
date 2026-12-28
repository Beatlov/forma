function shopPanel(){
 let s=G.shop
 if(rack(edit))return rackEditor(rack(edit))
 return hallPanel()+floorPanel()+'<small> Посетители придут, когда в продаже появится товар. Цена выкладки имеет приоритет. Если точек несколько, покупатель выбирает самую дешёвую доступную. До визита покупатель сравнивает цену, рейтинг и очередь трёх магазинов. Бюджет зависит от исходной цены рецепта.</small>'+sec((counters().length?btn(s.open?'Закрыть вход':'Открыть вход','G.shop.open=!G.shop.open;render()',s.open):'')+' '+(s.installed?btn('Убрать стартовую кассу','closeStore()'):btn('Установить у входа','installStore()')))+'<div id="report"></div><b>Ассортимент</b>'+G.recipes.map((r,i)=>r[5]||locked(i)?'':sec('<label><input id="active'+i+'" type="checkbox" '+(offer(i).active?'checked':'')+'> '+esc(r[0])+' · <span id="left'+i+'"></span></label>'+(locations(i).length?'<small>Цена задаётся на выкладке</small><input type=hidden id=value'+i+' value='+offer(i).price+'>':field('value'+i,'Розничная цена, ₽ · база '+fmt(r[3]),offer(i).price,'number'))+btn('Применить','changePrice('+i+')'))).join('')+'<small>Отключение товара и смена цены действуют на новых посетителей. Услуги и оптовые продажи учитываются отдельно.</small><div id="journal"></div>'
}
function shopHud(){
 let s=G.shop
 let o=rack(edit)
 if(o){$('rackCount').textContent='На выкладке · '+o.units+' шт. · Резерв '+(o.held||0)+' · Продано '+(o.sold||0)+' · '+fmt(o.turnover||0)+' · Отказы '+(o.missed||0)+(walkFrom(entrance,o)?'':' · Нет прохода')+' · На складе · '+G.recipes[num('goods')][6]+' шт.';return}
 for(let a of displays())if(a.sale)$('units'+a.rid).textContent=a.units+'/'+a.sale.cap
 $('registers').innerHTML=hallStats()
 $('report').innerHTML=sec('<b>'+fmt(s.revenue)+'</b> · '+s.sales+' покупок<small>Завершено визитов · '+s.total+' · Конверсия '+(s.total?Math.round(s.sales*100/s.total)+'%':'—')+' · Средний чек '+(s.sales?fmt(s.revenue/s.sales):'—')+'</small>Оценка '+(s.total?(s.stars/s.total).toFixed(1)+' / 5':'—')+' · Ушли без покупки '+(s.total-s.sales)+'<small>'+Object.entries(s.lost).map(([k,v])=>esc(k)+' '+esc(v)).join(' · ')+'</small>')+sec('В очереди · '+s.line.filter(v=>!v.end).length+s.line.filter(v=>!v.end).map(v=>'<small>№'+v.id+' · '+(v.cart?.length?v.cart.map(a=>esc(G.recipes[a.i][0])).join(' + '):esc(G.recipes[v.item][0]))+' · '+stage(v)+' · бюджет '+fmt(v.budget)+' · '+Math.ceil(v.limit-v.time)+' с</small><progress max="'+v.limit+'" value="'+(v.limit-v.time)+'"></progress>').join(''))
 G.recipes.forEach((r,i)=>{if(!r[5]&&!locked(i))$('left'+i).textContent=r[6]+' склад · '+locations(i).reduce((n,a)=>n+a.units,0)+' выкладка'})
 $('journal').innerHTML=sec('Последние визиты'+s.log.map(([id,i,p,msg,stars,items])=>'<small>№'+id+' · '+(items?.length?items:[i]).map(k=>esc(G.recipes[k][0])).join(' + ')+' · '+(msg==='Куплено'?fmt(p):esc(msg))+' · '+esc(stars)+'/5</small>').join(''))
}
function shopDraw(){
 let s=G.shop
 if(!s.installed){if(tab===7&&!tills().length)for(let y=12;y<16;y++)for(let x=14;x<19;x++)if(zone(x,y))r(x*16,y*16,16,16,'#e5bd6b88')}else{
 for(let i=6;i<=15;i++){let [x,y]=lane[i];r(x*16,y*16,16,16,i<=desk?'#5d706e':'#505e61');r(x*16+7,y*16+7,2,2,'#b9c4b6')}
 sprite({t:15,x:17,y:12,staff:!s.open})
 r(224,256,16,4,'#82cda3');r(240,256,16,4,'#eab670')
 }
 for(let v of s.line){
 if(v.phase){
  let a=v.path[0]||v,x=Math.round(16*(v.x+(a.x-v.x)*v.f)),y=Math.round(16*(v.y+(a.y-v.y)*v.f))
  if(routes)for(let p of v.path)r(p.x*16+6,p.y*16+6,3,3,'#f8cb70')
  person({...v},v.id,x,y,'#ecc25e')
  if(v.cart.length||v.ok)box(x+10,y+8,7,7,'#af7644','#ffcb86')
  if(!v.end){r(x+1,y-3,14,2,ink);r(x+1,y-3,Math.ceil(14*(1-v.time/v.limit)),1,v.time/v.limit>.7?'#fa856b':'#f4cb69')}
  continue
 }
 let i=Math.floor(v.pos),[x,y]=lane[i],next=lane[i+1],f=v.pos-i,px=Math.round((x+(next[0]-x)*f)*16),py=Math.round((y+(next[1]-y)*f)*16)
 person({x,y,path:[v.pos===desk&&!v.end?{x,y:y-1}:{x:next[0],y:next[1]}],stride:i,f},v.id,px,py,['#f5cb59','#e87379','#d5d9bb'][v.id%3])
 if(v.ok)box(px+10,py+8,7,7,'#af7644','#ffcb86')
 else if(!v.end){r(px+1,py-3,14,2,ink);r(px+1,py-3,Math.ceil(14*(1-v.time/v.limit)),1,v.time/v.limit>.7?'#fa856b':'#f4cb69')}
 }
}


