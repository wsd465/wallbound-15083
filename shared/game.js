(function(L,R){
 const manual=new URLSearchParams(location.search).has('replay');
 let s=L.empty(),queued=false,acc=0,view,scene,audio;
 let ui={cam:0,t:0,fx:[],pause:false,muted:manual,note:'',until:0,starter:!!R.starter};
 function sound(key){
  if(ui.muted||!audio)return;
  const notes={jump:[330,495],land:[185],gold:[880,1320],hurt:[220,165,98],checkpoint:[523,659,784],win:[523,659,784,1046,1318],practice:[440]};
  (notes[key]||[]).forEach((fq,i)=>{
   let osc=audio.createOscillator(),g=audio.createGain(),when=audio.currentTime+i*(key==='jump'?.04:.092);
   osc.type=key==='hurt'?'sawtooth':'triangle';osc.frequency.value=fq;
   g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(key==='land'?.035:.105,when+.006);
   g.gain.exponentialRampToValueAtTime(.0001,when+.19);osc.connect(g).connect(audio.destination);osc.start(when);osc.stop(when+.2)
  })
 }
 function reset(){
  s=L.empty();queued=false;acc=0;Object.assign(ui,{cam:0,fx:[],pause:false,note:'',t:0});
  if(scene.scene.key==='Summit')scene.scene.start('Climb');
 }
 function command(k){
  if(k==='m'){ui.muted=!ui.muted;return}
  if(k==='r'){reset();return}
  if(k==='p'){if(s.phase!=='won'){ui.pause=!ui.pause;queued=false;acc=0}return}
  if(k!=='jump'||ui.pause)return;
  if(s.phase==='won'){reset();return}
  queued=true;
 }
 function unlock(){
  if(ui.muted||!window.AudioContext)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 // Phaser can revisit a queued event before the next rendered frame.
 const consumed=new WeakSet();
 function bind(sc){
  scene=sc;sc.add.image(0,0,'playfield').setOrigin(0);
  let keyboard=e=>{
   if(consumed.has(e))return;
   consumed.add(e);
   let key=({Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyM:'m',KeyP:'p',Escape:'p',KeyR:'r'})[e.code];
   if(!key||e.altKey||e.metaKey||e.ctrlKey)return;
   e.preventDefault();if(!e.repeat){unlock();command(key)}
  };
  sc.input.keyboard.on('keydown',keyboard);
  sc.input.on('pointerdown',p=>{
   unlock();
   if(p.y>=102&&p.y<=170&&p.x>=969&&p.x<=1036)command('m');
   else if(p.y>=102&&p.y<=170&&p.x>1036||ui.pause)command('p');
   else if(p.x>919&&p.y>627&&p.y<682)command('r');
   else if(p.x>919&&p.y>=584&&p.y<=627)command('p');
   else command('jump')
  });
  sc.events.once('shutdown',()=>sc.input.keyboard.off('keydown',keyboard));
  redraw();
 }
 function redraw(){view.draw(s,ui)}
 function step(){
  R.step(s,queued);queued=false;ui.t+=1/L.hz;
  let target=Math.max(0,s.h-106);
  ui.cam+=(target-ui.cam)*.068;
  for(let e of s.events){
   sound(e);
   const signal={checkpoint:'已存档  ·  '+s.anchor/10+' m',hurt:'失足  ·  返回存档点',practice:'已接收起跳输入'};
   if(signal[e]){ui.note=signal[e];ui.until=ui.t+1.15}
   if(e==='return')ui.cam=Math.max(0,s.h-106);
   if(['jump','gold','land','win','hurt'].includes(e)){
    const n=e==='win'?90:e==='land'?6:15;
    for(let i=0;i<n;i++){
     let a=i*2.4,dist=e==='win'?140:9+(i*13%26);
     ui.fx.push({x:s.x,h:s.h,t:ui.t,life:e==='win'?1:.35,dx:Math.cos(a)*dist,dy:Math.sin(a)*dist-9,col:e==='hurt'?'#ff5354':i%2?'#ffe48b':'#fff7dc'})
    }
   }
  }
  ui.fx=ui.fx.filter(p=>ui.t-p.t<p.life);
  if(s.phase==='won'){queued=false;scene.scene.start('Summit')}
 }
 class Load extends Phaser.Scene{
  constructor(){super('Load')}
  create(){
   view=Paint.create();this.textures.addCanvas('playfield',view.canvas);
   this.scene.start('Climb')
  }
 }
 class Climb extends Phaser.Scene{
  constructor(){super('Climb')}
  create(){bind(this)}
  update(now,delta){
   if(!manual&&!ui.pause){
    acc+=Math.min(delta,100)*L.hz/1000;
    while(acc>=1&&s.phase!=='won'){acc-=1;step()}
   }
   if(!manual)redraw()
  }
 }
 class Summit extends Phaser.Scene{
  constructor(){super('Summit')}
  create(){bind(this)}
  update(){if(!manual)redraw()}
 }
 const game=new Phaser.Game({type:Phaser.CANVAS,width:1120,height:720,parent:'game',backgroundColor:'#10152c',
  pixelArt:true,banner:false,audio:{noAudio:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[Load,Climb,Summit]});
 window.addEventListener('blur',()=>{if(!manual&&s.phase!=='ready'&&s.phase!=='won'&&!ui.pause)command('p')});
 window.wallState=()=>({...structuredClone(s),scene:scene?.scene.key,paused:ui.pause,muted:ui.muted,engine:Phaser.VERSION});
 if(manual)window.replay={
  advance(n){for(let i=0;i<n&&!ui.pause&&s.phase!=='won';i++)step();redraw();return window.wallState()},
  image(){redraw();return view.canvas.toDataURL('image/png')}
 };
})(Well,Rules);
