'use strict';
// After the monster falls: the freed family runs out from behind the rock, jumps for joy and throws flowers while the flag of Yemen goes up.
const PARTY={
  ms:7500,          // how long it lasts before the results show
  skipAfter:1500,   // from then on a tap or a key goes straight to the results
  // who, place in the arena, when they set off, how high and how fast they jump; every one has a second, happier pose except the brother
  who:[['fam_little',268,350,46,430],['fam_father',352,0,12,520],['fam_sister',438,180,52,500],['fam_brother',522,520,24,460]],
  pole:572,tall:252,
  start(st,done){
    const p=st.party={t:0,next:900,flowers:[],petals:[],who:[],top:false};Snd.play('win');Snd.music(true);say(X.family,X.familyThanks,2700);
    PARTY.who.forEach(([k,x,wait,h,ms],i)=>p.who.push({k,to:ARENA+x,wait,h,ms,x:WORLD-70,at:i*130,pic:st.add.image(WORLD-70,BASE+3,k==='fam_brother'?k:k+0).setOrigin(.5,1).setDepth(.9).setVisible(false)}));
    const x=ARENA+PARTY.pole;p.pole=[st.add.rectangle(x,BASE+2,8,0,0x2a1620),st.add.rectangle(x,BASE+2,4,0,0xe0c48a),st.add.circle(x,BASE,6,0xffd24a).setStrokeStyle(2,0x2a1620)];
    p.pole.forEach((q,i)=>{q.setDepth(2);if(i<2)q.setOrigin(.5,1)});p.flag=st.add.image(x+4,0,'yemen0').setOrigin(0,0).setDepth(2.1).setVisible(false);
    const skip=e=>{if(!e.repeat&&p.t>PARTY.skipAfter)end()},end=p.end=()=>{if(p.done)return;p.done=true;removeEventListener('keydown',skip);removeEventListener('pointerdown',skip);if(scene===st)done()};
    addEventListener('keydown',skip);addEventListener('pointerdown',skip);
  },
  flower(st,p,x,y,vx,vy){p.flowers.push({x,y,vx,vy,spin:(Math.random()-.5)*.6,pic:st.add.image(x,y,'flower'+Math.floor(Math.random()*4)).setScale(1.5).setDepth(5)});if(p.flowers.length>60){const f=p.flowers.shift();f.pic.destroy()}},
  update(st,dt){
    const p=st.party,b=st.hero.body,s=dt/1000;p.t+=dt;
    // the fighter walks to his place, turns to them and jumps along
    const go=ARENA+165-st.hero.x,still=b.blocked.down||b.touching.down;
    if(!p.there){st.walk=Math.abs(go)>12?Math.sign(go):0;if(!st.walk||p.t>4000){st.walk=0;p.there=true;st.facing=1}}
    else if(still&&p.t>(p.hop||0)){b.setVelocityY(-400);p.hop=p.t+900+Math.random()*500}
    // the family
    for(const f of p.who){
      const t=p.t-f.wait;if(t<0)continue;f.pic.setVisible(true);const far=f.x-f.to;
      if(far>0){f.x=Math.max(f.to,f.x-250*s);if(f.x<WORLD-150)f.pic.setDepth(f.k==='fam_little'||f.k==='fam_sister'?3.2:3)}
      const run=far>0,ms=run?300:f.ms,c=((p.t+f.at)%ms)/ms,up=Math.sin(Math.PI*c),y=(run?14:f.h)*up,happy=f.k==='fam_father'?!run&&c<.5:up>.35;
      if(f.k!=='fam_brother')f.pic.setTexture(f.k+(happy?1:0));
      f.pic.setPosition(Math.round(f.x),Math.round(BASE+3-y));
      if(!run&&c<(f.c??1)&&f.h>20)st.burst(f.x,BASE,0xf2d592,3);f.c=c;
    }
    // flowers from their hands, landing around the fighter, and petals from the sky
    if(p.t>p.next){p.next=p.t+(p.done?420:130);const f=p.who[Math.floor(Math.random()*4)];if(f.x===f.to)PARTY.flower(st,p,f.x+(Math.random()-.5)*36,f.pic.y-f.pic.height*.85,-210+Math.random()*290,-(300+Math.random()*170))}
    for(const f of p.flowers){if(f.down)continue;f.vy+=640*s;f.x+=f.vx*s;f.y+=f.vy*s;if(f.y>=BASE-4&&f.vy>0){f.y=BASE-4;f.down=true;f.pic.setDepth(2.5)}f.pic.setPosition(Math.round(f.x),Math.round(f.y)).rotation+=f.down?0:f.spin}
    if(p.t>700&&p.petals.length<34)p.petals.push({x:Math.random()*W,y:-10,o:Math.random()*6,v:55+Math.random()*50,pic:st.add.rectangle(0,0,6,4,[0xe8405c,0xfff4ec,0xf59ac0,0xffc94a][p.petals.length%4]).setScrollFactor(0).setDepth(6)});
    for(const q of p.petals){q.y+=q.v*s;if(q.y>BASE+6){q.y=-10;q.x=Math.random()*W}q.pic.setPosition(Math.round(q.x+Math.sin(p.t*.002+q.o)*22),Math.round(q.y)).setAngle(Math.round(Math.sin(p.t*.004+q.o)*3)*30)}
    // the pole rises, then the flag climbs it
    const h=Math.round(PARTY.tall*Phaser.Math.Clamp((p.t-900)/500,0,1)),k=Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp((p.t-2100)/1900,0,1));
    p.pole[0].setSize(8,h).setOrigin(.5,1);p.pole[1].setSize(4,h).setOrigin(.5,1);p.pole[2].setPosition(ARENA+PARTY.pole,BASE-h).setVisible(h>0);
    if(p.t>1700)p.flag.setVisible(true).setTexture('yemen'+Math.floor(p.t/110)%6).setY(Math.round(BASE-100-k*(PARTY.tall-106)));
    if(k===1&&!p.top){p.top=true;Snd.play('win');for(const d of[20,70,120])st.burst(ARENA+PARTY.pole+d,BASE-PARTY.tall+50,0xffe679,16)}
    if(p.t>PARTY.ms)p.end();
  }
};
