(() => {
  'use strict';
  const catalog = window.__jdDiscussionRuntime?.transport?.badgeCatalog;
  if (!catalog) return;
  const entries = new Map(Object.entries({...catalog.characters,...catalog.interests}));
  const savedKey = 'jd-badge-choice', hiddenKey = 'jd-badges-hidden';
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
  }
  function valid(badge) {
    return entries.has(badge?.id) && Object.hasOwn(catalog.tones, badge.tone);
  }
  function element(tag, cls, label) {
    const el = document.createElement(tag);
    el.className = cls;
    if (label) el.textContent = label;
    return el;
  }
  function icon(name) {
    const i = element('i','bi bi-' + name);
    i.setAttribute('aria-hidden','true');
    return i;
  }
  function portrait(id, symbol) {
    const index = Object.keys(catalog.characters).indexOf(id);
    if (!window.__jdDiscussionRuntime.transport.community || index < 0) return icon(symbol);
    const face = element('span','jd-pixel-face');
    face.setAttribute('aria-hidden','true');
    face.style.backgroundPosition = (index % 5 * 25) + '% ' + (index < 5 ? 0 : 100) + '%';
    return face;
  }
  function chip(badge) {
    const [label,symbol] = entries.get(badge.id);
    const el = element('span','jd-badge',label);
    el.dataset.tone = badge.tone;
    el.prepend(portrait(badge.id,symbol));
    return el;
  }
  function append(meta, badge) {
    if (!valid(badge)) return;
    const el = chip(badge);
    el.classList.add('jd-public-badge');
    el.title = '玩家自选徽章';
    meta.append(el);
  }
  function visibility(toolbar) {
    const label = element('label','jd-feature-filter jd-badge-filter');
    const input = document.createElement('input');
    input.type = 'checkbox';
    label.append(input,'隐藏徽章');
    label.title = '仅影响本机阅读，不改变已发布的留言';
    toolbar.append(label);
    function apply(hide) {
      input.checked = hide;
      document.documentElement.classList.toggle('jd-hide-badges',hide);
    }
    const sync = () => apply(read(hiddenKey) === true);
    sync();
    input.onchange = () => { apply(input.checked); write(hiddenKey,input.checked); };
    window.addEventListener('storage', e => { if (e.key === hiddenKey || !e.key) sync(); });
  }
  function create({nameInput,saveDraft}) {
    const row = element('div','jd-badge-row');
    nameInput.before(row);
    const toggle = element('button','jd-discussion-action jd-badge-toggle');
    toggle.type = 'button';
    row.append(nameInput,toggle);
    const panel = element('fieldset','jd-badge-panel');
    panel.id = 'jd-badge-panel';
    panel.setAttribute('aria-label','选择个人徽章');
    row.after(panel);
    toggle.setAttribute('aria-controls',panel.id);
    function open(show) {
      panel.hidden = !show;
      toggle.setAttribute('aria-expanded',String(show));
    }
    open(false);
    toggle.onclick = () => open(panel.hidden);
    const button = (label, cls, action) => {
      const b = element('button',cls,label);
      b.type = 'button';
      b.onclick = action;
      return b;
    };
    const head = element('div','jd-badge-head');
    const preview = element('div','jd-badge-preview');
    preview.setAttribute('aria-live','polite');
    const clear = button('不佩戴','jd-badge-clear',() => select(null));
    head.append(preview,clear);
    panel.append(head);
    const options = new Map(), colors = new Map();
    let current = null;
    function group(title, items) {
      const grid = element('div','jd-badge-options');
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label',title);
      for (const [id,[label,symbol,tone]] of Object.entries(items)) {
        const option = button(label,'jd-badge-option',() => {
          if (current?.id !== id) select({id,tone});
        });
        option.dataset.tone = tone;
        option.prepend(portrait(id,symbol));
        grid.append(option);
        options.set(id,option);
      }
      panel.append(element('div','jd-badge-caption',title),grid);
    }
    group('喜欢的角色',catalog.characters);
    group('游玩偏好',catalog.interests);
    const palette = element('div','jd-badge-palette');
    palette.setAttribute('role','group');
    palette.setAttribute('aria-label','徽章配色');
    palette.append(element('span','jd-badge-caption','配色'));
    for (const [tone,label] of Object.entries(catalog.tones)) {
      const swatch = button('','jd-badge-tone',() => select({id:current.id,tone}));
      swatch.dataset.tone = tone;
      swatch.setAttribute('aria-label',label);
      swatch.title = label;
      swatch.append(icon('check-lg'));
      palette.append(swatch);
      colors.set(tone,swatch);
    }
    const remember = document.createElement('input');
    remember.type = 'checkbox';
    remember.onchange = saveDraft;
    const preference = element('label','jd-badge-remember');
    preference.append(remember,'在此浏览器记住徽章');
    const foot = element('div','jd-badge-foot');
    const finish = () => {open(false);toggle.focus({preventScroll:true});};
    foot.append(preference,button('完成','jd-discussion-action',finish));
    panel.append(palette,foot);
    panel.addEventListener('keydown',event => {
      if (event.key === 'Escape') { event.preventDefault(); finish(); }
    });
    function showPreview() {
      const name = nameInput.value.trim() || '访客';
      preview.replaceChildren(element('strong','',name));
      if (current) preview.append(chip(current));
    }
    nameInput.addEventListener('input',showPreview);
    function paint() {
      toggle.replaceChildren(current ? chip(current) : '选择徽章',icon('chevron-down'));
      toggle.setAttribute('aria-label',current ? '更换徽章，当前为' + entries.get(current.id)[0] : '选择徽章（可选）');
      showPreview();
      clear.setAttribute('aria-pressed',String(!current));
      for (const [id,option] of options) {
        const chosen = id === current?.id;
        option.setAttribute('aria-pressed',String(chosen));
        option.dataset.tone = chosen ? current.tone : entries.get(id)[2];
      }
      palette.hidden = !current;
      for (const [tone,swatch] of colors) swatch.setAttribute('aria-pressed',String(tone === current?.tone));
    }
    function select(value) {
      current = value;
      paint();
      saveDraft();
    }
    function restore(draft) {
      const prefs = draft ?? read(savedKey);
      current = valid(prefs?.badge) ? prefs.badge : null;
      remember.checked = prefs?.remember !== false;
      open(false);
      paint();
    }
    return {
      restore,
      draft: () => ({badge:current,remember:remember.checked}),
      value: () => current,
      lock(value) {toggle.disabled = panel.disabled = value;},
      commit() {
        // Remember the successful choice only. Never persist a name or change an older post.
        write(savedKey,{badge:remember.checked ? current : null,remember:remember.checked});
      }
    };
  }
  window.__jdBadges = {append,visibility,create};
})();
/* Build configuration and runtime belong to this site.
   No composer, Turnstile, feedback, or discussion mount is created on this page. */
