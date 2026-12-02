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
  if(multi(t) && isMember(t,S.me) && t.status!=='done' && partDone(t,S.me)){ var left=partsLeft(t); return left.length?L('Your part is done. Waiting for {names}.',{names:left.map(function(id){ return person(id).name; }).join(', ')}):L('Approved'); }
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
  if(S.mode==='login'){ morph(root,vLogin()); renderModal(); renderPalette(); setTimeout(function(){ var x=$('#spw'); if(x&&document.activeElement!==x) x.focus(); },30); return; }
  if(S.mode==='loading' || (S.mode==='live' && !S.ready && !S.people.length)){ morph(root,vLoading()); renderModal(); renderPalette(); return; }
  if(!S.me){ document.body.classList.remove('framed'); morph(root, S.people.length ? vPick() : vSetup()); renderModal(); renderPalette(); return; }
  if(isAdmin() && S.admin!==S.me) setAdmin(S.me);
  if(!S.view) S.view=home();
  var allowed=isExec()?['dash','clients','client','projects','project','review','finance']:isPM()?null:['home','review','finance','clients','client','projects','project'];
  if(allowed && isAdmin()) allowed=allowed.concat(['settings']);
  if(allowed && allowed.indexOf(S.view)<0) S.view=home();
  if(S.view==='finance' && !hasFinance()) S.view=home();
  if(S.ready && isPM() && !S.recurDone){ S.recurDone=true; setTimeout(runRecurring,400); }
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
    '<button class="icon-btn" data-act="switch" title="'+esc(L('Switch person'))+'" aria-label="'+esc(L('Switch person'))+'">'+ICON.swap+'</button>'+
    '<div class="menu-w"><button class="userbtn" data-act="menu" aria-haspopup="true" aria-expanded="'+S.menu+'">'+av(u)+'<span class="hide-s">'+esc(u.name)+'</span>'+ICON.down+'</button>'+(S.menu?vMenu():'')+'</div></div></div></header>';
  var V={board:vBoard, home:vHome, needs:vNeeds, clients:vClients, client:vClient, trash:vTrash, projects:vProjects, project:vProject, agency:vAgency, settings:vSettings, finance:vFinance, dash:vDash};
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
  var items=newItems(wsOf(S.view)).map(function(x){ return [x.act,x.icon,x.label]; }); if(isPM()) items.push(['go-agency',ICON.mega,L('Announce')]); if(items.length<2) items=null;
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
    '<button class="menu-item" data-act="switch" role="menuitem">'+ICON.swap+esc(L('Switch person'))+'</button>'+
  '</div>';
}
function langSeg(){ return '<div class="seg" role="group" aria-label="'+esc(L('Language'))+'"><button data-act="lang" data-l="mn" aria-pressed="'+(LANG==='mn')+'">Монгол</button><button data-act="lang" data-l="en" aria-pressed="'+(LANG==='en')+'">English</button></div>'; }
function vLoading(){ return '<div class="login" style="justify-content:center"><div class="login-h"><div class="loader" role="progressbar" aria-label="'+esc(L('Loading'))+'"></div><p class="muted">'+esc(L(S.slow?"Can't reach the data yet. Check your connection.":'Loading'))+'</p></div></div>'; }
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
  var adm=adminOn()&&S.hosted?'<div class="card admin-pick"><span>'+esc(L('Super admin: {name}. Tap anyone to open their account without a PIN.',{name:person(S.admin).name}))+'</span><button class="btn sm" data-act="adminlock">'+ICON.lock+esc(L('Lock'))+'</button></div>':'';
  return '<div class="login"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><div class="eyebrow">BrandOn Studio · '+esc(today())+'</div><h1 class="display">'+esc(L("Who's working today?"))+'</h1><p class="lede" style="text-align:center">'+esc(S.mode==='demo'?L('Demo: tap a name to see their view. Nothing is saved.'):L('Tap your name to go in. The Switch person button at the top brings you back here.'))+'</p></div>'+adm+grid+'<div class="login-f">'+langSeg()+'<button class="btn ghost sm" data-act="theme">'+(S.dark?ICON.sun:ICON.moon)+esc(L(S.dark?'Light mode':'Dark mode'))+'</button></div></div>';
}
function vSetup(){ return '<div class="login"><div class="login-h"><span class="mark" style="width:52px;height:52px;border-radius:16px">'+LOGO+'</span><h1 class="display">'+esc(L('Set up your team'))+'</h1><p class="lede" style="text-align:center">'+esc(L('Nobody is here yet. Add yourself first, then add the team in Team settings.'))+'</p>'+langSeg()+'<button class="btn primary xl" data-act="join">'+esc(L('Join the team'))+'</button></div></div>'; }

