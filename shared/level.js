(function(){
 const spikes = [
  [1,340],[-1,535],[1,740],[-1,930],[1,1140],[-1,1330],[1,1540],
  [-1,1735],[1,1940],[-1,2135],[1,2340]
 ];
 window.Well = {
  hz:120,left:166,right:394,goal:2400,stages:['霞谷','星涧','天门'],
  spikes, gems:Array.from({length:12},(_,i)=>[280,72+200*i]),
  empty(){return {tick:0,x:166,h:0,vx:0,vy:0,wall:-1,phase:'ready',hold:0,buffer:0,
    jumps:0,falls:0,anchor:0,best:0,gold:[],elapsed:0,events:[],respawn:0,combo:0,topCombo:0}}
 };
})();
