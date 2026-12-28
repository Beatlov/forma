const bins=()=>G.objs.filter(o=>o.t===0||o.t===5)
function spec(k){let i=+k.slice(1);return k[0]==='m'?G.items[i][3]:G.recipes[i][7]}
function label(k){return (k[0]==='m'?G.items:G.recipes)[+k.slice(1)][0]}
function space(k,n){
 let [t,max]=spec(k),plan=[]
 for(let b of bins().filter(o=>o.t===t&&(!o.k||o.k===k)).sort((a,b)=>Number(!!b.k)-Number(!!a.k))){
 let v=Math.min(n,max-(b.qty||0)-(b.incoming||0)-(b.picked||0))
 if(v>0){plan.push([b,v]);n-=v}
 if(!n)return plan
 }
 return null
}
function put(k,n){
 let plan=space(k,n);if(!plan)return false
 for(let [o,v] of plan){o.k=k;o.qty=(o.qty||0)+v}return true
}
function tidy(o){if(!o.qty&&!o.incoming&&!o.picked)o.k=null}
function at(id){return G.objs.find(o=>o.x+o.y*W()===id)}
function reserve(p,j){
 let [name,i,steps]=G.jobs[j],rec=G.recipes[i],order=[],out=rec[5]?null:space('g'+i,1)?.[0][0]
 let task=rec[5]&&availableOrder(i)
 if(locked(i)||rec[5]&&!task)return false
 if(!rec[5]&&!out)return false
 for(let m=0;m<rec[2].length;m++){
 let n=rec[2][m];if(!n)continue
 for(let b of bins().filter(b=>b.k==='m'+m).sort((a,b)=>a.qty-b.qty)){
 let v=Math.min(n,b.qty-(b.res||0))
 if(v>0){order.push([b.t,1,b.x+b.y*W(),v,'Взять · '+G.items[m][0],m]);n-=v}
 if(!n)break
 }
 if(n)return false
 }
 for(let a of order){let b=at(a[2]);b.res=(b.res||0)+a[3];G.items[a[5]][2]-=a[3]}
 let work=steps.map(a=>a.slice())
 if(order.length&&work[0]?.[0]===0&&rec[1]!==0)order[0][1]=work.shift()[1]
 if(out){
 out.k='g'+i;out.qty??=0;out.incoming=(out.incoming||0)+1
 let d=work.at(-1)?.[0]===0&&rec[1]!==0?work.pop()[1]:1
 work.push([out.t,d,out.x+out.y*W(),0,'Разгрузка · '+rec[0]])
 }
 if(task){
  p.order=task.id
  let step=work.find(a=>a[0]===rec[1]&&a[1]>=rec[4])
  step[1]=Math.max(step[1],task.duration)
  step[4]=task.title
 }
 p.queue=order.concat(work);p.job=j;return true
}
function settle(p,abort){
 for(let a of p.queue||[]){
 if(a[2]==null)continue
 let b=at(a[2])
 if(a[3]){
 if(a[6]){b.picked-=a[3];if(abort)b.qty+=a[3]}
 else b.res-=a[3]
 if(abort)G.items[a[5]][2]+=a[3]
 }else{b.incoming--;if(!abort)b.qty++}
 tidy(b)
 }
 p.queue=null
}
function packFields(t,n){return '<label>Тара<select id="pack"><option value="0" '+(t===0?'selected':'')+'>Паллета · 3 × 2 кл.</option><option value="5" '+(t===5?'selected':'')+'>Коробка · 1 кл.</option></select></label>'+field('maxpack','Единиц в одной упаковке',n,'number')}
function packing(){return [num('pack')===5?5:0,Math.max(1,num('maxpack'))]}
function detail(b){return T[b.t]+' · '+(!b.k?'свободно':label(b.k)+' '+b.qty+' / '+spec(b.k)[1]+(b.res?' · резерв '+b.res:'')+(b.incoming?' · ожидается '+b.incoming:'')+(b.picked?' · в работе '+b.picked:''))}
function summary(){return [0,5].map(t=>{let a=bins().filter(b=>b.t===t);return (t?'Коробки':'Паллеты')+' '+a.filter(b=>b.k).length+'/'+a.length}).join(' · ')}
G.items.forEach((a,i)=>{a[3]=[[0,60],[5,120],[5,35]][i];if(!put('m'+i,a[2]))throw Error('Нет места')})
G.recipes.forEach((r,i)=>r[7]=[0,i?8:4])

