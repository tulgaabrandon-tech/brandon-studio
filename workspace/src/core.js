// ================= Dates =================
var TODAY = (function(){ var x=new Date(); x.setHours(0,0,0,0); return x; })();
// A tab left open overnight moves on to the new day by itself
function tickDay(){ var x=new Date(); x.setHours(0,0,0,0); if(+x===+TODAY) return; TODAY=x; S.recurDone=false; softRender(); }
setInterval(tickDay, 30000);
function d(off){ var x=new Date(TODAY); x.setDate(x.getDate()+off); return x; }
function iso(x){ return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
function fromIso(s){ var p=String(s||iso(TODAY)).split('-'); return new Date(+p[0],+p[1]-1,+p[2]); }
function days(s){ return Math.round((fromIso(s)-TODAY)/864e5); }
function short(s){ return days(s)===0 ? L('today') : md(fromIso(s)); }
function dueLabel(s){
  var n=days(s);
  if(LANG==='mn'){
    if(n<0) return {t:Math.abs(n)+' хоног хоцорсон', tone:'red'};
    if(n===0) return {t:'Өнөөдөр', tone:'red'};
    if(n===1) return {t:'Маргааш', tone:'warn'};
    if(n<7) return {t:dowLong(fromIso(s))+' гараг', tone:''};
    return {t:md(fromIso(s))+' хүртэл', tone:''};
  }
  if(n<0) return {t:Math.abs(n)+(Math.abs(n)===1?' day':' days')+' late', tone:'red'};
  if(n===0) return {t:'Due today', tone:'red'};
  if(n===1) return {t:'Due tomorrow', tone:'warn'};
  if(n<7) return {t:'Due '+dowLong(fromIso(s)), tone:''};
  return {t:'Due '+md(fromIso(s)), tone:''};
}
function nextFriday(){ var n=(5-TODAY.getDay()+7)%7; return n===0?7:n; }

// ================= State =================
var ROLES = { pm:'Project manager', designer:'Graphic designer', video:'Videographer', exec:'Management' };
var STATUS = { todo:'Not started', doing:'In progress', review:'In review', done:'Completed' };
// Event colours carry meaning: blue talks (calm, trust), orange makes (energy), red is a hard line (urgency), sage rests (calm)
var KINDS = { meeting:{label:'Meeting',color:'#2F5DA8'}, shoot:{label:'Shoot',color:'#C2410C'}, deadline:{label:'Deadline',color:'#DA1F34'}, off:{label:'Day off',color:'#5E8C76'}, party:{label:'Party',color:'#9D4E8A'}, trip:{label:'Trip',color:'#0F766E'}, training:{label:'Training',color:'#4F46E5'}, holiday:{label:'Holiday',color:'#6B4F3A'} };
// Project identity colours avoid red and the status greens and ambers, so a project dot is never mistaken for an alert or a state
var COLORS = ['#3B5BA9','#7A4FB0','#2B6E5B','#9D4E8A','#4F46E5','#0F766E','#6B4F3A','#5B6575'];
var S = {
  mode:'loading', me:null, uid:null, view:null, project:null, task:null, ver:null, modal:null, pending:null, marking:false, compare:false,
  dark:(function(){ try{ return localStorage.getItem('bo.dark')==='1'; }catch(e){ return false; } })(),
  menu:false, fab:false, palette:null, wk:0, aud:'all', allAnn:false, trail:[], readonly:false, slow:false,
  people:[], clients:[], projects:[], tasks:[], ann:[], events:[], trash:[], log:[]
};

// ================= Store: live shared data, or demo in memory =================
var DB=null, USER=null, chains={};
var IS_MAC=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent||'');
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function body(o){ var c=clone(o); delete c.id; return c; }
function newId(prefix){ return prefix+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function persist(col, obj){
  if(S.mode==='demo' && window.BO_BRIDGE && typeof demoSend==='function') demoSend(col, obj, false);
  if(S.mode!=='live') return;
  var path=col+'/'+obj.id, data=body(obj);
  saveNow(path, function(){ return DB.doc(path).set(data); });
}
function patch(col, id, data){
  if(S.mode==='demo' && window.BO_BRIDGE && typeof demoSend==='function'){ var o=(S[col]||[]).filter(function(x){ return x.id===id; })[0]; if(o) demoSend(col, o, false); }
  if(S.mode!=='live') return;
  var path=col+'/'+id;
  saveNow(path, function(){ return DB.doc(path).update(data); });
}
function destroy(col, id){
  S[col]=S[col].filter(function(x){ return x.id!==id; });
  if(S.mode==='demo' && window.BO_BRIDGE && typeof demoSend==='function') demoSend(col, {id:id}, true);
  if(S.mode!=='live') return;
  var path=col+'/'+id;
  saveNow(path, function(){ return DB.doc(path).delete(); });
}
function add(col, obj){ S[col].push(obj); persist(col, obj); return obj; }
// Every save waits its turn per record. When the connection drops, the save stays in line and is tried again
// (2, 4, 8 ... 30 seconds, at once when the network is back); a bar shows what is still unsaved.
var UNSAVED=0, WAITING=[];
function saveNow(path, fn){ chains[path]=(chains[path]||Promise.resolve()).then(function(){ return trySave(fn, 0); }); return chains[path]; }
function trySave(fn, n){
  return Promise.resolve().then(fn).then(function(r){ if(n) unsaved(-1); return r; }, function(e){
    // refused by the database (no access, bad data): trying again will not help
    if(e && (e.code==='invalid_argument' || (e.pg && !/^(08|53|57|PGRST0|PGRST3)/.test(e.pg)))){ if(n) unsaved(-1); saveFailed(e); return; }
    if(!n) unsaved(1);
    return new Promise(function(res){
      var go=function(){ clearTimeout(tm); WAITING=WAITING.filter(function(w){ return w!==go; }); res(); }, tm=setTimeout(go, Math.min(30000, 2000*Math.pow(2,n)));
      WAITING.push(go);
    }).then(function(){ return trySave(fn, n+1); });
  });
}
function retrySaves(){ WAITING.slice().forEach(function(f){ f(); }); }
function unsaved(k){
  UNSAVED=Math.max(0, UNSAVED+k);
  var el=document.getElementById('unsaved');
  if(!UNSAVED){ if(el){ el.remove(); toast(L('Everything is saved.')); } if(DB && DB.reload) DB.reload(); return; }
  if(!el){ el=document.createElement('div'); el.id='unsaved'; el.setAttribute('role','status'); document.body.appendChild(el); }
  el.innerHTML='<span>'+esc(L('Not saved yet: {n}. Trying again, keep this page open.',{n:UNSAVED}))+'</span><button class="btn sm" type="button">'+esc(L('Try now'))+'</button>';
  el.querySelector('button').onclick=retrySaves;
}
window.addEventListener('online', function(){ retrySaves(); if(!UNSAVED && DB && DB.reload) DB.reload(); });
window.addEventListener('beforeunload', function(e){ if(UNSAVED){ e.preventDefault(); e.returnValue=''; } });
// Back after a while (a sleeping laptop, a phone in a pocket): fetch what changed meanwhile
var HIDDEN_AT=0;
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ HIDDEN_AT=Date.now(); return; }
  tickDay(); if(HIDDEN_AT && Date.now()-HIDDEN_AT>60000 && !UNSAVED && DB && DB.reload) DB.reload();
});
function saveFailed(e){
  if(e && e.code==='invalid_argument'){ S.readonly=true; toast(L("You can view this, but you can't make changes. Ask Suvdaa or Reka for access.")); render(); return; }
  toast(L('Could not save. Check your connection.'));
}

