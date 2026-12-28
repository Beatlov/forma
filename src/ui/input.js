cv.onmousedown=e=>{if(e.button===2&&drag?.stroke)cancelMap()}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointerdown=e=>{
 if(drag?.stroke&&e.button===2)return cancelMap()
 if(drag||e.isPrimary===false)return
 point(e)
 let d=drag={x:e.clientX,y:e.clientY,ox,oy,id:e.pointerId,button:e.button,a:targetAt(...pointer),closed:view.menu}
 if(tab===0&&e.button===0&&(tool===7||tool===-2)){
  d.stroke=pointer.slice();hover=pointer.map(Math.floor)
 }
 closeMapMenu();cv.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch'&&tab!==0&&d.a)view.timer=setTimeout(()=>{
  if(drag!==d||d.pan||!present(d.a))return
  d.long=true;selectMap(d.a);mapMenu(d.x,d.y)
 },500)
}
cv.onpointermove=e=>{
 if(drag){
  let d=drag;if(e.pointerId!==d.id||d.long)return
  let dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.stroke&&Math.hypot(dx,dy)>5){d.pan=true;clearTimeout(view.timer);view.last=null}
  if(d.pan){ox=d.ox+dx;oy=d.oy+dy}
 }
 hover=point(e);mapHover(e)
}
cv.onpointerleave=()=>{view.over=null;if(!drag?.stroke)hover=null;$('mapHint').hidden=true}
cv.onpointerup=e=>{
 let d=drag
 if(!d||d.id!==e.pointerId)return
 clearTimeout(view.timer);drag=null;cv.style.cursor=''
 if(d.stroke){hover=point(e);return executeEdges(d.stroke,pointer)}
 if(d.pan||d.long||d.button===1||Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return
 hover=point(e)
 if(d.button===2){
  if(tab===0||!d.a||!present(d.a))return cancelMap()
  if(!view.items.includes(d.a))selectMap(d.a)
  return mapMenu(e.clientX,e.clientY)
 }
 if(d.closed||d.button!==0)return
 if(tab===0)return buildClick()
 let a=d.a
 if(!a||!present(a))return clearMap()
 if(view.multi||e.shiftKey){view.last=null;return selectMap(a,true)}
 let double=view.last?.a===a&&e.timeStamp-view.last.time<380
 selectMap(a,false,true);view.last={a,time:e.timeStamp}
 if(double)focusMap()
}
cv.onpointercancel=()=>{clearTimeout(view.timer);drag=null;cv.onpointerleave();cv.style.cursor=''}
cv.onwheel=e=>{e.preventDefault();if(drag?.stroke)return;closeMapMenu();scale(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY);hover=point(e);mapHover(e)}
// Construction state belongs to the local view, never to a save.