// ================= Designer / videographer =================
function vHome(){
  var u=me(), mine=S.tasks.filter(function(t){return isMember(t,u.id);});
  var q=queueOf(u.id);
  var waiting=mine.filter(function(t){return t.status==='review' || ((t.status==='todo'||t.status==='doing') && partDone(t,u.id));});
  var done=mine.filter(function(t){return t.status==='done';});
  var fix=q.filter(changesAsked);
  var lede = !q.length ? '' : fix.length ? L('{name} sent notes back. Fix them first, the rest can wait.',{name:pmOf(fix[0]).name}) : L('{n} jobs, in the order your PM set. Start with the first one.',{n:q.length});
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(u.name)+'<span class="dot">.</span></h1>'+(lede?'<p class="lede">'+esc(lede)+'</p>':'')+'</header>';
  h+=guideBlock();
  h+=annBlock();
  if(!q.length && !waiting.length) h+=zeroBlock();
  if(q.length) h+='<div class="jgrid">'+q.map(function(t,i){ return jobCard(t,{col:u.id, own:true, first:i===0}); }).join('')+'</div>';
  if(waiting.length) h+='<div class="sec"><h3>'+esc(L('In review'))+'</h3><span class="muted">'+esc(L("You don't need to do anything"))+'</span></div><div class="jgrid">'+waiting.map(function(t){ return jobCard(t,{col:u.id}); }).join('')+'</div>';
  h+=agendaBlock();
  h+=wallBlock();
  if(done.length) h+='<details class="done"><summary>'+esc(L('Completed {n}',{n:done.length}))+'</summary><div class="rows">'+done.slice(-20).reverse().map(row).join('')+'</div></details>';
  return h;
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
  var p=taskProj(t), due=dueLabel(t.due), c=cover(t), st=jobState(t,o.col), mem=members(t), cl=client(p.clientId||taskClientId(t));
  var art=o.mini?'':'<span class="jc-art" style="--c:'+esc(p.color)+'">'+(c&&c.src?'<img src="'+esc(c.src)+'" alt="" loading="lazy">':'<span class="jc-mono">'+(cl.logo?clientMark(cl,true):esc(initials(p.client||'?')))+'</span>')+(changesAsked(t)?'<span class="jc-flag">'+ICON.pin+esc(L('{n} notes',{n:last(t).comments.length}))+'</span>':'')+'</span>';
  var foot='';
  if(o.own && !S.readonly){
    var vb=verb(t);
    if(vb) foot+='<button class="btn sm'+(vb.act==='start'?'':' primary')+'" data-act="'+vb.act+'" data-id="'+esc(t.id)+'">'+(vb.act==='start'?ICON.play:vb.act==='partdone'?ICON.check:ICON.upload)+esc(vb.label)+'</button>';
    if(canStop(t)) foot+='<button class="btn sm ghost" data-act="stop" data-id="'+esc(t.id)+'">'+esc(L('Stop'))+'</button>';
  }
  return '<article class="jc'+(o.mini?' jc-sm':'')+(st.k==='work'?' on':'')+(st.k==='rev'||st.k==='done'?' quiet':'')+'"'+(o.drag?' draggable="true" data-jc="'+esc(t.id)+'" data-col="'+esc(o.col||'')+'"':'')+'>'+
    '<button class="jc-o" data-act="info" data-id="'+esc(t.id)+'">'+art+
      '<span class="jc-b"><span class="jc-k"><span class="pdot" style="background:'+esc(p.color)+'"></span><span>'+esc(p.client+(p.name?' · '+p.name:''))+'</span></span><b class="jc-t">'+esc(t.title)+'</b>'+
      '<span class="jc-m"><span class="jc-st t-'+st.k+'">'+(st.k==='work'?'<span class="pulse"></span>':'<span class="dot"></span>')+esc(st.label)+'</span>'+(st.k==='done'||st.k==='rev'?'':'<span class="jc-due'+(due.tone==='red'?' red':'')+'">'+esc(due.t)+'</span>')+(mem.length>1?'<span class="avs">'+mem.map(function(id){ return av(person(id)); }).join('')+'</span>':'')+'</span></span></button>'+
    (foot?'<div class="jc-f">'+foot+'</div>':'')+
  '</article>';
}
// ================= Production: one column per executor, cards in priority order =================
S.boardMore={}; S.boardRev={};
function vBoard(){
  var can=canManage(), people=crew();
  var nob=S.tasks.filter(function(t){ return (t.status==='todo'||t.status==='doing') && !members(t).length; }).sort(function(a,b){ return rank(a)-rank(b); });
  var h='<header><div class="eyebrow">'+esc(L('Production'))+'</div><h1 class="display">'+esc(L('Who is on what'))+'<span class="dot">.</span></h1><p class="lede">'+esc(can?L('Drag a card to set the order: the top one gets done first. Drag it to another person to hand it over.'):L("Each person's jobs, in the order the PMs set."))+'</p></header>';
  if(nob.length) h+='<section class="nob" data-drop-col="" aria-label="'+esc(L('Nobody yet'))+'"><div class="nob-h"><b>'+esc(L('Nobody yet'))+'</b><span class="muted s13">'+esc(can?L('Drag onto a person to give it to them'):'')+'</span></div><div class="nob-l">'+nob.map(function(t){ return jobCard(t,{col:'', drag:can, mini:true}); }).join('')+'</div></section>';
  h+='<div class="board" style="--n:'+people.length+'">'+people.map(function(p){ return boardCol(p,can); }).join('')+'</div>';
  return h;
}
function boardCol(p, can){
  var q=queueOf(p.id), cap=6, more=S.boardMore[p.id], show=more?q:q.slice(0,cap);
  var rev=S.tasks.filter(function(t){ return isMember(t,p.id) && (t.status==='review' || ((t.status==='todo'||t.status==='doing') && partDone(t,p.id))); });
  var on=q.filter(function(t){ return t.status==='doing' && !changesAsked(t); });
  var h='<section class="bcol" aria-label="'+esc(p.name)+'"><div class="bcol-h"><button class="bcol-p" data-act="selperson" data-id="'+esc(p.id)+'">'+av(p)+'<span><b>'+esc(p.name)+'</b><span class="muted s13">'+esc(L(ROLES[p.role]||p.role))+'</span></span></button><span class="chip" title="'+esc(L('Active tasks'))+'">'+q.length+'</span></div>';
  h+='<p class="bcol-now'+(on.length?' on':'')+'">'+(on.length?'<span class="pulse"></span>'+esc(L('Working on: {title}',{title:on.map(function(t){ return t.title; }).join(', ')})):esc(L('Not working on anything right now')))+'</p>';
  h+='<div class="bcol-l" data-drop-col="'+esc(p.id)+'">'+(show.length?show.map(function(t,i){ return '<div class="bslot"><span class="bnum" aria-label="'+esc(L('Place {n}',{n:i+1}))+'">'+(i+1)+'</span>'+jobCard(t,{col:p.id, drag:can, mini:true})+'</div>'; }).join(''):'<p class="bcol-e">'+esc(L('Nothing in the queue'))+'</p>')+'</div>';
  if(q.length>cap) h+='<button class="lnk bcol-more" data-act="bmore" data-p="'+esc(p.id)+'">'+esc(more?L('Show less'):L('Show {n} more',{n:q.length-cap}))+'</button>';
  if(rev.length) h+='<button class="bcol-rev" data-act="brev" data-p="'+esc(p.id)+'" aria-expanded="'+(!!S.boardRev[p.id])+'"><span class="dot warn"></span>'+esc(L('{n} in review',{n:rev.length}))+'</button>'+(S.boardRev[p.id]?'<div class="bcol-l rev">'+rev.map(function(t){ return jobCard(t,{col:p.id, mini:true}); }).join('')+'</div>':'');
  return h+'</section>';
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
function guideBlock(){
  if(window.BO_BRIDGE || S.readonly) return '';
  try{ if(localStorage.getItem('bo.guide.'+S.me)==='1') return ''; }catch(e){ if(S.guideDone) return ''; }
  var lines=isExec()?['The agency today: active projects, work in review and what everyone is on.','Production lists every client and project. Click one to open it.']
    :isPM()?['Review holds the work waiting for you. Click a card to see it full size and mark what to change.','The red + adds tasks, projects and clients. One task can go to several people.','Click a task to see and change its details on the right.','Deleted things wait 30 days in the Trash, in your account menu.']
    :['The big card is always your next task. Press Start, then send your work when it is ready.','Click any task to see its details, messages and files on the right.','The red + adds a task or a project.','Questions for your PM go in the task\'s messages.'];
  return '<section class="guide" role="note"><b>'+esc(L('Quick tour'))+'</b><ul>'+lines.map(function(x){ return '<li>'+esc(L(x))+'</li>'; }).join('')+'</ul><button class="btn sm" data-act="guided">'+esc(L('Got it'))+'</button></section>';
}
function hinted(){ if(window.BO_BRIDGE) return true; try{ return localStorage.getItem('bo.hint.'+S.me)==='1'; }catch(e){ return !!S.hintDone; } }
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
  if(!v){ return h+'<div class="v-body"><div class="v-stage"><p class="muted">'+esc(L('No notes on this version.'))+'</p></div></div></div>'; }
  if(prev){
    return h+'<div class="v-stage"><div class="cmp"><div><div class="cmp-h">v'+vi+'</div>'+prev.files.map(function(f,fi){ return stageFor(prev,fi,f,false,true); }).join('')+'<div style="margin-top:12px">'+notesList(prev,true)+'</div></div><div><div class="cmp-h">v'+(vi+1)+'</div>'+v.files.map(function(f,fi){ return stageFor(v,fi,f,false,false); }).join('')+'</div></div></div></div>';
  }
  h+='<div class="v-body"><div class="v-stage">'+v.files.map(function(f,fi){ return stageFor(v,fi,f,canComment,false); }).join('')+'</div><aside class="v-side"><div class="v-side-in">';
  if(v.note) h+='<div class="said">'+av(person(v.by))+'<p><b>'+esc(person(v.by).name)+'</b><br>'+esc(v.note)+'</p></div>';
  var hasYT=v.files.some(function(f){return f.kind==='youtube';}), hasImg=v.files.some(function(f){return f.kind==='image';});
  if(canComment) h+='<p class="muted s13" style="margin:0">'+esc(hasYT&&hasImg?L('Tap where something should change on the image, or pause the video and write.'):hasYT?L('Pause where something should change, then write what.'):L('Tap where something should change, then write what.'))+'</p>';
  h+=notesList(v,false,canComment);
  if(canComment){
    var hasVideo=v.files.some(function(f){return f.kind==='drive';});
    h+='<form data-form="comment" class="addnote"><label class="sr" for="ct">'+esc(L('Write a note'))+'</label><textarea class="input" id="ct" placeholder="'+esc(S.pending?L('What should change at pin {n}?',{n:v.comments.length+1}):L('Write a note'))+'"></textarea><div class="addnote-a">'+(hasYT&&!S.pending?vnoteHtml():hasVideo?'<input class="input sm" id="cts" placeholder="'+esc(L('Time in video, e.g. 0:12'))+'" style="width:170px;background:#17171A;border-color:rgba(255,255,255,.18);color:#F3F2EE">':'<span></span>')+'<button class="btn sm" type="submit">'+esc(L('Add note'))+'</button></div></form>';
  }
  h+='</div><div class="v-foot">';
  if(canComment){
    h+='<div class="row"><button class="btn xl" data-act="changes"'+(v.comments.length?'':' disabled')+'>'+esc(v.comments.length?L('Send back with {n} notes',{n:v.comments.length}):L('Write a note first'))+'</button><button class="btn primary xl" data-act="approve">'+ICON.check+esc(L('Approve'))+'</button></div><div class="hint"><span><kbd>A</kbd> '+esc(L('Approve'))+'</span><span><kbd>S</kbd> '+esc(L('Send back'))+'</span><span><kbd>←</kbd><kbd>→</kbd> '+esc(L('Versions'))+'</span></div>';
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
function weekStats(){
  var since=iso(d(-6)), a=0, b=0;
  S.tasks.forEach(function(t){ t.versions.forEach(function(v){ var when=v.decidedAt||v.date; if(when>=since){ if(v.decision==='approved') a++; if(v.decision==='changes') b++; } }); });
  var late=S.tasks.filter(function(t){return t.status!=='done'&&days(t.due)<0;}).length;
  return {approved:a, back:b, late:late};
}
function waitLabel(v){ var n=days(v.date); return n===0?L('sent today'):L('waiting {n} days',{n:-n}); }
function vNeeds(){
  var mineP=function(t){ return reviewerId(t)===S.me; };
  var fb=S.tasks.filter(function(t){return t.status==='review'&&mineP(t);}).sort(function(a,b){return a.due.localeCompare(b.due);});
  var fbu=S.tasks.filter(function(t){return t.status==='review'&&unassigned(t);});
  var fbo=S.tasks.filter(function(t){return t.status==='review'&&!mineP(t)&&!unassigned(t);});
  var late=S.tasks.filter(function(t){return (t.status==='todo'||t.status==='doing')&&days(t.due)<0&&mineP(t);});
  var st=weekStats();
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(me().name)+'<span class="dot">.</span></h1><p class="lede">'+esc(fb.length?L('{n} pieces of work are waiting for your eye.',{n:fb.length}):L('Nothing waiting for you. The team is heads down.'))+'</p></header>';
  h+=guideBlock();
  h+=annBlock();
  h+='<div class="stats"><div class="stat ink"><b>'+st.approved+'</b><span>'+esc(L('approved this week'))+'</span></div><div class="stat"><b>'+st.back+'</b><span>'+esc(L('sent back this week'))+'</span></div><div class="stat"><b'+(st.late?' class="red"':'')+'>'+st.late+'</b><span>'+esc(L('running late'))+'</span></div></div>';
  if(fb.length) h+='<div class="sec"><h3>'+esc(L('Waiting for you'))+'</h3><span class="muted">'+fb.length+'</span></div>'+queueCards(fb);
  var nob=S.tasks.filter(function(t){ return t.status!=='done' && !members(t).length && reviewerId(t)===S.me; });
  if(nob.length) h+='<div class="sec"><h3>'+esc(L('Nobody on these yet'))+'</h3><span class="muted">'+esc(L('Give each one to someone.'))+'</span></div><div class="rows">'+nob.map(function(t){ var p=taskProj(t); return '<div class="rw"><span class="pdot" style="background:'+esc(p.color)+'"></span><button class="rw-m" data-act="info" data-id="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><span class="muted">'+esc(p.client+(p.name?' · '+p.name:''))+' · '+esc(dueLabel(t.due).t)+'</span></button></div>'; }).join('')+'</div>';
  if(fbu.length) h+='<div class="sec"><h3>'+esc(L('Needs a PM'))+'</h3><span class="muted">'+esc(L('No PM is set for these. Any PM can review them.'))+'</span></div>'+queueCards(fbu);
  if(fbo.length) h+='<details class="done"><summary>'+esc(L('Waiting for other PMs {n}',{n:fbo.length}))+'</summary>'+queueCards(fbo)+'</details>';
  if(late.length) h+='<div class="sec"><h3>'+esc(L('Running late'))+'</h3></div><div class="rows">'+late.map(function(t){ var p=taskProj(t); return '<div class="rw"><span class="pdot" style="background:'+esc(p.color)+'"></span><button class="rw-m" data-act="info" data-id="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><span class="muted">'+esc(p.client)+' · '+esc(whoLabel(t))+' · <span class="red">'+esc(dueLabel(t.due).t)+'</span></span></button>'+av(person(t.who))+'</div>'; }).join('')+'</div>';
  var myp=S.projects.filter(function(p){return p.pm===S.me&&!p.archived;}), op=S.projects.filter(function(p){return p.pm!==S.me&&!p.archived;});
  if(myp.length) h+='<div class="sec"><h3>'+esc(L('Your projects'))+'</h3><span class="muted">'+myp.length+'</span></div>'+projRows(myp);
  if(op.length) h+='<details class="done"><summary>'+esc(L('Other projects {n}',{n:op.length}))+'</summary>'+projRows(op)+'</details>';
  return h;
}
function queueCards(list){ return '<div class="queue">'+list.map(function(t){ var p=taskProj(t), v=last(t); return '<button class="qcard" data-act="openreview" data-id="'+esc(t.id)+'"><div class="qimg">'+coverHtml(t)+'<span class="tag">v'+t.versions.length+'</span></div><div class="qb"><span class="tp"><span class="pdot" style="background:'+esc(p.color)+'"></span>'+esc(p.client)+'</span><b class="t">'+esc(t.title)+'</b><span class="qmeta">'+av(person(t.who))+esc(whoLabel(t))+' · '+esc(waitLabel(v))+'</span></div></button>'; }).join('')+'</div>'; }
function projRows(list, inClient){
  return '<div class="rows">'+list.map(function(p){
    var ts=S.tasks.filter(function(t){return t.project===p.id;}), st=projStatus(p.id), dn=ts.filter(function(t){return t.status==='done';}).length;
    var team=[]; ts.forEach(function(t){ if(t.status!=='done') members(t).forEach(function(w){ if(team.indexOf(w)<0) team.push(w); }); });
    return '<button class="rw rw-btn" data-act="openproj" data-id="'+esc(p.id)+'"><span class="pdot" style="background:'+esc(p.color)+'"></span><span class="rw-m"><b>'+esc(inClient?(p.name||p.client):p.client)+'</b><span class="muted">'+(inClient?'':esc(p.name)+' · ')+esc(L('{a}/{b} done',{a:dn,b:ts.length}))+' · PM '+esc(person(p.pm).name)+(p.deadline&&!p.delivered?' · '+esc(dueLabel(p.deadline).t):'')+(p.recur?' · '+esc(L(p.recur.every==='month'?'Every month':'Every week')):'')+'</span></span><span class="avs hide-s">'+team.map(function(id){return av(person(id));}).join('')+'</span>'+(p.delivered?'<span class="chip ok">'+ICON.check+esc(L('Delivered'))+'</span>':chip(st))+'</button>';
  }).join('')+'</div>';
}
function vProjects(){
  var h='<header class="ph-head"><div><div class="eyebrow">'+esc(L('{n} projects',{n:S.projects.filter(function(p){ return !p.archived; }).length}))+'</div><h1 class="display">'+esc(L('Projects'))+'</h1><p class="lede">'+esc(L('Each project shows where it stands. It updates by itself as work moves.'))+'</p></div>'+(canCreate()?'<button class="btn" data-act="newproj">'+ICON.plus+esc(L('New project'))+'</button>':'')+'</header>';
  var allP=S.projects, live=allP.filter(function(p){return !p.archived;}), arch=allP.filter(function(p){return p.archived;});
  ['review','doing','todo','done'].forEach(function(s){
    var list=live.filter(function(p){return projStatus(p.id)===s;});
    if(list.length) h+='<div class="sec"><h3>'+esc(L(STATUS[s]))+'</h3><span class="muted">'+list.length+'</span></div>'+projRows(list);
  });
  if(arch.length) h+='<details class="done"><summary>'+esc(L('Archive {n}',{n:arch.length}))+'</summary>'+projRows(arch)+'</details>';
  if(!allP.length) h+='<div class="empty" style="margin-top:28px">'+esc(L('Add a project first.'))+'</div>';
  return h;
}
// ================= Clients: the top level. Each client holds its projects, and tasks that sit under no project =================
function clientStatus(cid){
  var ts=clientTasks(cid);
  if(!ts.length || ts.every(function(t){return t.status==='todo';})) return 'todo';
  if(ts.every(function(t){return t.status==='done';})) return 'done';
  if(ts.some(function(t){return t.status==='review';})) return 'review';
  return 'doing';
}
function clientRows(list){
  return '<div class="rows">'+list.map(function(c){
    var ps=clientProjects(c.id).filter(function(p){ return !p.archived; }), ts=clientTasks(c.id), open=ts.filter(function(t){ return t.status!=='done'; }).length, lo=looseTasks(c.id).length, st=clientStatus(c.id);
    var team=[]; ts.forEach(function(t){ if(t.status!=='done') members(t).forEach(function(w){ if(team.indexOf(w)<0) team.push(w); }); });
    return '<button class="rw rw-btn" data-act="openclient" data-id="'+esc(c.id)+'">'+clientMark(c)+'<span class="rw-m"><b>'+esc(c.name)+'</b><span class="muted">'+esc(L('{n} projects',{n:ps.length}))+' · '+esc(L('{n} open tasks',{n:open}))+(lo?' · '+esc(L('{n} without a project',{n:lo})):'')+(c.pm&&person(c.pm).id?' · PM '+esc(person(c.pm).name):' · <span class="red">'+esc(L('No PM'))+'</span>')+'</span></span><span class="avs hide-s">'+team.map(function(id){return av(person(id));}).join('')+'</span>'+chip(st)+'</button>';
  }).join('')+'</div>';
}
function vClients(){
  var live=S.clients.filter(function(c){ return !c.archived; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }), arch=S.clients.filter(function(c){ return c.archived; });
  var h='<header class="ph-head"><div><div class="eyebrow">'+esc(L('{n} clients',{n:live.length}))+'</div><h1 class="display">'+esc(L('Clients'))+'</h1><p class="lede">'+esc(L('Every project and task belongs to a client. Open one to see all its work.'))+'</p></div>'+(canCreateClient()?'<div class="ph-tools"><button class="btn" data-act="newclient">'+ICON.plus+esc(L('New client'))+'</button><button class="btn ghost" data-act="go" data-v="projects">'+ICON.folder+esc(L('All projects'))+'</button>'+(canManage()?'<button class="btn ghost" data-act="go" data-v="trash">'+ICON.x+esc(L('Trash'))+(S.trash.length?' <span class="chip">'+S.trash.length+'</span>':'')+'</button>':'')+'</div>':'<div class="ph-tools"><button class="btn ghost" data-act="go" data-v="projects">'+ICON.folder+esc(L('All projects'))+'</button>'+(canManage()?'<button class="btn ghost" data-act="go" data-v="trash">'+ICON.x+esc(L('Trash'))+(S.trash.length?' <span class="chip">'+S.trash.length+'</span>':'')+'</button>':'')+'</div>')+'</header>';
  var act=live.filter(function(c){ return clientStatus(c.id)!=='done'; }), quiet=live.filter(function(c){ return clientStatus(c.id)==='done'; });
  if(act.length) h+='<div class="sec"><h3>'+esc(L('Active'))+'</h3><span class="muted">'+act.length+'</span></div>'+clientRows(act);
  if(quiet.length) h+='<div class="sec"><h3>'+esc(L('Completed'))+'</h3><span class="muted">'+quiet.length+'</span></div>'+clientRows(quiet);
  if(arch.length) h+='<details class="done"><summary>'+esc(L('Archive {n}',{n:arch.length}))+'</summary>'+clientRows(arch)+'</details>';
  if(!S.clients.length) h+='<div class="empty" style="margin-top:28px">'+esc(L('No clients yet. Add the first one.'))+'</div>';
  return h;
}
function taskRowsByStatus(ts){
  var h='';
  ['review','doing','todo','done'].forEach(function(s){
    var list=ts.filter(function(t){return t.status===s;});
    if(list.length) h+='<div class="sec"><h3>'+esc(L(STATUS[s]))+'</h3><span class="muted">'+list.length+'</span></div><div class="rows">'+list.map(function(t){ return '<div class="rw">'+av(person(t.who))+'<button class="rw-m" data-act="'+(t.versions.length?'openreview':'info')+'" data-id="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><span class="muted">'+esc(whoLabel(t))+(t.status==='done'?'':' · '+esc(dueLabel(t.due).t))+(changesAsked(t)?' · <span class="red">'+esc(L('changes asked'))+'</span>':'')+'</span></button><button class="icon-btn sm" data-act="info" data-id="'+esc(t.id)+'" aria-label="'+esc(L('Edit task'))+'">'+ICON.dots+'</button></div>'; }).join('')+'</div>';
  });
  return h;
}
function vClient(){
  var c=client(S.client); if(!c.id){ S.view='clients'; return vClients(); }
  var ps=clientProjects(c.id), live=ps.filter(function(p){ return !p.archived; }), arch=ps.filter(function(p){ return p.archived; });
  var ts=clientTasks(c.id), lo=looseTasks(c.id), dn=ts.filter(function(t){ return t.status==='done'; }).length, drive=safeUrl(c.drive), ed=isPM()&&!S.readonly;
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header class="ph-head"><div><div class="tp">'+clientMark(c)+esc(L('Client'))+' '+chip(clientStatus(c.id))+(person(c.pm).id?'<span class="muted">PM '+esc(person(c.pm).name)+'</span>':'<span class="chip red">'+esc(L('No PM'))+'</span>')+'</div><div class="ch-name">'+(c.logo||c.logoUrl?clientMark(c,true):'')+'<h1 class="display">'+esc(c.name)+'</h1></div>'+wavy(ts.length?dn/ts.length:0, L('{a}/{b} done',{a:dn,b:ts.length}))+'</div><div class="ph-tools">'+
    (drive?'<a class="btn ghost" href="'+esc(drive)+'" target="_blank" rel="noopener">'+ICON.folder+esc(L('Open Drive folder'))+'</a>':'')+
    '<button class="btn ghost" data-act="sideinfo" data-k="client" data-id="'+esc(c.id)+'" aria-pressed="'+(S.sel.length===1&&S.sel[0].id===c.id)+'">'+ICON.info+esc(L('Details'))+'</button>'+
    (ed?'<button class="btn ghost" data-act="editclient" data-id="'+esc(c.id)+'">'+esc(L('Edit'))+'</button><label class="btn ghost">'+ICON.image+'<span>'+esc(L(c.logo||c.logoUrl?'Change logo':'Add logo'))+'</span><input type="file" accept="image/*" class="sr" data-logo="'+esc(c.id)+'"></label>':'')+(canCreate()?'<button class="btn ghost" data-act="newproj" data-client="'+esc(c.id)+'">'+ICON.folder+esc(L('New project'))+'</button>':'')+
    (S.readonly?'':'<button class="btn primary" data-act="newtask" data-client="'+esc(c.id)+'">'+ICON.plus+esc(L('Add task'))+'</button>')+'</div></header>';
  h+='<div class="fin-stats">'+statTile(L('Projects'), String(live.length), '')+statTile(L('Open tasks'), String(ts.filter(function(t){ return t.status!=='done'; }).length), '')+statTile(L('In review'), String(ts.filter(function(t){ return t.status==='review'; }).length), '')+statTile(L('Without a project'), String(lo.length), '')+'</div>';
  if(c.contact||c.notes) h+='<div class="pinfo">'+(c.notes?'<div class="pbrief"><div class="eyebrow">'+esc(L('Notes'))+'</div><p>'+esc(c.notes)+'</p></div>':'')+'<div class="pmeta">'+(c.contact?'<div><div class="eyebrow">'+esc(L('Client contact'))+'</div><b>'+esc(c.contact)+'</b></div>':'')+'</div></div>';
  h+=clientMoney(c);
  if((c.files||[]).length || canCreate()) h+='<div class="sec"><h3>'+esc(L('Client files'))+'</h3><span class="muted">'+(c.files||[]).length+'</span></div>'+filesBlock('clients', c, canCreate(), canManage());
  h+='<div class="sec"><h3>'+esc(L('Projects'))+'</h3><span class="muted">'+live.length+'</span></div>'+(live.length?projRows(live,true):'<p class="muted s13">'+esc(L('No projects yet.'))+'</p>');
  if(arch.length) h+='<details class="done"><summary>'+esc(L('Archive {n}',{n:arch.length}))+'</summary>'+projRows(arch,true)+'</details>';
  h+='<div class="sec"><h3>'+esc(L('Tasks without a project'))+'</h3><span class="muted">'+lo.length+'</span></div>';
  h+=logBlock(logFor('client',c.id));
  h+=lo.length?taskRowsByStatus(lo).replace(/<div class="sec"><h3>/g,'<div class="sec sub"><h3>'):'<p class="muted s13">'+esc(L('Small one-off tasks for this client go here. Add one with Add task and leave the project empty.'))+'</p>';
  return h;
}
// Money for this client, from Finance. Only people with finance access, and only once finance is open.
function clientMoney(c){
  if(!hasFinance()) return '';
  if(!FIN.unlocked) return '<button class="card fin-link" data-act="go" data-v="finance"><span class="fin-lock">'+ICON.lock+'</span><span class="rw-m"><b>'+esc(L('Money for this client'))+'</b><span class="muted">'+esc(L('Open finance to see contracts, payments and what is owed.'))+'</span></span>'+ICON.arrow+'</button>';
  var ds=clientDeals(c); if(!ds.length) return '<div class="sec"><h3>'+esc(L('Money'))+'</h3></div><p class="muted s13">'+esc(L('No sales for this client in Finance yet.'))+'</p>';
  var fin=0, paid=0; ds.forEach(function(d){ fin+=dealFinal(d); paid+=dealPaid(d); });
  var h='<div class="sec"><h3>'+esc(L('Money'))+'</h3><span class="muted">'+esc(L('{n} sales',{n:ds.length}))+'</span></div><div class="fin-stats">'+statTile(L('Contract'), moneyShort(fin), money(fin))+statTile(L('Received'), moneyShort(paid), money(paid), 'pos')+statTile(L('Owed'), moneyShort(Math.max(0,fin-paid)), money(Math.max(0,fin-paid)), fin-paid>0.5?'warn-t':'')+'</div>';
  h+='<div class="rows" style="margin-top:12px">'+ds.slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); }).slice(0,8).map(function(d){ var left=dealFinal(d)-dealPaid(d); return '<button class="rw rw-btn" data-act="fdeal" data-id="'+esc(d.id)+'"><span class="rw-m"><b>'+esc(d.title||d.work||c.name)+'</b><span class="muted">'+esc(md(fromIso(String(d.date).slice(0,10))))+' · '+esc(money(dealFinal(d)))+'</span></span>'+(left>0.5?'<span class="chip warn">'+esc(L('Owed'))+' '+esc(money(left))+'</span>':'<span class="chip ok">'+ICON.check+esc(L('Paid'))+'</span>')+'</button>'; }).join('')+'</div>';
  return h;
}
// ================= Change log =================
var LOG_TXT={'client.add':'added the client','client.rename':'renamed the client to {name}','client.archive':'archived the client','client.restore':'restored the client','client.delete':'moved the client {name} to the trash',
  'project.add':'created the project {name}','project.archive':'archived the project {name}','project.restore':'restored the project {name}','project.deliver':'delivered {name}','project.delete':'moved the project {name} to the trash',
  'task.add':'added the task {title}','task.addMany':'added {n} tasks','task.assign':'put {names} on {title}','task.delete':'moved the task {title} to the trash','task.approved':'approved {title}','task.changes':'sent {title} back with notes','trash.restore':'restored {name} from the trash','file.add':'added the file {name}','client.logo':'changed the logo'};
