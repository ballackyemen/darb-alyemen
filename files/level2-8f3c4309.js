// Stage 2: Ibb, green terraced mountains. New here: moving and crumbling platforms, birds.
window.STAGES.push({
  tiles:210,monster:'scorpion',gap:'pit',
  theme:{sky:'sky2',far:'far2',mid:'mid2',ground:'ibb_ground',fill:'ibb_fill',plat:'ibb_plat',cliff:'ibb_cliff',leaves:true},
  ground:[[0,22,0],[22,27,1],[27,31,2],[34,48,0],[55,70,0],[70,74,1],[74,78,2],[78,82,3],[85,95,2],[95,104,0],[113,128,0],[135,150,0],[150,154,1],[154,162,2],[165,210,0]],
  platforms:[[14,276,4],[38,276,4],[43,170,3],[60,276,3],[64,170,4],[89,190,3],[98,276,4],[118,276,4],[123,170,3],[140,276,3],[144,170,4],[172,276,4],[196,276,3]],
  // [x, top, width, travel x (tiles), travel y (px), ms for a round trip]
  movers:[[48.6,330,3,3.3,0,5200],[130,210,3,0,130,4200]],
  // [x, top, width] - fall shortly after being stepped on
  crumbles:[[105.2,330,2],[108,300,2],[110.7,330,1.8],[31.6,300,2]],
  boxes:[[9,'coins'],[10,'coins'],[24,'heart'],[36,'coins'],[45,'coffee'],[58,'coins'],[67,'heart'],[86,'coins'],[87,'coins'],[102,'heart'],[115,'coins'],[126,'coffee'],[137,'coins'],[148,'heart'],[157,'coins'],[170,'coffee'],[178,'heart'],[179,'coins']],
  coins:[[5,40,4],[14.3,140,4],[22.7,90,4],[28,140,3],[31.4,120,3,'arc'],[38.3,140,4],[43.3,246,3],[49.5,110,6],[60.3,140,3],[64.3,246,4],[71,90,3],[75,140,3],[79,190,3],[89.3,226,3],[98.3,140,4],[105.4,110,8],[118.3,140,4],[123.3,246,3],[130.4,230,3],[140.3,140,3],[144.3,246,4],[151,90,3],[155,140,5],[166,40,4],[172.4,140,4],[184,40,4]],
  crabs:[],soldiers:[19,41,57,68,80,93,101,121,139,147,160,176,186],
  birds:[12,40,62,92,117,143,153,168,182],
  checkpoints:[56,85.6,114,166.5],
  // village houses, trees, coffee bushes and sorghum, drawn to match the picture of Ibb
  decor:[['ibb_house1',3.2],['ibb_coffee',6],['ibb_tree1',8.5],['ibb_grass',11],['ibb_bush',14],['ibb_corn',17],['ibb_bush',20],['ibb_coffee',24.5],['ibb_corn',29],['ibb_tree2',36],['ibb_house2',39.5],['ibb_grass',42],['ibb_coffee',45],['ibb_house1',58.5],['ibb_grass',61],['ibb_tree1',63.5],['ibb_corn',67],['ibb_bush',69],['ibb_coffee',72],['ibb_corn',76],['ibb_bush',80],['ibb_tree2',87.5],['ibb_grass',90],['ibb_corn',93],['ibb_coffee',97.5],['ibb_house2',101.3],['ibb_house1',115.5],['ibb_coffee',118.5],['ibb_tree1',121.5],['ibb_grass',124],['ibb_corn',126.5],['ibb_corn',138],['ibb_bush',140.5],['ibb_house2',143],['ibb_tree2',147],['ibb_corn',152],['ibb_coffee',156],['ibb_tree1',159.5],['ibb_bush',167],['ibb_house1',169.8],['ibb_corn',173],['ibb_bush',177],['ibb_house2',180],['ibb_tree1',183.5],['ibb_coffee',187],['ibb_corn',190],['ibb_grass',193],['ibb_tree2',197],['ibb_bush',201]]
});
