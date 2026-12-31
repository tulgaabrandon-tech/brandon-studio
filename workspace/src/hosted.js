// ================= Own hosting: Supabase store with the same API the app already uses =================
var CFG = window.BO_CONFIG || {};
function deepMerge(a,b){ Object.keys(b).forEach(function(k){ var v=b[k]; if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])) deepMerge(a[k],v); else a[k]=v; }); return a; }
function supaDB(sb, table){
  table=table||'docs';
  var cache={}, listeners={}, noRpc=false;
  function snap(col){ var m=cache[col]||{}; return {docs:Object.keys(m).map(function(id){ var v=m[id]; return {id:id, exists:true, data:function(){ return v; }, metadata:{fromCache:false}}; }), metadata:{fromCache:false, hasPendingWrites:false}}; }
  function emit(col){ (listeners[col]||[]).forEach(function(l){ l(snap(col)); }); }
  function chk(r){ if(r && r.error){ var e=r.error; throw {code:(e.code==='42501'||/permission|policy/i.test(e.message||''))?'invalid_argument':'unavailable', pg:e.code||'', message:e.message}; } return r; }
  sb.channel(table+'-live').on('postgres_changes', {event:'*', schema:'public', table:table}, function(p){
    var r=(p.new&&p.new.col)?p.new:p.old; if(!r||!r.col) return;
    cache[r.col]=cache[r.col]||{};
    if(p.eventType==='DELETE') delete cache[r.col][r.id]; else cache[r.col][r.id]=p.new.data;
    emit(r.col);
  }).subscribe();
  function load(col){ return sb.from(table).select('id,data').eq('col',col).then(function(r){ chk(r); cache[col]={}; (r.data||[]).forEach(function(x){ cache[col][x.id]=x.data; }); emit(col); }); }
  function split(path){ var i=path.indexOf('/'); return [path.slice(0,i), path.slice(i+1)]; }
  function row(col,id,data){ return {col:col, id:id, data:data, updated_at:new Date().toISOString()}; }
  return {
    reload:function(){ return Promise.all(Object.keys(listeners).map(function(c){ return load(c).catch(function(){}); })); },
    collection:function(col){ return { onSnapshot:function(cb, err){ (listeners[col]=listeners[col]||[]).push(cb); load(col).catch(function(e){ if(err) err(e); }); return function(){}; } }; },
    doc:function(path){
      var p=split(path), col=p[0], id=p[1];
      function whole(full){ (cache[col]=cache[col]||{})[id]=full; return sb.from(table).upsert(row(col,id,full)).then(chk); }
      function rpc(fn, args, full){
        if(table!=='docs' || noRpc) return whole(full);
        (cache[col]=cache[col]||{})[id]=full;
        return sb.rpc(fn, args).then(function(r){
          if(r && r.error && (r.error.code==='PGRST202' || r.error.code==='42883' || /function|schema cache/i.test(r.error.message||''))){ noRpc=true; return whole(full); }
          // the row may not exist yet (first save of a new record): write it whole
          if(r && !r.error && r.data===false) return whole(full);
          return chk(r);
        });
      }
      return {
        get:function(){ return sb.from(table).select('data').eq('col',col).eq('id',id).maybeSingle().then(function(r){ chk(r); var v=r.data&&r.data.data; return {exists:!!v, data:function(){ return v; }}; }); },
        set:function(data){ (cache[col]=cache[col]||{})[id]=data; return sb.from(table).upsert(row(col,id,data)).then(chk); },
        update:function(data){ var cur=clone((cache[col]||{})[id]||{}); deepMerge(cur,data); (cache[col]=cache[col]||{})[id]=cur; return sb.from(table).upsert(row(col,id,cur)).then(chk); },
        delete:function(){ if(cache[col]) delete cache[col][id]; return sb.from(table).delete().eq('col',col).eq('id',id).then(chk); },
        // Field-level writes through the doc_merge / doc_push / doc_set SQL functions (supabase/merge.sql).
        // If those functions are not installed yet, fall back to saving the whole record, as before.
        merge:function(data, full){ return rpc('doc_merge', {p_col:col, p_id:id, p_patch:data}, full); },
        push:function(keyPath, item, full){ return rpc('doc_push', {p_col:col, p_id:id, p_path:keyPath.map(String), p_item:item}, full); },
        setPath:function(keyPath, value, full){ return rpc('doc_set', {p_col:col, p_id:id, p_path:keyPath.map(String), p_value:value}, full); },
        acquire:function(){ return sb.from(table).insert(row('locks', col+':'+id, {at:new Date().toISOString()})).then(function(r){ return {acquired:!r.error}; }); }
      };
    }
  };
}
var SB=null, REMEMBER_MS=12*3600*1000;
// Two ways in, side by side until everyone has moved:
//  own login: email and password, S.acct says who it is ("members" table). No PIN, no list of names.
//  old login: the shared studio password, then a name and a PIN. S.acct stays null.
S.acct=null; S.oldLogin=false; S.logins=null;
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
function bootHosted(){
  SB=window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {auth:{persistSession:true, autoRefreshToken:true}});
  S.hosted=true;
  // the login ended somewhere else (a new password, or removed from the team): back to the sign-in screen
  SB.auth.onAuthStateChange(function(ev){ if(ev==='SIGNED_OUT' && S.mode!=='login' && !S.leaving){ S.leaving=true; forgetMe(); location.reload(); } });
  SB.auth.getSession().then(function(r){
    if(r.data && r.data.session) whoAmI(r.data.session); else { S.mode='login'; render(); }
  }).catch(function(){ S.mode='login'; render(); });
}
// Whose login is this? No row in "members" means the old shared one.
function whoAmI(ses){
  var uid=ses&&ses.user&&ses.user.id||'', tries=0;
  function known(m){
    S.acct=m?{uid:uid, person:m.person_id, role:m.role, admin:!!m.admin}:null;
    lsSet('bo.acct', JSON.stringify({uid:uid, person:m?m.person_id:'', role:m?m.role:'', admin:!!(m&&m.admin)}));
    if(m && m.must_change){ S.mode='newpass'; render(); return; }
    startHosted();
  }
  function ask(){
    return SB.from('members').select('person_id,role,admin,must_change').eq('user_id',uid).maybeSingle().then(function(r){
      if(r.error){ if(/^(PGRST205|42P01)$/.test(r.error.code||'')) return known(null); throw r.error; } // the table is not there yet: old login only
      known(r.data);
    }).catch(function(){
      // no connection: this device already knows who it belongs to
      var c=null; try{ c=JSON.parse(lsGet('bo.acct')||'null'); }catch(e){}
      if(c && c.uid===uid && uid){ S.acct=c.person?{uid:uid, person:c.person, role:c.role, admin:c.admin}:null; startHosted(); return; }
      S.slow=true; render(); setTimeout(ask, Math.min(15000, 1500*(++tries)));
    });
  }
  return ask();
}
function startHosted(){
  DB=supaDB(SB); S.uid='studio'; S.slow=false;
  if(S.acct){ S.remember=S.acct.person; setAdmin(S.acct.admin?S.acct.person:null); startLive(); return; }
  // a device remembers its last person for 12 hours; after that, the PIN again
  try{ var rm=localStorage.getItem('bo.me'), at=+localStorage.getItem('bo.meAt')||0; if(rm && Date.now()-at<REMEMBER_MS) S.remember=rm; else { localStorage.removeItem('bo.me'); localStorage.removeItem('bo.meAt'); } }catch(e){}
  try{ var ad=sessionStorage.getItem('bo.admin'); if(ad) S.admin=ad; }catch(e){}
  startLive();
}
function signIn(email, pw){
  return SB.auth.signInWithPassword({email:email, password:pw}).then(function(r){ if(r.error) throw r.error; S.mode='loading'; render(); return whoAmI(r.data.session); });
}
function forgetMe(){ ['bo.me','bo.meAt','bo.acct'].forEach(function(k){ lsSet(k,null); }); setAdmin(null); }
function signOut(){
  if(UNSAVED>0){ toast(L('Some changes are not saved yet. Wait a moment, then sign out.')); return; }
  S.leaving=true; lockFinance(); forgetMe();
  SB.auth.signOut({scope:'local'}).catch(function(){}).then(function(){ location.reload(); });
}
function loginErr(e){
  if(e && (e.code==='invalid_credentials' || e.status===400)) return L(S.oldLogin?'That password is not right.':'That email or password is not right.');
  if(e && e.status===429) return L('Too many tries. Wait a minute and try again.');
  return L("Can't reach the studio. Check your connection.");
}
function loginPage(title, lede, form){
  return '<div class="login" style="justify-content:center"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><div class="eyebrow">BrandOn Studio</div><h1 class="display">'+esc(title)+'</h1><p class="lede" style="text-align:center">'+esc(lede)+'</p>'+form+langSeg()+'</div></div>';
}
function lgField(id, label, type, auto){ return '<label class="lg-l" for="'+id+'">'+esc(label)+'</label><input class="input" id="'+id+'" type="'+type+'" autocomplete="'+auto+'"'+(type==='email'?' inputmode="email" autocapitalize="none" spellcheck="false" value="'+esc(S.lem||'')+'"':'')+'>'; }
function vLogin(){
  if(S.oldLogin) return loginPage(L('Studio login'), L('Enter the studio password once on this device. After that, everyone uses their own PIN.'),
    '<form data-form="studio" class="card lg" data-key="old">'+lgField('spw', L('Studio password'), 'password', 'current-password')+'<button class="btn primary xl" type="submit">'+esc(L('Open the studio'))+'</button><p class="err" id="lerr" role="alert"></p><button class="lnk" type="button" data-act="loginkind">'+esc(L('Sign in with my own email'))+'</button></form>');
  return loginPage(L('Sign in'), L('Use your own email and password. This device remembers you.'),
    '<form data-form="own" class="card lg" data-key="own">'+lgField('lem', L('Email'), 'email', 'username')+lgField('lpw', L('Password'), 'password', 'current-password')+'<button class="btn primary xl" type="submit">'+esc(L('Sign in'))+'</button><p class="err" id="lerr" role="alert"></p><p class="muted s13" style="margin:0">'+esc(L('Forgot your password? Ask Tulgaa, Suvdaa or Reka for a new one.'))+'</p><button class="lnk" type="button" data-act="loginkind">'+esc(L('I only have the studio password'))+'</button></form>');
}
// First time in with a temporary password: choose your own before anything else
function passFields(){ return lgField('np1', L('New password'), 'password', 'new-password')+lgField('np2', L('Repeat it'), 'password', 'new-password'); }
function vNewPass(){
  return loginPage(L('Choose your own password'), L('At least 8 characters. Only you will know it.'),
    '<form data-form="newpass" class="card lg" data-key="new">'+passFields()+'<button class="btn primary xl" type="submit">'+esc(L('Save and open the studio'))+'</button><p class="err" id="lerr" role="alert"></p><button class="lnk" type="button" data-act="signout">'+esc(L('Sign out'))+'</button></form>');
}
function savePassword(){
  var a=$('#np1').value, b=$('#np2').value, er=$('#lerr');
  er.textContent='';
  if(a.length<8){ er.textContent=L('Use at least 8 characters.'); $('#np1').focus(); return; }
  if(a!==b){ er.textContent=L('The two passwords did not match.'); $('#np2').value=''; $('#np2').focus(); return; }
  if(S.passBusy) return; S.passBusy=true;
  var first=S.mode==='newpass';
  SB.auth.updateUser({password:a}).then(function(r){
    if(r.error) throw r.error;
    return first?accounts('changed'):null;
  }).then(function(){
    S.passBusy=false;
    if(first){ S.mode='loading'; render(); startHosted(); } else { S.modal=null; render(); toast(L('Your password is changed.')); }
  }).catch(function(e){
    S.passBusy=false; var x=$('#lerr'); if(!x) return;
    x.textContent=e&&e.code==='same_password'?L('Choose a password you have not used here before.'):e&&e.code==='weak_password'?L('That password is too easy to guess. Try a longer one.'):e&&e.code==='reauthentication_needed'?L('Sign out, sign in again, then change it.'):L('Could not save it. Try again.');
  });
}
// ---------- logins for the team (Edge Function "accounts") ----------
function accounts(action, args){
  return SB.auth.getSession().then(function(r){
    var tk=r.data&&r.data.session&&r.data.session.access_token; if(!tk) throw {code:'signed_out'};
    return fetch(CFG.supabaseUrl+'/functions/v1/accounts',{method:'POST', headers:{'content-type':'application/json', apikey:CFG.supabaseAnonKey, authorization:'Bearer '+tk}, body:JSON.stringify(Object.assign({action:action},args||{}))});
  }).then(function(r){ return r.json().then(function(j){ if(!r.ok || j.error) throw {code:j.error||'failed'}; return j; }); });
}
function runsLogins(){ return !!(S.acct && (S.acct.admin || S.acct.role==='pm')); }
function loadLogins(){
  if(!runsLogins()) return;
  accounts('list').then(function(j){ var m={}; j.people.forEach(function(p){ m[p.id]=p; }); S.logins=m; softRender(); }).catch(function(){ if(!S.logins){ S.logins={failed:true}; softRender(); } });
}
function loginOf(pid){ return S.logins && !S.logins.failed && S.logins[pid] || null; }
function loginProblem(e){
  return L({bad_email:'That email does not look right.', email_taken:'That email already has a login. Use another one.', has_login:'This person already has a login.', no_login:'This person has no login yet.', not_allowed:'You are not allowed to do that.'}[e&&e.code]||'Could not do it. Try again in a moment.');
}
function makeLogin(){
  var md=S.modal; if(md.busy) return; var em=$('#lge')?$('#lge').value.trim():'';
  if(!md.reset && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){ $('#lgerr').textContent=L('That email does not look right.'); $('#lge').focus(); return; }
  md.busy=true; md.email=em||md.email; md.err=''; renderModal();
  accounts(md.reset?'reset':'create',{person:md.id, email:em}).then(function(j){ md.busy=false; md.done=j; if(S.modal===md) renderModal(); loadLogins(); })
    .catch(function(e){ md.busy=false; md.err=loginProblem(e); if(S.modal===md) renderModal(); });
}
function loginBody(md){
  var p=person(md.id), er='<p class="err" id="lgerr" role="alert">'+esc(md.err||'')+'</p>';
  if(md.done){
    return '<h2>'+esc(L('Login ready: {name}',{name:p.name}))+'</h2><div class="lg-new"><span>'+esc(L('Email'))+'</span><b>'+esc(md.done.email)+'</b><span>'+esc(L('Temporary password'))+'</span><b class="lg-pw">'+esc(md.done.password)+'</b></div>'+
      '<p class="muted s13" style="margin:0">'+esc(L('Send both to {name} privately. The password shows only now. At the first sign-in they choose their own.',{name:p.name}))+'</p>'+
      '<div class="m-a"><button class="btn" data-act="copylogin">'+esc(L('Copy both'))+'</button><button class="btn primary xl" data-act="close">'+esc(L('Done'))+'</button></div>';
  }
  if(md.reset) return '<h2>'+esc(L('New password for {name}?',{name:p.name}))+'</h2><p style="margin:0">'+esc(L('The old password stops working and {name} is signed out everywhere. You get a temporary password to send.',{name:p.name}))+'</p>'+er+
    '<div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="makelogin"'+(md.busy?' disabled':'')+'>'+esc(L('Make a new password'))+'</button></div>';
  return '<h2>'+esc(L('Create a login: {name}',{name:p.name}))+'</h2>'+field(L('Email'), '<input class="input" id="lge" type="email" inputmode="email" autocapitalize="none" autocomplete="off" spellcheck="false" value="'+esc(md.email||'')+'">')+
    '<p class="muted s13" style="margin:0">'+esc(L('You get a temporary password to send to them.'))+'</p>'+er+
    '<div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="makelogin"'+(md.busy?' disabled':'')+'>'+esc(L('Create login'))+'</button></div>';
}

