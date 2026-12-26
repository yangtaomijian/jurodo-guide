(() => {
  'use strict';
  const {
    extras, checklistStore, inspect, readError, decode,
    syncPlan, deltaText, progressRaw, revertProgress, validProgress,
    makeCheckpoint, readCheckpoint, compareProgress, lossGuard
  } = jdSaveCore;
  const records=jdTimelineDays, groups=jdTimelineGroups, targets=jdTimelineTargets;

  const progressSync=(()=>{
    const el=id=>document.getElementById(id);
    const replace=el('replace-mode'),apply=el('apply-sync'),msg=el('sync-msg');
    const guard=lossGuard(el('loss'));
    const valid=p=>validProgress(p,k=>Object.hasOwn(groups,k),records);
    let rows=[],demo=false,plan=null,base=null,receipt=null,goal=false;
    function read(){
      const raw=progressRaw(valid);
      const state=raw===null?{done:[],last:'',full:false}:JSON.parse(raw);
      if(!valid(state))throw Error('invalid');
      return {raw,state};
    }
    function reset(){
      guard.show('',apply);
      rows=[];plan=null;base=null;replace.checked=false;
      el('changes').open=false;el('change-list').replaceChildren();
      el('sync').hidden=false;msg.textContent='';
      for(const id of ['diff','sync-count','sync-rule','saved'])el(id).textContent='';
      el('receipt').hidden=true;receipt=null;
    }
    function receiptState(){
      el('receipt').hidden=true;receipt=null;
      try{
        const snapshot=read(),undo=snapshot.state.syncUndo;
        if(!readCheckpoint(undo,valid))return;
        receipt=snapshot;
        el('saved').textContent=snapshot.state.items?'已同步逐项进度和勾选。'+deltaText(undo.before,snapshot.state)+'下次修改前可撤销。':'上次仅同步了勾选。重新选择存档即可同步逐项进度。';
        el('revert').hidden=false;el('receipt').hidden=false;
      }catch{}
    }
    function review(){
      const target={...base.state,full:goal};
      const exact=syncPlan(rows,target,true);
      const conflicts=exact.remove.length;
      el('replace-option').hidden=!conflicts||demo;
      el('replace-caption').textContent='以存档为准，同时取消 '+conflicts+' 个未收齐组的勾选';
      plan=replace.checked?exact:syncPlan(rows,target,false);
      const {add,remove,skip,itemChange}=plan;
      const blocked=skip.length===35;
      const changed=add.length+remove.length;
      const current=!changed&&!itemChange&&base.state.full===goal;
      const total=plan.collected;
      el('sync-count').textContent='已收集 '+total+' 项 · '+plan.complete+' 组已收齐';
      el('sync-rule').textContent=demo?'示例仅供体验。选择自己的存档后，就能把每一项带到清单里。':
        blocked?'所有日期都待确认，请重新保存后再试。':
        current?'补收清单已是最新。':
        '同步后可在清单查看每一项。'+(add.length?'自动勾选 '+add.length+' 组，':'')+(remove.length?'取消 '+remove.length+' 组勾选。':'保留原有勾选。');
      el('diff').classList.toggle('remove',remove.length>0);
      el('diff').textContent=(demo||blocked?'':(goal!==base.state.full?'同步后清单也将切换为「'+(goal?'完整剧情':'原版中文')+'」。':'')+deltaText(base.state,plan.next))+(remove.length?'这会取消手动勾选，操作前可展开查看。':'')+
        (!blocked&&skip.length?'待确认日期 '+skip.join('、')+' 保留勾选。':'');
      el('changes').hidden=!changed||demo;
      el('change-list').replaceChildren();
      if(el('changes').open)listChanges();
      guard.show(demo||current||blocked?'':compareProgress(base.state,plan.next),apply);
      apply.hidden=demo||current||blocked;
      apply.textContent=remove.length?'确认同步并取消 '+remove.length+' 组勾选':'同步到补收进度';
      el('current-link').hidden=!current||demo;
    }
    function listChanges(){
      const list=el('change-list');
      list.replaceChildren();
      if(!plan||!el('changes').open)return;
      for(const key of [...plan.remove,...plan.add]){
        const remove=plan.remove.includes(key),li=document.createElement('li'),label=document.createElement('strong');
        if(remove)li.className='remove';
        label.textContent=remove?'取消':'新增';
        li.append(label,key.replace('/',' · '));list.append(li);
      }
    }
    el('changes').ontoggle=listChanges;
    replace.onchange=()=>{if(base)review()};
    function prepare(){
      replace.checked=false;
      el('changes').open=false;
      msg.textContent='';
      guard.show('',apply);
      el('repair').hidden=true;
      try{base=read()}catch(e){
        el('repair').hidden=!(e.name==='SyntaxError'||e.message==='invalid');
        base=null;plan=null;apply.hidden=true;
        for(const id of ['replace-option','changes','current-link'])el(id).hidden=true;
        for(const id of ['sync-rule','diff','sync-count'])el(id).textContent='';
        msg.textContent=e.name==='SyntaxError'||e.message==='invalid'?'无法识别当前补收记录，清单未变。':'浏览器存储不可用，仍可查看下方的体检结果。';
        return;
      }
      review();
    }
    function changed(){
      if(rows.length){
        el('sync').hidden=false;el('receipt').hidden=true;
        prepare();
        if(base&&!demo)msg.textContent='另一页修改了清单，已重新核对。请确认后再同步。';
      }else receiptState();
    }
    apply.onclick=()=>{
      if(demo||!plan||!base||apply.hidden||!guard.allowed())return;
      try{
        if(progressRaw(valid)!==base.raw){changed();return}
        const syncUndo=makeCheckpoint(base.state,base.raw,'sync');
        localStorage.setItem(checklistStore,JSON.stringify({...plan.next,syncedAt:Date.now(),syncUndo}));
      }catch{msg.textContent='未能保存，清单未变。请检查浏览器存储权限或可用空间。';return}
      el('sync').hidden=true;plan=null;base=null;receiptState();
      el('receipt').querySelector('a').focus();
    };
    el('revert').onclick=()=>{
      if(!receipt)return;
      try{
        if(progressRaw(valid)!==receipt.raw){changed();return}
        const undo=readCheckpoint(receipt.state.syncUndo,valid);if(!undo)return;
        revertProgress(undo);
      }catch{el('saved').textContent='无法撤销，请检查浏览器存储后再试。';return}
      receipt=null;
      el('saved').textContent='已撤销同步，恢复了之前的逐项进度和勾选。';el('revert').hidden=true;
      if(rows.length){el('sync').hidden=false;prepare()}
    };
    window.addEventListener('storage',e=>{if(e.key===checklistStore||e.key===null)changed()});
    window.addEventListener('pageshow',changed);
    return {reset,receiptState,
      full(){try{return read().state.full}catch{return false}},
      setResults(data,sample,full){
        reset();rows=data;demo=sample;goal=full===true;prepare();
      }
    };
  })();

  function example(){
    const v=[], items={};
    for(const [key,ids] of Object.entries(records)){
      const owned=ids.filter(id=>![...extras,156,193,1734,2654,2655,3498].includes(id));
      owned.forEach(id=>items[id]=1);
      v[4099+2*key]=key==='14'?15:ids.length;
      v[4100+2*key]=owned.length-(key==='33'?1:0);
    }
    return inspect({system:{'@':'Game_System',_versionId:74070769},
      party:{'@':'Game_Party',_items:items},variables:{'@':'Game_Variables',_data:v}});
  }
  const $=id=>document.getElementById(id);
  const make=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text!=null) el.textContent=text;
    if(cls) el.className=cls;
    return el;
  };
  function link(text,url){
    const a=make('a',text+' ↗');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  }
  function dayRow(r){
    const {day,total,count,limit,missing,state}=r;
    const row=make('article',null,state);
    row.id='day-'+day;
    const line=make('div',null,'line');
    const details=state==='check'?r.reason:day===14?'原版中文基础 '+r.base+'/15　额外 '+(r.seen-r.base)+'/5　完整剧情 '+r.seen+'/20':'';
    const percent=state!=='check'&&limit&&count!=null?Math.floor(count*100/limit)+'%':'—';
    const ratio=state==='check'?'—':(count??'—')+' / '+(limit??'—');
    const progress=make('progress');
    progress.setAttribute('aria-label','D'+day+' 目标进度');
    if(state!=='check'&&limit&&count!=null){progress.max=limit;progress.value=count}
    else progress.hidden=true;
    const label=state==='check'?'待确认':state==='done'?'已收齐':'差 '+missing.length+' 项';
    line.append(make('h3','D'+day),make('span',ratio,'ratio'),progress,make('span',percent,'percent'),make('strong',label));
    row.append(line);
    if(details) row.append(make('p',details,'detail'));
    if(state==='pending'){
      const box=make('details'), list=make('ul');
      const toggle=make('summary','查看 '+missing.length+' 项缺漏（含剧透）');
      toggle.setAttribute('aria-label','D'+day+' '+toggle.textContent);
      box.append(toggle,list);
      box.ontoggle=()=>{
        list.replaceChildren();
        if(!box.open) return;
        for(const id of missing){
          const [place,name,url]=targets[id], li=make('li');
          li.append(make('span',extras.includes(id)?'额外 · '+place:place),link(name,url)); list.append(li);
        }
      };
      row.append(box);
    }
    if(state!=='done') row.append(link('核对当天清单','../collectibles/timeline-completion.html#completion-d'+day+'-checklist'));
    return row;
  }
  let rawRows=[],results=[],demo=false,ticket=0,currentView='pending';
  // Retain the original rows for syncing. Only the displayed D14 goal changes.
  function goalRow(r,full){
    if(r.day!==14||r.state==='check')return r;
    const missing=full?r.missing:r.missing.filter(id=>!extras.includes(id));
    return {...r,count:full?r.seen:r.base,limit:full?20:15,missing,state:missing.length?'pending':'done'};
  }
  function filter(view){
    currentView=view;
    for(const b of $('views').children) b.setAttribute('aria-pressed',String(b.dataset.view===view));
    const selected=results.filter(r=>view==='all'||r.state===view);
    const order=$('sort').value;
    if(order!=='date'){
      const direction=order==='least'?1:-1;
      selected.sort((a,b)=>{
        if(a.state==='check'||b.state==='check'){
          return Number(a.state==='check')-Number(b.state==='check')||a.day-b.day;
        }
        return direction*(a.missing.length-b.missing.length)||a.day-b.day;
      });
    }
    $('sort').disabled=view==='check'||selected.length<2;
    $('total').textContent=selected.length+' 天';
    $('jump').replaceChildren(new Option('跳到日期',''),...selected.map(r=>new Option('D'+r.day,r.day)));
    $('jump').hidden=selected.length<2;
    $('days').replaceChildren(...selected.map(dayRow));
    if(!selected.length) $('days').append(make('p',view==='check'?'没有需要确认的日期。':'没有已确认的缺项。'));
  }
  function clearResults(message=''){
    ticket++;rawRows=[];results=[];
    progressSync.reset();
    document.body.classList.remove('has-report');
    $('drop').after($('help'));
    $('file').value='';$('report').hidden=true;
    $('days').replaceChildren();$('summary').replaceChildren();$('jump').replaceChildren();$('total').textContent='';
    $('status').textContent=message;
  }
  function previewGoal(initial){
    const full=$('goal').value==='full';
    results=rawRows.map(r=>goalRow(r,full));
    progressSync.setResults(rawRows,demo,full);
    const num=state=>results.filter(r=>r.state===state).length;
    const counts=[['done','已收齐'],['pending','待补收'],['check','待确认']].filter(([state])=>num(state)).map(([state,label])=>label+' '+num(state)+' 天');
    const day14=results.find(r=>r.day===14);
    const extra=day14&&day14.state!=='check'?'D14 额外项已收集 '+(day14.seen-day14.base)+'/5'+(full?'，已计入目标。':'，不计入目标。'):'';
    $('summary').textContent=counts.join('，')+'。'+extra;
    const fallback=num('pending')?'pending':num('check')?'check':'all';
    filter(initial||currentView==='pending'&&!num('pending')?fallback:currentView);
  }
  function show(rows,sample){
    rawRows=rows;demo=sample;
    $('goal').value=progressSync.full()?'full':'base';
    $('goal-note').textContent=sample?'示例仅供预览，不会更改补收清单。':'切换只预览，确认同步后才会更改补收清单。';
    previewGoal(true);
    $('status').textContent='';
    document.body.classList.add('has-report');
    $('report').after($('help'));
    $('heading').textContent=sample?'示例结果':'核对结果';
    $('report').hidden=false;
    $('result-head').focus({preventScroll:true});
    if($('sync').getBoundingClientRect().bottom>innerHeight || $('report').getBoundingClientRect().top<0) $('report').scrollIntoView({block:'start'});
    for(const help of document.querySelectorAll('.help details')) help.open=false;
  }
  async function read(files){
    const file=files[0],n=files.length;
    if(!n) return;
    clearResults('正在本地读取…');
    if(n!==1){$('status').textContent='请只拖入 file1.rmmzsave，config 和 global 不用选。';return}
    const current=ticket;
    try{
      const rows=await decode(file);
      if(current===ticket) show(rows,false);
    }catch(e){
      if(current!==ticket) return;
      progressSync.receiptState();
      if(['settings','name'].includes(e.message)) $('find').open=true;
      $('status').textContent=readError(e);
      if(e.message==='guide'){
        const link=document.createElement('a');
        link.href='../collectibles/timeline-completion.html#cp-backup';
        link.textContent='前往恢复备份 →';
        $('status').append(' ',link);
      }
    }
  }
  $('goal').onchange=()=>{if(rawRows.length)previewGoal(false)};
  $('sort').onchange=()=>filter(currentView);
  $('jump').onchange=()=>{
    const row=$('day-'+$('jump').value);
    if(!row) return;
    row.tabIndex=-1;
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'start'});
    $('jump').value='';
  };
  $('choose').onclick=()=>$('file').click();
  $('file').onchange=()=>read($('file').files);
  $('sample').onclick=()=>{clearResults();show(example(),true)};
  $('clear').onclick=()=>{clearResults('结果已清除。');progressSync.receiptState();$('choose').focus()};
  $('choose').disabled=$('sample').disabled=false;

  // Use the same preference as Quarto. Changing mode must not reload a report.
  const themeKey='quarto-color-scheme',system=matchMedia('(prefers-color-scheme: dark)');
  let preference=null;
  function paintTheme(){
    const dark=preference===null?system.matches:preference==='alternate';
    document.body.classList.toggle('quarto-dark',dark);
    $('theme').title=dark?'切换至浅色模式':'切换至深色模式';
    $('theme').setAttribute('aria-label',$('theme').title);
    $('guide-theme-auto').setAttribute('aria-pressed',String(preference===null));
  }
  function readTheme(){
    try{preference=localStorage.getItem(themeKey)}catch{}
    paintTheme();
  }
  function setTheme(value){
    preference=value;
    try{if(value===null)localStorage.removeItem(themeKey);else localStorage.setItem(themeKey,value)}catch{}
    paintTheme();
  }
  readTheme();
  $('theme').onclick=()=>setTheme(document.body.classList.contains('quarto-dark')?'default':'alternate');
  $('guide-theme-auto').onclick=()=>setTheme(null);
  window.addEventListener('storage',e=>{if(e.key===themeKey||e.key===null)readTheme()});
  window.addEventListener('pageshow',readTheme);
  system.addEventListener('change',paintTheme);

  // The reader has the guide's navigation markup but no Bootstrap runtime.
  const header=$('quarto-header');
  let expanded;
  function closeMenu(){
    expanded?.setAttribute('aria-expanded','false');
    expanded=null;
  }
  header.querySelector('.dropdown-item[href="/save-check/"]')?.setAttribute('aria-current','page');
  for(const toggle of header.querySelectorAll('.dropdown-toggle')){
    toggle.setAttribute('role','button');
    toggle.onclick=e=>{
      e.preventDefault();
      const open=toggle!==expanded;
      closeMenu();
      if(open){expanded=toggle;toggle.setAttribute('aria-expanded','true')}
    };
    toggle.onkeydown=e=>{if(e.key===' '){e.preventDefault();toggle.click()}};
  }
  function outside(e){if(!expanded?.parentNode.contains(e.target))closeMenu()}
  document.addEventListener('click',outside);
  document.addEventListener('focusin',outside);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){expanded.focus();closeMenu()}});
  window.addEventListener('pagehide',closeMenu);
  for(const b of $('views').children) b.onclick=()=>filter(b.dataset.view);
  window.addEventListener('pagehide',()=>clearResults());
  window.ondragover=e=>{e.preventDefault();$('drop').classList.add('hover')};
  window.ondragleave=e=>{if(!e.relatedTarget)$('drop').classList.remove('hover')};
  window.ondrop=e=>{e.preventDefault();$('drop').classList.remove('hover');read(e.dataTransfer.files)};

})();
