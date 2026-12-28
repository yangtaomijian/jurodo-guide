(()=>{
 const form=document.querySelector('#completion-find-form'),select=document.querySelector('#completion-find-day'),input=document.querySelector('#completion-find-query'),list=document.querySelector('#completion-find-results'),status=document.querySelector('#completion-find-status');
 const week=document.querySelector('#completion-find-week');
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
 const days=Array.from(document.querySelectorAll('details.completion-day')).map(el=>{
  const title=el.querySelector(':scope > summary').textContent.replace(/\s+/g,' ').trim();
  const paragraphs=Array.from(el.querySelectorAll('.day-route-content p, .day-route-content li')).filter(p=>!p.closest('.guide-jumps')).map(p=>({text:p.textContent.trim(),target:p.closest('details').id}));
  const day=el.dataset.day;
  return {el,day,title,paragraphs,text:norm(title+' '+el.dataset.lookup+' '+paragraphs.map(p=>p.text).join(' '))};
 });
 function dayOptions(){select.replaceChildren(new Option('全部日期',''));select.disabled=!week.value;if(week.value){const lo=(Number(week.value)-1)*7+1;for(let n=lo;n<lo+7;n++)select.append(new Option('D'+n,'D'+n));}}
 dayOptions();
 const matches=(d,t)=>/^d\d+$/.test(t)?d.day.toLowerCase()===t:d.text.includes(t);
 let mounted=null;
 function restore(){
  if(mounted){const {body,placeholder,states}=mounted;placeholder.replaceWith(body);states.forEach(([el,open])=>el.open=open);mounted=null;}
  list.querySelectorAll('.finder-inline-detail').forEach(el=>el.remove());
  list.querySelectorAll('.finder-result-toggle').forEach(el=>{el.setAttribute('aria-expanded','false');el.querySelector('.finder-toggle-hint').textContent='展开清单 ▾'});
  list.querySelectorAll('.finder-expanded').forEach(el=>el.classList.remove('finder-expanded'));
  list.classList.remove('has-expanded');
 }
 // Restore original nodes before the shared deep-link handler resolves their ancestors.
 window.addEventListener('hashchange',restore);
 form.addEventListener('cp-filter',search);
 form.addEventListener('cp-restore',restore);
 document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(link&&mounted)restore()},true);
  // Derived from opencc-js t2cn.5009384a6bdc. Regenerate with the dictionary.
  // One bit per U+4E00–9FFF character. Mark single keys and the last character
  // of every phrase not covered by one. Unknown Han uses OpenCC.
  const keyEnds = atob(
    'AAwCgEAAAAAAAQAAAAAAQAQIAEIAAAAAAAAAACgAAAAAAAAAAAAAAICBEAAAACAAQABAAAAAwAAGABAAIxAAAEELQgAACAQAAAIC' +
    'AAAAMCAAEEIDBKC4QCSCIkAwAQICF0MxgQAEhB2AEIQAgAIgAAAEBgAQBAAAACEAEAAAAgAAAAAAIAQBAJBIgCgAQLAAmLYCBAAC' +
    'AAACACBqDAIqCQAAAAAAoAIAAQIQAAAAACoAAAAGESAUABgAAAAMAAAACCAEgAAASAAEAQAAAAAAIAAAAAAAAAAQAAAAAAIDAACQ' +
    'AAAAAAAAAQCACMAEAAAAAEAABABcBAjARAAEAAJBAEAg2BAAwiEhAgAIJGGAFAOBECEC4EFcACcTAgAABAAAgChMgQAAAAAAgAAA' +
    'AAAAAAAAAAAAAAAIAAAAAAIBgQAgBEAgAIASAACMhAQUACCDAAQIEAFASUiASIjXBYYANAAAAAAlAABAAAABAIBWABAEAAAgAAAA' +
    'AAAgAABAAAAAAgAACgAAAAACAAAAQCAAAAAAAACAgAEwAAiAAAAAIIwJGQACEgQBAQgYAQAACACJAACAAABAAAAFAAAAxBpgAIBp' +
    'AAAAAIAAQCAIEBQRAAAAAAAAAgAAAAAAAAAAgFEgACCCAgQQAAAAAIEAAAAAYJIAkACFQQA1AAhUAQAAAQIIAAAAIAhIAAkAiIEI' +
    'GIBCAIQAAAAIAAAWQSDkDxIIAAAAFAAAAKgAUFEQAiEIBIAAEIJAAQMgAgAAAAAAAAAAAAAAIIAAAABAAAAAIAAAACAAAEAAAGAg' +
    'AAAAAAIABggAAAAYAAGQQBAoAIUYTEhUBARHBBBIRACAMgDAGAHEVYEAEQCAAkcAACgAQAAAAAAAAAAAAAAAAAAIAAQAAAAAAAIA' +
    'AAACAkAAAAAAAAkGAFgQgAoCAAAAAQAADADAAAAAIMAAgABgAAAAApAAgEgMAIEJoCgIDMiSDBgEC5CXfFCAUDocFAAAIECIAQAA' +
    'IAHMACAAABCAEgQAAAAIAAAAgAAAAAAAAAAEAgAoAAAAAAADAQEECAAA0IJAACERAAEIAAAIoEEAAAAAAAAAgAIAAAAAAAAAUAAA' +
    'AAAAAAAiDAAAAAACAAABAAAAAAAAAoACABCxAAAEABAEwICCAEQAAYAAAAAABAAABAgAACEgAAAAAAFARASAAigIAJBBSBAmAApC' +
    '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'
  );
  function needsConversion(text) {
    for (const ch of text.normalize('NFKC')) {
      if (!/\p{Script=Han}/u.test(ch)) continue;
      const i = ch.codePointAt(0) - 0x4e00;
      if (i < 0 || i >= 0x5200 || (keyEnds.charCodeAt(i >> 3) & (1 << (i & 7)))) return true;
    }
    return false;
  }

 let generation=0;
 async function search(){
  const current=++generation;
  restore();
  if(needsConversion(input.value) && typeof loadConverter==='function' && !convertSearchText){
   const value=input.value;
   list.hidden=true;
   status.textContent='正在加载繁简转换…';
   try {
    await loadConverter();
   } catch {
    if(current!==generation || value!==input.value)return;
    status.textContent='繁简转换加载失败，请重新搜索或改用简体字。';
    return;
   }
   if(current!==generation || value!==input.value)return;
  }
  const q=typeof normalize==='function'?normalize(input.value):norm(input.value),day=select.value;
  const request=typeof completionQuery==='function' && completionQuery(q,day);
  list.classList.toggle('finder-count',!!request);
  const tokens=request ? [request.day.toLowerCase()] : q.replace(/第?0*(\d+)天/g,'d$1').replace(/^d0+(\d+)/,'d$1').split(' ').filter(Boolean);
  list.replaceChildren();
  if(!q&&!day&&!week.value){list.hidden=true;status.textContent='选周次后可细选日期，也可直接输入关键词。';return;}
  const hits=days.filter(d=>!d.el.hidden&&(!week.value||Math.ceil(Number(d.day.slice(1))/7)===Number(week.value))&&(!day||d.day===day)&&tokens.every(t=>matches(d,t)));
  status.textContent=hits.length?'找到 '+hits.length+' 个日期，点击查看对应清单。':'没有匹配条目。可换用角色名、地点或较短的关键词。';
  if(!hits.length&&document.getElementById('cp-only')?.checked){
   status.textContent='当前缺项中没有匹配日期。取消「只看缺项」可查全部日期。';
   list.hidden=true;return;
  }
  if(request){
   const d=days.find(d=>d.day===request.day);
   const answer=d && completionAnswer(request,d.title);
   if(!answer || !hits.length){
    status.textContent=!answer?completionMismatch(request):'所查日期不在当前筛选范围内，请调整周次或日期。';
    list.hidden=true;
    return;
   }
   status.textContent=d.day+' · '+answer;
  }else if(/^\d+%$/.test(q)){
   status.textContent='加上日期即可反查项数，例如 D18 98%。';
   list.hidden=true;
   return;
  }
  list.hidden=!hits.length;
  for(const d of hits){
   const words=tokens.filter(t=>!/^d\d+$/.test(t));
   const p=d.paragraphs.find(p=>words.length&&words.some(t=>norm(p.text).includes(t)))||d.paragraphs[0];
   const li=document.createElement('li'),a=document.createElement('button'),strong=document.createElement('strong'),small=document.createElement('span');
   li.dataset.resultDay=d.day;
   const target=words.length?p.target:d.el.id;a.type='button';a.className='finder-result-toggle';a.setAttribute('aria-expanded','false');strong.textContent=d.title;
   let text=p.text,at=words.length?Math.max(0,...words.map(t=>norm(text).indexOf(t))):0;
   let start=Math.max(0,at-24);small.textContent=(start?'…':'')+text.slice(start,start+95)+(text.length>start+95?'…':'');
   if(request){
    const tips={
     D14:'原版中文按 15 项核对，官方解除补丁生效或使用日、英、韩语时按 20 项核对。',
     D18:'建议先核对笹吉的普通房间与秘密房间，再看斗次郎打电话后出现的两个回答。',
     D21:'卡在 97% 时，先查「从回家开始」的夜里上山。',
     D27:'卡在 93% 时，先查拒绝文治、递梁底和午休地点。'
    };
    const full=request.percent===100||request.missing===0;
    small.textContent=(full && d.day!=='D14'?'':(tips[d.day]||''))+
     (full?'勾选记录与游戏进度相互独立。':'百分比只能推算项数，具体漏项请展开核对。');
   }
   const hint=document.createElement('span');hint.className='finder-toggle-hint';hint.textContent='展开清单 ▾';a.append(strong,small,hint);li.append(a);list.append(li);
   a.onclick=()=>{
    const wasOpen=a.getAttribute('aria-expanded')==='true';
    restore();
    if(wasOpen)return;
    const panel=document.createElement('div');panel.className='finder-inline-detail';
    const body=d.el.querySelector(':scope > .day-route-content');
    const placeholder=document.createComment('completion finder original position');
    const states=Array.from(body.querySelectorAll('details')).map(el=>[el,el.open]);
    body.before(placeholder);mounted={body,placeholder,states};
    states.forEach(([el])=>el.open=true);
    const nav=document.createElement('div');nav.className='finder-detail-actions';
    const original=document.createElement('a');original.href='#'+target;original.textContent='前往原日期位置';
    const close=document.createElement('button');close.type='button';close.textContent='收起清单';close.onclick=()=>{a.click();a.focus()};
    nav.append(original,close);panel.append(body,nav);li.append(panel);
    a.setAttribute('aria-expanded','true');hint.textContent='收起清单 ▴';li.classList.add('finder-expanded');list.classList.add('has-expanded');
   };
  }
  list.dispatchEvent(new Event('completion-results'));
 }
 form.addEventListener('submit',e=>{e.preventDefault();search()});
 select.addEventListener('change',search);
 week.addEventListener('change',()=>{dayOptions();search()});
 input.addEventListener('input',e=>{if(!e.isComposing)search()});input.addEventListener('compositionend',search);
 document.querySelector('#completion-find-reset').onclick=()=>{input.value='';week.value='';dayOptions();search();input.focus()};
 document.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{week.value='';dayOptions();input.value=b.dataset.find;search()});
})();