// ================= PIN per person =================
function sha(text){
  if(!(window.crypto&&crypto.subtle)) return Promise.resolve(btoa(unescape(encodeURIComponent(text))));
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function(b){ return Array.prototype.map.call(new Uint8Array(b),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); });
}
function pinHash(pid,pin){ return sha('brandon:'+pid+':'+pin); }
function enterAs(pid){
  if(!mayOpen(pid)) return;
  if(!S.acct && person(pid).admin) setAdmin(pid);
  S.me=pid; S.trail=[]; S.allAnn=false; S.view=null; S.recurDone=false; S.layout={}; S.sel=[];
  // while the super admin is inside someone else's account, this device still remembers the admin
  if(S.hosted && !S.acct){ try{ var keepMe=adminOn()&&S.admin!==pid?S.admin:pid; if(localStorage.getItem('bo.me')!==keepMe) localStorage.setItem('bo.meAt', String(Date.now())); localStorage.setItem('bo.me', keepMe); }catch(e){} }
  S.modal=null; go(home()); setTimeout(openDeepLink,60);
}
// ================= Super admin =================
// After the admin has come in with their own PIN (or on their own remembered device), this browser tab opens
// any account without that person's PIN, until the admin locks it. Everyone else always needs their own PIN.
function setAdmin(pid){ S.admin=pid; try{ if(pid) sessionStorage.setItem('bo.admin',pid); else sessionStorage.removeItem('bo.admin'); }catch(e){} }
function adminOn(){ return !!(S.admin && person(S.admin).admin); }
// with an own login the PIN is not used: you are yourself, and only the super admin opens other accounts
function mayOpen(pid){ return !S.acct || S.acct.admin || pid===S.acct.person; }
function needsPin(pid){ return !S.acct && S.hosted && S.remember!==pid && !adminOn(); }
function pinBody(md){
  var p=person(md.id), create=!p.pinHash||md.change;
  var title=create?(md.step2?L('Repeat your PIN'):md.change?L('Now choose your own 4-digit PIN'):L('Create your 4-digit PIN')):L('Enter your PIN');
  return '<div style="display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">'+av(p,true)+'<h2>'+esc(p.name)+'</h2><p class="muted" style="margin:-6px 0 0">'+esc(title)+'</p>'+
    '<input class="input pin-in" id="pin" inputmode="numeric" autocomplete="one-time-code" maxlength="4" pattern="[0-9]*" aria-label="PIN" style="width:180px;text-align:center;font-size:28px;letter-spacing:.5em;font-weight:800">'+
    '<p class="err" id="pinerr" role="alert"></p>'+(create?'':'<p class="muted s13" style="margin:0">'+esc(L('Forgot it? Ask Tulgaa, Suvdaa or Reka to reset your PIN.'))+'</p>')+'</div><div class="m-a" style="justify-content:center"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button></div>';
}
function checkPin(val){
  var md=S.modal, p=person(md.id);
  if(!/^\d{4}$/.test(val)) return;
  pinHash(p.id,val).then(function(h){
    if(!p.pinHash || md.change){
      if(!md.step2){ md.first=h; md.step2=true; renderModal(); focusPin(); return; }
      if(h!==md.first){ md.step2=false; md.first=null; renderModal(); $('#pinerr').textContent=L('The two PINs did not match. Try again.'); focusPin(); return; }
      p.pinHash=h; delete p.pinTemp; persist('people',p); enterAs(p.id); toast(L('PIN saved. Use it next time you switch to {name}.',{name:p.name}));
      return;
    }
    // a temporary PIN from Tulgaa works once: then the person chooses their own
    if(h===p.pinHash && p.pinTemp){ md.change=true; md.step2=false; md.first=null; renderModal(); focusPin(); return; }
    if(h===p.pinHash) enterAs(p.id);
    else { $('#pin').value=''; $('#pinerr').textContent=L('Wrong PIN. Try again.'); var m=document.querySelector('#modal .modal'); if(m){ m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); } }
  });
}
function focusPin(){ setTimeout(function(){ var x=$('#pin'); if(x){ x.value=''; x.focus(); } },30); }
document.addEventListener('input', function(e){ if(e.target.id==='pin'){ e.target.value=e.target.value.replace(/\D/g,'').slice(0,4); if(e.target.value.length===4) checkPin(e.target.value); } });

