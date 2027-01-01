(() => {
'use strict';
const {people,crew,office,friends}=profiles;
const groups={crew,office,friends};
const labels={crew:'熊手师徒',office:'狮子堂、斑与监督',friends:'三熊组合'};
const members={
 crew:['tojiro','bunji','kumade'],
 office:['shishido','buchi','anamori'],
 friends:['sasakichi','kitanomon','kumade']
};
const portraits=Object.fromEntries(Object.keys(people).map(k=>[k,'<span class="avatar '+k+'" aria-hidden="true"></span>']));
const root=document.documentElement;
const $=id=>document.getElementById(id);
const book=$('book');
const bookTitle=document.title;
const castIndex=$('cast-index');
const progress=$('reading-progress');
const showProgress=$('show-progress');
const cast=document.querySelector('.cast');
const names=Object.fromEntries([...cast.children].map(b=>[b.dataset.id,b.textContent]));
const family='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 11 10-8 10 8M5 9v11h14V9M10 20v-7h4v7"/></svg>';
const lock='<svg viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="9" width="14" height="11" rx="2"/><path d="M6 9V6a4 4 0 1 1 8 0v3m-4 4v3"/></svg>';
const share='<button class="share icon" aria-label="复制链接" title="复制链接"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 14l4-4M8 10l-3 3a4.25 4.25 0 0 0 6 6l3-3m-4-8 3-3a4.25 4.25 0 0 1 6 6l-3 3"/></svg></button>';
const topics={
 crew:['pay','tools','teaching','craft','family','drums','argument','succession'],
 office:['contract','hiring','crew','trip','family'],
 friends:['lunch','village','pachinko','drinks','match','apprentices']
};
const keys=Object.keys(groups);
const groupFor=(id,other)=>keys.find(k=>members[k].includes(id)&&members[k].includes(other));
const system=matchMedia('(prefers-color-scheme: dark)');
const displayKey='carambi.display.v1.jd',colorKey='quarto-color-scheme',spoilerKey='jd.profiles.spoilers.v1';
const fallback=new Map();
function read(key){
 if(fallback.has(key))return fallback.get(key);
 try{return localStorage.getItem(key)}catch{return null}
}
function save(key,value){
 try{
  if(value===null)localStorage.removeItem(key);
  else localStorage.setItem(key,value);
  fallback.delete(key);
 }catch{fallback.set(key,value);notify('浏览器未允许保存，设置仅在本页生效')}
}
function display(){
 try{
  const d=JSON.parse(read(displayKey));
  if(d && typeof d==='object'&&!Array.isArray(d))return d;
 }catch{}
 return {};
}
function appearance(){
 const pref=read(colorKey),d=display();
 root.classList.toggle('dark',pref==='alternate'||(!pref&&system.matches));
 root.dataset.grSize=d.size||'default';
 root.dataset.grSpacing=d.spacing||'default';
 showProgress.checked=d.progress!==false;
 updateProgress();
 for(const field of $('options').querySelectorAll('fieldset')){
  const key=field.dataset.setting;
  const value=key==='theme'?pref||'auto':d[key]||'default';
  for(const b of field.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value===value);
 }
}
let timer;
function notify(message){
 clearTimeout(timer);
 $('status').textContent=message;
 timer=setTimeout(()=>$('status').textContent='',2300);
}
$('settings').onclick=()=>$('options').showModal();
showProgress.onchange=()=>{
 save(displayKey,JSON.stringify({...display(),progress:showProgress.checked}));
 updateProgress();
};
$('options').onclick=e=>{
 const field=e.target.closest('fieldset');
 if(!field||!e.target.matches('button'))return;
 const key=field.dataset.setting,value=e.target.value;
 if(key==='theme')save(colorKey,value==='auto'?null:value);
 else save(displayKey,JSON.stringify({...display(),[key]:value}));
 appearance();
};
document.querySelectorAll('dialog').forEach(d=>{
 d.addEventListener('click',e=>{
  if(e.target.closest('.dismiss'))d.close();
  if(e.target===d){
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }
 });
});
system.addEventListener('change',appearance);
appearance();

// Only the global preference persists. Independent disclosures stay with this visit.
let reveal=read(spoilerKey)==='on';
const exceptions=new Set();
const isOpen=key=>reveal!==exceptions.has(key);
let id,group,index,selected,lastPerson='bunji',lastGroup='crew';
const views=new Map();
const route=()=>id==='compare'?'compare/'+group+'/'+topics[group][index]:id+(selected?'/'+selected.key:'');
const context=key=>{
 if(key.startsWith('related')||key==='reverse'||key==='who'||key==='otherSource'||key.startsWith('group')||key==='origin')return route()+'/'+key;
 return id+'/'+key;
};
function updateSwitch(){
 $('spoilers').setAttribute('aria-checked',String(reveal));
}
function setSpoilers(on,reset=false){
 if(reveal===on&&!reset)return;
 // Keep the current passage in place when earlier sections change height.
 const top=document.querySelector('header').getBoundingClientRect().bottom;
 const anchor=[...book.querySelectorAll('.row, .part > p, .line, .cite, footer')].find(el=>{
  if(!on&&el.closest('.panelcopy'))return false;
  const r=el.getBoundingClientRect();
  return r.bottom>top&&r.top<innerHeight;
 });
 const before=anchor?.getBoundingClientRect().top;
 reveal=on;
 exceptions.clear();
 views.clear();
 updateSwitch();
 // The warning remains on each section, including when expanded by default.
 for(const b of book.querySelectorAll('.line')){
  if(b.getAttribute('aria-expanded')===String(on))continue;
  if(!on&&$(b.getAttribute('aria-controls')).contains(document.activeElement))b.focus({preventScroll:true});
  disclose(b,on);
 }
 markLocks();
 if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-before);
}
$('spoilers').onclick=()=>{
 if(!reveal&&!read(spoilerKey)){
  $('notice').returnValue='';
  $('notice').showModal();
 }else{
  save(spoilerKey,reveal?'off':'on');
  setSpoilers(!reveal);
 }
};
$('notice').onclose=()=>{
 if($('notice').returnValue!=='confirm')return;
 save(spoilerKey,'on');
 setSpoilers(true);
};
function sync(){
 appearance();
 setSpoilers(read(spoilerKey)==='on');
}
window.addEventListener('storage',sync);
window.addEventListener('pageshow',sync);
updateSwitch();

const paragraphs=values=>values.map(v=>'<p>'+v+'</p>').join('');
const lunchDays=new Set([2,3,4,5,8,9,10,11,12,13,15,16,20,24,26,27,29,30,32]);
function sourceLinks(text){
 return text.replace(/D([1-9]\d?)(?!\d)(\s*午休(?!前|后))?/g,(token,n,lunch)=>{
  if(+n>35)return token;
  const day='d'+n+(lunch&&lunchDays.has(+n)?'-lunch':'');
  return '<a href="../guide/'+day+'.html">'+token+'</a>';
 }).replace(/番外[一二]/g,token=>'<a href="../guide/side-stories.html">'+token+'</a>');
}
function refs(id,label){
 return '<button class="cite" aria-label="'+label+'的出处" aria-controls="'+id+'" aria-expanded="false">出处</button>';
}
function sources(id,values){
 return '<div class="source" id="'+id+'" hidden>'+paragraphs(values.map(sourceLinks))+'</div>';
}
function panel(id,title,hint){
 return '<div class="panel"><button class="line" aria-expanded="false" aria-controls="'+id+'"><span>'+title+'<small>'+hint+'</small></span></button><div class="panelcopy" id="'+id+'"></div></div>';
}
function topic([title,copy,source],i){
 const id='topic'+i;
 return '<section class="part" id="part-'+id+'"><div class="row"><h2>'+title+'</h2>'+refs(id,title)+'</div>'+sources(id,source)+paragraphs(copy)+'</section>';
}

function opposite(){
 return people[selected.key]?.relations.find(r=>r.key===id);
}
function mirror(){
 return opposite()?'<div class="reverse"><button aria-expanded="false" aria-controls="reverse">从'+selected.name+'这边看</button><div id="reverse" class="asidecopy"></div></div>':'';
}
const footer='<footer><a href="characters.html">人物一览</a><button id="close">恢复剧透保护</button><button id="top">返回页首 ↑</button></footer>';
function jump(key,i=0,caption=labels[key]){
 return '<a class="jump" href="#compare/'+key+'/'+topics[key][i]+'">人物对读<span>'+caption+' →</span></a>';
}
function pairJump(other){
 const key=groupFor(id,other);
 if(!key)return '';
 const pair=[id,other].sort().join('/');
 const target={'bunji/tojiro':3,'bunji/kumade':1,'kumade/tojiro':0,'kitanomon/sasakichi':0,'kitanomon/kumade':1,'kumade/sasakichi':2,'buchi/shishido':1}[pair]??0;
 return jump(key,target,groups[key][target][1]);
}
function relation(person){
 selected=person;
 book.querySelectorAll('[data-rel]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rel===person.key));
 const title=portraits[person.key]?'<a href="#'+person.key+(opposite()?'/'+id:'')+'">'+portraits[person.key]+person.name+' ↗</a>':person.name;
 $('connection').innerHTML='<div class="row"><strong>'+title+'<span>'+person.label+'</span></strong><div class="actions">'+refs('who',person.name)+share+'</div></div>'+
  sources('who',person.refs)+paragraphs(person.text)+mirror()+
  (person.extra||[]).map(([title,hint],j)=>panel('related'+j,title,hint)).join('')+pairJump(person.key);
 restorePanels($('connection'));
}
function reading(){
 const [,title,time,words,source]=groups[group][index];
 return '<div class="row"><h2>'+title+'</h2>'+refs('origin',title)+'</div><small>'+time+'</small>'+sources('origin',[source])+
  '<div class="voices">'+members[group].map((key,j)=>'<section data-char="'+key+'"><h2><a href="#'+key+'">'+portraits[key]+people[key].name+'</a></h2><p>'+words[j]+'</p></section>').join('')+'</div>';
}
function markLocks(){
 if(id!=='compare')return;
 book.querySelectorAll('[data-theme]').forEach((b,i)=>{
  const locked=groups[group][i][5]&&!isOpen('compare/'+group+'/'+topics[group][i]+'/group'+i);
  b.querySelector('svg')?.toggleAttribute('hidden',!locked);
 });
}
function theme(i){
 index=i;
 book.querySelectorAll('[data-theme]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const [title,,,,,hint]=groups[group][i];
 $('view').innerHTML=hint?panel('group'+i,title,hint):reading();
 restorePanels($('view'));
 markLocks();
}
function stack(key){
 return '<span class="stack">'+members[key].map(k=>portraits[k]).join('')+'</span>';
}
function compare(){
 const tabs=keys.map(key=>
  '<button data-set="'+key+'" aria-pressed="'+(key===group)+'">'+stack(key)+'<span>'+labels[key]+'</span></button>'
 ).join('');
 const choices=groups[group].map(([title,,,,,hint],i)=>
  '<button data-theme="'+i+'" aria-controls="view">'+(hint?lock:'')+title+
  (hint?'<span class="visually-hidden">（含剧透）</span>':'')+'</button>'
 ).join('');
 book.innerHTML='<div class="row heading"><h1>人物对读</h1>'+share+'</div>'+
  '<div class="sets" role="group" aria-label="对读人物">'+tabs+'</div>'+
  '<div class="rel" role="group" aria-label="话题">'+choices+'</div>'+
  '<div id="view" aria-live="polite"></div>'+footer;
 theme(index);
}

function profile(person){
 const p=people[id];
 const related=keys.filter(k=>members[k].includes(id));
 const jumps=related.map(key=>jump(key)).join('');
 const facts=p.stats.map(([term,value])=>'<div><dt>'+term+'</dt><dd>'+value+'</dd></div>').join('');
 const buttons=p.relations.map(({key,name})=>'<button data-rel="'+key+'" aria-controls="connection">'+(portraits[key]||family)+name+'</button>').join('');
 book.innerHTML='<aside><div class="profile"><div class="portrait">'+portraits[id]+'</div><dl>'+facts+'</dl></div>'+
  '<p class="footnote">'+p.note+'</p><div class="outline"></div>'+jumps+'</aside>'+
  '<article><div class="intro" id="bio"><div class="row"><div class="tag">兽劳动<span class="edition">1.3.1</span></div>'+
  '<div class="actions">'+refs('general','基本资料')+share+'</div></div><h1>'+p.name+'<span lang="ja">'+p.alias+'</span></h1>'+
  sources('general',p.refs)+paragraphs([p.intro,p.intro2])+'</div>'+(p.feature?topic(p.feature,'main'):'')+
  '<section class="part" id="relations"><div class="row"><h2>人物关系</h2></div><div class="rel" role="group" aria-label="人物关系">'+buttons+
  '</div><div class="relcopy" id="connection" aria-live="polite"></div></section>'+
  p.topics.map(topic).join('')+
  '<section class="part" id="story"><div class="row"><h2>个人经历</h2><small>含剧透</small></div>'+
  p.panels.map(([title,hint],i)=>panel('story'+i,title,hint)).join('')+'</section>'+
  '<div id="links">'+panel('guides','相关攻略','含路线与收集剧透')+'</div>'+footer+'</article>';
 sections=[...book.querySelectorAll('article > [id]')];
 book.querySelector('.outline').innerHTML=sections.map(el=>'<button data-section="'+el.id+'">'+(el.querySelector('h2')?.textContent||(el.id==='bio'?'人物简介':'相关攻略'))+'</button>').join('');
 layout.observe(book.querySelector('aside'));
 restorePanels(book);
 relation(person);
}
const replies=['……像喜欢游戏。','……像喜欢读字。','……像色情。'];
function gate(id){
 return '<div class="echo"><small>开场时对游戏的期待</small><div role="group" aria-label="开场的三个回答" class="rel">'+['作为游戏的娱乐','作为读物的故事','作为性处理的工具'].map((s,i)=>'<button data-echo="'+i+'" aria-controls="'+id+'echo" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</div><small>D24 · 狸丸眼里的兽心</small><span class="answer" id="'+id+'echo" aria-live="polite">'+replies[0]+'</span></div>'
}
function disclose(b,open){
 const key=b.getAttribute('aria-controls'),target=document.getElementById(key);
 b.setAttribute('aria-expanded',open);
 if(b.matches('.cite')){target.hidden=!open;return}
 if(!open){target.replaceChildren();return}
 if(key==='reverse'){
  const other=opposite();
  target.innerHTML=paragraphs(other.text)+refs('otherSource',selected.name+'的资料')+sources('otherSource',other.refs);
 }else if(key.startsWith('group')){
  target.innerHTML=reading();
 }else if(key==='guides'){
  target.innerHTML='<div class="guide">'+people[id].guides.map(([name,path])=>'<a href="../'+path+'">'+name+'</a>').join('')+'</div>';
 }else{
  const list=key.startsWith('related')?selected.extra:people[id].panels;
  const [,,title,copy,source,echo]=list[Number(key.match(/[0-9]+$/)[0])];
  target.innerHTML='<h3>'+title+'</h3>'+paragraphs(copy)+(echo?gate(key):"")+refs(key+'ref',title)+sources(key+'ref',source);
 }
}

function restorePanels(scope){
 for(const b of scope.querySelectorAll('.line')){
  if(isOpen(context(b.getAttribute('aria-controls'))))disclose(b,true);
 }
}
function toggle(b,open){
 if(b.matches('.line')){
  const key=context(b.getAttribute('aria-controls'));
  if(open===reveal)exceptions.delete(key);
  else exceptions.add(key);
 }
 disclose(b,open);
 markLocks();
}

// On narrow screens the mode selector scrolls away with the cast.
const narrow=matchMedia('(max-width:700px)');
const modes=document.querySelector('.modes');
function placeModes(){
 if(narrow.matches)document.querySelector('header').after(modes);
 else document.querySelector('.tools').before(modes);
}
narrow.addEventListener('change',placeModes);
placeModes();

let sections=[],ticking=false;
// Same long-page threshold and browser preference as the guide reader.
function updateProgress(){
 const travel=root.scrollHeight-innerHeight;
 const hidden=!showProgress.checked||travel<innerHeight*.45;
 if(progress.hidden!==hidden)progress.hidden=hidden;
 if(hidden)return;
 const ratio=Math.max(0,Math.min(1,scrollY/travel));
 progress.firstElementChild.style.transform='scaleX('+ratio+')';
 const value=String(Math.round(100*ratio));
 if(progress.getAttribute('aria-valuenow')!==value)progress.setAttribute('aria-valuenow',value);
}
const layout=new ResizeObserver(entries=>{
 for(const {target} of entries)target.style.setProperty('--card-height',target.offsetHeight+'px');
});
function position(){
 ticking=false;
 updateProgress();
 root.classList.toggle('down',scrollY>110);
 if(!sections.length)return;
 const atEnd=Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-2;
 const current=atEnd?sections.at(-1):sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.29).at(-1)||sections[0];
 for(const b of document.querySelectorAll('[data-section]')){
  if(b.dataset.section===current.id)b.setAttribute('aria-current','location');
  else b.removeAttribute('aria-current');
 }
}
function schedule(){
 if(!ticking){ticking=true;requestAnimationFrame(position)}
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
new ResizeObserver(schedule).observe(book);
function scrollToPart(el){
 const height=document.querySelector('header').offsetHeight;
 window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+scrollY-height-14));
}
function showResult(el){
 if(!narrow.matches)return;
 const y=el.getBoundingClientRect().top;
 const limit=innerHeight-150;
 if(y>limit)window.scrollBy(0,y-limit);
 else if(y<document.querySelector('header').offsetHeight)scrollToPart(el);
}
function picker(){
 $('directory-body').innerHTML='<div class="mini-cast">'+Object.keys(names).map(k=>'<button data-person="'+k+'" aria-pressed="'+(id===k)+'">'+portraits[k]+names[k]+'</button>').join('')+
  '</div><div class="outline">'+(book.querySelector('.outline')?.innerHTML||'')+'</div>'+
  '<button class="jump" data-mode>'+(id==='compare'?'人物资料':'人物对读')+' →</button>';
 $('directory').showModal();
}
$('picker').onclick=picker;

// A fragment identifies public content only. A copied link never grants consent.
function resolve(fragment){
 const [key,sub,slug]=fragment.split('/');
 if(key==='compare'){
  const set=keys.includes(sub)?sub:'crew';
  return {key,set,i:Math.max(0,topics[set].indexOf(slug))};
 }
 const person=Object.hasOwn(people,key)?key:'bunji';
 const list=people[person].relations;
 return {key:person,relation:list.find(r=>r.key===sub)||list[0],focus:!!sub};
}
function remember(){
 const extra=[...book.querySelectorAll('[aria-expanded=true]:not(.line)')].map(b=>b.getAttribute('aria-controls'));
 const saved={y:scrollY,extra,answer:book.querySelector('[data-echo][aria-pressed=true]')?.dataset.echo};
 views.set(route(),saved);
 return saved;
}
function checkpoint(){
 history.replaceState({view:remember(),lastPerson,lastGroup},'');
}
const previous=new Map();
function show(fragment,restore){
 const next=resolve(fragment);
 id=next.key;
 const comparing=id==='compare';
 layout.disconnect();
 sections=[];
 selected=null;
 root.dataset.char=id;
 cast.hidden=comparing;
 book.classList.toggle('compare',comparing);
 $('profiles').setAttribute('aria-pressed',!comparing);
 $('compare').setAttribute('aria-pressed',comparing);
 for(const b of cast.children)b.setAttribute('aria-pressed',b.dataset.id===id);
 $('picker').innerHTML=(comparing?'人物对读':portraits[id]+names[id])+' <span>⌄</span>';
 document.title=fragment?(comparing?'人物对读':people[id].name)+' · 兽劳动人物志':bookTitle;
 if(comparing){
  group=lastGroup=next.set;
  index=next.i;
  compare();
 }else{
  lastPerson=id;
  profile(next.relation);
 }
 book.querySelector('footer').before(castIndex);
 previous.set(comparing?group:id,route());
 if(restore){
  for(const key of restore.extra||[]){
   const b=book.querySelector('[aria-controls="'+key+'"]');
   if(b&&!b.matches('.line'))disclose(b,true);
  }
  if(restore.answer)book.querySelector('[data-echo="'+restore.answer+'"]')?.click();
  window.scrollTo(0,restore.y);
 }else if(next.focus)scrollToPart($('relations'));
 else window.scrollTo(0,0);
 position();
}
function go(fragment,resume=false){
 if(fragment===location.hash.slice(1)){
  if(resolve(fragment).focus)scrollToPart($('relations'));
  else window.scrollTo(0,0);
  return;
 }
 checkpoint();
 history.pushState(null,'','#'+fragment);
 show(fragment,resume?views.get(fragment):null);
}
function switchTo(key){
 const dest=key==='compare'?lastGroup:key;
 go(previous.get(dest)||key,true);
}
function selectPart(button){
 const target=button.dataset.rel;
 const isGroup=button.dataset.set;
 const active=button.getAttribute('aria-pressed')==='true';
 if(active&&(!target||location.hash==='#'+route())){
  if(!isGroup)showResult($(target?'connection':'view'));
  return;
 }
 checkpoint();
 if(target){
  if(!active)relation(people[id].relations.find(r=>r.key===target));
 }else if(isGroup){
  group=lastGroup=isGroup;
  index=resolve(previous.get(group)||'compare/'+group).i;
  compare();
  book.querySelector('[data-set][aria-pressed=true]').focus({preventScroll:true});
 }else theme(Number(button.dataset.theme));
 previous.set(target?id:group,route());
 history.pushState(null,'','#'+route());
 if(!isGroup)showResult($(target?'connection':'view'));
 schedule();
}
async function copyLink(b){
 const hash=b.closest('.intro')?id:route();
 const url=new URL(location.href);
 url.hash=hash;
 try{
  await navigator.clipboard.writeText(url.href);
  notify('链接已复制');
 }catch{
  $('copy').querySelector('input').value=url.href;
  $('copy').showModal();
  $('copy').querySelector('input').select();
 }
}
$('profiles').onclick=()=>switchTo(lastPerson);
$('compare').onclick=()=>switchTo('compare');
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link){
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  go(link.hash.slice(1));
  return;
 }
 const b=e.target.closest('button');
 if(!b)return;
 if(b.closest('#directory'))$('directory').close();
 if(b.dataset.person||b.dataset.id)switchTo(b.dataset.person||b.dataset.id);
 else if(b.hasAttribute('data-mode'))switchTo(id==='compare'?lastPerson:'compare');
 else if(b.dataset.section)scrollToPart($(b.dataset.section));
 else if(b.matches('.share'))copyLink(b);
 else if(b.id==='top')window.scrollTo(0,0);
 else if(b.id==='close'){
  if(read(spoilerKey))save(spoilerKey,'off');
  setSpoilers(false,true);
  notify('已恢复剧透保护');
 }else if(b.hasAttribute('data-echo')){
  for(const el of b.parentElement.children)el.setAttribute('aria-pressed',el===b);
  $(b.getAttribute('aria-controls')).textContent=replies[b.dataset.echo];
 }else if(b.matches('[data-set],[data-theme],[data-rel]'))selectPart(b);
 else if(b.closest('#book')&&b.hasAttribute('aria-expanded'))toggle(b,b.getAttribute('aria-expanded')!=='true');
});
book.addEventListener('keydown',e=>{
 const b=e.target.closest('[data-rel],[data-theme],[data-set],[data-echo]');
 if(!b)return;
 const group=Array.from(b.parentNode.children),i=group.indexOf(b),n=group.length;
 const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
 if(typeof next!=='number')return;
 e.preventDefault();group[next].focus({preventScroll:true});group[next].click();
});


function load(){
 const state=history.state;
 if(state?.lastPerson)lastPerson=state.lastPerson;
 if(state?.lastGroup)lastGroup=state.lastGroup;
 show(location.hash.slice(1),state?.view);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',load);
window.addEventListener('pagehide',()=>{
 checkpoint();
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
});
load();
// Native links target the summaries until the reader can handle deep links.
castIndex.open=false;
for(const link of [...cast.children]){
 const key=link.dataset.id;
 const button=document.createElement('button');
 $(key).removeAttribute('id');
 button.id=button.dataset.id=key;
 button.className='switch';
 button.setAttribute('aria-pressed',key===id);
 button.innerHTML=portraits[key]+names[key];
 link.replaceWith(button);
}
})();
