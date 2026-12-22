'use strict';
// Screens for players: guest or sign-in, name, account, and the leaderboard.
const P=X.players,safe=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),online=()=>Account.mode!=='off';
const problem=e=>P.errors[e?.message]||P.errors.unknown;
const G_LOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
// run something online with the buttons resting and any problem shown on the screen
async function doing(fn){
  const s=$('#screen'),b=[...s.querySelectorAll('button:not(:disabled)')],e=s.querySelector('.error');if(e){e.textContent=P.wait;e.classList.add('busy')}b.forEach(x=>x.disabled=true);
  try{await fn()}catch(x){b.forEach(q=>q.disabled=false);if(e?.isConnected){e.classList.remove('busy');e.textContent=problem(x)}else toast(problem(x),2600)}
}
const welcomed=next=>()=>Account.name?(next(),toast(`${P.hello} ${Account.name}`,2000)):nameScreen(next);

// next = what to show once the player has decided, back = where the back button leads
function signScreen(next,back){
  screen(`<h2>${P.how}</h2><div class="ways">${Account.google?`<button class="go google" id="google">${G_LOGO} ${P.google}</button>`:''}<button class="go" id="email">${P.email}</button><button class="go alt" id="guest">${P.guest}<small>${P.guestNote}</small></button></div><p class="error"></p>${Account.demo?`<p class="hint">${P.demo}</p>`:''}<button class="go shop" id="back">${X.back}</button>`,'sign');
  if(Account.google)on('#google',()=>doing(async()=>{await Account.googleIn();welcomed(next)()}));
  on('#email',()=>emailScreen(next,()=>signScreen(next,back)));on('#guest',()=>{Account.chosen=true;next()});on('#back',back);$('#screen .ways button').focus({preventScroll:true});
}
function emailScreen(next,back,fresh=true,email=''){
  screen(`<h2>${fresh?P.newAccount:P.signIn}</h2><form class="form" novalidate><label>${P.emailLabel}<input id="mail" type="email" dir="ltr" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="120"></label><label>${P.passLabel}<input id="pass" type="password" dir="ltr" autocomplete="${fresh?'new-password':'current-password'}" maxlength="72"></label><p class="error" role="alert"></p><button class="go" id="ok" type="submit">${fresh?P.create:P.signIn}</button><button class="go alt" id="other" type="button">${fresh?P.haveAccount:P.newAccount}</button><button class="go shop" id="back" type="button">${X.back}</button></form>${Account.demo?`<p class="hint">${P.demoPass}</p>`:''}`,'sign');
  $('#mail').value=email;on('#other',()=>emailScreen(next,back,!fresh,$('#mail').value));on('#back',back);
  $('#screen form').onsubmit=e=>{e.preventDefault();Snd.init();const m=$('#mail').value.trim(),p=$('#pass').value,err=$('#screen .error');
    if(!/^\S+@\S+\.\S+$/.test(m))return err.textContent=P.errors.validation_failed;if(p.length<6)return err.textContent=P.errors.weak_password;
    doing(async()=>{await(fresh?Account.signUp(m,p):Account.signIn(m,p));welcomed(next)()})};
  if(!isTouch)$(email?'#pass':'#mail').focus();
}
function nameScreen(next,cancel){
  screen(`<h2>${P.pickName}</h2><p>${P.nameNote}</p><form class="form" novalidate><label><input id="nick" maxlength="16" autocomplete="nickname" aria-label="${P.pickName}"></label><p class="error" role="alert"></p><button class="go" id="ok" type="submit">${P.save}</button>${cancel?`<button class="go shop" id="back" type="button">${X.back}</button>`:''}</form>`,'sign');
  $('#nick').value=Account.name;if(cancel)on('#back',cancel);$('#screen form').onsubmit=e=>{e.preventDefault();doing(async()=>{await Account.rename($('#nick').value);board.at=0;next()})};if(!isTouch)$('#nick').focus();
}
function accountScreen(){
  screen(`<h2>${safe(Account.name||P.account)}</h2><p dir="ltr" class="mail">${safe(Account.email)}</p><p id="kept"></p><p class="error" role="alert"></p><div><button class="go" id="back">${X.back}</button><button class="go alt" id="rename">${P.rename}</button><button class="go alt" id="out">${P.signOut}</button></div><button class="plain" id="gone">${P.remove}</button>`,'sign');
  const kept=()=>{const k=$('#kept');if(k)k.textContent=Account.saved?P.saved:P.notSaved};kept();if(!Account.saved)Account.push().then(kept);
  on('#back',titleScreen).focus({preventScroll:true});on('#rename',()=>nameScreen(accountScreen,accountScreen));on('#out',()=>doing(async()=>{await Account.signOut();titleScreen()}));
  on('#gone',()=>{screen(`<h2>${P.remove}</h2><p>${P.removeNote}</p><p class="error" role="alert"></p><button class="go alt" id="no">${X.back}</button><button class="go" id="yes">${P.removeYes}</button>`,'sign');on('#no',accountScreen).focus();on('#yes',()=>doing(async()=>{await Account.remove();board.at=0;titleScreen()}))});
}

// ---------------------------------------------------------------- leaderboard
const board={at:0,rows:null,wait:null};
function getBoard(){if(board.rows&&Date.now()-board.at<30000)return Promise.resolve(board.rows);return board.wait??=Account.top().then(r=>{board.rows=r;board.at=Date.now();return r}).finally(()=>board.wait=null)}
const boardRow=r=>`<li class="${r.me?'me':''} ${r.place<4?'p'+r.place:''}"><i>${ar(r.place)}</i><span>${safe(r.name)}</span><b>${ar(r.total)} <img src="${ART.coin0}" alt=""></b></li>`;
// the five best, on the opening screen
function topBox(){
  if(!online())return;const a=document.createElement('aside');a.id='top';a.innerHTML=`<h3>${P.board}</h3><ol><li class="none">${P.wait}</li></ol><button class="plain" id="allTop">${P.all}</button>`;$('#screen').append(a);on('#allTop',()=>boardScreen(titleScreen));
  getBoard().then(rows=>{if(!a.isConnected)return;const mine=rows.find(r=>r.me&&r.place>5);a.querySelector('ol').innerHTML=rows.length?rows.slice(0,mine?4:5).map(boardRow).join('')+(mine?boardRow(mine):''):`<li class="none">${P.empty}</li>`}).catch(()=>{if(a.isConnected)a.querySelector('.none').textContent=P.errors.offline});
}
function boardScreen(back){
  screen(`<h2>${P.board}</h2><p class="hint">${P.boardNote}</p><ol class="board" tabindex="0"><li class="none">${P.wait}</li></ol><button class="go" id="back">${X.back}</button>${Account.mode==='guest'?`<button class="go alt" id="join">${P.join}</button>`:''}`,'ranks');
  on('#back',back).focus({preventScroll:true});if($('#join'))on('#join',()=>signScreen(()=>{board.at=0;boardScreen(back)},()=>boardScreen(back)));const list=$('#screen .board');
  getBoard().then(rows=>{if(!list.isConnected)return;list.innerHTML=rows.length?rows.map(boardRow).join(''):`<li class="none">${P.empty}</li>`;const me=list.querySelector('.me');if(me)list.scrollTop=me.offsetTop-list.clientHeight/2}).catch(e=>{if(list.isConnected)list.innerHTML=`<li class="none">${problem(e)}</li>`});
}
