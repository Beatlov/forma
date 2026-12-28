let last=performance.now(),ui=0
function frame(t){let dt=Math.min(.15,(t-last)/1000)*speed;last=t;while(dt>0){let d=Math.min(dt,.04);simulate(d);dt-=d}draw();if(t-ui>250){hud();ui=t}requestAnimationFrame(frame)}
velocity(1);openTab(-1);requestAnimationFrame(frame)
