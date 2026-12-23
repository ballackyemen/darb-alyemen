'use strict';
// After the monster falls: the freed family runs out from behind the rock, jumps for joy and throws flowers while the flag of Yemen goes up.
const PARTY={
  ms:10500,         // how long it lasts before the results show
  turnAt:4400,      // when they turn to the flag and the girls run to it
  skipAfter:1500,   // from then on a tap or a key goes straight to the results
  // to = place in the arena, then = where a girl runs when the flag goes up, last = the way she faces there, h and ms = how high and how fast they jump
  who:[{k:'fam_little',girl:true,to:268,then:640,last:-1,wait:260,speed:255,stride:34,h:46,ms:640},{k:'fam_father',to:352,wait:0,speed:205,stride:44,h:0,ms:900},
    {k:'fam_sister',girl:true,to:438,then:694,last:-1,wait:140,speed:250,stride:42,h:54,ms:720},{k:'fam_brother',to:522,wait:420,speed:215,stride:42,h:20,ms:1040}],
  postAt:3000,      // when the journalist's post appears
  post(st){ // a post card with his picture; the numbers under it climb quickly
    const P=X.press,[big,small]=P.posts[stageNo]||[X.cityFreed+' '+X.cities[stageNo],''],q=$('#post'),put=(k,v)=>q.querySelector(k).textContent=v;
    q.querySelector('img').src=img(st,'press').src;put('b',P.name);put('bdi',P.handle);put('time',P.now);put('h3',big);put('p span',small);put('em',P.tag);q.hidden=false;$('#say').hidden=true;Snd.play('coin');
  },
  counts(t){const k=1-Math.pow(1-Math.min(1,t/3800),2),n=v=>Math.round(v*k).toLocaleString('ar-EG');$('#post').querySelectorAll('i span').forEach((e,i)=>{const v=n([1842,12650,48300][i]);if(e.textContent!==v)e.textContent=v})},
  pole:572,tall:252,
  start(st,done){
    const p=st.party={t:0,next:900,flowers:[],petals:[],who:[],top:false};Snd.play('win');Snd.music(true);say(X.family,X.familyThanks,2700);
    for(const f of PARTY.who)p.who.push({...f,to:ARENA+f.to,x:WORLD-70,dir:-1,v:0,step:0,at:0,pic:st.add.image(WORLD-70,BASE+3,f.k+'_r0').setOrigin(.5,1).setDepth(.9).setVisible(false)});
    const x=ARENA+PARTY.pole;p.pole=[st.add.rectangle(x,BASE+2,8,0,0x2a1620),st.add.rectangle(x,BASE+2,4,0,0xe0c48a),st.add.circle(x,BASE,6,0xffd24a).setStrokeStyle(2,0x2a1620)];
    p.pole.forEach((q,i)=>{q.setDepth(2);if(i<2)q.setOrigin(.5,1)});p.flag=st.add.image(x+4,0,'yemen0').setOrigin(0,0).setDepth(2.1).setVisible(false);
    const skip=e=>{if(!e.repeat&&p.t>PARTY.skipAfter)end()},end=p.end=()=>{if(p.done)return;p.done=true;$('#post').hidden=true;removeEventListener('keydown',skip);removeEventListener('pointerdown',skip);if(scene===st)done()};
    addEventListener('keydown',skip);addEventListener('pointerdown',skip);
  },
  flower(st,p,x,y,vx,vy){p.flowers.push({x,y,vx,vy,spin:(Math.random()-.5)*.6,pic:st.add.image(x,y,'flower'+Math.floor(Math.random()*4)).setScale(1.5).setDepth(5)});if(p.flowers.length>60){const f=p.flowers.shift();f.pic.destroy()}},
  update(st,dt){
    const p=st.party,b=st.hero.body,s=dt/1000;p.t+=dt;
    // the fighter walks to his place, turns to them and jumps along
    const go=ARENA+165-st.hero.x,still=b.blocked.down||b.touching.down;
    if(!p.there){st.walk=Math.abs(go)>12?Math.sign(go):0;if(!st.walk||p.t>4000){st.walk=0;p.there=true;st.facing=1}}
    else if(still&&p.t>(p.hop||0)){b.setVelocityY(-400);p.hop=p.t+900+Math.random()*500}
    // the family: run in, stop, then clap or jump; the girls run on to the flag when it goes up
    for(const f of p.who){
      let t=p.t-f.wait;if(t<0)continue;f.pic.setVisible(true);
      if(p.t>PARTY.turnAt+f.wait*.6&&!f.turned){f.turned=true;if(f.then)f.to=ARENA+f.then;else f.dir=1}
      const far=f.to-f.x;let key,sx=1,sy=1,y=0;
      if(Math.abs(far)>1){ // running: one picture per part of the step, a puff of dust as each foot lands
        f.dir=Math.sign(far);f.v=Math.min(f.speed,f.v+900*s,60+Math.abs(far)*6);f.x+=f.dir*Math.min(Math.abs(far),f.v*s);f.step+=f.v*s/f.stride;
        const n=Math.floor(f.step);if(n!==f.n){f.n=n;if(n%2&&f.x<WORLD-140)st.burst(f.x-f.dir*8,BASE,0xf2d592,2)}
        key='_r'+Math.floor(f.step%1*4);if(f.x<WORLD-150)f.pic.setDepth(f.girl?3.2:3);f.at=p.t;
      }else{
        f.v=0;t=p.t-f.at;
        if(f.arrived!==f.to){f.arrived=f.to;if(f.last)f.dir=f.last}
        const c=(t%f.ms)/f.ms; // one jump: crouch, fly, land
        if(f.h){const lift=.16,land=.86;
          if(c<lift){const k=Math.sin(Math.PI*c/lift);sy=1-.13*k;sx=1+.08*k}
          else if(c<land){const k=(c-lift)/(land-lift);y=f.h*4*k*(1-k);sy=1+.05*Math.abs(1-2*k)}
          else{const k=Math.sin(Math.PI*(c-land)/(1-land));sy=1-.09*k;sx=1+.06*k;if(!f.hit&&f.h>20){f.hit=true;st.burst(f.x,BASE,0xf2d592,4)}}
          if(c<lift)f.hit=false}
        if(f.girl)key=c>.5&&c<.93?'_d':'_u';else{const q=(t%260)/260;key=q<.42?'_c':0;if(!y)sy-=q<.42?.012:0}
      }
      if(f.girl&&typeof key==='string'&&key[1]!=='r')y=Math.max(0,y-3); // their toes point down while they jump
      f.pic.setTexture(f.k+key).setFlipX(f.dir>0).setScale(sx,sy).setPosition(Math.round(f.x),Math.round(BASE+3-y));
    }
    // flowers from their hands, landing around the fighter, and petals from the sky
    if(p.t>p.next){p.next=p.t+(p.done?420:130);const f=p.who[Math.floor(Math.random()*4)];if(Math.abs(f.x-f.to)<2)PARTY.flower(st,p,f.x+(Math.random()-.5)*36,f.pic.y-f.pic.height*.85,-210+Math.random()*290,-(300+Math.random()*170))}
    for(const f of p.flowers){if(f.down)continue;f.vy+=640*s;f.x+=f.vx*s;f.y+=f.vy*s;if(f.y>=BASE-4&&f.vy>0){f.y=BASE-4;f.down=true;f.pic.setDepth(2.5)}f.pic.setPosition(Math.round(f.x),Math.round(f.y)).rotation+=f.down?0:f.spin}
    if(p.t>700&&p.petals.length<34)p.petals.push({x:Math.random()*W,y:-10,o:Math.random()*6,v:55+Math.random()*50,pic:st.add.rectangle(0,0,6,4,[0xe8405c,0xfff4ec,0xf59ac0,0xffc94a][p.petals.length%4]).setScrollFactor(0).setDepth(6)});
    for(const q of p.petals){q.y+=q.v*s;if(q.y>BASE+6){q.y=-10;q.x=Math.random()*W}q.pic.setPosition(Math.round(q.x+Math.sin(p.t*.002+q.o)*22),Math.round(q.y)).setAngle(Math.round(Math.sin(p.t*.004+q.o)*3)*30)}
    // the pole rises, then the flag climbs it
    const h=Math.round(PARTY.tall*Phaser.Math.Clamp((p.t-1500)/500,0,1)),k=Phaser.Math.Easing.Sine.InOut(Phaser.Math.Clamp((p.t-2700)/2300,0,1));
    p.pole[0].setSize(8,h).setOrigin(.5,1);p.pole[1].setSize(4,h).setOrigin(.5,1);p.pole[2].setPosition(ARENA+PARTY.pole,BASE-h).setVisible(h>0);
    if(p.t>2300)p.flag.setVisible(true).setTexture('yemen'+Math.floor(p.t/110)%6).setY(Math.round(BASE-100-k*(PARTY.tall-106)));
    if(k===1&&!p.top){p.top=true;Snd.play('win');for(const d of[20,70,120])st.burst(ARENA+PARTY.pole+d,BASE-PARTY.tall+50,0xffe679,16)}
    if(!p.done&&p.t>PARTY.postAt){if(!p.post){p.post=true;PARTY.post(st)}PARTY.counts(p.t-PARTY.postAt)}
    if(p.t>PARTY.ms)p.end();
  }
};
