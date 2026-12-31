// ================= Modals =================
function md2(s){ return md(fromIso(s)); }
function field(label, inner, opt){ return '<div class="field"><span class="flabel">'+esc(label)+(opt?' <span class="muted" style="font-weight:400">'+esc(L('optional'))+'</span>':'')+'</span>'+inner+'</div>'; }
function renderModal(){
  var m=$('#modal');
  if(!S.modal){
    // Leave gently: fade the sheet out, then clear it (unless another one opened meanwhile)
    if(m.classList.contains('on') && !m.classList.contains('closing') && !RM){ m.classList.add('closing'); setTimeout(function(){ if(!S.modal){ m.classList.remove('on'); m.innerHTML=''; } m.classList.remove('closing'); },170); }
    else if(RM || !m.firstChild){ m.classList.remove('on'); m.innerHTML=''; }
    return;
  }
  if(m.classList.contains('closing')){ m.classList.remove('closing'); m.innerHTML=''; }
  m.classList.add('on');
  var md=S.modal, body='';
  if(md.kind==='submit'){
    var t=task(md.id), v=last(t), links=md.links||[''];
    body='<h2>'+esc(L('Send your work'))+'</h2><p class="muted s13" style="margin-top:-10px">'+esc(L('{title}. {name} reviews it.',{title:t.title,name:pmOf(t).name}))+'</p>'+
      (window.BO_BRIDGE && typeof demoFile==='function' ? field(L('File'), '<div class="demo-file"><img src="'+esc(demoFile(t).url)+'" alt=""><div><b>'+esc(demoFile(t).name)+'</b><span class="muted s13">'+esc(L('Sample file for the demo. In real work you paste your Drive link here.'))+'</span></div></div>') :
      submitMedia(md))+
      (changesAsked(t)?field(L('Did you fix these?'), '<div class="fixlist">'+v.comments.map(function(c,ci){ return '<label class="fixrow"><input type="checkbox" data-fix="'+ci+'"'+((md.fixes||{})[ci]?' checked':'')+'><span>'+(c.t!=null&&c.t!==''?'<b>'+esc(tLabel(c))+'</b> ':'')+esc(c.text)+'</span></label>'; }).join('')+'</div>'):'')+
      field(L('Anything to say?'), '<input class="input" id="sn" placeholder="'+esc(L('e.g. Opened up the P, tested at small size'))+'" value="'+esc(md.note||'')+'">', true)+
      '<p class="err" id="serr" role="alert"></p><div class="m-a"><button class="btn ghost" data-act="close"'+(md.busy?' disabled':'')+'>'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="sendsub"'+(md.busy?' disabled aria-busy="true"':'')+'>'+esc(md.busy?L('Uploading {i} of {n}',{i:md.busy.i,n:md.busy.n}):L('Send for review'))+'</button></div>';
  }
  if(md.kind==='task'){
    var edit=!!md.id, cands=crew().slice().sort(function(a,b){ return (a.id===S.me?-1:b.id===S.me?1:0) || active(a.id)-active(b.id); });
    if(isMgr()) cands=cands.concat(S.people.filter(function(p){return p.role==='pm';}));
    if(md.team==null) md.team=md.who?[md.who]:(edit||isPM()?[]:[S.me]);
    md.team=md.team.filter(Boolean); var team=md.team, hasVideo=team.some(function(id){ return person(id).role==='video'; });
    var pmsR=S.people.filter(function(p){ return p.role==='pm'; }), defRev=person(md.project?project(md.project).pm:client(md.clientId).pm);
    var dueOpts=[[1,L('Tomorrow')],[nextFriday(),L('Friday')],[7,L('Next week')],[14,L('In 2 weeks')]];
    var dueOff=md.due!=null?days(md.due):null, dueHit=dueOpts.findIndex(function(o){ return o[0]===dueOff; });
    body='<h2>'+esc(L(edit?'Edit task':'New task'))+'</h2>'+
      (md.many&&!edit?field(L('Tasks, one per line'), '<textarea class="input" id="tml" placeholder="'+esc(L('e.g. Poster 1: New Year sale'))+'" style="min-height:120px">'+esc(md.lines||'')+'</textarea>')+'<button class="lnk" data-act="tmany" style="align-self:flex-start">'+esc(L('Back to one task'))+'</button>'
        :field(L('What needs doing?'), '<input class="input" id="tt" placeholder="'+esc(L('e.g. Logo directions'))+'" value="'+esc(md.title||'')+'">')+(edit?'':'<button class="lnk" data-act="tmany" style="align-self:flex-start">'+esc(L('+ Add several at once'))+'</button>'))+
      field(L('Who? You can pick several.'), '<div class="chips">'+cands.map(function(p){ return '<button class="pick" data-act="twho" data-id="'+esc(p.id)+'" aria-pressed="'+(team.indexOf(p.id)>=0)+'">'+av(p)+esc(p.id===S.me?L('Me'):p.name)+(awayUntil(p.id)?' <small class="away-s">'+esc(L('on leave until {d}',{d:md2(awayUntil(p.id))}))+'</small>':p.role!=='pm'?' <small>'+esc(L('{n} active',{n:active(p.id)}))+'</small>':'')+'</button>'; }).join('')+'</div>'+(team.length?'':'<p class="muted s13" style="margin:2px 0 0">'+esc(L('Nobody picked: it waits in "Nobody yet" on the board.'))+'</p>'))+
      field(L('By when?'), '<div class="chips">'+dueOpts.map(function(o,oi){ return '<button class="pick" data-act="tdue" data-o="'+o[0]+'" aria-pressed="'+(dueHit===oi)+'">'+esc(o[1])+'</button>'; }).join('')+'<label class="pick datepick'+(dueOff!=null&&!dueOpts.some(function(o){return o[0]===dueOff;})?' on':'')+'">'+ICON.cal+'<input type="date" id="tdate" value="'+esc(md.due||'')+'" aria-label="'+esc(L('Other date'))+'"></label></div>')+
      '<div class="two-f">'+field(L('Client'), '<select class="input" id="tc">'+clientOpts(md.clientId, !md.clientId, {add:canCreateClient()})+'</select>'+(md.clientId==='+'?'<input class="input" id="tcn" placeholder="'+esc(L('New client name'))+'" value="'+esc(md.newClient||'')+'" style="margin-top:8px">':''))+
        field(L('Project'), '<select class="input" id="tp"'+(md.clientId&&md.clientId!=='+'?'':' disabled')+'>'+projOpts(md.clientId, md.project)+'</select>', true)+'</div>'+
      (md.more||md.reviewer||md.brief?(pmsR.length?field(L('Who reviews it?'), '<select class="input" id="trv"><option value="">'+esc(defRev.id?L('Project PM: {name}',{name:defRev.name}):L('Project PM'))+'</option>'+pmsR.map(function(p){ return '<option value="'+esc(p.id)+'"'+(p.id===md.reviewer?' selected':'')+'>'+esc(p.name)+'</option>'; }).join('')+'</select>', true):'')
        :'<p class="muted s13 form-sum">'+esc(L('Reviewed by {name}',{name:(person(md.reviewer).id?person(md.reviewer):defRev).name||L('the project PM')}))+'</p>')+
      (hasVideo?'<label class="fixrow"><input type="checkbox" id="tshoot"'+(md.shootOn?' checked':'')+'><span>'+esc(L('It is a shoot'))+'</span></label>'+(md.shootOn?'<input class="input" id="tshootp" placeholder="'+esc(L('Where is the shoot?'))+'" value="'+esc(md.shoot||'')+'">':''):'')+
      (md.more||md.brief?field(L('Brief'), '<textarea class="input" id="tb" placeholder="'+esc(L('What, for whom, must-haves, reference links'))+'" style="min-height:80px">'+esc(md.brief||'')+'</textarea>', true):'<button class="lnk" data-act="more" style="align-self:flex-start">'+esc(L('More options: reviewer, brief, references'))+'</button>')+
      '<p class="err" id="terr" role="alert"></p><div class="m-a">'+(edit&&canDeleteTask(task(md.id))?'<button class="btn ghost" data-act="rmtask" style="margin-right:auto">'+esc(L('Delete'))+'</button>':'')+'<button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="savetask">'+esc(L(edit?'Save':'Create'))+'</button></div>';
  }
  if(md.kind==='jobs'){
    var jl=jobsFor(md.q), jt={approved:'Approved this week', back:'Sent back this week', review:'In review', late:'Running late'}[md.q];
    body='<h2>'+esc(L(jt))+' · '+jl.length+'</h2>'+(jl.length?'<div class="jgrid sm">'+jl.slice(0,60).map(function(t){ return jobCard(t,{mini:true, act:'showtask'}); }).join('')+'</div>':'<p class="muted">'+esc(L('Nothing here right now.'))+'</p>')+'<div class="m-a"><button class="btn" data-act="close">'+esc(L('Close'))+'</button></div>';
  }
  if(md.kind==='unsent'){
    body='<h2>'+esc(L('Your note is not added yet'))+'</h2><p class="muted" style="margin:-6px 0 0">«'+esc(S.ct||'')+'»</p><p style="margin:0">'+esc(L('Approving closes the job, so nobody would see this note.'))+'</p><div class="m-a"><button class="btn ghost" data-act="approveanyway">'+esc(L('Approve without the note'))+'</button><button class="btn primary xl" data-act="addnote">'+esc(L('Add the note, do not approve yet'))+'</button></div>';
  }
  if(md.kind==='leave'){
    var lp=person(md.id), lj=openJobsOf(md.id), lo=S.projects.filter(function(p){ return p.pm===md.id && !p.archived; }).length+S.clients.filter(function(c){ return c.pm===md.id && !c.archived; }).length;
    var opt=function(list,sel){ return list.filter(function(p){ return p.id!==md.id; }).map(function(p){ return '<option value="'+esc(p.id)+'"'+(p.id===sel?' selected':'')+'>'+esc(p.name)+'</option>'; }).join(''); };
    body='<h2>'+esc(L('{name} is leaving the team',{name:lp.name}))+'</h2>'+
      (lj.length?field(L('Who takes over the {n} open jobs?',{n:lj.length}), '<select class="input" id="lvw"><option value="">'+esc(L('Nobody yet, decide on the board'))+'</option>'+opt(crew().concat(S.people.filter(function(p){ return p.role==='pm'; })), md.to)+'</select>'):'')+
      (lo?field(L('Who becomes PM of their {n} clients and projects?',{n:lo}), '<select class="input" id="lvp">'+opt(S.people.filter(function(p){ return p.role==='pm'; }), md.pm)+'</select>'):'')+
      '<p class="muted s13" style="margin:0">'+esc(L('Finished work and history stay. You can undo this right after.'))+'</p><div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="saveleave">'+esc(L('Remove from the team'))+'</button></div>';
  }
  if(md.kind==='event'){
    var sel=md.date||iso(TODAY), whoSel=md.who||'all';
    body='<h2>'+esc(L(md.id?'Edit':'Add to planner'))+'</h2>'+
      field(L('What'), '<input class="input" id="et" placeholder="'+esc(L('e.g. Client meeting'))+'" value="'+esc(md.title||'')+'">')+
      field(L('Kind'), '<div class="chips">'+Object.keys(KINDS).filter(function(k){return k!=='shoot';}).map(function(k){ return '<button class="pick" data-act="ekind" data-k="'+k+'" aria-pressed="'+((md.k||'meeting')===k)+'"><i class="kdot" style="background:'+KINDS[k].color+'"></i>'+esc(L(KINDS[k].label))+'</button>'; }).join('')+'</div>')+
      '<div class="two-f">'+field(L('Day'), '<input class="input" id="edate" type="date" value="'+esc(sel)+'">')+field(L('Until'), '<input class="input" id="euntil" type="date" min="'+esc(sel)+'" value="'+esc(md.until||'')+'">', true)+'</div>'+
      '<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="width:150px">'+field(L('Time'), '<input class="input" id="eh" type="time" value="'+esc(md.time||'')+'">', true)+'</div><div style="flex:1;min-width:180px">'+field(L('Place'), '<input class="input" id="ep" placeholder="'+esc(L('Office, client, studio'))+'" value="'+esc(md.place||'')+'">', true)+'</div></div>'+
      field(L('Who'), '<div class="chips"><button class="pick" data-act="ewho" data-id="all" aria-pressed="'+(whoSel==='all')+'">'+esc(L('Everyone'))+'</button>'+S.people.map(function(p){ return '<button class="pick" data-act="ewho" data-id="'+esc(p.id)+'" aria-pressed="'+(whoSel!=='all'&&whoSel.indexOf(p.id)>=0)+'">'+av(p)+esc(p.name)+'</button>'; }).join('')+'</div>')+
      '<p class="err" id="eerr" role="alert"></p><div class="m-a">'+(md.id?'<button class="btn ghost" data-act="rmevent" style="margin-right:auto">'+esc(L('Delete'))+'</button>':'')+'<button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="saveevent">'+esc(L('Save'))+'</button></div>';
  }
  if(md.kind==='proj'){
    var pms=S.people.filter(function(p){return p.role==='pm';}), pmSel=md.pm||(isPM()?S.me:(pms[0]||{}).id), ty=md.type||'custom';
    var tp=TEMPLATES[ty]||TEMPLATES.custom, n=tp.tasks.length;
    var preview = md.id ? '' : (ty==='social' ? L('Creates weekly posts and a weekly reel, every {every}.',{every:L((md.every||'week')==='month'?'month':'week')}) : n ? L('Creates {n} steps up to the deadline, with nobody on them yet. You choose who does each.',{n:n}) : L('Starts empty. Add tasks yourself.'));
    body='<h2>'+esc(L(md.id?'Edit project':'New project'))+'</h2>'+
      (md.id?'':field(L('What kind of work?'), '<div class="chips">'+Object.keys(TEMPLATES).map(function(k){ return '<button class="pick" data-act="ptype" data-k="'+k+'" aria-pressed="'+(ty===k)+'">'+esc(L(TEMPLATES[k].label))+'</button>'; }).join('')+'</div>'+(preview?'<p class="muted s13" style="margin:2px 0 0">'+esc(preview)+'</p>':'')))+
      (md.id?field(L('Repeat'), '<div class="chips">'+[['none','Does not repeat'],['week','Every week'],['month','Every month']].map(function(o){ return '<button class="pick" data-act="pevery" data-k="'+o[0]+'" aria-pressed="'+((md.every||'none')===o[0])+'">'+esc(L(o[1]))+'</button>'; }).join('')+'</div>'+
        ((md.every||'none')==='none'?'':'<div class="ritems">'+(md.ritems||[]).map(function(it,i){ return '<div class="linkrow"><input class="input sm" data-ri="'+i+'" value="'+esc(it[0])+'" placeholder="'+esc(L('e.g. Weekly posts'))+'" aria-label="'+esc(L('Job'))+' '+(i+1)+'"><select class="input sm" data-rr="'+i+'" aria-label="'+esc(L('Role'))+'"><option value="designer"'+(it[1]==='designer'?' selected':'')+'>'+esc(L('Graphic designer'))+'</option><option value="video"'+(it[1]==='video'?' selected':'')+'>'+esc(L('Videographer'))+'</option></select><button class="icon-btn sm" data-act="rmri" data-i="'+i+'" aria-label="'+esc(L('Remove'))+'">'+ICON.x+'</button></div>'; }).join('')+'<button class="lnk" data-act="addri" style="align-self:flex-start">'+esc(L('+ Add a repeating job'))+'</button></div>')):'')+
      (ty==='social'&&!md.id?field(L('Repeat'), '<div class="chips">'+[['week','Every week'],['month','Every month']].map(function(o){ return '<button class="pick" data-act="pevery" data-k="'+o[0]+'" aria-pressed="'+((md.every||'week')===o[0])+'">'+esc(L(o[1]))+'</button>'; }).join('')+'</div>'):'')+
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">'+field(L('Client'), '<select class="input" id="pcs">'+clientOpts(md.clientId, !md.clientId, {add:canCreateClient()})+'</select>'+(md.clientId==='+'?'<input class="input" id="pc" placeholder="'+esc(L('Client or brand'))+'" value="'+esc(md.client||'')+'" style="margin-top:8px">':''))+field(L('Project'), '<input class="input" id="pn" placeholder="'+esc(L('e.g. Brand identity'))+'" value="'+esc(md.name||'')+'">', true)+'</div>'+
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">'+field(L('Final deadline'), '<input class="input" id="pdl" type="date" value="'+esc(md.deadline||'')+'">', ty==='social')+field(L('Client contact'), '<input class="input" id="pct" placeholder="'+esc(L('Name and phone'))+'" value="'+esc(md.contact||'')+'">', true)+'</div>'+
      field('PM', '<div class="chips">'+pms.map(function(p){ return '<button class="pick" data-act="ppm" data-id="'+esc(p.id)+'" aria-pressed="'+(p.id===pmSel)+'">'+av(p)+esc(p.name)+'</button>'; }).join('')+'</div>')+
      field(L('Brief'), '<textarea class="input" id="pbr" placeholder="'+esc(L('What the client wants, for whom, must-haves, references'))+'" style="min-height:84px">'+esc(md.brief||'')+'</textarea>', true)+
      field(L('Drive folder'), '<input class="input" id="pd" placeholder="'+esc(L('Paste the Drive folder link'))+'" value="'+esc(md.drive||'')+'" inputmode="url">', true)+
      '<p class="err" id="perr2" role="alert"></p><div class="m-a">'+(md.id?'<button class="btn ghost" data-act="rmproj" style="margin-right:auto">'+esc(L('Delete project'))+'</button><button class="btn ghost" data-act="archive">'+esc(L(project(md.id).archived?'Restore from archive':'Archive'))+'</button>':'')+'<button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="saveproj">'+esc(L(md.id?'Save':'Create'))+'</button></div>';
  }
  if(md.kind==='client'){
    var cpms=S.people.filter(function(p){return p.role==='pm';}), cpm=md.pm?md.pm:(isPM()?S.me:(cpms[0]||{}).id), cn=md.id?clientProjects(md.id).length+clientTasks(md.id).length:0;
    body='<h2>'+esc(L(md.id?'Edit client':'New client'))+'</h2>'+
      field(L('Client'), '<input class="input" id="cn" placeholder="'+esc(L('Client or brand'))+'" value="'+esc(md.name||'')+'">')+
      field('PM', '<div class="chips">'+cpms.map(function(p){ return '<button class="pick" data-act="cpm" data-id="'+esc(p.id)+'" aria-pressed="'+(p.id===cpm)+'">'+av(p)+esc(p.name)+'</button>'; }).join('')+'</div>')+
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">'+field(L('Client contact'), '<input class="input" id="cct" placeholder="'+esc(L('Name and phone'))+'" value="'+esc(md.contact||'')+'">', true)+field(L('Drive folder'), '<input class="input" id="cd" placeholder="'+esc(L('Paste the Drive folder link'))+'" value="'+esc(md.drive||'')+'" inputmode="url">', true)+'</div>'+
      field(L('Notes'), '<textarea class="input" id="cno" placeholder="'+esc(L('What to know about this client'))+'" style="min-height:70px">'+esc(md.notes||'')+'</textarea>', true)+
      '<p class="err" id="cerr" role="alert"></p><div class="m-a">'+(md.id?'<button class="btn ghost" data-act="rmclient" style="margin-right:auto"'+(cn?' title="'+esc(L('Move or delete its projects and tasks first.'))+'"':'')+'>'+esc(L('Delete client'))+'</button><button class="btn ghost" data-act="archclient">'+esc(L(client(md.id).archived?'Restore from archive':'Archive'))+'</button>':'')+'<button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="saveclient">'+esc(L(md.id?'Save':'Create'))+'</button></div>';
  }
  if(md.kind==='pin'){ body=pinBody(md); }
  if(md.kind==='login'){ body=loginBody(md); }
  if(md.kind==='mypass'){ body='<h2>'+esc(L('Change my password'))+'</h2><form data-form="newpass" class="lg">'+passFields()+'<p class="err" id="lerr" role="alert"></p><div class="m-a"><button type="button" class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" type="submit">'+esc(L('Save'))+'</button></div></form>'; }
  if(md.kind==='setpin'){ var sp=person(md.id);
    body='<h2>'+esc(L('Temporary PIN for {name}',{name:sp.name}))+'</h2><p class="muted s13" style="margin:-8px 0 0">'+esc(L('Tell {name} this PIN. The first time they use it, they choose their own.',{name:sp.name}))+'</p>'+
      field('PIN', '<input class="input" id="spin" inputmode="numeric" maxlength="4" pattern="[0-9]*" autocomplete="off" style="width:160px;font-size:24px;letter-spacing:.4em;font-weight:800">')+
      '<p class="err" id="sperr" role="alert"></p><div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="savesetpin">'+esc(L('Save'))+'</button></div>'; }
  if(md.kind.charAt(0)==='f' && md.kind!=='fx'){ var fb=finModal(md); if(fb) body=fb; }
  if(md.kind==='thread'){
    var tt=task(md.id), th=tt.thread||[], other=isPM()?person(tt.who):pmOf(tt);
    body='<h2>'+esc(L('Questions'))+'</h2><p class="muted s13" style="margin:-10px 0 0">'+esc(tt.title)+' · '+esc(taskProj(tt).client)+'</p>'+
      '<div class="thread">'+(th.length?th.map(function(m){ var mine=m.by===S.me; return '<div class="msg'+(mine?' mine':'')+'">'+(mine?'':av(person(m.by)))+'<div><div class="bubble">'+esc(m.text)+'</div><span class="muted s13">'+esc(person(m.by).name+asNote(m))+' · '+esc(short(String(m.at||'').slice(0,10)))+'</span></div></div>'; }).join(''):'<p class="muted" style="text-align:center;margin:12px 0">'+esc(L('No questions yet. Ask {name} anything about this task.',{name:other.name}))+'</p>')+'</div>'+
      (S.readonly?'':'<div class="field"><label class="sr" for="qx">'+esc(L('Your question'))+'</label><textarea class="input" id="qx" placeholder="'+esc(L('Write to {name}',{name:other.name}))+'" style="min-height:70px"></textarea></div>')+
      '<p class="err" id="qerr" role="alert"></p><div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Close'))+'</button>'+(S.readonly?'':'<button class="btn primary" data-act="sendq">'+esc(L('Send'))+'</button>')+'</div>';
  }
  if(md.kind==='deliver'){
    var dp=project(md.id);
    body='<h2>'+esc(L('Deliver to client'))+'</h2><p class="muted" style="margin:-8px 0 0">'+esc(dp.client)+(dp.name?' · '+esc(dp.name):'')+'</p>'+
      field(L('Final files'), '<input class="input" id="dl" placeholder="'+esc(L('Paste the Drive folder with the final files'))+'" value="'+esc(dp.drive||'')+'" inputmode="url">')+
      '<p class="err" id="derr" role="alert"></p><div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="savedeliver">'+ICON.check+esc(L('Mark as delivered'))+'</button></div>';
  }
  if(md.kind==='keys'){
    var K=[['Ctrl/⌘ K','Search or jump to'],['1-4','Switch workspace'],['N','New'],['↵','Open the selection'],['E','Edit the selection'],['Space','Open the work full size'],['↑ ↓','Move the selection'],['Shift / Ctrl + click','Select'],['Ctrl/⌘ A','Select all'],['[ ]','Previous or next period'],['Ctrl/⌘ Z','Undo'],['Esc','Clear the selection'],['?','Keyboard shortcuts'],['A · S · M','Approve, send back, mark (viewer)'],['J · K · L','Back 5s, play or pause, forward 5s (video)'],['← →','Versions'],['1-9','Pick a person']];
    body='<h2>'+esc(L('Keyboard shortcuts'))+'</h2><div class="keys">'+K.map(function(k){ return '<div><span>'+esc(L(k[1]))+'</span><kbd>'+esc(k[0])+'</kbd></div>'; }).join('')+'</div><div class="m-a"><button class="btn" data-act="close">'+esc(L('Close'))+'</button></div>';
  }
  if(md.kind==='join'){
    body='<h2>'+esc(L('Join the team'))+'</h2>'+field(L('Your name'), '<input class="input" id="jn" value="'+esc(md.name||'')+'">')+
      field(L('What do you do?'), '<div class="chips">'+['designer','video','pm'].map(function(r){ return '<button class="pick" data-act="jrole" data-r="'+r+'" aria-pressed="'+((md.role||'designer')===r)+'">'+esc(L(ROLES[r]))+'</button>'; }).join('')+'</div>')+
      '<p class="err" id="jerr" role="alert"></p><div class="m-a"><button class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" data-act="savejoin">'+esc(L('Join the team'))+'</button></div>';
  }
  if(md.kind==='announce'){
    body='<h2>'+esc(L('Announce'))+'</h2><form data-form="ann" class="annform"><label class="sr" for="at">'+esc(L('Title'))+'</label><input class="input" id="at" placeholder="'+esc(L('Title, e.g. Office closed Friday'))+'" value="'+esc(md.title||'')+'"><label class="sr" for="ax">'+esc(L('Message'))+'</label><textarea class="input" id="ax" placeholder="'+esc(L('Message. Everyone sees it at the top of their page until they tap Got it.'))+'">'+esc(md.text||'')+'</textarea>'+
      field(L('Who sees it'), '<div class="chips" role="group" aria-label="'+esc(L('Who sees it'))+'">'+[['all','Everyone'],['designer','Designers'],['video','Video team']].map(function(o){ return '<button type="button" class="pick" data-act="aud" data-a="'+o[0]+'" aria-pressed="'+(S.aud===o[0])+'">'+esc(L(o[1]))+'</button>'; }).join('')+'</div>')+
      '<p class="err" id="aerr" role="alert"></p><div class="m-a"><button type="button" class="btn ghost" data-act="close">'+esc(L('Cancel'))+'</button><button class="btn primary xl" type="submit">'+ICON.mega+esc(L('Announce'))+'</button></div></form>';
  }
  if(md.kind==='history'){
    body='<h2>'+esc(L('Changes in this session'))+'</h2>'+(S.hist.length?'<div class="hist">'+S.hist.map(function(h,i){ return '<div class="hist-r'+(h.done?' done':'')+'"><span class="hist-t">'+esc(('0'+h.at.getHours()).slice(-2)+':'+('0'+h.at.getMinutes()).slice(-2))+'</span><span class="hist-m">'+esc(h.m)+'</span>'+(h.undo&&!h.done?'<button class="btn sm ghost" data-act="histundo" data-i="'+i+'">'+esc(L('Undo'))+'</button>':h.done?'<span class="muted s13">'+esc(L('Undone'))+'</span>':'')+'</div>'; }).join('')+'</div>':'<p class="muted">'+esc(L('No changes yet in this session.'))+'</p>')+'<div class="m-a"><button class="btn" data-act="close">'+esc(L('Close'))+'</button></div>';
  }
  if(md._restored) body=body.replace('</h2>','</h2><p class="draft-n"><span>'+esc(L('Your draft is back.'))+'</span><button class="lnk" data-act="draftdrop">'+esc(L('Start over'))+'</button></p>');
  morph(m,'<div class="modal glass" role="dialog" aria-modal="true" tabindex="-1">'+body+'</div>');
}
// Keep what's typed when a modal re-renders
function keep(){
  var md=S.modal; if(!md) return;
  if(md.kind==='ftx'||md.kind==='fdeal'||md.kind==='fstaff'){ keepFin(); return; }
  var g=function(id){ var e=document.getElementById(id); return e?e.value:undefined; };
  if(md.kind==='submit'){ var yl=g('ytl'); if(yl!=null) md.yt=yl; if(md.other) md.links=Array.prototype.map.call(document.querySelectorAll('[data-link]'),function(e){return e.value;}); md.note=g('sn'); md.fixes={}; Array.prototype.forEach.call(document.querySelectorAll('[data-fix]'),function(e){ if(e.checked) md.fixes[e.dataset.fix]=true; }); }
  if(md.kind==='task'){ if(g('tt')!=null) md.title=g('tt'); if(g('tml')!=null) md.lines=g('tml'); if(g('trv')!=null) md.reviewer=g('trv'); if(g('tc')!=null) md.clientId=g('tc'); if(g('tp')!=null) md.project=g('tp'); if(g('tcn')!=null) md.newClient=g('tcn'); if(md.project && project(md.project).clientId!==md.clientId) md.project=''; if(g('tb')!=null) md.brief=g('tb'); if(g('tshootp')!=null) md.shoot=g('tshootp'); var sh=$('#tshoot'); if(sh) md.shootOn=sh.checked; }
  if(md.kind==='event'){ md.title=g('et'); md.time=g('eh'); md.place=g('ep'); if(g('edate')) md.date=g('edate'); if(g('euntil')!=null) md.until=g('euntil'); }
  if(md.kind==='proj'){ if(g('pcs')!=null) md.clientId=g('pcs'); md.client=g('pc'); md.name=g('pn'); md.drive=g('pd'); md.deadline=g('pdl'); md.contact=g('pct'); md.brief=g('pbr'); Array.prototype.forEach.call(document.querySelectorAll('[data-ri]'),function(e){ var it=(md.ritems||[])[+e.dataset.ri]; if(it) it[0]=e.value; }); Array.prototype.forEach.call(document.querySelectorAll('[data-rr]'),function(e){ var it=(md.ritems||[])[+e.dataset.rr]; if(it) it[1]=e.value; }); }
  if(md.kind==='announce'){ if(g('at')!=null) md.title=g('at'); if(g('ax')!=null) md.text=g('ax'); }
  if(md.kind==='leave'){ if(g('lvw')!=null) md.to=g('lvw'); if(g('lvp')!=null) md.pm=g('lvp'); }
  if(md.kind==='keys'){
    var K=[['Ctrl/⌘ K','Search or jump to'],['1-4','Switch workspace'],['N','New'],['↵','Open the selection'],['E','Edit the selection'],['Space','Open the work full size'],['↑ ↓','Move the selection'],['Shift / Ctrl + click','Select'],['Ctrl/⌘ A','Select all'],['[ ]','Previous or next period'],['Ctrl/⌘ Z','Undo'],['Esc','Clear the selection'],['?','Keyboard shortcuts'],['A · S · M','Approve, send back, mark (viewer)'],['J · K · L','Back 5s, play or pause, forward 5s (video)'],['← →','Versions'],['1-9','Pick a person']];
    body='<h2>'+esc(L('Keyboard shortcuts'))+'</h2><div class="keys">'+K.map(function(k){ return '<div><span>'+esc(L(k[1]))+'</span><kbd>'+esc(k[0])+'</kbd></div>'; }).join('')+'</div><div class="m-a"><button class="btn" data-act="close">'+esc(L('Close'))+'</button></div>';
  }
  if(md.kind==='join'){ md.name=g('jn'); }
  if(md.kind==='client'){ md.name=g('cn'); md.contact=g('cct'); md.drive=g('cd'); md.notes=g('cno'); }
}
// Closing a form with Esc or a click outside keeps what was typed; the next time the same form opens, it is back.
// The Cancel button throws it away. Drafts live in this tab only.
S.drafts={};
function draftKey(m){ return /^(submit|task|proj|client|event|announce)$/.test(m.kind)?S.me+'|'+m.kind+'|'+(m.id||'new'):''; }
function draftSnap(md){ var o={}; Object.keys(md).sort().forEach(function(k){ var v=md[k]; if(k.charAt(0)==='_'||k==='busy'||k==='over'||k==='imgs'||k==='more'||k==='simOk'||v==null||v===''||v===false||(Array.isArray(v)&&!v.filter(Boolean).length)||(typeof v==='object'&&!Object.keys(v).length)) return; o[k]=v; }); o._n=(md.imgs||[]).length; return JSON.stringify(o); }
function openModal(m){
  var dk=draftKey(m), dr=dk&&S.drafts[dk], fresh=Object.assign({},m);
  if(dr){
    delete S.drafts[dk]; Object.assign(m, dr);
    // opened from a person, client or project: that choice wins over the draft's
    if(!m.id){ if(fresh.who){ m.team=[fresh.who]; } if(fresh.project||fresh.clientId){ m.project=fresh.project||''; m.clientId=fresh.clientId; } }
    m._restored=true; m._fresh=fresh;
  }
  S.modal=m; S.menu=false; S.fab=false; render();
  setTimeout(function(){
    if(S.modal!==m) return; if(dk){ keep(); m._base=draftSnap(m); }
    var f=document.querySelector('#modal input:not([type=checkbox]):not([type=date]), #modal textarea'); if(f && !f.value) f.focus(); },30);
}
function closeModal(byAccident){
  var md=S.modal, dk=md&&draftKey(md);
  if(byAccident && dk && !md.busy){
    keep();
    if(md._restored || (md._base && draftSnap(md)!==md._base)){ var dr={}; Object.keys(md).forEach(function(k){ if(k.charAt(0)!=='_' && k!=='busy' && k!=='over') dr[k]=md[k]; }); S.drafts[dk]=dr; _toast(L('Draft kept. Open the same form to continue.')); }
  }
  S.modal=null; S.dirty=false; render();
}

