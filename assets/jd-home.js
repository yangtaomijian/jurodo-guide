(()=>{
"use strict";
const progressKey = 'jurodo.completion.1.3.1.v2';
const introduction = document.querySelector('.hero-actions a[href$="#getting-started"]');
const originalIntro = introduction?.textContent;
const resume = document.createElement('a');
resume.href = './collectibles/timeline-completion.html#cp-resume';
resume.textContent = '继续补收 →';
function showResume() {
  let hasProgress = false;
  try {
    const record = JSON.parse(localStorage.getItem(progressKey) ?? localStorage.getItem('jurodo.completion.1.3.1.v1'));
    hasProgress = Array.isArray(record?.items) || (Array.isArray(record?.done) && record.done.length > 0);
  } catch { /* The guide also works with browser storage disabled. */ }
  if (introduction) introduction.textContent = hasProgress ? '新手入门 ↗' : originalIntro;
  if (hasProgress && !resume.isConnected) document.querySelector('.hero-actions').append(resume);
  if (!hasProgress) resume.remove();
}
showResume();
window.addEventListener('pageshow', showResume);
window.addEventListener('storage', e => { if (!e.key || e.key === progressKey) showResume(); });
const names=["夏的开始", "劳动", "人类与兽人", "雨", "加工场", "游戏", "第一个休息日", "兽人的誓言", "誓言的代价", "萌芽", "对手", "师傅、弟子与徒孙", "獠牙", "第二个休息日", "噩梦", "暑假的通知", "归处", "选择", "野营的灯火", "男人之间", "第三个休息日", "收工", "味噌与盐", "暴风雨前的宁静", "台风", "不和谐", "寿喜烧", "兽神祭", "被传承的意志", "雨中的兽", "疗养", "最后的现场", "员工旅行", "夏的结束", "因果的终点"];let week=0,day=1;const $=s=>document.querySelector(s);function render(){ $('.weeks').innerHTML=Array.from({length:5},(_,i)=>`<button aria-pressed="${week===i}" data-week="${i}">第 ${i+1} 周</button>`).join('');$('.days').innerHTML=Array.from({length:7},(_,i)=>{const d=week*7+i+1;return `<button class="day" aria-label="选择 D${d}" aria-pressed="${day===d}" data-day="${d}"><small>D${d}</small><strong>${d<=4?27+d:d-4}</strong></button>`}).join('');$('#day-title').textContent=`D${day} · ${names[day-1]}`;$('#day-date').textContent=`${day<=4?'7':'8'} 月 ${day<=4?27+day:day-4} 日 · 打开当天攻略`;$('#picked').href=`/guide/d${day}.html`;$('#completion').href=`/collectibles/timeline-completion.html#completion-d${day}`;document.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>{week=Number(b.dataset.week);day=week*7+1;render();document.querySelector(`[data-week="${week}"]`).focus({preventScroll:true})});document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{day=Number(b.dataset.day);render();document.querySelector(`[data-day="${day}"]`).focus({preventScroll:true})});}render();

(()=>{const w=document.querySelector('.walk'),m=document.querySelector('#motion'),board=document.querySelector('.board');let quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,queued=false,ready=false;function paint(){queued=false;if(innerWidth<=760){const scene=w.querySelector('.scene'),copy=scene.querySelector('.hero-copy'),head=copy.offsetTop+copy.offsetHeight+18;w.style.setProperty('--phone-head',head+'px');w.style.setProperty('--phone-gap',(head+85+Math.min(scene.clientWidth,390)*984/1598+20-copy.offsetTop-copy.offsetHeight)+'px')}let range=innerWidth<=760?140:240;let p=ready?1:Math.max(0,Math.min(1,-w.getBoundingClientRect().top/range));const scene=w.querySelector('.scene');w.style.height=quiet?'auto':(scene.offsetHeight+range+(innerWidth<=760?35:180))+'px';w.style.setProperty('--progress',quiet||innerWidth<=760?1:p);board.inert=innerWidth>760&&!quiet&&p<.85;board.setAttribute('aria-label',innerWidth>760&&!quiet&&p<.85?'日程夹板尚未抬起，请使用直接查日期':'日期快速入口')}function update(){if(innerWidth<=760)return;if(!queued){queued=true;requestAnimationFrame(paint)}}function setQuiet(){w.classList.toggle('walk-static',quiet);m.textContent=quiet?'启用动态':'减少动态';m.setAttribute('aria-pressed',String(quiet));paint()}m.onclick=()=>{quiet=!quiet;setQuiet()};document.querySelector('.direct-date').onclick=()=>{ready=true;if(innerWidth<=760){const header=document.querySelector('#quarto-header');const bottom=header?Math.max(0,header.getBoundingClientRect().bottom):0;scrollTo({top:scrollY+board.getBoundingClientRect().top-bottom-20,behavior:'instant'})}else if(!quiet){scrollTo({top:scrollY+w.getBoundingClientRect().top+240,behavior:'instant'})}board.inert=false;document.querySelector('#picked').focus({preventScroll:true})};addEventListener('scroll',update,{passive:true});addEventListener('resize',paint);setQuiet();
  // Reading history and web fonts can change the copy after the first paint.
  const heroCopy=w.querySelector('.hero-copy');
  if(heroCopy && window.ResizeObserver){
    new ResizeObserver(()=>{if(innerWidth<=760)paint()}).observe(heroCopy)
  }
})();


(()=>{const root=document.querySelector('.crew-hires'),button=document.querySelector('#crew-pause'),motion=document.querySelector('#motion'),mq=matchMedia('(prefers-reduced-motion:reduce)');let visible=false,paused=false,last=0;const ids=['bunji','tojiro','bear'],timers=new Map();
function permitted(){return visible&&!document.hidden&&!paused&&!mq.matches&&motion.getAttribute('aria-pressed')!=='true'}
function stop(){timers.forEach(clearTimeout);timers.clear();root.querySelectorAll('.eye').forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.style.opacity='0'});root.dataset.blinkState='paused'}
function label(){button.textContent=mq.matches?'系统已减少动态':paused?'恢复眨眼':'暂停眨眼';button.disabled=mq.matches;button.setAttribute('aria-pressed',String(paused||mq.matches))}
function plan(id,initial=false){if(!permitted())return;let delay=7000+Math.random()*4000+(initial?ids.indexOf(id)*800:0);timers.set(id,setTimeout(()=>{if(!permitted())return;if(Date.now()-last<850){plan(id);return}last=Date.now();const e=root.querySelector('.eye.'+id);root.dataset.lastBlink=id;root.dataset.blinkCount=String(Number(root.dataset.blinkCount||0)+1);const a=e.animate([{opacity:0,offset:0},{opacity:1,offset:65/330},{opacity:1,offset:265/330},{opacity:0,offset:1}],{duration:330});a.onfinish=()=>plan(id)},delay))}
function sync(){stop();label();if(permitted()){root.dataset.blinkState='running';ids.forEach(id=>plan(id,true))}}
button.addEventListener('click',()=>{paused=!paused;sync()});document.addEventListener('visibilitychange',sync);
new IntersectionObserver(es=>{visible=es[0].isIntersecting&&es[0].intersectionRatio>.08;sync()},{threshold:[0,.08]}).observe(root);
new MutationObserver(sync).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
mq.addEventListener('change',()=>{if(mq.matches&&motion.getAttribute('aria-pressed')!=='true')motion.click();sync()});
sync();
})();

})();
