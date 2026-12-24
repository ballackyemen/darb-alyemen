// Stages 3-9. Stages 2 to 7 (Taiz, Al-Mahwit, Al-Hudaydah, Amran, Hajjah, Sanaa) are finished; the others are full length in plain shapes until their art arrives, each with an open space for its monster.
// The test copy opens those from the map. When a stage has its monster: give it one and add its number to the list at the end of this file.
//
// A stage is written left to right as pieces of ground g(width, height, things) and gaps gap(width, things).
// Inside "things" every x is in tiles from the start of the piece, and every "up" is px above its ground.
(()=>{
const list=()=>[];
function make(opts,plan){
  const L={gap:'pit',theme:{sky:'sky',far:'blank',mid:'blank',ground:'ground_p',fill:'fill_p',plat:'plat2',cliff:'blank'},decor:[],...opts};
  for(const k of['ground','platforms','movers','crumbles','boxes','coins','crabs','soldiers','birds','drones','monkeys','snipers','cars','vipers','checkpoints','ropes','wind','fog','boats','fish','rocks','gates','bridges','cannons','springs','blinkers'])L[k]=list();
  let x=0,h=0,high=0;
  const things=(o,w)=>{
    const up=h*48,y=384-up;
    for(const[d,what]of o.box||[])L.boxes.push([x+d,what]);
    for(const[d,u,n,arc]of o.coin||[])L.coins.push([x+d,up+u,n,arc]);
    for(const[k,to]of[['crab','crabs'],['sold','soldiers'],['bird','birds'],['drone','drones'],['monkey','monkeys'],['car','cars'],['viper','vipers']])for(const d of o[k]||[])L[to].push(x+d);
    for(const[k,d]of o.decor||[])L.decor.push([k,x+d]);
    for(const[d,house]of o.snipe||[])L.snipers.push([x+d,house]); // on the roof of the house that stands at the same place
    if(o.flag!==undefined)L.checkpoints.push(x+o.flag);
    for(const[d,u,n]of o.plat||[])L.platforms.push([x+d,y-u,n]);
    for(const[d,u,n,...m]of o.mover||[])L.movers.push([x+d,y-u,n,...m]);
    for(const[d,u,n]of o.crumble||[])L.crumbles.push([x+d,y-u,n]);
    for(const[d,t,b]of o.ropes||[])L.ropes.push([x+d,y-t,y-b]);
    for(const[a,b,...r]of o.wind||[])L.wind.push([x+a,x+b,...r]);
    for(const[a,b]of o.fog||[])L.fog.push([x+a,x+b]);
    for(const[a,b,ms]of o.rocks||[])L.rocks.push([x+a,x+b,ms]);
    for(const[d,lever,u]of o.gate||[])L.gates.push([x+d,x+lever,u]);
    for(const[d,ms]of o.cannon||[])L.cannons.push([x+d,34,-1,ms]);
    for(const[d,u,ms]of o.fish||[])L.fish.push([x+d,u,ms]);
    for(const[d,ph]of o.blink||[])L.blinkers.push([x+d,y,2,2200,1300,ph]);
    if(o.spring)L.springs.push([x+w-1.6,y-24,1.6,930]);         // throws the hero up to 4 tiles, over the next gap
    if(o.boat)L.boats.push([x+.3,366,3,w-3.6,o.boat]);          // crosses the whole gap
    if(o.bridge)L.bridges.push([x,y,w]);
  };
  plan((w,nh,o={})=>{
    if(o.rope)L.ropes.push([x-.5,384-nh*48,384-h*48-34]);       // hangs on the cliff at the start of this piece
    h=nh;high=Math.max(high,h);L.ground.push([x,x+w,h]);things(o,w);x+=w;
  },(w,o={})=>{things(o,w);x+=w});
  L.tiles=x;L.finish=x-5;if(high>3)L.rise=high*48+70;
  for(const k of['movers','crumbles','ropes','wind','fog','boats','fish','rocks','gates','bridges','cannons','springs','blinkers'])if(!L[k].length)delete L[k];
  return L;
}
const arc=[[-.4,90,5,'arc']];
const steps=[[.8,0,2],[3.4,24,1.8],[5.9,0,1.6]];                 // three falling platforms over an 8 tile gap
const end={flag:3,box:[[7,'coffee'],[8,'heart']]};               // the last 18 tiles stay empty for the monster
window.DRAFTS={
  // تعز: climbing towards Al-Qahira castle at sunset, higher and higher above the city. New here: ropes and drones.
  2:make({monster:'drone',bossSniper:true,theme:{sky:'sky2',far:'blank',mid:'blank',layers:['taz_l0','taz_l1','taz_l2'],glow:0xffc9a6,ground:'taz_ground',fill:'taz_fill',plat:'taz_plat',cliff:'taz_cliff'}},(g,gap)=>{
    g(18,0,{coin:[[4,40,4]],box:[[8,'coins'],[9,'coins']],drone:[14],decor:[['taz_tower1',3.4],['ibb_coffee',6.3],['taz_mosque',11.4],['ibb_grass',15]]});
    g(11,4,{rope:1,box:[[4,'coins']],coin:[[2,40,3],[7,40,3]],sold:[8],snipe:[[6.4,'taz_tower2']],decor:[['ibb_corn',2.2],['taz_tower2',6.4],['ibb_bush',9.6]]});
    gap(3,{coin:arc});
    g(12,4,{plat:[[4,108,3]],coin:[[4.3,140,3]],drone:[8],decor:[['ibb_tree1',2.4],['ibb_coffee',5.5],['ibb_coffee',7.2],['ibb_grass',10]]});
    g(10,8,{rope:1,flag:2,sold:[7],coin:[[4,40,3]],decor:[['taz_gate',5],['ibb_corn',8.4]]});
    g(9,5,{box:[[5,'heart']],coin:[[3,40,4]],drone:[5],snipe:[[2,'taz_tower2']],decor:[['taz_tower2',2],['ibb_coffee',6.8]]});
    gap(2);
    g(12,9,{rope:1,box:[[3,'coins'],[4,'coins']],sold:[9],snipe:[[6.6,'taz_tower1']],decor:[['ibb_bush',2],['taz_tower1',6.6],['ibb_grass',10.4]]});
    gap(3,{coin:arc});
    g(9,9,{bird:[5],coin:[[3,40,4]],decor:[['ibb_tree2',3],['ibb_corn',6.6]]});
    gap(8,{crumble:steps,coin:[[1,70,7]]});
    g(9,9,{flag:1.5,sold:[6],decor:[['ibb_tree1',3.8],['ibb_coffee',7.4]]});
    g(9,5,{drone:[5],coin:[[2,40,4]],decor:[['ibb_coffee',1.8],['ibb_bush',6]]});
    g(9,1,{box:[[2,'heart'],[3,'coffee']],sold:[6],snipe:[[4.8,'taz_tower2']],decor:[['taz_tower2',4.8],['ibb_grass',7.6]]});
    g(14,1,{plat:[[4,216,4]],ropes:[[6,216,34]],coin:[[4.3,250,4]],drone:[10],decor:[['ibb_corn',2],['ibb_tree1',8.6],['ibb_coffee',11.8]]});
    g(11,6,{rope:1,bird:[5],sold:[8],box:[[3,'coins']],decor:[['ibb_bush',2],['taz_tower1',6]]});
    gap(2);
    g(11,11,{rope:1,flag:2,box:[[5,'heart']],coin:[[6.5,40,3]],decor:[['ibb_bush',3.6],['ibb_tree2',8]]});
    gap(3,{coin:arc});
    g(11,11,{sold:[8],drone:[5],coin:[[3,40,4]],snipe:[[3,'taz_tower2']],decor:[['taz_tower2',3],['ibb_corn',6.4],['ibb_grass',9]]});
    g(7,7,{bird:[4],coin:[[2,40,4]],decor:[['ibb_coffee',2],['ibb_tree2',4.8]]});
    g(7,3,{sold:[4],coin:[[2,40,4]],decor:[['ibb_corn',1.8],['ibb_bush',5]]});
    g(9,0,{drone:[5],box:[[3,'coins']],decor:[['ibb_tree1',2.4],['ibb_grass',6.8]]});
    g(28,0,{...end,decor:[['taz_tower1',5.4],['ibb_coffee',10],['taz_mosque',13],['ibb_grass',16],['taz_tower2',20],['ibb_corn',23]]});
  }),
  // المحويت: wind, then fog, then both. New here: wind, fog and young baboons.
  3:make({monster:'baboon',theme:{sky:'sky',far:'blank',mid:'blank',layers:['mah_l0','mah_l1','mah_l2','mah_l3'],mist:'ray_mist',ground:'mah_ground',fill:'mah_fill',plat:'mah_plat',cliff:'mah_cliff',leaves:true}},(g,gap)=>{
    g(18,0,{coin:[[4,40,4]],box:[[8,'coins']],monkey:[12],decor:[['mah_tower1',3.2],['mah_cactus',6.6],['ibb_tree2',10.4],['ibb_grass',14]]});
    gap(3,{wind:[[-5,7,-140,2000,2200]],coin:arc});
    g(14,0,{box:[[8,'heart']],coin:[[4,40,3]],sold:[11],decor:[['ibb_coffee',2.6],['mah_tower2',6],['ibb_bush',10]]});
    g(8,1,{monkey:[4],coin:[[2,40,4]],decor:[['mah_cactus',2],['ibb_grass',5.6]]});
    g(10,2,{plat:[[4,108,3]],coin:[[4.3,150,3]],drone:[5],decor:[['ibb_tree1',3],['ibb_coffee',7]]});
    gap(4,{wind:[[-6,6,130,2600,1400]],coin:arc});
    g(12,1,{flag:2,box:[[5,'coins'],[6,'coins']],monkey:[9],decor:[['mah_tower1',4.6],['ibb_corn',8.6]]});
    g(14,1,{fog:[[0,40]],sold:[7],coin:[[3,40,4]],bird:[11],decor:[['ibb_bush',2],['mah_cactus',5],['ibb_tree2',10]]});
    gap(3,{coin:arc});
    g(9,1,{monkey:[5],coin:[[2,40,4]],decor:[['mah_tower2',4],['ibb_grass',7.4]]});
    gap(7,{mover:[[.6,54,3,3.3,0,5200]],coin:[[1,110,6]]});
    g(13,1,{flag:2,box:[[6,'heart']],sold:[10],decor:[['ibb_coffee',4],['ibb_tree1',8]]});
    g(13,0,{wind:[[7,27,-130,1800,2200]],monkey:[5],coin:[[2,40,4]],decor:[['mah_cactus',2.4],['mah_tower1',7],['ibb_corn',10.6]]});
    gap(3,{coin:arc});
    g(9,0,{box:[[4,'coins']],drone:[6],decor:[['ibb_bush',2],['ibb_grass',6]]});
    gap(3,{coin:arc});
    g(11,0,{sold:[8],box:[[4,'coffee']],decor:[['mah_tower2',3.2],['mah_cactus',6.8]]});
    g(11,4,{rope:1,plat:[[5,108,3]],coin:[[5.3,150,3]],monkey:[7],decor:[['ibb_tree2',3],['ibb_coffee',8.6]]});
    g(13,2,{flag:1.5,fog:[[1,34]],wind:[[6,24,120,2400,1600]],bird:[8],coin:[[4,40,4]],decor:[['ibb_corn',3.6],['mah_tower1',7.4],['ibb_bush',11]]});
    gap(4,{coin:arc});
    g(11,1,{sold:[8],box:[[4,'heart']],decor:[['mah_cactus',2.2],['ibb_tree1',6]]});
    gap(3,{coin:arc});
    g(12,0,{monkey:[4,9],coin:[[4,40,4]],decor:[['mah_tower2',3],['ibb_grass',6.4],['ibb_coffee',9]]});
    g(28,0,{...end,decor:[['ibb_tree2',5.4],['mah_cactus',10],['mah_tower1',13.5],['ibb_grass',16.5],['ibb_corn',19],['mah_tower2',22.5]]});
  }),
  // الحديدة: the village by the Red Sea; boats, jumping fish and piers. The monster is Ali.
  4:make({gap:'water',monster:'ali',theme:{sky:'sky',far:'blank',mid:'blank',layers:['hud_l0','hud_l1','hud_l2','hud_l3'],sea:true,water:'hud_water',boat:'hud_boat',ground:'hud_ground',fill:'hud_fill',plat:'hud_plat',cliff:'hud_cliff'}},(g,gap)=>{
    g(16,0,{coin:[[4,40,4]],box:[[9,'coins']],crab:[7,12],decor:[['hud_house1',3.4],['palm',7],['hud_pots',9.4],['hud_houri',12.8]]});
    gap(14,{boat:125,fish:[[7,150,2800]],coin:[[2,110,10]]});
    g(13,0,{flag:2,box:[[5,'coins']],sold:[10],coin:[[6,40,3]],decor:[['hud_fishrack',4.4],['palm',7.4],['hud_pen',10.4]]});
    gap(3,{coin:arc});
    g(9,1,{crab:[4,6],decor:[['hud_wall',4.4],['palm',7.6]]});
    gap(7,{mover:[[.6,54,3,3.3,0,5200]],fish:[[3.5,140,3000]],coin:[[1,110,6]]});
    g(13,1,{flag:1.5,plat:[[5,108,3]],coin:[[5.3,140,3]],box:[[3,'heart']],sold:[10],decor:[['hud_houri',4],['hud_house1',8.6],['hud_sheep',11.6]]});
    g(8,0,{crab:[4],decor:[['palm',2],['hud_fishrack',5.4]]});
    gap(16,{boat:135,fish:[[5.5,150,2600],[10.5,150,3100]],coin:[[2,110,12]]});
    g(14,0,{flag:2,box:[[5,'coins'],[6,'heart']],crab:[9],sold:[12],decor:[['hud_pen',4.4],['palm',8],['hud_sheep',10]]});
    gap(8,{crumble:steps,coin:[[1,70,7]]});
    g(11,0,{box:[[4,'coffee']],bird:[5],sold:[8],decor:[['hud_pots',2],['hud_house1',6]]});
    gap(18,{boat:145,fish:[[6,150,3400],[12.5,150,3900]],coin:[[2,110,14]]});
    g(12,0,{flag:2,box:[[5,'heart']],sold:[9],decor:[['hud_houri',4.4],['palm',7.6],['hud_fishrack',10]]});
    gap(3,{coin:arc});
    g(9,2,{crab:[4,6],coin:[[2,40,4]],decor:[['hud_pen',4]]});
    gap(3,{coin:arc,fish:[[1.5,150,2800]]});
    g(9,0,{box:[[3,'heart']],sold:[6],decor:[['palm',2],['hud_wall',5.4]]});
    g(28,0,{...end,decor:[['hud_house1',6],['palm',10],['hud_sheep',12],['hud_houri',16],['palm',19.6],['hud_pen',23]]});
  }),
  // عمران: the high plain and the walled old city: armed pickups on the open ground, castle gates to open, rocks from the old walls
  5:make({monster:'car',theme:{sky:'sky',far:'blank',mid:'blank',layers:['amr_l0','amr_l1','amr_l2','amr_l3'],ground:'amr_ground',fill:'amr_fill',plat:'amr_plat',cliff:'amr_cliff'}},(g,gap)=>{
    g(15,0,{coin:[[4,40,4]],box:[[7,'coins'],[8,'coins']],crab:[11],decor:[['amr_tower2',3.4],['amr_hay',9.6],['ibb_corn',12.6]]});
    g(9,1,{sold:[6],coin:[[2,40,3]],decor:[['amr_wall',3.6],['ibb_grass',7.6]]});
    g(24,0,{plat:[[5,108,3],[14,108,3]],coin:[[5.3,140,3],[14.3,140,3]],car:[13],box:[[20,'heart']],decor:[['amr_well',2.4],['ibb_corn',8.4],['amr_tower1',11.6],['amr_hay',18]]});
    gap(3,{coin:arc});
    g(20,0,{flag:1.5,plat:[[4,108,3]],coin:[[4.3,140,3]],gate:[[14,6.6,108]],sold:[10],box:[[17,'coins']],decor:[['amr_wall',8.4],['amr_tower2',17.6]]});
    g(13,1,{rocks:[[1,12,1500]],coin:[[2,40,9]],crab:[9],decor:[['amr_wall',5.4],['ibb_grass',10.4]]});
    gap(3,{coin:arc});
    g(11,2,{sold:[8],box:[[4,'heart'],[5,'coffee']],decor:[['amr_tower2',2.6],['ibb_corn',6.6]]});
    g(25,0,{flag:1.5,plat:[[6,108,3],[15,108,3]],coin:[[6.2,140,3],[15.2,140,3],[21,40,3]],car:[14],box:[[11,'coins'],[20,'coins']],decor:[['amr_hay',4],['amr_tower1',9],['amr_well',13.4],['ibb_corn',18],['amr_wall',22]]});
    gap(7,{mover:[[.6,30,3,3.3,0,4800]],coin:[[1,90,6]]});
    g(18,1,{flag:1.5,plat:[[4,108,3],[8,214,3]],coin:[[4.3,140,3],[8.2,246,2]],gate:[[14,10.6,214]],crab:[7],sold:[11],box:[[16,'heart']],decor:[['amr_tower2',5.6],['ibb_grass',10],['amr_hay',12]]});
    g(12,0,{rocks:[[1,11,1400]],coin:[[2,40,8]],bird:[6],decor:[['amr_wall',5],['ibb_corn',9.6]]});
    g(27,0,{flag:2,plat:[[7,108,3],[17,108,3]],coin:[[7.2,140,3],[17.2,140,3],[11,40,4]],car:[13,22],box:[[4,'heart'],[23,'coins']],decor:[['amr_tower1',5],['amr_well',10.6],['amr_tower2',14.6],['amr_hay',20],['ibb_corn',24.6]]});
    gap(3,{coin:arc});
    g(10,1,{box:[[3,'heart']],sold:[7],coin:[[2,40,4]],decor:[['amr_wall',5]]});
    g(28,0,{...end,decor:[['amr_tower1',6],['ibb_corn',10],['amr_hay',12.4],['amr_wall',17],['amr_tower2',22.4],['ibb_grass',25]]});
  }),
  // حجة: the fortress on its peak, by night: rope bridges that fall behind the hero, cannons, and vipers. The monster is the giant snake.
  6:make({monster:'snake',theme:{sky:'sky',far:'blank',mid:'blank',layers:['haj_l0','haj_l1','haj_l2','haj_l3'],glow:0x7484c4,mist:'haj_mist',ground:'haj_ground',fill:'haj_fill',plat:'haj_plat',cliff:'haj_cliff'}},(g,gap)=>{
    g(17,0,{coin:[[4,40,4]],box:[[8,'coins'],[9,'coins']],viper:[13],decor:[['haj_tower1',3.2],['haj_lamp',6.4],['haj_corn',9.6],['haj_tree1',13]]});
    gap(10,{bridge:1,coin:[[1,60,9]]});
    g(15,0,{flag:1.5,cannon:[[11,2600]],box:[[5,'heart']],coin:[[7,40,3]],decor:[['haj_lamp',3.4],['haj_wall',8],['haj_bush',13]]});
    g(12,1,{sold:[8],plat:[[3,108,3]],coin:[[3.3,140,3]],decor:[['haj_coffee',2],['haj_tower2',6],['haj_grass',9.6]]});
    gap(12,{bridge:1,bird:[7],coin:[[1,60,11]]});
    g(12,1,{flag:1.5,viper:[7],box:[[4,'heart']],decor:[['haj_lamp',3],['haj_tower1',6.4],['haj_corn',9.6]]});
    g(12,5,{rope:1,cannon:[[10,2500]],box:[[4,'coins']],coin:[[5,40,3]],decor:[['haj_bush',2.6],['haj_wall',6.6]]});
    gap(10,{bridge:1,coin:[[1,60,9]]});
    g(14,5,{flag:1.5,sold:[11],plat:[[5,108,3]],coin:[[5.3,140,3]],box:[[3,'heart']],decor:[['haj_tower2',4.6],['haj_lamp',7.6],['haj_coffee',9.8],['haj_grass',12.4]]});
    g(11,3,{viper:[6],coin:[[2,40,4]],decor:[['haj_tree1',3],['haj_lamp',7.4]]});
    gap(3,{coin:arc});
    g(12,1,{box:[[4,'coins'],[5,'coffee']],viper:[8],decor:[['haj_corn',2],['haj_tower1',6.6],['haj_bush',10]]});
    gap(14,{bridge:1,bird:[8],coin:[[1,60,13]]});
    g(14,1,{flag:1.5,cannon:[[9,2400]],box:[[4,'heart']],decor:[['haj_lamp',3],['haj_wall',7.4],['haj_corn',11.6]]});
    g(12,0,{viper:[4,8],coin:[[2,40,4]],decor:[['haj_tower2',3],['haj_coffee',6.6],['haj_lamp',9.6]]});
    gap(5,{bridge:1,coin:[[1,60,3]]}); g(6,0,{flag:1,coin:[[2,40,3]],decor:[['haj_lamp',3.4]]}); gap(5,{bridge:1,coin:[[1,60,3]]}); g(7,0,{box:[[3,'coins']],decor:[['haj_grass',2],['haj_bush',5]]}); gap(8,{bridge:1,coin:[[1,60,7]]});
    g(17,0,{flag:1.5,cannon:[[14,2600]],viper:[9],box:[[4,'heart'],[6,'coins']],decor:[['haj_tower1',4.6],['haj_tree1',8.6],['haj_lamp',11]]});
    g(28,0,{...end,decor:[['haj_tower2',5.6],['haj_lamp',9.6],['haj_corn',12.4],['haj_wall',17],['haj_lamp',20.6],['haj_tower1',23.6]]});
  }),
  // صنعاء: the capital, the longest and hardest road: over the roofs of the old city towards the grand mosque, in sun, wind, rain and lightning, with every weapon met before. The monster is Mash; then the prison is opened.
  7:make({monster:'mash',prison:true,weather:[[0,'sun'],[58,'cloud'],[92,'rain'],[172,'storm'],[232,'sun'],[262,'cloud'],[296,'rain'],[330,'storm'],[364,'rain']],
    theme:{sky:'sky',far:'blank',mid:'blank',layers:['san_l0','san_l1','san_l2'],skies:['san_sky1','san_sky2'],landmark:'san_mosque',rug:'san_rug',ground:'san_ground',fill:'san_fill',plat:'san_plat',cliff:'san_cliff'}},(g,gap)=>{
    // sunshine: through Bab al-Yemen
    g(20,0,{coin:[[4,40,4]],box:[[9,'coins'],[10,'coins']],sold:[13],drone:[17],decor:[['san_gate',5.2],['san_lamp',9.4],['san_stall',13],['palm',17.4]]});
    gap(3,{coin:arc});
    g(14,1,{sold:[10],snipe:[[6,'san_house2']],box:[[3,'coins']],coin:[[7,40,3]],decor:[['san_lamp',2.4],['san_house2',6],['palm',11.6]]});
    g(12,3,{viper:[7],coin:[[2,40,4]],decor:[['san_house3',4],['san_stall',9]]});
    gap(7,{blink:[[1,0],[4,-1100]],coin:[[1,60,6]]});
    // the wind rises
    g(10,3,{flag:1.5,box:[[4,'heart']],sold:[8],decor:[['san_house1',5.4],['san_lamp',8.4]]});
    g(24,0,{wind:[[4,30,-130,1900,1900]],car:[13],plat:[[5,108,3],[15,108,3]],coin:[[5.3,140,3],[15.3,140,3]],box:[[21,'heart']],decor:[['san_stall',3],['san_house2',9.6],['palm',13],['san_lamp',18.6]]});
    gap(4,{coin:arc});
    // rain on the roofs
    g(14,0,{flag:1.5,cannon:[[9,2400]],sold:[7],box:[[4,'coins']],spring:1,decor:[['san_house3',4.6],['san_lamp',7]]});
    gap(1,{coin:[[-.6,200,1],[-.6,250,1]]});
    g(11,4,{snipe:[[6.4,'san_house3']],sold:[8],coin:[[2,40,4]],decor:[['san_house3',6.4],['palm',9.4]]});
    gap(10,{bridge:1,bird:[6],coin:[[1,60,9]]});
    g(12,4,{flag:1.5,drone:[7],box:[[4,'heart'],[5,'coffee']],decor:[['san_lamp',3],['san_house1',7.4]]});
    g(13,8,{rope:1,snipe:[[7,'san_house2']],sold:[10],coin:[[3,40,3]],decor:[['san_lamp',2.6],['san_house2',7]]});
    gap(7,{blink:[[1,0],[4,-1100]],coin:[[1,60,6]]});
    g(11,8,{viper:[6],drone:[8],coin:[[2,40,4]],decor:[['san_house3',4],['san_stall',8]]});
    g(11,5,{flag:1.5,cannon:[[9,2300]],box:[[4,'heart']],decor:[['san_lamp',3],['san_house2',6.4]]});
    // the storm: lightning
    g(28,1,{car:[13],sold:[24],plat:[[6,108,3],[15,108,3]],coin:[[6.3,140,3],[15.3,140,3]],box:[[10,'coins'],[20,'coins']],snipe:[[18.6,'san_house3']],decor:[['san_house1',4],['san_stall',10],['san_lamp',14.6],['san_house3',18.6],['palm',25]]});
    gap(8,{crumble:steps,coin:[[1,70,7]]});
    g(13,1,{flag:1.5,box:[[4,'heart']],viper:[8],decor:[['san_lamp',2.8],['san_house2',6.6],['palm',11]]});
    g(14,0,{drone:[5,10],sold:[11],coin:[[2,40,4]],decor:[['san_house1',4.4],['san_stall',9]]});
    // the sun breaks through
    gap(14,{bridge:1,bird:[5,10],coin:[[1,60,13]]});
    g(20,0,{flag:1.5,gate:[[15,6.6,108]],plat:[[4,108,3]],coin:[[4.3,140,3]],sold:[10,18],box:[[17,'coins']],decor:[['san_lamp',3],['san_house2',10.6],['palm',18.4]]});
    g(9,2,{viper:[5],coin:[[2,40,4]],decor:[['san_stall',5]]});
    gap(7,{mover:[[.6,30,3,3.3,0,4800]],coin:[[1,90,6]]});
    g(13,2,{flag:1.5,snipe:[[6.4,'san_house3']],sold:[10],box:[[4,'coins']],decor:[['san_lamp',3],['san_house3',6.4],['palm',11.4]]});
    // wind and rain together
    g(31,0,{wind:[[4,28,-135,1900,2000]],car:[11,23],plat:[[5,108,3],[16,108,3]],coin:[[5.3,140,3],[16.3,140,3]],box:[[13,'heart'],[27,'coins']],decor:[['san_house1',3.6],['san_lamp',8.6],['san_stall',13.4],['san_house2',19.4],['palm',25],['san_lamp',28]]});
    gap(3,{coin:arc});
    g(13,1,{flag:1.5,cannon:[[10,2200]],box:[[4,'heart'],[5,'coffee']],viper:[7],decor:[['san_house3',4],['san_lamp',7.4]]});
    // the last storm
    gap(5,{bridge:1,coin:[[1,60,3]]}); g(7,1,{drone:[4],decor:[['san_lamp',3.4]]}); gap(8,{bridge:1,bird:[4],coin:[[1,60,7]]});
    g(18,0,{flag:1.5,snipe:[[6,'san_house2'],[13,'san_house1']],sold:[10],box:[[4,'heart'],[9,'coins']],decor:[['san_house2',6],['san_lamp',9.4],['san_house1',13]]});
    g(28,0,{...end,decor:[['san_house3',5],['san_stall',10],['san_lamp',13],['san_lamp',26]]});
  }),
  // صعدة: everything together
  8:make({gap:'water'},(g,gap)=>{
    g(14,0,{coin:[[4,40,3]],box:[[7,'heart'],[8,'coins']],sold:[11]});
    gap(10,{bridge:1,coin:[[1,60,9]]});
    g(15,0,{cannon:[[7,2400]],sold:[12]});
    g(14,1,{flag:2,rocks:[[4,13,1300]],crab:[9],coin:[[3,40,8]]});
    g(21,0,{plat:[[3,108,3]],coin:[[3.3,150,2]],gate:[[12,4.5,108]],sold:[8],box:[[15,'coins']],spring:1});
    gap(1);
    g(10,4,{flag:1.5,sold:[7]});
    gap(7,{blink:[[1,0],[4,-1100]],coin:[[1,60,6]]});
    g(9,4,{box:[[3,'heart']],crab:[6]});
    g(12,8,{rope:1,sold:[6],wind:[[7,20,-130,1800,2200]]});
    gap(3,{coin:arc});
    g(11,8,{flag:4,box:[[6,'coins']],bird:[8]});
    g(8,4,{crab:[4],coin:[[2,40,4]]});
    g(10,0,{box:[[3,'coffee']],sold:[6]});
    gap(16,{boat:140,fish:[[5.5,150,2600],[10.5,150,3000]],coin:[[2,110,12]]});
    g(14,0,{flag:2,fog:[[2,36]],box:[[5,'heart']],crab:[8],sold:[12]});
    gap(3,{coin:arc});
    g(10,1,{sold:[7],coin:[[2,40,3]]});
    gap(8,{crumble:steps,coin:[[1,70,7]]});
    g(13,1,{flag:2,box:[[5,'heart']],cannon:[[10,2300]]});
    gap(12,{bridge:1,bird:[7],coin:[[1,60,11]]});
    g(9,1,{crab:[5]});
    g(11,5,{rope:1,flag:2,sold:[8],coin:[[3,40,3]]});
    gap(4,{wind:[[-6,6,130,2600,1400]],coin:arc});
    g(9,3,{crab:[5]});
    g(11,0,{rocks:[[1,10,1200]],sold:[7]});
    g(28,0,end);
  }),
};
// finished stages: open to everyone, in order
for(const n of[2,3,4,5,6,7]){const s=DRAFTS[n];delete DRAFTS[n];delete s.finish;STAGES.push(s)}
})();
