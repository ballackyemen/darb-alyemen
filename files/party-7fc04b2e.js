'use strict';
// After the monster falls: the freed family runs out from behind the rock, jumps for joy and throws flowers while the flag of Yemen goes up.
// Sanaa's prison: it stands behind the last fight. When the monster has fled, the player himself walks to the lock and opens it, and the prisoners run free.
const JAIL={
  at:545,                               // the middle of the gate, from the left end of the arena
  lock:44,                              // the lock, from the middle of the gate
  men:[{k:'free_c',from:83,to:334,h:18,ms:760},{k:'free_b',from:18,to:262,h:44,ms:700},{k:'free_a',from:-40,to:190,h:52,ms:660},{k:'free_d',from:-91,to:690,h:48,ms:740}], // from = where he stood behind the bars
  who:[424,492,560,626],                // where the family stands here, so that everyone fits
  make(st){const x=ARENA+JAIL.at;st.jail={x,state:'shut',pic:st.add.image(x,BASE+4,'jail_shut').setOrigin(.5,1).setDepth(1.2),men:[]}},
  start(st,done){const j=st.jail;Object.assign(j,{state:'wait',t:0,idle:0,done});st.locked=false;
    j.arrow=st.add.triangle(j.x+JAIL.lock,0,0,0,28,0,14,18,0xffd24a).setStrokeStyle(3,0x2a1620).setDepth(6);toast(X.openJail,5000);Snd.play('beep')},
  open(st){const j=st.jail;j.state='swing';j.t=0;st.locked=true;st.walk=0;st.hero.body.setVelocityX(0);j.arrow.destroy();$('#toast').hidden=true;Snd.play('creak');st.burst(j.x+JAIL.lock,BASE-68,0xffe679,16);
    j.pic.setTexture('jail_frame');j.door=st.add.image(j.x-51,BASE-6,'jail_door').setOrigin(0,1).setDepth(1.25);
    JAIL.men.forEach((m,i)=>j.men.push({...m,x:j.x+m.from,to:ARENA+m.to,at:j.x+(i-1.5)*14,wait:480+i*300,out:false,step:0,since:0,pic:st.add.image(j.x+m.from,BASE+2,m.k+'_n').setOrigin(.5,1).setDepth(1.1)}))},
  update(st,dt){
    const j=st.jail,s=dt/1000;if(j.state==='shut')return;j.t+=dt;
    if(j.state==='wait'){
      const d=j.x+JAIL.lock-st.hero.x,moving=keys.left||keys.right||keys.jump;j.arrow.setPosition(j.x+JAIL.lock,BASE-182+Math.round(Math.sin(j.t*.008)*6));
      j.pic.x=j.x+(Math.floor(j.t/90)%16<3?j.t/90&1?1:-1:0); // they shake the bars
      j.idle=moving?0:j.idle+dt;if(j.idle>7000&&!st.locked)st.locked=true;if(st.locked){st.walk=Math.sign(d);if(moving){st.locked=false;st.walk=0}} // nobody at the controls: he goes by himself
      if(Math.abs(d)<34&&st.hero.body.blocked.down){st.facing=1;j.pic.x=j.x;JAIL.open(st)}return}
    if(j.state==='swing'){const k=Math.min(1,j.t/420);j.door.setScale(Math.max(.04,Math.cos(k*Math.PI/2)),1);if(k===1){j.door.destroy();j.pic.setTexture('jail_open');j.state='free';Snd.play('slam');st.cameras.main.shake(160,.006);say(X.prisoners,X.prisonersThanks,2700)}}
    if(j.state==='free'&&j.t>2100){j.state='party';j.done()}
    for(const m of j.men){
      const t=j.t-m.wait;if(t<0){m.pic.setTexture(m.k+(Math.floor(j.t/170)%2?'_n':'_g'));continue}
      const goal=m.out?m.to:m.at,far=goal-m.x;let key,y=0,sy=1;
      if(Math.abs(far)>2){ // springing along: push off, fly, land
        m.x+=Math.sign(far)*Math.min(Math.abs(far),(m.out?235:190)*s);m.step+=dt/330;const c=m.step%1;y=(m.out?22:9)*Math.sin(Math.PI*c);key=c<.14||c>.88?'_n':c<.5?'_a':'_g';m.dir=Math.sign(far);const n=Math.floor(m.step);if(m.out&&n!==m.n){m.n=n;st.burst(m.x,BASE,0xf2d592,2)}m.since=j.t}
      else if(!m.out){m.out=true;m.pic.setDepth(3.1);continue}
      else{const c=((j.t-m.since)%m.ms)/m.ms;if(c<.16){key='_g';sy=1-.1*Math.sin(Math.PI*c/.16)}else if(c<.84){const k=(c-.16)/.68;y=m.h*4*k*(1-k);key=y>9?'_a':'_g'}else{key='_g';sy=1-.08*Math.sin(Math.PI*(c-.84)/.16)}}
      m.pic.setTexture(m.k+key).setFlipX(m.out&&Math.abs(far)>2&&m.dir<0).setScale(1,sy).setPosition(Math.round(m.x),Math.round(BASE+2-y));
    }
  }
};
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
    PARTY.who.forEach((w,i)=>{const f=st.jail?{...w,to:JAIL.who[i],then:0,last:w.girl?-1:0}:w;p.who.push({...f,to:ARENA+f.to,x:WORLD-70,dir:-1,v:0,step:0,at:0,pic:st.add.image(WORLD-70,BASE+3,f.k+'_r0').setOrigin(.5,1).setDepth(.9).setVisible(false)})});
    const x=p.pole0=ARENA+(st.jail?372:PARTY.pole);p.pole=[st.add.rectangle(x,BASE+2,8,0,0x2a1620),st.add.rectangle(x,BASE+2,4,0,0xe0c48a),st.add.circle(x,BASE,6,0xffd24a).setStrokeStyle(2,0x2a1620)];
    p.pole.forEach((q,i)=>{q.setDepth(2);if(i<2)q.setOrigin(.5,1)});p.flag=st.add.image(x+4,0,'yemen0').setOrigin(0,0).setDepth(2.1).setVisible(false);
    const skip=e=>{if(!e.repeat&&p.t>PARTY.skipAfter)end()},end=p.end=()=>{if(p.done)return;p.done=true;$('#post').hidden=true;removeEventListener('keydown',skip);removeEventListener('pointerdown',skip);if(scene===st)done()};
    addEventListener('keydown',skip);addEventListener('pointerdown',skip);
  },
  flower(st,p,x,y,vx,vy){p.flowers.push({x,y,vx,vy,spin:(Math.random()-.5)*.6,pic:st.add.image(x,y,'flower'+Math.floor(Math.random()*4)).setScale(1.5).setDepth(5)});if(p.flowers.length>60){const f=p.flowers.shift();f.pic.destroy()}},
  update(st,dt){
    const p=st.party,b=st.hero.body,s=dt/1000;p.t+=dt;
    // the fighter walks to his place, turns to them and jumps along
    const go=ARENA+(st.jail?108:165)-st.hero.x,still=b.blocked.down||b.touching.down;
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
    p.pole[0].setSize(8,h).setOrigin(.5,1);p.pole[1].setSize(4,h).setOrigin(.5,1);p.pole[2].setPosition(p.pole0,BASE-h).setVisible(h>0);
    if(p.t>2300)p.flag.setVisible(true).setTexture('yemen'+Math.floor(p.t/110)%6).setY(Math.round(BASE-100-k*(PARTY.tall-106)));
    if(k===1&&!p.top){p.top=true;Snd.play('win');for(const d of[20,70,120])st.burst(p.pole0+d,BASE-PARTY.tall+50,0xffe679,16)}
    if(!p.done&&p.t>PARTY.postAt){if(!p.post){p.post=true;PARTY.post(st)}PARTY.counts(p.t-PARTY.postAt)}
    if(p.t>PARTY.ms)p.end();
  }
};
