// Stage 1: Al Bayda, dry highlands. Horizontal units are 48px tiles; ground height h is in tiles above the base.
window.STAGES=[{
  tiles:214,monster:'crab',gap:'pit',
  theme:{sky:'sky',far:'far1',mid:'mid1',ground:'ground',fill:'fill',plat:'plat',cliff:'cliff'},
  // [from, to, height]; anything not listed is sea
  ground:[[0,28,0],[31,42,0],[42,47,1],[47,51,2],[51,56,0],[59,64,0],[67,80,0],[80,84,1],[84,93,0],[97,112,0],[112,116,1],[116,121,2],[121,127,0],[130,140,1],[140,151,0],[155,159,1],[162,214,0]],
  // [x, top in px, width in tiles] - can be jumped through from below
  platforms:[[21,276,4],[34,276,3],[37,170,3],[64.3,320,2.4],[70,276,4],[75,170,3],[93.2,300,3.6],[103,276,4],[107,170,3],[143,276,3],[146,170,4],[151.8,300,2.4],[174,276,4],[200,276,3]],
  // [x, contents]
  boxes:[[10,'coins'],[11,'heart'],[18,'coins'],[32,'coins'],[53,'coffee'],[61,'coins'],[73,'coins'],[87,'coins'],[88,'heart'],[100,'coins'],[124,'coffee'],[134,'coins'],[135,'coins'],[142,'heart'],[169,'coins'],[170,'coffee'],[180,'coins'],[181,'heart']],
  // [first x, height above base in px, count] or arcs over gaps with 'arc'
  coins:[[6,40,4],[13,40,3],[21.5,140,4],[27.6,90,5,'arc'],[34.3,140,3],[37.3,246,3],[43,90,4],[47.6,140,3],[55.6,90,5,'arc'],[64.6,110,2],[70.5,140,4],[75.3,246,3],[81,90,3],[89,40,3],[93.7,130,3],[103.5,140,4],[107.3,246,3],[117,140,4],[126.6,90,5,'arc'],[131,90,3],[137,90,3],[146.3,246,4],[152.2,130,2],[156,90,3],[165,40,4],[174.4,140,4],[184,40,5]],
  crabs:[14,24,39,54,72,78,91,105,110,137,146,157,178],
  soldiers:[26,45,62,86,102,119,125,139,149,172,187],
  checkpoints:[98.5,164],
  decor:[['tower1',3],['grass',5],['aloe',8],['sign',1.6],['grass',12],['tower2',16],['rock',20],['palm',26],['grass',33],['tower1',37],['aloe',44],['grass',49],['palm',52],['tower2',61],['grass',68],['house2',69],['palm',74],['house1',77],['aloe',82],['tower2',87],['grass',91],['tower1',101],['rock',106],['aloe',110],['grass',118],['tower2',118],['palm',123],['grass',132],['tower1',136],['aloe',142],['tower2',148],['aloe',157],['palm',163],['house1',167],['palm',171],['house2',173],['house1',179],['tower2',184],['palm',188],['rock',192],['grass',198],['grass',207]]
}];
