function cancel(p){if(p.retailTask){finishCarry(p.retailTask,true);p.retailTask=null}p.shortage=null;p.order=null;settle(p,true);Object.assign(p,{working:false,job:-1,step:0,path:[],target:null,wait:0,f:0,rest:false,state:'Готов'})}
function tick(p,dt){
if(p.path.length){p.f+=dt*3.8;if(p.f>=1){p.stride=1-(p.stride||0);Object.assign(p,p.path.shift());p.f=0}return}
if(p.wait>0){p.wait-=dt;return}
if(p.job<0&&!p.rest){
p.shortage=null
if(p.e<25&&G.objs.some(o=>o.t===4))p.rest=true;
else{
if(retailWork(p))return
let list=G.roles[p.role][2],full=false,reason="",missing=[]
let demand=G.shop.line.find(v=>!v.end&&v.mode?.[1]==='2'&&!G.recipes[v.item][6])
if(demand)list=list.slice().sort((a,b)=>Number(G.jobs[b][1]===demand.item)-Number(G.jobs[a][1]===demand.item))
let ok=list.some(i=>{let job=G.jobs[i],rec=G.recipes[job[1]]
if(locked(job[1])){reason='Ждёт чертёж';return false}
if(rec[5]&&!availableOrder(job[1])){reason='Ждёт заказ';return false}
let absent=job[2].find(([t])=>!G.objs.some(o=>o.t===t))
if(absent){reason='Нет оборудования · '+T[absent[0]];return false}
let gaps=rec[2].map((v,k)=>[k,v]).filter(([k,v])=>v>G.items[k][2])
if(gaps.length){if(!missing.length)missing=gaps;return false}
if(reserve(p,i))return true;full=true;return false})
if(!ok){p.shortage=missing;p.state=missing.length?'Не хватает · '+missing.map(([k,v])=>G.items[k][0]+' × '+(v-G.items[k][2])).join(', '):full?'Склад заполнен':reason||(list.length?'Нет сырья или оборудования':'Нет задач');p.wait=1;return}
}}
let job=G.jobs[p.job], [t,d,id,v,desc]=p.rest?[4,6]:p.queue[p.step];
if(p.target===null){
if(!route(p,t,id)){p.state='Ждёт проход или '+T[t].toLowerCase();p.wait=.6;return}
p.state='В пути · '+T[t];return}
if(!p.working){p.working=true;p.state=p.rest?'Отдыхает':desc||job[0];p.wait=d;return}
p.working=false;p.target=null;
if(p.rest){p.rest=false;p.e=100;p.m=Math.min(100,p.m+5);return}
p.e=Math.max(0,p.e-d*.9);
if(v){let b=at(id);b.qty-=v;b.res-=v;b.picked=(b.picked||0)+v;p.queue[p.step][6]=true}
if(++p.step===p.queue.length){let rec=G.recipes[job[1]],task=G.orders.list.find(o=>o.id===p.order)
if(rec[5]&&(!task||!task.accepted||task.i!==job[1]||G.time>=task.end))return cancel(p)
settle(p,false);p.order=null
if(task?.model!=null){
 archive(task,'Производство открыто')
 say('Готов чертёж · '+G.recipes[task.model][0])
 if(tab===4)$('model'+task.model).textContent='Товар';if(tab===7||tab===9)render()
}else{
 rec[6]++
 if(task){
  archive(task,'Оплачено '+fmt(task.price))
  account('service',task.price,task.title,rec)
 }
}
G.done++;p.count++;p.step=0;p.job=-1
}}
