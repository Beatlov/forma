function fresh(){matrix=null;return c}
// All drawings use the same plan at 40 pixels per metre. No zoom variants.
const px=20,yard='#535f53',line='#20262a',iron='#434d58',steel='#858e94',paper='#e8e4d8',honey='#c59963',oak='#754c39',cherry='#ab4833',pine='#345266',sea='#618091'
let matrix=null
const raster=document.createElement('canvas'),tiles=new Map()
function draw(){
 const screen=c,w=(W()+10)*px,h=28*px
 if(raster.width!==w||raster.height!==h){raster.width=w;raster.height=h}
 c=raster.getContext('2d')
 try{paintWorld(-5*px,-4*px)}finally{c=screen}
 screen.fillStyle=yard;screen.fillRect(0,0,cv.width,cv.height)
 screen.imageSmoothingEnabled=false
 screen.drawImage(raster,Math.round(ox-5*z),Math.round(oy-4*z),Math.round(w*z/px),Math.round(h*z/px))
}
function art(key,w,h,x,y,a,drawTile){
 let b=tiles.get(key)
 if(!b){
 b=document.createElement('canvas');b.width=w;b.height=h
 const ctx=b.getContext('2d')
 function fill(x,y,u,v,col){if(u>0&&v>0){ctx.fillStyle=col;ctx.fillRect(x,y,u,v)}}
 function cut(x,y,u,v,col,j=2){
 j=Math.min(j,u>>1,v>>1)
 fill(x+j,y,u-2*j,v,col)
 for(let i=1;i<=j;i++)fill(x+j-i,y+i,u-2*j+2*i,v-2*i,col)
 }
 function block(x,y,u,v,col,side,j=2){
 cut(x,y,u,v,line,j);cut(x+1,y+1,u-2,v-2,side,Math.max(0,j-1));cut(x+1,y+1,u-2,v-4,col,Math.max(0,j-1))
 if(v>=7)fill(x+j,y+1,u-2*j,1,'#ebe8d466')
 }
 drawTile(fill,cut,block)
 if(tiles.size>440)tiles.clear()
 tiles.set(key,b)
 }
 let m=c.getTransform()
 c.save();fresh().setTransform(1,0,0,1,Math.round(m.e+m.a*x)+[0,h,w,0][a],Math.round(m.f+m.d*y)+[0,0,h,w][a])
 fresh().rotate(a*Math.PI/2);c.imageSmoothingEnabled=false;c.drawImage(b,0,0);fresh().restore()
}
function floorPlan(){
 const width=W()*20
 art('base'+width,width+200,560,-80,-64,0,(f,cut,block)=>{
 let rnd=1703
 function rand(n){rnd=(rnd*16807)%2147483647;return rnd%n}
 f(0,0,width+200,560,yard)
 for(let i=0;i<1700;i++){
 let x=rand(width+200),y=rand(455)
 f(x,y,2+rand(4),2,rand(2)?'#64766b':'#52655d')
 if(i%7===0)f(x+2,y-1,1,2,'#8b9778')}
 // Paved path, drainage and road
 f(0,404,width+200,156,'#b5aea2')
 for(let x=0;x<width+200;x+=20){f(x,404,1,48,'#9d968e');f(x+1,405,1,46,'#c1bbb1')}
 f(0,427,width+200,1,'#9d968c');f(0,452,width+200,108,'#42474e');f(0,448,width+200,4,'#dad3c6');f(0,452,width+200,3,'#2c3137')
 for(let x=20;x<width+200;x+=85){f(x,525,45,3,'#c6c1b4');f(x,458,16,4,line);for(let j=0;j<5;j++)f(x+2+3*j,458,1,4,iron)}
 for(let x=366;x<=433;x+=11)f(x,467,6,47,'#b7b7af')
 function bush(x,y,s){
 cut(x+3,y+5,s,s,'#3e4f4a',s>>2);cut(x,y,s,s,'#2e4845',s>>2)
 for(let j=0;j<7;j++){
 let u=x+rand(s-12),v=y+rand(s-12)
 cut(u,v,14,12,'#46665a',4);cut(u,v,12,8,'#638262',3);f(u+3,v,6,2,'#92a279')
 }}
 for(let i=0;i<width;i+=24)bush(89+i,26+rand(9),29)
 for(let j=0;j<300;j+=30)for(let x of [43,width+124])bush(x+rand(5),78+j,32)
 for(let x of [68,width+107])for(let y of [145,285]){cut(x+4,y,11,21,line,2);cut(x+6,y+2,7,17,'#cebb8e',1)}
 cut(98,77,width+11,333,'#2a333755',3)
 f(100,80,width,320,'#b1b2ae')
 for(let x=0;x<width;x+=40)for(let y=0;y<320;y+=40){
 let u=x+100,v=y+80
 f(u,v,40,1,'#a4a6a4');f(u,v,1,40,'#a4a6a4');f(u+1,v+1,39,1,'#babbb6')
 f(u+3,v+3,1,1,'#999b97');if(rand(3)===1)f(u+rand(22)+4,v+rand(26)+4,6,1,'#a9aaa6')}
 f(520,80,180,180,'#858d90')
 for(let i=0;i<180;i+=12){f(526+i,85,7,2,'#bbb092');f(526+i,251,7,2,'#bbb092')}
 for(let j=0;j<14;j++){let y=260+j*10
 f(520,y,180,10,['#95765e','#9b7d63','#a08269'][j%3]);f(520,y,180,1,'#795e50')
 for(let x=520+j%3*17;x<700;x+=54){f(x,y,1,10,'#795e50');f(x+2,y+1,Math.min(17,698-x),1,'#b5997e')}}
 // Broad inset border for the break-room rug
 block(555,297,111,69,'#3c4956','#293441',1)
 for(let j of [301,360]){f(558,j,105,2,'#b7ac95');for(let x=559;x<660;x+=9)f(x,j===301?304:357,4,2,'#98735a')}
 for(let x of [558,660])f(x,301,2,60,'#b7ac95')
 })
}
function sprite(o){
 let {t,x,y,r:a=0}=o,w=D[t][0]*px,h=D[t][1]*px
 let n=o.qty||0,cap=o.k?spec(o.k)[1]:1
 art(['o',t,o.k,n,cap,!!(o.incoming||o.picked),o.units,o.staff].join('/'),w,h,x*16,y*16,a,(f,cut,b)=>{
 function plate(x,y,u,v,col,r=1){cut(x,y,u,v,line,r);cut(x+1,y+1,u-2,v-2,col,Math.max(0,r-1))}
 function wood(x,y,u,v){
 plate(x,y,u,v,'#b78b64',2)
 for(let j=y+2;j<y+v-2;j++){
 if((j-y)%7===0)f(x+1,j,u-2,1,'#966e50')
 if((j-y)%7===1)f(x+1,j,u-2,1,'#c59f7a')
 if((j-y)%5===0)f(x+3+(j*17)%(u-17),j,9,1,'#ac805e')
 }
 f(x+2,y+1,u-4,1,'#d5b18d');f(x+2,y+v-2,u-4,1,oak)
 }
 function carton(x,y,u,v,c){
 plate(x,y,u,v,'#af9176');f(x+1,y+1,u-2,1,'#ccb08f')
 let a=x+(u>>1);f(a-1,y+1,1,v-2,'#78584b');f(a,y+1,2,v-2,'#dfcdad')
 f(x+2,y+v-5,4,3,c);f(x+3,y+v-4,2,1,iron)
 }
 function bolts(x,y,u,v){for(let i of [x+2,x+u-4])for(let j of [y+2,y+v-4]){f(i,j,2,2,iron);f(i,j,1,1,paper)}}
 const mint='#bac7cb',dark='#29373d',tan='#d9c9b0'
 if(t===0||t===5){
 let tag=o.k?.startsWith('g')?'#93c6af':o.k==='m2'?'#af6c62':o.k==='m1'?'#8bb3c1':paper
 if(t===0){
 for(let i of [7,27,47])plate(i,4,6,32,'#73564c',0)
 for(let j=0;j<5;j++){
 let y=4+6*j+(j>1?1:0)
 plate(6,y,48,j===4?7:6,'#a48770',0);f(7,y+1,46,1,'#cbaf90')
 for(let i of [9,29,49])f(i,y+3,2,1,'#5e4942')
 }
 let count=Math.min(6,Math.ceil(6*n/cap))
 if(o.k==='m0'&&count){
 for(let j=0;j<count;j++){let v=30-j*5
 plate(8,v,44,6,'#b08d6f');f(10,v+1,40,2,'#d4bc9b');f(17+j*2,v+3,8,1,'#946f57')}
 for(let i of [16,41]){f(i,35-5*count,3,5*count,line);f(i+1,35-5*count,1,5*count,iron);f(i,31,3,2,steel)}
 }else for(let j=0;j<count;j++)carton(8+j%3*15,6+14*Math.floor(j/3),14,14,tag)
 }else if(n)carton(1,1,18,18,tag)
 else{
 plate(1,1,18,18,'#af8f73');plate(4,4,12,12,'#5b443d')
 f(5,5,10,2,'#433331');f(5,7,2,8,'#785d4e')
 for(let i of [2,16])for(let j of [2,16])f(i,j,2,2,'#dbc2a0')
 }
 if(o.k){let l=t===0?6:1,m=t===0?4:1;f(l,m,w-2*l,3,line);f(l+1,m+1,Math.ceil((w-2*l-2)*n/cap),1,tag);if(o.incoming||o.picked)f(w-l-3,m,3,3,paper)}
 }else if(t===1){
 wood(0,5,60,30);bolts(0,5,60,30)
 // Bench vise, mat, hammer, rule and latched toolbox.
 plate(3,17,8,14,iron,2);for(let j of [21,25]){plate(2,j,10,3,steel);f(3,j+1,8,1,mint)}
 f(6,28,2,5,line);f(3,32,8,1,line)
 plate(15,11,25,19,pine);f(17,13,21,1,sea);f(17,14,1,14,sea)
 f(23,17,3,11,line);f(24,17,1,10,honey);plate(20,15,9,4,steel);f(21,16,7,1,paper)
 f(34,15,1,9,mint);plate(33,21,3,6,cherry)
 plate(42,9,15,9,cherry,2);f(43,10,13,1,'#ca9782');plate(46,12,7,4,iron);f(47,14,5,1,cherry)
 for(let i of [44,53])f(i,16,2,2,line)
 f(43,21,2,10,paper);f(45,29,9,2,paper);for(let i=0;i<4;i++)f(46+i*2,30,1,1,iron)
 }else if(t===2){
 // Compact table saw with rip fence, throat plate and switch.
 plate(0,0,40,40,pine,3);plate(2,2,36,31,'#98a5a7',2)
 for(let i of [9,26]){f(i,3,2,29,iron);f(i+1,3,1,29,'#cbd0ca')}
 for(let j of [4,29])f(3,j,34,1,'#c6cac4')
 plate(15,9,6,18,cherry,2);f(17,11,2,14,line);f(17,12,1,11,paper)
 plate(28,2,5,31,iron);f(29,3,2,29,mint);plate(27,30,7,6,dark);f(29,32,3,2,honey)
 plate(3,33,12,6,dark);f(5,35,2,2,'#a5cea8');cut(9,34,4,4,'#b66456',1)
 for(let i=16;i<26;i+=2)f(i,34,1,i%4?1:2,tan)
 }else if(t===3){
 wood(0,6,40,28)
 plate(14,10,12,7,iron,2);f(18,11,4,4,steel)
 plate(9,9,22,4,dark);f(10,11,20,1,'#a5ced0')
 plate(9,21,18,7,iron)
 for(let j=0;j<2;j++)for(let i=0;i<7;i++)f(11+2*i,22+2*j,1,1,paper)
 f(14,26,7,1,mint);cut(28,19,9,11,pine,2);plate(30,21,4,6,paper,2);f(32,22,1,2,iron)
 f(3,11,5,7,paper);f(4,13,3,1,steel);f(4,15,2,1,steel)
 }else if(t===4){
 plate(0,0,60,20,'#452a28',3)
 for(let i of [5,30]){
 b(i,5,25,15,'#995744','#65382f',3);b(i,0,25,7,'#884739','#58302a',2)
 for(let j of [7,16]){f(i+j,12,2,1,'#703c32');f(i+j,13,2,1,'#bd7860')}
 }
 for(let i of [0,54])b(i,2,6,17,'#9e5942','#65362e',2)
 }else if(t===6){
 plate(3,3,14,14,'#926555',5);cut(5,5,10,10,'#483937',3)
 for(let [x,y,u,v,dir] of [[1,1,8,9,1],[11,2,8,8,-1],[10,11,8,8,1],[1,10,8,8,-1],[7,0,6,10,0],[6,10,6,10,0],[0,7,10,6,2],[10,7,10,6,2]]){
 cut(x,y,u,v,'#293c36',3);cut(x+1,y+1,u-2,v-2,dir===1?'#5e7b59':'#557456',2)
 for(let j=0;j<4;j++)f(x+2+(dir<0?3-j:dir===0?0:j),y+2+(dir===2?0:j),dir===0?2:1,dir===2?2:1,'#a0b37f')
 }
 cut(7,7,6,6,'#3a5041',2);cut(8,8,4,4,'#899d6a',1)
 }else if(t===15){
 plate(0,0,40,20,pine,2);f(2,1,36,1,sea)
 plate(2,3,16,14,iron);plate(3,4,14,5,dark);f(5,6,10,1,o.staff?'#c99481':'#acd3b2')
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)f(4+2*i,10+j*2,1,1,paper)
 f(13,11,2,4,cherry);plate(20,4,8,10,steel);f(21,7,6,2,line);f(22,2,4,6,paper)
 plate(31,7,6,9,iron,2);f(32,9,4,2,mint);f(33,13,2,1,honey)
 }else if(t>=10){
 if(t===10){
 plate(0,1,40,18,iron);for(let j=3;j<=12;j+=3)f(2,j,36,2,'#a58970')
 for(let i of [1,36])for(let j of [2,14])plate(i,j,3,4,mint,0)
 f(5,16,30,1,tan)
 }
 if(t===11){plate(0,0,40,20,steel,2);plate(2,2,36,16,'#556f75');f(4,4,32,12,'#7d9a9c')}
 if(t===12){wood(0,0,40,20);f(1,2,38,3,oak);f(2,2,36,1,tan);f(3,16,34,1,'#8e6a5a')}
 if(t===13){plate(0,0,40,40,'#7a6054',4);plate(2,2,36,36,tan,3);plate(5,5,30,30,paper,3);f(8,6,24,1,'#eeede9')}
 if(t===14){
 cut(0,0,40,40,'#3d494c',1);f(1,1,38,38,'#5b6867')
 for(let i of [1,36])for(let j of [1,36]){f(i===1?1:30,j,9,3,honey);f(i,j===1?1:30,3,9,honey)}
 for(let i of [14,25]){f(5,i,30,1,'#758380');f(i,5,1,30,'#758380')}
 }
 let count=Math.min(h===40?9:3,o.units||0)
 for(let i=0;i<count;i++)carton(5+i%3*11,h===40?15+([0,-10,10][Math.floor(i/3)]):5,9,10,paper)
 if(t===11){f(3,3,34,14,'#b0d1d740');f(4,3,32,1,'#cee9e6');for(let j of [5,25])for(let i=0;i<6;i++)f(j+i,12-i,2,1,'#cee9e6');f(18,15,5,2,line)}
 f(w-8,h-4,6,2,o.units?'#80cb92':'#d86248')
 }
 })
}
function portrait(a){
 let canvas=$('portrait'),ctx=canvas.getContext('2d')
 if(!ctx)return
 let n=Math.max(a.w||1,a.h||1),m=px*n,buf=document.createElement('canvas')
 buf.width=buf.height=m+4
 let saved=c
 try{
 c=buf.getContext('2d');fresh().translate(2+Math.floor((n-(a.w||1))*px/2),2+Math.floor((n-(a.h||1))*px/2));fresh().scale(px/16,px/16)
 let i=G.people.indexOf(a)
 if(a.w)sprite({...a,x:0,y:0,r:a.r||0,t:a===starterTill?15:a.t})
 else person({path:[],face:0},i<0?a.id:i,0,0,i<0?'#ecc25e':colors[i%5])
 }finally{c=saved}
 ctx.clearRect(0,0,96,96);ctx.imageSmoothingEnabled=false;ctx.drawImage(buf,4,4,88,88)
}

