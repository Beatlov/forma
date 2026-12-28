# Воспроизведение аудита 16.1.1

[Выводы](AUDIT_16_1_1.md) · [Реестр](DEPENDENCIES_0.15.8.md)

Используйте копию репозитория на коммите 1da5cde30ea572a4a3e7ca3c79cb169aea4eef6f. Запускайте команды из корня. Git-объект index.html должен быть 8c5e88a8057640c3696e47a2a823fbb73d7da1ee. Сценарии относятся к конкретной разметке и диапазонам строк 0.15.8. Для другой версии сначала пересмотрите границы областей.

1. Сохраните два блока ниже рядом с index.html под именами audit.cjs и probe.cjs. Анализ использует Acorn 8.19.0. На Node 24.24.0 он доступен через внутренний интерфейс с параметром --expose-internals. Этот интерфейс зависит от версии Node. При отдельно установленном Acorn 8.19.0 достаточно обычного node. Для самой игры ничего устанавливать не требуется.
2. Выполните node --expose-internals audit.cjs. Сценарий перезапишет только docs/DEPENDENCIES_0.15.8.md. Первая строка статистики по порядку содержит общее число функций, число верхнеуровневых функций, объявлений, выражений и присвоенных событий, число пар вызовов и всех пар, размер достижимого множества simulate, число функций с обращением к G и число узлов с выбранными API. Ожидаемые значения — 613, 294, 256, 27, 11, 892, 903, 172, 150, 39.
3. Выполните node probe.cjs. В консоли выводятся номер раздела, процессы, баланс, продажи, записи об открытии производства, число обращений к DOM и первые шесть запрошенных элементов. Несовпадение сериализованной партии завершит проверку ошибкой.
4. Независимый контроль — node tests/regression.cjs. Отдельно проверяйте идентичность index.html и tests/regression.cjs исходной ревизии.

Граф основан на статических ссылках по именам с учётом локальных параметров и объявлений. Вложенные функции приписаны ближайшему верхнеуровневому владельцу. Несколько обращений к одной цели дают одну связь. Метод не различает обязательные пути и условные ветви, не раскрывает алиасы, вызовы через свойства и содержимое произвольно собранных строк. Выбранные API перечислены в env. Доступ через c, cv и panel отражён в глобальных данных. Области назначены вручную. Сценарий проверки исполняет только исходник доверенной версии игры в тестовом окружении.

## audit.cjs

