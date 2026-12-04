// The soundtrack: one live-generated voice per stage (Web Audio, no audio files), crossfaded by the
// journey's position, with a rush of air while the view moves. Each voice is described by the stage's
// 'voice' record in the Atlas: a root note, a chord of ratios, a waveform, a filter brightness, a little
// noise, a slow pulse and the odds of a soft bell. Voices are built when first needed and stopped when silent.
(function(){
"use strict";
var ctx=null,master,dry,wet,ST=[],voices={},on=false,noiseBuf=null,whoosh=null,nextBell=0;

function impulse(sec,decay){
  var n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(var c=0;c<2;c++){var d=b.getChannelData(c);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}
  return b;
}
function init(given){
  var AC=window.AudioContext||window.webkitAudioContext;if(!given&&!AC)return false;
  ctx=given||new AC({latencyHint:0.2});
  master=ctx.createGain();master.gain.value=0;
  var comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
  master.connect(comp);comp.connect(ctx.destination);
  dry=ctx.createGain();dry.gain.value=.6;dry.connect(master);
  var conv=ctx.createConvolver();conv.buffer=impulse(3.2,2.6);
  wet=ctx.createGain();wet.gain.value=.5;wet.connect(conv);conv.connect(master);
  var n=ctx.sampleRate*2;noiseBuf=ctx.createBuffer(1,n,ctx.sampleRate);
  var d=noiseBuf.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
  // the rush of air during a move: noise through a band-pass whose pitch follows the speed
  var src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=400;bp.Q.value=.8;
  var g=ctx.createGain();g.gain.value=0;
  src.connect(bp);bp.connect(g);g.connect(dry);g.connect(wet);src.start();
  whoosh={f:bp,g:g};
  return true;
}
function makeVoice(i){
  var v=ST[i].voice||{root:110,chord:[1,1.5,2]},now=ctx.currentTime;
  var out=ctx.createGain();out.gain.value=0;
  var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=v.bright||1000;lp.Q.value=.4;
  var trem=ctx.createGain();trem.gain.value=1;
  lp.connect(trem);trem.connect(out);out.connect(dry);out.connect(wet);
  var nodes=[],chord=v.chord||[1];
  chord.forEach(function(r,k){
    [-1,1].forEach(function(sgn){
      var o=ctx.createOscillator();o.type=v.wave||"sine";o.frequency.value=v.root*r;o.detune.value=sgn*(v.detune||5)+k*1.3;
      var g=ctx.createGain();g.gain.value=.22/(chord.length*(1+k*.35));
      o.connect(g);g.connect(lp);o.start(now);nodes.push(o);
    });
  });
  if(v.noise){
    var ns=ctx.createBufferSource();ns.buffer=noiseBuf;ns.loop=true;ns.loopStart=Math.random();
    var nf=ctx.createBiquadFilter();nf.type="bandpass";nf.frequency.value=v.root*6;nf.Q.value=1.5;
    var ng=ctx.createGain();ng.gain.value=v.noise*.5;
    ns.connect(nf);nf.connect(ng);ng.connect(lp);ns.start(now);nodes.push(ns);
  }
  if(v.pulse){
    // a slow swell on the voice's level (amplitude only: modulating filter frequencies costs every sample)
    var lfo=ctx.createOscillator();lfo.frequency.value=v.pulse;
    var depth=ctx.createGain();depth.gain.value=.3;
    lfo.connect(depth);depth.connect(trem.gain);lfo.start(now);nodes.push(lfo);
  }
  return {out:out,nodes:nodes,v:v,silent:0};
}
function bell(v,level){
  var t0=ctx.currentTime+.08,ratios=[2,3,4,6],f=v.root*ratios[Math.floor(Math.random()*ratios.length)];
  var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();
  o.type="sine";o2.type="sine";o.frequency.value=f;o2.frequency.value=f*2.76;
  var g2=ctx.createGain();g2.gain.value=.25;
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(wet);g.connect(dry);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.05*level,t0+.01);
  g.gain.exponentialRampToValueAtTime(.0001,t0+3.5);g.gain.linearRampToValueAtTime(0,t0+3.6);
  o.start(t0);o2.start(t0);o.stop(t0+3.7);o2.stop(t0+3.7);
}
var SND={};
SND.setup=function(stages){ST=stages;};
SND.toggle=function(){
  if(!ctx&&!init())return false;
  on=!on;ctx.resume();
  master.gain.setTargetAtTime(on?.9:0,ctx.currentTime,.5);
  return on;
};
SND.isOn=function(){return on;};
// for films: build the soundtrack on a given (offline) context, then fade it in or out over secs
SND.attach=function(c){init(c);return SND;};
SND.fade=function(up,secs){on=up;master.gain.setTargetAtTime(up?.9:0,ctx.currentTime,(secs||1.5)/3);};
// T is the journey position: whole numbers rest on a stage, fractions are moves between two
SND.update=function(T,moving){
  if(!ctx||!ST.length)return;
  var now=ctx.currentTime,i=Math.min(Math.floor(T),ST.length-1),k=Math.max(0,Math.min(1,T-i));
  var lv={};lv[i]=Math.cos(k*Math.PI/2);if(i+1<ST.length)lv[i+1]=Math.sin(k*Math.PI/2);
  for(var j=0;j<ST.length;j++){
    var l=lv[j]||0,vo=voices[j];
    if(l>.001&&!vo&&on)vo=voices[j]=makeVoice(j);
    if(!vo)continue;
    vo.out.gain.setTargetAtTime(on?l*(vo.v.gain||.6):0,now,.35);
    if(l<=.001||!on){vo.silent+=1/60;if(vo.silent>6){vo.nodes.forEach(function(n){try{n.stop(now+.05);}catch(e){}});
      setTimeout(function(o){return function(){o.disconnect();};}(vo.out),300);delete voices[j];}}
    else vo.silent=0;
  }
  var sp=Math.sin(Math.PI*k);
  whoosh.g.gain.setTargetAtTime(on?(moving?.16:.05)*sp:0,now,.2);
  whoosh.f.frequency.setTargetAtTime(250+1800*sp*sp,now,.3);
  if(on&&now>nextBell){
    nextBell=now+.25;
    var r=lv[i]>.5?i:i+1,st=ST[Math.min(r,ST.length-1)];
    if(st.voice&&Math.random()<(st.voice.bell||0)*.25)bell(st.voice,1);
  }
};
window.SND=SND;
document.addEventListener("visibilitychange",function(){if(!ctx)return;if(document.hidden)ctx.suspend();else if(on)ctx.resume();});
})();
