const el=id=>document.getElementById(id);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function waitFor(fn,label){
 for(let i=0;i<300;i++){if(fn())return;await sleep(20)}
 throw Error('超时 · '+label)
}
function output(entry,png){
 const section=document.createElement('section');
 section.innerHTML='<h2></h2><article><div><p></p><pre></pre></div><figure><a><img></a></figure></article><details><summary>逐步断言与状态</summary><pre></pre></details>';
 let h=section.querySelector('h2');h.className=entry.pass?'pass':'fail';
 h.textContent=(entry.pass?'通过':'失败')+' · '+entry.id+' '+entry.title+'   '+entry.score+'/'+entry.points;
 section.querySelector('p').textContent=entry.inputs;
 section.querySelector('pre').textContent=entry.checks.map(x=>(x.pass?'✓ ':'✗ ')+x.expected).join('\n')+'\n'+(entry.error||'');
 section.querySelector('details pre').textContent=JSON.stringify(entry.checks,null,2);
 let a=section.querySelector('a');a.download=entry.screenshot;a.href=png;a.firstChild.src=png;a.firstChild.alt=entry.title;
 el('records').append(section)
}
function snapshot(s){
 let {tick,x,h,vx,vy,wall,phase,hold,jumps,falls,anchor,best,gold,elapsed,scene,paused,buffer,respawn,combo,topCombo}=s;
 return {tick,x,h,vx,vy,wall,phase,won:phase==='won',hold,jumps,falls,anchor,best,gold,elapsed,scene,paused,buffer,respawn,combo,topCombo}
}
async function run(){
 el('run').disabled=el('save').disabled=true;el('records').replaceChildren();el('stage').hidden=false;
 el('summary').className='';el('summary').textContent='加载本地参考工程…';
 let frame=document.createElement('iframe');frame.title='实时验收画面';frame.src='../reference/?replay';el('stage').replaceChildren(frame);
 let w=frame.contentWindow;
 await waitFor(()=>w.wallState?.().scene==='Climb','Climb 就绪');
 let report={game:'双墙换手',engine:w.wallState().engine,clockHz:120,generatedUTC:new Date().toISOString(),cases:[]};
 async function press(code='Space'){
  await new Promise(resolve=>w.requestAnimationFrame(resolve));
  for(const type of ['keydown','keyup'])w.dispatchEvent(new w.KeyboardEvent(type,{code,keyCode:{Space:32,KeyR:82,KeyP:80}[code],bubbles:true,cancelable:true}));
 }
 const advance=n=>w.replay.advance(n), read=()=>w.wallState();
 const near=(a,b)=>Math.abs(a-b)<.00001;
 async function test(id,title,points,inputs,perform){
  el('summary').textContent='正在运行 '+id+' · '+title;
  let entry={id,title,points,inputs,checks:[],screenshot:id+'.png'},png;
  function check(expected,ok,s=read()){
   entry.checks.push({step:entry.checks.length+1,expected,pass:!!ok,actual:snapshot(s)});
   if(!ok)throw Error('失败步骤 '+entry.checks.length+' · '+expected)
  }
  try{
   await press('KeyR');await waitFor(()=>read().scene==='Climb','重置');
   let s=advance(0);
   check('复位在左墙，h=0，尚未起跳',s.x===166&&s.h===0&&s.wall===-1&&!s.jumps&&s.phase==='ready');
   await perform(check,()=>{png=w.replay.image()});
   entry.pass=true
  }catch(e){entry.error=e.message;entry.pass=false}
  entry.score=entry.pass?points:0;report.cases.push(entry);output(entry,png||w.replay.image())
 }
 await test('A','左墙蹬出 · R01–R02',40,'重置，在第 1 步按空格。观察第 1、24、60 步。',async(check,shoot)=>{
  await press();let a=advance(1);
  check('向右上方离墙，vx=456，vy>0，只有一次起跳',a.vx===456&&a.vy>0&&a.h>0&&a.wall===0&&a.phase==='air'&&a.jumps===1);
  let b=advance(23);check('第 24 步 x=257.2，h=67.6，仍在空中且未通关',near(b.x,257.2)&&near(b.h,67.6)&&!b.wall&&b.phase==='air');shoot();
  let c=advance(36);check('第 60 步贴右墙，h=100，速度归零',c.x===394&&c.h===100&&c.wall===1&&!c.vx&&!c.vy&&c.phase==='cling')
 });
 await test('B','离墙再按 · R02–R03',40,'独立复位。第 1、2 步各按一次空格，检查第 2、30、61 步。',async(check,shoot)=>{
  await press();advance(1);await press();let a=advance(1);
  check('第二次按键被拒绝，未缓存，跳数仍为 1',a.jumps===1&&!a.buffer&&a.phase==='air'&&a.wall===0&&a.vx===456&&near(a.vy,430-920/60));
  let b=advance(28);check('第 30 步 x=280，h=78.75，vy=200，未通关',near(b.x,280)&&near(b.h,78.75)&&near(b.vy,200)&&b.jumps===1&&b.phase==='air');shoot();
  let c=advance(31);check('第 61 步仍贴右墙，未延迟触发第二跳',c.wall===1&&c.phase==='cling'&&c.h===100&&c.jumps===1&&!c.buffer)
 });
 await test('C','攀升、结算与重开 · R04–R07',20,'从初始位置每隔 60 步按一次空格，共 24 次。登顶后按空格重开。',async(check,shoot)=>{
  for(let i=1;i<=24;i++){
   await press();let a=advance(60);
   check('第 '+i+' 跳，高度 '+i*100+'，贴'+(i%2?'右':'左')+'墙，存档 '+Math.min(2,Math.floor(i/8))*800,
    a.jumps===i&&near(a.h,100*i)&&a.wall===(i%2?1:-1)&&a.anchor===Math.min(2,Math.floor(i/8))*800&&a.phase===(i===24?'won':'cling')&&a.gold.length===Math.ceil(i/2))
  }
  await waitFor(()=>read().scene==='Summit','进入结算场景');let b=read();
  check('结算场景，12 颗金晶，1440 步，0 失足',b.phase==='won'&&b.gold.length===12&&b.elapsed===1440&&b.falls===0);shoot();
  await press();await waitFor(()=>read().scene==='Climb','重开场景');let c=advance(0);
  check('重开恢复左墙与准备状态，计时、金晶、跳数、存档和连跳清零',c.phase==='ready'&&c.wall===-1&&c.h===0&&!c.elapsed&&!c.gold.length&&!c.jumps&&!c.anchor&&!c.combo&&!c.best&&!c.falls)
 });
 report.score=report.cases.reduce((a,b)=>a+b.score,0);report.pass=report.cases.every(x=>x.pass);
 el('stage').hidden=true;el('summary').className=report.pass?'pass':'fail';
 el('summary').textContent=(report.pass?'全部通过':'存在失败项')+'  ·  '+report.score+' / 100';
 window.testReport=report;el('save').disabled=false;
 el('save').onclick=()=>{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));link.download='report.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)}
}
function start(){window.testReport=null;run().catch(e=>{el('summary').className='fail';el('summary').textContent='无法执行 · '+e.message+'。请通过本地 HTTP 服务访问。'}).finally(()=>el('run').disabled=false)}
el('run').onclick=start;start();
