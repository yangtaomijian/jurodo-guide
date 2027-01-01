/* Search input only. Never translate the records, their displayed names or links. */
(() => {
  'use strict';
  const groups = {
    // Roman spellings come from the character page IDs. The Japanese and
    // Chinese forms are from that page's public search aliases.
    jd: [
      ['熊手','Kumade','クマデ'], ['文治','Bunji','ブンジ'], ['斗次郎','Tojiro','トジロウ','Tōjirō'],
      ['雪之丞','Yukinojo','ユキノジョウ','Yukinojō'], ['笹吉','Sasakichi','ササキチ'],
      ['北野门左卫门','Kitanomon','キタノモンザエモン'], ['鹞鹰','Tobitaka','トビタカ'],
      ['狸丸','Tanukimaru','タヌキマル'], ['穴盛龙雄','Anamori'],
      ['狮子堂','Shishido','シシドウ'], ['斑','Buchi','ブチ'], ['主角','Protagonist'],
      ['人物资料','characters'], ['存档体检','save check'], ['时间线','timeline'],
      ['年龄','age'], ['午休','lunch break']
    ]
  };
  // Public character names and the first two canonical terms only. No guide text.
  window.guideWords8 = key => groups[key].map(pair => pair.slice(0,2));
  const cache = new Map();
  function matcher(site, en) {
    const index = new Map();
    for (const pair of groups[site]) {
      for (const form of pair) index.set(form.toLowerCase(), pair[Number(en)]);
    }
    // Keep partial English words, version numbers and unrecognised
    // qualifiers intact. Han/Latin boundaries also allow "Tyson好感度".
    const patterns = [...index.keys()].sort((a,b) => b.length-a.length).map(form => {
      const escaped = form.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      return (/^[a-z]/.test(form) ? '(?<![a-z0-9_])' : '') + escaped +
        (/[a-z]$/.test(form) ? '(?![a-z0-9_])' : '');
    });
    const re = new RegExp(patterns.join('|'),'giu');
    const replace = value => {
      let result = '', previous = 0;
      // Do not join two translated words ("旧版密码" → "legacy password")
      // or turn a dated search ("D11密码") into a single unrelated token.
      function append(part) {
        if (/[a-z0-9]$/i.test(result) && /^[a-z0-9]/i.test(part)) result += ' ';
        result += part;
      }
      for (const hit of value.matchAll(re)) {
        append(value.slice(previous,hit.index));
        append(index.get(hit[0].toLowerCase()) || hit[0]);
        previous = hit.index + hit[0].length;
      }
      append(value.slice(previous));
      return result;
    };
    replace.known = term => index.has(term.toLowerCase());
    return replace;
  }
  function dictionary(site,en) {
    const key = site + (en ? '-en' : '-zh');
    if (!cache.has(key)) cache.set(key, matcher(site,en));
    return cache.get(key);
  }
  window.guideAlias8 = function(site,en,term) {
    if (!Object.hasOwn(groups,site) || term.length > 128) return term;
    let value = term;
    value = value.replace(/^([dD]\d{1,2})(?=[a-zA-Z])/, '$1 ');
    value = dictionary(site,en)(value);
    return value.trim();
  };
  window.guideAlias8.known = (site,en,term) =>
    Object.hasOwn(groups,site) && term.length <= 128 && dictionary(site,en).known(term);
})();

