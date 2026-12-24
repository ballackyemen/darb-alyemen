// Tiny synthesised sound: retro effects plus a looping tune in the Hijaz scale.
window.Snd=(()=>{
  let ac,out,mus,timer,step=0,next=0,muted=false,boss=false;
  try{muted=localStorage.getItem('yemen.mute')==='1'}catch{}
  const hz=n=>440*2**((n-69)/12);
  function init(){
    if(ac){ac.resume();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    ac=new C();out=ac.createGain();out.gain.value=muted?0:.5;out.connect(ac.destination);mus=ac.createGain();mus.gain.value=.32;mus.connect(out);
  }
  function tone(f0,f1,d,type='square',v=.2,t=ac.currentTime,to=out){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+d);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(to);o.start(t);o.stop(t+d);
  }
  let nb;
  function noise(d,v=.2,f=1800,t=ac.currentTime,to=out){
    if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type='lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(to);s.start(t);s.stop(t+d);
  }
  // rain: one soft, endless hiss whose loudness follows the weather
  let wet,wetAt=-1;
  let rainAt=0;setInterval(()=>{if(wetAt>0&&performance.now()-rainAt>500)rain(0,true)},300); // silent as soon as the game is paused
  function rain(v,quiet){if(!quiet)rainAt=performance.now();if(!ac||Math.abs(v-wetAt)<.02&&!(v===0&&wetAt))return;wetAt=v;if(!wet){if(!v)return;noise(.01,.001);const s=ac.createBufferSource(),q=ac.createBiquadFilter();wet=ac.createGain();wet.gain.value=0;s.buffer=nb;s.loop=true;q.type='bandpass';q.frequency.value=2600;q.Q.value=.4;s.connect(q).connect(wet).connect(out);s.start()}wet.gain.setTargetAtTime(v*.13,ac.currentTime,.25)}
  const fx={
    jump:()=>tone(240,560,.16,'square',.12),shoot:()=>{noise(.09,.22,2600);tone(320,90,.07,'square',.1)},eshoot:()=>{noise(.12,.13,1200)},
    coin:()=>{const t=ac.currentTime;tone(988,988,.07,'square',.09,t);tone(1319,1319,.2,'square',.09,t+.07)},
    box:()=>{noise(.12,.2,900);tone(180,360,.12,'triangle',.25)},stomp:()=>tone(300,70,.15,'square',.18),hit:()=>tone(200,120,.06,'square',.1),
    hurt:()=>tone(420,80,.35,'sawtooth',.17),power:()=>[0,4,7,12].forEach((n,i)=>tone(hz(64+n),hz(64+n),.14,'square',.13,ac.currentTime+i*.07)),
    dragon:()=>{const t=ac.currentTime;noise(1.2,.4,520);tone(210,48,1.1,'sawtooth',.22,t);tone(140,38,1.2,'square',.1,t+.08)},
    thunder:()=>{noise(1.3,.5,420);noise(.16,.3,3800)},
    hiss:()=>{noise(.42,.13,5200);noise(.2,.08,7600)},
    creak:()=>{const t=ac.currentTime;tone(150,95,.35,'sawtooth',.12,t);tone(240,130,.3,'square',.05,t+.08);noise(.3,.1,900)},
    horn:()=>{const t=ac.currentTime;for(const d of[0,.26])for(const f of[392,494])tone(f,f,.2,'sawtooth',.09,t+d)},rev:()=>{tone(55,210,.6,'sawtooth',.18);noise(.5,.08,700)},
    snipe:()=>{noise(.22,.4,3400);tone(700,60,.2,'square',.16)},
    roar:()=>{noise(.9,.35,700);tone(150,60,.9,'sawtooth',.2)},
    squeak:()=>{const t=ac.currentTime;tone(1500,2300,.07,'square',.06,t);tone(1700,2500,.07,'square',.06,t+.09)},zap:()=>{tone(1400,220,.28,'sawtooth',.13);noise(.2,.12,4200)},
    beep:()=>tone(1250,1250,.07,'square',.07),drop:()=>tone(900,260,.45,'triangle',.14),beam:()=>{tone(520,130,.7,'sawtooth',.14);noise(.6,.16,3200)},
    plane:()=>{tone(70,130,1.5,'sawtooth',.13);noise(1.5,.14,500)},
    slam:()=>{noise(.45,.5,260);tone(90,30,.4,'sine',.5)},splash:()=>noise(.5,.3,900),
    win:()=>[62,66,69,74,69,74,78].forEach((n,i)=>tone(hz(n),hz(n),.24,'square',.13,ac.currentTime+i*.13)),lose:()=>[62,58,55,50].forEach((n,i)=>tone(hz(n),hz(n),.3,'triangle',.3,ac.currentTime+i*.2))
  };
  // D Hijaz: D Eb F# G A Bb C
  const mel=[74,0,75,74,78,0,75,74,79,78,75,74,75,0,74,0, 69,0,70,72,74,0,75,74,72,70,69,0,70,72,74,0, 74,78,79,81,79,78,75,0,78,75,74,72,74,0,0,0, 81,0,79,78,79,0,78,75,78,75,74,72,74,0,74,0];
  const bas=[50,50,43,50,46,43,45,50];
  function tick(){
    const sp=boss?.125:.16;
    while(next<ac.currentTime+.25){
      const i=step%64,n=mel[i];if(n)tone(hz(n-(boss?12:0)),hz(n-(boss?12:0)),sp*1.5,'square',.13,next,mus);
      const b=bas[i>>3];if(i%4===0||i%8===3)tone(hz(b),hz(b),sp*1.6,'triangle',.5,next,mus);
      if([0,3,6].includes(i%8))noise(.09,.3,i%8===0?300:900,next,mus);else if(i%2)noise(.03,.09,6000,next,mus);
      next+=sp;step++;
    }
  }
  // your own tunes (custom.js): one per city, plus optional title and monster tunes; the built-in tune plays where there is none
  const own=()=>window.CUSTOM?.music||{},decoded={},spot={};let src=null,now='',want='',gain;
  async function song(key){
    want=key;if(key===now)return;halt();if(!key||!ac)return;
    try{decoded[key]??=await ac.decodeAudioData(Uint8Array.from(atob(own()[key].split(',')[1]),c=>c.charCodeAt(0)).buffer)}catch{return}
    if(want!==key||now===key)return;for(const k in decoded)if(k!==key)delete decoded[k];
    if(!gain){gain=ac.createGain();gain.gain.value=.75;gain.connect(out)}
    const at=(spot[key]||0)%decoded[key].duration;src=ac.createBufferSource();src.buffer=decoded[key];src.loop=true;src.connect(gain);src.start(0,at);src.t0=ac.currentTime-at;now=key;
  }
  function halt(){if(src){spot[now]=ac.currentTime-src.t0;src.stop();src=null}now=''}
  const pickSong=isBoss=>{const c=typeof stageNo==='number'?stageNo+1:1,m=own();return(isBoss?[`c${c}b`,'c0b',`c${c}`,'c0']:[`c${c}`,'c0']).find(k=>m[k])};
  return{rain,init(){const first=!ac;init();if(first&&want)song(want)},
    menu(){if(own().title)song('title')},restart(){for(const k in spot)delete spot[k]},get track(){return now},play:n=>{if(ac&&!muted)fx[n]()},
    music(on,isBoss=false){boss=isBoss;clearInterval(timer);const mine=on&&pickSong(isBoss);song(mine||'');if(on&&ac&&!mine){next=ac.currentTime+.05;timer=setInterval(tick,60)}},
    toggle(){muted=!muted;if(out)out.gain.value=muted?0:.5;try{localStorage.setItem('yemen.mute',muted?'1':'0')}catch{}return muted},get muted(){return muted}};
})();
