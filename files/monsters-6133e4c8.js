// One entry per stage monster. The engine (main.js) handles entrance, damage and defeat;
// each monster only decides how it moves, attacks and is drawn. st = the stage, o = the monster.
(()=>{
const toward=(st,o)=>Math.sign(st.hero.x-o.x)||-1;
function pick(st,o,list,t){o.state=list[o.turn++%list.length];o.t=t;o.shots=0;o.dir=toward(st,o)}
function rest(o,ms){o.state='rest';o.t=ms}
// ---- shared by the two men: walking up, leaping onto the fighter, and their pictures
function man(st,o,k){o.pic=st.add.image(0,0,k+'_j').setOrigin(.5,1).setDepth(4);o.parts=[o.pic];o.mark=st.add.image(0,BASE+3,'mark').setOrigin(.5,1).setDepth(6).setVisible(false)}
function stroll(st,o,dt,rage,lo,hi){ // true while it is busy with walking, leaping or resting
  const C=Phaser.Math.Clamp,d=st.hero.x-o.x;o.walk=false;o.mark.setVisible(false);
  if(o.state==='walk'){o.dir=toward(st,o);if(Math.abs(d)>270){o.walk=true;o.x+=o.dir*(rage?120:85)*dt/1000}return o.t>0}
  if(o.state==='leap'){ // crouches over a mark, flies in an arc and shakes the ground
    if(o.go!==1&&o.go!==2){o.go=1;o.t=520}
    if(o.go===1){if(o.t>220)o.tx=C(st.hero.x,lo,hi);o.dir=o.tx>o.x?1:-1;o.mark.setVisible(Math.floor(st.now/70)%2===0).x=o.tx;if(o.t<=0){o.go=2;o.x0=o.x;o.t=780;Snd.play('jump')}}
    else{const k=C(1-o.t/780,0,1);o.x=o.x0+(o.tx-o.x0)*k;o.feet=BASE+2-4*150*k*(1-k);o.mark.setVisible(Math.floor(st.now/70)%2===0);if(k>=1){o.feet=BASE+2;o.go=0;o.mark.setVisible(false);st.shock(o.x);rest(o,rage?800:1200)}}
    return true}
  if(o.state==='rest'){if(o.t<=0){o.state='walk';o.t=rage?500:1000;o.go=0}return true}
  return false}
function drawMan(st,o,dt,k,shout){
  const down=o.state==='down',air=['wait','drop'].includes(o.state)||(o.state==='leap'&&o.go===2),f=o.flee?'_r'+Math.floor(st.now/95)%2:down||(o.state==='leap'&&o.go===1)||(o.state==='rest'&&o.t>0&&o.shake>st.now)?'_c':air?'_j':shout?'_s':o.walk?'_w'+Math.floor(st.now/125)%4:'_w1';
  const jolt=(down&&!o.flee)||shout?Math.sin(st.now*.09)*(down?3:1.4):0,hop=o.flee?Math.abs(Math.sin(st.now*.0165))*7:0;
  o.pic.setTexture(k+f).setFlipX(o.dir<0).setPosition(Math.round(o.x+jolt),Math.round(o.feet-hop)).setScale(1,!o.walk&&!air&&!o.flee?1+.008*Math.sin(st.now*.005):1);
  if(down)o.mark.setVisible(false)}
window.MONSTERS={
  crab:{hp:40,w:158,h:102,color:0xee6a3c,
    create(st,o){const c=k=>st.add.image(0,0,k).setDepth(4);o.claws=[c('claw').setOrigin(.5,.95).setFlipX(true),c('claw').setOrigin(.5,.95)];o.pic=c('boss0').setOrigin(.5,1);o.parts=[o.pic,...o.claws];o.up=0},
    think(st,o,dt,rage,lo,hi){
      const d=st.hero.x-o.x;o.walk=false;o.raise=0;o.shake=0;
      if(o.state==='walk'){o.walk=true;if(Math.abs(d)>200)o.x+=Math.sign(d)*(rage?95:62)*dt/1000;if(o.t<=0){pick(st,o,rage?['slam','spit','dash']:['slam','spit'],650);if(o.state==='dash')o.t=750}}
      else if(o.state==='slam'){o.raise=1;if(o.t<=0){st.shock(o.x);rest(o,rage?650:1000)}}
      else if(o.state==='spit'){o.shake=1;if(o.t<=0){const f=1.05+o.shots++*.12;st.lob('bubble',o.x,BASE-60,d/f,f);o.t=230;if(o.shots>=(rage?4:3))rest(o,900)}}
      else if(o.state==='dash'){if(o.t>0)o.shake=3;else{o.walk=true;o.x+=o.dir*400*dt/1000;if(o.x<=lo||o.x>=hi){rest(o,1100);st.thud()}}}
      else if(o.state==='rest'&&o.t<=0){o.state='walk';o.t=rage?700:1300}
    },
    draw(st,o,dt){
      o.up+=((o.raise||0)-o.up)*Math.min(1,dt/(o.raise?120:40));
      const px=Math.round(o.x+Math.sin(st.now*.09)*(o.shake||0)*1.5),bob=o.walk?Math.abs(Math.sin(st.now*.012))*3:0;
      o.pic.setPosition(px,o.feet).setTexture(o.state==='down'?'boss_hurt':'boss'+(o.walk?Math.floor(st.now/120)%2:0));
      o.claws.forEach((c,i)=>{const s=i?1:-1;c.setPosition(px+s*92,o.feet-34-bob-o.up*26).setAngle(s*(24-o.up*30)+(o.walk?Math.sin(st.now*.012+i*3)*5:0))});
    }},

  // stings the marked spot, spits venom, and burrows to come up under the player
  scorpion:{hp:65,w:150,h:72,color:0xc98a3c,
    create(st,o){
      const c=(k,d=4)=>st.add.image(0,0,k).setDepth(d);o.tail=Array.from({length:7},(_,i)=>c('tail').setScale(1-i*.06));o.sting=c('sting').setOrigin(.5,.8);o.pic=c('scorp0').setOrigin(.5,1);
      o.mark=st.add.image(0,BASE+3,'mark').setOrigin(.5,1).setDepth(6).setVisible(false);o.parts=[...o.tail,o.sting,o.pic];o.k=0;o.mx=0},
    think(st,o,dt,rage){
      const h=st.hero.x,d=h-o.x,C=Phaser.Math.Clamp;o.walk=false;o.safe=false;
      if(o.state==='walk'){o.walk=true;o.dir=toward(st,o);if(Math.abs(d)>220)o.x+=Math.sign(d)*(rage?110:75)*dt/1000;if(o.t<=0)pick(st,o,['sting','dig','venom'],700)}
      else if(o.state==='sting'){o.dir=toward(st,o);if(o.t>280)o.mx=C(h,o.x-330,o.x+330);o.mark.setVisible(Math.floor(st.now/70)%2===0).x=o.mx;if(o.t<=0){o.state='strike';o.t=110}}
      else if(o.state==='strike'){o.k=1-Math.max(0,o.t)/110;if(o.t<=0){o.k=1;o.mark.setVisible(false);st.thud();st.burst(o.mx,BASE,0xf2d592,16);st.hurtBox(o.mx-30,BASE-74,60,74);o.state='stuck';o.t=rage?450:750}}
      else if(o.state==='stuck'){if(o.t<=0){if(rage&&!o.shots++){o.state='sting';o.t=620}else rest(o,rage?600:900)}}
      else if(o.state==='venom'){if(o.t<=0){const n=o.shots++,f=1.15,off=[0,-120,120,-60,60][n];st.lob('venom',o.x+o.dir*30,BASE-120,(d+off)/f,f);o.t=200;if(o.shots>=(rage?5:3))rest(o,900)}}
      else if(o.state==='dig'){
        if(!o.depth){st.burst(o.x,BASE,0xb98f52,6);o.pic.x+=Math.sin(st.now*.09)*3;if(o.t<=250)o.depth=1}
        else{o.feet=Math.min(BASE+260,o.feet+700*dt/1000);if(o.feet>=BASE+230){o.state='under';o.t=1500;for(const p of o.parts)p.setDepth(1.5)}}}
      else if(o.state==='under'){ // the dust shows where it will come up; it stops moving before it does
        o.safe=true;if(o.t>520)o.x+=C(d,-1,1)*Math.min(Math.abs(d),290*dt/1000);if(st.now-(o.puff||0)>60){o.puff=st.now;st.burst(o.x+(Math.random()-.5)*90,BASE,0xf2d592,o.t<520?9:3)}
        if(o.t<=0){o.state='rise';st.thud()}}
      else if(o.state==='rise'){o.feet=Math.max(BASE+2,o.feet-1900*dt/1000);if(o.feet<=BASE+2){o.depth=0;for(const p of o.parts)p.setDepth(4);st.burst(o.x,BASE,0xb98f52,30);rest(o,rage?900:1300)}}
      else if(o.state==='rest'&&o.t<=0){o.state='walk';o.t=rage?600:1100}
      if(!['strike','stuck'].includes(o.state))o.k=Math.max(0,o.k-dt/260);
    },
    draw(st,o){
      const px=Math.round(o.x),f=o.dir,by=o.feet-46,sway=Math.sin(st.now*.004)*8,down=o.state==='down';if(down)o.mark.setVisible(false);
      o.pic.setPosition(px,o.feet).setTexture(down?'scorp_hurt':'scorp'+(o.walk?Math.floor(st.now/110)%2:0)).setFlipX(f>0);
      const bx=px-f*66,cx=px-f*(150-o.k*110),cy=o.feet-(down?60:200),tx=px+f*(12+sway)*(1-o.k)+(o.mx-px)*o.k,ty=(o.feet-(down?30:168)+Math.cos(st.now*.004)*4)*(1-o.k)+(BASE-6)*o.k;
      const at=t=>[(1-t)**2*bx+2*(1-t)*t*cx+t*t*tx,(1-t)**2*by+2*(1-t)*t*cy+t*t*ty];
      o.tail.forEach((s,i)=>{const[x,y]=at(i/7);s.setPosition(Math.round(x),Math.round(y))});
      const[ax,ay]=at(.9);o.sting.setPosition(Math.round(tx),Math.round(ty)).setAngle(Math.atan2(ty-ay,tx-ax)*180/Math.PI-90);
    }},

  // hovers low where it can be shot, then bombs the marked places, burns a line with its beam, or charges along the ground and crashes; when angry it calls small drones
  drone:{hp:78,w:172,h:80,color:0x4ac8ff,air:36,
    create(st,o){
      const box=(w,c,a)=>st.add.rectangle(0,0,w,10,c,a).setOrigin(.5,0).setDepth(3.8).setVisible(false);
      o.pic=st.add.image(0,0,'mega0').setOrigin(.5,1).setDepth(4);o.parts=[o.pic];o.eye=st.add.circle(0,0,9,0xff3a2a,.85).setDepth(4.1).setVisible(false);
      o.aim=box(3,0xff4a3a,.9);o.glow=box(56,0x38b8ff,.4);o.core=box(24,0xe8fbff,.95);o.marks=Array.from({length:6},()=>st.add.image(0,BASE+3,'mark').setOrigin(.5,1).setDepth(6).setVisible(false));o.vx=0;o.side=1},
    think(st,o,dt,rage,lo,hi){
      const s=dt/1000,C=Phaser.Math.Clamp,h=st.hero.x,d=h-o.x,low=BASE-34,high=BASE-212,mid=(lo+hi)/2;let vx=0,y=o.feet,fast=260;o.hot=false;o.lit=0;
      const there=x=>{vx=C((x-o.x)*6,-420,420);return Math.abs(x-o.x)<14};
      if(o.state==='walk'){ // keeps its distance on the side with more room
        if(Math.abs(d)<170)o.side=o.x<lo+30?1:o.x>hi-30?-1:o.side;const side=h<mid-60?1:h>mid+60?-1:o.side;o.side=side;vx=C((C(h+side*250,lo,hi)-o.x)*3,-210,210);y=Math.abs(d)>120?low:BASE-150;
        if(o.t<=0){if(rage&&!o.angry){o.angry=true;o.turn=0}pick(st,o,rage?['call','ram','bombs','beam']:['bombs','ram','beam'],0);o.go=0;if(o.state==='call'&&st.enemies.filter(e=>e.state!=='ko'&&e.x>ARENA).length>1)pick(st,o,['bombs'],0);o.t=5000}}
      else if(o.state==='bombs'){
        y=high;
        if(!o.go){o.dir=o.x<mid?1:-1;if(there(o.dir>0?lo:hi)&&o.feet<high+30){o.go=1;o.t=rage?620:850;const first=ARENA+46+Math.random()*60,step=rage?132:150;o.drops=[];for(let x=first;x<WORLD-140;x+=step)o.drops.push(x);o.marks.forEach((m,i)=>m.x=o.drops[i]??-999);Snd.play('beep')}}
        else if(o.t>0)o.hot=true;
        else{vx=o.dir*(rage?430:350);o.drops=o.drops.filter(x=>{if((o.x-x)*o.dir<0&&(o.dir>0?o.x<hi-4:o.x>lo+4))return true;st.dropBomb(x,o.feet+4);return false});if(!o.drops.length)rest(o,rage?700:1100)}
        o.marks.forEach(m=>m.setVisible(o.go===1&&o.state==='bombs'&&(o.t>-500)&&Math.floor(st.now/70)%2===0))}
      else if(o.state==='beam'){
        y=high+20;const a=ARENA+78,z=WORLD-206,to=C(h,a,z)-o.x; // it stops short of both ends, so nobody is trapped in a corner
        if(!o.go){vx=C(to*5,-300,300);if(o.feet<high+50&&(o.t<3600||Math.abs(to)<16)){o.go=1;o.t=rage?430:560;Snd.play('beep')}}
        else if(o.go===1){o.hot=true;o.lit=1;if(o.t<=0){o.go=2;o.t=rage?1150:700;Snd.play('beam');st.cameras.main.shake(180,.006)}}
        else{o.lit=2;o.hot=true;if(rage&&Math.abs(to)>6)vx=Math.sign(to)*95;st.hurtBox(o.x-20,o.feet,40,BASE-o.feet);if(st.now-(o.puff||0)>50){o.puff=st.now;st.burst(o.x,BASE-4,0xbdeeff,4)}if(o.t<=0)rest(o,rage?700:1100)}}
      else if(o.state==='ram'){
        if(!o.go){const e=h>mid?lo:hi;y=Math.abs(d)<150?high+40:BASE-4;if(there(e)&&o.feet>BASE-16){o.go=1;o.dir=e===lo?1:-1;o.t=rage?480:680;Snd.play('beep')}if(Math.abs(e-o.x)<60)y=BASE-4}
        else if(o.t>0){o.hot=true;o.shake=2}
        else{o.hot=true;o.shake=0;vx=o.vx=o.dir*(rage?470:400);if(o.dir>0?o.x>=hi-2:o.x<=lo+2){o.vx=0;o.state='stuck';o.t=rage?1200:1700;st.thud();st.burst(o.x+o.dir*80,BASE-30,0xffe679,26)}}}
      else if(o.state==='stuck'){y=BASE+2;if(st.now-(o.puff||0)>160){o.puff=st.now;st.burst(o.x+(Math.random()-.5)*120,o.feet-50,0xffe679,4)}if(o.t<=0){o.state='walk';o.t=rage?700:1200}}
      else if(o.state==='call'){y=high+10;o.hot=true;if(!o.go&&o.feet<high+40){o.go=1;o.t=500;Snd.play('power');for(const k of[-1,1]){st.addEnemy('drone',C(o.x+k*150,ARENA+90,WORLD-220));const e=st.enemies.at(-1);e.feet=o.feet-20;e.cool=700+k*500;e.lo=ARENA+90;e.hi=WORLD-220;st.burst(e.x,e.feet-16,0x8fe3ff,14)}}if(o.go&&o.t<=0)rest(o,500)}
      else if(o.state==='rest'){y=Math.abs(d)>125?low:o.feet;if(Math.abs(d)<=125)vx=(o.x>mid?-1:1)*200;if(o.t<=0){o.state='walk';o.t=rage?600:1200}}
      if(!o.go||o.state!=='ram')o.vx+=(vx-o.vx)*Math.min(1,dt/110);o.x+=o.vx*s;if(o.x<=lo||o.x>=hi)o.vx=0;o.feet+=C(y-o.feet,-fast*s,fast*s);
    },
    draw(st,o,dt){
      const down=o.state==='down',px=Math.round(o.x+(o.hot&&o.shake?Math.sin(st.now*.09)*3:0)),bob=o.fighting&&o.state!=='stuck'?Math.round(Math.sin(st.now*.005)*4):0,feet=Math.round(o.feet+bob);
      const want=down?14:o.state==='stuck'?-7*o.dir:Math.max(-9,Math.min(9,o.vx*.022));o.tilt=(o.tilt||0)+(want-(o.tilt||0))*Math.min(1,dt/120);
      if(o.state==='stuck'||down)o.spin=(o.spin||0)+dt*.25;else o.spin=(o.spin||0)+dt; // the propellers slow down when it is hurt
      o.pic.setPosition(px,feet).setTexture('mega'+Math.floor(o.spin/45)%4).setAngle(o.tilt);
      o.eye.setPosition(px-Math.sin(o.tilt*Math.PI/180)*-20,feet-17).setVisible(!down&&o.hot).setScale(1+.35*Math.sin(st.now*.03));
      const lit=down?0:o.lit,tall=BASE-feet+12;o.aim.setVisible(lit===1&&Math.floor(st.now/50)%2===0);o.glow.setVisible(lit===2);o.core.setVisible(lit===2);
      for(const p of[o.aim,o.glow,o.core])p.setPosition(px,feet-12).setSize(p.width,tall).setDisplaySize(p.width,tall);
      if(lit===2){o.glow.setScale(1+.14*Math.sin(st.now*.05),o.glow.scaleY);o.core.setScale(1+.2*Math.sin(st.now*.07),o.core.scaleY)}
      if(down||o.state!=='bombs')o.marks.forEach(m=>m.setVisible(false));
    }},

  // Ali: two machine guns, one to duck under and one to jump over (the one that glows fires next), and eyes that burn the marked spot
  ali:{hp:90,w:72,h:150,color:0xb98f92,flees:true,
    create(st,o){man(st,o,'ali');o.guns=[64,25].map(h=>Object.assign(st.add.image(0,0,'mgun').setOrigin(.32,.5).setDepth(4.2).setVisible(false),{h}));o.g=st.add.graphics().setDepth(4.3);o.out=0},
    think(st,o,dt,rage,lo,hi){
      const h=st.hero.x,C=Phaser.Math.Clamp;o.glow=0;o.lit=0;o.next=-1;
      if(stroll(st,o,dt,rage,lo,hi))return;
      if(o.state==='walk'){if(o.t<=0){pick(st,o,rage?['laser','guns','leap','guns']:['guns','laser','leap'],850);o.go=0;o.left=0;if(o.state==='guns')o.rows=rage?[0,1,1,0]:Math.random()<.5?[0,1,0]:[0,0,1]}}
      else if(o.state==='guns'){ // three quick bullets from one gun at a time
        const row=o.rows[o.go];o.next=row;
        if(o.t<=0){if(!o.left){o.left=3}const y=BASE-o.guns[row].h;Snd.play('eshoot');o.kick=st.now+60;o.shotAt=st.now+55;st.eshots.push({kind:'shot',vx:o.dir*(rage?370:320),vy:0,pic:st.add.image(o.x+o.dir*104,y,'ebullet').setDepth(5).setFlipX(o.dir<0)});o.t=95;
          if(!--o.left){if(++o.go>=o.rows.length)rest(o,rage?700:1100);else o.t=rage?560:720}}}
      else if(o.state==='laser'){
        o.dir=o.go===1?o.dir:toward(st,o);
        if(!o.go){o.glow=1;if(o.t>420)o.tx=C(h,ARENA+20,WORLD-140);if(o.t<=0){o.go=1;o.t=330;Snd.play('zap');st.cameras.main.shake(120,.005)}}
        else{o.lit=1;st.hurtBox(o.tx-27,BASE-66,54,66);if(st.now-(o.puff||0)>45){o.puff=st.now;st.burst(o.tx,BASE-4,0xff7a4a,5)}if(o.t<=0){o.go=0;if(++o.shots>=(rage?4:2))rest(o,rage?700:1100);else o.t=rage?700:850}}}
    },
    draw(st,o,dt){
      drawMan(st,o,dt,'ali',['guns','laser'].includes(o.state)&&!(o.state==='guns'));const busy=o.state==='guns';o.out+=((busy?1:0)-o.out)*Math.min(1,dt/90);
      o.guns.forEach((p,i)=>{const kick=busy&&o.next===i&&st.now<o.kick?-7:0,hot=busy&&o.next===i&&!o.left&&Math.floor(st.now/70)%2;p.setVisible(o.out>.06).setFlipX(o.dir<0).setOrigin(o.dir<0?.68:.32,.5).setScale(.4+.6*o.out).setPosition(Math.round(o.x+o.dir*(30+kick)),Math.round(o.feet-2-p.h));if(hot)p.setTint(0xff6a5a);else p.clearTint();
        if(busy&&o.next===i&&st.now<o.shotAt)st.burst(o.x+o.dir*98,p.y-2,0xffe679,1)});
      const g=o.g.clear(),down=o.state==='down';if(down||!(o.glow||o.lit))return;const ey=o.feet-138,eyes=[o.x+o.dir*2,o.x+o.dir*17],k=.7+.3*Math.sin(st.now*.04);
      if(o.glow){const lock=o.t<420;if(lock||Math.floor(st.now/60)%2)g.lineStyle(2,0xff4a3a,lock?1:.6).lineBetween(eyes[1],ey,o.tx,BASE);g.fillStyle(0xff4a3a,.35).fillEllipse(o.tx,BASE+1,54,12)}
      if(o.lit)for(const x of eyes){g.lineStyle(12,0xff2a1a,.75).lineBetween(x,ey,o.tx,BASE);g.lineStyle(4,0xffe0b0,1).lineBetween(x,ey,o.tx,BASE)}
      for(const x of eyes){g.fillStyle(0xff3a2a,.45*k).fillCircle(x,ey,9);g.fillStyle(0xffd0b0,1).fillCircle(x,ey,3)}
    }},

  // Mash fights in two forms. First as a man: rats, squirrels, leaps, and lightning that he calls down on the hero.
  // Beaten once, he draws the storm into himself and becomes a dragon: lightning in rows, a beam along the ground or at chest height, a crash from the sky, and balls of lightning. When angry, lightning keeps falling during everything else.
  mash:{hp:90,w:66,h:150,color:0x9450d4,flees:true,
    create(st,o){man(st,o,'mash');o.max=90},
    bolt(st,x,t=850){const w=st.weather,C=Phaser.Math.Clamp;w?.bolts.push({x:C(x,ARENA+22,WORLD-142),y:BASE,t})},
    // called by the engine when his health runs out: true = he is not beaten yet
    again(st,o){
      if(o.form)return false;Object.assign(o,{form:1,state:'morph',t:2700,hp:150,max:150,beat:0,safe:true,go:0,walk:false});if(st.weather){st.weather.force='storm';st.weather.bolts=[]}
      for(const q of st.eshots)q.pic.destroy();st.eshots=[];for(const e of st.enemies)if(e.state!=='ko'&&e.x>ARENA-60)st.hitEnemy(e,99,1,true);o.mark.setVisible(false);say(X.villain,X.dragonStart,2600);Snd.play('thunder');return true},
    think(st,o,dt,rage,lo,hi){
      if(o.form)return this.dragon(st,o,dt,rage,lo,hi);
      const beasts=k=>st.enemies.filter(e=>e.kind===k&&e.state!=='ko').length,call=(k,more)=>{st.addEnemy(k,o.x+o.dir*20);const e=st.enemies.at(-1);Object.assign(e,{feet:BASE+2,dir:o.dir,t:0,lo:Math.random()*4},more);st.burst(e.x,BASE-8,0xd8c8b8,6);Snd.play('squeak')};
      if(stroll(st,o,dt,rage,lo,hi))return;
      if(o.state==='walk'){if(o.t<=0){pick(st,o,rage?['thunder','rats','leap','squirrels']:['thunder','squirrels','leap','rats'],700);
        if(o.state==='rats'){const n=rage?[2,3,2,3]:[2,1,3];o.due=[];let t=0;for(const c of n){for(let i=0;i<c;i++)o.due.push(t+=i?230:rage?760:950)}o.due=o.due.map(v=>v-o.due[0]);o.clock=-700}}}
      else if(o.state==='thunder'){if(o.t<=0){const h=st.hero,n=o.shots++;this.bolt(st,h.x+h.body.velocity.x*(n%2?.7:0),820);Snd.play('beep');o.t=rage?430:560;if(o.shots>=(rage?6:4))rest(o,rage?1100:1400)}}
      else if(o.state==='rats'){o.clock+=dt;while(o.due.length&&o.clock>=o.due[0]){o.due.shift();call('rat',{speed:rage?255:215})}if(!o.due.length)rest(o,rage?900:1300)}
      else if(o.state==='squirrels'){if(o.t<=0){const n=Math.min(rage?2:1,3-beasts('squirrel'));if(o.shots<n){o.shots++;call('squirrel',{state:'walk',vy:-300,vx:o.dir*150,feet:BASE-10,t:420});o.t=480}else rest(o,rage?900:1300)}}
    },
    change(st,o){ // the flash in which the man becomes the dragon
      const im=(k,d)=>st.add.image(0,0,k).setDepth(d);o.pic.setVisible(false);o.far=im('drg_wingb0',3.85);o.tail=Array.from({length:9},(_,i)=>im('drg_seg',3.9).setScale(.8-i*.065));o.tip=im('drg_tail',3.88);o.body=im('drg_body',4).setOrigin(.5,1);
      o.neck=Array.from({length:7},(_,i)=>im('drg_seg',4.05+i*.001).setScale(.96-i*.045));o.near=im('drg_wing0',4.1);o.skull=im('drg_head',4.15);o.g=st.add.graphics().setDepth(4.4);
      o.parts=[o.far,...o.tail,o.tip,o.body,...o.neck,o.near,o.skull];o.w=128;o.h=112;o.vx=0;o.beam=null;o.hx=o.x+o.dir*130;o.hy=o.feet-120;
      $('#boss span').textContent=X.dragonName;st.weather?.flash.setAlpha(.75);Snd.play('thunder');Snd.play('dragon');st.cameras.main.shake(700,.016);st.burst(o.x,BASE-70,0x7ff6ff,50);
      this.gift(st,o)},
    gift(st,o){for(const[k,d]of[['heart',-60],['coffee',60]])st.pickups.push({what:k,x:o.x,vy:-420,vx:(st.hero.x<o.x?-190:190)+d,pic:st.add.image(o.x,BASE-120,k).setDepth(6)})},
    dragon(st,o,dt,rage,lo,hi){
      const C=Phaser.Math.Clamp,s=dt/1000,h=st.hero.x,mid=(lo+hi)/2;let tx=o.x,ty=BASE-26+Math.sin(st.now*.003)*9,v=210,vy=260;o.safe=false;o.hot=o.open=false;o.beam=null;o.mark.setVisible(false);if(o.state==='rest')o.clear=false;else if(Math.abs(h-o.x)>96||(o.state==='slam'&&o.go===2))o.clear=true;
      if(o.state==='morph'){o.safe=true;if(!o.go)o.feet=Math.min(BASE+2,o.feet+520*s);const k=2700-o.t;while(o.beat<4&&k>250+o.beat*420){const b=o.beat++;st.weather?.bolts.push({x:o.x+[0,-26,24,0][b],y:BASE-(b<3?120:0),t:1,show:true})}
        if(k>1950&&!o.go){o.go=1;this.change(st,o)}if(o.go){o.open=true;ty=BASE-60}if(o.t<=0){o.state='walk';o.t=700;o.turn=0;o.go=0}if(!o.go&&o.state==='morph')return}
      // angry: lightning also falls between his attacks, but never while the hero has to duck or run for his life
      if(rage&&!['storm','morph','breath','slam'].includes(o.state)){o.sky=(o.sky??1500)-dt;if(o.sky<=0){o.sky=2100;this.bolt(st,h+st.hero.body.velocity.x*(Math.random()<.5?.7:0),900)}}
      if(o.state==='walk'){const side=o.x>h?1:-1;o.dir=toward(st,o);tx=C(h+side*270,lo,hi);if(Math.abs(tx-h)<190)tx=h<mid?hi:lo;if(o.t<=0){if(rage&&!o.angry){o.angry=true;o.turn=0;Snd.play('dragon');st.cameras.main.shake(400,.01);this.gift(st,o)}pick(st,o,rage?['storm','slam','breath','balls','slam']:['balls','slam','storm','breath'],600);o.go=0;o.wave=0}}
      else if(o.state==='storm'){ // he climbs to the clouds and lightning falls in rows; the next row falls where the gaps were
        ty=BASE-128;tx=mid;v=320;o.open=true;o.dir=toward(st,o);
        if(!o.go){o.hot=true;if(o.feet<BASE-110||o.t<-900){o.go=1;o.t=300;Snd.play('dragon');st.cameras.main.shake(300,.006)}}
        else if(o.t<=0){if(o.wave<(rage?4:3)){const gap=136,off=ARENA+34+(o.wave%2)*gap/2;for(let x=off;x<WORLD-140;x+=gap)this.bolt(st,x,rage?880:1020);o.wave++;o.t=rage?980:1200;Snd.play('beep')}else rest(o,rage?1200:1600)}}
      else if(o.state==='breath'){ // from one end, a beam of lightning: a line shows whether to duck or to jump
        if(!o.go){tx=h>mid?lo:hi;v=430;ty=BASE-8;o.dir=tx===lo?1:-1;if(Math.abs(o.x-tx)<8||o.t<-1900){o.go=1;o.t=rage?620:800;o.high=o.lastHigh===undefined?true:Math.random()<.5;o.lastHigh=o.high;Snd.play('beep');if(!(o.told??=[])[+o.high]){o.told[+o.high]=1;toast(o.high?X.duck:X.jump,1100)}}}
        else{ty=BASE-8;o.open=true;const y=o.high?BASE-74:BASE-17;
          if(o.go===1){o.hot=true;o.beam=[y,0];if(o.t<=0){o.go=2;o.t=o.high?620:400;Snd.play('beam');Snd.play('thunder');st.cameras.main.shake(300,.007)}}
          else{o.beam=[y,1];const x0=o.x+o.dir*150;st.hurtBox(o.dir>0?x0:ARENA,y-(o.high?20:12),o.dir>0?WORLD-x0:x0-ARENA,o.high?38:29);if(o.t<=0){if(++o.shots<(rage?3:2)){o.go=1;o.t=rage?520:680;o.high=!o.high;Snd.play('beep');if(!o.told[+o.high]){o.told[+o.high]=1;toast(o.high?X.duck:X.jump,1000)}}else rest(o,rage?1000:1400)}}}}
      else if(o.state==='slam'){ // hangs above the hero, then falls on the mark; lightning answers on both sides
        if(!o.go){o.go=1;o.t=rage?1050:1300;Snd.play('jump')}
        if(o.go===1){ty=BASE-196;vy=620;v=420;if(o.t>560)o.mx=C(h,lo,hi-32);tx=o.mx;o.hot=true;o.mark.setVisible(Math.floor(st.now/70)%2===0).x=o.mx;if(o.t<=0){o.go=2;o.x=o.mx;o.vx=0}}
        else{o.feet+=1150*s;ty=o.feet;tx=o.x;o.open=true;if(o.feet>=BASE+2){o.feet=BASE+2;st.shock(o.x);for(const q of st.eshots.slice(-2)){q.pic.x=o.x+Math.sign(q.vx)*8;q.vx*=.85}for(const d of[-1,1])for(const k of rage?[210,340]:[])if(o.x+d*k>ARENA+10&&o.x+d*k<WORLD-140)this.bolt(st,o.x+d*k,620);rest(o,rage?1300:1800)}}}
      else if(o.state==='balls'){o.dir=toward(st,o);o.open=true;o.hot=!o.shots;tx=o.x;if(o.t<=0){const b=st.hero.body,x=o.hx+o.dir*58,y=o.hy+16,a=Math.atan2(b.center.y-y,b.center.x-x)+[0,.2,-.2,.1,-.1,0][o.shots],q=rage?290:245;st.eshots.push({soft:0x7ff6ff,vx:Math.cos(a)*q,vy:Math.sin(a)*q,pic:st.add.image(x,y,'drg_orb').setDepth(5)});Snd.play('zap');o.t=rage?330:460;if(++o.shots>=(rage?6:4))rest(o,rage?900:1200)}}
      else if(o.state==='rest'){ty=BASE+2;vy=420;if(o.t<=0){o.state='walk';o.t=rage?500:900}}
      const want=C((tx-o.x)*3.2,-v,v);o.vx+=(want-o.vx)*Math.min(1,dt/140);if(!(o.state==='slam'&&o.go===2)){o.x+=o.vx*s;o.feet+=C((ty-o.feet)*5,-vy,vy)*s}
    },
    draw(st,o,dt){
      const t=st.now,down=o.state==='down';if(!o.body){drawMan(st,o,dt,'mash',['rats','squirrels','thunder','morph'].includes(o.state));if(o.state==='morph')st.burst(o.x+(Math.random()-.5)*70,o.feet-Math.random()*140,0x7ff6ff,1);return}
      if(down&&(o.gone||o.t<-1150)){ // the storm leaves him and he is only a man again
        if(!o.gone){o.gone=true;for(const p of o.parts)p.destroy();o.g.destroy();o.parts=[o.pic];o.pic.setVisible(true);o.feet=BASE+2;st.weather?.flash.setAlpha(.6);Snd.play('thunder');st.burst(o.x,BASE-70,0x7ff6ff,50)}
        drawMan(st,o,dt,'mash',false);return}
      if(down){o.feet+=(BASE+2-o.feet)*Math.min(1,dt/160);o.mark.setVisible(false);o.beam=null;if(Math.random()<.3)st.burst(o.x+(Math.random()-.5)*180,o.feet-Math.random()*130,0x7ff6ff,4)}
      const f=o.dir,tired=o.state==='rest'&&o.feet>BASE-12,j=down||o.hot?Math.sin(t*.09)*2:0,x=o.x+j,y=o.feet,beat=tired||down?2:[0,1,2,3,2,1][Math.floor(t/(o.state==='slam'?70:105))%6],bob=tired?0:[-3,0,3,5][beat];
      let hx=x+f*132,hy=y-128+Math.sin(t*.0031)*7;if(o.beam){hx=x+f*138;hy=o.beam[0]-10}else if(tired||down){hx=x+f*138;hy=y-56+Math.sin(t*.005)*4}else if(o.state==='storm'){hx=x+f*112;hy=y-128}else if(o.state==='slam'){hx=x+f*122;hy=y-60}
      const k=Math.min(1,dt/95);o.hx+=(hx-o.hx)*k+(o.vx||0)*dt/1000;o.hy+=(hy-o.hy)*k;
      const curve=(list,x0,y0,cx,cy,x1,y1,wave)=>list.forEach((p,i)=>{const n=list.length,at=q=>{const w=Math.sin(t*.005-q*4)*wave*q;return[(1-q)**2*x0+2*(1-q)*q*cx+q*q*x1,(1-q)**2*y0+2*(1-q)*q*cy+q*q*y1+w]},q=(i+.5)/n,[a,b]=at(q),[c,d]=at(q+.05),r=Math.atan2(d-b,c-a);p.setPosition(Math.round(a),Math.round(b)).setFlipX(c<a).setRotation(c<a?r+Math.PI:r)});
      curve(o.neck,x+f*52,y-66+bob,x+f*98,y-62+bob,o.hx-f*26,o.hy+12,0);const ex=x-f*(tired?196:178),ey=y-(tired||down?16:74);curve(o.tail,x-f*58,y-58+bob,x-f*122,y-(tired?20:18),ex,ey,tired?3:16);
      const last=o.tail.at(-1),w=Math.sin(t*.005-4)*(tired?3:16);o.tip.setPosition(Math.round(ex-f*14),Math.round(ey+w-2)).setFlipX(f<0).setScale(.62).setAngle(f*(tired?0:14));
      o.body.setFlipX(f<0).setPosition(Math.round(x),Math.round(y+bob));o.skull.setTexture(o.open||down?'drg_bite':'drg_head').setFlipX(f<0).setOrigin(f>0?.33:.67,.52).setPosition(Math.round(o.hx+j),Math.round(o.hy)).setAngle(o.state==='storm'?-f*16:tired?f*8:0);
      for(const[p,n,dx]of[[o.far,'drg_wingb',26],[o.near,'drg_wing',2]])p.setTexture(n+beat).setFlipX(f<0).setOrigin(f>0?225/340:115/340,215/330).setScale(.78).setPosition(Math.round(x+f*dx),Math.round(y-86+bob)); 
      for(const p of o.parts)p.setVisible(true);o.warn=o.hot&&Math.floor(t/80)%2;
      const g=o.g.clear(),zig=(x0,y0,x1,y1,n,r,wd,c,al)=>{g.lineStyle(wd,c,al).beginPath().moveTo(x0,y0);for(let i=1;i<n;i++)g.lineTo(x0+(x1-x0)*i/n+(Math.random()-.5)*r,y0+(y1-y0)*i/n+(Math.random()-.5)*r);g.lineTo(x1,y1).strokePath()};
      if(o.beam){const mx=o.hx+f*64,my=o.beam[0],end=f>0?WORLD:ARENA-10;if(!o.beam[1]){if(o.t<360||Math.floor(t/60)%2)g.lineStyle(3,0xff4a3a,.9).lineBetween(mx,my,end,my);g.fillStyle(0x7ff6ff,.5).fillCircle(mx,my,8+Math.random()*9);g.fillStyle(0xffffff,.9).fillCircle(mx,my,5)}
        else{const q=o.high?34:24;g.lineStyle(q,0x3c78ff,.35).lineBetween(mx,my,end,my);g.lineStyle(q*.5,0x7ff6ff,.75).lineBetween(mx,my,end,my);g.lineStyle(q*.2,0xffffff,1).lineBetween(mx,my,end,my);for(let i=0;i<2;i++)zig(mx,my,end,my,16,q*1.3,2,0xd8fbff,.9)}}
      if(!tired&&Math.random()<.35){const a=Math.random()*6.28,X0=x+Math.cos(a)*90,Y0=y-70+Math.sin(a)*50;zig(X0,Y0,X0+Math.cos(a)*46,Y0+Math.sin(a)*36,4,18,2,0x9ff8ff,.9)} // sparks run over him
    }},

  // the giant mountain baboon: throws boulders, gallops from end to end, and its roar brings wind and falling rocks; when angry it calls two young ones
  baboon:{hp:86,w:132,h:100,color:0xb0a89e,flees:true,
    create(st,o){o.pic=st.add.image(0,0,'bab_w0').setOrigin(.41,1).setDepth(4);o.parts=[o.pic];o.falls=[];o.marks=Array.from({length:7},()=>st.add.image(-999,BASE+3,'mark').setOrigin(.5,1).setDepth(6).setVisible(false));o.pose='bab_w0'},
    think(st,o,dt,rage,lo,hi){
      const C=Phaser.Math.Clamp,h=st.hero.x,d=h-o.x,rock=(x,y,vx,vy,g)=>st.eshots.push({soft:0xa58b86,g,vx,vy,pic:st.add.image(x,y,'boulder').setDepth(5)});o.pose='bab_w0';
      // rocks shaken loose by the roar: a mark first, then the rock
      o.falls=o.falls.filter(f=>{f.t-=dt;if(f.t>0)return true;if(!f.thrown)rock(f.x,st.cameras.main.scrollY-24,0,330,700);return false});
      o.marks.forEach((m,i)=>m.setVisible(!!o.falls[i]&&Math.floor(st.now/70)%2===0).x=o.falls[i]?.x??-999);
      if(o.state==='walk'){
        o.dir=toward(st,o);if(Math.abs(d)>250){o.x+=o.dir*(rage?125:88)*dt/1000;o.pose='bab_w'+Math.floor(st.now/115)%4}
        if(o.t<=0){if(rage&&!o.angry){o.angry=true;o.turn=0}pick(st,o,rage?['call','dash','throw','roar']:['throw','dash','roar'],600);if(o.state==='dash'){o.t=rage?560:760;o.back=rage?1:0}if(o.state==='call'&&st.enemies.filter(e=>e.kind==='monkey'&&e.state!=='ko'&&e.x>ARENA).length>1)pick(st,o,['throw'],600);o.go=0}}
      else if(o.state==='throw'){
        if(!o.go){o.dir=toward(st,o);o.pose='bab_lift';if(o.t<=0){o.go=1;o.t=300;const f=.95,y=o.feet-150,x=o.x+o.dir*36,up=310*f+(BASE-40-y)/f;for(const off of rage?[0,o.dir*150]:[0]){const to=C(h+off,ARENA+24,WORLD-145);rock(x,y,(to-x)/f,-up,620);o.falls.push({x:to,t:f*1000,thrown:true})}Snd.play('jump')}}
        else{o.pose='bab_throw';if(o.t<=0){if(++o.shots>=(rage?3:2))rest(o,rage?700:1100);else{o.go=0;o.t=rage?430:560}}}}
      else if(o.state==='dash'){
        o.pose='bab_r'+Math.floor(st.now/(o.t>0?60:75))%4;
        if(o.t>0){if(st.now-(o.puff||0)>90){o.puff=st.now;st.burst(o.x-o.dir*50,BASE,0xf2d592,5)}}
        else{o.x+=o.dir*(rage?475:410)*dt/1000;if(o.x<=lo||o.x>=hi){st.thud();if(o.back-->0){o.dir*=-1;o.t=420}else{o.state='dizzy';o.t=rage?1100:1600}}}}
      else if(o.state==='dizzy'){o.pose='bab_dizzy';if(st.now-(o.puff||0)>220){o.puff=st.now;st.burst(o.x+o.dir*56,o.feet-62,0xffe679,3)}if(o.t<=0){o.state='walk';o.t=rage?500:900}}
      else if(o.state==='roar'){
        if(!o.go){o.dir=toward(st,o);if(o.t<=0){o.go=1;o.t=rage?2600:2200;o.next=0;Snd.play('roar')}}
        else{ // the wind blows away from it, and the hero can walk against it
          o.next-=dt;st.push=o.dir*(rage?140:115);if(st.now-(o.puff||0)>300){o.puff=st.now;st.cameras.main.shake(90,.004)}
          if(o.next<=0&&o.t>500){o.next=rage?460:640;o.falls.push({x:C(h+(o.shots++%2?(Math.random()-.5)*260:st.hero.body.velocity.x*.3),ARENA+24,WORLD-145),t:680})}
          st.streaks?.forEach((s,i)=>{const x=(st.now*.75*s.sp+i*97)%(W+60);s.setVisible(true).setAlpha(.7).setPosition(st.cameras.main.scrollX+(o.dir>0?x-30:W+30-x),50+i*15)});
          if(o.t<=0)rest(o,rage?600:1000)}
        o.pose='bab_roar'+Math.floor(st.now/130)%2}
      else if(o.state==='call'){o.pose='bab_roar'+Math.floor(st.now/110)%2;if(o.t<=0){Snd.play('roar');for(const k of[-1,1]){st.addEnemy('monkey',C(o.x+k*110,ARENA+60,WORLD-180));const e=st.enemies.at(-1);Object.assign(e,{a:ARENA+36,b:WORLD-160,cool:500+k*350,dir:o.dir});st.burst(e.x,BASE-16,0xc8c4c0,12)}rest(o,700)}}
      else if(o.state==='rest'&&o.t<=0){o.state='walk';o.t=rage?600:1200}
    },
    draw(st,o){
      const down=o.state==='down',air=o.state==='wait'||o.state==='drop',k=o.flee?'bab_r'+Math.floor(st.now/75)%4:down?'bab_dizzy':air?'bab_r3':o.pose;if(down)o.marks.forEach(m=>m.setVisible(false));
      const shake=(down&&!o.flee)||(o.state==='dash'&&o.t>0)||(o.state==='roar'&&o.go)?Math.sin(st.now*.09)*2:0,calm=/w0$/.test(k);
      o.pic.setTexture(k).setOrigin(o.dir>0?.41:.59,1).setFlipX(o.dir<0).setPosition(Math.round(o.x+shake),Math.round(o.feet)).setScale(1,calm?1+.012*Math.sin(st.now*.005):1);
    }},

  // the armoured pickup: charges from end to end until it stalls against the wall, fires over its cab, and rolls oil drums that can be shot or jumped; when angry it calls a second car
  car:{hp:112,w:212,h:92,color:0xffa04a,wreck:true,
    create(st,o){o.pic=st.add.image(0,0,'carb0').setOrigin(.5,1).setDepth(4);o.parts=[o.pic];o.v=0;o.roll=0;o.arrow=st.add.image(0,BASE+3,'mark').setOrigin(.5,1).setDepth(6).setVisible(false)},
    think(st,o,dt,rage,lo,hi){
      const C=Phaser.Math.Clamp,s=dt/1000,d=st.hero.x-o.x,mid=(lo+hi)/2;let v=0;o.jolt=0;o.hot=false;o.vx??=0;
      for(const q of st.eshots)if(q.drum){if(q.pic.y>=BASE-20&&q.vy>=0){if(q.g){q.g=0;q.vx=Math.sign(q.vx)*(rage?265:225);Snd.play('stomp')}q.pic.y=BASE-20;q.vy=0}q.pic.angle+=q.vx*s*2.8}
      if(o.state==='walk'){ // backs off or follows, always facing him
        o.dir=toward(st,o);const far=Math.abs(d);if(far>330)v=o.dir*(rage?130:95);else if(far<200)v=-o.dir*(rage?120:90);
        if(o.t<=0){if(rage&&!o.angry){o.angry=true;o.turn=0}pick(st,o,rage?['call','ram','drums','guns']:['drums','ram','guns'],600);o.go=0;if(o.state==='ram'){o.t=rage?620:820;o.back=rage?1:0;Snd.play('rev')}else if(o.state==='call'){o.t=950;Snd.play('horn')}else Snd.play('beep')}}
      else if(o.state==='ram'){
        o.hot=o.t>0;if(o.t>0){o.jolt=2;if(st.now-(o.puff||0)>70){o.puff=st.now;st.burst(o.x-o.dir*132,BASE-16,0x8a8088,5)}}
        else{v=o.dir*(rage?440:390);if(o.dir>0?o.x>=hi-3:o.x<=lo+3){o.vx=v=0;st.thud();if(o.back-->0){o.dir*=-1;o.t=520;Snd.play('rev')}else{o.state='stall';o.t=rage?1300:1900}}}}
      else if(o.state==='stall'){if(st.now-(o.puff||0)>130){o.puff=st.now;st.burst(o.x+o.dir*88,o.feet-78,0xd8d4d0,5)}if(o.t<=0){o.state='walk';o.t=rage?500:900}}
      else if(o.state==='drums'){o.hot=!o.shots;if(o.t<=0){const x=o.x-o.dir*50;st.eshots.push({kind:'wave',drum:true,soft:0xffa04a,g:1000,vx:o.dir*250,vy:-300,pic:st.add.image(x,o.feet-112,'car_drum').setDepth(5)});Snd.play('jump');o.t=rage?780:950;if(++o.shots>=3)rest(o,rage?800:1200)}}
      else if(o.state==='guns'){o.hot=!o.shots;if(!o.shots)o.dir=toward(st,o);if(o.t<=0){st.carShot(o.x-o.dir*26,o.feet-114,rage?350:310,o);o.shots++;o.t=o.shots%3?170:620;if(!(o.shots%3))o.aimed=0;if(o.shots>=(rage?9:6))rest(o,rage?700:1100)}}
      else if(o.state==='call'){ // a second car comes from behind it and drives straight through
        o.hot=true;const side=o.dir<0?1:-1;o.arrow.setVisible(Math.floor(st.now/80)%2===0).x=side>0?WORLD-160:ARENA+34;
        if(o.t<=0){o.arrow.setVisible(false);st.addEnemy('car',side>0?WORLD+60:ARENA-120);const e=st.enemies.at(-1);Object.assign(e,{x:side>0?WORLD+60:ARENA-120,feet:BASE+2,dir:-side,state:'pass',speed:345,hp:5});rest(o,2100)}}
      else if(o.state==='rest'&&o.t<=0){o.state='walk';o.t=rage?500:1000}
      o.vx+=(v-o.vx)*Math.min(1,dt/110);o.x=C(o.x+o.vx*s,lo,hi);o.roll+=Math.abs(o.vx)*s;
    },
    draw(st,o){
      const down=o.state==='down',drive=Math.abs(o.vx||0)>30&&!down,f=o.jolt?Math.floor(st.now/45)%4:Math.floor(o.roll/12)%4;if(down)o.arrow.setVisible(false);
      o.pic.setTexture('carb'+f).setFlipX(o.dir>0).setPosition(Math.round(o.x+(o.jolt||down?Math.sin(st.now*.09)*2:0)),Math.round(o.feet)-(drive&&Math.floor(o.roll/30)%2?2:0)).setAngle(o.state==='stall'?o.dir*1.5:0);
      if(down&&st.now-(o.puff||0)>90){o.puff=st.now;st.burst(o.x+o.dir*70,o.feet-90,0x5a5056,5)}o.warn=o.hot&&Math.floor(st.now/80)%2;
    }},

  // the giant mountain snake: rises out of the ground, lunges at a marked spot, spits venom, thrusts its tail up through the ground and burrows under the hero; when angry it calls two vipers
  snake:{hp:110,w:112,h:150,color:0xdc5636,rises:true,
    create(st,o){const im=(k,d)=>st.add.image(0,0,k).setDepth(d);
      o.spikes=[];o.tails=Array.from({length:6},()=>im('snk_tail',1.5).setOrigin(.5,1).setVisible(false));o.marks=Array.from({length:6},()=>im('mark',6).setOrigin(.5,1).setVisible(false));
      o.coil=im('snk_coil',4).setOrigin(.5,1);o.body=Array.from({length:26},()=>im('snk_body',4));o.skull=im('snk_head',4.1).setOrigin(.32,.52);o.parts=[o.coil,...o.body,o.skull];o.hx=o.x;o.hy=BASE+100;o.mx=0},
    think(st,o,dt,rage,lo,hi){
      const C=Phaser.Math.Clamp,h=st.hero.x,d=h-o.x,s=dt/1000;o.safe=false;o.head=null;o.hot=false;o.open=false;
      const left=()=>st.enemies.filter(e=>e.kind==='viper'&&e.state!=='ko'&&e.x>ARENA-40).length;
      // tails: a mark and dust first, then the spike, then it slips back
      o.spikes=o.spikes.filter(k=>{const was=k.t;k.t+=dt;const up=k.warn;if(was<up&&k.t>=up){st.thud();st.burst(k.x,BASE,0x90a6cc,14)}if(k.t<up&&st.now-(k.puff||0)>70){k.puff=st.now;st.burst(k.x+(Math.random()-.5)*36,BASE,0x90a6cc,2)}
        k.up=k.t<up?0:Math.min(1,(k.t-up)/90,Math.max(0,(up+720-k.t)/200));if(k.up>.5)st.hurtBox(k.x-15,BASE-108*k.up,30,108*k.up);return k.t<up+720});
      if(o.state==='walk'){o.dir=toward(st,o);if(Math.abs(d)>250)o.x+=o.dir*(rage?85:60)*s;
        if(o.t<=0){if(rage&&!o.angry){o.angry=true;o.turn=0}pick(st,o,rage?['call','strike','tails','dig','spit']:['strike','spit','tails','dig'],600);if(o.state==='call'&&left())pick(st,o,['strike'],600);o.go=0;if(o.state==='strike')o.t=rage?600:760;Snd.play('hiss')}}
      else if(o.state==='strike'){ // rears back over a mark that stops moving, then lunges; its head stays down for a moment
        if(!o.go){o.hot=o.open=true;if(o.t>300){o.dir=toward(st,o);o.mx=o.x+o.dir*C(Math.abs(d),120,350);o.mx=C(o.mx,ARENA+30,WORLD-150)}if(o.t<=0){o.go=1;o.t=130;Snd.play('jump')}}
        else if(o.go===1){o.open=true;if(o.t<=0){o.go=2;o.t=rage?480:850;st.thud();st.burst(o.mx,BASE,0x90a6cc,16)}}
        else{o.head=[o.mx,BASE+2,84,58];if(o.t<=0){if(rage&&!o.shots++){o.go=0;o.t=560;Snd.play('hiss')}else{o.go=0;rest(o,rage?700:1000)}}}}
      else if(o.state==='spit'){o.dir=toward(st,o);o.open=true;o.hot=!o.shots;if(o.t<=0){const n=o.shots++,f=1.15,off=[0,-125,125,-60,60][n];st.lob('venom',o.hx+o.dir*40,o.hy,(h+off-o.hx-o.dir*40)/f,f);Snd.play('hiss');o.t=rage?210:260;if(o.shots>=(rage?5:3))rest(o,rage?800:1100)}}
      else if(o.state==='tails'){o.hot=true;if(o.t<=0){let x=C(h+st.hero.body.velocity.x*(o.shots%2?.45:0),ARENA+34,WORLD-160);if(Math.abs(x-o.x)<95)x=o.x+(Math.sign(x-o.x)||1)*95;o.spikes.push({x,t:0,warn:rage?540:680});o.shots++;o.t=rage?430:640;if(o.shots>=(rage?5:3))rest(o,rage?1200:1500)}}
      else if(o.state==='dig'){o.hot=!o.go;if(!o.go){st.burst(o.x+(Math.random()-.5)*120,BASE,0x90a6cc,3);if(o.t<=200)o.go=1}else{o.feet+=700*s;if(o.feet>=BASE+260){o.state='under';o.t=1600}}}
      else if(o.state==='under'){o.safe=true;if(o.t>560)o.x+=C(d,-1,1)*Math.min(Math.abs(d),300*s);if(st.now-(o.puff||0)>60){o.puff=st.now;st.burst(o.x+(Math.random()-.5)*110,BASE,0x90a6cc,o.t<560?10:3)}if(o.t<=0){o.state='rise';st.thud()}}
      else if(o.state==='rise'){o.feet=Math.max(BASE+2,o.feet-1700*s);if(o.feet<=BASE+2){o.go=0;st.burst(o.x,BASE,0x90a6cc,30);rest(o,rage?900:1300)}}
      else if(o.state==='call'){o.open=o.hot=true;if(o.t<=0){for(const k of[-1,1]){const x=C(o.x+k*150,ARENA+50,WORLD-180);st.addEnemy('viper',x);Object.assign(st.enemies.at(-1),{a:ARENA+36,b:WORLD-160,lo:ARENA+36,hi:WORLD-160,cool:700+k*300,dir:o.dir});st.burst(x,BASE,0xdcc040,12)}rest(o,900)}}
      else if(o.state==='rest'&&o.t<=0){o.state='walk';o.t=rage?500:950}
    },
    draw(st,o,dt){
      const f=o.dir,down=o.state==='down',low=['wait','drop','under','rise'].includes(o.state)||(o.state==='dig'&&o.go)||(down&&o.feet>BASE+6),t=st.now;
      const lunge=o.state==='strike'&&o.go;let tx=o.x+f*(52+Math.sin(t*.0021)*12),ty=o.feet-172+Math.sin(t*.0032)*8,q=130;
      if(o.state==='strike'&&!o.go){tx=o.x-f*34;ty=o.feet-196;q=110}else if(lunge){tx=o.mx-f*8;ty=BASE-30;q=34}else if(down){tx=o.x+f*(74+Math.sin(t*.03)*5);ty=o.feet-86;q=170}
      if(low&&!down){o.hx=tx;o.hy=ty}else{const k=Math.min(1,dt/q);o.hx+=(tx-o.hx)*k;o.hy+=(ty-o.hy)*k}
      const jolt=o.hot||down?Math.sin(t*.09)*2:0,x0=o.x,y0=o.feet-36,cx=o.x-f*(lunge?10:54),cy=o.feet-(lunge?190:118),X=o.hx-f*16,Y=o.hy+10;
      o.coil.setPosition(Math.round(o.x+jolt),Math.round(o.feet));
      // as many slices as the curve is long, evenly spaced, so the body never comes apart when it stretches
      const at=k=>{const w=Math.sin(t*.004+k*7)*4*Math.sin(Math.PI*k);return[(1-k)**2*x0+2*(1-k)*k*cx+k*k*X+w,(1-k)**2*y0+2*(1-k)*k*cy+k*k*Y]},pts=[at(0)];let len=0;const run=[0];
      for(let i=1;i<=40;i++){const p=at(i/40),q=pts[i-1];pts.push(p);run.push(len+=Math.hypot(p[0]-q[0],p[1]-q[1]))}
      const n=Math.min(o.body.length,Math.max(6,Math.round(len/19)));let j=1;
      o.body.forEach((p,i)=>{p.setVisible(i<n);if(i>=n)return;const l=len*(i+.3)/n;while(j<40&&run[j]<l)j++;const k=(l-run[j-1])/(run[j]-run[j-1]||1),[ax,ay]=pts[j-1],[bx,by]=pts[j],a=Math.atan2(by-ay,bx-ax);p.setPosition(Math.round(ax+(bx-ax)*k),Math.round(ay+(by-ay)*k)).setFlipX(f<0).setRotation(f>0?a:a+Math.PI).setScale(1.04-.34*i/n)});
      o.skull.setTexture(o.open||down?'snk_bite':'snk_head').setOrigin(f>0?.32:.68,.52).setFlipX(f<0).setPosition(Math.round(o.hx+jolt),Math.round(o.hy)).setAngle(lunge?f*16:o.state==='strike'?-f*12:down?f*10:Math.sin(t*.0032)*3);
      for(const p of o.parts)p.setDepth(low?1.5:4);
      if(down)o.spikes=[];o.tails.forEach((p,i)=>{const k=o.spikes[i];p.setVisible(!!k&&k.up>0);if(k)p.setPosition(Math.round(k.x),Math.round(BASE+122-116*k.up))});
      const list=o.spikes.filter(k=>k.t<k.warn).map(k=>k.x);if(!down&&((o.state==='strike'&&!o.go)||(o.state==='under'&&o.t<560)))list.push(o.state==='under'?o.x:o.mx);
      o.marks.forEach((m,i)=>m.setVisible(list[i]!==undefined&&Math.floor(t/70)%2===0).x=list[i]??-999);o.warn=o.hot&&Math.floor(t/80)%2}},
};
})();
