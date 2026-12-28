const channels=[['Листовки',600,8,90,.1],['Соцсети',1600,20,150,.16]]
function marketState(){return {choices:[0,0,0],skip:0,lost:{},campaigns:[],seq:0,log:[],cd:1}}
function stores(i){
 const s=G.shop,d=dayNo(G.time),r=G.recipes[i]
 return [
 ['Ваш магазин',retailPrice(i),(s.stars+20)/(s.total+5),s.line.filter(v=>!v.end).length],
 ['Ряд',Math.round(r[3]*(.87+((d+2*i)%5)*.03)),3.6,(d+i)%3],
 ['Контур',Math.round(r[3]*(1.04+((2*d+i)%5)*.04)),4.7,(d+i+1)%3]]
}
function launchAd(i,ch){
 const m=G.market,[name,fee,n,duration]=channels[ch],r=G.recipes[i]
 if(!r||r[5]||locked(i)||!offer(i).active||!G.shop.open||!counters().length)return say('Откройте кассу и включите товар в ассортимент')
 if(!r[6])return say('Сначала выпустите товар')
 if(m.campaigns.some(v=>v.end>G.time))return say('Уже идёт рекламная кампания')
 if(G.money<fee)return say('Недостаточно денег')
 account('ads',fee,name+' · '+r[0])
 m.campaigns.unshift({id:++m.seq,ch,i,start:G.time,end:G.time+duration,fee,contacts:0,visits:0,sold:0,revenue:0,costs:0})
 m.campaigns.length=Math.min(12,m.campaigns.length)
 say('Кампания запущена · '+name);return true
}
function decision(i,ad=null){
 const s=G.shop,m=G.market,r=G.recipes[i],list=stores(i),us=list[0]
 const budget=Math.round(r[3]*(.72+Math.random()*.78)),weight=.6+Math.random()*.9
 let why=!counters().length||!s.open?'Закрыто':!offer(i).active?'Вне ассортимента':!stockFor(i)?'Нет товара':us[3]>=5?'Очередь':us[1]>budget?'Цена выше бюджета':''
 const candidates=list.map(([name,p,stars,n],k)=>{
  const price=-weight*p/r[3],rating=.15*stars,wait=-.075*n
  return {k,price,rating,wait,score:price+rating+wait+Math.random()*.38+(k===0&&ad?channels[ad.ch][4]:0)}
 }).filter(a=>list[a.k][1]<=budget&&(!why||a.k!==0))
 if(!candidates.length){m.skip++;return}
 const best=candidates.sort((a,b)=>b.score-a.score)[0],k=best.k
 m.choices[k]++
 if(k){
  if(!why){
   const own=candidates.find(v=>v.k===0)
   let factors=[['Цена',best.price-own.price],['Рейтинг',best.rating-own.rating],['Очередь',best.wait-own.wait]].sort((a,b)=>b[1]-a[1])
   why=factors[0][1]>.01?factors[0][0]:'Предпочтение'
  }
  m.lost[why]=(m.lost[why]||0)+1
  m.log.unshift([i,k,why]);m.log.length=Math.min(m.log.length,6);return
 }
 if(ad)ad.visits++
 let display=bestRack(i),f=display?.sale
 s.line.push({...(f?{rid:display.rid,mode:f.mode,sample:f.sample}:{}),id:++s.seq,item:i,price:us[1],budget,time:0,limit:10+Math.random()*17,pos:0,left:3+Math.random()*2,ad:ad?.id})
 enterHall(s.line.at(-1))
}
function marketTick(dt){
 const m=G.market
 if((m.cd-=dt)<=0){
  const pool=G.recipes.map((r,i)=>i).filter(i=>!G.recipes[i][5]&&!locked(i)&&offer(i).active)
  if(pool.length)decision(pool[Math.floor(Math.random()*pool.length)])
  m.cd=(2+Math.random()*2)/(district().traffic/100)
 }
 const a=m.campaigns[0]
 if(!a)return
 const [,fee,n,duration]=channels[a.ch]
 while(a.contacts<n&&G.time+1e-8>=a.start+duration*(a.contacts+.5)/n){
  a.contacts++;decision(a.i,a)
 }
}
function marketPanel(){
 return '<div id="competition"></div>'+sec('<b>Реклама товара</b><label>Товар<select id="promoted">'+G.recipes.map((r,i)=>r[5]||locked(i)?'':'<option value="'+i+'">'+esc(r[0])+'</option>').join('')+'</select></label><small>Оплата сразу. Одна кампания за раз. Каждый контакт — дополнительный выбор между магазинами. При закрытой кассе реклама продолжает идти.</small>'+channels.map(([name,fee,n,d],i)=>'<div style="margin-top:9px">'+btn(name+' · '+fmt(fee),'launchAd(num(&quot;promoted&quot;),'+i+')')+'<small>'+n+' контактов за '+d/2+' игровых минут</small></div>').join(''))+'<div id="adReport"></div><div id="comparison"></div>'+btn('Изменить цены','openTab(7)')+'<div id="departures"></div>'
}
function marketHud(){
 const m=G.market,ss=stores(0),total=m.choices.reduce((a,b)=>a+b,0)
 const pct=n=>total?Math.round(100*n/total)+'%':'—'
 $('competition').innerHTML='<div class="hero"><small>Доля выборов вашего магазина</small><strong>'+pct(m.choices[0])+'</strong><small>За всё время, включая визиты без покупки</small></div><div class="shares">'+m.choices.map((n,k)=>'<i style="flex:'+n+';background:'+['#7fdbac','#f2bf75','#91abf0'][k]+'"></i>').join('')+'</div>'+ss.map((s,k)=>'<div class="entry"><span>'+s[0]+' · '+s[2].toFixed(1)+' / 5</span><span>'+m.choices[k]+' · '+pct(m.choices[k])+'</span></div>').join('')+'<small>Никто не подошёл · '+m.skip+'. Для рейтинга учтены пять стартовых оценок по 4.</small>'
 $('comparison').innerHTML=sec('<b>Цены сегодня</b><small>Соперники меняют цены и очередь в полночь.</small><div class="prices"><b>Товар</b><b>Вы</b><b>Ряд</b><b>Контур</b>'+G.recipes.map((r,i)=>r[5]||locked(i)?'':'<span>'+esc(r[0])+'</span>'+stores(i).map((o,k)=>'<span>'+(!k&&!offer(i).active?'—':fmt(o[1]))+'</span>').join('')).join('')+'<b>Очередь</b>'+ss.map(o=>'<span>'+o[3]+'</span>').join('')+'</div>')
 $('departures').innerHTML=sec('<b>Выбрали конкурентов</b><small>Главное измеримое преимущество или причина недоступности вашего предложения.</small>'+Object.entries(m.lost).sort((a,b)=>b[1]-a[1]).map(([a,b])=>'<div class="entry"><span>'+esc(a)+'</span><span>'+esc(b)+'</span></div>').join('')+m.log.map(([i,k,reason])=>'<small>'+esc(G.recipes[i][0])+' → '+ss[k][0]+' · '+esc(reason)+'</small>').join(''))
 $('adReport').innerHTML=m.campaigns.length?'<b>Последние кампании</b><small>Вклад = продажи по рекламе − материалы − цена кампании. Не учитывает постоянные расходы и возможные продажи без рекламы.</small>'+m.campaigns.map(a=>{
 const net=a.revenue-a.costs-a.fee,plan=channels[a.ch],pending=G.shop.line.some(v=>v.ad===a.id&&!v.end)
 return sec('<b>'+esc(G.recipes[a.i][0])+' · '+plan[0]+'</b><small>'+(a.end>G.time?'Осталось '+Math.ceil((a.end-G.time)/2)+' мин':pending?'Ожидаем расчёт':'Завершена')+' · '+a.contacts+'/'+plan[2]+' контактов</small><progress max="'+plan[2]+'" value="'+a.contacts+'"></progress><small>Визиты '+a.visits+' · Покупки '+a.sold+'<br>Выручка '+fmt(a.revenue)+' · Сырьё '+fmt(a.costs)+'<br>Реклама '+fmt(a.fee)+'</small><span style="color:'+(net<0?'#ff9b88':'#91e6ba')+'">Вклад '+fmt(net)+' · '+Math.round(100*net/a.fee)+'%</span>')
 }).join(''):'<small>После запуска здесь появятся визиты, продажи и вклад кампании.</small>'
}

function retailTick(dt){
 marketTick(dt)
 let s=G.shop;if(!s.line.length)return
 let front=Infinity
 for(let v of s.line)if(v.phase)hallTick(v,dt)
 for(let v of s.line){
 if(v.phase)continue
 if(!v.end){v.time+=dt;if(v.time>=v.limit)result(v,v.pos===desk&&requestHelp(v)?'Нет обслуживания':stage(v)==='Ждёт выпуск'?'Не дождался выпуска':'Очередь')}
 if(v.pos===desk&&!v.end){
 if(!requestHelp(v)&&!(v.mode?.[2]==='2'&&stage(v)==='Ждёт выпуск'))v.left-=dt
 if(v.left<=0)checkout(v)
 }
 else v.pos=Math.min(v.end?Infinity:desk,v.pos+dt*2.35,front-1.09)
 front=v.pos
 }
 s.line=s.line.filter(v=>!v.gone&&v.pos<lane.length-1)
}