// ================= Deep links from Telegram (#task=ID) =================
function openDeepLink(){
  var m=/task=([\w-]+)/.exec(location.hash||''); if(!m||!S.me) return;
  var t=task(m[1]); try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){ location.hash=''; }
  if(!t) return;
  if(t.versions.length){ S.task=t.id; S.ver=null; pushGo('review'); } else revealTask(t.id);
}
// a Telegram link tapped while the studio is already open
window.addEventListener('hashchange', function(){ if(S.me) openDeepLink(); });

// ================= Telegram =================
function tgOn(){ return !!CFG.botUsername; }
function connectTelegram(){
  var p=me(), code=(Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4));
  p.tgCode=code; patch('people',p.id,{tgCode:code});
  setTimeout(function(){ window.open('https://t.me/'+encodeURIComponent(CFG.botUsername)+'?start='+code,'_blank','noopener'); },300);
  toast(L('Telegram opens. Tap Start and you are connected.'));
}

// ================= Project templates =================
var TEMPLATES={
  logo:{label:'Logo', tasks:[['Research and moodboard','designer',.2],['Logo directions','designer',.5],['Refine the chosen direction','designer',.75],['Logo book','designer',.95]]},
  brand:{label:'Branding', tasks:[['Research and moodboard','designer',.15],['Logo directions','designer',.35],['Color and type','designer',.55],['Applications and mockups','designer',.75],['Brandbook','designer',.95]]},
  deck:{label:'Deck', tasks:[['Content structure','designer',.25],['Design direction, 3 slides','designer',.5],['Full deck','designer',.85],['Final fixes','designer',1]]},
  story:{label:'Storyboard', tasks:[['Idea and script','video',.3],['Storyboard frames','designer',.7],['Final storyboard','designer',1]]},
  video:{label:'Video', tasks:[['Script and shot list','video',.25],['Shoot','video',.5,true],['Edit v1','video',.75],['Color and sound','video',1]]},
  social:{label:'Monthly social', tasks:[], recur:[['Weekly posts','designer'],['Weekly reel','video']]},
  custom:{label:'Custom', tasks:[]}
};
function leastBusy(role){ var c=S.people.filter(function(p){ return p.role===role; }).sort(function(a,b){ return active(a.id)-active(b.id); })[0]; return (c||crew()[0]||me()).id; }
function templateTasks(type, deadline, pid, by, cid){
  var tp=TEMPLATES[type]; if(!tp) return [];
  var span=Math.max(1, days(deadline||iso(d(14)))), load={};
  S.people.forEach(function(p){ load[p.id]=active(p.id); });
  function pickFor(role){ var c=S.people.filter(function(p){ return p.role===role; }).sort(function(a,b){ return load[a.id]-load[b.id]; })[0]; var id=(c||crew()[0]||me()).id; load[id]=(load[id]||0)+1; return id; }
  return tp.tasks.map(function(t){ var off=Math.max(1, Math.round(t[2]*span)); return {id:newId('t'), project:pid, clientId:cid||'', title:L(t[0]), who:'', team:[], due:iso(d(off)), status:'todo', by:by, created:iso(TODAY), versions:[], brief:'', shoot:t[3]?'?':''}; });
}

