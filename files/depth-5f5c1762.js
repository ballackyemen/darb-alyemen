'use strict';
// Turns one full city picture into a living scene: layers that slide at different speeds with the fighter, drifting clouds and their shadows,
// distant birds, falling leaves, and plants that sway in the wind and rustle when he runs through them.
const DEPTH={
  speed:[.05,.12,.23,.38],   // how fast each layer follows the fighter, far to near (1 = as fast as the ground)
  lift:[2,5,9,14],           // how far each layer dips when he jumps, in pixels
  tone:['#ffffff','#fcfaf4','#f3f3ea','#e6e9e2'], // nearer layers are a little deeper in colour, so he stands out
  climb:[0,.05,.11,.19],     // how far each drawn layer sinks away as he climbs above it
  make(s,th){
    const cuts=(OWN.cuts||{})[artCity]||(OWN.cuts||{})[0],drawn=th.layers&&!['sky','far','mid'].some(own)&&th.layers; // drawn = a city whose layers are separate pictures already, at half size
    if(!drawn&&(!cuts||!own('sky')))return null;
    const src=img(s,drawn?drawn[0]:'sky'),size=drawn?2:1,w=drawn?1280:src.width*size,h=src.height,all=drawn||[null,...cuts],n=all.length,at=i=>n===1?0:Math.round(i*3/(n-1)),d={w,x:0,dip:0,layers:[],mists:[]};
    all.forEach((cut,i)=>{
      const key=drawn?cut:`depth${artCity}_${i}`,z=at(i);
      if(!drawn&&!s.textures.exists(key)){
        const t=s.textures.createCanvas(key,w,h),c=t.getContext(),q=cut?w/cut.length:0;
        const shape=up=>{c.beginPath();c.moveTo(0,h);cut.forEach((y,j)=>{c.lineTo(j*q,y-up);c.lineTo((j+1)*q,y-up)});c.lineTo(w,h);c.closePath()};
        if(cut){for(const[up,a]of[[7,.1],[4,.16],[2,.25]]){c.fillStyle=`rgba(18,24,20,${a})`;shape(up);c.fill()}c.save();shape(0);c.clip()} // soft shadow on the layer behind
        c.drawImage(src,0,0);c.globalCompositeOperation='multiply';c.fillStyle=DEPTH.tone[z];c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';if(cut)c.restore();
        t.refresh();
      }
      // every second copy is mirrored, so the picture carries on without a visible join
      d.layers.push({f:DEPTH.speed[z],lift:DEPTH.lift[z],climb:drawn?DEPTH.climb[z]:0,im:[0,1,2].map(()=>s.add.image(0,-16,key).setOrigin(0).setScale(drawn?w/img(s,key).width:1).setScrollFactor(0).setDepth(-10+i*.5))});
    });
    s.skyPic.setVisible(false);if(th.glow||th.skies)for(const c of s.clouds||[])c.setVisible(false); // a sunset picture has clouds of its own
    if(!s.textures.exists('softshade')){const t=s.textures.createCanvas('softshade',256,96),c=t.getContext();for(const[x,y,r]of[[80,50,44],[128,44,42],[178,52,42]]){const g=c.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,'rgba(10,24,30,.3)');g.addColorStop(1,'rgba(10,24,30,0)');c.fillStyle=g;c.fillRect(0,0,256,96)}t.refresh()}
    const im=(k,z)=>s.add.image(0,0,k).setScrollFactor(0).setDepth(z);
    d.clouds=[[60,34,'cloud1',.95],[470,22,'cloud2',.9],[820,46,'cloud2',.9]].map(([x,y,k,a])=>({x,y,f:.08,v:9,p:im(k,-9.8).setAlpha(a).setTint(th.glow||0xffffff)}));
    if(drawn&&th.mist)d.mists=[[80,268,.16,11,-9.25,.09],[760,292,.16,8,-9.25,.09],[400,330,.3,17,-8.75,.15],[1150,318,.3,14,-8.75,.15]].map(([x,y,f,v,z,climb])=>({x,y,f,v,climb,p:im(th.mist,z).setScale(2).setAlpha(.88)}));
    if(drawn&&th.sea){ // glints that come and go on the water, sailing boats that pass and rock, and gulls instead of leaves
      d.glints=Array.from({length:46},(_,i)=>{const k=Math.pow((i+.5)/46,1.3);return{x:(i*397)%(W+80),y:222+k*158,f:.05+k*.06,o:i*1.7,p:s.add.rectangle(0,0,8+k*30,k>.35?3:2,i%3?0xd8f8f2:0xffffff).setScrollFactor(0).setDepth(-9.9)}});
      d.ships=[['hud_dhow2',120,238,.07,7],['hud_dhow2',820,246,.075,-5],['hud_dhow1',520,276,.1,12]].map(([k,x,y,f,v])=>({x,y,f,v,p:im(k,-9.6+y/1e4).setOrigin(.5,1).setFlipX(v<0)}));
    }
    if(th.skies){ // the same clouds in sunshine and before a storm: the weather (challenges.js) fades from one to the other
      d.skies=th.skies.map((k,j)=>[0,1,2,3].map(()=>s.add.image(0,0,k).setOrigin(0).setScale(2).setScrollFactor(0).setDepth(-10.3+j*.1).setAlpha(j?0:1)));for(const c of d.clouds)c.p.setVisible(false)}
    if(th.landmark){s.textures.get(th.landmark).setFilter(Phaser.Textures.FilterMode.LINEAR);d.mark=im(th.landmark,-9.75).setOrigin(.5,1)}
    d.shades=[[100,190,2.2],[620,270,2.8]].map(([x,y,k])=>({x,y,f:.2,v:16,p:im('softshade',-7.5).setScale(k,k*.6)}));
    d.flock=[[0,0],[-16,7],[-15,-8],[-31,13],[-30,-14]].map(([x,y],i)=>({x,y,i,g:s.add.graphics().setScrollFactor(0).setDepth(-9.7)}));d.fly=-120;
    d.leaves=th.leaves&&scene===s?Array.from({length:12},(_,i)=>({x:Math.random()*W,y:Math.random()*BASE,v:.6+Math.random()*.8,o:i*2,p:s.add.rectangle(0,0,6,4,[0x8fcf48,0xd9c24a,0x5aa836][i%3]).setScrollFactor(0).setDepth(1.5)})):[];
    return d;
  },
  move(s,d,x,dt){
    const t=s.time.now*.001,play=scene===s&&s.hero?.body,wrap=(v,a,b)=>a+(((v-a)%(b-a))+(b-a))%(b-a);
    const up=play?Math.max(0,Math.min(1,(s.top(s.hero.x)>H?0:s.top(s.hero.x)-s.hero.body.bottom)/170)):0;d.dip+=(up-d.dip)*Math.min(1,dt/160);
    const high=play?Math.max(0,-s.cameras.main.scrollY):0;for(const c of d.mists)c.p.setPosition(Math.round(wrap(c.x+c.v*t-x*c.f,-330,W+330)),Math.round(c.y+high*c.climb));
    for(const l of d.layers){const o=x*l.f,first=Math.floor(o/d.w),y=-16+Math.round(d.dip*l.lift+high*l.climb);l.im.forEach((p,i)=>p.setPosition(Math.round((first+i)*d.w-o),y).setFlipX(!!((first+i)&1)))}
    for(const row of d.skies||[]){const w=608,o=x*.03+t*5,first=Math.floor(o/w);row.forEach((p,i)=>p.setPosition(Math.round((first+i)*w-o),-2).setFlipX(!!((first+i)&1)))}
    if(d.mark){ // the landmark stands in the middle of the view and grows as he comes nearer; the last fight is right in front of it
      const go=play?Math.max(0,Math.min(1,x/Math.max(1,WORLD-W))):.75;d.mark.setScale(.66+.34*go).setPosition(W/2+(1-go)*W*.1,Math.round(370+high*.06+d.dip*3))}
    for(const c of d.clouds)c.p.setPosition(Math.round(wrap(c.x+c.v*t-x*c.f,-90,W+90)),c.y);
    for(const g of d.glints||[])g.p.setPosition(Math.round(wrap(g.x-x*g.f+Math.sin(t*.5+g.o)*9,-40,W+40)),g.y+Math.round(high*.02)).setAlpha(Math.max(0,Math.sin(t*1.5+g.o))*.9);
    for(const c of d.ships||[])c.p.setPosition(Math.round(wrap(c.x+c.v*t-x*c.f,-70,W+70)),c.y+Math.round(Math.sin(t*1.3+c.x)*1.5+high*.03)).setAngle(Math.sin(t*1.1+c.x)*2);
    for(const c of d.shades)c.p.setPosition(Math.round(wrap(c.x+c.v*t-x*c.f,-330,W+330)),c.y);
    d.fly+=dt*.034;if(d.fly>W+500)d.fly=-160-Math.random()*300;
    for(const b of d.flock){const bx=Math.round(d.fly+b.x),by=Math.round(64+b.y+Math.sin(t+b.i)*4),k=Math.sin(t*7+b.i*1.3)>0?-3:2;b.g.clear().fillStyle(0x3a2c38,.85).fillRect(bx-1,by,3,2).fillRect(bx-5,by+k/2,4,2).fillRect(bx+2,by+k/2,4,2).fillRect(bx-7,by+k,3,2).fillRect(bx+5,by+k,3,2)}
    const dx=x-(d.last??x);d.last=x;
    for(const l of d.leaves){l.x-=(26*l.v+18*Math.sin(t+l.o))*dt/1000+dx*.8;l.y+=(20*l.v+14*Math.sin(t*1.7+l.o))*dt/1000;if(l.y>BASE)l.y=-10;l.x=wrap(l.x,-20,W+20);l.p.setPosition(Math.round(l.x),Math.round(l.y)).setAngle(Math.round(Math.sin(t*2+l.o)*3)*30)}
  },
  plant(s,k,pic){if(!/palm|aloe|grass|tree|bush|coffee|corn|banana/.test(k))return;const tall=pic.height>95;(s.plants??=[]).push({pic,tall,leafy:!/grass|aloe/.test(k),a:0,v:0,wait:0})},
  sway(s,dt){
    const b=s.hero.body,k=Math.min(dt,34)/1000;
    for(const p of s.plants||[]){
      const x=p.pic.x;if(Math.abs(x-s.cameras.main.scrollX-W/2)>W/2+90)continue;
      const near=Math.abs(b.center.x-x)<(p.tall?20:30)&&Math.abs(b.bottom-p.pic.y)<70,go=Math.abs(b.velocity.x)>90;p.wait-=dt;
      if(near&&go){p.v+=Math.sign(b.velocity.x)*(p.tall?26:150)*k*5;if(p.leafy&&p.wait<=0){p.wait=700;s.burst(x,p.pic.y-p.pic.height*(p.tall?.6:.5),0x8fcf48,p.tall?4:6)}}
      p.v+=(-p.a*70-p.v*4.5)*k;p.a=Math.max(-16,Math.min(16,p.a+p.v*k));
      p.pic.setAngle(p.a+Math.sin(s.now*.0017+x*.013)*(p.tall?.7:2)); // a light breeze, passing from one plant to the next
    }
  }
};
