// ================= Application frame: workspaces, selection, inspector, panels =================
// Adapted from how Photoshop, Illustrator and Premiere Pro work: pick a workspace, select on the canvas,
// edit in the inspector on the right, act from a small bar beside the selection. Spectrum 2 sets behaviour;
// The look follows Spectrum 2 too (spectrum.css), with BrandOn red as the accent.
Object.assign(MN, {
  'Today':'Өнөөдөр', 'Production':'Үйлдвэрлэл', 'Planning':'Төлөвлөлт', 'Money':'Мөнгө', 'Workspaces':'Ажлын орчин',
  'Inspector':'Дэлгэрэнгүй', 'Nothing selected':'Юу ч сонгоогүй', '{n} selected':'{n} сонгосон', 'Select':'Сонгох', 'Select tool':'Сонгох хэрэгсэл',
  'Browser':'Харилцагчид', 'Review queue':'Хянах дараалал', 'Team':'Баг', 'History':'Түүх', 'Shortcuts':'Товчлол', 'Reset workspace':'Байрлал сэргээх',
  'Hide panel':'Самбар нуух', 'Show panel':'Самбар харуулах', 'Move to the other side':'Нөгөө тал руу шилжүүлэх', 'Panel width':'Самбарын өргөн',
  'Synced':'Хадгалагдсан', 'Saving...':'Хадгалж байна...', 'Offline':'Холболтгүй', 'Demo':'Туршилт', 'Saved':'Хадгалсан',
  'Open':'Нээх', 'Open viewer':'Харагч нээх', 'Open thread':'Асуулт, хариулт нээх', 'Assignee':'Хариуцагч', 'Due':'Хугацаа', 'Project':'Төсөл', 'Status':'Төлөв',
  'Brief':'Бриф', 'Title':'Гарчиг', 'Client':'Харилцагч', 'Final deadline':'Эцсийн хугацаа', 'Drive folder':'Drive хавтас', 'Contact':'Холбоо барих',
  'Progress':'Явц', 'Reassign':'Өөр хүнд өгөх', 'Move due date':'Хугацаа өөрчлөх', 'Delete':'Устгах', 'Clear':'Цэвэрлэх', 'Apply':'Тохируулах',
  'Kind':'Төрөл', 'Date':'Огноо', 'Time':'Цаг', 'Place':'Байршил', 'Who':'Хэн', 'Edit':'Засах', 'Edit all fields':'Бүгдийг засах',
  'Assign a task':'Ажил өгөх', 'Active tasks':'Идэвхтэй ажил', 'This week':'Энэ долоо хоног', 'Role':'Үүрэг',
  'Search projects':'Төсөл хайх', 'All projects':'Бүх төсөл', 'Waiting':'Хүлээж буй', 'waited {n} days':'{n} хоног хүлээсэн', 'sent today':'өнөөдөр илгээсэн',
  'Last version':'Сүүлийн хувилбар', 'Sent by':'Илгээсэн', 'Notes':'Тэмдэглэл', 'Locked':'Түгжээтэй', 'Open finance first.':'Эхлээд санхүүгээ нээнэ үү.',
  'Nothing to undo.':'Буцаах зүйл алга.', 'Undone':'Буцаалаа', 'No changes yet in this session.':'Энэ удаад өөрчлөлт хийгээгүй байна.',
  'Changes in this session':'Энэ удаагийн өөрчлөлт', 'Layout reset':'Байрлал сэргээгдлээ', 'Panels hidden. Press Tab to bring them back.':'Самбарууд нуугдлаа. Tab дарж гаргана.',
  'Deleted {n} tasks':'{n} ажил устгалаа', 'Updated {n} items':'{n} зүйл шинэчиллээ', 'Only you can change this.':'Үүнийг өөрчлөх эрх танд алга.',
  'Select something to see its details here.':'Аль нэгийг сонговол дэлгэрэнгүй нь энд гарна.', 'Double-click or Enter opens it.':'Давхар дарах эсвэл Enter дарж нээнэ.',
  'Next deadline':'Дараагийн хугацаа', 'Events today':'Өнөөдрийн хуваарь', 'Waiting for review':'Хянагдаж байна',
  'Active projects':'Идэвхтэй төсөл', 'Delivered':'Хүлээлгэн өгсөн', 'Archived':'Архивласан', 'Events this week':'Энэ долоо хоногийн хуваарь', 'Shoots':'Зураг авалт',
  'Busiest':'Хамгийн их ачаалалтай', 'Oldest wait':'Хамгийн удаан хүлээсэн', 'Money in':'Орлого', 'Money out':'Зарлага', 'Net':'Цэвэр дүн',
  'New':'Шинэ', 'New project':'Шинэ төсөл', 'Add transaction':'Гүйлгээ нэмэх', 'Thread':'Асуулт, хариулт', 'Category':'Ангилал', 'Job':'Ажил',
  'VAT':'НӨАТ', 'Amount':'Дүн', 'Type':'Төрөл', 'Contract':'Гэрээ', 'Received':'Орсон', 'Costs':'Зардал', 'Profit':'Ашиг', 'Owed':'Үлдэгдэл',
  'Mark VAT filed':'НӨАТ шивсэн гэж тэмдэглэх', 'Link to job':'Ажилтай холбох', 'Change category':'Ангилал солих', 'No job':'Ажилд холбоогүй',
  'Not needed':'Шаардлагагүй', 'To file':'Шивэх', 'Filed':'Шивсэн', 'Close':'Хаах', 'Narrow':'Нарийн', 'Regular':'Дунд', 'Wide':'Өргөн',
  'Open the work full size':'Ажлыг томоор үзэх', 'Previous or next period':'Өмнөх, дараагийн хугацаа', 'Hide or show panels':'Самбар нуух, харуулах',
  'Switch workspace':'Ажлын орчин солих', 'Edit the selection':'Сонгосныг засах', 'Open the selection':'Сонгосныг нээх', 'Select all':'Бүгдийг сонгох',
  'Clear the selection':'Сонголтыг цуцлах', 'Undo':'Буцаах', 'Move the selection':'Сонголтыг зөөх', 'Pick a person':'Хүн сонгох',
  'Approve':'Батлах', 'Send back':'Буцаах', 'Mark a spot':'Цэг тэмдэглэх', 'Versions':'Хувилбарууд', 'Search or jump to':'Хайх, шууд очих',
  'File':'Файл', 'Sample file for the demo. In real work you paste your Drive link here.':'Танилцуулгын жишээ файл. Жинхэнэ ажил дээр энд Drive холбоосоо тавина.', '{name} gave you a new task: {title}':'{name} танд шинэ ажил өглөө: {title}', '{name} sent work for review':'{name} ажлаа хянуулахаар илгээлээ', 'Keyboard shortcuts':'Товчлуурууд', 'in the review viewer':'хянах харагч дотор',
  'Properties':'Мэдээлэл', 'Actions':'Үйлдэл', '{n} messages':'{n} мессеж', 'No messages yet.':'Мессеж алга.', 'Use the bar at the bottom to change them together.':'Доод талын мөрөөс бүгдийг нь зэрэг өөрчилнө.', 'd':' хоног', 'new':'шинэ',
  'Workspace':'Ажлын орчин', 'Panels':'Самбар', 'Approve, send back, mark (viewer)':'Батлах, буцаах, тэмдэглэх (харах цонхонд)', 'New':'Шинэ'
});

var WORKSPACES=[
  {id:'today', icon:'spark', label:'Today', views:['home','dash','needs','review']},
  {id:'production', icon:'folder', label:'Production', views:['board','clients','client','projects','project','trash']},
  {id:'planning', icon:'cal', label:'Planning', views:['agency']},
  {id:'money', icon:'wallet', label:'Money', views:['finance']}
];
S.sel=[]; S.wsLast={}; S.hist=[]; S.layout={}; S.hidePanels=false; S.browseQ='';

// Which workspaces each person has: the same access rules as before, arranged by task
function wsList(){
  return WORKSPACES.filter(function(w){
    if(w.id==='money') return hasFinance();
    if(isPM()) return true;
    if(isExec()) return w.id==='today'||w.id==='production';
    return w.id==='today'||w.id==='production';
  });
}
function wsOf(view){ var w=WORKSPACES.filter(function(x){ return x.views.indexOf(view)>=0; })[0]; return w?w.id:(S.wsCur||'today'); }
function wsHome(id){
  if(S.wsLast[id]) return S.wsLast[id];
  return {today:isExec()?'dash':isPM()?'needs':'home', production:(canManage()||isExec())?'board':'clients', planning:'agency', money:'finance'}[id];
}
function wsGo(id){
  var w=wsList().filter(function(x){ return x.id===id; })[0]; if(!w) return;
  // pressing the workspace you are already in goes back to its start, like a phone's tab bar
  if(id===wsOf(S.view)) S.wsLast[id]=null;
  S.trail=[]; S.sel=[]; go(wsHome(id));
}
function wsCount(id){
  if(id==='today' && isPM()) return S.tasks.filter(function(t){ return t.status==='review' && (reviewerId(t)===S.me || (isPM() && unassigned(t))); }).length;
  return 0;
}
function wsSwitcher(){
  var list=wsList(); if(list.length<2) return '';
  var cur=wsOf(S.view);
  return '<nav class="tabs ws-switch" aria-label="'+esc(L('Workspaces'))+'">'+list.map(function(w,i){
    var n=wsCount(w.id);
    return '<button data-act="ws" data-ws="'+w.id+'"'+(w.id===cur?' aria-current="page"':'')+' title="'+esc(L(w.label))+' ('+(i+1)+')">'+esc(L(w.label))+(n?'<span class="count">'+n+'</span>':'')+'</button>';
  }).join('')+'</nav>';
}

