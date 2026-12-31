// ================= Media: images straight from the computer, videos from YouTube =================
// Images: hosted build uploads to the private Supabase Storage bucket "work" and shows them through
// short-lived signed links. Other builds keep a shrunk copy inline.
// Videos: a YouTube link plays inside the viewer. Notes on a video carry the second they were written at,
// show as markers on a timeline under the player, and jump the player there when clicked.
Object.assign(MN, {
  'Images':'Зураг', 'Drop images here, paste, or choose':'Зургаа энд чирж оруулах, хуулж тавих эсвэл сонгох',
  'PNG, JPG or WebP. You can add several.':'PNG, JPG, WebP. Хэд хэдийг зэрэг оруулж болно.',
  'YouTube link':'YouTube холбоос', 'Paste the YouTube link':'YouTube холбоосоо энд тавина уу',
  'Upload the video to YouTube as Unlisted, then copy its link.':'Видеогоо YouTube-д Unlisted горимоор байршуулаад холбоосыг нь хуулна уу.',
  'YouTube video':'YouTube видео', 'Not a YouTube link':'YouTube холбоос биш',
  '+ Other link (Drive, Figma)':'+ Өөр холбоос (Drive, Figma)', 'Other links':'Өөр холбоосууд',
  'Paste a link':'Холбоосоо тавина уу',
  'Add an image, a YouTube link or another link first.':'Эхлээд зураг, YouTube холбоос эсвэл өөр холбоос нэмнэ үү.',
  'Uploading {i} of {n}':'Илгээж байна: {i}/{n}', 'Could not upload {name}. Try again.':'{name} илгээгдсэнгүй. Дахин оролдоно уу.',
  'Only images here. Send videos as a YouTube link.':'Энд зөвхөн зураг оруулна. Видеог YouTube холбоосоор илгээнэ.',
  'At {t}':'{t}-д', 'Note without a time':'Хугацаагүй тэмдэглэл',
  'Pause where something should change, then write what.':'Засах хэсэгт нь зогсоогоод, юуг өөрчлөхийг бичнэ үү.',
  'Tap where something should change on the image, or pause the video and write.':'Зураг дээр засах газрыг дарах, эсвэл видеог зогсоогоод бичнэ үү.',
  'Jump to {t}':'{t} руу очих', 'Open on YouTube':'YouTube-д нээх', 'Loading image':'Зураг ачаалж байна',
  'This video does not play here. Check that it is Unlisted, not Private.':'Энэ видео энд тоглохгүй байна. Private биш Unlisted эсэхийг шалгана уу.',
  'Back 5s, play or pause, forward 5s (video)':'5 сек ухраах, тоглуулах/зогсоох, 5 сек гүйлгэх (видео)'
});

// ---------- YouTube links and time ----------
function ytId(u){ var m=String(u||'').match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([\w-]{11})/); return m?m[1]:null; }
function ytStart(u){ var m=String(u||'').match(/[?&#](?:t|start)=(?:(\d+)m)?(\d+)s?/); return m?(+(m[1]||0))*60+(+m[2]):0; }
function fmtT(s){ s=Math.max(0,Math.floor(+s||0)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+x).slice(-2); }
function parseT(v){ v=String(v||'').trim(); if(/^\d+(\.\d+)?$/.test(v)) return +v; var m=v.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/); return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3]):null; }
function tLabel(c){ return typeof c.t==='number' ? fmtT(c.t) : (c.t||''); }
function ytThumb(id){ return 'https://i.ytimg.com/vi/'+encodeURIComponent(id)+'/hqdefault.jpg'; }

