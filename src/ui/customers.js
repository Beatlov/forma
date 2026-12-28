function registerView(o){
 let s=G.shop,a=o.rid?o:s
 return '<b>'+(o.rid?'Касса № '+o.rid:'У входа')+'</b> · '+(o.staff?'Кассир':'Самообслуживание')+
 '<small>Очередь '+queueAt(o.rid).length+' · Чеки '+(a.receipts||0)+' · Загрузка '+Math.round(100*(a.busy||0)/Math.max(1,G.time-(a.since??0)))+'%'+(o.staff&&!G.people.some(p=>p.cashier)?' · Нет кассира':'')+(walkFrom(entrance,o)?'':' · Нет прохода')+'</small>'
}
function hallPanel(){
 return sec('<b>Кассы</b><div id="registers"></div>'+btn('Разместить кассу · 6 000 ₽','openTab(0);pick(15)')+'<small>Выберите кассу на карте и откройте «Свойства». Чтобы убрать стартовую кассу, закройте вход и дождитесь выхода клиентов.</small>')
}
function hallStats(){
 let s=G.shop
 return '<small>Ожидание · '+((s.waited||0)/(s.visits||1)).toFixed(1)+' с · Упущено ≈ '+fmt(s.missed||0)+'</small>'+counters().map(registerView).join('')
}
function inspectObject(i){
 let o=G.objs[i]
 if(!o)return ''
 let warning=walkFrom(entrance,o)?'Доступен от входа':'Нет прохода от входа'
 let data=o.t===15?'<div id="tillInfo">'+registerView(o)+'</div>'+btn(o.staff?'Включить самообслуживание':'Назначить работу с кассиром','toggleTill('+i+')'):
 [0,5].includes(o.t)?esc(detail(o)):G.people.some(p=>p.target===o.x+o.y*W())?'Занят сотрудником':'Свободен'
 return sec('<b>'+T[o.t]+'</b><small>'+o.w+' × '+o.h+' кл. · '+(o.x+1)+', '+(o.y+1)+' · '+warning+'</small>'+data)+btn('Перенести','openTab(0);pick(-1);moving=G.objs['+i+'];rot=moving.r')+btn('К покупателям','openTab(7)')
}
function toggleTill(i){
 let o=G.objs[i]
 if(tillBusy(o))return say('Касса занята')
 o.staff=!o.staff;render()
}

