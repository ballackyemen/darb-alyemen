'use strict';
// The stage map: your picture of Yemen (map.jpg, made by tools/make_map.py), the road through the nine cities, and the fighter walking on it.
// All places are pixels on the picture. at = the city, road = the bends on the way to the next city.
const MAP={
  w:1157,h:864,
  stops:[
    {at:[545,425],road:[[515,456],[465,464]]},                                  // al-Bayda
    {at:[410,430],road:[[428,452],[418,478]]},                                  // Ibb
    {at:[392,498],road:[[352,480],[334,436],[352,392],[346,352]]},              // Taiz, by the fort in the south-west
    {at:[318,326],road:[[288,330],[266,352]]},                                  // al-Mahwit
    {at:[278,390],road:[[238,378],[214,332],[224,280],[256,232],[312,216]]},    // al-Hudaydah: by boat up the coast, then over the mountains
    {at:[374,250],road:[[350,276],[326,276]]},                                  // Amran
    {at:[300,258],road:[[318,290],[362,296]]},                                  // Hajjah
    {at:[425,322],road:[[476,300],[482,248],[440,206],[396,204]]},              // Sanaa
    {at:[350,176]},                                                             // Saada
  ],
  hero:null,seen:false, // where the fighter stood last, and whether the opening view was shown
  // a smooth line through the points
  line(i){const s=MAP.stops,p=[s[i].at,...s[i].road,s[i+1].at];let d=`M${p[0]}`;for(let k=0;k<p.length-1;k++){const a=p[k-1]||p[k],b=p[k],c=p[k+1],e=p[k+2]||c;d+=`C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c}`}return d},
  lock:'<svg class="lock" viewBox="0 0 10 11" shape-rendering="crispEdges"><path d="M2 5V2h1V1h4v1h1v3h1v6H1V5zM4 5h2V3H4z" fill="currentColor"/></svg>',
  tick:'<svg class="tick" viewBox="0 0 9 8" shape-rendering="crispEdges"><path d="M8 0h1v2H8v1H7v1H6v1H5v1H4v1H3v1H2V7H1V6H0V4h1v1h1v1h1V5h1V4h1V3h1V2h1V1h1z" fill="currentColor"/></svg>',
  crown:'<svg class="crown" viewBox="0 0 13 8" shape-rendering="crispEdges"><path d="M0 1h1v1h1v1h1v1h1V3h1V2h1V0h1v2h1v1h1v1h1V3h1V2h1V1h1v7H0z" fill="#ffd24a"/><path d="M0 7h13v1H0z" fill="#b87a1c"/></svg>',
  compass:'<svg class="compass" viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#fff4dc" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M20 2l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#fff4dc" stroke="#2a1620" stroke-width="1.5"/><path d="M20 2l4 14-4 4-4-4z" fill="#d2452f"/></svg>',
};
function mapScreen(){
  $('#hud').hidden=true;const built=i=>i<STAGES.length,trial=i=>!built(i)&&!!window.TEST,open=i=>built(i)?i<=Save.d.done:trial(i),done=i=>built(i)&&i<Save.d.done;
  const state=i=>trial(i)?X.practice:!built(i)?X.comingSoon:done(i)?X.done:open(i)?X.play:X.locked,name=i=>X.cities[i]||`${X.stage} ${ar(i+1)}`;
  let now=Math.min(Save.d.done,8);while(now>0&&!open(now))now--;
  const pos=([x,y])=>`left:${x/MAP.w*100}%;top:${y/MAP.h*100}%`;
  const roads=[0,1,2,3,4,5,6,7].map(i=>`<path class="edge" d="${MAP.line(i)}"/><path class="road ${done(i)?'walked':''} ${done(i)&&i+1===now?'last':''}" d="${MAP.line(i)}"/>`).join('');
  const stop=i=>`<div class="stop ${done(i)?'done':open(i)?'open':''} ${i===now?'now':''} ${i===8?'final':''}" style="${pos(MAP.stops[i].at)}"><button id="city${i}" aria-label="${name(i)}، ${state(i)}">${i===8?MAP.crown:''}<b>${ar(i+1)}</b>${done(i)?MAP.tick:open(i)?'':MAP.lock}</button><span>${name(i)}</span></div>`;
  screen(`<div class="world"><svg class="roads" viewBox="0 0 ${MAP.w} ${MAP.h}">${roads}</svg><i class="sea" style="${pos([232,422])}">${X.redSea}</i>${MAP.compass}${[0,1,2,3,4,5,6,7,8].map(stop).join('')}<img class="walker" alt="" src="${ART.hero_idle}"><img class="drift" alt="" src="${ART.cloud1}"><img class="drift two" alt="" src="${ART.cloud2}"></div>
    <div class="panel"><h2>${X.map}</h2>${wallet()}<div class="card"><small></small><b></b><button class="go" id="play"></button></div><button class="go shop" id="shop">${X.shop}</button>${online()?`<button class="go alt" id="ranks">${P.board}</button>`:''}<button class="go alt" id="back">${X.back}</button></div>`,'mapping');
  const world=$('.world'),man=$('.walker'),lines=[...world.querySelectorAll('.road')],card=$('.card');let timer,going=-1;
  world.style.backgroundImage=`url(${MAPPIC})`;
  const show=i=>{card.children[0].textContent=`${X.stage} ${ar(i+1)}`;card.children[1].textContent=name(i);const b=$('#play');b.textContent=done(i)?X.again:state(i);b.disabled=!open(i);b.onclick=()=>{Snd.init();go(i)};world.querySelectorAll('.stop').forEach((q,k)=>q.classList.toggle('chosen',k===i))};
  const put=(x,y)=>{man.style.left=x/MAP.w*100+'%';man.style.top=y/MAP.h*100+'%'},rest=i=>{MAP.hero=i;man.src=ART.hero_idle;man.classList.remove('moving');man.style.setProperty('--turn',i===8||i===0?-1:1);put(...MAP.stops[i].at)};
  // walk along the road from one city to another, then carry on
  const walk=(from,to,then)=>{
    clearInterval(timer);if(from===to){rest(to);then?.();return}
    const back=to<from,part=[];for(let i=Math.min(from,to);i<Math.max(from,to);i++)part.push(lines[i]);if(back)part.reverse();
    const long=part.map(p=>p.getTotalLength()),all=long.reduce((a,b)=>a+b,0),ms=Math.min(1500,all*7),t0=performance.now();let px=null;man.classList.add('moving');
    timer=setInterval(()=>{
      if(!man.isConnected){clearInterval(timer);return}
      const k=Math.min(1,(performance.now()-t0)/ms);let d=k*all,i=0;while(i<part.length-1&&d>long[i])d-=long[i++];
      const q=part[i].getPointAtLength(back?long[i]-d:d);if(px!==null&&Math.abs(q.x-px)>.3)man.style.setProperty('--turn',q.x<px?-1:1);px=q.x;
      man.src=ART['hero_run'+Math.floor((performance.now()-t0)/80)%4];put(q.x,q.y);if(k===1){clearInterval(timer);rest(to);then?.()}
    },33)};
  const go=i=>{if(going===i){clearInterval(timer);rest(i);newRun(i);return}if(going>=0)return;going=i;show(i);walk(MAP.hero??now,i,()=>setTimeout(()=>{if(man.isConnected)newRun(i)},180))};
  for(let i=0;i<9;i++)on('#city'+i,()=>{if(open(i))go(i);else if(going<0){show(i);const s=$('#city'+i).parentNode;s.classList.remove('no');void s.offsetWidth;s.classList.add('no')}});
  if(online())on('#ranks',()=>boardScreen(mapScreen));on('#shop',()=>shopScreen(mapScreen));on('#back',titleScreen);show(now);$('#city'+now).focus({preventScroll:true});
  const from=MAP.hero??now;rest(from);const arrive=()=>{if(man.isConnected&&going<0&&from!==now)walk(from,now)};
  // the first time: the whole of Yemen, then closer to the road
  if(!MAP.seen&&world.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const a=world.getBoundingClientRect(),b=$('#screen').getBoundingClientRect(),k=Math.max(b.width/a.width,b.height/a.height),far=`translate(${b.left+(b.width-a.width*k)/2-a.left}px,${b.top+(b.height-a.height*k)/2-a.top}px) scale(${k})`;
    world.classList.add('flying');world.animate([{transform:far},{transform:far,offset:.25},{transform:'none'}],{duration:1900,easing:'ease-in-out'}).onfinish=()=>{world.classList.remove('flying');arrive()};
  }else setTimeout(arrive,350);
  MAP.seen=true;
}
