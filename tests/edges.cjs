/* Optional deterministic regression checks. Run with Node.js; no npm dependencies. */
const assert=require('node:assert/strict');
global.window=global;
require('../shared/level.js');
require('../reference/rules.js');
const {empty}=Well;
function ticks(s,n,press=false){
 for(let i=0;i<n;i++)Rules.step(s,press&&i===0);
 return s
}
const jump=s=>ticks(s,60,true);
const checks=[];
function check(name,fn){const state=empty();fn(state);checks.push({name,pass:true,tick:state.tick,phase:state.phase,h:state.h,jumps:state.jumps,anchor:state.anchor,falls:state.falls})}
check('R03 · 提早 10 步被忽略',s=>{ticks(s,50,true);ticks(s,11,true);assert.equal(s.jumps,1);assert.equal(s.phase,'cling')});
check('R03 · 提早 9 步在贴墙后起跳',s=>{ticks(s,51,true);ticks(s,9,true);assert.equal(s.phase,'cling');assert.equal(s.jumps,1);ticks(s,1);assert.equal(s.jumps,2);assert.equal(s.vx,-456)});
check('R04 · 36 步贴墙，第 37 步滑落',s=>{jump(s);ticks(s,36);assert.equal(s.h,100);ticks(s,1);assert.ok(s.h<100&&s.vy<0&&s.phase==='slide')});
check('R04 · 滑落后回到 80 米存档，金晶保留',s=>{
 for(let i=0;i<11;i++)jump(s);
 assert.equal(s.anchor,800);assert.equal(s.gold.length,6);
 for(let i=0;i<450&&s.phase!=='hurt';i++)ticks(s,1);
 assert.equal(s.phase,'hurt');assert.equal(s.wall,1);assert.ok(s.h<792);
 ticks(s,54);assert.equal(s.phase,'rest');assert.equal(s.h,800);assert.equal(s.gold.length,6);assert.equal(s.falls,1)
});
check('R04 · 右墙红刺，受伤锁定，复活后可继续',s=>{
 for(let i=0;i<5;i++)jump(s);
 for(let i=0;i<400&&s.phase!=='hurt';i++)ticks(s,1);
 assert.equal(s.phase,'hurt');assert.ok(Math.abs(s.h-340)<=21);assert.equal(s.respawn,54);
 ticks(s,53,true);assert.equal(s.phase,'hurt');ticks(s,1);assert.equal(s.phase,'rest');assert.equal(s.wall,-1);
 jump(s);assert.equal(s.h,100);assert.deepEqual(s.gold,[0,1,2])
});
check('R05 · 160 米存档复活',s=>{
 for(let i=0;i<17;i++)jump(s);
 ticks(s,300);assert.equal(s.anchor,1600);assert.equal(s.phase,'rest');assert.equal(s.h,1600);assert.equal(s.falls,1)
});
check('R05–R06 · 交替输入间隔 60–96 步仍可通关',s=>{
 for(let i=0;i<24;i++){jump(s);if(i!==23)ticks(s,i*7%37)}
 assert.equal(s.phase,'won');assert.equal(s.gold.length,12);assert.equal(s.falls,0)
});
console.log(JSON.stringify(checks,null,2));