// ---------- Images: prepare, upload, show ----------
var IMG_MAX_BYTES=12*1024*1024;
function readImg(file){ return new Promise(function(ok,no){ var u=URL.createObjectURL(file), im=new Image(); im.onload=function(){ ok({im:im,u:u}); }; im.onerror=function(){ URL.revokeObjectURL(u); no(); }; im.src=u; }); }
function shrink(im, max, q){
  var s=Math.min(1,max/Math.max(im.naturalWidth||1,im.naturalHeight||1)), c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*s)); c.height=Math.max(1,Math.round(im.naturalHeight*s));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  var d=c.toDataURL('image/webp',q); if(d.indexOf('data:image/webp')!==0) d=c.toDataURL('image/jpeg',q);
  return d;
}
function dataToBlob(d){ var p=d.split(','), mime=p[0].match(/:(.*?);/)[1], b=atob(p[1]), a=new Uint8Array(b.length); for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return new Blob([a],{type:mime}); }
function addImages(files){
  var md=S.modal; if(!md || md.kind!=='submit' || md.busy) return;
  keep(); md.imgs=md.imgs||[];
  var all=Array.prototype.slice.call(files||[]), list=all.filter(function(f){ return /^image\//.test(f.type); });
  if(all.length && !list.length){ var er=$('#serr'); if(er) er.textContent=L('Only images here. Send videos as a YouTube link.'); return; }
  Promise.all(list.map(function(f){
    return readImg(f).then(function(r){
      var it={name:f.name||'image.png', w:r.im.naturalWidth, h:r.im.naturalHeight, prev:r.u};
      if(S.hosted){
        if(f.size>IMG_MAX_BYTES || Math.max(it.w,it.h)>6000){ it.blob=dataToBlob(shrink(r.im,4000,.92)); }
        else it.blob=f;
        it.type=it.blob.type||'image/png';
      } else it.data=shrink(r.im,1400,.82);
      return it;
    }).catch(function(){ return null; });
  })).then(function(arr){ arr.forEach(function(x){ if(x) md.imgs.push(x); }); if(S.modal===md) renderModal(); });
}
function dropImg(i){ var md=S.modal; if(!md||!md.imgs) return; keep(); var it=md.imgs.splice(i,1)[0]; if(it&&it.prev) URL.revokeObjectURL(it.prev); renderModal(); }
function uploadImgs(md, progress){
  var out=[], i=0, imgs=md.imgs||[];
  function next(){
    if(i>=imgs.length) return Promise.resolve(out);
    var it=imgs[i++]; progress(i, imgs.length);
    if(!S.hosted){ out.push({kind:'image', url:it.data, name:it.name, w:it.w, h:it.h}); return next(); }
    var ext=((it.type.split('/')[1]||'png').replace('jpeg','jpg').replace('svg+xml','svg')).replace(/[^\w]/g,'');
    var path='tasks/'+String(md.id).replace(/[^\w-]/g,'')+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'.'+ext;
    return SB.storage.from('work').upload(path, it.blob, {contentType:it.type, cacheControl:'31536000', upsert:false}).then(function(r){
      if(r.error) throw {name:it.name, e:r.error};
      out.push({kind:'image', path:path, name:it.name, w:it.w, h:it.h}); return next();
    }, function(e){ throw {name:it.name, e:e}; });
  }
  return next();
}
// Signed links for private images: asked for in one batch, kept for six hours, refreshed before they run out.
var SIGN={}, SIGNQ={}, SIGNFAIL={}, signT=null, SIGN_TTL=6*3600;
function signedUrl(path){
  var s=SIGN[path], now=Date.now();
  if(s && s.exp>now+5*60000) return s.url;
  if(!SB || (SIGNFAIL[path]||0)>now) return s?s.url:'';
  SIGNQ[path]=1; if(!signT) signT=setTimeout(flushSign,0);
  return s?s.url:'';
}
function flushSign(){
  signT=null; var ps=Object.keys(SIGNQ); SIGNQ={}; if(!ps.length) return;
  SB.storage.from('work').createSignedUrls(ps, SIGN_TTL).then(function(r){
    var got={}; (r.data||[]).forEach(function(x){ if(x && x.signedUrl){ SIGN[x.path]={url:x.signedUrl, exp:Date.now()+SIGN_TTL*1000}; got[x.path]=1; } });
    ps.forEach(function(p){ if(!got[p]) SIGNFAIL[p]=Date.now()+60000; });
    render();
  }, function(){ ps.forEach(function(p){ SIGNFAIL[p]=Date.now()+60000; }); });
}

// ---------- Submit form: images, YouTube, other links ----------
function ytChip(v){ if(!v) return ''; var id=ytId(v); return '<span class="chip '+(id?'ok':'red')+'">'+(id?ICON.check+esc(L('YouTube video')):esc(L('Not a YouTube link')))+'</span>'; }
function submitMedia(md){
  var imgs=md.imgs||[], links=md.links||[];
  var h=field(L('Images'), '<label class="dropz sm'+(md.over?' over':'')+'" data-imgdrop="1"><input type="file" id="imgin" multiple accept="image/*" class="sr">'+ICON.upload+'<span class="dz-t"><b>'+esc(L('Drop images here, paste, or choose'))+'</b><span class="muted s13">'+esc(L('PNG, JPG or WebP. You can add several.'))+'</span></span></label>'+
    (imgs.length?'<div class="thumbs">'+imgs.map(function(it,i){ return '<div class="thumb" data-key="th'+i+'"><img src="'+esc(it.prev||it.data)+'" alt="'+esc(it.name)+'"><button class="icon-btn sm" data-act="rmimg" data-i="'+i+'" aria-label="'+esc(L('Remove'))+' '+esc(it.name)+'">'+ICON.x+'</button></div>'; }).join('')+'</div>':''));
  h+=field(L('YouTube link'), '<div class="linkrow"><input class="input" id="ytl" placeholder="'+esc(L('Paste the YouTube link'))+'" value="'+esc(md.yt||'')+'" inputmode="url" autocomplete="off">'+ytChip(md.yt)+'</div><p class="muted s13" style="margin:2px 0 0">'+esc(L('Upload the video to YouTube as Unlisted, then copy its link.'))+'</p>');
  if(md.other) h+=field(L('Other links'), links.map(function(l,i){ var pl=parseLink(l); return '<div class="linkrow"><input class="input" data-link="'+i+'" placeholder="'+esc(L('Paste a link'))+'" value="'+esc(l)+'" inputmode="url" autocomplete="off">'+(l?'<span class="chip '+(pl?(pl.kind==='drive'?'ok':''):'red')+'">'+(pl?(pl.kind==='drive'?ICON.check+esc(L('Drive file')):pl.kind==='folder'?esc(L('Drive folder')):pl.kind==='youtube'?esc(L('YouTube video')):esc(L('Link'))):'!')+'</span>':'')+(links.length>1?'<button class="icon-btn sm" data-act="rmlink" data-i="'+i+'" aria-label="'+esc(L('Remove'))+'">'+ICON.x+'</button>':'')+'</div>'; }).join('')+'<button class="lnk" data-act="addlink" style="align-self:flex-start">'+esc(L('+ Add another link'))+'</button>', true);
  else h+='<button class="lnk" data-act="otherlinks" style="align-self:flex-start">'+esc(L('+ Other link (Drive, Figma)'))+'</button>';
  return h;
}
// Everything the person attached, uploaded and ready to save as a version. Rejects with {msg} or {name,e}.
function collectSubmit(md, progress){
  var y=(md.yt||'').trim(), files=[], extra=[];
  if(y){ var id=ytId(y); if(!id) return Promise.reject({msg:L('Not a YouTube link')}); extra.push({kind:'youtube', id:id, url:'https://youtu.be/'+id, start:ytStart(y)||0}); }
  var bad=false;
  (md.links||[]).forEach(function(l){ if(!l.trim()) return; var pl=parseLink(l); if(!pl){ bad=true; return; } extra.push(pl); });
  if(bad) return Promise.reject({msg:L("That doesn't look like a link.")});
  // nothing to upload (printing, an errand): a note about what was done is enough
  if(!(md.imgs||[]).length && !extra.length && !(md.note||'').trim()) return Promise.reject({msg:L('Add an image or a link. Nothing to upload? Write what you did in the note.')});
  return uploadImgs(md, progress).then(function(up){
    (md.imgs||[]).forEach(function(it){ if(it.prev) URL.revokeObjectURL(it.prev); });
    return files.concat(up, extra);
  });
}
document.addEventListener('change', function(e){ if(e.target.id==='imgin'){ addImages(e.target.files); e.target.value=''; } });
document.addEventListener('input', function(e){
  if(e.target.id!=='ytl') return;
  var row=e.target.parentNode, old=row.querySelector('.chip'); if(old) old.remove();
  if(e.target.value) e.target.insertAdjacentHTML('afterend', ytChip(e.target.value));
});
function inSubmit(){ return S.modal && S.modal.kind==='submit' && !window.BO_BRIDGE; }
document.addEventListener('dragover', function(e){ if(!inSubmit()) return; e.preventDefault(); var z=document.querySelector('[data-imgdrop]'); if(z) z.classList.add('over'); });
document.addEventListener('dragleave', function(e){ if(!inSubmit() || e.relatedTarget) return; var z=document.querySelector('[data-imgdrop]'); if(z) z.classList.remove('over'); });
document.addEventListener('drop', function(e){ if(!inSubmit()) return; e.preventDefault(); var z=document.querySelector('[data-imgdrop]'); if(z) z.classList.remove('over'); addImages(e.dataTransfer&&e.dataTransfer.files); });
document.addEventListener('paste', function(e){
  if(!inSubmit() || !e.clipboardData) return;
  var fs=Array.prototype.map.call(e.clipboardData.items||[], function(it){ return it.kind==='file'?it.getAsFile():null; }).filter(function(f){ return f && /^image\//.test(f.type); });
  if(fs.length){ e.preventDefault(); addImages(fs); }
});

// ---------- YouTube in the viewer ----------
var YTP={}, YTD={}, YTC={}, YT_FAIL=false, ytLoading=null, tickH=null;
function ytApi(){
  if(window.YT && YT.Player) return Promise.resolve();
  if(!ytLoading) ytLoading=new Promise(function(ok,no){
    var prev=window.onYouTubeIframeAPIReady, done=false;
    window.onYouTubeIframeAPIReady=function(){ done=true; if(prev) try{ prev(); }catch(e){} ok(); };
    var s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=function(){ no(); }; document.head.appendChild(s);
    setTimeout(function(){ if(!done) no(); }, 8000);
  });
  return ytLoading;
}
// The player box: data-keep stops morph() from touching what the YouTube player puts inside it.
function ytStage(v, fi, f, cmp){
  var pk=(cmp?'c':'')+fi, dur=YTD[f.id]||0, cur=YTC[pk]||0;
  var marks=dur?v.comments.map(function(c,ci){ return (c.file||0)===fi && typeof c.t==='number' ? '<button class="vt-m'+(c.fixed?' fixed':'')+'" style="left:'+Math.min(100,c.t/dur*100).toFixed(2)+'%" data-act="seek" data-pk="'+pk+'" data-t="'+c.t+'" title="'+esc(fmtT(c.t)+'  '+c.text)+'" aria-label="'+esc(L('Jump to {t}',{t:fmtT(c.t)}))+'">'+(ci+1)+'</button>' : ''; }).join(''):'';
  return '<div class="ytw" data-key="yt-'+esc(f.id)+'-'+pk+'">'+
    '<div class="stage yt" data-keep="1" data-yt="'+esc(f.id)+'" data-pk="'+pk+'" data-start="'+(+f.start||0)+'"><div class="yt-in"></div></div>'+
    '<div class="vt" data-vt="'+pk+'"><div class="vt-bar" data-act="scrub" data-pk="'+pk+'"><span class="vt-play" style="left:'+(dur?Math.min(100,cur/dur*100).toFixed(2):0)+'%"></span>'+marks+'</div><span class="vt-time">'+fmtT(cur)+(dur?' / '+fmtT(dur):'')+'</span></div>'+
    '<div class="stage-a"><a class="btn sm" href="https://youtu.be/'+esc(f.id)+'" target="_blank" rel="noopener">'+ICON.ext+esc(L('Open on YouTube'))+'</a></div></div>';
}
function mediaAfter(){
  Object.keys(YTP).forEach(function(k){ if(!document.body.contains(YTP[k].el)){ try{ YTP[k].p.destroy(); }catch(e){} delete YTP[k]; } });
  if(!document.querySelector('.stage.yt[data-yt]')) return;
  ytApi().then(function(){
    Array.prototype.forEach.call(document.querySelectorAll('.stage.yt[data-yt]'), function(el){
      if(el._yt) return; el._yt=true;
      var id=el.dataset.yt, pk=el.dataset.pk, rec={el:el, id:id, pk:pk, ready:false};
      YTP[pk]=rec;
      rec.p=new YT.Player(el.querySelector('.yt-in'), {videoId:id, host:'https://www.youtube-nocookie.com',
        playerVars:{rel:0, playsinline:1, modestbranding:1, start:+el.dataset.start||0},
        events:{
          onReady:function(){ rec.ready=true; var d=rec.p.getDuration(); if(d && YTD[id]!==d){ YTD[id]=d; render(); } },
          onStateChange:function(e){ if(e.data===1){ S.vpk=pk; S.vfreeze=null; startTick(); } var d=rec.p.getDuration(); if(d && YTD[id]!==d){ YTD[id]=d; render(); } tick(); },
          onError:function(){ el.classList.add('err'); el.setAttribute('data-err', L('This video does not play here. Check that it is Unlisted, not Private.')); }
        }});
    });
  }, function(){
    // No YouTube API (blocked network): plain embed, notes take a typed time instead
    if(!YT_FAIL){ YT_FAIL=true; render(); }
    Array.prototype.forEach.call(document.querySelectorAll('.stage.yt[data-yt]'), function(el){
      if(el._yt) return; el._yt=true;
      el.querySelector('.yt-in').outerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(el.dataset.yt)+'?rel=0&playsinline=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    });
  });
}
function startTick(){ if(!tickH) tickH=setInterval(tick,250); }
function tick(){
  var playing=false;
  Object.keys(YTP).forEach(function(k){
    var r=YTP[k]; if(!r.ready) return;
    var t=r.p.getCurrentTime()||0, d=r.p.getDuration()||YTD[r.id]||0;
    if(r.p.getPlayerState()===1) playing=true;
    YTC[k]=t;
    var w=document.querySelector('[data-vt="'+k+'"]');
    if(w){ var ph=w.querySelector('.vt-play'); if(ph && d) ph.style.left=Math.min(100,t/d*100).toFixed(2)+'%'; var tt=w.querySelector('.vt-time'); if(tt) tt.textContent=fmtT(t)+(d?' / '+fmtT(d):''); }
    Array.prototype.forEach.call(document.querySelectorAll('.nt[data-t][data-pk="'+k+'"]'), function(n){ n.classList.toggle('now', Math.abs(+n.dataset.t-t)<1.5); });
  });
  var ch=document.getElementById('vtchip');
  if(ch && !S.vfreeze){ var b=ch.querySelector('b'); if(b) b.textContent=fmtT(YTC[vpk()]||0); }
  if(!playing && tickH){ clearInterval(tickH); tickH=null; }
}
function vpk(){ if(S.vpk!=null && YTP[S.vpk]) return S.vpk; var el=document.querySelector('.stage.yt[data-yt]:not([data-pk^="c"])'); return el?el.dataset.pk:'0'; }
function seekTo(pk, t){ var r=YTP[pk]; if(!r || !r.ready) return; r.p.seekTo(t, true); r.p.pauseVideo(); YTC[pk]=t; S.vpk=pk; tick(); }
// The time chip in the note form: on = the note is pinned to the moment the video is paused at.
function vnoteHtml(){
  if(YT_FAIL) return '<input class="input sm" id="cts" placeholder="'+esc(L('Time in video, e.g. 0:12'))+'" style="width:170px">';
  var on=S.vtOn!==false, t=S.vfreeze?S.vfreeze.t:(YTC[vpk()]||0);
  return '<button type="button" class="tchip" id="vtchip" data-act="vtoggle" aria-pressed="'+on+'" title="'+esc(on?L('Note without a time'):L('At {t}',{t:fmtT(t)}))+'">'+ICON.clock+(on?'<b>'+esc(fmtT(t))+'</b>':'<span>'+esc(L('Note without a time'))+'</span>')+'</button>';
}
function vnoteTake(){
  var hasYT=!!document.querySelector('.stage.yt[data-yt]'); if(!hasYT) return null;
  if(YT_FAIL){ var ts=$('#cts'), v=ts?parseT(ts.value):null; return v==null?null:{t:v, file:+(vpk().replace('c',''))}; }
  if(S.vtOn===false){ S.vtOn=true; return null; }
  var pk=vpk(), t=S.vfreeze?S.vfreeze.t:(YTP[pk]&&YTP[pk].ready?YTP[pk].p.getCurrentTime():YTC[pk]||0);
  S.vfreeze=null;
  return {t:Math.round(t*10)/10, file:+(pk.replace('c',''))};
}
// Writing a note pauses the video and holds the moment
document.addEventListener('focusin', function(e){
  if(e.target.id!=='ct' || S.vtOn===false || YT_FAIL) return;
  var pk=vpk(), r=YTP[pk]; if(!r || !r.ready) return;
  if(r.p.getPlayerState()===1) r.p.pauseVideo();
  S.vfreeze={pk:pk, t:r.p.getCurrentTime()||0}; tick();
  var b=document.querySelector('#vtchip b'); if(b) b.textContent=fmtT(S.vfreeze.t);
});
document.addEventListener('click', function(e){
  var b=e.target.closest('[data-act="seek"],[data-act="scrub"],[data-act="vtoggle"],[data-act="rmimg"],[data-act="otherlinks"]'); if(!b) return;
  var a=b.dataset.act;
  if(a==='seek'){ e.stopPropagation(); seekTo(b.dataset.pk, +b.dataset.t); return; }
  if(a==='scrub'){ var r=b.getBoundingClientRect(), d=YTD[(YTP[b.dataset.pk]||{}).id]; if(d) seekTo(b.dataset.pk, Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*d); return; }
  if(a==='vtoggle'){ S.vtOn=S.vtOn===false; render(); var ta=$('#ct'); if(ta) ta.focus({preventScroll:true}); return; }
  if(a==='rmimg'){ e.stopPropagation(); dropImg(+b.dataset.i); return; }
  if(a==='otherlinks'){ e.stopPropagation(); keep(); S.modal.other=true; if(!(S.modal.links||[]).length) S.modal.links=['']; renderModal(); var ls=document.querySelectorAll('[data-link]'); if(ls.length) ls[ls.length-1].focus(); return; }
}, true);
// J K L like Premiere: back 5s, play or pause, forward 5s
document.addEventListener('keydown', function(e){
  if(S.view!=='review' || S.modal || e.ctrlKey || e.metaKey || e.altKey) return;
  var a=document.activeElement; if(a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) return;
  var k=e.key.toLowerCase(); if(k!=='j' && k!=='k' && k!=='l') return;
  var pk=vpk(), r=YTP[pk]; if(!r || !r.ready) return;
  e.preventDefault(); S.vpk=pk; S.vfreeze=null;
  if(k==='k'){ if(r.p.getPlayerState()===1) r.p.pauseVideo(); else r.p.playVideo(); }
  else { var t=Math.max(0,(r.p.getCurrentTime()||0)+(k==='j'?-5:5)); r.p.seekTo(t,true); YTC[pk]=t; }
  tick();
});

// ---------- Brief files and client logos ----------
// Any file (pptx, pdf, docx, xlsx, ai, zip...) goes to the private "work" bucket; records keep {path, name, size, type}.
function uploadFile(file, folder){
  var safe=String(file.name||'file').replace(/[^\w.\-]+/g,'_').slice(-80);
  var rec={name:file.name||safe, size:file.size||0, type:file.type||'', by:S.me, at:new Date().toISOString()};
  if(!S.hosted || !SB){ rec.url=URL.createObjectURL(file); return Promise.resolve(rec); }
  var path=folder+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+'-'+safe;
  return SB.storage.from('work').upload(path, file, {contentType:file.type||'application/octet-stream', cacheControl:'31536000', upsert:false}).then(function(r){
    if(r.error) throw r.error; rec.path=path; return rec; });
}
function fileHref(f){ return f.path?signedUrl(f.path):(f.url||''); }
function fileSize(n){ n=+n||0; return n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?Math.round(n/1024)+' KB':n+' B'; }
// The files of a project, task or client, with an add button and a remove button for whoever may change it
function filesBlock(col, obj, canAdd, canRemove){
  var fs=obj.files||[], key=col+':'+obj.id;
  var h='<div class="files">'+fs.map(function(f,i){ var href=fileHref(f);
    return '<div class="file-r">'+ICON.link+(href?'<a href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(f.name)+'</a>':'<span>'+esc(f.name)+'</span>')+'<span class="muted s13">'+esc(fileSize(f.size))+'</span>'+(canRemove?'<button class="icon-btn sm" data-act="rmfile" data-k="'+esc(key)+'" data-i="'+i+'" aria-label="'+esc(L('Remove'))+' '+esc(f.name)+'">'+ICON.x+'</button>':'')+'</div>'; }).join('')+'</div>';
  if(canAdd) h+='<label class="btn sm ghost file-add">'+ICON.upload+'<span>'+esc(L('Add files'))+'</span><input type="file" multiple class="sr" data-upload="'+esc(key)+'"></label>';
  if(!fs.length && !canAdd) h+='<p class="muted s13">'+esc(L('No files yet.'))+'</p>';
  return h;
}
function filesOwner(key){ var p=key.split(':'), col=p[0], id=p[1]; return {col:col, obj:col==='tasks'?task(id):col==='projects'?project(id):client(id)}; }
document.addEventListener('change', function(e){
  var el=e.target; if(!el.dataset || !el.dataset.upload || !el.files || !el.files.length) return;
  var o=filesOwner(el.dataset.upload), list=Array.prototype.slice.call(el.files); el.value='';
  if(!o.obj || !o.obj.id) return;
  var folder=(o.col==='tasks'?'tasks/':o.col==='projects'?'projects/':'clients/')+String(o.obj.id).replace(/[^\w-]/g,'');
  var big=list.filter(function(f){ return f.size>52428800; }); if(big.length){ toast(L('{name} is over 50 MB. Share it as a Drive link instead.',{name:big[0].name})); list=list.filter(function(f){ return f.size<=52428800; }); }
  var i=0; toast(L('Uploading {i} of {n}',{i:1,n:list.length}));
  (function next(){
    if(i>=list.length){ toast(L('Files added')); render(); return; }
    var f=list[i++];
    uploadFile(f, folder).then(function(rec){ o.obj.files=(o.obj.files||[]).concat([rec]); pushItem(o.col, o.obj, ['files'], rec);
      logIt('file.add',{name:rec.name, clientId:o.col==='clients'?o.obj.id:(o.obj.clientId||(o.col==='tasks'?taskClientId(o.obj):'')), projectId:o.col==='projects'?o.obj.id:(o.col==='tasks'?o.obj.project||'':'')});
      render(); next(); }, function(){ toast(L('Could not upload {name}. Try again.',{name:f.name})); next(); });
  })();
});
// Client logo: one image, shown in place of the colour dot
function clientMark(c, big){ var src=c&&c.logo?signedUrl(c.logo):(c&&c.logoUrl)||''; return src?'<img class="clogo'+(big?' big':'')+'" src="'+esc(src)+'" alt="">':'<span class="pdot" style="background:'+esc((c&&c.color)||NOCLIENT.color)+'"></span>'; }
document.addEventListener('change', function(e){
  var el=e.target; if(!el.dataset || !el.dataset.logo || !el.files || !el.files[0]) return;
  var c=client(el.dataset.logo), f=el.files[0]; el.value=''; if(!c.id || !canManage()) return;
  if(!/^image\//.test(f.type||'')){ toast(L('Choose an image for the logo.')); return; }
  uploadFile(f, 'clients/'+String(c.id).replace(/[^\w-]/g,'')).then(function(rec){ if(rec.path){ c.logo=rec.path; delete c.logoUrl; saveFields('clients',c,['logo']); } else { c.logoUrl=rec.url; } logIt('client.logo',{name:c.name, clientId:c.id}); render(); toast(L('Logo saved')); }, function(){ toast(L('Could not upload {name}. Try again.',{name:f.name})); });
});
