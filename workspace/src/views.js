// ================= What should this person do next? =================
function rank(t){ if(changesAsked(t)) return 0; if(t.status==='doing') return 1+days(t.due)/100; if(t.status==='todo') return 2+days(t.due)/100; return 9; }
function verb(t){
  if(multi(t) && isMember(t,S.me)){
    if(partDone(t,S.me) || t.status==='done' || t.status==='review') return null;
    if(changesAsked(t)) return {label:L('Send fixed version'), act:'submit'};
    if(t.status==='todo') return {label:L('Start'), act:'start'};
    return {label:L('My part is done'), act:'partdone'};
  }
  if(changesAsked(t)) return {label:L('Send fixed version'), act:'submit'};
  if(t.status==='doing') return {label:L('Send your work'), act:'submit'};
  if(t.status==='todo') return {label:L('Start'), act:'start'};
  return null;
}
function sentence(t){
  if(multi(t) && isMember(t,S.me) && t.status!=='done' && partDone(t,S.me)){ var left=partsLeft(t); return left.length?L('Your part is done. Waiting for {names}.',{names:left.map(function(id){ return person(id).name; }).join(', ')}):t.status==='review'?L('Waiting for {name} to review',{name:pmOf(t).name}):L('Approved'); }
  if(t.status==='review' && unassigned(t)) return L('Waiting for a PM to review');
  if(changesAsked(t)) return L('{name} asked for changes',{name:pmOf(t).name});
  if(t.status==='doing') return L('You are working on this');
  if(t.status==='todo') return L('Not started yet');
  if(t.status==='review') return L('Waiting for {name} to review',{name:pmOf(t).name});
  return L('Approved');
}
function home(){ return isExec()?'dash':isPM()?'needs':'home'; }
function greeting(){
  var h=new Date().getHours();
  if(h>=5&&h<11) return L('Good morning');
  if(h>=11&&h<17) return L('Good afternoon');
  if(h>=17&&h<23) return L('Good evening');
  return L('Working late');
}
function today(){ return dowLong(TODAY)+' · '+md(TODAY); }

