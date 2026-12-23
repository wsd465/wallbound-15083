/* 仅提供场景和输入。参照 docs/BRIEF.md 完成规则，不能调用参考实现。 */
window.Rules = {
 starter:true,
 step(s,press){
  s.tick++;s.events=[];
  if(press) s.events.push('practice');
  // 1. 以 1/120 秒为一步，处理贴墙、按键缓冲、速度积分和落墙。
  // 2. 处理滑落、红刺、金晶和存档点。
  // 3. 更新计时和统计，登顶时将 phase 设为 won 并发出 win。
 }
};