;
/* Local guide search only. A correction is offered, never applied while typing. */
(() => {
  'use strict';
  const site = document.currentScript.dataset.guide;
  const en = document.documentElement.lang.startsWith('en');
  const field = '#kt-search-input';
  const t = (zh,english) => en ? english : zh;
  const examples = {
    jd:['日期或功能名，例如 D18、时间线']
  };
  const protectedWords = /不|未|无|否|别|勿|没|非|除|禁止|第|[一二三四五六七八九十两]|\b(?:no|not|never|without|except|first|second|third|don't|cant|cannot)\b/i;
  const conditions = /\d|线|路線|路线|版本|日期|条件|周目|限定|之前|之后|以前|以后|至少|至多|以上|以下|\b(?:paths?|routes?|day|before|after|only|unless|versions?|[a-gp])\b|n['’]t\b/i;
  const guarded = text => protectedWords.test(text) || conditions.test(text);
  const han = /\p{Script=Han}/u;
  const fold = v => v.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  let words;
  function vocabulary() {
    if (words) return words;
    const groups = [...window.guideWords8(site),...window.guide7.words()];
    words = [...new Set(groups.flat())].filter(word => word && !protectedWords.test(word));
    return words;
  }

  // For a long English name with a shared prefix, allow two edits.
  function twoEdits(a,b,budget=2) {
    let i=0;
    while(i<a.length && a[i]===b[i]) i++;
    if(i===a.length || i===b.length) return Math.abs(a.length-b.length)<=budget;
    if(!budget) return false;
    return twoEdits(a.slice(i+1),b.slice(i+1),budget-1) ||
      twoEdits(a.slice(i),b.slice(i+1),budget-1) ||
      twoEdits(a.slice(i+1),b.slice(i),budget-1);
  }

  // One changed, missing, extra or transposed character. No prefix guessing
  // for single characters, numbers, short English words or game conditions.
  function close(a,b) {
    if (a===b || han.test(a)!==han.test(b)) return false;
    if (a.slice(0,2)===b.slice(0,2) && /^[a-z]{7,}$/.test(a) && /^[a-z]{7,}$/.test(b)
        && Math.abs(a.length-b.length)<=2 && twoEdits(a,b)) return true;
    if (Math.abs(a.length-b.length)>1) return false;
    if (Math.min(a.length,b.length) < (han.test(b)?2:3)) return false;
    if (!han.test(b) && b.length<4) return false;
    if (a.length>b.length) [a,b]=[b,a];
    let i=0;
    while(i<a.length && a[i]===b[i]) i++;
    if (a.length!==b.length) return b.length>=4 && a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }

  function propose(text) {
    if (text.length>64 || !/^[\p{L}\d .'-]+$/u.test(text)) return [];
    const terms = vocabulary();
    const known = new Set(terms.map(fold));
    const proposals = new Map();
    const original = fold(text);
    const consider = (part,start) => {
      const piece=fold(part);
      if (!piece || known.has(piece) || /\d/.test(part) || protectedWords.test(part) || /\b(?:path|route)\b|[a-z]线/i.test(part)) return;
      for(const name of terms) {
        const dest=fold(name);
        if (!close(piece,dest)) continue;
        const next=text.slice(0,start)+name+text.slice(start+part.length);
        if (fold(next)===original) continue;
        // Prefer a complete phrase and a shared initial over an isolated token.
        const rank=(part===text?8:0)+(dest[0]===piece[0]?2:0)+(piece.length===dest.length?1:0);
        if (!proposals.has(next) || proposals.get(next)<rank) proposals.set(next,rank);
      }
    };
    consider(text,0);
    for(const match of text.matchAll(/[a-zA-Z]+|\p{Script=Han}+/gu)) {
      const part=match[0];
      const start=match.index;
      if (part!==text && !/\d/.test(text[start+part.length] || '') && !/\d/.test(text[start-1] || '')) consider(part,start);
      if (!han.test(part) || part.length<4) continue;
      for(const word of terms) {
        if (!han.test(word) || word.length>=part.length) continue;
        if(part.startsWith(word)) consider(part.slice(word.length),start+word.length);
        if(part.endsWith(word)) consider(part.slice(0,-word.length),start);
      }
    }
    return [...proposals].sort((a,b)=>b[1]-a[1]).slice(0,4).map(pair=>pair[0]);
  }

  // A broader search is a separate, explicit option. Only reuse a complete
  // term already in the input. Don't strip constraints or guess an answer.
  function shorter(text) {
    if (text.length>64 || guarded(text) || !/^[\p{L} ]+$/u.test(text)) return [];
    const terms=new Set(vocabulary().map(fold));
    const pieces=text.split(' ');
    if (pieces.length<2) return [];
    return [...new Set(pieces.filter(part=>terms.has(fold(part))))].slice(0,2);
  }
  function hint(text) {
    if (protectedWords.test(text)) return t('保留否定词和序号，核对角色名或选项原文。','Keep words like “not” and any numbers. Check the exact name or choice.');
    if (/\d/.test(text)) return t('核对日期和版本号，保留数字，再检查其他关键词。','Check the day and version. Keep the numbers while editing other terms.');
    if (conditions.test(text)) return t('保留路线和条件，核对游戏里的写法。','Keep the route and conditions. Check the wording in the game.');
    if (/\s/.test(text.trim()) || text.length>12) return t('试着去掉一句话里的修饰词，保留角色名、地点或道具名。','Try fewer words. Keep the character, place or item name.');
    const example=examples[site][Number(en)];
    return t('试试'+example+'。','Try '+example+'.');
  }
  function element(tag,cls,label) {
    const el=document.createElement(tag);
    el.className=cls;
    if(label) el.textContent=label;
    return el;
  }
  let sequence=0, active, undo, composing=false;
  function clear(input) {
    sequence++;
    active?.remove();
    active=null;
    if (undo && (input?.value!==undo.value || !undo.node.isConnected)) {
      undo.node.remove();
      undo=null;
    }
  }
  const container = input => input?.closest('#kt-search-dialog[open]');
  function change(input,value) {
    input.value=value;
    input.focus({preventScroll:true});
    input.setSelectionRange(value.length,value.length);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function apply(input,value) {
    const parent=container(input);
    if(!parent) return;
    const before=input.value;
    change(input,value);
    const line=element('div','gs8-revert');
    const back=element('button','gs8-back',t('恢复原词','Restore original search'));
    back.type='button';
    back.onclick=()=>{if(input.value===value) change(input,before);};
    line.append(back);
    const head=parent.querySelector('.kt-search-head');
    head?.after(line);
    undo={node:line,value};
  }

  function empty(input,raw,term,probe) {
    if (!input || (site==='jd' && raw.length>64) || !raw.trim() || raw.trim()!==input.value.trim() || composing) return;
    clear(input);
    const stamp=sequence;
    const live=()=>stamp===sequence && !composing && input.isConnected && container(input) &&
      input.value.trim()===raw.trim() && !container(input).classList.contains('guide-search-failed');
    // Wait for the native empty surface and for the player to pause typing.
    setTimeout(async()=>{
      if(!live()) return;
      try {
        const box=container(input);
        const slot=box.querySelector('#kt-search-status');
        if (!slot || box.querySelector('.guide-retry,#kt-search-results a,a.search-result-link')) return;
        const src=(term.normalize('NFKC')).replace(/\s+/g,' ');
        const candidates = new Map();
        if(src.length<=64){
          const qualified = guarded(src);
          for (const text of new Set(qualified ? [src] : [src,term])){
            for(const next of propose(text)) {
              if (candidates.size>=4) break;
              const normalized=window.guide7.query(next);
              if (fold(normalized)===fold(term)) continue;
              // Never let normalization discard version, day or negation tokens.
              const constraints = x => (fold(x).match(/\d+(?:\.\d+)*|不|未|无|没|否|勿|别|非|\b(?:no|not|never|without|except)\b/g)||[]).join('|');
              if(constraints(src)!==constraints(next)) continue;
              if(!candidates.has(normalized)) candidates.set(normalized,next);
            }
          }
        }
        const choices=[];
        for(const next of candidates.values()){
          if(!live()) return;
          if(await probe(next)) choices.push(next);
          if(choices.length===2) break;
        }
        const broader=!choices.length;
        if(broader && candidates.size<4) {
          for(const word of shorter(src).slice(0,4-candidates.size)){
            if(!live()) return;
            if(await probe(word)) choices.push(word);
          }
        }
        if(!live() || !slot.isConnected || slot.classList.contains('no-query')) return;
        const section=element('div','gs8-empty');
        const title=element('div','gs8-title',t('攻略里没有找到匹配内容','No matches in the guide'));
        section.setAttribute('role','status');
        section.append(title);
        if(choices.length){
          const line=element('div','gs8-options');
          line.append(element('span','gs8-label',broader ? t('缩短关键词，只搜','Try searching just for') : t('你是不是想搜','Did you mean')));
          for(const choice of choices) {
            const button=element('button','gs8-choice',choice);
            button.type='button';
            button.onclick=()=>{if(live()) apply(input,choice);};
            line.append(button);
          }
          section.append(line);
        } else {
          section.append(element('div','gs8-tip',hint(src)));
        }
        if(site==='jd'){
          const discussion=slot.querySelector('.kt-search-discussion');
          if (discussion) section.append(discussion);
        }
        slot.before(section);
        active=section;
      } catch { /* Keep the existing no-results UI if optional suggestions fail. */ }
    },120);
  }
  document.addEventListener('input',ev=>{if(ev.target.matches?.(field)){composing=!!ev.isComposing;clear(ev.target);}},true);
  document.addEventListener('compositionstart',ev=>{if(ev.target.matches?.(field)){composing=true;clear();}},true);
  document.addEventListener('compositionend',ev=>{if(ev.target.matches?.(field)) composing=false;},true);
  document.addEventListener('click',ev=>{
    if(ev.target.closest?.('.aa-ClearButton,.aa-DetachedCancelButton,#kt-search-clear,#kt-search-close')) clear();
  },true);
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape' && container(ev.target)){composing=false;clear();}
  },true);
  document.addEventListener('close',ev=>{if(ev.target.id==='kt-search-dialog'){composing=false;clear();}},true);
  window.guideSuggest8={empty,clear};
})();

;
/* Search-only adapter. Retain the user's words in the input and in discussion handoffs. */
(() => {
  'use strict';
  const site = document.currentScript.dataset.guide;
  const en = document.documentElement.lang.startsWith('en');
  const forms = {
    jd: [
      ['人物志','Character Profiles','人物资料','profiles','cast'],
      ['人物关系','Relationships','character relationships'],
      ['时间线','timeline','时间缐'],['画廊','gallery']
    ]
  };
  const aliases = new Map();
  for (const group of forms[site]) {
    for (const name of group) aliases.set(name.toLowerCase(),group[Number(en)]);
  }
  const chars = Object.fromEntries(Array.from('請問獎勳畫廳庫密碼藍葉樹圖鑑辭書預礦車時線綫間裡麼獲開啟鎖個點條選擇這憶錯過結局達愛後劇隱藏觸發進關鍵', (c,i) =>
    [c,'请问奖勋画厅库密码蓝叶树图鉴辞书预矿车时线线间里么获开启锁个点条选择这忆错过结局达爱后剧隐藏触发进关键'[i]]));
  function query(raw) {
    const original = raw.trim();
    const text = original.normalize('NFKC');
    const folded = text.replace(/./gu, c => chars[c] || c);
    if (!original || original.length > 128) return folded;
    const phrase = folded.replace(/^(?:请问(?:一下)?|想问一下|我想知道|麻烦问下)[ ,、]*/,'')
      .replace(/^(?:(?:where|how) (?:can|do|could) i (?:find|get|see|check|unlock|view)|where (?:is|are)|show me|what is) (?:the )?/i,'')
      .replace(/[?!。]+$/,'').trim();
    const topic = phrase.replace(/(?:在哪[里儿]?(?:可以)?(?:看|查看|找到?|拿到?|获得)?|怎么(?:拿到?|获得|找|解锁|看|查看)|是什么)(?:呢|呀|啊)?$/,'')
      .replace(/^(?:哪里|在哪[里儿]?|怎么|如何)(?:可以|能)?(?:拿到?|获得|查看|找到?|解锁)/,'').trim();
    // Only drop question words if the whole remaining phrase is known.
    // Unrecognised details (especially day, route and negation) go to the site's own parser.
    if (site === 'jd' && topic !== phrase && /时间线|画廊/.test(topic)) return folded;
    // Exact words and known typos must win over a shorter alias inside them.
    const direct = aliases.get(topic.toLowerCase());
    if (direct) return direct;
    const mapped = window.guideAlias8?.(site,en,topic) ?? topic;
    const known = aliases.get(mapped.toLowerCase());
    if (known) return known;
    if (mapped && (mapped !== topic || window.guideAlias8?.known?.(site,en,topic))) return mapped;
    return phrase || folded;
  }
  const loading = new Map();
  function json(url) {
    const key = String(url);
    if (!loading.has(key)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(),8000);
      const task = fetch(url,{signal:controller.signal}).then(response => {
        if (!response.ok) throw Error('Index HTTP '+response.status);
        return response.json();
      }).finally(() => { clearTimeout(timer); loading.delete(key); });
      loading.set(key, task);
    }
    return loading.get(key);
  }
  window.guide7 = {json, query, words: () => forms[site].map(row => row.slice(0,2))};
})();

// Native dialog backdrops report the dialog itself as the click target.
document.getElementById('kt-search-dialog')?.addEventListener('click', event => {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

// Search history is opt-in. A missing key means off, an empty array means on.
// Keep terms separate from the bookshelf, its exports and discussion searches.
;(() => {
  'use strict';
  const site = document.currentScript.dataset.guide;
  const en = document.documentElement.lang.startsWith('en');
  const key = 'carambi.search.v1.' + site + (site === 'et' ? (en ? '.en' : '.zh') : '');
  const native = site === 'jd' || site === 'kt';
  const field = native ? '#kt-search-input' : '.aa-DetachedContainer .aa-Input';
  const box = native ? '#kt-search-dialog[open]' : '.aa-DetachedContainer';
  const head = native ? '.kt-search-head' : '.aa-DetachedFormContainer';
  const t = (zh, english) => en ? english : zh;
  const limit = 8;
  const valid = s => typeof s === 'string' && s.trim() && s.length <= 256;
  const fold = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
  function read() {
    try {
      const terms = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(terms)) return terms.filter(valid).slice(0, limit);
    } catch { /* Disabled or unreadable storage must not block search. */ }
    return null;
  }
  function write(terms) {
    try {
      if (terms === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(terms));
      return true;
    } catch { return false; }
  }
  function remember(input) {
    const value = input.value.trim();
    if (!valid(value)) return;
    const terms = read();
    if (!terms || terms[0] === value) return;
    const rest = terms.filter(term => fold(term) !== fold(value));
    write([value, ...rest].slice(0, limit));
  }
  function button(cls, text, action) {
    const b = document.createElement('button');
    b.className = 'gr-history-' + cls;
    b.type = 'button';
    b.textContent = text;
    b.onclick = action;
    return b;
  }
  function mount(input) {
    const dialog = input.closest(box);
    const header = dialog?.querySelector(head);
    if (!header || dialog.querySelector('.gr-history')) return;
    const panel = document.createElement('div');
    panel.className = 'gr-history';
    const list = document.createElement('div');
    list.className = 'gr-history-list';
    const heading = document.createElement('div');
    heading.className = 'gr-history-heading';
    const title = document.createElement('strong');
    title.textContent = t('最近搜索', 'Recent searches');
    const clear = button('clear', t('清空', 'Clear all'), () => change([]));
    heading.append(title, clear);
    const row = document.createElement('div');
    row.className = 'gr-history-options';
    const toggle = button('toggle', t('记住搜索历史', 'Save search history'),
      () => change(read() === null ? [] : null));
    toggle.setAttribute('role', 'switch');
    const note = document.createElement('span');
    note.setAttribute('role', 'status');
    row.append(toggle, note);
    panel.append(heading, list, row);
    header.after(panel);
    if (!native) panel.addEventListener('touchstart', e => e.stopPropagation(), {passive:true});

    function change(next, index = 0) {
      const ok = write(next);
      refresh();
      note.toggleAttribute('data-error', !ok);
      if (!ok) note.textContent = t('浏览器无法保存更改', 'Could not save changes');
      const buttons = list.querySelectorAll('.gr-history-remove');
      (buttons[Math.min(index, buttons.length - 1)] || toggle).focus({preventScroll:true});
    }
    function reuse(term) {
      input.value = term;
      input.focus({preventScroll:true});
      input.setSelectionRange(term.length, term.length);
      input.dispatchEvent(new Event('input', {bubbles:true}));
    }
    function refresh() {
      panel.hidden = !!input.value;
      list.replaceChildren();
      if (panel.hidden) return;
      const terms = read();
      const enabled = terms !== null;
      toggle.setAttribute('aria-checked', String(enabled));
      note.textContent = t('仅此浏览器', 'This browser only');
      heading.hidden = list.hidden = !terms?.length;
      toggle.title = enabled ? t('关闭后清空最近搜索', 'Turning this off clears recent searches') : '';
      for (const [i, term] of (terms || []).entries()) {
        const chip = document.createElement('span');
        const use = button('term', term, () => reuse(term));
        use.dir = 'auto';
        use.title = term;
        const remove = button('remove', '×', () => {
          const now = read();
          if (now) change(now.filter(item => item !== term), i);
        });
        remove.setAttribute('aria-label', t('删除「' + term + '」', 'Remove “' + term + '”'));
        chip.append(use, remove);
        list.append(chip);
      }
    }
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; refresh(); });
    input.addEventListener('input', refresh);
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.altKey) return;
      if (e.isComposing || composing || e.keyCode === 229) {
        // KT otherwise clicks the first result when confirming an IME candidate.
        if (site === 'kt') e.stopImmediatePropagation();
        return;
      }
      const selected = document.getElementById(input.getAttribute('aria-activedescendant'));
      if (!selected?.querySelector('.search-result-more')) remember(input);
    }, true);
    if (native) dialog.addEventListener('close', () => {
      composing = false;
      if (!dialog.open) list.replaceChildren();
    });
    dialog.addEventListener('reset', () => requestAnimationFrame(refresh));
    dialog.addEventListener('click', e => {
      if (e.target.closest('#kt-search-clear,.aa-ClearButton')) requestAnimationFrame(refresh);
    }, true);
    function select(e) {
      if (e.type === 'auxclick' && e.button !== 1) return;
      if (!composing && e.target.closest('#kt-search-results a[href],.aa-Item a.search-result-link[href]')) remember(input);
    }
    dialog.addEventListener('click', select, true);
    dialog.addEventListener('auxclick', select, true);
    panel.addEventListener('refresh-history', refresh);
    refresh();
  }
  function sync() {
    const input = document.querySelector(box)?.querySelector(field);
    if (!input) return;
    const panel = input.closest(box).querySelector('.gr-history');
    if (panel) panel.dispatchEvent(new Event('refresh-history'));
    else mount(input);
  }
  document.addEventListener('focusin', e => {
    if (e.target.matches(field)) sync();
  });
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) sync(); });
  if (!native) new MutationObserver(() => {
    if (!document.querySelector(box + ' .gr-history')) sync();
  }).observe(document.body, {attributes:true, attributeFilter:['class']});
  sync();
})();