function logLine(e){ return person(e.by).name+(e.as&&e.as!==e.by?' ('+person(e.as).name+')':'')+' '+L(LOG_TXT[e.act]||e.act,{name:e.name||'',title:e.title||'',names:e.names||'',n:e.n||''}); }
function logBlock(list){
  if(!list.length) return '';
  var ts=function(at){ var x=new Date(at); return md(x)+' '+('0'+x.getHours()).slice(-2)+':'+('0'+x.getMinutes()).slice(-2); };
  return '<details class="done logb"><summary>'+esc(L('Change history {n}',{n:list.length}))+'</summary><div class="rows">'+list.slice(0,40).map(function(e){ return '<div class="rw">'+av(person(e.by))+'<span class="rw-m"><b>'+esc(logLine(e))+'</b><span class="muted">'+esc(ts(e.at))+'</span></span></div>'; }).join('')+'</div></details>';
}
// ================= Trash: PMs and the super admin restore what was deleted, for 30 days =================
function vTrash(){
  if(!canManage()){ S.view='clients'; return vClients(); }
  var list=S.trash.slice().sort(function(a,b){ return String(b.at).localeCompare(String(a.at)); });
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header><h1 class="display">'+esc(L('Trash'))+'</h1><p class="lede">'+esc(L('Deleted clients, projects and tasks stay here for 30 days. Restore puts them back where they were.'))+'</p></header>';
  if(!list.length) return h+'<div class="empty" style="margin-top:28px">'+esc(L('The trash is empty.'))+'</div>';
  var kind={clients:'Client',projects:'Project',tasks:'Task'};
  h+='<div class="rows" style="margin-top:20px">'+list.map(function(e){ var o=e.obj||{}, nm=o.title||o.name||o.client||'?', left=Math.max(0,30-Math.floor((Date.now()-Date.parse(e.at))/864e5));
    return '<div class="rw"><span class="chip">'+esc(L(kind[e.col]||e.col))+'</span><span class="rw-m"><b>'+esc(nm)+'</b><span class="muted">'+esc(person(e.by).name)+' · '+esc(md(new Date(e.at)))+' · '+esc(L('{n} days left',{n:left}))+'</span></span>'+(S.readonly?'':'<button class="btn sm" data-act="restore" data-id="'+esc(e.id)+'">'+esc(L('Restore'))+'</button>')+'</div>'; }).join('')+'</div>';
  return h;
}
function vProject(){
  var p=project(S.project); if(!p.id){ S.view=home(); return vNeeds(); }
  var ts=S.tasks.filter(function(t){return t.project===p.id;}), drive=safeUrl(p.drive), dn=ts.filter(function(t){return t.status==='done';}).length;
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header class="ph-head"><div><div class="tp"><span class="pdot" style="background:'+esc(p.color)+'"></span>'+(client(p.clientId).id?'<button class="lnk" data-act="openclient" data-id="'+esc(p.clientId)+'" data-nosel="1">'+esc(p.client)+'</button>':esc(p.client))+' '+chip(projStatus(p.id))+'<span class="muted">PM '+esc(person(p.pm).name)+'</span>'+'</div><h1 class="display">'+esc(p.name||p.client)+'</h1>'+wavy(ts.length?dn/ts.length:0, L('{a}/{b} done',{a:dn,b:ts.length}))+'</div><div class="ph-tools">'+
    (drive?'<a class="btn ghost" href="'+esc(drive)+'" target="_blank" rel="noopener">'+ICON.folder+esc(L('Open Drive folder'))+'</a>':'')+
    '<button class="btn ghost" data-act="sideinfo" data-k="project" data-id="'+esc(p.id)+'" aria-pressed="'+(S.sel.length===1&&S.sel[0].id===p.id)+'">'+ICON.info+esc(L('Details'))+'</button>'+
    (canEditProj(p)?'<button class="btn ghost" data-act="editproj" data-id="'+esc(p.id)+'">'+esc(L('Edit'))+'</button>':'')+
    (S.readonly?'':'<button class="btn primary" data-act="newtask" data-proj="'+esc(p.id)+'">'+ICON.plus+esc(L('Add task'))+'</button>')+'</div></header>';
  var allDone=ts.length&&dn===ts.length;
  if(p.delivered) h+='<div class="deliv card"><span class="ann-ic" style="background:var(--ok)">'+ICON.check+'</span><div style="flex:1"><b>'+esc(L('Delivered to the client on {d}',{d:short(p.delivered.at)}))+'</b><div class="muted s13">'+esc(person(p.delivered.by).name)+'</div></div>'+(safeUrl(p.delivered.link)?'<a class="btn" href="'+esc(safeUrl(p.delivered.link))+'" target="_blank" rel="noopener">'+ICON.folder+esc(L('Final files'))+'</a>':'')+(isPM()&&!S.readonly?'<button class="btn ghost sm" data-act="undeliver" data-id="'+esc(p.id)+'">'+esc(L('Undo'))+'</button>':'')+'</div>';
  else if(allDone && isPM() && !S.readonly) h+='<div class="deliv card"><span class="ann-ic">'+ICON.spark+'</span><div style="flex:1"><b>'+esc(L('Everything is approved.'))+'</b><div class="muted s13">'+esc(L('Send it to the client, then mark it delivered here.'))+'</div></div><button class="btn primary" data-act="deliver" data-id="'+esc(p.id)+'">'+esc(L('Deliver to client'))+'</button></div>';
  if(p.brief||p.contact||p.deadline) h+='<div class="pinfo">'+(p.brief?'<div class="pbrief"><div class="eyebrow">'+esc(L('Brief'))+'</div><p>'+esc(p.brief)+'</p></div>':'')+'<div class="pmeta">'+(p.deadline?'<div><div class="eyebrow">'+esc(L('Final deadline'))+'</div><b>'+esc(md(fromIso(p.deadline)))+'</b> <span class="chip '+dueLabel(p.deadline).tone+'">'+esc(dueLabel(p.deadline).t)+'</span></div>':'')+(p.contact?'<div><div class="eyebrow">'+esc(L('Client contact'))+'</div><b>'+esc(p.contact)+'</b></div>':'')+(p.recur?'<div><div class="eyebrow">'+esc(L('Repeat'))+'</div><b>'+esc(L(p.recur.every==='month'?'Every month':'Every week'))+'</b></div>':'')+'</div></div>';
  if((p.files||[]).length || canCreate()) h+='<div class="sec"><h3>'+esc(L('Brief files'))+'</h3><span class="muted">'+(p.files||[]).length+'</span></div>'+filesBlock('projects', p, canCreate(), canEditProj(p));
  ['review','doing','todo','done'].forEach(function(s){
    var list=ts.filter(function(t){return t.status===s;});
    if(list.length) h+='<div class="sec"><h3>'+esc(L(STATUS[s]))+'</h3><span class="muted">'+list.length+'</span></div><div class="rows">'+list.map(function(t){ return '<div class="rw">'+av(person(t.who))+'<button class="rw-m" data-act="'+(t.versions.length?'openreview':'info')+'" data-id="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><span class="muted">'+esc(whoLabel(t))+(t.status==='done'?'':' · '+esc(dueLabel(t.due).t))+(changesAsked(t)?' · <span class="red">'+esc(L('changes asked'))+'</span>':'')+'</span></button><button class="icon-btn sm" data-act="info" data-id="'+esc(t.id)+'" aria-label="'+esc(L('Edit task'))+'">'+ICON.dots+'</button></div>'; }).join('')+'</div>';
  });
  if(!ts.length) h+='<div class="empty" style="margin-top:28px">'+esc(L('No tasks yet. Add the first one.'))+'</div>';
  h+=logBlock(logFor('project',p.id));
  return h;
}

