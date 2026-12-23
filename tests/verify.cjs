/* Optional terminal runner. Node 24 built-ins only. Start the HTTP server first. */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn,execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {setTimeout:sleep}=require('node:timers/promises');
const root=path.resolve(__dirname,'..');
const base='http://127.0.0.1:8173/';
const chrome=process.env.CHROME_PATH || (process.platform==='win32'?
 path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'):
 process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'google-chrome');
async function wait(callback,reason){
 const end=Date.now()+30000;
 do{const value=await callback();if(value)return value;await sleep(80)}while(Date.now()<end);
 throw Error('Timed out: '+reason);
}
async function main(){
 console.log('Node '+process.version+' | '+process.platform+' '+os.release()+' '+process.arch);
 const lines=fs.readFileSync(path.join(root,'SHA256SUMS.txt'),'utf8').trim().split(/\r?\n/);
 for(const line of lines){
  const [sha,name]=line.split('  '),data=fs.readFileSync(path.join(root,name));
  assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);
  if(/\.(js|html)$/.test(name)){
   const res=await fetch(base+name);assert.equal(res.status,200);
   assert.ok(data.equals(Buffer.from(await res.arrayBuffer())),'Wrong server root: '+name)
  }
 }
 console.log('SHA-256 OK: '+lines.length+' files | served JS and HTML match disk');
 const edges=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'edges.cjs')]));
 assert.equal(edges.length,7);assert.ok(edges.every(t=>t.pass));
 assert.deepEqual(edges,JSON.parse(fs.readFileSync(path.join(root,'evidence','edges.json'))));
 console.log('Edge cases: 7/7 PASS');
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wallbound-check-'));
 let socket,child=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
 '--disable-extensions','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+tmp,
 '--window-size=1280,900','about:blank'],{stdio:'ignore',windowsHide:true});
 let problem;child.on('error',err=>problem=err);
 try{
  let portFile=path.join(tmp,'DevToolsActivePort');
  const port=await wait(()=>{if(problem)throw problem;return fs.existsSync(portFile)&&Number(fs.readFileSync(portFile,'utf8').split('\n')[0])},'Chrome');
  const url='http://127.0.0.1:'+port;
  let tab=await wait(async()=> (await (await fetch(url+'/json/list')).json()).find(t=>t.type==='page'),'page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
  let serial=0,pending=new Map(),errors=[];
  socket.onmessage=e=>{
   const msg=JSON.parse(e.data);
   if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.text);
   if(msg.id)pending.get(msg.id)?.(msg)
  };
  function call(method,params={}){
   return new Promise((resolve,reject)=>{
    let id=++serial,timeout=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'))},12000);
    pending.set(id,m=>{clearTimeout(timeout);pending.delete(id);if(m.error)reject(Error(m.error.message));else resolve(m.result)});
    socket.send(JSON.stringify({id,method,params}))
   })
  }
  async function read(expression){
   const result=await call('Runtime.evaluate',{expression,returnByValue:true});
   if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
   return result.result.value
  }
  await call('Runtime.enable');await call('Page.enable');
  const ver=await call('Browser.getVersion');const webgl=await read("!!document.createElement('canvas').getContext('webgl2')");
  assert.ok(webgl,'WebGL 2 required for this environment check');
  console.log(ver.product+' | WebGL 2 available');
  for(const part of ['starter','reference']){
   await call('Page.navigate',{url:base+part+'/'});
   const s=await wait(()=>read("location.pathname==='/"+part+"/' && window.wallState?.().scene==='Climb' && window.wallState()"),part);
   assert.equal(s.engine,'3.90.0');assert.equal(s.phase,'ready');assert.equal(s.wall,-1);assert.equal(s.h,0);
   await call('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
   await call('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
   await wait(()=>read(part==='starter'?'wallState().tick>15':'wallState().jumps===1'),part+' input');
   let x=await read('wallState()');assert.equal(x.jumps,part==='starter'?0:1);
   console.log(part+' Phaser '+s.engine+' | '+s.scene+' | Space jumps='+x.jumps+' PASS')
  }
  await call('Page.navigate',{url:base+'tests/'});
  const r=await wait(()=>read('window.testReport'),'tests');
  const saved=JSON.parse(fs.readFileSync(path.join(root,'evidence','report.json')));
  assert.equal(r.cases.length,3);
  for(const c of r.cases){
   assert.ok(c.pass,c.error);assert.ok(c.checks.every(k=>k.pass));
   console.log(c.id+' '+c.score+'/'+c.points+' | '+c.checks.length+' checks PASS');
  }
  assert.deepEqual(r.cases,saved.cases);
  const win=r.cases[2].checks.at(-2).actual,last=r.cases[2].checks.at(-1).actual;
  console.log(win.scene+' h='+win.h+' jumps='+win.jumps+' gold='+win.gold.length+' falls='+win.falls+' ticks='+win.elapsed);
  console.log('Restart '+last.scene+' '+last.phase+' h='+last.h+' jumps='+last.jumps+' ticks='+last.elapsed);
  assert.ok(r.pass&&r.score===100);assert.deepEqual(errors,[]);
  console.log('Total '+r.score+'/100 | matches saved cases | JS errors='+errors.length)
 }finally{
  if(socket?.readyState===1){socket.send(JSON.stringify({id:9001,method:'Browser.close'}));socket.close()}
  for(let i=0;i<35&&child.exitCode===null&&!problem;i++)await sleep(100);
  if(child.exitCode===null&&!problem)child.kill();
  if(path.dirname(tmp)===path.resolve(os.tmpdir())&&path.basename(tmp).startsWith('wallbound-check-'))
   fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:150})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
