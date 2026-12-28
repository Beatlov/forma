let G={money:250000,time:0,done:0,items:[['Доска',120,150],['Крепёж',20,240],['Лак',80,70]],recipes:[['Стол',1,[4,8,1],2200,7,false,0],['Полка',1,[2,4,0],900,4,false,0],['Чертёж',3,[0,0,0],1200,8,true,0]],jobs:[['Сборка стола',0,[[0,1],[2,3],[1,7],[0,1]]],['Сборка полки',1,[[0,1],[1,4],[0,1]]],['Проектирование',2,[[3,8]]]],roles:[['Столяр',75000,[0,1]],['Сборщик',62000,[1]],['Дизайнер',85000,[2]]],people:[],objs:[]};
let c=cv.getContext('2d')
const view={items:[],multi:false,over:null,last:null,menu:false,timer:null}
const card={subject:null,trail:[],links:[],access:true}
let speed=1,tab=-1,tool=1,rot=0,grid=false,routes=false,hover,drag,moving,ox,oy,z,toast,edit=-1;
function say(s){$('note').textContent=s;clearTimeout(toast);toast=setTimeout(()=>$('note').textContent='',2500)}
function obj(t,x,y,r=0){let [w,h]=D[t];return {t,x,y,r,w:r%2?h:w,h:r%2?w:h}}
function hire(n,role,x,y){G.people.push({n,role,x,y,e:100,m:90,count:0,job:-1,step:0,path:[],wait:0,f:0,state:'Готов',target:null,rest:false})}
for(let a of [[0,22,1],[0,26,1],[0,22,4],[0,26,4],[0,25,7],[0,16,2],[1,2,2],[1,12,2],[2,2,9],[3,13,10],[4,24,12],[6,28,14],[6,19,1],[6,22,10],[6,11,10],[5,29,1],[5,29,2],[5,22,7],[5,22,8],[5,28,7],[5,29,7]])G.objs.push(obj(...a))