// ================= Actions =================
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function transition(fn){ if(document.startViewTransition && !RM){ document.startViewTransition(fn); } else fn(); }
function go(v){ if(v==='settings') loadLogins(); transition(function(){ S.view=v; S.modal=null; S.pending=null; S.marking=false; S.compare=false; S.menu=false; render(); window.scrollTo({top:0}); }); }
function pushGo(v){ S.trail.push(S.view); go(v); }
function setSeen(a){ a.seen=a.seen||{}; a.seen[S.me]=true; setPath('ann', a, ['seen',S.me], true); }
var DOWN_ON=''; document.addEventListener('pointerdown', function(e){ DOWN_ON=e.target.id||''; }, true);
document.addEventListener('click', function(e){
  if(S.menu && !e.target.closest('.menu-w')){ S.menu=false; render(); }
  if(S.fab && !e.target.closest('.fab-w') && !e.target.closest('.fab-scrim')){ S.fab=false; }
  if(S.fab && e.target.closest('.fab-item')){ S.fab=false; }
  var stage=e.target.closest('.stage.can');
  if(stage && !e.target.closest('.pin')){
    var r=stage.getBoundingClientRect(), im=stage.querySelector('img'); if(im) r=im.getBoundingClientRect();
    S.pending={file:+stage.dataset.stage, x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)), y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};
    render(); var ta=$('#ct'); if(ta) ta.focus({preventScroll:true}); return;
  }
  var pi=e.target.closest('[data-pi]'); if(pi){ runPal(+pi.dataset.pi); return; }
  if(e.target.hasAttribute&&e.target.hasAttribute('data-palov')){ S.palette=null; renderPalette(); return; }
  var b=e.target.closest('[data-act]');
  // only a press that began outside closes the form (not a text selection that ended there)
  if(!b){ if(e.target.id==='modal' && DOWN_ON==='modal') closeModal(true); return; }
  if(b.disabled) return;
  var a=b.dataset.act, id=b.dataset.id, t=id?task(id):null;
  if(a.charAt(0)==='f' && finAction(a,b,id)) return;
  if(a==='finaccess'){ var fp=person(id); if(fp.admin&&!isAdmin()) return; fp.finance=!fp.finance; persist('people',fp); render(); return; }
  // sign in
  if(a==='loginkind'){ S.oldLogin=!S.oldLogin; render(); return; }
  if(a==='signout'){ S.menu=false; signOut(); return; }
  if(a==='mypass'){ openModal({kind:'mypass'}); return; }
  if(a==='newlogin'||a==='relogin'){ if(!runsLogins()) return; openModal({kind:'login', id:id, reset:a==='relogin', email:(loginOf(id)||{}).email||''}); return; }
  if(a==='makelogin'){ makeLogin(); return; }
  if(a==='loginsagain'){ S.logins=null; render(); loadLogins(); return; }
  if(a==='copylogin'){ var lc=S.modal.done, ltx=location.origin+'\n'+lc.email+'\n'+lc.password; (navigator.clipboard?navigator.clipboard.writeText(ltx):Promise.reject()).then(function(){ _toast(L('Copied')); }).catch(function(){ _toast(L('Could not copy. Select the text instead.')); }); return; }
  if(a==='pick'){ S.palette=null; if(!mayOpen(id)) return; if(needsPin(id)){ openModal({kind:'pin', id:id}); focusPin(); return; } enterAs(id); return; }
  if(a==='adminlock'){ setAdmin(null); render(); toast(L('Super admin locked. Every account needs its own PIN again.')); return; }
  if(a==='switch'){ if(S.acct && !S.acct.admin) return; lockFinance(); if(S.hosted){ S.remember=null; try{ localStorage.removeItem('bo.me'); }catch(x){} } S.me=null; S.menu=false; S.view=null; S.modal=null; S.trail=[]; S.pending=null; S.marking=false; S.compare=false; render(); window.scrollTo({top:0}); return; }
  if(a==='join'){ openModal({kind:'join'}); return; }
  if(a==='jrole'){ keep(); S.modal.role=b.dataset.r; renderModal(); return; }
  if(a==='savejoin'){ keep(); var nm=(S.modal.name||'').trim(); if(!nm){ $('#jerr').textContent=L('Write a name.'); return; }
    var np=add('people',{id:newId('p'), name:nm, role:S.modal.role||'designer', color:COLORS[S.people.length%COLORS.length]}); S.me=np.id; S.modal=null; S.view=home(); render(); return; }
  // palette and shortcuts
  if(a==='palette'){ openPalette(); return; }
  if(a==='fab'){ S.fab=!S.fab; render(); return; }
  if(a==='keys'){ openModal({kind:'keys'}); return; }
  if(a==='clearsample'){ var gone=[]; ['projects','tasks','ann','events'].forEach(function(c){ S[c].filter(function(x){return x.sample;}).forEach(function(x){ gone.push([c,x]); destroy(c,x.id); }); }); render(); toast(L('Sample data cleared'), function(){ gone.forEach(function(g){ add(g[0],g[1]); }); }); return; }
  // shell
  if(a==='menu'){ S.menu=!S.menu; render(); return; }
  if(a==='lang'){ LANG=b.dataset.l; try{ localStorage.setItem('bo.lang',LANG); }catch(x){} document.documentElement.lang=LANG; render(); return; }
  if(a==='theme'){ S.dark=!S.dark; try{ localStorage.setItem('bo.dark',S.dark?'1':'0'); }catch(x){} render(); return; }
  if(a==='go'){ S.trail=[]; go(b.dataset.v); return; }
  if(a==='back'){ go(S.trail.pop()||home()); return; }
  if(a==='openproj'){ openProject(id); return; }
  if(a==='openclient'){ openClient(id); return; }
  if(a==='bgroup'){ S.bGroup=b.dataset.g; render(); return; }
  if(a==='bclear'){ S.bClient=''; S.sel=[]; render(); return; }
  if(a==='bopen'){ S.bGroup=b.dataset.g; S.bClient=''; go('board'); return; }
  if(a==='openreview'){ S.task=id; S.ver=null; pushGo('review'); return; }
  if(a==='close'){ closeModal(); return; }
  if(a==='draftdrop'){ var fr=S.modal._fresh; S.modal=null; openModal(fr); return; }
  if(a==='tile'){ openModal({kind:'jobs', q:b.dataset.q}); return; }
  if(a==='ptog'){ S.pOpen[id]=!(S.pOpen[id]!=null?S.pOpen[id]:S.pFew); render(); return; }
  if(a==='btab'){ var bc=document.querySelector('.bcol[data-p="'+b.dataset.p+'"]'); if(bc) bc.scrollIntoView({behavior:RM?'auto':'smooth', inline:'start', block:'nearest'}); return; }
  // crew flow
  if(a==='stop'){ if(!t||!canStop(t)) return; t.status='todo'; saveFields('tasks',t,['status']); render(); toast(L('Stopped. Back to not started.'), function(){ t.status='doing'; saveFields('tasks',t,['status']); render(); }); return; }
  if(a==='qtop'||a==='qbottom'){ if(!t||!canManage()) return; members(t).forEach(function(pid){ placeInQueue(t,pid,a==='qtop'?0:1e6); }); saveFields('tasks',t,['order']); render(); toast(L('Order saved')); return; }
  if(a==='bmore'){ S.boardMore[b.dataset.p]=!S.boardMore[b.dataset.p]; render(); return; }
  if(a==='brev'){ S.boardRev[b.dataset.p]=!S.boardRev[b.dataset.p]; render(); return; }
  if(a==='start'){ var before=t.status; t.status='doing'; saveFields('tasks',t,['status']); render(); toast(L('Started. Send it when it is ready.'), function(){ t.status=before; saveFields('tasks',t,['status']); }); return; }
  if(a==='insteam'){ var it=task(id), pid=b.dataset.p; if(!canEditTask(it)) return; var tm=members(it), ix=tm.indexOf(pid); if(ix>=0) tm.splice(ix,1); else tm.push(pid);
    var was={who:it.who, team:it.team, parts:it.parts}; setTeam(it,tm); saveFields('tasks',it,['who','team','parts']); logIt('task.assign',{title:it.title, names:whoLabel(it), clientId:taskClientId(it), projectId:it.project||''});
    if(typeof logChange==='function') logChange(L('Task saved'), function(){ it.who=was.who; it.team=was.team; it.parts=was.parts; saveFields('tasks',it,['who','team','parts']); }); render(); return; }
  if(a==='sendqi'){ var qi=$('#iq-'+id), qv=qi?qi.value.trim():'', qtt=task(id); if(!qv||!qtt){ if(qi) qi.focus(); return; } var qmm=stampAs({by:S.me, text:qv, at:new Date().toISOString()}); qtt.thread=(qtt.thread||[]).concat([qmm]); pushItem('tasks',qtt,['thread'],qmm); qi.value=''; render(); setTimeout(function(){ var q2=$('#iq-'+id); if(q2) q2.focus(); },30); return; }
  if(a==='restore'){ if(!canManage()) return; var re=S.trash.filter(function(x){ return x.id===id; })[0]; if(!re) return; var ro=re.obj||{}; restoreTrash(re); logIt('trash.restore',{name:ro.title||ro.name||ro.client, clientId:ro.clientId||(re.col==='clients'?ro.id:''), projectId:re.col==='projects'?ro.id:(ro.project||'')}); render(); toast(L('Restored')); return; }
  if(a==='rmfile'){ var fo=filesOwner(b.dataset.k), fi=+b.dataset.i; if(!fo.obj||!fo.obj.files) return; var ff=fo.obj.files[fi]; if(!ff) return;
    var mayF=canManage() || ff.by===S.me || (fo.col==='tasks' && canEditTask(fo.obj)); if(!mayF) return;
    var fwas=fo.obj.files.slice(); fo.obj.files=fwas.filter(function(x,k){ return k!==fi; }); saveFields(fo.col,fo.obj,['files']); render(); toast(L('File removed'), function(){ fo.obj.files=fwas; saveFields(fo.col,fo.obj,['files']); }); return; }
  if(a==='partdone'){ if(!t||!isMember(t,S.me)||S.readonly) return; var bp=Object.assign({},t.parts||{}), bs=t.status, bv=clone(t.versions||[]);
    t.parts=Object.assign({},t.parts||{}); t.parts[S.me]=true; var lft=partsLeft(t);
    // the last one done: the whole job goes to the reviewer
    if(lft.length) t.status='doing';
    else { t.versions=(t.versions||[]).concat([stampAs({files:[], note:L('Everyone finished their part: {names}',{names:whoLabel(t)}), by:S.me, date:iso(TODAY), comments:[], decision:null, all:true})]); t.status='review'; }
    saveFields('tasks',t,lft.length?['parts','status']:['parts','status','versions']); render();
    toast(lft.length?L('Your part is done. Waiting for {names}.',{names:lft.map(function(id){ return person(id).name; }).join(', ')}):L('Everyone is done. {name} reviews it now.',{name:pmOf(t).name||L('A PM')}), function(){ t.parts=bp; t.status=bs; t.versions=bv; saveFields('tasks',t,['parts','status','versions']); }); return; }
  // ---------- ways back ----------
  // an approved job opens again
  if(a==='reopen'){ if(!t||!canManage()||t.status!=='done') return; var rw={status:t.status, parts:t.parts}; t.status='doing'; t.parts={}; saveFields('tasks',t,['status','parts']); logIt('task.reopen',{title:t.title, clientId:taskClientId(t), projectId:t.project||''}); render(); toast(L('Open again. It is back on the list.'), function(){ t.status=rw.status; t.parts=rw.parts; saveFields('tasks',t,['status','parts']); }); return; }
  // sent the wrong file: take it back before anyone has answered
  if(a==='takeback'){ if(!canTakeBack(t)) return; var tb=clone(t.versions), tp=Object.assign({},t.parts||{}); t.versions=t.versions.slice(0,-1); t.status='doing'; if(last({versions:tb}).all && t.parts) delete t.parts[S.me]; saveFields('tasks',t,['versions','status','parts']); render(); toast(L('Taken back. Send the right one when it is ready.'), function(){ t.versions=tb; t.status='review'; t.parts=tp; saveFields('tasks',t,['versions','status','parts']); }); return; }
  // a PM closes a small job without a review
  if(a==='markdone'){ if(!t||!canManage()||t.status==='done') return; var mw={status:t.status, parts:t.parts}; t.status='done'; t.parts=Object.assign({},t.parts||{}); members(t).forEach(function(x){ t.parts[x]=true; }); saveFields('tasks',t,['status','parts']); logIt('task.done',{title:t.title, clientId:taskClientId(t), projectId:t.project||''}); S.sel=[]; render(); toast(L('Marked as done'), function(){ t.status=mw.status; t.parts=mw.parts; saveFields('tasks',t,['status','parts']); }); return; }
  if(a==='submit'){ openModal({kind:'submit', id:id, links:[], imgs:[], yt:''}); return; }
  if(a==='addlink'){ keep(); S.modal.links.push(''); renderModal(); var ls=document.querySelectorAll('[data-link]'); ls[ls.length-1].focus(); return; }
  if(a==='rmlink'){ keep(); S.modal.links.splice(+b.dataset.i,1); renderModal(); return; }
  if(a==='sendsub'){
    keep(); var md=S.modal, tk=task(md.id); if(md.busy) return;
    var finish=function(files){
      var lv=last(tk); if(changesAsked(tk) && lv) lv.comments.forEach(function(c,ci){ if(md.fixes&&md.fixes[ci]) c.fixed=true; });
      tk.versions.push(stampAs({files:files, note:(md.note||'').trim(), by:S.me, date:iso(TODAY), comments:[], decision:null})); tk.status='review';
      saveFields('tasks',tk,['versions','status']); S.modal=null; S.trail=[]; go(home()); toast(L('Sent. {name} reviews it next.',{name:pmOf(tk).name}));
    };
    if(window.BO_BRIDGE && typeof demoFile==='function'){ finish([demoFile(tk)]); return; }
    collectSubmit(md, function(i,n){ md.busy={i:i,n:n}; if(S.modal===md) renderModal(); }).then(function(files){ md.busy=null; if(S.modal===md) finish(files); }, function(x){
      md.busy=null; if(S.modal!==md) return; renderModal();
      if(x && x.e) console.error(x.e);
      var er=$('#serr'); if(er) er.textContent=x&&x.msg?x.msg:L('Could not upload {name}. Try again.',{name:(x&&x.name)||''});
    });
    return;
  }
  // review
  if(a==='ver'){ S.ver=+b.dataset.i; S.pending=null; S.compare=false; render(); return; }
  if(a==='compare'){ S.compare=!S.compare; S.pending=null; render(); return; }
  if(a==='mark'){ S.marking=!S.marking; render(); return; }
  if(a==='focus'){ var c=$('#'+(b.dataset.cmp==='1'?'pc':'c')+b.dataset.ci); if(c){ c.scrollIntoView({block:'nearest'}); c.classList.add('flash'); setTimeout(function(){c.classList.remove('flash');},900); } return; }
  if(a==='rmnote'){ var tr0=task(S.task), v0=last(tr0); v0.comments.splice(+b.dataset.ci,1); saveFields('tasks',tr0,['versions']); render(); return; }
  if(a==='addnote'){ S.modal=null; render(); addNote(); return; }
  if(a==='approveanyway'){ S.modal=null; S.ct=''; if($('#ct')) $('#ct').value=''; decide('approve'); return; }
  if(a==='approve'||a==='changes'){ decide(a); return; }
  // announcements
  if(a==='allann'){ S.allAnn=true; render(); return; }
  if(a==='gotit'){ var an=S.ann.filter(function(x){return x.id===id;})[0]; if(an) setSeen(an); render(); return; }
  if(a==='announce'){ if(!isMgr()||S.readonly) return; openModal({kind:'announce'}); return; }
  if(a==='aud'){ keep(); S.aud=b.dataset.a; renderModal(); return; }
  if(a==='rmann'){ var gone=S.ann.filter(function(x){return x.id===id;})[0]; destroy('ann',id); render(); toast(L('Announcement deleted'), function(){ add('ann',gone); }); return; }
  // planner
  if(a==='wk'){ var dd=+b.dataset.d; S.wk = dd===0?0:S.wk+dd; render(); return; }
  if(a==='mo'){ var dm=+b.dataset.d; S.mo = dm===0?0:(S.mo||0)+dm; render(); return; }
  if(a==='calview'){ S.calView=b.dataset.v; if(S.calView==='month' && S.mo==null) S.mo=0; render(); return; }
  if(a==='calweek'){ var tgt=fromIso(b.dataset.date), mon=weekDays(0)[0]; S.wk=Math.floor((tgt-mon)/(7*864e5)); S.calView='week'; render(); return; }
  if(a==='newevent'){ openModal({kind:'event', date:b.dataset.date||null}); return; }
  if(a==='editevent'){ var ev=S.events.filter(function(x){return x.id===id;})[0]; openModal({kind:'event', id:ev.id, title:ev.title, k:ev.kind, date:ev.date, until:ev.until||'', time:ev.time, place:ev.place, who:ev.who==='all'?'all':(ev.who||[]).slice()}); return; }
  if(a==='evauto'){ revealTask(id); return; }
  if(a==='ekind'||a==='eday'||a==='ewho'){ keep(); var em=S.modal;
    if(a==='ekind') em.k=b.dataset.k;
    if(a==='eday') em.date=b.dataset.date;
    if(a==='ewho'){ if(id==='all') em.who='all'; else { var w=em.who==='all'||!em.who?[]:em.who.slice(), ix=w.indexOf(id); if(ix>=0) w.splice(ix,1); else w.push(id); em.who=w.length?w:'all'; } }
    renderModal(); return; }
  if(a==='saveevent'){ keep(); var e2=S.modal; if(!e2.title||!e2.title.trim()){ $('#eerr').textContent=L('Write what it is.'); $('#et').focus(); return; }
    var rec={title:e2.title.trim(), kind:e2.k||'meeting', date:e2.date||iso(TODAY), until:(e2.until&&e2.until>(e2.date||'')?e2.until:''), time:e2.time||'', place:(e2.place||'').trim(), who:e2.who||'all'};
    if(e2.id){ var ex=S.events.filter(function(x){return x.id===e2.id;})[0]; Object.assign(ex,rec); persist('events',ex); } else { rec.id=newId('e'); add('events',rec); }
    S.modal=null; render(); toast(L('Saved. The team sees it on their page.')); return; }
  if(a==='rmevent'){ var ge=S.events.filter(function(x){return x.id===S.modal.id;})[0]; destroy('events',ge.id); S.modal=null; render(); toast(L('Removed from the planner'), function(){ add('events',ge); }); return; }
  // tasks
  if(a==='newtask'){ var nd=taskDefaults();
    if(b.dataset.proj){ nd.project=b.dataset.proj; nd.clientId=project(b.dataset.proj).clientId||''; }
    else if(b.dataset.client){ nd.clientId=b.dataset.client; nd.project=''; }
    openModal(nd); return; }
  if(a==='info'){ if(canEditTask(t)) openTask(t); else revealTask(id); return; }
  if(a==='twho'){ keep(); var tm=S.modal.team||[], ti=tm.indexOf(id); if(ti>=0) tm.splice(ti,1); else tm.push(id); S.modal.team=tm; renderModal(); return; }
  if(a==='tmany'){ keep(); S.modal.many=!S.modal.many; if(S.modal.many && S.modal.title) S.modal.lines=S.modal.title; renderModal(); var tf=$(S.modal.many?'#tml':'#tt'); if(tf) tf.focus(); return; }
  if(a==='tdue'){ keep(); S.modal.due=iso(d(+b.dataset.o)); renderModal(); return; }
  if(a==='more'){ keep(); S.modal.more=true; renderModal(); var tb=$('#tb'); if(tb) tb.focus(); return; }
  if(a==='savetask'){
    keep(); var m=S.modal, titles=(m.many&&!m.id)?String(m.lines||'').split('\n').map(function(x){ return x.trim(); }).filter(Boolean):[(m.title||'').trim()].filter(Boolean);
    if(!titles.length){ $('#terr').textContent=L(m.many?'Write at least one task, one per line.':'Write what needs doing.'); var tf0=$(m.many?'#tml':'#tt'); if(tf0) tf0.focus(); return; }
    // a new client typed right here (PMs)
    if(m.clientId==='+'){ var ncn=(m.newClient||'').trim(); if(!ncn){ $('#terr').textContent=L('Write the client name.'); var tcn=$('#tcn'); if(tcn) tcn.focus(); return; }
      var ex=findClientByName(ncn), sim=ex?null:similarClient(ncn);
      if(sim && m.simOk!==ncn){ m.simOk=ncn; $('#terr').textContent=L('This looks like {name}. Pick it from the list, or press Create again to add a new client.',{name:sim.name}); return; }
      m.clientId=(ex||add('clients',{id:newId('c'), name:ncn, color:COLORS[S.clients.length%COLORS.length], pm:isPM()?S.me:(pmIds()[0]||''), created:iso(TODAY)})).id; }
    if(!m.clientId||!client(m.clientId).id){ $('#terr').textContent=L('Choose a client.'); var tc=$('#tc'); if(tc) tc.focus(); return; }
    if(m.project && project(m.project).clientId!==m.clientId) m.project='';
    var team=(m.team||[]).filter(Boolean); if(!team.length && !canManage()) team=[S.me];
    var vid=team.some(function(id){ return person(id).role==='video'; });
    var fields={due:m.due||iso(d(nextFriday())), project:m.project||'', clientId:m.clientId, brief:(m.brief||'').trim(), reviewer:m.reviewer||'', shoot:(vid&&m.shootOn)?((m.shoot||'').trim()||'?'):''};
    var lref={clientId:m.clientId, projectId:m.project||''};
    if(m.id && !canEditTask(task(m.id))){ S.modal=null; render(); return; }
    if(m.id){ var et=task(m.id), before=members(et).join(','); Object.assign(et,fields); et.title=titles[0]; setTeam(et,team); saveFields('tasks',et,Object.keys(fields).concat(['title','who','team','parts']));
      if(before!==members(et).join(',')) logIt('task.assign', Object.assign({title:et.title, names:whoLabel(et)}, lref));
      S.modal=null; render(); toast(L('Task saved')); return; }
    var made=titles.map(function(ttl){ var nt=stampAs(Object.assign({id:newId('t'), title:ttl, status:'todo', by:S.me, created:iso(TODAY), versions:[]}, fields)); setTeam(nt,team); return add('tasks', nt); });
    logIt(made.length>1?'task.addMany':'task.add', Object.assign({title:made[0].title, n:made.length, names:whoLabel(made[0])}, lref));
    S.modal=null; render();
    toast(made.length>1?L('{n} tasks added',{n:made.length}):!team.length?L('Task added. Nobody is on it yet.'):team.length===1&&team[0]===S.me?L('Added to your list'):L('Given to {name}',{name:whoLabel(made[0])})); return;
  }
  if(a==='rmtask'){ var gt=task(S.modal.id); if(!canDeleteTask(gt)) return; var te=trashIt('tasks',gt); logIt('task.delete',{title:gt.title, clientId:taskClientId(gt), projectId:gt.project||''}); S.modal=null; if(S.view==='review'&&S.task===gt.id){ S.trail=[]; S.view=home(); } render(); toast(L('Task moved to the trash'), function(){ restoreTrash(te); }); return; }
  // projects
  if(a==='newproj'){ var npc=b.dataset.client||(S.view==='board'&&client(S.bClient).id?S.bClient:''); if(!canCreate()) return; if(!npc && !S.clients.length) npc='+'; openModal({kind:'proj', clientId:npc}); return; }
  // clients
  if(a==='newclient'){ if(!canCreateClient()) return; openModal({kind:'client'}); return; }
  if(a==='editclient'){ var ec=client(id); openModal({kind:'client', id:ec.id, name:ec.name, pm:ec.pm||'', contact:ec.contact, drive:ec.drive, notes:ec.notes}); return; }
  if(a==='cpm'){ keep(); S.modal.pm=id; renderModal(); return; }
  if(a==='saveclient'){ keep(); if(!canManage()) return; var cm=S.modal, cnm=(cm.name||'').trim(); if(!cnm){ $('#cerr').textContent=L('Write the client name.'); $('#cn').focus(); return; }
    var dup=findClientByName(cnm); if(dup && dup.id!==cm.id){ $('#cerr').textContent=L('{name} is already a client.',{name:dup.name}); return; }
    var csim=similarClient(cnm, cm.id); if(csim && cm.simOk!==cnm){ cm.simOk=cnm; $('#cerr').textContent=L('This looks like {name}. Press Save again if it really is a different client.',{name:csim.name}); return; }
    var cpmId=cm.pm||(isPM()?S.me:(pmIds()[0]||'')); if(!cpmId && pmIds().length){ $('#cerr').textContent=L('Choose a PM for this client.'); return; } cm.pm=cpmId;
    var cf={pm:cm.pm||'', contact:(cm.contact||'').trim(), drive:safeUrl(cm.drive), notes:(cm.notes||'').trim()};
    if(cm.id){ var ecl=client(cm.id); Object.assign(ecl,cf); if(ecl.name!==cnm){ logIt('client.rename',{name:cnm, from:ecl.name, clientId:ecl.id}); renameClient(ecl,cnm); } else persist('clients',ecl); S.modal=null; render(); toast(L('Client saved')); return; }
    var ncl=add('clients', Object.assign({id:newId('c'), name:cnm, color:COLORS[S.clients.length%COLORS.length], created:iso(TODAY)}, cf)); logIt('client.add',{name:cnm, clientId:ncl.id});
    S.modal=null; openClient(ncl.id); toast(L('Client added')); return; }
  if(a==='archclient'){ if(!canManage()) return; var acl=client(S.modal.id); acl.archived=!acl.archived; saveFields('clients',acl,['archived']); logIt(acl.archived?'client.archive':'client.restore',{name:acl.name, clientId:acl.id});
    S.projects.filter(function(p){ return p.clientId===acl.id; }).forEach(function(p){
      if(acl.archived && !p.archived){ p.archived=true; p.archivedWith=acl.id; saveFields('projects',p,['archived','archivedWith']); }
      else if(!acl.archived && p.archivedWith===acl.id){ p.archived=false; delete p.archivedWith; saveFields('projects',p,['archived','archivedWith']); } }); S.modal=null; S.trail=[]; S.bClient=''; S.sel=[]; go('board'); toast(L(acl.archived?'Moved to the archive':'Restored from the archive')); return; }
  if(a==='rmclient'){ var rcl=client(S.modal.id); if(clientProjects(rcl.id).length||clientTasks(rcl.id).length){ $('#cerr').textContent=L('Move or delete its projects and tasks first.'); return; }
    if(!canManage()) return; var ce=trashIt('clients',rcl); logIt('client.delete',{name:rcl.name}); S.modal=null; S.trail=[]; S.bClient=''; S.sel=[]; go('board'); toast(L('Client moved to the trash'), function(){ restoreTrash(ce); }); return; }
  if(a==='editproj'){ var pp=project(id); if(!canEditProj(pp)) return; openModal({kind:'proj', id:pp.id, clientId:pp.clientId||'', client:pp.client, name:pp.name, pm:pp.pm, drive:pp.drive, deadline:pp.deadline, contact:pp.contact, brief:pp.brief, type:pp.type, every:pp.recur?pp.recur.every:'none', ritems:pp.recur?clone(pp.recur.items||[]):[]}); return; }
  if(a==='ptype'){ keep(); S.modal.type=b.dataset.k; renderModal(); return; }
  if(a==='pevery'){ keep(); S.modal.every=b.dataset.k; if(S.modal.id && b.dataset.k!=='none' && !(S.modal.ritems||[]).length) S.modal.ritems=[['','designer']]; renderModal(); return; }
  if(a==='addri'){ keep(); S.modal.ritems.push(['','designer']); renderModal(); var ris=document.querySelectorAll('[data-ri]'); ris[ris.length-1].focus(); return; }
  if(a==='rmri'){ keep(); S.modal.ritems.splice(+b.dataset.i,1); renderModal(); return; }
  if(a==='archive'){ var ap=project(S.modal.id); if(!canEditProj(ap)) return; ap.archived=!ap.archived; saveFields('projects',ap,['archived']); logIt(ap.archived?'project.archive':'project.restore',{name:ap.name||ap.client, clientId:ap.clientId, projectId:ap.id}); S.modal=null; S.trail=[]; S.sel=[]; S.bClient='';
    var hid=S.tasks.filter(function(x){ return x.project===ap.id && x.status!=='done'; }).length; go('board');
    toast(ap.archived&&hid?L('Archived. Its {n} open jobs are off everyone\'s list until you restore it.',{n:hid}):L(ap.archived?'Moved to the archive':'Restored from the archive'), function(){ ap.archived=!ap.archived; saveFields('projects',ap,['archived']); }); return; }
  if(a==='unarchive'){ if(!canManage()) return; var uk=b.dataset.k, uo=uk==='client'?client(id):project(id); uo.archived=false; saveFields(uk==='client'?'clients':'projects',uo,['archived']); logIt(uk+'.restore',{name:uo.name||uo.client, clientId:uk==='client'?id:uo.clientId, projectId:uk==='client'?'':id});
    if(uk==='client') S.projects.forEach(function(p){ if(p.archivedWith===id){ p.archived=false; delete p.archivedWith; saveFields('projects',p,['archived','archivedWith']); } });
    render(); toast(L('Restored from the archive')); return; }
  if(a==='deliver'){ openModal({kind:'deliver', id:id}); return; }
  if(a==='savedeliver'){ var dl=$('#dl').value.trim(); if(dl && !safeUrl(dl)){ $('#derr').textContent=L("That doesn't look like a link."); return; } var dpp=project(S.modal.id); logIt('project.deliver',{name:dpp.name||dpp.client, clientId:dpp.clientId, projectId:dpp.id}); dpp.delivered=stampAs({at:iso(TODAY), by:S.me, link:safeUrl(dl)}); saveFields('projects',dpp,['delivered']); S.modal=null; render(); stamp(L('DELIVERED'), false); toast(L('Delivered. Nice work, team.')); return; }
  if(a==='undeliver'){ var up=project(id), ud=up.delivered; if(!canManage()||!ud) return; up.delivered=null; saveFields('projects',up,['delivered']); render(); toast(L('Not delivered yet'), function(){ up.delivered=ud; saveFields('projects',up,['delivered']); }); return; }
  if(a==='thread'){ openModal({kind:'thread', id:id}); setTimeout(function(){ var th=document.querySelector('.thread'); if(th) th.scrollTop=th.scrollHeight; },40); return; }
  if(a==='sendq'){ var qt=$('#qx').value.trim(); if(!qt){ $('#qx').focus(); return; } var qtk=task(S.modal.id), qm=stampAs({by:S.me, text:qt, at:new Date().toISOString()}); qtk.thread=(qtk.thread||[]).concat([qm]); pushItem('tasks',qtk,['thread'],qm); renderModal(); setTimeout(function(){ var th=document.querySelector('.thread'); if(th) th.scrollTop=th.scrollHeight; var q=$('#qx'); if(q) q.focus(); },30); return; }
  if(a==='tg'){ connectTelegram(); S.menu=false; render(); return; }
  if(a==='settemppin'){ if(!isAdmin()) return; openModal({kind:'setpin', id:id}); return; }
  if(a==='savesetpin'){ var sv=($('#spin').value||'').trim(), spp=person(S.modal.id); if(!isAdmin()) return; if(!/^\d{4}$/.test(sv)){ $('#sperr').textContent=L('Use 4 digits.'); return; }
    pinHash(spp.id, sv).then(function(h){ spp.pinHash=h; spp.pinTemp=true; persist('people',spp); S.modal=null; render(); toast(L('Temporary PIN set. {name} chooses their own when they sign in.',{name:spp.name})); }); return; }
  if(a==='resetpin'){ var rp=person(id); if(rp.admin&&!isAdmin()){ toast(L('Only you can change this.')); return; } delete rp.pinHash; delete rp.pinTemp; persist('people',rp); render(); toast(L('PIN reset. {name} creates a new one next time.',{name:rp.name})); return; }
  if(a==='export'){ exportCsv(); return; }
  if(a==='ppm'){ keep(); S.modal.pm=id; renderModal(); return; }
  if(a==='saveproj'){ keep(); var pm2=S.modal, pcl=null;
    var pmDef=pm2.pm||(isPM()?S.me:(pmIds()[0]||''));
    if(pm2.clientId && pm2.clientId!=='+') pcl=client(pm2.clientId);
    else { var cl=(pm2.client||'').trim(); if(!cl){ $('#perr2').textContent=L(pm2.clientId==='+'?'Write the client name.':'Choose a client.'); var pcf=$('#pc')||$('#pcs'); if(pcf) pcf.focus(); return; }
      var pex=findClientByName(cl), psim=pex?null:similarClient(cl);
      if(psim && pm2.simOk!==cl){ pm2.simOk=cl; $('#perr2').textContent=L('This looks like {name}. Pick it from the list, or press Create again to add a new client.',{name:psim.name}); return; }
      pcl=pex||add('clients',{id:newId('c'), name:cl, color:COLORS[S.clients.length%COLORS.length], pm:pmDef, contact:(pm2.contact||'').trim(), created:iso(TODAY)}); }
    if(!pcl||!pcl.id){ $('#perr2').textContent=L('Choose a client.'); return; }
    var pf={clientId:pcl.id, client:pcl.name, name:(pm2.name||'').trim(), pm:pmDef, drive:safeUrl(pm2.drive), deadline:pm2.deadline||'', contact:(pm2.contact||'').trim(), brief:(pm2.brief||'').trim()};
    if(pm2.id){ var ep=project(pm2.id), pcid=pf.clientId; if(!canEditProj(ep)) return; delete pf.clientId; delete pf.client;
      var ri=(pm2.ritems||[]).map(function(it){ return [String(it[0]||'').trim(), it[1]||'designer']; }).filter(function(it){ return it[0]; }), ev=pm2.every||'none';
      // a changed rhythm starts with the next period; brand new repeating work starts now
      pf.recur=ev==='none'||!ri.length?null:{every:ev, items:ri, last:ep.recur?(ep.recur.every===ev?ep.recur.last||'':periodKey(ev)):''};
      Object.assign(ep,pf); saveFields('projects',ep,Object.keys(pf)); if(ep.recur && !ep.recur.last) setTimeout(runRecurring,50); if(ep.clientId!==pcid) setProjectClient(ep,pcid); S.modal=null; render(); toast(L('Project saved')); return; }
    var ty=pm2.type||'custom', npj=Object.assign({id:newId('p'), color:COLORS[(S.projects.length+1)%COLORS.length], created:iso(TODAY), type:ty}, pf);
    if(ty==='social') npj.recur={every:pm2.every||'week', items:TEMPLATES.social.recur.map(function(r){ return [L(r[0]), r[1]]; }), last:''};
    add('projects', npj); logIt('project.add',{name:npj.name||npj.client, clientId:npj.clientId, projectId:npj.id});
    var made=templateTasks(ty, pf.deadline, npj.id, npj.pm, npj.clientId); made.forEach(function(t){ add('tasks',t); });
    if(npj.recur) runRecurring();
    S.modal=null; openProject(npj.id); toast(made.length?L('Project created with {n} tasks',{n:made.length}):L('Project created')); return; }
  if(a==='rmproj'){ var gp=project(S.modal.id); if(!canEditProj(gp)) return; var gts=S.tasks.filter(function(x){return x.project===gp.id;});
    // its tasks stay with the client, as tasks without a project
    var pe=trashIt('projects',gp,{tasks:gts.map(function(x){ return x.id; })}); logIt('project.delete',{name:gp.name||gp.client, clientId:gp.clientId}); gts.forEach(function(x){ x.project=''; x.clientId=gp.clientId||x.clientId; saveFields('tasks',x,['project','clientId']); });
    S.modal=null; S.trail=[]; S.sel=[]; S.bClient=gp.clientId&&client(gp.clientId).id?gp.clientId:''; go('board');
    toast(gts.length?L('Project moved to the trash. Its {n} tasks stay with the client.',{n:gts.length}):L('Project moved to the trash'), function(){ restoreTrash(pe); }); return; }
  // team
  if(a==='prole'){ var nv=$('#np').value; S.prole=b.dataset.r; render(); $('#np').value=nv; return; }
  if(a==='rmperson'){ var gpp=person(id); if(!canManage()) return; if(gpp.admin){ toast(L('Only you can change this.')); return; }
    if(openJobsOf(id).length || S.projects.concat(S.clients).some(function(o){ return o.pm===id && !o.archived; })){ openModal({kind:'leave', id:id}); return; }
    removePerson(id,'',''); return; }
  if(a==='saveleave'){ keep(); var lm=S.modal; S.modal=null; removePerson(lm.id, lm.to||'', lm.pm||''); return; }
});
function canTakeBack(t){ var v=t&&last(t); return !!v && !S.readonly && t.status==='review' && v.by===S.me && !v.decision && !(v.comments||[]).length; }
// Somebody leaves: their open jobs go to someone else or to "Nobody yet", their clients and projects to another PM
function removePerson(id, to, pm){
  var gone=person(id), jobs=openJobsOf(id).map(function(t){ return {t:t, who:t.who, team:t.team, parts:t.parts, status:t.status}; });
  jobs.forEach(function(x){ var tm=members(x.t).filter(function(p){ return p!==id; }); if(to && tm.indexOf(to)<0) tm.push(to); setTeam(x.t,tm); if(!tm.length && x.t.status==='doing' && !x.t.versions.length) x.t.status='todo'; saveFields('tasks',x.t,['who','team','parts','status']); });
  var own=pm?S.projects.map(function(p){ return ['projects',p]; }).concat(S.clients.map(function(c){ return ['clients',c]; })).filter(function(x){ return x[1].pm===id; }):[];
  own.forEach(function(x){ x[1].pm=pm; saveFields(x[0],x[1],['pm']); });
  var rev=S.tasks.filter(function(t){ return t.reviewer===id; }); rev.forEach(function(t){ t.reviewer=pm||''; saveFields('tasks',t,['reviewer']); });
  destroy('people',id); render();
  // their own login ends too; undo brings the person back, but they need a new login
  if(runsLogins() && (loginOf(id)||{}).login!==false) accounts('remove',{person:id}).then(loadLogins).catch(function(){ toast(L('{name} is removed, but the login still works. Try again from Supabase.',{name:gone.name})); });
  toast(L('Removed {name}',{name:gone.name})+(jobs.length?'. '+(to?L('{name} has the {n} jobs now.',{name:person(to).name,n:jobs.length}):L('{n} jobs wait in "Nobody yet".',{n:jobs.length})):''), function(){
    add('people',gone); jobs.forEach(function(x){ x.t.who=x.who; x.t.team=x.team; x.t.parts=x.parts; x.t.status=x.status; saveFields('tasks',x.t,['who','team','parts','status']); });
    own.forEach(function(x){ x[1].pm=id; saveFields(x[0],x[1],['pm']); }); rev.forEach(function(t){ t.reviewer=id; saveFields('tasks',t,['reviewer']); });
  });
}
function openJobsOf(pid){ return S.tasks.filter(function(t){ return isMember(t,pid) && t.status!=='done'; }); }
// One decision on the open review: approve, or send back with the notes
function decide(a){
  var tr=task(S.task), v=tr&&last(tr); if(!v || !canReview(tr) || tr.status!=='review') return;
  var typed=($('#ct')?$('#ct').value:S.ct||'').trim();
  if(typed && a==='approve'){ S.ct=typed; S.ctFor=tr.id; openModal({kind:'unsent'}); return; }
  if(typed){ addNote(true); v=last(tr); }
  if(a==='changes' && !v.comments.length){ var ct=$('#ct'); if(ct){ ct.focus(); ct.scrollIntoView({block:'center'}); } _toast(L('Write what should change first.')); return; }
  var snap=clone(tr);
  v.decision=a==='approve'?'approved':'changes'; v.decidedAt=iso(TODAY); v.decidedBy=S.me; if(actingAs()) v.decidedAs=actingAs(); else delete v.decidedAs;
  tr.parts=Object.assign({},tr.parts||{});
  if(a==='approve' && multi(tr)){ if(isMember(tr,v.by)) tr.parts[v.by]=true; tr.status=partsLeft(tr).length?'doing':'done'; }
  else if(a==='approve') tr.status='done';
  else { tr.status='doing'; if(v.all) tr.parts={}; else delete tr.parts[v.by]; }
  saveFields('tasks',tr,['versions','status','parts']); logIt(a==='approve'?'task.approved':'task.changes', {title:tr.title, clientId:taskClientId(tr), projectId:tr.project||''});
  stamp(a==='approve'?L('APPROVED'):L('TO FIX'), a!=='approve');
  // straight on to the next one waiting; back to the start page when there is none
  var next=toReview().filter(function(x){ return x.id!==tr.id; })[0], who=person(v.by).name||whoLabel(tr);
  setTimeout(function(){ if(S.view!=='review'||S.task!==tr.id) return; S.trail=[]; S.ct=''; if(next && task(next.id) && task(next.id).status==='review'){ S.task=next.id; S.ver=null; go('review'); } else go(home()); }, RM?0:650);
  toast((a==='approve'?L('Approved. {name} can see it.',{name:who}):L('Sent back. {name} will fix it.',{name:who}))+(next?' '+L('Next one is open.'):''), function(){ var cur=task(snap.id); Object.keys(snap).forEach(function(k){ cur[k]=snap[k]; }); persist('tasks',cur); });
}
function addNote(quiet){
  var ta=$('#ct'), txt=(ta?ta.value:S.ct||'').trim(); if(!txt){ if(ta) ta.focus(); return; }
  var tr=task(S.task), v=last(tr), c=stampAs({by:S.me, text:txt}), ts=$('#cts');
  if(S.pending){ c.x=+S.pending.x.toFixed(2); c.y=+S.pending.y.toFixed(2); c.file=S.pending.file; }
  var vt=S.pending?null:vnoteTake();
  if(vt){ c.t=vt.t; c.file=vt.file; }
  else if(ts && ts.value.trim()) c.t=ts.value.trim();
  v.comments.push(c); S.pending=null; S.marking=false; S.ct=''; if(ta) ta.value=''; pushItem('tasks',tr,['versions',tr.versions.length-1,'comments'],c); if(!quiet) render();
}
// What is being typed in the viewer survives a refresh, a pin or a colleague's save
document.addEventListener('input', function(e){ if(e.target.id==='ct'){ S.ct=e.target.value; S.ctFor=S.task; } });
function stamp(text, back){
  if(RM) return;
  var w=document.createElement('div'); w.className='stamp-wrap'; w.innerHTML='<div class="stamp'+(back?' back':'')+'">'+esc(text)+'</div>';
  document.body.appendChild(w); setTimeout(function(){ w.style.transition='opacity .25s'; w.style.opacity='0'; setTimeout(function(){ w.remove(); },260); }, 820);
}
function openTask(t){ if(!t) return; openModal({kind:'task', id:t.id, title:t.title, who:t.who, team:members(t), reviewer:t.reviewer||'', due:t.due, project:(t.project&&project(t.project).id)?t.project:'', clientId:taskClientId(t), brief:t.brief, shoot:t.shoot, shootOn:!!t.shoot, more:!!t.brief}); }
document.addEventListener('change', function(e){
  if(!S.modal) return;
  if(e.target.id==='tc'||e.target.id==='pcs'){ keep(); renderModal(); var nf=e.target.id==='pcs'&&S.modal.clientId==='+'?$('#pc'):e.target.id==='tc'&&S.modal.clientId==='+'?$('#tcn'):null; if(nf) nf.focus(); return; }
  if(e.target.id==='edate'){ keep(); if(S.modal.until && S.modal.until<S.modal.date) S.modal.until=''; renderModal(); return; }
  if(e.target.id==='tdate'){ keep(); S.modal.due=e.target.value||S.modal.due; renderModal(); return; }
  if(e.target.id==='tshoot'){ keep(); renderModal(); var sp=$('#tshootp'); if(sp) sp.focus(); return; }
});
document.addEventListener('input', function(e){
  if(e.target.dataset && e.target.dataset.link!=null){ // live check of pasted links
    var row=e.target.parentNode, pl=parseLink(e.target.value), ch=row.querySelector('.chip');
    if(!ch){ ch=document.createElement('span'); row.insertBefore(ch, e.target.nextSibling); }
    if(!e.target.value){ ch.remove(); return; }
    ch.className='chip '+(pl?(pl.kind==='drive'?'ok':''):'red');
    ch.innerHTML=pl?(pl.kind==='drive'?ICON.check+esc(L('Drive file')):pl.kind==='folder'?esc(L('Drive folder')):pl.kind==='youtube'?esc(L('YouTube video')):esc(L('Link'))):'!';
  }
});
document.addEventListener('error', function(e){ var el=e.target; if(el && el.hasAttribute && el.hasAttribute('data-fallback')) el.remove(); }, true);
document.addEventListener('submit', function(e){
  var f=e.target.closest('[data-form]'); if(!f) return; e.preventDefault();
  if(f.dataset.form==='fincode'){ var code=$('#fcode').value; if(!code){ $('#fcode').focus(); return; } unlockFinance(code).catch(function(e){ var m=String(e&&e.message||'');
    if(m==='confirm'){ render(); setTimeout(function(){ var x=$('#fcode'); if(x) x.focus(); },30); return; }
    var msg=m==='mismatch'?F('Хоёр код таарсангүй. Дахин эхэлнэ үү.','The two codes did not match. Start again.'):m==='denied'?F('Энэ хуудсан дээр санхүү харах эрх танд алга. Хуудасны эзэн таныг Editor болгох хэрэгтэй.','You cannot read finance on this page. The owner needs to make you an Editor.'):m==='offline'?F('Санхүү энд нээгдэхгүй.','Finance does not open here.'):F('Код буруу байна.','That code is not right.');
    if(m==='mismatch') render(); var er=$('#fcerr'); if(er) er.textContent=msg; var x=$('#fcode'); if(x){ x.value=''; x.focus(); } }); return; }
  if(f.dataset.form==='own'||f.dataset.form==='studio'){
    var old=f.dataset.form==='studio', em=old?CFG.studioEmail:$('#lem').value.trim(), px=$(old?'#spw':'#lpw'), le=$('#lerr');
    if(!em){ $('#lem').focus(); return; } if(!px.value){ px.focus(); return; } if(S.signing) return;
    S.signing=true; le.textContent=''; if(!old) S.lem=em;
    signIn(em, px.value).catch(function(e){ S.mode='login'; render(); var x=$('#lerr'), y=$(S.oldLogin?'#spw':'#lpw'); if(x) x.textContent=loginErr(e); if(y) y.focus(); }).then(function(){ S.signing=false; }); return; }
  if(f.dataset.form==='newpass'){ savePassword(); return; }
  if(f.dataset.form==='ann'){ var ti=$('#at').value.trim(), tx=$('#ax').value.trim(); if(!ti){ $('#aerr').textContent=L('Give it a title.'); $('#at').focus(); return; }
    add('ann',stampAs({id:newId('a'), by:S.me, date:iso(TODAY), title:ti, text:tx, aud:S.aud, seen:{}})); S.modal=null; render(); toast(L('Announced. It shows at the top of everyone\'s page.')); return; }
  if(f.dataset.form==='person'){ var n=$('#np').value.trim(); if(!n){ $('#perr').textContent=L('Write a name.'); return; }
    add('people',{id:newId('p'), name:n, role:S.prole||'designer', color:COLORS[S.people.length%COLORS.length]}); render(); return; }
  if(f.dataset.form==='comment'){ addNote(); }
});
function openPalette(){ S.menu=false; S.palette={q:'', i:0}; render(); }
function runPal(i){
  var it=(S.palItems||[])[i]; if(!it) return; S.palette=null; renderPalette();
  var fake={dataset:{v:it.arg, l:it.arg, id:it.arg}, disabled:false, closest:function(){return null;}};
  if(it.run==='go'){ S.trail=[]; go(it.arg); return; }
  if(it.run==='lang'){ LANG=it.arg; try{ localStorage.setItem('bo.lang',LANG); }catch(x){} document.documentElement.lang=LANG; render(); return; }
  if(it.run==='openreview'){ S.task=it.arg; S.ver=null; pushGo('review'); return; }
  if(it.run==='openproj'){ openProject(it.arg); return; }
  if(it.run==='openclient'){ openClient(it.arg); return; }
  if(it.run==='info'){ revealTask(it.arg); return; }
  if(it.run==='pick'){ if(S.hosted && !adminOn()){ openModal({kind:'pin', id:it.arg}); focusPin(); return; } enterAs(it.arg); return; }
  var btn=document.createElement('button'); btn.dataset.act=it.run; if(it.arg) btn.dataset.id=it.arg; btn.style.display='none'; document.body.appendChild(btn); btn.click(); btn.remove();
}
function typing(){ var a=document.activeElement; return a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable); }
document.addEventListener('input', function(e){ if(e.target.id==='palq'){ S.palette.q=e.target.value; S.palette.i=0; renderPalette(); } });
document.addEventListener('keydown', function(e){
  var k=e.key, mod=e.metaKey||e.ctrlKey;
  if(mod && (k==='k'||k==='K')){ e.preventDefault(); if(S.palette){ S.palette=null; renderPalette(); } else if(S.me) openPalette(); return; }
  if(S.palette){
    if(k==='Escape'){ e.preventDefault(); S.palette=null; renderPalette(); return; }
    if(k==='ArrowDown'){ e.preventDefault(); S.palette.i=Math.min((S.palItems||[]).length-1,S.palette.i+1); renderPalette(); return; }
    if(k==='ArrowUp'){ e.preventDefault(); S.palette.i=Math.max(0,S.palette.i-1); renderPalette(); return; }
    if(k==='Enter'){ e.preventDefault(); runPal(S.palette.i); return; }
    return;
  }
  if(k==='Escape'){
    if(S.newMenu){ S.newMenu=false; render(); var rb=document.querySelector('[data-act="railnew"]'); if(rb) rb.focus(); return; }
    if(S.modal){ closeModal(true); return; }
    if(S.menu){ S.menu=false; render(); return; }
    if(S.fab){ S.fab=false; render(); return; }
    if(S.pending||S.marking){ S.pending=null; S.marking=false; render(); return; }
    if(S.view==='review'||S.view==='settings'||S.view==='trash'){ go(S.trail.pop()||home()); return; }
    return;
  }
  if(typing() || S.modal || mod || e.altKey) return;
  if(!S.me){ if(/^[1-9]$/.test(k)){ var ps=document.querySelectorAll('.person'); var b=ps[+k-1]; if(b) b.click(); } return; }
  if(k==='/'){ e.preventDefault(); openPalette(); return; }
  if(k==='?'){ openModal({kind:'keys'}); return; }
  if(S.view==='review'){
    var t=task(S.task); if(!t) return;
    if(k==='ArrowLeft'||k==='ArrowRight'){ var vi=S.ver==null?t.versions.length-1:S.ver; vi=Math.max(0,Math.min(t.versions.length-1,vi+(k==='ArrowLeft'?-1:1))); S.ver=vi; S.pending=null; S.compare=false; render(); return; }
    var q=function(sel){ var b=document.querySelector(sel); if(b&&!b.disabled) b.click(); };
    var twice=function(key, sel, msg){ if(!document.querySelector(sel)) return; if(S.arm && S.arm.k===key && Date.now()-S.arm.at<3000){ S.arm=null; q(sel); return; } S.arm={k:key, at:Date.now()}; _toast(msg); };
    if(k==='a'||k==='A'){ twice('a','[data-act=approve]',L('Press A again to approve')); return; }
    if(k==='s'||k==='S'){ twice('s','[data-act=changes]',L('Press S again to send back')); return; }
    if(k==='m'||k==='M'){ q('[data-act=mark]'); return; }
    return;
  }
  if((k==='n'||k==='N') && !S.readonly){ openModal(taskDefaults()); return; }
});

