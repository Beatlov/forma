function hit(x,y,ignore){return G.objs.find(o=>o!==ignore&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h)}
function inside(x,y){return x>=0&&x<W()&&y>=0&&y<H}
function occupied(x,y,p){return !p&&G.shop?.line.some(v=>v.phase&&v.x===x&&v.y===y)|| G.shop?.installed&&zone(x,y)||G.people.some(q=>q!==p&&(q.x===x&&q.y===y||q.path.some(a=>a.x===x&&a.y===y)))}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function route(p,t,id){
let targets=G.objs.filter(o=>o.t===t&&(id==null||o.x+W()*o.y===id)&&!G.people.some(q=>q!==p&&q.target===o.x+W()*o.y)),q=[{x:p.x,y:p.y}],seen=new Set([p.x+p.y*W()]);
for(let i=0;i<q.length;i++){
let a=q[i];
for(let [dx,dy] of dirs){
let x=a.x+dx,y=a.y+dy,k=y*W()+x;if(!inside(x,y)||blocked(a.x,a.y,x,y))continue;
let o=hit(x,y);
if(o&&targets.includes(o)&&!entry(a.x,a.y)){
let path=[];while(a.prev){path.unshift({x:a.x,y:a.y});a=a.prev}p.path=path;p.target=o.x+W()*o.y;return true}
if(seen.has(k)||o&&o.t!==8||occupied(x,y,p))continue;
seen.add(k);q.push({x,y,prev:a})
}}
return false
}
