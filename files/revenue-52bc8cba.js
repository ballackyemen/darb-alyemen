'use strict';
// Ads and the "remove ads" purchase. Everything is OFF: the game shows no ad, no price and no offer until the app is ready.
// The places are prepared. Real ads and real payments are connected later with Revenue.connect(...), see "Revenue Plan.md".
window.REVENUE={
  ads:false,            // the main switch for every kind of ad
  purchase:false,       // the "remove ads" offer in the shop
  price:'$1.99',        // shown only until the store sends the real price in the player's own currency

  // ads that show by themselves (removed by the purchase)
  cityFreed:true,       // after a city is freed, before the results screen
  livesLost:true,       // when all lives are lost, never after losing just one
  minutesBetween:3,     // at least this long between two ads, and after opening the game
  citiesBefore:1,       // no such ad until this many cities are freed

  // ads the player chooses to watch for a reward (these stay after the purchase)
  extraLife:true,       // carry on from the last flag, once in each try
  doubleCoins:true,     // double the stage's coins, for the shop only and never for the leaderboard
};
window.Revenue=(()=>{
  const R=window.REVENUE,demo=window.DemoStore||null;if(demo)Object.assign(R,demo.settings);
  let store=null,last=Date.now(),busy=false;
  const patient=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]); // a stuck ad never locks the game
  const api={
    adFree:false,
    // store: {ready(kind), show(moment), reward(moment) -> true when watched to the end, buy() -> true when paid, restore() -> true when owned, price}
    async connect(s){store=s;if(s.price)R.price=s.price;try{api.adFree=await s.restore()===true}catch{}},
    due(moment){return!!(R.ads&&store&&R[moment]&&!api.adFree&&!busy&&Save.d.done>=R.citiesBefore&&Date.now()-last>=R.minutesBetween*60000&&store.ready('show'))},
    // shows an ad if one is due, then always carries on with the game
    async pause(moment,next){if(api.due(moment)){busy=true;try{await patient(store.show(moment),120000)}catch{}busy=false;last=Date.now()}next()},
    offers(moment){return!!(R.ads&&store&&R[moment]&&!busy&&store.ready('reward'))},
    async reward(moment){if(!api.offers(moment))return false;busy=true;let won=false;try{won=await patient(store.reward(moment),120000)===true}catch{}busy=false;last=Date.now();return won},
    sells(){return!!(R.purchase&&store&&!api.adFree)},
    async buy(){if(await store.buy()===true)api.adFree=true;return api.adFree},
    async restore(){if(await store.restore()===true)api.adFree=true;return api.adFree},
  };
  if(demo)api.connect(demo.store);
  return api;
})();
