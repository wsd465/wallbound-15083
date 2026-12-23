(function(){
const W=560,H=360,PI=Math.PI;
function surface(w=W,h=H){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function tools(c){
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function line(x,y,X,Y,k,t=1){let n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,t,t,k)}
 function disc(x,y,r,k){for(let i=-r;i<=r;i++){let a=Math.floor(Math.sqrt(r*r-i*i));box(x-a,y+i,a*2+1,1,k)}}
 function glow(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)}
 return {box,line,disc,glow};
}
function vista(stage){
 let c=surface(),{box,line,disc,glow}=tools(c),rnd=random(58+stage);
 let palette=[
 ['#585199','#bb719f','#ff956f','#ffce85','#ffe9ab','#ce7684','#945783','#593f78','#343362'],
 ['#101739','#212960','#3d5299','#658fd0','#ffabaf','#5a70ad','#3c508d','#29376d','#1b264e'],
 ['#364582','#7e72b7','#e490a7','#ffbe84','#fff6bd','#cc819c','#916798','#674885','#493966']
 ][stage], sky=c.createLinearGradient(0,0,0,250);
 for(let i=0;i<5;i++)sky.addColorStop(i/4,palette[i]);box(0,0,W,H,sky);
 for(let i=0;i<135;i++)box(157+rnd()*246,rnd()*90,1,1,rnd()>.6?'#fff9c9aa':'#ffd8e588');
 let sx=stage===1?253:308,sy=stage===1?79:101;
 glow(sx,sy,97,stage===1?'#aadeff88':'#fff3a8cf');disc(sx,sy,32,stage===1?'#fffdda':'#fffaaf');
 if(stage===1)disc(sx-10,sy-8,29,'#354886');
 for(let i=0;i<44;i++){
  let x=120+rnd()*320,y=29+rnd()*133,w=5+rnd()*38,col=stage===1?'#b8bfff47':'#fff1af85';
  box(x,y,w,1,col);box(x+w*.7,y-2,w*.55,1,col);
  if(i%3===0){box(x+6,y-4,w*.6,4,col);box(x+11,y-6,6,2,col)}
 }
 function tower(x,y,f,k){
  box(x-5,y-f*15,11,f*15+5,k);
  for(let i=0;i<f;i++){
   let a=20-i*2,b=y-i*15;
   box(x-a*.51,b-10,a*1.02,14,k);
   for(let j=-a;j<=a;j++){let d=Math.abs(j)/a,dy=Math.round(7*(1-d)**2+3*d**8);box(x+j,b-10-dy,1,3+dy,k)}
   for(let j=-1;j<=1;j++)box(x+j*5,b-5,2,4,'#ffcc8799');
   box(x-a+3,b-7,2,3,k);box(x+a-4,b-7,2,3,k);
  }
  line(x,y-f*15,x,y-f*15-16,k);box(x-1,y-f*15-11,3,5,k)
 }
 for(let j=0;j<4;j++){
  let k=palette[j+5],d=0;
  for(let x=125;x<435;x++){
   d=d*.84+rnd()*4-2;
   let y=157+j*41+16*Math.sin(x/23+j*3)+8*Math.sin(x/11+j)+d-22*Math.cos(x/42+j*2);
   box(x,y,1,H-y,k);
   if(rnd()<.13){
    let h=Math.floor(3+rnd()*(5+j*4));for(let u=0;u<h;u++)box(x-u*.22,y-h+u,1+u*.46,1,k);
   }
  }
  if(j===0)tower(363,169,3,k);
  if(j===1)tower(224,193,4,k);
  if(j===2){
   tower(350,247,2,k);
   for(let x=225;x<341;x++){let y=222+Math.floor(12*Math.sin((x-225)/116*PI));box(x,y,1,3,k);box(x,y-6,1,1,k);if(x%6===0)box(x,y-6,1,7,k)}
  }
  let mist=c.createLinearGradient(0,180+j*36,0,232+j*36);mist.addColorStop(0,'transparent');mist.addColorStop(1,stage===1?'#aea5ff33':'#ffa99b59');box(154,180+j*36,252,H-180-j*36,mist)
 }
 return c.canvas;
}
function foliage(c,x,y,n,seed,autumn=false){
 let {box,line}=tools(c),rnd=random(seed);
 const colors=autumn?['#612544','#a42f48','#e04438','#ff7637','#ffb247']:['#10263b','#133e4c','#17605f','#369477','#98c66b'];
 for(let i=0;i<n;i++){
  let dx=x+(rnd()-.5)*n*1.7,dy=y+(rnd()-.5)*n*.53+Math.abs(dx-x)*.15;
  let w=4+rnd()*10;box(dx,dy,w,5,colors[0]);box(dx+1,dy-2,w-1,4,colors[1]);
  box(dx+2,dy-3,w*.67,3,colors[2]);box(dx+2,dy-4,w*.43,2,colors[3]);
  if(rnd()>.4)box(dx+4,dy-5,3,1,colors[4]);
  if(!autumn&&i%4===0){let h=rnd()*23;line(dx,dy+3,dx,dy+h,colors[1]);for(let z=4;z<h;z+=4)box(dx-(z%8?2:0),dy+z,3,3,colors[2])}
 }
}
function masonry(side){
 let c=surface(157,480),{box,line,disc,glow}=tools(c),rnd=random(912+side);
 box(0,0,157,480,'#121731');
 for(let i=0;i<24;i++){
  let y=i*20;
  for(let x=-40*(i%2);x<136;x+=46){
   let w=Math.min(44,135-x);
   box(x,y,w,19,['#242746','#28294a','#202541','#1e213c'][Math.floor(rnd()*4)]);
   box(x+1,y,w-1,1,'#383556');box(x+2,y+1,w-3,1,'#312f51');
   for(let a=0;a<11;a++)box(x+1+rnd()*(w-4),y+3+rnd()*14,1+rnd()*3,1,'#171c384d')
  }
  let k=i%3;box(135,y,21,19,['#3e3b59','#373857','#49415b'][k]);box(136,y,18,2,'#62506c');
  box(151,y,5,19,'#786174');box(155,y,2,18,'#f9ac77');box(153,y,1,19,'#b47671');
  box(149,y+1,2,18,'#504356');box(135,y+17,16,2,'#282443');
  if(i%4===2){line(146,y,142,y+5,'#292642');line(142,y+5,145,y+9,'#292642');line(145,y+9,140,y+13,'#292642')}
 }
 for(let x of [14,76,124]){
  box(x,0,8,480,'#11172c');box(x+1,0,4,480,'#362541');box(x+4,0,2,480,'#513049');
  for(let y=0;y<480;y+=80){box(x-2,y+6,12,7,'#10152c');box(x-2,y+7,12,1,'#865052');box(x+3,y+9,2,2,'#d89a64')}
 }
 for(let y of [36,196,356]){
  box(0,y+6,128,16,'#10152e');box(0,y+4,131,4,'#3e3651');
  for(let x=0;x<129;x+=9){box(x,y,7,6,'#35435d');box(x,y,7,1,'#547087');box(x,y+5,7,2,'#20253e')}
  foliage(c,98,y-4,28,y+side);foliage(c,40,y-4,24,2*y+side);
 }
 let shade=c.createLinearGradient(0,0,148,0);shade.addColorStop(0,'#060d21cc');shade.addColorStop(.7,'#080d242f');shade.addColorStop(1,'#180f2a00');box(0,0,145,480,shade);
 return c.canvas;
}
function lantern(c,x,y){
 let {box,line,glow}=tools(c);glow(x,y,42,'#ff693586');
 box(x-1,y-31,2,23,'#27152e');box(x-5,y-12,11,3,'#542839');
 box(x-8,y-7,17,15,'#b62c3e');box(x-6,y-9,13,19,'#fc5332');box(x-4,y-9,9,19,'#ff9d39');
 box(x-2,y-8,5,17,'#ffdf65');box(x-8,y-6,17,1,'#c1372b');box(x-8,y+6,17,1,'#d64024');
 box(x-5,y+10,11,2,'#55233c');box(x-2,y+12,5,2,'#ed993f');box(x,y+14,1,4,'#ffbc46');
 box(x-1,y+17,3,7,'#f44935');box(x,y+18,1,5,'#ff8b32')
}
function branches(side){
 let c=surface(230,150),{box,line}=tools(c),rnd=random(side+818);
 for(let i=0;i<11;i++){
  let x=137+rnd()*71,y=rnd()*52-5;
  line(108,0,x-12,y+5,'#3e1936',4);line(x-12,y+5,x+5,y-2,'#3e1936',2);
  foliage(c,x,y,15+rnd()*10,i+side*50,true)
 }
 foliage(c,120,2,41,62,true);
 return c.canvas;
}
window.Art={tools,surface,random,vista,masonry,lantern,branches,foliage};
})();