// ================= Repeating work for retainers =================
function periodKey(every){ if(every==='month') return 'M'+iso(TODAY).slice(0,7); var mon=new Date(TODAY); mon.setDate(mon.getDate()-((mon.getDay()+6)%7)); return 'W'+iso(mon); }
function periodDue(every){ if(every==='month'){ var x=new Date(TODAY.getFullYear(), TODAY.getMonth()+1, 0); return iso(x); } var f=new Date(TODAY); f.setDate(f.getDate()+((5-f.getDay()+7)%7)); return iso(f); }
function periodLabel(every){ var due=fromIso(periodDue(every)); return every==='month'?(LANG==='mn'?(due.getMonth()+1)+'-р сар':MON_EN[due.getMonth()]):L('week of {d}',{d:md(due)}); }
function runRecurring(){
  S.projects.filter(function(p){ return p.recur && p.recur.items && p.recur.items.length && !p.archived; }).forEach(function(p){
    var key=periodKey(p.recur.every); if(p.recur.last===key) return;
    var make=function(){
      if(p.recur.last===key) return;
      p.recur.items.forEach(function(it){ add('tasks',{id:newId('t'), project:p.id, clientId:p.clientId||'', title:it[0]+' · '+periodLabel(p.recur.every), who:leastBusy(it[1]), due:periodDue(p.recur.every), status:'todo', by:p.pm, created:iso(TODAY), versions:[], brief:'', shoot:'', recurring:true}); });
      p.recur.last=key; persist('projects',p); softRender();
    };
    if(S.mode==='live' && DB) DB.doc('meta/recur-'+p.id+'-'+key).acquire({holder:S.me||'x', ttlMs:600000}).then(function(r){ if(r.acquired) make(); }).catch(function(){});
    else make();
  });
}

// ================= Export to spreadsheet =================
function exportCsv(){
  if(window.claude && !S.hosted){ toast(L('Could not download here. Open the hosted version to export.')); return; }
  var rows=[[L('Client'),L('Project'),L('Task'),L('Who'),L('Status'),L('Due'),L('Versions'),L('Last decision')]];
  S.tasks.forEach(function(t){ var p=taskProj(t), v=last(t); rows.push([p.client,p.name,t.title,whoLabel(t),L(STATUS[t.status]),t.due,t.versions.length,v&&v.decision?L(v.decision==='approved'?'Approved':'Sent back with notes'):'']); });
  var csv='﻿'+rows.map(function(r){ return r.map(function(c){ c=String(c==null?'':c); return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c; }).join(','); }).join('\n');
  try{ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='brandon-studio-'+iso(TODAY)+'.csv'; document.body.appendChild(a); a.click(); a.remove(); toast(L('Spreadsheet downloaded')); }
  catch(e){ toast(L('Could not download here. Open the hosted version to export.')); }
}
