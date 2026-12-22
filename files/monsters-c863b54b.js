// One entry per stage monster. The engine (main.js) handles entrance, damage and defeat;
// each monster only decides how it moves, attacks and is drawn. st = the stage, o = the monster.
(()=>{
const toward=(st,o)=>Math.sign(st.hero.x-o.x)||-1;
function pick(st,o,list,t){o.state=list[o.turn++%list.length];o.t=t;o.shots=0;o.dir=toward(st,o)}
function rest(o,ms){o.state='rest';o.t=ms}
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
};
})();
