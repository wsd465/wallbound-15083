(function(L){
 // Positions in design pixels. Height and vertical speed are positive uphill.
 function step(s,press=false){
  s.events=[]; s.tick++;
  if(s.phase==='won')return;
  if(s.phase==='ready'&&!press)return;
  s.elapsed++;
  if(s.respawn){
   if(!--s.respawn){
    Object.assign(s,{x:L.left,h:s.anchor,wall:-1,hold:0,phase:'rest',vx:0,vy:0,buffer:0});
    s.events.push('return');
   }return;
  }
  if(press && (s.wall || (s.vx && Math.abs((s.vx>0?L.right:L.left)-s.x)<=9*3.8+1e-6))) s.buffer=10;
  if(s.wall && s.buffer){
   s.vx=-s.wall*456;s.vy=430;s.jumps++;s.buffer=0;s.wall=0;s.phase='air';
   s.events.push('jump');
  }
  if(s.buffer)s.buffer--;
  if(!s.wall){
   const nx=s.x+s.vx/L.hz;
   // Trapezoidal integration: 60 steps cover 228 px horizontally and 100 px vertically.
   s.h+=(s.vy-460/L.hz)/L.hz;s.vy-=920/L.hz;
   s.x=Math.max(L.left,Math.min(nx,L.right));
   if(nx>=L.right-1e-6||nx<=L.left+1e-6){
    s.wall=s.vx>0?1:-1;s.x=s.wall>0?L.right:L.left;s.vx=s.vy=0;
    s.h=Math.round(s.h*1e6)/1e6;s.hold=0;s.phase='cling';s.events.push('land');
   }
   L.gems.forEach(([x,h],i)=>{
    if(!s.gold.includes(i) && Math.hypot(s.x-x,s.h-h)<=20){
     s.gold.push(i);s.events.push('gold');
    }
   });
  }else if(s.phase!=='rest'){
   if(++s.hold>36){
    s.phase='slide';s.vy=Math.max(-94,s.vy-480/L.hz);s.h+=s.vy/L.hz;
   }
  }
  if(!s.wall)return;
  if(L.spikes.some(([wall,h])=>s.wall===wall && Math.abs(s.h-h)<=21) || s.h<s.anchor-8){
   s.phase='hurt';s.combo=0;s.falls++;s.respawn=54;s.buffer=0;s.events.push('hurt');return;
  }
  if(s.phase==='slide'&&s.h<=s.anchor && s.wall===-1){
   s.h=s.anchor;s.vy=0;s.phase='rest';s.buffer=0;
  }
  if(!s.events.includes('land'))return;
  s.combo=s.h>s.best?s.combo+1:1;s.topCombo=Math.max(s.combo,s.topCombo);
  s.best=Math.max(s.best,s.h);
  if(s.h>=L.goal-12){s.phase='won';s.h=s.best=L.goal;s.events.push('win');}
  else if(s.h>=s.anchor+788){
   s.anchor+=800;s.events.push('checkpoint');
   if(s.wall===-1&&s.h<s.anchor)s.h=s.anchor;
  }
 }
 window.Rules={step};
})(Well);