// ================= Images =================
function imgUrl(f){ if(f&&f.path) return signedUrl(f.path); var u=String(f&&f.url||''); return (/^https:\/\//i.test(u)||/^data:image\//i.test(u))?u:''; }
function cover(t){
  var v=last(t); if(!v) return null;
  var f=v.files.filter(function(f){return f.kind==='image'&&(f.path||imgUrl(f));})[0];
  if(f) return {src:imgUrl(f)};
  var yt=v.files.filter(function(f){return f.kind==='youtube';})[0];
  if(yt) return {src:ytThumb(yt.id), yt:true};
  var dr=v.files.filter(function(f){return f.kind==='drive';})[0];
  if(dr) return {src:'https://drive.google.com/thumbnail?id='+encodeURIComponent(dr.id)+'&sz=w1200', drive:true};
  return null;
}
function coverHtml(t, ph){
  var c=cover(t);
  if(!c) return ph||'<div class="ph">'+ICON.link+'</div>';
  if(!c.src) return '<div class="ph">'+ICON.image+'</div>';
  if(c.yt) return '<img src="'+esc(c.src)+'" alt="" loading="lazy" class="ytcov"><span class="ytplay">'+ICON.play+'</span>';
  return (c.drive?'<div class="ph">'+ICON.drive+'</div>':'')+'<img src="'+esc(c.src)+'" alt="" loading="lazy"'+(t.sample?' class="sample"':'')+(c.drive?' data-fallback':'')+'>';
}

// ================= Planner helpers =================
function shootsAsEvents(){ return S.tasks.filter(function(t){return t.shoot&&t.status!=='done';}).map(function(t){ return {id:'s'+t.id, task:t.id, date:t.due, time:'', title:t.title, kind:'shoot', who:[t.who], place:t.shoot, auto:true}; }); }
function allEvents(){ return S.events.concat(shootsAsEvents()).sort(function(a,b){ return (a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')); }); }
function forMe(e){ return e.who==='all' || (e.who||[]).indexOf(S.me)>=0; }
function whoLine(e){ return e.who==='all'?L('Everyone'):(e.who||[]).map(function(id){return person(id).name;}).join(', '); }
function evChip(e){ var k=KINDS[e.kind]||KINDS.meeting; return '<span class="ev" style="--k:'+k.color+'"><b>'+(e.time?esc(e.time)+' ':'')+esc(e.title)+'</b><span>'+esc(whoLine(e))+(e.place?' · '+esc(e.place):'')+'</span></span>'; }
function annFor(){ var r=me().role; return S.ann.filter(function(a){ return (a.aud==='all'||a.aud===r) && !seenBy(a,S.me) && a.by!==S.me; }).sort(function(a,b){ return b.date.localeCompare(a.date); }); }
function weekDays(off){ var out=[]; var s=d(off||0); var mon=new Date(s); mon.setDate(mon.getDate()-((mon.getDay()+6)%7)); for(var i=0;i<7;i++){ var x=new Date(mon); x.setDate(mon.getDate()+i); out.push(x); } return out; }

// ================= Shell =================
function render(){
  document.body.classList.toggle('dark', S.dark);
  var root=$('#root');
  if(S.mode==='setup'){ morph(root,'<div class="login" style="justify-content:center"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><h1 class="display">'+esc(L('Almost ready'))+'</h1><p class="lede" style="text-align:center">'+esc(L('BrandOn Studio is not connected to its database yet. Follow SETUP.md, then this page opens the studio.'))+'</p></div></div>'); return; }
  if(S.mode==='login'){ morph(root,vLogin()); renderModal(); renderPalette(); setTimeout(function(){ var x=$('#spw')||$('#lem'); if(x&&(!document.activeElement||document.activeElement===document.body)) x.focus(); },30); return; }
  if(S.mode==='newpass'){ morph(root,vNewPass()); renderModal(); renderPalette(); return; }
  if(S.mode==='loading' || (S.mode==='live' && !S.ready && !S.people.length)){ morph(root,vLoading()); renderModal(); renderPalette(); return; }
  if(!S.me){ document.body.classList.remove('framed'); morph(root, S.acct&&!S.acct.admin ? vNoSeat() : S.people.length ? vPick() : vSetup()); renderModal(); renderPalette(); return; }
  if(isAdmin() && S.admin!==S.me && !S.acct) setAdmin(S.me);
  if(!S.view) S.view=home();
  var allowed=isExec()?['dash','board','review','finance']:isPM()?null:['home','board','review','finance'];
  if(allowed && isAdmin()) allowed=allowed.concat(['settings','trash','agency']);
  if(allowed && allowed.indexOf(S.view)<0) S.view=home();
  if(S.view==='finance' && !hasFinance()) S.view=home();
  if(S.ready && isMgr() && !S.recurDone){ S.recurDone=true; setTimeout(runRecurring,400); }
  if(S.ready && canManage() && !S.purged){ S.purged=true; setTimeout(purgeTrash,800); }
  if(S.lastView!==S.view+'|'+S.me){ S.enterUntil=Date.now()+650; S.lastView=S.view+'|'+S.me; }
  var entering = Date.now()<(S.enterUntil||0);
  if(S.view==='review'){ document.body.classList.remove('framed'); morph(root,vReview()); mediaAfter(); renderModal(); renderPalette(); return; }
  var u=me(), pm=isPM(), h='';
  if(S.mode==='demo' && !window.BO_BRIDGE) h+='<div class="demo-bar">'+esc(L('Demo mode. Changes are not saved.'))+'</div>';
  if(S.readonly) h+='<div class="demo-bar warn">'+esc(L("You can view this, but you can't make changes. Ask Suvdaa or Reka for access."))+'</div>';
  if(adminOn() && S.admin!==S.me) h+='<div class="demo-bar admin-bar"><span>'+esc(L("You are in {name}'s account as super admin.",{name:u.name}))+'</span><button class="btn sm" data-act="pick" data-id="'+esc(S.admin)+'">'+esc(L('Back to {name}',{name:person(S.admin).name}))+'</button></div>';
  if(S.slow) h+='<div class="demo-bar warn">'+esc(L("Can't reach the data yet. Check your connection."))+'</div>';
  h+='<header class="topbar"><div class="bar-in"><button class="brand" data-act="go" data-v="'+home()+'" aria-label="BrandOn Studio"><span class="mark">'+LOGO+'</span><b>BrandOn <span>Studio</span></b></button>';
  h+=wsSwitcher();
  h+='<div class="bar-r"><button class="search" data-act="palette" aria-label="'+esc(L('Search'))+'">'+ICON.search+'<span>'+esc(L('Search or jump to'))+'</span><kbd>'+(IS_MAC?'⌘':'Ctrl')+' K</kbd></button>'+
    (S.acct&&!S.acct.admin?'':'<button class="icon-btn" data-act="switch" title="'+esc(L('Switch person'))+'" aria-label="'+esc(L('Switch person'))+'">'+ICON.swap+'</button>')+
    '<div class="menu-w"><button class="userbtn" data-act="menu" aria-haspopup="true" aria-expanded="'+S.menu+'">'+av(u)+'<span class="hide-s">'+esc(u.name)+'</span>'+ICON.down+'</button>'+(S.menu?vMenu():'')+'</div></div></div></header>';
  var V={board:vBoard, home:vHome, needs:vNeeds, trash:vTrash, agency:vAgency, settings:vSettings, finance:vFinance, dash:vDash};
  if(!V[S.view]) S.view=home(); // old page addresses (client, project pages) land on the start page
  if(S.view!=='settings') S.wsCur=wsOf(S.view);
  // drop selections that no longer exist (deleted elsewhere, or finance locked)
  S.sel=S.sel.filter(function(s){ return s.k==='task'?!!task(s.id):s.k==='project'?!!project(s.id).id:s.k==='client'?!!client(s.id).id:s.k==='event'?S.events.some(function(x){return x.id===s.id;}):s.k==='person'?!!person(s.id).id:FIN.unlocked; });
  h+=frameHtml((V[S.view]||vHome)(), entering);
  // one big red + in the bottom right corner, on every screen size
  if(!S.readonly) h+=(S.view==='finance'?(FIN.unlocked?'<div class="fab-w"><button class="fab" data-act="ftxnew" aria-label="'+esc(F('Гүйлгээ нэмэх','Add transaction'))+'">'+ICON.plus+'</button></div>':''):(isExec()?'':fabHtml()));
  document.body.classList.add('framed');
  morph(root,h);
  renderModal(); renderPalette(); shellAfter();
}
function fabHtml(){
  var items=newItems(wsOf(S.view)).map(function(x){ return [x.act,x.icon,x.label]; }); if(items.length<2) items=null;
  var h=S.fab&&items?'<div class="fab-scrim" data-act="fab"></div>':'';
  h+='<div class="fab-w">';
  if(S.fab&&items) h+='<div class="fab-menu" role="menu">'+items.map(function(x){ return '<button class="fab-item" role="menuitem" data-act="'+(x[0]==='go-agency'?'go':x[0])+'"'+(x[0]==='go-agency'?' data-v="agency"':'')+'>'+x[1]+esc(x[2])+'</button>'; }).join('')+'</div>';
  h+='<button class="fab'+(S.fab?' open':'')+'" data-act="'+(items?'fab':'newtask')+'" aria-label="'+esc(L('New task'))+'" aria-expanded="'+(!!S.fab)+'" title="'+esc(L('New task'))+' (N)">'+ICON.plus+'</button></div>';
  return h;
}
function vMenu(){
  return '<div class="menu" role="menu">'+
    '<div class="menu-row"><span>'+esc(L('Language'))+'</span>'+langSeg()+'</div>'+
    '<button class="menu-item" data-act="theme" role="menuitemcheckbox" aria-checked="'+S.dark+'">'+ICON.moon+esc(L('Dark mode'))+'<span class="switch'+(S.dark?' on':'')+'" aria-hidden="true"></span></button>'+
    (tgOn()?'<button class="menu-item" data-act="tg" role="menuitem">'+ICON.send+esc(me().tgChat?L('Telegram connected'):L('Connect Telegram'))+(me().tgChat?'<span class="chip ok" style="margin-left:auto">'+ICON.check+'</span>':'')+'</button>':'')+
    '<button class="menu-item" data-act="history" role="menuitem">'+ICON.back+esc(L('History'))+(S.hist.length?'<span class="chip" style="margin-left:auto">'+S.hist.length+'</span>':'')+'</button>'+
    '<button class="menu-item" data-act="keys" role="menuitem">'+ICON.key+esc(L('Keyboard shortcuts'))+'<kbd>?</kbd></button>'+
    (isPM()||isAdmin()?'<button class="menu-item" data-act="go" data-v="settings" role="menuitem">'+ICON.users+esc(L('Team settings'))+'</button>':'')+
    (canManage()?'<button class="menu-item" data-act="go" data-v="trash" role="menuitem">'+ICON.x+esc(L('Trash'))+(S.trash.length?'<span class="chip" style="margin-left:auto">'+S.trash.length+'</span>':'')+'</button>':'')+
    (S.acct&&!S.acct.admin?'':'<button class="menu-item" data-act="switch" role="menuitem">'+ICON.swap+esc(L('Switch person'))+'</button>')+
    (S.acct?'<button class="menu-item" data-act="mypass" role="menuitem">'+ICON.key+esc(L('Change my password'))+'</button><button class="menu-item" data-act="signout" role="menuitem">'+ICON.lock+esc(L('Sign out'))+'</button>':'')+
  '</div>';
}
function langSeg(){ return '<div class="seg" role="group" aria-label="'+esc(L('Language'))+'"><button data-act="lang" data-l="mn" aria-pressed="'+(LANG==='mn')+'">Монгол</button><button data-act="lang" data-l="en" aria-pressed="'+(LANG==='en')+'">English</button></div>'; }
function vLoading(){ return '<div class="login" style="justify-content:center"><div class="login-h"><div class="loader" role="progressbar" aria-label="'+esc(L('Loading'))+'"></div><p class="muted">'+esc(L(S.slow?"Can't reach the data yet. Check your connection.":'Loading'))+'</p></div></div>'; }
// an own login whose person is no longer on the team
function vNoSeat(){ return loginPage(L('You are not on the team list'), L('Ask Suvdaa or Reka to add you, then sign in again.'), '<button class="btn primary xl" data-act="signout">'+esc(L('Sign out'))+'</button>'); }
function vPick(){
  // PMs and management sit together under Management (PMs first); each keeps their own access
  var groups=[[['pm','exec'],'Management'],[['designer'],'Designers'],[['video'],'Video team']], k=0;
  var grid='<div class="people">'+groups.map(function(g){
    var ps=[]; g[0].forEach(function(r){ ps=ps.concat(S.people.filter(function(p){return p.role===r;})); }); if(!ps.length) return '';
    return '<div class="group-l">'+esc(L(g[1]))+'</div>'+ps.map(function(p){
      k++; var load='';
      if(p.role==='exec'){ load='<span class="chip">'+esc(L('Agency overview'))+'</span>'; }
      else if(p.role==='pm'){ var r=S.tasks.filter(function(t){return t.status==='review'&&reviewerId(t)===p.id;}).length; load=r?'<span class="chip warn">'+esc(L('{n} to review',{n:r}))+'</span>':'<span class="chip ok">'+ICON.check+esc(L('Nothing to review'))+'</span>'; }
      else { var a=active(p.id), ch=S.tasks.filter(function(t){return isMember(t,p.id)&&changesAsked(t);}).length; load='<span class="chip">'+esc(L('{n} active',{n:a}))+'</span>'+(ch?'<span class="chip red">'+esc(L('{n} to fix',{n:ch}))+'</span>':''); }
      return '<button class="person" data-act="pick" data-id="'+esc(p.id)+'">'+av(p,true)+'<div style="min-width:0"><b>'+esc(p.name)+'</b><div class="muted">'+esc(L(ROLES[p.role]))+'</div><div class="load">'+load+'</div></div>'+(k<10?'<kbd>'+k+'</kbd>':'')+'</button>';
    }).join('');
  }).join('')+'</div>';
  var adm=adminOn()&&S.hosted?'<div class="card admin-pick"><span>'+esc(L('Super admin: {name}. Tap anyone to open their account without a PIN.',{name:person(S.admin).name}))+'</span>'+(S.acct?'':'<button class="btn sm" data-act="adminlock">'+ICON.lock+esc(L('Lock'))+'</button>')+'</div>':'';
  return '<div class="login"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><div class="eyebrow">BrandOn Studio · '+esc(today())+'</div><h1 class="display">'+esc(L("Who's working today?"))+'</h1><p class="lede" style="text-align:center">'+esc(S.mode==='demo'?L('Demo: tap a name to see their view. Nothing is saved.'):L('Tap your name to go in. The Switch person button at the top brings you back here.'))+'</p></div>'+adm+grid+'<div class="login-f">'+langSeg()+'<button class="btn ghost sm" data-act="theme">'+(S.dark?ICON.sun:ICON.moon)+esc(L(S.dark?'Light mode':'Dark mode'))+'</button></div></div>';
}
function vSetup(){ return '<div class="login"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><h1 class="display">'+esc(L('Set up your team'))+'</h1><p class="lede" style="text-align:center">'+esc(L('Nobody is here yet. Add yourself first, then add the team in Team settings.'))+'</p>'+langSeg()+'<button class="btn primary xl" data-act="join">'+esc(L('Join the team'))+'</button></div></div>'; }

// ================= Designer / videographer =================
function vHome(){
  var u=me(), mine=S.tasks.filter(function(t){return isMember(t,u.id) && !shelved(t);});
  var q=queueOf(u.id);
  var waiting=mine.filter(function(t){return t.status==='review' || ((t.status==='todo'||t.status==='doing') && partDone(t,u.id));});
  var done=mine.filter(function(t){return t.status==='done';});
  var fix=q.filter(changesAsked);
  var lede = !q.length ? '' : fix.length ? L('{name} sent notes back. Fix them first, the rest can wait.',{name:pmOf(fix[0]).name}) : L('{n} jobs, in the order your PM set. Start with the first one.',{n:q.length});
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(u.name)+'<span class="dot">.</span></h1>'+(lede?'<p class="lede">'+esc(lede)+'</p>':'')+'</header>';
  h+=annBlock();
  h+=questionsBlock();
  if(!q.length && !waiting.length) h+=mine.length?zeroBlock():newHereBlock();
  if(q.length) h+='<div class="jgrid">'+q.map(function(t,i){ return jobCard(t,{col:u.id, own:true, first:i===0}); }).join('')+'</div>';
  if(waiting.length) h+='<div class="sec"><h3>'+esc(L('In review'))+'</h3><span class="muted">'+esc(L("You don't need to do anything"))+'</span></div><div class="jgrid">'+waiting.map(function(t){ return jobCard(t,{col:u.id}); }).join('')+'</div>';
  h+=agendaBlock();
  h+=wallBlock();
  if(done.length) h+='<details class="done"><summary>'+esc(L('Completed {n}',{n:done.length}))+'</summary><div class="rows">'+done.slice(-20).reverse().map(row).join('')+'</div></details>';
  return h;
}
// Somebody's first day: say what will happen here
function newHereBlock(){
  return '<section class="card first-day"><b>'+esc(L('Welcome! Your jobs will show up here.'))+'</b><p>'+esc(L('Your PM puts them in order. Press Start on the first one, send your work when it is ready, and the PM answers with notes or approves it. You can also add your own job with the red +.'))+'</p></section>';
}
// Messages you have not opened yet, on jobs you do or review
function questionsBlock(){
  var list=S.tasks.filter(function(t){ return !shelved(t) && unread(t); }).sort(function(a,b){ return String(b.thread[b.thread.length-1].at).localeCompare(String(a.thread[a.thread.length-1].at)); });
  if(!list.length) return '';
  return '<div class="sec"><h3>'+esc(L('Questions for you'))+'</h3><span class="muted">'+list.length+'</span></div><div class="rows">'+list.slice(0,8).map(function(t){
    var m=t.thread.filter(function(x){ return x.by!==S.me; }).pop();
    return '<button class="rw rw-btn" data-act="showtask" data-id="'+esc(t.id)+'">'+av(person(m.by))+'<span class="rw-m"><b>'+esc(m.text)+'</b><span class="muted">'+esc(person(m.by).name+' · '+t.title+' · '+taskProj(t).client)+'</span></span><span class="jc-q">'+ICON.chat+unread(t)+'</span></button>'; }).join('')+'</div>';
}
// Projects with every job approved: the last step is the client
function readyBlock(list){
  if(!list.length) return '';
  return '<div class="sec"><h3>'+esc(L('Ready to deliver'))+'</h3><span class="muted">'+list.length+'</span></div><div class="rows">'+list.map(function(p){
    var n=S.tasks.filter(function(t){ return t.project===p.id; }).length;
    return '<div class="rw"><span class="pdot" style="background:'+esc(p.color)+'"></span><button class="rw-m" data-act="sideinfo" data-k="project" data-id="'+esc(p.id)+'"><b>'+esc(p.name||p.client)+'</b><span class="muted">'+esc(p.client+' · '+L('all {n} jobs approved',{n:n}))+'</span></button>'+(canManage()?'<button class="btn sm primary" data-act="deliver" data-id="'+esc(p.id)+'">'+esc(L('Deliver'))+'</button>':'')+'</div>'; }).join('')+'</div>';
}
// ================= Job cards =================
function jobState(t, pid){
  if(t.status==='done') return {k:'done', label:L('Completed'), tone:'ok'};
  if(t.status==='review' || (pid && partDone(t,pid))) return {k:'rev', label:L('In review'), tone:'warn'};
  if(changesAsked(t)) return {k:'notes', label:L('Notes back'), tone:'red'};
  if(t.status==='doing') return {k:'work', label:L('Working'), tone:'info'};
  return {k:'todo', label:L('Not started'), tone:''};
}
// o: col (whose queue), drag (PM can move it), own (the person's own card, with Start/Stop), mini (no picture)
function jobCard(t, o){
  o=o||{};
  var p=taskProj(t), due=dueLabel(t.due), c=cover(t), st=jobState(t,o.col), mem=members(t), nq=unread(t), cl=client(p.clientId||taskClientId(t));
  var art=o.mini?'':'<span class="jc-art" style="--c:'+esc(p.color)+'">'+(c&&c.src?'<img src="'+esc(c.src)+'" alt="" loading="lazy">':'<span class="jc-mono">'+(cl.logo?clientMark(cl,true):esc(initials(p.client||'?')))+'</span>')+(changesAsked(t)?'<span class="jc-flag">'+ICON.pin+esc(L('{n} notes',{n:last(t).comments.length}))+'</span>':'')+'</span>';
  var foot='';
  if(o.own && !S.readonly){
    var vb=verb(t);
    if(vb) foot+='<button class="btn sm'+(vb.act==='start'?'':' primary')+'" data-act="'+vb.act+'" data-id="'+esc(t.id)+'">'+(vb.act==='start'?ICON.play:vb.act==='partdone'?ICON.check:ICON.upload)+esc(vb.label)+'</button>';
    if(canStop(t)) foot+='<button class="btn sm ghost" data-act="stop" data-id="'+esc(t.id)+'">'+esc(L('Stop'))+'</button>';
  }
  return '<article class="jc'+(o.mini?' jc-sm':'')+(st.k==='work'?' on':'')+(st.k==='rev'||st.k==='done'?' quiet':'')+'"'+(o.drag?' data-jc="'+esc(t.id)+'" data-col="'+esc(o.col||'')+'"':'')+'>'+
    '<button class="jc-o" data-act="'+(o.act||'info')+'" data-id="'+esc(t.id)+'">'+art+
      '<span class="jc-b">'+(o.ctx==='who'?'<span class="jc-k jc-who">'+(mem.length?av(person(mem[0])):'')+'<span>'+esc(mem.length?whoLabel(t):L('Not assigned'))+'</span></span>':'<span class="jc-k"><span class="pdot" style="background:'+esc(p.color)+'"></span><span>'+esc(p.client+(p.name?' · '+p.name:''))+'</span></span>')+'<b class="jc-t">'+esc(t.title)+'</b>'+
      '<span class="jc-m"><span class="jc-st t-'+st.k+'">'+(st.k==='work'?'<span class="pulse"></span>':'<span class="dot"></span>')+esc(st.label)+'</span>'+(st.k==='done'||st.k==='rev'?'':'<span class="jc-due'+(due.tone==='red'?' red':'')+'">'+esc(due.t)+'</span>')+(nq?'<span class="jc-q" title="'+esc(L('{n} new questions',{n:nq}))+'">'+ICON.chat+nq+'<span class="sr"> '+esc(L('{n} new questions',{n:nq}))+'</span></span>':'')+(mem.length>1&&o.ctx!=='who'?'<span class="jc-avs" title="'+esc(mem.map(function(id){ return person(id).name; }).join(', '))+'">'+mem.slice(0,3).map(function(id){ return av(person(id)); }).join('')+(mem.length>3?'<i>+'+(mem.length-3)+'</i>':'')+'</span>':'')+'</span></span></button>'+
    (foot?'<div class="jc-f">'+foot+'</div>':'')+
  '</article>';
}
// ================= Production: one column per executor, cards in priority order =================
S.boardMore={}; S.boardRev={}; S.bGroup='person'; S.bClient=''; S.bQ='';
// Open a project or client: the board filtered to that client, grouped by project, with its details in the dialog
var ARCHIVE='*archived';
function toBoard(sel){ var go2=S.view!=='board'; S.bQ=''; S.modal=null; if(go2) go('board'); S.picking=false; S.sel=sel?[sel]:[]; if(!go2) render(); }
function openProject(id){ var p=project(id); if(!p.id) return; S.bGroup='project'; S.bClient=p.archived||client(p.clientId).archived?ARCHIVE:p.clientId||''; S.pOpen[id]=true; toBoard({k:'project',id:id}); }
function openClient(id){ var c=client(id); if(!c.id) return; S.bClient=c.archived?ARCHIVE:id; toBoard({k:'client',id:id}); }
// Open one job's details from anywhere: search, a Telegram link, the calendar
function revealTask(id){ if(!task(id)) return; if(S.view==='review'||S.view==='finance'||S.view==='settings'||S.view==='trash') go(home()); S.picking=false; S.sidePeople=null; S.sel=[{k:'task',id:id}]; render(); }
S.pOpen={};
function bMatch(t){
  if(shelved(t)) return false;
  if(S.bClient && taskClientId(t)!==S.bClient) return false;
  if(S.bQ){ var p=taskProj(t); if(nrm(t.title+' '+p.client+' '+(p.name||'')+' '+whoLabel(t)).indexOf(nrm(S.bQ))<0) return false; }
  return true;
}
function vBoard(){
  if(S.bClient && S.bClient!==ARCHIVE && (!client(S.bClient).id || client(S.bClient).archived)) S.bClient='';
  var can=canManage(), byP=S.bGroup==='project', c=client(S.bClient), arch=S.bClient===ARCHIVE;
  var nArch=S.clients.filter(function(x){ return x.archived; }).length+S.projects.filter(function(x){ return x.archived && !client(x.clientId).archived; }).length;
  var open=function(t){ return t.status==='todo'||t.status==='doing'; };
  var h='<header class="b-head"><div class="eyebrow">'+esc(L('Production'))+'</div><h1 class="display">'+esc(arch?L('Archived'):byP?L('Projects'):L('Who is on what'))+'<span class="dot">.</span></h1></header>';
  // one bar: grouping, client, search
  var cls=S.clients.filter(function(x){ return !x.archived; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  h+='<div class="b-bar"><div class="seg" role="group" aria-label="'+esc(L('Group by'))+'"><button data-act="bgroup" data-g="person" aria-pressed="'+(!byP)+'">'+esc(L('By person'))+'</button><button data-act="bgroup" data-g="project" aria-pressed="'+byP+'">'+esc(L('By project'))+'</button></div>'+
    '<label class="sr" for="bclient">'+esc(L('Client'))+'</label><select class="input sm b-cl" id="bclient"><option value="">'+esc(L('All clients'))+'</option>'+cls.map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===S.bClient?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+(nArch||arch?'<option value="'+ARCHIVE+'"'+(arch?' selected':'')+'>'+esc(L('Archived ({n})',{n:nArch}))+'</option>':'')+'</select>'+
    '<label class="sr" for="bq">'+esc(L('Search'))+'</label><input class="input sm b-q" id="bq" type="search" placeholder="'+esc(L('Search jobs'))+'" value="'+esc(S.bQ)+'"></div>';
  if(arch) return h+archiveList();
  // the chosen client: its details live in the dialog
  if(c.id) h+='<div class="b-client">'+clientMark(c)+'<b>'+esc(c.name)+'</b>'+(person(c.pm).id?'<span class="muted">PM '+esc(person(c.pm).name)+'</span>':'<span class="red">'+esc(L('No PM'))+'</span>')+'<span class="b-sp"></span><button class="btn ghost sm" data-act="sideinfo" data-k="client" data-id="'+esc(c.id)+'">'+ICON.info+esc(L('Details'))+'</button>'+(canCreate()?'<button class="btn ghost sm" data-act="newproj" data-client="'+esc(c.id)+'">'+ICON.folder+esc(L('New project'))+'</button>':'')+'<button class="icon-btn sm" data-act="bclear" aria-label="'+esc(L('Show all clients'))+'" title="'+esc(L('Show all clients'))+'">'+ICON.x+'</button></div>';
  if(!S.bQ) h+=readyBlock(readyToDeliver().filter(function(p){ return !S.bClient || p.clientId===S.bClient; }));
  if(!byP){
    // nobody on it, or only people who have left the team
    var nob=S.tasks.filter(function(t){ return open(t) && !onTeam(t).length && bMatch(t); }).sort(function(a,b){ return rank(a)-rank(b); });
    if(nob.length) h+='<section class="nob" aria-label="'+esc(L('Nobody yet'))+'"><div class="nob-h"><b>'+esc(L('Nobody yet'))+'</b><span class="muted s13">'+esc(can?L('Drag onto a person to give it to them'):'')+'</span></div><div class="nob-l">'+nob.map(function(t){ return jobCard(t,{col:'', drag:can, mini:true}); }).join('')+'</div></section>';
    // designers and videographers always; a PM only while they have jobs of their own
    var people=crew().concat(S.people.filter(function(p){ return p.role==='pm' && S.tasks.some(function(t){ return isMember(t,p.id) && t.status!=='done' && !shelved(t); }); }));
    h+='<nav class="b-tabs" aria-label="'+esc(L('Jump to a person'))+'">'+people.map(function(p){ return '<button data-act="btab" data-p="'+esc(p.id)+'">'+av(p)+'<span>'+esc(p.name)+'</span></button>'; }).join('')+'</nav>';
    h+='<div class="board" style="--n:'+people.length+'">'+people.map(function(p){ return boardCol(p,can); }).join('')+'</div>';
  } else {
    // one row per live project, new and empty ones too; opened rows show their jobs
    var q=nrm(S.bQ), ps=S.projects.filter(function(p){
      if(p.archived || client(p.clientId).archived) return false; if(S.bClient && p.clientId!==S.bClient) return false;
      var ts=S.tasks.filter(function(t){ return t.project===p.id; }), live=ts.filter(function(t){ return t.status!=='done'; });
      if(S.bQ) return nrm(p.client+' '+p.name).indexOf(q)>=0 || live.some(bMatch);
      return live.length>0 || (!ts.length && !p.delivered) || (!!p.recur && !p.delivered);
    }).sort(function(a,b){ return String(a.deadline||'9').localeCompare(String(b.deadline||'9')) || String(a.client).localeCompare(String(b.client)); });
    var loose=S.tasks.filter(function(t){ return !project(t.project).id && t.status!=='done' && bMatch(t); });
    S.pFew=ps.length+(loose.length?1:0)<=6 || !!S.bQ;
    var rowsP=ps.map(function(p){ return projRow(p,can); }).join('')+(loose.length?projRow(null,can,loose):'');
    h+=rowsP?'<div class="plist2">'+rowsP+'</div>':'<p class="empty" style="margin-top:28px">'+esc(L('No open jobs here.'))+'</p>';
  }
  // finished work stays out of the way
  var fin=S.tasks.filter(function(t){ return t.status==='done' && bMatch(t); }).sort(function(a,b){ return String((last(b)||{}).date||'').localeCompare(String((last(a)||{}).date||'')); });
  if(fin.length) h+='<details class="done"><summary>'+esc(L('Completed {n}',{n:fin.length}))+'</summary>'+(fin.length>24?'<p class="muted s13">'+esc(L('The latest 24. Filter by client or search to find older ones.'))+'</p>':'')+'<div class="jgrid sm">'+fin.slice(0,24).map(function(t){ return jobCard(t,{mini:true}); }).join('')+'</div></details>';
  return h;
}
function boardCol(p, can){
  var q=queueOf(p.id).filter(bMatch), cap=6, more=S.boardMore[p.id], show=more?q:q.slice(0,cap);
  var rev=S.tasks.filter(function(t){ return isMember(t,p.id) && bMatch(t) && (t.status==='review' || ((t.status==='todo'||t.status==='doing') && partDone(t,p.id))); });
  var on=queueOf(p.id).filter(function(t){ return t.status==='doing' && !changesAsked(t); });
  var off=awayUntil(p.id);
  var h='<section class="bcol" data-p="'+esc(p.id)+'" aria-label="'+esc(p.name)+'"><div class="bcol-h"><button class="bcol-p" data-act="selperson" data-id="'+esc(p.id)+'">'+av(p)+'<span><b>'+esc(p.name)+'</b><span class="muted s13">'+esc(L(ROLES[p.role]||p.role))+'</span></span></button><span class="chip" title="'+esc(L('Active tasks'))+'">'+q.length+'</span></div>';
  if(off) h+='<p class="away">'+ICON.cal+esc(L('On leave until {d}',{d:md(fromIso(off))}))+'</p>';
  h+='<p class="bcol-now'+(on.length?' on':'')+'">'+(on.length?'<span class="pulse"></span>'+esc(L('Working on: {title}',{title:on.map(function(t){ return t.title; }).join(', ')})):esc(L('Not working on anything right now')))+'</p>';
  h+='<div class="bcol-l" data-drop-col="'+esc(p.id)+'">'+(show.length?show.map(function(t,i){ return '<div class="bslot"><span class="bnum" aria-label="'+esc(L('Place {n}',{n:i+1}))+'">'+(i+1)+'</span>'+jobCard(t,{col:p.id, drag:can, mini:true}); }).join('</div>')+'</div>':'<p class="bcol-e">'+esc(L('Nothing in the queue'))+'</p>')+'</div>';
  if(q.length>cap) h+='<button class="lnk bcol-more" data-act="bmore" data-p="'+esc(p.id)+'">'+esc(more?L('Show less'):L('Show {n} more',{n:q.length-cap}))+'</button>';
  if(rev.length) h+='<button class="bcol-rev" data-act="brev" data-p="'+esc(p.id)+'" aria-expanded="'+(!!S.boardRev[p.id])+'"><span class="dot warn"></span>'+esc(L('{n} in review',{n:rev.length}))+'</button>'+(S.boardRev[p.id]?'<div class="bcol-l rev">'+rev.map(function(t){ return jobCard(t,{col:p.id, mini:true}); }).join('')+'</div>':'');
  return h+'</section>';
}
// A project row: the arrow or the name unfolds its jobs, the (i) opens its details; drop a job on it to move it there
function projRow(p, can, looseList){
  var key=p?'p:'+p.id:'p:', all=p?S.tasks.filter(function(t){ return t.project===p.id; }):looseList, dn=all.filter(function(t){ return t.status==='done'; }).length;
  var nameHit=p&&S.bQ&&nrm(p.client+' '+p.name).indexOf(nrm(S.bQ))>=0;
  var openT=all.filter(function(t){ return t.status!=='done' && (nameHit||bMatch(t)); }).sort(function(a,b){ return jobOrder(a)-jobOrder(b) || String(a.due||'').localeCompare(String(b.due||'')); });
  var k=p?p.id:'-', isOpen=S.pOpen[k]!=null?S.pOpen[k]:S.pFew, due=p&&p.deadline&&!p.delivered?dueLabel(p.deadline):null, team=[];
  openT.forEach(function(t){ onTeam(t).forEach(function(w){ if(team.indexOf(w)<0) team.push(w); }); });
  var late=openT.filter(function(t){ return days(t.due)<0; }).length, notes=openT.filter(changesAsked).length, rev=openT.filter(function(t){ return t.status==='review'; }).length;
  var h='<section class="bcol prow'+(isOpen?' open':'')+'" aria-label="'+esc(p?p.name||p.client:L('Tasks without a project'))+'"><div class="prow-h">';
  h+='<button class="prow-t" data-act="ptog" data-id="'+esc(k)+'" aria-expanded="'+isOpen+'"><span class="tr-chev'+(isOpen?' open':'')+'"></span><span class="prow-n"><b>'+esc(p?p.name||p.client:L('Tasks without a project'))+'</b><span class="muted s13">'+(p?esc(p.client)+(person(p.pm).id?' · PM '+esc(person(p.pm).name):''):esc(L('Not in a project')))+'</span></span>'+
    '<span class="prow-m">'+(notes?'<span class="red">'+esc(L('{n} notes back',{n:notes}))+'</span>':'')+(rev?'<span class="warn-t">'+esc(L('{n} in review',{n:rev}))+'</span>':'')+(late?'<span class="red">'+esc(L('{n} late',{n:late}))+'</span>':'')+(due?'<span class="'+(due.tone==='red'?'red':'')+'">'+esc(due.t)+'</span>':'')+'</span>'+
    '<span class="jc-avs">'+team.slice(0,3).map(function(id){ return av(person(id)); }).join('')+(team.length>3?'<i>+'+(team.length-3)+'</i>':'')+'</span><span class="prow-c">'+(p?dn+'/'+all.length:openT.length)+'</span></button>';
  if(p) h+='<button class="icon-btn sm" data-act="sideinfo" data-k="project" data-id="'+esc(p.id)+'" aria-label="'+esc(L('Details'))+': '+esc(p.name||p.client)+'" title="'+esc(L('Details'))+'">'+ICON.info+'</button>'+(S.readonly||isExec()?'':'<button class="icon-btn sm" data-act="newtask" data-proj="'+esc(p.id)+'" aria-label="'+esc(L('Add task'))+': '+esc(p.name||p.client)+'" title="'+esc(L('Add task'))+'">'+ICON.plus+'</button>');
  h+='</div><div class="bcol-l" data-drop-col="'+esc(key)+'">'+(!isOpen?'':openT.length?openT.map(function(t){ return jobCard(t,{col:key, drag:can, mini:true, ctx:p?'who':''}); }).join(''):'<p class="bcol-e">'+esc(all.length?L('Nothing open'):L('New project. Add its first job with +.'))+'</p>')+'</div>';
  return h+'</section>';
}
// Archived clients and projects: look inside or bring them back
function archiveList(){
  var cs=S.clients.filter(function(c){ return c.archived; }), ps=S.projects.filter(function(p){ return p.archived && !client(p.clientId).archived; }), q=nrm(S.bQ);
  var line=function(k,o,nm,sub){ if(q && nrm(nm+' '+sub).indexOf(q)<0) return ''; return '<div class="rw"><span class="pdot" style="background:'+esc(o.color||NOCLIENT.color)+'"></span><button class="rw-m" data-act="sideinfo" data-k="'+k+'" data-id="'+esc(o.id)+'"><b>'+esc(nm)+'</b><span class="muted">'+esc(sub)+'</span></button>'+(canManage()?'<button class="btn sm" data-act="unarchive" data-k="'+k+'" data-id="'+esc(o.id)+'">'+esc(L('Restore'))+'</button>':'')+'</div>'; };
  var rows=cs.map(function(c){ return line('client',c,c.name,L('Client')+' · '+L('{n} projects',{n:clientProjects(c.id).length})); }).join('')+ps.map(function(p){ return line('project',p,p.name||p.client,L('Project')+' · '+p.client+' · '+L('{n} open tasks',{n:S.tasks.filter(function(t){ return t.project===p.id && t.status!=='done'; }).length})); }).join('');
  return '<p class="ph-sum">'+esc(L('Archived work is off the board and off everyone\'s list until you restore it.'))+'</p>'+(rows?'<div class="rows" style="margin-top:14px">'+rows+'</div>':'<p class="empty" style="margin-top:20px">'+esc(L('Nothing found'))+'</p>');
}
function annBlock(){
  var anns=annFor(); if(!anns.length) return '';
  var show=S.allAnn?anns:anns.slice(0,1);
  return '<div class="anns">'+show.map(function(a){ return '<div class="ann"><span class="ann-ic">'+ICON.mega+'</span><div style="flex:1;min-width:0"><b>'+esc(a.title)+'</b>'+(a.text?'<p>'+esc(a.text)+'</p>':'')+'<div class="meta">'+esc(person(a.by).name)+' · '+esc(short(a.date))+'</div></div><button class="btn" data-act="gotit" data-id="'+esc(a.id)+'">'+esc(L('Got it'))+'</button></div>'; }).join('')+(anns.length>1&&!S.allAnn?'<button class="lnk" data-act="allann" style="align-self:flex-start">'+esc(L('+ {n} more announcements',{n:anns.length-1}))+'</button>':'')+'</div>';
}
var ZERO_LINES=['Clean desk. Enjoy it while it lasts.','Nothing on your plate. Good time to sketch something for yourself.','All caught up. The studio wall below is partly yours.','Desk is clear. Tea?'];
function zeroBlock(){
  var art=approvedWork().slice(0,3);
  var line=ZERO_LINES[(TODAY.getDate()+(S.me||'').length)%ZERO_LINES.length];
  return '<section class="zero"><div><div class="eyebrow" style="color:inherit;opacity:.6">'+esc(L('All caught up'))+'</div><h2 style="margin-top:12px">'+esc(L('Clean desk.'))+'</h2><p>'+esc(L(line))+'</p></div>'+(art.length?'<div class="zero-art" aria-hidden="true">'+art.map(function(t){ return '<div>'+coverHtml(t,'')+'</div>'; }).join('')+'</div>':'')+'</section>';
}
function approvedWork(){ return S.tasks.filter(function(t){ var v=last(t); return t.status==='done' && v && cover(t); }).sort(function(a,b){ var x=last(a), y=last(b); return (y.decidedAt||y.date).localeCompare(x.decidedAt||x.date); }); }
function wallBlock(){
  var list=approvedWork().slice(0,6); if(!list.length) return '';
  return '<div class="sec"><h3>'+esc(L('Studio wall'))+'</h3><span class="muted">'+esc(L('Recently approved, by the whole team'))+'</span></div><div class="wall">'+list.map(function(t){
    var v=last(t), p=taskProj(t);
    return '<figure><button class="wimg" data-act="openreview" data-id="'+esc(t.id)+'" aria-label="'+esc(t.title)+'" style="display:block;width:100%">'+coverHtml(t,'')+'</button><figcaption>'+av(person(t.who))+'<div style="min-width:0"><b>'+esc(t.title)+'</b><span class="muted">'+esc(p.client)+' · '+esc(whoLabel(t))+'</span></div></figcaption></figure>';
  }).join('')+'</div>';
}
function agendaBlock(){
  var ev=allEvents().filter(function(e){ return days(evEnd(e))>=0 && days(e.date)<7; });
  ev.sort(function(a,b){ return (forMe(b)&&b.who!=='all')-(forMe(a)&&a.who!=='all') || 0; });
  ev=ev.slice(0,5).sort(function(a,b){ return (a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')); });
  if(!ev.length) return '';
  return '<div class="sec"><h3>'+esc(L('This week at the agency'))+'</h3></div><div class="agenda">'+ev.map(function(e){ var x=fromIso(e.date), mine=forMe(e)&&e.who!=='all', k=KINDS[e.kind]||KINDS.meeting; return '<div class="ag'+(days(e.date)===0?' today':'')+(forMe(e)?'':' dim')+'"><div class="dt"><b>'+esc(dow(x))+'</b><span>'+x.getDate()+'</span></div>'+evChip(e)+(mine?'<span class="chip">'+esc(L('You'))+'</span>':'')+'</div>'; }).join('')+'</div>';
}
function weekBlock(editable){
  var dd=weekDays(S.wk*7), ev=allEvents();
  var head = editable ? '' : '<div class="sec"><h3>'+esc(L('This week at the agency'))+'</h3></div>';
  return head+'<div class="week">'+dd.map(function(x){
    var di=iso(x), list=ev.filter(function(e){return evOn(e,di);}), isT=di===iso(TODAY), past=x<TODAY;
    return '<div class="day'+(isT?' today':'')+(past&&!isT?' past':'')+(list.length?'':' none')+'"><div class="day-h"><span>'+esc(dow(x))+'</span><b>'+x.getDate()+'</b></div>'+list.map(function(e){
      var k=KINDS[e.kind]||KINDS.meeting, mine=forMe(e)&&e.who!=='all';
      var inner='<b>'+(e.time?esc(e.time)+' ':'')+esc(e.title)+'</b>'+(e.until&&e.until>e.date?'<span>'+esc(md(fromIso(e.date))+' - '+md(fromIso(e.until)))+'</span>':'')+'<span>'+esc(mine?L('You'):whoLine(e))+(e.place?' · '+esc(e.place):'')+'</span>';
      return editable&&!S.readonly ? '<button class="evp" style="--k:'+k.color+'" data-act="'+(e.auto?'evauto':'editevent')+'" data-id="'+esc(e.auto?e.task:e.id)+'">'+inner+'</button>' : '<div class="evp'+(mine?' mine':'')+'" style="--k:'+k.color+'">'+inner+'</div>';
    }).join('')+(editable&&!S.readonly?'<button class="dadd" data-act="newevent" data-date="'+di+'" aria-label="'+esc(L('Add to planner')+' '+md(x))+'">+</button>':'')+'</div>';
  }).join('')+'</div>';
}
// A short first-time guide for each role, shown once per person on this device
function row(t){
  var p=taskProj(t), due=dueLabel(t.due), vb=S.readonly?null:verb(t);
  var right = vb ? '<button class="btn'+(vb.act==='submit'?' primary':'')+'" data-act="'+vb.act+'" data-id="'+esc(t.id)+'">'+esc(vb.label)+'</button>'
    : t.status==='review' ? '<span class="chip red hide-s"><span class="dot"></span>'+esc(L('In review'))+'</span>' : t.status==='done' ? '<span class="chip ok">'+ICON.check+esc(L('Completed'))+'</span>' : '';
  return '<div class="rw"><span class="pdot" style="background:'+esc(p.color)+'"></span><button class="rw-m" data-act="'+(t.versions.length?'openreview':'info')+'" data-id="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><span class="muted">'+esc(p.client)+(t.status==='done'?'':' · <span class="'+(due.tone==='red'?'red':'')+'">'+esc(due.t)+'</span>')+(t.shoot?' · '+esc(t.shoot):'')+'</span></button>'+right+'</div>';
}

// ================= Review: immersive viewer =================
function stageFor(v, fi, f, can, cmp){
  var pins=v.comments.map(function(c,ci){ return (c.file||0)===fi&&c.x!=null?'<button class="pin'+(c.fixed?' fixed':'')+'" style="left:'+c.x+'%;top:'+c.y+'%;animation-delay:'+(ci*40)+'ms" data-act="focus" data-ci="'+ci+'" data-cmp="'+(cmp?1:0)+'" aria-label="'+(ci+1)+'">'+(ci+1)+'</button>':''; }).join('');
  var pend=(!cmp&&S.pending&&S.pending.file===fi)?'<span class="pin new" style="left:'+S.pending.x+'%;top:'+S.pending.y+'%">'+(v.comments.length+1)+'</span>':'';
  if(f.kind==='youtube') return ytStage(v, fi, f, cmp);
  if(f.kind==='image'&&f.path&&!imgUrl(f)) return '<div class="stage loading" data-stage="'+fi+'" style="aspect-ratio:'+(f.w||4)+'/'+(f.h||3)+'"><span>'+esc(L('Loading image'))+'</span></div>';
  if(f.kind==='image'&&imgUrl(f)) return '<div class="stage'+(can?' can':'')+'" data-stage="'+fi+'"><img src="'+esc(imgUrl(f))+'" alt="'+esc(f.name||'')+'" draggable="false"'+(S.curSample?' class="sample"':'')+'>'+pins+pend+'</div>';
  if(f.kind==='drive') return '<div class="stage frame'+(can&&S.marking?' can marking':'')+'" data-stage="'+fi+'"><iframe src="'+esc(f.preview)+'" title="'+esc(fileName(f))+'" allow="autoplay" loading="lazy"></iframe><div class="pinlayer"></div>'+pins+pend+'</div>'+
    '<div class="stage-a">'+(can?'<button class="btn'+(S.marking?' primary':'')+' sm" data-act="mark">'+ICON.pin+esc(L(S.marking?'Done marking':'Mark a spot'))+' <kbd>M</kbd></button>':'')+'<a class="btn sm" href="'+esc(safeUrl(f.url))+'" target="_blank" rel="noopener">'+ICON.ext+esc(L('Open in Drive'))+'</a></div>';
  var u=safeUrl(f.url);
  return '<a class="linkcard" href="'+esc(u)+'" target="_blank" rel="noopener">'+(f.kind==='folder'?ICON.folder:ICON.link)+'<span style="flex:1;min-width:0;overflow-wrap:anywhere;font-weight:700">'+esc(fileName(f))+'<span class="muted s13" style="display:block;font-weight:400">'+esc(u)+'</span></span>'+ICON.ext+'</a>';
}
function vReview(){
  var t=task(S.task); if(!t){ S.view=home(); return ''; }
  var p=taskProj(t); S.curSample=!!t.sample;
  var vi=S.ver==null?t.versions.length-1:S.ver, v=t.versions[vi];
  var canComment = !!v && canReview(t) && vi===t.versions.length-1 && t.status==='review';
  var prev = S.compare && vi>0 ? t.versions[vi-1] : null;
  var h='<div class="viewer" role="dialog" aria-label="'+esc(t.title)+'"><div class="v-top"><button class="btn sm" data-act="back">'+ICON.back+esc(L('Back'))+' <kbd>Esc</kbd></button>'+
    '<div class="t"><b>'+esc(t.title)+'</b><span>'+esc(p.client)+' · '+esc(whoLabel(t))+(v?' · '+esc(short(v.date)):'')+'</span></div>'+
    '<button class="btn sm" data-act="thread" data-id="'+esc(t.id)+'">'+ICON.chat+esc(L('Questions'))+((t.thread||[]).length?' <span class="chip">'+t.thread.length+'</span>':'')+'</button>'+
    (vi>0?'<button class="btn sm'+(S.compare?' primary':'')+'" data-act="compare">'+esc(S.compare?L('Stop comparing'):L('Compare with v{n}',{n:vi}))+'</button>':'')+
    (t.versions.length>1?'<div class="seg" role="tablist">'+t.versions.map(function(x,i){ return '<button role="tab" data-act="ver" data-i="'+i+'" aria-selected="'+(i===vi)+'">v'+(i+1)+'</button>'; }).join('')+'</div>':'')+
    '</div>';
  if(!v){ return h+'<div class="v-body"><div class="v-stage"><p class="muted">'+esc(L('Nothing sent yet.'))+'</p></div></div></div>'; }
  if(prev){
    return h+'<div class="v-stage"><div class="cmp"><div><div class="cmp-h">v'+vi+'</div>'+prev.files.map(function(f,fi){ return stageFor(prev,fi,f,false,true); }).join('')+'<div style="margin-top:12px">'+notesList(prev,true)+'</div></div><div><div class="cmp-h">v'+(vi+1)+'</div>'+v.files.map(function(f,fi){ return stageFor(v,fi,f,false,false); }).join('')+'</div></div></div></div>';
  }
  h+='<div class="v-body"><div class="v-stage">'+(v.files.length?'':'<div class="nofile">'+ICON.check+'<b>'+esc(L('Nothing to upload for this job'))+'</b><span>'+esc(v.note||'')+'</span></div>')+v.files.map(function(f,fi){ return stageFor(v,fi,f,canComment,false); }).join('')+'</div><aside class="v-side"><div class="v-side-in">';
  if(v.note) h+='<div class="said">'+av(person(v.by))+'<p><b>'+esc(person(v.by).name)+'</b><br>'+esc(v.note)+'</p></div>';
  var hasYT=v.files.some(function(f){return f.kind==='youtube';}), hasImg=v.files.some(function(f){return f.kind==='image';});
  if(canComment) h+='<p class="muted s13" style="margin:0">'+esc(hasYT&&hasImg?L('Tap where something should change on the image, or pause the video and write.'):hasYT?L('Pause where something should change, then write what.'):L('Tap where something should change, then write what.'))+'</p>';
  h+=notesList(v,false,canComment);
  if(canComment){
    var hasVideo=v.files.some(function(f){return f.kind==='drive';});
    h+='<form data-form="comment" class="addnote"><label class="sr" for="ct">'+esc(L('Write a note'))+'</label><textarea class="input" id="ct" placeholder="'+esc(S.pending?L('What should change at pin {n}?',{n:v.comments.length+1}):L('Write a note'))+'">'+esc(S.ctFor===t.id?S.ct||'':'')+'</textarea><div class="addnote-a">'+(hasYT&&!S.pending?vnoteHtml():hasVideo?'<input class="input sm" id="cts" placeholder="'+esc(L('Time in video, e.g. 0:12'))+'" style="width:170px;background:#17171A;border-color:rgba(255,255,255,.18);color:#F3F2EE">':'<span></span>')+'<button class="btn sm" type="submit">'+esc(L('Add note'))+'</button></div></form>';
  }
  h+='</div><div class="v-foot">';
  if(canComment){
    h+='<div class="row"><button class="btn xl" data-act="changes">'+esc(v.comments.length?L('Send back with {n} notes',{n:v.comments.length}):L('Send back'))+'</button><button class="btn primary xl" data-act="approve">'+ICON.check+esc(L('Approve'))+'</button></div><div class="hint"><span><kbd>A</kbd> '+esc(L('Approve'))+'</span><span><kbd>S</kbd> '+esc(L('Send back'))+'</span><span><kbd>←</kbd><kbd>→</kbd> '+esc(L('Versions'))+'</span></div>';
  } else if(!isPM() && isMember(t,S.me) && changesAsked(t) && vi===t.versions.length-1 && !S.readonly){
    h+='<button class="btn primary xl" data-act="submit" data-id="'+esc(t.id)+'">'+ICON.upload+esc(L('Send fixed version'))+'</button>';
  } else {
    h+='<div class="v-state'+(v.decision==='approved'?' ok':'')+'">'+esc(v.decision==='approved'?L('Approved'):v.decision==='changes'?L('Sent back with notes'):sentence(t))+'</div>';
  }
  return h+'</div></aside></div></div>';
}
function notesList(v, cmp, canEdit){
  if(!v.comments.length) return canEdit?'<div class="notes"></div>':'<p class="muted s13" style="margin:0">'+esc(L('No notes on this version.'))+'</p>';
  var order=v.comments.map(function(c,ci){ return ci; }).sort(function(a,b){ var x=v.comments[a].t, y=v.comments[b].t, tx=typeof x==='number', ty=typeof y==='number'; return tx&&ty?x-y:tx?-1:ty?1:a-b; });
  return '<div class="notes">'+order.map(function(ci){ var c=v.comments[ci], tn=typeof c.t==='number', vf=tn&&v.files[c.file||0]&&v.files[c.file||0].kind==='youtube', pk=(cmp?'c':'')+(c.file||0);
    return '<div class="nt'+(c.fixed?' is-fixed':'')+'" id="'+(cmp?'pc':'c')+ci+'"'+(vf?' data-t="'+c.t+'" data-pk="'+pk+'"':'')+'><span class="pin static'+(c.fixed?' fixed':'')+'">'+(ci+1)+'</span><p>'+(vf?'<button class="tbtn" data-act="seek" data-pk="'+pk+'" data-t="'+c.t+'" aria-label="'+esc(L('Jump to {t}',{t:fmtT(c.t)}))+'">'+esc(fmtT(c.t))+'</button> ':'')+esc(c.text)+(c.t&&!vf?' <span class="chip">'+esc(tLabel(c))+'</span>':'')+(c.fixed?' <span class="chip ok">'+ICON.check+esc(L('Fixed'))+'</span>':'')+'</p>'+(canEdit?'<button class="icon-btn sm" data-act="rmnote" data-ci="'+ci+'" aria-label="'+esc(L('Delete'))+'">'+ICON.x+'</button>':'')+'</div>'; }).join('')+'</div>';
}

// ================= Manager =================
// The jobs behind each number, so a number always opens what it counted. PMs see their own, management sees everyone's.
function jobsFor(q){
  var since=iso(d(-6)), own=isPM(), list=S.tasks.filter(function(t){ return !shelved(t) && (!own || reviewerId(t)===S.me); });
  var decided=function(t,x){ return t.versions.some(function(v){ return v.decision===x && (v.decidedAt||v.date)>=since; }); };
  return list.filter(function(t){ return q==='approved'?decided(t,'approved'):q==='back'?decided(t,'changes'):q==='review'?t.status==='review':t.status!=='done'&&days(t.due)<0; })
    .sort(function(a,b){ return String(a.due||'').localeCompare(String(b.due||'')); });
}
function tile(q, label, cls){ var n=jobsFor(q).length; return '<button class="stat'+(cls?' '+cls:'')+'" data-act="tile" data-q="'+q+'"><b'+(q==='late'&&n?' class="red"':'')+'>'+n+'</b><span>'+esc(label)+'</span></button>'; }
function waitLabel(v){ var n=days(v.date); return n===0?L('sent today'):L('waiting {n} days',{n:-n}); }
// Work waiting for this person's decision, the oldest deadline first
function toReview(){ return S.tasks.filter(function(t){ return t.status==='review' && !shelved(t) && (reviewerId(t)===S.me || (isPM() && unassigned(t))); }).sort(function(a,b){ return String(a.due||'').localeCompare(String(b.due||'')); }); }
function vNeeds(){
  var mineP=function(t){ return reviewerId(t)===S.me; };
  var fb=toReview().filter(mineP);
  var fbu=S.tasks.filter(function(t){return t.status==='review'&&unassigned(t)&&!shelved(t);});
  var fbo=S.tasks.filter(function(t){return t.status==='review'&&!mineP(t)&&!unassigned(t)&&!shelved(t);});
  var late=S.tasks.filter(function(t){return (t.status==='todo'||t.status==='doing')&&days(t.due)<0&&mineP(t)&&!shelved(t);});
  var own=queueOf(S.me);
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(me().name)+'<span class="dot">.</span></h1><p class="lede">'+esc(fb.length?L('{n} pieces of work are waiting for your eye.',{n:fb.length}):L('Nothing waiting for you. The team is heads down.'))+'</p></header>';
  h+=annBlock();
  h+='<div class="stats">'+tile('approved',L('approved this week'),'ink')+tile('back',L('sent back this week'))+tile('late',L('running late'))+'</div>';
  h+=questionsBlock();
  if(fb.length) h+='<div class="sec"><h3>'+esc(L('Waiting for you'))+'</h3><span class="muted">'+fb.length+'</span></div>'+queueCards(fb);
  var nob=S.tasks.filter(function(t){ return t.status!=='done' && !onTeam(t).length && !shelved(t) && (reviewerId(t)===S.me || unassigned(t)); });
  h+=readyBlock(readyToDeliver().filter(function(p){ return p.pm===S.me || !person(p.pm).id; }));
  if(own.length) h+='<div class="sec"><h3>'+esc(L('Your own jobs'))+'</h3><span class="muted">'+own.length+'</span></div><div class="jgrid sm">'+own.map(function(t){ return jobCard(t,{col:S.me, own:true, mini:true}); }).join('')+'</div>';
  if(nob.length) h+='<button class="card b-link" data-act="go" data-v="board">'+ICON.users+'<span class="rw-m"><b>'+esc(L('{n} jobs have nobody on them',{n:nob.length}))+'</b><span class="muted">'+esc(L('Give them to someone on the board'))+'</span></span>'+ICON.arrow+'</button>';
  if(fbu.length) h+='<div class="sec"><h3>'+esc(L('Needs a PM'))+'</h3><span class="muted">'+esc(L('No PM is set for these. Any PM can review them.'))+'</span></div>'+queueCards(fbu);
  if(fbo.length) h+='<details class="done"><summary>'+esc(L('Waiting for other PMs {n}',{n:fbo.length}))+'</summary>'+queueCards(fbo)+'</details>';
  if(late.length) h+='<div class="sec"><h3>'+esc(L('Running late'))+'</h3></div><div class="jgrid sm">'+late.map(function(t){ return jobCard(t,{mini:true}); }).join('')+'</div>';
  h+=agendaBlock();
  return h;
}
function queueCards(list){ return '<div class="queue">'+list.map(function(t){ var p=taskProj(t), v=last(t); return '<button class="qcard" data-act="openreview" data-id="'+esc(t.id)+'"><div class="qimg">'+coverHtml(t)+'<span class="tag">v'+t.versions.length+'</span></div><div class="qb"><span class="tp"><span class="pdot" style="background:'+esc(p.color)+'"></span>'+esc(p.client)+'</span><b class="t">'+esc(t.title)+'</b><span class="qmeta">'+av(person(t.who))+esc(whoLabel(t))+' · '+esc(waitLabel(v))+'</span></div></button>'; }).join('')+'</div>'; }
// Projects as folder-shaped compact cards: a tab in the project colour, then the same three rows as a job card
// ================= Clients: the top level. Each client holds its projects, and tasks that sit under no project =================
function clientStatus(cid){
  var ts=clientTasks(cid);
  if(!ts.length || ts.every(function(t){return t.status==='todo';})) return 'todo';
  if(ts.every(function(t){return t.status==='done';})) return 'done';
  if(ts.some(function(t){return t.status==='review';})) return 'review';
  return 'doing';
}
function jobOrder(t){ return changesAsked(t)?0:t.status==='review'?1:t.status==='doing'?2:t.status==='todo'?3:9; }
function taskRowsByStatus(ts){
  var open=ts.filter(function(t){ return t.status!=='done'; }).sort(function(a,b){ return jobOrder(a)-jobOrder(b) || String(a.due||'').localeCompare(String(b.due||'')); }), fin=ts.filter(function(t){ return t.status==='done'; });
  var h=open.length?'<div class="jgrid sm">'+open.map(function(t){ return jobCard(t,{mini:true, ctx:'who'}); }).join('')+'</div>':'';
  if(fin.length) h+='<details class="done"><summary>'+esc(L('Completed {n}',{n:fin.length}))+'</summary><div class="jgrid sm">'+fin.map(function(t){ return jobCard(t,{mini:true, ctx:'who'}); }).join('')+'</div></details>';
  return h;
}
// Money for this client, from Finance. Only people with finance access, and only once finance is open.
function clientMoney(c){
  if(!hasFinance()) return '';
  if(!FIN.unlocked) return ''; if(0) return '<button class="card fin-link" data-act="go" data-v="finance"><span class="fin-lock">'+ICON.lock+'</span><span class="rw-m"><b>'+esc(L('Money for this client'))+'</b><span class="muted">'+esc(L('Open finance to see contracts, payments and what is owed.'))+'</span></span>'+ICON.arrow+'</button>';
  var ds=clientDeals(c); if(!ds.length) return '<div class="sec"><h3>'+esc(L('Money'))+'</h3></div><p class="muted s13">'+esc(L('No sales for this client in Finance yet.'))+'</p>';
  var fin=0, paid=0; ds.forEach(function(d){ fin+=dealFinal(d); paid+=dealPaid(d); });
  var h='<div class="sec"><h3>'+esc(L('Money'))+'</h3><span class="muted">'+esc(L('{n} sales',{n:ds.length}))+'</span></div><div class="fin-stats">'+statTile(L('Contract'), moneyShort(fin), money(fin))+statTile(L('Received'), moneyShort(paid), money(paid), 'pos')+statTile(L('Owed'), moneyShort(Math.max(0,fin-paid)), money(Math.max(0,fin-paid)), fin-paid>0.5?'warn-t':'')+'</div>';
  h+='<div class="rows" style="margin-top:12px">'+ds.slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); }).slice(0,8).map(function(d){ var left=dealFinal(d)-dealPaid(d); return '<button class="rw rw-btn" data-act="fdeal" data-id="'+esc(d.id)+'"><span class="rw-m"><b>'+esc(d.title||d.work||c.name)+'</b><span class="muted">'+esc(md(fromIso(String(d.date).slice(0,10))))+' · '+esc(money(dealFinal(d)))+'</span></span>'+(left>0.5?'<span class="chip warn">'+esc(L('Owed'))+' '+esc(money(left))+'</span>':'<span class="chip ok">'+ICON.check+esc(L('Paid'))+'</span>')+'</button>'; }).join('')+'</div>';
  return h;
}
// ================= Change log =================
var LOG_TXT={'client.add':'added the client','client.rename':'renamed the client to {name}','client.archive':'archived the client','client.restore':'restored the client','client.delete':'moved the client {name} to the trash',
  'project.add':'created the project {name}','project.archive':'archived the project {name}','project.restore':'restored the project {name}','project.deliver':'delivered {name}','project.delete':'moved the project {name} to the trash',
  'task.add':'added the task {title}','task.reopen':'opened {title} again','task.done':'marked {title} as done','task.move':'moved {title} to another project','task.addMany':'added {n} tasks','task.assign':'put {names} on {title}','task.delete':'moved the task {title} to the trash','task.approved':'approved {title}','task.changes':'sent {title} back with notes','trash.restore':'restored {name} from the trash','file.add':'added the file {name}','client.logo':'changed the logo'};
function logLine(e){ return person(e.by).name+(e.as&&e.as!==e.by?' ('+person(e.as).name+')':'')+' '+L(LOG_TXT[e.act]||e.act,{name:e.name||'',title:e.title||'',names:e.names||'',n:e.n||''}); }
function logBlock(list){
  if(!list.length) return '';
  var ts=function(at){ var x=new Date(at); return md(x)+' '+('0'+x.getHours()).slice(-2)+':'+('0'+x.getMinutes()).slice(-2); };
  return '<details class="done logb"><summary>'+esc(L('Change history {n}',{n:list.length}))+'</summary><div class="rows">'+list.slice(0,40).map(function(e){ return '<div class="rw">'+av(person(e.by))+'<span class="rw-m"><b>'+esc(logLine(e))+'</b><span class="muted">'+esc(ts(e.at))+'</span></span></div>'; }).join('')+'</div></details>';
}
// ================= Trash: PMs and the super admin restore what was deleted, for 30 days =================
function vTrash(){
  if(!canManage()){ S.view=home(); return ''; }
  var list=S.trash.slice().sort(function(a,b){ return String(b.at).localeCompare(String(a.at)); });
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header><h1 class="display">'+esc(L('Trash'))+'</h1><p class="lede">'+esc(L('Deleted clients, projects and tasks stay here for 30 days. Restore puts them back where they were.'))+'</p></header>';
  if(!list.length) return h+'<div class="empty" style="margin-top:28px">'+esc(L('The trash is empty.'))+'</div>';
  var kind={clients:'Client',projects:'Project',tasks:'Task'};
  h+='<div class="rows" style="margin-top:20px">'+list.map(function(e){ var o=e.obj||{}, nm=o.title||o.name||o.client||'?', left=Math.max(0,30-Math.floor((Date.now()-Date.parse(e.at))/864e5));
    return '<div class="rw"><span class="chip">'+esc(L(kind[e.col]||e.col))+'</span><span class="rw-m"><b>'+esc(nm)+'</b><span class="muted">'+esc(person(e.by).name)+' · '+esc(md(new Date(e.at)))+' · '+esc(L('{n} days left',{n:left}))+'</span></span>'+(S.readonly?'':'<button class="btn sm" data-act="restore" data-id="'+esc(e.id)+'">'+esc(L('Restore'))+'</button>')+'</div>'; }).join('')+'</div>';
  return h;
}
function wavy(frac, label){
  // Spectrum meter: a straight 4px track with the filled part in the accent
  var pc=Math.round(Math.max(0,Math.min(1,frac))*100);
  return '<div class="wavy" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" aria-label="'+esc(label||(pc+'%'))+'"><span class="meter-t"><span style="width:'+pc+'%"></span></span>'+(label?'<b>'+esc(label)+'</b>':'')+'</div>';
}

// ================= Management dashboard (Nomin) =================
function vDash(){
  var act=S.projects.filter(function(p){ return !p.archived && !p.delivered && !client(p.clientId).archived; });
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(me().name)+'<span class="dot">.</span></h1><p class="lede">'+esc(L('Here is how the agency is doing today.'))+'</p></header>';
  h+=annBlock();
  h+='<div class="stats four"><button class="stat" data-act="bopen" data-g="project"><b>'+act.length+'</b><span>'+esc(L('Active projects'))+'</span></button>'+tile('review',L('In review'))+tile('late',L('Running late'))+tile('approved',L('Approved this week'),'ink')+'</div>';
  h+='<div class="b-links"><button class="card b-link" data-act="bopen" data-g="person">'+ICON.users+'<span class="rw-m"><b>'+esc(L('Who is on what'))+'</b><span class="muted">'+esc(L('Each person\'s jobs in priority order'))+'</span></span>'+ICON.arrow+'</button><button class="card b-link" data-act="bopen" data-g="project">'+ICON.folder+'<span class="rw-m"><b>'+esc(L('Projects'))+'</b><span class="muted">'+esc(L('{n} projects',{n:act.length}))+'</span></span>'+ICON.arrow+'</button></div>';
  if(hasFinance()) h+='<div class="sec"><h3>'+esc(L('Finance'))+'</h3></div><button class="card fin-link" data-act="go" data-v="finance"><span class="fin-lock">'+ICON.lock+'</span><span class="rw-m"><b>'+esc(L('Open finance'))+'</b><span class="muted">'+esc(L('Money in and out, sales against the plan, payroll'))+'</span></span>'+ICON.arrow+'</button>';
  h+=agendaBlock();
  h+=wallBlock();
  return h;
}

// ================= Agency (PM) =================
function vAgency(){
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(L('Planning'))+'</h1><p class="lede">'+esc(L('The week at the studio: meetings, shoots, deadlines and days off.'))+'</p></header>';
  var monthV=S.calView==='month', mref=new Date(TODAY.getFullYear(), TODAY.getMonth()+(S.mo||0), 1), dd=weekDays(S.wk*7);
  var navLabel=monthV?(LANG==='mn'?mref.getFullYear()+' оны '+(mref.getMonth()+1)+'-р сар':MON_EN[mref.getMonth()]+' '+mref.getFullYear()):md(dd[0])+' - '+md(dd[6]);
  var act=monthV?'mo':'wk', off=monthV?(S.mo||0):S.wk;
  h+='<div class="plan-h"><h3>'+esc(L('Planner'))+'</h3>'+
    '<div class="seg" role="group" aria-label="'+esc(L('View'))+'"><button data-act="calview" data-v="week" aria-pressed="'+(!monthV)+'">'+esc(L('Week'))+'</button><button data-act="calview" data-v="month" aria-pressed="'+monthV+'">'+esc(L('Month'))+'</button></div>'+
    '<div class="plan-nav"><button class="icon-btn" data-act="'+act+'" data-d="-1" aria-label="'+esc(L(monthV?'Previous month':'Previous week'))+'">'+ICON.back+'</button><span>'+esc(navLabel)+'</span><button class="icon-btn" data-act="'+act+'" data-d="1" aria-label="'+esc(L(monthV?'Next month':'Next week'))+'" style="transform:scaleX(-1)">'+ICON.back+'</button>'+(off?'<button class="btn ghost sm" data-act="'+act+'" data-d="0">'+esc(L(monthV?'This month':'This week'))+'</button>':'')+'</div>'+(S.readonly?'':'')+'</div>';
  h+='<div class="legend">'+Object.keys(KINDS).map(function(k){ return '<span><i style="background:'+KINDS[k].color+'"></i>'+esc(L(KINDS[k].label))+'</span>'; }).join('')+'<span>'+esc(L('Shoots come in from tasks by themselves'))+'</span></div>';
  h+=monthV?monthBlock(mref):weekBlock(true);
  var anns=S.ann.slice().sort(function(a,b){ return b.date.localeCompare(a.date); });
  if(anns.length) h+='<div class="sec"><h3>'+esc(L('Announcements'))+'</h3><span class="muted">'+anns.length+'</span></div><div class="rows">'+anns.map(function(a){
    var aud=S.people.filter(function(p){ return p.id!==a.by && (a.aud==='all'||a.aud===p.role); });
    var seen=aud.filter(function(p){return seenBy(a,p.id);});
    return '<div class="rw"><span class="ann-ic sm">'+ICON.mega+'</span><span class="rw-m"><b>'+esc(a.title)+'</b><span class="muted">'+esc(L(a.aud==='all'?'Everyone':a.aud==='designer'?'Designers':'Video team'))+' · '+esc(person(a.by).name)+' · '+esc(short(a.date))+'</span></span><span class="seen hide-s" title="'+esc(seen.map(function(p){return p.name;}).join(', '))+'"><span class="avs">'+aud.map(function(p){ return '<span class="'+(seenBy(a,p.id)?'':'unseen')+'">'+av(p)+'</span>'; }).join('')+'</span><span class="muted s13">'+esc(L('{a}/{b} seen',{a:seen.length,b:aud.length}))+'</span></span>'+(S.readonly?'':'<button class="btn ghost sm" data-act="rmann" data-id="'+esc(a.id)+'">'+esc(L('Delete'))+'</button>')+'</div>';
  }).join('')+'</div>';
  return h;
}
// Month view: the whole month at a glance, Monday first, up to three events a day and a count for the rest
function monthBlock(mref){
  var first=new Date(mref.getFullYear(), mref.getMonth(), 1), start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
  var last=new Date(mref.getFullYear(), mref.getMonth()+1, 0), cells=Math.ceil((((first.getDay()+6)%7)+last.getDate())/7)*7, ev=allEvents(), edit=!S.readonly;
  var head='<div class="mon-h">'+[0,1,2,3,4,5,6].map(function(i){ var x=new Date(start); x.setDate(start.getDate()+i); return '<span>'+esc(dow(x))+'</span>'; }).join('')+'</div>';
  var body='';
  for(var i=0;i<cells;i++){
    var x=new Date(start); x.setDate(start.getDate()+i);
    var di=iso(x), list=ev.filter(function(e){ return evOn(e,di); }), isT=di===iso(TODAY), out=x.getMonth()!==mref.getMonth(), past=x<TODAY&&!isT;
    body+='<div class="mon-d'+(isT?' today':'')+(out?' out':'')+(past?' past':'')+'"><div class="mon-n">'+(edit?'<button class="mon-add" data-act="newevent" data-date="'+di+'" aria-label="'+esc(L('Add to planner')+' '+md(x))+'">'+x.getDate()+'</button>':'<span>'+x.getDate()+'</span>')+'</div>'+
      list.slice(0,3).map(function(e){ var k=KINDS[e.kind]||KINDS.meeting, t=(e.time?e.time+' ':'')+e.title;
        return edit?'<button class="mon-e" style="--k:'+k.color+'" data-act="'+(e.auto?'evauto':'editevent')+'" data-id="'+esc(e.auto?e.task:e.id)+'" title="'+esc(t+' · '+whoLine(e))+'">'+esc(t)+'</button>':'<span class="mon-e" style="--k:'+k.color+'" title="'+esc(t)+'">'+esc(t)+'</span>'; }).join('')+
      (list.length>3?'<button class="mon-more" data-act="calweek" data-date="'+di+'">'+esc(L('+{n} more',{n:list.length-3}))+'</button>':'')+'</div>';
  }
  return '<div class="mon">'+head+'<div class="mon-g">'+body+'</div></div>';
}

// ================= Team settings (PM) =================
// How far the move to own logins is
function loginsNote(){
  if(!S.hosted) return '';
  if(!runsLogins()) return S.acct?'':'<p class="muted lg-note">'+esc(L('Logins for each person are made here once you sign in with your own email.'))+'</p>';
  if(!S.logins) return '<p class="muted lg-note">'+esc(L('Loading'))+'</p>';
  if(S.logins.failed) return '<p class="muted lg-note">'+esc(L('Could not load the logins.'))+' <button class="lnk" data-act="loginsagain">'+esc(L('Try now'))+'</button></p>';
  var n=S.people.filter(function(p){ return (loginOf(p.id)||{}).moved; }).length;
  return '<p class="muted lg-note">'+esc(n===S.people.length?L('Everyone uses their own login now.'):L('{n} of {t} people use their own login.',{n:n,t:S.people.length}))+'</p>';
}
function loginState(p){
  if(!runsLogins() || !S.logins || S.logins.failed) return '';
  var g=loginOf(p.id)||{}; return ' · '+(g.moved?esc(L('Own login')):g.login?'<span class="warn-t">'+esc(L('Login made, not used yet'))+'</span>':'<span class="red">'+esc(L('No login yet'))+'</span>');
}
function loginBtn(p){
  if(!runsLogins() || !S.logins || S.logins.failed || S.readonly || p.id===S.acct.person || (p.admin&&!S.acct.admin)) return '';
  return '<button class="btn '+((loginOf(p.id)||{}).login?'ghost ':'')+'sm" data-act="'+((loginOf(p.id)||{}).login?'relogin':'newlogin')+'" data-id="'+esc(p.id)+'">'+esc(L((loginOf(p.id)||{}).login?'New password':'Create login'))+'</button>';
}
function vSettings(){
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header><h1 class="display">'+esc(L('Team settings'))+'</h1></header>'+loginsNote();
  h+='<div class="sec"><h3>'+esc(L('Team'))+'</h3><span class="muted">'+S.people.length+'</span></div><div class="rows">'+S.people.map(function(p){
    var guard=p.admin&&!isAdmin();
    return '<div class="rw">'+av(p)+'<span class="rw-m"><b>'+esc(p.name)+'</b><span class="muted">'+esc(L(ROLES[p.role]))+(p.admin?' · '+esc(L('Super admin')):'')+(tgOn()?' · '+esc(p.tgChat?L('Telegram connected'):L('Telegram not connected')):'')+(S.hosted&&!(loginOf(p.id)||{}).moved?' · '+(p.pinHash?esc(p.pinTemp?L('Temporary PIN'):L('PIN set')):'<span class="red">'+esc(L('No PIN yet'))+'</span>'):'')+loginState(p)+'</span></span>'+loginBtn(p)+(isAdmin()&&p.id!==S.me?'<button class="btn ghost sm" data-act="pick" data-id="'+esc(p.id)+'">'+esc(L('Open account'))+'</button>':'')+(isAdmin()&&S.hosted&&p.id!==S.me&&!(loginOf(p.id)||{}).moved?'<button class="btn ghost sm" data-act="settemppin" data-id="'+esc(p.id)+'">'+esc(L('Temporary PIN'))+'</button>':'')+(hasFinance()&&!S.readonly&&!guard?'<button class="btn ghost sm'+(p.finance?' on':'')+'" data-act="finaccess" data-id="'+esc(p.id)+'" aria-pressed="'+(!!p.finance)+'">'+ICON.lock+esc(p.finance?L('Finance access'):L('No finance'))+'</button>':'')+(S.readonly||guard?'':(S.hosted&&p.pinHash&&!(loginOf(p.id)||{}).moved?'<button class="btn ghost sm" data-act="resetpin" data-id="'+esc(p.id)+'">'+esc(L('Reset PIN'))+'</button>':'')+(p.id===S.me||p.admin?'':'<button class="btn ghost sm" data-act="rmperson" data-id="'+esc(p.id)+'">'+esc(L('Remove'))+'</button>'))+'</div>';
  }).join('')+'</div>';
  if(!S.readonly) h+='<form data-form="person" class="card addp"><b>'+esc(L('Add a person'))+'</b><div class="addp-r"><label class="sr" for="np">'+esc(L('Name'))+'</label><input class="input" id="np" placeholder="'+esc(L('Name'))+'"><div class="chips" role="group" aria-label="'+esc(L('Role'))+'">'+['designer','video','pm','exec'].map(function(r){ return '<button type="button" class="pick" data-act="prole" data-r="'+r+'" aria-pressed="'+((S.prole||'designer')===r)+'">'+esc(L(ROLES[r]))+'</button>'; }).join('')+'</div><button class="btn primary" type="submit">'+ICON.plus+esc(L('Add a person'))+'</button></div><p class="err" id="perr" role="alert"></p></form>';
  var nSample=['projects','tasks','ann','events'].reduce(function(n,c){ return n+S[c].filter(function(x){return x.sample;}).length; },0);
  if(nSample && !S.readonly) h+='<div class="sec"><h3>'+esc(L('Sample data'))+'</h3></div><div class="card addp"><p style="margin:0">'+esc(L('The tool came with {n} sample items so you can see how it feels. Clear them when the team starts for real.',{n:nSample}))+'</p><div><button class="btn" data-act="clearsample">'+ICON.x+esc(L('Clear sample data'))+'</button></div></div>';
  h+='<div class="sec"><h3>'+esc(L('Backup'))+'</h3></div><div class="card addp"><p style="margin:0">'+esc(L('Download every task as a spreadsheet. Do it once a month and keep it in Drive.'))+'</p><div><button class="btn" data-act="export">'+ICON.download+esc(L('Export to spreadsheet'))+'</button></div></div>';
  if(S.mode==='live' && !S.hosted) h+='<div class="sec"><h3>'+esc(L('Who can use this'))+'</h3></div><p class="muted" style="max-width:640px;line-height:1.6;margin:0">'+esc(L('Share this page with the team from the Share button, as Contributor or Editor. Then each person opens it and taps their name.'))+'</p>';
  return h;
}

// ================= Command palette =================
function palItems(){
  var q=(S.palette.q||'').trim().toLowerCase(), out=[];
  function m(s){ return !q || String(s).toLowerCase().indexOf(q)>=0; }
  var acts=[
    canCreate()?{g:'Actions', icon:ICON.plus, label:L('New task'), kbd:'N', run:'newtask'}:null,
    canCreateClient()?{g:'Actions', icon:ICON.users, label:L('New client'), run:'newclient'}:null,
    canCreate()?{g:'Actions', icon:ICON.folder, label:L('New project'), run:'newproj'}:null,
    isMgr()&&!S.readonly?{g:'Actions', icon:ICON.cal, label:L('Add to planner'), run:'newevent'}:null,
    {g:'Actions', icon:S.dark?ICON.sun:ICON.moon, label:L(S.dark?'Light mode':'Dark mode'), run:'theme'},
    {g:'Actions', icon:ICON.globe, label:LANG==='mn'?'English':'Монгол', run:'lang', arg:LANG==='mn'?'en':'mn'},
    S.acct&&!S.acct.admin?null:{g:'Actions', icon:ICON.swap, label:L('Switch person'), run:'switch'}
  ].filter(Boolean);
  [[home(),'Today'],['board','Production']].concat(isMgr()?[['agency','Planning']]:[]).forEach(function(x){ acts.push({g:'Go to', icon:ICON.arrow, label:L(x[1]), run:'go', arg:x[0]}); });
  if(hasFinance()) acts.push({g:'Go to', icon:ICON.lock, label:L('Finance'), run:'go', arg:'finance'});
  acts.forEach(function(a){ if(m(a.label)) out.push(a); });
  // everyone finds every job, as on the board: your own first, finished and archived last
  var tasks=S.tasks.filter(function(t){ return (q||isMember(t,S.me)||isPM()) && (m(t.title)||m(taskProj(t).client)); }).sort(function(a,b){ var w=function(t){ return (shelved(t)?4:0)+(t.status==='done'?2:0)+(isMember(t,S.me)?0:1); }; return w(a)-w(b); }).slice(0,8);
  tasks.forEach(function(t){ out.push({g:'Tasks', icon:'<span class="pdot" style="background:'+esc(taskProj(t).color)+'"></span>', label:t.title, sub:taskProj(t).client+' · '+L(STATUS[t.status]), run:t.versions.length?'openreview':'info', arg:t.id}); });
  S.clients.filter(function(c){ return m(c.name); }).slice(0,5).forEach(function(c){ out.push({g:'Clients', icon:'<span class="pdot" style="background:'+esc(c.color||NOCLIENT.color)+'"></span>', label:c.name, sub:L('{n} projects',{n:clientProjects(c.id).length}), run:'openclient', arg:c.id}); });
  S.projects.filter(function(p){ return m(p.client)||m(p.name); }).slice(0,5).forEach(function(p){ out.push({g:'Projects', icon:'<span class="pdot" style="background:'+esc(p.color)+'"></span>', label:p.client, sub:p.name+(p.archived?' · '+L('Archived'):''), run:'openproj', arg:p.id}); });
  if(q) S.people.filter(function(p){ return m(p.name) && mayOpen(p.id); }).forEach(function(p){ out.push({g:'People', icon:av(p), label:L('View as {name}',{name:p.name}), sub:L(ROLES[p.role]), run:'pick', arg:p.id}); });
  return out;
}
function renderPalette(){
  var el=$('#palette');
  if(!S.palette){ if(el.firstChild && !el.classList.contains('closing')){ el.classList.add('closing'); setTimeout(function(){ if(!S.palette){ el.innerHTML=''; } el.classList.remove('closing'); },160); } return; }
  el.classList.remove('closing');
  var items=palItems(); S.palItems=items; if(S.palette.i>=items.length) S.palette.i=Math.max(0,items.length-1);
  var g='', list=items.map(function(it,i){ var head=it.g!==g?'<div class="pal-g">'+esc(L(it.g))+'</div>':''; g=it.g; return head+'<button class="pal-it" data-pi="'+i+'" aria-selected="'+(i===S.palette.i)+'" role="option">'+it.icon+'<span>'+esc(it.label)+'</span>'+(it.sub?'<span class="sub">'+esc(it.sub)+'</span>':it.kbd?'<span class="sub"><kbd>'+it.kbd+'</kbd></span>':'')+'</button>'; }).join('');
  var had=$('#palq'), val=had?had.value:S.palette.q||'';
  morph(el,'<div class="pal-ov" data-palov><div class="pal" role="dialog" aria-label="'+esc(L('Search'))+'"><div class="pal-in">'+ICON.search+'<input id="palq" placeholder="'+esc(L('Type a task, project, person or action'))+'" autocomplete="off" role="combobox" aria-expanded="true"><kbd>Esc</kbd></div><div class="pal-list" role="listbox">'+(list||'<div class="pal-empty">'+esc(L('Nothing found'))+'</div>')+'</div><div class="pal-f"><span><kbd>↑</kbd><kbd>↓</kbd> '+esc(L('move'))+'</span><span><kbd>↵</kbd> '+esc(L('open'))+'</span><span><kbd>Esc</kbd> '+esc(L('close'))+'</span></div></div></div>');
  var inp=$('#palq'); inp.value=val; inp.focus(); inp.setSelectionRange(val.length,val.length);
  var sel=el.querySelector('[aria-selected="true"]'); if(sel) sel.scrollIntoView({block:'nearest'});
}