function wavy(frac, label){
  // Spectrum meter: a straight 4px track with the filled part in the accent
  var pc=Math.round(Math.max(0,Math.min(1,frac))*100);
  return '<div class="wavy" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" aria-label="'+esc(label||(pc+'%'))+'"><span class="meter-t"><span style="width:'+pc+'%"></span></span>'+(label?'<b>'+esc(label)+'</b>':'')+'</div>';
}

// ================= Management dashboard (Nomin) =================
function vDash(){
  var act=S.projects.filter(function(p){ return !p.archived && !p.delivered; }), rev=S.tasks.filter(function(t){return t.status==='review';}).length;
  var late=S.tasks.filter(function(t){return t.status!=='done'&&days(t.due)<0;}).length, st=weekStats();
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(greeting())+', '+esc(me().name)+'<span class="dot">.</span></h1><p class="lede">'+esc(L('Here is how the agency is doing today.'))+'</p></header>';
  h+=guideBlock();
  h+=annBlock();
  h+='<div class="fin-stats">'+statTile(L('Active projects'), String(act.length), '')+statTile(L('In review'), String(rev), '')+statTile(L('Running late'), String(late), '', late?'neg':'')+statTile(L('Approved this week'), String(st.approved), '', 'ink')+'</div>';
  var people=S.people.filter(function(p){ return p.role==='designer'||p.role==='video'||p.role==='pm'; });
  var maxA=Math.max(1,Math.max.apply(null,people.map(function(p){ return p.role==='pm'?S.tasks.filter(function(t){return t.status==='review'&&reviewerId(t)===p.id;}).length:active(p.id); })));
  h+='<div class="sec"><h3>'+esc(L('Team'))+'</h3><span class="muted">'+esc(L('What everyone is on'))+'</span></div><div class="rows">'+people.map(function(p){
    var n=p.role==='pm'?S.tasks.filter(function(t){return t.status==='review'&&reviewerId(t)===p.id;}).length:active(p.id);
    var cur=S.tasks.filter(function(t){ return isMember(t,p.id)&&!partDone(t,p.id)&&(t.status==='doing'||t.status==='todo'); }).sort(function(a,b){return rank(a)-rank(b);})[0];
    return '<div class="rw">'+av(p)+'<span class="rw-m"><b>'+esc(p.name)+'</b><span class="muted">'+esc(p.role==='pm'?L('{n} to review',{n:n}):cur?cur.title+' · '+taskProj(cur).client:L('Nothing to do right now. New tasks show up here.'))+'</span></span><div class="load-bar hide-s"><i style="width:'+Math.round(n/maxA*100)+'%"></i></div><span class="chip">'+esc(p.role==='pm'?n:L('{n} active',{n:n}))+'</span></div>';
  }).join('')+'</div>';
  if(act.length) h+='<div class="sec"><h3>'+esc(L('Projects'))+'</h3><span class="muted">'+act.length+'</span></div>'+projRows(act);
  if(hasFinance()) h+='<div class="sec"><h3>'+esc(L('Finance'))+'</h3></div><button class="card fin-link" data-act="go" data-v="finance"><span class="fin-lock">'+ICON.lock+'</span><span class="rw-m"><b>'+esc(L('Open finance'))+'</b><span class="muted">'+esc(L('Money in and out, sales against the plan, payroll'))+'</span></span>'+ICON.arrow+'</button>';
  h+=agendaBlock();
  h+=wallBlock();
  return h;
}