// ---------- layout: per person, per workspace, on this device ----------
var LAYOUT_DEF={today:{left:false,insp:true,side:'left',w:'regular'}, review:{left:true,insp:true,side:'left',w:'regular'}, production:{left:true,insp:true,side:'left',w:'regular'}, planning:{left:false,insp:true,side:'left',w:'regular'}, money:{left:false,insp:true,side:'left',w:'regular'}};
function lay(ws){
  ws=ws||wsOf(S.view);
  if(!S.layout[ws]){ var saved=null; try{ saved=JSON.parse(localStorage.getItem('bo.layout.'+S.me+'.'+ws)||'null'); }catch(e){} S.layout[ws]=Object.assign({}, LAYOUT_DEF[ws]||LAYOUT_DEF.today, saved||{}); }
  return S.layout[ws];
}
function saveLay(ws){ try{ localStorage.setItem('bo.layout.'+S.me+'.'+ws, JSON.stringify(S.layout[ws])); }catch(e){} }
function hasLeft(ws){ return ws==='production'||ws==='planning'; }

// ---------- the frame around a workspace's canvas ----------
function frameHtml(content, entering){
  var ws=wsOf(S.view), l=lay(ws), small=isSmall(), showLeft=hasLeft(ws)&&l.left&&!S.hidePanels, side=sideHtml();
  var cls='frame ws-'+ws+(S.hidePanels?' bare':'')+(l.side==='right'?' left-right':'');
  var h='<div class="'+cls+'">';
  if(hasLeft(ws)) h+= showLeft&&!small ? '<aside class="panel lp" aria-label="'+esc(L(leftName(ws)))+'">'+panelHead(leftName(ws),'left')+'<div class="panel-b">'+leftHtml(ws)+'</div></aside>' : (!small&&!S.hidePanels?stripHtml(leftName(ws),'left'):'');
  h+='<div class="canvas" id="canvas">'+(small&&hasLeft(ws)?'<button class="btn ghost sm lp-open" data-act="lpdrawer">'+ICON.folder+esc(L(leftName(ws)))+'</button>':'')+'<main class="page'+(entering?' enter':'')+(S.view==='finance'||S.view==='board'?' wide':'')+'">'+content+'</main></div>';
  h+='</div>';
  // details: a dialog in the middle of the screen, only while something is open
  if(side) h+='<div class="dlg-ov" data-act="selclear"></div><div class="side dlg" id="insp" role="dialog" aria-modal="true" aria-label="'+esc(L('Details'))+'"><button class="icon-btn sm side-x" data-act="selclear" aria-label="'+esc(L('Close'))+'" title="'+esc(L('Close'))+' (Esc)">'+ICON.x+'</button><div class="side-b">'+side+'</div></div>';
  if(small){
    if(S.lpDrawer && hasLeft(ws)) h+='<div class="sheet-ov" data-act="lpdrawer"></div><aside class="lp-drawer glass">'+'<div class="panel-h"><b>'+esc(L(leftName(ws)))+'</b><button class="icon-btn sm" data-act="lpdrawer" aria-label="'+esc(L('Close'))+'">'+ICON.x+'</button></div><div class="panel-b">'+leftHtml(ws)+'</div></aside>';
    h+=bottomNav();
  }
  h+=selBars();
  return h;
}
function isSmall(){ return window.innerWidth<900; }
function leftName(ws){ return ws==='planning'?'Team':'Production'; }
function panelHead(name, which){
  var l=lay();
  return '<div class="panel-h"><b>'+esc(L(name))+'</b><span class="panel-tools">'+
    (which==='left'?'<button class="icon-btn sm" data-act="pside" title="'+esc(L('Move to the other side'))+'" aria-label="'+esc(L('Move to the other side'))+'">'+ICON.swap+'</button>':'<button class="icon-btn sm pw-btn" data-act="pwidth" title="'+esc(L('Panel width'))+'" aria-label="'+esc(L('Panel width'))+': '+esc(L(l.w==='narrow'?'Narrow':l.w==='wide'?'Wide':'Regular'))+'"><span class="pw pw-'+l.w+'"></span></button>')+
    '<button class="icon-btn sm" data-act="ptoggle" data-p="'+which+'" title="'+esc(L('Hide panel'))+'" aria-label="'+esc(L('Hide panel'))+'">'+ICON.x+'</button></span></div>';
}
function stripHtml(name, which){
  return '<button class="strip strip-'+which+'" data-act="ptoggle" data-p="'+which+'" title="'+esc(L('Show panel'))+': '+esc(L(name))+'" aria-label="'+esc(L('Show panel'))+': '+esc(L(name))+'"><span>'+esc(L(name))+'</span></button>';
}
// Everything this person can add, in one list: the rail's + menu and the phone's round + both use it
function newItems(ws){
  if(S.readonly) return [];
  var out=[];
  if(!isExec()) out.push({act:'newtask', icon:ICON.check, label:L('New task'), key:'N'});
  if(canCreate()) out.push({act:'newproj', icon:ICON.folder, label:L('New project')});
  if(canCreateClient()) out.push({act:'newclient', icon:ICON.users, label:L('New client')});
  if(isPM()) out.push({act:'newevent', icon:ICON.cal, label:L('Add to planner')});
  if(isPM()) out.push({act:'announce', icon:ICON.mega, label:L('Announce')});
  if(ws==='money' && FIN.unlocked) out.push({act:'ftxnew', icon:ICON.wallet||ICON.plus, label:L('Add transaction')});
  return out;
}
function newMenuHtml(items){ return '<div class="menu rail-menu" role="menu" aria-label="'+esc(L('New'))+'">'+items.map(function(x){ return '<button class="menu-item" role="menuitem" data-act="'+x.act+'">'+x.icon+'<span>'+esc(x.label)+'</span>'+(x.key?'<kbd>'+x.key+'</kbd>':'')+'</button>'; }).join('')+'</div>'; }
function railHtml(ws){
  var tools=[];
  tools.push(['palette',ICON.search,L('Search or jump to'),IS_MAC?'⌘K':'Ctrl K',false]);
  var items=newItems(ws);
  var addB=items.length?'<div class="rail-new-w"><button class="rail-b rail-add" data-act="railnew" title="'+esc(L('New'))+'" aria-label="'+esc(L('New'))+'" aria-haspopup="menu" aria-expanded="'+(!!S.newMenu)+'">'+ICON.plus+'</button>'+(S.newMenu?newMenuHtml(items):'')+'</div>':'';
  var r='<nav class="rail" aria-label="Tools">'+addB+tools.map(function(t){ return '<button class="rail-b'+(t[4]?' on':'')+'" data-act="'+t[0]+'" title="'+esc(t[2])+(t[3]?' ('+t[3]+')':'')+'" aria-label="'+esc(t[2])+'"'+(t[4]?' aria-pressed="true"':'')+'>'+t[1]+'</button>'; }).join('');
  r+='<span class="rail-sp"></span><button class="rail-b" data-act="keys" title="'+esc(L('Shortcuts'))+' (?)" aria-label="'+esc(L('Shortcuts'))+'">'+ICON.key+'</button></nav>';
  return r;
}
function newKind(ws){
  if(S.readonly) return null;
  if(ws==='planning') return isPM()?{label:L('Add to planner'), run:function(){ openModal({kind:'event'}); }}:null;
  if(ws==='money') return FIN.unlocked?{label:L('Add transaction'), run:function(){ var b=document.createElement('button'); b.dataset.act='ftxnew'; finAction('ftxnew',b); }}:null;
  if(isExec()) return null;
  return {label:L('New task'), run:function(){ openModal(taskDefaults()); }};
}
function bottomNav(){
  var list=wsList(); if(list.length<2) return '';
  var cur=wsOf(S.view);
  return '<nav class="bnav glass" aria-label="'+esc(L('Workspaces'))+'">'+list.map(function(w){ var n=wsCount(w.id); return '<button data-act="ws" data-ws="'+w.id+'"'+(w.id===cur?' aria-current="page"':'')+'>'+(ICON[w.icon]||ICON.spark)+'<span>'+esc(L(w.label))+'</span>'+(n?'<i class="bn-n">'+n+'</i>':'')+'</button>'; }).join('')+'</nav>';
}
function statusHtml(ws){
  var sync=S.mode==='demo'?L('Demo'):S.slow?L('Offline'):Object.keys(chains).length&&S.saving?L('Saving...'):L('Synced');
  var ctx='';
  if(ws==='money' && FIN.unlocked) ctx=perLabel();
  else if(ws==='planning'){ var dd=weekDays(S.wk*7); ctx=S.calView==='month'?'':md(dd[0])+' - '+md(dd[6]); }
  else if(S.view==='project') ctx=project(S.project).client;
  else if(S.view==='client') ctx=client(S.client).name;
  return '<footer class="statusbar"><span class="sb-i">'+esc(S.sel.length?L('{n} selected',{n:S.sel.length}):L('Nothing selected'))+'</span><span class="sb-i"><i class="sb-dot'+(S.slow?' off':'')+'"></i>'+esc(sync)+'</span>'+(ctx?'<span class="sb-i">'+esc(ctx)+'</span>':'')+
    '<span class="sb-sp"></span><button class="sb-b" data-act="history">'+esc(L('History'))+(S.hist.length?' <b>'+S.hist.length+'</b>':'')+'</button><button class="sb-b" data-act="resetlay">'+esc(L('Reset workspace'))+'</button><button class="sb-b" data-act="keys">? '+esc(L('Shortcuts'))+'</button></footer>';
}