```js
// Проверено с Node 24.24.0 и Acorn 8.19.0. Только чтение index.html.
const fs=require('node:fs'),assert=require('node:assert/strict')
let acorn
try{acorn=require('acorn')}catch{acorn=require('internal/deps/acorn/acorn/dist/acorn')}
const html=fs.readFileSync('index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0]
assert.equal(acorn.version,'8.19.0')
const offset=html.split('<script>')[0].split('\n').length-1
const tree=acorn.parse(src,{ecmaVersion:'latest',locations:true})
const fn=n=>/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n?.type)
function children(n,cb){
 for(const [k,v] of Object.entries(n)){
  if(Array.isArray(v)){for(const a of v)if(a?.type)cb(a,k)}
  else if(v?.type)cb(v,k)
 }
}
function names(n){
 if(!n)return []
 switch(n.type){
 case 'Identifier':return [n.name]
 case 'AssignmentPattern':return names(n.left)
 case 'RestElement':return names(n.argument)
 case 'ObjectPattern':return n.properties.flatMap(a=>names(a.value||a.argument))
 case 'ArrayPattern':return n.elements.flatMap(names)
 default:throw Error(n.type)
 }
}
const roots=new Map,globals=new Set,loc=n=>n.loc.start.line+offset,code=n=>src.slice(n.start,n.end)
for(const n of tree.body){
 if(n.type==='FunctionDeclaration')roots.set(n,n.id.name)
 if(n.type==='VariableDeclaration')for(const v of n.declarations){
  names(v.id).forEach(k=>globals.add(k))
  if(fn(v.init))roots.set(v.init,v.id.name)
 }
 if(n.type==='ExpressionStatement'&&fn(n.expression.right))roots.set(n.expression.right,code(n.expression.left))
}
const bindings=new Set(roots.values()),byName=new Map()
assert.equal(bindings.size,roots.size)
const areas=[[173,'Графика'],[364,'Графика'],[388,'UI'],[389,'Модель'],[403,'Пути'],[410,'Стройка'],[579,'Графика'],[621,'Склад'],[639,'Процессы'],[682,'UI'],[693,'Торговля'],[797,'UI'],[855,'Торговля'],[858,'Пути'],[884,'Торговля'],[1045,'UI'],[1065,'Торговля'],[1101,'Рынок'],[1159,'UI'],[1174,'Торговля'],[1191,'UI'],[1206,'Графика'],[1236,'Мир'],[1285,'UI'],[1323,'Финансы'],[1378,'UI'],[1414,'Заказы'],[1452,'UI'],[1463,'Филиалы'],[1541,'UI'],[1559,'Цикл'],[1572,'Сохранения'],[1727,'UI'],[1749,'Сохранения'],[1797,'Пути'],[1815,'Процессы'],[1873,'UI'],[2009,'Каталог'],[2113,'UI'],[2123,'Склад'],[2140,'UI'],[2175,'Торговля'],[2176,'UI'],[2184,'Стройка'],[2185,'Карта'],[2533,'Стройка'],[2610,'Карта'],[2624,'Стройка'],[2650,'Графика'],[2689,'Карта'],[2691,'Графика'],[2761,'Цикл']]
function row(id,line,type){
 const r={id,line,type,group:areas.findLast(([n])=>line>=n)?.[1]||'Пуск',calls:new Set,refs:new Set,state:new Set,env:new Set,nested:[]}
 if(id==='«пуск»')r.group='Пуск'
 else if(['$', 'fmt','esc','btn','sizeText'].includes(id))r.group='UI'
 else if(['W','edge'].includes(id))r.group='Пути'
 else if(['zone','rack','displays'].includes(id))r.group='Торговля'
 else if(id==='cost')r.group='Финансы'
 else if(id==='constructionMode')r.group='Стройка'
 byName.set(id,r);return r
}
const boot=row('«пуск»',offset+1,'старт')
for(const [n,id] of roots)row(id,loc(n),n.type==='FunctionDeclaration'?'fn':id.startsWith('on')||id.includes('.')?'event':'λ')
const env=new Set('document window localStorage innerWidth innerHeight performance location requestAnimationFrame setTimeout clearTimeout setInterval Blob URL confirm Date'.split(' '))
let functions=0
function visit(n,r,scope,parent,k){
 if(fn(n)){
  functions++
  if(roots.has(n))r=byName.get(roots.get(n))
  else r.nested.push((n.id?.name||parent.id?.name||'λ')+'@'+loc(n))
  scope=new Set([...scope,...n.params.flatMap(names)])
  if(n.type==='FunctionExpression'&&n.id)scope.add(n.id.name)
 }
 if(n.type==='BlockStatement'||n.type==='CatchClause'||n.type.startsWith('For')){
  scope=new Set(scope)
  for(const s of n.type==='BlockStatement'?n.body:[n.left,n.init]){
   if(s?.type==='VariableDeclaration')for(const d of s.declarations)names(d.id).forEach(x=>scope.add(x))
   if(s?.type==='FunctionDeclaration')scope.add(s.id.name)
  }
  if(n.param)names(n.param).forEach(x=>scope.add(x))
 }
 if(n.type==='MemberExpression'&&code(n)==='Math.random')r.env.add('Math.random')
 if(n.type==='Identifier'&&!scope.has(n.name)){
  if(k==='id'||(k==='property'||k==='key')&&!parent.computed||k==='left'&&parent.type==='AssignmentExpression'&&roots.has(parent.right))return
  const x=n.name
  if(bindings.has(x))(k==='callee'?r.calls:r.refs).add(x)
  else if(globals.has(x))r.state.add(x)
  else if(env.has(x))r.env.add(x)
 }
 children(n,(c,key)=>visit(c,r,scope,n,key))
}
visit(tree,boot,new Set)
assert.equal(functions,roots.size+[...byName.values()].reduce((s,r)=>s+r.nested.length,0))
const all=[...byName.values()],deps=r=>[...new Set([...r.calls,...r.refs])]
function paths(id){
 let m=new Map([[id,[id]]])
 for(const [i,p] of m)for(const d of deps(byName.get(i)))if(!m.has(d))m.set(d,[...p,d])
 return m
}
const reach=new Map(all.map(r=>[r.id,paths(r.id)])),sim=reach.get('simulate'),cycles=[],seen=new Set()
for(const [i,m] of reach)if(!seen.has(i)){
 const g=[...m.keys()].filter(j=>reach.get(j).has(i))
 g.forEach(j=>seen.add(j));if(g.length>1)cycles.push(g)
}
const sum=f=>all.reduce((a,r)=>a+f(r),0)
const stats=[functions,roots.size,sum(r=>+(r.type==='fn')),sum(r=>+(r.type==='λ')),sum(r=>+(r.type==='event')),sum(r=>r.calls.size),sum(r=>deps(r).length),sim.size,sum(r=>+r.state.has('G')),sum(r=>+!!r.env.size)]
console.log(stats,cycles.map(g=>g.slice(0,12)),cycles.map(g=>g.length))
for(const [k,p] of sim){const r=byName.get(k);if(r.env.size||r.state.has('tab'))console.log(p.join(' > '),[...r.env].join(','))}
console.log('boot',deps(boot).join(' '),'globals',[...globals].filter(k=>!bindings.has(k)).join(' '))
console.log('non-fn',all.filter(r=>r.type!=='fn').map(r=>r.id).join(' '))
const groups=[...new Set(all.map(r=>r.group))]
const list=a=>[...a].join(', ')||'—'
let md='# Реестр зависимостей «Формы» 0.15.8\n\n[Выводы и методика](AUDIT_16_1_1.md) · [Воспроизведение](AUDIT_METHOD.md)\n\n'
md+='## Связи областей\n\nЧисло после названия — количество различных пар «источник → адресат». Включены ссылки на функции, переданные как значения. Внутренние связи показаны отдельно. Пуск учитывается как один источник.\n\n| Область | Узлов | Внутренних связей | Внешние зависимости |\n|---|---:|---:|---|\n'
for(const g of groups){
 const rows=all.filter(r=>r.group===g),counts=new Map
 for(const r of rows)for(const d of deps(r)){const target=byName.get(d).group;counts.set(target,(counts.get(target)||0)+1)}
 md+='| '+[g,rows.length,counts.get(g)||0,list([...counts].filter(([a])=>a!==g).sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+' '+b))].join(' | ')+' |\n'
}
md+='\n## Функции и обработчики\n\nСтроки относятся к [исходному файлу](https://github.com/Beatlov/forma/blob/ef8f4e4745fb96ab1c12335c53ef5dc0e0ac13c3/index.html). fn — объявление, λ — выражение, event — присваивание обработчика. Вложенные функции перечислены под владельцем и учтены в его зависимостях. «Состояние» включает глобальные данные и константы, без разделения чтения и записи. «Среда» — прямые обращения к выбранным API.\n\n'
for(const g of groups){
 md+='### '+g+'\n\n| Строка | Имя | Вызовы | Ссылки как значения | Состояние | Среда | Вложенные |\n|---:|---|---|---|---|---|---|\n'
 for(const r of all.filter(r=>r.group===g))md+='| '+[r.line,'`'+r.id+'` '+r.type,list(r.calls),list(r.refs),list(r.state),list(r.env),list(r.nested)].join(' | ')+' |\n'
}
md+='## Строковые обработчики\n\nЛексические кандидаты для ручной проверки. Для каждой строки с атрибутом события или фрагментом команды перечислены встречающиеся в ней имена вызовов в строковых литералах. Здесь возможны соседние вызовы и неполные выражения. Сгенерированные имена не восстанавливаются. Список не входит в граф.\n\n| Строка | Контекст | Имена |\n|---:|---|---|\n'
const commands=new Map()
function literal(n){
 if(n.type==='Literal'&&typeof n.value==='string'){
  for(const m of n.value.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g))if(bindings.has(m[1])){
   let l=loc(n);if(!commands.has(l))commands.set(l,new Set);commands.get(l).add(m[1])
  }
 }
 children(n,literal)
}
literal(tree)
html.split('<script>')[0].split('\n').forEach((line,i)=>{
 for(const m of line.matchAll(/on\w+="([^"]*)"/g))for(const x of m[1].matchAll(/([\w$]+)\s*\(/g))if(bindings.has(x[1])){
 if(!commands.has(i+1))commands.set(i+1,new Set);commands.get(i+1).add(x[1])
 }
})
for(const [l,names] of [...commands].sort((a,b)=>a[0]-b[0])){
 const parent=[...roots].find(([n])=>loc(n)<=l&&n.loc.end.line+offset>=l)
 md+='| '+[l,parent?.[1]||'HTML / пуск',list(names)].join(' | ')+' |\n'
}
const actions=new Set([...commands.values()].flatMap(s=>[...s]))
console.log('commands',commands.size,actions.size,'only',list([...actions].filter(x=>!all.some(r=>deps(r).includes(x)))))
console.log('sim direct G', [...sim.keys()].filter(x=>byName.get(x).state.has('G')).length)
fs.writeFileSync('docs/DEPENDENCIES_0.15.8.md',md)
```

## probe.cjs

```js
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
function trial(screen){
 const elements={},noop=()=>{},reads=[],ctx={screen,performance,innerWidth:1300,innerHeight:800,location:{pathname:'/forma/'},requestAnimationFrame:noop,setInterval:noop,clearTimeout:noop,setTimeout:noop,localStorage:{getItem:noop,setItem:noop},document:{createElement:()=>({getContext:noop}),getElementById:id=>{reads.push(id);return elements[id]||={getContext:noop,style:{},insertAdjacentHTML:noop}}},reads}
 const state=vm.runInNewContext(`
 let seed=90
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 `+source+`
 openTab(screen)
 design(0)
 reads.length=0
 for(let i=0;i<12000;i++)simulate(.05)
 JSON.stringify(G)
 `,ctx)
 const g=JSON.parse(state)
 console.log(screen,g.done,g.money,g.shop.sales,g.orders.log.filter(t=>t.includes('Модель')),reads.length,reads.slice(0,6))
 return state
}
const base=trial(-1)
for(const screen of [4,7,9])assert.ok(trial(screen)===base)
```
