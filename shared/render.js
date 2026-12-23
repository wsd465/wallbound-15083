(function(A,L){
const {tools,surface}=A;
const sprite=[
'  ##          ##  ',
'  #w#        #w#  ',
'  #wp##    ##pw#  ',
'  #wpp######ppw#  ',
'  #wwwwwwwwwwww#  ',
' #wwwwwwrwwwwwww# ',
' #wwwrwwrwwwrwww# ',
'#wwwwwwwwwwwwwwww#',
'#wooo##wwwww##oow#',
' #wwb##wwwww##ww# ',
'  #wwwww###wwww#  ',
'   ##wwwwooww##   ',
'   #rrrrrrrrrr#   ',
'   #drroooorrr#   ',
'  #bbddddddbbb#   ',
'  #bwbbggbbbw#    ',
'  #wwbdgodbww#    ',
'   ##rrrrrr##     ',
'   #bb####bb#     ',
'   #ww#  #ww#     ',
'   ###    ###     '];
const ink={'#':'#181631',w:'#fff7d8',p:'#f39888',r:'#e53a34',o:'#ff9840',b:'#343452',d:'#71203c',g:'#ffda60'};
function fox(c,x,y,dir,s,t){
 let {box,line,disc,glow}=tools(c);c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
 let j=s.phase==='air';
 if(j){c.rotate(-.22);glow(0,0,20,'#ffb75d88')}
 for(let i=0;i<18;i++){
  let a= Math.round(Math.sin(t*11-i*.3)*2+(j?i*.24:0));
  box(-i-4,a,2,4,'#971f3a');box(-i-4,a,2,2,'#ff4833');if(i>14)box(-i-4,a,2,1,'#ffb335')
 }
 for(let i=0;i<sprite.length;i++){
  for(let k=0;k<18;k++){
   let color=ink[sprite[i][k]];if(color)box(k-9+(j&&i>17?(k<9?-2:1):0),i-11,1,1,color)
  }
 }
 if(!j && t%3.9<.12){box(-4,-3,2,2,'#fff7d8');box(3,-3,2,2,'#fff7d8')}
 if(!j){box(-9,6,3,4,'#1d1831');box(-9,6,2,3,'#fff5db')}
 c.restore();
}
function diamond(c,x,y,r,col){let {box}=tools(c);for(let i=-r;i<=r;i++)box(x-r+Math.abs(i),y+i,(r-Math.abs(i))*2+1,1,col)}
function plate(ctx,x,y,w,h){
 const b=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)};
 b(x+4,y,w-8,h,'#10142cfa');b(x,y+4,w,h-8,'#10142cfa');
 b(x+5,y+2,w-10,1,'#a16c53');b(x+5,y+h-3,w-10,1,'#694251');
 for(let a of [x+2,x+w-3]){b(a,y+5,1,h-10,'#795052');for(let z of [y+3,y+h-6])b(a-1,z,3,3,'#edb66f')}
}
function label(c,str,x,y,size,col='#ffebc3',align='left',font='Microsoft YaHei',weight=700){
 c.font=weight+' '+size+'px "'+font+'",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y)
}
function time(seconds){return Math.floor(seconds/60).toString().padStart(2,'0')+':'+(Math.floor(seconds)%60).toString().padStart(2,'0')+'.'+Math.floor(seconds*10)%10}
function create(){
 let world=surface(),ctx=surface(1120,720),views=[0,1,2].map(A.vista),walls=[0,1].map(A.masonry),trees=[0,1].map(A.branches);
 let {box,line,disc,glow}=tools(world),rnd=A.random(17);
 let motes=Array.from({length:58},()=>[rnd()*245,rnd()*360,rnd(),rnd()*6.28]);
 function draw(s,ui){
  const t=ui.t,stage=Math.min(2,Math.floor(s.anchor/800)),cam=ui.cam,base=294+cam;
  world.drawImage(views[stage],0,0);
  // A flock in the middle distance.
  for(let i=0;i<6;i++){
   let x=165+((t*9+65+i*13)%229),y=78+13*Math.sin(i*1.3)+i*2;
   let dy=Math.round(Math.sin(t*5+i)*2);line(x-3,y-dy,x,y,'#6c4362');line(x,y,x+3,y-dy,'#6c4362')
  }
  for(let a=0;a<2;a++){
   world.save();if(a){world.translate(560,0);world.scale(-1,1)}
   let d=Math.round(cam)%480;
   for(let y=d-480;y<360;y+=480)world.drawImage(walls[a],0,y);
   for(let y=(Math.round(cam)+96+a*49)%240-240;y<391;y+=240){
    box(92,y-34,49,4,'#7d3842');box(92,y-34,49,1,'#d98651');
    line(101,y-22,120,y-32,'#663042',3);A.lantern(world,117,y)
   }
   world.drawImage(trees[a],a?-7:0,a?-17:-5);world.restore()
  }
  for(let [x,y,v,p] of motes){
   let u=157+((x+t*(4+v*15)+Math.sin(p+t*1.7)*6+250)%245),z=(y+t*(4+v*19)+cam*.6)%360;
   if(v>.65){box(u,z,3,2,'#d34437');box(u+1,z-1,3,1,'#ff8541')}
   else box(u,z,1+v,1,'#fff6b7')
  }
  // Goal gate and safe platforms.
  const gate=Math.round(base-L.goal);
  if(gate>-60&&gate<450){
   world.save();world.globalCompositeOperation='screen';glow(280,gate-9,100,'#fff8beed');world.restore();
   for(let x of [203,347]){
    box(x,gate-65,10,114,'#92243d');box(x+1,gate-65,4,114,'#fa5439');box(x-2,gate+17,14,32,'#26203b')
   }
   box(187,gate-44,185,5,'#be3933');box(179,gate-64,202,9,'#d44132');box(175,gate-68,210,6,'#2b2040');
   box(268,gate-59,24,24,'#5f2735');diamond(world,280,gate-47,8,'#ffdf7c');
   box(178,gate-63,204,1,'#ffbd58');box(182,gate-70,196,2,'#543350');
   for(let x of [183,377])A.lantern(world,x,gate-27);
   for(let x=158;x<402;x+=12){
    box(x,gate+42,11,9,'#4e3042');box(x,gate+42,12,2,'#ffbf69');box(x,gate+51,12,3,'#33253e');
    if(x%24===14)box(x+3,gate+45,2,2,'#bb7951')
   }
   for(let x of [203,347]){
    box(x-2,gate-41,14,2,'#ffbe64');box(x-2,gate+17,14,2,'#ffb64d');
    box(x-5,gate+38,20,4,'#67455b');box(x-5,gate+38,20,1,'#cf8361');
    line(x+4,gate+54,x+4,gate+61,'#da933e');box(x+3,gate+60,4,8,'#ce392e')
   }
  }
  for(let h of [0,800,1600]){
   let y=Math.round(base-h);
   if(y<-45||y>375)continue;
   if(h){
    box(157,y+10,29,5,'#54263a');box(157,y+10,29,2,'#ffd270');
    line(157,y+26,176,y+14,'#432039',3);
    box(136,y-22,2,32,'#ebb85a');box(118,y-22,18,14,s.anchor>=h?'#45d49e':'#df3935');
    diamond(world,127,y-16,4,'#ffe8a5');
    for(let i=187;i<403;i+=6)box(i,y+10,3,1,'#ffef9366')
   }else{
    box(157,y+10,246,69,'#171933');box(157,y+10,246,4,'#e4965d');box(157,y+14,246,6,'#845061');
    for(let i=157;i<403;i+=22){box(i,y+15,20,5,'#5f3b50');box(i+2,y+21,19,12,'#292643');box(i+2,y+21,19,2,'#443356')}
    A.foliage(world,186,y+37,36,66);A.foliage(world,367,y+36,41,78);
   }
  }
  for(let [w,h] of L.spikes){
   let y=Math.round(base-h);if(y<-25||y>385)continue;
   world.save();if(w>0){world.translate(560,0);world.scale(-1,1)}
   glow(159,y,25,'#ff223b99');box(154,y-16,6,32,'#74112f');box(155,y-16,2,32,'#ff4151');
   for(let j=-12;j<=12;j+=8)for(let i=0;i<11;i++){
    let d=Math.round((10-i)/3);box(159+i,y+j-d,1,d*2+1,'#a81942');box(159+i,y+j-d,1,d+1,'#ff4745');box(159+i,y+j-d,1,1,'#fff1c2')
   }world.restore()
  }
  L.gems.forEach(([x,h],i)=>{
   let y=Math.round(base-h);if(y<-15||y>375||s.gold.includes(i))return;
   y+=Math.round(2*Math.sin(t*3+i));glow(x,y,20,'#ffb51cb5');
   diamond(world,x,y,9,'#a1512d');diamond(world,x,y-1,8,'#fff5a5');diamond(world,x,y,6,'#ff990d');diamond(world,x,y,3,'#fff775');
   box(x-5,y-4,5,1,'white');box(x-3,y-6,1,5,'white')
  });
  for(let p of ui.fx){let f=(t-p.t)/p.life;if(f>=1)continue;box(p.x+p.dx*f,base-p.h+p.dy*f+12*f*f,3-2*f,3-2*f,p.col)}
  if(s.phase==='air'){for(let i=2;i<=7;i++){let dt=i/80;let y=base-s.h+s.vy*dt+460*dt*dt;let x=s.x-s.vx*dt;if(x>165&&x<395)box(x,y,4,2,i>4?'#fff2ab80':'#fff6d8')}}
  if(!s.respawn||s.respawn%8<4)fox(world,s.x,Math.round(base-s.h),s.wall?-s.wall:Math.sign(s.vx)||1,s,t);
  if(s.wall&&s.phase==='cling'){
   let x=s.wall===-1?158:400;box(x,base-s.h-10,2,20,'#432347');box(x,base-s.h-10,2,Math.ceil(20*(36-s.hold)/36),'#fff998')
  }
  ctx.imageSmoothingEnabled=false;ctx.drawImage(world.canvas,0,0,1120,720);
  const txt=(...a)=>label(ctx,...a), panel=(...a)=>plate(ctx,...a);
  panel(24,28,212,109);
  txt('双墙换手',130,71,43,'#ffe9bb','center','KaiTi');
  txt('W A L L B O U N D',130,111,15,'#eeb576','center','Georgia');
  panel(25,163,179,119);
  txt('零'+['一','二','三'][stage]+'   /   '+L.stages[stage],45,191,18,'#f7bc7b');
  txt((Math.max(0,s.h)/10).toFixed(1),45,230,27,'#fff3d8','left','Consolas');
  txt('/ 240 m',188,232,14,'#c1b4c5','right','Consolas');
  ctx.fillStyle='#4a3a52';ctx.fillRect(45,258,139,6);ctx.fillStyle='#ffae50';ctx.fillRect(45,258,139*Math.max(0,s.h)/L.goal,6);
  for(let i=1;i<3;i++){ctx.fillStyle='#ffe19a';ctx.fillRect(45+i*46,256,2,10)}
  panel(25,296,147,55);diamond(ctx,51,323,12,'#ffd866');diamond(ctx,51,323,6,'#df7a2c');txt(String(s.gold.length).padStart(2,'0')+' / 12',77,324,20,'#ffe7ae','left','Consolas');
  panel(897,28,198,68);txt(time(s.elapsed/120),996,63,33,'#fff2d2','center','Consolas');
  for(let x of [978,1040])panel(x,109,54,52);
  let {box:b,line:l}=tools(ctx);
  b(992,131,7,10,'#ffe4ad');for(let i=0;i<9;i++)b(997+i,131-i,1,10+2*i,'#ffe4ad');
  if(ui.muted){l(1010,130,1020,140,'#f5694f',3);l(1010,140,1020,130,'#f5694f',3)}
  else {for(let j of [0,5]){l(1010+j,130-j,1013+j,135,'#ffe4ad',2);l(1013+j,135,1010+j,140+j,'#ffe4ad',2)}}
  if(!ui.pause){b(1057,124,6,22,'#ffe4ad');b(1070,124,6,22,'#ffe4ad')}
  else for(let i=0;i<15;i++)b(1060+i,124+i*.7,1,22-i*1.4,'#ffe4ad');
  if(s.combo>=2){txt(s.combo+' ×',1054,224,46,'#ffcb73','right','Consolas');txt('连续攀升',1054,264,18,'#ffe6bd','right')}
  txt('操作',936,521,19,'#eab677');
  for(let [i,a,z] of [[0,'空格','蹬墙'],[1,'P','暂停'],[2,'R','重开']]){
   let y=562+i*44;panel(935,y-17,70,36);txt(a,970,y,16,'#ffdaa1','center');txt(z,1019,y,18,'#efded1')
  }
  if(s.phase==='ready'&&!ui.pause){
   panel(400,510,320,65);txt(ui.starter?'空格  /  测试输入':'空格  /  轻触画面起跳',560,543,23,'#fff1c7','center');
   txt('贴墙再跳  ·  避开红刺  ·  攀至井口',560,674,18,'#f7d7a9','center');
   let y=530+Math.round(Math.sin(t*5)*4);for(let i=0;i<9;i++)b(322+i,y+i,20-2*i,1,'#fff5a8')
  }
  if(ui.note && t<ui.until && !ui.pause && s.phase!=='won'){let y=ui.starter?88:50;panel(414,y,292,53);txt(ui.note,560,y+28,21,'#ffebad','center')}
  if(ui.pause||s.phase==='won'){
   b(0,0,1120,720,'#100f28a9');panel(339,198,442,322);
   let won=s.phase==='won';
   txt(won?'登顶成功':'稍作休息',560,266,55,'#ffdf94','center','KaiTi');
   txt(won?'用时  '+time(s.elapsed/120)+'    ·    金晶  '+s.gold.length+'/12':'离墙后不能再跳，等贴墙再按。',560,341,21,'#fff0cf','center');
   txt(won?'蹬墙 '+s.jumps+' 次     失足 '+s.falls+' 次     最高连跳 '+s.topCombo:'拾取金晶，避开红刺，旗帜处自动存档。',560,386,18,'#d9cadd','center');
   panel(406,432,308,58);txt(won?'空格 / 轻触再来一局':'P / 轻触继续',560,462,21,'#ffcc81','center')
  }
  if(ui.starter){panel(388,22,344,52);txt('起始工程   /   场景预览',560,49,22,'#ffdc86','center')}
  return ctx.canvas;
 }
 return {draw,canvas:ctx.canvas};
}
window.Paint={create};
})(Art,Well);