// ---------- the Production tree ----------
// open folders are remembered per person on this device; opening a client or project unfolds the way to it
function treeLoad(){ if(S.tree && S.treeFor===S.me) return; S.treeFor=S.me; try{ S.tree=JSON.parse(localStorage.getItem('bo.tree.'+S.me)||'null')||{clients:true}; }catch(e){ S.tree={clients:true}; } }
function treeSave(){ try{ localStorage.setItem('bo.tree.'+S.me, JSON.stringify(S.tree)); }catch(e){} }
function treeReveal(){
  treeLoad(); var key=S.view+'|'+(S.client||'')+'|'+(S.project||'');
  if(S.treeAt===key) return; S.treeAt=key;
  if(S.view==='clients'){ S.tree.clients=true; }
  if(S.view==='client' && S.client){ S.tree.clients=true; S.tree['c:'+S.client]=true; }
  if(S.view==='project' && S.project){ var p=project(S.project); S.tree.clients=true; if(p.clientId) S.tree['c:'+p.clientId]=true; S.tree['p:'+p.id]=true; }
  treeSave();
}
function clientIcon(c){ return (c.logo||c.logoUrl)?clientMark(c):'<span class="pl-ini">'+esc(initials(c.name))+'</span>'; }
// level, fold key ('' = nothing inside), action ('go:view' or a data-act), id, icon, label, sub label, current, count, quiet
function treeRow(lv, fk, act, id, icon, label, sub, cur, n, quiet){
  var open=fk && S.tree && S.tree[fk], go=act.indexOf('go:')===0;
  var a=go?'data-act="go" data-v="'+act.slice(3)+'"':'data-act="'+act+'" data-id="'+esc(id)+'"';
  return '<div class="tr'+(cur?' cur':'')+(quiet?' quiet':'')+'" style="--lv:'+lv+'" role="treeitem"'+(fk?' aria-expanded="'+!!open+'"':'')+'>'+
    (fk?'<button class="tr-x" data-act="tree" data-k="'+esc(fk)+'" aria-label="'+esc(L(open?'Collapse':'Expand'))+'"><span class="tr-chev'+(open?' open':'')+'"></span></button>':'<span class="tr-x"></span>')+
    '<button class="tr-r" '+a+' data-nosel="1" data-tk="'+esc(fk)+'"><span class="tr-i">'+icon+'</span><span class="tr-l">'+esc(label)+(sub?'<span class="muted"> · '+esc(sub)+'</span>':'')+'</span>'+(n!==''&&n!=null?'<span class="tr-n">'+esc(String(n))+'</span>':'')+'</button></div>';
}
// ---------- left panels ----------
function leftHtml(ws){
  if(ws==='review'){
    var mineP=function(t){ return reviewerId(t)===S.me; };
    var q=S.tasks.filter(function(t){ return t.status==='review'; }).sort(function(a,b){ return (mineP(b)-mineP(a)) || String((last(a)||{}).date||'').localeCompare(String((last(b)||{}).date||'')); });
    if(!q.length) return '<p class="muted s13 pad">'+esc(L('Nothing waiting for you. The team is heads down.'))+'</p>';
    return '<div class="plist">'+q.map(function(t){ var p=taskProj(t), v=last(t), n=v?-days(v.date):0;
      return '<button class="pl-r" data-act="openreview" data-id="'+esc(t.id)+'"><span class="pdot" style="background:'+esc(p.color)+'"></span><span class="pl-m"><b>'+esc(t.title)+'</b><span class="muted">'+esc(p.client+' · '+whoLabel(t))+'</span></span><span class="chip '+(n>=3?'warn':'')+'">'+esc(n?n+L('d'):L('new'))+'</span></button>'; }).join('')+'</div>';
  }
  if(ws==='planning'){
    var dd=weekDays(S.wk*7), a=iso(dd[0]), b=iso(dd[6]), ev=allEvents();
    return '<div class="plist">'+S.people.map(function(p){ var n=active(p.id), e=ev.filter(function(x){ return evIn(x,a,b) && (x.who==='all'||(x.who||[]).indexOf(p.id)>=0); }).length;
      return '<button class="pl-r" data-act="selperson" data-id="'+esc(p.id)+'">'+av(p)+'<span class="pl-m"><b>'+esc(p.name)+'</b><span class="muted">'+esc(L(ROLES[p.role]||p.role))+'</span></span><span class="pl-n" title="'+esc(L('Active tasks'))+'">'+n+'</span><span class="pl-n quiet" title="'+esc(L('Events this week'))+'">'+e+'</span></button>'; }).join('')+'</div>';
  }
  // production: clients, each with its projects and its tasks without a project
  var q2=nrm(S.browseQ), live=S.projects.filter(function(p){ return !p.archived && (!q2 || nrm(p.client+' '+p.name).indexOf(q2)>=0); });
  var cls=S.clients.filter(function(c){ return !c.archived && (!q2 || nrm(c.name).indexOf(q2)>=0 || live.some(function(p){ return p.clientId===c.id; })); }).sort(function(x,y){ return String(x.name).localeCompare(String(y.name)); });
  var h='<div class="pl-search"><input class="input sm" id="browseq" placeholder="'+esc(L('Search clients and projects'))+'" value="'+esc(S.browseQ)+'" aria-label="'+esc(L('Search clients and projects'))+'"></div>';
  // An explorer tree: Team opens the board; Clients > client > project > job. Clicking a name opens it on the right and unfolds it; the arrow only folds.
  if(q2){
    var hitC=cls.filter(function(c){ return nrm(c.name).indexOf(q2)>=0; });
    h+='<div class="tree">'+hitC.map(function(c){ return treeRow(1,'','openclient',c.id,clientIcon(c),c.name,'',S.view==='client'&&S.client===c.id); }).join('')+
      live.map(function(p){ return treeRow(1,'','openproj',p.id,'<span class="pdot" style="background:'+esc(p.color)+'"></span>',p.name||p.client,p.client,S.view==='project'&&S.project===p.id); }).join('')+'</div>';
    if(!hitC.length && !live.length) h+='<p class="muted s13 pad">'+esc(L('Nothing found'))+'</p>';
    return h;
  }
  treeReveal();
  var T=S.tree||{}, all=S.clients.filter(function(c){ return !c.archived; }).sort(function(x,y){ return String(x.name).localeCompare(String(y.name)); });
  h+='<div class="tree" role="tree">';
  if(canManage()||isExec()) h+=treeRow(0,'','go:board','',ICON.users,L('Team'),'',S.view==='board',crew().length);
  h+=treeRow(0,'clients','go:clients','',ICON.folder,L('Clients'),'',S.view==='clients',all.length);
  if(T.clients) all.forEach(function(c){
    var ps=S.projects.filter(function(p){ return !p.archived && p.clientId===c.id; }).sort(function(a,b){ return (projStatus(a.id)==='done')-(projStatus(b.id)==='done') || String(a.name).localeCompare(String(b.name)); });
    var loose=looseTasks(c.id).filter(function(t){ return t.status!=='done'; });
    var act=ps.filter(function(p){ return projStatus(p.id)!=='done'; }).length;
    h+=treeRow(1,(ps.length||loose.length)?'c:'+c.id:'','openclient',c.id,clientIcon(c),c.name,'',S.view==='client'&&S.client===c.id,act||'',!act&&!loose.length);
    if(T['c:'+c.id]){
      ps.forEach(function(p){
        var ts=S.tasks.filter(function(t){ return t.project===p.id; }), dn=ts.filter(function(t){ return t.status==='done'; }).length, fin=projStatus(p.id)==='done';
        h+=treeRow(2,ts.length?'p:'+p.id:'','openproj',p.id,'<span class="pdot" style="background:'+esc(p.color)+'"></span>',p.name||p.client,'',S.view==='project'&&S.project===p.id,dn+'/'+ts.length,fin);
        if(T['p:'+p.id]) ts.slice().sort(function(a,b){ return (a.status==='done')-(b.status==='done'); }).forEach(function(t){ h+=treeRow(3,'','showtask',t.id,'<span class="tr-st t-'+jobState(t).k+'"></span>',t.title,'',isSel('task',t.id),'',t.status==='done'); });
      });
      loose.forEach(function(t){ h+=treeRow(2,'','showtask',t.id,'<span class="tr-st t-'+jobState(t).k+'"></span>',t.title,'',isSel('task',t.id)); });
    }
  });
  h+='</div>';
  return h;
}

