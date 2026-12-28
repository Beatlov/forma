function velocity(v,automatic=false){
 if(!automatic&&tab===0)buildMode.restore=null
 if(v>0)clearEdits()
 speed=v
 $('speeds').innerHTML=[0,1,2,5].map(n=>'<button aria-pressed="'+(v===n)+'" class="'+(v===n?'on':'')+'" title="'+(n?'Скорость ×'+n:'Пауза · Пробел')+'" onclick="velocity('+n+')">'+(n?'×'+n:'Ⅱ')+'</button>').join('')
}
function full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>say('Полный экран доступен по F11'))}
function fit(){
 let w=cv.onpointerdown?usableWidth():innerWidth
 let top=innerWidth<=760?94:66,bottom=innerWidth<=600?100:innerHeight<=500?51:88
 let h=innerHeight-top-bottom-(tab===0&&!panel.hidden?(panel.offsetHeight||Math.min(218,innerHeight*.49)):0)
 z=Math.max(4,Math.floor(Math.min((w-24)/(W()+2),h/20)))
 ox=Math.round((w-W()*z)/2);oy=Math.round(top+(h-18*z)/2)
}
function scale(f,x=usableWidth()/2,y=innerHeight/2){let old=z;z=Math.min(110,Math.max(6,Math.round(z*f)));ox=x-(x-ox)*z/old;oy=y-(y-oy)*z/old}
onresize=()=>{if(cv.width&&cv.onpointerdown)clearMap();cv.width=innerWidth;cv.height=innerHeight;fit()};onresize()
const sections=[
 ['Строительство',[0],'M3 21h18M5 21V10L12 3l7 7v11M9 21v-7h6v7M2 12 12 2l10 10'],
 ['Персонал',[1,2],'M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a3 3 0 0 1 0 6M18 14q4 0 4 6'],
 ['Производство',[3,4],'M3 21V4h4l1 9 6-5v5l7-5v13zM7 17h1m3 0h1m3 0h1'],
 ['Снабжение',[5],'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4.5l9 5'],
 ['Торговля',[7,10,9],'M3 10l2-7h14l2 7M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 13v8h14v-8M10 21v-5h4v5'],
 ['Управление',[8,11,12],'M3 3v18h18M8 17v-5m5 5V8m5 9V4']
]
const sectionOf=n=>sections.findIndex(a=>a[1].includes(n))
const glyph=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
function navigation(n){
 return sections.map(([title,pages,path],i)=>{
  let active=pages.includes(n)
  return '<button aria-pressed="'+active+'" class="'+(active?'on':'')+'" title="'+pages.map(k=>tabs[k]).join(' · ')+'" onclick="openTab('+(active?-1:pages[0])+')">'+glyph(path)+title+'</button>'
 }).join('')
}
function panelHead(n){
 const [title,pages,path]=sections[sectionOf(n)]||[tabs[n],[],null]
 const links=pages.length>1?'<div class="subnav">'+pages.map(k=>'<button aria-pressed="'+(k===n)+'" class="'+(k===n?'on':'')+'" onclick="openTab('+k+')">'+tabs[k]+'</button>').join('')+'</div>':''
 return '<div class="panelHead"><div class="groupTitle">'+(path?glyph(path):'')+'<h2>'+title+'</h2><button aria-label="Свернуть панель" title="Свернуть и сохранить выбор" onclick="foldPanel(true)">−</button><button aria-label="Закрыть панель" title="Закрыть · Esc" onclick="openTab(-1)">×</button></div>'+links+'</div>'
}
function foldPanel(fold){
 clearMap()
 panel.hidden=fold
 $('restore').hidden=!fold
 $('restore').textContent='Развернуть · '+tabs[tab]
 if(tab===0||innerWidth>850)fit()
}
function togglePanel(n){openTab(n===tab?-1:n)}
function openTab(n,i=-1){
 constructionMode(n)
 clearMap()
 pending=null;importSeq++
 const resize=tab===0||n===0||(tab<0||panel.hidden)!==(n<0),changed=tab!==n||edit!==i
 panel.hidden=false;$('restore').hidden=true
 panel.className=n===0?"catalog":""
 if(n===0){tool=noTool;catalogQuery="";rot=0}
 tab=n;edit=i;moving=null;hover=null
 if(resize&&n!==0)fit()
 $('nav').innerHTML=navigation(n)
 render()
 if(n===0)fit()
 if(changed)panel.scrollTop=0
 if(n<0)hud()
}
function overview(){
 return '<button class="wide" hidden id="saveAlert" onclick="openTab(13)"></button><button class="wide" hidden id="stockAlert" onclick="openTab(5)"></button>'+
 '<small id="quiet"></small><section><b>Первая смена</b><div id="targetInfo"></div><progress id="goalProgress" max="20"></progress></section>'+
 '<button class="wide" onclick="openTab(5)">Готово на складе<small id="readyGoods"></small></button>'+
 '<button class="wide" onclick="openTab(7)">Розница<small id="storeInfo"></small></button>'+
 '<button class="wide" onclick="openTab(8)">Финансы<small id="moneyInfo"></small></button>'
}
function metrics(notes){
 let profit=summaryOf(G.books.days[0]).profit
 $('siteType').textContent=district().type
 $('siteName').textContent=district().name
 $('daily').textContent=(profit>0?'+':'')+fmt(profit)
 $('daily').style.color=profit<0?'#ffa794':'#8de1be'
 $('headcount').textContent=G.people.length
 let count=notes.length+Number(!!saveError)
 $('badge').hidden=!count;$('badge').textContent=count
 $('alerts').title=saveError||notes[0]||'Сводка и уведомления'
 if(tab!==15)return
 $('saveAlert').hidden=!saveError;$('saveAlert').textContent=saveError||''
 $('quiet').textContent=count?'Нажмите на предупреждение, чтобы открыть раздел.':'Новых предупреждений нет'
 $('goalProgress').value=Math.min(20,G.done)
 $('targetInfo').textContent=G.done<20?'Выполнено процессов · '+G.done+' / 20':'Цель выполнена · '+G.done+' процессов'
 $('readyGoods').textContent=fmt(G.recipes.reduce((s,r)=>s+(r[5]?0:r[6]*r[3]),0))+' по базовым ценам'
 $('storeInfo').textContent=fmt(G.shop.revenue)+' · '+(counters().length?(G.shop.open?'В зале '+G.shop.line.filter(v=>!v.end).length:'Вход закрыт'):'Нет кассы')
 $('moneyInfo').textContent='Прибыль сегодня · '+fmt(profit)
}
const opt=(arr,v)=>arr.map((a,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+esc(a[0])+'</option>').join(''),field=(id,name,v,type='text')=>'<label>'+name+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'" maxlength="32" min="0"></label>',num=id=>Math.min(1e7,Math.max(0,Math.floor(+$(id).value||0))),nameVal=()=>$('name').value.trim(),sec=s=>'<section>'+s+'</section>',cost=r=>r[2].reduce((s,n,i)=>s+n*G.items[i][1],0)
function render(){
if(tab<0){panel.innerHTML='';return}
let s=panelHead(tab),{roles,jobs,people,items,recipes}=G;
if(tab===0){panel.innerHTML=catalogUI();$("findItem").value=catalogQuery;fillCatalog();return}
if(tab===1)s+=people.map((p,i)=>sec('<b style="color:'+colors[i%5]+'">'+esc(p.n)+'</b><small id="p'+i+'"></small><progress max="100" id="e'+i+'"></progress><select onchange="assign('+i+',+this.value)">'+opt(roles,p.role)+'</select>'+btn('Уволить','fire('+i+')'))).join('')+field('name','Имя нового сотрудника','')+'<select id="role">'+opt(roles,0)+'</select>'+btn('Нанять','recruit()')
if(tab===2){
let a=roles[edit]||['',50000,[]];
s+=roles.map((r,i)=>sec(btn(esc(r[0]),'openTab(2,'+i+')')+' '+fmt(r[1])+'<small>'+r[2].map(j=>esc(jobs[j][0])).join(' → ')+'</small>')).join('')+btn('+ Должность','openTab(2)')+sec(field('name','Название',a[0])+field('pay','Зарплата в месяц',a[1],'number')+'<small>Порядок задач. 1 — первая, 0 — отключить</small>'+jobs.map((j,i)=>field('j'+i,esc(j[0]),a[2].indexOf(i)+1,'number')).join('')+btn('Сохранить','roleSave()'))}
if(tab===3){
let j=jobs[edit]||['',0,[]];s+=jobs.map((a,i)=>sec(btn(esc(a[0]),'openTab(3,'+i+')')+'<small>'+a[2].map(([t,d])=>T[t]+' '+d+' с').join(' → ')+'</small>')).join('')+btn('+ Процесс','openTab(3)')+sec(field('name','Название',j[0])+'<label>Рецепт<select id="rec" onchange="templateSteps()">'+opt(recipes,j[1])+'</select></label><small>Рабочее место и время в секундах. Сырьё и место для товара резервируются при запуске. Сбор и разгрузка добавляются автоматически. Результат выдаётся после последнего шага.</small><div id="steps"></div>'+btn('+ Шаг','stepRow(0,1)')+' '+btn('Сохранить','jobSave()'))}
if(tab===4)s+=recipes.map((r,i)=>sec('<b>'+esc(r[0])+'</b> · '+(r[5]?'Услуга':locked(i)?'<span id="model'+i+'">Ждёт чертёж</span>':'Товар')+'<small>'+r[2].map((v,i)=>v?esc(items[i][0])+' × '+v:'').filter(Boolean).join(', ')+'<br>'+T[r[1]]+' · '+r[4]+' с<br>Материалы '+fmt(cost(r))+' · Цена '+fmt(r[3])+'</small>')).join('')+sec('<b>Новый рецепт</b>'+field('name','Название','')+'<select id="kind"><option>Товар</option><option>Услуга</option><option>Мебель · нужен чертёж</option></select><small>Новая мебель требует одного чертежа на ПК. Услуги оплачиваются только по заказам, до 1 800 ₽.</small><select id="station">'+opt(T.slice(0,4).map(n=>[n]),1)+'</select>'+field('duration','Время работы, с',5,'number')+field('price','Цена продажи',1500,'number')+'<small>Хранение товара. Для услуг не применяется.</small>'+packFields(0,4)+items.map((a,i)=>field('m'+i,esc(a[0])+' на единицу',0,'number')).join('')+btn('Создать рецепт и процесс','recipeSave()'))
if(tab===15)s+=overview()
if(tab===5)s+='<div class="row">'+btn('Поставки между филиалами','openTab(12)')+'</div><h3>Склад</h3><b id="capacity"></b><small>Занято / всего. Выберите тару на карте и откройте «Свойства». Новую тару можно установить в строительстве.</small><section>Материалы</section>'+items.map((a,i)=>sec(esc(a[0])+' · <span id="i'+i+'"></span><br>'+btn('Купить 10 за '+fmt(a[1]*10),'buy('+i+')')+supplyForm(a,i))).join('')+sec(field('name','Новый материал','')+field('unit','Цена единицы',100,'number')+packFields(5,20)+btn('Добавить','material()'))+'<b>Продукция и услуги</b>'+recipes.map((r,i)=>sec(esc(r[0])+' · <span id="r'+i+'"></span><br>'+(r[5]?'Выполнено по заказам':btn('Продать оптом','sell('+i+')')))).join('')
if(tab===9)s+=marketPanel()
if(tab===8)s+=financePanel()
if(tab===14)s+=inspectObject(edit)
if(tab===7)s+=shopPanel()
if(tab===13)s+=savesPanel()
if(tab===6)s+=sec(btn('Сохранения','openTab(13)')+' '+btn('Сохранить сейчас','save()'))+sec(btn('Сетка','grid=!grid;render()',grid)+' '+btn('Маршруты','routes=!routes;render()',routes)+' '+btn('Полный экран','full()'))+'<details><summary>Как играть · Форма 0.15.8</summary><small>Тяните стену левой кнопкой, карту — средней. Двери и окна заменяют две секции. D — демонтаж, M — перенос, V — выбор, G — сетка. На паузе Ctrl+Z и Ctrl+Y отменяют и повторяют действия. Строительство включает паузу. Ручная скорость сохраняется. C — копия под курсором, R — поворот, Esc или правая кнопка — отмена. Мятные точки — подходы от входа. Строительство открывает нижний каталог. Поиск охватывает все категории. Повторный выбор снимает инструмент. Кнопка − сворачивает панель. Вид сверху · 1 клетка = 50 см. В свойствах указаны габариты и место на сетке. Выберите раздел внизу экрана. В шапке доступны филиалы, финансы и команда. Колокольчик открывает сводку смены и предупреждения. Во вкладке «Филиалы» можно открыть ещё два предприятия, назначить управляющего и настроить поставки. Финансы общие. Закрытие филиалов пока недоступно. В «Городе» выберите район и помещение. Выкуп отменяет будущую аренду. При переезде собственное здание продаётся за 85%. На складе для каждого материала можно включить автозакупку и задать порог и целевой запас. Заказы клиентов принимайте в «Заказах». Чертёж собственной мебели открывает выпуск модели без оплаты. Цель первой смены — выполнить 20 процессов. В «Строительстве» установите стеллаж или витрину. В «Покупателях» назначьте обязанности, откройте объект, выберите товар, цену и способ продажи. Для обслуживания нужен продавец, для выкладки — сотрудник с пополнением. В зале можно поставить несколько касс. В «Покупателях» задайте приоритеты. Выберите кассу и откройте «Свойства» для смены режима. Покупатель резервирует товар, при отказе он возвращается. Стартовая касса у входа, оптовые продажи на складе. В «Рынке» сравните цены с конкурентами и запустите рекламу. Финансы открываются по балансу. Зарплаты и аренда начисляются непрерывно и списываются в полночь. Закупки и строительство видны в разделе «Управление → Финансы».</small></details><small>Щелчок на карте при закрытых разделах открывает свойства. В «Связях» выберите сотрудника или объект, «Назад» вернёт камеру. Минус сворачивает свойства. Щелчок — выбор, Shift или «Группа» — несколько объектов. Двойной щелчок — в центр. Правая кнопка или удержание — действия. Колесо — масштаб. Перетаскивание — камера. Пробел — пауза. F — полный экран. Esc — закрыть панель. Автосохранение в этом браузере каждые 10 секунд. В «Сохранениях» доступны три слота и перенос через JSON.</small>'+sec(btn('Новая игра','restart()'))
if(tab===12)s+=networkView();if(tab===11)s+=cityView();if(tab===10)s+='<div id="contracts"></div>';panel.innerHTML=s;if(tab===7||tab===14){if(tab===7&&rack(edit))customMode();panel.scrollTop=0}if(tab===3){if(edit<0)templateSteps();else jobs[edit][2].forEach(a=>stepRow(...a))}hud()
}
function restart(){openTab(13);promptSave('Начать заново? Текущая игра останется в резервной копии.',()=>replaceGame(JSON.parse(initial)))}
