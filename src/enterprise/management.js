function assign(i,v){let p=G.people[i];cancel(p);p.role=v}
function fire(i){if(confirm('Уволить сотрудника?')){if(G.people[i].manager){G.dispatch=null;G.autoOrders=false}cancel(G.people[i]);G.people.splice(i,1);render()}}
function recruit(){if(!nameVal())return say('Введите имя');for(let y=15;y>=0;y--)for(let x=14;x<20;x++)if(!entry(x,y)&&!hit(x,y)&&!occupied(x,y)){hire(nameVal(),num('role'),x,y);render();return}}
function roleSave(){if(!nameVal())return say('Введите название');let ids=G.jobs.map((_,i)=>i).filter(i=>num('j'+i)).sort((a,b)=>num('j'+a)-num('j'+b));G.roles[edit<0?G.roles.length:edit]=[nameVal(),num('pay'),ids];openTab(2);say('Должность сохранена')}
function stepRow(t,d){$('steps').insertAdjacentHTML('beforeend','<div class="row"><select style="flex:3">'+opt(T.slice(0,5).map(n=>[n]),t)+'</select><input type="number" min="1" value="'+d+'"><button style="flex:0" onclick="this.parentNode.remove()">×</button></div>')}
function stepsFor(r){return r[5]?[[r[1],r[4]]]:[[0,1],[r[1],r[4]],[0,1]]}
function templateSteps(){$('steps').innerHTML='';stepsFor(G.recipes[num('rec')]).forEach(a=>stepRow(...a))}
function jobSave(){let id=num('rec'),r=G.recipes[id],a=[...$('steps').children].map(el=>[+el.children[0].value,Math.min(3600,Math.max(1,Math.floor(+el.children[1].value||1)))]);if(!nameVal()||!a.some(([t,d])=>t===r[1]&&d>=r[4]))return say('Нужны название и шаг «'+T[r[1]]+'» от '+r[4]+' с');G.people.filter(p=>edit>=0&&p.job===edit).forEach(cancel);G.jobs[edit<0?G.jobs.length:edit]=[nameVal(),id,a];openTab(3);say('Процесс сохранён')}
function recipeSave(){let r=[nameVal(),num('station'),G.items.map((a,i)=>num('m'+i)),num('price'),Math.max(1,Math.min(3600,num('duration'))),$('kind').selectedIndex===1,0,packing()];if(!r[0]||!r[3]||!r[5]&&!r[2].some(Boolean))return say('Нужны название, цена и сырьё для товара');G.jobs.push([r[0],G.recipes.length,stepsFor(r)]);G.recipes.push(r);for(let b of G.branches){b.recipes.push(copyData(r));b.jobs.push(copyData(G.jobs.at(-1)))}if($("kind").selectedIndex===2)design(G.recipes.length-1);openTab(2);say('Процесс создан. Задайте приоритет в должности')}
function material(){if(!nameVal()||!num('unit'))return say('Введите название и цену');G.items.push([nameVal(),num('unit'),0,packing()]);G.recipes.forEach(r=>r[2].push(0));for(let b of G.branches){b.items.push(copyData(G.items.at(-1)));b.recipes.forEach(r=>r[2].push(0))}render()}
function purchase(i,n,auto){
 const a=G.items[i],fee=a[1]*n
 if(G.money<fee)return 'Не хватает денег · нужно '+fmt(fee)
 if(!put('m'+i,n))return 'Нет места · нужна тара «'+T[a[3][0]]+'»'
 a[2]+=n
 account('purchases',fee,(auto?'Автозакупка':'Закупка')+' · '+a[0]+' × '+n)
 for(let p of G.people)if(p.shortage?.some(([k])=>k===i))p.wait=0
 return ''
}
function buy(i){let error=purchase(i,10,false);if(error)say(error);hud()}
function replenish(){
 G.items.forEach((a,i)=>{
  let rule=a[4]
  if(!rule)return
  rule.error=a[2]<=rule.low?purchase(i,rule.goal-a[2],true):''
 })
}
function setSupply(i,on){
 let a=G.items[i],low=num('low'+i),goal=num('goal'+i)
 if(on&&(!goal||goal<=low))return say('Целевой запас должен быть выше порога')
 a[4]=on?{low,goal}:null
 if(on)G.nextSupply=G.time
 $('auto'+i).open=on
 hud()
 say(on?'Автозакупка включена · '+a[0]:'Автозакупка отключена · '+a[0])
}
function supplyForm(a,i){
 let r=a[4]
 return '<small id="issue'+i+'" style="color:#ffcb83"></small><details id="auto'+i+'" style="margin-top:8px"><summary style="cursor:pointer" id="rule'+i+'"></summary><small>Когда доступный остаток достигнет порога или упадёт ниже, склад докупит разницу до цели.</small>'+
 field('low'+i,'Порог, шт.',r?.low??5,'number')+field('goal'+i,'Пополнить до, шт.',r?.goal??20,'number')+
 '<small id="quote'+i+'"></small>'+btn('Включить / обновить','setSupply('+i+',true)')+' '+btn('Отключить','setSupply('+i+',false)')+'</details>'
}
function stockAlert(){
 let need=new Map(),notes=[]
 for(let p of G.people)for(let [i,n] of p.shortage||[])need.set(i,Math.max(n,need.get(i)||0))
 G.items.forEach((a,i)=>{
  const r=a[4],gap=(need.get(i)||0)-a[2]
  let issue=gap>0?'Не хватает '+gap+' шт. для работы':''
  if(r?.error&&a[2]<=r.low)issue+=(issue?' · ':'')+r.error
  if(issue)notes.push(a[0]+' · '+issue)
  if(tab===5){
   $('issue'+i).textContent=issue
   $('rule'+i).textContent='Автозакупка · '+(r?'при ≤ '+r.low+' до '+r.goal:'выкл.')
   $('quote'+i).textContent='Стоимость пополнения сейчас · '+fmt(Math.max(0,num('goal'+i)-a[2])*a[1])
  }
 })
 metrics(notes)
 let el=$('stockAlert')
 if(!el)return
 el.hidden=!notes.length
 el.textContent=notes.length?'Склад · '+notes[0]+(notes.length>1?' · ещё '+(notes.length-1):''):''
}
function sell(i){let r=G.recipes[i];say('Продано на '+fmt(r[6]*r[3]));account('bulk',r[6]*r[3],'Опт · '+r[0]+' × '+r[6],r,r[6]);r[6]=0;for(let b of bins())if(b.k==='g'+i){b.qty=0;tidy(b)}hud()}
