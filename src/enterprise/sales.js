function retail(){return {open:true,installed:false,line:[],next:1,sales:0,revenue:0,stars:0,total:0,log:[],offers:{},seq:0,lost:{}}}
function availableZone(){
 return !G.objs.some(o=>{for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++)if(zone(x,y))return true;return false})&&!G.people.some(p=>zone(p.x,p.y)||p.path.some(q=>zone(q.x,q.y)))&&!lane.some(([x,y],i)=>i&&inside(x,y)&&inside(...lane[i-1])&&blocked(x,y,...lane[i-1]))&&!blocked(17,12,17,13)
}
function installStore(){if(G.shop.line.length)return say('Дождитесь выхода посетителей');if(!availableZone())return say('Освободите отмеченные клетки и проход к кассе');G.shop.installed=true;G.shop.open=true;render()}
function closeStore(){let s=G.shop;if(s.line.length)return say('Дождитесь выхода посетителей');s.installed=false;render()}
function offer(i){return G.shop.offers[i]||{active:true,price:G.recipes[i][3]}}
function changePrice(i){G.shop.offers[i]={active:$('active'+i).checked,price:Math.max(1,num('value'+i))};say('Условия обновлены для новых посетителей');render()}
function result(v,reason){
 let s=G.shop,ok=!reason,stars=ok?Math.max(2,Math.round(5-2*v.time/v.limit)):reason==='Очередь'?1:2
 if(v.end)return
 if(ok){
 let ad=v.ad&&G.market.campaigns.find(a=>a.id===v.ad)
 if(ad){ad.sold++;ad.revenue+=v.cart?.[0]?.price??v.price;ad.costs+=cost(G.recipes[v.cart?.[0]?.i??v.item])}
 s.sales++
 if(v.cart){for(let a of v.cart)account('retail',a.price,'Чек '+v.op+' · '+G.recipes[a.i][0],G.recipes[a.i])}
 else account('retail',v.price,'Розница · '+G.recipes[v.item][0],G.recipes[v.item])
 s.revenue+=v.price
 }else s.lost[reason]=(s.lost[reason]||0)+1
 s.total++;s.stars+=stars;v.end=reason||'Куплено';v.ok=ok
 s.log.unshift([v.id,v.cart?.[0]?.i??v.item,v.price,v.end,stars,v.cart?.map(a=>a.i)]);s.log.length=Math.min(8,s.log.length)
}
function checkout(v){
 let rec=G.recipes[v.item],box=bins().find(b=>b.k==='g'+v.item&&b.qty>0)
 if(v.price>v.budget)return result(v,'Дорого')
 if(v.mode)return displayCheckout(v)
 if(!rec[6]||!box)return result(v,'Нет товара')
 box.qty--;rec[6]--;tidy(box);result(v,null)
}