var COLS=['people','clients','projects','tasks','ann','events','trash','log'];
function startLive(){
  S.mode='live'; var got={}, timer=setTimeout(function(){ S.slow=true; render(); },10000);
  COLS.forEach(function(col){
    DB.collection(col).onSnapshot(function(snap){
      S[col]=snap.docs.map(function(x){ var o=clone(x.data()); o.id=x.id; return o; });
      if(!snap.metadata.fromCache){ got[col]=true; if(COLS.every(function(c){return got[c];})){ clearTimeout(timer); S.slow=false; if(!S.ready){ S.ready=true; maybeSeed(); setTimeout(openDeepLink,80); } migrateClients(); } }
      if(col==='people' && S.me && !S.people.some(function(p){return p.id===S.me;})) S.me=null;
      if(col==='people' && !S.me && S.remember && S.people.some(function(p){return p.id===S.remember;})){ S.me=S.remember; S.view=null; }
      softRender();
    }, function(err){ clearTimeout(timer); S.slow=true; render(); });
  });
}
// ---------- smooth re-rendering ----------
// Instead of replacing the page on every change, the new HTML is laid over the old one: elements that stay keep
// their place, focus, scroll and running animations, and CSS transitions can animate the change (a pressed tab sliding, a bar growing).
function morph(el, html){ var t=document.createElement('template'); t.innerHTML=html; morphKids(el, t.content); }
function sameNode(a,b){
  if(a.nodeType!==b.nodeType) return false;
  if(a.nodeType!==1) return true;
  return a.nodeName===b.nodeName && (a.id||'')===(b.id||'') && (a.getAttribute('data-key')||'')===(b.getAttribute('data-key')||'');
}
function morphKids(a,b){
  var bn=b.childNodes;
  for(var i=0;i<bn.length;i++){
    var nb=bn[i], na=a.childNodes[i];
    if(!na) a.appendChild(document.importNode(nb,true));
    else if(sameNode(na,nb)) morphNode(na,nb);
    else a.replaceChild(document.importNode(nb,true), na);
  }
  while(a.childNodes.length>bn.length) a.removeChild(a.lastChild);
}
function morphNode(a,b){
  if(a.nodeType!==1){ if(a.nodeValue!==b.nodeValue) a.nodeValue=b.nodeValue; return; }
  var i, at;
  for(i=a.attributes.length-1;i>=0;i--){ at=a.attributes[i].name; if(!b.hasAttribute(at)) a.removeAttribute(at); }
  for(i=0;i<b.attributes.length;i++){ at=b.attributes[i]; if(a.getAttribute(at.name)!==at.value) a.setAttribute(at.name, at.value); }
  var tag=a.nodeName, focused=a===document.activeElement;
  if(tag==='INPUT'){
    if(a.type==='checkbox'||a.type==='radio') a.checked=b.hasAttribute('checked');
    else if(!focused && a.type!=='file' && a.value!==(b.getAttribute('value')||'')) a.value=b.getAttribute('value')||'';
    return;
  }
  if(tag==='TEXTAREA'){ if(!focused && a.value!==b.textContent) a.value=b.textContent; return; }
  if(tag==='IFRAME' || a.hasAttribute('data-keep')) return;
  morphKids(a,b);
  if(tag==='SELECT' && !focused){ var o=b.querySelector('option[selected]'); a.value=o?o.value:(a.options[0]?a.options[0].value:''); }
}

