
window.addEventListener('load',()=>{
const main=document.querySelector('main.content');const entries=[...main.querySelectorAll('details.achievement-entry')];
for (const entry of entries) {
  const original = entry.dataset.official;
  if (!original) continue;
  const showOriginal = () => {
    if (!entry.open) return;
    const line = document.createElement('div');
    line.className = 'official-name';
    line.textContent = '官方简中「' + original + '」';
    entry.querySelector('summary').after(line);
    entry.removeEventListener('toggle', showOriginal);
  };
  entry.addEventListener('toggle', showOriginal);
  showOriginal();
}
const originals=[...main.children].filter(x=>x.id!=='title-block-header');const wrapper=document.createElement('div');wrapper.className='af-original';originals.forEach(x=>wrapper.append(x));main.append(wrapper);
const box=document.createElement('section');box.className='af-tools';box.setAttribute('aria-label','页内查找成就');box.innerHTML='<label for="af-q">在 134 项成就中查找</label><input id="af-q" class="af-query" type="search" placeholder="名称、译名或编号，例如 #92" autocomplete="off"><div class="af-row"><label for="af-week">周次</label><select id="af-week"><option value="">全部</option><option value="1">第 1 周</option><option value="2">第 2 周</option><option value="3">第 3 周</option><option value="4">第 4 周</option><option value="5">第 5 周</option><option value="extra">番外</option><option value="system">系统 / 小游戏</option></select><label for="af-day">日期</label><select id="af-day"><option value="">全部日期</option></select><label><input id="af-revoke" type="checkbox"> 只看可撤销</label><button id="af-reset" type="button">清除筛选</button></div><p class="af-status" role="status" aria-live="polite">按周浏览，或输入线索直接筛选。</p>';
wrapper.before(box);const results=document.createElement('div');results.className='af-results';results.hidden=true;wrapper.before(results);
const q=box.querySelector('input[type=search]'),day=box.querySelector('#af-day'),rev=box.querySelector('#af-revoke'),status=box.querySelector('[role=status]');
const week=box.querySelector('#af-week');const days=[...new Set(entries.map(e=>!e.dataset.day?'system':Number(e.dataset.day.slice(1))>35?'extra':e.dataset.day))].sort((a,b)=>(Number(a.slice(1))||99)-(Number(b.slice(1))||99));function dayOptions(){day.replaceChildren(new Option('全部日期',''));day.disabled=!/^[1-5]$/.test(week.value);if(!day.disabled){let lo=(Number(week.value)-1)*7+1;for(let n=lo;n<lo+7;n++){let d='D'+n;if(days.includes(d))day.append(new Option(d,d))}}}dayOptions();
const norm=s=>s.normalize('NFKC').toLowerCase().trim();const records=entries.map(e=>({el:e,words:norm([e.textContent,e.dataset.lookup,e.dataset.official].join(' ')),revoke:e.querySelector('summary').textContent.includes('可撤销')}));
const homes=entries.map(el=>{const marker=document.createComment('entry-position');el.before(marker);return {el,marker}});
function restoreEntries(){for(const {el,marker} of homes){el.querySelectorAll(':scope > summary > .af-day,:scope > summary > .af-kind').forEach(n=>n.remove());marker.after(el)}}
function update(){restoreEntries();let term=norm(q.value);let active=!!(term||week.value||day.value||rev.checked);results.hidden=!active;wrapper.hidden=active;results.replaceChildren();if(!active){status.textContent='按周浏览，或输入线索直接筛选。';return}const tokens=term.split(/\s+/).filter(Boolean);const found=records.filter(r=>(!week.value||(week.value==='extra'?Number(r.el.dataset.day?.slice(1))>35:week.value==='system'?!r.el.dataset.day:Math.ceil(Number(r.el.dataset.day?.slice(1))/7)===Number(week.value)))&&(!day.value||(day.value==='extra'?Number(r.el.dataset.day?.slice(1))>35:day.value==='system'?!r.el.dataset.day:r.el.dataset.day===day.value))&&(!rev.checked||r.revoke)&&tokens.every(t=>/^#?\d+$/.test(t)?new RegExp('#'+t.replace('#','')+'(?![0-9])').test(r.words):/^d\d+$/.test(t)?r.el.dataset.day?.toLowerCase()===t:r.words.includes(t)));found.forEach(r=>{const copy=r.el;copy.open=false;const meta=document.createElement('span');meta.className='af-day';meta.textContent=Number(r.el.dataset.day?.slice(1))>35?'番外':r.el.dataset.day||'系统 / 小游戏';copy.querySelector('summary').append(meta);results.append(copy)});status.textContent='找到 '+found.length+' / 134 项。点开查看完整条件。'+(found.length?'':' 可减少筛选条件或换个关键词。')}
q.addEventListener('input',update);day.addEventListener('change',update);week.addEventListener('change',()=>{dayOptions();update()});rev.addEventListener('change',update);box.querySelector('button').onclick=()=>{q.value='';week.value='';dayOptions();day.value='';rev.checked=false;update();q.focus()};results.addEventListener('click',e=>{let a=e.target.closest('a');if(a?.getAttribute('href')?.startsWith('#')){q.value='';week.value='';dayOptions();day.value='';rev.checked=false;update()}});document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&wrapper.hidden&&a.origin===location.origin&&a.pathname===location.pathname&&a.hash){box.querySelector('#af-reset').click();const target=document.getElementById(decodeURIComponent(a.hash.slice(1)));for(let panel=target?.closest('details');panel;panel=panel.parentElement.closest('details'))panel.open=true;requestAnimationFrame(()=>target?.scrollIntoView({block:'start'}))}},true);window.addEventListener('hashchange',()=>{if(location.hash&&wrapper.hidden){q.value='';week.value='';dayOptions();day.value='';rev.checked=false;update()}});
});
