let ink='#223331'
function r(x,y,w,h,k){
 if(!w||!h)return
 let m=matrix||(matrix=c.getTransform()),X=m.a*x+m.c*y+m.e,Y=m.b*x+m.d*y+m.f
 let x0=Math.round(X),y0=Math.round(Y),dx=m.a*w+m.c*h,dy=m.b*w+m.d*h
 let dw=Math.round(X+dx)-x0,dh=Math.round(Y+dy)-y0
 if(!dw||!dh)return
 c.resetTransform();c.fillStyle=k;c.fillRect(x0,y0,dw,dh);c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f)
}
function box(x,y,w,h,k,l){r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,k);r(x+1,y+1,w-2,2,l)}
const facing=new WeakMap()
function person(p,i,x,y,col){
 let a=p.path[0],tx=a?.x,ty=a?.y
 if(!a&&p.target!=null){
  let o=hit(p.target%W(),Math.floor(p.target/W()))
  if(o){tx=Math.max(o.x,Math.min(p.x,o.x+o.w-1));ty=Math.max(o.y,Math.min(p.y,o.y+o.h-1))}
 }
 if(tx!=null)facing.set(p,tx>p.x?3:tx<p.x?1:ty<p.y?2:0)
 const face=facing.get(p)??p.face??[0,3,2,1][i%4],k=i%5,guest=!colors.includes(col)
 let swing=a?Math.round(2*Math.sin(((p.stride||0)+p.f)*Math.PI)):0
 let task=p.working&&!p.rest?Math.round(Math.sin(G.time*6)):null
 art(['p',k,guest,swing,task??'idle'].join('-'),20,20,x,y,face,(f,cut,b)=>{
 const hair=['#653e31','#985137','#302a31','#68332b','#8e6f4d'][k],tone=['#99674b','#c27a4f','#554446','#985840','#c19e6e'][k],skin=['#d5a47f','#e4c3a2','#ab7f67','#d3a581','#b58569'][k]
 const shirt=guest?'#c3a059':col
 cut(2,6,16,10,'#15223145',4)
 for(let d of [-1,1]){
 let u=d===1?12:5
 cut(u,10+d*swing,4,6,line,1);f(u+1,13+d*swing,2,2,'#593f3c')
 }
 b(2,5,16,10,shirt,'#344351',3)
 for(let d of [-1,1]){
 let u=d<0?0:15,v=d<0?2:14
 if(task!==null){
  const tip=16+task*d
  for(let pass=0;pass<2;pass++){
   for(let j=11;j<=tip;j++){
    const inset=1+Math.floor((j-11)*4/(tip-10))
    const left=d<0?inset:18-inset
    if(!pass)f(left-1,j-1,4,3,line)
    else f(left,j,2,1,j===12?'#996853':skin)
   }
  }
 }else{
  let reach=13-swing*d
  cut(u,8,5,Math.max(4,reach-6),line,2)
  f(u+1,9,3,Math.max(2,reach-9),skin)
  cut(v-1,reach-2,5,5,line,1);cut(v,reach-1,3,3,skin,1)
 }
 b(u,6,5,7,shirt,'#21313e66',2);f(u+1,7,3,1,'#ece3c888')
 }
 cut(5,4,10,12,line,4);cut(6,6,8,9,skin,3)
 if(k===1||k===3){cut(7,1,6,6,line,2);cut(8,2,4,4,hair,1);f(9,2,2,1,tone)}
 cut(6,5,8,8,hair,2);f(6,9,2,4,hair);f(12,8,2,5,hair);f(7,7,2,2,tone);f(8,6,4,1,tone)
 if(k===2){f(6,10,8,2,'#20242f');f(7,10,2,1,steel)}
 })
}

function paintWorld(left,top){
fresh().setTransform(1,0,0,1,0,0);r(0,0,raster.width,raster.height,yard);c.save();fresh().translate(-left,-top);fresh().scale(px/16,px/16)
floorPlan()
for(let o of G.objs)sprite(o);walls();shopDraw()
if(grid){c.strokeStyle='#c3f4ff55';c.lineWidth=16/z;c.beginPath();for(let x=0;x<=W()*16;x+=16){c.moveTo(x,0);c.lineTo(x,256)}for(let y=0;y<=256;y+=16){c.moveTo(0,y);c.lineTo(W()*16,y)}c.stroke()}
G.people.forEach((p,i)=>{
let next=p.path[0]||p,x=Math.round(16*(p.x+(next.x-p.x)*p.f)),y=Math.round(16*(p.y+(next.y-p.y)*p.f)),col=colors[i%5];
if(routes)for(let a of p.path)r(a.x*16+7,a.y*16+7,2,2,col);
person(p,i,x,y,col);if(p.working){r(x,y-4,16,3,ink);r(x+1,y-3,14*(1-Math.max(0,p.wait)/(p.rest?6:p.queue[p.step][1])),1,col)}
})
paintSelection()
drawBuild()
fresh().restore()}
