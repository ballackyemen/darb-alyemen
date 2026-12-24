// City challenges. A stage switches one on by listing it (see stages3to9.js); positions x are in tiles, y in px.
// create() places things, hero() runs while the hero moves, update() runs every frame.
(()=>{
const TILE=48,FLOOR=384;
const box=(x,feet,w,h)=>new Phaser.Geom.Rectangle(x-w/2,feet-h,w,h);
const hero_stay=st=>st.hero.body.setVelocity(0,-120); // a fish never throws the hero off a boat
const seen=(st,x,pad=60)=>x>st.cameras.main.scrollX-pad&&x<st.cameras.main.scrollX+W+pad;
window.CHALLENGES={
  // ropes: [x, top, bottom] - hold jump to climb, let go to slide down, down to slide faster
  ropes:{
    create(st,list){st.ropes=list.map(([x,t,b])=>{for(let y=t;y<b;y+=48){const p=st.add.image(x*TILE,y,'rope').setOrigin(.5,0).setDepth(2.5);if(y+48>b)p.setCrop(0,0,12,b-y)}return{x:x*TILE,t,b}})},
    hero(st,dt,b,free,dir){
      st.climbing=false;b.setAllowGravity(true);const g=b.blocked.down||b.touching.down,r=free&&st.ropes.find(r=>Math.abs(st.hero.x-r.x)<22&&b.bottom>r.t+6&&b.y<r.b);
      if(!r||(g&&!keys.jump)){st.rope=null;return}
      if(st.rope!==r){if(!keys.jump||b.velocity.y<-330)return;st.rope=r}
      st.jumping=false;st.coyote=st.buffer=-999;
      if(keys.jump&&b.bottom<=r.t+14){b.setVelocityY(-430);st.rope=null;return} // hop over the top
      st.climbing=true;b.setAllowGravity(false).setVelocityY(keys.jump?-185:keys.down?240:75);if(!dir)b.setVelocityX((r.x-st.hero.x)*8);
    }},

  // wind: [from, to, push, ms blowing, ms calm] - minus pushes back
  wind:{
    create(st,list){st.winds=list.map(([a,b,push,on,off])=>({a:a*TILE,b:b*TILE,push,on,off}));st.streaks=Array.from({length:22},()=>{const s=st.add.rectangle(0,0,30,2,0xffffff).setOrigin(0).setDepth(5.5).setVisible(false);s.sp=.7+Math.random()*.7;return s})},
    update(st,dt){
      const w=st.winds.find(w=>st.hero.x>w.a&&st.hero.x<w.b),t=w?st.now%(w.on+w.off):0,force=w?(t<w.on?Math.min(1,t/250,(w.on-t)/250):0):0,hint=w&&t>w.on+w.off-500;
      st.push=w?w.push*force:0;st.windNow=w&&(force>0||hint)?1:0;const cam=st.cameras.main;
      for(const s of st.streaks){const show=!!w&&(force>.1||(hint&&s.sp>1.15));if(show&&!s.visible)s.setPosition(cam.scrollX+Math.random()*W,cam.scrollY+60+Math.random()*320);s.setVisible(show).setAlpha(force>.1?.75:.4);if(show){s.x+=Math.sign(w.push)*s.sp*(force>.1?700:260)*dt/1000;if(s.x>cam.scrollX+W+6)s.x=cam.scrollX-30;if(s.x<cam.scrollX-34)s.x=cam.scrollX+W}}
    }},

  // weather: [from, kind] - sun, cloud, rain or storm, changing slowly as he walks on. In a storm lightning strikes marked spots near him. The sun and a rainbow come out when the city is free.
  weather:{
    kinds:{sun:[0,0],cloud:[.55,0],rain:[.8,.65],storm:[1,1]}, // how dark, how much rain
    create(st,list){
      const box=(c,z)=>st.add.rectangle(0,0,W,H,c).setOrigin(0).setScrollFactor(0).setDepth(z).setAlpha(0),w=st.weather={list,dark:0,rain:0,wet:0,next:1500,bolts:[]},first=list.filter(([a])=>st.hero.x>=a*TILE).at(-1)[1];[w.dark,w.rain]=this.kinds[first];
      w.back=box(0x18233f,-7.4);w.front=box(0x22305a,4.55);w.flash=box(0xe8f0ff,5.6);
      if(!st.textures.exists('sunray')){const t=st.textures.createCanvas('sunray',480,480),c=t.getContext();for(const[a,b,v]of[[.12,.24,.5],[.36,.43,.34],[.56,.74,.5],[.9,.98,.3],[1.12,1.3,.42]]){const g=c.createRadialGradient(0,0,20,0,0,470);g.addColorStop(0,`rgba(255,240,190,${v})`);g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,470,a,b);c.closePath();c.fill()}t.refresh();
        const q=st.textures.createCanvas('rainbow',600,310),k=q.getContext();['#ff5a4a','#ff9a3c','#ffe04a','#5ad05a','#4aa0f0','#8a6ae0'].forEach((col,i)=>{k.strokeStyle=col;k.lineWidth=9;k.beginPath();k.arc(300,310,292-i*9,Math.PI,0);k.stroke()});q.refresh()}
      w.rays=st.add.image(0,0,'sunray').setOrigin(0).setScrollFactor(0).setDepth(-7.3).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);w.bow=st.add.image(W/2,372,'rainbow').setOrigin(.5,1).setScrollFactor(0).setDepth(-9.85).setAlpha(0);
      w.drops=Array.from({length:90},(_,i)=>({x:Math.random()*W,y:Math.random()*H,v:620+Math.random()*320,p:st.add.rectangle(0,0,2,12+i%3*5,0xbcd4f0).setScrollFactor(0).setDepth(i%3?5.4:-7.2).setVisible(false)}));w.pen=st.add.graphics().setDepth(5.5);w.marks=Array.from({length:14}).map(()=>st.add.image(-99,0,'mark').setOrigin(.5,1).setDepth(6).setVisible(false))},
    update(st,dt){
      const w=st.weather,s=dt/1000,kind=st.over?'sun':w.force?w.force:w.list.filter(([a])=>st.hero.x>=a*TILE).at(-1)[1],[dark,rain]=CHALLENGES.weather.kinds[kind],near=(v,to)=>v+Math.max(-s*.5,Math.min(s*.5,to-v)),cam=st.cameras.main;
      w.dark=near(w.dark,dark);w.rain=near(w.rain,rain);w.kind=kind;w.back.setAlpha(w.dark*.4);w.front.setAlpha(w.dark*.17);w.rays.setAlpha(Math.max(0,1-w.dark*1.8)*(.5+.14*Math.sin(st.now*.0008)));w.bow.setAlpha(st.over?Math.min(.5,w.bow.alpha+s*.18):0);
      for(const p of st.scenery?.skies?.[1]||[])p.setAlpha(Math.min(1,w.dark*1.15));st.scenery?.mark?.setTint(Phaser.Display.Color.GetColor(255-w.dark*70,255-w.dark*58,255-w.dark*28));
      const slant=(st.push||0)*1.5-60,n=w.drops.length*w.rain,dx=cam.scrollX-(w.cam??cam.scrollX);w.cam=cam.scrollX;Snd.rain?.(w.rain);
      w.drops.forEach((d,i)=>{d.p.setVisible(i<n);if(i>=n)return;d.y+=d.v*s;d.x+=slant*s-dx*.6;if(d.y>H){d.y=-20;d.x=Math.random()*W}d.x=(d.x+W)%W;d.p.setPosition(Math.round(d.x),Math.round(d.y)).setAngle(-Math.atan2(slant,d.v)*57.3).setAlpha(.55)});
      if((w.wet-=dt*w.rain)<0){w.wet=70;const x=cam.scrollX+Math.random()*W,y=st.top(x);if(y<H)st.burst(x,y,0xbcd4f0,2)} // drops on the roofs
      w.flash.setAlpha(Math.max(0,w.flash.alpha-s*1.1));
      if(kind==='storm'&&!st.locked&&!st.bossOn&&!st.dead){if((w.next-=dt)<=0){w.next=1900+Math.random()*900;const x=st.hero.x+st.hero.body.velocity.x*(Math.random()<.6?.75:0)+(Math.random()-.5)*70;if(st.top(x-20)<H&&st.top(x+20)<H)w.bolts.push({x,y:st.top(x),t:900})}}else w.next=Math.max(w.next,900);
      w.pen.clear();w.bolts=w.bolts.filter(b=>{const was=b.t;b.t-=dt;
        if(was>0&&b.t<=0){if(st.now-(w.boom||0)>90){w.boom=st.now;Snd.play('thunder');w.flash.setAlpha(.3);cam.shake(160,.006)}st.burst(b.x,b.y,0xfff2a0,18);if(!b.show)st.hurtBox(b.x-22,b.y-420,44,420);b.path=[];for(let y=b.y,x=b.x;y>cam.scrollY-20;y-=26){b.path.push([x,y]);x=b.x+(Math.random()-.5)*34}}
        if(b.path)for(const[wd,c]of[[9,0x8ab4ff],[4,0xffffff]]){w.pen.lineStyle(wd,c,Math.max(0,1+b.t/220));w.pen.beginPath();b.path.forEach(([x,y],i)=>i?w.pen.lineTo(x,y):w.pen.moveTo(x,y));w.pen.strokePath()}
        return b.t>-220});
      w.marks.forEach((m,i)=>{const b=w.bolts.filter(b=>b.t>0&&!b.show)[i];m.setVisible(!!b&&Math.floor(st.now/70)%2===0);if(b)m.setPosition(b.x,b.y+3)});
    }},

  // fog: [from, to]
  fog:{
    create(st,list){st.fogs=list.map(([a,b])=>[a*TILE,b*TILE]);st.fogPics=[0,1,2,3].map(()=>st.add.image(0,0,'fog').setOrigin(0).setScrollFactor(0).setDepth(4.6).setAlpha(0));st.fogA=0},
    update(st,dt){const on=st.fogs.some(([a,b])=>st.hero.x>a&&st.hero.x<b);st.fogA+=((on?1:0)-st.fogA)*Math.min(1,dt/500);const o=(st.now*.02+st.cameras.main.scrollX*.6)%512;st.fogPics.forEach((p,i)=>p.setX(Math.round(i*512-o)).setAlpha(st.fogA))}},

  // boats: [x, top, width, distance in tiles, speed] - sail when boarded, come back when left
  boats:{
    create(st,list){st.boats=list.map(([x,y,w,d,sp])=>{const z=st.add.rectangle(x*TILE+w*24,y+7,w*TILE,14).setVisible(false);st.physics.add.existing(z);z.body.setAllowGravity(false).setImmovable(true);const c=z.body.checkCollision;c.down=c.left=c.right=false;
      Object.assign(z,{x0:z.x,x1:z.x+d*TILE,y0:z.y,w:w*TILE,sp,rode:-9999,pics:st.board(x*TILE,y,w,'boat')});st.physics.add.collider(st.hero,z,()=>{if(st.hero.body.touching.down)z.rode=st.now});return z})},
    update(st){for(const z of st.boats){const ride=st.now-z.rode<120,back=st.now-z.rode>1600,goal=ride?z.x1:back?z.x0:z.x,d=goal-z.x,y=z.y0+Math.sin(st.now*.003+z.x0)*3;z.body.setVelocity(Math.abs(d)<3?0:Math.sign(d)*z.sp*(back?1.6:1),(y-z.y)*10);for(const p of z.pics)p.setPosition(Math.round(z.x-z.w/2)+p.dx,Math.round(z.y-7))}}},

  // fish: [x, height, ms between jumps]
  fish:{
    create(st,list){st.fishes=list.map(([x,h,ms])=>({x:x*TILE,h,ms,pic:st.add.image(x*TILE,600,'fish').setDepth(1.5)}))},
    update(st,dt,hero,hit){for(const f of st.fishes){const c=st.now%f.ms,t=c/1100,up=t<1,y=up?FLOOR+70-Math.sin(Math.PI*t)*(f.h+70):700;f.pic.setPosition(f.x,y).setAngle(up?(t<.5?-60:60):0);if((up&&t<.035)||(c>f.ms-600&&Math.floor(st.now/90)!==f.b)){f.b=Math.floor(st.now/90);st.burst(f.x,FLOOR+40,0xc9f4f0,3)} // bubbles first
      if(up&&!st.dead&&hit(hero,box(f.x,y+12,30,24))){st.hurt(f.x);if(st.boats?.some(z=>st.now-z.rode<200))hero_stay(st)}}}},

  // rocks: [from, to, ms between] - a mark on the ground shows where the next one lands
  rocks:{
    create(st,list){st.rockZones=list.map(([a,b,ms])=>({a:a*TILE,b:b*TILE,ms,t:600}));st.falling=[]},
    update(st,dt,hero,hit){
      for(const z of st.rockZones){if(st.hero.x<z.a||st.hero.x>z.b||st.dead)continue;z.t-=dt;if(z.t<=0){z.t=z.ms;const x=Phaser.Math.Clamp(st.hero.x+st.hero.body.velocity.x*.55,z.a,z.b),g=st.top(x);if(g<480)st.falling.push({x,g,wait:650,y:st.cameras.main.scrollY-40,mark:st.add.image(x,g+3,'mark').setOrigin(.5,1).setDepth(6),pic:st.add.image(x,-999,'boulder').setDepth(5)})}}
      st.falling=st.falling.filter(r=>{r.wait-=dt;r.mark.setVisible(Math.floor(st.now/70)%2===0);if(r.wait>0)return true;r.y+=760*dt/1000;r.pic.setPosition(r.x,r.y).setAngle(st.now*.3);
        const hurt=!st.dead&&hit(hero,box(r.x,r.y+16,34,32));if(hurt)st.hurt(r.x);if(!hurt&&r.y<r.g-14)return true;st.burst(r.x,r.y,0xa58b86,14);Snd.play('box');r.mark.destroy();r.pic.destroy();return false});
    }},

  // gates: [gate x, lever x, lever height above ground] - touch or shoot the lever
  gates:{
    create(st,list){st.gates=list.map(([x,lx,lh],i)=>{const id='gate'+i,open=run.taken.has(id),g=st.top(x*TILE),pics=[];for(let y=g-48;y>g-480;y-=48)pics.push(st.add.image(x*TILE,y,'gate').setOrigin(0).setDepth(1.6));
      const z=st.zone(x*TILE,g-700,TILE,700,st.solids);z.body.enable=!open;const ly=st.top(lx*TILE)-lh,o={id,open,z,pics,lx:lx*TILE,ly,lever:st.add.image(lx*TILE,ly,open?'lever1':'lever0').setOrigin(.5,1).setDepth(3),k:open?1:0};return o})},
    update(st,dt,hero,hit){for(const g of st.gates){
      if(!g.open){const r=box(g.lx,g.ly,34,40);if(hit(hero,r)||st.shots.some(s=>hit(r,new Phaser.Geom.Rectangle(s.pic.x-10,s.pic.y-4,20,36)))){g.open=true;run.taken.add(g.id);g.lever.setTexture('lever1');Snd.play('box');Snd.play('power');st.burst(g.lx,g.ly-20,0xffe679,14);toast(TEXT.gateOpen,900)}}
      if(g.open&&g.k<1){g.k=Math.min(1,g.k+dt/700);if(g.k>.6)g.z.body.enable=false}
      if(g.k)g.pics.forEach((p,i)=>p.setY(st.top(g.z.x)-48*(i+1)-g.k*400))}}},

  // bridges: [x, top, planks] - every plank drops shortly after it is stepped on
  bridges:{create(st,list){for(const[x,y,n]of list){for(let i=0;i<n;i++)st.addCrumble(x+i,y,1,'plank',330);for(const e of[x,x+n])st.add.image(e*TILE,y+4,'post').setOrigin(.5,1).setDepth(1.8)}}},

  // cannons: [x, height above ground, direction, ms between shots]
  cannons:{
    create(st,list){st.cannons=list.map(([x,h,dir,ms])=>({x:x*TILE,y:st.top(x*TILE)-h,dir,ms,t:ms*.6,pic:st.add.image(x*TILE,st.top(x*TILE)-h+22,'cannon').setOrigin(.5,1).setFlipX(dir>0).setDepth(3)}))},
    update(st,dt){for(const c of st.cannons){if(!seen(st,c.x,30)){continue}c.t-=dt;c.pic.setTint(c.t<420&&Math.floor(st.now/70)%2?0xff9080:0xffffff);if(c.t<=0){c.t=c.ms;Snd.play('eshoot');st.burst(c.x+c.dir*34,c.y,0xd8d2cc,10);st.eshots.push({kind:'shot',vx:c.dir*230,vy:0,pic:st.add.image(c.x+c.dir*34,c.y,'ball').setDepth(5)})}}}},

  // springs: [x, top, width, launch speed]
  springs:{
    create(st,list){st.springs=list.map(([x,y,w,v])=>({x:x*TILE,y,w:w*TILE,v,pics:st.board(x*TILE,y,w,'spring'),t:0}))},
    update(st){const b=st.hero.body;for(const s of st.springs){if(!st.dead&&b.velocity.y>=0&&b.right>s.x&&b.x<s.x+s.w&&b.bottom>=s.y-2&&b.bottom<s.y+26){b.setVelocityY(-s.v);st.jumping=false;st.coyote=st.buffer=-999;s.t=st.now+140;Snd.play('jump');st.burst(st.hero.x,s.y,0xffe679,8)}for(const p of s.pics)p.y=s.y+(st.now<s.t?6:0)}}},

  // blinkers: [x, top, width, ms solid, ms gone, start offset ms]
  blinkers:{
    create(st,list){st.blinkers=list.map(([x,y,w,on,off,ph])=>{const z=st.zone(x*TILE,y,w*TILE,14,st.planks),c=z.body.checkCollision;c.down=c.left=c.right=false;return Object.assign(z,{y0:y,w:w*TILE,msOn:on,msOff:off,ph,pics:st.board(x*TILE,y,w,L.theme.rug||'blink')})})},
    update(st){for(const z of st.blinkers){const t=(st.now+z.ph)%(z.msOn+z.msOff),solid=t<z.msOn,left=z.msOn-t;z.solid=solid;z.left=left;z.body.enable=solid;for(const p of z.pics)p.setAlpha(solid?(left<600&&Math.floor(st.now/80)%2?.45:1):.12)}}},
};
})();
