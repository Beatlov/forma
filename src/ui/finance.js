let period=1,financeView=0
function financePanel(){
 return '<small>Общий отчёт · предприятий '+(1+G.branches.length)+'</small><div class="row">'+['Результат','Деньги','Журнал'].map((n,i)=>btn(n,'financeView='+i+';render()',financeView===i)).join('')+'</div>'+
 (financeView===2?'':'<div class="row" style="margin-top:8px">'+[1,7,30].map(n=>btn(n===1?'Сегодня':n+' дней','period='+n+';render()',period===n)).join('')+'</div>')+'<div id="statement"></div>'
}
function financeHud(){
 const b=G.books,today=b.days[0],days=b.days.slice(0,period),d={...today,opening:days.at(-1).opening}
 for(const k of ['retail','bulk','service','ads','logistics','property','relocation','purchases','build','materials','wages','rent','paid'])d[k]=days.reduce((s,a)=>s+a[k],0)
 const {revenue,gross,profit,flow,closing}=summaryOf(d)
 const tint=n=>n<0?'#ff9b88':'#91e6ba'
 const line=(name,v,strong=false)=>'<div class="entry"><span>'+name+'</span><span style="color:'+(strong?tint(v):'#e2e8e7')+'">'+fmt(v)+'</span></div>'
 let out='<small style="margin:12px 0">'+(days.length===1?'День '+today.day:'Дни '+d.day+'–'+today.day+' · учтено '+days.length)+'</small>'
 const hero=(label,n)=>'<div class="hero"><small>'+label+'</small><strong style="color:'+tint(n)+'">'+fmt(n)+'</strong></div>'
 if(financeView===0){
  out+=hero('Операционная прибыль',profit)+sec(line('Розница',d.retail)+line('Опт',d.bulk)+line('Услуги',d.service)+line('Выручка',revenue,true))+sec(line('Материалы проданного',-d.materials)+line('Валовая прибыль',gross,true)+line('Зарплаты',-d.wages)+line('Аренда',-d.rent)+line('Переезды',-d.relocation)+line('Доставка и открытие',-d.logistics)+line('Реклама',-d.ads))
  out+='<b>Продажи по позициям</b><small>После вычета материалов, до зарплат и аренды</small>'
  for(let i=0;i<G.recipes.length;i++){
   let units=0,net=0
   for(const a of days){let q=a.products[i];if(q){units+=q.units;net+=q.revenue-q.expense}}
   if(units)out+=line(esc(G.recipes[i][0])+' × '+units,net,true)
  }
  if(!revenue)out+='<small>За период продаж пока нет.</small>'
  let peak=Math.max(1,...days.map(a=>Math.abs(summaryOf(a).profit)))
  out+=sec('<b>Прибыль по дням</b>'+days.map(a=>{let v=summaryOf(a).profit;return line('День '+a.day,v)+'<div style="background:'+tint(v)+';height:4px;width:'+Math.abs(v)/peak*100+'%"></div>'}).join(''))
 }else if(financeView===1){
  const due=Math.round(today.wages+today.rent+b.carry+(payroll()+totalRent())*(today.day*720-240-G.time)/21600)
  out+=hero('Остаток денег',closing)+sec(line('В начале периода',d.opening)+line('Поступления',revenue)+line('Закупки',-d.purchases)+line('Реклама',-d.ads)+line('Стройка и оснащение',-d.build)+line('Недвижимость',-d.property)+line('Переезды',-d.relocation)+line('Доставка и открытие',-d.logistics)+line('Выплачено в полночь',-d.paid)+line('Изменение денег',flow,true))
  out+=sec('<b>Ближайшее списание · 00:00</b>'+line('Прогноз при текущем штате',-due)+line('Остаток без новых операций',closing-due,true)+'<small>Начислено сегодня '+fmt(today.wages+today.rent)+'.</small>')
  out+=line('Зарплаты за 30 дней',payroll())+line('Аренда за 30 дней',totalRent())+'<small>'+district().name+' · '+W()*4+' м² · '+(G.site.owned?'собственность':'аренда')+'. При дефиците продажи продолжаются, покупки ограничены доступными деньгами.</small>'
 }else{
  out='<small>Последние 60 денежных операций</small>'+b.journal.map(a=>sec('<small>День '+a.day+' · '+[Math.floor(a.min/60),a.min%60].map(v=>String(v).padStart(2,'0')).join(':')+'</small>'+line(esc(a.text),a.amount,true))).join('')
  if(!b.journal.length)out+='<section>Операций пока нет</section>'
 }
 $('statement').innerHTML=out
}