// Re-render from live data without wiping what someone is typing
function softRender(){
  var a=document.activeElement;
  if(S.modal || (typeof BD!=='undefined' && BD && BD.on) || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('#root'))){ S.dirty=true; return; }
  render();
}
document.addEventListener('focusout', function(){ setTimeout(function(){ if(S.dirty && !S.modal){ var a=document.activeElement; if(!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))){ S.dirty=false; render(); } } },50); });

// First visit with an empty store: load the sample set once, guarded by a lease so two viewers can't both do it
function maybeSeed(){
  if(S.readonly || !S.people.length || S.projects.some(function(p){return p.sample;})) return;
  if(S.hosted && !CFG.sampleData) return;
  var ref=DB.doc('meta/seeded');
  ref.get().then(function(snap){
    if(snap.exists) return;
    return ref.acquire({holder:S.uid||'x', ttlMs:60000}).then(function(r){
      if(!r.acquired) return;
      return ref.get().then(function(again){
        if(again.exists && again.data() && again.data().at) return;
        var s=sampleSet(), list=[];
        ['clients','projects','tasks','ann','events'].forEach(function(col){ (s[col]||[]).forEach(function(o){ list.push([col,o]); }); });
        var p=ref.set({at:new Date().toISOString()});
        list.forEach(function(x){ p=p.then(function(){ return DB.doc(x[0]+'/'+x[1].id).set(body(x[1])); }); });
        return p;
      });
    });
  }).catch(function(){});
}
// ================= Clients: one-time move from the client name on each project to client records =================
// Old data kept the client as a name on each project. Each distinct name becomes one client record; its id comes from the
// name, so two devices migrating at once write the same records. Projects keep the name (Telegram and exports read it).
function clientKey(name){ var n=String(name||'').trim().toLowerCase().replace(/\s+/g,' '), h=0; for(var i=0;i<n.length;i++){ h=(h*31+n.charCodeAt(i))|0; } return 'c'+(h>>>0).toString(36); }
function findClientByName(name){ var n=String(name||'').trim().toLowerCase().replace(/\s+/g,' '); return S.clients.filter(function(c){ return String(c.name||'').trim().toLowerCase().replace(/\s+/g,' ')===n; })[0]; }
function ensureClient(name, extra){
  var c=findClientByName(name); if(c) return c;
  var id=clientKey(name); if(client(id).id) id=newId('c');
  return add('clients', Object.assign({id:id, name:String(name).trim(), color:COLORS[S.clients.length%COLORS.length], created:iso(TODAY)}, extra||{}));
}
function migrateClients(){
  if(S.readonly || S.migrating) return;
  var needP=S.projects.filter(function(p){ return !p.clientId || !client(p.clientId).id; });
  var needT=S.tasks.filter(function(t){ var p=t.project?project(t.project):null; return p&&p.id&&p.clientId&&t.clientId!==p.clientId; });
  retireOther();
  if(!needP.length && !needT.length) return;
  S.migrating=true;
  needP.forEach(function(p){
    var nm=String(p.client||'').trim()||L('No client'), c=ensureClient(nm, {pm:p.pm||'', contact:p.contact||'', color:p.color||COLORS[0], sample:p.sample||undefined});
    if(c.sample && !p.sample){ delete c.sample; persist('clients',c); }
    p.clientId=c.id; p.client=c.name; persist('projects',p);
  });
  S.tasks.forEach(function(t){ var p=t.project?project(t.project):null; if(p&&p.id&&p.clientId&&t.clientId!==p.clientId){ t.clientId=p.clientId; persist('tasks',t); } });
  S.migrating=false; softRender();
}
function boot(){
  render();
  // embedded in the crew presentation: always sample data, never the real database
  if(window.BO_BRIDGE && typeof startDemo==='function'){ startDemo(); return; }
  if(CFG.supabaseUrl && window.supabase){ bootHosted(); return; }
  if(window.BO_HOSTED){ S.mode='setup'; render(); return; }
  var c=window.claude;
  if(!c || typeof c.use!=='function'){ startDemo(); return; }
  Promise.all([c.use('db'), c.use('user')]).then(function(r){
    DB=r[0]; USER=r[1];
    if(!DB || !USER){ startDemo(); return; }
    return USER.id().then(function(uid){
      if(!uid){ startDemo(); return; }
      S.uid=uid;
      if(USER.can) USER.can('data.write').then(function(ok){ if(ok===false){ S.readonly=true; softRender(); } }).catch(function(){});
      startLive();
    });
  }).catch(startDemo);
}