// ---------- selection ----------
// Existing rows already say what they are (data-act + data-id); the frame reads that, so every list joins the same model
var SEL_KIND={info:'task', openreview:'task', evauto:'task', openproj:'project', openclient:'client', editevent:'event', selperson:'person', ftxedit:'tx', fdeal:'deal'};
function selKey(k,id){ return k+':'+id; }
function isSel(k,id){ return S.sel.some(function(s){ return s.k===k && s.id===id; }); }
function selectEl(el, ev){
  var k=SEL_KIND[el.dataset.act], id=el.dataset.id; if(!k||!id) return false;
  if(ev && (ev.shiftKey||ev.metaKey||ev.ctrlKey) && S.sel.length && S.sel[0].k===k){
    if(ev.shiftKey){ var all=selectables(k), a=all.findIndex(function(x){ return x.dataset.id===S.sel[S.sel.length-1].id; }), b=all.findIndex(function(x){ return x===el; });
      if(a>=0&&b>=0){ var lo=Math.min(a,b), hi=Math.max(a,b); all.slice(lo,hi+1).forEach(function(x){ if(!isSel(k,x.dataset.id)) S.sel.push({k:k,id:x.dataset.id}); }); } }
    else if(isSel(k,id)) S.sel=S.sel.filter(function(s){ return !(s.k===k&&s.id===id); });
    else S.sel.push({k:k,id:id});
  } else S.sel=[{k:k,id:id}];
  render(); return true;
}
function selectables(k){
  var acts=Object.keys(SEL_KIND).filter(function(a){ return SEL_KIND[a]===k; });
  var root=document.getElementById('canvas')||document;
  var seen={}, out=[];
  Array.prototype.forEach.call(root.querySelectorAll(acts.map(function(a){ return '[data-act="'+a+'"][data-id]'; }).join(',')), function(x){ if(x.dataset.nosel||seen[x.dataset.id]) return; seen[x.dataset.id]=1; out.push(x); });
  return out;
}
function openSel(){
  if(S.sel.length!==1) return;
  var s=S.sel[0], el=document.querySelector('#canvas [data-id="'+cssEsc(s.id)+'"][data-act]')||document.querySelector('[data-id="'+cssEsc(s.id)+'"][data-act]');
  if(s.k==='task'){ var t=task(s.id); if(!t) return; if(t.versions.length){ S.task=t.id; S.ver=null; pushGo('review'); } else openTask(t); return; }
  if(s.k==='project'){ S.project=s.id; pushGo('project'); return; }
  if(s.k==='client'){ S.client=s.id; pushGo('client'); return; }
  if(s.k==='person'){ openModal(taskDefaults({who:s.id})); return; }
  if(el){ S.bypass=true; el.click(); S.bypass=false; }
}
function cssEsc(s){ return String(s).replace(/["\\]/g,'\\$&'); }
// After every render: mark what is selected, and place the task bar beside it
function shellAfter(){
  var sels=document.querySelectorAll('.is-sel'); Array.prototype.forEach.call(sels,function(x){ x.classList.remove('is-sel'); x.removeAttribute('aria-selected'); });
  S.sel.forEach(function(s){
    Object.keys(SEL_KIND).filter(function(a){ return SEL_KIND[a]===s.k; }).forEach(function(a){
      Array.prototype.forEach.call(document.querySelectorAll('#canvas [data-act="'+a+'"][data-id="'+cssEsc(s.id)+'"], .lp [data-act="'+a+'"][data-id="'+cssEsc(s.id)+'"]'), function(x){ var r=x.closest('.rw')||x; r.classList.add('is-sel'); x.setAttribute('aria-selected','true'); });
    });
  });
  placeTaskBar();
}
function placeTaskBar(){
  var cv=document.getElementById('canvas'), ab=document.querySelector('.actionbar');
  if(ab&&cv&&!isSmall()){ var cr=cv.getBoundingClientRect(); ab.style.setProperty('--ab-x', (cr.left+cr.width/2)+'px'); }
  var bar=document.getElementById('taskbar'); if(!bar||!cv) return;
  var target=document.querySelector('#canvas .is-sel');
  if(!target){ bar.style.visibility='hidden'; return; }
  var r=target.getBoundingClientRect(), c=cv.getBoundingClientRect(), bw=bar.offsetWidth, bh=bar.offsetHeight;
  // hang the bar from the selected item's bottom edge, so it reads as part of it even in tight lists
  var top=r.bottom-6, left=Math.min(Math.max(r.right-bw-12, c.left+12), c.right-bw-12);
  if(top+bh>c.bottom-12) top=r.top-bh+6;
  if(top<c.top+8 || r.bottom<c.top || r.top>c.bottom){ bar.style.visibility='hidden'; return; }
  bar.style.visibility='visible'; bar.style.top=top+'px'; bar.style.left=left+'px';
}
document.addEventListener('scroll', function(e){ if(e.target && e.target.id==='canvas') requestAnimationFrame(placeTaskBar); }, true);
window.addEventListener('resize', function(){ var was=S._small, now=isSmall(); S._small=now; if(S.me && was!==now) render(); else placeTaskBar(); });

// ---------- task bar (one selected) and action bar (several) ----------
// Full editing: PMs, the super admin, or whoever created the job (an executor's own job). Others on the job see the facts as text.
function canEditTask(t){ return !S.readonly && !!t && (canManage() || t.by===S.me); }
function selBars(){
  // one item: its actions live in the details panel, so no floating bar; several: the bulk bar
  if(S.sel.length<2) return '';
  if(S.sel.length===1){
    var acts=taskBarActs(S.sel[0]); if(!acts.length) return '';
    return '<div class="taskbar glass" id="taskbar" role="toolbar" aria-label="'+esc(L('Actions'))+'" style="visibility:hidden">'+acts.map(function(a){ return '<button class="tb-b'+(a.primary?' primary':'')+'" '+a.attrs+'>'+esc(a.label)+(a.key?'<kbd>'+esc(a.key)+'</kbd>':'')+'</button>'; }).join('')+'</div>';
  }
  var k=S.sel[0].k, n=S.sel.length, h='<div class="actionbar glass" role="toolbar" aria-label="'+esc(L('{n} selected',{n:n}))+'"><b class="ab-n">'+esc(L('{n} selected',{n:n}))+'</b>';
  if(k==='task' && !S.readonly){
    h+='<label class="ab-f"><span>'+esc(L('Reassign'))+'</span><select class="input sm" id="ab-who"><option value=""></option>'+S.people.filter(function(p){ return p.role!=='exec'; }).map(function(p){ return '<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>'; }).join('')+'</select></label>';
    h+='<label class="ab-f"><span>'+esc(L('Move due date'))+'</span><input class="input sm" type="date" id="ab-due"></label>';
    if(canManage()) h+='<button class="btn sm ghost" data-act="abdel">'+esc(L('Delete'))+'</button>';
  }
  if(k==='tx' && FIN.unlocked){
    var txs=S.sel.map(function(s){ return FIN.data.fin_tx.filter(function(t){ return t.id===s.id; })[0]; }).filter(Boolean), ty=txs.length&&txs.every(function(t){ return t.type===txs[0].type; })?txs[0].type:null;
    if(ty && ty!=='move') h+='<label class="ab-f"><span>'+esc(L('Change category'))+'</span><select class="input sm" id="ab-cat"><option value=""></option>'+(ty==='in'?FIN_IN:FIN_OUT).map(function(c){ return '<option value="'+c.k+'">'+esc(LANG==='mn'?c.mn:c.en)+'</option>'; }).join('')+'</select></label>';
    h+='<label class="ab-f"><span>'+esc(L('Link to job'))+'</span><select class="input sm" id="ab-job"><option value=""></option><option value="-">'+esc(L('No job'))+'</option>'+FIN.data.fin_deals.slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); }).slice(0,60).map(function(d){ return '<option value="'+esc(d.id)+'">'+esc(d.client+' · '+dshort(d.date))+'</option>'; }).join('')+'</select></label>';
    if(ty==='in') h+='<button class="btn sm ghost" data-act="abvat">'+esc(L('Mark VAT filed'))+'</button>';
  }
  h+='<button class="btn sm ghost" data-act="selclear">'+esc(L('Clear'))+' <kbd>Esc</kbd></button></div>';
  return h;
}
function taskBarActs(s){
  var out=[];
  if(s.k==='task'){ var t=task(s.id); if(!t) return out;
    var vb=S.readonly?null:verb(t);
    if(t.versions.length) out.push({label:L(t.status==='review'&&isPM()?'Review':'Open viewer'), attrs:'data-act="openreview" data-id="'+esc(t.id)+'" data-nosel="1"', primary:t.status==='review'&&isPM(), key:'Space'});
    if(vb) out.push({label:vb.label, attrs:'data-act="'+vb.act+'" data-id="'+esc(t.id)+'"', primary:!(t.status==='review'&&isPM())});
    out.push({label:L('Open thread'), attrs:'data-act="thread" data-id="'+esc(t.id)+'"'});
  }
  if(s.k==='project'){ out.push({label:L('Open'), attrs:'data-act="openproj" data-id="'+esc(s.id)+'" data-nosel="1"', primary:true, key:'↵'}); if(!S.readonly) out.push({label:L('New task'), attrs:'data-act="newtask" data-proj="'+esc(s.id)+'"'}); }
  if(s.k==='client'){ out.push({label:L('Open'), attrs:'data-act="openclient" data-id="'+esc(s.id)+'" data-nosel="1"', primary:true, key:'↵'}); if(!S.readonly) out.push({label:L('New task'), attrs:'data-act="newtask" data-client="'+esc(s.id)+'"'}); }
  if(s.k==='event' && isPM() && !S.readonly) out.push({label:L('Edit all fields'), attrs:'data-act="editevent" data-id="'+esc(s.id)+'" data-nosel="1"', primary:true, key:'↵'});
  if(s.k==='person' && !S.readonly && !isExec()) out.push({label:L('Assign a task'), attrs:'data-act="selopen"', primary:true, key:'↵'});
  if(s.k==='tx') out.push({label:L('Edit all fields'), attrs:'data-act="ftxedit" data-id="'+esc(s.id)+'" data-nosel="1"', primary:true, key:'↵'});
  if(s.k==='deal') out.push({label:L('Open'), attrs:'data-act="fdeal" data-id="'+esc(s.id)+'" data-nosel="1"', primary:true, key:'↵'});
  return out;
}

