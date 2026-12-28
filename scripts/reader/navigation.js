/* Adapt location only. The native tabs, spoilers and discussion links retain ownership. */
(() => {
  'use strict';
  const map=window.guideAddress9;
  if(!map) return;
  const {to,aliases}=map;
  const en=location.pathname.startsWith('/en/');
  const t=(a,b)=>en?b:a;
  const main=document.querySelector('main');
  const idNow=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}};
  const special=id=>/^(?:pw|kt|jd|et|dw|etheria)-(?:public-discussion|comment-|discussion-|feedback)|^(?:gallery-(?:memories|trauma)-r|medal-|tabset-|discussion-search=|jd-search=)/i.test(id);
  const pageTop=()=>Math.max(0,document.querySelector('#quarto-header')?.getBoundingClientRect().bottom||0);
  function openSearch(text){
    const launch=document.querySelector('#kt-search-launcher');
    if(!launch)return false;
    launch.click();
    let tries=0;
    function fill(){
      const f=document.querySelector('#kt-search-dialog[open] #kt-search-input,.aa-DetachedContainer .aa-Input');
      if(!f){if(++tries<40)setTimeout(fill,50);return}
      f.focus({preventScroll:true});
      if(text){
        f.value=text;
        f.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }
    requestAnimationFrame(fill);
    return true;
  }
  function notice(message){
    document.querySelector('.position9')?.remove();
    const box=document.createElement('div');
    box.className='position9';
    box.setAttribute('role','status');
    const label=document.createElement('span');
    label.textContent=message;
    const search=document.createElement('button');
    search.type='button';
    search.textContent=t('搜攻略','Search guide');
    search.onclick=()=>{box.remove();openSearch('')};
    const close=document.createElement('button');
    close.type='button';
    close.textContent='×';
    close.setAttribute('aria-label',t('关闭','Close'));
    close.onclick=()=>box.remove();
    box.append(label,search,close);
    document.body.append(box);
  }
  const heading=el=>el.querySelector(':scope > :is(h1,h2,h3,h4,h5,h6)')||el;
  function init(){
    window.addEventListener('hashchange',()=>{
      const id=idNow();
      document.querySelector('.position9')?.remove();
      if(Object.hasOwn(aliases,id)){
        map.converted=aliases[id];
        location.replace('#'+encodeURIComponent(aliases[id]));
      }
    });
    // Correct a covered heading after native tab/stage layout, never after
    // the reader has begun to scroll or when the browser restores history.
    let touched=false;
    for(const ev of ['wheel','touchstart','pointerdown','keydown','pagehide','hashchange']){
      addEventListener(ev,()=>{touched=true},{capture:true,once:true,passive:true});
    }
    const start=()=>{
      if(map.find!==undefined){openSearch(map.find);return}
      const id=idNow();
      if(!id || special(id) || location.pathname.endsWith('discussions.html'))return;
      const dest=document.getElementById(id);
      if(dest && main?.contains(dest) && (map.converted || Object.hasOwn(to,id)) &&
         performance.getEntriesByType('navigation')[0]?.type==='navigate'){
        const align=()=>{
          if(touched||idNow()!==id||!dest.isConnected)return;
          const title=heading(dest);
          if(!title.matches('h1,h2,h3,h4,h5,h6')||!title.getClientRects().length || title.closest('details:not([open]),[data-tier],[data-spoiler]'))return;
          const header=document.querySelector('#quarto-header');
          const safe=Math.max(pageTop(),header?.getBoundingClientRect().height||0);
          const y=title.getBoundingClientRect().top;
          if(y<safe-2 || y>innerHeight*.72)scrollBy({top:y-safe-16,behavior:'instant'});
        };
        requestAnimationFrame(()=>requestAnimationFrame(align));
        setTimeout(align,350);
      }
      if(!dest && /^[\p{L}\d_-]{2,100}$/u.test(id) && !document.getElementsByName(id).length){
        notice(t('原来的位置找不到了，已打开这篇攻略。','This section is no longer available. You’re on the guide page.'));
      }
    };
    if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
