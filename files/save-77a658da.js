'use strict';
// Saved progress, shop prices and support powers. Everything about balance is in this file.
window.UPGRADES={ // price of each level
  hearts:{prices:[100,220]},           // +1 heart per level
  lives:{prices:[80,160]},             // +1 life per level
  rate:{prices:[120,240]},             // faster shooting
  damage:{prices:[300]},               // stronger bullets
  support:{prices:[130,260]},          // every support power is stronger or lasts longer
};
window.POWERS={ // cost = points needed (crab or bird 1, fighter or drone 2); after = stages to finish first
  coffee:{cost:8,after:0,icon:'coffee'},
  shield:{cost:8,after:2,icon:'icon_shield'},
  friend:{cost:10,after:4,icon:'icon_friend'},
  air:{cost:14,after:6,icon:'icon_air'},
};
window.Save=(()=>{
  const KEY=window.TEST?'yemen.test':'yemen.save',int=(v,max=1e6)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
  const online=()=>window.Account&&Account.mode!=='off',d={up:{}};
  function load(raw={}){ // reads any saved progress and keeps every number within its limits
    d.coins=int(raw.coins);d.done=int(raw.done,9);d.power=raw.power in POWERS?raw.power:'coffee';let spent=0;
    for(const k in UPGRADES){d.up[k]=int(raw.up?.[k],UPGRADES[k].prices.length);for(let i=0;i<d.up[k];i++)spent+=UPGRADES[k].prices[i]}
    d.total=raw.total===undefined?d.coins+spent:int(raw.total); // coins collected ever, for the leaderboard
    if(window.TEST){d.coins=Math.max(d.coins,5000);d.done=9}
    if(d.done<POWERS[d.power].after)d.power='coffee';
  }
  let raw={};
  if(!online())try{raw=JSON.parse(localStorage.getItem(KEY))||{};if(!window.TEST&&raw.done===undefined)raw.done=int(localStorage.getItem('yemen.stage'))-1}catch{}
  load(raw);if(window.TEST&&raw.total===undefined)d.total=0;
  const api={d,
    load,fresh:()=>({coins:window.TEST?5000:0,total:0,done:window.TEST?9:0,up:{},power:'coffee'}),
    // guests keep nothing; signed-in players save online; without the online service everything stays on this device
    write(){if(online())return Account.changed();try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}},
    earn(n){d.coins+=n;d.total+=n},
    bonus(n){d.coins+=n;api.write()},                  // for the shop only, never the leaderboard
    price:k=>UPGRADES[k].prices[d.up[k]],               // undefined when fully upgraded
    buy(k){const p=api.price(k);if(p===undefined||d.coins<p)return false;d.coins-=p;d.up[k]++;api.write();return true},
    open:k=>d.done>=POWERS[k].after,
    choose(k){if(!api.open(k))return false;d.power=k;api.write();return true},
    finish(n){d.done=Math.max(d.done,n+1);api.write()},
    // what the upgrades mean in play
    get hearts(){return 3+d.up.hearts},get lives(){return 3+d.up.lives},get gap(){return[210,175,145][d.up.rate]},get damage(){return d.up.damage?1.5:1},
    get coffeeMs(){return 10000+3000*d.up.support},get shieldHits(){return 3+d.up.support},get friendMs(){return 15000+4000*d.up.support},get airDamage(){return 14+5*d.up.support}};
  addEventListener('pagehide',api.write);document.addEventListener('visibilitychange',()=>document.hidden&&api.write());
  return api;
})();
