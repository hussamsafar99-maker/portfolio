// music + synthesized scooter sound; nothing is created until the visitor presses a button
export function createAudio(){
 let ctx,master,engine,music,a,b,sub,lp,on=false,ducked=false;
 function init(){
  if(ctx)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ctx=new C();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  engine=ctx.createGain();engine.gain.value=.0;lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;lp.Q.value=5;lp.connect(engine);engine.connect(master);
  a=ctx.createOscillator();a.type='sawtooth';a.frequency.value=48;
  b=ctx.createOscillator();b.type='square';b.frequency.value=24.5;
  sub=ctx.createGain();sub.gain.value=.5;a.connect(lp);b.connect(sub);sub.connect(lp);a.start();b.start();
  music=new Audio('media/tour/music.mp3');music.loop=true;music.volume=.5;
 }
 function apply(){
  if(!ctx)return;
  const live=on&&!ducked&&!document.hidden;
  master.gain.setTargetAtTime(live?1:0,ctx.currentTime,.05);
  if(live){ctx.resume();music.play().catch(()=>{})}else music.pause();
 }
 document.addEventListener('visibilitychange',apply);
 return{
  get on(){return on},
  set(v){on=v;if(v)init();apply()},
  duck(v){ducked=v;apply()},
  speed(v,gas){if(!ctx||!on)return;const s=Math.min(Math.abs(v)/40,1),t=ctx.currentTime;
   a.frequency.setTargetAtTime(46+s*115+(gas>0?8:0),t,.08);b.frequency.setTargetAtTime(23.4+s*58,t,.08);
   lp.frequency.setTargetAtTime(260+s*900,t,.1);engine.gain.setTargetAtTime(.035+s*.06+(gas>0?.025:0),t,.1)},
  horn(){if(!ctx||!on)return;const t=ctx.currentTime;for(const f of[392,494]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=f;
    g.gain.setValueAtTime(.09,t);g.gain.setValueAtTime(.09,t+.28);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(master);o.start(t);o.stop(t+.42)}}
 };
}
