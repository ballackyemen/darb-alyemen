'use strict';
// The engine. Stages are in level*.js, monsters in monsters.js, all wording in texts.js. Physics bodies are invisible boxes; each has a separate picture that follows it.
// W is how much of the world fits across: 854 on a normal screen, more on a long phone, so there are no bars at the sides
let W=854;const FIGHT=854,WMAX=1440;
const H=480,T=48,BASE=384,X=window.TEXT;
let stageNo=0,L,WORLD,ARENA;
// Your own pictures (custom.js, made from the images folder) replace the built-in ones: first this city's, then the ones for all cities.
const OWN=window.CUSTOM||{map:{},img:{},anchor:{},land:{},music:{},plain:[]};
let artCity=1;
const own=k=>OWN.map[`c${artCity}:${k}`]||OWN.map[`c0:${k}`],art=k=>own(k)||k;
for(const k in OWN.map)if(k.startsWith('c0:')&&ART[k.slice(3)])ART[k.slice(3)]=OWN.img[OWN.map[k]]; // hearts, coins and icons outside the canvas
Object.assign(ART,OWN.img);
{const set=Phaser.GameObjects.Image.prototype.setTexture;Phaser.GameObjects.Image.prototype.setTexture=function(k,f){return set.call(this,typeof k==='string'?art(k):k,f)}}
function themeNow(th){const t={...th};for(const k of['sky','far','mid','ground','fill','plat','cliff'])if(own(k))t[k]=k;if(OWN.plain.includes(artCity)||OWN.plain.includes(0))for(const k of['far','mid'])if(!own(k))t[k]='blank';return t}
function setStage(n){stageNo=n;L=window.STAGES[n]||window.DRAFTS[n];WORLD=L.tiles*T;ARENA=WORLD-FIGHT}
setStage(0);
const $=s=>document.querySelector(s);
function fit(){
  // opened from an iPhone's home screen, innerHeight can come out too small when held sideways; 100vh is right there
  let vh=innerHeight;if(navigator.standalone){const p=document.createElement('i');p.style.cssText='position:fixed;top:0;height:100vh;visibility:hidden';document.body.append(p);vh=Math.max(vh,p.offsetHeight);p.remove()}
  document.documentElement.style.setProperty('--H',vh+'px');
  const vw=innerWidth,w=Math.max(FIGHT,Math.min(WMAX,Math.round(H*vw/vh/2)*2)),k=Math.min(vw/w,vh/H),f=$('#frame').style;f.width=w*k+'px';f.height=H*k+'px';f.setProperty('--u',H*k/22.5+'px');
  if(w===W)return;W=w;if(!game?.isBooted)return;game.scale.resize(W,H);const s=scene||game.scene.getScene('title');if(s?.skyPic)sizeSky(s);if(scene?.bossOn)scene.cameras.main.scrollX=WORLD-W;
}
function sizeSky(s){const p=s.skyPic,wide=p.frame.realWidth;p.setScale(1);if(wide<=W+32)p.setDisplaySize(W+32,H+32);s.skySpare=Math.max(0,wide-W-32);p.x=-16}
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// x of the body centre inside each picture (facing right)
const ANCHOR={hero_idle:32,hero_jump:40,hero_shoot:32,hero_run0:43,hero_run1:43,hero_run2:43,hero_run3:43,hero_rs0:40,hero_rs1:40,hero_rs2:40,hero_rs3:40,
  sold_walk0:24,sold_walk1:24,sold_walk2:24,sold_walk3:24,sold_shoot:48,sold_hit:35,sold_ko:54,vil_shout:34,vil_aim:34,vil_fright:34,vil_run:52};

addEventListener('resize',fit);
// ---------------------------------------------------------------- input
const keys={left:0,right:0,down:0,jump:0,shoot:0,power:0},pressed={jump:0,power:0};
// physical key positions, so an Arabic keyboard layout works too
const CODES={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyX:'shoot',KeyJ:'shoot',KeyC:'power',KeyK:'power'};
const cost=()=>POWERS[Save.d.power].cost,SUPPORT_CAP=14;
function press(k,on){if(on&&!keys[k]&&k in pressed)pressed[k]=1;keys[k]=on?1:0}
function releaseAll(){for(const k in keys)keys[k]=0;pressed.jump=pressed.power=0;document.querySelectorAll('#touch .on').forEach(b=>b.classList.remove('on'))}
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;
  const onButton=document.activeElement?.tagName==='BUTTON'&&$('#screen').classList.contains('on');
  if(CODES[e.code]&&!onButton&&!(CODES[e.code]==='down'&&$('#screen').classList.contains('on'))){press(CODES[e.code],true);e.preventDefault()}
  if(e.repeat)return;
  if(e.code==='KeyP'||e.code==='Escape')togglePause();
  if(e.code==='KeyM')Snd.toggle();
  if(e.code==='KeyV')swapPower();
});
addEventListener('keyup',e=>CODES[e.code]&&press(CODES[e.code],false));
addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene&&!scene.over)pause()});
const fingers=new Map();
function touchKey(e,down){
  const el=down?document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]'):null,k=el?.dataset.key,old=fingers.get(e.pointerId);
  if(old===k)return;
  if(down&&k)fingers.set(e.pointerId,k);else fingers.delete(e.pointerId);
  const held=new Set(fingers.values());
  document.querySelectorAll('#touch [data-key]').forEach(b=>{const on=held.has(b.dataset.key);b.classList.toggle('on',on);if(b.dataset.key===k||b.dataset.key===old)press(b.dataset.key,on)});
}
$('#touch').addEventListener('pointerdown',e=>{e.preventDefault();if(e.target.hasPointerCapture?.(e.pointerId))e.target.releasePointerCapture(e.pointerId);touchKey(e,true)});
addEventListener('pointermove',e=>fingers.has(e.pointerId)&&touchKey(e,true));
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>fingers.has(e.pointerId)&&touchKey(e,false));
addEventListener('contextmenu',e=>e.target.tagName!=='INPUT'&&e.preventDefault());