// ================= Lookups =================
function $(s){ return document.querySelector(s); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function safeUrl(u){ u=String(u||'').trim(); return /^https:\/\//i.test(u)?u:''; }
var NOBODY={id:'', name:'?', role:'designer', color:'#8A8F99'};
var NOPROJ={id:'', client:'?', name:'', color:'#8A8F99'};
var NOCLIENT={id:'', name:'?', color:'#8A8F99'};
function person(id){ return S.people.filter(function(p){return p.id===id;})[0] || NOBODY; }
function project(id){ return S.projects.filter(function(p){return p.id===id;})[0] || NOPROJ; }
function task(id){ return S.tasks.filter(function(t){return t.id===id;})[0]; }
function client(id){ return S.clients.filter(function(c){return c.id===id;})[0] || NOCLIENT; }
// A task belongs to one client, and optionally to one of that client's projects
function taskClientId(t){ var p=t.project?project(t.project):null; return (p&&p.id&&p.clientId)||t.clientId||''; }
function taskClient(t){ return client(taskClientId(t)); }
// What a task is shown under: its project, or for a task without a project, its client dressed as one
function taskProj(t){
  var p=t.project?project(t.project):NOPROJ; if(p.id) return p;
  var c=taskClient(t); if(!c.id) return NOPROJ;
  return {id:'', clientId:c.id, client:c.name, name:'', color:c.color||NOPROJ.color, pm:c.pm, drive:c.drive, contact:c.contact};
}
function clientProjects(cid){ return S.projects.filter(function(p){ return p.clientId===cid; }); }
function clientTasks(cid){ return S.tasks.filter(function(t){ return taskClientId(t)===cid; }); }
function looseTasks(cid){ return S.tasks.filter(function(t){ return !(t.project&&project(t.project).id) && t.clientId===cid; }); }
function pmIds(){ return S.people.filter(function(p){ return p.role==='pm'; }).map(function(p){ return p.id; }); }
// A review with nobody to look at it: no PM on its project or client, or that PM has left the team
function unassigned(t){ return !person(reviewerId(t)).id; }
function normName(n){ return String(n||'').trim().toLowerCase().replace(/[.,'"«»]/g,'').replace(/\s+/g,' '); }
// "Nomad Coffee" and "Nomad Coffee LLC": close enough to ask before adding a second one
function similarClient(name, exceptId){ var n=normName(name); if(n.length<3) return null; return S.clients.filter(function(c){ if(c.id===exceptId) return false; var m=normName(c.name); return m!==n && m.length>=3 && (m.indexOf(n)===0 || n.indexOf(m)===0); })[0]||null; }
function canEditProj(p){ return !S.readonly && !!p && !!p.id && canManage(); }
// PMs and the super admin manage the studio: add clients, delete or archive clients and projects
function canManage(){ return !S.readonly && (isPM() || isAdmin()); }
function canCreateClient(){ return canManage(); }
// Anyone but management can add projects and tasks
function canCreate(){ return !S.readonly && !isExec(); }
// A task can be deleted by a PM, the super admin, or whoever created it
function canDeleteTask(t){ return !S.readonly && !!t && (canManage() || t.by===S.me); }

// ================= Trash: deleted clients, projects and tasks wait 30 days =================
function trashIt(col, obj, extra){ var e=stampAs(Object.assign({id:'x'+obj.id, col:col, obj:clone(obj), at:new Date().toISOString(), by:S.me}, extra||{})); add('trash', e); destroy(col, obj.id); return e; }
function restoreTrash(e){
  if(!e || (S[e.col]||[]).some(function(x){ return x.id===e.obj.id; })){ if(e) destroy('trash', e.id); return; }
  add(e.col, clone(e.obj));
  // a restored project takes back the tasks that were moved out of it when it was deleted
  (e.tasks||[]).forEach(function(tid){ var t=task(tid); if(t && !t.project && t.clientId===e.obj.clientId){ t.project=e.obj.id; saveFields('tasks',t,['project']); } });
  destroy('trash', e.id);
}
function purgeTrash(){ if(!canManage()) return; var cut=Date.now()-30*864e5; S.trash.filter(function(e){ return Date.parse(e.at)<cut; }).forEach(function(e){ destroy('trash', e.id); }); }

// ================= Change log on clients and projects =================
// Stored as a code plus names, shown in the viewer's language
function logIt(act, o){ var e=stampAs(Object.assign({id:newId('l'), at:new Date().toISOString(), by:S.me, act:act}, o||{})); add('log', e); }
function logFor(kind, id){ return S.log.filter(function(e){ return kind==='client'?e.clientId===id:e.projectId===id; }).sort(function(a,b){ return String(b.at).localeCompare(String(a.at)); }); }
// Personal work under an "Other" client was retired: what was there becomes an ordinary client, "Бусад"
function retireOther(){
  var c=S.clients.filter(function(x){ return x.id==='other'; })[0];
  if(c && (c.personal || c.name==='Other')){ delete c.personal; if(c.name==='Other') c.name='Бусад'; persist('clients',c); }
  if(!c && S.tasks.some(function(t){ return t.clientId==='other'; })){ c=add('clients',{id:'other', name:'Бусад', color:'#5B6575', created:iso(TODAY)}); }
  S.projects.forEach(function(p){ if(p.personal || (p.clientId==='other' && c && p.client!==c.name)){ delete p.personal; if(c) p.client=c.name; persist('projects',p); } });
}
// ================= Who really did it: Tulgaa inside someone else's account =================
function actingAs(){ return (typeof adminOn==='function' && adminOn() && S.admin!==S.me) ? S.admin : ''; }
function stampAs(o){ var a=actingAs(); if(a) o.as=a; return o; }
function asNote(o){ return o && o.as && o.as!==o.by ? ' · '+L('by {name}',{name:person(o.as).name}) : ''; }

// ================= Saving only what changed =================
// Hosted: send just the changed fields, or add one item to a list, so two people saving the same task at once
// don't wipe out each other's work. Elsewhere (demo, Claude page) it saves the whole record as before.
function saveFields(col, obj, keys){
  if(S.mode!=='live' || !DB || !S.hosted){ persist(col, obj); return; }
  var data={}; keys.forEach(function(k){ data[k]=obj[k]===undefined?null:obj[k]; });
  var path=col+'/'+obj.id;
  var full=body(obj); saveNow(path, function(){ return DB.doc(path).merge(data, full); });
}
function pushItem(col, obj, keyPath, item){
  if(S.mode!=='live' || !DB || !S.hosted){ persist(col, obj); return; }
  var path=col+'/'+obj.id;
  var full=body(obj); saveNow(path, function(){ return DB.doc(path).push(keyPath, item, full); });
}
function setPath(col, obj, keyPath, value){
  if(S.mode!=='live' || !DB || !S.hosted){ persist(col, obj); return; }
  var path=col+'/'+obj.id;
  var full=body(obj); saveNow(path, function(){ return DB.doc(path).setPath(keyPath, value, full); });
}
function clientLabel(p){ return p.client+(p.name?': '+p.name:''); }
// Keep the rule: a task in a project always has that project's client
function setTaskProject(t, pid){ var p=pid?project(pid):NOPROJ; t.project=p.id||''; if(p.id&&p.clientId) t.clientId=p.clientId; }
function setTaskClient(t, cid){ t.clientId=cid||''; if(t.project && project(t.project).clientId!==t.clientId) t.project=''; }
// Moving a project to another client moves its tasks too; returns what to put back on undo
function setProjectClient(p, cid){
  var c=client(cid); if(!c.id) return null;
  var back={clientId:p.clientId, client:p.client, tasks:[]};
  p.clientId=c.id; p.client=c.name; persist('projects',p);
  S.tasks.forEach(function(t){ if(t.project===p.id && t.clientId!==c.id){ back.tasks.push([t,t.clientId]); t.clientId=c.id; persist('tasks',t); } });
  return back;
}
// A renamed client: its projects keep a copy of the name for Telegram messages and exports
function renameClient(c, name){ c.name=name; persist('clients',c); S.projects.filter(function(p){ return p.clientId===c.id; }).forEach(function(p){ if(p.client!==name){ p.client=name; persist('projects',p); } }); if(typeof finLinkDeals==='function') finLinkDeals(); }
function clientOpts(sel, withNone, opts){ opts=opts||{}; return (withNone?'<option value="">'+esc(L('Choose a client'))+'</option>':'')+S.clients.filter(function(c){ return (!c.archived||c.id===sel) ; }).slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(c){ return '<option value="'+esc(c.id)+'"'+(c.id===sel?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+(opts.add?'<option value="+"'+(sel==='+'?' selected':'')+'>'+esc(L('+ New client'))+'</option>':''); }
function projOpts(cid, sel){ return '<option value=""'+(sel?'':' selected')+'>'+esc(L('No project'))+'</option>'+S.projects.filter(function(p){ return p.clientId===cid && (!p.archived||p.id===sel); }).map(function(p){ return '<option value="'+esc(p.id)+'"'+(p.id===sel?' selected':'')+'>'+esc(p.name||p.client)+'</option>'; }).join(''); }
// Where a new task starts: the project, client or job that is open, or the client the board is filtered to. Otherwise empty.
function taskDefaults(extra){
  var pid='', cid='', s=S.sel.length===1&&!S.picking?S.sel[0]:null, on=s&&s.k==='task'?task(s.id):S.view==='review'?task(S.task):null;
  if(s && s.k==='project') pid=s.id;
  else if(s && s.k==='client') cid=s.id;
  else if(on){ pid=on.project||''; cid=taskClientId(on); }
  else if(S.view==='board' && client(S.bClient).id) cid=S.bClient;
  if(pid && project(pid).id) cid=project(pid).clientId||cid; else pid='';
  if(!cid && S.clients.length===1) cid=S.clients[0].id;
  return Object.assign({kind:'task', project:pid, clientId:cid||'', due:iso(d(nextFriday()))}, extra||{});
}
function me(){ return person(S.me); }
function isPM(){ return me().role==='pm'; }
// PMs and the super admin run the studio: planning, announcements, delivery
function isMgr(){ return isPM() || isAdmin(); }
// A task can have several people. t.team holds all of them (t.who stays the first, for older code and Telegram).
// Each person marks their own part done in t.parts; the task is done when everyone has.
function members(t){ var m=(t&&t.team&&t.team.length)?t.team.slice():[]; if(t&&t.who&&m.indexOf(t.who)<0) m.unshift(t.who); return m; }
function isMember(t,pid){ return !!pid && members(t).indexOf(pid)>=0; }
function multi(t){ return members(t).length>1; }
function partDone(t,pid){ return !!(t.parts&&t.parts[pid]); }
function partsLeft(t){ return onTeam(t).filter(function(p){ return !partDone(t,p); }); }
// The people on a job who are still in the team
function onTeam(t){ return members(t).filter(function(p){ return !!person(p).id; }); }
function whoLabel(t){ var m=members(t); return m.length?m.map(function(id){ return person(id).name; }).join(', '):L('Not assigned'); }
function setTeam(t, ids){ ids=(ids||[]).filter(function(x,i,a){ return x && a.indexOf(x)===i; }); t.team=ids; t.who=ids[0]||''; var p={}; ids.forEach(function(id){ if(t.parts&&t.parts[id]) p[id]=true; }); t.parts=p; }
// Who reviews a task: its own reviewer if set, else the project's PM, else the client's PM
function reviewerId(t){ return (t&&t.reviewer&&person(t.reviewer).id)?t.reviewer:taskProj(t).pm||''; }
function pmOf(t){ return person(reviewerId(t)); }
// An event can span several days: date is the first, until the last
function evEnd(e){ return e.until&&e.until>e.date?e.until:e.date; }
function evOn(e, di){ return di>=e.date && di<=evEnd(e); }
function evIn(e, a, b){ return e.date<=b && evEnd(e)>=a; }
// PMs review; the super admin can too, except their own work
function canReview(t){ return !S.readonly && (isPM() || reviewerId(t)===S.me || (isAdmin() && !isMember(t,S.me))); }
function crew(){ return S.people.filter(function(p){return p.role==='designer'||p.role==='video';}); }
function isExec(){ return me().role==='exec'; }
// Super admin (Tulgaa): opens anyone's account without their PIN and manages the team. The role itself stays as it is.
function isAdmin(){ return !!me().admin; }
function initials(n){ return String(n||'?').split(/[\s-]+/).map(function(w){return w[0]||'';}).join('').slice(0,2).toUpperCase(); }
// A person's avatar: their picture when the team has one (public/avatars/<id>.svg), otherwise initials on their colour
function av(p,lg){ var col=esc(p.color||'#8A8F99');
  if(p.id && typeof AVATAR_IDS!=='undefined' && AVATAR_IDS.indexOf(p.id)>=0) return '<span class="'+(lg?'av-lg':'av')+' av-pic avp-'+esc(p.id)+'" role="img" aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'"></span>';
  return '<span class="'+(lg?'av-lg':'av')+'" style="background:'+col+';--c:'+col+'" title="'+esc(p.name)+'">'+esc(initials(p.name))+'</span>'; }
var TONE={todo:'',doing:'info',review:'warn',done:'ok'};
function chip(st){ return '<span class="chip '+TONE[st]+'"><span class="dot"></span>'+esc(L(STATUS[st]))+'</span>'; }
function last(t){ return t.versions&&t.versions.length ? t.versions[t.versions.length-1] : null; }
function changesAsked(t){ var v=last(t); return t.status==='doing' && !!v && v.decision==='changes'; }
function projStatus(pid){
  var ts=S.tasks.filter(function(t){return t.project===pid;});
  if(!ts.length || ts.every(function(t){return t.status==='todo';})) return 'todo';
  if(ts.every(function(t){return t.status==='done';})) return 'done';
  if(ts.some(function(t){return t.status==='review';})) return 'review';
  return 'doing';
}
function active(pid){ return S.tasks.filter(function(t){return isMember(t,pid) && t.status!=='done' && !partDone(t,pid) && !shelved(t);}).length; }
// Jobs of an archived project or client are off everyone's list until it is restored
function shelved(t){ var p=t.project?project(t.project):NOPROJ; return !!(p.id && p.archived) || !!client(taskClientId(t)).archived; }
// Every job approved, not yet handed to the client (repeating projects never end by themselves)
function readyToDeliver(){ return S.projects.filter(function(p){ if(p.archived || p.delivered || p.recur) return false; var ts=S.tasks.filter(function(t){ return t.project===p.id; }); return ts.length>0 && ts.every(function(t){ return t.status==='done'; }); }); }
// On leave today: the last day of it, or ''
function awayUntil(pid){ var t=iso(TODAY), out=''; S.events.forEach(function(e){ if(e.kind==='off' && e.who!=='all' && (e.who||[]).indexOf(pid)>=0 && evOn(e,t) && evEnd(e)>out) out=evEnd(e); }); return out; }
// ---------- Questions nobody has read yet ----------
// t.read = {personId: time they last opened the messages}. Writing yourself counts as reading. Older than two weeks is left alone.
function unread(t){
  if(!(isMember(t,S.me) || reviewerId(t)===S.me)) return 0;
  var th=t.thread||[], from=(t.read&&t.read[S.me])||'', old=new Date(Date.now()-14*864e5).toISOString();
  th.forEach(function(m){ if(m.by===S.me && String(m.at)>from) from=String(m.at); });
  if(old>from) from=old;
  return th.filter(function(m){ return m.by!==S.me && String(m.at)>from; }).length;
}
function markRead(t){
  if(!t || S.readonly || actingAs() || !unread(t)) return;
  var at=new Date().toISOString(); (t.thread||[]).forEach(function(m){ if(String(m.at)>at) at=String(m.at); });
  if(!t.read){ t.read={}; t.read[S.me]=at; saveFields('tasks',t,['read']); } else { t.read[S.me]=at; setPath('tasks', t, ['read',S.me], at); }
}
function seenBy(a,pid){ return !!(a.seen && a.seen[pid]); }

// ================= Drive links =================
function parseLink(u){
  u=String(u||'').trim(); if(!/^https:\/\//i.test(u)) return null;
  var y=ytId(u); if(y) return {kind:'youtube', id:y, url:'https://youtu.be/'+y, start:ytStart(u)||0};
  var m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/);
  if(m) return {kind:'drive', id:m[1], url:u, preview:'https://drive.google.com/file/d/'+m[1]+'/preview'};
  m=u.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]{10,})/);
  if(m) return {kind:'drive', id:m[2], url:u, preview:'https://docs.google.com/'+m[1]+'/d/'+m[2]+'/preview'};
  if(/drive\.google\.com\/drive\/(?:u\/\d\/)?folders\//.test(u)) return {kind:'folder', url:u};
  return {kind:'link', url:u};
}
function fileName(f){ return f.name || (f.kind==='youtube'?L('YouTube video'):f.kind==='drive'?L('Drive file'):f.kind==='folder'?L('Drive folder'):L('Link')); }

// ================= Toast with undo =================
function toast(m, undo){
  var t=$('#toast'); t.innerHTML='<span class="tk">'+ICON.check+'</span><span>'+esc(m)+'</span>'+(undo?'<button class="lnk" id="undo">'+esc(L('Undo'))+'</button>':'');
  t.classList.add('on'); t.style.pointerEvents=undo?'auto':'none'; clearTimeout(t._h);
  if(undo) $('#undo').onclick=function(){ undo(); t.classList.remove('on'); render(); };
  t._h=setTimeout(function(){ t.classList.remove('on'); t.style.pointerEvents='none'; }, undo?5000:2600);
}

// ---------- Queues: each executor's jobs in the order the PMs set ----------
// t.order = {personId: position}. Jobs nobody has placed yet sit on top, most urgent first, until a PM places them.
function qPos(t,pid){ var o=t.order&&t.order[pid]; return typeof o==='number'?o:null; }
function queueOf(pid){
  var list=S.tasks.filter(function(t){ return isMember(t,pid) && (t.status==='todo'||t.status==='doing') && !partDone(t,pid) && !shelved(t); });
  // work that came back with notes always comes first
  return list.sort(function(a,b){ var c=changesAsked(b)-changesAsked(a); if(c) return c; var x=qPos(a,pid), y=qPos(b,pid); if(x==null&&y==null) return rank(a)-rank(b); if(x==null) return -1; if(y==null) return 1; return x-y; });
}
// Put a job at place i of a person's queue. Renumbers that queue and saves only the jobs that moved.
function placeInQueue(t,pid,i){
  var q=queueOf(pid).filter(function(x){ return x.id!==t.id; }); i=Math.max(0,Math.min(q.length,i)); q.splice(i,0,t);
  q.forEach(function(x,n){ if(qPos(x,pid)!==n+1){ x.order=Object.assign({},x.order||{}); x.order[pid]=n+1; if(x!==t) saveFields('tasks',x,['order']); } });
}
// Only the person can stop a job, and only before they have sent anything: Stop undoes an accidental Start
function canStop(t){ return !S.readonly && isMember(t,S.me) && t.status==='doing' && !(t.versions||[]).length && !changesAsked(t); }
