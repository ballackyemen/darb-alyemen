'use strict';
// Who is playing: a guest (nothing is kept) or a signed-in player (progress is kept online, with a copy on the device for when the internet drops).
window.Account=(()=>{
  const S=window.ONLINE||{},demo=window.DemoServer||null/* only in the test copy, which never touches real players */,base=(S.url||'').replace(/\/+$/,''),KEY=demo?'yemen.demo.session':'yemen.session';
  const box=(s,k,v)=>{try{if(v===undefined)return JSON.parse(s.getItem(k));v===null?s.removeItem(k):s.setItem(k,JSON.stringify(v))}catch{return null}};
  const local=(k,v)=>box(localStorage,k,v),visit=(k,v)=>box(sessionStorage,k,v),copy=o=>JSON.parse(JSON.stringify(o));
  let session=null,me=null,refreshing=null,timer=0,busy=null,again=false,lastPush=0;
  const A={mode:demo||base?'guest':'off',demo:!!demo,name:'',email:'',saved:true,chosen:false,google:!!demo||(S.google!==false&&location.protocol.startsWith('http')),onchange(){}};

  async function call(method,path,body,token,keep){
    if(demo)return demo.handle(method,path,body,token);
    const stop=new AbortController(),t=setTimeout(()=>stop.abort(),12000);
    try{
      const r=await fetch(base+path,{method,keepalive:!!keep,signal:stop.signal,headers:{apikey:S.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
      const x=await r.text();let json=null;try{json=x?JSON.parse(x):null}catch{}return{status:r.status,json};
    }catch{return{status:0,json:null}}finally{clearTimeout(t)}
  }
  const why=r=>{const j=r.json||{};return r.status===0?'offline':r.status===429?'busy':/^(not_signed_in|bad_name|name_taken|bad_save)$/.test(j.message)?j.message:j.error_code||(typeof j.code==='string'?j.code:'')||'unknown'};
  const fail=r=>{throw Object.assign(Error(why(r)),{status:r.status})};
  const keepSession=j=>{session={access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user?.id||session?.uid,email:j.user?.email||session?.email||''};local(KEY,session)};
  async function token(){
    if(!session)throw Error('not_signed_in');if(session.exp-Date.now()>60000)return session.access;
    refreshing??=(async()=>{const r=await call('POST','/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh});if(r.status===200)keepSession(r.json);else{if(r.status>=400&&r.status<500&&r.status!==429)leave();fail(r)}})().finally(()=>refreshing=null);
    await refreshing;return session.access;
  }
  async function rpc(name,args={},open=false){const t=session?await token().catch(e=>{if(open)return'';throw e}):'',r=await call('POST','/rest/v1/rpc/'+name,args,t);if(r.status<200||r.status>299)fail(r);return r.json}

  // Two copies of the progress that both moved on from "from": keep what was gained on each side.
  function merge(from,mine,theirs){
    const n=k=>Math.max(0,(theirs[k]||0)+(mine[k]||0)-(from[k]||0)),up={};for(const k in UPGRADES)up[k]=Math.max(mine.up?.[k]||0,theirs.up?.[k]||0);
    return{coins:n('coins'),total:n('total'),done:Math.max(mine.done||0,theirs.done||0),up,power:mine.power||theirs.power};
  }
  const cacheKey=()=>(demo?'yemen.demo.u.':'yemen.u.')+session.uid,store=()=>{if(me)local(cacheKey(),{base:me.base,rev:me.rev,sent:me.sent,d:Save.d,name:A.name})};
  // the answer to a save may be lost on the way; recognise it by its id instead of counting it twice
  const settle=(c,cloud)=>c.sent&&cloud.id===c.sent.id?c.sent:c.base;

  async function enter(){ // after signing in, or when the game opens with a remembered player
    const guest=A.mode==='guest'&&!me?copy(Save.d):null,cache=local(cacheKey());let row=null,offline=false;
    try{row=await rpc('my_player')}catch(e){if(!cache||!session||e.status>=400&&e.status<500)throw e;offline=true}
    const cloud=offline?cache.base:row?.save||{};let mine=cache?merge(offline?cache.base:settle(cache,cloud),cache.d,cloud):merge({},{},cloud);
    if(guest)mine=merge(Save.fresh(),guest,mine);
    me={base:cloud,rev:offline?cache.rev:row?.rev||0,sent:offline?cache.sent:null};A.mode='user';A.name=row?.name||cache?.name||'';A.email=session.email;Save.load(mine);store();A.saved=false;push();A.onchange();
  }
  function leave(){clearTimeout(timer);session=null;me=null;local(KEY,null);A.mode='guest';A.name=A.email='';A.chosen=false;Save.load(Save.fresh());A.onchange()}

  function push(keep){
    clearTimeout(timer);timer=0;if(!me)return Promise.resolve();if(busy){again=true;return busy}
    return busy=(async()=>{
      const who=me;
      try{
        for(let i=0;i<4&&me===who;i++){
          who.sent??={id:Math.random().toString(36).slice(2)+Date.now().toString(36),...copy(Save.d)}; // an unanswered save is sent again unchanged, so it can never count twice
          store();lastPush=Date.now();
          const r=await call('POST','/rest/v1/rpc/save_progress',{p_save:who.sent,p_rev:who.rev},await token(),keep);if(me!==who)return;if(r.status!==200)fail(r);
          const {id,...was}=who.sent,more=JSON.stringify(was)!==JSON.stringify(Save.d),from=r.json.ok?who.sent:settle(who,r.json.save);who.rev=r.json.rev;who.base=r.json.save;who.sent=null;Save.load(merge(from,Save.d,r.json.save));store();
          if(r.json.ok&&!more){A.saved=true;break}
        }
      }catch{A.saved=false;if(me===who&&!timer)timer=setTimeout(push,30000)}finally{busy=null;if(again&&me===who){again=false;changed()}}
    })();
  }
  function changed(now){if(A.mode!=='user')return;store();A.saved=false;if(now)push(true);else if(!timer)timer=setTimeout(push,Math.max(400,lastPush+10000-Date.now()))}

  const b64=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return Object.assign(A,{changed,merge,
    async signUp(email,password){const r=await call('POST','/auth/v1/signup',{email,password});if(r.status!==200)fail(r);if(!r.json.access_token)throw Error('confirm_email');keepSession(r.json);await A.enterOrOut()},
    async signIn(email,password){const r=await call('POST','/auth/v1/token?grant_type=password',{email,password});if(r.status!==200)fail(r);keepSession(r.json);await A.enterOrOut()},
    async enterOrOut(){try{await enter()}catch(e){session=null;local(KEY,null);throw e}},
    async googleIn(){
      if(demo){const r=await call('POST','/demo/google',{});keepSession(r.json);await A.enterOrOut();return}
      const v=b64(crypto.getRandomValues(new Uint8Array(48))),c=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
      visit('yemen.google',{v,guest:Save.d}); // the page leaves for Google and comes back, so carry the guest's progress along
      location.href=`${base}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin+location.pathname)}&code_challenge=${c}&code_challenge_method=s256`;await new Promise(()=>{});
    },
    async signOut(){await push();if(!A.saved)throw Error('offline');const t=session?.access;leave();call('POST','/auth/v1/logout?scope=local',undefined,t)},
    async rename(name){A.name=await rpc('set_name',{p_name:name});store()},
    async remove(){await rpc('delete_me');local(cacheKey(),null);leave()},
    async top(){return rpc('top_players',{},true)},
    push,
    async start(){ // runs behind the loading screen
      if(A.mode==='off')return;const q=new URLSearchParams(location.search),code=q.get('code'),trip=visit('yemen.google');
      if(trip&&(code||q.get('error')||q.get('error_description'))){
        history.replaceState(null,'',location.pathname);visit('yemen.google',null);if(trip.guest)Save.load(trip.guest);
        if(code){const r=await call('POST','/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:trip.v});if(r.status===200){keepSession(r.json);try{await A.enterOrOut();A.back=true}catch{A.problem='unknown'}}else A.problem=why(r)}else A.problem='google_cancelled';return}
      session=local(KEY);if(session){const s=session;let late=false;const open=enter().catch(e=>{if(session!==s)return;session=null;if(e.status===401||e.status===403)local(KEY,null)});await Promise.race([open,new Promise(r=>setTimeout(()=>{late=true;r()},6000))])}
    }});
})();
if(Account.mode!=='off'){addEventListener('online',()=>Account.changed());addEventListener('pagehide',()=>!Account.saved&&Account.changed(true));document.addEventListener('visibilitychange',()=>document.hidden&&!Account.saved&&Account.changed(true))}
