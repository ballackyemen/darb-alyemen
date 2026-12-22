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
};
})();