(() => {
  'use strict';
  const runtime = window.__jdDiscussionRuntime;
  const context = runtime?.getContext();
  const mount = document.getElementById('jd-discussion-hub');
  if (!mount || !context || typeof runtime.transport?.readSummary !== 'function') return;
  const compact = runtime.transport.compact === true;
  if (compact) mount.classList.add('jd-compact');
  const config = { site: context.site, locale: context.locale, guideVersion: context.guideVersion, publicHost: 'jurodo.carambi.com' };
  mount.innerHTML = "<h1 id=\"title\"></h1><p id=\"description\" class=\"muted\"></p><div class=\"filters\"><label><span class=\"filter-label\" id=\"scope-label\"></span><span class=\"filter-control\"><select id=\"scope\"><option value=\"all\" id=\"all-scopes\"></option><option value=\"current\" id=\"current\"></option><option value=\"historical\" id=\"historical\"></option><option value=\"persistent\" id=\"persistent\"></option></select></span></label><button id=\"refresh\" type=\"button\"><svg class=\"refresh-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 7v5h-5M4 17v-5h5M6.1 6.1a8 8 0 0 1 13.2 3.4M17.9 17.9A8 8 0 0 1 4.7 14.5\"></path></svg><span id=\"refresh-label\"></span></button></div><p id=\"state\" role=\"status\" aria-live=\"polite\"></p><div id=\"discussions\" aria-busy=\"false\"></div><button id=\"more\" type=\"button\" hidden></button>";
  document.documentElement.lang = context.locale;
  if (!config || !['jurodo'].includes(config.site)) return;
  const en = config.locale === 'en';
  const words = en ? {title:'All guide discussions',description:'Public discussions from all pages, in English and Chinese. Open a discussion to read or reply on its original page.',scope:'Guide version',all:'All discussions',current:'Current version',historical:'Earlier versions',persistent:'Persistent discussions',refresh:'Refresh',more:'Load more',loading:'Loading discussions…',empty:'No public discussions match these filters.',error:'Couldn’t load discussions. Try refreshing.',reply:n=>`${n} ${n===1?'reply':'replies'}`} : {title:'全站讨论',description:'按周与专题汇集公开讨论。周内每日与午休共用讨论，可能涉及该周后续剧情。',scope:'攻略版本',all:'全部讨论',current:'当前版本',historical:'历史版本',persistent:'长期讨论',refresh:'刷新',more:'加载更多',loading:'正在加载讨论…',empty:'暂无符合筛选条件的公开讨论。',error:'无法加载讨论，请刷新重试。',reply:n=>`${n} 条回复`};
  const el = id => document.getElementById(id);
  for (const [id,text] of Object.entries({title:words.title,description:words.description,'scope-label':words.scope,'all-scopes':words.all,current:en?'Current':words.current,historical:en?'Earlier':words.historical,persistent:en?'Persistent':words.persistent,'refresh-label':words.refresh,more:words.more})) el(id).textContent=text;
  function syncFilterAppearance() {
    for (const [id, defaultValue] of filters)
      el(id).parentElement.dataset.active = String(el(id).value !== defaultValue);
  }
  let cursor=null, pending=false;
  const entries=new Map(), expanded=new Set();
  const node=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
  const filters=[['scope','all']];
  const category=node('select','');
  if(runtime.supportsLabels) {
    category.id='jd-topic';
    runtime.categoryOptions(category,true);
    const label=node('label',''),wrapper=node('span','','filter-control');
    wrapper.append(category);
    label.append(node('span','讨论分类','filter-label'),wrapper);
    el('refresh').before(label);
    filters.push([category.id,'']);
  }
  const destinations=node('details','','jd-destinations');
  destinations.append(node('summary','去攻略页留言'));
  const picker=node('select','');
  picker.setAttribute('aria-label','选择留言页面');
  const topics={'guide.endings':'结局总览','guide.minigame':'小游戏攻略','guide.side-stories':'番外',
    'mechanics.gp':'GP','mechanics.timeline':'时间线','collectibles.achievements':'成就',
    'collectibles.gallery':'图库','background.characters':'人物与剧情','background.construction':'工地与建筑','collectibles.timeline-completion':'时间线 100% 补收'};
  const topicGroup=node('optgroup','');topicGroup.label='专题';
  const weeks=new Map();
  for(const [path,key] of Object.entries(runtime.pageKeys).sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}))) {
    if(!runtime.weekTitles[key]){
      topicGroup.append(new Option(topics[key]||key,path));
      continue;
    }
    if(!weeks.has(key)){
      const group=node('optgroup','');group.label=runtime.weekTitles[key];weeks.set(key,group);
    }
    const day=path.match(/d(\d+)/)[1];
    weeks.get(key).append(new Option('D'+day+(path.includes('-lunch')?' 午休':''),path));
  }
  picker.append(...weeks.values(),topicGroup);
  const visit=node('a','前往讨论区 →');
  function destination(){visit.href=picker.value+'#jd-public-discussion';}
  picker.addEventListener('change',destination);destination();
  const chooser=node('div','');chooser.append(picker,visit);destinations.append(chooser);
  mount.querySelector('.filters').before(destinations);
  const search=node('form','','jd-search');
  search.setAttribute('role','search');
  search.setAttribute('aria-label','搜索全站讨论');
  search.innerHTML=`
    <div class="jd-query">
      <input type="search" name="q" maxlength="64" placeholder="搜索评论和回复，多个词用空格隔开" aria-label="评论和回复关键词" autocomplete="off">
      <select name="kind" aria-label="搜索范围"><option value="">全部发言</option><option value="root">主评论</option><option value="reply">回复</option></select>
      <button type="submit">搜索</button>
      <button type="reset">清空</button>
    </div>
    <details><summary>更多筛选</summary>
      <div class="jd-criteria">
        <label>昵称<input type="search" name="author" maxlength="32" placeholder="可输入部分昵称" autocomplete="off"></label>
        <label>攻略来源<select name="source"><option value="">全部日期与专题</option></select></label>
        <label>发表自<input type="date" name="from"></label>
        <label>截至<input type="date" name="to"></label>
      </div>
      <label class="jd-safe"><input type="checkbox" name="safe" value="1">排除已标记剧透的发言</label>
    </details>`;
  const sourceSelect=search.elements.source;
  for(const [key,group] of weeks){
    const week=node('optgroup','');week.label=group.label;
    week.append(new Option('整周 · '+group.label,key));
    for(const opt of group.children)if(!opt.text.includes('午休'))week.append(new Option(opt.text,opt.text));
    sourceSelect.append(week);
  }
  const subjects=node('optgroup','');subjects.label='专题';
  for(const [key,title] of Object.entries(topics))subjects.append(new Option(title,key));
  sourceSelect.append(subjects);
  if(runtime.supportsLabels)destinations.after(search);
  let query=null, browsing=false;
  const recovery=node('div','','jd-recovery');
  recovery.setAttribute('role','status');
  el('more').before(recovery);
  const retry=node('button','重试搜索'), browse=node('button','先浏览讨论');
  retry.type=browse.type='button';
  browse.onclick=()=>{
    if(pending)return;
    browsing=true;query=null;showCriteria();load(true);
  };
  function loadFailed(error,reset,keepList){
    const expired=error?.message==='INVALID_CURSOR';
    const timeout=error?.name==='AbortError';
    const message=!query?(timeout?'讨论加载超时。':words.error):
      expired?'这页结果已过期，请重新搜索。':
      error?.message==='SEARCH_UNAVAILABLE'?'搜索暂时停用，仍可浏览讨论和回复。':
      timeout?'搜索超时，请稍后重试。':'暂时无法加载搜索结果，请稍后重试。';
    retry.textContent=expired?'重新搜索':!reset?'重试本页':query?'重试搜索':'重试';
    retry.onclick=()=>query?(expired||reset||hasEdits()?applySearch():load(false)):load(expired||reset,keepList);
    el('more').hidden=true;
    el('state').textContent='';
    recovery.replaceChildren(node('span',message+(query?' 输入已保留。':entries.size?' 已保留原列表。':'')),retry);
    if(query)recovery.append(browse);
  }
  function criteria(validate=true){
    const fields=Object.fromEntries(new FormData(search));
    const values={};
    for(const key of ['q','author','kind','source','safe']){
      if(fields[key]?.trim())values[key]=fields[key].trim();
    }
    const end=search.elements.to;
    const reversed=fields.from && fields.to && fields.to<fields.from;
    end.setCustomValidity(reversed?'截止日期不能早于开始日期。':'');
    if(!search.checkValidity()){
      if(validate){
        search.querySelector('details').open=true;
        search.reportValidity();
      }
      return false;
    }
    if(fields.from)values.since=new Date(fields.from+'T00:00:00').toISOString();
    if(fields.to){
      const until=new Date(fields.to+'T00:00:00');
      until.setDate(until.getDate()+1);
      values.until=until.toISOString();
    }
    return Object.keys(values).length?values:null;
  }
  const retryBody=node('button','改搜评论和回复');
  retryBody.type='button';
  retryBody.onclick=()=>{
    search.elements.q.value=search.elements.author.value.trim();
    search.elements.author.value='';
    applySearch();
  };
  function showCriteria(dirty=false){
    search.querySelector('summary').textContent='更多筛选'+
      (dirty?' · 待应用':query && (query.author||query.source||query.since||query.until||query.safe)?' · 已启用':'');
    el('refresh-label').textContent=dirty?'应用并刷新':words.refresh;
    retryBody.hidden=dirty;
    el('more').hidden=dirty||!cursor||!!recovery.childElementCount;
    recent.textContent=query?'按发表时间':'最近更新';
    el('more').textContent=query?'继续查找':words.more;
  }
  search.noValidate=true;
  const hasEdits=()=>JSON.stringify(criteria(false))!==JSON.stringify(query);
  search.oninput=()=>{
    browsing=false;
    const dirty=hasEdits();
    if(dirty)recovery.replaceChildren();
    showCriteria(dirty);
  };
  function reloadView(view){
    if(!browsing)return applySearch(view);
    if(view)byTopic=view===grouped;
    load(true);
  }
  function applySearch(view){
    if(pending)return;
    const next=criteria();
    if(next===false)return;
    if(view)byTopic=view===grouped;
    else if(!query&&next)byTopic=false;
    browsing=false;query=next;
    showCriteria();
    load(true);
  }
  search.onsubmit=e=>{e.preventDefault();applySearch();};
  function resetFilters(term=''){
    for(const field of search.elements) {
      if(field.type==='checkbox')field.checked=false;
      else if(field.name)field.value='';
    }
    search.elements.q.value=term;
    search.querySelector('details').open=false;
    unanswered=featured.checked=false;
    previousCategory=category.value='';
    el('scope').value='all';
    syncFilterAppearance();
    applySearch(term?recent:grouped);
  }
  search.onreset=e=>{e.preventDefault();if(!pending)resetFilters();};
  const views=node('div','','jd-discussion-views');
  views.setAttribute('role','group');views.setAttribute('aria-label','浏览方式');
  const grouped=node('button','按周与专题'), recent=node('button','最近更新');
  grouped.type=recent.type='button';
  views.append(grouped,recent);
  const waiting=node('button','待解答');
  waiting.type='button';
  if(compact) views.append(waiting);
  const options=compact?node('div','','jd-view-options'):views;
  if(compact)views.append(options);
  const featured=runtime.featuredFilter(options);
  window.__jdBadges?.visibility(options);
  el('state').before(views);
  let byTopic=true, unanswered=false, previousCategory='';
  // The server already folded traditional text. Use only its offsets so a
  // discussion search doesn't pull down the guide's converter or its index.
  function excerpt(link,text,ranges=[]){
    let start=0;
    for(const [i,end] of ranges){
      if(!Number.isInteger(i)||!Number.isInteger(end)||i<start||i>=end||end>text.length)continue;
      link.append(text.slice(start,i),node('mark',text.slice(i,end)));
      start=end;
    }
    link.append(text.slice(start));
  }
  function discussionLink(d) {
    const url=new URL(d.publicUrl); if (url.protocol!=='https:' || url.hostname!==config.publicHost) throw Error('INVALID_PUBLIC_LINK');
    const source=runtime.decodeSource(d.pageHash,d.pageKey);
    if(source) url.pathname=source.href.split('#')[0];
    if (['localhost','127.0.0.1','[::1]'].includes(location.hostname) && runtime.transport.localPublicOrigin === location.origin) url.protocol=location.protocol, url.host=location.host;
    return url.href;
  }
  function card(d, inGroup=false) {
    const article=node('article','','card');
    const reply=d.matchId && d.matchId!==d.rootCommentId;
    if(d.matchId){
      article.classList.add('jd-match');
      article.dataset.match=d.matchId;
    }
    const source=runtime.decodeSource(d.pageHash,d.pageKey);
    const label=source ? source.label.replace('来源 ','').replace(' · 对应段落','') : d.pageTitle;
    const title=node('h2',''); const link=node('a','');
    link.href=d.href;title.append(link);
    const meta=node('div','','meta');
    if(!inGroup || source) meta.append(node('strong',label));
    if(d.matchId)meta.append(node('span',reply?'回复':'主评论','jd-match-kind'));
    if(d.featured)meta.append(node('span','★ 精选','jd-featured'));
    if(Object.hasOwn(runtime.categories,d.category))meta.append(node('span',runtime.categories[d.category],'jd-category'));
    const status=!reply&&runtime.helpStatus(d,d.replyCount);
    if(status)meta.append(node('span',status.label,status.cls));
    if(Object.hasOwn(d,'displayName'))meta.append(node('span',runtime.authorName(d),'jd-hub-author'));
    window.__jdBadges?.append(meta,d.badge);
    if(d.guideVersion!==config.guideVersion)meta.append(node('span',d.guideVersion));
    if(d.discussionScope==='persistent')meta.append(node('span',words.persistent));
    const activity=compact?node('div','','meta jd-activity'):meta;
    if(!reply&&status?.cls!=='jd-unanswered')activity.append(node('span',words.reply(d.replyCount)));
    if(d.replySpoiler && !d.spoiler)activity.append(node('span','回复含剧透','jd-reply-warning'));
    if(d.spoiler){
      const warning=Object.hasOwn(runtime.spoilers,d.spoiler)?runtime.spoilers[d.spoiler]:'剧透';
      link.textContent='涉及'+warning+' · 前往原页查看';
      link.className='jd-hub-warning';
    }else excerpt(link,d.summary || '查看讨论',d.highlights);
    const time=node('time',new Intl.DateTimeFormat(en?'en':'zh-CN',{dateStyle:'medium',timeStyle:'short'}).format(new Date(d.lastActivityAt)));time.dateTime=d.lastActivityAt;
    activity.append(time);
    if(d.matchId){
      const jump=node('a',reply?'定位到回复 →':'定位到评论 →');
      jump.href=d.href;
      activity.append(jump);
    }
    if(window.__jdShare) activity.append(window.__jdShare.comment({id:d.matchId||d.rootCommentId},d,new URL(d.href).pathname));
    article.append(meta,title);
    if(compact)article.append(activity);
    return article;
  }
  function render() {
    featured.parentElement.hidden=!featured.checked && !Array.from(entries.values()).some(d=>d.featured);
    grouped.setAttribute('aria-pressed',String(byTopic));
    recent.setAttribute('aria-pressed',String(!byTopic&&!unanswered));
    waiting.setAttribute('aria-pressed',String(unanswered));
    const list=document.createDocumentFragment(), groups=new Map();
    for(const d of entries.values()) {
      if (!byTopic) { list.append(card(d));continue; }
      if(!groups.has(d.pageKey)) groups.set(d.pageKey,[]);
      groups.get(d.pageKey).push(d);
    }
    for(const [key,items] of groups) {
      const first=items[0], group=node('details','','jd-discussion-fold');
      const heading=node('summary','');
      const date=new Date(first.lastActivityAt).toLocaleString('zh-CN',{dateStyle:'medium',timeStyle:'short'});
      heading.append(node('strong',first.pageTitle),node('span',
        (cursor?'已加载 ':'')+items.length+(query?' 条发言 · 最近发表 ':' 条讨论 · 最近更新 ')+date,'meta'));
      group.append(heading,...items.map(d=>card(d,true)));
      group.open=expanded.has(key) || !!category.value || featured.checked || !!query;
      group.addEventListener('toggle',()=>{
        if(group.isConnected) group.open ? expanded.add(key) : expanded.delete(key);
      });
      list.append(group);
    }
    el('discussions').replaceChildren(list);
  }
  function selectView(button){
    if(pending)return;
    const changed=unanswered!==(button===waiting);
    if(!changed && (browsing||!hasEdits())){byTopic=button===grouped;return render();}
    if(!changed)return applySearch(button);
    if(!browsing&&criteria()===false)return;
    unanswered=button===waiting;
    if(unanswered)previousCategory=category.value;
    category.value=unanswered?'help':previousCategory;
    syncFilterAppearance();
    reloadView(button);
  }
  for(const button of [grouped,recent,waiting]) button.onclick=()=>selectView(button);
  // Keep the applied filters in this history entry only. Re-read moderated text on return.
  let pages=0;
  el('discussions').addEventListener('click',e=>{
    const hit=e.target.closest('a[href]')?.closest('[data-match]');
    if(!hit||!query||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    history.replaceState({...history.state,jdResults:{
      query,byTopic,unanswered,previousCategory,scope:el('scope').value,category:category.value,
      featured:featured.checked,open:search.querySelector('details').open,target:hit.dataset.match,pages
    }},'');
  });
  function busy(value){
    pending=value;
    for(const field of [...search.elements,grouped,recent,waiting,featured,el('scope'),el('refresh'),el('more')])
      field.disabled=value;
    category.disabled=value||unanswered;
    el('discussions').setAttribute('aria-busy',String(value));
  }
  async function load(reset, keepList=false) {
    if(pending)return;
    busy(true);
    recovery.replaceChildren();
    if(reset && !keepList){
      if(history.state?.jdResults)history.replaceState({...history.state,jdResults:null},'');
      pages=0;cursor=null;entries.clear();el('more').hidden=true;render();
    }
    el('state').textContent=words.loading;
    try {
      const params=new URLSearchParams({guideVersion:config.guideVersion,scope:el('scope').value,limit:'20',locale:config.locale});
      if(query){
        params.set('limit','10');
        for(const [key,value] of Object.entries(query))params.set(key,value);
      }
      if(category.value)params.set('category',category.value);
      if(unanswered)params.set('unresolved','1');
      if(featured.checked)params.set('featured','1');
      // Skip a limited number of empty batches. Keep the last committed
      // cursor on failure and restore by user action, not by network request.
      let next=reset?null:cursor,page;
      const started=performance.now();
      for(let n=0;n<3;n++){
        if(next)params.set('cursor',next);
        const data=await runtime.transport.readSummary(Object.fromEntries(params));
        if(!data.ok||!Array.isArray(data.discussions))throw Error('DISCUSSION_READ_FAILED');
        page=data.discussions.map(d=>({...d,href:discussionLink(d)}));
        next=data.nextCursor;
        if(!query||page.length||!next||performance.now()-started>1500)break;
        el('state').textContent='正在查找更早的发言…';
      }
      if(keepList){entries.clear();pages=0;}
      for(const d of page)entries.set(d.matchId||d.rootCommentId,d);
      pages++;cursor=next;render();el('more').hidden=!cursor;
      el('state').textContent=entries.size?'':unanswered?'当前筛选范围内没有待解答的求助。':words.empty;
      if(query)el('state').textContent=cursor&&!page.length?
        '还有更早的发言未查完。点击「继续查找」查看下一批。':entries.size?
        (cursor?'已找到 ':'找到 ')+entries.size+' 条发言'+(query.safe?' · 已排除剧透标记':' · 剧透内容默认隐藏'):
        '没有找到匹配的发言。试试减少关键词或放宽筛选。';
      if(!entries.size&&!cursor&&query?.author&&!query.q){
        el('state').textContent='当前筛选下，没有昵称包含「'+query.author+'」的发言。';
        el('state').append(retryBody);
      }
      if(browsing)el('state').prepend('正在浏览讨论，已保留的搜索条件未应用。');
    }catch(error){
      loadFailed(error,reset,keepList);
    }finally{
      busy(false);
      receiveGuideSearch();
    }
  }
  el('refresh').addEventListener('click',()=>!query && (browsing||!hasEdits()) ? load(true,true) : reloadView());
  el('more').addEventListener('click',()=>load(false));
  for(const [id] of filters)el(id).addEventListener('change',()=>{syncFilterAppearance();reloadView();});
  featured.addEventListener('change',()=>reloadView());
  // Consume the fragment once, including when the guide dialog opened on this page.
  function receiveGuideSearch(){
    if(pending || !runtime.supportsLabels || !location.hash.startsWith('#jd-search='))return false;
    const term=new URLSearchParams(location.hash.slice(1)).get('jd-search')?.trim();
    history.replaceState(history.state,'',location.pathname+location.search);
    if(!term || term.length>search.elements.q.maxLength)return false;
    resetFilters(term);
    search.scrollIntoView({block:'center'});
    return true;
  }
  window.addEventListener('hashchange',receiveGuideSearch);
  async function start(){
    if(receiveGuideSearch())return;
    const back=history.state?.jdResults;
    if(back){
      ({query,byTopic,unanswered,previousCategory}=back);
      el('scope').value=back.scope;category.value=back.category;featured.checked=back.featured;
      for(const key of ['q','kind','author','source'])search.elements[key].value=query[key]||'';
      search.elements.safe.checked=!!query.safe;
      for(const [key,value] of [['from',query.since],['to',query.until]])if(value){
        const date=new Date(Date.parse(value)-(key==='to'?1:0));
        search.elements[key].value=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
      }
      search.querySelector('details').open=back.open;
      showCriteria();
    }
    syncFilterAppearance();
    await load(true);
    if(!back||pending||pages!==1)return;
    // Restore a few result pages at most. Long searches remain manually paged.
    for(let i=1;cursor && i<Math.min(back.pages,5) && !entries.has(back.target);i++){
      await load(false);
      if(pages!==i+1)return;
    }
    const hit=Array.from(el('discussions').querySelectorAll('[data-match]')).find(n=>n.dataset.match===back.target);
    if(hit){
      hit.querySelector('h2 a').focus({preventScroll:true});
      hit.scrollIntoView({block:'center',behavior:'instant'});
    }
  }
  start();
})();