// ---------- the inspector ----------
// ================= The sidebar: opens when you click an item, closes with x, Escape or a second click =================
// Compact by design: quiet fields that look like text until you touch them, short labels, the next action first.
function insRow(label, inner){ return '<div class="sp-r"><span class="sp-l">'+esc(label)+'</span><div class="sp-v">'+inner+'</div></div>'; }
function insSec(name, body){ return '<section class="sp-s"><h4>'+esc(name)+'</h4>'+body+'</section>'; }
function insHead(color, kicker, title){ return '<div class="sp-k">'+(color?'<span class="pdot" style="background:'+esc(color)+'"></span>':'')+'<span>'+esc(kicker)+'</span></div><h3 class="sp-title">'+esc(title)+'</h3>'; }
// the ... menu: rarely used actions stay one click away without taking space
function moreMenu(items){ items=items.filter(Boolean); if(!items.length) return ''; return '<details class="sp-more"><summary class="icon-btn sm" aria-label="'+esc(L('More'))+'" title="'+esc(L('More'))+'">'+ICON.dots+'</summary><div class="menu sp-menu" role="menu">'+items.join('')+'</div></details>'; }
function moreItem(attrs, label, danger){ return '<button class="menu-item'+(danger?' danger':'')+'" role="menuitem" '+attrs+'>'+esc(label)+'</button>'; }
function sideHtml(){
  if(S.sel.length!==1 || S.picking) return '';
  var s=S.sel[0], f={task:insTask, project:insProject, client:insClient, event:insEvent, person:insPerson, tx:insTx, deal:insDeal}[s.k];
  return f?f(s.id):'';
}
function inspectorHtml(){ return sideHtml(); }
function sideTitleInput(key, val, ed){ return ed?'<textarea class="sp-title sp-edit" rows="1" data-ins="'+key+'" aria-label="'+esc(L('Title'))+'">'+esc(val)+'</textarea>':'<h3 class="sp-title">'+esc(val)+'</h3>'; }
function insTask(id){
  var t=task(id); if(!t) return '';
  var p=taskProj(t), ed=canEditTask(t), dis=ed?'':' disabled', v=last(t), due=dueLabel(t.due), k='task:'+esc(t.id)+':';
  var people=S.people.filter(function(x){ return x.role!=='exec'; }), mem=members(t), open=S.sidePeople===t.id;
  var h='<div class="sp-k"><span class="pdot" style="background:'+esc(p.color)+'"></span><span>'+esc(p.client+(p.name?' · '+p.name:''))+'</span></div>';
  h+=sideTitleInput(k+'title', t.title, ed);
  h+='<div class="sp-state">'+chip(t.status)+'<span class="muted">'+esc(sentence(t))+'</span></div>';
  // next action first, then the viewer, then the ... menu
  var vbI=S.readonly?null:(isMember(t,S.me)?verb(t):null), acts='';
  if(t.status==='review' && canReview(t) && v) acts+='<button class="btn primary sm" data-act="openreview" data-id="'+esc(t.id)+'" data-nosel="1">'+ICON.eye+esc(L('Review'))+'</button>';
  else if(vbI) acts+='<button class="btn primary sm" data-act="'+vbI.act+'" data-id="'+esc(t.id)+'">'+esc(vbI.label)+'</button>';
  if(canStop(t)) acts+='<button class="btn sm" data-act="stop" data-id="'+esc(t.id)+'">'+esc(L('Stop'))+'</button>';
  if(v && !(t.status==='review' && canReview(t))) acts+='<button class="btn sm" data-act="openreview" data-id="'+esc(t.id)+'" data-nosel="1">'+esc(L('Open viewer'))+'</button>';
  acts+=moreMenu([ed?moreItem('data-act="info" data-id="'+esc(t.id)+'" data-nosel="1"', L('Edit all fields')):'', vbI&&vbI.act==='partdone'?moreItem('data-act="submit" data-id="'+esc(t.id)+'"', L('Send your work')):'', moreItem('data-act="thread" data-id="'+esc(t.id)+'"', L('Open thread')), canManage()&&mem.length&&(t.status==='todo'||t.status==='doing')?moreItem('data-act="qtop" data-id="'+esc(t.id)+'"', L('Move to top')):'', canManage()&&mem.length&&(t.status==='todo'||t.status==='doing')?moreItem('data-act="qbottom" data-id="'+esc(t.id)+'"', L('Move to bottom')):'', canDeleteTask(t)?moreItem('data-act="insdel" data-id="'+esc(t.id)+'"', L('Delete'), true):'']);
  h+='<div class="sp-acts">'+acts+'</div>';
  if(v){ var nc=(v.comments||[]).length;
    h+='<button class="sp-prev" data-act="openreview" data-id="'+esc(t.id)+'" data-nosel="1" aria-label="'+esc(L('Open the work full size'))+'">'+coverHtml(t)+'</button><p class="sp-cap muted">v'+t.versions.length+' · '+esc(person(v.by||t.who).name)+' · '+esc(short(v.date))+(nc?' · '+esc(L('{n} notes',{n:nc})):'')+'</p>';
    (v.files||[]).filter(function(f){ return safeUrl(f.url); }).forEach(function(f){ h+='<a class="sp-link" href="'+esc(safeUrl(f.url))+'" target="_blank" rel="noopener">'+ICON.link+esc(f.name||L('Drive link'))+'</a>'; }); }
  // properties: people as avatars (tap to change), the rest as quiet fields
  var peopleV=open&&ed?'<div class="sp-people">'+people.map(function(x){ var on=isMember(t,x.id); return '<button class="ins-chip'+(on?' on':'')+'" data-act="insteam" data-id="'+esc(t.id)+'" data-p="'+esc(x.id)+'" aria-pressed="'+on+'">'+av(x)+esc(x.name)+(on&&multi(t)&&partDone(t,x.id)?' '+ICON.check:'')+'</button>'; }).join('')+'<button class="lnk" data-act="sidepeople" data-id="'+esc(t.id)+'">'+esc(L('Done'))+'</button></div>'
    :'<button class="sp-who" data-act="sidepeople" data-id="'+esc(t.id)+'"'+dis+'>'+(mem.length?mem.map(function(id){ var x=person(id); return '<span class="sp-who-i'+(multi(t)&&partDone(t,id)?' done':'')+'">'+av(x)+esc(x.name)+'</span>'; }).join(''):'<span class="muted">'+esc(L('Not assigned'))+'</span>')+'</button>';
  if(ed){
  h+='<div class="sp-props">'+
    insRow(L('Assignee'), peopleV)+
    insRow(L('Reviewer'), '<select class="sp-in" data-ins="'+k+'reviewer"><option value="">'+esc(L('Project PM'))+(person(p.pm).id?': '+esc(person(p.pm).name):'')+'</option>'+S.people.filter(function(x){ return x.role==='pm'; }).map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===t.reviewer?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>')+
    insRow(L('Due'), '<input class="sp-in sp-date" type="date" data-ins="'+k+'due" value="'+esc(t.due||'')+'"><span class="chip '+due.tone+'">'+esc(due.t)+'</span>')+
    insRow(L('Client'), '<select class="sp-in" data-ins="'+k+'clientId">'+clientOpts(taskClientId(t), !taskClientId(t))+'</select>')+
    insRow(L('Project'), '<select class="sp-in" data-ins="'+k+'project">'+projOpts(taskClientId(t), t.project&&project(t.project).id?t.project:'')+'</select>')+
    (t.shoot?insRow(L('Place'), '<input class="sp-in" data-ins="'+k+'shoot" value="'+esc(t.shoot)+'">'):'')+
  '</div>';
  h+=insSec(L('Brief'), '<textarea class="sp-in sp-area" rows="3" data-ins="'+k+'brief" placeholder="'+esc(L('What, for whom, must-haves, reference links'))+'">'+esc(t.brief||'')+'</textarea>'+filesBlock('tasks', t, true, true));
  } else {
  // read only: plain facts, no controls
  var who=mem.length?mem.map(function(id){ var x=person(id); return '<span class="sp-who-i'+(multi(t)&&partDone(t,id)?' done':'')+'">'+av(x)+esc(x.name)+'</span>'; }).join(''):'<span class="muted">'+esc(L('Not assigned'))+'</span>';
  h+='<div class="sp-props ro">'+
    insRow(L('Assignee'), '<span class="sp-who ro">'+who+'</span>')+
    insRow(L('Reviewer'), '<span class="sp-tx">'+esc(pmOf(t).name||L('Not assigned'))+'</span>')+
    insRow(L('Due'), '<span class="sp-tx">'+esc(t.due?short(t.due):'')+'</span><span class="chip '+due.tone+'">'+esc(due.t)+'</span>')+
    insRow(L('Client'), '<span class="sp-tx">'+esc(p.client||'')+'</span>')+
    (p.name?insRow(L('Project'), '<span class="sp-tx">'+esc(p.name)+'</span>'):'')+
    (t.shoot?insRow(L('Place'), '<span class="sp-tx">'+esc(t.shoot)+'</span>'):'')+
  '</div>';
  var fsR=t.files||[];
  h+=insSec(L('Brief'), (t.brief?'<p class="sp-brief">'+esc(t.brief)+'</p>':'<p class="muted">'+esc(L('No brief yet. Ask your PM if something is unclear.'))+'</p>')+(fsR.length?filesBlock('tasks', t, false, false):''));
  }
  var th=t.thread||[];
  h+=insSec(L('Messages')+(th.length?' · '+th.length:''), '<div class="ins-thread">'+(th.length?th.slice(-12).map(function(m){ return '<div class="ins-msg'+(m.by===S.me?' mine':'')+'">'+av(person(m.by))+'<div><b>'+esc(person(m.by).name+asNote(m))+'</b><span class="muted"> · '+esc(short(String(m.at||'').slice(0,10)))+'</span><p>'+esc(m.text)+'</p></div></div>'; }).join(''):'<p class="muted">'+esc(L('No messages yet.'))+'</p>')+'</div>'+
    (S.readonly?'':'<div class="sp-reply"><label class="sr" for="iq-'+esc(t.id)+'">'+esc(L('Your question'))+'</label><textarea class="sp-in sp-area" id="iq-'+esc(t.id)+'" rows="1" placeholder="'+esc(L('Write a message'))+'"></textarea><button class="icon-btn sm" data-act="sendqi" data-id="'+esc(t.id)+'" aria-label="'+esc(L('Send'))+'" title="'+esc(L('Send'))+'">'+ICON.send+'</button></div>'));
  return h;
}
function insProject(id){
  var p=project(id); if(!p.id) return '';
  var ed=canEditProj(p), dis=ed?'':' disabled', ts=S.tasks.filter(function(t){ return t.project===p.id; }), dn=ts.filter(function(t){ return t.status==='done'; }).length, k='project:'+esc(p.id)+':';
  var pms=S.people.filter(function(x){ return x.role==='pm'; }), onPage=S.view==='project'&&S.project===p.id;
  var h='<div class="sp-k"><span class="pdot" style="background:'+esc(p.color)+'"></span><span>'+esc(L('Project'))+' · '+esc(p.client)+'</span></div>';
  h+=sideTitleInput(k+'name', p.name||p.client, ed);
  h+='<div class="sp-state">'+chip(projStatus(p.id))+'<span class="muted">'+esc(L('{a}/{b} done',{a:dn,b:ts.length}))+'</span></div>'+wavy(ts.length?dn/ts.length:0, '');
  h+='<div class="sp-acts">'+(onPage?'':'<button class="btn primary sm" data-act="openproj" data-id="'+esc(p.id)+'" data-nosel="1">'+esc(L('Open'))+'</button>')+(S.readonly?'':'<button class="btn sm" data-act="newtask" data-proj="'+esc(p.id)+'">'+ICON.plus+esc(L('New task'))+'</button>')+
    moreMenu([ed?moreItem('data-act="editproj" data-id="'+esc(p.id)+'"', L('Edit all fields')):'', safeUrl(p.drive)?'<a class="menu-item" role="menuitem" href="'+esc(safeUrl(p.drive))+'" target="_blank" rel="noopener">'+esc(L('Open Drive folder'))+'</a>':''])+'</div>';
  h+='<div class="sp-props">'+
    insRow(L('Client'), '<select class="sp-in" data-ins="'+k+'clientId"'+dis+'>'+clientOpts(p.clientId, !client(p.clientId).id)+'</select>')+
    insRow('PM', '<select class="sp-in" data-ins="'+k+'pm"'+dis+'>'+pms.map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===p.pm?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>')+
    insRow(L('Final deadline'), '<input class="sp-in sp-date" type="date" data-ins="'+k+'deadline" value="'+esc(p.deadline||'')+'"'+dis+'>')+
    insRow(L('Contact'), '<input class="sp-in" data-ins="'+k+'contact" value="'+esc(p.contact||'')+'" placeholder="'+esc(L('Name and phone'))+'"'+dis+'>')+
    insRow(L('Drive folder'), '<input class="sp-in" data-ins="'+k+'drive" value="'+esc(p.drive||'')+'" inputmode="url" placeholder="'+esc(L('Paste the Drive folder link'))+'"'+dis+'>')+
  '</div>';
  h+=insSec(L('Brief'), '<textarea class="sp-in sp-area" rows="3" data-ins="'+k+'brief"'+dis+'>'+esc(p.brief||'')+'</textarea>');
  var team={}; ts.forEach(function(t){ if(t.status!=='done') members(t).forEach(function(w){ team[w]=(team[w]||0)+1; }); });
  if(Object.keys(team).length) h+=insSec(L('Team'), '<div class="sp-team">'+Object.keys(team).map(function(w){ return '<span class="sp-who-i">'+av(person(w))+esc(person(w).name)+' <b>'+team[w]+'</b></span>'; }).join('')+'</div>');
  return h;
}
function insClient(id){
  var c=client(id); if(!c.id) return '';
  var ed=canManage(), dis=ed?'':' disabled', ts=clientTasks(c.id), dn=ts.filter(function(t){ return t.status==='done'; }).length, k='client:'+esc(c.id)+':';
  var pms=S.people.filter(function(x){ return x.role==='pm'; }), onPage=S.view==='client'&&S.client===c.id, ps=clientProjects(c.id);
  var h='<div class="sp-k">'+clientMark(c)+'<span>'+esc(L('Client'))+'</span></div>';
  h+=sideTitleInput(k+'name', c.name, ed);
  h+='<div class="sp-state">'+chip(clientStatus(c.id))+'<span class="muted">'+esc(L('{a}/{b} done',{a:dn,b:ts.length}))+'</span></div>';
  h+='<div class="sp-acts">'+(onPage?'':'<button class="btn primary sm" data-act="openclient" data-id="'+esc(c.id)+'" data-nosel="1">'+esc(L('Open'))+'</button>')+(S.readonly?'':'<button class="btn sm" data-act="newtask" data-client="'+esc(c.id)+'">'+ICON.plus+esc(L('New task'))+'</button>')+
    moreMenu([ed?moreItem('data-act="editclient" data-id="'+esc(c.id)+'"', L('Edit all fields')):''])+'</div>';
  h+='<div class="sp-props">'+
    insRow('PM', '<select class="sp-in" data-ins="'+k+'pm"'+dis+'>'+(person(c.pm).id?'':'<option value="" selected>'+esc(L('Choose a PM'))+'</option>')+pms.map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===c.pm?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>')+
    insRow(L('Contact'), '<input class="sp-in" data-ins="'+k+'contact" value="'+esc(c.contact||'')+'" placeholder="'+esc(L('Name and phone'))+'"'+dis+'>')+
    insRow(L('Drive folder'), '<input class="sp-in" data-ins="'+k+'drive" value="'+esc(c.drive||'')+'" inputmode="url" placeholder="'+esc(L('Paste the Drive folder link'))+'"'+dis+'>')+
  '</div>';
  h+=insSec(L('Notes'), '<textarea class="sp-in sp-area" rows="3" data-ins="'+k+'notes"'+dis+' placeholder="'+esc(L('What to know about this client'))+'">'+esc(c.notes||'')+'</textarea>');
  h+=insSec(L('Projects')+' · '+ps.length, ps.length?ps.map(function(p){ return '<button class="sp-item" data-act="openproj" data-id="'+esc(p.id)+'" data-nosel="1"><span class="pdot" style="background:'+esc(p.color)+'"></span><b>'+esc(p.name||p.client)+'</b><span class="muted">'+esc(L(STATUS[projStatus(p.id)]))+'</span></button>'; }).join(''):'<p class="muted">'+esc(L('No projects yet.'))+'</p>');
  return h;
}
function insEvent(id){
  var e=S.events.filter(function(x){ return x.id===id; })[0]; if(!e) return '';
  var ed=isPM()&&!S.readonly, dis=ed?'':' disabled', kk=KINDS[e.kind]||KINDS.meeting, k='event:'+esc(e.id)+':';
  var h='<div class="sp-k"><span class="pdot" style="background:'+esc(kk.color)+'"></span><span>'+esc(L(kk.label))+'</span></div>'+sideTitleInput(k+'title', e.title, ed);
  h+='<div class="sp-acts">'+(ed?'<button class="btn sm" data-act="editevent" data-id="'+esc(e.id)+'" data-nosel="1">'+esc(L('Edit all fields'))+'</button>':'')+moreMenu([ed?moreItem('data-act="insdelev" data-id="'+esc(e.id)+'"', L('Delete'), true):''])+'</div>';
  h+='<div class="sp-props">'+
    insRow(L('Kind'), '<select class="sp-in" data-ins="'+k+'kind"'+dis+'>'+Object.keys(KINDS).filter(function(x){ return x!=='shoot'; }).map(function(x){ return '<option value="'+x+'"'+(x===e.kind?' selected':'')+'>'+esc(L(KINDS[x].label))+'</option>'; }).join('')+'</select>')+
    insRow(L('Date'), '<input class="sp-in sp-date" type="date" data-ins="'+k+'date" value="'+esc(e.date)+'"'+dis+'>')+
    insRow(L('Until'), '<input class="sp-in sp-date" type="date" data-ins="'+k+'until" value="'+esc(e.until||'')+'"'+dis+'>')+
    insRow(L('Time'), '<input class="sp-in" type="time" data-ins="'+k+'time" value="'+esc(e.time||'')+'"'+dis+'>')+
    insRow(L('Place'), '<input class="sp-in" data-ins="'+k+'place" value="'+esc(e.place||'')+'"'+dis+'>')+
    insRow(L('Who'), '<span>'+esc(whoLine(e))+'</span>')+
  '</div>';
  return h;
}
function insPerson(id){
  var p=person(id); if(!p.id) return '';
  var mine=S.tasks.filter(function(t){ return isMember(t,p.id) && t.status!=='done' && !partDone(t,p.id); }).sort(function(a,b){ return String(a.due).localeCompare(String(b.due)); });
  var dd=weekDays(S.wk*7), a=iso(dd[0]), b=iso(dd[6]), ev=allEvents().filter(function(x){ return evIn(x,a,b) && (x.who==='all'||(x.who||[]).indexOf(p.id)>=0); });
  var h='<div class="sp-person">'+av(p,true)+'<div><h3 class="sp-title">'+esc(p.name)+'</h3><span class="muted">'+esc(L(ROLES[p.role]||p.role))+'</span></div></div>';
  if(!S.readonly && !isExec()) h+='<div class="sp-acts"><button class="btn primary sm" data-act="selopen">'+ICON.plus+esc(L('Assign a task'))+'</button></div>';
  h+=insSec(L('Active tasks')+' · '+mine.length, mine.length?mine.map(function(t){ var due=dueLabel(t.due); return '<button class="sp-item" data-act="showtask" data-id="'+esc(t.id)+'"><span class="pdot" style="background:'+esc(taskProj(t).color)+'"></span><b>'+esc(t.title)+'</b><span class="'+(due.tone==='red'?'red':'muted')+'">'+esc(due.t)+'</span></button>'; }).join(''):'<p class="muted">'+esc(L('Nothing to do right now. New tasks show up here.'))+'</p>');
  h+=insSec(L('This week')+' · '+ev.length, ev.length?ev.map(function(e){ return '<div class="ins-ev" style="--k:'+(KINDS[e.kind]||KINDS.meeting).color+'"><b>'+esc(dshort(e.date)+(e.time?' '+e.time:''))+'</b> '+esc(e.title)+'</div>'; }).join(''):'<p class="muted">0</p>');
  return h;
}
function insTx(id){
  if(!FIN.unlocked) return '';
  var t=FIN.data.fin_tx.filter(function(x){ return x.id===id; })[0]; if(!t) return '';
  var cats=t.type==='in'?FIN_IN:t.type==='out'?FIN_OUT:[FIN_MOVE], ro=S.readonly?' disabled':'';
  var h=insHead(fcatColor(t.cat), (t.type==='in'?'+':t.type==='out'?'-':'')+money(t.amount), t.note||fcatName(t.cat));
  h+='<div class="sp-acts"><button class="btn sm" data-act="ftxedit" data-id="'+esc(t.id)+'" data-nosel="1">'+esc(L('Edit all fields'))+'</button></div>';
  h+='<div class="sp-props">'+
    insRow(L('Date'), esc(t.date))+
    insRow(L('Category'), '<select class="sp-in" data-ins="tx:'+esc(t.id)+':cat"'+ro+'>'+cats.map(function(c){ return '<option value="'+c.k+'"'+(c.k===t.cat?' selected':'')+'>'+esc(LANG==='mn'?c.mn:c.en)+'</option>'; }).join('')+'</select>')+
    (t.type!=='move'?insRow(L('Job'), '<select class="sp-in" data-ins="tx:'+esc(t.id)+':deal"'+ro+'><option value="">'+esc(L('No job'))+'</option>'+FIN.data.fin_deals.slice().sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); }).slice(0,60).map(function(d){ return '<option value="'+esc(d.id)+'"'+(d.id===t.deal?' selected':'')+'>'+esc(d.client+' · '+dshort(d.date))+'</option>'; }).join('')+'</select>'):'')+
    (t.client?insRow(L('Client'), esc(t.client)):'')+
    (t.type!=='move'?insRow(L('VAT'), '<select class="sp-in" data-ins="tx:'+esc(t.id)+':'+(t.type==='in'?'vat':'receipt')+'"'+ro+'>'+[['none',L('Not needed')],['todo',t.type==='in'?L('To file'):F('Ирээгүй','Not yet')],['done',t.type==='in'?L('Filed'):F('Ирсэн','Received')]].map(function(o){ var cur=t.type==='in'?t.vat:t.receipt; return '<option value="'+o[0]+'"'+((cur||'none')===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>'):'')+
  '</div>';
  return h;
}
function insDeal(id){
  if(!FIN.unlocked) return '';
  var d0=FIN.data.fin_deals.filter(function(x){ return x.id===id; })[0]; if(!d0) return '';
  var fin=dealFinal(d0), paid=dealPaid(d0), cost=dealCosts(d0);
  var h=insHead('', dshort(d0.date)+(d0.work?' · '+d0.work:''), d0.client+(d0.title?': '+d0.title:''));
  h+='<div class="sp-state"><span class="chip">'+esc(dealStLabel(d0.status||(fin-paid<=0.5?'paid':'active')))+'</span></div>';
  h+='<div class="sp-acts"><button class="btn sm" data-act="fdeal" data-id="'+esc(d0.id)+'" data-nosel="1">'+esc(L('Open'))+'</button></div>';
  h+='<div class="sp-props">'+insRow(L('Contract'), esc(money(d0.amount)))+(fin!==+d0.amount?insRow(F('Эцсийн','Final'), '<span class="red">'+esc(money(fin))+'</span>'):'')+insRow(L('Received'), '<span class="pos">'+esc(money(paid))+'</span>')+insRow(L('Owed'), '<span class="owed">'+esc(money(Math.max(0,fin-paid)))+'</span>')+insRow(L('Costs'), esc(money(cost)))+insRow(L('Profit'), '<b>'+esc(money(paid-cost))+'</b>')+'</div>';
  var cl=dealCostList(d0);
  if(cl.length) h+=insSec(L('Costs')+' · '+cl.length, cl.map(function(t){ return insRow(t.date.slice(5), '<span>'+esc((t.note||fcatName(t.cat)).slice(0,40))+'</span> <b>'+esc(money(t.amount))+'</b>'); }).join(''));
  return h;
}
function fcatColor(k){ var c=FIN_IN.concat(FIN_OUT,[FIN_MOVE]).filter(function(x){ return x.k===k; })[0]; return c?c.c:''; }
// ---------- editing from the inspector: change commits, undo lives in History ----------
document.addEventListener('change', function(e){
  var el=e.target;
  if(el.dataset && el.dataset.ins){
    var parts=el.dataset.ins.split(':'), k=parts[0], id=parts[1], f=parts[2], v=el.value;
    if(k==='task'){ var t=task(id); if(!canEditTask(t)) return; if(f==='title'&&!v.trim()) { el.value=t.title; return; }
      if(f==='project'||f==='clientId'){ if(f==='clientId'&&!v){ render(); return; } var wasPC={project:t.project, clientId:t.clientId}; if(f==='project') setTaskProject(t,v); else setTaskClient(t,v); saveFields('tasks',t,['project','clientId']); logChange(L('Task saved'), function(){ t.project=wasPC.project; t.clientId=wasPC.clientId; saveFields('tasks',t,['project','clientId']); }); render(); return; }
      var was=t[f]; t[f]=f==='title'?v.trim():v; saveFields('tasks',t,[f]); logChange(L('Task saved'), function(){ t[f]=was; saveFields('tasks',t,[f]); }); }
    else if(k==='project'){ var p=project(id); if(!canEditProj(p)) return;
      if(f==='clientId'){ var bk=setProjectClient(p, v); if(bk) logChange(L('Project saved'), function(){ p.clientId=bk.clientId; p.client=bk.client; persist('projects',p); bk.tasks.forEach(function(x){ x[0].clientId=x[1]; persist('tasks',x[0]); }); }); render(); return; }
      var wasP=p[f]; p[f]=f==='drive'?safeUrl(v):v; saveFields('projects',p,[f]); logChange(L('Project saved'), function(){ p[f]=wasP; saveFields('projects',p,[f]); }); }
    else if(k==='client'){ var c=client(id); if(!c.id||!isPM()||S.readonly) return; if(f==='name'){ var nm=v.trim(); if(!nm){ el.value=c.name; return; } var wasN=c.name; renameClient(c, nm); logChange(L('Client saved'), function(){ renameClient(c, wasN); }); render(); return; }
      if(f==='pm'&&!v){ render(); return; }
      var wasC=c[f]; c[f]=f==='drive'?safeUrl(v):v; saveFields('clients',c,[f]); logChange(L('Client saved'), function(){ c[f]=wasC; saveFields('clients',c,[f]); }); }
    else if(k==='event'){ var ev=S.events.filter(function(x){ return x.id===id; })[0]; if(!ev||!isPM()||S.readonly) return; var wasE=ev[f]; ev[f]=v; persist('events',ev); logChange(L('Saved'), function(){ ev[f]=wasE; persist('events',ev); }); }
    else if(k==='tx'){ var tx=FIN.data.fin_tx.filter(function(x){ return x.id===id; })[0]; if(!tx||S.readonly) return; var wasT=tx[f]; tx[f]=v; fpersist('fin_tx',tx); logChange(L('Saved'), function(){ tx[f]=wasT; fpersist('fin_tx',tx); }); }
    render(); return;
  }
  if(el.id==='ab-who' && el.value){ var n=0, back=[]; S.sel.forEach(function(s){ var t=task(s.id); if(canEditTask(t)){ back.push([t,t.who,t.team,t.parts]); setTeam(t,[el.value]); saveFields('tasks',t,['who','team','parts']); n++; } }); logChange(L('Updated {n} items',{n:n}), function(){ back.forEach(function(b){ b[0].who=b[1]; b[0].team=b[2]; b[0].parts=b[3]; saveFields('tasks',b[0],['who','team','parts']); }); }, true); render(); return; }
  if(el.id==='ab-due' && el.value){ var n2=0, back2=[]; S.sel.forEach(function(s){ var t=task(s.id); if(canEditTask(t)){ back2.push([t,t.due]); t.due=el.value; saveFields('tasks',t,['due']); n2++; } }); logChange(L('Updated {n} items',{n:n2}), function(){ back2.forEach(function(b){ b[0].due=b[1]; persist('tasks',b[0]); }); }, true); render(); return; }
  if(el.id==='ab-cat' && el.value){ bulkTx(function(t){ return ['cat', el.value]; }); return; }
  if(el.id==='ab-job' && el.value){ bulkTx(function(t){ return t.type==='move'?null:['deal', el.value==='-'?'':el.value]; }); return; }
});
function bulkTx(fn){
  var back=[], n=0;
  S.sel.forEach(function(s){ var t=FIN.data.fin_tx.filter(function(x){ return x.id===s.id; })[0]; if(!t) return; var c=fn(t); if(!c) return; back.push([t,c[0],t[c[0]]]); t[c[0]]=c[1]; fpersist('fin_tx',t); n++; });
  logChange(L('Updated {n} items',{n:n}), function(){ back.forEach(function(b){ b[0][b[1]]=b[2]; fpersist('fin_tx',b[0]); }); }, true); render();
}
document.addEventListener('input', function(e){ if(e.target.id==='browseq'){ S.browseQ=e.target.value; render(); } });

// ---------- History: every change this session, with undo where it exists ----------
var _toast=toast;
toast=function(m, undo){ S.hist.unshift({m:m, at:new Date(), undo:undo||null}); if(S.hist.length>40) S.hist.pop(); _toast(m, undo); };
function logChange(m, undo, loud){ S.hist.unshift({m:m, at:new Date(), undo:undo||null}); if(S.hist.length>40) S.hist.pop(); S.savedAt=Date.now(); if(loud) _toast(m, undo?function(){ undo(); }:null); }
function undoLast(){
  var h=S.hist.filter(function(x){ return x.undo && !x.done; })[0];
  if(!h){ _toast(L('Nothing to undo.')); return; }
  h.undo(); h.done=true; render(); _toast(L('Undone'));
}

// ---------- clicks: one click opens, like any web app ----------
// Projects, clients, people and events open on click. A task opens its details on the right (a sheet on phones);
// review cards and wall images open the viewer. Ctrl, Cmd or Shift + click selects several for bulk changes.
document.addEventListener('click', function(e){
  if(S.bypass || !S.me || S.view==='review') return;
  var b=e.target.closest('[data-act]'); if(!b) return;
  var a=b.dataset.act;
  if(a==='ws'){ e.stopImmediatePropagation(); S.lpDrawer=false; wsGo(b.dataset.ws); return; }
  if(a==='ptoggle'){ e.stopImmediatePropagation(); var ws=wsOf(S.view), l=lay(ws); if(b.dataset.p==='left') l.left=!l.left; else l.insp=!l.insp; saveLay(ws); render(); return; }
  if(a==='pside'){ e.stopImmediatePropagation(); var ws2=wsOf(S.view), l2=lay(ws2); l2.side=l2.side==='right'?'left':'right'; saveLay(ws2); render(); return; }
  if(a==='pwidth'){ e.stopImmediatePropagation(); var ws3=wsOf(S.view), l3=lay(ws3); l3.w=l3.w==='narrow'?'regular':l3.w==='regular'?'wide':'narrow'; saveLay(ws3); render(); return; }
  if(a==='resetlay'){ e.stopImmediatePropagation(); var ws4=wsOf(S.view); S.layout[ws4]=Object.assign({}, LAYOUT_DEF[ws4]); S.hidePanels=false; saveLay(ws4); render(); _toast(L('Layout reset')); return; }
  if(a==='history'){ e.stopImmediatePropagation(); openModal({kind:'history'}); return; }
  if(a==='histundo'){ e.stopImmediatePropagation(); var hx=S.hist[+b.dataset.i]; if(hx&&hx.undo&&!hx.done){ hx.undo(); hx.done=true; render(); _toast(L('Undone')); } return; }
  if(a==='selclear'){ e.stopImmediatePropagation(); S.sel=[]; S.sidePeople=null; render(); return; }
  if(a==='sidepeople'){ e.stopImmediatePropagation(); S.sidePeople=S.sidePeople===b.dataset.id?null:b.dataset.id; render(); return; }
  if(a==='showtask'){ e.stopImmediatePropagation(); S.sel=[]; showTask(b.dataset.id); return; }
  if(a==='sideinfo'){ e.stopImmediatePropagation(); var sk=b.dataset.k, sid=b.dataset.id; S.picking=false; S.sel=(S.sel.length===1&&S.sel[0].k===sk&&S.sel[0].id===sid)?[]:[{k:sk,id:sid}]; render(); return; }
  if(a==='selopen'){ e.stopImmediatePropagation(); openSel(); return; }
  if(a==='lpdrawer'){ e.stopImmediatePropagation(); S.lpDrawer=!S.lpDrawer; render(); return; }
  if(a==='tool-select'){ e.stopImmediatePropagation(); var cv=document.getElementById('canvas'); if(cv){ cv.setAttribute('tabindex','-1'); cv.focus({preventScroll:true}); } return; }
  if(a==='railnew'){ e.stopImmediatePropagation(); S.newMenu=!S.newMenu; render(); if(S.newMenu) setTimeout(function(){ var f=document.querySelector('.rail-menu .menu-item'); if(f) f.focus(); },20); return; }
  if(a==='tool-new'){ e.stopImmediatePropagation(); var nk=newKind(wsOf(S.view)); if(nk) nk.run(); return; }
  if(a==='insdel'){ e.stopImmediatePropagation(); var gt=task(b.dataset.id); if(!canDeleteTask(gt)) return; var te=trashIt('tasks',gt); logIt('task.delete',{title:gt.title, clientId:taskClientId(gt), projectId:gt.project||''}); S.sel=[]; render(); toast(L('Task moved to the trash'), function(){ restoreTrash(te); }); return; }
  if(a==='insdelev'){ e.stopImmediatePropagation(); var ge=S.events.filter(function(x){ return x.id===b.dataset.id; })[0]; if(!ge||!isPM()) return; destroy('events',ge.id); S.sel=[]; render(); toast(L('Removed from the planner'), function(){ add('events',ge); }); return; }
  if(a==='abdel'){ e.stopImmediatePropagation(); var gone=S.sel.map(function(s){ return task(s.id); }).filter(canDeleteTask); var ents=gone.map(function(t){ logIt('task.delete',{title:t.title, clientId:taskClientId(t), projectId:t.project||''}); return trashIt('tasks',t); }); S.sel=[]; render(); toast(L('Deleted {n} tasks',{n:gone.length}), function(){ ents.forEach(restoreTrash); }); return; }
  if(a==='abvat'){ e.stopImmediatePropagation(); bulkTx(function(t){ return t.type==='in'?['vat','done']:null; }); return; }
  if(!SEL_KIND[a] || b.dataset.nosel || b.closest('.taskbar,.actionbar,.insp,.insp-sheet,#modal,.lp-drawer') && !b.closest('.lp')) return;
  if(!b.closest('#canvas') && !b.closest('.lp')) return;
  // several at once: Ctrl, Cmd or Shift + click
  if(e.shiftKey||e.metaKey||e.ctrlKey){ e.stopImmediatePropagation(); e.preventDefault(); S.picking=true; selectEl(b, e); return; }
  // a task opens its details, except review cards and wall images, which open the viewer
  if(SEL_KIND[a]==='task' && !b.closest('.qcard,.wimg,.lp')){ e.stopImmediatePropagation(); e.preventDefault(); showTask(b.dataset.id); return; }
  if(SEL_KIND[a]==='person'){ e.stopImmediatePropagation(); e.preventDefault(); S.picking=false; S.sel=(S.sel.length===1&&S.sel[0].id===b.dataset.id)?[]:[{k:'person',id:b.dataset.id}]; render(); return; }
  // everything else runs its own open action
  if(S.sel.length) S.sel=[];
}, true);
// Show one task's details: the right panel on a desktop (opened if it was hidden), a bottom sheet on a phone
function showTask(id){
  if(!task(id)) return;
  // a second click on the open task closes it
  if(S.sel.length===1 && S.sel[0].k==='task' && S.sel[0].id===id){ S.sel=[]; S.sidePeople=null; render(); return; }
  S.picking=false; S.sel=[{k:'task', id:id}]; S.sidePeople=null; render();
}

// ---------- keys: Adobe habits, the same in every workspace ----------
document.addEventListener('keydown', function(e){
  if(!S.me || S.palette) return;
  var k=e.key, mod=e.metaKey||e.ctrlKey, typingNow=typing();
  if(mod && (k==='z'||k==='Z') && !typingNow && !S.modal){ e.preventDefault(); e.stopImmediatePropagation(); if(!e.shiftKey) undoLast(); return; }
  if(S.modal || S.view==='review') return;
  if(k==='Escape' && S.sel.length){ e.stopImmediatePropagation(); S.sel=[]; render(); return; }
  if(k==='Escape' && S.lpDrawer){ e.stopImmediatePropagation(); S.lpDrawer=false; render(); return; }
  if(typingNow) return;
  if(mod && (k==='a'||k==='A')){ var kind=S.sel.length?S.sel[0].k:(wsOf(S.view)==='money'?'tx':'task'), els=selectables(kind); if(els.length){ e.preventDefault(); e.stopImmediatePropagation(); S.sel=els.map(function(x){ return {k:kind,id:x.dataset.id}; }); render(); } return; }
  if(mod || e.altKey) return;
  var list=wsList();
  if(/^[1-9]$/.test(k) && +k<=list.length){ e.preventDefault(); e.stopImmediatePropagation(); wsGo(list[+k-1].id); return; }
  if(k==='Tab' && (document.activeElement===document.body || !document.activeElement || document.activeElement.id==='canvas')){ e.preventDefault(); e.stopImmediatePropagation(); S.hidePanels=!S.hidePanels; render(); if(S.hidePanels) _toast(L('Panels hidden. Press Tab to bring them back.')); return; }
  if(k==='v'||k==='V'){ e.stopImmediatePropagation(); var cv=document.getElementById('canvas'); if(cv){ cv.setAttribute('tabindex','-1'); cv.focus({preventScroll:true}); } return; }
  if((k==='n'||k==='N')){ var nk=newKind(wsOf(S.view)); e.stopImmediatePropagation(); if(nk) nk.run(); return; }
  if((k==='e'||k==='E') && S.sel.length===1){ var f=document.querySelector('#insp input:not([disabled]), #insp select:not([disabled]), #insp textarea:not([disabled])'); if(f){ e.preventDefault(); e.stopImmediatePropagation(); f.focus(); } return; }
  var ae=document.activeElement, onSel=ae && ae.dataset && SEL_KIND[ae.dataset.act] && !ae.dataset.nosel && S.sel.length===1 && ae.dataset.id===S.sel[0].id;
  if(k==='Enter' && S.sel.length===1 && (!ae || ae===document.body || ae.id==='canvas' || onSel)){ e.preventDefault(); e.stopImmediatePropagation(); openSel(); return; }
  if(k===' ' && S.sel.length===1 && S.sel[0].k==='task'){ var t=task(S.sel[0].id); if(t && t.versions.length){ e.preventDefault(); e.stopImmediatePropagation(); S.task=t.id; S.ver=null; pushGo('review'); } return; }
  if((k==='ArrowDown'||k==='ArrowUp') && S.sel.length){ var all=selectables(S.sel[0].k), i=all.findIndex(function(x){ return x.dataset.id===S.sel[S.sel.length-1].id; }); if(i<0) return; var j=Math.max(0,Math.min(all.length-1,i+(k==='ArrowDown'?1:-1))); e.preventDefault(); e.stopImmediatePropagation(); S.sel=[{k:S.sel[0].k,id:all[j].dataset.id}]; render(); var sel=document.querySelector('#canvas .is-sel'); if(sel) sel.scrollIntoView({block:'nearest'}); return; }
  if(k==='['||k===']'){ var dir=k===']'?1:-1, ws=wsOf(S.view);
    if(ws==='planning'){ e.stopImmediatePropagation(); if(S.calView==='month') S.mo=(S.mo||0)+dir; else S.wk+=dir; render(); return; }
    if(ws==='money' && FIN.unlocked){ e.stopImmediatePropagation(); var nb=document.querySelector('[data-act=fmonth][data-d="'+dir+'"]'); if(nb) nb.click(); return; }
  }
}, true);

// Changing workspace or view clears the selection and remembers where each workspace was
var _go=go;
go=function(v){ var from=S.view; if(from && from!=='review' && from!=='settings' && wsOf(v)!==wsOf(from)){ S.wsLast[wsOf(from)]=from; } if(wsOf(v)!==wsOf(from)) S.sel=[]; else if(v!==from) S.sel=[]; S.lpDrawer=false; _go(v); var cv=document.getElementById('canvas'); if(cv) cv.scrollTop=0; };
if(window.__store) window.__bo={S:S, task:task, FIN:FIN}; // test hook, only with the local test mock
