(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const panel = byId('completion-progress');
  if (!panel) return;
  const {
    checklistStore, legacyStore, portableFormat, readError, decode,
    syncPlan, deltaText, progressRaw, revertProgress, pickProgress,
    validProgress, makeCheckpoint, readCheckpoint, compareProgress, lossGuard
  } = jdSaveCore;
  const store=checklistStore;
  const days = new Map(), weeks = new Map();
  const make = (tag, cls, label) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (label) el.textContent = label;
    return el;
  };
  const check = (name, text) => {
    const label = make('label', 'cp-check');
    const input = make('input', '');
    input.type = 'checkbox';
    input.setAttribute('aria-label', name);
    label.append(input, text);
    return { label, input };
  };
  const empty = () => ({ done: [], last: '', full: false });
  let state = empty(), saved = true;
  function mark(day, rows, checked) {
    const keys = new Set(state.done);
    for (const row of rows) {
      if (checked) keys.add(row.key);
      else keys.delete(row.key);
    }
    state.done = [...keys];
    state.last = day;
    remember(rows.length===1?rows[0].key:day);
    commit();
  }
  const goal=byId('cp-goal');
  function setGoal(value){
    if(broken||state.full===value)return;
    state.full=value;
    commit();
  }
  goal.onchange=()=>setGoal(goal.value==='full');
  const progressLabel = () => make('span', 'cp-status');
  for (const el of document.querySelectorAll('details.completion-day')) {
    const id = el.dataset.day, sheet = byId(el.id + '-checklist');
    const week = el.closest('details[name="completion-week"]');
    const card = document.querySelector('.completion-date-grid a[href="#' + el.id + '"]');
    if (!sheet || !card || !week) continue;
    if (!weeks.has(week)) {
      const label = progressLabel();
      week.querySelector('summary').append(label);
      weeks.set(week, { label, ids: [] });
    }
    weeks.get(week).ids.push(id);
    const controls = make('div', 'cp-tools');
    const tally = make('strong','cp-count');
    const all = check(id + ' 整天已核对', '整天已核对');
    const hide = check(id + ' 隐藏已核对的组', '隐藏已核对');
    controls.append(tally, all.label, hide.label);
    const summary = sheet.querySelector('summary');
    summary.after(controls);
    let full;
    if (id === 'D14') {
      full = check('D14 计入文治出行的 5 项', '完整剧情，计入文治出行的 5 项');
      full.label.classList.add('cp-extra');
      controls.after(full.label);
      full.input.onchange=()=>setGoal(full.input.checked);
    }
    const doneNote = make('div','cp-finished','今天已经全部核对。取消「隐藏已核对」即可复查。');
    doneNote.hidden = true;
    (full?.label || controls).after(doneNote);
    const rows = [];
    // Use the original checklist nodes. The finder temporarily moves them to its results.
    // A heading followed by a list with no prose of its own is just a subtotal.
    for (const block of sheet.querySelectorAll(':scope > p, :scope > ul > li')) {
      const heading = block.querySelector(':scope > strong:first-child');
      if (!heading || block.textContent.trim() === heading.textContent.trim()) continue;
      // D30 and D35 describe the shared steps before their individual routes.
      const shared = id === 'D30' && heading.textContent.startsWith('从午休开始') ? '八处午休地点' :
        id === 'D35' && heading.textContent.startsWith('尾声') ? '尾声的四个答案' : '';
      const label = shared || heading.textContent.split('·')[0].trim().replace(/。$/, '');
      const key = id + '/' + label;
      if (id === 'D14' && label === '文治') heading.textContent = '文治出行 · 5 项。';
      const box = check(id + ' ' + label + ' 已核对', '');
      const row = { key, block, input:box.input, extra:id === 'D14' && label === '文治' };
      rows.push(row);
      block.classList.add('cp-row');
      if (shared) {
        const title = make('p', 'cp-parent');
        title.append(heading);
        block.before(title);
        box.label.append(make('strong', '', shared));
      } else box.label.append(heading);
      block.prepend(box.label);
      box.input.onchange = () => {
        const moveFocus = box.input.checked && hide.input.checked && !only.checked;
        mark(id, [row], box.input.checked);
        if (moveFocus) {
          const next = rows.slice(rows.indexOf(row) + 1).find(item => !item.block.hidden);
          (next?.input || hide.input).focus();
        }
      };
    }
    const badge = progressLabel(), onCard = progressLabel();
    el.querySelector('summary').append(badge);
    card.append(onCard);
    const day = { id, el, sheet, rows, full, hide, all, tally, badge, onCard, doneNote };
    days.set(id, day);
    all.input.onchange = () => mark(id, day.active, all.input.checked);
    hide.input.onchange = () => paint();
  }

  // The manual checkmark is independent of the last verified save snapshot.
  const itemReport=make('div','cp-item-report');
  itemReport.hidden=true;
  byId('cp-metrics').before(itemReport);
  let catalog=null, loading, drawn, drawnFull, drawnPrevious, drawnTime;
  function loadCatalog(){
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=panel.dataset.catalog;
      script.onload=()=>{if(typeof jdTimelineTargets==='undefined'){loading=null;reject(Error('catalog'));return}
        catalog={records:jdTimelineDays,groups:jdTimelineGroups,targets:jdTimelineTargets};resolve()};
      script.onerror=()=>{loading=null;reject(Error('catalog'))};
      document.head.append(script);
    });
    return loading;
  }
  function itemLine(row,owned,previous){
    const ids=catalog.groups[row.key], missing=ids.filter(id=>!owned.has(id)), found=ids.filter(id=>owned.has(id));
    const holder=make('span','cp-item-line'),list=make('span','cp-item-list');
    list.hidden=true;
    list.id='cp-list-'+ids[0];
    const count=make('span','cp-fraction',found.length+' / '+ids.length);
    if(previous){
      holder.classList.add('cp-previous');
      count.textContent='上次 '+count.textContent;
    }
    holder.append(count);
    const switches=[];
    function toggle(label,values,kind){
      const button=make('button','cp-item-toggle '+kind,label+' '+values.length);
      button.type='button';
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls',list.id);
      button.setAttribute('aria-label',row.key.replace('/',' ')+' '+label+' '+values.length+' 项，展开含剧透');
      button.onclick=()=>{
        const open=button.getAttribute('aria-expanded')!=='true';
        for(const entry of switches)entry.setAttribute('aria-expanded','false');
        button.setAttribute('aria-expanded',String(open));
        list.replaceChildren();list.hidden=!open;
        if(!open)return;
        for(const id of values){
          const [place,name,href]=catalog.targets[id];
          const line=make('span','cp-item');
          const a=make('a','',name+' ↗');
          a.href=href;a.target='_blank';a.rel='noopener noreferrer';
          line.append(make('span','cp-place',place),a);
          list.append(line);
        }
      };
      switches.push(button);holder.append(button);
    }
    if(!previous&&missing.length)toggle('还缺',missing,'missing');
    if(found.length)toggle(previous?'上次收集':'已收集',found,'owned');
    holder.append(list);
    row.block.querySelector('.cp-check').after(holder);
    row.items=holder;row.missing=previous?0:missing.length;
  }
  function paintItems(){
    if(state.items&&!catalog){
      itemReport.hidden=false;itemReport.textContent='正在读取逐项进度…';
      loadCatalog().then(paint,()=>{itemReport.textContent='明细加载失败，请刷新重试。原有勾选不受影响。'});return;
    }
    const rebuild=drawn!==state.items||drawnPrevious!==state.previous;
    if(!rebuild&&drawnFull===state.full&&drawnTime===state.syncedAt)return;
    drawn=state.items;
    drawnPrevious=state.previous;
    drawnFull=state.full;
    drawnTime=state.syncedAt;
    panel.classList.toggle('synced',!!drawn);
    if(!drawn)only.checked=false;
    byId('cp-only-wrap').hidden=!drawn;
    itemReport.replaceChildren();
    itemReport.hidden=!drawn;
    let collected=0,total=0,skipped=0,extraCount=null;
    for(const day of days.values()){
      day.missing=0;
      day.uncertain=false;
      day.itemLabel='';
      if(rebuild)for(const row of day.rows){
        row.items?.remove();row.items=null;row.missing=0;
      }
      if(!drawn)continue;
      const index=Number(day.id.slice(1)),ids=catalog.records[index];
      const verified=a=>Array.isArray(a)&&a.every(id=>ids.includes(id))&&new Set(a).size===a.length;
      const found=drawn[index-1];
      day.uncertain=!verified(found);
      const items=day.uncertain?drawnPrevious?.[index-1]:found;
      if(day.uncertain){
        day.itemLabel='存档待确认';
        skipped++;
        if(!verified(items))continue;
      }
      const owned=new Set(items);
      if(rebuild)for(const row of day.rows)itemLine(row,owned,day.uncertain);
      // Changing goals never trims saved IDs or deletes the optional manual check.
      const optional=day.full?catalog.groups['D14/文治']:[];
      const bonus=optional.filter(id=>owned.has(id)).length;
      const count=owned.size-(state.full?0:bonus);
      const target=ids.length-(state.full?0:optional.length);
      if(day.uncertain){
        day.itemLabel+=' · 上次 '+count+' 项';
        continue;
      }
      if(day.full)extraCount=bonus;
      day.missing=target-count;
      collected+=count;total+=target;
      day.itemLabel='存档 '+count+'/'+target+' 项';
    }
    if(!drawn)return;
    if(!total){
      itemReport.append(make('strong','','所有日期待确认，请重新同步存档。'));
      return;
    }
    const track=make('progress','cp-item-track');
    track.setAttribute('aria-label','存档已收集项数');
    track.max=total;track.value=collected;
    itemReport.append(make('strong','',(skipped?'可核对部分 ':'存档已收集 ')+collected+' / '+total+' 项'),
      make('span','','还缺 '+(total-collected)+' 项'+(skipped?' · '+skipped+' 天待确认':'')));
    if(Number.isSafeInteger(drawnTime)&&drawnTime>0&&drawnTime<8640000000000000){
      const label=new Date(drawnTime).toLocaleString('zh-CN',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
      itemReport.append(make('span','cp-when','上次同步 '+label));
    }
    itemReport.append(track);
    if(!state.full&&extraCount!==null)itemReport.append(make('span','cp-item-hint','D14 文治出行 '+extraCount+' / 5 项，切换到「完整剧情」可计入。'));
    if(skipped)itemReport.append(make('span','cp-item-hint','待确认日期不参与统计，标注「上次」的明细仅供参考。'));
    itemReport.append(make('span','cp-item-hint','「还缺」里的明细含剧透，补收后记得先在游戏里保存再同步。'));
  }

  function labelFor(day) {
    const label=manualLabel(day);
    return [day.itemLabel,label].filter(Boolean).join(' · ');
  }
  function manualLabel(day) {
    return day.complete ? '✓ 已核对' : day.count ? '已核对 ' + day.count + ' / ' + day.active.length + ' 组' : '';
  }
  const results = byId('completion-find-results');
  function updateResults() {
    for (const li of results.querySelectorAll('[data-result-day]')) {
      const day = days.get(li.dataset.resultDay);
      const title = li.querySelector('.finder-result-toggle > strong');
      if (!title || !day) continue;
      let status = title.querySelector('.cp-status');
      if (!status) { status = progressLabel(); title.append(status); }
      status.textContent = labelFor(day);
    }
  }
  results.addEventListener('completion-results', updateResults);

  // Keep tentative dates out of storage until the player applies them.
  const bulk = byId('cp-bulk'), toggle = byId('cp-toggle');
  const from = byId('cp-from'), to = byId('cp-to'), apply = byId('cp-apply');
  const chosen = new Set(), dates = [...days.keys()];
  let syncReceipt=null;
  function clearReceipt() {

    syncReceipt=null;
    byId('cp-undo').textContent='撤销';
    byId('cp-receipt').hidden = true;
  }
  function selectDays(ids, selected) {
    for (const id of ids) {
      if (selected && !days.get(id).complete) chosen.add(id);
      else chosen.delete(id);
    }
    paintBulk();
  }
  function picker(label, ids) {
    const button = make('button', '', label);
    button.type = 'button';
    button.onclick = () => selectDays(ids, ids.some(id => !days.get(id).complete && !chosen.has(id)));
    return button;
  }
  for (const [index, week] of Array.from(weeks.values()).entries()) {
    week.button = picker('第' + (index + 1) + '周', week.ids);
    byId('cp-grid').append(week.button);
    for (const id of week.ids) {
      from.add(new Option(id, id));
      to.add(new Option(id, id));
      const day = days.get(id);
      day.button = picker(id, [id]);
      byId('cp-grid').append(day.button);
    }
  }
  to.value = dates.at(-1);
  toggle.onclick = () => {
    dismissTransfer();
    bulk.hidden = !bulk.hidden;
    toggle.setAttribute('aria-expanded', String(!bulk.hidden));
    if (bulk.hidden) chosen.clear();
    else confirm.hidden = true;
    paintBulk();
  };
  byId('cp-range').onclick = () => {
    const a = dates.indexOf(from.value), b = dates.indexOf(to.value);
    selectDays(dates.slice(Math.min(a,b), Math.max(a,b)+1), true);
  };
  byId('cp-deselect').onclick = () => { chosen.clear(); paintBulk(); };
  function paintBulk() {
    if (bulk.hidden) return;
    for (const day of days.values()) {
      if (day.complete) chosen.delete(day.id);
      const button = day.button;
      button.disabled = day.complete;
      button.setAttribute('aria-pressed', String(chosen.has(day.id)));
      button.setAttribute('aria-label', day.id + '，' + (labelFor(day) || '未核对'));
      button.dataset.mark = day.complete ? '✓' : day.count ? '◐' : '';
    }
    for (const week of weeks.values()) {
      const available = week.ids.filter(id => !days.get(id).complete);
      const n = available.filter(id => chosen.has(id)).length;
      week.button.disabled = !available.length;
      week.button.setAttribute('aria-pressed', n && n !== available.length ? 'mixed' : String(n > 0));
    }
    byId('cp-d14').hidden = !chosen.has('D14');
    byId('cp-d14').textContent = state.full ? 'D14 按完整剧情的 20 项核对。' : 'D14 按原版中文的 15 项核对，文治出行另计。';
    apply.disabled = byId('cp-deselect').disabled = !chosen.size;
    apply.textContent = chosen.size ? '将 ' + chosen.size + ' 天标为已核对' : '请选择日期';
  }
  apply.onclick = () => {
    if (!chosen.size) return;

    const keys = new Set(state.done);
    for (const id of chosen) for (const row of days.get(id).active) keys.add(row.key);
    state.done = [...keys];
    chosen.clear();
    commit(true);
    byId('cp-undo').focus({preventScroll:true});
  };
  function paint() {
    goal.value=state.full?'full':'base';
    goal.disabled=broken;
    paintItems();
    const active=!!drawn&&only.checked&&calendar.some(hasGap);
    const keys = new Set(state.done);
    let count = 0, total = 0, finished = 0;
    for (const day of days.values()) {
      if (day.full) day.full.input.checked = state.full;
      day.active = day.rows.filter(row => !row.extra || state.full);
      day.count = day.active.filter(row => keys.has(row.key)).length;
      day.complete = !!day.active.length && day.count === day.active.length;
      finished += Number(day.complete);
      total += day.active.length;
      count += day.count;
      day.tally.textContent = (day.itemLabel?day.itemLabel+' · ':'')+'已核对 ' + day.count + ' / ' + day.active.length + ' 组';
      day.hide.label.hidden=active;
      day.doneNote.hidden=active||!day.complete||!day.hide.input.checked;
      day.all.input.checked = day.complete;
      day.all.input.indeterminate = !!day.count && !day.complete;
      day.badge.textContent = day.onCard.textContent = labelFor(day);
      for (const row of day.rows) {
        const enabled = !row.extra || state.full;
        row.input.disabled = !enabled;
        row.input.checked = enabled && keys.has(row.key);
        row.block.hidden=active?(!enabled||!row.missing):day.hide.input.checked&&(!enabled||row.input.checked);
        const owned=row.items?.querySelector('.owned');
        if(owned){
          if(active&&owned.getAttribute('aria-expanded')==='true'){
            owned.setAttribute('aria-expanded','false');
            const list=row.items.querySelector('.cp-item-list');
            list.hidden=true;list.replaceChildren();
          }
          owned.hidden=active;
        }
        row.block.classList.toggle('cp-done', row.input.checked);
        row.block.classList.toggle('cp-excluded', !enabled);
      }
      for (const ul of day.sheet.querySelectorAll(':scope > ul')) {
        ul.hidden = !ul.querySelector('li:not([hidden])');
        const p = ul.previousElementSibling;
        if (p?.matches('p:not(.cp-row)')) p.hidden = ul.hidden;
        if (p?.previousElementSibling?.matches('.cp-parent')) p.previousElementSibling.hidden = ul.hidden && p.hidden;
      }
    }
    for (const week of weeks.values()) {
      const n = week.ids.filter(id => days.get(id).complete).length;
      week.label.textContent = n ? '已核对 ' + n + ' / ' + week.ids.length + ' 天' : '';
    }
    byId('cp-total').textContent = finished + ' / ' + days.size + ' 天 · ' + count + ' / ' + total + ' 组';
    const track = byId('cp-track');
    track.max = total;
    track.value = count;
    filterDays(active);
    if(broken)byId('cp-resume').hidden=true;
    byId('cp-reset').disabled = !state.done.length && !state.items;
    byId('cp-confirm').querySelector('strong').textContent=state.items?'清空勾选和逐项明细？这会替换上次的恢复点，不改游戏存档。':'清空全部勾选？这会替换上次的恢复点。';
    byId('cp-full-export').hidden=!state.items||broken;
    byId('cp-export').disabled=broken;
    byId('cp-toggle').disabled=broken;
    if(broken)byId('cp-total').textContent='暂时不可用';
    for(const d of calendar){
      d.all.input.disabled=broken;
      if(d.full)d.full.input.disabled=broken;
      if(broken)for(const row of d.rows)row.input.disabled=true;
    }
    if(!saved)byId('cp-storage').textContent = '浏览器存储不可用，当前勾选仅在本页有效。';
    updateResults();
    paintBulk();
  }
  const confirm = byId('cp-confirm');
  const transfer = byId('cp-transfer'), file = byId('cp-file');
  const validKeys = new Set([...days.values()].flatMap(day => day.rows.map(row => row.key)));
  let incoming = null, readId = 0;
  byId('cp-export').onclick=()=>download(false);
  byId('cp-full-export').onclick=()=>download(true);
  function download(full){
    if(broken||full&&!state.items)return;
    const data=JSON.stringify(full?{format:portableFormat,...pickProgress(state)}:
      {format:store,done:state.done,last:state.last,full:state.full},null,2);
    const url = URL.createObjectURL(new Blob([data], { type:'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = (full?'jurodo-full-1.3.1-':'jurodo-checklist-1.3.1-') + new Date().toISOString().slice(0,10) + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  const preview=byId('cp-preview'), accept=byId('cp-replace'), cancel=byId('cp-dismiss');
  const exact=byId('cp-exact'), changes=byId('cp-changes'), overlay=byId('cp-drop');
  const guard=lossGuard(byId('cp-loss'));
  let recovering=false;
  let baseRaw, pendingRows, opener=byId('cp-pick');
  function dismissTransfer(){
    readId++;recovering=false;guard.show('',accept);
    incoming=null;
    pendingRows=null;
    changes.ontoggle=null;
    preview.textContent='';
    byId('cp-kind').textContent='';
    file.value='';
    exact.checked=false;
    byId('cp-exact-wrap').hidden=changes.hidden=accept.hidden=transfer.hidden=true;
    changes.open=false;
    byId('cp-diff').replaceChildren();
    cancel.textContent='取消';
  }
  function error(message){
    dismissTransfer();
    byId('cp-kind').textContent='进度未更改';
    preview.textContent=message;
    cancel.textContent='关闭';
    transfer.hidden=false;
  }
  function reviewSave(){
    const strict=syncPlan(pendingRows,state,true);
    const conflicts=strict.remove.length;
    const plan=exact.checked?strict:syncPlan(pendingRows,state,false);
    const {add,remove,skip,itemChange,next}=plan;
    const changed=add.length+remove.length, current=!changed&&!itemChange;
    const count=plan.collected;
    if(skip.length===dates.length)return error('所有日期都待确认，请回到游戏时间线重新保存后再试。');
    byId('cp-kind').textContent='游戏存档 · 已收集 '+count+' 项 · '+(state.full?'完整剧情':'原版中文');
    preview.textContent='清单以 1.3.1 为准，修改版的结果可能不准确。'+(current?'清单已是最新。':
      '同步逐项明细时，'+(add.length?'自动勾选 '+add.length+' 组，':'')+
      (remove.length?'取消 '+remove.length+' 组勾选。':'保留原有勾选。'))+
      deltaText(state,next)+(skip.length?' '+skip.join('、')+' 的记录待确认，保留原有勾选。':'');
    byId('cp-exact-wrap').hidden=!conflicts;
    byId('cp-exact-caption').textContent='以存档为准，取消 '+conflicts+' 个未收齐组的勾选';
    changes.hidden=!changed;
    byId('cp-diff').replaceChildren();
    changes.ontoggle=()=>{
      const diff=byId('cp-diff');
      diff.replaceChildren();
      if(!changes.open||changes.hidden)return;
      for(const [label,keys] of [['新增',add],['取消',remove]]){
        if(keys.length)diff.append(make('div','',label+'　'+keys.map(k=>k.replace('/',' ')).join('、')));
      }
    };
    changes.ontoggle();
    guard.show(compareProgress(state,next),accept);
    accept.hidden=current;
    accept.textContent=remove.length?'确认同步并取消 '+remove.length+' 组勾选':'确认同步';
    cancel.textContent=current?'关闭':'取消';
    incoming=current?null:next;
  }
  exact.onchange=()=>{if(pendingRows)reviewSave()};
  async function receive(files){
    const source=files[0], n=files.length;
    if(!source)return;
    if(!bulk.hidden)toggle.click();
    dismissTransfer();
    confirm.hidden=true;
    const ticket=readId;
    byId('cp-kind').textContent='正在本地读取…';
    preview.textContent='';
    transfer.hidden=false;
    transfer.focus({preventScroll:true});
    transfer.scrollIntoView({block:'center'});
    if(n!==1)return error('请一次选择一个文件。游戏存档只需要 file1.rmmzsave。');
    if(!saved)return error('浏览器需要允许本地存储才能保存进度。');
    try{baseRaw=progressRaw(valid);if(baseRaw!==currentRaw){changedElsewhere();return}}catch{return error('无法读取当前进度。')}
    if(/\.json$/i.test(source.name)){
      try{
        if(source.size>65536)throw Error();
        const data=JSON.parse(await source.text());
        if(ticket!==readId)return;
        const full=[portableFormat,legacyStore+'.snapshot.1'].includes(data?.format);
        if(!valid(data)||(!full&&![store,legacyStore].includes(data.format))||full!==!!data.items)throw Error();
        previewBackup(full?pickProgress(data):{...pickProgress(state),...pickProgress(data)},full);
      }catch{if(ticket===readId)error('备份格式或内容不完整。请使用本站导出的勾选备份或完整备份 (.json)。游戏进度请选 file1.rmmzsave。')}
      return;
    }
    if(broken)return error('请先恢复本地进度，若只想查看缺项，也可直接用存档体检。');
    try{
      if(/\.rpgsave$/i.test(source.name))throw Error('mv');
      if(!/\.rmmzsave$/i.test(source.name))throw Error('name');
      // The preview uses local IDs only. paintItems loads names after confirmation.
      const rows=await decode(source);
      if(ticket!==readId)return;
      pendingRows=rows;
      reviewSave();
    }catch(e){
      if(ticket!==readId)return;
      error(e.message==='name'?'请拖入 file1.rmmzsave 或本站导出的备份 (.json)。':readError(e));
    }
  }
  function previewBackup(next,full){
    incoming=next;
    byId('cp-kind').textContent=(recovering?'恢复点':full?'完整备份':'勾选备份')+' · '+
      (full?describe(next):next.done.length+' 组勾选');
    preview.textContent=(broken?'将覆盖无法识别的本地记录，此操作不能撤销。':
      '将替换当前 '+state.done.length+' 组勾选。')+'D14 按'+(next.full?'完整剧情':'原版中文')+'核对。'+
      (full?(next.items?'逐项明细也会一起恢复。':'这个恢复点没有逐项明细。'):state.items?'已同步的逐项明细保持不变。':'勾选备份不含存档明细。');
    guard.show(full?compareProgress(state,next):'',accept);
    accept.textContent=broken?'确认覆盖异常记录':recovering?'确认恢复进度':'确认恢复备份';
    accept.hidden=false;
  }
  byId('cp-recover').onclick=()=>{
    if(!checkpoint)return;
    if(!bulk.hidden)toggle.click();
    dismissTransfer();confirm.hidden=true;opener=byId('cp-recover');
    baseRaw=currentRaw;recovering=true;
    previewBackup(checkpoint.before,true);
    transfer.hidden=false;
    transfer.focus({preventScroll:true});transfer.scrollIntoView({block:'center'});
  };
  for(const id of ['cp-pick','cp-import']){
    byId(id).onclick=e=>{
      opener=e.currentTarget;
      file.value='';
      file.click();
    };
  }
  file.onchange=e=>{
    e.stopPropagation();
    receive(file.files);
  };
  window.addEventListener('pagehide',dismissTransfer);
  const hasFiles=e=>e.dataTransfer?.types.includes('Files');
  for(const type of ['dragenter','dragover'])window.addEventListener(type,e=>{
    if(!hasFiles(e))return;
    e.preventDefault();e.dataTransfer.dropEffect='copy';overlay.hidden=false;
  },true);
  window.addEventListener('dragleave',e=>{if(!e.relatedTarget)overlay.hidden=true});
  window.addEventListener('dragend',()=>overlay.hidden=true);
  window.addEventListener('drop',e=>{
    overlay.hidden=true;
    if(!hasFiles(e))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    opener=byId('cp-pick');
    receive(e.dataTransfer.files);
  },true);
  cancel.onclick=()=>{dismissTransfer();opener.focus()};
  transfer.onkeydown=e=>{if(e.key==='Escape')cancel.click()};
  accept.onclick=()=>{
    if(!incoming||!guard.allowed()||baseRaw!==currentRaw)return;
    if(pendingRows)incoming.syncedAt=Date.now();
    if(saveNext(incoming,pendingRows?'sync':recovering?'recover':'restore')&&syncReceipt)
      byId('cp-undo').focus({preventScroll:true});
  };

  const only=byId('cp-only'), form=byId('completion-find-form'), resume=byId('cp-resume');
  const recentKey=store+'.resume';
  let recent='', previousFilter=false, filteredSnapshot, filteredGoal;
  function readRecent(){
    try{return localStorage.getItem(recentKey)||''}catch{return ''}
  }
  recent=readRecent();
  window.addEventListener('storage',event=>{
    if(event.key===recentKey||event.key===null){recent=readRecent();updateResume()}
  });
  function remember(id){
    recent=id;
    try{if(id)localStorage.setItem(recentKey,id);else localStorage.removeItem(recentKey)}catch{}
    updateResume();
  }
  const calendar=[...days.values()];
  function hasGap(day){return day.missing>0}
  function nextGap(day,includeSelf){
    const i=calendar.indexOf(day);
    const order=i<0?calendar:[...calendar.slice(i+Number(!includeSelf)),...calendar.slice(0,i)];
    return order.find(hasGap);
  }
  function go(day){
    form.dispatchEvent(new Event('cp-restore'));
    const week=day.el.closest('details[name="completion-week"]');
    week.open=day.el.open=day.sheet.open=true;
    history.replaceState(history.state,'','#'+day.sheet.id);
    if(drawn&&!only.checked&&day.hide.input.checked){
      day.hide.input.checked=false;
      paint();
    }
    const target=drawn?(day.active.find(r=>r.missing&&r.key===recent)||day.active.find(r=>r.missing)):
      day.active.find(r=>r.key===recent&&!r.block.hidden);
    const focus=target?.items?.querySelector('.missing')||target?.input||day.sheet.querySelector('summary');
    focus.focus({preventScroll:true});
    (target?.block||day.sheet).scrollIntoView({block:target?'center':'start'});
    remember(target?.key||day.id);
  }
  function updateResume(){
    const last=days.get(recent.split('/')[0])||days.get(state.last);
    const pending=calendar.filter(d=>!d.complete);
    const next=drawn?nextGap(last,true):(last&&!last.complete?last:pending.find(d=>d.count)||pending[0]);
    resume.hidden=broken||!next||!!(state.items&&!catalog);
    if(next){
      resume.href='#'+next.sheet.id;
      resume.textContent=(drawn?'继续补收 ':next.count?'继续核对 ':'开始核对 ')+next.id+' →';
      resume.onclick=e=>{
        if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
        e.preventDefault();go(next);
      };
    }
    if(location.hash==='#cp-resume'&&(!state.items||catalog)){
      if(next&&!broken)requestAnimationFrame(()=>go(next));
      else history.replaceState(history.state,'','#completion-progress');
    }
  }
  for(const day of calendar){
    day.forward=make('a','cp-forward');
    day.sheet.append(day.forward);
    day.sheet.addEventListener('click',e=>{
      if(e.target.closest('.cp-item-toggle,.cp-item a')){
        const block=e.target.closest('.cp-row');
        remember(day.rows.find(row=>row.block===block)?.key||day.id);
      }else if(e.target.closest('summary')&&recent.split('/')[0]!==day.id)remember(day.id);
    });
  }
  function filterDays(active){
    const gaps=calendar.filter(hasGap);
    const uncertain=calendar.filter(d=>d.uncertain).length;
    if(!gaps.length)only.checked=false;
    byId('cp-only-wrap').hidden=!gaps.length;
    const status=byId('cp-filter-status');
    status.hidden=!drawn||(!active&&gaps.length>0);
    status.textContent=(gaps.length?'正在显示有缺项的 '+gaps.length+' 天。取消「只看缺项」可查看全部日期。':
      uncertain?'已核对日期没有缺项。':'当前目标已收齐。')+(uncertain?'另有 '+uncertain+' 天待确认。':'');
    for(const day of calendar){
      const hide=active&&!hasGap(day);
      day.el.hidden=day.onCard.closest('p').hidden=hide;
      const next=drawn&&hasGap(day)&&nextGap(day,false);
      day.forward.hidden=!next;
      if(next){
        day.forward.href='#'+next.sheet.id;
        day.forward.textContent='下一处缺项 · '+next.id+' →';
        day.forward.onclick=e=>{e.preventDefault();go(next)};
      }
    }
    for(const [week,info] of weeks)week.hidden=active&&info.ids.every(id=>days.get(id).el.hidden);
    if(previousFilter!==active||active&&(filteredSnapshot!==drawn||filteredGoal!==state.full)){
      previousFilter=active;filteredSnapshot=drawn;filteredGoal=state.full;
      form.dispatchEvent(new Event('cp-filter'));
    }
    updateResume();
  }
  only.onchange=()=>paint();
  function revealLink(hash){
    if(hash==='#cp-backup')byId('cp-backup').open=true;
    if(!only.checked||!hash.startsWith('#completion-'))return;
    const target=byId(hash.slice(1));
    if(target?.closest('details[hidden]')){only.checked=false;paint()}
  }
  window.addEventListener('hashchange',()=>revealLink(location.hash));
  revealLink(location.hash);

  byId('cp-reset').onclick = () => {
    dismissTransfer();
    if (!bulk.hidden) toggle.click();
    confirm.hidden = false;
    byId('cp-cancel').focus();
  };
  function dismiss() { confirm.hidden = true; byId('cp-reset').focus(); }
  byId('cp-cancel').onclick = dismiss;
  confirm.onkeydown = e => { if (e.key === 'Escape') dismiss(); };
  byId('cp-clear').onclick = () => {
    for(const day of days.values())day.hide.input.checked=false;
    confirm.hidden=true;
    const next={...empty(),full:state.full};
    if(saved)saveNext(next,'clear');
    else{state=next;commit()}
    byId('cp-resume').focus();
  };
  // One atomic write for current progress and its rollback point, shared by both pages.
  const recordIds=jdTimelineDays;
  const valid=p=>validProgress(p,k=>validKeys.has(k),recordIds);
  const warning=byId('cp-warning');
  const kindNames=new Map([['sync','同步'],['clear','重置'],['bulk','批量勾选'],['restore','恢复备份'],['recover','恢复进度']]);
  const describe=p=>p.done.length+' 组勾选'+(p.items?' · 已收集 '+p.items.reduce((n,a)=>n+(a?.length||0),0)+' 项':' · 无逐项明细');
  const defaultNote=byId('cp-storage').textContent;
  let currentRaw=null,checkpoint=null,broken=false;
  function warn(text){
    warning.hidden=!text;
    warning.textContent=text;
  }
  function commit(batch=false){
    const previewing=!!pendingRows&&!batch;
    if(!previewing)dismissTransfer();
    if(!saved){clearReceipt();paint();return}
    if(broken){sync();return}
    if(batch){saveNext(state,'bulk');return}
    try{
      if(progressRaw(valid)!==currentRaw){changedElsewhere();return}
      const value={...state};
      if(checkpoint)value.recovery=checkpoint;
      const raw=JSON.stringify(value);
      localStorage.setItem(store,raw);
      currentRaw=raw;
      clearReceipt();warn('');paint();
      if(previewing){baseRaw=raw;exact.checked=false;guard.show('',accept);reviewSave()}
    }catch{
      sync();warn('勾选未能保存，已恢复之前的记录。请检查浏览器存储权限或可用空间。');
    }
  }
  function changedElsewhere(){
    sync();
    if(!broken)warn('另一页更新了补收进度，已载入最新记录。请重新核对后再操作。');
  }
  function saveNext(next,kind){
    try{
      if(progressRaw(valid)!==currentRaw){changedElsewhere();return false}
      if(!valid(next))throw Error('invalid');
      const value=pickProgress(next);
      if(!broken){
        const before=currentRaw===null?empty():JSON.parse(currentRaw);
        value[kind==='sync'?'syncUndo':'pendingUndo']=makeCheckpoint(before,currentRaw,kind);
      }
      localStorage.setItem(store,JSON.stringify(value));
    }catch{
      sync();warn('未能保存，原有进度没有改变。请检查浏览器存储权限或可用空间。');return false;
    }
    if(kind==='clear'||kind==='recover'||kind==='restore')remember('');
    sync();
    if(!syncReceipt&&saved&&!broken)warn('已恢复补收进度。');
    return true;
  }
  function sync(){
    dismissTransfer();clearReceipt();chosen.clear();
    warn('');confirm.hidden=true;
    checkpoint=null;broken=false;saved=true;
    byId('cp-storage').textContent=defaultNote;
    let data;
    try{currentRaw=progressRaw(valid)}
    catch{saved=false;currentRaw=null}
    if(saved){
      try{data=currentRaw===null?empty():JSON.parse(currentRaw)}catch{data=null}
      const direct=readCheckpoint(data?.syncUndo,valid)||readCheckpoint(data?.pendingUndo,valid);
      checkpoint=direct||readCheckpoint(data?.recovery,valid);
      broken=!valid(data);
      if(broken){
        state=empty();
        byId('cp-backup').open=true;
        warn('本地进度无法识别，已暂停写入。'+(checkpoint?'可预览上一次的恢复点。':'请从本站导出的 JSON 备份恢复。')+' 确认恢复前不会覆盖原记录。');
      }else{
        state=pickProgress(data);
        if(direct){
          const kind=kindNames.get(direct.kind)||(data.syncUndo?'同步':'操作');
          syncReceipt={...direct,raw:currentRaw};
          byId('cp-notice').textContent='已'+kind+'。'+(data.syncUndo?deltaText(direct.before,state):'')+'下次修改前可撤销。';
          byId('cp-undo').textContent='撤销'+kind;
          byId('cp-receipt').hidden=false;
        }
      }
    }
    const history=byId('cp-history');
    history.hidden=!checkpoint;
    if(checkpoint){
      const date=Number.isSafeInteger(checkpoint.at)&&checkpoint.at>0&&checkpoint.at<8640000000000000?
        new Date(checkpoint.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' ':'';
      byId('cp-history-note').textContent='最近一次恢复点 · '+date+(kindNames.get(checkpoint.kind)||'同步')+'前 · '+describe(checkpoint.before)+'。仅保留最近一次，建议先导出备份。';
    }
    paint();
  }
  byId('cp-undo').onclick=()=>{
    if(!syncReceipt)return;
    try{
      if(progressRaw(valid)!==syncReceipt.raw){changedElsewhere();return}
      revertProgress(syncReceipt);
    }catch{warn('无法撤销，当前进度未变。请检查浏览器存储后再试。');return}
    remember('');sync();toggle.focus({preventScroll:true});
  };
  window.addEventListener('storage',e=>{
    if(e.key===legacyStore){
      if(currentRaw===null)sync();
      else warn('旧版页面修改了勾选。新版进度未被覆盖，后续请使用刷新后的页面。');
      return;
    }
    if(e.key&&e.key!==store)return;
    if(!transfer.hidden||!confirm.hidden||chosen.size)changedElsewhere();
    else sync();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});

  sync();
  panel.hidden = false;
})();
