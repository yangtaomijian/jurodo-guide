const jdSaveCore = (() => {
  'use strict';
  const records=jdTimelineDays, groups=jdTimelineGroups;
  const extras=groups['D14/文治'];
  function inspect(data) {
    const v=data?.variables?._data, items=data?.party?._items;
    if (data?.system?.['@']!=='Game_System' || data.variables?.['@']!=='Game_Variables' ||
        data.party?.['@']!=='Game_Party' || !Array.isArray(v) || !items ||
        typeof items!=='object' || Array.isArray(items)) throw Error('format');
    if(data.system._versionId!==74070769) throw Error('version');
    const rows=Object.entries(records).map(([key,ids])=>{
      const day=Number(key), total=ids.length, count=v[4100+2*day], limit=v[4099+2*day];
      const valid=x=>Number.isSafeInteger(x)&&x>=0;
      const malformed=ids.some(id=>Object.hasOwn(items,id)&&(!valid(items[id])||items[id]>99));
      const missing=ids.filter(id=>!valid(items[id])||items[id]===0);
      const seen=total-missing.length;
      const base=day===14 ? 15-missing.filter(id=>!extras.includes(id)).length : null;
      const allowed=limit===total || (day===14 && limit===Math.max(15,seen) && limit<=20);
      let reason='';
      if (malformed) reason='这一天的收集记录格式异常。';
      else if (count==null || !limit) reason='这一天的计数或目标尚未记录。';
      else if (!valid(count)||!allowed) reason='这一天的计数或目标与已知规则不符。';
      else if (count!==seen) reason='存档计数为 '+count+' 项，能核对到的记录为 '+seen+' 项。';
      const state=reason?'check':missing.length?'pending':'done';
      return {day,total,seen,base,reason,state,missing:reason?[]:missing,
              count:valid(count)?count:null,limit:allowed?limit:null};
    });
    if(rows.every(r=>r.limit===null&&r.count===null)) throw Error('empty');
    return rows;
  }
  function readError(error){
    const messages={
      mv:'这是 RPG Maker MV 常用的 .rpgsave 文件。本工具只读取《兽劳动》的 file1.rmmzsave，改后缀也不能转换存档。',
      settings:'config 和 global 里没有补收进度。请在同一个文件夹里选 file1.rmmzsave。',
      guide:'这是 JSON 文件。要恢复备份，请到「补收清单」选择「恢复备份」。',
      name:'请选择游戏 save 文件夹里的 file1.rmmzsave，或它的副本。',
      size:'超过本地读取上限（文件 4 MB，解压后 16 MB）。请选择单个原始存档。',
      zero:'这是空文件。请等游戏保存完成，再复制一次 file1.rmmzsave。',
      version:'无法确认这个存档的版本标记。已核对 1.3.0 和 1.3.1，其他版本请先用手动清单。',
      support:'当前浏览器不支持本地解压。可换用新版浏览器，或先手动勾选。',
      empty:'还没有时间线记录。请在游戏时间线右上角保存后重试。',
      read:'文件可能被移动或无法读取。请复制到桌面后重新选择。',
      format:'无法识别《兽劳动》的进度数据。请确认选中了正确游戏的 file1.rmmzsave。'
    };
    return Object.hasOwn(messages,error.message)?messages[error.message]:
      '无法识别存档，文件可能不完整。请保留原文件，重新复制游戏保存的 file1.rmmzsave 再试。';
  }
  async function decode(file) {
    if (/^(global|config)(?:[.\s_-]|$)/i.test(file.name))throw Error('settings');
    if (/\.rpgsave$/i.test(file.name))throw Error('mv');
    if (/\.json$/i.test(file.name))throw Error('guide');
    if (!/\.rmmzsave$/i.test(file.name))throw Error('name');
    if(!file.size)throw Error('zero');
    if(file.size>4*1024*1024)throw Error('size');
    let stream;
    try{stream=new DecompressionStream('deflate')}catch{throw Error('support')}
    let raw;
    try{raw=new Uint8Array(await file.arrayBuffer())}catch{throw Error('read')}
    // MZ on desktop normally writes a UTF-8 encoded binary string. Some copies use the zlib bytes directly.
    let bytes=raw;
    try{
      const text=new TextDecoder('utf-8',{fatal:true}).decode(raw);
      if(!/[^\x00-\xff]/.test(text))bytes=Uint8Array.from(text,c=>c.charCodeAt(0));
    }catch{}
    if(bytes.length<6 || (bytes[0]&15)!==8 || (bytes[0]*256+bytes[1])%31)throw Error('damaged');
    const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
    const decoder=new TextDecoder('utf-8',{fatal:true});
    let size=0,json='';
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        if((size+=value.length)>16*1024*1024)throw Error('size');
        json+=decoder.decode(value,{stream:true});
      }
      json+=decoder.decode();
    }finally{await reader.cancel().catch(()=>{})}
    // Parse plain JSON only. Never instantiate game classes.
    const data=JSON.parse(json);
    const rows=inspect(data);
    // Require the standard MZ save sections as well as Jurodo's known timeline targets.
    for(const section of ['Screen','Timer','Switches','SelfSwitches','Actors','Map','Player']){
      const key=section[0].toLowerCase()+section.slice(1);
      if(data[key]?.['@']!=='Game_'+section)throw Error('format');
    }
    if(!rows.some(r=>r.limit!==null))throw Error('format');
    return rows;
  }
  // A snapshot contains only collected IDs by day. null means the count could not be verified.
  const checklistStore='jurodo.completion.1.3.1.v2';
  function syncPlan(rows, state, replace){
    const before=new Set(state.done), done=new Set(before);
    const add=[], remove=[], skip=[];
    let collected=0,complete=0;
    const ready=new Map();
    for(const row of rows){
      if(row.state==='check') skip.push('D'+row.day);
      else ready.set('D'+row.day,new Set(row.missing));
    }
    for(const [key,ids] of Object.entries(groups)){
      const missing=ready.get(key.split('/')[0]);
      if(!missing || (!state.full && key==='D14/文治')) continue;
      const count=ids.filter(id=>!missing.has(id)).length;
      collected+=count;
      if(count===ids.length){
        complete++;
        if(!before.has(key)){done.add(key);add.push(key)}
      }else if(replace && before.has(key)){
        done.delete(key);remove.push(key);
      }
    }
    const items=rows.map(row=>{
      const missing=ready.get('D'+row.day);
      return missing ? records[row.day].filter(id=>!missing.has(id)) : null;
    });
    const itemChange=JSON.stringify(items)!==JSON.stringify(state.items);
    const old=knownItems(state);
    const previous=items.map((a,i)=>a===null?old?.[i]??null:null);
    const next={done:[...done],last:state.last,full:state.full,items};
    if(previous.some(Array.isArray))next.previous=previous;
    return {add,remove,skip,collected,complete,itemChange,next};
  }
  function deltaText(before,next){
    const old=knownItems(before);
    if(!old||!next.items)return '';
    let added=0;
    next.items.forEach((ids,i)=>{
      if(old[i]&&ids)for(const id of ids){
        if((next.full||!extras.includes(id))&&!old[i].includes(id))added++;
      }
    });
    return added?'与上次可比的日期中新增 '+added+' 项。':'';
  }
  // Keep at most one level of history. Never serialize a file, filename or game object.
  const legacyStore='jurodo.completion.1.3.1.v1';
  // Never write v1. An older page may still be open and saving only manual checks.
  function progressRaw(valid){
    const current=localStorage.getItem(checklistStore);
    if(current!==null)return current;
    const legacy=localStorage.getItem(legacyStore);
    if(legacy===null)return null;
    let old;
    try{old=JSON.parse(legacy)}catch{return legacy}
    if(!valid(old))return legacy;
    const migrated=pickProgress(old);
    for(const key of ['syncUndo','pendingUndo','recovery']){
      const point=readCheckpoint(old[key],valid);
      if(point){migrated[key]=point;break}
    }
    const raw=JSON.stringify(migrated);
    if(localStorage.getItem(checklistStore)===null){
      try{localStorage.setItem(checklistStore,raw)}catch{return legacy}
    }
    return localStorage.getItem(checklistStore);
  }
  function revertProgress(undo){
    if(undo.empty&&localStorage.getItem(legacyStore)===null)localStorage.removeItem(checklistStore);
    else localStorage.setItem(checklistStore,JSON.stringify(undo.before));
  }
  const portableFormat=checklistStore+'.snapshot.1';
  function pickProgress(p){
    return {done:p.done,last:p.last,full:p.full,...(p.items?{items:p.items}:{}),...(p.syncedAt?{syncedAt:p.syncedAt}:{}),...(p.previous?{previous:p.previous}:{})};
  }
  function validProgress(p,hasKey,ids){
    const dayList=a=>Array.isArray(a)&&a.length===35&&a.some(Array.isArray)&&a.every((entry,i)=>
      entry===null||Array.isArray(entry)&&entry.length<=ids[i+1].length&&new Set(entry).size===entry.length&&
      entry.every(id=>ids[i+1].includes(id)));
    return !!p&&Array.isArray(p.done)&&p.done.length<=170&&new Set(p.done).size===p.done.length&&
      p.done.every(k=>typeof k==='string'&&hasKey(k))&&typeof p.full==='boolean'&&
      typeof p.last==='string'&&(p.last===''||/^D(?:[1-9]|[12]\d|3[0-5])$/.test(p.last))&&
      (p.items===undefined||dayList(p.items))&&
      (p.previous===undefined||p.items&&dayList(p.previous)&&p.previous.every((a,i)=>a===null||p.items[i]===null))&&
      (p.syncedAt===undefined||!!p.items&&Number.isSafeInteger(p.syncedAt)&&p.syncedAt>0&&p.syncedAt<8640000000000000);
  }
  function knownItems(p){
    return p.items?.map((a,i)=>a??p.previous?.[i]??null);
  }
  function makeCheckpoint(before,raw,kind){
    return {before:pickProgress(before),empty:raw===null,kind,at:Date.now()};
  }
  function readCheckpoint(c,valid){
    if(!c||typeof c.empty!=='boolean'||!valid(c.before))return null;
    const {done,last,full,items}=c.before;
    if(c.empty&&(done.length||last||full||items))return null;
    return {before:pickProgress(c.before),empty:c.empty,kind:typeof c.kind==='string'?c.kind.slice(0,16):undefined,at:Number.isSafeInteger(c.at)?c.at:undefined};
  }
  function compareItems(oldItems,newItems){
    if(!oldItems)return '';
    const missing=[],unknown=[];
    let lost=0;
    oldItems.forEach((previous,i)=>{
      if(!previous)return;
      const next=newItems?.[i];
      if(!next){unknown.push('D'+(i+1));return}
      const n=previous.filter(id=>!next.includes(id)).length;
      if(n){lost+=n;missing.push('D'+(i+1))}
    });
    const dates=xs=>xs.length<=5?xs.join('、'):xs.slice(0,4).join('、')+' 等 '+xs.length+' 天';
    return (lost?'这份记录少了之前收集的 '+lost+' 项（'+dates(missing)+'）。':'')+
      (unknown.length?dates(unknown)+' 无法核对，原有明细将无法恢复到清单。':'');
  }
  function compareProgress(old,next){
    const paused=[];
    old.items?.forEach((a,i)=>{
      if(a&&next.items?.[i]===null&&next.previous?.[i])paused.push('D'+(i+1));
    });
    const note=paused.length?(paused.length>5?paused.length+' 天':paused.join('、'))+' 这次无法核对，将保留上次明细，暂不计入总数。':'';
    return compareItems(knownItems(old),knownItems(next))+note;
  }
  function lossGuard(box){
    const check=box.querySelector('input');
    let warning='';
    return {
      show(message,button){
        if(warning!==message)check.checked=false;
        warning=message;box.hidden=!message;
        box.querySelector('strong').textContent=message;
        button.disabled=!!message&&!check.checked;
        check.onchange=()=>{button.disabled=!!warning&&!check.checked};
      },
      allowed:()=>!warning||check.checked
    };
  }

  return {extras,checklistStore,legacyStore,portableFormat,inspect,readError,decode,syncPlan,deltaText,progressRaw,revertProgress,pickProgress,validProgress,makeCheckpoint,readCheckpoint,compareProgress,lossGuard};
})();