// The rail's + menu closes on any click outside its button, before other handlers can swallow the click
document.addEventListener('click', function(e){
  if(!S.newMenu || e.target.closest('[data-act="railnew"]')) return;
  S.newMenu=false;
  if(!e.target.closest('.rail-menu')) setTimeout(render,0);
}, true);
// Sidebar keys: Enter finishes a title edit; Enter sends a message (Shift+Enter for a new line)
document.addEventListener('keydown', function(e){
  var el=e.target; if(!el || el.tagName!=='TEXTAREA' || e.key!=='Enter' || e.shiftKey || e.isComposing) return;
  if(el.classList.contains('sp-title')){ e.preventDefault(); el.blur(); return; }
  if(/^iq-/.test(el.id||'')){ e.preventDefault(); var sb=document.querySelector('[data-act="sendqi"][data-id="'+el.id.slice(3).replace(/"/g,'')+'"]'); if(sb) sb.click(); }
});

// ===== Production board: drag a card to reorder a queue, or onto another person to hand it over =====
function boardDrop(id, from, to, i, nextId, prevId){
  var t=task(id); if(!t || !canManage() || !to) return;
  if(to.indexOf('p:')===0){
    var np=to.slice(2), was0={project:t.project||'', clientId:t.clientId||''}; if((t.project||'')===np){ render(); return; }
    t.project=np; if(np) t.clientId=project(np).clientId||t.clientId; saveFields('tasks',t,['project','clientId']);
    logIt('task.move',{title:t.title, clientId:taskClientId(t), projectId:np});
    render(); toast(np?L('Moved to {name}',{name:project(np).name||project(np).client}):L('Moved out of the project'), function(){ t.project=was0.project; t.clientId=was0.clientId; saveFields('tasks',t,['project','clientId']); render(); }); return;
  }
  // with a filter on, place it next to the cards you dropped it between
  var q0=queueOf(to).filter(function(x){ return x.id!==id; });
  if(nextId){ var ni=q0.findIndex(function(x){ return x.id===nextId; }); if(ni>=0) i=ni; } else if(prevId){ var pi=q0.findIndex(function(x){ return x.id===prevId; }); if(pi>=0) i=pi+1; }
  var aff=queueOf(to).concat(from?queueOf(from):[]).concat([t]), snap=aff.map(function(x){ return {x:x, o:x.order?Object.assign({},x.order):null}; });
  var was={who:t.who, team:t.team, parts:t.parts}, handed=false;
  if(from!==to && !isMember(t,to)){
    var tm=onTeam(t), ix=tm.indexOf(from); if(ix>=0) tm[ix]=to; else tm.push(to);
    setTeam(t,tm); saveFields('tasks',t,['who','team','parts']);
    if(from && t.order){ t.order=Object.assign({},t.order); delete t.order[from]; }
    logIt('task.assign',{title:t.title, names:whoLabel(t), clientId:taskClientId(t), projectId:t.project||''});
    handed=true;
  }
  placeInQueue(t,to,i); saveFields('tasks',t,['order']);
  render();
  var held=!changesAsked(t) && queueOf(to).filter(changesAsked).length>i;
  toast(held?L('Saved. Jobs with notes back always stay first.'):handed?L('Now {name} has it',{name:person(to).name}):L('Order saved'), function(){
    snap.forEach(function(s){ s.x.order=s.o||undefined; saveFields('tasks',s.x,['order']); });
    if(handed){ t.who=was.who; t.team=was.team; t.parts=was.parts; saveFields('tasks',t,['who','team','parts']); }
    render();
  });
}
// ===== Production board: pick a card up and move it. It lifts, tilts with your hand, the queue makes room, and it springs into place. =====
var BD=null;
function bdUnits(list){ return Array.prototype.filter.call(list.children, function(x){ return x.classList.contains('bslot') || x.classList.contains('jc'); }); }
function bdRects(lists){ var m=new Map(); lists.forEach(function(l){ bdUnits(l).forEach(function(u){ m.set(u, u.getBoundingClientRect()); }); }); return m; }
// FLIP: everything that moved slides from where it was to where it is now
function bdFlip(before){
  if(RM) return;
  before.forEach(function(r0, u){
    if(!u.isConnected || (BD && u===BD.unit)) return;
    var r1=u.getBoundingClientRect(), dx=r0.left-r1.left, dy=r0.top-r1.top; if(!dx && !dy) return;
    u.style.transition='none'; u.style.transform='translate('+dx+'px,'+dy+'px)';
    requestAnimationFrame(function(){ u.style.transition='transform .28s cubic-bezier(.2,.9,.3,1)'; u.style.transform=''; });
  });
}
function bdNumber(list){ if(list.dataset.dropCol && list.dataset.dropCol.indexOf('p:')===0) return; var n=0; bdUnits(list).forEach(function(u){ var b=u.querySelector&&u.querySelector('.bnum'); if(b){ n++; b.textContent=n; } }); }
function bdTarget(x, y){
  var el=document.elementFromPoint(x, y), list=el&&el.closest&&el.closest('.bcol');
  list=list?list.querySelector('.bcol-l[data-drop-col]'):null;
  return list;
}
function bdStart(e){
  var card=BD.card, r=card.getBoundingClientRect();
  // the moving unit keeps its place in the list and becomes the gap; a card from "Nobody yet" gets a slot first
  var unit=card.closest('.bslot');
  if(!unit){ unit=document.createElement('div'); unit.className='bslot'; var pl=card.closest('[data-drop-col]'); unit.innerHTML=(pl&&pl.dataset.dropCol.indexOf('p:')===0)?'':'<span class="bnum"></span>'; card.parentNode.insertBefore(unit, card); unit.appendChild(card); }
  BD.unit=unit; BD.home={parent:unit.parentNode, next:unit.nextSibling};
  var g=card.cloneNode(true); g.classList.add('jc-ghost'); g.removeAttribute('data-jc');
  g.style.width=r.width+'px'; g.style.height=r.height+'px'; g.style.left=r.left+'px'; g.style.top=r.top+'px';
  document.body.appendChild(g);
  BD.ghost=g; BD.ox=e.clientX-r.left; BD.oy=e.clientY-r.top; BD.x=e.clientX; BD.y=e.clientY; BD.px=e.clientX; BD.vx=0; BD.rot=0; BD.s=1; BD.on=true;
  unit.classList.add('is-src'); document.body.classList.add('bdragging');
  if(navigator.vibrate && BD.touch) try{ navigator.vibrate(8); }catch(x){}
  bdFrame();
}
function bdFrame(){
  if(!BD || !BD.ghost) return;
  // velocity, smoothed; the tilt chases it on a spring and settles back when the hand slows down
  BD.vx=BD.vx*0.8+(BD.x-BD.px)*0.2; BD.px=BD.x;
  var target=RM?0:Math.max(-12, Math.min(12, BD.vx*0.9));
  BD.rot+=(target-BD.rot)*0.18; BD.s+=((RM?1:1.045)-BD.s)*0.25;
  BD.ghost.style.transform='translate('+(BD.x-BD.ox-parseFloat(BD.ghost.style.left))+'px,'+(BD.y-BD.oy-parseFloat(BD.ghost.style.top))+'px) rotate('+BD.rot.toFixed(2)+'deg) scale('+BD.s.toFixed(3)+')';
  // held at an edge: the board (sideways) and the page (up, down) scroll along
  var mv=0, W=window.innerWidth, H=window.innerHeight, brd=document.querySelector('.board'), cv=document.getElementById('canvas');
  if(brd && brd.scrollWidth>brd.clientWidth+2){ var br=brd.getBoundingClientRect(), l0=brd.scrollLeft, L1=Math.max(0,br.left)+36, R1=Math.min(W,br.right)-36; if(BD.x>R1) brd.scrollLeft+=9; else if(BD.x<L1) brd.scrollLeft-=9; mv+=Math.abs(brd.scrollLeft-l0); }
  if(BD.y>H-90 || BD.y<90){ var dy=BD.y<90?-9:9, c0=cv?cv.scrollTop:0, w0=window.scrollY; if(cv) cv.scrollTop+=dy; if(!cv||cv.scrollTop===c0) window.scrollBy(0,dy); mv+=Math.abs((cv?cv.scrollTop:0)-c0)+Math.abs(window.scrollY-w0); }
  if(mv) bdMove();
  if(BD) BD.raf=requestAnimationFrame(bdFrame);
}
function bdMove(){
  var list=bdTarget(BD.x, BD.y);
  document.querySelectorAll('.bcol-l.over').forEach(function(x){ if(x!==list) x.classList.remove('over'); });
  if(!list) return;
  list.classList.add('over');
  var units=bdUnits(list).filter(function(u){ return u!==BD.unit; }), ref=null;
  for(var i=0;i<units.length;i++){ var r=units[i].getBoundingClientRect(); if(BD.y<r.top+r.height/2){ ref=units[i]; break; } }
  if(BD.unit.parentNode===list && BD.unit.nextSibling===ref) return;
  if(!ref && BD.unit.parentNode===list && bdUnits(list).slice(-1)[0]===BD.unit) return;
  var from=BD.unit.parentNode, lists=[list]; if(from && from!==list && from.classList.contains('bcol-l')) lists.push(from);
  var before=bdRects(lists);
  var empty=list.querySelector('.bcol-e'); if(empty) empty.style.display='none';
  if(ref) list.insertBefore(BD.unit, ref); else list.appendChild(BD.unit);
  bdFlip(before); lists.forEach(bdNumber);
}
function bdEnd(cancel){
  var d=BD; if(!d) return; BD=null;
  cancelAnimationFrame(d.raf);
  document.querySelectorAll('.bcol-l.over').forEach(function(x){ x.classList.remove('over'); });
  var list=d.unit.parentNode, ok=!cancel && list && list.classList.contains('bcol-l') && list.dataset.dropCol;
  if(!ok && d.home.parent){ var before=bdRects([d.unit.parentNode, d.home.parent].filter(function(x){ return x && x.classList && x.classList.contains('bcol-l'); })); d.home.parent.insertBefore(d.unit, d.home.next); bdFlip(before); }
  var to=ok?list.dataset.dropCol:null, idx=ok?bdUnits(list).indexOf(d.unit):-1, nb=function(u){ var c=u&&u.querySelector?(u.classList.contains('jc')?u:u.querySelector('.jc')):null; return c&&c.dataset.jc||null; }, nextId=ok?nb(d.unit.nextElementSibling):null, prevId=ok?nb(d.unit.previousElementSibling):null;
  // spring into the slot: a short overshoot, then rest
  var r=d.unit.getBoundingClientRect(), g=d.ghost;
  var fin=function(){ g.remove(); d.unit.classList.remove('is-src'); document.body.classList.remove('bdragging'); if(ok){ var moved=!(to===d.from && idx===d.startIdx); if(moved) boardDrop(d.id, d.from, to, idx, nextId, prevId); else render(); } else if(S.dirty){ S.dirty=false; render(); } };
  if(RM){ fin(); return; }
  g.style.transition='transform .42s cubic-bezier(.25,1.45,.45,1), box-shadow .3s ease';
  g.style.transform='translate('+(r.left-parseFloat(g.style.left))+'px,'+(r.top-parseFloat(g.style.top))+'px) rotate(0deg) scale(1)';
  g.classList.add('landing');
  var done=false; g.addEventListener('transitionend', function(){ if(!done){ done=true; fin(); } }); setTimeout(function(){ if(!done){ done=true; fin(); } }, 520);
}
document.addEventListener('pointerdown', function(e){
  if(BD || e.button!==0 || !canManage()) return;
  var card=e.target.closest && e.target.closest('.jc[data-jc]'); if(!card) return;
  var list=card.closest('[data-drop-col]');
  BD={card:card, id:card.dataset.jc, from:card.dataset.col||'', startIdx:list?bdUnits(list).indexOf(card.closest('.bslot')||card):-1, sx:e.clientX, sy:e.clientY, x:e.clientX, y:e.clientY, touch:e.pointerType!=='mouse', on:false};
  // touch: hold to pick up, so the page still scrolls normally
  if(BD.touch) BD.timer=setTimeout(function(){ if(BD && !BD.on){ bdStart({clientX:BD.x, clientY:BD.y}); } }, 280);
}, true);
window.addEventListener('pointermove', function(e){
  if(!BD) return; BD.x=e.clientX; BD.y=e.clientY;
  if(!BD.on){
    var far=Math.abs(e.clientX-BD.sx)+Math.abs(e.clientY-BD.sy);
    if(BD.touch){ if(far>10){ clearTimeout(BD.timer); BD=null; } return; }
    if(far>6) bdStart(e); else return;
  }
  e.preventDefault(); bdMove();
}, {passive:false});
window.addEventListener('touchmove', function(e){ if(BD && BD.on) e.preventDefault(); }, {passive:false});
window.addEventListener('pointerup', function(){ if(!BD) return; clearTimeout(BD.timer); if(!BD.on){ BD=null; return; } bdSwallow(); bdEnd(false); });
window.addEventListener('pointercancel', function(){ if(!BD) return; clearTimeout(BD.timer); if(BD.on) bdEnd(true); else BD=null; });
document.addEventListener('keydown', function(e){ if(BD && BD.on && e.key==='Escape'){ e.stopImmediatePropagation(); bdEnd(true); } }, true);
// the click that ends a drag must not open the card
var bdEat=0; function bdSwallow(){ bdEat=Date.now(); }
window.addEventListener('click', function(e){ if(Date.now()-bdEat<350 && e.target.closest && e.target.closest('.jc')){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
document.addEventListener('dragstart', function(e){ if(e.target.closest && e.target.closest('.jc[data-jc]')) e.preventDefault(); });

// Board filters
document.addEventListener('input', function(e){ if(e.target.id==='bq'){ S.bQ=e.target.value; render(); } });
document.addEventListener('change', function(e){ if(e.target.id==='bclient'){ S.bClient=e.target.value; S.sel=[]; render(); } });