// ================= Agency (PM) =================
function vAgency(){
  var h='<header><div class="eyebrow">'+esc(today())+'</div><h1 class="display">'+esc(L('Agency'))+'</h1><p class="lede">'+esc(L('Tell everyone something, and plan the week in one place.'))+'</p></header>';
  h+='<div class="sec ann-sec"><h3>'+esc(L('Announcements'))+'</h3></div>';
  if(!S.readonly) h+='<div class="card ann-sec"><form data-form="ann" class="annform"><label class="sr" for="at">'+esc(L('Title'))+'</label><input class="input" id="at" placeholder="'+esc(L('Title, e.g. Office closed Friday'))+'"><label class="sr" for="ax">'+esc(L('Message'))+'</label><textarea class="input" id="ax" placeholder="'+esc(L('Message. Everyone sees it at the top of their page until they tap Got it.'))+'"></textarea><div class="annform-a"><div class="chips" role="group" aria-label="'+esc(L('Who sees it'))+'">'+[['all','Everyone'],['designer','Designers'],['video','Video team']].map(function(o){ return '<button type="button" class="pick" data-act="aud" data-a="'+o[0]+'" aria-pressed="'+(S.aud===o[0])+'">'+esc(L(o[1]))+'</button>'; }).join('')+'</div><button class="btn primary" type="submit">'+ICON.mega+esc(L('Announce'))+'</button></div><p class="err" id="aerr" role="alert"></p></form></div>';
  var anns=S.ann.slice().sort(function(a,b){ return b.date.localeCompare(a.date); });
  if(anns.length) h+='<div class="rows" style="margin-top:12px">'+anns.map(function(a){
    var aud=S.people.filter(function(p){ return p.id!==a.by && (a.aud==='all'||a.aud===p.role); });
    var seen=aud.filter(function(p){return seenBy(a,p.id);});
    return '<div class="rw"><span class="ann-ic sm">'+ICON.mega+'</span><span class="rw-m"><b>'+esc(a.title)+'</b><span class="muted">'+esc(L(a.aud==='all'?'Everyone':a.aud==='designer'?'Designers':'Video team'))+' · '+esc(person(a.by).name)+' · '+esc(short(a.date))+'</span></span><span class="seen hide-s" title="'+esc(seen.map(function(p){return p.name;}).join(', '))+'"><span class="avs">'+aud.map(function(p){ return '<span class="'+(seenBy(a,p.id)?'':'unseen')+'">'+av(p)+'</span>'; }).join('')+'</span><span class="muted s13">'+esc(L('{a}/{b} seen',{a:seen.length,b:aud.length}))+'</span></span>'+(S.readonly?'':'<button class="btn ghost sm" data-act="rmann" data-id="'+esc(a.id)+'">'+esc(L('Delete'))+'</button>')+'</div>';
  }).join('')+'</div>';
  var monthV=S.calView==='month', mref=new Date(TODAY.getFullYear(), TODAY.getMonth()+(S.mo||0), 1), dd=weekDays(S.wk*7);
  var navLabel=monthV?(LANG==='mn'?mref.getFullYear()+' оны '+(mref.getMonth()+1)+'-р сар':MON_EN[mref.getMonth()]+' '+mref.getFullYear()):md(dd[0])+' - '+md(dd[6]);
  var act=monthV?'mo':'wk', off=monthV?(S.mo||0):S.wk;
  h+='<div class="plan-h"><h3>'+esc(L('Planner'))+'</h3>'+
    '<div class="seg" role="group" aria-label="'+esc(L('View'))+'"><button data-act="calview" data-v="week" aria-pressed="'+(!monthV)+'">'+esc(L('Week'))+'</button><button data-act="calview" data-v="month" aria-pressed="'+monthV+'">'+esc(L('Month'))+'</button></div>'+
    '<div class="plan-nav"><button class="icon-btn" data-act="'+act+'" data-d="-1" aria-label="'+esc(L(monthV?'Previous month':'Previous week'))+'">'+ICON.back+'</button><span>'+esc(navLabel)+'</span><button class="icon-btn" data-act="'+act+'" data-d="1" aria-label="'+esc(L(monthV?'Next month':'Next week'))+'" style="transform:scaleX(-1)">'+ICON.back+'</button>'+(off?'<button class="btn ghost sm" data-act="'+act+'" data-d="0">'+esc(L(monthV?'This month':'This week'))+'</button>':'')+'</div>'+(S.readonly?'':'<button class="btn" data-act="newevent">'+ICON.plus+esc(L('Add to planner'))+'</button>')+'</div>';
  h+='<div class="legend">'+Object.keys(KINDS).map(function(k){ return '<span><i style="background:'+KINDS[k].color+'"></i>'+esc(L(KINDS[k].label))+'</span>'; }).join('')+'<span>'+esc(L('Shoots come in from tasks by themselves'))+'</span></div>';
  h+=monthV?monthBlock(mref):weekBlock(true);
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
function vSettings(){
  var h='<button class="btn ghost sm back" data-act="back">'+ICON.back+esc(L('Back'))+'</button><header><h1 class="display">'+esc(L('Team settings'))+'</h1></header>';
  h+='<div class="sec"><h3>'+esc(L('Team'))+'</h3><span class="muted">'+S.people.length+'</span></div><div class="rows">'+S.people.map(function(p){
    var guard=p.admin&&!isAdmin();
    return '<div class="rw">'+av(p)+'<span class="rw-m"><b>'+esc(p.name)+'</b><span class="muted">'+esc(L(ROLES[p.role]))+(p.admin?' · '+esc(L('Super admin')):'')+(tgOn()?' · '+esc(p.tgChat?L('Telegram connected'):L('Telegram not connected')):'')+(S.hosted?' · '+(p.pinHash?esc(p.pinTemp?L('Temporary PIN'):L('PIN set')):'<span class="red">'+esc(L('No PIN yet'))+'</span>'):'')+'</span></span>'+(isAdmin()&&p.id!==S.me?'<button class="btn ghost sm" data-act="pick" data-id="'+esc(p.id)+'">'+esc(L('Open account'))+'</button>':'')+(isAdmin()&&S.hosted&&p.id!==S.me?'<button class="btn ghost sm" data-act="settemppin" data-id="'+esc(p.id)+'">'+esc(L('Temporary PIN'))+'</button>':'')+(hasFinance()&&!S.readonly&&!guard?'<button class="btn ghost sm'+(p.finance?' on':'')+'" data-act="finaccess" data-id="'+esc(p.id)+'" aria-pressed="'+(!!p.finance)+'">'+ICON.lock+esc(p.finance?L('Finance access'):L('No finance'))+'</button>':'')+(S.readonly||guard?'':(S.hosted&&p.pinHash?'<button class="btn ghost sm" data-act="resetpin" data-id="'+esc(p.id)+'">'+esc(L('Reset PIN'))+'</button>':'')+(p.id===S.me||p.admin?'':'<button class="btn ghost sm" data-act="rmperson" data-id="'+esc(p.id)+'">'+esc(L('Remove'))+'</button>'))+'</div>';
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
    {g:'Actions', icon:ICON.plus, label:L('New task'), kbd:'N', run:'newtask'},
    canCreateClient()?{g:'Actions', icon:ICON.users, label:L('New client'), run:'newclient'}:null,
    canCreate()?{g:'Actions', icon:ICON.folder, label:L('New project'), run:'newproj'}:null,
    isPM()?{g:'Actions', icon:ICON.cal, label:L('Add to planner'), run:'newevent'}:null,
    {g:'Actions', icon:S.dark?ICON.sun:ICON.moon, label:L(S.dark?'Light mode':'Dark mode'), run:'theme'},
    {g:'Actions', icon:ICON.globe, label:LANG==='mn'?'English':'Монгол', run:'lang', arg:LANG==='mn'?'en':'mn'},
    {g:'Actions', icon:ICON.swap, label:L('Switch person'), run:'switch'}
  ].filter(Boolean);
  if(isPM()) [['needs','Review'],['clients','Clients'],['projects','Projects'],['agency','Agency']].forEach(function(x){ acts.push({g:'Go to', icon:ICON.arrow, label:L(x[1]), run:'go', arg:x[0]}); });
  if(hasFinance()) acts.push({g:'Go to', icon:ICON.lock, label:L('Finance'), run:'go', arg:'finance'});
  acts.forEach(function(a){ if(m(a.label)) out.push(a); });
  var tasks=S.tasks.filter(function(t){ return (isPM()||isMember(t,S.me)) && (m(t.title)||m(taskProj(t).client)); }).slice(0,8);
  tasks.forEach(function(t){ out.push({g:'Tasks', icon:'<span class="pdot" style="background:'+esc(taskProj(t).color)+'"></span>', label:t.title, sub:taskProj(t).client+' · '+L(STATUS[t.status]), run:t.versions.length?'openreview':'info', arg:t.id}); });
  S.clients.filter(function(c){ return m(c.name); }).slice(0,5).forEach(function(c){ out.push({g:'Clients', icon:'<span class="pdot" style="background:'+esc(c.color||NOCLIENT.color)+'"></span>', label:c.name, sub:L('{n} projects',{n:clientProjects(c.id).length}), run:'openclient', arg:c.id}); });
  S.projects.filter(function(p){ return m(p.client)||m(p.name); }).slice(0,5).forEach(function(p){ out.push({g:'Projects', icon:'<span class="pdot" style="background:'+esc(p.color)+'"></span>', label:p.client, sub:p.name, run:'openproj', arg:p.id}); });
  if(q) S.people.filter(function(p){ return m(p.name); }).forEach(function(p){ out.push({g:'People', icon:av(p), label:L('View as {name}',{name:p.name}), sub:L(ROLES[p.role]), run:'pick', arg:p.id}); });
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