// ---------------------------------------------------------------- screens
let scene=null,game=null,run=null,sayTimer,toastTimer;
let isTouch=matchMedia('(pointer:coarse)').matches;
// a laptop with a touch screen gets the buttons once it is touched
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!isTouch){isTouch=true;if(scene&&!$('#screen').classList.contains('on'))$('#touch').hidden=false}});
Turn.onshow=()=>pause();
function screen(html,cls=''){const s=$('#screen');s.className=html?'on '+cls:'';s.innerHTML=html?`<div>${html}</div>`:'';$('#touch').hidden=!isTouch||!!html;$('#say').hidden=$('#toast').hidden=$('#post').hidden=true;if(html)releaseAll()}
function on(id,fn){const b=$(id);b.onclick=()=>{Snd.init();fn()};return b}
const openPowers=()=>Object.keys(POWERS).filter(Save.open);
const keyHelp=()=>isTouch?'':`<p class="keys"><kbd>→</kbd> <kbd>←</kbd> ${X.walk} &nbsp; <kbd>${X.space}</kbd> ${X.jump} &nbsp; <kbd>↓</kbd> ${X.duck} &nbsp; <kbd>X</kbd> ${X.shoot} &nbsp; <kbd>C</kbd> ${X.support}${openPowers().length>1?` &nbsp; <kbd>V</kbd> ${X.swap}`:''}</p>`;
const stageName=n=>`${X.stage} ${ar(n+1)}${X.cities[n]?': '+X.cities[n]:''}`;
const wallet=()=>`<p class="wallet"><img src="${ART.coin0}" alt=""> ${X.wallet}: ${ar(Save.d.coins)}</p>`;
function titleScreen(){
  $('#hud').hidden=true;const returning=Save.d.done>0||Save.d.coins>0,play=()=>Save.d.done>0||Save.d.coins>0?mapScreen():newRun(0),user=Account.mode==='user';
  screen(`<h1>${X.gameName}</h1>${returning?wallet():''}<div><button class="go" id="start">${X.start}</button>${returning?`<button class="go shop" id="shop">${X.shop}</button>`:''}</div>${online()?`<div><button class="go alt" id="who">${user?safe(Account.name||P.account):P.signIn}</button></div>`:''}${isTouch&&!Turn.app()&&!document.fullscreenElement?`<button class="plain" id="full">⛶ ${X.fullScreen}</button>`:''}${keyHelp()}`,'title');
  if($('#full'))on('#full',async()=>{if(!Turn.can)return homeTip();await Turn.full();titleScreen()});
  if(returning)on('#shop',()=>shopScreen(titleScreen));
  if(online())on('#who',()=>user?accountScreen():signScreen(titleScreen,titleScreen));
  on('#start',()=>Account.mode==='guest'&&!Account.chosen?signScreen(play,titleScreen):play()).focus();topBox();
  if(Account.problem){toast(P.errors[Account.problem]||P.errors.unknown,3200);Account.problem=''}else if(Account.back){Account.back=false;if(!Account.name)nameScreen(titleScreen);else toast(`${P.hello} ${Account.name}`,2000)}
}
// an iPhone hides the browser's bars only for a game opened from its home screen
function homeTip(){screen(`<h2>${X.homeTitle}</h2><ol class="form steps">${X.homeSteps.map((t,i)=>`<li><i>${ar(i+1)}</i><span>${t}</span></li>`).join('')}</ol><p class="hint">${X.homeNote}</p><button class="go" id="back">${X.back}</button>`,'sign');on('#back',titleScreen).focus({preventScroll:true})}
// leave a stage and show a screen over the moving title picture
let homeScreen=null;
function goHome(fn){Save.write();Snd.music(false);$('#boss').hidden=true;$('#fade').classList.remove('on');homeScreen=fn;scene=null;game.scene.stop('stage');game.scene.start('title')}
// upgrades on one side, support powers on the other; back() returns to the screen it was opened from
function shopScreen(back,focus='#back'){
  const row=k=>{const p=Save.price(k),l=Save.d.up[k],n=UPGRADES[k].prices.length;return`<div class="row"><div><b>${X.up[k][0]}</b> <span class="pips">${'■'.repeat(l)}${'□'.repeat(n-l)}</span><small>${X.up[k][1]}</small></div><button class="go" id="buy_${k}" ${p===undefined||Save.d.coins<p?'disabled':''}>${p===undefined?X.full:`<img src="${ART.coin0}" alt=""> ${ar(p)}`}</button></div>`};
  const card=k=>{const o=Save.open(k),c=Save.d.power===k;return`<div class="row ${c?'chosen':''}"><img class="icon" src="${ART[POWERS[k].icon]}" alt=""><div><b>${X.power[k][0]}</b><small>${o?X.power[k][1]:`${X.unlockAfter} ${ar(POWERS[k].after)}`}</small></div><button class="go alt" id="use_${k}" ${!o||c?'disabled':''}>${c?X.chosen:X.choose}</button></div>`};
  screen(`<div class="head"><h2>${X.shop}</h2>${wallet()}</div><div class="cols"><section><h3>${X.upgrades}</h3>${Object.keys(UPGRADES).map(row).join('')}</section><section><h3>${X.powers}</h3>${Object.keys(POWERS).map(card).join('')}</section></div><button class="go" id="back">${X.back}</button>${Revenue.sells()?`<button class="go keep" id="noAds">${X.revenue.remove}</button>`:''}`,'shopping');if($('#noAds'))on('#noAds',()=>removeAdsScreen(()=>shopScreen(back)));
  for(const k in UPGRADES)on('#buy_'+k,()=>{if(!Save.buy(k))return;Snd.play('power');if(k==='lives'&&run?.lives>0)run.lives++;shopScreen(back,'#buy_'+k)});
  for(const k in POWERS)on('#use_'+k,()=>{if(Save.choose(k)){Snd.play('coin');shopScreen(back)}});
  on('#back',back);const f=$(focus);(f.disabled?$('#back'):f).focus({preventScroll:true});
}
function newRun(n=stageNo){run={coins:0,lives:Save.lives,kills:0,support:0,lifeCoins:0};enterStage(n)}
function enterStage(n){if(More.needs(n).length)return waitFor(n);if(isTouch)Turn.full();setStage(n);Snd.restart();Object.assign(run,{coins:0,kills:0,cp:-1,time:0,doubled:false,taken:new Set()});startScene();toast(stageName(n),2200)}
function startScene(){screen('');$('#hud').hidden=false;$('#boss').hidden=$('#say').hidden=true;$('#fade').classList.remove('on');game.scene.stop('title');game.scene.stop('stage');game.scene.start('stage');Snd.music(true)}
function pause(){
  if(!scene||scene.over||scene.scene.isPaused())return;scene.scene.pause();Snd.music(false);Save.write();
  const label=()=>Snd.muted?X.unmute:X.mute;
  screen(`<h2>${X.pause}</h2><button class="go" id="resume">${X.resume}</button><button class="go alt" id="mute">${label()}</button><button class="go alt" id="again">${X.restart}</button><button class="go alt" id="map">${X.toMap}</button>${keyHelp()}`);on('#map',()=>goHome(mapScreen));
  on('#resume',resume).focus();on('#mute',()=>{Snd.toggle();$('#mute').textContent=label()});on('#again',()=>newRun());
}
function resume(){screen('');scene.scene.resume();Snd.music(true,scene.bossOn)}
function togglePause(){if(!scene||scene.over)return;scene.scene.isPaused()?resume():pause()}
$('#pauseBtn').onclick=togglePause;
// one payment that takes away the ads which show by themselves; offered in the shop while Revenue.sells()
function removeAdsScreen(back){
  const M=X.revenue;screen(`<h2>${M.remove}</h2><p class="form">${M.removeNote}</p><p class="error" role="alert"></p><button class="go" id="buy">${M.buy} <bdi>${REVENUE.price}</bdi></button><button class="go shop" id="back">${X.back}</button><div><button class="plain" id="restore">${M.restore}</button></div>`,'sign');
  const paid=(f,no)=>async()=>{const b=[...document.querySelectorAll('#screen button')];b.forEach(q=>q.disabled=true);const ok=await f().catch(()=>false);if(ok){back();toast(M.thanks,2600);Snd.play('power')}else{b.forEach(q=>q.disabled=false);const e=$('#screen .error');if(e)e.textContent=no}};
  on('#buy',paid(Revenue.buy,M.failed));on('#restore',paid(Revenue.restore,M.notFound));on('#back',back).focus({preventScroll:true});
}
// a button for an ad with a reward, or nothing when there is none to offer
const rewardButton=(k,extra='')=>Revenue.offers(k)?`<div><button class="go keep" id="reward">▶ ${X.revenue[k]}${extra}</button></div>`:'';
function onReward(k,won){if($('#reward'))on('#reward',async()=>{const b=$('#reward');b.disabled=true;if(await Revenue.reward(k))won();else if(b.isConnected)b.disabled=false})}
function gameOver(){const more=run.continued?'':rewardButton('extraLife');screen(`<h2>${X.gameOver}</h2><p>${X.coins}: ${ar(run.coins)} &nbsp; ${X.kills}: ${ar(run.kills)}</p><button class="go" id="again">${X.tryAgain}</button><button class="go shop" id="shop">${X.shop}</button><button class="go alt" id="map">${X.toMap}</button>${more}`);onReward('extraLife',()=>{run.continued=true;run.lives=1;startScene()});on('#map',()=>goHome(mapScreen));on('#shop',()=>shopScreen(gameOver));on('#again',()=>newRun()).focus()}
function winScreen(){
  const s=Math.round(run.time/1000),next=stageNo+1,more=next<STAGES.length,city=X.cities[stageNo];Save.finish(stageNo);
  screen(`<h2>${city?`${X.cityFreed} ${city}!`:X.won}</h2><div class="stats"><span>${X.coins}</span><b>${ar(run.coins)}</b><span>${X.kills}</span><b>${ar(run.kills)}</b><span>${X.time}</span><b dir="ltr">${ar(Math.floor(s/60))}:${ar(String(s%60).padStart(2,'0'))}</b></div>${more?`<button class="go" id="next">${X.next}</button>`:`<p>${X.soon}</p>`}<button class="go ${more?'alt':''}" id="map">${X.toMap}</button><button class="go shop" id="shop">${X.shop}</button><button class="go alt" id="again">${X.again}</button>${run.doubled||!run.coins?'':rewardButton('doubleCoins',` <bdi dir="ltr">+${ar(run.coins)}</bdi>`)}${Account.mode==='guest'?`<div><button class="go keep" id="keep">${P.keep}</button></div>`:''}`);on('#map',()=>goHome(mapScreen));if($('#keep'))on('#keep',()=>signScreen(winScreen,winScreen));
  onReward('doubleCoins',()=>{run.doubled=true;Save.bonus(run.coins);winScreen();toast(X.revenue.doubled,2000);Snd.play('power')});
  on('#shop',()=>shopScreen(winScreen));on('#again',()=>newRun());if(more)on('#next',()=>enterStage(next));$(more?'#next':'#map').focus();
}
function practiceScreen(){screen(`<h2>${X.practiceDone}</h2><p>${stageName(stageNo)}</p><button class="go" id="map">${X.toMap}</button><button class="go alt" id="again">${X.again}</button>`);on('#again',()=>newRun());on('#map',()=>goHome(mapScreen)).focus()}
function say(who,text,ms){$('#say').hidden=false;$('#say b').textContent=who;$('#say p').textContent=text;clearTimeout(sayTimer);sayTimer=setTimeout(()=>$('#say').hidden=true,ms)}
function toast(text,ms=1500){const t=$('#toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,ms)}
let hudKey='';
function swapPower(){
  if(!scene||scene.over||scene.dead||scene.scene.isPaused())return;const a=openPowers();if(a.length<2)return;
  Save.choose(a[(a.indexOf(Save.d.power)+1)%a.length]);Snd.init();Snd.play('coin');toast(X.power[Save.d.power][0],900);document.activeElement?.blur();
}
$('#swap').onclick=swapPower;
function hud(s){
  const p=Save.d.power,timed=s.powerUntil>s.now?['coffee',(s.powerUntil-s.now)/Save.coffeeMs]:s.friendUntil>s.now?['friend',(s.friendUntil-s.now)/Save.friendMs]:p==='shield'&&s.shield?['shield',s.shield/Save.shieldHits]:null;
  const key=[s.hearts,run.lives,Save.d.coins,run.support,p,timed&&timed[0]+Math.ceil(timed[1]*100)].join();if(key===hudKey)return;hudKey=key;
  $('#hearts').innerHTML=Array.from({length:Save.hearts},(_,i)=>`<img src="${ART[i<s.hearts?'heart':'heart_off']}" alt="">`).join('');
  $('#lives').textContent=`× ${ar(run.lives)}`;$('#coins').innerHTML=`<img src="${ART.coin0}" alt=""> ${ar(Save.d.coins)}`;
  const ready=run.support>=cost()&&!timed,shown=timed?timed[0]:p;$('#support').classList.toggle('ready',ready);$('#support').classList.toggle('many',openPowers().length>1);$('#touch .power').classList.toggle('ready',ready);
  $('#support img').src=ART[POWERS[shown].icon];$('#touch .power img').src=ART[POWERS[p].icon];$('#swap').setAttribute('aria-label',X.swap);
  $('#support .bar i').style.width=Math.min(1,timed?timed[1]:run.support/cost())*100+'%';
  $('#supportText').textContent=timed?X.power[shown][0]:ready?X.ready+(isTouch?'':' C'):'';
}

// ---------------------------------------------------------------- scenery shared by title and stage
function backdrop(s,th=themeNow(STAGES[0].theme)){
  s.skyPic=s.add.image(-16,-16,th.sky).setOrigin(0).setScrollFactor(0).setDepth(-10);sizeSky(s);
  s.clouds=[[80,60,'cloud1'],[330,110,'cloud2'],[520,40,'cloud1'],[820,90,'cloud2']].map(([x,y,k])=>s.add.image(x,y,k).setScrollFactor(0).setDepth(-9).setVisible(!OWN.plain.includes(artCity)||!!own(k)));
  s.layers=[[th.far,110,.12],[th.mid,152,.35]].map(([k,y,f],i)=>({f,im:[0,1,2].map(()=>s.add.image(0,y,k).setOrigin(0).setScrollFactor(0).setDepth(-8+i))}));
  s.scenery=DEPTH.make(s,th);
}
function moveBackdrop(s,x,dt){
  if(s.scenery)return DEPTH.move(s,s.scenery,x,dt);
  if(s.skySpare)s.skyPic.x=-16-Math.round(s.skySpare*(scene===s?x/Math.max(1,WORLD-W):(1-Math.cos(x*.002))/2)); // a full picture drifts slowly from one end to the other
  for(const l of s.layers){const o=Math.round(x*l.f)%1024;l.im.forEach((p,i)=>p.x=i*1024-o)}
  for(const c of s.clouds){c.x-=dt*.006;if(c.x<-80)c.x=W+80}
}
const img=(s,k)=>s.textures.get(art(k)).getSourceImage();
function strip(s,name,w,h,th=themeNow(STAGES[0].theme)){ // paints a block of ground once, so tiles never show seams
  if(s.textures.exists(name))return;const t=s.textures.createCanvas(name,w,h),c=t.getContext();
  for(let y=0;y<h;y+=48)for(let x=0;x<w;x+=96)c.drawImage(img(s,y?th.fill:th.ground),x,y);
  c.fillStyle='#2a1620';c.fillRect(0,4,2,h);c.fillRect(w-2,4,2,h);t.refresh();
}
// your landmarks stand on wide, flat ground, well apart from each other
function landmarkSpots(){const a=[];let last=-99;for(const[f,t]of L.ground)if(t-f>=8)for(let x=f+Math.min(6,(t-f)/2);x<=t-4;x+=18)if(x-last>=15){a.push(x);last=x}return a}
class Boot extends Phaser.Scene{constructor(){super('boot')}create(){game.booted=true;for(const[k,im]of Object.entries(IMAGES))this.textures.addImage(k,im);const g=this.textures.createCanvas('dot',4,4);g.getContext().fillStyle='#fff';g.getContext().fillRect(0,0,4,4);g.refresh();this.scene.start('title')}}
// the crouching picture is folded from the shooting one, so it follows your own fighter picture too
const DUCK_H=44;
function duckPicture(st){
  const src=art('hero_shoot'),key='duck_'+src;if(st.textures.exists(key))return key;
  const im=st.textures.get(src).getSourceImage(),w=im.width,h=im.height,t=st.textures.createCanvas(key,w,Math.round(h*.64)),c=t.getContext();c.imageSmoothingEnabled=false;let y=0;
  for(const[a,b,k]of[[0,.48,.425],[.6,.88,.14],[.89,1,.075]]){const y2=Math.round(y+k*h);c.drawImage(im,0,Math.round(a*h),w,Math.round((b-a)*h),0,Math.round(y),w,y2-Math.round(y));y=y2}
  t.refresh();ANCHOR[key]=src==='hero_shoot'?ANCHOR.hero_shoot:OWN.anchor[src];return key;
}
class Title extends Phaser.Scene{
  constructor(){super('title')}
  create(){artCity=1;Snd.menu();backdrop(this);strip(this,'titleground',WMAX,96);this.add.image(0,BASE,'titleground').setOrigin(0);this.add.image(110,BASE+4,OWN.land[1]?.[0]||'tower1').setOrigin(.5,1);this.add.image(395,BASE+3,'aloe').setOrigin(.5,1);
    this.hero=this.add.image(250,BASE+2,'hero_run0').setOrigin(.5,1);(homeScreen||titleScreen)();homeScreen=null}
  update(t,dt){this.x=(this.x||0)+dt*.15;moveBackdrop(this,this.x,dt);this.hero.setTexture('hero_run'+(Math.floor(t/110)%4))}
}

// ---------------------------------------------------------------- the stage
class Stage extends Phaser.Scene{
  constructor(){super('stage')}
  create(){
    scene=this;releaseAll();hudKey='';
    Object.assign(this,{now:0,over:false,locked:false,hearts:Save.hearts,powerUntil:0,friendUntil:0,shield:0,strike:null,flashUntil:0,push:0,climbing:false,rope:null,invUntil:0,stunUntil:0,jumping:false,shootUntil:0,nextShot:0,coyote:0,buffer:-999,bossOn:false,boss:null,facing:1,duck:false,duckAt:0,dropUntil:0,enemies:[],coins:[],boxes:[],pickups:[],bossHits:0,dead:false,plants:[],party:null,walk:0});
    const rise=L.rise||0;this.physics.world.setBounds(0,-400-rise,WORLD,H+800+rise);this.cameras.main.setBounds(0,-rise,WORLD,H+rise);
    artCity=stageNo+1;const theme=themeNow(L.theme);backdrop(this,theme);
    this.solids=this.physics.add.staticGroup();this.planks=this.physics.add.staticGroup();
    const zone=(x,y,w,h,g)=>{const z=this.add.rectangle(x+w/2,y+h/2,w,h).setVisible(false);g.add(z);z.body.setSize(w,h);z.body.updateFromGameObject();return z};
    this.zone=zone;
    // sea or a dark pit fills the gaps
    this.water=[];for(let i=1;i<L.ground.length;i++){const a=L.ground[i-1][1]*T,b=L.ground[i][0]*T;for(let x=a;x<b;x+=96){const w=this.add.image(x,BASE+(theme.water?8:34),L.gap==='water'?(own('water0')?'water0':(theme.water||'water')+'0'):'pit').setOrigin(0).setDepth(1);if(x+96>b)w.setCrop(0,0,b-x,96);this.water.push(w)}}
    if(theme.layers&&L.gap!=='water'){ // with a full view behind, a gap high in the mountains is darkened so it never looks like ground
      if(!this.textures.exists('gapshade')){const t=this.textures.createCanvas('gapshade',4,64),c=t.getContext(),g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(14,16,34,.4)');g.addColorStop(.35,'rgba(14,16,34,.86)');g.addColorStop(1,'rgba(14,16,34,.96)');c.fillStyle=g;c.fillRect(0,0,4,64);t.refresh()}
      for(let i=1;i<L.ground.length;i++){const p=L.ground[i-1],q=L.ground[i],y=BASE-Math.min(p[2],q[2])*T+8;if(q[0]>p[1])this.add.image(p[1]*T,y,'gapshade').setOrigin(0).setDisplaySize((q[0]-p[1])*T,120).setDepth(.5),this.add.rectangle(p[1]*T,y+120,(q[0]-p[1])*T,H+20-y,0x0e1022,.96).setOrigin(0).setDepth(.5)}
    }
    for(const[a,b,h]of L.ground){const w=(b-a)*T,y=BASE-h*T,ht=H-y+20;const key=`g${stageNo}_${a}`;strip(this,key,w,ht,theme);this.add.image(a*T,y,key).setOrigin(0).setDepth(2);zone(a*T,y,w,ht+200,this.solids)}
    const board=this.board=(x,y,w,key)=>{const a=[];if(key==='boat'&&(own(key)||theme.boat)){const p=this.add.image(x+w*24,y,own(key)?key:theme.boat).setOrigin(.5,.33).setDepth(2);p.dx=w*24;return[p]}for(let i=0;i<w;i++){const p=this.add.image(x+i*T,y,key).setOrigin(0).setDepth(2);if(i+1>w)p.setCrop(0,0,(w-i)*T,24);p.dx=i*T;a.push(p)}return a};
    const oneWay=b=>b.checkCollision.down=b.checkCollision.left=b.checkCollision.right=false;
    for(const[x,y,w]of L.platforms){board(x*T,y,w,theme.plat);oneWay(zone(x*T,y,w*T,14,this.planks).body)}
    this.crumbles=[];this.addCrumble=(x,y,w,key,delay)=>{const z=zone(x*T,y,w*T,14,this.planks);oneWay(z.body);this.crumbles.push(Object.assign(z,{crumble:true,delay,y0:y,pics:board(x*T,y,w,key)}))};
    for(const[x,y,w]of L.crumbles||[])this.addCrumble(x,y,w,'crumble',480);
    this.movers=(L.movers||[]).map(([x,y,w,dx,dy,ms])=>{const z=this.add.rectangle(x*T+w*T/2,y+7,w*T,14).setVisible(false);this.physics.add.existing(z);z.body.setAllowGravity(false).setImmovable(true);oneWay(z.body);return Object.assign(z,{x0:z.x,y0:z.y,tx:dx*T,ty:dy,ms,w:w*T,pics:board(x*T,y,w,'mover')})});
    const land=OWN.land[artCity];if(land)landmarkSpots().forEach((x,i)=>this.add.image(x*T,this.top(x*T)+3,land[i%land.length]).setOrigin(.5,1).setDepth(-1));
    const swap=k=>{const g=/^\w+_(tree|banana)/.test(k)?'palm':/^ibb_(bush|coffee|corn)/.test(k)?'aloe':/^ibb_grass/.test(k)?'grass':0;return g&&own(g)?g:k}; // your own tree, plant or grass picture wins
    for(const[k,x]of L.decor.map(([k,x])=>[swap(k),x]))if(!land||!/^(\w+_)?(tower|house)/.test(k))DEPTH.plant(this,k,this.add.image(x*T,this.top(x*T)+3,k).setOrigin(.5,1).setDepth(/^(ibb_)?grass/.test(k)?3:0));
    L.boxes.forEach(([x,what],i)=>{const y=this.top(x*T+24)-184,z=zone(x*T,y,T,T,this.solids);z.pic=this.add.image(x*T+24,y+24,'box').setDepth(3);z.what=what;z.id='b'+i;if(run.taken.has(z.id)){z.used=true;z.pic.setTexture('box_used')}this.boxes.push(z)});
    L.coins.forEach(([x,h,n,arc],j)=>{for(let i=0;i<n;i++){const id=`c${j}_${i}`;if(run.taken.has(id))continue;const lift=arc?Math.sin((i+.5)/n*Math.PI)*70:0;this.coins.push(Object.assign(this.add.image((x+i*.9)*T+12,BASE-h-lift,'coin0').setDepth(3),{id}))}});
    this.flags=L.checkpoints.map((x,i)=>Object.assign(this.add.image(x*T,this.top(x*T)+2,run.cp>=i?'flag1':'flag0').setOrigin(.1,1).setDepth(1),{done:run.cp>=i}));
    for(const x of L.crabs)this.addEnemy('crab',x*T);for(const x of L.soldiers)this.addEnemy('soldier',x*T);for(const x of L.birds||[])this.addEnemy('bird',x*T);for(const x of L.drones||[])this.addEnemy('drone',x*T);for(const x of L.monkeys||[])this.addEnemy('monkey',x*T);for(const x of L.cars||[])this.addEnemy('car',x*T);for(const x of L.vipers||[])this.addEnemy('viper',x*T);if(!land)for(const[x,k]of L.snipers||[])this.addSniper(x*T,k);
    // villain waits on his rock at the far end
    if(L.finish)this.goal=this.add.image(L.finish*T,this.top(L.finish*T)+2,'flag0').setOrigin(.1,1).setDepth(1);
    this.add.image(WORLD+6,BASE+4,theme.cliff).setOrigin(1,1).setDepth(1);this.villain=this.add.image(WORLD-62,BASE-108,'vil_shout').setDepth(2);this.setPic(this.villain,'vil_shout',-1);this.villain.setVisible(false);
    // hero
    const sx=run.cp>=0?L.checkpoints[run.cp]*T+40:120;
    this.hero=this.add.rectangle(sx,this.top(sx)-42,36,82).setVisible(false);this.physics.add.existing(this.hero);this.hero.body.setMaxVelocity(700,960);this.hero.body.setCollideWorldBounds(true);this.hero.body.onWorldBounds=false;
    this.pic=this.add.image(sx,0,'hero_idle').setDepth(5);this.flash=this.add.image(0,0,'flash').setOrigin(0,.5).setDepth(6).setVisible(false);this.safeX=sx;
    this.physics.add.collider(this.hero,this.solids,(h,z)=>{if(h.body.touching.up&&z.what)this.openBox(z)});
    const solid=()=>this.now>=this.dropUntil; // holding down lets go of a platform
    this.physics.add.collider(this.hero,this.planks,(h,z)=>{if(z.crumble&&!z.fallAt&&h.body.touching.down)z.fallAt=this.now+z.delay},solid);
    this.physics.add.collider(this.hero,this.movers,null,solid);this.duckPic=duckPicture(this);
    this.shots=[];this.eshots=[];this.vilRifle=null;this.jail=null;if(L.prison)JAIL.make(this);
    this.ring=this.add.image(0,0,'ring').setDepth(6).setVisible(false);this.friend=null;
    this.dust=this.add.particles(0,0,'dot',{speed:{min:40,max:190},lifespan:{min:250,max:600},gravityY:500,scale:{start:1.5,end:.5},emitting:false}).setDepth(7);
    for(const k of['ropes','winds','fogs','boats','fishes','rockZones','gates','cannons','springs','blinkers','weather'])this[k]=null;Snd.rain(0); // nothing left over from the last stage
    this.systems=Object.keys(CHALLENGES).filter(k=>L[k]).map(k=>{CHALLENGES[k].create(this,L[k]);return CHALLENGES[k]});
    this.cameras.main.startFollow(this.hero,true,.14,.1,-90,BASE-41-H/2);this.cameras.main.scrollX=Phaser.Math.Clamp(sx-W/2,0,WORLD-W);this.cameras.main.scrollY=Math.min(0,this.top(sx)-BASE);
  }
  top(x){const g=L.ground.find(([a,b])=>x>=a*T&&x<b*T);return g?BASE-g[2]*T:H+200}
  setPic(p,key,dir,feet){p.setTexture(key);const o=own(key),a=o?OWN.anchor[o]:ANCHOR[key];p.setOrigin((dir>0?a:p.width-a)/p.width,1).setFlipX(dir<0);if(feet!==undefined)p.y=feet}
  burst(x,y,c,n=10){this.dust.setParticleTint(c);this.dust.emitParticleAt(x,y,n)}

  updatePlatforms(){
    for(const m of this.movers){const w=Math.PI*2/m.ms,k=(1-Math.cos(this.now*w))/2,v=Math.sin(this.now*w)*w*500; // the path's own speed plus a small correction, so it is the same at any frame rate
      m.body.setVelocity(m.tx*v+(m.x0+m.tx*k-m.x)*6,m.ty*v+(m.y0+m.ty*k-m.y)*6);for(const p of m.pics)p.setPosition(Math.round(m.x-m.w/2)+p.dx,Math.round(m.y-7))}
    for(const z of this.crumbles){
      if(!z.fallAt)continue;const t=this.now-z.fallAt;
      if(t<0)for(const p of z.pics)p.y=z.y0+(Math.floor(this.now/40)%2?2:0);
      else if(t<2400){z.body.enable=false;for(const p of z.pics)p.setY(z.y0+t*t*.0009).setAlpha(Math.max(0,1-t/600))}
      else{z.fallAt=0;z.body.enable=true;for(const p of z.pics)p.setY(z.y0).setAlpha(1)}
    }
  }
  addEnemy(kind,x){
    const seg=L.ground.find(([a,b])=>x>=a*T&&x<b*T)||[x/T-4,x/T+4,0],c=Phaser.Math.Clamp,k={crab:{hp:1,r:26,w:44,h:34,pic:'crab0'},soldier:{hp:3,r:24,w:40,h:80,pic:'sold_walk0'},bird:{hp:1,r:-200,w:46,h:30,pic:'bird0'},drone:{hp:2,r:-200,w:72,h:34,pic:'drone0'},rat:{hp:1,r:0,w:54,h:32,pic:'rat0'},squirrel:{hp:2,r:0,w:46,h:42,pic:'squirrel0'},monkey:{hp:2,r:30,w:56,h:42,pic:'monkey0'},car:{hp:8,r:96,w:160,h:70,pic:'car0'},viper:{hp:1,r:36,w:62,h:42,pic:'viper0'}}[kind];
    const e={kind,x,feet:BASE-seg[2]*T,dir:-1,hp:k.hp,lo:c(x-170,seg[0]*T+k.r,seg[1]*T-k.r),hi:c(x+130,seg[0]*T+k.r,seg[1]*T-k.r),state:'walk',t:0,cool:700,w:k.w,h:k.h};
    if(kind==='bird'){e.home=e.feet=e.feet-135;e.lo=x-150;e.hi=x+150}
    if(kind==='drone'){e.floor=e.feet;e.home=e.feet=e.feet-128;e.lo=x-140;e.hi=x+140;e.vx=0;e.cool=300}
    if(kind==='viper')Object.assign(e,{a:seg[0]*T+36,b:seg[1]*T-36});
    if(kind==='monkey')Object.assign(e,{feet:e.feet+2,a:seg[0]*T+30,b:seg[1]*T-30});
    if(kind==='car')Object.assign(e,{feet:e.feet+2,a:seg[0]*T+k.r,b:seg[1]*T-k.r,lo:Math.max(seg[0]*T+k.r,x-190),hi:Math.min(seg[1]*T-k.r,x+190),turn:0,v:0});
    e.pic=this.add.image(x,e.feet+2,k.pic).setDepth(4);if(kind!=='soldier')e.pic.setOrigin(.5,1);this.enemies.push(e);
  }
  // a sniper on the roof of a house: he stands behind the parapet, so only his upper body shows and can be hit
  addSniper(x,house){
    const p=this.textures.get(house).getSourceImage(),roof=this.top(x)+3-p.height,e={kind:'sniper',x:x-Math.round(p.width*.17),feet:roof+20,dir:-1,hp:2,state:'walk',t:0,cool:500,w:44,h:56,lo:0,hi:0};
    e.pic=this.add.image(e.x,e.feet,'sniper').setOrigin(.5,1).setDepth(-.05);e.rifle=this.rifle(-.04);this.enemies.push(e);
  }
  rifle(depth){return{gun:this.add.image(0,0,'snip_gun').setOrigin(.3,.55).setDepth(depth),line:this.add.graphics().setDepth(4.6),a:Math.PI,state:'idle',t:0,wait:900}}
  // aims with a red line that follows the hero, then stops and flashes, then fires along it: whoever keeps moving is missed
  aimRifle(r,x,y,dt,o){
    const b=this.hero.body,hx=b.center.x,hy=b.bottom-(this.duck?DUCK_H*.5:46),want=Math.atan2(hy-y,hx-x),g=r.line.clear(),turn=k=>{r.a+=Phaser.Math.Angle.Wrap(want-r.a)*Math.min(1,dt/k)};r.t-=dt;
    let clear=o.on&&!this.dead&&!this.locked;for(let i=1;clear&&i<14;i++){const px=x+(hx-x)*i/14;if(this.top(px)<y+(hy-y)*i/14-4)clear=false} // a wall in between
    if(r.state==='idle'){if(clear){turn(260);r.wait-=dt;if(r.wait<=0){r.state='aim';r.t=o.aim;Snd.play('beep')}}}
    else if(r.state==='aim'){turn(120);if(!clear){r.state='idle';r.wait=500}else if(r.t<=0){r.state='lock';r.t=o.lock;Snd.play('beep')}}
    else if(r.state==='lock'&&r.t<=0){
      r.state='idle';r.wait=o.wait;r.kick=this.now+120;Snd.play('snipe');const mx=x+Math.cos(r.a)*58,my=y+Math.sin(r.a)*58;this.burst(mx,my,0xffe679,6);
      this.eshots.push({kind:'shot',vx:Math.cos(r.a)*o.speed,vy:Math.sin(r.a)*o.speed,pic:this.add.image(mx,my,'snip_shot').setRotation(r.a).setDepth(5)})}
    if(r.state!=='idle'){
      const lock=r.state==='lock',c=Math.cos(r.a),s=Math.sin(r.a);let d=58;while(d<1100&&this.top(x+c*d)>y+s*d)d+=8; // the line ends at the ground
      if(!lock||Math.floor(this.now/55)%2){g.lineStyle(lock?4:2,lock?0xffe08a:0xff3a2a,lock?.95:.7).lineBetween(x+c*58,y+s*58,x+c*d,y+s*d);g.fillStyle(0xff3a2a,.9).fillCircle(x+c*d,y+s*d,lock?6:4)}}
    const left=Math.cos(r.a)<0,back=this.now<(r.kick||0)?5:0;r.gun.setPosition(Math.round(x-Math.cos(r.a)*back),Math.round(y-Math.sin(r.a)*back)).setRotation(r.a).setFlipY(left).setOrigin(.3,left?.45:.55);return left?-1:1;
  }
  rect(x,feet,w,h){return new Phaser.Geom.Rectangle(x-w/2,feet-h,w,h)}

  update(time,delta){
    const dt=Math.min(delta,34);this.now+=dt;if(!this.over&&!this.dead)run.time+=dt;
    this.updatePlatforms();this.updateHero(dt);
    const hb=this.hero.body,hero=new Phaser.Geom.Rectangle(hb.x+3,hb.y+4,hb.width-6,hb.height-4),hit=Phaser.Geom.Intersects.RectangleToRectangle;if(this.duck){hero.y=hb.bottom-DUCK_H;hero.height=DUCK_H}
    for(const c of this.systems)c.update?.(this,dt,hero,hit);
    this.updateSupport(dt);this.updateShots(dt,hero,hit);
    if(!this.dead){this.updateItems(dt,hero,hit);this.updateEnemies(dt,hero,hit)}
    if(this.bossOn)this.updateBoss(dt,hero,hit);else if(L.finish){if(this.hero.x>L.finish*T&&!this.over&&!this.dead)this.finishPractice()}else if(this.hero.x>ARENA+150&&!this.dead)this.startBoss();
    if(this.jail)JAIL.update(this,dt);if(this.party)PARTY.update(this,dt);
    moveBackdrop(this,this.cameras.main.scrollX,dt);DEPTH.sway(this,dt);
    const f=Math.floor(this.now/420)%2;for(const w of this.water)if(L.gap==='water'&&w.f!==f){w.f=f;w.setTexture((own('water0')?'water':L.theme.water||'water')+f)}
    hud(this);
  }
  finishPractice(){this.over=this.locked=true;this.hero.body.setVelocityX(0);this.goal.setTexture('flag1');this.burst(this.goal.x+30,this.goal.y-90,0xffe679,30);Snd.music(false);Snd.play('win');this.time.delayedCall(1100,practiceScreen)}
  updateHero(dt){
    const b=this.hero.body,free=!this.locked&&!this.dead,power=this.now<this.powerUntil,ground=b.blocked.down||b.touching.down;
    if(this.dead){this.pic.x=this.hero.x;this.pic.y=this.hero.y+42;this.pic.angle+=dt*.3*this.facing;return}
    const turn=free?keys.right-keys.left:this.walk||0,duck=this.duck=!!(free&&keys.down&&ground&&!this.climbing&&this.now>=this.stunUntil),dir=duck?0:turn,max=power?300:225,stunned=this.now<this.stunUntil;
    if(!stunned){const want=dir*max+this.push*(ground?.7:1),step=(ground?1900:1300)*dt/1000;b.setVelocityX(b.velocity.x+Phaser.Math.Clamp(want-b.velocity.x,-step,step));if(turn)this.facing=turn}
    if(!duck)this.duckAt=this.now;else if(this.now-this.duckAt>200&&[-18,0,18].every(d=>{const g=this.top(this.hero.x+d);return g<H&&g>b.bottom+8})){this.dropUntil=this.now+250;this.duckAt=this.now} // never lets go above water or a pit
    for(const c of this.systems)c.hero?.(this,dt,b,free,dir);
    if(ground&&!this.climbing)this.coyote=this.now;if(pressed.jump){if(free)this.buffer=this.now;pressed.jump=0}
    if(this.now-this.buffer<120&&this.now-this.coyote<90){b.setVelocityY(-690);this.buffer=this.coyote=-999;this.jumping=true;Snd.play('jump');this.burst(this.hero.x,b.bottom,0xf2d592,5)}
    if(this.jumping&&!keys.jump&&b.velocity.y<-260)b.setVelocityY(-260);if(b.velocity.y>=0)this.jumping=false;
    if(pressed.power){pressed.power=0;if(free)this.usePower()}
    if(free&&keys.shoot&&this.now>=this.nextShot){this.nextShot=this.now+Save.gap*(power?.5:1);this.shootUntil=this.now+260;this.flashUntil=this.now+60;this.fire()}
    const feet=b.bottom,aim=this.now<this.shootUntil,moving=dir!==0&&Math.abs(b.velocity.x)>12||Math.abs(b.velocity.x)>170,fr=Math.floor(this.now/(power?75:100))%4;
    this.setPic(this.pic,duck?this.duckPic:!ground?(aim?'hero_shoot':'hero_jump'):moving?(aim?'hero_rs':'hero_run')+fr:aim?'hero_shoot':'hero_idle',this.facing,feet+2);
    this.pic.x=Math.round(this.hero.x);this.pic.setAlpha(this.now<this.invUntil&&Math.floor(this.now/70)%2?.3:1);
    if(power&&Math.floor(this.now/90)%2)this.pic.setTint(0xffe9a0);else this.pic.clearTint();
    this.flash.setVisible(this.now<this.flashUntil&&aim).setFlipX(this.facing<0).setOrigin(this.facing>0?0:1,.5).setPosition(this.pic.x+this.facing*51,feet-(duck?26:61));
    if(ground&&this.top(this.hero.x-50)<H&&this.top(this.hero.x+50)<H)this.safeX=this.hero.x;
    if(b.y>H+10){if(L.gap==='water'){Snd.play('splash');this.burst(this.hero.x,H-30,0xc9f4f0,26)}else Snd.play('hurt');this.hearts--;if(this.hearts<=0)this.die();else{this.hero.body.reset(this.safeX,this.top(this.safeX)-44);this.invUntil=this.now+1500;this.cameras.main.shake(150,.006)}}
  }
  fire(){
    const x=this.hero.x+this.facing*46,y=this.hero.body.bottom-(this.duck?26:61);Snd.play('shoot');
    this.shots.push({dmg:Save.damage,dir:this.facing,from:this.hero.x,pic:this.add.image(x,y,'bullet').setDepth(5).setFlipX(this.facing<0)});
  }
  // ---------------------------------------------------------- support powers
  usePower(){
    const p=Save.d.power;if(run.support<cost()||this.powerUntil>this.now||this.friendUntil>this.now||this.strike||(p==='shield'&&this.shield))return;
    run.support=0;Snd.play('power');toast(X.power[p][0]+'!');this.burst(this.hero.x,this.hero.y,0xffe679,24);
    if(p==='coffee')this.powerUntil=this.now+Save.coffeeMs;
    else if(p==='shield')this.shield=Save.shieldHits;
    else if(p==='friend'){this.friendUntil=this.now+Save.friendMs;this.friend={x:this.hero.x-this.facing*58,feet:this.hero.body.bottom,dir:this.facing,next:0,aim:0,trail:[],pic:this.add.image(0,0,'hero_idle').setDepth(4.5)}}
    else{const cam=this.cameras.main.scrollX;this.strike={cam,x:cam-90,n:0,bombs:[],pic:this.add.image(cam-90,74+this.cameras.main.scrollY,'plane').setDepth(6)};Snd.play('plane')}
  }
  updateSupport(dt){
    const hx=this.hero.x,feet=this.hero.body.bottom;
    this.ring.setVisible(this.shield>0&&!this.dead);if(this.shield)this.ring.setPosition(this.pic.x,feet-44).setAlpha(.35+.2*this.shield/Save.shieldHits+.1*Math.sin(this.now*.008));
    const f=this.friend;if(f){
      if(this.now>=this.friendUntil||this.dead||this.over){this.burst(f.x,f.feet-40,0xffffff,16);f.pic.destroy();this.friend=null;this.friendUntil=0}
      else{ // stays just behind the hero and repeats his jumps a moment later
        f.trail.push([this.now,feet]);while(f.trail.length>1&&f.trail[1][0]<=this.now-170)f.trail.shift();
        const want=hx-this.facing*58,old=f.x;f.x+=Phaser.Math.Clamp(want-f.x,-340*dt/1000,340*dt/1000);if(Math.abs(hx-f.x)>260)f.x=want;f.feet=Math.min(f.trail[0][1],this.top(f.x));
        const o=this.boss,targets=this.enemies.filter(e=>e.state!=='ko').map(e=>[e.x,e.feet-e.h/2]);if(o?.fighting&&!o.safe)targets.push([o.x,o.feet-50]);
        const t=targets.filter(([x,y])=>Math.abs(x-f.x)<430&&Math.abs(y-(f.feet-46))<52).sort((a,b)=>Math.abs(a[0]-f.x)-Math.abs(b[0]-f.x))[0];
        const moving=Math.abs(f.x-old)>.5;if(t)f.dir=t[0]>f.x?1:-1;else f.dir=moving?Math.sign(f.x-old):this.facing;
        if(t&&this.now>=f.next&&!this.locked){f.next=this.now+330;f.aim=this.now+240;this.shots.push({dmg:1,dir:f.dir,from:f.x,pic:this.add.image(f.x+f.dir*46,f.feet-61,'bullet').setDepth(5).setFlipX(f.dir<0)})}
        const aim=this.now<f.aim,fr=Math.floor(this.now/100)%4;this.setPic(f.pic,moving?(aim?'hero_rs':'hero_run')+fr:aim?'hero_shoot':'hero_idle',f.dir,f.feet+2);
        f.pic.setX(Math.round(f.x)).setTint(0x9fd0ff).setAlpha(this.friendUntil-this.now<2000&&Math.floor(this.now/120)%2?.4:1);
      }}
    const s=this.strike;if(s){ // seven bombs spread over the screen, so nothing visible is missed
      s.x+=(W+180)*dt/1500;s.pic.x=Math.round(s.x);
      while(s.n<7&&s.x>s.cam+(s.n+.5)*W/7)s.bombs.push({v:60,pic:this.add.image(s.cam+(s.n++ +.5)*W/7,96+this.cameras.main.scrollY,'bomb').setDepth(6)});
      s.bombs=s.bombs.filter(b=>{b.v+=1100*dt/1000;b.pic.y+=b.v*dt/1000;const y=Math.min(this.top(b.pic.x),BASE);if(b.pic.y<y-8)return true;this.boom(b.pic.x,y,s);b.pic.destroy();return false});
      if(s.x>s.cam+W+88&&!s.bombs.length){s.pic.destroy();this.strike=null}
    }
  }
  boom(x,y,s){
    Snd.play('slam');this.cameras.main.shake(140,.008);this.burst(x,y-20,0xff9a3c,22);this.burst(x,y-30,0xffe679,14);
    const p=this.add.image(x,y+4,'boom').setOrigin(.5,1).setDepth(6);this.time.delayedCall(170,()=>p.destroy());
    for(const e of this.enemies)if(e.state!=='ko'&&Math.abs(e.x-x)<72)this.hitEnemy(e,99,1,true);
    for(const q of this.eshots)if(q.kind!=='wave'&&Math.abs(q.pic.x-x)<72)q.dead=true;
    const o=this.boss;if(o?.fighting&&!o.safe&&!s.hitBoss&&Math.abs(o.x-x)<72){s.hitBoss=true;this.hitBoss(Save.airDamage)}
  }
  hurt(fromX){
    if(this.now<this.invUntil||this.dead||this.over||this.locked)return;
    if(this.shield){this.shield--;this.invUntil=this.now+900;Snd.play('box');this.burst(this.hero.x,this.hero.y,0x8fe3ff,this.shield?12:30);return}
    this.hearts--;Snd.play('hurt');this.cameras.main.shake(120,.007);
    if(this.hearts<=0)return this.die();
    this.invUntil=this.now+1400;this.stunUntil=this.now+200;this.hero.body.setVelocity(this.hero.x<fromX?-230:230,-260);this.jumping=false;
  }
  die(){
    if(run.cp>=L.checkpoints.length-1)L.boxes.forEach(([x],i)=>{if(x>L.checkpoints.at(-1))run.taken.delete('b'+i)}); // a new try at the monster gets the boxes before it again
    if(this.dead)return;this.dead=true;this.hearts=0;run.lives--;Save.write();Snd.music(false);Snd.play('lose');const b=this.hero.body;b.checkCollision.none=true;b.setCollideWorldBounds(false);b.setVelocity(0,-520);
    this.flash.setVisible(false);this.setPic(this.pic,'hero_jump',this.facing);this.pic.setAlpha(1);this.cameras.main.stopFollow();
    this.time.delayedCall(1300,()=>$('#fade').classList.add('on'));
    this.time.delayedCall(1800,()=>{if(run.lives>0){startScene();toast(X.lostLife)}else{this.over=true;$('#fade').classList.remove('on');Revenue.pause('livesLost',gameOver)}});
  }
  updateShots(dt,hero,hit){
    const cam=this.cameras.main.scrollX;
    this.shots=this.shots.filter(s=>{
      s.pic.x+=s.dir*640*dt/1000;const r=new Phaser.Geom.Rectangle(s.pic.x-10,s.pic.y-4,20,36);
      if(s.from!==undefined){const a=Math.min(s.from,r.x);r.width=Math.max(s.from,r.right)-a;r.x=a;s.from=undefined} // reach enemies closer than the barrel
      const thin=new Phaser.Geom.Rectangle(s.pic.x-7,s.pic.y-3,14,6);
      let gone=s.pic.x<cam-20||s.pic.x>cam+W+20||s.pic.y>this.top(s.pic.x)||this.boxes.some(b=>hit(thin,b.getBounds()));
      if(!gone)for(const e of this.enemies)if(e.state!=='ko'&&hit(r,this.rect(e.x,e.feet,e.w,e.h))){gone=true;this.hitEnemy(e,s.dmg,s.dir);break}
      if(!gone&&this.boss?.fighting&&!this.boss.safe&&(hit(r,this.bossRect())||(this.boss.head&&hit(r,this.headRect())))){gone=true;this.hitBoss(s.dmg)}
      if(!gone)for(const q of this.eshots)if(q.soft&&!q.dead&&hit(r,q.pic.getBounds())){q.dead=gone=true;this.burst(q.pic.x,q.pic.y,q.soft,8)}
      if(gone){this.burst(s.pic.x,s.pic.y,0xffe679,3);s.pic.destroy()}return!gone});
    this.eshots=this.eshots.filter(q=>{
      q.vy+=(q.g||0)*dt/1000;q.pic.x+=q.vx*dt/1000;q.pic.y+=q.vy*dt/1000;
      let gone=q.dead||q.pic.x<cam-60||q.pic.x>cam+W+60||(q.kind!=='wave'&&q.pic.y>this.top(q.pic.x));
      const r=q.pic.getBounds();Phaser.Geom.Rectangle.Inflate(r,-4,-3);if(!gone&&!this.dead&&hit(r,hero)){this.hurt(q.pic.x);gone=q.kind!=='wave'}
      if(gone&&q.blast&&!q.dead){if(this.top(q.pic.x)<H)this.pop(q.pic.x,Math.min(q.pic.y+12,this.top(q.pic.x)),true)}else if(gone){if(q.soft&&!q.dead)this.burst(q.pic.x,q.pic.y,q.soft,6);}if(gone)q.pic.destroy();return!gone});
  }
  addCoin(n=1){run.coins+=n;Save.earn(n);run.lifeCoins+=n;Snd.play('coin');if(run.lifeCoins>=100){run.lifeCoins-=100;run.lives++;toast(X.extraLife);Snd.play('power')}}
  charge(n){const was=run.support;run.support=Math.min(SUPPORT_CAP,run.support+n);if(was<cost()&&run.support>=cost()){toast(X.supportReady);Snd.play('power')}}
  openBox(z){
    if(z.used)return;z.used=true;run.taken.add(z.id);z.pic.setTexture('box_used');Snd.play('box');this.tweens.add({targets:z.pic,y:z.pic.y-10,duration:80,yoyo:true});
    const x=z.pic.x,y=z.pic.y-34;
    if(z.what==='coins'){for(let i=0;i<5;i++){const c=this.add.image(x,y,'coin0').setDepth(6);this.tweens.add({targets:c,x:x+(i-2)*20,y:y-50-(i%2)*16,duration:300,delay:i*60,ease:'Quad.out',onStart:()=>this.addCoin(),onComplete:()=>c.destroy()})}}
    else{const p={what:z.what,x,vy:-330,vx:70,pic:this.add.image(x,y,z.what).setDepth(6)};this.pickups.push(p)}
  }
  updateItems(dt,hero,hit){
    const k='coin'+Math.floor(this.now/110)%4;
    this.coins=this.coins.filter(c=>{c.setTexture(k);if(!hit(hero,new Phaser.Geom.Rectangle(c.x-13,c.y-13,26,26)))return true;run.taken.add(c.id);this.addCoin();this.burst(c.x,c.y,0xffe679,5);c.destroy();return false});
    this.pickups=this.pickups.filter(p=>{
      p.vy+=900*dt/1000;p.pic.x+=p.vx*dt/1000;p.pic.y+=p.vy*dt/1000;const g=this.top(p.pic.x)-16;if(p.pic.y>g){p.pic.y=g;p.vy=0;p.vx=0}
      if(p.pic.y>H+100){p.pic.destroy();return false}if(!hit(hero,p.pic.getBounds()))return true;
      if(p.what==='heart'){if(this.hearts<Save.hearts)this.hearts++;else this.addCoin(10);Snd.play('power')}else this.charge(SUPPORT_CAP);
      this.burst(p.pic.x,p.pic.y,0xffffff,10);p.pic.destroy();return false});
    this.flags.forEach((f,i)=>{if(!f.done&&this.hero.x>f.x){f.done=true;f.setTexture('flag1');if(run.cp<i)run.cp=i;this.hearts=Save.hearts;Save.write();Snd.play('power');toast(X.checkpoint);this.burst(f.x+30,f.y-90,0xffe679,16)}});
  }
  hitEnemy(e,dmg,dir,free=false){
    e.hp-=dmg;this.burst(e.x,e.feet-e.h*.6,e.kind==='crab'?0xee6a3c:0xffe679,6);
    if(e.hp>0&&['drone','squirrel','monkey','sniper','car'].includes(e.kind)){Snd.play('hit');e.flash=this.now+70;return}
    if(e.hp>0){Snd.play('hit');e.state='hit';e.t=180;e.dir=-dir;return}
    Snd.play('stomp');e.state='ko';e.t=900;run.kills++;if(!free)this.charge(e.kind==='car'?4:['soldier','drone','monkey','sniper'].includes(e.kind)?2:1);
    if(e.kind==='drone'){const g=Math.min(this.top(e.x),H+60);e.pic.clearTint();this.tweens.add({targets:e.pic,y:g,angle:dir*150,duration:Math.max(120,(g-e.feet)*2.6),ease:'Quad.in',onComplete:()=>{e.pic.setVisible(false);if(g<H)this.pop(e.x,g)}});return}
    if(e.kind==='car'){ // it blows up and leaves coins behind
      e.pic.setTint(0x4a4044);this.cameras.main.shake(200,.008);for(let i=0;i<4;i++)this.time.delayedCall(i*120,()=>this.pop(e.x+[0,-56,48,-10][i],e.feet-[6,22,14,40][i]));
      if(!free)for(let i=0;i<5;i++){const c=this.add.image(e.x,e.feet-50,'coin0').setDepth(6);this.tweens.add({targets:c,x:e.x+(i-2)*30,y:e.feet-120-(i%2)*18,duration:340,delay:i*60,ease:'Quad.out',onStart:()=>this.addCoin(),onComplete:()=>c.destroy()})}
      this.tweens.add({targets:e.pic,y:e.pic.y-16,duration:130,yoyo:true,ease:'Quad.out'});this.tweens.add({targets:e.pic,alpha:0,delay:480,duration:340});return}
    if(e.kind==='sniper'){const g=this.top(e.x);e.rifle.line.destroy();for(const[p,a,d]of[[e.pic,dir*160,0],[e.rifle.gun,-dir*300,60]]){p.clearTint().setDepth(4);this.tweens.add({targets:p,x:p.x+dir*46,y:g+(d?-8:10),angle:p.angle+a,duration:430,delay:d,ease:'Quad.in'});this.tweens.add({targets:p,alpha:0,delay:600,duration:260,onComplete:()=>d&&p.destroy()})}return}
    if(e.kind!=='soldier'){e.pic.setFlipY(true);this.tweens.add({targets:e.pic,y:e.kind==='bird'?this.top(e.x)-6:e.pic.y-30,duration:e.kind==='bird'?380:160,ease:'Quad.in',yoyo:e.kind!=='bird'})}else this.setPic(e.pic,'sold_ko',e.dir,e.feet+3);
    this.tweens.add({targets:e.pic,alpha:0,delay:600,duration:300});
  }
  updateEnemies(dt,hero,hit){
    const cam=this.cameras.main.scrollX,hx=this.hero.x,b=this.hero.body;
    this.enemies=this.enemies.filter(e=>{
      if(e.state==='ko'){e.t-=dt;if(e.t<=0){e.pic.destroy();return false}return true}
      if(e.x<cam-160||e.x>cam+W+160){if(e.rifle){e.rifle.line.clear();e.rifle.state='idle'}return true}
      const dx=hx-e.x,near=Math.abs(dx)<430&&Math.abs(b.bottom-e.feet)<130&&!this.locked;e.cool-=dt;e.t-=dt;
      if(e.gone){e.pic.destroy();return false}if(e.kind==='car')this.driveCar(e,dt,dx,b,cam);else
      if(e.kind==='drone')this.flyDrone(e,dt,dx,b);else if(e.kind==='monkey')this.runMonkey(e,dt,dx,b);else if(e.kind==='viper')this.runViper(e,dt,dx,b);else if(e.kind==='sniper'){const seen=/* he turns round, so passing him is no escape */e.x>cam+10&&e.x<cam+W-10&&Math.abs(dx)<560;e.dir=this.aimRifle(e.rifle,e.x,e.feet-26,dt,{on:seen&&Math.abs(dx)>34,aim:1000,lock:420,wait:2100,speed:620});e.pic.setFlipX(e.dir<0);if(this.now<e.flash)e.pic.setTintFill(0xffffff);else e.pic.clearTint()}else if(e.kind==='rat'||e.kind==='squirrel')this.runBeast(e,dt,dx);
      else if(e.state==='hit'){this.setPic(e.pic,'sold_hit',e.dir,e.feet+2);if(e.t<=0)e.state='walk'}
      else if(e.state==='aim'){ // a clear pause before the shot, so it can be jumped
        this.setPic(e.pic,'sold_shoot',e.dir,e.feet+2);e.pic.setTint(Math.floor(this.now/80)%2&&e.t<350?0xffb0a0:0xffffff);
        if(e.t<=0){e.state='rest';e.t=450;e.cool=1500;e.pic.clearTint();Snd.play('eshoot');this.eshots.push({kind:'shot',vx:e.dir*270,vy:0,pic:this.add.image(e.x+e.dir*56,e.feet-54,'ebullet').setDepth(5)})}}
      else if(e.state==='rest'){if(e.t<=0)e.state='walk'}
      else if(e.state==='warn'){ // hovers and flashes before diving
        e.pic.setTexture('bird'+Math.floor(this.now/60)%2).setTint(Math.floor(this.now/80)%2?0xff9080:0xffffff);if(e.t<=0){e.pic.clearTint();e.state='dive';e.t=1300;e.dir=dx>0?1:-1;e.drop=Phaser.Math.Clamp(b.bottom-e.home-8,40,190)}}
      else if(e.state==='dive'){const p=1-e.t/1300;e.x+=e.dir*200*dt/1000;e.feet=e.home+Math.sin(Math.PI*p)*e.drop;e.pic.setTexture('bird1');if(e.t<=0){e.state='walk';e.feet=e.home;e.cool=1500;e.lo=e.x-150;e.hi=e.x+150}}
      else{
        e.x+=e.dir*(e.kind==='crab'?62:46)*dt/1000;if(e.x<=e.lo){e.x=e.lo;e.dir=1}if(e.x>=e.hi){e.x=e.hi;e.dir=-1}
        if(e.kind==='crab')e.pic.setTexture('crab'+Math.floor(this.now/140)%2);
        else if(e.kind==='bird'){e.pic.setTexture('bird'+Math.floor(this.now/150)%2);if(!this.locked&&e.cool<=0&&Math.abs(dx)<330&&Math.abs(dx)>110&&b.bottom>e.home){e.state='warn';e.t=450}}
        else{if(near&&e.cool<=0&&Math.abs(dx)>70){e.dir=dx>0?1:-1;e.state='aim';e.t=600}else this.setPic(e.pic,'sold_walk'+Math.floor(this.now/170)%4,e.dir,e.feet+2)}
      }
      if(e.kind!=='drone')e.pic.x=Math.round(e.x)+(e.shift||0);if(e.kind==='bird')e.pic.setY(Math.round(e.feet)).setFlipX(e.dir>0);
      if(hit(hero,this.rect(e.x,e.feet,e.w-8,e.h-6))){
        if(b.velocity.y>60&&b.bottom<e.feet-e.h+34){b.setVelocityY(keys.jump?-620:-430);this.jumping=false;this.hitEnemy(e,e.kind==='car'?2:9,dx>0?-1:1)}else if(e.kind!=='sniper')this.hurt(e.x)}
      return true});
  }

  // finds the hero, flashes red, drops a bomb, then comes down to where it can be shot
  flyDrone(e,dt,dx,b){
    const s=dt/1000,C=Phaser.Math.Clamp,side=dx>0?-1:1,lo=this.bossOn?ARENA+60:e.lo-150,hi=this.bossOn?WORLD-190:e.hi+150;let vx=0,y=e.home+Math.sin(this.now*.004+e.lo)*7;
    if(e.state==='walk'){vx=e.dir*62;if(e.x<=e.lo)e.dir=1;if(e.x>=e.hi)e.dir=-1;if(!this.locked&&e.cool<=0&&Math.abs(dx)<310&&b.bottom>e.home-40&&b.bottom<e.floor+100){e.state='hunt';e.t=1500;Snd.play('beep')}}
    else if(e.state==='hunt'){vx=C(dx*5,-185,185);if(Math.abs(dx)<20||e.t<=0){e.state='warn';e.t=460;Snd.play('beep')}}
    else if(e.state==='warn'){if(e.t<=0){e.state='sink';e.t=2300;this.dropBomb(e.x,e.feet+4)}}
    else if(e.state==='sink'){vx=C((dx+side*185)*4,-170,170);if(Math.abs(dx)>105)y=e.floor-30;if(e.t<=0){e.state='walk';e.cool=1300}}
    e.vx+=(vx-e.vx)*Math.min(1,dt/130);e.x=C(e.x+e.vx*s,lo,hi);e.feet+=C(y-e.feet,-150*s,150*s);
    if(Math.abs(e.vx)>25&&e.state!=='sink')e.face=e.vx>0?1:-1;else e.face=dx>0?1:-1;
    e.pic.setTexture('drone'+Math.floor(this.now/45)%4).setFlipX(e.face>0).setPosition(Math.round(e.x),Math.round(e.feet)).setAngle(C(e.vx*.05,-9,9));
    if(this.now<e.flash)e.pic.setTintFill(0xffffff);else if(e.state==='warn'&&Math.floor(this.now/70)%2)e.pic.setTint(0xff6a5a);else e.pic.clearTint();
  }
  // rats run straight on and out of sight; squirrels hop closer, crouch for a moment, then jump to bite
  runBeast(e,dt,dx){
    const s=dt/1000,C=Phaser.Math.Clamp,floor=BASE+2;e.vx??=0;e.vy??=0;
    if(e.kind==='rat'){e.vx=e.dir*e.speed;if(e.x<ARENA-40||e.x>WORLD-110)e.gone=true;e.pic.setTexture('rat'+Math.floor(this.now/60+e.lo)%4)}
    else{
      const down=e.feet>=floor&&e.vy>=0;if(down){e.feet=floor;e.vy=0;e.vx=0}
      if(e.state==='walk'){if(down&&e.t<=0){e.dir=dx>0?1:-1;if(Math.abs(dx)<190&&!this.locked){e.state='warn';e.t=420;Snd.play('squeak')}else{e.vy=-340;e.vx=e.dir*190;e.t=560}}}
      else if(e.state==='warn'){if(e.t<=0){e.state='leap';e.dir=dx>0?1:-1;e.vy=-450;e.vx=C(dx/.55,-340,340);e.t=80;Snd.play('jump')}}
      else if(e.state==='leap'&&down&&e.t<=0){e.state='walk';e.t=750}
      e.pic.setTexture(e.state==='leap'?'squirrel2':'squirrel'+(e.feet<floor-4?1:0)).setScale(1,e.state==='warn'?.84+.05*Math.sin(this.now*.05):1);
      if(this.now<e.flash)e.pic.setTintFill(0xffffff);else if(e.state==='warn'&&Math.floor(this.now/70)%2)e.pic.setTint(0xff8a70);else e.pic.clearTint();
      e.vy+=1600*s;e.feet=Math.min(floor,e.feet+e.vy*s)
    }
    e.x+=e.vx*s;if(e.kind==='squirrel')e.x=C(e.x,ARENA+24,WORLD-150);e.pic.setFlipX(e.dir<0).setY(Math.round(e.feet)+1);
  }
  // the armed pickup: drives about; when it sees the hero it either revs and charges, or stops and fires three shots
  driveCar(e,dt,dx,b,cam){
    const s=dt/1000,near=!this.locked&&!this.dead&&Math.abs(dx)<560&&Math.abs(b.bottom-e.feet)<130&&e.x>cam-40&&e.x<cam+W+40;let v=0,jolt=0;
    if(e.state==='pass'){v=e.dir*e.speed;e.pic.setDepth(e.x>WORLD-150?.9:4);if(e.dir<0?e.x<ARENA-130:e.x>WORLD+90)e.gone=true} // called by the big one: straight through and away
    else if(e.state==='walk'){v=e.dir*70;if(e.x<=e.lo)e.dir=1;if(e.x>=e.hi)e.dir=-1;if(near&&e.cool<=0&&Math.abs(dx)>150){e.dir=dx>0?1:-1;e.state=e.turn++%2?'gun':'rev';e.t=e.state==='rev'?700:650;e.left=3;Snd.play(e.state==='rev'?'rev':'beep')}}
    else if(e.state==='rev'){jolt=2;if(this.now-(e.puff||0)>80){e.puff=this.now;this.burst(e.x-e.dir*96,e.feet-14,0x8a8088,4)}if(e.t<=0){e.state='charge';e.t=2200;e.past=0}}
    else if(e.state==='charge'){v=e.dir*350;if(dx*e.dir<0)e.past+=Math.abs(v)*s;if(e.dir<0?e.x<=e.a+4:e.x>=e.b-4)e.t=0;if(e.t<=0||e.past>150){e.state='rest';e.t=1100;this.burst(e.x+e.dir*70,e.feet-4,0xe0ac78,10)}}
    else if(e.state==='gun'){e.dir=dx>0?1:-1;if(e.t<=0){this.carShot(e.x-e.dir*19,e.feet-84,290,e);e.t=210;if(--e.left<=0){e.state='rest';e.t=900}}}
    else if(e.state==='rest'&&e.t<=0){e.state='walk';e.cool=900;e.lo=Math.max(e.a,e.x-190);e.hi=Math.min(e.b,e.x+190)}
    e.v+=(v-e.v)*Math.min(1,dt/(e.state==='rest'?170:90));e.x+=e.v*s;if(e.state!=='pass')e.x=Phaser.Math.Clamp(e.x,e.a,e.b);e.roll=(e.roll||0)+Math.abs(e.v)*s;
    e.pic.setTexture('car'+(e.state==='rev'?Math.floor(this.now/45)%4:Math.floor(e.roll/9)%4)).setFlipX(e.dir>0).setY(Math.round(e.feet)+1-(Math.abs(e.v)>40&&Math.floor(e.roll/26)%2?1:0));e.shift=jolt?Math.round(Math.sin(this.now*.09)*jolt):0;
    if(this.now<e.flash)e.pic.setTintFill(0xffffff);else if(['rev','gun'].includes(e.state)&&e.left===3&&Math.floor(this.now/80)%2)e.pic.setTint(0xffa088);else e.pic.clearTint();
  }
  // a bullet from a car's gun: over the cab and down towards the hero's chest as he stood when the burst began
  carShot(x,y,speed,o){const b=this.hero.body;if(!o.aimed||this.now-o.aimed>700){o.aimed=this.now;o.sx=b.center.x;o.sy=b.bottom-40}const d=Math.max(150,Math.abs(o.sx-x)),dir=o.dir,a=Math.min(.45,Math.atan2(o.sy-y,d)),mx=x+dir*8;o.aimed=this.now;
    Snd.play('eshoot');this.burst(mx,y,0xffe679,4);this.eshots.push({kind:'shot',vx:dir*Math.cos(a)*speed,vy:Math.sin(a)*speed,pic:this.add.image(mx,y,'ebullet').setDepth(5)})}
  // a young baboon: walks about, crouches and flashes when the hero comes close, then leaps at him; it never leaves its own ground
  runMonkey(e,dt,dx,b){
    const s=dt/1000,C=Phaser.Math.Clamp;e.floor??=e.feet;let step=0;
    if(e.state==='walk'){step=e.dir*66;if(e.x<=Math.max(e.lo,e.a))e.dir=1;if(e.x>=Math.min(e.hi,e.b))e.dir=-1;if(e.cool<=0&&!this.locked&&Math.abs(dx)<240&&Math.abs(b.bottom-e.floor)<130){e.state='warn';e.t=440;Snd.play('squeak')}}
    else if(e.state==='warn'){e.dir=dx>0?1:-1;if(e.t<=0){e.state='leap';e.vy=-480;e.vx=C(dx/.6,-330,330);Snd.play('jump')}}
    else if(e.state==='leap'){step=e.vx;e.vy+=1600*s;e.feet+=e.vy*s;if(e.feet>=e.floor&&e.vy>0){e.feet=e.floor;e.state='walk';e.cool=1100;e.lo=e.x-120;e.hi=e.x+120;this.burst(e.x,e.floor,0xf2d592,4)}}
    e.x=C(e.x+step*s,e.a,e.b);const air=e.state==='leap';
    e.pic.setTexture(air?'monkey_j':'monkey'+(e.state==='walk'?Math.floor(this.now/110)%4:0)).setOrigin(e.dir>0?.42:.58,1).setFlipX(e.dir<0).setScale(1,e.state==='warn'?.86+.04*Math.sin(this.now*.05):1).setY(Math.round(e.feet)+1);
    if(this.now<e.flash)e.pic.setTintFill(0xffffff);else if(e.state==='warn'&&Math.floor(this.now/70)%2)e.pic.setTint(0xff8a70);else e.pic.clearTint();
  }
  // a viper: slithers about, coils up and flashes when the hero comes close, then shoots along the ground; jump over it or shoot it
  runViper(e,dt,dx,b){
    const s=dt/1000,C=Phaser.Math.Clamp;let v=0,k='viper'+Math.floor(this.now/120)%4;
    if(e.state==='walk'){v=e.dir*54;if(e.x<=Math.max(e.lo,e.a))e.dir=1;if(e.x>=Math.min(e.hi,e.b))e.dir=-1;if(e.cool<=0&&!this.locked&&Math.abs(dx)<230&&Math.abs(b.bottom-e.feet)<110){e.state='warn';e.t=520;Snd.play('hiss')}}
    else if(e.state==='warn'){k='viper_c';if(e.t>160)e.dir=dx>0?1:-1;if(e.t<=0){e.state='leap';e.t=430;Snd.play('jump')}}
    else if(e.state==='leap'){k='viper_s';v=e.dir*430;if(e.t<=0){e.state='rest';e.t=700;e.lo=e.x-130;e.hi=e.x+130}}
    else if(e.t<=0){e.state='walk';e.cool=900}
    e.x=C(e.x+v*s,e.a,e.b);e.pic.setTexture(k).setFlipX(e.dir<0).setScale(1,e.state==='warn'?.9+.05*Math.sin(this.now*.05):1).setY(Math.round(e.feet)+2);
    if(e.state==='warn'&&Math.floor(this.now/70)%2)e.pic.setTint(0xff8a70);else e.pic.clearTint();
  }
  dropBomb(x,y){Snd.play('drop');this.eshots.push({blast:true,soft:0xffb070,g:900,vx:0,vy:30,pic:this.add.image(x,y,'drone_bomb').setDepth(5)})}
  // a small explosion on the ground
  pop(x,y,hurts){Snd.play('box');this.burst(x,y-14,0xff9a3c,12);const p=this.add.image(x,y+4,'boom').setOrigin(.5,1).setScale(.5).setDepth(6);this.time.delayedCall(130,()=>p.destroy());if(hurts)this.hurtBox(x-32,y-46,64,46)}

  // ---------------------------------------------------------- boss
  bossRect(){const o=this.boss;return this.rect(o.x,o.feet,o.w||o.kind.w,o.h||o.kind.h)}
  headRect(){const h=this.boss.head;return h&&this.rect(...h)} // a head that has come down can be shot and jumped on too
  startBoss(){
    this.bossOn=true;this.locked=true;this.hero.body.setVelocityX(0);const cam=this.cameras.main;cam.stopFollow();this.tweens.add({targets:cam,scrollX:WORLD-W,scrollY:0,duration:700});
    this.zone(ARENA-20,-300,24,H+300,this.solids);this.zone(WORLD-126,-300,24,H+300,this.solids);
    this.villain.setVisible(true);Snd.music(true,true);say(X.villain,X.stages[stageNo].villainStart,3000);$('#boss span').textContent=X.stages[stageNo].monster;
    const kind=MONSTERS[L.monster];if(L.bossSniper){this.setPic(this.villain,'vil_aim',-1,BASE-108);this.vilRifle=this.rifle(2.1);this.vilRifle.wait=2600;this.aimRifle(this.vilRifle,WORLD-64,BASE-166,0,{on:false})}
    this.boss={kind,x:ARENA+560,feet:kind.rises?BASE+270:-60,hp:kind.hp,state:'wait',t:0,dir:-1,fighting:false,turn:0};kind.create(this,this.boss);
    this.time.delayedCall(2300,()=>{this.boss.state='drop';this.boss.v=0});
  }
  thud(){this.cameras.main.shake(200,.01);Snd.play('slam')}
  // a thrown blob that lands after f seconds, can be shot down
  lob(key,x,y,vx,f){const up=310*f+(BASE-60-y)/f;this.eshots.push({soft:key==='venom'?0xa3c957:0xc9f4f0,g:620,vx,vy:-up,pic:this.add.image(x,y,key).setDepth(5)})}
  hurtBox(x,y,w,h){const b=this.hero.body;if(!this.dead&&b.right>x&&b.x<x+w&&b.bottom>y&&(this.duck?b.bottom-DUCK_H:b.y)<y+h)this.hurt(x+w/2)}
  shock(x){this.cameras.main.shake(260,.012);Snd.play('slam');this.burst(x,BASE,0xf2d592,30);for(const d of[-1,1])this.eshots.push({kind:'wave',vx:d*250,vy:0,pic:this.add.image(x+d*60,BASE+2,'wave').setOrigin(.5,1).setFlipX(d<0).setDepth(4)})}
  hitBoss(n){
    const o=this.boss;if(!o.fighting)return;o.hp-=n;o.flash=this.now+60;Snd.play('hit');if(++this.bossHits%5===0)this.charge(1);if(o.hp<=0&&o.kind.again?.(this,o)){$('#boss .bar i').style.width='100%';return}
    $('#boss .bar i').style.width=Math.max(0,o.hp/(o.max||o.kind.hp)*100)+'%';if(o.hp<=0)this.bossDown();
  }
  updateBoss(dt,hero,hit){
    const o=this.boss,b=this.hero.body,rage=o.hp<=(o.max||o.kind.hp)/2,wide=o.kind.air?95:0,lo=ARENA+138-wide,hi=WORLD-262+wide;o.t-=dt;
    if(o.state==='drop'){o.v+=1500*dt/1000;o.feet+=o.kind.rises?-900*dt/1000:o.v*dt/1000;const land=BASE+2-(o.kind.air||0);if(o.kind.rises)this.burst(o.x+Phaser.Math.Between(-60,60),BASE,o.kind.color,2);if(o.kind.rises?o.feet<=land:o.feet>=land){o.feet=land;if(!o.kind.air){this.cameras.main.shake(350,.014);Snd.play('slam')}this.burst(o.x,BASE,0xf2d592,40);o.state='walk';o.t=900;o.fighting=true;this.locked=false;$('#boss').hidden=false;$('#boss .bar i').style.width='100%'}}
    else if(o.fighting)o.kind.think(this,o,dt,rage,lo,hi);
    if(o.state!=='down')o.x=Phaser.Math.Clamp(o.x,lo,hi);if(own('mon_idle'))this.drawOwnMonster(o);else o.kind.draw(this,o,dt);
    // the leader on his rock snipes at the hero while the monster fights, and aims only between its attacks
    if(this.vilRifle&&o.state!=='down')this.aimRifle(this.vilRifle,WORLD-64,BASE-166,dt,{on:o.fighting&&(this.vilRifle.state==='lock'||['walk','rest','stuck'].includes(o.state)),aim:rage?600:750,lock:420,wait:rage?1500:1900,speed:640});
    for(const p of o.parts)if(this.now<o.flash)p.setTintFill(0xffffff);else if(o.warn&&o.state!=='down')p.setTint(0xff9a80);else if(rage&&o.state!=='down')p.setTint(0xffc0b0);else p.clearTint();
    if(o.state!=='down'&&this.villain.texture.key===art('vil_shout'))this.villain.y=BASE-108-(Math.floor(this.now/260)%6===0?4:0);
    const low=o.head&&hit(hero,this.headRect());if(o.fighting&&!o.safe&&!(o.form&&!o.clear)/* the dragon does no harm while he rests, or until the hero has got away from him */&&!this.over&&!this.dead&&(low||hit(hero,this.bossRect()))){
      if(b.velocity.y>40&&b.bottom<o.feet-(low?o.head[3]:o.h||o.kind.h)+42){b.setVelocity(b.velocity.x+(this.hero.x<o.x?-160:160),-560);this.jumping=false;Snd.play('stomp');this.hitBoss(2)}else this.hurt(o.x)}
  }
  // your monster pictures: the movement and attacks stay the same, only the drawing changes
  drawOwnMonster(o){
    if(!o.own){o.own=true;for(const p of o.parts)p.setVisible(false);o.pic=this.add.image(0,0,'mon_idle').setDepth(4);o.parts=[o.pic]}
    const k=o.state==='down'?'mon_hurt':o.walk?'mon_walk'+Math.floor(this.now/140)%4:['wait','drop','rest','walk','under','rise'].includes(o.state)?'mon_idle':'mon_attack';
    this.setPic(o.pic,k,this.hero.x>o.x?1:-1,o.feet);o.pic.x=Math.round(o.x+(k==='mon_attack'?Math.sin(this.now*.09)*2:0));if(o.state==='down')o.mark?.setVisible(false);
  }
  bossDown(){
    if(this.vilRifle){this.vilRifle.line.destroy();this.vilRifle.gun.destroy();this.vilRifle=null}
    const o=this.boss;o.fighting=false;o.state='down';o.t=0;this.over=true;this.locked=true;this.hero.body.setVelocityX(0);run.kills++;$('#boss').hidden=true;Snd.music(false);Snd.play('slam');
    for(const q of this.eshots)q.pic.destroy();this.eshots=[];for(const e of this.enemies)if(e.state!=='ko'&&e.x>ARENA-60)this.hitEnemy(e,99,1,true);this.setPic(this.villain,'vil_fright',-1,BASE-108);
    for(let i=0;i<8;i++)this.time.delayedCall(i*170,()=>{this.burst(o.x+Phaser.Math.Between(-80,80),BASE-Phaser.Math.Between(10,120),i%2?0xffe679:o.kind.color,16);this.cameras.main.shake(90,.006);Snd.play('box')});
    this.time.delayedCall(1400,()=>{if(o.kind.wreck){this.cameras.main.shake(400,.016);Snd.play('slam');for(let i=0;i<9;i++)this.time.delayedCall(i*70,()=>this.pop(o.x+Phaser.Math.Between(-110,110),BASE-Phaser.Math.Between(0,80)));this.tweens.add({targets:o.pic,alpha:0,delay:380,duration:420})}else if(o.kind.flees){o.flee=true;o.dir=-1;const to=WORLD-W-130;this.tweens.add({targets:o,x:to,duration:Math.min(1900,(o.x-to)*2.3)})}else this.tweens.add({targets:o,feet:H+190,duration:700,ease:'Quad.in'});for(let i=0;i<20;i++){const c=this.add.image(o.x,BASE-60,'coin0').setDepth(6);this.tweens.add({targets:c,x:o.x+Phaser.Math.Between(-150,150),y:BASE-Phaser.Math.Between(90,220),duration:420,delay:i*35,ease:'Quad.out',onComplete:()=>{this.addCoin();c.destroy()}})}});
    this.time.delayedCall(1500,()=>say(X.villain,X.stages[stageNo].villainEnd,2400));
    this.time.delayedCall(2700,()=>{this.setPic(this.villain,'vil_run',1,BASE-108);this.tweens.add({targets:this.villain,x:WORLD+120,duration:800})});
    this.time.delayedCall(3500,()=>{Save.finish(stageNo);const party=()=>PARTY.start(this,()=>{Snd.music(false);Revenue.pause('cityFreed',winScreen)});if(this.jail)JAIL.start(this,party);else party()});
  }
}

// signing out or in while the opening screen shows refreshes it
Account.onchange=()=>{if(game&&!scene&&$('#screen').classList.contains('title'))titleScreen()};
// ---------------------------------------------------------------- start: decode art and fonts, then boot
const IMAGES={};
const decode=(k,src)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IMAGES[k]=i;if(game?.booted&&!game.textures.exists(k))game.textures.addImage(k,i);ok()};i.onerror=no;i.src=src});
// On the website the opening screen comes first; the other pictures (window.LATER, written by build_assets.mjs) follow while the player is in the menus.
const More=(()=>{
  const list=window.LATER||{},had={},ready=new Set();
  const get=k=>had[k]??=(async()=>{const set=JSON.parse(await Loader.text(...list[k]));await Promise.all(Object.entries(set).map(([n,src])=>{if(!(n in ART))ART[n]=src;return decode(n,ART[n])}));ready.add(k)})().catch(e=>{delete had[k];throw e});
  const needs=n=>['more','c'+(n+1)].filter(k=>list[k]&&!ready.has(k));
  return{needs,stage:n=>Promise.all(needs(n).map(get)),async quietly(){try{await More.stage(Math.min(Save.d.done,STAGES.length-1));new Image().src=MAPPIC;for(let i=0;i<STAGES.length;i++)await More.stage(i)}catch{}}};
})();
function waitFor(n){ // only when someone starts a stage before its pictures have arrived
  screen(`<h2>${stageName(n)}</h2><p>${X.loading}</p>`);const page=$('#screen').firstChild;
  More.stage(n).then(()=>page.isConnected&&enterStage(n),()=>{if(!page.isConnected)return;page.innerHTML=`<h2>${X.noNet}</h2><button class="go" id="retry">${X.tryAgain}</button>`;on('#retry',()=>waitFor(n)).focus()});
}
(async()=>{
  const who=Account.start(),keys=Object.keys(ART);let n=0;const step=()=>Loader.at(.95*++n/(keys.length+1));
  await Promise.all([document.fonts.load('700 20px Handjet','ابت 123').catch(()=>{}).then(step),...keys.map(k=>decode(k,ART[k]).then(step))]);
  document.title=X.gameName;document.querySelectorAll('[data-text]').forEach(e=>e.textContent=X[e.dataset.text]);
  document.querySelectorAll('[data-art]').forEach(i=>i.src=ART[i.dataset.art]);
  await who;
  await new Promise(Loader.finish);
  fit();game=new Phaser.Game({type:Phaser.AUTO,width:W,height:H,parent:'game',pixelArt:true,backgroundColor:'#54a8d2',banner:false,audio:{noAudio:true},scale:{mode:Phaser.Scale.NONE},physics:{default:'arcade',arcade:{gravity:{y:1500}}},scene:[Boot,Title,Stage]});More.quietly();
})();
